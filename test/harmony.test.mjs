import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {team,crew,bond,earn,profile,assemble,settle,finishDuo,finishEncore,displayFlag,wearSuit} from '../world/partners.mjs';
import {duets} from '../world/duets.mjs';
import {encores} from '../world/encores.mjs';
import {costume} from '../world/regalia.mjs';
import {safeState,merge} from '../family/merge.mjs';

const code=['state','art','letters','post'].map(name=>readFileSync(new URL('../world/'+name+'.js',import.meta.url),'utf8')).join('\n');
const {Post,WorldArt}=runInNewContext(code+';({Post,WorldArt})');
const plain=x=>JSON.parse(JSON.stringify(x));
const friends=Object.fromEntries(team.slice(1).map(({n})=>[n,{step:3}]));
const start=(extra={})=>Post.read({friends,partner:'1+2:100',semester:'52',chests:{20801:true},...extra});

test('each duet has a distinct original sequel, puzzle, ending and wearable outfit',()=>{
  assert.deepEqual(new Set(encores.keys()),new Set(duets.keys()));
  for(const field of ['title','scene','ask','end','suit']){
    assert.equal(new Set([...encores.values()].map(e=>e[field])).size,55,field);
  }
  const gear={hat:1,scarf:1},normal=WorldArt.fruit(gear,1),art=new Set();
  for(const [key,e] of encores){
    assert.equal(new Set(e.choices).size,3);
    assert.ok(e.hint&&e.choices.includes(e.answer));
    assert.notEqual(e.title,duets.get(key).title);
    const outfit=costume(key);
    const dressed=WorldArt.fruit(gear,1,outfit);
    for(const part of ['crown','cape','scarf','brooch'])assert.ok(dressed.includes(outfit[part]));
    assert.doesNotMatch(dressed,/undefined|NaN/);
    art.add(dressed);
  }
  assert.equal(art.size,55);
  assert.equal(WorldArt.fruit(gear,1,null),normal);
  assert.equal(costume('2-1'),undefined);
});

test('all 55 pairs can progress, earn a flag and a suit once, and keep both across roster changes and reloads',()=>{
  let log=start({partner:''});
  let day=20809;
  for(const [key,{ids:[a,b]}] of duets){
    const selection=b+'+'+a+':'+day;
    assert.ok(assemble(log,[b,a],day));
    assert.equal(bond(log).total,0);
    assert.ok(earn(log,selection,`isle-${b}-1`).includes('默契 +1'));
    assert.equal(bond(log).level,1);
    assert.ok(earn(log,selection,`mail-${day}-0`).includes('交換領隊'));
    assert.equal(bond(log).level,2);
    earn(log,selection,`trip-${day}-english`);
    assert.ok(earn(log,selection,`play-${day}-1`).includes('雙星筆記'));
    assert.equal(bond(log).level,3);
    assert.equal(finishEncore(log,selection,key),false);
    assert.ok(earn(log,selection,`boss-${day}-2`).includes('線索互傳'));
    assert.equal(bond(log).level,4);
    assert.equal(bond(log).ready,false);
    assert.equal(finishEncore(log,selection,key),false);
    assert.ok(finishDuo(log,selection,key));
    assert.ok(displayFlag(log,key));
    assert.deepEqual(bond(log).islands,[1]);
    assert.ok(bond(log).ready);
    assert.equal(wearSuit(log,key),false);
    assert.equal(finishEncore(log,'1:100',key),false);
    assert.ok(finishEncore(log,selection,key));
    assert.equal(finishEncore(log,selection,key),false);
    assert.equal(wearSuit(log,undefined),false);
    assert.ok(wearSuit(log,key));
    assert.equal(wearSuit(log,key),false);
    log=Post.read(plain(log));
    assert.equal(log.pennant,key);
    assert.equal(log.suit,key);
    assert.equal(bond(log).total,12);
    day++;
  }
  assert.ok(assemble(log,[],day));
  assert.equal(Object.keys(log.duets).filter(k=>bond(log,k).won).length,55);
  assert.ok(wearSuit(log,'1-2'));
  assert.ok(wearSuit(log,''));
  assert.equal(log.pennant,'10-11');
  assert.equal(log.semester,'52');
  assert.ok(log.chests[20801]);
  assert.ok(safeState(plain(log)));
});

test('v59 shared receipts carry forward without guessing joint visits or granting duplicate individual XP',()=>{
  const log=start({duets:{'1-2':{step:2}},pennant:'1-2',outings:{
    'isle-1-3':1,'isle-2-3':2,'mail-20809-1':2,'play-20809-1':'1-2',
    'trip-20809-review':'1-2','boss-20809-3':'1-2','trip-20809-math':'2-5'
  }});
  assert.equal(bond(log).total,9);
  assert.equal(bond(log).tasks,3);
  assert.equal(bond(log).boss,6);
  assert.equal(bond(log,'2-5').total,2);
  const xp=crew(log).map(id=>profile(log,id).xp);
  assert.equal(earn(log,log.partner,'boss-20809-3'),'');
  assert.equal(earn(log,log.partner,'trip-20809-math'),'');
  assert.ok(earn(log,log.partner,'isle-1-3').includes('默契 +1'));
  assert.deepEqual(crew(log).map(id=>profile(log,id).xp),xp);
  assert.ok(bond(log).ready);
  assert.equal(earn(log,log.partner,'isle-1-3'),'');
  assert.equal(earn(log,log.partner,'isle-2-4'),'');
  assert.equal(bond(log).total,10);
  assert.ok(assemble(log,[1,3],200));
  assert.equal(earn(log,'1+2:100','play-20809-2'),'');
  assert.equal(finishEncore(log,log.partner,'1-2'),false);
  assert.equal(bond(log).total,0);
  assert.ok(earn(log,log.partner,'isle-1-3').includes('默契 +1'));
  assert.ok(assemble(log,[2,1],300));
  assert.equal(earn(log,log.partner,'isle-2-3'),'');
  assert.deepEqual(bond(log).islands,[3]);
  assert.equal(bond(log).total,10);
  assert.equal(bond(log,'1-3').total,1);
  assert.equal(log.pennant,'1-2');
});

test('settling daily work and reconciling two devices counts each receipt and shared island only once',()=>{
  const base=plain(start()),a=Post.read(base),b=Post.read(base);
  for(const log of [a,b]){
    const plan={day:20810,tasks:[{slot:'english',done:{answeredAt:90}},{slot:'math',done:{answeredAt:130}}]};
    assert.equal(settle(log,plan,200).length,1);
    assert.equal(settle(log,plan,200).length,0);
    earn(log,log.partner,'isle-1-6');
    earn(log,log.partner,'boss-20810-1');
  }
  earn(a,a.partner,'isle-1-8');
  earn(b,b.partner,'isle-1-11');
  assert.ok(finishDuo(a,a.partner,'1-2'));
  assert.ok(finishEncore(a,a.partner,'1-2'));
  assert.ok(wearSuit(a,'1-2'));
  const final=Post.read(merge(base,plain(b),plain(a)));
  assert.equal(bond(final).total,11);
  assert.deepEqual(bond(final).islands,[6,8,11]);
  assert.ok(bond(final).won);
  assert.equal(final.suit,'1-2');
  assert.equal(profile(final,2).xp,11);
});

test('invalid stamps and partial progress cannot unlock a sequel or grant clothing',()=>{
  const log=start({duets:{'1-2':{step:1,encore:true,islands:{0:true,12:true,2:'yes',4:false,8:true}},'2-1':{step:2,encore:true}},suit:'1-2'});
  assert.deepEqual(bond(log).islands,[8]);
  assert.equal(log.suit,'');
  for(const invalid of ['2-1','1-1','1-12','1-02','1-2-x',1,null]){
    assert.equal(bond(log,invalid),null);
    assert.equal(wearSuit(log,invalid),false);
  }
  assert.ok(finishDuo(log,log.partner,'1-2'));
  assert.equal(finishEncore(log,log.partner,'1-2'),false);
  assert.equal(wearSuit(log,'1-2'),false);
  assert.equal(bond(start({friends:{1:{step:3},2:{step:2}}}),'1-2'),null);
});
