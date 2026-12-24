import test from 'node:test';
import assert from 'node:assert/strict';
import {gameJob,outcomeSample,sampleGameReport} from '../family/coach-sample.mjs';
import {advanceBoost} from '../school/boost.mjs';
import {boostRequest} from '../supabase/functions/weekly-mail/boost.mjs';
import {collectPractice,practiceEmail} from '../family/practice-report.mjs';
import {readable} from '../school/exam-history.mjs';
import {playLesson} from '../family/reteach.mjs';

const now=Date.parse('2026-12-30T18:10:00+08:00');
function start(slot){
  const ctx=outcomeSample(slot,now,true);
  function run(input){
    const {response,change,error}=advanceBoost(ctx,input);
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
  }
  const open=()=>run({action:'boost_open'});
  const answer=(good=true)=>{
    const q=open(),s=ctx.state.session,t=q.teaching?s.guide.steps[q.index]:s.questions[q.index];
    return run({action:'boost_answer',qid:q.qid,choice:(t.correct+Number(!good))%t.choices.length});
  };
  const hint=()=>run({action:'boost_hint',qid:open().qid});
  const finish=()=>answer().round;
  const report=()=>collectPractice({...ctx,ids:[ctx.events.at(-1).id],name:'小橘子'}).summary;
  return {open,ctx,answer,hint,finish,report};
}

test('sample buttons reproduce the two unfinished outcomes, real buttons carry only scoped tokens',()=>{
  const sample=sampleGameReport(now);
  assert.equal(sample.html.split('href=').length,3);
  for(const [i,name] of ['果凍切切樂','小小郵差'].entries()){
    assert.ok(sample.html.includes(name));
    assert.ok(sample.text.includes('review.html?v=91&mode=boost&demo=1&receipt=play&slot='+i));
  }
  const {summary}=collectPractice(gameJob(now));
  const keys=summary.topics.map(()=>crypto.randomUUID());
  const mail=practiceEmail(summary,{pause:crypto.randomUUID(),keys});
  for(const [i,t] of summary.topics.entries()){
    assert.equal(t.play,['果凍切切樂','小小郵差'][i]);
    assert.equal(t.scope.refs.length,1);
    assert.ok(mail.text.includes('mode=boost#'+keys[i]));
  }
  assert.doesNotMatch(mail.html,/guideRetries|fr-|receipt=|demo=|selected/);
});

for(const [slot,title,stage,art] of [[0,'果凍切切樂','數出塗色的小格','jelly'],[1,'小小郵差','找出題目問的人','post']]){
  test(title+' teaches the exact missed or assisted item, then checks three independent siblings',()=>{
    const {ctx,open,answer,finish,report}=start(slot);
    const before=ctx.events.length,p=ctx.events.at(-1).practice;
    const original=p.mistakes[0]?.prompt||p.prompts[p.hinted.indexOf(true)];
    const first=open(),session=ctx.state.session;
    assert.equal(first.coach.game,title);
    assert.equal(first.coach.foundation,stage);
    assert.notEqual(first.coach.method,p.coach.method);
    assert.equal(first.coach.focus,slot?'hint':'miss');
    assert.equal(first.art.kind,art);
    assert.equal(first.qid,open().qid);
    assert.equal(advanceBoost(ctx,{action:'boost_hint',qid:first.qid}).error,'changed');
    assert.doesNotMatch(JSON.stringify(first),/fr-|prompts|selected|correct|attempts|guideRetries/);
    const check=session.questions;
    assert.equal(new Set(check.map(q=>q.prompt).concat(original)).size,4);
    assert.equal(session.guide.steps[2].prompt,original);
    assert.ok(check.every(q=>!q.art&&q.choices.length===3));
    if(slot)assert.equal(check.filter(t=>t.voice.includes('Lily is')).length,2);
    answer(false);
    assert.equal(open().index,0);
    assert.notEqual(open().qid,first.qid);
    assert.equal(advanceBoost(ctx,{action:'boost_answer',qid:first.qid,choice:0}).error,'changed');
    for(let i=0;i<3;i++){
      assert.equal(open().choices.length,2);
      assert.equal(answer().finished,i===2);
    }
    assert.equal(ctx.events.length,before);
    assert.ok(!open().teaching&&!open().art);
    answer();answer();assert.equal(ctx.events.length,before);
    assert.equal(finish().next,'2027/1/2（週六）');
    const event=ctx.events.at(-1);
    assert.equal(event.practice.coach.game,1);
    assert.deepEqual(event.practice.guideRetries,[1,0,0]);
    const summary=report(),topic=summary.topics[0];
    assert.ok(!topic.scope&&!topic.play);
    const outcome=topic.sets[0].outcome;
    assert.deepEqual([outcome.before,outcome.after],[2,3]);
    assert.ok(outcome.lesson.includes(title));
    assert.match(outcome.guide,/第一顆星.*1 次/);
    ctx.state={};
    assert.ok(open().done);
    assert.equal(open().next,'2027/1/2（週六）');
  });
}

for(const assisted of [true,false])test((assisted?'hint':'miss')+' updates the target, lesson, result mail and review eligibility',()=>{
  const {open,ctx,hint,answer,report}=start(1);
  for(let i=0;i<3;i++)answer();
  const old=open();
  if(assisted)hint();
  answer(assisted);assert.equal(open().choices.length,2);answer();
  const {round}=answer();
  assert.equal(round.passed,false);
  assert.equal(round.next,null);
  assert.equal(round.hints,assisted?1:0);
  const t=report().topics[0];
  assert.equal(t.status,'practice');
  assert.equal(t.play,'名牌偵探');
  const next=open();
  assert.notEqual(next.coach.method,old.coach.method);
  assert.equal(next.coach.game,t.play);
  assert.equal(next.coach.foundation,'把形容詞和動作配對');
  assert.equal(ctx.state.session.guide.steps[2].prompt,old.prompt);
  for(let i=0;i<5;i++)answer();
  assert.ok(answer().round.passed);
});

test('only current eligible learner records can enable a game',()=>{
  for(const mode of ['consent','unrelated','tampered','expired','unknown','no context']){
    const {ctx,open}=start(1),last=ctx.events.at(-1);
    if(mode==='consent')ctx.scope.practiceSince=last.answeredAt+1;
    if(mode==='unrelated')last.practice.coach.topic='b4.m96';
    if(mode==='tampered')last.practice.coach.path='constructor';
    if(mode==='expired')ctx.now+=31*86400000;
    if(mode==='unknown')last.practice.prompts[2]='Injected content';
    if(mode==='no context')ctx.coaching={};
    const q=open();
    assert.ok(!q.coach?.game,mode);
    assert.doesNotMatch(JSON.stringify(q),/Injected content/);
  }
});

test('an unopened link uses the latest answer while a saved game resumes server state',async()=>{
  const {ctx}=start(1);
  const key=crypto.randomUUID();
  const admin=async (action,input)=>{
    if(action==='boost_context'){
      assert.equal(input.key,key);
      return ctx;
    }
    assert.equal(action,'boost_save');
    ctx.state=input.state;
    return {ok:true};
  };
  const request=()=>boostRequest({key,action:'boost_open',game:'fake',coach:{basic:2},slot:0},
    {admin,uuid:s=>s===key,reply:r=>r});
  const q=await request();
  assert.equal(q.coach.game,'小小郵差');
  assert.equal((await request()).qid,q.qid);
  const other=start(1);
  // New practice is on this family note and supersedes old partial state.
  other.ctx.events=structuredClone(ctx.events);other.ctx.scope=ctx.scope;other.ctx.coaching=ctx.coaching;
  for(let i=0;i<6;i++)other.answer();
  ctx.events=other.ctx.events;
  assert.equal((await request()).done,true);
});

test('a wrong rectangle rule switches between identifying the boundary and counting its length',()=>{
  const p={right:1,guideRetries:[0,0,0],coach:{path:'garden',basic:2,topic:'b4.m95'}};
  const q={prompt:'長方形菜園長 7 公尺、寬 2 公尺。沿邊圍一圈需要多少公尺的圍網？',choices:['18','14','9'],correct:0};
  const model={q,spec:{subject:'math',id:p.coach.topic},focus:'miss'};
  const guide=picked=>playLesson(p,{...model,picked},[{}, {}, {prompt:q.prompt}],'garden',true);
  assert.equal(guide('14').stage,1);
  assert.equal(guide('9').stage,2);
  assert.equal(guide('9').steps[1].art.kind,'tiles');
});
