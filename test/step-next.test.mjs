import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleJob} from '../family/step-sample.mjs';
import {collectSteps,stepEmail} from '../family/step-report.mjs';
import {resumePlan,guidedLesson} from '../family/step-next.mjs';
import {gradeRound,lessonFor,stepSpec} from '../family/step-lesson.mjs';
import {stepResults} from '../family/week.mjs';
import {skills} from '../school/books.mjs';
import {math} from '../classroom/math.mjs';
import {english} from '../classroom/english.mjs';
import {createHandler} from '../supabase/functions/weekly-mail/service.mjs';
import {sendResults} from '../supabase/functions/weekly-mail/results.mjs';

const uuid=()=>crypto.randomUUID(),now=Date.parse('2026-12-20T20:14:00+08:00');
const seed=()=>({...sampleJob(now),scope:{id:'b3.height',subject:'english',grade:3}});
function answer(plan,wrong=-1,hint=-1,method=plan.lesson.method){
  const {round,lesson}=plan;
  const choices=guidedLesson(plan,method).questions.map((q,i)=>i===wrong?(q.correct+1)%q.choices.length:q.correct);
  return {choices,round,method,swap:lesson.swap,hints:[hint===0,hint===1],attempt:uuid()};
}
function play(job,plan,wrong,hint){
  const data=answer(plan,wrong,hint);
  const entries=gradeRound(plan.lesson,data,++job.now);
  job.events.push(...entries);
  return resumePlan(job);
}
test('one button per help topic in both bodies, stable keys even when the provider retries',async()=>{
  const job=seed(),key=uuid(),pause=uuid();
  const {summary}=collectSteps(job);
  assert.deepEqual(summary.topics.map(t=>!!t.scope),[true,false,false]);
  const {text,html}=stepEmail(summary,{pause,keys:[key,uuid(),uuid()]});
  for(const body of [html,text]){
    assert.equal(body.split('繼續練習').length,2);
    assert.ok(body.includes('mode=continue#'+key));
    assert.ok(body.indexOf(key)<body.indexOf('等值分數'));
    assert.match(body,/7 天/);
    assert.doesNotMatch(body,/b3.height|fp-[a-f0-9-]{36}|demo=continue/);
  }
  const id=uuid(),deliveries=[],states=[];
  const jobs=[{...job,id,lease:uuid(),isStep:true},{id,lease:uuid(),isStep:true,retry:true},{...job,id:uuid(),lease:uuid(),isStep:true}];
  await sendResults(uuid(),{uuid:k=>[key,pause].includes(k),sleep:async()=>{},admin:async(a,p)=>{
    if(a==='take_results')return jobs.shift()||{empty:true};
    if(a==='prepare_results')return {address:'a@example.invalid',pause,summary,keys:p.id===id?[key,null,null]:[]};
    if(a==='settle_results')states.push(p.result);
  },deliver:async(address,mail,ref)=>{
    deliveries.push({address,mail,ref});return deliveries.length===1?'retry':'accepted';
  }});
  assert.deepEqual(states,['retry','accepted','retry']);
  assert.equal(deliveries.length,2);
  assert.deepEqual(deliveries[0],deliveries[1]);
});
test('starts from the actual missed item, responds to hints and repeated difficulty, closes after two clean pairs',()=>{
  const job=seed(),a=resumePlan(job);
  assert.equal(a.lesson.method,'s');
  assert.equal(a.preferred,true);
  assert.equal(a.focus.index,1);
  assert.match(guidedLesson(a).model.voice,/He's tall/);
  const b=play(job,a,-1,0);
  assert.equal(b.support,'hint');
  assert.equal(b.clean,0);
  assert.equal(b.stuck,true);
  assert.notEqual(b.lesson.method,a.lesson.method);
  assert.deepEqual(guidedLesson(b).model,guidedLesson(a).questions[0]);
  const c=play(job,b,1,0);
  assert.equal(c.support,'miss');
  assert.equal(c.focus.index,1);
  const d=play(job,c);
  assert.equal(d.clean,1);
  const e=play(job,d,0);
  assert.equal(e.clean,0);
  const f=play(job,e);
  assert.deepEqual(play(job,f),{complete:true,clean:2});
  const {summary}=collectSteps({...job,ids:[job.events.at(-1).id]});
  assert.equal(summary.topics[0].state,'mastered');
  assert.ok(!summary.topics[0].scope);
  assert.doesNotMatch(stepEmail(summary,{pause:uuid(),keys:[uuid()]}).text,/繼續練習/);
});
test('short banks, school, story, daily and textbook lessons keep the prior warm-up out of grading',()=>{
  for(const subject of ['math','english']){
    const topics=[
      ...Object.keys(skills[subject]).map(k=>['b4.'+k,4]),
      ...Array.from({length:48},(_,i)=>['s'+(1+Math.floor(i/8))+(i%8<4?'1':'2')+(i%4+1),1+Math.floor(i/8)]),
      ...(subject==='math'?math:english).map(t=>['r'+t[0],Number(t[0][0])||7]),
      ...Array.from({length:6},(_,i)=>['d'+(i+1),i+1])];
    for(const [id,grade] of topics){
      const scope={id,subject,grade},spec=stepSpec({...scope,method:'v'});
      const original=lessonFor(spec,0),wrong=original.questions.map(q=>(q.correct+1)%q.choices.length);
      const entry=gradeRound(spec,{attempt:uuid(),round:0,choices:wrong,hints:[false,false]},now)[0];
      const job={scope,events:[entry],now,stepSince:now-1000};
      let plan=resumePlan(job);
      for(const turn of [0,1,2]){
        const lesson=guidedLesson(plan);
        const name=subject+'/'+id+'/'+turn;
        assert.equal(new Set([lesson.model,...lesson.questions].map(q=>q.prompt+' '+q.voice)).size,3,name);
        assert.doesNotMatch(JSON.stringify(lesson),/undefined|NaN|\[object Object\]/,name);
        if(turn===0)assert.deepEqual(lesson.model,original.questions[0],name);
        if(turn===1)assert.equal(plan.stuck,true,name);
        assert.deepEqual(lesson.questions,lessonFor(plan.lesson,plan.round).questions,name);
        plan=play(job,plan,turn===0?1:-1);
      }
      assert.equal(plan.complete,true);
    }
  }
});
test('legacy records do not invent a missed question and unrelated concepts never contribute',()=>{
  const job=seed();
  delete job.events.at(-1).mailQuiz.round;
  assert.ok(!resumePlan(job).focus);
  assert.ok(!resumePlan({...job,stepSince:now}));
  assert.ok(!resumePlan({...job,scope:{...job.scope,grade:5}}));
  assert.ok(!resumePlan({...job,scope:{...job.scope,id:'b3.age'}}));
});
test('server verifies the link, rebuilds the scored pair, handles Sunday and lost replies without leaking history',async()=>{
  const job=seed(),resume=uuid(),rows=[];
  let consent=true;
  const handler=createHandler({env:()=> 'fake',fetcher:async(url,opts)=>{
    const {action,payload}=JSON.parse(opts.body);
    if(payload.key!==resume||!consent)return Response.json({error:'expired'});
    if(action==='continue_context')return Response.json({...job,rev:10,owner:'PRIVATE',
      savedAt:rows.find(e=>e.id==='fp-'+payload.attempt)?.time});
    if(action==='continue_save'){
      assert.deepEqual(payload.scope,job.scope);
      assert.equal(payload.rev,10);
      rows.push(...payload.entries);job.events.push(...payload.entries);
      return Response.json({saved:true});
    }
    throw Error('unexpected');
  }});
  const call=data=>handler(new Request('https://example.invalid',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({resume,action:'step_open',...data})}));
  for(const opt of [{resume:'bad'},{child:uuid()},{key:uuid()}])assert.equal((await call(opt)).status,400);
  assert.equal((await call({resume:uuid()})).status,410);
  const info=await (await call({lesson:{subject:'math'}})).json();
  assert.doesNotMatch(JSON.stringify(info),/PRIVATE|events|marks|fp-|小橘子|answeredAt/);
  const fields={action:'step_submit',...answer(info.plan,1),score:100,week:-1,scope:{id:'b4.m95'}};
  assert.equal((await call({...fields,round:22})).status,409);
  assert.equal((await call({...fields,choices:[-1,1]})).status,400);
  const saved=await (await call(fields)).json();
  assert.equal(saved.cutoff,'12/27');assert.equal(saved.next.clean,0);
  assert.deepEqual(await (await call(fields)).json(),saved);
  assert.equal(rows.length,2);
  assert.equal(rows[0].mailQuiz.right,1);
  assert.equal(rows[0].time,Date.parse('2026-12-21T00:00:00+08:00'));
  assert.equal(rows[1].task,'mail-miss');
  assert.match(stepResults(rows)[0],/身高與外表.*答對 1\/2/);
  consent=false;
  assert.equal((await call(fields)).status,410);
});
