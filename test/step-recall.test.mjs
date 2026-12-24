import test from 'node:test';
import assert from 'node:assert/strict';
import {gradeRound,lessonFor,stepSpec} from '../family/step-lesson.mjs';
import {collectSteps} from '../family/step-report.mjs';
import {recallQueue,recallAnswer,recallTarget} from '../family/step-recall.mjs';
import {exampleRecall,sampleReminder} from '../family/recall-sample.mjs';
import {report} from '../family/week.mjs';
import {collectResults,resultEmail} from '../family/result-mail.mjs';
import {summarize,isEvent} from '../school/exam-history.mjs';
import {recallDemo} from '../school/review-sample.mjs';
import {buildSheets,reviewRequest,reminderEmail} from '../supabase/functions/weekly-mail/reminders.mjs';
import {taiwanDay} from '../school/retention.mjs?v=34';
import {skills} from '../school/books.mjs';
import {english} from '../classroom/english.mjs';
import {math} from '../classroom/math.mjs';

const day=86400000,uuid=()=>crypto.randomUUID(),now=Date.parse('2026-12-31T18:00:00+08:00');
const scope={subject:'math',grade:4,id:'b4.m95'},spec=stepSpec(scope);
function play(time,round=0,hint=false,lesson=spec){
  const choices=lessonFor(lesson,round).questions.map(q=>q.correct);
  return gradeRound(lesson,{attempt:uuid(),round,choices,hints:[hint,false]},time)[0];
}
const child=()=>({id:uuid(),name:'小橘子',rev:7,events:[play(now-4*day),play(now-3*day,1)]});
const sheet=(kid,time=now)=>buildSheets({now:time,children:[kid]})[0];
const token=(time,outcome)=>time.toString(36).padStart(8,'0')+'abcde.'+outcome;
test('two clean rounds schedule once on the third Taiwan day, independent of weekly attribution',()=>{
  const kid=child();
  kid.events[1].time+=day;
  kid.events.push(kid.events[1]);
  assert.equal(sheet(kid,now-18*3600000-1),undefined);
  const [a]=sheet(kid,now-18*3600000).targets;
  assert.match(report(kid.events,now-2*day).reviews.lines.join(''),/學習腳印下次複習在 12\/31/);
  assert.equal(a.stage,0);
  assert.equal(a.due,taiwanDay(now));
  assert.ok(!lessonFor(spec,1).questions.some(q=>q.prompt===a.question.prompt));
  assert.equal(sheet({...kid,notified:[a.anchor]}),undefined);
  assert.equal(sheet({...kid,events:[kid.events[0],kid.events[0]]}),undefined);
  kid.events.push(play(now-1,2,true));
  assert.equal(sheet(kid),undefined);
  kid.events.push(play(now,3));
  assert.equal(sheet(kid,now+4*day),undefined);
  kid.events.push(play(now+1,4));
  assert.notEqual(sheet(kid,now+4*day).targets[0].anchor,a.anchor);
});
test('classroom memory and paired rounds stay separate, never duplicate the same concept or render private text',()=>{
  const row={title:'private notes',grade:4,trail:[token(now-4*day,'c')]};
  const kid={...child(),memory:{math:{'b4.m95':row}}};
  assert.equal(sheet({...kid,events:[kid.events[0]]}),undefined);
  row.trail.push(token(now-3*day,'c'));
  const a=sheet({...kid,events:[]});
  assert.equal(a.targets.length,1);
  assert.equal(sheet(kid).targets.length,1);
  assert.doesNotMatch(JSON.stringify(a),/private notes/);
  row.trail.push(token(now-1000,'h'));
  assert.equal(sheet(kid),undefined);
});
test('first pass schedules a new item seven days after actual completion, stage two closes and a miss reopens the notebook',()=>{
  const kid=child(),first=sheet(kid).targets[0];
  const a=recallAnswer(first,first.question.correct,now+day);
  assert.equal(a.result.next,'1/8');
  kid.events.push(a.entry);
  assert.equal(sheet(kid,now+7*day),undefined);
  const second=sheet(kid,now+8*day).targets[0];
  assert.equal(second.stage,1);
  assert.notEqual(second.anchor,first.anchor);
  assert.notEqual(second.question.prompt,first.question.prompt);
  const win=recallAnswer(second,second.question.correct,now+8*day);
  assert.equal(win.result.next,null);
  assert.equal(sheet({...kid,events:[...kid.events,win.entry]},now+100*day),undefined);
  const lost=recallAnswer(second,(second.question.correct+1)%3,now+8*day);
  assert.ok(isEvent(lost.entry)&&isEvent(lost.miss));
  kid.events.push(lost.entry,lost.miss);
  assert.equal(sheet(kid,now+30*day),undefined);
  assert.equal(summarize([lost.miss]).pending.length,1);
  const newPair=play(now+9*day);
  const {summary}=collectSteps({events:[...kid.events,newPair],ids:[newPair.id],now:now+9*day,
    stepSince:now-8*day,missed:{'math/4/b4.m95':lost.entry.answeredAt}});
  assert.equal(summary.topics[0].state,'check');
  const week=report(kid.events,now+9*day);
  assert.equal(week.reviews.returned,1);
  assert.match(week.reviews.lines.join(''),/學習腳印.*已加入錯題本/);
});
test('mixed family gets one reminder with separate access per child, fictional example has no real link',()=>{
  const first=child(),second=child(),pause=uuid(),keys=[uuid(),uuid()];
  first.events.push(...recallDemo(now));
  const sheets=buildSheets({now,children:[first,second]});
  assert.deepEqual(sheets.map(s=>s.targets.length),[4,1]);
  const email=reminderEmail(sheets,{keys,pause});
  for(const body of [email.text,email.html]){
    assert.equal(body.split('立即複習').length,3);
    for(const key of keys)assert.ok(body.includes('review.html?v=82#'+key));
    assert.ok(body.includes('#pause='+pause));
    assert.ok(!body.includes(first.id)&&!body.includes(first.events[0].id));
    assert.doesNotMatch(body,/foot:|demo=steps|undefined|NaN/);
  }
  const demo=sampleReminder();
  for(const body of [demo.text,demo.html]){
    assert.match(body,/review.html\?v=82&(amp;)?demo=steps/);
    assert.doesNotMatch(body,/#pause=|foot:|fr-|fp-/);
  }
});
test('check the live anchor before grading, save once and hide answer, name and history until submission',async()=>{
  const kid=child(),key=uuid(),ctx={...kid,now,targets:sheet(kid).targets,completed:{}};
  const target=ctx.targets[0],calls=[];
  const deps={uuid:x=>typeof x==='string'&&x.length===36,reply:(data,status=200)=>({status,data}),admin:async(a,p)=>{
    if(a==='review_context')return ctx;
    assert.equal(a,'review_submit');calls.push(p);
    ctx.completed[p.qid]={attempt:p.attempt,result:p.result};
    ctx.events.push(p.entry,p.miss);
    return p.result;
  }};
  const open=()=>reviewRequest({key,action:'review_open'},deps);
  const {data}=await open();
  assert.deepEqual(data, (await open()).data);
  assert.equal(data.footprint,true);
  assert.doesNotMatch(JSON.stringify(data),/小橘子|anchor|events|reason|correct|fp-/);
  const submit=()=>reviewRequest({key,qid:data.qid,action:'review_answer',attempt:key,choice:(target.question.correct+1)%3},deps);
  kid.events.push(play(now,4,true));
  assert.ok((await open()).data.done);
  assert.equal((await submit()).status,409);
  kid.events.pop();
  const lost=await submit();
  assert.deepEqual(await submit(),lost);
  assert.equal(calls.length,1);
  assert.equal(calls[0].miss.task,'mail-miss');
  assert.ok((await open()).data.done);
});
test('mixed-stage receipts wait for the sheet, show next date and Sunday-night rollover, independently of active siblings',()=>{
  const [{targets}]=exampleRecall(now),sun=Date.parse('2027-01-03T20:10:00+08:00');
  const [a,b]=targets.map(t=>recallAnswer(t,t.question.correct,sun));
  assert.equal(a.entry.time,Date.parse('2027-01-04T00:00:00+08:00'));
  assert.equal(a.entry.answeredAt,sun);
  assert.equal(report([a.entry],sun).reviews.count,0);
  const job={name:'A',ids:[a.entry.id,b.entry.id],events:[],recall:{events:[a.entry,b.entry]},now:sun,anchors:targets.map(t=>t.anchor)};
  const {summary}=collectResults(job);
  assert.equal(summary.right,2);
  assert.equal(summary.groups.mastered.length,1);
  assert.equal(summary.groups.confirm.length,1);
  assert.match(resultEmail(summary,{pause:uuid()}).text,/2027\/1\/10/);
  const kid=child(),due=sheet(kid).targets[0],late={...job,now,recall:{events:[...kid.events,b.entry]},anchors:[due.anchor,b.entry.review.anchor]};
  assert.ok(collectResults(late).hold);
});
test('recall questions across public course banks always have an independent answer and a reviewable miss',()=>{
  for(const subject of ['math','english']){
    const topics=[
      ...Object.keys(skills[subject]).map(k=>['b4.'+k,4]),
      ...Array.from({length:48},(_,i)=>['s'+(1+Math.floor(i/8))+(i%8<4?'1':'2')+(i%4+1),1+Math.floor(i/8)]),
      ...(subject==='math'?math:english).map(t=>['r'+t[0],Number(t[0][0])||7]),
      ...Array.from({length:6},(_,i)=>['d'+(i+1),i+1])];
    for(const [id,grade] of topics){
      const lesson=stepSpec({subject,grade,id});
      const kid={events:[play(now-5*day,0,false,lesson),play(now-4*day,1,false,lesson)]};
      const a=recallTarget(recallQueue(kid,now)[0]);
      assert.ok(a.question.reason&&a.question.choices[a.question.correct]);
      const {entry,miss}=recallAnswer(a,(a.question.correct+1)%a.question.choices.length,now);
      assert.ok(isEvent(entry)&&isEvent(miss),id);
      kid.events.push(recallAnswer(a,a.question.correct,now).entry);
      const b=recallTarget(recallQueue(kid,now+7*day)[0]);
      assert.notEqual(a.question.prompt+a.question.voice,b.question.prompt+b.question.voice,id);
    }
  }
});
