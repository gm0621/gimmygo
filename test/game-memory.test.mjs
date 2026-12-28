import test from 'node:test';
import assert from 'node:assert/strict';
import {comparisonJob,comparisonSample,samplePersonalReport} from '../family/coach-sample.mjs';
import {collectPractice,practiceEmail} from '../family/practice-report.mjs';
import {advanceBoost} from '../school/boost.mjs';

const now=Date.parse('2026-12-28T10:00:00+08:00');
const fixture=(slot=0)=>comparisonSample(slot,now,true);
const recent=ctx=>collectPractice({...ctx,practiceSince:ctx.scope.practiceSince,name:'Test',ids:[ctx.events.at(-1).id]}).summary;
function send(ctx,input){
  const {response,change,error}=advanceBoost(ctx,input);
  assert.ok(!error,error);
  if(change){
    ctx.state=change.state;
    if(change.entry)ctx.events.push(change.entry);
  }
  ctx.now++;
  return response;
}
const open=ctx=>send(ctx,{action:'boost_open',game:99,level:'custom',pick:'custom'});
function finish(ctx,pattern){
  let result;
  for(const mark of '111'+pattern){
    const q=open(ctx),s=ctx.state.session;
    const t=q.teaching?s.guide.steps[q.index]:s.questions[q.index];
    if(mark==='h')send(ctx,{action:'boost_hint',qid:q.qid});
    result=send(ctx,{action:'boost_answer',qid:q.qid,choice:(t.correct+Number(mark==='0'))%t.choices.length});
  }
  return result.round;
}

test('one learner, different concepts and strategies, matching scoped links and personal samples',()=>{
  const job=comparisonJob(now,true);
  const {summary}=collectPractice({...job,events:[...job.events,...job.events].reverse()});
  assert.deepEqual(summary.topics.map(t=>[t.play,t.level,t.focus,t.pick]),[
    ['星星巧克力','transfer','hint',{name:'星星巧克力',rounds:2,solo:4,reason:'preferred'}],
    ['小小郵差','rebuild','miss',{name:'小小郵差',rounds:2,solo:4,reason:'preferred'}]
  ]);
  const keys=[crypto.randomUUID(),crypto.randomUUID()];
  const mail=practiceEmail(JSON.parse(JSON.stringify(summary)),{keys,pause:crypto.randomUUID()});
  const sample=samplePersonalReport(now);
  for(const [i,t] of summary.topics.entries()){
    const ctx=fixture(i),q=open(ctx);
    assert.equal(q.coach.game,t.play);
    assert.equal(q.coach.gameReason,'preferred');
    assert.equal(q.coach.level,t.level);
    assert.equal(q.coach.focus,t.focus);
    assert.equal(open(structuredClone(ctx)).qid,q.qid);
    assert.doesNotMatch(JSON.stringify(q),/gameHistory|solo|previous|guideRetries|fr-|custom/);
    assert.ok(mail.text.includes('mode=boost#'+keys[i]));
    assert.ok(sample.text.includes('receipt=personal&slot='+i));
    for(const body of [mail.text,mail.html,sample.text,sample.html]){
      assert.ok(body.includes('下一回 · '+t.play));
      assert.ok(body.includes('4 / 6 題'));
    }
  }
  assert.doesNotMatch(mail.html,/demo=|receipt=|fr-|試寄/);
  assert.equal(sample.html.split('href=').length,3);
});

test('same concept on an earlier notebook item informs a fresh game without granting access to the other item',()=>{
  const older=fixture(),ctx=fixture();
  const old=older.events[0];
  old.item.key=old.key+='-older';
  for(const row of older.events){
    row.time-=4*86400000;
    if(row.answeredAt)row.answeredAt-=4*86400000;
    row.key=old.key;
  }
  ctx.events=[...older.events,...ctx.events.slice(0,5)];
  const t=recent(ctx).topics[0];
  assert.equal(t.play,'星星巧克力');
  assert.equal(t.pick.rounds,2);
  assert.equal(t.count,1);
  assert.ok(!t.sets[0].progress);
  assert.deepEqual(t.scope.refs,ctx.scope.refs);
  assert.ok(!JSON.stringify(t).includes(old.id));
  assert.equal(open(ctx).coach.game,t.play);
  assert.ok(finish(ctx,'111').passed);
  assert.ok(open(ctx).done);
});

test('no history is shared between learners, and ties, sparse records or missing evidence rotate normally',()=>{
  const a=fixture(),b=fixture();
  for(const e of b.events)if(e.practice?.coach?.game)e.practice.coach.game=3-e.practice.coach.game;
  assert.equal(open(a).coach.game,'星星巧克力');
  assert.equal(open(b).coach.game,'果凍切切樂');
  assert.equal(open(a).coach.game,'星星巧克力');
  const tied=comparisonSample(1,now);
  assert.equal(open(tied).coach.gameReason,undefined);
  for(const alter of [
    ctx=>{ctx.scope.practiceSince=ctx.events.at(-3).answeredAt},
    ctx=>{ctx.now+=29.5*86400000},
    ctx=>{ctx.events.at(-4).practice.coach.topic='b3.height'},
    ctx=>{ctx.events.at(-4).practice.coach.path='garden'},
    ctx=>{const p=ctx.events.at(-4).practice;p.hints=1;delete p.hinted},
    ctx=>{ctx.events.at(-4).practice.guideRetries=[-1,0,0]}
  ]){
    const ctx=fixture();
    alter(ctx);
    const topic=recent(ctx).topics[0];
    assert.equal(topic.pick,undefined);
    const q=open(ctx);
    assert.equal(q.coach.game,'果凍切切樂');
    assert.equal(q.coach.gameReason,undefined);
    assert.equal(topic.play,q.coach.game);
  }
});

test('same-game plateau triggers a different game with support, then a fresh decision and a delayed check',()=>{
  const ctx=fixture();
  const q=open(ctx);
  assert.equal(q.coach.game,'星星巧克力');
  assert.equal(q.coach.level,'transfer');
  assert.equal(finish(ctx,'11h').passed,false);
  const t=recent(ctx).topics[0];
  assert.equal(t.pick.reason,'switch');
  assert.equal(t.pick.name,'星星巧克力');
  assert.equal(t.pick.rounds,3);
  assert.equal(t.play,'果凍切切樂');
  assert.match(practiceEmail(recent(ctx),{sample:true}).text,/連續兩回/);
  const retry=open(ctx);
  assert.equal(retry.coach.game,t.play);
  assert.equal(retry.coach.level,'rebuild');
  assert.equal(retry.coach.gameReason,'switch');
  assert.equal(finish(ctx,'100').passed,false);
  assert.equal(open(ctx).coach.game,'星星巧克力');
  const done=finish(ctx,'111');
  assert.ok(done.passed&&done.next);
  assert.ok(open(ctx).done);
  const final=recent(ctx).topics[0];
  assert.equal(final.status,'mastered');
  assert.ok(!final.pick&&!final.scope);
});
