import test from 'node:test';
import assert from 'node:assert/strict';
import {weeklyRetryContext,weeklyResultJob,sampleWeeklySwitch} from '../family/coach-sample.mjs';
import {collectPractice,practiceEmail} from '../family/practice-report.mjs';
import {advanceBoost} from '../school/boost.mjs';
import {report} from '../family/week.mjs';
import {gameName} from '../family/reteach.mjs';

const now=Date.parse('2026-12-28T10:00:00+08:00');
const last=ctx=>ctx.events.at(-1);
const summary=ctx=>collectPractice({...ctx,name:'Demo',ids:[last(ctx).id]}).summary;
function send(ctx,input){
  const {response,change,error}=advanceBoost(ctx,input);
  assert.ok(!error,error);
  if(change)ctx.state=change.state;
  if(change?.entry)ctx.events.push(change.entry);
  ctx.now++;
  return response;
}
const open=ctx=>send(ctx,{action:'boost_open',game:1,switchGame:false,level:'challenge'});
function answer(ctx,mark){
  const q=open(ctx),s=ctx.state.session;
  const task=q.teaching?s.guide.steps[q.index]:s.questions[q.index];
  if(mark==='h')send(ctx,{action:'boost_hint',qid:q.qid});
  return send(ctx,{action:'boost_answer',qid:q.qid,choice:(task.correct+Number(mark==='0'))%task.choices.length});
}
function play(ctx,pattern){
  let response;
  for(const mark of pattern)response=answer(ctx,mark);
  return response.round;
}

test('two scoped recommendations and the demo match the bank item, game and pace on open',()=>{
  const job=weeklyResultJob(now,true);
  const {summary:data}=collectPractice(job);
  const keys=data.topics.map(()=>crypto.randomUUID());
  const real=practiceEmail(data,{pause:crypto.randomUUID(),keys}),demo=sampleWeeklySwitch(now);
  for(const [i,t] of data.topics.entries()){
    const slot=t.scope.unit.startsWith('math.')?0:1;
    assert.ok(t.scope.refs[0].switchGame);
    const ctx=weeklyRetryContext(slot,now),prior=last(ctx).practice;
    const q=open(ctx),s=ctx.state.session;
    assert.equal(q.coach.previousGame,gameName(prior.coach));
    assert.equal(q.coach.game,t.play);
    assert.notEqual(q.coach.game,t.previousGame);
    assert.equal(q.coach.level,t.level);
    assert.equal(q.coach.foundation,t.task);
    assert.equal(q.coach.focus,slot?'miss':'hint');
    assert.equal(q.art.kind,slot?'pairs':'slice');
    const target=slot?prior.mistakes[0].prompt:prior.prompts[prior.hinted.indexOf(true)];
    assert.equal(s.guide.steps[2].prompt,target);
    assert.ok(!s.questions.some(q=>q.prompt===target));
    assert.equal(new Set(s.questions.map(q=>q.prompt)).size,3);
    assert.ok(!prior.prompts.includes(s.questions[2].prompt));
    assert.equal(open(ctx).qid,q.qid);
    for(const body of [real.html,real.text,demo.html,demo.text])assert.ok(body.includes(t.previousGame+' → '+t.play));
    assert.ok(real.text.includes('mode=boost#'+keys[i]));
    assert.ok(demo.text.includes('receipt=weeklySwitch&slot='+slot));
    assert.doesNotMatch(real.html,/demo=|receipt=|fr-|switchGame|weeklyFrom|undefined|NaN/);
    assert.doesNotMatch(JSON.stringify(q),/fr-|weeklyFrom|switchGame|correct|practiceSince/);
  }
});

test('weekly result changes even a leading game; old links and newer work respect progress',()=>{
  const ctx=weeklyRetryContext(1,now);
  delete ctx.scope.refs[0].switchGame;
  const previous=last(ctx).practice;
  const old=structuredClone(ctx);
  delete last(old).weeklyFrom;
  assert.equal(open(old).coach.game,gameName(previous.coach));
  assert.notEqual(open(ctx).coach.game,gameName(previous.coach));
  const duplicate=structuredClone(ctx);
  const oldQ=open(duplicate);
  const pass=play(ctx,'111111');
  assert.ok(pass.passed&&pass.next);
  duplicate.events=ctx.events;
  assert.equal(advanceBoost(duplicate,{action:'boost_answer',choice:0,qid:oldQ.qid}).error,'changed');
  assert.ok(open(duplicate).done);
  assert.equal(summary(ctx).topics[0].status,'mastered');
});

test('hint, multiple misses, another hint and then an independent pass rotate games without crediting guidance',()=>{
  const ctx=weeklyRetryContext(1,now);
  const length=ctx.events.length;
  assert.equal(open(ctx).coach.level,'steady');
  play(ctx,'111');
  assert.equal(ctx.events.length,length);
  assert.equal(open(ctx).choices.length,2);
  answer(ctx,'h');
  assert.equal(open(ctx).choices.length,2);
  assert.equal(play(ctx,'11').passed,false);
  const first=last(ctx);
  assert.equal(first.weeklyRetry,true);
  assert.equal(first.weeklyFrom,undefined);
  assert.equal(summary(ctx).topics[0].scope.refs[0].switchGame,true);
  const retry=open(ctx);
  assert.equal(retry.coach.focus,'hint');
  assert.equal(retry.coach.level,'transfer');
  assert.notEqual(retry.coach.game,gameName(first.practice.coach));
  assert.equal(ctx.state.session.guide.steps[2].prompt,first.practice.prompts[0]);
  assert.equal(play(ctx,'11100h').passed,false);
  const p=last(ctx).practice;
  const plan=summary(ctx).topics[0];
  const q=open(ctx);
  assert.equal(q.coach.level,'rebuild');
  assert.equal(q.coach.focus,'miss');
  assert.equal(q.coach.game,plan.play);
  const {guide,questions}=ctx.state.session;
  assert.equal(guide.steps[2].prompt,p.mistakes[0].prompt);
  assert.ok(questions.some(q=>q.prompt===p.mistakes[1].prompt));
  assert.ok(questions.some(q=>q.prompt===p.prompts[2]));
  assert.ok(!p.prompts.includes(questions[2].prompt));
  assert.equal(play(ctx,'11111h').passed,false);
  assert.ok(!summary(ctx).next);
  const pass=play(ctx,'111111');
  assert.equal(pass.passed,true);
  assert.match(pass.next,/2026\/12\/31/);
  assert.ok(open(ctx).done);
  assert.equal(ctx.events.length,length+4);
  assert.equal(report(ctx.events,ctx.now).games[0].rounds,5);
  assert.ok(!summary(ctx).topics[0].scope);
});

test('midweek preview retries remain after the source event while review uses actual answer time',()=>{
  const ctx=weeklyRetryContext(0,now);
  const from=last(ctx).weeklyFrom;
  const before=now-86400000;
  for(const r of ctx.events){
    if(r.answeredAt)r.answeredAt-=86400000;
    r.time=r.weeklyFrom||r.time-86400000;
  }
  ctx.now=before;
  const q=open(ctx);
  assert.equal(q.art.kind,'slice');
  assert.equal(q.art.d,6);
  assert.equal(q.art.n,5);
  assert.equal(q.art.k,2);
  const pass=play(ctx,'111111');
  assert.equal(last(ctx).time,from);
  assert.match(pass.next,/2026\/12\/30/);
  assert.ok(open(ctx).done);
  assert.equal(report(ctx.events,now).games[0].replay,false);
});
