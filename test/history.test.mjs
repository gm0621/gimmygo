import {test} from 'node:test';
import assert from 'node:assert/strict';
import {examScope} from '../school/exam.mjs';
import {recordOf,correction,summarize,saveEntry,readEntries,historyDB} from '../school/exam-history.mjs';
import {sampleHistory} from '../school/sample-history.mjs';
import {publishersFor} from '../school/books.mjs';
import {catalogue} from '../school/course.mjs';
import {englishUnits} from '../school/english.mjs';
import {mathUnits} from '../school/math.mjs';

const meta={subject:'english',grade:3,term:1,publisher:'hess'};
Object.assign(meta,examScope(meta));
const questions=meta.groups.slice(0,3).map(g=>g.items[2]);
function row(time,answers,parent=null){
  const paper=questions.slice(0,answers.length).map(q=>({...q,choices:[...q.answers]}));
  return recordOf(meta,{paper,answers,submission:{time,id:String(time)}},parent);
}

test('all 108 subject, book and semester combinations keep a separate result for each unit',()=>{
  const rows=[];
  for(const subject of ['english','math']){
    const units=catalogue(subject,subject==='math'?mathUnits:englishUnits);
    for(const publisher of Object.keys(publishersFor(subject))){
      for(let grade=1;grade<=6;grade++)for(const term of [1,2]){
        const here=units.filter(u=>u.grade===grade&&u.term===term);
        const info={subject,grade,term,publisher,here};
        const scope=examScope(info);
        const paper=scope.groups.map(g=>({...g.items[0],choices:g.items[0].answers}));
        const submission={id:String(rows.length),time:rows.length+1};
        rows.push(recordOf({...info,...scope},{paper,answers:paper.map(()=>null),submission}));
      }
    }
  }
  const all=summarize(rows);
  assert.equal(all.exams.length,108);
  assert.equal(all.topics.length,rows.reduce((n,r)=>n+r.total,0));
  assert.equal(all.pending.length,all.topics.length);
  assert.ok(all.pending.every(n=>n.item.reason&&n.item.selected===null));
});

test('archiving captures shuffled selections, skipped items and original explanations',()=>{
  const q=questions[0],paper=[{...q,choices:[...q.answers].reverse()}],answers=[0];
  const r=recordOf(meta,{paper,answers,submission:{id:'old',time:1,legacy:true}});
  paper[0].choices.reverse();
  answers[0]=2;
  assert.equal(r.legacy,true);
  assert.equal(r.score,0);
  assert.equal(r.mistakes[0].selected,q.answers[2]);
  assert.equal(r.mistakes[0].answer,q.answers[0]);
  assert.equal(r.mistakes[0].choices[0],q.answers[2]);
  assert.ok(r.mistakes[0].reason&&r.mistakes[0].src);
  const mixed=row(2,[0,1,null]);
  assert.equal(mixed.score,33);
  assert.equal(mixed.skipped,1);
  assert.deepEqual(mixed.mistakes.map(m=>m.number),[2,3]);
  assert.equal(mixed.mistakes[1].selected,null);
  assert.equal(mixed.units[2].skipped,1);
});

test('retries and corrections change the notebook without inflating scores or attempt counts',()=>{
  const original=row(1,[1,null,0]),redo=row(2,[0,1],original.id);
  const after=summarize([original,redo]);
  assert.equal(after.average,33);
  assert.deepEqual(after.exams,[original]);
  assert.equal(after.pending.length,1);
  assert.equal(after.pending[0].times,1);
  const item=redo.mistakes[0],fix=correction(redo,item,item.answer);
  const solved=summarize([original,redo,fix]);
  assert.equal(solved.pending.length,0);
  assert.equal(solved.notebook.length,2);
  assert.equal(solved.average,33);
  assert.equal(original.mistakes[1].selected,null);
  const again=summarize([original,redo,fix,correction(redo,item,item.selected)]);
  assert.equal(again.pending.length,1);
  assert.equal(again.pending[0].times,1);
});

test('later exams close and reopen the same question, prioritize units and retain all papers',()=>{
  const list=[row(1,[0,1,null]),row(2,[0,0,0]),row(3,[0,2])];
  const {exams,pending,topics,notebook,average}=summarize(list);
  assert.equal(average,61);
  assert.equal(exams.length,3);
  assert.equal(notebook.length,2);
  assert.equal(pending.length,1);
  assert.equal(pending[0].times,2);
  const unit=topics[0];
  assert.equal(unit.key,pending[0].unit);
  assert.deepEqual([unit.errors,unit.right,unit.total,unit.attempts,unit.pending],[2,1,3,3,1]);
  assert.equal(unit.previous.right,1);
  assert.equal(unit.latest.right,0);
  assert.equal(topics[1].skipped,1);
  assert.equal(summarize([]).average,null);
});

test('matches remain separate across subjects, grade levels, terms and editions',()=>{
  const original=row(1,[1]),success=row(2,[0]);
  for(const change of [{publisher:'kang'},{grade:4},{term:2},{subject:'math'}]){
    const result=summarize([original,{...success,...change}]);
    assert.equal(result.pending.length,1);
    assert.equal(result.topics.length,2);
  }
  for(const subject of ['english','math']){
    const result=summarize(sampleHistory().filter(r=>r.subject===subject));
    assert.equal(result.exams.length,7);
    assert.ok(result.pending.length);
    assert.ok(result.topics.some(t=>t.pending));
  }
});

test('fallback deduplicates by submission ID, orders by time and ignores unrelated storage',async t=>{
  const data={unrelated:'x',[historyDB+'.entry.bad']:'{bad'};
  data[historyDB+'.entry.broken']=JSON.stringify({id:'broken',kind:'exam',time:3});
  const storage=Object.assign(data,{getItem:k=>data[k],setItem:(k,v)=>{data[k]=v}});
  for(const [name,value] of [['localStorage',storage],['indexedDB',undefined]]){
    const previous=Object.getOwnPropertyDescriptor(globalThis,name);
    Object.defineProperty(globalThis,name,{value,configurable:true});
    t.after(()=>previous?Object.defineProperty(globalThis,name,previous):delete globalThis[name]);
  }
  const a=row(1,[null,1]),b=row(2,[0,0]);
  await saveEntry(b);
  await saveEntry(a);
  await saveEntry(b);
  const rows=await readEntries();
  assert.deepEqual(rows.map(r=>r.id),['1','2']);
  assert.equal(summarize(rows).pending.length,0);
});
