import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {codes,suggest,begin,decide,limit} from '../world/endings.mjs';
import {railEpisode} from '../world/railway.mjs';
import {lineEpisode,station,keeperId,switches,endingName,pending,lastPage} from '../world/rail-forks.mjs';
import {discovered,resumePass,savePass,stampMain} from '../world/rail-pass.mjs';
import {merge,safeState} from '../family/merge.mjs';

const src=['state','letters','post'].map(k=>readFileSync(new URL('../world/'+k+'.js',import.meta.url),'utf8')).join('\n');
const Post=runInNewContext(src+';Post');
const sat=20827,origin='1011';
const old=()=>Post.read({owned:['h6'],chests:{20812:true},paths:{0:'1:20792',1:'0:20799',2:'1:20806',3:'1:20813'},
  boss:{20813:'g0'},rail:{20820:'g4'},endings:{'1011':true,'1110':true},replay:'1011:1:1:7:'});
const load=log=>Post.read(structuredClone(log));
const chooseAll=(log,bits,day=sat)=>{
  for(let k=0;k<bits.length;k++)assert.ok(Post.chooseRail(log,day,56,k,+bits[k]));
};
const preserved=log=>{
  const {railReplay,railEndings,...keep}=structuredClone(log);
  return keep;
};

test('all 256 combinations preserve the old ticket and produce 16 distinct new endings',()=>{
  const complete=new Set();
  assert.equal(new Set(codes.map(endingName)).size,16);
  for(const ticket of codes)for(const path of codes){
    const pages=Array.from({length:28},(_,i)=>lineEpisode(i,ticket,path));
    for(const [i,e] of pages.entries()){
      assert.ok(e.title&&e.clue&&e.story);
      assert.doesNotMatch(JSON.stringify(e),/undefined|NaN/);
      assert.equal(!!e.fork,i%7===0);
      assert.equal(!!e.arrival,i===27);
      if([0,3,8,10,17,23,27].includes(i))assert.ok(e.story.includes(railEpisode(i,ticket).story));
    }
    assert.equal(pages[27].arrival.name,endingName(path));
    complete.add(pages[27].arrival.story+pages[27].story);
  }
  assert.equal(complete.size,256);
});
test('every fork changes six pages and the matching guardian without rewriting earlier chapters',()=>{
  for(let k=0;k<4;k++){
    const a='0000',b=codes[8>>k],i=station(k);
    assert.equal(switches[k].options.length,2);
    assert.notEqual(keeperId(k,0),keeperId(k,1));
    for(let j=0;j<=i;j++)assert.deepEqual(lineEpisode(j,origin,a),lineEpisode(j,origin,b));
    for(let j=i+1;j<=i+6;j++){
      const x=lineEpisode(j,origin,a),y=lineEpisode(j,origin,b);
      assert.equal(x.arc,Post.railBoss(k,0));
      assert.equal(y.arc,Post.railBoss(k,1));
      assert.notEqual(x.arrival?.story||x.story,y.arrival?.story||y.story);
    }
  }
});
test('old days unlock in order, including a returning reader who already passed day 56',()=>{
  const log=old();
  for(let k=0;k<4;k++){
    const main=Post.railPath(log);
    assert.equal(pending(station(k),main),null);
    assert.equal(pending(28,main),station(k));
    assert.equal(lastPage(28,main),station(k));
    assert.equal(Post.chooseRail(log,sat,28+station(k),k,1),false);
    assert.equal(Post.chooseRail(log,sat,56,k+1,1),false);
    assert.ok(Post.chooseRail(log,sat,29+station(k),k,1));
    assert.equal(Post.chooseRail(log,sat,56,k,0),false);
  }
  assert.equal(pending(28,Post.railPath(log)),null);
  assert.equal(stampMain(log,'1111',27,[origin],origin),false);
  assert.equal(discovered(log,'1111',28).size,0);
  assert.ok(stampMain(log,'1111',28,[origin],origin));
  assert.equal(discovered(log,'1111',28).size,1);
  assert.equal(Post.chooseRail(Post.read({}),sat,56,0,0),false);
});
test('missed weekends keep their order, with no replacement of won dates, even for repeated guardians',()=>{
  for(const bits of codes){
    let log=old();
    assert.ok(Post.ride(log,sat,sat,5,28));
    chooseAll(log,bits,sat+1);
    assert.equal(Post.train(log,sat+1,56).id,5);
    assert.equal(Post.ride(log,sat+1,sat,4,56),false);
    for(let k=0;k<4;k++){
      const next=sat+14*(k+1),id=keeperId(k,bits[k]);
      assert.equal(Post.train(log,next-7,56).id,id);
      assert.equal(Post.train(log,next,56).stage,k);
      assert.equal(Post.ride(log,next,next,id===4?5:4,56),false);
      assert.ok(Post.ride(log,next+1,next,id,56));
      log=load(log);
      assert.equal(Post.train(log,next,56).id,id);
      assert.equal(Post.ride(log,next+1,next,id,56),false);
      assert.ok(Post.inventory(log).includes('h'+(9+id)));
      assert.ok(Post.inventory(log).includes('f'+(20+id)));
    }
    assert.equal(log.rail[sat],'g5');
    assert.equal(Post.balance(log),Post.balance(old()));
  }
});
test('all starting routes can collect every rail ticket from a shared prefix with an independent bookmark',()=>{
  for(const main of codes){
    const log=old();chooseAll(log,main);
    const saved=preserved(log);
    assert.ok(stampMain(log,main,28,[origin],origin));
    for(let n=1;n<16;n++){
      const found=discovered(log,main,28),tip=suggest(found);
      assert.equal(found.size,n);
      let run=begin(tip.source,tip.stage,tip.target);
      assert.equal(run.bits,tip.target.slice(0,tip.stage));
      for(let k=tip.stage;k<4;k++){
        run=decide(run,+tip.target[k]);
        if(k<3)run.page=limit(run,main,28);
        assert.ok(savePass(log,main,28,[origin],log.railReplay,origin,run));
        const restored=resumePass(load(log),main,28,[origin]);
        assert.deepEqual(restored,{origin,run});
      }
      assert.ok(savePass(log,main,28,[origin],log.railReplay,origin,run,true));
      assert.equal(log.railReplay,'');
      assert.equal(log.railEndings[tip.target],origin);
    }
    assert.equal(discovered(load(log),main,28).size,16);
    assert.equal(suggest(discovered(log,main,28)),null);
    assert.deepEqual(preserved(log),saved);
    assert.ok(safeState(structuredClone(log)));
  }
});
test('partial replay pauses until the main story catches up, rejecting stale saves and invalid tickets',()=>{
  const log=old();chooseAll(log,'1');
  const r=decide(begin('1',0),0);
  assert.equal(limit(r,'1',1),0);
  assert.ok(savePass(log,'1',1,[origin],'',origin,r));
  const token=log.railReplay;
  assert.equal(savePass(log,'1',1,[origin],'',origin,r),false);
  assert.equal(savePass(log,'1',1,[origin],token,origin,{...r,page:1}),false);
  assert.equal(savePass(log,'1',1,[origin],token,'1111',r),false);
  assert.equal(savePass(log,'1',1,[origin],token,origin,r,true),false);
  assert.equal(resumePass(log,'1',1,['1111']),null);
  assert.ok(Post.chooseRail(log,sat,36,1,1));
  assert.ok(resumePass(log,'11',8,[origin]));
  assert.equal(limit(r,'11',8),7);
  const invalid=Post.read({railPaths:{0:'2:'+sat},railEndings:{a:origin,'0000':'x'},railReplay:'invalid'});
  assert.equal(Post.railPath(invalid),'');
  assert.equal(Object.keys(invalid.railEndings).length,0);
  assert.equal(invalid.railReplay,'');
});
test('sync merges independently earned tickets without changing earlier ones or the first season replay',()=>{
  const base=old();chooseAll(base,'0000');stampMain(base,'0000',28,[origin],origin);
  const a=load(base),b=load(base);
  const finish=(log,bits,k)=>{
    let run=begin('0000',k);
    for(let j=k;j<4;j++){
      run=decide(run,+bits[j]);if(j<3)run.page=(j+1)*7;
    }
    assert.ok(savePass(log,'0000',28,[origin],'',origin,run,true));
  };
  finish(a,'0001',3);finish(b,'0010',2);
  const combined=load(merge(structuredClone(base),structuredClone(a),structuredClone(b)));
  assert.equal(discovered(combined,'0000',28).size,3);
  assert.equal(combined.replay,base.replay);
  assert.ok(stampMain(combined,'0000',28,['1110'],'1110'));
  assert.equal(combined.railEndings['0000'],origin);
});
