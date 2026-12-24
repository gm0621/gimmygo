import test from 'node:test';
import assert from 'node:assert/strict';
import {resumeSample,adaptiveSampleJob,sampleAdaptiveReport} from '../family/coach-sample.mjs';
import {advanceBoost} from '../school/boost.mjs';
import {readable} from '../school/exam-history.mjs';
import {collectPractice,practiceEmail} from '../family/practice-report.mjs';

const now=Date.parse('2026-12-30T18:10:00+08:00');
function driver(ctx){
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
  const hint=()=>run({action:'boost_hint',qid:open().qid});
  const answer=(good=true)=>{
    const q=open(),r=ctx.state.session,task=q.teaching?r.guide.steps[q.index]:r.questions[q.index];
    return run({action:'boost_answer',qid:q.qid,choice:(task.correct+Number(!good))%q.choices.length});
  };
  const teach=()=>{
    for(let i=0;i<3;i++){assert.equal(open().teaching,true);answer()}
  };
  return {open,hint,answer,teach};
}

test('sample letter contains two playable links, while real reports issue scoped private links',()=>{
  const mail=sampleAdaptiveReport(now);
  assert.match(mail.text,/完成了 8 回/);
  for(const [slot,label] of ['圖卡拆解','例題示範'].entries()){
    assert.ok(mail.text.includes('優先用「'+label+'」'));
    assert.ok(mail.text.includes('review.html?v=86&mode=boost&demo=1&receipt=adaptive&slot='+slot));
  }
  assert.doesNotMatch(mail.html,/#practice=|fr-|attempts|selected/);
  const since=now-86400000;
  const {summary}=collectPractice({...adaptiveSampleJob(now),practiceSince:since});
  assert.equal(summary.topics.length,2);
  for(const t of summary.topics){
    assert.equal(t.scope.practiceSince,since);
    assert.equal(t.scope.refs.length,1);
  }
  const real=practiceEmail(summary,{keys:['math-key','english-key'],pause:'off'});
  assert.doesNotMatch(real.html,/demo=|fr-|practiceSince/);
  assert.match(real.text,/mode=boost#math-key/);
  assert.match(real.text,/mode=boost#english-key/);
});

for(const [slot,method,focus,level,widths] of [
  [0,'v','miss','rebuild',[2,2,3]],[1,'e','hint','transfer',[3,3,3]]
])test('resume '+focus+' with the actual lesson and independent evidence, then schedule once',()=>{
  const ctx=resumeSample(slot,now),p=ctx.events.at(-1).practice;
  const parent=ctx.scope.refs[0].parent;
  // Deliberately disagree with the practice scores in the classroom fallback.
  for(const a of ctx.coaching[parent].attempts)a.method=slot?'v':'e';
  ctx.events.push(...resumeSample(1-slot,now).events,structuredClone(ctx.events.at(-1)));
  const {open,teach,answer}=driver(ctx);
  const q=open();
  assert.equal(q.round,5);
  assert.equal(q.coach.method,method);
  assert.equal(q.coach.preferred,true);
  assert.equal(q.coach.focus,focus);
  assert.equal(q.coach.level,level);
  assert.doesNotMatch(JSON.stringify(q),/fr-|selected|attempts|solo|correct|practiceSince/);
  assert.equal(open().qid,q.qid);
  const {guide,questions}=ctx.state.session;
  const model=p.mistakes[0]?.prompt||p.prompts[p.hinted.indexOf(true)];
  assert.equal(guide.steps[2].prompt,model);
  assert.equal(new Set([model,...questions.map(t=>t.prompt)]).size,4);
  if(!slot)assert.deepEqual(questions.slice(1).map(t=>t.prompt),p.prompts.slice(1));
  const before=ctx.events.length;
  teach();
  assert.equal(ctx.events.length,before);
  let result;
  for(const n of widths){assert.equal(open().choices.length,n);result=answer()}
  assert.equal(ctx.events.length,before+1);
  assert.equal(result.round.passed,true);
  assert.equal(result.round.next,'2027/1/2（週六）');
  ctx.state={};
  assert.equal(open().done,true);
  assert.equal(open().next,result.round.next);
});

for(const hinted of [true,false])test((hinted?'hint':'miss')+' lowers the next task and requires another round',()=>{
  const ctx=resumeSample(1,now);
  const {open,answer,hint,teach}=driver(ctx);
  teach();
  const q=open();
  assert.equal(q.choices.length,3);
  if(hinted)hint();
  answer(hinted);
  assert.equal(open().choices.length,2);
  assert.equal(open().qid,ctx.state.session.questions[1].id);
  answer();
  const result=answer().round;
  assert.equal(result.passed,false);
  assert.equal(result.next,null);
  assert.equal(result.right,hinted?3:2);
  const next=open();
  assert.equal(next.round,6);
  assert.equal(next.coach.focus,hinted?'hint':'miss');
  assert.equal(next.coach.level,hinted?'transfer':'steady');
  assert.equal(ctx.state.session.guide.steps[2].prompt,q.prompt);
  teach();
  assert.equal(open().choices.length,hinted?3:2);
  answer();answer();assert.equal(answer().round.passed,true);
});

test('two stalled rounds change the teaching approach even if it was historically strongest',()=>{
  const ctx=resumeSample(0,now);
  const {open,answer,teach}=driver(ctx);
  for(let i=0;i<2;i++){
    assert.equal(open().coach.method,'v');
    teach();answer();answer();assert.equal(answer(false).round.passed,false);
  }
  assert.equal(open().coach.stalled,true);
  assert.notEqual(open().coach.method,'v');
});

test('ignore pre-consent, old, corrupt or repeated evidence and read newer results on an old link',()=>{
  for(const mode of ['consent','age','topic','duplicate']){
    const ctx=resumeSample(0,now);
    const rows=ctx.events.filter(r=>r.practice);
    if(mode==='consent')ctx.scope.practiceSince=rows.at(-1).answeredAt;
    if(mode==='age')ctx.now+=31*86400000;
    if(mode==='topic')rows[0].practice.coach.topic='b3.height';
    if(mode==='duplicate'){
      ctx.scope.practiceSince=rows[1].answeredAt;
      ctx.events.push(structuredClone(rows[1]));
    }
    assert.ok(!driver(ctx).open().coach.preferred,mode);
  }
  const ctx=resumeSample(0,now),a=driver(ctx);
  const old=a.open().qid;
  const saved=structuredClone(ctx.state);
  a.teach();a.answer();a.answer();a.answer(false);
  ctx.state=saved;
  assert.notEqual(a.open().qid,old);
  assert.equal(a.open().coach.level,'steady');
});
