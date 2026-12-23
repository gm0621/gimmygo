import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {duets} from '../world/duets.mjs';
import {guardians,pactName,realmOf,thresholds} from '../world/guardians.mjs';
import {team,earn,crew,assemble,choose,profile,escort,recruited,recruit,rescue,invite,spirit,travelling,pact,bond,settle} from '../world/partners.mjs';
import {merge,safeState} from '../family/merge.mjs';

const code=['state','art','letters','post'].map(name=>readFileSync(new URL('../world/'+name+'.js',import.meta.url),'utf8')).join('\n');
const {Post,Island}=runInNewContext(code+';({Post,Island})');
const plain=value=>JSON.parse(JSON.stringify(value));
const friends=Object.fromEntries(team.slice(1).map(p=>[p.n,{step:3}]));
const clear=(step=4,n=10)=>({step:2,encore:true,vault:{step},islands:Object.fromEntries(Array.from({length:n},(_,i)=>[i+1,true]))});
const logWith=(extra={})=>Post.read({friends,partner:'2+1:50',pennant:'1-2',suit:'vault-1-2',duets:{'1-2':clear()},semester:'52',...extra});

test('every previously cleared gate is eligible without replaying it, preserving the first crest across the five routes',()=>{
  const log=logWith({duets:Object.fromEntries([...duets.keys()].map(key=>[key,clear()]))});
  assert.equal(new Set(guardians.slice(1).map(g=>g.skill)).size,11);
  assert.equal(new Set(guardians.slice(1).flatMap(g=>g.forms)).size,33);
  const combos=new Set();
  for(const g of guardians.slice(1)){
    const keys=Object.keys(log.duets).filter(key=>realmOf(key)===g.id);
    assert.equal(keys.length,5);
    assert.equal(rescue(log,g.id),keys[0]);
    assert.equal(recruited(log,g.id),false);
    assert.ok(recruit(log,keys[3]));
    for(const key of keys){
      assert.equal(Island.vaults[key].boss,g.name);
      assert.equal(recruit(log,key),false);
    }
    assert.equal(log.keepers[g.id],keys[3]);
    for(let n=1;n<=11;n++){
      assert.ok(invite(log,g.id,n,101+combos.size));
      const copy=Post.read(plain(log));
      assert.deepEqual(crew(copy),[n]);
      assert.equal(pact(copy).skill,pactName(n,g.id));
      assert.deepEqual(escort(copy),{id:g.id,ally:n});
      assert.equal(travelling(copy).length,2);
      assert.equal(bond(copy),null);
      assert.equal(spirit(copy).source,keys[3]);
      combos.add(pact(copy).skill);
    }
  }
  assert.equal(combos.size,121);
  assert.ok(safeState(plain(log)));
});

test('invalid rescue attempts, stale selections and forged receipts never create a saved partner',()=>{
  for(const story of [clear(0),clear(3),clear(4,9),undefined]){
    const log=logWith({duets:{'1-2':story},partner:'1+g1:100',keepers:{1:'1-2'},outings:{'trip-81-math':'1-g1','isle-g1-3':'g1'}});
    assert.deepEqual(plain(log.keepers),{});
    assert.equal(log.partner,'');
    assert.equal(spirit(log,1),null);
    assert.equal(recruit(log,'1-2'),false);
    assert.equal(invite(log,1,1,100),false);
    assert.equal(Object.keys(log.outings).length,0);
  }
  const log=logWith({friends:{1:friends[1],2:friends[2],3:{step:2}},keepers:{2:'1-2',12:'1-2'},partner:'1+g2:100'});
  assert.equal(log.partner,'');
  for(const k of ['1-1','2-1','01-2','1-2-x',null,undefined])assert.equal(recruit(log,k),false);
  assert.ok(recruit(log,'1-2'));
  for(const n of [3,0.2,12,-1,'1'])assert.equal(invite(log,1,n,200),false);
  assert.ok(invite(log,1,1,200));
  assert.equal(invite(log,1,1,201),false);
  for(const key of ['isle-g1-1','isle-2-1','isle-1-12','play-4-4','boss-10-12'])assert.equal(earn(log,log.partner,key),'');
  assert.equal(earn(log,'1+g1:100','trip-82-english'),'');
  assert.equal(spirit(log).xp,0);
});

test('new guardian gets stamps on previously visited islands without repeating ordinary XP, three stages persist',()=>{
  const log=logWith({outings:{'isle-1-1':1,'isle-2-1':2,'trip-20-english':'1-2'}});
  assert.ok(recruit(log,'1-2'));
  assert.equal(crew(log).length,2);
  const old=plain(log.duets),xp=profile(log,1).xp;
  assert.ok(invite(log,1,1,100));
  assert.equal(spirit(log).xp,0);
  for(let n=1;n<=8;n++){
    const msg=earn(log,log.partner,'isle-1-'+n);
    const level=thresholds.filter(x=>x<=n).length;
    assert.ok(msg.includes('經驗 +1'));
    assert.equal(msg.includes('進化成'),[3,8].includes(n));
    assert.equal(earn(log,log.partner,'isle-1-'+n),'');
    const saved=Post.read(plain(log));
    assert.equal(spirit(saved).level,level);
    assert.equal(spirit(saved).name,guardians[1].forms[level-1]);
    assert.equal(spirit(saved).islands,n);
    assert.equal(profile(saved,1).xp,xp+n-1);
  }
  assert.ok(invite(log,1,2,200));
  assert.ok(earn(log,log.partner,'isle-2-2'));
  assert.equal(spirit(log).xp,8);
  assert.ok(assemble(log,[1,2],300));
  assert.deepEqual(crew(log),[1,2]);
  assert.deepEqual(plain(log.duets),old);
  assert.equal(bond(log).total,12);
  assert.equal(log.suit,'vault-1-2');
  assert.equal(log.pennant,'1-2');
  assert.equal(log.semester,'52');
  assert.ok(Post.inventory(log).includes('f'+Island.vaults['1-2'].item));
});

test('solo guardian, regular and mixed teams share a single receipt per task and weekend',()=>{
  let log=logWith();
  recruit(log,'1-2');
  assert.ok(invite(log,1,0,200));
  assert.equal(travelling(log).length,1);
  assert.equal(pact(log),null);
  const plan={day:81,tasks:[{slot:'math',done:{answeredAt:300}},{slot:'review',done:{answeredAt:100}}]};
  assert.equal(settle(log,plan,350).length,1);
  assert.equal(settle(log,plan,350).length,0);
  assert.ok(earn(log,log.partner,'isle-g1-7'));
  assert.equal(spirit(log).level,2);
  assert.ok(invite(log,1,11,400));
  assert.equal(earn(log,log.partner,'trip-81-math'),'');
  assert.ok(earn(log,log.partner,'play-81-2'));
  assert.ok(earn(log,log.partner,'mail-81-0'));
  assert.ok(earn(log,log.partner,'boss-81-3'));
  log=Post.read(plain(log));
  assert.equal(spirit(log).xp,12);
  assert.equal(profile(log,11).xp,9);
  assert.equal(profile(log,1).xp,0);
  assert.equal(profile(log,2).xp,0);
  assert.ok(choose(log,11,500));
  assert.equal(escort(log),null);
  assert.equal(earn(log,log.partner,'boss-81-3'),'');
  assert.equal(earn(log,'11+g1:400','trip-82-english'),'');
  assert.ok(invite(log,1,0,600));
  assert.ok(choose(log,0,700));
  assert.equal(log.partner,'');
  assert.equal(spirit(log,1).xp,12);
});

test('device merge keeps two recruits and chooses only one team for simultaneous answers',()=>{
  const base=plain(logWith({duets:{'1-2':clear(),'1-3':clear()}}));
  const one=Post.read(base),two=Post.read(base);
  for(const [log,id] of [[one,1],[two,2]]){
    recruit(log,'1-'+(id+1));invite(log,id,id,100);
    earn(log,log.partner,'isle-'+id+'-1');
    earn(log,log.partner,'trip-71-review');
  }
  const final=Post.read(merge(base,plain(one),plain(two)));
  assert.ok(recruited(final,1)&&recruited(final,2));
  assert.equal(spirit(final,1).xp+spirit(final,2).xp,4);
  assert.equal(profile(final,1).xp+profile(final,2).xp,4);
  assert.equal(escort(final).id,1);
  assert.equal(Object.keys(final.outings).length,5);
});
