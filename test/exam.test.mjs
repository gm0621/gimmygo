import {test} from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {examScope,limits,makePaper,markPaper,packPaper,restorePaper} from '../school/exam.mjs';
import {publishersFor} from '../school/books.mjs';
import {explain} from '../school/exam-notes.mjs';
import {catalogue} from '../school/course.mjs';
import {englishUnits} from '../school/english.mjs';
import {mathUnits} from '../school/math.mjs';

const rows={english:catalogue('english',englishUnits),math:catalogue('math',mathUnits)};
function scope(subject,publisher,grade,term,custom){
  const here=rows[subject].filter(t=>t.grade===grade&&t.term===term);
  return examScope({subject,publisher,grade,term,here,custom});
}
const contents=paper=>new Set(paper.map(q=>(q.voice||q.prompt).toLowerCase()));

test('all semesters, both subjects, free study and every publisher support a balanced, unique paper',()=>{
  let runs=0,chapters=0;
  for(const subject of ['math','english'])for(const publisher of Object.keys(publishersFor(subject))){
    for(let grade=1;grade<=6;grade++)for(const term of [1,2]){
      const {groups,suggested}=scope(subject,publisher,grade,term);
      runs++;
      if(publisher!=='free'&&!suggested)chapters+=groups.length;
      assert.ok(groups.length);
      const {min,max}=limits(groups);
      for(const n of [min,Math.round((min+max)/2),max]){
        const paper=makePaper(groups,n);
        assert.equal(paper.length,n);
        assert.equal(contents(paper).size,n);
        const counts=groups.map(g=>paper.filter(q=>q.skill===g.skill).length);
        assert.ok(Math.min(...counts)>=1);
        assert.ok(Math.max(...counts)-Math.min(...counts)<=1);
        assert.equal(markPaper(paper,paper.map(q=>q.choices.indexOf(q.answers[0]))).score,100);
      }
      for(const q of groups.flatMap(g=>g.items)){
        assert.equal(new Set(q.answers).size,3);
        assert.ok(q.tip&&q.prompt);
        assert.doesNotMatch(explain(q),/undefined|NaN|Infinity|\[object |[{}]/);
        if(subject==='english'){
          assert.ok(q.voice&&q.src);
          assert.ok(statSync(new URL('../school/'+q.src,import.meta.url)).size>500);
        }else if(publisher!=='free')assert.notEqual(explain(q),q.tip,q.prompt);
      }
    }
  }
  assert.equal(runs,108);
  assert.equal(chapters,476);
});

test('custom Nani topics, duplicated mappings, and overlapping letter books do not repeat a listening item',()=>{
  const {groups,suggested}=scope('english','nani',1,1,{'nani-1-1':{1:'abc',2:'abc',3:'ghi',5:'ghj'}});
  assert.ok(!suggested);
  assert.deepEqual(groups.map(g=>g.skill),['abc','ghi','ghj']);
  const {max}=limits(groups);
  assert.ok(max<30);
  const paper=makePaper(groups,max);
  assert.equal(contents(paper).size,max);
  assert.equal(paper.filter(q=>q.skill==='abc').length,10);
  assert.ok(scope('english','nani',2,2).suggested);
  assert.ok(!scope('math','nani',2,2).suggested);
});

test('nonadjacent units, retake, minimum count, no answers and invalid counts',()=>{
  const {groups}=scope('english','hess',3,1),selected=[groups[0],groups[2]];
  const paper=makePaper(selected,6);
  assert.deepEqual(new Set(paper.map(q=>q.skill)),new Set(['height','name']));
  assert.equal(contents([...paper,...makePaper(selected,6,paper)]).size,12);
  for(const n of [-1,0,1,1.5,21,NaN])assert.throws(()=>makePaper(selected,n),RangeError);
  assert.throws(()=>makePaper([],0),RangeError);
  const empty=markPaper(paper,[]);
  assert.equal(empty.score,0);
  assert.equal(empty.skipped,6);
  assert.equal(empty.misses.length,6);
});

test('answer edits, partial credit, topic totals and storage use the shuffled answer positions',()=>{
  const {groups}=scope('math','kang',4,2);
  const paper=makePaper([groups[5]],3);
  const answers=paper.map(q=>q.choices.indexOf(q.answers[0]));
  answers[0]=null;
  const mark=markPaper(paper,answers);
  assert.equal(mark.score,67);
  assert.equal(mark.skipped,1);
  assert.deepEqual(mark.misses,[0]);
  assert.deepEqual(mark.topics,[{title:'長方形周長與面積',right:2,total:3}]);
  const saved=JSON.parse(JSON.stringify(packPaper({paper,answers,index:2,finished:false})));
  const restored=restorePaper(groups,saved);
  assert.deepEqual(restored.paper,paper);
  assert.deepEqual(markPaper(restored.paper,restored.answers),mark);
  assert.equal(restorePaper([groups[0]],saved),null);
  for(const bad of [{index:3},{orders:[[0,0,0],...saved.orders.slice(1)]},{answers:[0,1,4]},{ids:['bad','bad','bad']}]){
    assert.equal(restorePaper(groups,{...saved,...bad}),null);
  }
  for(const q of groups[5].items)assert.ok(explain(q).endsWith('＝ '+q.answers[0]+'。'));
  assert.match(explain(scope('english','hess',3,1).groups[2].items[2]),/tall.*高個子/);
});
