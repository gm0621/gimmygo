import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gradeRound,lessonFor,stepSpec} from '../family/step-lesson.mjs';
import {stepCards,weeklyEmail,mailCards} from '../family/mail.mjs';
import {sampleWeek} from '../family/sample-week.mjs';
import {report,practiceWeek,midnight,civil} from '../family/week.mjs';
import {isEvent} from '../school/exam-history.mjs';
import {skills} from '../school/books.mjs';
import {math} from '../classroom/math.mjs';
import {english} from '../classroom/english.mjs';
import {createHandler} from '../supabase/functions/weekly-mail/service.mjs';

const sun=Date.parse('2026-12-20T20:01:00+08:00'),day=86400000;
const sample={...sampleWeek(sun+day),id:crypto.randomUUID()};
const job={children:[sample],now:sun-60000};
const [card]=stepCards(job);
const key=crypto.randomUUID();
const submission={round:0,attempt:crypto.randomUUID(),choices:[1,0],hints:[true,false],method:'v'};

test('only flagged concepts receive separate links in order, including those with no matching feedback card',()=>{
  assert.equal(stepCards(job).length,2);
  assert.equal(card.child,sample.id);
  assert.equal(card.lesson.unit,'math.4.2.kang.m95');
  assert.equal(card.lesson.method,'v');
  const other={...sample,id:crypto.randomUUID(),name:'小梨子',events:[]};
  const input={...job,children:[sample,other],key:crypto.randomUUID()};
  assert.equal(stepCards(input).length,4);
  assert.equal(mailCards(input).length,3);
  const second=crypto.randomUUID(),cardKeys=mailCards(input).map(()=>crypto.randomUUID());
  const msg=weeklyEmail({...input,stepKeys:[key,crypto.randomUUID(),second,crypto.randomUUID()],cardKeys});
  for(const body of [msg.text,msg.html]){
    const [a,b]=body.split('小梨子 的這一週');
    assert.ok(a.includes('steps.html?v=79#'+key)&&!a.includes(second));
    assert.ok(b.includes('steps.html?v=79#'+second)&&!b.includes(key));
    assert.equal(body.split('steps.html').length,5);
    assert.equal(body.split('reply.html').length,10);
    for(const secret of [sample.id,other.id,'b4.m95','math.4.2.kang'])assert.ok(!body.includes(secret));
  }
  const demo=weeklyEmail({...job,demo:true,test:true});
  assert.match(demo.text,/steps.html\?v=79&demo=1/);
  assert.match(demo.text,/steps.html\?v=79&demo=english/);
  assert.doesNotMatch(demo.text,/steps.html\?v=79#/);
});

test('school, textbook, story and island lessons have distinct transfer questions, hints and usable grading',()=>{
  for(const subject of ['math','english']){
    const topics=[
      ...Object.keys(skills[subject]).map(k=>['b4.'+k,4]),
      ...Array.from({length:48},(_,i)=>['s'+(1+Math.floor(i/8))+(i%8<4?'1':'2')+(i%4+1),1+Math.floor(i/8)]),
      ...(subject==='math'?math:english).map(t=>['r'+t[0],Number(t[0][0])||7]),
      ...Array.from({length:6},(_,i)=>['d'+(i+1),i+1])];
    for(const [id,grade] of topics){
      for(const [round,method] of ['v','s','e'].entries()){
        const spec=stepSpec({subject,id,grade,method});
        const name=subject+' '+id+' '+method;
        const lesson=lessonFor(spec,round);
        assert.ok(lesson,name);
        assert.equal(lesson.method,method);
        assert.ok(lesson.steps.length===3&&lesson.steps.every(s=>s[0]&&s[1]),name);
        assert.doesNotMatch(JSON.stringify(lesson),/undefined|NaN|\[object Object\]/,name);
        const items=[lesson.model,...lesson.questions];
        assert.equal(new Set(items.map(q=>q.prompt+' '+q.voice)).size,3,name);
        for(const q of items){
          assert.ok(q.choices[q.correct]&&q.choices.length>=2&&q.hint&&q.reason,name);
        }
        const misses=lesson.questions.map(q=>(q.correct+1)%q.choices.length);
        const events=gradeRound(spec,{...submission,round,choices:misses},sun);
        assert.equal(events.length,3);
        assert.ok(events.every(isEvent),name);
        assert.equal(events[0].mailQuiz.right,0);
      }
    }
  }
});

test('same learner, stable score, no exam inflation, correct Sunday attribution even on device retries',()=>{
  const monday=midnight(practiceWeek(sun));
  assert.equal(monday,Date.parse('2026-12-21T00:00:00+08:00'));
  assert.equal(midnight(practiceWeek(sun-61000)),monday-7*day);
  assert.equal(midnight(practiceWeek(sun-61000,civil(monday)-7)),monday);
  const events=gradeRound(card.lesson,submission,monday,sun);
  assert.equal(events[0].mailQuiz.answeredAt,sun);
  assert.equal(report(events,sun).stepResults.length,0);
  const r=report(events.concat(events),monday+day);
  assert.equal(r.current.activities,1);
  assert.equal(r.current.exams,0);
  assert.equal(r.pending,1);
  assert.equal(r.stepResults.length,1);
  assert.match(r.stepResults[0],/圖卡拆解.*答對 1\/2 題.*1 題用提示/);
  const second=gradeRound({...card.lesson,method:'s'},{...submission,attempt:crypto.randomUUID(),choices:[1,2],hints:[false,false]},monday+1);
  const combined=events.concat(second);
  const msg=weeklyEmail({children:[{name:'A',events:combined}],now:monday+day,demo:true});
  for(const body of [msg.text,msg.html])assert.match(body,/練了 2 回。最近用「一步一步」.*答對 2\/2 題，沒有用提示/);
  assert.equal(report(combined,monday+day,'','english').stepResults.length,0);
});

test('step worker never submits a vote, exposes identity or accepts an injected lesson, result or deadline',async()=>{
  const calls=[];
  const handler=createHandler({env:()=> 'fake',fetcher:async(url,opts)=>{
    const {action,payload}=JSON.parse(opts.body);
    calls.push({action,payload});
    if(action==='step_context')return Response.json(payload.key===key?
      {lesson:card.lesson,monday:'2026-12-14',now:sun,child:'PRIVATE'}:{error:'expired'});
    if(action==='step_save')return Response.json({saved:true});
    throw Error('unexpected');
  }});
  const send=body=>handler(new Request('https://example.org/weekly-mail',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}));
  assert.equal((await send({action:'step_open',key:'bad'})).status,400);
  assert.equal((await send({action:'step_open',child:sample.id,lesson:card.lesson,owner:key})).status,401);
  assert.equal(calls.length,0);
  const intro=await (await send({action:'step_open',key})).json();
  assert.deepEqual(intro,{lesson:card.lesson,cutoff:'12/27'});
  const fields={...submission,action:'step_submit',key,lesson:{subject:'english'},owner:'private',week:2,score:100,child:key};
  for(const bad of [{attempt:'bad'},{round:100},{hints:[true]},{choices:[3,0]},{method:'constructor'}]){
    assert.equal((await send({...fields,...bad})).status,400);
  }
  assert.equal((await send({...fields,key:crypto.randomUUID()})).status,410);
  assert.deepEqual(await (await send(fields)).json(),{saved:true,cutoff:'12/27'});
  const saves=calls.filter(c=>c.action==='step_save');
  assert.equal(saves.length,1);
  assert.ok(calls.every(c=>['step_context','step_save'].includes(c.action)));
  const {entries,lesson}=saves[0].payload;
  assert.deepEqual(lesson,card.lesson);
  assert.equal(entries[0].time,midnight(practiceWeek(sun)));
  assert.equal(entries[0].subject,'math');
  assert.equal(entries[0].mailQuiz.right,1);
});
