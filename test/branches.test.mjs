import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {routeEpisode,awaiting,nextPage,forks} from '../world/branches.mjs';
import {episode} from '../world/voyage.mjs';
import {merge,safeState} from '../family/merge.mjs';
import {taiwanDay} from '../school/retention.mjs';

const scripts=['state','letters','post'].map(k=>readFileSync(new URL('../world/'+k+'.js',import.meta.url),'utf8'));
const {Post,Island}=runInNewContext(scripts.join('\n')+';({Post,Island})');
const sat=taiwanDay(Date.parse('2026-12-25T16:00:00Z'));
const fresh=()=>Post.read({});
const copy=log=>Post.read(JSON.parse(JSON.stringify(log)));

test('the four forks lead to sixteen distinct endings, without altering the sequel',()=>{
  const names=new Set(),stories=new Set();
  for(let i=0;i<16;i++){
    const path=i.toString(2).padStart(4,'0').split('').map(Number);
    for(let j=0;j<28;j++){
      const e=routeEpisode(j,path);
      assert.ok(e.clue&&e.story&&e.title&&e.place);
      assert.doesNotMatch(JSON.stringify(e),/undefined|NaN/);
      assert.equal(!!e.fork,j%7===0);
      assert.equal(e.number,j+1);
    }
    const last=routeEpisode(27,path);
    assert.equal(last.ending,i+1);
    names.add(last.title);stories.add(last.story);
    assert.deepEqual(routeEpisode(28,path),episode(28));
  }
  assert.equal(names.size,16);
  assert.equal(stories.size,16);
});

test('each decision changes the next six episodes and the next guardian, preserving what came before',()=>{
  for(let stage=0;stage<4;stage++){
    const index=stage*7;
    const a=[0,0,0,0],b=a.slice();b[stage]=1;
    assert.equal(forks[stage].options.length,2);
    for(let i=0;i<=index;i++)assert.deepEqual(routeEpisode(i,a),routeEpisode(i,b));
    for(let i=index+1;i<=index+6;i++)assert.notEqual(routeEpisode(i,a).story,routeEpisode(i,b).story);
    assert.notEqual(Post.routes[stage][0],Post.routes[stage][1]);
    assert.notEqual(routeEpisode(27,a).story,routeEpisode(27,b).story);
  }
});

test('a returning reader keeps unlocked days and is prompted only for the earliest unanswered decision',()=>{
  for(let stage=0;stage<4;stage++){
    const index=stage*7,choices=Array(stage).fill(0);
    assert.equal(awaiting(index,choices),null);
    assert.equal(awaiting(index+1,choices),index);
    assert.equal(awaiting(37,choices),index);
    assert.equal(nextPage(36,choices),index);
    assert.equal(nextPage(0,choices),0);
  }
  assert.equal(nextPage(36,[0,1,0,1]),36);
  assert.equal(awaiting(37,[1,1,1,1]),null);
});

test('the selected guardian grants the matching outfit and furniture, with no duplicate Saturday or Sunday win',()=>{
  for(let variant=0;variant<16;variant++){
    let log=fresh();
    for(let i=0;i<4;i++){
      const choice=variant>>i&1,week=sat+7*i,id=Post.routes[i][choice];
      assert.ok(Post.choose(log,week-3,i,choice));
      assert.equal(Post.choose(log,week,i,1-choice),false);
      assert.equal(Post.encounter(log,week-3).id,id);
      assert.equal(Post.encounter(log,week).id,id);
      assert.equal(Post.encounter(log,week+1).id,id);
      assert.equal(Post.win(log,week,week,(id+1)%4),false);
      assert.ok(Post.win(log,week+1,week,id));
      log=copy(log);
      assert.equal(Post.win(log,week+1,week,id),false);
      assert.equal(Post.encounter(log,week).id,id);
      const owned=Post.inventory(log);
      const state=Island.restore({hat:9+id,room:{[20+id]:[52,71]}},{english:0,math:0,extra:0},owned);
      assert.equal(state.hat,9+id);
      assert.ok(state.room[20+id]);
    }
    assert.equal(Post.balance(log),0);
    assert.equal(Post.encounter(log,sat+28).id,(Post.encounter(log,sat+21).id+1)%4);
  }
});

test('v42 wins and purchases survive catch-up decisions queued during an already won weekend',()=>{
  const log=Post.read({boss:{[sat]:true},chests:{[sat]:true},owned:['h6']});
  const original=Post.weekend(sat).id;
  for(let i=0;i<4;i++){
    assert.equal(Post.departure(log,sat+1),sat+(i+1)*7);
    assert.ok(Post.choose(log,sat+1,i,1));
  }
  const saved=copy(log);
  assert.equal(Post.encounter(saved,sat+1).id,original);
  assert.ok(Post.inventory(saved).includes('f'+(20+original)));
  assert.ok(Post.inventory(saved).includes('h6'));
  assert.equal(Post.balance(saved),10);
  assert.deepEqual([...Post.path(saved)],[1,1,1,1]);
  for(let i=0;i<4;i++)assert.equal(Post.encounter(saved,sat+(i+1)*7).id,Post.routes[i][1]);
});

test('per-child choices merge with a second device earning coins, ignore broken records and respect order',()=>{
  const a=fresh(),b=fresh();
  assert.equal(Post.choose(a,sat,2,0),false);
  assert.equal(Post.choose(a,sat,0,2),false);
  assert.ok(Post.choose(a,sat,0,1));
  Post.claim(b,sat,3);
  const merged=merge(structuredClone(fresh()),structuredClone(a),structuredClone(b));
  assert.ok(safeState(merged));
  assert.deepEqual([...Post.path(copy(merged))],[1]);
  assert.equal(Post.balance(copy(merged)),30);
  assert.deepEqual([...Post.path(b)],[]);
  for(const invalid of [null,4,'-1','x:'+sat,'0:'+(sat+1),'0:01','<b>']){
    assert.deepEqual([...Post.path(Post.read({paths:{0:invalid,1:'1:'+sat}}))],[]);
  }
  assert.deepEqual([...Post.path(Post.read({paths:{0:'0:'+sat,1:'1:'+sat}}))],[0]);
});
