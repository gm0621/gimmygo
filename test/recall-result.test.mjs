import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleReceiptJob,sampleReceipt,demoRecallBoost} from '../family/recall-sample.mjs';
import {collectResults,resultEmail} from '../family/result-mail.mjs';
import {sampleResults} from '../family/result-sample.mjs';
import {sendResults} from '../supabase/functions/weekly-mail/results.mjs';

const now=Date.parse('2026-12-28T00:05:00+08:00'),uuid=()=>crypto.randomUUID();
test('one receipt distinguishes two spaced passes, a first pass and a miss with a Taiwan calendar date',()=>{
  const {summary:s}=collectResults(sampleReceiptJob(now));
  assert.deepEqual([s.day,s.clock,s.total,s.right,s.footprintCount],['2026/12/28（週一）','00:05',3,2,3]);
  assert.equal(s.next.date,'2027/1/4（週一）');
  assert.match(s.groups.confirm[0].title,/長方形/);
  assert.match(s.groups.mastered[0].detail,/2026\/12\/21.*隔了 7 天/);
  assert.match(s.groups.strengthen[0].answer,/1\/2/);
  const mail=sampleReceipt(now);
  for(const part of [mail.html,mail.text]){
    for(const label of ['兩次都記得','再確認一次','還需要加強','2027/1/4','傍晚 6 點','立即加強練習','怎麼知道會了','試玩'])assert.ok(part.includes(label));
    assert.doesNotMatch(part,/#results=|undefined|NaN|fr-/);
  }
  assert.equal(mail.html.split('href=').length,2);
});
test('a second pass stands even with an unrelated mistake, a mixed sheet keeps both practice links scoped',()=>{
  const job=sampleReceiptJob(now),other=sampleResults(now);
  job.events.push(other.events.find(e=>e.id==='demo-miss-height'));
  const pass=collectResults(job).summary.groups.mastered[0];
  assert.match(pass.detail,/錯題本另有 1 題/);
  assert.equal(pass.scope,undefined);
  job.events.pop();
  job.events.push(...other.events);job.ids.push(...other.ids);
  const {summary:s}=collectResults(job);
  assert.equal(s.total,6);
  const [a,b]=s.groups.strengthen;
  assert.deepEqual(a.scope.refs.map(r=>r.parent),[job.events[0].id]);
  assert.deepEqual(b.scope.refs.map(r=>r.parent),['demo-miss-m96']);
  const keys=[uuid(),uuid()],pause=uuid();
  const mail=resultEmail(s,{pause,keys});
  for(const part of [mail.html,mail.text]){
    for(const key of keys)assert.equal(part.split('#'+key).length,2);
    assert.ok(part.includes('#results='+pause));
    assert.match(part,/學習腳印 3 題 ＋ 錯題本 3 題/);
    assert.doesNotMatch(part,/demo=|demo-miss|fr-/);
  }
});
test('no invented deadline, false reminder promise, or link to an unrelated lesson',()=>{
  const job=sampleReceiptJob(now,'11');
  job.recall.remindersEnabled=false;
  const {summary}=collectResults(job);
  const mail=resultEmail(summary,{pause:uuid()});
  assert.match(mail.text,/請先開啟「到期複習提醒」/);
  assert.doesNotMatch(mail.text,/傍晚 6 點|立即加強練習/);
  const failed=sampleReceipt(now,'00');
  assert.match(failed.text,/沒有排定新日期/);
  assert.match(failed.text,/隔 3 天再複習/);
  assert.equal(failed.text.split('立即加強練習').length,3);
  job.recall.events=job.recall.events.filter(e=>e.subject==='english');
  const final=resultEmail(collectResults(job).summary,{pause:uuid()});
  assert.match(final.text,/目前沒有排定下一次複習/);
  assert.doesNotMatch(final.text,/2027|立即加強練習/);
});
test('only server-selected sheet anchors and canonical units appear once, with no raw answers',()=>{
  const job=sampleReceiptJob(now,'11');
  job.name='<kid>';
  for(const e of job.recall.events)e.title='PRIVATE TITLE';
  const final=job.recall.events.at(-1);
  job.recall.events.push({...final});
  const {summary}=collectResults(job);
  assert.equal(summary.total,2);
  const mail=resultEmail(summary,{pause:uuid()});
  assert.match(mail.html,/&lt;kid&gt;/);
  assert.doesNotMatch(mail.html,/<kid>|PRIVATE TITLE/);
  assert.doesNotMatch(mail.subject,/kid/);
  assert.deepEqual(collectResults({...job,anchors:[]}),{skip:true});
  for(const e of job.recall.events)if(job.ids.includes(e.id))e.mailUnit='invalid';
  assert.deepEqual(collectResults(job),{skip:true});
});
test('demo receipts open the matching independent practice with no household keys',async()=>{
  for(const [trial,slot,title] of [['00',0,/長方形/],['00',1,/身高/],['sample',0,/等值分數/],['10',0,/身高/]]){
    const preview=await demoRecallBoost(trial,slot);
    const q=preview({action:'boost_open'});
    assert.ok(q.sample&&q.choices.length);
    assert.match(q.title,title);
  }
  assert.doesNotMatch(sampleReceipt(now,'11').html,/href=/);
  assert.doesNotMatch(sampleReceipt(now,'invalid#key').text,/invalid/);
});
test('worker holds unfinished reviews, honors opt-out and retries one frozen footprint receipt per learner',async()=>{
  const incomplete=sampleReceiptJob(now);
  incomplete.recall.events.pop();
  const active=sampleReceiptJob(now),id=uuid(),pause=uuid(),key=uuid();
  const jobs=[incomplete,active,{...active,id},{id,retry:true}],sent=[],states=[];
  let revoked=true,frozen;
  await sendResults(uuid(),{sleep:async()=>{},uuid:v=>v===pause||v===key,
    admin:async(action,p)=>{
      if(action==='take_results')return jobs.length?{id:uuid(),lease:uuid(),...jobs.shift()}:{empty:true};
      if(action==='settle_results'){states.push(p.result);return {}}
      assert.equal(action,'prepare_results');
      if(revoked){revoked=false;return {skip:true}}
      frozen??=p.summary;
      return {summary:frozen,pause,keys:[key],address:'parent@example.org'};
    },
    deliver:async(to,mail,unique)=>{
      sent.push({to,mail,unique});
      return sent.length===1?'retry':'accepted';
    }});
  assert.deepEqual(states,['hold','retry','accepted']);
  assert.equal(sent.length,2);assert.deepEqual(sent[0],sent[1]);
  assert.equal(sent[0].unique,'result/'+id);assert.equal(sent[0].to,'parent@example.org');
  assert.match(sent[0].mail.subject,/學習腳印複習成果/);
  assert.ok(sent[0].mail.text.includes('#'+key));
});
