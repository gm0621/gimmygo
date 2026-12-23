import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {guardians,realmOf,auraName} from '../world/guardians.mjs';
import {teamUp,earn,escort,gateStep,resonance,dressPair,changeAura,spirit,travelling,finishTwin} from '../world/partners.mjs';
import {gates} from '../world/gate-stories.mjs';
import {puzzle,moveTo,nextMove,mirror,balanced,solved,enterGate,saveGate} from '../world/wishgate.mjs';
import {merge,safeState} from '../family/merge.mjs';

const code=['state','art','letters','post'].map(n=>readFileSync(new URL('../world/'+n+'.js',import.meta.url),'utf8')).join('\n');
const {Post,Island,WorldArt}=runInNewContext(code+';({Post,Island,WorldArt})');
const plain=v=>JSON.parse(JSON.stringify(v));
const islands=Object.fromEntries(Array.from({length:10},(_,i)=>[i+1,true]));
const friends=Object.fromEntries(guardians.slice(1).map(g=>[g.id,{step:3}]));
const duets={},keepers={};
for(const key of Object.keys(Island.vaults)){
  const id=realmOf(key);
  if(keepers[id])continue;
  duets[key]={step:2,islands,encore:true,vault:{step:4}};
  keepers[id]=key;
}
const saved=(extra={})=>Post.read({friends,duets,keepers,partner:'2+g1:99',pennant:'1-2',suit:'vault-1-2',semester:'42',...extra});
const arrive=(log,n)=>earn(log,log.partner,'isle-g'+escort(log).id+'-'+n);

function route(board){
  let pos=board.start;
  const steps=[];
  while(pos!==board.end){
    const dir=nextMove(board,pos);
    assert.ok(dir>=0&&steps.length<board.size**2);
    pos=moveTo(board,pos,dir);
    assert.ok(pos>=0&&!board.walls[0].includes(pos)&&!board.walls[1].includes(mirror(pos,board.size)));
    steps.push(dir);
  }
  return steps;
}
function answers(q){
  const {left,right}=q.shield;
  const pairs=left.flatMap(n=>right.map(m=>[n,m])).filter(ns=>balanced(q.shield,ns));
  assert.equal(pairs.length,1);
  return [{light:3,tile:q.target},route(q.maze),pairs[0],q.waves.map(w=>w.answer)];
}
function maxPair(key='1-2'){
  const log=saved();
  assert.ok(teamUp(log,...gates.get(key).ids.slice().reverse(),123));
  for(let i=1;i<=8;i++)assert.ok(arrive(log,i));
  return log;
}
function saveNext(log,key,stage){
  const run=enterGate(log,key,3,'play'),answer=answers(run.q)[stage];
  assert.equal(run.stage,stage);
  assert.ok(saveGate(log,run,answer));
  assert.equal(saveGate(log,run,answer),false);
}
test('all 55 pairs have distinct stories, combined powers, prizes and 110 guardian forms across 11 bosses',()=>{
  const total=55;
  assert.equal(gates.size,total);
  assert.equal(Object.keys(Island.gates).length,total);
  for(const prop of ['title','opening','ending','skill']){
    assert.equal(new Set([...gates.values()].map(g=>g[prop])).size,total);
  }
  const bosses={},gifts=new Set(),looks=new Set(),art=new Set(),ids=new Set();
  for(const [key,g] of gates){
    const v=Island.gates[key];
    assert.equal(v.zone,g.zone);
    assert.notEqual(WorldArt.dream(v),WorldArt.dream(v,true));
    assert.doesNotMatch(WorldArt.dream(v),/undefined|NaN/);
    assert.ok(g.secret&&g.origin);
    bosses[v.boss]=(bosses[v.boss]||0)+1;
    assert.ok(v.item>Island.twins['10-11'].item);
    ids.add(v.item);gifts.add(v.gift);art.add(WorldArt.furniture(v.item));
    for(const n of g.ids)looks.add(auraName(n,key));
  }
  assert.equal(Object.keys(bosses).length,11);
  assert.ok(Object.values(bosses).every(n=>n===5));
  for(const set of [ids,gifts,art])assert.equal(set.size,total);
  assert.equal(looks.size,110);
});

test('all 330 grade boards can be solved and reject incomplete, blocked or incorrect combinations',()=>{
  for(const key of gates.keys())for(let grade=1;grade<=6;grade++){
    const q=puzzle(key,grade),solutions=answers(q);
    assert.equal(new Set(q.tiles.map(t=>t.color+'-'+t.symbol)).size,q.size**2);
    assert.equal(new Set(q.waves.map(w=>w.answer)).size,3);
    for(const side of q.maze.walls)assert.ok(side.length);
    for(let i=0;i<=3;i++)assert.equal(solved(q,i,solutions[i]),true);
    assert.equal(solved(q,0,{light:1,tile:q.target}),false);
    assert.equal(solved(q,0,{light:3,tile:q.target+1}),false);
    assert.equal(solved(q,1,[]),false);
    assert.equal(solved(q,1,[3,...solutions[1]]),false);
    assert.equal(solved(q,1,[9,...solutions[1]]),false);
    assert.equal(solved(q,2,[0,0]),false);
    assert.equal(new Set(q.shield.left).size,3);
    assert.equal(new Set(q.shield.right).size,3);
    const [x,y]=solutions[2];
    assert.equal(q.shield.target,[x+y,x-y,x*y,x/y,x+y,x/y][grade-1]);
    assert.equal(solved(q,3,[0,0,0]),false);
    assert.equal(solved(q,3,solutions[3].slice(0,-1)),false);
    assert.equal(solved(q,4,solutions[3]),false);
  }
  for(const key of ['2-1','0-2','10-10','1-12',null,'constructor'])assert.equal(puzzle(key,1),null);
  for(const grade of [0,7,1.1,'1',null])assert.equal(puzzle('1-2',grade),null);
});

test('max resonance allows every dungeon without the earlier wish. Only a cleared boss grants the decor and both wearable forms',()=>{
  for(const [key,story] of gates){
    let log=maxPair(key);
    const v=Island.gates[key],prize='f'+v.item;
    const before=plain(log);
    assert.equal(resonance(log,key).step,0);
    for(let i=0;i<4;i++){
      assert.equal(gateStep(log,key),i);
      assert.ok(!Post.inventory(log).includes(prize));
      assert.equal(dressPair(log,key),false);
      assert.equal(changeAura(log,story.ids[0],key),false);
      saveNext(log,key,i);
      log=Post.read(plain(log));
    }
    assert.equal(gateStep(log,key),4);
    assert.ok(dressPair(log,key));
    log=Post.read(plain(log));
    assert.equal(Post.inventory(log).filter(x=>x===prize).length,1);
    const room=Island.restore({room:{[v.item]:[40,70]}},{english:0,math:0,extra:0},Post.inventory(log)).room;
    assert.deepEqual(plain(room[v.item]),[40,70]);
    assert.equal(resonance(log,key).step,0);
    for(const member of travelling(log)){
      assert.equal(member.aura,key);
      assert.equal(member.name,auraName(member.id,key));
      assert.equal(member.level,3);
      assert.equal(member.xp,8);
    }
    assert.deepEqual(plain(log.outings),before.outings);
    assert.deepEqual(plain(log.duets),before.duets);
    assert.equal(log.pennant,before.pennant);
    assert.equal(log.suit,before.suit);
    assert.equal(log.semester,before.semester);
    const replay=enterGate(log,key,1,'replay');
    assert.equal(saveGate(log,replay,answers(replay.q)[0]),false);
    assert.equal(enterGate(log,key,1,'play'),null);
    assert.ok(dressPair(log,key));
    assert.ok(travelling(Post.read(plain(log))).every(p=>!p.aura));
    assert.ok(finishTwin(log,log.partner,key,1));
    assert.equal(gateStep(log,key),4);
    assert.ok(safeState(plain(log)));
  }
});

test('trial, switched teams, insufficient resonance and corrupted checkpoints cannot earn or equip prizes',()=>{
  const key='1-2',log=maxPair(),prize='f'+Island.gates[key].item;
  const run=enterGate(log,key,2,'play'),correct=answers(run.q)[0];
  assert.equal(enterGate(log,key,2,'replay'),null);
  assert.equal(saveGate(log,{...run,stage:1},answers(run.q)[1]),false);
  assert.equal(saveGate(log,run,{light:3,tile:-1}),false);
  assert.equal(saveGate(log,{...run,mode:'trial'},correct),false);
  teamUp(log,1,3,200);
  assert.equal(saveGate(log,run,correct),false);
  assert.equal(enterGate(log,key,2,'play'),null);
  teamUp(log,1,2,201);
  assert.equal(saveGate(log,run,correct),false);
  for(const step of [-1,'4',0,5,4.2]){
    log.twins[key].gate={step};
    assert.equal(gateStep(Post.read(plain(log)),key),0);
  }
  log.twins[key].gate={step:4};
  log.auras={1:key,2:key,3:key};
  assert.equal(spirit(Post.read(plain(log)),3).aura,'');
  assert.equal(changeAura(log,3,key),false);
  delete log.outings['isle-g1-8'];
  const saved=Post.read(plain(log));
  assert.equal(resonance(saved).total,7);
  assert.equal(gateStep(saved,key),-1);
  assert.deepEqual(plain(saved.auras),{});
  assert.ok(!Post.inventory(saved).includes(prize));
  const trial=enterGate(saved,key,2,'trial');
  assert.ok(trial);
  assert.equal(enterGate(saved,key,2,'play'),null);
  assert.equal(saveGate(saved,trial,correct),false);
});

test('device merge retains both story branches, the furthest checkpoint, wardrobe choices and one copy of each prize',()=>{
  const key='1-2',base=plain(maxPair()),one=Post.read(base),two=Post.read(base);
  for(let i=0;i<4;i++)saveNext(one,key,i);
  assert.ok(changeAura(one,1,key));
  assert.ok(finishTwin(two,two.partner,key,1));
  assert.ok(finishTwin(two,two.partner,key,2));
  saveNext(two,key,0);
  for(const [a,b] of [[one,two],[two,one]]){
    const log=Post.read(merge(base,plain(a),plain(b)));
    assert.equal(gateStep(log,key),4);
    assert.equal(resonance(log).step,2);
    assert.equal(spirit(log,1).aura,key);
    assert.equal(spirit(log,2).aura,'');
    const inventory=Post.inventory(log);
    for(const item of [Island.twins[key],Island.gates[key]])assert.equal(inventory.filter(id=>id==='f'+item.item).length,1);
  }
});
