import assert from 'node:assert/strict';
import test from 'node:test';
import {collectPractice,practiceEmail} from '../family/practice-report.mjs';
import {samplePractice,samplePracticeEmail} from '../family/practice-sample.mjs';
import {sendResults} from '../supabase/functions/weekly-mail/results.mjs';
import {createHandler} from '../supabase/functions/weekly-mail/service.mjs';

const now=Date.parse('2026-12-30T18:30:00+08:00'),id=()=>crypto.randomUUID();
test('five complete rounds, score and help deltas by concept, actual next date across years',()=>{
  const {summary:s}=collectPractice(samplePractice(now));
  assert.equal(s.rounds,5);assert.equal(s.right,11);
  assert.deepEqual(s.topics.map(t=>[t.status,t.count]),[['mastered',3],['practice',2]]);
  assert.deepEqual(s.topics[0].sets[0].path,[1,2,3]);
  assert.equal(s.topics[1].dates.length,0);
  assert.equal(s.next.date,'2027/1/2（週六）');
  const mail=samplePracticeEmail(now);
  for(const body of [mail.text,mail.html]){
    assert.match(body,/多答對 2 題/);assert.match(body,/從 1 題減到 0 題/);
    assert.match(body,/第 1 回 2\/3 → 最後一回 3\/3/);
    assert.match(body,/2027\/1\/2（週六）/);
    assert.doesNotMatch(body,/NaN|undefined|#practice=|#results=/);
  }
});
test('first attempt, previous attempt from same cycle, no false mastery after hints or invented date',()=>{
  const job=samplePractice(now),a=job.ids.slice(-2);
  const only={...job,ids:a.slice(0,1),events:job.events.slice(0,-1)};
  const first=collectPractice(only).summary;
  assert.equal(first.topics[0].sets[0].first,null);
  assert.equal(first.next,null);
  assert.match(practiceEmail(first,{sample:true}).text,/下回再比較/);
  const next=collectPractice({...job,ids:a.slice(1)}).summary;
  const set=next.topics[0].sets[0];
  assert.equal(next.rounds,1);assert.equal(set.comparable,'上次');
  assert.equal(set.last.right,3);assert.equal(set.last.hints,1);
  assert.equal(next.topics[0].status,'practice');
  assert.equal(next.next,null);
  assert.match(practiceEmail(next,{sample:true}).text,/目前沒有排定日期/);
  const since=collectPractice({...job,ids:a.slice(1),practiceSince:now-100}).summary;
  assert.equal(since.topics[0].sets[0].first,null);
});
test('ignores stale parents, ungraded items, duplicate ids, pre-opt-in history and unrelated events',()=>{
  const job=samplePractice(now);
  const row=job.events.at(-1);
  assert.ok(collectPractice({...job,ids:[]}).skip);
  assert.ok(collectPractice({...job,practiceSince:now+1}).skip);
  assert.equal(collectPractice({...job,events:[...job.events,row]}).summary.rounds,5);
  for(const override of [{parent:'removed'},{practice:{right:3}},{success:true},{answeredAt:now+1}]){
    const bad={...row,id:id(),...override};
    assert.ok(collectPractice({...job,events:[...job.events,bad],ids:[bad.id]}).skip);
  }
});
test('two different mistakes in the same unit never share a baseline',()=>{
  const job=samplePractice(now);
  const miss=job.events.find(e=>e.task==='mail-miss'&&e.mailUnit.endsWith('.color'));
  const other={...miss,id:id(),key:'another',item:{...miss.item,key:'another',number:2}};
  const round={...job.events.at(-1),id:id(),parent:other.id,key:other.key};
  job.events.push(other,round);job.ids.push(round.id);
  const groups=collectPractice(job).summary.topics.find(t=>t.title.includes('顏色')).sets;
  assert.equal(groups.length,2);
  assert.equal(groups[0].count,2);assert.equal(groups[1].first,null);
});
test('only canonical labels and nickname in the rendered message, independent opt-out and retry',async()=>{
  const job=samplePractice(now);job.name='<kid>';
  for(const e of job.events){
    if(e.item)e.item.title='sensitive';
    if(e.practice)e.practice.mistakes.forEach(m=>m.selected='sensitive');
  }
  const ticket=id(),pause=id(),jobId=id(),lease=id(),link=id();
  let saved;const queue=[{...job,id:jobId,lease,isPractice:true},{id:jobId,lease,retry:true,isPractice:true}];
  const messages=[],settled=[];
  await sendResults(ticket,{uuid:x=>x===pause||x===link,sleep:async()=>{},admin:async(action,p)=>{
    if(action==='take_results')return queue.shift()||{empty:true};
    if(action==='settle_results'){settled.push(p.result);return {}}
    assert.equal(action,'prepare_results');
    if(p.summary)saved=p.summary;
    return {summary:saved,pause,keys:[null,link],address:'test@example.org'};
  },deliver:async(address,mail,key)=>{
    assert.equal(address,'test@example.org');assert.equal(key,'result/'+jobId);
    messages.push(mail);return messages.length===1?'retry':'accepted';
  }});
  assert.deepEqual(messages[0],messages[1]);assert.deepEqual(settled,['retry','accepted']);
  assert.match(messages[0].html,/&lt;kid&gt;/);
  for(const body of [messages[0].text,messages[0].html]){
    assert.ok(body.includes('#practice='+pause));
    assert.doesNotMatch(body,/sensitive|demo-miss|#results=|#pause=|#stop=|miss-color|retry-color/);
    assert.equal(body.split('繼續加強練習').length,2);
    assert.ok(body.includes('mode=boost#'+link));
  }
  assert.doesNotMatch(JSON.stringify(saved),/sensitive|demo-miss|prompt|selected/);
});
test('only a signed-in parent can opt in, public input cannot select learner, address or report',async()=>{
  const owner=id(),key=id(),calls=[];
  const config={SUPABASE_URL:'https://example.invalid',SUPABASE_SERVICE_ROLE_KEY:'mock',SUPABASE_ANON_KEY:'mock',RESEND_API_KEY:'mock',WEEKLY_FROM:'test@example.org'};
  const handler=createHandler({env:k=>config[k],fetcher:async(url,options)=>{
    if(url.endsWith('/auth/v1/user'))return Response.json({id:owner,email:'test@example.org'});
    assert.ok(url.endsWith('gimmy_mail_admin'));
    calls.push(JSON.parse(options.body));
    return Response.json({active:true,practiceResults:true});
  }});
  const call=(body,auth=false)=>handler(new Request(config.SUPABASE_URL,{method:'POST',
    headers:{'Content-Type':'application/json',...(auth?{Authorization:'Bearer fake'}:{})},body:JSON.stringify(body)}));
  const opt={action:'set_practice_results',owner:id(),enabled:true,learner:id(),to:'other@example.org'};
  assert.equal((await call(opt)).status,401);
  assert.equal((await call({...opt,enabled:1},true)).status,400);
  assert.equal((await (await call(opt,true)).json()).practiceResults,true);
  await call({action:'pause_practice_results',key});
  assert.deepEqual(calls,[{action:'set_practice_results',payload:{owner,enabled:true}},{action:'pause_practice_results',payload:{key}}]);
});
