import test from 'node:test';
import assert from 'node:assert/strict';
import {recallDemo,reviewWeek} from '../school/review-sample.mjs';
import {summarize,readable,trainingEntry} from '../school/exam-history.mjs';
import {taiwanDay,reviewEntry,reviewQuestion,dueNow,scheduled} from '../school/retention.mjs';
import {similarPool} from '../school/similar.mjs';
import {sampleHistory} from '../school/sample-history.mjs';
import {report,midnight} from '../family/week.mjs';
import {weeklyEmail} from '../family/mail.mjs';

const day=86400000;
const sunday=Date.parse('2026-12-27T23:58:00+08:00');
const data=()=>recallDemo(sunday+3*day).filter(r=>r.mailUnit.endsWith('.m96'));
const current=rows=>summarize(rows).notebook[0];
const question=n=>reviewQuestion(n,similarPool(n.unit,n.item));
function check(n,id,when,success=true){
  const q=question(n);
  return reviewEntry(n,q,q.choices[success?q.correct:(q.correct+1)%q.choices.length],id,when);
}
const perfect={right:3,hints:0,success:true,mistakes:[]};
test('uses Taiwan calendar days, then waits seven days from the actual first check',()=>{
  const rows=data(),n=current(rows);
  const due=midnight(taiwanDay(sunday)+3);
  assert.equal(dueNow(n,taiwanDay(due-1)),false);
  assert.equal(dueNow(n,taiwanDay(due)),true);
  assert.throws(()=>check(n,'early',due-1));
  assert.equal(report(rows,due+day).reviews.due,1);
  assert.equal(report(rows,due+day).pending,0);
  const late=due+day*4;
  rows.push(check(n,'first',late));
  assert.equal(current(rows).plan.due,taiwanDay(late)+7);
  assert.notEqual(question(current(rows)).prompt,question(n).prompt);
  const last=check(current(rows),'second',late+day*7);
  rows.push(last);
  const summary=summarize(rows);
  assert.equal(scheduled(summary.notebook).length,0);
  assert.ok(summary.notebook[0].retained);
  assert.equal(summary.average,null);
  const after=report(rows,last.time);
  assert.equal(after.reviews.graduated,1);assert.equal(after.fixed,0);
  assert.equal(after.reviews.passed,1);assert.equal(after.current.corrections,0);
  assert.equal(report(rows,last.time,'2026-12-28').reviews.upcoming,1);
});
test('a missed check reopens the same note and fresh mastery restarts from three days',()=>{
  const rows=data(),n=current(rows);
  const miss=check(n,'missed',sunday+3*day,false);
  rows.push(miss);
  assert.ok(readable(miss));
  assert.equal(readable({...miss,success:true}),false);
  const s=summarize(rows);
  assert.equal(s.notebook.length,1);assert.equal(s.pending.length,1);
  assert.equal(s.pending[0].plan,null);
  assert.equal(s.pending[0].lastReview.review.selected,miss.review.selected);
  const correction={...trainingEntry(s.pending[0],perfect),time:miss.time+day,answeredAt:miss.time+day};
  rows.push({...correction,id:'hinted',time:miss.time+1,answeredAt:miss.time+1,success:false,practice:{...perfect,hints:1,success:false}});
  assert.ok(!current(rows).resolved);assert.equal(current(rows).plan,null);
  rows.push(correction);
  assert.equal(current(rows).plan.due,taiwanDay(correction.time)+3);
  assert.equal(current(rows).plan.stage,0);
  assert.equal(report(rows,correction.time).reviews.returned,1);
  assert.equal(report(rows,correction.time).pending,0);
});
test('only one answer on the active schedule counts even with stale devices and retries',()=>{
  const rows=data(),time=sunday+3*day,n=current(rows);
  const first=check(n,'device-a',time),second=check(n,'device-b',time+1000,false);
  const invalid={...second,id:'foreign',parent:'not-this-note',time:time-1,answeredAt:time-1};
  for(const records of [[second,...rows,first,first,invalid],[...rows,invalid,first,second]]){
    const s=summarize(records);
    assert.equal(s.reviews.length,1);
    assert.equal(s.pending.length,0);
    assert.equal(s.notebook[0].plan.stage,1);
    const r=report(records,time+2000);
    assert.equal(r.reviews.count,1);assert.equal(r.reviews.passed,1);
    assert.equal(r.current.corrections,0);
    assert.equal(r.days.reduce((total,d)=>total+d.math,0),1);
  }
});
test('exam notes and archived weekly practice use the same queue without affecting scores',()=>{
  const rows=sampleHistory().filter(r=>r.subject==='math'),s=summarize(rows);
  const note=s.pending[0],time=sunday;
  assert.ok(note);
  rows.push({...trainingEntry(note,perfect),time,answeredAt:time});
  const n=scheduled(summarize(rows).notebook)[0];
  assert.ok(n);
  rows.push(check(n,'exam-review',time+3*day,false));
  const result=summarize(rows);
  assert.equal(result.average,s.average);assert.equal(result.exams.length,s.exams.length);
  assert.equal(result.pending.filter(p=>p.item.key===note.item.key).length,1);
  assert.equal(result.reviews.length,1);
});
test('a pre-Monday trial can be reviewed before its reporting week starts',()=>{
  const rows=data().map(r=>({...r,answeredAt:r.time,time:sunday+6*day}));
  const n=current(rows);
  const first=check(n,'early-trial',sunday+3*day,false);
  assert.equal(first.time,rows[0].time);
  assert.equal(first.answeredAt,sunday+3*day);
  rows.push(first);
  assert.ok(current(rows).reopened);
  assert.equal(report(rows,first.time-1).reviews.count,0);
  assert.equal(report(rows,first.time).reviews.returned,1);
});
test('the email and web report separate forgotten, due and passed units without answer text',()=>{
  const child=reviewWeek(sunday);
  const r=report(child.events,sunday);
  assert.deepEqual([r.reviews.count,r.reviews.passed,r.reviews.returned,r.reviews.due,r.reviews.upcoming],[2,1,1,1,1]);
  assert.equal(report(child.events,sunday,'','math').reviews.returned,0);
  assert.equal(report(child.events,sunday,'','english').reviews.passed,0);
  const mail=weeklyEmail({children:[child],now:sunday,demo:true});
  for(const body of [mail.text,mail.html]){
    for(const phrase of r.reviews.lines)assert.ok(body.includes(phrase),phrase);
    for(const row of child.events.filter(e=>e.task==='spaced')){
      assert.ok(!body.includes(row.review.prompt));
      assert.ok(!body.includes(row.review.anchor));
    }
  }
});
