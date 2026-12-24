import test from 'node:test';
import assert from 'node:assert/strict';
import {turnMemory,memoryKey,memoryRows,analyze,mergeMemory} from '../tutor/memory.mjs';
import {practice,summary} from '../tutor/teaching.mjs';
import {planCare,reasoning,checkClue} from '../tutor/care-plan.mjs';
import {allowed,merge,safeState} from '../family/merge.mjs';
import {mathUnits} from '../school/math.mjs';

const c={subject:'math',grade:1,topic:mathUnits[0].title,skill:'s111'};
const key=memoryKey('math');
let clock=1800000000000;
function child(data={}){
  const store={getItem:k=>data[k],setItem:(k,v)=>{data[k]=v}};
  const turn=(context=c)=>turnMemory(store,context,()=>++clock);
  const state=(k=key)=>JSON.parse(data[k]||'{}');
  return {turn,state,store};
}

test('One topic gets one observation per turn. Wrong, supported and independent stay separate',()=>{
  const a=child(),b=child();
  const first=a.turn(); first.help(false);first.help(true);first.help(true);first.check('s',true);first.win();first.win();
  const second=a.turn();second.help(false);second.win();
  const s=a.turn().snapshot();
  assert.deepEqual([s.n,s.missed,s.assisted,s.correct,s.method,s.level],[2,1,1,0,'s','warm']);
  assert.equal(b.turn().snapshot().n,0);
  assert.equal(a.turn({...c,subject:'english'}).snapshot().n,0);
  assert.equal(a.turn({...c,skill:'s112'}).snapshot().n,0);
  a.turn().win();
  assert.equal(a.turn().snapshot().level,'steady');
  a.turn().win();
  assert.equal(a.turn().snapshot().level,'up');
  a.turn().help(true);
  assert.equal(a.turn().snapshot().level,'warm');
});
test('A retry cannot upgrade a missed transfer. New successful teaching evidence can replace old preferences',()=>{
  const a=child();
  const t=a.turn();t.help(true);t.check('v',false);t.check('v',true);t.win();
  assert.notEqual(a.turn().snapshot().method,'v');
  for(let i=0;i<2;i++){
    const t=a.turn();t.help(true);t.check('e',true);t.win();
  }
  const s=a.turn().snapshot();
  assert.equal(s.method,'e');assert.equal(s.often,true);
  assert.match(summary(s).method,/2 \/ 2/);
  assert.equal(s.scores.find(t=>t.key==='v').wins,0);
  for(let i=0;i<10;i++)a.turn().win();
  const latest=a.turn().snapshot();
  assert.deepEqual([latest.n,latest.correct,latest.best.tries,latest.often],[10,10,0,false]);
});
test('Only identifiers, lesson titles and short outcomes sync, with deduplication across devices',()=>{
  const old={11:{day:1,turns:2}},local=child({[key]:JSON.stringify(old)});
  const remote=child();
  const t=local.turn({...c,prompt:'private text',answer:'secret',audio:'private voice'});t.help(true);
  const early=local.state();
  t.check('s',true);
  remote.turn().win();
  const cloud=merge({},early,remote.state());
  const joined=merge(early,local.state(),cloud);
  assert.deepEqual(joined[11],old[11]);
  const row=memoryRows(joined)[0];
  assert.deepEqual([row.n,row.missed,row.correct,row.method],[2,1,1,'s']);
  assert.deepEqual(mergeMemory(joined.tutorMemory,early.tutorMemory),joined.tutorMemory);
  assert.equal(safeState(joined)&&allowed.test(key),true);
  assert.doesNotMatch(JSON.stringify(joined),/private|secret/);
});
test('Unavailable or unpaired storage does not transfer records or interrupt play',()=>{
  const a=child();
  const t=a.turn();a.store.same=()=>false;
  assert.equal(t.help(true),false);assert.deepEqual(a.state(),{});
  const denied={getItem(){throw Error('blocked')}};
  assert.equal(turnMemory(denied,c).win(),false);
  assert.equal(turnMemory(a.store,{...c,skill:null}),undefined);
  assert.equal(turnMemory(a.store,{...c,skill:'__proto__'}),undefined);
  assert.equal(turnMemory(a.store,{...c,skill:'constructor'}),undefined);
  assert.equal(analyze({trail:'bad'}).n,0);
  assert.deepEqual(mergeMemory({s111:{grade:1,title:'bad',trail:['not an observation']}},{}),{});
});
test('Difficulty changes only ungraded practice. Challenge problems have consistent answers',()=>{
  const t=mathUnits[0],plan=planCare(c,{current:t.examples[0],others:t.examples.slice(1)});
  const warm=practice(plan,'warm'),up=practice(plan,'up');
  assert.ok(warm.every(q=>q.answers.length===2));
  assert.ok(plan.pool.every(q=>q.answers.length===3));
  assert.equal(up.length>=2,true);
  for(const q of up){
    const [a,b]=q.prompt.match(/\d+/g).map(Number);
    assert.equal(+q.answers[0],a-b-1);
    assert.equal(new Set(q.answers).size,3);
    assert.ok(reasoning(q).includes(q.answers[0]));
    assert.ok(checkClue(q,q.answers[1]));
  }
});
