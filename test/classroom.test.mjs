import test from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {english} from '../classroom/english.mjs';
import {math} from '../classroom/math.mjs';
import {solution,model} from '../classroom/tools.mjs';
import {topics,courseSignal,history,finish,dayNumber,dayLabel,recommend,storageKey} from '../classroom/plan.mjs';

const en=topics('english',english), maths=topics('math',math);
const today=dayNumber(new Date(2026,11,31,23,59));
const read=source=>key=>source[key]||{};
const plan=(list,source={},records={},day=today,grade=0)=>
  recommend(list,list===en?'english':'math',read(source),records,day,grade).pool;

test('both classrooms have 24 elementary topics, 6 junior topics and three distinct examples per topic',()=>{
  assert.deepEqual([en.length,maths.length],[37,30]);
  for(const bank of [en,maths]){
    assert.equal(new Set(bank.map(t=>t.id)).size,bank.length);
    for(let grade=1;grade<=7;grade++)
      for(let part=1;part<=(grade===7?6:4);part++)
        assert.ok(bank.find(t=>t.id===String(grade)+part));
    for(const t of bank){
      assert.ok(t.hint&&t.name&&t.why&&t.trap&&t.why!==t.trap);
      assert.equal(t.examples.length,3);
      assert.equal(new Set(t.examples.map(e=>e[0])).size,3);
      t.examples.forEach(([prompt,correct,wrong,other,spec],i)=>{
        assert.ok(prompt&&[correct,wrong,other].every(x=>x!=null&&String(x).length));
        assert.equal(new Set([correct,wrong,other].map(String)).size,3,t.name);
        if(bank===en){
          const path=new URL(`../classroom/audio/${t.index}-${i}.mp3`,import.meta.url);
          assert.ok(statSync(path).size>1000);
        }else{
          assert.ok(solution(t.id,i));
          if(spec)assert.ok(model(spec).includes('class="model '));
        }
      });
    }
  }
});

test('English imports current help and past misses, without reviving cleared questions or touching course data',()=>{
  const source={fairEnglish1:{step:4,assisted:3},'fairEnglish5-4':{step:2,assisted:4},
    'fairEnglish4-2':{step:3,review:2},fruit:{misses:['orange']},
    cases:{0:{review:[3],step:5}},campus:{5:{step:2,assisted:[0,2]}}};
  const before=JSON.stringify(source);
  const signals=Object.fromEntries(en.map(t=>[t.id,courseSignal('english',t,read(source))]));
  assert.equal(signals['11'].flags,0);
  for(const [id,expected] of [['54',4],['42',2],['fruit',4],['71',8],['b6',4]])
    assert.equal(signals[id].flags,expected);
  assert.equal(plan(en,source)[0].id,'42');
  assert.equal(JSON.stringify(source),before);
});

test('both story routes map to the same math topic for every grade and the six junior towers',()=>{
  for(const [i,topic] of maths.entries()){
    const route=i>=24?i-24:[0,6,7,8,1,9,10,11,2,12,13,14,3,15,16,17,4,18,19,20,5,21,22,23][i];
    const key=i>=24?'math':'summers';
    for(const side of [0,1]){
      const k=route*2+side;
      const source={[key]:{steps:{[k]:3},review:{[k]:2}}};
      const [top]=plan(maths,source);
      assert.equal(top.id,topic.id);
      assert.equal(top.flags,side?512:2);
      assert.equal(top.priority,0);
    }
  }
  assert.equal(plan(maths,{summers:{helped:{47:1}}})[0].id,'64');
});

test('smart queue prioritizes a new error, a missed review, due topics and course progress in order',()=>{
  const records={11:{day:today-3,due:today,turns:1},12:{day:today-1,due:today,turns:1,assisted:true}};
  const source={fairEnglish4:{step:2,review:1},'fairEnglish1-3':{step:4,earned:true}};
  assert.deepEqual(plan(en,source,records).slice(0,4).map(t=>t.id),['41','12','11','13']);
  records[41]=finish({},1,today,true,false);
  assert.equal(plan(en,source,records)[0].id,'12');
  source.fairEnglish4.review=3;
  assert.equal(plan(en,source,records)[0].id,'41');
  assert.ok(plan(en,source,records,today,6).every(t=>t.grade===6));
  assert.deepEqual(plan(maths).slice(0,3).map(t=>t.id),['11','12','13']);
});

test('review intervals use local calendar days, resist replay and bring assisted work back tomorrow',()=>{
  assert.equal(dayNumber(new Date(2027,0,1,0,1)),today+1);
  assert.equal(dayLabel(today+1,today),'明天');
  assert.equal(dayLabel(today+3,today),'1 月 3 日');
  let record={},day=today;
  for(const interval of [1,3,7,14,14]){
    record=finish(record,0,day,true,false);
    assert.equal(record.due,day+interval);
    const replay=finish(record,0,day,false,false);
    assert.equal(replay.streak,record.streak);
    assert.equal(replay.due,record.due);
    const early=finish(record,0,day+interval-1,false,false);
    assert.equal(early.due,record.due);
    day+=interval;
  }
  record=finish(record,0,day,false,true);
  assert.equal(record.due,day+1);
  assert.equal(record.streak,0);
  assert.equal(record.taught,true);
  assert.equal(plan(maths,{}, {44:record},day+1)[0].id,'44');
  assert.equal(finish(record,0,day+1,false,false).streak,1);
});

test('separate subject keys and defensive reads keep malformed or missing saves playable',()=>{
  assert.notEqual(storageKey('english'),storageKey('math'));
  assert.deepEqual(history({turns:'4',flags:-1,next:null,streak:NaN,taught:'yes'}),history());
  for(const [subject,list,forbidden] of [['english',en,/^(math|summers)$/],['math',maths,/^(campus|cases|fruit|fair)/]]){
    const result=recommend(list,subject,k=>{assert.doesNotMatch(k,forbidden);return {}},{11:null},today);
    assert.ok(result.pool.length>=3);
  }
});
