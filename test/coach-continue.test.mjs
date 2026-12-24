import test from 'node:test';
import assert from 'node:assert/strict';
import {resumeSample,adaptiveSampleJob,sampleAdaptiveReport,basicsSample,basicsJob,sampleBasicsReport} from '../family/coach-sample.mjs';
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
    assert.ok(mail.text.includes('review.html?v=87&mode=boost&demo=1&receipt=adaptive&slot='+slot));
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

function report(ctx,ids=ctx.events.filter(e=>e.practice).map(e=>e.id)){
  const {summary}=collectPractice({events:ctx.events,ids,now:ctx.now,name:'小橘子',practiceSince:ctx.scope.practiceSince});
  return summary.topics[0];
}

test('foundation letter includes evidence and a concrete parent script for both skills',()=>{
  const sample=sampleBasicsReport(now);
  for(const part of ['完成了 6 回','第 2 步「數出塗色的小格」','第 1 步「找出題目問的人」','可能卡在哪裡',
    '在家陪練','如果答不出來','怎麼知道孩子懂了','2/3 和 4/6','現在誰高','從基礎再試一次']){
    assert.ok(sample.text.includes(part),part);
    assert.ok(sample.html.includes(part),part);
  }
  assert.equal(sample.html.split('href=').length,3);
  assert.doesNotMatch(sample.html,/fr-|#practice=|attempts|selected|guideRetries/);
  const job=basicsJob(now);
  const {summary}=collectPractice({...job,ids:[job.ids[2],job.ids[5]]});
  assert.equal(summary.rounds,2);
  for(const topic of summary.topics){
    assert.equal(topic.basic,true);
    assert.match(topic.sets[0].support.observed,/3 回/);
    assert.equal(topic.scope.refs.length,1);
  }
  const privateMail=practiceEmail(summary,{keys:['math-key','english-key'],pause:'pause'});
  assert.match(privateMail.text,/mode=boost#math-key/);
  assert.match(privateMail.text,/mode=boost#english-key/);
  assert.doesNotMatch(privateMail.html,/demo=|fr-|guideRetries/);
});

for(const [slot,topic,step,expected] of [[0,'數出塗色的小格',2,['2','4']],[1,'找出題目問的人',1,['Mia','Ben']]]){
  test('two simpler tasks bridge back to the actual mistake, '+topic,()=>{
    const ctx=basicsSample(slot,now);
    const p=ctx.events.at(-1).practice;
    const {open,answer,teach}=driver(ctx);
    const q=open();
    assert.equal(q.coach.foundation,topic);
    assert.equal(q.coach.level,'rebuild');
    assert.doesNotMatch(JSON.stringify(q),/selected|attempts|guideRetries|fr-|correct/);
    const before=ctx.events.length;
    const steps=ctx.state.session.guide.steps;
    assert.deepEqual(steps.slice(0,2).map(s=>s.choices[s.correct]),expected);
    assert.equal(steps[2].prompt,p.mistakes[0].prompt);
    assert.ok(ctx.state.session.questions.every(t=>t.prompt!==p.mistakes[0].prompt));
    answer(false);
    assert.equal(open().index,0);
    assert.notEqual(open().qid,q.qid);
    teach();
    assert.equal(before,ctx.events.length);
    assert.deepEqual(ctx.state.session.questions.map(q=>q.choices.length),[2,2,3]);
    answer();answer();const result=answer();
    assert.equal(result.round.next,'2027/1/2（週六）');
    const event=ctx.events.at(-1);
    assert.equal(event.practice.coach.basic,step);
    assert.deepEqual(event.practice.guideRetries,[1,0,0]);
    const t=report(ctx,[event.id]);
    assert.equal(t.status,'mastered');
    assert.ok(!t.scope&&!t.basic);
    assert.match(t.sets[0].support.observed,/基礎引導.*不靠提示/);
    assert.ok(open().done);
  });
}

test('reset on hints alone, sparse, stale, unrelated or invalid records',()=>{
  for(const invalid of ['hint','old','different','consent','duplicate','incomplete']){
    const ctx=basicsSample(0,now);
    const rows=ctx.events.filter(r=>r.practice);
    const p=rows[0].practice;
    if(invalid==='hint')Object.assign(p,{right:3,hints:1,hinted:[false,true,false],mistakes:[]});
    if(invalid==='old')rows[0].answeredAt=now-31*86400000;
    if(invalid==='consent')ctx.scope.practiceSince=rows[1].answeredAt;
    if(invalid==='different')p.coach.topic='b3.height';
    if(invalid==='incomplete')p.guideRetries=[1,0];
    if(invalid==='duplicate')ctx.events.splice(ctx.events.indexOf(rows[0]),1,structuredClone(rows[1]));
    assert.ok(!driver(ctx).open().coach.foundation,invalid);
    assert.ok(!report(ctx,[rows[2].id]).basic,invalid);
  }
});

test('different steps lead to different tasks, even for earlier records without step names',()=>{
  for(const i of [0,1,2]){
    const ctx=basicsSample(0,now);
    for(const e of ctx.events.filter(e=>e.practice)){
      delete e.practice.coach.path;
      e.practice.guideRetries=[0,0,0];
      e.practice.guideRetries[i]=1;
    }
    const s=report(ctx).sets[0].support;
    assert.ok(s.observed.includes('第 '+(i+1)+' 步需要重試'));
    assert.equal(driver(ctx).open().step,['看一大格','只看一欄','數黃色'][i]);
  }
});

test('one large retry count cannot suggest a specific weakness without corroboration',()=>{
  const ctx=basicsSample(0,now);
  const rows=ctx.events.filter(e=>e.practice);
  for(const e of rows){
    e.practice.guideRetries=[0,0,0];
    for(const m of e.practice.mistakes)m.selected='<untrusted>';
  }
  rows[1].practice.guideRetries=[0,99,0];
  const s=report(ctx).sets[0].support;
  assert.match(s.focus,/看不出固定卡點/);
  assert.doesNotMatch(JSON.stringify(s),/untrusted|99/);
  assert.equal(driver(ctx).open().step,'看一大格');
});

test('verified distractor patterns work without retries and retries on a basic task stay separate',()=>{
  const ctx=basicsSample(0,now);
  for(const e of ctx.events.filter(e=>e.practice))e.practice.guideRetries=[0,0,0];
  const s=report(ctx).sets[0].support;
  assert.match(s.observed,/分母跟著變了/);
  const d=driver(ctx);
  assert.equal(d.open().step,'只看一欄');
  d.answer(false);d.teach();d.answer(false);d.answer();assert.ok(!d.answer().round.passed);
  const again=report(ctx,[ctx.events.at(-1).id]).sets[0].support;
  assert.match(again.observed,/基礎引導的第 1 步重試了 1 次/);
  assert.equal(d.open().step,'只看一欄');
});
