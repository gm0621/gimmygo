import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {team,choose,active,unlocked,profile,earn,settle} from '../world/partners.mjs';
import {merge,safeState} from '../family/merge.mjs';

const source=['state','art','letters','post'].map(f=>readFileSync(new URL('../world/'+f+'.js',import.meta.url),'utf8')).join('\n');
const {Post,Island}=runInNewContext(source+';({Post,Island})');
const plain=x=>JSON.parse(JSON.stringify(x));
const old={friends:{1:{step:3},5:{step:2},11:{step:3}},visits:{5:2},days:{20826:7},chests:{20826:true},semester:'32'};
const begin=()=>{
  const log=Post.read(old);
  choose(log,1,100);
  return log;
};
test('every existing three-heart character can be invited with a distinct skill and mastery title',()=>{
  const all=team.slice(1);
  assert.deepEqual(all.map(t=>t.name),plain(Island.souvenirs.map(s=>s[0])));
  for(const field of ['skill','art','title'])assert.equal(new Set(all.map(t=>t[field])).size,11);
  const log=Post.read({});
  for(const t of all){
    assert.ok(team[t.bonus]&&t.bonus!==t.n);
    for(let i=1;i<=3;i++){
      assert.equal(choose(log,t.n),false);
      assert.equal(profile(log,t.n),null);
      assert.ok(Post.befriend(log,t.n,i));
    }
    assert.ok(unlocked(log,t.n));
    assert.ok(choose(log,t.n));
    assert.equal(active(Post.read(log)),t.n);
    assert.equal(profile(log).level,1);
  }
});
test('old saves retain hearts, collections, coins, household settings and do not auto-equip',()=>{
  const log=Post.read(old);
  assert.equal(active(log),0);
  const gifts=Post.inventory(log),coins=Post.balance(log);
  for(const n of [-1,1.5,5,12,'11',null])assert.equal(choose(log,n),false);
  assert.ok(choose(log,11,123));
  assert.ok(earn(log,log.partner,'isle-11-1'));
  const saved=Post.read(plain(log));
  assert.equal(saved.partner,'11:123');
  assert.equal(profile(saved).xp,1);
  for(const key of Object.keys(old))assert.deepEqual(plain(saved[key]),old[key]);
  assert.equal(Post.balance(saved),coins);
  assert.deepEqual(Post.inventory(saved),gifts);
});
test('malformed selections and outings are ignored, including credit for locked friends or a different owner',()=>{
  for(const partner of ['5:20','11','7:0','1:-1','1:abc',{},'01:123','12:30']){
    const log=Post.read({...old,partner,outings:{'isle-1-4':11,'isle-1-12':1,'boss-12-12':1,'mail-12-3':11,
      'play-12-0':1,'trip-12-english':5,'trip-12-unknown':1,'trip-12-math':'1',xp:800}});
    assert.equal(active(log),0);
    assert.deepEqual(plain(log.outings),{});
    assert.equal(earn(log,partner,'play-12-1'),'');
  }
});
test('islands are individual, daily rewards and seasonal first wins cannot be transferred or duplicated',()=>{
  const log=begin(),first=log.partner;
  const keys=['trip-20827-english','mail-20827-0','play-20827-1','boss-20827-1','boss-20827-11'];
  for(const key of ['isle-1-11',...keys]){
    assert.ok(earn(log,first,key));
    assert.equal(earn(log,first,key),'');
  }
  assert.equal(profile(log).xp,18);
  assert.ok(choose(log,11,200));
  assert.equal(earn(log,first,'isle-1-1'),'');
  for(const key of keys)assert.equal(earn(log,log.partner,key),'');
  assert.ok(earn(log,log.partner,'isle-11-11'));
  assert.equal(profile(log).xp,1);
  assert.ok(choose(log,0));
  assert.equal(profile(log),null);
  assert.equal(earn(log,log.partner,'mail-20827-2'),'');
  assert.ok(choose(log,1,300));
  assert.equal(earn(log,first,'mail-20827-2'),'');
  assert.equal(profile(Post.read(plain(log))).xp,18);
});
test('completed activities count only after recruitment, including notebook timestamps and the next day',()=>{
  const log=begin(),plan={day:20827,tasks:[{slot:'math',done:{time:99}},{slot:'english'},{slot:'review',done:{answeredAt:250,time:120}}]};
  assert.deepEqual(settle(log,plan,150),[]);
  plan.tasks[0].done.time=110;
  plan.tasks[1].done={time:130};
  plan.tasks[2].done={mailQuiz:{answeredAt:145},time:10};
  assert.equal(settle(log,plan,150).length,3);
  assert.equal(profile(log).xp,6);
  assert.equal(settle(log,plan,155).length,0);
  choose(log,11,160);
  plan.tasks[0].done.time=180;
  assert.equal(settle(log,plan,200).length,0);
  plan.day++;
  assert.equal(settle(log,plan,200).length,1);
  assert.equal(profile(log).xp,2);
});
test('level milestones are durable and progress stays bounded past mastery',()=>{
  const log=begin();
  for(let i=0;i<30;i++){
    const p=profile(Post.read(log));
    assert.equal(p.level,i<3?1:i<8?2:i<16?3:i<26?4:5);
    assert.ok(p.percent>=0&&p.percent<=100);
    const message=earn(log,log.partner,'play-'+(20000+i)+'-1');
    assert.equal(message.includes('升到'),[3,8,16,26].includes(i+1));
  }
  assert.equal(profile(log).percent,100);
});
test('family merge retains separate travel receipts, resolving a competing claim only once',()=>{
  const base=plain(begin()),a=Post.read(base),b=Post.read(base);
  earn(a,a.partner,'trip-20827-english');
  earn(a,a.partner,'isle-1-2');
  choose(b,11,300);
  earn(b,b.partner,'trip-20827-english');
  earn(b,b.partner,'isle-11-2');
  assert.ok(safeState(plain(b)));
  for(const [x,y] of [[a,b],[b,a]]){
    const log=Post.read(merge(base,plain(x),plain(y)));
    assert.equal(active(log),11);
    assert.equal(profile(log,1).islands,1);
    assert.equal(profile(log,11).islands,1);
    assert.equal(profile(log,1).xp+profile(log,11).xp,4);
    assert.equal(Object.keys(log.outings).length,3);
  }
});
