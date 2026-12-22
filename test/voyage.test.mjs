import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {itinerary} from '../world/itinerary.mjs';
import {journal,episode,guardians,seasonLength} from '../world/voyage.mjs';
import {trial} from '../world/trial.mjs';
import {seascape} from '../world/seascape.mjs';
import {taiwanDay} from '../school/retention.mjs';
import {samplePractice} from '../family/practice-sample.mjs';
import {merge,safeState} from '../family/merge.mjs';

const src=['state','letters','post','art'].map(k=>readFileSync(new URL('../world/'+k+'.js',import.meta.url),'utf8')).join('\n');
const {Island,Post,WorldArt}=runInNewContext(src+';({Island,Post,WorldArt})');
const sat=Date.parse('2026-12-25T16:00:00Z'),day=86400000,d=taiwanDay(sat);
const state=(events,now=sat)=>itinerary({events,now,read:()=>({}),profile:'42'});
const task=(subject,area,time=sat,grade=4,term=2)=>({
  id:[subject,area,time,grade,term].join('-'),kind:'activity',subject,grade,area,time,term,
  title:'海風',unit:'421',task:'1',helped:true,publisher:'free'
});
const trio=t=>[task('english','book',t),task('math','school',t),task('math','review',t,4,0)];

test('one episode per completed Taiwan day with no need to collect, no gaps or repeated rewards',()=>{
  const first=state(trio(sat));
  assert.equal(first.count,3);
  assert.deepEqual(journal(first,{}),{today:true,index:0,total:1});
  assert.deepEqual(journal(first,{[d]:true}),{today:true,index:0,total:1});
  assert.deepEqual(journal(state(trio(sat),sat+5*day),{}),{today:false,index:1,total:1});
  const events=[...trio(sat),...trio(sat+8000),...trio(sat+3*day),...trio(sat+4*day)];
  assert.deepEqual(journal(state(events,sat+3*day),{[d]:true,[d-1]:true}),{today:true,index:2,total:3});
  assert.deepEqual(journal(state([]),{[d+1]:true}),{today:false,index:0,total:0});
});

test('missions cannot mix grades, semesters, or either side of midnight',()=>{
  const [e,m,r]=trio(sat);
  for(const rows of [[e,m],[e,r],[e,{...m,term:1},r],[e,m,{...r,grade:5}],[e,m,{...r,time:sat-1}],
    [e,m,{...r,area:'story'}],[e,r,{...m,adventure:'review'}]])assert.equal(state(rows).days.length,0);
  assert.deepEqual(state([e,m,{...r,area:'book',adventure:'review'}]).days,[d]);
  const full=[...trio(sat),...trio(sat).map(r=>({...r,grade:2}))];
  assert.deepEqual(state(full).days,[d]);
});

test('a completed notebook round unlocks the story too',()=>{
  const t=sat+12*3600000;
  const p=state([...trio(t).slice(0,2),...samplePractice(t,true).events],t);
  assert.ok(p.days.includes(d));
  assert.equal(p.count,3);
});

test('all four seven-day arcs have distinct episodes and continue with island letters',()=>{
  assert.equal(seasonLength,28);
  const entries=Array.from({length:seasonLength},(_,i)=>episode(i));
  assert.equal(new Set(entries.map(e=>e.story)).size,28);
  assert.equal(new Set(entries.map(e=>e.title)).size,28);
  for(let i=0;i<4;i++){
    assert.equal(entries.filter(e=>e.arc===i).length,7);
    assert.equal(entries[i*7].place,guardians[i].port);
    assert.doesNotMatch(seascape(i,'test',i*7+1),/undefined|NaN/);
  }
  for(let i=28;i<500;i++){
    const e=episode(i);
    assert.ok(e.place&&e.clue&&e.story);
    assert.notEqual(e.story,episode(i-1).story);
  }
});

test('only Saturday and Sunday in Taiwan share a guardian, including the Sunday rollover and year boundary',()=>{
  for(let i=0;i<52;i++){
    const start=sat+i*7*day,key=taiwanDay(start),w=Post.weekend(key);
    assert.equal(w.sat,key);
    assert.ok(w.open);
    assert.equal(Post.weekend(taiwanDay(start-1)).open,false);
    assert.equal(Post.weekend(taiwanDay(start-1)).sat,key);
    assert.deepEqual(Post.weekend(taiwanDay(start+day*2-1)),w);
    assert.equal(Post.weekend(taiwanDay(start+day*2)).open,false);
    assert.equal(Post.weekend(key+7).id,(w.id+1)%4);
  }
});

test('a single win grants both collectibles. Shop coins, postage and duplicate wins stay independent',()=>{
  const log=Post.read({chests:{[d]:true},owned:['h6']});
  const empty={english:0,math:0,extra:0};
  assert.equal(Post.balance(log),10);
  assert.equal(Post.win(log,d-1,d),false);
  assert.equal(Post.win(log,d+2,d),false);
  assert.equal(Post.win(log,d,d+7),false);
  const locked=Island.restore({hat:9,room:{20:[20,81]}},empty,Post.inventory(log));
  assert.equal(locked.hat,0);
  assert.equal(locked.room[20],undefined);
  for(let week=0;week<8;week++){
    const w=d+week*7,id=Post.weekend(w).id;
    assert.equal(Post.win(log,w,w),true);
    assert.equal(Post.win(log,w+1,w),false);
    assert.equal(Post.buy(log,'h'+(9+id)),false);
    assert.equal(Post.buy(log,'f'+(20+id)),false);
    const data=Post.read(JSON.parse(JSON.stringify(log))),inventory=Post.inventory(data);
    assert.equal(Post.balance(data),10);
    assert.equal(inventory.length,1+2*Math.min(4,week+1));
    const restored=Island.restore({hat:9+id,room:{[20+id]:[25,78]}},empty,inventory);
    assert.equal(restored.hat,9+id);
    assert.ok(restored.room[20+id]);
    assert.doesNotMatch(WorldArt.furniture(20+id)+WorldArt.fruit(restored,0),/undefined|NaN/);
    assert.match(WorldArt.decor(20+id),/sprite market/);
  }
  assert.equal(Post.stamps(log).flat().length,0);
});

test('multiple devices combine weekend receipts without trusting shop item IDs as wins',()=>{
  const base=Post.read({}),a=Post.read({}),b=Post.read({});
  Post.win(a,d,d);Post.win(b,d+7,d+7);
  const saved=merge(structuredClone(base),structuredClone(a),structuredClone(b));
  assert.ok(safeState(saved));
  assert.equal(Post.inventory(Post.read(saved)).length,4);
  assert.equal(Post.inventory(Post.read({owned:['f20','h9'],boss:{bad:true,[d+1]:true,[d]:1}})).length,0);
});

test('all grades and guardian rotations have three distinct options with one answer and a solvable two-key finale',()=>{
  for(let g=1;g<=6;g++)for(let id=0;id<4;id++)for(let seed=0;seed<24;seed++){
    const puzzles=trial(g,id,seed);
    assert.equal(puzzles.length,3);
    for(const q of puzzles){
      assert.equal(new Set(q.options).size,3);
      assert.ok(q.options.includes(q.answer)&&q.ask&&q.help&&q.why);
      assert.doesNotMatch(JSON.stringify(q),/undefined|NaN/);
    }
    const [en,math,combo]=puzzles;
    const motion=combo.voice.match(/(forward|back) (\d+)/);
    const code=+math.answer+(motion[1]==='back'?-1:1)*Number(motion[2]);
    assert.ok(code>0);
    assert.equal(combo.answer,en.answer+' · '+code);
  }
});
