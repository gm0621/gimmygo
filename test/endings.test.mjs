import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {begin,codes,collect,collection,decide,decode,digits,encode,hint,limit,number,reachable,suggest} from '../world/endings.mjs';
import {routeEpisode} from '../world/branches.mjs';
import {merge,safeState} from '../family/merge.mjs';

const source=['state','letters','post'].map(k=>readFileSync(new URL('../world/'+k+'.js',import.meta.url),'utf8')).join('\n');
const Post=runInNewContext(source+';Post');
const copy=log=>Post.read(structuredClone(log));
function original(bits='0000'){
  const log=Post.read({chests:{20813:true},owned:['h6'],days:{20813:7},grade:4,semester:'42'});
  for(let i=0;i<bits.length;i++)Post.choose(log,20813+7*i,i,+bits[i]);
  Post.win(log,20813,20813);
  return log;
}
const snapshot=log=>{
  const {replay,endings,...unchanged}=log;
  return structuredClone(unchanged);
};
function finish(log,source,target,stage){
  const main=Post.path(log).join('');
  let r=begin(source,stage,target);
  assert.equal(r.bits,target.slice(0,stage));
  for(let i=stage;i<4;i++){
    r=decide(r,+target[i]);
    assert.ok(r);
    if(i<3)r.page=limit(r,main,28);
    log.replay=encode(r);
    const restored=decode(copy(log).replay);
    assert.deepEqual(restored,r);
    assert.ok(reachable(restored,main,28,collection(log,main,28)));
  }
  assert.equal(r.bits,target);
  assert.ok(collect(log,r,main,28));
  assert.equal(log.replay,'');
}

test('old readers get their correct primary stamp with no repeat lessons, no early ending or duplicate',()=>{
  for(const bits of codes){
    const old=original(bits);
    assert.equal(Post.path(old).join(''),bits);
    assert.equal(collection(old,bits,27).size,0);
    assert.deepEqual([...collection(old,bits,28)],[bits]);
    assert.equal(routeEpisode(27,digits(bits)).ending,number(bits));
    assert.equal(collection({...old,endings:{[bits]:true}},bits,100).size,1);
  }
  assert.equal(collection(original('101'),'101',28).size,0);
});
test('suggested forks can collect all sixteen starting from any of the sixteen original stories',()=>{
  for(const main of codes){
    const log=original(main),saved=snapshot(log),balance=Post.balance(log),inventory=Post.inventory(log);
    for(let i=1;i<=15;i++){
      const owned=collection(log,main,28),tip=suggest(owned);
      assert.equal(owned.size,i);
      assert.ok(owned.has(tip.source)&&!owned.has(tip.target));
      assert.equal(tip.source.slice(0,tip.stage),tip.target.slice(0,tip.stage));
      assert.notEqual(tip.source[tip.stage],tip.target[tip.stage]);
      finish(log,tip.source,tip.target,tip.stage);
      assert.ok(safeState(structuredClone(log)));
    }
    const restored=copy(log);
    assert.equal(collection(restored,main,28).size,16);
    assert.equal(suggest(collection(restored,main,28)),null);
    assert.deepEqual(snapshot(restored),saved);
    assert.equal(Post.balance(restored),balance);
    assert.deepEqual(Post.inventory(restored),inventory);
  }
});
test('a duplicate replay can be read again but is worth no coins or additional stamps',()=>{
  const log=original(),start=snapshot(log);
  const r=decide(begin('0000',3),0);
  for(let i=0;i<3;i++)assert.ok(collect(log,r,'0000',28));
  assert.equal(collection(copy(log),'0000',28).size,1);
  assert.deepEqual(snapshot(log),start);
});
test('all four restart points retain the prefix, never reveal locked days and resume as main advances',()=>{
  const full='1010';
  for(let i=0;i<4;i++){
    const partial=full.slice(0,i+1),day=i*7+1;
    const initial=begin(partial,i);
    assert.equal(initial.bits,full.slice(0,i));
    const r=decide(initial,1-Number(full[i]));
    assert.equal(limit(r,partial,day),day-1);
    assert.ok(reachable(r,partial,day,new Set()));
    assert.ok(!reachable(r,partial,day-1,new Set()));
    assert.ok(!reachable({...r,page:day},partial,day,new Set()));
    assert.ok(reachable({...r,page:day},full,28,new Set()));
    assert.equal(limit(r,full,28),Math.min(day+6,27));
    assert.equal(collect(original(partial),r,partial,day),false);
  }
  assert.equal(limit(decide(begin('1',0),0),'1',28),6);
});
test('broken bookmarks and out-of-order choices cannot reveal a missing ending',()=>{
  for(const bad of ['',null,'1111:0:0:28:','1111:0::7:','1000:2:01:14:','0:2:00:14:','<bad>','0000:1:0:7:1111']){
    assert.equal(decode(bad),null);
  }
  assert.equal(begin('0',1),null);
  assert.equal(decide(begin('0',0),2),null);
  assert.equal(hint(new Set(),'0000'),null);
  const bad=Post.read({replay:'<script>',endings:{wrong:true,'0010':false,'1100':1}});
  assert.equal(bad.replay,'');
  assert.equal(collection(bad,'',0).size,0);
  assert.equal(collect(bad,begin('1111',3),'0000',28),false);
});
test('concurrent devices merge independent endings and keep a single valid bookmark per child',()=>{
  const base=original(),a=copy(base),b=copy(base);
  finish(a,'0000','0001',3);
  finish(b,'0000','1001',0);
  a.replay=encode(begin('0001',2));b.replay=encode(begin('1001',1));
  const both=copy(merge(structuredClone(base),structuredClone(a),structuredClone(b)));
  const found=collection(both,'0000',28);
  assert.deepEqual([...found],['0000','0001','1001']);
  assert.ok(reachable(decode(both.replay),'0000',28,found));
  assert.equal(collection(base,'0000',28).size,1);
});
