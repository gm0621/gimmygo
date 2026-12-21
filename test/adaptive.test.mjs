import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceBoost} from '../school/boost.mjs';
import {nextSet} from '../school/adaptive.mjs';
import {similarPool} from '../school/similar.mjs';
import {gradeSet} from '../school/training-core.mjs';
import {summarize} from '../school/exam-history.mjs';
import {samplePractice} from '../family/practice-sample.mjs';
import {practiceEmail,collectPractice} from '../family/practice-report.mjs';
import {sendResults} from '../supabase/functions/weekly-mail/results.mjs';
const now=Date.parse('2026-12-21T15:30:00+08:00');
const pool=similarPool('math.4.2.kang.m96',{prompt:'等值分數'});
const round=pool.slice(0,3);

test('wrong answers come first, then prompted items, with the last item at full difficulty',()=>{
  const result=gradeSet(round,[0,2,1],[true,true,false]);
  const before=structuredClone(pool);
  const next=nextSet(pool,3,result);
  assert.deepEqual(next.map(q=>q.prompt),[round[1].prompt,round[2].prompt,round[0].prompt]);
  assert.deepEqual(next.map(q=>q.choices.length),[2,2,3]);
  assert.match(next[2].goal,/提示/);
  assert.equal(next[0].choices[1],result.mistakes[0].selected);
  assert.deepEqual(pool,before);
  assert.equal(gradeSet(next,[0,0,0],[false,true,false]).success,false);
  assert.deepEqual(nextSet(pool,3,gradeSet(round,[0,0,0],[])),pool.slice(3));
});

test('one mistake or hint gets a different warmup, then the actual question, then a fresh challenge',()=>{
  for(const p of [gradeSet(round,[0,1,0],[]),gradeSet(round,[0,0,0],[false,true,false])]){
    const next=nextSet(pool,0,p);
    assert.equal(new Set(next.map(q=>q.prompt)).size,3);
    assert.equal(next[1].prompt,round[1].prompt);
    assert.deepEqual(next.map(q=>q.choices.length),[2,3,3]);
    for(const i of [0,2])assert.ok(!p.prompts.includes(next[i].prompt));
  }
});

test('old or malformed hint history only draws from the trusted pool, even with binary choices',()=>{
  const bank=similarPool('english.5.1.hess.height',{prompt:'Who is tall?',voice:'Who is tall?',choices:['Jo','Ken']}).slice(0,3);
  const old={right:3,hints:1,mistakes:[]};
  for(const p of [old,{...old,hinted:[true],prompts:['private']},{...old,hinted:1,prompts:{}}]){
    const next=nextSet(bank,2,p);
    assert.equal(new Set(next.map(q=>q.prompt)).size,3);
    for(const q of next)assert.ok(bank.some(v=>q.prompt===v.prompt&&v.choices[0]===q.choices[q.correct]));
    assert.doesNotMatch(JSON.stringify(next),/private/);
  }
});

test('sample link targets the hinted English question, resumes, switches focus after a miss, then schedules',()=>{
  const job=samplePractice(now),{summary}=collectPractice(job);
  const ctx={sample:true,scope:summary.topics[1].scope,events:job.events,state:{},now:now+1000};
  const previous=job.events.at(-1).practice;
  const open=()=>{
    const {change,response}=advanceBoost(ctx,{action:'boost_open'});
    if(change)ctx.state=change.state;
    return response;
  };
  const answer=(ok=true)=>{
    const q=open(),correct=ctx.state.session.questions[q.index].correct;
    const {change,response}=advanceBoost(ctx,{action:'boost_answer',qid:q.qid,choice:ok?correct:(correct+1)%q.choices.length});
    ctx.state=change.state;
    if(change.entry)ctx.events.push(change.entry);
    return response;
  };
  assert.equal(summary.topics[0].scope,undefined);
  const first=open();assert.deepEqual(first,open());
  assert.equal(first.choices.length,2);
  assert.doesNotMatch(JSON.stringify(first),/miss-color|correct|selected|practice|retry-color/);
  answer(false);
  assert.equal(open().prompt,previous.prompts[previous.hinted.indexOf(true)]);
  assert.match(open().goal,/提示/);
  answer();assert.equal(answer().round.next,null);
  answer();assert.equal(open().prompt,first.prompt);assert.match(open().goal,/卡住/);
  answer();assert.match(answer().round.next,/2026\/12\/24/);
  assert.ok(open().done);assert.equal(summarize(ctx.events).pending.length,0);
});

test('only pending units receive links and missing or duplicate keys postpone delivery',async()=>{
  const job=samplePractice(now);
  job.events=job.events.filter(e=>e.id!==job.ids[2]);
  const {summary}=collectPractice(job);
  const keys=[crypto.randomUUID(),crypto.randomUUID()];
  const mail=practiceEmail(summary,{keys,pause:crypto.randomUUID()});
  for(const body of [mail.html,mail.text]){
    assert.equal(body.split('繼續加強練習').length,3);
    for(const k of keys)assert.equal(body.split('mode=boost#'+k).length,2);
    assert.doesNotMatch(body,/retry-color|miss-color|demo=|demo-miss/);
  }
  for(const bad of [[keys[0]],[keys[0],keys[0]]]){
    let ready=true,settled,sent=false;
    await sendResults('ticket',{sleep:async()=>{},uuid:v=>keys.includes(v),deliver:async()=>{sent=true},
      admin:async(action,payload)=>{
        if(action==='take_results'){
          if(!ready)return {empty:true};
          ready=false;return {retry:true,isPractice:true};
        }
        if(action==='prepare_results')return {keys:bad,summary,pause:keys[1]};
        settled=payload.result;
      }});
    assert.equal(sent,false);assert.equal(settled,'retry');
  }
});
