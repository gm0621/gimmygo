import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceBoost} from '../school/boost.mjs';
import {guidePlan,streakAfter,needsGuide} from '../school/guidance.mjs';
import {similarPool} from '../school/similar.mjs';
import {summarize} from '../school/exam-history.mjs';
import {samplePractice,sampleGuidedEmail} from '../family/practice-sample.mjs';
import {collectPractice,practiceEmail} from '../family/practice-report.mjs';

const now=Date.parse('2026-12-21T18:00:00+08:00');
const setup=()=>{
  const job=samplePractice(now,true);
  const ctx={scope:collectPractice(job).summary.topics[0].scope,now:now+1000,events:job.events,state:{}};
  const run=(input={action:'boost_open'})=>{
    const {change,response,error}=advanceBoost(ctx,input);
    assert.equal(error,undefined);
    if(change){
      ctx.state=change.state;
      if(change.entry)ctx.events.push(change.entry);
    }
    return response;
  };
  const answer=(ok=true)=>{
    const q=run();
    const session=ctx.state.session;
    const pos=(q.teaching?session.guide.steps:session.questions)[q.index].correct;
    return run({action:'boost_answer',qid:q.qid,choice:ok?pos:(pos+1)%q.choices.length});
  };
  return {ctx,run,answer};
};

test('count only completed missed rounds in the same correction cycle, never a hint alone',()=>{
  assert.equal(needsGuide([{right:1},{right:2}].reduce(streakAfter,0)),true);
  assert.equal(needsGuide([{right:1},{right:3,hints:2},{right:2}].reduce(streakAfter,0)),false);
  const job=samplePractice(now,true);
  const a=summarize(job.events).pending.find(n=>n.item.skill==='m96');
  assert.equal(a.streak,2);
  const replacement={...a.exam,id:'another',time:now+1000};
  assert.ok(!needsGuide(summarize([...job.events,replacement]).pending.find(n=>n.exam.id===replacement.id).streak));
  const partial=collectPractice({...job,practiceSince:now-3*60000});
  assert.ok(!partial.summary.topics.find(t=>t.title.includes('分數')).sets[0].support);
});

test('three checkpoints must pass before question 1, retry, re-open and stale answers cannot count',()=>{
  const {ctx,run,answer}=setup();
  const before=ctx.events.length,first=run();
  assert.equal(first.teaching,true);assert.equal(first.art,'split');
  assert.deepEqual(run(),first);
  for(const field of ['correct','reason','scope','parent','state','events','name','retry'])assert.ok(!(field in first));
  assert.equal(advanceBoost(ctx,{action:'boost_hint',qid:first.qid}).error,'changed');
  assert.equal(advanceBoost(ctx,{action:'boost_answer',qid:ctx.state.session.questions[0].id,choice:0}).error,'changed');
  const retry=answer(false);
  assert.ok(!retry.finished);assert.equal(run().index,0);assert.notEqual(run().qid,first.qid);
  assert.equal(advanceBoost(ctx,{action:'boost_answer',qid:first.qid,choice:0}).error,'changed');
  answer();assert.equal(run().index,1);answer(false);answer(false);answer();
  assert.ok(answer().finished);
  assert.equal(ctx.events.length,before);assert.equal(run().index,0);assert.ok(!run().teaching);
  assert.deepEqual(run().marks,[]);
  answer();answer();const win=answer().round;assert.equal(win.passed,true);assert.match(win.next,/12\/24/);
  assert.ok(run().done);assert.equal(ctx.events.length,before+1);
  const row=ctx.events.at(-1);assert.deepEqual(row.practice.guideRetries,[1,2,0]);
  const {summary}=collectPractice({...ctx,ids:[row.id],name:'demo'});
  const mail=practiceEmail(summary,{sample:true});
  assert.equal(summary.rounds,1);assert.equal(summary.right,3);
  assert.match(mail.html,/數塗色.*重試了 2 次/);assert.doesNotMatch(mail.text,/繼續加強練習/);
});

test('failure after guidance offers teaching again, hints alone return to adaptive practice',()=>{
  for(const hint of [false,true]){
    const {run,answer}=setup();answer();answer();answer();
    if(hint)run({action:'boost_hint',qid:run().qid});
    answer(hint);answer();const round=answer().round;
    assert.ok(!round.passed&&!round.next);assert.equal(round.guideNext,!hint);
    assert.equal(!!run().teaching,!hint);
  }
});

test('parent report pairs two scoped buttons with observed retries, a concrete question and a comprehension check',()=>{
  const mail=sampleGuidedEmail(now);
  for(const body of [mail.text,mail.html]){
    assert.match(body,/只改分母/);assert.match(body,/1\/4 和 2\/8/);
    assert.match(body,/選到球的顏色/);assert.match(body,/配顏色.*重試了 1 次/);
    assert.match(body,/怎麼知道孩子懂了/);
    assert.equal(body.split('繼續加強練習').length,3);
    assert.doesNotMatch(body,/retry-color|demo-miss|undefined|NaN/);
  }
  const job=samplePractice(now,true);
  for(const e of job.events){
    if(e.practice){
      e.practice.guideRetries=['<private>'];
      for(const m of e.practice.mistakes)Object.assign(m,{selected:'<private>',prompt:'<private>',reason:'<private>'});
    }
  }
  const rendered=practiceEmail(collectPractice(job).summary,{keys:[crypto.randomUUID(),crypto.randomUUID()],pause:crypto.randomUUID()});
  assert.doesNotMatch(rendered.html,/private|demo=1|重試了/);
});

test('math operation and listening keyword lessons use the matching curriculum problem',()=>{
  for(const [unit,name] of [['math.1.1.kang.m16','選方法'],['english.3.1.hess.family','聽關鍵字']]){
    const bank=similarPool(unit,{prompt:''});
    const plan=guidePlan(bank,{mistakes:[{prompt:bank[0].prompt}]});
    assert.equal(plan.steps[0].name,name);assert.equal(plan.steps[1].prompt,bank[0].prompt);
    assert.notEqual(plan.steps[2].prompt,bank[0].prompt);
  }
});
