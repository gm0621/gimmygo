import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleWeek} from '../family/sample-week.mjs';
import {weeklyEmail,codeEmail,mailCards,stepCards} from '../family/mail.mjs';
import {createHandler} from '../supabase/functions/weekly-mail/service.mjs';

const owner='5c02973e-18b4-4e85-8568-49c6994980e3',ticket='4590592a-d93e-4948-be7e-3d29af867329';
const sample=sampleWeek(Date.parse('2026-12-21T00:00:00Z'));
const job={now:sample.now-3*3600000,key:ticket,id:'job-id',address:'family@example.org',children:[{...sample,id:'kid-one'}]};
const keys=Array.from({length:24},()=>crypto.randomUUID());

test('email highlights match the report and isolate siblings, without question details',()=>{
  const later={...sample.events[0],time:job.now+1,id:'after-cutoff',title:'PRIVATE'};
  const mail=weeklyEmail({...job,children:[{...sample,events:[...sample.events,later]},{name:'<em>弟弟</em>',events:[]}]});
  for(const value of [mail.text,mail.html]){
    for(const term of ['12/14 – 12/20','20:00','小橘子','英文學習成果','數學學習成果','進步 20 分',
      '長方形周長與面積','週一','週三','週五','弟弟','本週還沒有同步紀錄','#stop='+ticket]){
      assert.ok(value.includes(term),term);
    }
    assert.doesNotMatch(value,/PRIVATE|family@example/);
    assert.ok(!value.includes(sample.events.find(e=>e.kind==='exam').mistakes[0].prompt));
  }
  assert.doesNotMatch(mail.html,/<em>|<script|<img/);
  assert.match(mail.html,/&lt;em&gt;/);
  assert.doesNotMatch(mail.subject,/小橘子|弟弟|分數/);
  assert.doesNotMatch(weeklyEmail({...job,demo:true}).html,/href=|#stop/);
  assert.match(weeklyEmail({...job,test:true}).subject,/試寄/);
  assert.doesNotMatch(codeEmail('012345').html,/學習成果|小橘子|#stop/);
});

function setup({configured=true,provider=200,auth=true}={}){
  const calls=[],sent=[];
  const env={SUPABASE_URL:'https://db.example.org',SUPABASE_ANON_KEY:'public',
    SUPABASE_SERVICE_ROLE_KEY:'server',WEEKLY_FROM:'reports@example.org',RESEND_API_KEY:configured?'fake':undefined};
  let taken=false;
  const handler=createHandler({env:k=>env[k],sleep:async()=>{},fetcher:async(url,opts)=>{
    if(url.endsWith('/user')){
      return Response.json(auth?{id:owner,email:job.address}:{},{status:auth?200:401});
    }
    const body=JSON.parse(opts.body);
    if(url==='https://api.resend.com/emails'){
      sent.push({body,headers:opts.headers});
      return Response.json(provider===200?{id:'accepted'}:{error:'failure'},{status:provider});
    }
    calls.push(body);
    const {action}=body;
    if(action==='request')return Response.json({code:'012345',address:job.address,request:'check-id'});
    if(action==='test')return Response.json({ticket});
    if(action==='issue_cards')return Response.json({keys:keys.slice(0,body.payload.cards.length),stepKeys:body.payload.steps.map(()=>crypto.randomUUID())});
    if(action==='save_and_preview')return Response.json(body.payload.key===keys[0]?{saved:true,name:'private'}:{error:'expired'});
    if(action==='take'){
      if(taken)return Response.json({empty:true});
      taken=true;return Response.json(job);
    }
    return Response.json({active:action==='verify',pending:false});
  }});
  const run=(action,fields={},authorized=true,origin='https://gm0621.github.io')=>{
    const headers={'Content-Type':'application/json',origin};
    if(authorized)headers.Authorization='Bearer parent-session';
    return handler(new Request('https://db.example.org/functions/v1/weekly-mail',{
      method:'POST',headers,body:JSON.stringify({action,...fields})}));
  };
  return {run,calls,sent};
}

test('parents cannot choose a recipient, override ownership, or extract the challenge',async()=>{
  const {run,calls,sent}=setup();
  const proof=await run('request',{owner:ticket,address:'somebody@example.org'});
  assert.deepEqual(await proof.json(),{pending:true});
  assert.equal(proof.headers.get('Cache-Control'),'no-store');
  assert.deepEqual(calls[0],{action:'request',payload:{owner}});
  assert.deepEqual(sent[0].body.to,[job.address]);
  assert.equal(sent[0].headers['Idempotency-Key'],'confirm/check-id');
  assert.match(sent[0].body.text,/012345/);
  assert.equal((await (await run('verify',{code:12345})).json()).error,'incorrect');
  assert.equal((await (await run('verify',{code:'012345'})).json()).active,true);
  assert.deepEqual(calls[1].payload,{owner,code:'012345'});
  assert.deepEqual(await (await run('test',{address:'somebody@example.org'})).json(),{accepted:true});
  assert.deepEqual(sent[1].body.to,[job.address]);
  assert.equal(sent[1].headers['Idempotency-Key'],'weekly/job-id');
  assert.equal(calls.at(-1).payload.result,'accepted');
  assert.equal(calls.at(-2).action,'issue_cards');
  assert.deepEqual(calls.at(-2).payload.cards,mailCards(job));
  assert.match(sent[1].body.html,/reply.html/);
});

test('public calls neither mint jobs nor retrieve records',async()=>{
  const {run,calls,sent}=setup({auth:false});
  for(const action of ['status','request','test','verify','stop']){
    assert.equal((await run(action)).status,401);
    assert.equal((await run(action,{},false)).status,401);
  }
  for(const action of ['take','settle','unsubscribe','dispatch'])assert.equal((await run(action)).status,400);
  assert.equal((await run('status',{},true,'https://other.example')).status,403);
  assert.equal(calls.length+sent.length,0);
});

test('without mail configuration the family can still unsubscribe and no addresses are submitted',async()=>{
  const {run,calls,sent}=setup({configured:false});
  assert.equal((await (await run('status')).json()).ready,false);
  for(const action of ['request','test','dispatch']){
    assert.equal((await (await run(action,{ticket})).json()).error,'unavailable');
  }
  assert.equal((await run('stop')).status,200);
  assert.deepEqual(await (await run('unsubscribe',{key:ticket},false)).json(),{ok:true});
  assert.deepEqual(calls.map(c=>c.action),['status','stop','unsubscribe']);
  assert.equal(sent.length,0);
});

test('a consumed ticket cannot send twice, and transient errors can be retried',async()=>{
  for(const [provider,result] of [[200,'accepted'],[422,'failed'],[429,'retry'],[503,'retry']]){
    const {run,calls,sent}=setup({provider});
    for(let i=0;i<2;i++)assert.deepEqual(await (await run('dispatch',{ticket},false)).json(),{ok:true});
    assert.equal(sent.length,1);
    assert.deepEqual(calls.find(c=>c.action==='settle').payload,{id:job.id,result});
  }
});

test('every active unit in each sibling section gets three scoped choices in both mail formats',()=>{
  const children=Array.from({length:8},(_,i)=>({...sample,id:'kid-'+i,name:'小橘子'+i}));
  const cards=mailCards({...job,children});
  const stepKeys=stepCards({...job,children}).map(()=>crypto.randomUUID());
  const message=weeklyEmail({...job,children,cardKeys:keys,stepKeys});
  assert.equal(cards.length,24);
  assert.equal(cards[5].child,'kid-1');
  assert.equal(cards[5].unit,'math.4.2.kang.m96');
  assert.ok(Buffer.byteLength(message.html)<100000);
  for(const body of [message.html,message.text]){
    assert.equal((body.match(/reply.html/g)||[]).length,72);
    assert.equal((body.match(/steps.html/g)||[]).length,stepKeys.length);
    assert.ok(stepKeys.every(token=>body.includes('#'+token)));
    for(const k of keys)for(const choice of ['mastered','support','retry']){
      assert.ok(body.includes('#'+k+'.'+choice));
    }
    assert.doesNotMatch(body,/kid-|child=|math\.4\.2|english\.3\.1/);
    assert.match(body,/免登入，請勿轉寄/);
  }
  assert.equal(mailCards({...job,children:[{id:'empty',events:[]}]}).length,0);
});

test('mail response only accepts a scoped key and valid level, never returns family data',async()=>{
  const {run,calls,sent}=setup({auth:false});
  for(const action of ['issue_cards','card_response','save_and_preview'])assert.equal((await run(action,{},false)).status,400);
  for(const fields of [{},{key:keys[0],level:'not-a-level'},{key:'bad',level:'support'}]){
    assert.equal((await run('feedback',fields,false)).status,400);
  }
  assert.equal(calls.length,0);
  const fields={key:keys[0],level:'support'};
  const result=await run('feedback',{...fields,owner,child:'someone',unit:'other'},false);
  assert.deepEqual(await result.json(),{saved:true,sample:false});
  assert.deepEqual(calls[0],{action:'save_and_preview',payload:fields});
  assert.equal((await run('feedback',{...fields,key:keys[1]},false)).status,410);
  assert.equal(sent.length,0);
});
