import {trackRounds} from '../family/foundations.mjs?v=89';
import {recallCoach,practiceVote} from '../family/recall-coach.mjs?v=97';
import {weeklyOrigin} from '../family/weekly-game-result.mjs?v=97';
import {needsGuide,guidePlan,startGuide,answerGuide} from './guidance.mjs?v=40';
import {readable,summarize,trainingEntry} from './exam-history.mjs?v=40';
import {similarPool} from './similar.mjs?v=39';
import {nextSet,continuationSet,easeNext} from './adaptive.mjs?v=97';
import {gradeSet} from './training-core.mjs?v=39';
import {scheduleAfter,taiwanDay} from './retention.mjs?v=34';
import {lessonTitle} from '../family/coach.mjs?v=36';

const stamp=day=>{
  const d=new Date(day*86400000);
  return d.getUTCFullYear()+'/'+(d.getUTCMonth()+1)+'/'+d.getUTCDate()+'（週'+'日一二三四五六'[d.getUTCDay()]+'）';
};
function question(q){
  const choices=q.choices.slice();
  for(let i=choices.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [choices[i],choices[j]]=[choices[j],choices[i]];
  }
  return {...q,id:crypto.randomUUID(),choices,correct:choices.indexOf(q.choices[q.correct])};
}
function makeSession(note,slot,ctx,history){
  const pool=similarPool(note.unit,note.item);
  if(pool.length<3)return null;
  // Rotate through the same curriculum bank, starting past the delayed
  // question that just reopened this note.
  const offset=3*(note.rounds||0)+(note.lastReview?1+note.lastReview.review.stage:0);
  const latest=history.latest.get(note.practice);
  // Existing result links can predate switchGame. Only use the latest
  // eligible game in this link's scope, never instructions in a URL.
  const switchGame=!ctx.scope.weeklyFrom&&latest?.practice.coach?.game&&
    (ctx.scope.refs[slot].switchGame===true||weeklyOrigin(latest)||latest.weeklyRetry===true);
  const lesson=recallCoach(note,ctx.coaching?.[note.exam.id],pool,ctx.now,history,switchGame);
  if(switchGame&&!lesson?.coach.previousGame)return null;
  const questions=(lesson?.coach.level?continuationSet(lesson,offset,note.practice):
    nextSet(lesson?.independent||pool,offset,note.practice)).map(question);
  if(lesson)return {slot,rounds:note.rounds||0,choices:[],hints:[false,false,false],
    ...(switchGame?{posted:Math.min(latest.time,ctx.now+7*86400000)}:{}),
    questions,guide:startGuide(lesson),coach:lesson.coach};
  const guide=needsGuide(note.streak)?startGuide(guidePlan(pool,note.practice,questions.map(q=>q.prompt))):null;
  return {slot,rounds:note.rounds||0,choices:[],hints:[false,false,false],questions,guide};
}
function scopeNotes(ctx,opening){
  const {unit,refs,practiceSince=0}=ctx.scope;
  const gameHistory=new Map(),latest=new WeakMap();
  const votes=[],recent=new Map(),struggles=new Map(),eligible=new Set(),seen=new Set();
  const rows=ctx.events.filter(e=>{
    if(!readable(e)||seen.has(e.id))return false;
    seen.add(e.id);return true;
  });
  const history=summarize(rows,{onPractice(r,note){
    if(!opening||!ctx.coaching||note.unit!==unit)return;
    const vote=practiceVote(note,r,ctx.now,practiceSince,gameHistory);
    trackRounds(struggles,note,r.practice,vote);
    if(!vote)return;
    eligible.add(r.practice);
    latest.set(r.practice,r);
    votes.push(vote);
    recent.set(note,[...(recent.get(note)||[]),vote].slice(-2));
  }});
  const notes=refs.map(ref=>history.notebook.find(n=>n.unit===unit&&n.exam.id===ref.parent&&
    n.item.number===ref.number&&(n.lastReview?.id||null)===ref.review));
  return {notes,votes,recent,struggles,eligible,gameHistory,latest};
}

// Run on the server for mail links. The public sample reuses this function
// with fictional events in memory. Only "response" can cross the API.
export function advanceBoost(ctx,input){
  const {sample,now}=ctx,opening=input.action==='boost_open';
  const history=scopeNotes(ctx,opening),{notes}=history;
  const state=structuredClone(ctx.state),won=state.won||[];
  const remaining=notes.flatMap((n,i)=>n&&!n.resolved&&!won.includes(i)?[i]:[]);
  const slot=remaining[0],note=notes[slot];
  if(!note){
    if(!opening)return {error:'changed'};
    const next=notes.flatMap(n=>n?.plan?[n.plan.due]:[]).sort((a,b)=>a-b)[0];
    return {response:{done:true,sample,subject:ctx.scope.unit.split('.')[0],mastered:won.length,next:next!=null?stamp(next):null}};
  }
  let run=state.session;
  const fresh=!run||run.slot!==slot||run.rounds!==(note.rounds||0);
  if(fresh){
    if(!opening)return {error:'changed'};
    run=makeSession(note,slot,ctx,history);
    if(!run||ctx.scope.weeklyFrom&&!run.coach?.game)return {response:{unavailable:true,sample}};
    state.session=run;
  }
  const g=run.guide,teaching=g&&g.index<g.steps.length;
  const index=teaching?g.index:run.choices.length,q=teaching?g.steps[index]:run.questions[index];
  if(opening){
    const subject=note.exam.subject;
    const response={sample,qid:q.id,title:lessonTitle({subject,key:note.unit}),subject,
      ...(run.coach?{coach:{method:run.coach.method,change:run.coach.change,supported:run.coach.supported,focus:run.coach.focus,
        ...(run.coach.basic?{foundation:run.coach.label}:{}),
        ...(run.coach.game?{game:run.coach.gameTitle,gameReason:run.coach.gameReason}:{}),
        ...(run.coach.previousGame?{previousGame:run.coach.previousGame}:{}),
        level:run.coach.level,preferred:run.coach.preferred,stalled:run.coach.stalled}}:{}),
      ...(teaching?{teaching:true,step:q.name,goal:q.goal,art:g.retries[index]&&q.retryArt?q.retryArt:q.art}:
        q.step?{step:q.step,goal:q.goal}:{}),
      prompt:q.prompt,voice:q.voice,choices:q.choices,index,round:run.coach?run.rounds+1:(state.redos||0)+1,
      remaining:remaining.length,help:!teaching&&run.hints[index]?q.hint:null,
      marks:teaching?Array(index).fill('pass'):run.choices.map((choice,i)=>choice!==run.questions[i].correct?'miss':run.hints[i]?'hint':'pass')};
    return {response,change:fresh?{state}:null};
  }
  if(q.id!==input.qid)return {error:'changed'};
  if(input.action==='boost_hint'){
    if(teaching)return {error:'changed'};
    const used=run.hints[index];
    run.hints[index]=true;
    return {response:{help:q.hint,sample},change:used?null:{state}};
  }
  if(input.action!=='boost_answer'||!Number.isInteger(input.choice)||input.choice<0||input.choice>=q.choices.length)
    return {error:'invalid'};
  if(teaching){
    const checked=answerGuide(g,input.choice);
    // If the full model was still too hard, compare the chosen distractor
    // with the right answer. Keep the original receipt and rotate the qid.
    if(run.coach?.game&&checked.correct!==input.choice&&q.choices.length>2){
      const choices=[q.choices[q.correct],q.choices[input.choice]];
      g.steps[index]=question({...g.steps[index],choices,correct:0,goal:'先比一比這兩個選項，再試一次。'});
    }
    return {response:{sample,...checked},change:{state}};
  }
  run.choices.push(input.choice);
  const response={saved:true,sample,correct:q.correct,reason:q.reason};
  if(index<2){
    if(run.coach?.level&&(run.hints[index]||input.choice!==q.correct)){
      run.questions[index+1]=question(easeNext(run.questions[index+1]));
    }
    return {response,change:{state}};
  }
  const practice=gradeSet(run.questions,run.choices,run.hints);
  if(g)practice.guideRetries=g.retries;
  if(run.coach){
    const {method,topic,path,basic,game}=run.coach;
    practice.coach={method,topic,...(path?{path}:{}),...(basic?{basic}:{}),...(game?{game}:{})};
    // Preserve the earliest eligible game, not the subscription timestamp.
    // A report after a restart must not recommend from the old run.
    if(game&&ctx.scope.practiceSince)practice.coach.firstPlay=run.coach.firstPlay??now;
  }
  const entry=trainingEntry(note,practice);
  entry.answeredAt=now;
  // Retain only the reporting week. Never copy the access key, source
  // question id or family details from the link into the notification.
  if(ctx.scope.weeklyFrom&&practice.coach?.game)entry.weeklyFrom=ctx.scope.weeklyFrom;
  if(run.coach?.previousGame)entry.weeklyRetry=true;
  // A midweek preview and a Sunday-night launch both go to the report
  // following the source week. Keep actual answer time for spaced review.
  entry.time=Math.max(now,note.exam.time,note.lastReview?.time||0,ctx.scope.weeklyFrom||0,run.posted||0);
  const local=new Date(now+8*3600000);
  if(local.getUTCDay()===0&&local.getUTCHours()>=20)
    entry.time=Math.max(entry.time,(taiwanDay(now)+1)*86400000-8*3600000);
  delete state.session;
  if(practice.success){
    state.won=[...won,slot];
    state.redos=0;
  }else state.redos=(state.redos||0)+1;
  response.round={right:practice.right,hints:practice.hints,passed:practice.success,
    ...(ctx.scope.weeklyFrom?{report:stamp(taiwanDay(ctx.scope.weeklyFrom)+6)}:{}),
    guideNext:run.coach?!practice.success:practice.right<3&&needsGuide((note.streak||0)+1),
    more:remaining.length>1,next:practice.success?stamp(scheduleAfter(entry).due):null};
  return {response,change:{state,entry}};
}
