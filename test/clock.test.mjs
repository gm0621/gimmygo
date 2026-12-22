import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {codes,suggest,decide,begin,limit} from '../world/endings.mjs';
import {createPass} from '../world/rail-pass.mjs';
import {lineEpisode,endingName,keeperId,deliveryDays} from '../world/clock.mjs';
import {meetings,watchBadge,workshop} from '../world/watch.mjs';
import {trial} from '../world/trial.mjs';
import {seascape} from '../world/seascape.mjs';
import {merge,safeState} from '../family/merge.mjs';

const src=['state','letters','post','art'].map(name=>readFileSync(new URL('../world/'+name+'.js',import.meta.url),'utf8')).join('\n');
const {Post,Island,WorldArt}=runInNewContext(src+';({Post,Island,WorldArt})');
const book=createPass('clock'),sat=20827;
const a='0000111101010000000000000000',b='1111000010101111111111111111',tickets=[a,b];
const paths=bits=>Object.fromEntries([...bits].map((v,i)=>[i,v+':'+(20750+i*7)]));
const earlier=()=>Post.read({
  days:{20813:7},grade:6,owned:['h6'],chests:{20813:true},paths:paths('0000'),boss:{20813:'g0'},
  endings:{'1111':true},replay:'0000:1:0:7:',
  railPaths:paths('1111'),rail:{20820:'g7'},railEndings:{'1111':'0000','0000':'1111'},railReplay:'0000:1111:3:111:21:',
  skyPaths:paths('0101'),sky:{20820:'g11'},skyEndings:{'0101':'00001111','1010':'11110000'},
  skyOrigin:'00001111',skyReplay:'00001111:0101:3:010:21:',
  moonPaths:paths('0000'),moon:{20820:'g15'},moonEndings:{'0000':a.slice(0,12),'1111':b.slice(0,12)},
  moonOrigin:a.slice(0,12),moonReplay:a.slice(0,12)+':0000:3:000:21:',
  gardenPaths:paths('0000'),garden:{20820:'g18'},gardenEndings:{'0000':a.slice(0,16),'1111':b.slice(0,16)},
  gardenOrigin:a.slice(0,16),gardenReplay:a.slice(0,16)+':0000:3:000:21:',
  starPaths:paths('0000'),star:{20820:'g22'},starEndings:{'0000':a.slice(0,20),'1111':b.slice(0,20)},
  starOrigin:a.slice(0,20),starReplay:a.slice(0,20)+':0000:3:000:21:',
  bakeryPaths:paths('0000'),bakery:{20820:'g26'},bakeryEndings:{'0000':a.slice(0,24),'1111':b.slice(0,24)},
  bakeryOrigin:a.slice(0,24),bakeryReplay:a.slice(0,24)+':0000:3:000:21:'
});

test('each of the 112 previous endings changes the invitation, the relevant rescue and the farewell',()=>{
  for(let part=0;part<7;part++){
    const origins=codes.map(c=>'0000'.repeat(part)+c+'0000'.repeat(6-part));
    assert.equal(new Set(origins.map(o=>lineEpisode(27,o,'0000').memories[part].story)).size,16);
    for(const i of [0,deliveryDays[part]-1,27]){
      const variants=origins.map(o=>{
        const e=lineEpisode(i,o,'0000');
        return i===27?e.memories[part].story:i?e.story:e.clue+e.story+e.seals.join();
      });
      assert.equal(new Set(variants).size,16);
    }
  }
  assert.ok(lineEpisode(0,a,'').item);
  assert.equal(lineEpisode(1,'000011110000','0'),null);
  assert.equal(lineEpisode(28,a,'0'),null);
  assert.equal(lineEpisode(1,a,'00002'),null);
});

test('all twenty-eight inherited choices unlock different actions, and all four new choices alter six chapters and the watch',()=>{
  for(let k=0;k<4;k++){
    for(let part=0;part<7;part++){
      const i=k*7+(1+part)%7;
      const original=lineEpisode(i,a,'0000'),index=part*4+k;
      const changed=lineEpisode(i,a.slice(0,index)+Number(a[index]==='0')+a.slice(index+1),'0000');
      assert.notEqual(original.action,changed.action);
      assert.notEqual(original.memory,changed.memory);
      assert.notEqual(original.story,changed.story);
    }
    for(let day=1;day<=6;day++){
      const i=k*7+day,x=lineEpisode(i,a,'0000'),y=lineEpisode(i,a,codes[8>>k]);
      assert.notEqual(x.arc,y.arc);
      assert.notEqual(x.arrival?.story||x.story,y.arrival?.story||y.story);
    }
  }
  const watches=new Set();
  for(const bits of codes){
    assert.equal(lineEpisode(27,a,bits).arrival.name,endingName(bits));
    watches.add(watchBadge(bits));
    for(const origin of [a,b,...codes.map(c=>c.repeat(7))]){
      const tasks=meetings(bits,origin);
      assert.equal(tasks.length,7);
      assert.doesNotMatch(workshop(bits,origin),/undefined|NaN/);
      for(const t of tasks){
        assert.ok(t.title&&t.english);
        assert.ok(t.start>=0&&t.start<720&&t.goal>=0&&t.goal<720);
        const distance=(t.goal-t.start+720)%720;
        assert.ok(distance>0&&distance<=135&&distance%15===0);
        const words='twelve one two three four five six seven eight nine ten eleven'.split(' ');
        const h=words.indexOf(t.english.split(' ').find(w=>words.includes(w)));
        const minutes=t.english.includes('half')?30:t.english.includes('quarter past')?15:t.english.includes('quarter to')?-15:0;
        assert.equal((h*60+minutes+720)%720,t.goal);
      }
    }
    for(let i=0;i<28;i++){
      const page=lineEpisode(i,b,bits);
      assert.ok(page.title&&page.clue&&page.story);
      assert.equal(!!page.fork,i%7===0);
      assert.equal(page.arc,keeperId(page.stage,bits[page.stage]));
      assert.doesNotMatch(JSON.stringify(page),/undefined|NaN/);
    }
  }
  assert.equal(watches.size,16);
  assert.equal(new Set(codes.map(endingName)).size,16);
});

test('the main recipe gates day 197, weekend queues survive skipped weeks and rewards do not replace earlier ones',()=>{
  const locked=earlier();
  assert.equal(Post.canClock(locked,195),false);
  assert.ok(Post.canClock(locked,196));
  delete locked.bakeryEndings['0000'];
  assert.equal(Post.canClock(locked,224),false);
  assert.equal(Post.ride(locked,sat,sat,28,224,'clock'),false);
  for(const bits of codes){
    let log=earlier();
    for(let k=0;k<4;k++){
      assert.equal(Post.chooseRail(log,sat,196+k*7,k,+bits[k],'clock'),false);
      assert.ok(Post.chooseRail(log,sat,197+k*7,k,+bits[k],'clock'));
      assert.equal(Post.chooseRail(log,sat,224,k,+bits[k],'clock'),false);
    }
    assert.equal(Post.railPath(log,'clock'),bits);
    for(let k=0;k<4;k++){
      const week=sat+k*14,id=keeperId(k,bits[k]);
      assert.equal(Post.train(log,week,224,'clock').id,id);
      assert.equal(Post.ride(log,week-1,week,id,224,'clock'),false);
      assert.ok(Post.ride(log,week+1,week,id,224,'clock'));
      log=Post.read(log);
      assert.equal(Post.ride(log,week,week,id,224,'clock'),false);
      const owned=Post.inventory(log);
      for(const key of ['h6','h9','h16','h20','f31','f35','h24','h27','f38','h31','f42','h35','f46','h'+(id+9),'f'+(id+20)])assert.ok(owned.includes(key));
      assert.equal(Island.hatLock(id+9,{owned},{}),'');
      assert.equal(Island.lock(id+20,{owned},{}),'');
    }
  }
});

test('all 16 watches can be replayed from any main story with separate, validated bookmarks and first-discovery origins',()=>{
  for(const main of codes){
    let log=earlier();
    for(let k=0;k<4;k++)Post.chooseRail(log,sat,224,k,+main[k],'clock');
    const snapshot=data=>{const {clockEndings,clockReplay,...old}=structuredClone(data);return old};
    const before=snapshot(log);
    assert.equal(book.stampMain(log,main,27,tickets,a),false);
    assert.equal(book.stampMain(log,main,28,[b],a),false);
    assert.ok(book.stampMain(log,main,28,tickets,a));
    assert.ok(book.stampMain(log,main,28,tickets,b));
    assert.equal(log.clockEndings[main],a);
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
      assert.ok(book.savePass(log,main,28,tickets,log.clockReplay,b,run,true));
      assert.equal(log.clockEndings[target],b);
      assert.equal(log.clockReplay,'');
    }
    assert.equal(book.discovered(log,main,28).size,16);
    assert.deepEqual(snapshot(log),before);
  }
});

test('invalid receipts and malformed memories are dropped, independent device changes merge',()=>{
  const base=earlier(),phone=earlier(),tablet=earlier();
  phone.clockEndings['1000']=a;
  tablet.clockEndings['0000']=b;
  tablet.clockOrigin=b;
  tablet.skyEndings['1111']='11110000';
  const joined=Post.read(merge(base,phone,tablet));
  assert.ok(safeState(joined));
  assert.equal(joined.skyEndings['1111'],'11110000');
  assert.equal(joined.clockOrigin,b);
  assert.equal(joined.clockEndings['0000'],b);
  assert.equal(joined.clockEndings['1000'],a);
  const bad=Post.read({clock:{20813:'g27',20820:'g32',20828:'g28'},clockPaths:{1:'1:20813'},clockEndings:{'0101':'1111'},clockOrigin:'0',clockReplay:'11111111:1:0::0:'});
  assert.equal(bad.clockOrigin+bad.clockReplay,'');
  assert.deepEqual([bad.clock,bad.clockPaths,bad.clockEndings].map(v=>Object.keys(v).length),[0,0,0]);
});

test('four clock scenes, all outfits and furniture render and each grade has solvable three-part trials',()=>{
  for(let id=28;id<=31;id++){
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
