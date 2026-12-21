import test from 'node:test';
import assert from 'node:assert/strict';
import {collectResults,resultEmail} from '../family/result-mail.mjs';
import {sampleResults,sampleResultEmail} from '../family/result-sample.mjs';
import {sendResults} from '../supabase/functions/weekly-mail/results.mjs';
import {createHandler} from '../supabase/functions/weekly-mail/service.mjs';

const now=Date.parse('2026-12-28T00:01:00+08:00');
const id=()=>crypto.randomUUID();
test('distinguishes retained, still developing and reopened concepts with the next Taiwan date',()=>{
  const {summary:s}=collectResults(sampleResults(now));
  assert.equal(s.total,3);assert.equal(s.right,2);
  assert.match(s.groups.mastered[0].title,/長方形/);
  assert.match(s.groups.strengthen[0].title,/等值分數/);
  assert.match(s.groups.confirm[0].title,/身高/);
  assert.equal(s.next.date,'2027/1/4（週一）');
  assert.equal(s.day,'2026/12/28（週一）');
  const mail=sampleResultEmail(now);
  for(const part of [mail.html,mail.text]){
    assert.match(part,/陪孩子試一題/);assert.match(part,/1\/2＝2\/4/);
    assert.match(part,/2027\/1\/4（週一）/);assert.match(part,/00:00/);
    assert.doesNotMatch(part,/#results=|undefined|NaN|demo-miss/);
  }
});
test('a missed check alone gives a concrete route back, a passed final check has no invented date',()=>{
  const job=sampleResults(now);
  const only=skill=>({...job,events:job.events.filter(r=>r.mailUnit.endsWith('.'+skill))});
  const missed=collectResults(only('m96')).summary;
  assert.equal(missed.next,null);assert.equal(missed.due,0);
  assert.match(resultEmail(missed,{sample:true}).text,/3 天後再複習/);
  const done=collectResults(only('m95')).summary;
  assert.equal(done.next,null);assert.equal(done.groups.mastered.length,1);
  assert.match(resultEmail(done,{sample:true}).html,/這輪已完成/);
  assert.equal(done.practice,undefined);
});
test('wait for the whole sheet and never repeat a previously synced stage',()=>{
  const job=sampleResults(now);
  const last=job.events.pop();
  const anchors=[last.review.anchor];
  assert.deepEqual(collectResults({...job,anchors}),{hold:true});
  const device=collectResults(job).summary;
  assert.equal(device.due,1);
  job.events.push(last);
  assert.equal(collectResults({...job,anchors}).summary.total,3);
  const late={...last,id:'00000',answeredAt:now-1,time:now-1};
  assert.deepEqual(collectResults({...job,events:[...job.events,late],ids:[late.id]}),{skip:true});
  assert.ok(collectResults({...job,ids:[]}).skip);
});
test('only canonical course data, counts and nickname reach mail, with an independent stop link',()=>{
  const job=sampleResults(now),pause=id();
  job.name='<test>';
  for(const e of job.events){
    if(e.item)e.item.title='PRIVATE TITLE';
    if(e.review)e.review.reason='PRIVATE REASON';
  }
  const {summary}=collectResults(job);
  const mail=resultEmail(summary,{pause});
  for(const part of [mail.html,mail.text]){
    assert.ok(part.includes('mail.html?v=37#results='+pause));
    assert.doesNotMatch(part,/PRIVATE|#stop=|#pause=|demo-miss|#child=/);
  }
  assert.match(mail.html,/&lt;test&gt;/);assert.doesNotMatch(mail.html,/<test>/);
  assert.doesNotMatch(mail.subject,/test/);
});
test('worker holds a partial sheet, stops on revoked consent and preserves the frozen delivery on retry',async()=>{
  const active=sampleResults(now);
  const incomplete=sampleResults(now);
  incomplete.anchors=[incomplete.events.pop().review.anchor];
  const retryId=id(),queue=[incomplete,active,active,{retry:true,id:retryId}];
  const settled=[],sent=[],pause=id(),link=id();
  let saved,revoked=true;
  await sendResults(id(),{sleep:async()=>{},uuid:s=>s===pause||s===link,admin:async(a,p)=>{
    if(a==='take_results')return queue.length?{id:id(),lease:id(),...queue.shift()}:{empty:true};
    if(a==='settle_results'){settled.push(p.result);return {}}
    assert.equal(a,'prepare_results');
    if(revoked){revoked=false;return {skip:true}}
    if(p.summary)saved=p.summary;
    return {summary:saved,keys:[link],pause,address:'example@example.org'};
  },deliver:async(to,mail,key)=>{
    assert.equal(to,'example@example.org');
    sent.push(mail);
    if(sent.length===1)return 'retry';
    assert.equal(key,'result/'+retryId);
    return 'accepted';
  }});
  assert.deepEqual(settled,['hold','retry','accepted']);assert.equal(sent.length,2);
  assert.deepEqual(sent[0],sent[1]);
});
test('mail API requires owner for opt-in and never accepts a recipient or grades from a public request',async()=>{
  const owner=id(),pause=id(),ticket=id();
  const calls=[];
  const env={SUPABASE_URL:'https://test.invalid',SUPABASE_SERVICE_ROLE_KEY:'fake',SUPABASE_ANON_KEY:'fake',
    WEEKLY_FROM:'test@example.org',RESEND_API_KEY:'fake'};
  const handle=createHandler({env:k=>env[k],fetcher:async(url,opts)=>{
    if(url.endsWith('/auth/v1/user'))return Response.json({id:owner,email:'test@example.org'});
    assert.ok(url.endsWith('/gimmy_mail_admin'));
    calls.push(JSON.parse(opts.body));return Response.json({empty:true,active:true,results:true});
  }});
  const post=async(body,login=false)=>{
    const headers={'Content-Type':'application/json'};
    if(login)headers.Authorization='Bearer mock';
    return handle(new Request(env.SUPABASE_URL,{method:'POST',headers,body:JSON.stringify(body)}));
  };
  const input={action:'set_results',enabled:true,owner:id(),address:'fake@example.com'};
  assert.equal((await post(input)).status,401);
  assert.equal((await post({...input,enabled:1},true)).status,400);
  assert.equal((await (await post(input,true)).json()).results,true);
  assert.equal((await post({action:'pause_results',key:pause})).status,200);
  assert.equal((await post({action:'dispatch_results',ticket:'bad'})).status,400);
  await post({action:'dispatch_results',ticket,summary:{right:100},address:'fake@example.com'});
  assert.deepEqual(calls,[{action:'set_results',payload:{owner,enabled:true}},
    {action:'pause_results',payload:{key:pause}},{action:'take_results',payload:{ticket}}]);
});
