import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {stories,runes,challenge,correct,enter,stageOf,advance} from '../world/vaults.mjs';
import {assemble,earn,wearSuit,clearedVault,bond} from '../world/partners.mjs';
import {duets} from '../world/duets.mjs';
import {merge,safeState} from '../family/merge.mjs';

const code=['state','art','letters','post'].map(name=>readFileSync(new URL('../world/'+name+'.js',import.meta.url),'utf8')).join('\n');
const {Post,Island,WorldArt}=runInNewContext(code+';({Post,Island,WorldArt})');
const plain=value=>JSON.parse(JSON.stringify(value));
const friends=Object.fromEntries(Array.from({length:11},(_,i)=>[i+1,{step:3}]));
const islands=n=>Object.fromEntries(Array.from({length:n},(_,i)=>[i+1,true]));
const start=(other={})=>Post.read({friends,partner:'2+1:101',duets:{'1-2':{step:1,islands:islands(10)}},...other});
const solve=({q,stage})=>[...q.path.slice(0,2),q.total,q.order][stage];

test('55 side stories span eleven guardians with five appearances each, unique loadouts and distinct gates',()=>{
  assert.deepEqual(new Set(stories.keys()),new Set(duets.keys()));
  for(const col of ['title','intro','end'])assert.equal(new Set([...stories.values()].map(s=>s[col])).size,55);
  const realms=Object.values(Island.vaults),looks=new Set(),gifts=new Set(),keepers=new Set();
  for(const col of ['item','gift','look'])assert.equal(new Set(realms.map(v=>v[col])).size,55);
  assert.equal(new Set(realms.map(v=>v.boss)).size,11);
  for(const v of realms){
    assert.equal(realms.filter(v2=>v2.zone===v.zone).length,5);
    assert.equal(Island.items[v.item][0],v.gift);
    assert.equal(Island.items[v.item][3],v.key);
    assert.ok(v.item>=Island.friendItem+11);
    const armor=WorldArt.fruit({hat:0,scarf:0},3,WorldArt.vaultSuit(v));
    const model=WorldArt.furniture(v.item),keeper=WorldArt.keeper(v);
    assert.doesNotMatch(armor+model+keeper,/undefined|NaN/);
    looks.add(armor);gifts.add(model);keepers.add(keeper);
  }
  for(const art of [looks,gifts,keepers])assert.equal(art.size,55);
});

test('all six grade bands and all route puzzles are solvable with the displayed tokens and energy dial',()=>{
  const paths=new Set();
  for(const key of stories.keys()){
    const maths=new Set();
    for(let grade=1;grade<=6;grade++){
      const q=challenge(key,grade);
      assert.equal(new Set(q.tiles).size,4);
      assert.deepEqual(new Set(q.tiles),new Set(q.path));
      assert.deepEqual(new Set(q.order),new Set(q.path.slice(0,3)));
      assert.ok(q.tiles.every(id=>runes[id]));
      for(const j of [0,1])assert.ok(q.prompts[j].includes(runes[q.path[j]][0]));
      assert.ok(q.prompts[3].indexOf(runes[q.order[0]][0])<q.prompts[3].indexOf(runes[q.order[1]][0]));
      assert.ok(Number.isInteger(q.total)&&q.total>0&&q.total<=30);
      assert.ok(q.hint);
      const [x,y]=(q.prompts[2].match(/\d+/g)||[]).map(Number);
      const answer=[x+y,x-y,x*y,x/y,x*3/4,x*y/100][grade-1];
      assert.equal(q.total,answer);
      maths.add(q.prompts[2]);paths.add(q.path.join('-'));
      for(let stage=0;stage<4;stage++)assert.ok(correct(q,stage,solve({q,stage})));
      assert.equal(correct(q,3,[...q.order].reverse()),false);
    }
    assert.equal(maths.size,6);
  }
  assert.equal(paths.size,55);
});

test('max-level gate is independent of the previous flag. Trial, stale and invalid entries cannot save',()=>{
  const log=start({duets:{'1-2':{step:2,encore:true,islands:islands(9)}}});
  assert.equal(enter(log,'1-2',1),undefined);
  const trial=enter(log,'1-2',1,true),before=JSON.stringify(log);
  assert.ok(trial.trial);
  assert.equal(advance(log,trial,solve(trial)),false);
  assert.equal(JSON.stringify(log),before);
  assert.ok(earn(log,log.partner,'isle-2-10'));
  const run=enter(log,'1-2',1);
  assert.ok(run);
  assert.equal(advance(log,{...run,stage:3},run.q.order),false);
  assert.equal(advance(log,run,run.q.path[1]),false);
  assert.equal(stageOf(log,'1-2'),0);
  assert.ok(assemble(log,[2,3],202));
  assert.equal(enter(log,'1-2',1),undefined);
  assert.equal(advance(log,run,solve(run)),false);
  assert.ok(assemble(log,[1,2],303));
  assert.equal(advance(log,run,solve(run)),false);
  assert.equal(enter(log,'2-1',1,true),undefined);
  assert.equal(enter(log,'1-2',0,true),undefined);
  assert.equal(enter(log,'1-2',7,true),undefined);
  const noFlag=start();
  assert.equal(bond(noFlag).ready,false);
  assert.ok(enter(noFlag,'1-2',1));
});

test('all 55 checkpoints restore, replay without re-awarding and keep furniture placements, flags and wardrobe',()=>{
  let log=start({partner:'',duets:{},chests:{20701:true},semester:'52'});
  let i=0;
  const room={1:[37,80]};
  for(const [key,t] of duets){
    const v=Island.vaults[key];
    assert.ok(assemble(log,t.ids,500+i++));
    log.duets[key]={step:2,islands:islands(10),encore:true};
    for(let step=0;step<4;step++){
      const run=enter(log,key,5);
      assert.equal(run.stage,step);
      assert.equal(wearSuit(log,'vault-'+key),false);
      assert.equal(Post.inventory(log).includes('f'+v.item),false);
      assert.ok(advance(log,run,solve(run)));
      assert.equal(advance(log,run,solve(run)),false);
      log=Post.read(plain(log));
    }
    assert.ok(clearedVault(log,key));
    assert.ok(wearSuit(log,'vault-'+key));
    log=Post.read(plain(log));
    assert.equal(log.suit,'vault-'+key);
    assert.ok(bond(log).won);
    assert.equal(Post.inventory(log).filter(x=>x==='f'+v.item).length,1);
    room[v.item]=[36,77];
    const replay=enter(log,key,5);
    assert.ok(replay.replay);
    assert.equal(advance(log,replay,solve(replay)),false);
  }
  assert.ok(wearSuit(log,'1-2'));
  assert.ok(wearSuit(log,''));
  assert.ok(log.chests[20701]);
  assert.equal(log.semester,'52');
  const lessons={english:0,math:0,extra:0};
  assert.deepEqual(plain(Island.restore({room},lessons,Post.inventory(log)).room),room);
  assert.deepEqual(plain(Island.restore({room},lessons,[]).room),{1:room[1]});
  assert.ok(safeState(plain(log)));
});

test('device merge keeps highest checkpoint and independent prizes, never crediting another pair',()=>{
  const base=plain(start({duets:{'1-2':{step:2,islands:islands(10)},'3-5':{step:1,islands:islands(11)}}}));
  const left=Post.read(base),right=Post.read(base);
  const pass=(log,key)=>{
    const run=enter(log,key,3);
    assert.ok(advance(log,run,solve(run)));
  };
  for(let i=0;i<3;i++)pass(left,'1-2');
  pass(right,'1-2');
  assert.ok(assemble(right,[5,3],202));
  for(let i=0;i<4;i++)pass(right,'3-5');
  const combined=Post.read(merge(base,plain(right),plain(left)));
  assert.equal(stageOf(combined,'1-2'),3);
  assert.equal(stageOf(combined,'3-5'),4);
  assert.equal(stageOf(combined,'1-3'),-1);
  assert.equal(combined.duets['1-2'].step,2);
  assert.equal(combined.duets['3-5'].step,1);
});

test('invalid checkpoints or insufficient shared activity cannot restore rewards. Boss and mail credits count',()=>{
  for(const [visits,step] of [[9,4],[10,5],[10,'4'],[10,-1]]){
    const log=start({suit:'vault-1-2',duets:{'1-2':{step:2,islands:islands(visits),vault:{step}}}});
    assert.equal(log.suit,'');
    assert.equal(log.duets['1-2'].vault,undefined);
    assert.ok(!Post.inventory(log).includes('f'+Island.vaults['1-2'].item));
  }
  const saved=start({suit:'vault-1-2',duets:{'1-2':{step:1,vault:{step:4}}},
    outings:{'boss-20111-1':'1-2','mail-20111-2':'1-2','trip-20111-english':'1-2'}});
  assert.equal(saved.suit,'vault-1-2');
  assert.ok(clearedVault(saved,'1-2'));
});
