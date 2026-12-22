import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {codes,begin,decide,limit,suggest} from '../world/endings.mjs';
import {lineEpisode,endingName,keeperId,keepers,switches} from '../world/sky.mjs';
import {createPass} from '../world/rail-pass.mjs';
import {trial} from '../world/trial.mjs';
import {seascape,cameo} from '../world/seascape.mjs';
import {merge,safeState} from '../family/merge.mjs';

const src=['state','letters','post','art'].map(k=>readFileSync(new URL('../world/'+k+'.js',import.meta.url),'utf8')).join('\n');
const {Post,WorldArt,Island}=runInNewContext(src+';({Post,WorldArt,Island})');
const {discovered,stampMain,savePass,resumePass}=createPass('sky');
const sat=20827,origin='10110000',other='01001111',tickets=[origin,other];
const paths=bits=>Object.fromEntries([...bits].map((b,i)=>[i,b+':'+(20750+7*i)]));
const previous=()=>Post.read({grade:5,owned:['h6'],days:{20813:7},chests:{20813:true},
  paths:paths('1011'),endings:{'1011':true,'0100':true},boss:{20813:'g0'},replay:'1011:1:1:7:',
  railPaths:paths('0000'),railEndings:{'0000':'1011','1111':'0100'},rail:{20820:'g7'},railReplay:'1011:0000:3:000:21:'});
const reload=log=>Post.read(structuredClone(log));

test('256 pairs of memories and 16 finales give 4096 combinations with distinct returns',()=>{
  const openings=new Set(),returns=new Set();
  assert.equal(new Set(codes.map(endingName)).size,16);
  for(const sea of codes)for(const train of codes){
    const pair=sea+train;
    openings.add(lineEpisode(0,pair,'').clue);
    for(const bits of codes){
      const last=lineEpisode(27,pair,bits);
      assert.equal(last.arrival.name,endingName(bits));
      returns.add(last.arrival.story+last.story);
    }
  }
  assert.equal(openings.size,256);
  assert.equal(new Set(codes.map(c=>lineEpisode(12,'0000'+c,'0000').story)).size,16);
  assert.equal(new Set(codes.map(c=>lineEpisode(19,c+'0000','0000').story)).size,16);
  assert.equal(returns.size,4096);
  for(const bits of codes)for(let i=0;i<28;i++){
    const e=lineEpisode(i,origin,bits);
    assert.ok(e.title&&e.clue&&e.story&&e.item);
    assert.doesNotMatch(JSON.stringify(e),/undefined|NaN/);
    assert.equal(!!e.fork,i%7===0);
    assert.equal(!!e.arrival,i===27);
    assert.equal(e.arc,keeperId(e.stage,bits[e.stage]));
  }
  assert.equal(lineEpisode(0,'0000',''),null);
  assert.equal(lineEpisode(28,origin,'0000'),null);
  assert.equal(lineEpisode(0,origin,'bad'),null);
});

test('all eight inherited decisions change actions and outcomes, and every new branch changes its guardian and six pages',()=>{
  for(let k=0;k<4;k++){
    assert.equal(switches[k].options.length,2);
    const i=k*7,b=codes[8>>k];
    for(const [pair,offset] of [[b+'0000',2],['0000'+b,4]]){
      const a=lineEpisode(i+offset,'00000000','0000'),c=lineEpisode(i+offset,pair,'0000');
      assert.notEqual(a.action,c.action);
      assert.notEqual(a.story,c.story);
    }
    for(let j=i+1;j<=i+6;j++){
      const x=lineEpisode(j,origin,'0000'),y=lineEpisode(j,origin,b);
      assert.notEqual(x.arc,y.arc);
      assert.notEqual(x.arrival?.story||x.story,y.arrival?.story||y.story);
    }
  }
});

test('requires the second main ticket, then one choice per unlocked week, with independent receipts even if weekends are missed',()=>{
  const locked=previous();
  assert.ok(Post.canSky(locked,56));
  assert.equal(Post.canSky(locked,55),false);
  delete locked.railEndings['0000'];
  assert.equal(Post.canSky(locked,84),false);
  assert.equal(Post.chooseRail(locked,sat,84,0,1,'sky'),false);
  assert.equal(Post.ride(locked,sat,sat,8,84,'sky'),false);
  for(const bits of codes){
    let log=previous();
    for(let k=0;k<4;k++){
      assert.equal(Post.chooseRail(log,sat,56+k*7,k,+bits[k],'sky'),false);
      assert.ok(Post.chooseRail(log,sat,57+k*7,k,+bits[k],'sky'));
      assert.equal(Post.chooseRail(log,sat,84,k,0,'sky'),false);
    }
    assert.equal(Post.railPath(log,'sky'),bits);
    for(let k=0;k<4;k++){
      const id=keeperId(k,bits[k]),week=sat+k*14;
      assert.equal(Post.train(log,week,84,'sky').id,id);
      assert.equal(Post.ride(log,week-1,week,id,84,'sky'),false);
      assert.equal(Post.ride(log,week,week,4,84,'sky'),false);
      assert.ok(Post.ride(log,week+1,week,id,84,'sky'));
      log=reload(log);
      assert.equal(Post.ride(log,week,week,id,84,'sky'),false);
      for(const key of ['h'+(9+id),'f'+(20+id),'h9','f27','h6'])assert.ok(Post.inventory(log).includes(key));
    }
    assert.equal(log.rail[20820],'g7');
    assert.equal(log.boss[20813],'g0');
  }
});

test('replay all endings from any main line, preserving the paired origin on repeats and the previous books and rewards',()=>{
  for(const main of codes){
    let log=previous();
    for(let i=0;i<4;i++)Post.chooseRail(log,sat,84,i,+main[i],'sky');
    const rest=log=>{const {skyEndings,skyReplay,...keep}=structuredClone(log);return keep};
    const before=rest(log);
    assert.equal(stampMain(log,main,27,tickets,origin),false);
    assert.equal(stampMain(log,main,28,tickets,'0000'),false);
    assert.ok(stampMain(log,main,28,tickets,origin));
    assert.ok(stampMain(log,main,28,tickets,other));
    assert.equal(log.skyEndings[main],origin);
    for(let i=1;i<16;i++){
      const {source,stage,target}=suggest(discovered(log,main,28));
      let run=begin(source,stage,target);
      assert.ok(savePass(log,main,28,tickets,'',other,run));
      log=reload(log);
      assert.equal(resumePass(log,main,28,[origin]),null);
      assert.deepEqual(resumePass(log,main,28,tickets),{origin:other,run});
      assert.equal(savePass(log,main,28,tickets,'',origin,run),false);
      while(run.bits.length<4){
        run=decide(run,+target[run.bits.length]);
        if(run.bits.length<4)run.page=limit(run,main,28);
      }
      assert.ok(savePass(log,main,28,tickets,log.skyReplay,other,run,true));
      assert.equal(log.skyEndings[target],other);
      assert.equal(log.skyReplay,'');
    }
    assert.equal(discovered(log,main,28).size,16);
    assert.deepEqual(rest(log),before);
  }
});

test('independent sync edits merge, invalid saves are ignored and locked replays cannot skip ahead',()=>{
  const data=previous(),a=reload(data),b=reload(data);
  a.skyEndings['1000']=origin;
  a.skyReplay='10110000:1:0:1:7:';
  b.railEndings['0011']='1011';
  b.skyEndings['1100']=other;
  const joined=reload(merge(data,a,b));
  assert.ok(safeState(joined));
  assert.equal(joined.railEndings['0011'],'1011');
  assert.equal(joined.skyReplay,a.skyReplay);
  assert.equal(joined.skyEndings['1100'],other);
  assert.equal(joined.skyEndings['1000'],origin);
  assert.equal(resumePass(joined,'1',1,tickets),null);
  assert.equal(savePass(joined,'1',1,tickets,a.skyReplay,origin,begin('1',0),true),false);
  const bad=Post.read({sky:{20813:'g7',20820:'g12',20828:'g8'},skyPaths:{1:'1:20813'},skyReplay:'1111:1:0::0:',skyOrigin:'1',skyEndings:{'1111':'1111'}});
  assert.equal(Object.keys(bad.sky).length+Object.keys(bad.skyEndings).length+Object.keys(bad.skyPaths).length,0);
  assert.equal(bad.skyReplay+bad.skyOrigin,'');
});

test('four new guardians have wearable outfits, placeable furnishings, and six grades of solvable challenges',()=>{
  assert.equal(keepers.length,4);
  for(let id=8;id<12;id++){
    const h=9+id,f=20+id,s={owned:['h'+h,'f'+f]};
    assert.equal(Island.hatLock(h,s,{}),'');
    assert.equal(Island.lock(f,s,{}),'');
    for(const svg of [WorldArt.fruit({hat:h,scarf:0},0),WorldArt.furniture(f),cameo(id),seascape(id)]){
      assert.match(svg,/<svg/);
      assert.doesNotMatch(svg,/undefined|NaN/);
    }
    for(let grade=1;grade<=6;grade++)for(let seed=0;seed<12;seed++){
      const q=trial(grade,id,seed);
      assert.equal(q.length,3);
      for(const challenge of q){
        assert.ok(challenge.ask&&challenge.why&&challenge.help);
        assert.equal(new Set(challenge.options).size,3);
        assert.ok(challenge.options.includes(challenge.answer));
        assert.doesNotMatch(JSON.stringify(challenge),/undefined|NaN/);
      }
      assert.ok(q[2].answer.startsWith(q[0].answer+' · '));
      assert.ok(q[2].ask.includes(q[1].answer));
    }
  }
});
