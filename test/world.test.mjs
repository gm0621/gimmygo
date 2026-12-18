import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const root=p=>new URL('../'+p,import.meta.url);
const source=readFileSync(root('world/state.js'),'utf8');
const w=runInNewContext(source+';Island');
const courses=data=>w.courses(k=>data[k]||{});
const empty=courses({});

test('the island counts all 48 stories once, including old saves, without editing them',()=>{
  const seed={fairEnglish1:{step:0,earned:true},'fairEnglish2-2':{step:4},'fairEnglish4-2':{step:1},
    summers:{steps:[4,4,2,3,0,4],review:[7,15]},cases:{1:{done:true}},campus:{0:{done:true}},math:{steps:[4,4,0,4]},fruit:{done:true}};
  const before=structuredClone(seed);
  assert.deepEqual({...courses(seed)},{english:2,math:2,extra:5});
  assert.deepEqual(seed,before);
  const full={summers:{steps:Array(48).fill(4)}};
  for(let n=1;n<=6;n++)for(let p=1;p<=4;p++)full['fairEnglish'+n+(p===1?'':'-'+p)]={step:4};
  assert.deepEqual({...courses(full)},{english:24,math:24,extra:0});
  const stats=w.stats(w.restore({},empty),courses(full));
  assert.equal(stats.level,6);
  assert.equal(stats.xp,480);
  assert.equal(stats.percent,100);
});

test('island discoveries, dressing and decorating award only once and either subject can reach the last rank',()=>{
  const s=w.restore({},empty);
  assert.equal(w.stats(s,empty).xp,0);
  s.stars=[true,true,true];
  assert.equal(w.stats(s,empty).level,1);
  s.dressed=s.nest=true;
  const r=w.stats(s,empty);
  assert.equal(r.xp,25);
  assert.equal(w.lock(4,s,r),'');
  assert.equal(w.lock(7,s,r),'');
  for(const subject of ['english','math']){
    const progress=w.stats(s,{...empty,[subject]:24});
    assert.equal(progress.level,6);
    assert.equal(w.lock(subject==='english'?6:5,s,progress),'');
    assert.ok(w.lock(subject==='english'?5:6,s,progress));
  }
});

test('room positions, accessories and nicknames are restored only when valid',()=>{
  const bad=w.restore({hat:5,scarf:400,name:'  <123456789>  ',stars:[true,1,'t'],room:{0:[-100,700],9:[32,55],14:[1,2],2:[null,99]}},empty);
  assert.equal(bad.name,'12345678');
  assert.equal(bad.hat,0);
  assert.equal(bad.scarf,0);
  assert.deepEqual([...bad.stars],[true,false,false]);
  assert.deepEqual(Object.keys(bad.room),['0']);
  assert.deepEqual([...bad.room[0]],[10.5,96]);
  const save={hat:2,scarf:3,name:'檸檬',stars:[true,true,true],dressed:true,nest:true,room:{0:[40,67],4:[66,90]}};
  const check=w.restore(JSON.parse(JSON.stringify(save)),empty);
  for(const k of Object.keys(save))assert.deepEqual(structuredClone(check[k]),save[k]);
  assert.equal(w.restore(null,empty).hat,0);
});

test('both maps, the house, furniture and original portals are shipped together',()=>{
  for(const asset of ['island','island-tall','room','treasures'])assert.ok(statSync(root('world/'+asset+'.webp')).size>10000);
  const html=readFileSync(root('index.html'),'utf8');
  assert.equal(html.match(/data-star="/g).length,3);
  for(const path of ['english','math'])assert.match(html,new RegExp('href="'+path+'/'));
});
