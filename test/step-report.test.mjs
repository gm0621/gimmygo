import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gradeRound,lessonFor,stepSpec} from '../family/step-lesson.mjs';
import {collectSteps,stepEmail} from '../family/step-report.mjs';
import {sampleSteps} from '../family/step-sample.mjs';
import {createHandler} from '../supabase/functions/weekly-mail/service.mjs';
import {sendResults} from '../supabase/functions/weekly-mail/results.mjs';

const now=Date.parse('2026-12-20T20:11:00+08:00'),day=86400000,uuid=()=>crypto.randomUUID();
function play(ago=0,method='v',right=2,hints=[false,false],id='b4.m95'){
  const spec=stepSpec({subject:'math',grade:4,id,method}),round=ago%4;
  const choices=lessonFor(spec,round).questions.map((q,i)=>i<right?q.correct:(q.correct+1)%q.choices.length);
  // A Sunday quiz may be assigned to next Monday in the weekly report.
  return gradeRound(spec,{choices,hints,attempt:uuid(),round},now+4*3600000,now-ago)[0];
}
const batch=(events,selected=events)=>({name:'小星星',events,ids:selected.map(e=>e.id),now,stepSince:now-35*day});
test('only complete footprint quizzes count once, on the actual answer date and after opt-in',()=>{
  const good=play();
  const job=batch([good,good]);
  const {summary}=collectSteps(job);
  assert.equal(summary.count,1);
  assert.equal(summary.latest,now);
  assert.equal(summary.solo,2);
  assert.equal(summary.topics[0].state,'check');
  for(const b of [{...job,ids:[]},{...job,stepSince:now+1},batch([play(31*day)])])assert.ok(collectSteps(b).skip);
  for(const bad of [{id:'quiz-'+uuid()},{kind:'drill'},{task:'mail-miss'},{unit:'bad'},{grade:'4'},
    ...[{marks:[true]},{right:1},{hinted:[false,1]},{hints:1},{footprint:'raw'},{answeredAt:now+300001}].map(p=>({mailQuiz:{...good.mailQuiz,...p}}))]){
    assert.ok(collectSteps(batch([{...good,...bad}])).skip);
  }
});
test('history supports a comparison within one concept only, never credits a hint as independent',()=>{
  const last=play(),events=[play(400,'s',1),play(300,'s',2,[true,true]),play(200),last,play(1,'v',0,[false,false],'b4.m96')];
  const {summary:s}=collectSteps(batch(events,[last]));
  assert.equal(s.count,1);
  assert.equal(s.topics.length,1);
  const [t]=s.topics;
  assert.equal(t.state,'mastered');
  assert.equal(t.comparison.leader,'v');
  assert.deepEqual(t.comparison.scores.map(r=>[r.solo,r.total]),[[4,4],[1,4]]);
  const hint=play(0,'v',2,[true,false]);
  const helped=collectSteps(batch([play(40),play(30),hint],[hint])).summary;
  assert.equal(helped.solo,1);
  assert.equal(helped.topics[0].state,'help');
  assert.match(helped.topics[0].evidence,/1 題用過提示/);
  const short=collectSteps({...batch(events,[last]),stepSince:now-100}).summary;
  assert.equal(short.topics[0].state,'check');
  assert.equal(short.topics[0].comparison.leader,null);
});
test('limits the method comparison to ten rounds, avoids ranking sparse, tied or weak evidence',()=>{
  for(const group of [[play(),play(day,'s',0)],[play(),play(day),play(2*day,'e'),play(3*day,'e')],
    [play(1,'v',1),play(2,'v',1),play(3,'e',0),play(4,'e',1)]]){
    assert.equal(collectSteps(batch(group)).summary.topics[0].comparison.leader,null);
  }
  const events=[play(31*day,'s'),play(22*day,'s'),...Array.from({length:10},(_,i)=>play(i*day))];
  assert.deepEqual(collectSteps(batch(events,[events[2]])).summary.topics[0].comparison.scores,[{key:'v',solo:20,total:20}]);
  // A delayed batch stops at the selected round, even if newer rounds exist.
  assert.deepEqual(collectSteps(batch(events,[events.at(-2)])).summary.topics[0].comparison.scores,[{key:'v',solo:4,total:4},{key:'s',solo:2,total:2}]);
});
test('each sample concept has evidence and an actionable home check, only fictional continuation in the demo',()=>{
  const m=sampleSteps({test:true,now});
  assert.match(m.subject,/試寄.*學習腳印練習成果/);
  for(const body of [m.html,m.text]){
    assert.match(body,/6 題中有 5 題自己答對/);
    assert.match(body,/Leo is tall/);
    assert.match(body,/摺痕變多/);
    assert.match(body,/14 公分、裡面 12 平方公分/);
    assert.match(body,/自己答對/);
    assert.equal(body.split('怎麼知道會了？').length,4);
    assert.ok(body.indexOf('身高與外表')<body.indexOf('等值分數'));
    assert.equal(body.split('繼續練習').length,2);
    assert.match(body,/steps\.html\?v=81&(amp;)?demo=continue/);
    assert.doesNotMatch(body,/mode=continue|undefined|NaN|#stepResults/);
  }
});
test('summary never repeats raw event labels, arbitrary question text, wrong answers or identifiers',()=>{
  const a={...play(),title:'secret label',prompt:'raw prompt',selected:'raw answer'};
  const {summary}=collectSteps({...batch([a]),name:'<img src=x>'});
  const pause=uuid(),mail=stepEmail(summary,{pause});
  assert.match(mail.html,/&lt;img src=x&gt;/);
  assert.doesNotMatch(mail.html,/<img src=x>/);
  for(const body of [JSON.stringify(summary),mail.html,mail.text]){
    assert.ok(!body.includes(a.id));
    assert.doesNotMatch(body,/secret label|raw prompt|raw answer/);
  }
  assert.ok(mail.text.includes('#stepResults='+pause)&&mail.html.includes('#stepResults='+pause));
});
test('worker retries a frozen notification with identical content and key, skips withdrawn jobs',async()=>{
  const id=uuid(),pause=uuid(),address='p@example.invalid';
  const j={...batch([play()]),id,lease:uuid(),isStep:true};
  const jobs=[j,{id,lease:uuid(),isStep:true,retry:true},{...j,id:uuid()},{...j,id:uuid(),ids:[]}];
  const out=[],states=[];let saved;
  await sendResults(uuid(),{uuid:v=>v===pause,sleep:async()=>{},admin:async(action,p)=>{
    if(action==='take_results')return jobs.shift()||{empty:true};
    if(action==='prepare_results'){
      if(p.id!==id)return {skip:true};
      saved??=p.summary;
      return {pause,address,summary:saved};
    }
    if(action==='settle_results')states.push(p.result);
  },deliver:async(to,mail,key)=>{
    out.push({to,mail,key});
    return out.length===1?'retry':'accepted';
  }});
  assert.equal(out.length,2);
  assert.deepEqual(out[0],out[1]);
  assert.equal(out[0].to,address);
  assert.equal(out[0].key,'result/'+id);
  assert.match(out[0].mail.subject,/學習腳印練習成果/);
  assert.deepEqual(states,['retry','accepted','skipped']);
});
test('only an authenticated parent can opt in and neither recipient nor owner is client selectable',async()=>{
  const owner=uuid(),key=uuid(),calls=[];
  const config={SUPABASE_URL:'https://example.invalid',SUPABASE_SERVICE_ROLE_KEY:'mock',SUPABASE_ANON_KEY:'mock',RESEND_API_KEY:'mock',WEEKLY_FROM:'test@example.org'};
  const handler=createHandler({env:k=>config[k],fetcher:async(url,options)=>{
    if(url.endsWith('/auth/v1/user'))return Response.json({id:owner,email:'test@example.org'});
    assert.ok(url.endsWith('gimmy_mail_admin'));
    calls.push(JSON.parse(options.body));
    return Response.json({active:true,stepResults:true});
  }});
  const call=(body,auth=false)=>handler(new Request(config.SUPABASE_URL,{method:'POST',
    headers:{'Content-Type':'application/json',...(auth?{Authorization:'Bearer fake'}:{})},body:JSON.stringify(body)}));
  const opt={action:'set_step_results',owner:uuid(),enabled:true,learner:uuid(),to:'other@example.org'};
  assert.equal((await call(opt)).status,401);
  assert.equal((await call({...opt,enabled:1},true)).status,400);
  assert.equal((await (await call(opt,true)).json()).stepResults,true);
  assert.equal((await call({action:'pause_step_results',key:'invalid'})).status,400);
  await call({action:'pause_step_results',key});
  assert.deepEqual(calls,[{action:'set_step_results',payload:{owner,enabled:true}},{action:'pause_step_results',payload:{key}}]);
});
