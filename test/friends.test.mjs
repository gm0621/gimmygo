import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {challenge,move,initial,judge} from '../world/errands.mjs';
import {board} from '../world/errand-board.mjs';
import {picnic} from '../world/picnic.mjs';
import {merge,safeState} from '../family/merge.mjs';

const script=['state','art','letters','post'].map(name=>readFileSync(new URL('../world/'+name+'.js',import.meta.url),'utf8')).join('\n');
const {Post,Island,WorldArt}=runInNewContext(script+';({Post,Island,WorldArt})');
const plain=o=>JSON.parse(JSON.stringify(o));
const lessons={english:0,math:0,extra:0};
function solve(q){
  let state=initial(q);
  const actions=q.kind==='bread'?q.answer.flatMap((count,i)=>Array(count).fill(i)):
    q.kind==='clock'?Array(((q.answer[0]-q.start+720)%720)/q.step).fill(q.step):q.answer;
  for(const key of actions){
    const old=state.slice();
    const next=move(q,state,key);
    assert.deepEqual(old,state);
    assert.notEqual(next,state,q.kind+' '+q.chapter+' '+q.grade);
    state=next;
  }
  return state;
}
test('11 distinct island games and 33 linked stories include a finale per friend',()=>{
  const kinds=new Set(),titles=new Set(),letters=new Set();
  for(let n=1;n<=11;n++){
    const story=picnic[n];
    assert.equal(story.chapters.length,3);
    letters.add(story.letter);
    story.chapters.forEach(([title,ask,reply],i)=>{
      titles.add(title);assert.ok(ask&&reply);
      kinds.add(challenge(n,i+1,1).kind);
    });
  }
  assert.equal(kinds.size,11);assert.equal(titles.size,33);assert.equal(letters.size,11);
});
test('all grade and chapter combinations have playable solutions, including remixes',()=>{
  for(let n=1;n<=11;n++)for(let k=1;k<=3;k++)for(let g=1;g<=6;g++)for(let v=0;v<8;v++){
    const q=challenge(n,k,g,v);
    assert.equal(q.island,n);assert.equal(q.grade,g);assert.equal(q.chapter,k);
    assert.ok(q.task&&q.hint&&q.cue);
    const start=initial(q);
    assert.ok(judge(q,start),'an untouched puzzle may not award a heart');
    assert.equal(move(q,start,1111),start);
    const end=solve(q);
    assert.equal(judge(q,end),'',q.kind+' '+k+' '+g+' '+v);
    for(const state of [start,end]){
      const html=board(q,state,true);
      assert.match(html,/data-move-friend/);
      assert.doesNotMatch(html+q.cue+q.hint,/undefined|NaN/);
    }
  }
});
test('identical paper tiles work in either order but a tile cannot be played twice',()=>{
  const q=challenge(9,2,1);
  assert.equal(q.word,'egg');
  const [e,g1,g2]=q.answer;
  assert.notEqual(g1,g2);
  assert.equal(judge(q,[e,g2,g1]),'');
  assert.ok(judge(q,[g1,e,g2]));
  const pair=move(q,move(q,[],e),g2);
  assert.equal(move(q,pair,g2),pair);
});
test('open-ended lantern, mixing, mirror and bakery boards accept equivalent arrangements',()=>{
  const q=challenge(10,3,1),keys=values=>values.map(v=>q.values.indexOf(v));
  assert.equal(judge(q,keys([3,4])),'');assert.equal(judge(q,keys([2,5])),'');
  assert.ok(judge(q,keys([3,5])));
  for(const n of [3,5]){
    const game=challenge(n,3,5);
    assert.equal(judge(game,[...game.answer].reverse()),'');
    assert.ok(judge(game,game.answer.slice(1)));
  }
  const b=challenge(7,1,1),full=solve(b);
  assert.equal(move(b,full,0),full);
  const less=move(b,full,-1);
  assert.ok(judge(b,move(b,less,1)));
  assert.equal(judge(b,move(b,less,0)),'');
});
test('one heart per chapter, no skips, two distinct gifts with real wardrobe and room locks',()=>{
  const log=Post.read({visits:{3:1},semester:'62',days:{20807:7},chests:{20808:true},owned:['h6']});
  const {friends,...unchanged}=plain(log),cash=Post.balance(log);
  const hats=new Set(),globes=new Set();
  for(let n=1;n<=11;n++){
    const hi=Island.friendHat+n-1,fi=Island.friendItem+n-1;
    const raw={hat:hi,room:{[fi]:[32,82]}};
    const restore=()=>Island.restore(raw,lessons,Post.inventory(Post.read(plain(log))));
    assert.equal(Post.befriend(log,n,2),false);
    assert.equal(Post.befriend(log,n,1),true);
    assert.equal(Post.befriend(log,n,1),false);
    assert.equal(Post.befriend(log,n,3),false);
    assert.equal(restore().hat,0);assert.equal(restore().room[fi],undefined);
    assert.equal(Post.befriend(log,n,2),true);
    assert.equal(restore().hat,0);assert.deepEqual(plain(restore().room[fi]),[32,82]);
    assert.equal(Post.befriend(log,n,3),true);
    assert.equal(Post.befriend(log,n,3),false);
    assert.equal(restore().hat,hi);
    hats.add(WorldArt.fruit(restore(),1));globes.add(WorldArt.furniture(fi));
  }
  assert.equal(hats.size,11);assert.equal(globes.size,11);
  for(const art of [...hats,...globes])assert.doesNotMatch(art,/undefined|NaN/);
  const {friends:done,...kept}=plain(Post.read(log));
  assert.deepEqual(kept,unchanged);assert.equal(Post.balance(log),cash);
  assert.equal(Object.keys(done).length,11);assert.equal(Post.inventory(log).length,23);
});
test('malformed or forged gift entries are discarded and family merges retain earned milestones',()=>{
  const bad=Post.read({friends:{1:{step:4},2:{step:'3'},3:2,0:{step:3},'04':{step:2},12:{step:2}},owned:['f64','h53']});
  assert.deepEqual(plain(bad.friends),{});assert.equal(Post.inventory(bad).length,0);
  for(const n of [0,-2,1.5,'3',12])assert.equal(Post.befriend(bad,n,1),false);
  const seed=plain(Post.read({visits:{1:1},friends:{1:{step:1}}}));
  const one=structuredClone(seed),two=structuredClone(seed);
  Post.befriend(one,1,2);Post.befriend(one,3,1);
  Post.befriend(two,1,2);Post.befriend(two,1,3);Post.befriend(two,7,1);
  for(const log of [merge(seed,one,two),merge(seed,two,one)]){
    assert.ok(safeState(log));
    assert.deepEqual(plain(Post.read(log).friends),{1:{step:3},3:{step:1},7:{step:1}});
    assert.deepEqual(log.visits,{1:1});
  }
});
