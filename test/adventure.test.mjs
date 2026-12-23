import {test} from 'node:test';
import assert from 'node:assert/strict';
import {nextAction,onward} from '../world/adventure.mjs';
import {project} from '../world/repairs.mjs';
import {itinerary} from '../world/itinerary.mjs';

const site=project('1-1');
const make=(done=[],review='school/progress.html?view=pending&today=review')=>{
  const tasks=['english','math','review'].map(slot=>({
    slot,done:done.includes(slot),href:slot==='review'?review:'school/?today='+slot
  }));
  return {tasks,next:tasks.find(t=>!t.done),count:done.length};
};

test('one action for every subset and order of completed lessons, including a previously claimed chest',()=>{
  for(let mask=0;mask<8;mask++){
    const done=['english','math','review'].filter((s,i)=>mask&(1<<i));
    const plan=make(done);
    for(const claimed of [true,false]){
      const next=nextAction(plan,site,undefined,claimed);
      if(mask===7){
        assert.equal(next.mode,claimed?'read':'claim');
        assert.equal(onward('#after-math',plan,next),undefined);
      }else{
        assert.equal(next.mode,'lesson');
        assert.equal(next.task,plan.next);
        assert.equal(next.label,mask?'繼續冒險':'開始冒險');
      }
    }
  }
});

test('only an interrupted delivery comes before the next lesson and it never blocks a completed day',()=>{
  const plan=make(['english']);
  const first=plan.tasks[0];
  first.resume=()=>{};
  const pending={english:{step:1,grade:1}};
  const pause=nextAction(plan,site,pending,false);
  assert.equal(pause.mode,'resume');
  assert.equal(pause.task,first);
  assert.equal(onward('#after-english',plan,pause),undefined);
  for(const record of [{},{english:{step:2,grade:1}}]){
    assert.equal(nextAction(plan,site,record,false).task.slot,'math');
  }
  const full=make(['math','review','english']);
  full.tasks[0].resume=first.resume;
  assert.equal(nextAction(full,site,pending,false).mode,'claim');
});

test('the transition only follows current completion evidence, keeping the selected review destination',()=>{
  const plan=make(['english','math']);
  const action=nextAction(plan,site,{},false);
  assert.equal(onward('#after-math',plan,action),plan.next.href);
  assert.equal(onward('#after-english',plan,action),plan.next.href);
  for(const hash of ['','#today','#after-review','#after-english?route=other','#after-https://example.org']){
    assert.equal(onward(hash,plan,action),undefined);
  }
  const clean=make();
  assert.equal(onward('#after-math',clean,nextAction(clean,site,{},false)),undefined);
});

test('automatic school and publisher choices still own the next lesson in every primary grade and term',()=>{
  for(let grade=1;grade<=6;grade++)for(const term of [1,2]){
    const profile=''+grade+term;
    for(const publisher of ['free','kang','hanlin','hess']){
      const read=k=>k==='gimmygo.books.english.v1'?{publisher}:{};
      const plan=itinerary({profile,read});
      const action=nextAction(plan,site,{},false);
      assert.equal(action.task,plan.next);
      assert.ok(action.task.href.includes('grade='+grade+'&term='+term+'&publisher='+publisher));
      assert.equal(action.task.slot,'english');
    }
  }
});

test('each of the 308 story stations gives a usable clue in both subject orders',()=>{
  for(let n=1;n<=11;n++)for(let k=1;k<=28;k++){
    const p=project(n+'-'+k);
    for(const done of [[],['english'],['math'],['english','math']]){
      const entry=Object.fromEntries(done.map(slot=>[slot,{step:2,grade:4}]));
      const action=nextAction(make(done),p,entry,false);
      assert.doesNotMatch(action.line,/undefined|NaN/);
      assert.ok(action.line.length>4&&action.line.length<=30);
    }
  }
});
