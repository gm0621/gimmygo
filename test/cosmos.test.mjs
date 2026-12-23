import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Post,Island,WorldArt,plain,legacy,keepers} from './wish-fixture.mjs';
import {galaxies} from '../world/galaxy-stories.mjs';
import {cosmos,cosmicPreview,cosmicSpell} from '../world/cosmos.mjs';
import {cosmicQuest,weave} from '../world/cosmic-quests.mjs';
import {wishkeepers,previewWish} from '../world/wishkeepers.mjs';
import {quest} from '../world/wish-quests.mjs';
import {portrait} from '../world/guard-art.mjs';
import {tamed,tame,rescuedCosmic,followCosmic,cosmicCrew,cosmicProfile,wishProfile,travelling,pact,
  galaxyStep,starKey,befriend,linkStars,choose,crew,escort,settle,earn} from '../world/partners.mjs';
import {merge,safeState} from '../family/merge.mjs';

const save=log=>Post.read(plain(log));
function previous(keys=['1-2']){
  const raw=legacy(Object.values(keepers),{wishkeepers:{...keepers},partner:'w1+w2:10',starPairs:{},starLooks:{1:'1-2',2:'1-2'}});
  for(const key of keys){
    const islands={};
    for(let i=1;i<=8;i++){
      islands[i]=true;
      for(const n of key.split('-'))raw.outings['isle-w'+n+'-'+i]='w'+n;
    }
    raw.starPairs[key]={step:2,islands,galaxy:{step:4}};
  }
  return raw;
}

test('all v67 saves can invite a rescued boss once, retaining its original emblem, forms and room rewards',()=>{
  const log=Post.read(previous([...galaxies.keys()])),before=plain(log);
  const appearances=new Set(),names=new Set();
  globalThis.Island=Island;globalThis.WorldArt=WorldArt;
  try{
    for(const {cosmic:id,name,forms} of cosmos.slice(1)){
      const routes=[...galaxies.values()].filter(t=>t.zone===id-1);
      assert.equal(routes.length,5);
      for(const {key} of routes){
        const old=Post.read(previous([key]));
        assert.equal(Island.galaxies[key].boss,name);
        assert.equal(rescuedCosmic(old,id),key);
        assert.equal(tamed(old,id),false);
        assert.ok(tame(old,key));
        assert.equal(cosmicProfile(save(old),id).source,key);
        assert.equal(old.partner,'w1+w2:10');
        for(const level of [1,2,3]){
          const svg=portrait(cosmicPreview(id,level,key));
          assert.ok(svg.includes(WorldArt.nova(Island.galaxies[key],true)));
          assert.doesNotMatch(svg,/undefined|NaN/);
          appearances.add(svg);
        }
      }
      assert.ok(tame(log,routes[4].key));
      for(const {key} of routes)assert.equal(tame(log,key),false);
      assert.equal(cosmicProfile(log,id).source,routes[4].key);
      forms.forEach(s=>names.add(s));
    }
    assert.equal(names.size,33);
    assert.equal(appearances.size,165);
    for(const field of ['starPairs','starLooks','wishkeepers','twins','auras','keepers','friends','semester','suit','partner','outings']){
      assert.deepEqual(plain(save(log)[field]),before[field]);
    }
    assert.deepEqual(Post.inventory(log),Post.inventory(before));
  }finally{delete globalThis.Island;delete globalThis.WorldArt}
});

test('all 121 mixed pairs have two seats and distinct spells, including matching numerical IDs',()=>{
  const log=Post.read(previous([...galaxies.keys()])),skills=new Set();
  for(const {cosmic:id} of cosmos.slice(1)){
    assert.ok(tame(log,rescuedCosmic(log,id)));
    for(const {wish} of wishkeepers.slice(1)){
      assert.ok(followCosmic(log,id,wish,100));
      assert.ok(!followCosmic(log,id,wish,101));
      const copy=save(log),party=travelling(copy);
      assert.equal(party.length,2);
      assert.equal(party[0].cosmic,id);
      assert.equal(party[1].wish,wish);
      assert.equal(pact(copy).skill,cosmicSpell(id,wish));
      assert.equal(starKey(copy),'');
      assert.deepEqual(crew(copy),[]);
      assert.equal(escort(copy),null);
      skills.add(pact(copy).skill);
    }
  }
  assert.equal(skills.size,121);
  assert.ok(safeState(plain(log)));
});

test('an interrupted rescue, missing partners or malformed receipts cannot grant ownership or XP',()=>{
  for(const step of [0,1,2,3,'4',5,null]){
    const raw=previous();
    raw.starPairs['1-2'].galaxy.step=step;
    raw.cosmos={1:'1-2'};raw.partner='c1+w1:100';
    Object.assign(raw.outings,{'isle-c1-3':'c1','boss-30-2':'c1-w1'});
    const log=Post.read(raw);
    assert.ok(!tame(log,'1-2')&&!followCosmic(log,1,1));
    assert.equal(log.outings['isle-c1-3'],undefined);
    assert.equal(log.outings['boss-30-2'],undefined);
    assert.equal(cosmicProfile(log,1),null);
    assert.equal(log.partner,'');
  }
  const raw=previous();
  raw.cosmos={1:'1-2',2:'1-2',12:'1-2'};
  for(const partner of ['c1+c2:1','c1+g1:1','c1+w1+w2:1','c1+w0:1','c2:1','c1:0','c01:1']){
    assert.equal(Post.read({...raw,partner}).partner,'');
  }
  delete raw.wishkeepers[3];
  Object.assign(raw.outings,{'trip-30-english':'c1-w3','isle-c2-1':'c1','isle-c1-4':'c1-w1','play-7-1':'c11-w1'});
  const log=Post.read({...raw,partner:'c1+w3:100'});
  assert.deepEqual(plain(log.cosmos),{1:'1-2'});
  assert.ok(!followCosmic(log,1,3)&&!followCosmic(log,1,0,-1));
  assert.equal(log.partner,'');
  assert.equal(cosmicProfile(log,1).xp,0);
  delete raw.outings['isle-w2-1'];
  assert.equal(galaxyStep(Post.read(raw),'1-2'),-1);
  assert.ok(!tamed(Post.read(raw),1));
});

test('growth survives team changes, only fresh island stamps count, and one task cannot be farmed',()=>{
  let log=Post.read(previous());
  assert.ok(tame(log,'1-2'));
  assert.ok(followCosmic(log,1,1,100));
  const initial=log.partner;
  for(let i=1;i<=8;i++){
    const k='isle-c1-'+i,notice=earn(log,initial,k);
    assert.equal(notice.includes('進化成'),i===3||i===8);
    assert.equal(earn(log,initial,k),'');
    log=save(log);
    const level=i<3?1:i<8?2:3;
    assert.equal(pact(log).level,level);
    assert.equal(cosmicProfile(log).name,cosmos[1].forms[level-1]);
    assert.equal(wishProfile(log,1).xp,8);
  }
  assert.ok(followCosmic(log,1,3,150));
  assert.equal(earn(log,initial,'boss-8-1'),'');
  assert.ok(earn(log,log.partner,'isle-c1-1'));
  assert.equal(cosmicProfile(log).xp,8);
  assert.equal(wishProfile(log,3).xp,1);
  const plan={day:9,tasks:[{slot:'math',done:{answeredAt:149}},{slot:'english',done:{time:180}}]};
  assert.equal(settle(log,plan,200).length,1);
  assert.equal(settle(log,plan,200).length,0);
  for(const k of ['play-9-2','boss-9-1','mail-9-0'])assert.ok(earn(log,log.partner,k));
  log=save(log);
  assert.equal(cosmicProfile(log).xp,19);
  assert.equal(wishProfile(log,3).xp,12);
  assert.ok(followCosmic(log,1,0,300));
  assert.equal(travelling(log).length,1);
  assert.equal(pact(log),null);
  assert.equal(earn(log,log.partner,'boss-9-1'),'');
  assert.ok(earn(log,log.partner,'trip-10-review'));
  assert.ok(choose(log,0));
  assert.equal(log.partner,'');
  assert.ok(befriend(log,1,0,400));
  assert.equal(cosmicCrew(log),null);
  assert.ok(linkStars(log,1,2,500));
  assert.equal(earn(log,log.partner,'trip-10-review'),'');
  assert.equal(cosmicProfile(save(log),1).xp,21);
  assert.equal(galaxyStep(log),4);
});

test('two devices keep both companions and island stamps without duplicating a shared task',()=>{
  const base=Post.read(previous(['1-2','1-3'])),a=save(base),b=save(base);
  for(const [log,n] of [[a,1],[b,2]]){
    assert.ok(tame(log,'1-'+(n+1)));
    assert.ok(followCosmic(log,n,1,100+n));
    assert.ok(earn(log,log.partner,'isle-c'+n+'-'+n));
    assert.ok(earn(log,log.partner,'trip-42-math'));
  }
  for(const [x,y] of [[a,b],[b,a]]){
    const log=save(merge(plain(base),plain(x),plain(y)));
    assert.ok(tamed(log,1)&&tamed(log,2));
    assert.equal(cosmicProfile(log,1).xp+cosmicProfile(log,2).xp,4);
    assert.equal(wishProfile(log,1).xp,10);
    assert.equal(log.partner,x.partner);
  }
});

test('each skill yields playable clues and a solvable bridge in either order at every level',()=>{
  const skills=new Set();
  for(const p of cosmos.slice(1)){
    skills.add(p.skill);
    const lines=['',p.sample,'一個字','A a a','11:50','999999999','I like blue and red','left right','abc'.repeat(100)];
    for(const level of [1,2,3])for(const [round,line] of lines.entries()){
      const q=cosmicQuest({...p,level},line,round);
      for(const field of ['prompt','hint','clue','board'])assert.ok(q[field]);
      assert.doesNotMatch(JSON.stringify(q),/undefined|NaN/);
      assert.ok(q.path.length&&q.path.every(v=>v&&q.keys.includes(v)));
      assert.ok(q.keys.length>=2&&new Set(q.keys).size===q.keys.length);
      for(const {wish} of wishkeepers.slice(1)){
        const r=quest(previewWish(wish,level),q.clue,round);
        for(const rows of [[q,r],[r,q]]){
          const {route,columns}=weave(rows,level);
          assert.ok(route.length>=2&&route.length<=6);
          for(const {side,value} of route)assert.ok(columns[side].includes(value));
          for(const [side,task] of rows.entries()){
            assert.deepEqual(route.filter(x=>x.side===side).map(x=>x.value),task.path.slice(0,level));
          }
        }
      }
    }
  }
  assert.equal(skills.size,11);
  const ask=(n,line)=>cosmicQuest(cosmicPreview(n,3),line);
  assert.deepEqual(ask(1,'whale').path,['a','e']);
  assert.deepEqual(ask(3,'left').path,['H','E','F']);
  assert.deepEqual(ask(6,'blue red yellow green').path,['blue','red','yellow','green']);
  assert.ok(ask(8,'第 12 盞燈').path.every(n=>Number(n)%2===0));
  assert.deepEqual(ask(9,'第 0 杯').path,['950']);
  assert.deepEqual(ask(10,'第 7 拍').path,['4','3']);
});
