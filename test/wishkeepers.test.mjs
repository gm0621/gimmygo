import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {guardians,realmOf} from '../world/guardians.mjs';
import {adopted,adopt,released,befriend,wishCrew,wishProfile,gateStep,travelling,pact,crew,escort,twinKey,choose,teamUp,spirit,profile,earn,settle} from '../world/partners.mjs';
import {gates} from '../world/gate-stories.mjs';
import {previewWish,wishkeepers,wishSpell} from '../world/wishkeepers.mjs';
import {quest} from '../world/wish-quests.mjs';
import {portrait} from '../world/guard-art.mjs';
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

function legacy(keys=['1-2'],override={}){
  const twins={},outings={};
  for(const key of keys){
    const visits={};
    for(let i=1;i<=8;i++){
      visits[i]=true;
      for(const n of key.split('-'))outings['isle-g'+n+'-'+i]='g'+n;
    }
    twins[key]={islands:visits,gate:{step:4}};
  }
  return {friends,duets,keepers,twins,outings,partner:'g1+g2:1',suit:'vault-1-2',pennant:'1-2',semester:'42',auras:{1:'1-2'},...override};
}

test('all v64 routes unlock the matching wish companion without replay or duplicate recruitment',()=>{
  const log=Post.read(legacy([...gates.keys()]));
  const skills=new Set(),forms=new Set();
  for(const p of wishkeepers.slice(1)){
    const paths=[...gates.keys()].filter(k=>realmOf(k)===p.wish);
    assert.equal(paths.length,5);
    for(const key of paths){
      assert.equal(Island.gates[key].boss,p.name);
      const copy=Post.read(legacy([key]));
      assert.equal(released(copy,p.wish),key);
      assert.ok(adopt(copy,key));
      assert.equal(copy.partner,'g1+g2:1');
      assert.equal(wishProfile(Post.read(plain(copy)),p.wish).source,key);
    }
    assert.ok(adopt(log,paths[3]));
    for(const k of paths)assert.equal(adopt(log,k),false);
    assert.equal(wishProfile(log,p.wish).source,paths[3]);
    for(const g of guardians.slice(1)){
      assert.ok(befriend(log,p.wish,g.id,skills.size+1));
      const saved=Post.read(plain(log)),party=travelling(saved);
      assert.equal(party.length,2);
      assert.equal(party[0].wish,p.wish);
      assert.equal(party[1].id,g.id);
      assert.equal(pact(saved).skill,wishSpell(p.wish,g.id));
      assert.equal(twinKey(saved),'');
      assert.equal(escort(saved),null);
      assert.deepEqual(crew(saved),[]);
      skills.add(pact(saved).skill);
    }
    for(const name of p.forms)forms.add(name);
  }
  assert.equal(skills.size,121);
  assert.equal(forms.size,33);
  assert.equal(new Set(wishkeepers.slice(1).map(p=>p.skill)).size,11);
  assert.ok(safeState(plain(log)));
});

test('three distinct illustrated forms per rescued boss, retaining each original gate crest',()=>{
  globalThis.Island=Island;
  globalThis.WorldArt=WorldArt;
  try{
    const faces=new Set();
    for(const {key,zone} of gates.values()){
      for(const level of [1,2,3]){
        const svg=portrait(previewWish(zone+1,level,key));
        assert.ok(svg.includes(WorldArt.dream(Island.gates[key],true)));
        assert.doesNotMatch(svg,/undefined|NaN/);
        faces.add(svg);
      }
    }
    assert.equal(faces.size,55*3);
  }finally{delete globalThis.Island;delete globalThis.WorldArt}
});

test('partial clears, unrelated gates, forged teams, old selections and forged stamps give no credit',()=>{
  for(const step of [0,1,2,3,5,'4',null]){
    const raw=legacy();
    raw.twins['1-2'].gate.step=step;
    const log=Post.read({...raw,wishkeepers:{1:'1-2'},partner:'w1+g1:10',outings:{...raw.outings,'play-6-3':'w1-g1','isle-w1-8':'w1'}});
    assert.equal(adopt(log,'1-2'),false);
    assert.equal(befriend(log,1,1),false);
    assert.equal(wishProfile(log,1),null);
    assert.equal(log.partner,'');
    assert.equal(log.outings['isle-w1-8'],undefined);
    assert.equal(log.outings['play-6-3'],undefined);
  }
  const raw=legacy();
  delete raw.outings['isle-g1-8'];
  assert.equal(adopt(Post.read(raw),'1-2'),false);
  const log=Post.read(legacy(undefined,{wishkeepers:{1:'1-3',2:'1-2',12:'1-2'}}));
  assert.deepEqual(plain(log.wishkeepers),{});
  for(const k of [null,[],1,'1-1','2-1','01-2','1-3','1-2-x'])assert.equal(adopt(log,k),false);
  assert.ok(adopt(log,'1-2'));
  delete log.keepers[3];
  for(const guard of [3,-1,0.1,'1',12])assert.equal(befriend(log,1,guard),false);
  for(const partner of ['w2:12','w1+g3:12','w1+w1:12','g1+w1:12','w1+g1+g2:30','w1:0','w01:5']){
    const copy=Post.read({...log,partner});
    assert.equal(copy.partner,'');
    assert.equal(wishCrew(copy),null);
  }
  assert.ok(befriend(log,1,2,100));
  for(const k of ['isle-1-1','isle-g2-7','isle-w2-6','isle-w1-12','trip-5-fake'])assert.equal(earn(log,log.partner,k),'');
  assert.equal(earn(log,'g1+g2:1','trip-5-math'),'');
  assert.equal(wishProfile(log).xp,0);
});

test('automatic evolution, shared tasks, island visits, solo travel and team changes preserve v64 progress',()=>{
  let log=Post.read(legacy());
  const before=plain(log);
  assert.ok(adopt(log,'1-2'));
  assert.ok(befriend(log,1,1,100));
  assert.equal(befriend(log,1,1,110),false);
  for(let n=1;n<=8;n++){
    const key='isle-w1-'+n;
    const notice=earn(log,log.partner,key);
    assert.equal(notice.includes('進化成'),n===3||n===8);
    assert.equal(earn(log,log.partner,key),'');
    log=Post.read(plain(log));
    const level=n>=8?3:n>=3?2:1;
    assert.equal(wishProfile(log).level,level);
    assert.equal(wishProfile(log).name,wishkeepers[1].forms[level-1]);
    assert.equal(pact(log).level,level);
    assert.equal(spirit(log,1).xp,8);
  }
  assert.ok(befriend(log,1,0,200));
  assert.equal(travelling(log).length,1);
  assert.equal(pact(log),null);
  const plan={day:5,tasks:[{slot:'review',done:{answeredAt:250}},{slot:'math',done:{answeredAt:170}}]};
  assert.equal(settle(log,plan,300).length,1);
  assert.equal(settle(log,plan,300).length,0);
  assert.ok(befriend(log,1,3,301));
  assert.ok(earn(log,log.partner,'isle-w1-1'));
  assert.equal(earn(log,log.partner,'trip-5-review'),'');
  for(const k of ['play-10-1','boss-10-2','mail-10-1','trip-11-english'])assert.ok(earn(log,log.partner,k));
  log=Post.read(plain(log));
  assert.equal(wishProfile(log).xp,21);
  assert.equal(spirit(log,3).xp,12);
  assert.equal(profile(log,1).xp,0);
  assert.equal(choose(log,0,400),true);
  assert.equal(log.partner,'');
  assert.equal(teamUp(log,1,2,500),true);
  assert.equal(earn(log,log.partner,'boss-10-2'),'');
  for(const field of ['twins','duets','semester','suit','pennant','auras','keepers'])assert.deepEqual(plain(log[field]),before[field]);
  assert.equal(gateStep(log,'1-2'),4);
  assert.equal(wishProfile(log,1).xp,21);
  assert.deepEqual(Post.inventory(log),Post.inventory(before));
});

test('two devices can each rescue a boss and share one daily receipt while retaining both island visits',()=>{
  const base=legacy(['1-2','1-3']),a=Post.read(base),b=Post.read(base);
  for(const [log,n] of [[a,1],[b,2]]){
    assert.ok(adopt(log,'1-'+(n+1)));
    assert.ok(befriend(log,n,4,400));
    assert.ok(earn(log,log.partner,'isle-w'+n+'-1'));
    assert.ok(earn(log,log.partner,'trip-42-math'));
  }
  for(const [x,y] of [[a,b],[b,a]]){
    const log=Post.read(merge(plain(Post.read(base)),plain(x),plain(y)));
    assert.ok(adopted(log,1)&&adopted(log,2));
    assert.equal(wishProfile(log,1).xp+wishProfile(log,2).xp,4);
    assert.equal(spirit(log,4).xp,3);
    assert.equal(log.partner,x.partner);
  }
});

test('each learning tool has a reachable solution across levels and transfers, including a clock crossing noon',()=>{
  for(const p of wishkeepers.slice(1)){
    for(const level of [1,2,3])for(const line of [p.sample,'','Hi','left','11:55','Ha ha ha','000','2 2 7 9','一個字','one two three','~'.repeat(300)])for(let t=0;t<6;t++){
      const q=quest({...p,level},line,t);
      assert.ok(q.path.length&&q.keys.length>=3&&q.keys.length===new Set(q.keys).size);
      for(const x of q.path)assert.ok(q.keys.includes(x)&&x!=='');
      assert.doesNotMatch(JSON.stringify(q),/undefined|NaN/);
    }
  }
  const make=(wish,text)=>quest(previewWish(wish,3),text);
  assert.deepEqual(make(7,'11:55').path,['1:10']);
  assert.deepEqual(make(6,'8 2 6 3 4').path,['8','6','4','3','2']);
  assert.deepEqual(make(10,'Up right left down').path,['↑','→','←','↓']);
  assert.equal(make(3,'20').path[0],'80');
});
