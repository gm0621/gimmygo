import test from 'node:test';
import assert from 'node:assert/strict';
import {recallDemo} from '../school/review-sample.mjs';
import {summarize} from '../school/exam-history.mjs';
import {report} from '../family/week.mjs';
import {buildSheets,reminderEmail,sendReminders} from '../supabase/functions/weekly-mail/reminders.mjs';
import {createHandler} from '../supabase/functions/weekly-mail/service.mjs';

const now=Date.parse('2026-12-27T18:00:00+08:00'),day=86400000;
const id=()=>crypto.randomUUID();
const child=()=>({name:'<小橘子>',id:id(),events:recallDemo(now),rev:2});
const job=(...children)=>({id:id(),now,attempt:1,children});
const key=id(),pause=id();

test('only due and unnotified concepts, separate buttons grouped into one family email',()=>{
  const first=child(),second=child(),empty={...child(),events:[]};
  const [s]=buildSheets(job(first));
  assert.equal(s.targets.length,3);
  assert.deepEqual(buildSheets({...job(first),now:now-2*day}),[]);
  second.notified=s.targets.slice(1).map(t=>t.anchor);
  const sheets=buildSheets(job(first,empty,second));
  assert.deepEqual(sheets.map(s=>s.targets.length),[3,1]);
  const keys=[key,id()];
  const mail=reminderEmail(sheets,{keys,pause});
  for(const out of [mail.text,mail.html]){
    assert.equal(out.match(/立即複習/g).length,2);
    for(const k of keys)assert.ok(out.includes('review.html?v=35#'+k));
    assert.ok(out.includes('#pause='+pause));
    assert.ok(!out.includes(first.id));
    assert.doesNotMatch(out,/demo-solo|#stop=|undefined/);
  }
  assert.doesNotMatch(mail.html,/<小橘子>/);
  const sample=reminderEmail(sheets,{keys},true);
  assert.match(sample.subject,/試寄/);assert.doesNotMatch(sample.text,/#pause=/);
});

test('dispatch skips an empty family and requires valid distinct links before sending',async()=>{
  const list=[job(child()),job(child(),child()),job({...child(),events:[]})],queue=list.slice();
  const results=[],out=[];
  await sendReminders(id(),{
    sleep:async()=>{},uuid:x=>!!x,
    admin:async(action,p)=>{
      if(action==='take_reminders')return queue.shift()||{empty:true};
      if(action==='issue_sheets')return {address:'test@example.com',keys:p.sheets.map(()=>key),pause};
      if(action==='settle_reminders')results.push(p.result);
    },
    deliver:async(...args)=>{out.push(args);return 'accepted'}
  });
  assert.deepEqual(results,['accepted','retry','skipped']);
  assert.equal(out.length,1);assert.equal(out[0][2],'review/'+list[0].id);
});

function mock(admin){
  const owner=id();
  const env={SUPABASE_URL:'https://test.invalid',SUPABASE_SERVICE_ROLE_KEY:'fake',SUPABASE_ANON_KEY:'fake',
    WEEKLY_FROM:'test@example.org',RESEND_API_KEY:'fake'};
  const handle=createHandler({env:k=>env[k],fetcher:async(url,opts)=>{
    if(url.endsWith('/auth/v1/user'))return Response.json({id:owner,email:'test@example.org'});
    assert.ok(url.endsWith('/gimmy_mail_admin'));
    const {action,payload}=JSON.parse(opts.body);
    return Response.json(admin(action,payload,owner));
  }});
  return async(action,other={},status=200,login=false)=>{
    const headers={'Content-Type':'application/json'};
    if(login)headers.Authorization='Bearer test';
    const response=await handle(new Request(env.SUPABASE_URL,{method:'POST',headers,body:JSON.stringify({action,key,...other})}));
    assert.equal(response.status,status);
    return response.json();
  };
}

test('only the authenticated owner can opt in, expired links and invalid inputs cannot save',async()=>{
  const call=mock((action,p,owner)=>{
    if(action==='set_reminders'){assert.deepEqual(p,{owner,enabled:true});return {active:true,reminders:true}}
    assert.equal(action,'review_context');return {error:'expired'};
  });
  await call('set_reminders',{enabled:true},401);
  await call('set_reminders',{enabled:'yes'},400,true);
  assert.ok((await call('set_reminders',{enabled:true,owner:id()},200,true)).reminders);
  await call('review_open',{key:'broken'},400);
  await call('review_open',{},410);
  await call('review_answer',{qid:id(),choice:-1,attempt:id()},400);
});

test('grade server-side once, preserve wrong answers, and notify again only at the next stage',async()=>{
  const student=child();
  const [{targets}]=buildSheets(job(student));
  student.notified=targets.map(t=>t.anchor);
  const ctx={targets,now,events:student.events,completed:{},rev:2};
  let stale=true;
  const call=mock((action,p)=>{
    if(action==='review_context')return ctx;
    assert.equal(action,'review_submit');
    if(stale){stale=false;return {error:'stale'}}
    ctx.events.push(p.entry);
    ctx.completed[p.qid]={attempt:p.attempt,result:p.result};
    return p.result;
  });
  const q=await call('review_open');
  assert.equal(q.remaining,3);
  assert.deepEqual(q,await call('review_open'));
  for(const k of ['correct','reason','events','id','anchor','name'])assert.ok(!(k in q));
  const answer=i=>({qid:targets[i].id,choice:targets[i].question.correct,attempt:id()});
  await call('review_answer',{...answer(0),qid:id()},409);
  const wrong=answer(0);wrong.choice=(wrong.choice+1)%q.choices.length;
  const r=await call('review_answer',{...wrong,success:true});
  assert.notEqual(r.correct,wrong.choice);
  assert.deepEqual(await call('review_answer',wrong),r);
  await call('review_answer',answer(0),409);
  assert.equal(summarize(ctx.events).pending.length,1);
  assert.equal((await call('review_open')).remaining,2);
  assert.equal((await call('review_answer',answer(1))).next,'1/3');
  const week=report(ctx.events,now);
  assert.equal(week.reviews.passed,1);assert.equal(week.reviews.returned,1);
  assert.deepEqual(buildSheets({...job(student),now:now+6*day}),[]);
  const [later]=buildSheets({...job(student),now:now+7*day});
  assert.equal(later.targets.length,1);assert.equal(later.targets[0].stage,1);
  ctx.now=now+3*3600000;
  await call('review_answer',answer(2));
  assert.equal(ctx.events.at(-1).time,now+6*3600000);
  assert.equal(ctx.events.at(-1).answeredAt,ctx.now);
  assert.ok((await call('review_open')).done);
  delete ctx.completed[targets[1].id]; // Same review already synced from a paired device.
  assert.ok((await call('review_open')).done);
  await call('review_answer',answer(1),409);
});
