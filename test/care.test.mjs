import test from 'node:test';
import assert from 'node:assert/strict';
import {mathUnits} from '../school/math.mjs';
import {englishUnits} from '../school/english.mjs';
import {catalogue} from '../school/course.mjs';
import {publishersFor,getBook} from '../school/books.mjs';
import {explain} from '../school/exam-notes.mjs';
import {math} from '../classroom/math.mjs';
import {english} from '../classroom/english.mjs';
import {solution} from '../classroom/tools.mjs';
import {topics} from '../classroom/plan.mjs';
import {delayFor,fromReview,fromDrill,planCare,reasoning,checkClue} from '../tutor/care-plan.mjs';

const key=q=>JSON.stringify([q.prompt,q.voice||'',q.spec]);
function verify(p){
  assert.ok(p?.start&&p.clue&&p.pool.length);
  const seen=new Set([key(p.original),key(p.model)]);
  for(const q of p.pool){
    assert.ok(!seen.has(key(q)),key(q));
    seen.add(key(q));
    assert.ok(q.answers.length>1&&new Set(q.answers).size===q.answers.length);
    assert.doesNotMatch(reasoning(q)+checkClue(q,q.answers[1]),/undefined|NaN|null/);
    assert.ok(reasoning(q).includes(q.answers[0]));
  }
}
test('School units offer transfer and worked examples without changing the lesson cards',()=>{
  for(const [subject,bank] of [['english',englishUnits],['math',mathUnits]]){
    const before=JSON.stringify(bank);
    for(const t of catalogue(subject,bank)){
      const c={subject,grade:t.grade,topic:t.title,rule:t.rule};
      for(const current of [...t.examples,t.order]){
        const others=t.examples.filter(q=>q!==current).map(q=>({...q,tip:t.rule}));
        verify(planCare(c,{current,others}));
      }
    }
    assert.equal(JSON.stringify(bank),before);
  }
});
test('Each publisher, year and semester reserves both official questions',()=>{
  for(const subject of ['english','math'])for(const publisher of Object.keys(publishersFor(subject))){
    if(publisher==='free')continue;
    for(let grade=1;grade<=6;grade++)for(const term of [1,2]){
      for(const {title:topic,skill,items} of getBook(subject,publisher,grade,term).chapters){
        const cards=items.map((q,i)=>({...q,work:explain({...q,skill,id:skill+'-'+i})}));
        for(const [i,current] of cards.entries()){
          const next=cards[(i+1)%cards.length];
          const p=planCare({subject,grade,topic},{current,others:cards.filter(q=>q!==current&&q!==next)});
          verify(p);
          for(const q of [p.model,...p.pool])assert.notEqual(key(q),key(next));
        }
      }
    }
  }
});
test('Review, story and bridge decks keep their own answer keys',()=>{
  for(const [subject,bank] of [['english',english],['math',math]]){
    for(const t of topics(subject,bank)){
      const cards=fromReview(t,subject==='math'?i=>solution(t.id,i):null);
      const context={subject,grade:t.grade,topic:t.name};
      for(const current of cards)verify(planCare(context,{current,others:cards.filter(q=>q!==current)}));
    }
  }
  const drill=fromDrill({prompt:'Blue.\n找顏色',voice:'Blue.',correct:1,choices:['紅','藍','綠']});
  assert.equal(drill.prompt,'找顏色');
  assert.deepEqual(drill.answers,['藍','紅','綠']);
});
test('Guidance follows the mistake, and a different example checks the same operation',()=>{
  const {examples,title}=mathUnits[0];
  const p=planCare({subject:'math',grade:1,topic:title},{current:examples[0],others:examples.slice(1)});
  assert.match(checkClue(p.original,'8'),/總數/);
  assert.match(checkClue(p.original,'5'),/上排/);
  assert.ok(p.pool.length>=2);
  for(const q of [p.model,...p.pool]){
    const [,a,b]=q.spec;
    assert.equal(+q.answers[0],a-b);
  }
  for(const [i,expected] of [[0,15],[1,16]]){
    const t=mathUnits[30];
    const {pool}=planCare({subject:'math',grade:4,topic:t.title},{current:t.examples[i],others:t.examples});
    assert.equal(+pool[0].answers[0],expected);
  }
  assert.match(reasoning(englishUnits[0].examples[2]),/早上/);
  assert.match(reasoning(englishUnits[0].examples[3]),/睡覺/);
  assert.deepEqual([1,2,3,4,5,6,7].map(delayFor),[45000,45000,55000,55000,65000,65000,65000]);
});
