import test from 'node:test';
import assert from 'node:assert/strict';
import {completedGame,completedGameJob,sampleReplayReport} from '../family/coach-sample.mjs';
import {collectPractice,practiceEmail} from '../family/practice-report.mjs';
import {advanceBoost} from '../school/boost.mjs';
import {gameLevel} from '../family/recall-coach.mjs';
import {playLesson} from '../family/reteach.mjs';

const now=Date.parse('2026-12-30T18:10:00+08:00');
function replay(slot){
  const ctx=completedGame(slot,now,true);
  const send=input=>{
    const {change,response,error}=advanceBoost(ctx,input);
    assert.ok(!error,error);
    if(change){
      ctx.state=change.state;
      if(change.entry)ctx.events.push(change.entry);
    }
    ctx.now++;
    return response;
  };
  const open=()=>send({action:'boost_open'});
  const answer=(mark='1')=>{
    const q=open(),s=ctx.state.session,t=q.teaching?s.guide.steps[q.index]:s.questions[q.index];
    if(mark==='h')send({action:'boost_hint',qid:q.qid});
    return send({action:'boost_answer',qid:q.qid,choice:(t.correct+Number(mark==='0'))%t.choices.length});
  };
  const round=marks=>[...('111'+marks)].map(answer).at(-1).round;
  const report=()=>collectPractice({...ctx,ids:[ctx.events.at(-1).id],name:'Demo'}).summary;
  return {ctx,send,open,answer,round,report};
}

test('game receipt offers two different, scoped replay games with matching difficulty previews',()=>{
  const {summary}=collectPractice(completedGameJob(now,true));
  const sample=sampleReplayReport(now);
  const keys=[crypto.randomUUID(),crypto.randomUUID()];
  const real=practiceEmail(summary,{pause:crypto.randomUUID(),keys});
  assert.deepEqual(summary.topics.map(t=>[t.play,t.level,t.focus]),
    [['星星巧克力','rebuild','miss'],['名牌偵探','transfer','hint']]);
  assert.equal(sample.html.split('href=').length,3);
  for(const body of [sample.html,sample.text,real.html,real.text]){
    for(const text of ['星星巧克力','吉米果先示範','名牌偵探','先讓孩子自己找線索'])assert.ok(body.includes(text));
    assert.doesNotMatch(body,/guideRetries|fr-|hinted|NaN|undefined/);
  }
  for(const [i,key] of keys.entries()){
    assert.ok(sample.text.includes('receipt=replay&slot='+i));
    assert.ok(real.text.includes('mode=boost#'+key));
    assert.ok(!sample.html.includes(key));
  }
  assert.doesNotMatch(real.html,/demo=|receipt=|slot=/);
});

test('a chocolate order uses the missed denominator and covers a second mistake without grading the model',()=>{
  const {ctx,open,answer,report}=replay(0);
  const old=ctx.events.at(-1).practice;
  assert.equal(old.mistakes.length,2);
  const first=open(),s=ctx.state.session;
  assert.deepEqual(first.art,{kind:'chocolate',d:2,n:1,k:3,assist:true});
  assert.equal(first.coach.level,report().topics[0].level);
  assert.equal(first.coach.focus,'miss');
  assert.equal(first.coach.game,'星星巧克力');
  assert.equal(first.qid,open().qid);
  assert.deepEqual(s.guide.steps[1].art,{kind:'chocolate',d:5,n:2,k:3,assist:true});
  assert.equal(s.guide.steps[2].prompt,old.mistakes[0].prompt);
  assert.ok(s.guide.steps[2].choices.includes(old.mistakes[0].selected));
  assert.ok(s.questions.some(t=>t.prompt===old.mistakes[1].prompt));
  assert.equal(new Set(s.questions.map(t=>t.prompt).concat(old.mistakes[0].prompt)).size,4);
  const before=ctx.events.length;
  for(let i=0;i<5;i++){
    if(i>=3){const q=open();assert.ok(!q.art&&!q.teaching);assert.equal(q.choices.length,3)}
    answer();
    assert.equal(ctx.events.length,before);
  }
  assert.equal(answer().round.next,'2027/1/2（週六）');
  assert.ok(open().done);
  assert.equal(report().topics[0].status,'mastered');
  assert.equal(report().topics[0].sets[0].outcome.games[0].name,'星星巧克力');
  assert.ok(!report().topics[0].scope);
});

test('a hint-only replay removes clues on the original question, then reduces choices after a slip',()=>{
  const {ctx,open,answer}=replay(1);
  const p=ctx.events.at(-1).practice,q=open();
  assert.equal(q.coach.game,'名牌偵探');
  assert.equal(q.coach.focus,'hint');
  assert.equal(q.coach.level,'transfer');
  assert.equal(q.art.kind,'pairs');
  assert.ok(q.art.cards.some(([name,word])=>name==='Lily'&&word==='short'));
  assert.ok(!q.art.assist);
  answer();answer();
  const original=open(),expected=ctx.state.session.guide.steps[2];
  assert.equal(original.prompt,p.prompts[p.hinted.indexOf(true)]);
  assert.equal(original.choices.length,3);
  assert.ok(!original.art);
  const values=[expected.choices[expected.correct],expected.choices[(expected.correct+1)%3]];
  answer('0');
  const retry=open();
  assert.notEqual(original.qid,retry.qid);
  assert.equal(retry.index,2);
  assert.deepEqual(new Set(retry.choices),new Set(values));
  assert.equal(advanceBoost(ctx,{action:'boost_answer',qid:original.qid,choice:0}).error,'changed');
  assert.equal(answer().finished,true);
  assert.equal(open().choices.length,3);
});

test('repeated misses and hints continuously switch games, adjust help, then stop at a clean set',()=>{
  const {ctx,open,round,report}=replay(1);
  for(const [game,level,marks] of [
    ['名牌偵探','transfer','110'],['小小郵差','steady','00h'],
    ['名牌偵探','rebuild','11h'],['小小郵差','transfer','111']
  ]){
    const t=report().topics[0];
    const q=open();
    assert.equal(q.coach.game,game);
    assert.equal(t.play,game);
    assert.equal(t.level,level);
    assert.equal(q.coach.level,level);
    const r=round(marks);
    assert.equal(r.passed,marks==='111');
    assert.equal(!!r.next,r.passed);
    assert.equal(!!report().next,r.passed);
    if(!r.passed)assert.ok(report().topics[0].scope);
  }
  assert.equal(open().done,true);
  assert.equal(ctx.state.session,undefined);
});

test('no stale or malformed game marker enables a replay and retries soften the next challenge',()=>{
  const {ctx,open}=replay(1),last=ctx.events.at(-1);
  const p=last.practice;
  assert.equal(gameLevel({...p,guideRetries:[0,2,0]}),'steady');
  p.coach.game=99;
  assert.ok(!open().coach?.game);
  const other=replay(1);
  other.ctx.scope.practiceSince=other.ctx.events.at(-1).answeredAt+1;
  assert.ok(!other.open().coach?.game);
});

test('replaying a perimeter mistake uses a trail instead of the original garden board',()=>{
  const p={right:2,guideRetries:[0,0,0],coach:{path:'garden',basic:2,game:1,topic:'b4.m95'}};
  const q={prompt:'長方形菜園長 7 公尺、寬 2 公尺。沿邊圍一圈需要多少公尺的圍網？',choices:['18','14','9'],correct:0};
  const data={q,spec:{subject:'math',id:p.coach.topic},focus:'miss',picked:'9'};
  const lesson=playLesson(p,data,[{}, {}, {prompt:q.prompt}],'garden',true,'steady');
  assert.equal(lesson.title,'花園尋寶');
  assert.equal(lesson.steps[1].art.kind,'trail');
  assert.ok(lesson.steps[1].art.edge);
});
