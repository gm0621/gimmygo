import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {dailyGames,compass,sum,equal} from '../world/play-plan.mjs';
import {merge,safeState} from '../family/merge.mjs';

const source=['state','letters','post'].map(k=>readFileSync(new URL('../world/'+k+'.js',import.meta.url),'utf8')).join('\n');
const Post=runInNewContext(source+';Post');
const plain=data=>JSON.parse(JSON.stringify(data));
const today=20809;

test('each grade has three stable, solvable hands-on rounds each day, rotating the opener',()=>{
  for(let g=1;g<=6;g++){
    for(let d=today;d<today+366;d++){
      const rounds=dailyGames(d,g);
      assert.deepEqual(rounds,dailyGames(d,g));
      assert.notEqual(rounds[0].kind,dailyGames(d+1,g)[0].kind);
      const {trail,order,cargo}=Object.fromEntries(rounds.map(q=>[q.kind,q]));
      assert.equal(trail.path.length,trail.moves.length+1);
      assert.ok(trail.moves.length>=2);
      assert.equal(new Set(trail.path).size,trail.path.length);
      for(const [i,dir] of trail.moves.entries()){
        const [,,,dx,dy]=compass[dir],from=trail.path[i],to=trail.path[i+1];
        assert.equal(from%trail.size+dx,to%trail.size);
        assert.equal(Math.floor(from/trail.size)+dy,Math.floor(to/trail.size));
        assert.ok(to>=0&&to<trail.size**2);
      }
      assert.ok(!order.voice.includes('undefined'));
      assert.equal(new Set(order.items.map(it=>it[1])).size,order.items.length);
      assert.ok(sum(order.need)<=14);
      assert.equal(order.need.filter(Boolean).length,g===1?1:2);
      assert.equal(equal(order.need,order.need.map(()=>0)),false);
      if(g===6){
        const [a,b]=order.need.filter(Boolean).sort((a,b)=>a-b);
        assert.equal(b,2*a);
      }
      let left=cargo.target,boxes=0;
      for(const w of [...cargo.weights].reverse()){
        boxes+=Math.floor(left/w);left%=w;
      }
      assert.ok(boxes>0&&boxes<=14);
      assert.equal(left,0);
    }
  }
});

test('previous saves retain their progress, coins and choices after a visit and a partial round',()=>{
  const record=Post.read({semester:'42',chests:{20808:true},days:{20807:7},paths:{0:'1:20813'}});
  const {visits,arcade,...old}=plain(record);
  const cash=Post.balance(record);
  record.visits[11]=2;
  assert.equal(Post.passRound(record,today,4,2),false);
  assert.equal(Post.passRound(record,today,4,1),true);
  const restored=Post.read(plain(record));
  assert.equal(Post.balance(restored),cash);
  assert.equal(restored.visits[11],2);
  assert.equal(restored.arcade[today][4].step,1);
  const {visits:v,arcade:a,...retained}=plain(restored);
  assert.deepEqual(retained,old);
});

test('a second grade or replay cannot earn a duplicate prize, even after merging devices',()=>{
  const base=plain(Post.read()),a=structuredClone(base),b=structuredClone(base);
  a.visits[2]=1;b.visits[8]=2;
  for(const step of [1,2,3]){
    assert.ok(Post.passRound(a,today,2,step));
    assert.ok(Post.passRound(b,today,6,step));
    if(step<3)assert.ok(Post.passRound(b,today,2,step));
  }
  const saved=merge(base,b,a);
  assert.ok(safeState(saved));
  const log=Post.read(saved);
  assert.equal(log.arcade[today][2].step,3);
  assert.equal(log.arcade[today][6].step,3);
  assert.deepEqual(plain(log.visits),{2:1,8:2});
  assert.equal(Post.playDone(log,today),true);
  assert.equal(Post.passRound(log,today,2,3),false);
  assert.equal(Post.balance(log),10);
  assert.equal(Post.playDone(log,today+1),false);
  for(const step of [1,2,3])assert.ok(Post.passRound(log,today+1,2,step));
  assert.equal(Post.balance(Post.read(log)),20);
  assert.deepEqual(plain(log.chests),{});
});

test('invalid grade, day, response and step records never count as visits or prizes',()=>{
  const log=Post.read({visits:{0:1,3:0,4:'1',12:2},arcade:{'03':{2:{step:3}},1:{0:{step:3},7:{step:3},2:{step:'3'},3:{step:4}}}});
  assert.equal(Post.balance(log),0);
  assert.deepEqual(plain(log.arcade),{});
  assert.deepEqual(plain(log.visits),{});
  for(const args of [[today,0,1],[today,7,1],[today,1,3],[-1,1,1],[today,1,0]]){
    assert.equal(Post.passRound(log,...args),false);
  }
});
