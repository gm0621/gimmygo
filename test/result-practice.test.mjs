import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleResults,sampleResultEmail} from '../family/result-sample.mjs';
import {collectResults,resultEmail} from '../family/result-mail.mjs';
import {advanceBoost} from '../school/boost.mjs';
import {readable,summarize,trainingEntry} from '../school/exam-history.mjs';
import {taiwanDay} from '../school/retention.mjs';
import {boostRequest} from '../supabase/functions/weekly-mail/boost.mjs';

const now=Date.parse('2026-12-27T21:30:00+08:00'),uuid=()=>crypto.randomUUID();
function make(slot=0){
  const job=sampleResults(now-4000,true);
  const scope=collectResults(job).summary.groups.strengthen[slot].scope;
  const ctx={now,scope,sample:false,events:job.events,state:{}};
  const step=(input={action:'boost_open'})=>{
    const {change,response,error}=advanceBoost(ctx,input);
    assert.ok(!error,error);
    if(change){
      ctx.state=change.state;
      if(change.entry){
        assert.ok(readable(change.entry));
        ctx.events.push(change.entry);
      }
    }
    ctx.now++;
    return response;
  };
  const answer=(right=true)=>{
    const q=step(),question=ctx.state.session.questions[q.index];
    const choice=right?question.correct:(question.correct+1)%q.choices.length;
    return step({action:'boost_answer',qid:q.qid,choice,success:true});
  };
  return {step,answer,ctx};
}

test('one opaque practice URL per pending unit, no new links for passed or first checks',()=>{
  const job=sampleResults(now,true);
  const {summary}=collectResults(job);
  const keys=[uuid(),uuid()];
  const mail=resultEmail(summary,{pause:uuid(),keys});
  for(const part of [mail.html,mail.text]){
    assert.equal(part.match(/立即加強練習 ›|立即加強練習 https:/g).length,2);
    for(const key of keys)assert.equal(part.split('mode=boost#'+key).length,2);
    assert.ok(part.indexOf('等值分數')<part.indexOf(keys[0]));
    assert.ok(part.indexOf('物品的顏色')<part.indexOf(keys[1]));
    assert.doesNotMatch(part,/demo-miss|miss-color|math\.4\.2|retry-color/);
    assert.ok(!part.split('還需加強')[0].includes('mode=boost'));
  }
  assert.match(sampleResultEmail(now).html,/mode=boost&amp;demo=1&amp;slot=1/);
  const onlyPassed=collectResults({...job,ids:['retained','again']});
  assert.doesNotMatch(resultEmail(onlyPassed.summary,{pause:uuid()}).html,/mode=boost/);
});

test('hint persists after reopening, incorrect and helped rounds cannot schedule, clean retry schedules from Taiwan answer date',()=>{
  const {step,answer,ctx}=make();
  const q=step();assert.deepEqual(step(),q);
  assert.equal(q.index,0);assert.ok(!q.help);assert.match(q.title,/等值分數/);
  for(const field of ['correct','reason','events','scope','parent','key','name'])assert.ok(!(field in q));
  const tip=step({action:'boost_hint',qid:q.qid});assert.ok(tip.help);
  assert.equal(step().help,tip.help);
  answer();assert.equal(step().index,1);assert.deepEqual(step().marks,['hint']);
  assert.equal(advanceBoost(ctx,{action:'boost_answer',qid:q.qid,choice:1}).error,'changed');
  answer();const helped=answer().round;
  assert.deepEqual([helped.right,helped.hints,helped.passed,helped.next],[3,1,false,null]);
  assert.notEqual(step().prompt,q.prompt);
  answer(false);answer();assert.equal(answer().round.passed,false);
  assert.equal(ctx.events.at(-1).practice.mistakes.length,1);
  answer();answer();const win=answer().round;
  assert.equal(win.passed,true);assert.equal(win.next,'2026/12/30（週三）');
  assert.ok(step().done);
  assert.equal(step().next,win.next);
  const history=summarize(ctx.events);
  assert.equal(history.pending.length,1);assert.match(history.pending[0].unit,/color/);
  const note=history.notebook.find(n=>n.item.skill==='m96');
  assert.equal(note.plan.due,taiwanDay(now)+3);
  assert.equal(note.plan.stage,0);
  assert.equal(ctx.events.at(-1).time,Date.parse('2026-12-28T00:00:00+08:00'));
});

test('separate English and math sessions, cross-device completion and a later miss stay outside an old link',()=>{
  const english=make(1),math=make();
  assert.equal(english.step().subject,'english');assert.ok(english.step().voice);
  const {ctx,step}=math;
  const q=step();
  assert.equal(advanceBoost(english.ctx,{action:'boost_answer',qid:q.qid,choice:0}).error,'changed');
  const note=summarize(ctx.events).pending.find(n=>n.unit===ctx.scope.unit);
  const entry=trainingEntry(note,{right:3,hints:0,success:true,mistakes:[]});
  ctx.events.push({...entry,time:now,answeredAt:now});
  assert.equal(advanceBoost(ctx,{action:'boost_answer',qid:q.qid,choice:0}).error,'changed');
  assert.ok(step().done);
  ctx.events.push({...note.exam,id:'later-miss',time:now+1});
  assert.ok(step().done);
  assert.equal(english.step().index,0);
});

test('matching late retry returns its receipt and missing or expired capabilities cannot grade',async()=>{
  const {ctx,step}=make(),q=step(),key=uuid(),attempt=uuid();
  let receipt,expired=false,writes=0;
  const api={uuid:s=>/^[0-9a-f-]{36}$/.test(s),reply:(body,status=200)=>({body,status}),
    admin:async(action,p)=>{
      if(expired)return {error:'expired'};
      if(receipt&&p.attempt===attempt)return {receipt};
      if(action==='boost_context')return ctx;
      assert.equal(action,'boost_save');writes++;
      if(writes===1)return {error:'stale'};
      receipt=p.receipt;return {ok:true};
    }};
  const req={key,attempt,qid:q.qid,action:'boost_answer',choice:0};
  const first=await boostRequest(req,api);
  assert.ok(first.body.saved);assert.equal(writes,2);
  assert.deepEqual(await boostRequest(req,api),first);assert.equal(writes,2);
  assert.equal((await boostRequest({...req,choice:3},api)).status,400);
  assert.equal((await boostRequest({...req,key:null},api)).status,400);
  expired=true;
  assert.equal((await boostRequest(req,api)).status,410);
});
