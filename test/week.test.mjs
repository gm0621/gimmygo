import {test} from 'node:test';
import assert from 'node:assert/strict';
import {civil,midnight,iso,period,report,plan} from '../family/week.mjs';
import {sampleWeek} from '../family/sample-week.mjs';
import {sampleHistory} from '../school/sample-history.mjs';
import {isActivity,isEvent,readable,readEntries,saveEntry,correction} from '../school/exam-history.mjs';

const start=civil(Date.parse('2026-12-28T00:00:00+08:00'));
const at=(day,hour=12)=>midnight(start+day)+hour*3600000;
const act=(id,d,helped=false,more={})=>({kind:'activity',subject:'math',grade:4,term:2,publisher:'kang',id,
  title:'長方形周長與面積',area:'book',unit:'m95',task:'6',time:at(d),helped,...more});
const exams=sampleHistory().filter(r=>r.subject==='math');
const exam=(i,d)=>({...exams[i],time:at(d)});
const testWeek=()=>sampleWeek(at(7));

test('Taiwan Monday boundary, Sunday close, year rollover and historical weeks',()=>{
  assert.equal(iso(period(at(0,0)-1).start),'2026-12-21');
  assert.equal(iso(period(at(0,0)).start),'2026-12-28');
  assert.equal(iso(period(at(6,23)).end),'2027-01-03');
  assert.equal(iso(period(at(7,0)).start),'2027-01-04');
  assert.equal(period(at(8),'2027-01-02').start,start);
  assert.equal(period(at(0),'2027-01-02').start,start);
  assert.equal(period(at(0),'invalid').start,start);
});

test('partial weeks compare identical weekdays and exclude future timestamps, legacy and duplicate submissions',()=>{
  const a=act('first',0),upcoming=act('future',1);
  const r=report([a,upcoming,a,act('old',-7),act('b',-5),{...exam(1,0),legacy:true}],at(1,9));
  assert.equal(r.current.activities,1);
  assert.equal(r.prior.activities,1);
  assert.equal(r.current.exams,0);
  assert.equal(r.unknown,true);
  assert.equal(r.days.filter(d=>d.future).length,5);
  assert.equal(r.courses[1].diff,0);
  assert.equal(r.days[0].math,1);
});

test('only like-for-like exams qualify for score differences, never redos',()=>{
  const prev=exam(3,-2),now=exam(6,2);
  const runs=[prev,now,{...exam(2,3),kind:'redo',parent:now.id}];
  const comparison=events=>report(events,at(6),'','math').courses[0].comparison;
  assert.deepEqual(comparison(runs),{count:1,score:90,prior:70,book:'小四下 · 康軒',total:10});
  for(const change of [{grade:5},{publisher:'nani'},{term:1},{total:6},{units:prev.units.slice(1)}]){
    assert.equal(comparison([{...prev,...change},now]).prior,undefined);
  }
  assert.equal(report(runs,at(6),'','english').empty,true);
});

test('past reports freeze corrections at the week boundary and repeated successes do not inflate gains',()=>{
  const original=exam(6,2),item=original.mistakes[0];
  const fix={...correction(original,item,item.answer),time:at(7)};
  const repeat={...fix,id:'later',time:at(15)};
  const rows=[repeat,original,fix];
  const past=report(rows,at(16),iso(start));
  assert.equal(past.pending,1);
  assert.equal(past.fixed,0);
  const next=report(rows,at(16),iso(start+7));
  assert.equal(next.pending,0);
  assert.equal(next.fixed,1);
  assert.equal(next.current.topics[0].title,item.title);
  assert.equal(report(rows,at(16)).fixed,0);
});

test('independent completion clears the corresponding assisted step, and weak units inform the next plan',()=>{
  const a=act('a',-6,true),b=act('b',0,true),c=act('c',3);
  const r=report([a,b],at(2));
  assert.equal(r.units[0].helped,1);
  assert.match(plan(r)[0],/長方形/);
  const better=report([a,b,c],at(6));
  assert.equal(better.units.length,0);
  assert.deepEqual(better.courses[1].improved,[c.title]);
  assert.equal(report([a,b,{...c,task:'3'}],at(6)).units.length,1);
  assert.equal(plan(report([],at(0))).length,3);
});

test('sample has two dated weeks, substantive changes in both subjects and no persisted exam inflation',async t=>{
  const data=testWeek(),r=report(data.events,data.now);
  assert.deepEqual([r.current.days,r.current.activities,r.current.exams,r.fixed,r.pending],[5,10,2,4,2]);
  assert.deepEqual(r.courses.map(c=>c.comparison.score-c.comparison.prior),[20,20]);
  const entry=act('first',2,true);
  assert.ok(isActivity(entry)&&isEvent(entry)&&!readable(entry));
  assert.ok(!isActivity({...entry,area:'other'}));
  const local={setItem(k,v){this[k]=v},getItem(k){return this[k]}};
  for(const [name,value] of [['localStorage',local],['indexedDB',undefined]]){
    const old=Object.getOwnPropertyDescriptor(globalThis,name);
    Object.defineProperty(globalThis,name,{value,configurable:true});
    t.after(()=>old?Object.defineProperty(globalThis,name,old):delete globalThis[name]);
  }
  await saveEntry(entry);await saveEntry(exam(6,3));await saveEntry(entry);
  assert.equal((await readEntries()).length,1);
  assert.equal((await readEntries(true)).length,2);
});
