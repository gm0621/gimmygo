import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {crew,active,assemble,pairKey,choose,profile,finishDuo,displayFlag,earn,settle,team} from '../world/partners.mjs';
import {duets} from '../world/duets.mjs';
import {relay} from '../world/aid.mjs';
import {merge,safeState} from '../family/merge.mjs';

const source=['state','art','letters','post'].map(f=>readFileSync(new URL('../world/'+f+'.js',import.meta.url),'utf8')).join('\n');
const Post=runInNewContext(source+';Post');
const plain=x=>JSON.parse(JSON.stringify(x));
const friends=Object.fromEntries(team.slice(1).map(t=>[t.n,{step:3}]));
const start=()=>Post.read({friends,partner:'1:80',outings:{'isle-1-1':1,'trip-20809-math':1},chests:{20808:true},semester:'52'});
test('all 55 unordered pairs have their own skill, relay, challenge, ending and persistent flag',()=>{
  assert.equal(duets.size,55);
  for(const value of [t=>t.title,t=>t.skill,t=>t.ending,t=>t.intro,t=>t.ask,relay])
    assert.equal(new Set([...duets.values()].map(value)).size,55);
  let log=start();
  for(let a=1;a<=10;a++)for(let b=a+1;b<=11;b++){
    const key=pairKey([b,a]),tale=duets.get(key);
    assert.deepEqual(tale.ids,[a,b]);
    assert.equal(new Set(tale.choices).size,3);
    assert.ok(tale.choices.includes(tale.answer)&&tale.hint);
    assert.ok(assemble(log,[b,a],100+tale.number));
    assert.equal(active(log),b);
    assert.equal(assemble(log,[a,b],300),false);
    assert.equal(finishDuo(log,log.partner,key),false);
    assert.ok(earn(log,log.partner,`isle-${b}-1`).includes('合體故事解鎖'));
    assert.equal(displayFlag(log,key),false);
    assert.ok(finishDuo(log,log.partner,key));
    assert.equal(finishDuo(log,log.partner,key),false);
    assert.ok(displayFlag(log,key));
    log=Post.read(plain(log));
    assert.equal(log.pennant,key);
    assert.deepEqual(crew(log),[b,a]);
  }
  assert.equal(Object.keys(log.duets).length,55);
  assert.ok(safeState(plain(log)));
  assert.equal(profile(log,1).xp,3);
  assert.equal(profile(log,11).xp,1);
});
test('old single saves, equipment and individual stamps survive joining and resting',()=>{
  const log=start(),prior=Post.inventory(log),coins=Post.balance(log);
  assert.deepEqual(crew(log),[1]);
  assert.ok(assemble(log,[1,2],100));
  const first=log.partner;
  const reward=earn(log,first,'isle-1-1');
  assert.ok(!reward.includes(team[1].name)&&reward.includes(team[2].name));
  assert.equal(profile(log,1).xp,3);
  assert.equal(profile(log,2).islands,1);
  assert.equal(earn(log,first,'isle-1-1'),'');
  assert.ok(choose(log,2,110));
  assert.equal(finishDuo(log,first,'1-2'),false);
  assert.equal(earn(log,first,'play-20809-3'),'');
  assert.ok(assemble(log,[2,1],120));
  assert.equal(finishDuo(log,first,'1-2'),false);
  assert.ok(finishDuo(log,log.partner,'1-2'));
  assert.ok(displayFlag(log,'1-2'));
  assert.ok(choose(log,0));
  const saved=Post.read(plain(log));
  assert.deepEqual(crew(saved),[]);
  assert.equal(saved.pennant,'1-2');
  assert.ok(displayFlag(saved,''));
  assert.equal(saved.duets['1-2'].step,2);
  assert.deepEqual(Post.inventory(saved),prior);
  assert.equal(Post.balance(saved),coins);
  assert.equal(saved.semester,'52');
});
test('same team earns the full daily and Boss reward per member from one receipt',()=>{
  const log=start();
  assemble(log,[10,2],100);
  const picks=log.partner;
  const plan={day:20809,tasks:[{slot:'english',done:{time:99}},{slot:'math',done:{time:120}},{slot:'review',done:{answeredAt:130}}]};
  assert.equal(settle(log,plan,160).length,1);
  assert.equal(settle(log,plan,160).length,0);
  for(const key of ['play-20809-1','mail-20809-2','boss-20827-11']){
    assert.ok(earn(log,picks,key));
    assert.equal(earn(log,picks,key),'');
  }
  assert.equal(log.outings['boss-20827-11'],'2-10');
  assert.equal(log.duets['2-10'].step,1);
  const saved=Post.read(log);
  for(const n of [2,10]){
    assert.equal(profile(saved,n).xp,11);
    assert.equal(profile(saved,n).level,3);
  }
  assert.equal(profile(saved,1).xp,3);
  assemble(saved,[1,10],200);
  assert.equal(earn(saved,saved.partner,'boss-20827-11'),'');
  assert.equal(saved.duets['1-10'],undefined);
});
test('locked, repeated, oversized and stale selections cannot unlock a story or display a prize',()=>{
  const log=start();log.friends[4]={step:2};
  for(const ids of [[1,4],[1,1],[1,2,3],[3,12],[3,'5'],[0,1],[9,NaN],null])assert.equal(assemble(log,ids),false);
  for(const partner of ['1+1:100','1+4:100','2+3+4:100','3+12:100','0+1:100','2+3:0','2+3:broken']){
    const bad=Post.read({...plain(log),partner,duets:{'4-8':{step:2},'2-2':{step:2},'2-10':{step:3},'10-2':{step:2}},
      pennant:'4-8',outings:{'trip-20809-english':'4-8','isle-1-1':'1-2','boss-20827-4':'3-1'}});
    assert.deepEqual(crew(bad),[]);
    assert.deepEqual(plain(bad.duets),{});
    assert.equal(bad.pennant,'');
    assert.deepEqual(plain(bad.outings),{});
    assert.equal(displayFlag(bad,'4-8'),false);
  }
  assemble(log,[2,3],100);
  for(const key of ['play-123-4','isle-1-3','isle-2-0','trip-4-any','boss-20827-12'])assert.equal(earn(log,log.partner,key),'');
  assert.equal(log.duets['2-3'],undefined);
});
test('device reconciliation preserves unlocked stories, distinct prizes and one team per daily receipt',()=>{
  const base=plain(start()),left=Post.read(base),right=Post.read(base);
  for(const [log,ids] of [[left,[2,3]],[right,[8,11]]]){
    assemble(log,ids,200);
    earn(log,log.partner,'play-20809-1');
    assert.ok(finishDuo(log,log.partner,pairKey(ids)));
    assert.ok(displayFlag(log,pairKey(ids)));
  }
  const final=Post.read(merge(base,plain(left),plain(right)));
  assert.equal(final.duets['2-3'].step,2);
  assert.equal(final.duets['8-11'].step,2);
  assert.equal(final.pennant,'2-3');
  assert.equal([2,3,8,11].reduce((sum,n)=>sum+profile(final,n).xp,0),2);
  assert.equal(Object.keys(final.outings).length,3);
});
