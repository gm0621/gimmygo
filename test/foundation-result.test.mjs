import test from 'node:test';
import assert from 'node:assert/strict';
import {basicsSample,outcomeJob,outcomeSample,sampleOutcomeReport} from '../family/coach-sample.mjs';
import {collectPractice,practiceEmail} from '../family/practice-report.mjs';
import {advanceBoost} from '../school/boost.mjs';
import {sendResults} from '../supabase/functions/weekly-mail/results.mjs';

const now=Date.parse('2026-12-30T18:10:00+08:00');
const uuid=()=>crypto.randomUUID();
const result=job=>collectPractice(job).summary.topics[0].sets[0].outcome;

test('one completion report with an honest improvement and reminder for each skill',()=>{
  const {summary}=collectPractice(outcomeJob(now));
  const [math,en]=summary.topics;
  assert.equal(summary.rounds,2);
  assert.equal(math.status,'mastered');
  assert.ok(!math.scope);
  assert.equal(en.status,'practice');
  assert.equal(en.scope.refs.length,1);
  assert.equal(en.dates.length,0);
  assert.deepEqual(summary.next.titles,[math.title]);
  const a=math.sets[0].outcome,b=en.sets[0].outcome;
  assert.deepEqual([a.before,a.after,b.before,b.after],[1,3,1,2]);
  assert.equal(b.hints,1);
  assert.equal(b.passed,false);
  assert.match(b.strength,/strong、thin/);
  assert.match(b.target,/Ben 和 Lily/);
  const mail=sampleOutcomeReport(now);
  assert.match(mail.subject,/基礎引導教學成果/);
  assert.equal(mail.html.split('href=').length,2);
  for(const body of [mail.text,mail.html]){
    for(const part of ['數出塗色的小格','找出題目問的人','自己多答對 2 題','自己多答對 1 題','2027/1/2（週六）',
      '本次已理解','還要加強','有 1 題用過提示','在家陪練','換個例子確認','如果答不出來','receipt=outcome','slot=1'])
      assert.ok(body.includes(part),part);
    assert.doesNotMatch(body,/slot=0|fr-|practiceSince|guideRetries|NaN|undefined|#practice=/);
  }
});

test('baseline is immediately before the first selected intervention, not the batch start',()=>{
  const job=outcomeJob(now);
  const all=job.events.filter(e=>e.practice);
  const combined={...job,ids:all.map(e=>e.id),events:[...job.events,...all].reverse()};
  const {summary}=collectPractice(combined);
  assert.equal(summary.rounds,8);
  const s=summary.topics[0].sets[0];
  assert.equal(s.first.solo,2);
  assert.equal(s.outcome.before,1);
  assert.equal(s.outcome.after,3);
  assert.ok(!result({...job,ids:[all[2].id]}));
});

test('only a complete independent check queues a result, including a failed check',()=>{
  const ctx=basicsSample(0,now),ids=[];
  const play=input=>{
    const {change,response,error}=advanceBoost(ctx,input);
    assert.ok(!error);
    if(change){
      ctx.state=change.state;
      if(change.entry){ctx.events.push(change.entry);ids.push(change.entry.id)}
    }
    ctx.now++;
    return response;
  };
  const attempt=ok=>{
    const q=play({action:'boost_open'}),s=ctx.state.session;
    const t=q.teaching?s.guide.steps[q.index]:s.questions[q.index];
    play({action:'boost_answer',qid:q.qid,choice:(t.correct+Number(!ok))%t.choices.length});
  };
  attempt(false);
  for(let i=0;i<5;i++)attempt(true);
  assert.deepEqual(ids,[]);
  assert.equal(collectPractice({...ctx,ids}).skip,true);
  attempt(false);
  assert.equal(ids.length,1);
  const first=result({...ctx,ids});
  assert.equal(first.passed,false);
  assert.equal(first.after,2);
  assert.match(first.guide,/只看一欄.*重試了 1 次/);
  assert.match(first.target,/1 題答錯/);
  for(let i=0;i<6;i++)attempt(true);
  assert.equal(ids.length,2);
  const both=result({...ctx,ids});
  assert.equal(both.rounds,2);
  assert.deepEqual([both.before,both.after],[1,3]);
  assert.equal(result({...ctx,ids:ids.slice(-1)}).before,2);
});

test('never invent a baseline across a consent boundary, a different item, a missing round or stale history',()=>{
  for(const change of ['consent','parent','old','missing']){
    const job=outcomeJob(now),rows=job.events.filter(e=>e.practice&&e.subject==='math');
    if(change==='consent')job.practiceSince=rows[3].answeredAt;
    if(change==='parent')for(const e of rows.slice(0,3))e.parent=uuid();
    if(change==='old')for(const e of rows.slice(0,3))e.answeredAt-=31*86400000;
    if(change==='missing')job.events=job.events.filter(e=>!rows.slice(0,3).includes(e));
    const {summary}=collectPractice({...job,ids:[rows[3].id]});
    const report=summary.topics[0].sets[0].outcome;
    assert.equal(report.before,null);
    assert.equal(report.identified,false);
    const mail=practiceEmail(summary,{sample:true});
    assert.match(mail.text,/不比較進步幅度/);
    assert.doesNotMatch(mail.text,/原本卡在|自己多答對|自己少答對/);
  }
});

test('a tie and a decline do not claim improvement, ambiguous records do not become independent',()=>{
  for(const [right,hints,delta] of [[1,0,'持平'],[0,0,'少答對 1 題'],[2,1,'不比較進步幅度']]){
    const job=outcomeJob(now),p=job.events.at(-1).practice;
    p.right=right;p.hints=hints;delete p.hinted;
    p.mistakes=p.prompts.slice(0,3-right).map(prompt=>({prompt,selected:'PRIVATE',answer:'PRIVATE',reason:'PRIVATE'}));
    const {summary}=collectPractice({...job,ids:job.ids.slice(-1)});
    const mail=practiceEmail(summary,{sample:true});
    assert.ok(mail.text.includes(delta),delta);
    assert.doesNotMatch(mail.text,/PRIVATE|自己多答對|本次已理解|原本已會/);
  }
});

test('stored strings and malformed markers cannot become advice or a false outcome',()=>{
  const ctx=outcomeSample(1,now),e=ctx.events.at(-1),job={...ctx,ids:[e.id],name:'Demo'};
  e.practice.prompts[2]='<fake>PRIVATE</fake>';
  e.practice.coach.label='PRIVATE';
  const r=result(job);
  assert.doesNotMatch(JSON.stringify(r),/PRIVATE|Ben 和 Lily 時/);
  e.practice.coach.path='constructor';
  assert.ok(!result(job));
  e.practice.coach.path='person';
  e.practice.coach.basic=4;
  assert.ok(!result(job));
});

test('worker sends one frozen outcome under the original subscription, with only the unfinished link',async()=>{
  const data=outcomeJob(now),id=uuid(),key=uuid(),pause=uuid(),sent=[],settled=[];
  let frozen;
  const batches=[data,{isPractice:true,retry:true}];
  const admin=async (action,payload)=>{
    if(action==='take_results')return batches.length?{id,lease:uuid(),...batches.shift()}:{empty:true};
    if(action==='settle_results'){settled.push(payload.result);return {}}
    assert.equal(action,'prepare_results');
    if(payload.summary)frozen=JSON.parse(JSON.stringify(payload.summary));
    return {address:'sample@example.invalid',summary:frozen,pause,keys:[null,key]};
  };
  await sendResults(uuid(),{admin,uuid:k=>[pause,key].includes(k),sleep:async()=>{},
    deliver:async(address,mail,tag)=>{sent.push({address,mail,tag});return sent.length===1?'retry':'accepted'}});
  assert.deepEqual(settled,['retry','accepted']);
  assert.deepEqual(sent[0],sent[1]);
  const {mail,tag}=sent[0];
  assert.equal(tag,'result/'+id);
  assert.match(mail.subject,/基礎引導教學成果/);
  for(const body of [mail.text,mail.html]){
    assert.equal(body.split('mode=boost#'+key).length,2);
    assert.ok(body.includes('#practice='+pause));
    assert.doesNotMatch(body,/fr-|receipt=|demo=|guideRetries|practiceSince/);
  }
});
