import test from 'node:test';
import assert from 'node:assert/strict';
import {coachSampleJob,sampleCoachReport,playCoach} from '../family/coach-sample.mjs';
import {independent,methodReport} from '../family/coach-results.mjs';
import {collectPractice,practiceEmail} from '../family/practice-report.mjs';
import {samplePractice} from '../family/practice-sample.mjs';
import {sendResults} from '../supabase/functions/weekly-mail/results.mjs';

const now=Date.parse('2026-12-30T18:10:00+08:00'),uuid=()=>crypto.randomUUID();

test('independent answers handle hints on correct and incorrect items, without double subtraction',()=>{
  const a={right:2,hints:1,missed:1,prompts:['a','b','c'],hinted:[true,false,false]};
  assert.equal(independent({...a,mistakes:[{prompt:'a'}]}),2);
  assert.equal(independent({...a,mistakes:[{prompt:'c'}]}),1);
  assert.equal(independent({...a,mistakes:[{prompt:'x'}]}),null);
  assert.equal(independent({...a,prompts:['a','a','b'],mistakes:[{prompt:'a'}]}),null);
  assert.equal(independent({right:3,hints:2}),1);
  assert.equal(independent({right:1,hints:0}),1);
});
test('a single strategy, a tie, sparse observations or missing evidence do not create a winner',()=>{
  const v={method:'v',solo:3},s={method:'s',solo:3},low={method:'s',solo:1};
  for(const rows of [[],[v],[v,v],[v,v,low],[s,v,s,v],[{method:'bad',solo:3},v]]){
    assert.equal(methodReport(rows).leader,null);
  }
  const m=methodReport([v,v,low,s,low]);
  assert.equal(m.leader,'圖卡拆解');
  assert.deepEqual(m.results.map(r=>[r.rounds,r.solo]),[[2,6],[3,5]]);
});
test('real practice engine demo summarizes five sets, groups by topic, preserves a scoped retry and next calendar date',()=>{
  const job=coachSampleJob(now);
  const {summary:s}=collectPractice(job);
  assert.ok(s.footprint);
  assert.equal(s.rounds,5);assert.equal(s.right,11);
  assert.deepEqual(s.topics.map(t=>[t.status,t.count,t.teaching.leader]),[['mastered',4,'圖卡拆解'],['practice',1,null]]);
  const [m,e]=s.topics;
  assert.deepEqual(m.teaching.results.map(t=>[t.label,t.solo,t.rounds]),[['圖卡拆解',5,2],['一步一步',2,2]]);
  assert.equal(m.sets[0].first.solo,1);assert.equal(m.sets[0].last.solo,3);
  assert.equal(e.sets[0].last.right,3);assert.equal(e.sets[0].last.solo,2);
  assert.equal(m.scope,undefined);assert.equal(e.scope.refs.length,1);
  assert.equal(e.dates.length,0);
  assert.equal(s.next.date,'2027/1/2（週六）');
  assert.ok(job.events.every(e=>e.answeredAt<=now));
  const mail=sampleCoachReport(now);
  for(const body of [mail.text,mail.html]){
    for(const part of ['學習腳印','完成了 5 回','1/3 →','自己多答對 2 題','5/6 題（83%）','2/6 題（33%）',
      '只試過「一步一步」','2027/1/2（週六）','00:00','繼續加強練習','receipt=progress'])assert.ok(body.includes(part),part);
    assert.doesNotMatch(body,/fr-|#practice=|undefined|NaN|null/);
  }
  assert.equal(mail.html.split('href=').length,2);
});
test('compare only within a correction cycle, since consent; partial trials and duplicate IDs cannot generate extra mail',()=>{
  const job=coachSampleJob(now);
  const rounds=job.events.filter(e=>e.task==='similar'&&e.subject==='math');
  const a=rounds.at(-1);
  const only={...job,ids:[a.id,a.id],events:job.events.concat(a)};
  const {summary:s}=collectPractice(only);
  assert.equal(s.rounds,1);assert.equal(s.topics[0].sets[0].comparable,'上次');
  assert.equal(s.topics[0].teaching.leader,'圖卡拆解');
  const after=collectPractice({...only,practiceSince:a.answeredAt}).summary;
  assert.equal(after.topics[0].sets[0].first,null);
  assert.equal(after.topics[0].teaching.leader,null);
  assert.equal(after.topics[0].teaching.results[0].rounds,1);
  assert.ok(collectPractice({...only,practiceSince:a.answeredAt+1}).skip);
  assert.ok(collectPractice({...job,ids:[job.events[0].id]}).skip);
  const stale=collectPractice({...only,now:now+31*86400000}).summary;
  assert.equal(stale.topics[0].teaching.results.length,0);
  const pending=collectPractice({...job,ids:[job.ids.at(-1)]}).summary;
  assert.equal(pending.next,null);
  assert.match(practiceEmail(pending,{sample:true}).text,/目前沒有排定日期/);
});
test('unrelated same-unit notes cannot change mastery or expand a new email practice link',()=>{
  const job=coachSampleJob(now);
  const old=job.events.filter(e=>e.task==='mail-miss').map(e=>({...e,id:uuid(),key:'other',item:{...e.item,key:'other'}}));
  const {summary}=collectPractice({...job,events:job.events.concat(old)});
  assert.equal(summary.topics[0].status,'mastered');
  assert.equal(summary.topics[0].scope,undefined);
  const refs=summary.topics[1].scope.refs;
  assert.equal(refs.length,1);
  assert.equal(refs[0].parent,job.events.at(-1).parent);
});
test('ordinary results and coached sets can share a frozen summary without sharing method counts',()=>{
  const job=coachSampleJob(now),old=samplePractice(now);
  const {summary}=collectPractice({...job,ids:[...job.ids,...old.ids],events:[...job.events,...old.events]});
  assert.equal(summary.rounds,10);
  assert.equal(summary.topics.filter(t=>t.teaching).length,2);
  assert.ok(summary.topics.some(t=>!t.teaching));
  assert.equal(summary.topics.find(t=>t.teaching?.leader).teaching.results.length,2);
  assert.equal(collectPractice(old).summary.footprint,undefined);
});
test('pending English link resumes the hinted example; live demo preview counts only complete rounds',()=>{
  const play=playCoach('progress',0),q=play({action:'boost_open'});
  assert.ok(q.sample&&q.teaching);assert.equal(q.coach.focus,'hint');
  assert.equal(q.subject,'english');assert.match(q.title,/身高/);
  assert.match(play.report().text,/完成了 1 回/);
  const demo=playCoach('sample',0);
  assert.equal(demo.report(),undefined);
  for(const value of ['3','9','9/18']){
    const step=demo({action:'boost_open'});
    assert.ok(step.teaching);
    demo({action:'boost_answer',qid:step.qid,choice:step.choices.indexOf(value)});
  }
  for(let i=0;i<3;i++){
    const task=demo({action:'boost_open'});
    assert.equal(demo.report(),undefined);
    const [d,n,k]=task.prompt.match(/\d+/g).map(Number);
    demo({action:'boost_answer',qid:task.qid,choice:task.choices.indexOf(n*k+'/'+(d*k))});
  }
  assert.match(demo.report().text,/完成了 1 回/);
  assert.match(demo.report().text,/已掌握　數學/);
});
test('dispatcher skips revoked subscriptions; retries reuse the same email and only issue an English practice link',async()=>{
  const job=coachSampleJob(now),pause=uuid(),id=uuid(),key=uuid();
  job.name='<Demo>';
  for(const e of job.events){
    if(e.item)e.item.title='PRIVATE';
    if(e.practice)for(const m of e.practice.mistakes)m.selected='PRIVATE';
  }
  const queue=[job,job,{retry:true,isPractice:true}];
  const sent=[],settled=[];
  let held=true,snapshot;
  await sendResults(uuid(),{sleep:async()=>{},uuid:v=>v===pause||v===key,
    admin:async(action,p)=>{
      if(action==='take_results')return queue.length?{id,lease:uuid(),...queue.shift()}:{empty:true};
      if(action==='settle_results'){settled.push(p.result);return {}}
      assert.equal(action,'prepare_results');
      if(held){held=false;return {skip:true}}
      if(p.summary)snapshot=JSON.parse(JSON.stringify(p.summary));
      return {address:'family@example.invalid',summary:snapshot,pause,keys:[null,key]};
    },
    deliver:async(address,mail,tag)=>{sent.push({address,mail,tag});return sent.length===1?'retry':'accepted'}
  });
  assert.deepEqual(settled,['retry','accepted']);assert.equal(sent.length,2);assert.deepEqual(sent[0],sent[1]);
  assert.equal(sent[0].tag,'result/'+id);
  assert.match(sent[0].mail.html,/&lt;Demo&gt;/);
  for(const body of [sent[0].mail.text,sent[0].mail.html]){
    assert.doesNotMatch(body,/PRIVATE|fr-|#results=|#stepResults=|demo=|receipt=progress/);
    assert.equal(body.split('mode=boost#'+key).length,2);
    assert.ok(body.includes('#practice='+pause));
  }
  assert.doesNotMatch(JSON.stringify(snapshot),/PRIVATE|prompt|selected|trail/);
});
