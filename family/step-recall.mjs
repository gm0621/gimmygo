import {mergeMemory,observations} from '../tutor/memory.mjs?v=78';
import {attempt} from './step-report.mjs?v=81';
import {lessonFor,stepSpec} from './step-lesson.mjs?v=81';
import {taiwanDay,reviewDate,delays} from '../school/retention.mjs?v=34';

// Replay each subject, grade and concept independently. Class turns and
// two-question practice rounds can both establish mastery, but one of
// each cannot be combined into a pass. A new miss cancels the old check.
const identity=r=>[r.subject,r.grade,r.id].join('/');
const recent=(a,b)=>a.at-b.at;
const day=86400000;
export function recallQueue({events=[],memory={}},now,cutoff=now+300000){
  const groups=new Map(),seen=new Set();
  function add(r){
    const key=identity(r);
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(r);
  }
  for(const subject of ['math','english']){
    for(const [id,row] of Object.entries(mergeMemory(memory?.[subject],{}))){
      for(const turn of observations(row)){
        if(turn.time>cutoff)continue;
        add({subject,id,grade:row.grade,at:turn.time,type:'class',
          pass:turn.outcome==='c'&&!turn.check?.endsWith('0')});
      }
    }
  }
  for(const e of events){
    if(!e||seen.has(e.id))continue;
    seen.add(e.id);
    if(e.kind!=='activity')continue;
    if(e.task==='footprint-review'){
      const v=e.review;
      if(!/^fr-[a-f0-9-]{36}$/.test(e.id)||typeof e.success!=='boolean'||!Number.isSafeInteger(e.answeredAt)||
        e.answeredAt>now+300000||typeof v?.topic!=='string'||![0,1].includes(v.stage)||
        !Number.isInteger(v.due)||v.due>taiwanDay(e.answeredAt)||typeof v.anchor!=='string')continue;
      add({id:v.topic,grade:e.grade,subject:e.subject,at:e.answeredAt,type:'review',event:e});
    }else{
      const r=attempt(e,0,now);
      if(r)add({...r,type:'pair',pass:r.solo===2});
    }
  }
  const queue=[];
  for(const [key,turns] of groups){
    const streak=new Map();
    let plan,complete=false,previous,previousCheck;
    for(const turn of turns.sort(recent)){
      const {at,type,event}=turn;
      if(type==='review'){
        // A class keeps only ten turns. A previously saved check remains
        // authoritative even if the original pair has rolled off the trail.
        if(event.review.anchor!==plan?.anchor&&(!event.review.anchor.startsWith('foot:'+key+':')||
          previousCheck?.review.anchor===event.review.anchor))continue;
        previousCheck=event;
        plan=null;streak.clear();
        complete=event.success&&event.review.stage===1;
        if(event.success&&!complete)plan={stage:1,due:taiwanDay(at)+delays[1],anchor:'foot:'+key+':'+event.id};
        continue;
      }
      if(type==='pair')previous=turn;
      if(!turn.pass){
        plan=null;complete=false;streak.clear();
        continue;
      }
      const before=streak.get(type);
      streak.set(type,at);
      if(!plan&&!complete&&before!==undefined&&at-before<=30*day){
        plan={stage:0,due:taiwanDay(at)+delays[0],anchor:'foot:'+key+':'+at};
      }
    }
    if(!plan)continue;
    const spec=stepSpec(turns[0],[{key:previous?.book||''}]);
    if(spec)queue.push({spec,plan,previous,prior:previousCheck?.review});
  }
  return queue.sort((a,b)=>a.plan.due-b.plan.due||a.plan.anchor.localeCompare(b.plan.anchor));
}

// Never render a prompt, title or answer supplied by a synced client.
// Select from the public curriculum, avoiding the last quiz and prior check.
const signature=q=>[q.voice,q.prompt].join('\n');
export function recallTarget({spec,plan,previous,prior}){
  const old=Number.isInteger(previous?.round)?lessonFor({...spec,swap:previous.swap},previous.round):null;
  const prev=Number.isInteger(prior?.round)?lessonFor(spec,prior.round)?.questions[prior.index]:null;
  const exclude=new Set((old?.questions||[]).map(signature));
  let best;
  for(let i=1;i<=12;i++){
    const round=((prior?.round??previous?.round??0)+i)%100;
    const lesson=lessonFor(spec,round);
    if(!lesson)return;
    for(const [index,q] of lesson.questions.entries()){
      if(prev&&signature(q)===signature(prev))continue;
      const fresh=!exclude.has(signature(q));
      if(!best||fresh)best={title:lesson.title,round,index,q};
      if(fresh)break;
    }
    if(best&&!exclude.has(signature(best.q)))break;
  }
  if(!best)return;
  const {title,round,index,q}=best;
  const {prompt,voice,choices,correct,reason}=q;
  return {id:crypto.randomUUID(),subject:spec.subject,title,...plan,
    footprint:{topic:spec.id,unit:spec.unit,grade:spec.grade,round,index},
    question:{prompt,voice,choices,correct,reason}};
}

export function addRecallSheets(job,regular){
  const sheets=[];
  for(const child of job.children){
    const sheet=regular.find(s=>s.id===child.id);
    const targets=sheet?.targets.slice()||[],notified=new Set(child.notified||[]);
    for(const note of recallQueue(child,job.now)){
      if(targets.length>=100||note.plan.due>taiwanDay(job.now))break;
      if(notified.has(note.plan.anchor))continue;
      const target=recallTarget(note);
      if(target)targets.push(target);
    }
    if(targets.length)sheets.push({id:child.id,rev:child.rev,name:child.name,targets});
  }
  return sheets;
}

export function recallAnswer(target,choice,now){
  const {title,subject,question:q,anchor,due,stage,footprint:f}=target;
  const {topic,unit:mailUnit,grade,round,index}=f;
  const [, ,part,edition,skill]=mailUnit.split('.');
  const story=['story','daily'].includes(part),unit=story?edition:skill;
  const area=story?part:edition==='free'?'school':'book';
  const success=choice===q.correct;
  const today=taiwanDay(now),sunday=new Date(today*day).getUTCDay()===0;
  const time=sunday&&now>=today*day+12*3600000?(today+1)*day-8*3600000:now;
  const base={subject,grade,time,answeredAt:now,term:story?0:+part,publisher:story?'':edition};
  const id='fr-'+crypto.randomUUID();
  const entry={...base,id,area,unit,kind:'activity',task:'footprint-review',title,helped:!success,
    success,mailUnit,review:{topic,anchor,stage,due,round,index}};
  const result={saved:true,footprint:true,correct:q.correct,reason:q.reason,
    next:success&&stage===0?reviewDate(today+delays[1]):null};
  if(success)return {entry,result};
  const answer=q.choices[q.correct],prompt=(q.voice?q.voice+'\n':'')+q.prompt;
  const key='mail:'+mailUnit+':'+prompt+':'+answer;
  const miss={...base,id:id+'-0',kind:'drill',task:'mail-miss',key,success:false,mailUnit,
    item:{key,number:1,skill:unit,title,prompt,voice:q.voice,choices:q.choices,answer,selected:q.choices[choice],reason:q.reason}};
  return {entry,miss,result};
}
