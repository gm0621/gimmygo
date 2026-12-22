import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {codes,suggest,decide,begin,limit} from '../world/endings.mjs';
import {createPass} from '../world/rail-pass.mjs';
import {lineEpisode,endingName,keeperId} from '../world/moon.mjs';
import {score} from '../world/moon-player.mjs';
import {trial} from '../world/trial.mjs';
import {seascape} from '../world/seascape.mjs';
import {merge,safeState} from '../family/merge.mjs';

const src=['state','letters','post','art'].map(name=>readFileSync(new URL('../world/'+name+'.js',import.meta.url),'utf8')).join('\n');
const {Post,Island,WorldArt}=runInNewContext(src+';({Post,Island,WorldArt})');
const book=createPass('moon'),sat=20827;
const a='000011110101',b='111100001010',tickets=[a,b];
const paths=bits=>Object.fromEntries([...bits].map((v,i)=>[i,v+':'+(20750+i*7)]));
const earlier=()=>Post.read({
  days:{20813:7},grade:6,owned:['h6'],chests:{20813:true},paths:paths('0000'),boss:{20813:'g0'},
  endings:{'1111':true},replay:'0000:1:0:7:',
  railPaths:paths('1111'),rail:{20820:'g7'},railEndings:{'1111':'0000','0000':'1111'},railReplay:'0000:1111:3:111:21:',
  skyPaths:paths('0101'),sky:{20820:'g11'},skyEndings:{'0101':'00001111','1010':'11110000'},
  skyOrigin:'00001111',skyReplay:'00001111:0101:3:010:21:'
});

test('all inherited endings change the opening, callbacks, backing notes and final letter',()=>{
  const openings=new Set(),letters=new Set(),backing=new Set();
  for(const sea of codes)for(const train of codes)for(const sky of codes){
    const origin=sea+train+sky;
    openings.add(lineEpisode(0,origin,'').clue);
    letters.add(lineEpisode(27,origin,'0000').story);
    backing.add(score('0000',origin).map(n=>n.low).join('/'));
    for(const bits of codes){
      const last=lineEpisode(27,origin,bits);
      assert.equal(last.arrival.name,endingName(bits));
      assert.doesNotMatch(last.story,/undefined|NaN/);
    }
  }
  for(const group of [letters,openings,backing])assert.equal(group.size,4096);
  for(const [i,part] of [[5,0],[19,1],[12,2]]){
    const variants=codes.map(c=>lineEpisode(i,'0000'.repeat(part)+c+'0000'.repeat(2-part),'0000').story);
    assert.equal(new Set(variants).size,16);
  }
  assert.equal(lineEpisode(1,'00001111','0'),null);
  assert.equal(lineEpisode(28,a,'0'),null);
  assert.equal(lineEpisode(1,a,'00002'),null);
});

test('all twelve inherited choices unlock different actions, and all four new choices alter six chapters and the melody',()=>{
  for(let k=0;k<4;k++){
    for(let part=0;part<3;part++){
      const i=k*7+2+part;
      const original=lineEpisode(i,a,'0000'),index=part*4+k;
      const changed=lineEpisode(i,a.slice(0,index)+Number(a[index]==='0')+a.slice(index+1),'0000');
      assert.notEqual(original.action,changed.action);
      assert.notEqual(original.story,changed.story);
    }
    for(let day=1;day<=6;day++){
      const i=k*7+day,x=lineEpisode(i,a,'0000'),y=lineEpisode(i,a,codes[8>>k]);
      assert.notEqual(x.arc,y.arc);
      assert.notEqual(x.arrival?.story||x.story,y.arrival?.story||y.story);
    }
  }
  const tunes=new Set();
  for(const bits of codes){
    const track=score(bits,a);
    assert.equal(track.length,8);
    assert.equal(track[6].hz+track[6].low,0);
    assert.ok(track.filter(n=>n.hz>0).length===7);
    tunes.add(track.map(n=>n.key).join(''));
    for(let i=0;i<28;i++){
      const page=lineEpisode(i,b,bits);
      assert.ok(page.title&&page.clue&&page.story);
      assert.equal(!!page.fork,i%7===0);
      assert.equal(page.arc,keeperId(page.stage,bits[page.stage]));
      assert.doesNotMatch(JSON.stringify(page),/undefined|NaN/);
    }
  }
  assert.equal(tunes.size,16);
  assert.equal(new Set(codes.map(endingName)).size,16);
});

test('the main crystal gates day 85, weekend queues survive skipped weeks and rewards do not replace earlier ones',()=>{
  const locked=earlier();
  assert.equal(Post.canMoon(locked,83),false);
  assert.ok(Post.canMoon(locked,84));
  delete locked.skyEndings['0101'];
  assert.equal(Post.canMoon(locked,112),false);
  assert.equal(Post.ride(locked,sat,sat,12,112,'moon'),false);
  for(const bits of codes){
    let log=earlier();
    for(let k=0;k<4;k++){
      assert.equal(Post.chooseRail(log,sat,84+k*7,k,+bits[k],'moon'),false);
      assert.ok(Post.chooseRail(log,sat,85+k*7,k,+bits[k],'moon'));
      assert.equal(Post.chooseRail(log,sat,112,k,+bits[k],'moon'),false);
    }
    assert.equal(Post.railPath(log,'moon'),bits);
    for(let k=0;k<4;k++){
      const week=sat+k*14,id=keeperId(k,bits[k]);
      assert.equal(Post.train(log,week,112,'moon').id,id);
      assert.equal(Post.ride(log,week-1,week,id,112,'moon'),false);
      assert.ok(Post.ride(log,week+1,week,id,112,'moon'));
      log=Post.read(log);
      assert.equal(Post.ride(log,week,week,id,112,'moon'),false);
      const owned=Post.inventory(log);
      for(const key of ['h6','h9','h16','h20','f31','h'+(id+9),'f'+(id+20)])assert.ok(owned.includes(key));
      assert.equal(Island.hatLock(id+9,{owned},{}),'');
      assert.equal(Island.lock(id+20,{owned},{}),'');
    }
  }
});

test('all 16 records can be replayed from any main story with separate, validated bookmarks and first-discovery origins',()=>{
  for(const main of codes){
    let log=earlier();
    for(let k=0;k<4;k++)Post.chooseRail(log,sat,112,k,+main[k],'moon');
    const snapshot=data=>{const {moonEndings,moonReplay,...old}=structuredClone(data);return old};
    const before=snapshot(log);
    assert.equal(book.stampMain(log,main,27,tickets,a),false);
    assert.equal(book.stampMain(log,main,28,[b],a),false);
    assert.ok(book.stampMain(log,main,28,tickets,a));
    assert.ok(book.stampMain(log,main,28,tickets,b));
    assert.equal(log.moonEndings[main],a);
    for(let i=1;i<16;i++){
      const {source,stage,target}=suggest(book.discovered(log,main,28));
      let run=begin(source,stage,target);
      assert.ok(book.savePass(log,main,28,tickets,'',b,run));
      log=Post.read(log);
      assert.deepEqual(book.resumePass(log,main,28,tickets),{origin:b,run});
      assert.equal(book.resumePass(log,main,28,[a]),null);
      assert.equal(book.savePass(log,main,28,tickets,'',a,run),false);
      while(run.bits.length<4){
        run=decide(run,+target[run.bits.length]);
        if(run.bits.length<4)run.page=limit(run,main,28);
      }
      assert.ok(book.savePass(log,main,28,tickets,log.moonReplay,b,run,true));
      assert.equal(log.moonEndings[target],b);
      assert.equal(log.moonReplay,'');
    }
    assert.equal(book.discovered(log,main,28).size,16);
    assert.deepEqual(snapshot(log),before);
  }
});

test('invalid receipts and malformed memories are dropped, independent device changes merge',()=>{
  const base=earlier(),phone=earlier(),tablet=earlier();
  phone.moonEndings['1000']=a;
  tablet.moonEndings['0000']=b;
  tablet.moonOrigin=b;
  tablet.skyEndings['1111']='11110000';
  const joined=Post.read(merge(base,phone,tablet));
  assert.ok(safeState(joined));
  assert.equal(joined.skyEndings['1111'],'11110000');
  assert.equal(joined.moonOrigin,b);
  assert.equal(joined.moonEndings['0000'],b);
  assert.equal(joined.moonEndings['1000'],a);
  const bad=Post.read({moon:{20813:'g11',20820:'g16',20828:'g12'},moonPaths:{1:'1:20813'},moonEndings:{'0101':'1111'},moonOrigin:'0',moonReplay:'11111111:1:0::0:'});
  assert.equal(bad.moonOrigin+bad.moonReplay,'');
  assert.deepEqual([bad.moon,bad.moonPaths,bad.moonEndings].map(v=>Object.keys(v).length),[0,0,0]);
});

test('four theatre sets, all outfits and furniture render and each grade has solvable three-part trials',()=>{
  for(let id=12;id<=15;id++){
    const scenes=[1,8,15,22].map(day=>seascape(id,'set',day));
    assert.equal(new Set(scenes).size,4);
    for(const image of [...scenes,WorldArt.fruit({hat:9+id,scarf:0},0),WorldArt.furniture(id+20)]){
      assert.match(image,/<svg/);assert.doesNotMatch(image,/undefined|NaN/);
    }
    for(let grade=1;grade<=6;grade++)for(let seed=0;seed<12;seed++){
      const quiz=trial(grade,id,seed);
      assert.equal(quiz.length,3);
      assert.ok(quiz[2].answer.startsWith(quiz[0].answer+' · '));
      assert.ok(quiz[2].ask.includes(quiz[1].answer));
      for(const q of quiz){
        assert.ok(q.ask&&q.why&&q.help);
        assert.ok(q.options.includes(q.answer));
        assert.equal(new Set(q.options).size,3);
        assert.doesNotMatch(JSON.stringify(q),/undefined|NaN/);
      }
    }
  }
});
