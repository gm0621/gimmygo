import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Post,Island,WorldArt,plain,legacy,keepers} from './wish-fixture.mjs';
import {linkStars,starKey,starBond,finishStar,dressStars,changeStar,wishProfile,travelling,
  earn,galaxyStep,befriend} from '../world/partners.mjs';
import {galaxies} from '../world/galaxy-stories.mjs';
import {mission,shine,solved,recordFloor} from '../world/galaxy.mjs';
import {portrait} from '../world/guard-art.mjs';
import {merge,safeState} from '../family/merge.mjs';

const ready=()=>Post.read(legacy(Object.values(keepers),{wishkeepers:keepers}));
const restore=log=>Post.read(plain(log));
function charge(log,key,count=8){
  const [a,b]=key.split('-').map(Number);
  assert.ok(linkStars(log,b,a));
  for(let n=1;n<=count;n++)assert.ok(earn(log,log.partner,'isle-w'+b+'-'+n));
}
function solution(q){
  return {cast:true,picks:q.radar.signals.map(s=>s.answer),slots:q.rings.map(r=>r.values.indexOf(r.answer)),
    angles:q.field.answer,words:q.message.words};
}
function play(log,step,grade=1){
  const key=starKey(log);
  return {mode:'play',key,grade,step,selection:log.partner,data:solution(mission(key,grade))};
}

test('every grade has two unique radar targets, two correct dials and a solvable rescue message',()=>{
  assert.equal(galaxies.size,55);
  for(const field of ['title','opening','ending']){
    assert.equal(new Set([...galaxies.values()].map(t=>t[field])).size,55);
  }
  for(const [key,t] of galaxies)for(let grade=1;grade<=6;grade++){
    const q=mission(key,grade),data=solution(q);
    assert.equal(Island.galaxies[key].zone,t.zone);
    assert.equal(q.radar.deck.length,9);
    assert.notEqual(...data.picks);
    for(const {color,shape,answer} of q.radar.signals){
      assert.equal(q.radar.deck.filter(d=>d.color===color&&d.shape===shape).length,1);
      assert.deepEqual(q.radar.deck[answer],{color,shape});
    }
    for(const r of q.rings){
      const [a,b]=r.prompt.match(/[0-9.]+/g).map(Number);
      assert.ok(Math.abs([a+b,a-b,a*b,2*(a+b),a*b,a*b/100][grade-1]-r.answer)<1e-8,r.prompt);
      assert.equal(new Set(r.values).size,4);
      assert.ok(r.values.indexOf(r.answer)>0);
    }
    assert.notDeepEqual(q.message.cards,q.message.words);
    assert.deepEqual([...q.message.cards].sort(),[...q.message.words].sort());
    // Two occurrences of 'the' in the same sentence are separate cards.
    assert.equal(q.message.words.length,2*Math.ceil(grade/2));
    for(let i=0;i<4;i++){
      assert.ok(solved(q,i,data));
      assert.ok(!solved(q,i,{...data,cast:false}));
    }
    assert.ok(!solved(q,0,{...data,picks:data.picks.slice().reverse()}));
    assert.ok(!solved(q,1,{...data,slots:[0,0]}));
    assert.ok(!solved(q,2,{...data,angles:q.field.start}));
    assert.ok(!solved(q,3,{...data,words:q.message.cards}));
  }
  for(const args of [['1-1',1],['2-1',1],['1-2','2'],['1-2',0],['1-2',7]])assert.equal(mission(...args),null);
});

test('all 16 mirror arrangements reflect in both directions with one solution and reachable hints',()=>{
  for(const [key] of galaxies)for(let grade=1;grade<=6;grade++){
    const {field}=mission(key,grade);
    assert.equal(new Set(field.mirrors.map(String)).size,4);
    for(let i=0;i<16;i++){
      const angles=field.start.map((_,j)=>!!(i>>j&1));
      for(const reverse of [true,false]){
        const s=shine(field,angles,reverse);
        assert.equal(s.lit,field.answer.every((v,j)=>v===angles[j]));
        if(s.lit)assert.equal(s.next,-1);
        else assert.notEqual(angles[s.next],field.answer[s.next]);
      }
    }
    const a=[...field.start];
    for(let n=0;n<3;n++){
      const {next}=shine(field,a);
      assert.ok(next>=0);a[next]=!a[next];
    }
    assert.ok(shine(field,a).lit);
  }
});

test('55 branches save after each floor, unlock 110 looks and 55 placeable items independently of story acts',()=>{
  globalThis.Island=Island;
  globalThis.WorldArt=WorldArt;
  try{
    let log=ready();
    const bosses=new Set(),gifts=new Set(),icons=new Set(),forms=new Set(),faces=new Set();
    const old=plain(log);
    for(const [key,t] of galaxies){
      const v=Island.galaxies[key],prize='f'+v.item;
      bosses.add(v.boss);gifts.add(v.gift);icons.add(WorldArt.furniture(v.item));
      charge(log,key);
      assert.equal(galaxyStep(log),0);
      assert.equal(starBond(log).step,0);
      for(let i=0;i<4;i++){
        assert.ok(!dressStars(log,key,true));
        assert.ok(!Post.inventory(log).includes(prize));
        const run=play(log,i,t.index%6+1);
        assert.ok(recordFloor(log,run));
        assert.ok(!recordFloor(log,run));
        log=restore(log);
        assert.equal(galaxyStep(log),i+1);
      }
      assert.equal(starBond(log).step,0);
      assert.ok(dressStars(log,key,true));
      assert.ok(!dressStars(log,key));
      log=restore(log);
      for(const p of travelling(log)){
        assert.equal(p.nova,true);assert.ok(p.starMate);
        forms.add(p.name);faces.add(portrait(p));
      }
      assert.equal(Post.inventory(log).filter(p=>p===prize).length,1);
      const room=Island.restore({room:{[v.item]:[51,75]}},{english:0,math:0,extra:0},Post.inventory(log)).room;
      assert.deepEqual(plain(room[v.item]),[51,75]);
      assert.ok(finishStar(log,log.partner,key,1));
      assert.ok(finishStar(log,log.partner,key,2));
      assert.ok(dressStars(log,key));
      assert.equal(galaxyStep(restore(log)),4);
    }
    assert.deepEqual([bosses.size,gifts.size,icons.size,forms.size,faces.size],[11,55,55,110,110]);
    for(const art of [...icons,...faces])assert.doesNotMatch(art,/undefined|NaN/);
    assert.ok(safeState(plain(log)));
    for(const k of ['friends','twins','duets','keepers','wishkeepers','suit','pennant','auras','semester'])
      assert.deepEqual(plain(log[k]),old[k]);
  }finally{delete globalThis.Island;delete globalThis.WorldArt}
});

test('locked, stale, out-of-order, unsolved, trial and replay runs never change checkpoints',()=>{
  const log=ready(),key='1-2';
  charge(log,key,7);
  const attempt=play(log,0);
  assert.equal(galaxyStep(log),-1);
  assert.ok(!recordFloor(log,attempt));
  log.starPairs[key].galaxy={step:4};
  log.starLooks[1]='nova-1-2';
  const safe=restore(log);
  assert.ok(!safe.starPairs[key].galaxy&&!safe.starLooks[1]);
  assert.ok(!Post.inventory(safe).includes('f'+Island.galaxies[key].item));
  assert.ok(earn(safe,safe.partner,'isle-w2-8'));
  const before=plain(safe);
  for(const override of [{mode:'trial'},{mode:'replay'},{step:2},{key:'1-3'},{grade:7},
    {data:{picks:[],cast:true}},{data:{...attempt.data,cast:false}}]){
    assert.equal(recordFloor(safe,{...attempt,...override}),false);
  }
  assert.deepEqual(plain(safe),before);
  assert.ok(recordFloor(safe,attempt));
  const stale=play(safe,1);
  assert.ok(befriend(safe,2,0,200));
  assert.ok(!recordFloor(safe,stale));
  assert.ok(linkStars(safe,1,2,201));
  assert.ok(!recordFloor(safe,stale));
  assert.equal(galaxyStep(restore(safe)),1);
  assert.ok(!changeStar(safe,1,'nova-1-2'));
  for(const step of ['4',-1,5,0,null]){
    safe.starPairs[key].galaxy={step};
    assert.equal(galaxyStep(restore(safe)),0);
  }
});

test('a solo star keeps the chosen look after changing teams and syncing separate branches',()=>{
  const base=ready(),key='1-2';
  charge(base,key);
  const a=restore(base),b=restore(base);
  for(let step=0;step<4;step++)assert.ok(recordFloor(a,play(a,step)));
  assert.ok(dressStars(a,key,true));
  assert.ok(!changeStar(a,3,'nova-1-2'));
  assert.ok(befriend(a,1,0));
  assert.equal(travelling(a)[0].nova,true);
  for(let i=1;i<=2;i++)assert.ok(finishStar(b,b.partner,key,i));
  for(let step=0;step<2;step++)assert.ok(recordFloor(b,play(b,step)));
  for(const [local,cloud] of [[a,b],[b,a]]){
    const log=restore(merge(plain(base),plain(local),plain(cloud)));
    assert.equal(galaxyStep(log,key),4);
    assert.equal(starBond(log,key).step,2);
    assert.ok(changeStar(log,2,key));
    assert.ok(!wishProfile(log,2).nova);
    assert.ok(wishProfile(log,1).nova);
    assert.ok(changeStar(log,1,''));
    assert.ok(!wishProfile(restore(log),1).starMate);
    for(const v of [Island.starPairs[key],Island.galaxies[key]]){
      assert.equal(Post.inventory(log).filter(item=>item==='f'+v.item).length,1);
    }
  }
  a.twins[keepers[1]].gate.step=3;
  const partial=restore(a);
  assert.equal(galaxyStep(partial,key),-1);
  assert.ok(!partial.starLooks[2]&&!partial.starPairs[key]);
});
