import {test} from 'node:test';
import assert from 'node:assert/strict';
import {beachParty,sceneFor,crewHint} from '../world/landing.mjs';
import {team,choose,assemble,tame,followCosmic,linkStars,earn} from '../world/partners.mjs';
import {routeEpisode} from '../world/branches.mjs';
import {Post,legacy,keepers,plain} from './wish-fixture.mjs';

const friends=Object.fromEntries(team.slice(1).map(p=>[p.n,{step:3}]));
const first={season:1,episode:routeEpisode(0,[]),unlocked:false};
const playing={next:{slot:'english'}},complete={next:null};

test('visiting island friends rotate by season without joining the team or receiving XP',()=>{
  const log=Post.read({}),before=plain(log);
  for(let i=1;i<=11;i++){
    const rows=beachParty(log,i);
    assert.ok(rows.every(r=>r.visiting));
    assert.deepEqual(rows.map(r=>r.member.n),[i,1+i%11]);
  }
  assert.deepEqual(plain(log),before);
});

test('a single friend is never duplicated and two friends retain order and progress',()=>{
  const log=Post.read({friends});
  assert.ok(choose(log,1,100));
  assert.ok(earn(log,log.partner,'trip-22400-math'));
  const rows=beachParty(log,1);
  assert.deepEqual(rows.map(r=>[r.member.n,r.visiting]),[[1,false],[2,true]]);
  assert.equal(rows[0].member.xp,2);
  assert.ok(assemble(log,[11,1],200));
  const before=plain(log);
  assert.deepEqual(beachParty(log,4).map(r=>r.member.n),[11,1]);
  assert.deepEqual(plain(log),before);
});

test('the landing reflects the earned forms of a cosmic and wish pair with the same index',()=>{
  const log=Post.read(legacy(Object.values(keepers),{wishkeepers:{...keepers}}));
  assert.ok(linkStars(log,1,2,100));
  for(let i=1;i<=8;i++)earn(log,log.partner,'isle-w1-'+i);
  log.starPairs['1-2'].galaxy={step:4};
  assert.match(crewHint(log,2),/可收服星河守護者/);
  assert.ok(tame(log,'1-2')&&followCosmic(log,1,1,200));
  assert.doesNotMatch(crewHint(log,2),/星河守護者/);
  for(let i=1;i<=8;i++)earn(log,log.partner,'isle-c1-'+i);
  const rows=beachParty(Post.read(plain(log)),1);
  assert.ok(rows.every(r=>!r.visiting));
  assert.equal(rows[0].member.name,'銀河領航鯨');
  assert.equal(rows[1].member.wish,1);
  assert.equal(rows[1].member.level,3);
});

test('reader and landing use the same branch, including a pending decision and a hidden ending',()=>{
  const a=sceneFor({...first,episode:routeEpisode(1,[0])},playing,false);
  const b=sceneFor({...first,episode:routeEpisode(1,[1])},playing,false);
  assert.notEqual(a.title,b.title);
  assert.match(b.route,/第 2 話/);
  const fork=sceneFor({...first,choosing:true,teaser:'交給你選路線'},complete,true);
  assert.equal(fork.action,'選擇路線');
  assert.equal(fork.line,'交給你選路線');
  const episode=routeEpisode(27,[1,1,1,1]);
  const locked=sceneFor({...first,episode},playing,false);
  assert.equal(locked.title,'你的專屬結局');
  const unlocked=sceneFor({...first,episode,unlocked:true},complete,true);
  assert.equal(unlocked.title,episode.title);
  assert.equal(sceneFor({...first,episode:routeEpisode(28,[])},playing,false).route,'星海郵差 · 第 1 封');
});

test('only replace the action with reading after all three tasks and the daily chest',()=>{
  for(const claimed of [true,false]){
    for(const plan of [playing,complete]){
      assert.equal(sceneFor(first,plan,claimed).finished,plan===complete&&claimed);
    }
  }
});
