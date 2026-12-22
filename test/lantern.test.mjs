import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {codes,suggest,decide,begin,limit} from '../world/endings.mjs';
import {createPass} from '../world/rail-pass.mjs';
import {lineEpisode,endingName,keeperId,deliveryDays} from '../world/lantern.mjs';
import {riddles,lanternBadge,festival} from '../world/lights.mjs';
import {trial} from '../world/trial.mjs';
import {seascape} from '../world/seascape.mjs';
import {merge,safeState} from '../family/merge.mjs';

const src=['state','letters','post','art'].map(name=>readFileSync(new URL('../world/'+name+'.js',import.meta.url),'utf8')).join('\n');
const {Post,Island,WorldArt}=runInNewContext(src+';({Post,Island,WorldArt})');
const book=createPass('lantern'),sat=20827;
const a='000011110101000000000000000000000000',b='111100001010111111111111111111111111',tickets=[a,b];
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
  bakeryOrigin:a.slice(0,24),bakeryReplay:a.slice(0,24)+':0000:3:000:21:',
  clockPaths:paths('0000'),clock:{20820:'g30'},clockEndings:{'0000':a.slice(0,28),'1111':b.slice(0,28)},
  clockOrigin:a.slice(0,28),clockReplay:a.slice(0,28)+':0000:3:000:21:',
  paperPaths:paths('0000'),paper:{20820:'g34'},paperEndings:{'0000':a.slice(0,32),'1111':b.slice(0,32)},
  paperOrigin:a.slice(0,32),paperReplay:a.slice(0,32)+':0000:3:000:21:'
});

test('each of the 144 previous endings changes the invitation, a visiting light and the farewell',()=>{
  for(let part=0;part<9;part++){
    const origins=codes.map(c=>'0000'.repeat(part)+c+'0000'.repeat(8-part));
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

test('all thirty-six inherited choices unlock different actions, and all four new choices alter six chapters and the lantern',()=>{
  for(let k=0;k<4;k++){
    for(let part=0;part<9;part++){
      const i=k*7+[1,2,3,4,5,6,1,2,0][part];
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
  const lanterns=new Set();
  for(const bits of codes){
    assert.equal(lineEpisode(27,a,bits).arrival.name,endingName(bits));
    lanterns.add(lanternBadge(bits));
    for(const origin of [a,b,...codes.map(c=>c.repeat(9))]){
      const tasks=riddles(bits,origin);
      assert.equal(tasks.length,9);
      assert.equal(new Set(tasks.map(t=>t.cell)).size,9);
      assert.doesNotMatch(festival(bits,origin),/undefined|NaN/);
      tasks.forEach((t,i)=>{
        assert.equal(t.title,lineEpisode(27,origin,bits).memories[i].title);
        assert.equal(t.code,origin.slice(4*i,4*i+4));
        const row=['Top row','Middle row','Bottom row'].indexOf(t.english);
        const [x,op,y]=t.math.split(' ');
        const n=op==='＋'?Number(x)+Number(y):Number(x)-Number(y);
        assert.ok(row>=0&&n>=1&&n<=3);
        assert.equal(row*3+n-1,t.cell);
      });
    }
    assert.equal(lineEpisode(0,b,bits).companion,b.slice(32));
    assert.notEqual(seascape(36,'preview',1,bits,'0000'),seascape(36,'preview',1,bits,'1111'));
    for(let i=0;i<28;i++){
      const page=lineEpisode(i,b,bits);
      assert.ok(page.title&&page.clue&&page.story);
      assert.equal(!!page.fork,i%7===0);
      assert.equal(page.arc,keeperId(page.stage,bits[page.stage]));
      assert.doesNotMatch(JSON.stringify(page),/undefined|NaN/);
    }
  }
  assert.equal(lanterns.size,16);
  assert.equal(new Set(codes.map(endingName)).size,16);
});

test('the main dragon gates day 253, weekend queues survive skipped weeks and rewards do not replace earlier ones',()=>{
  const locked=earlier();
  assert.equal(Post.canLantern(locked,251),false);
  assert.ok(Post.canLantern(locked,252));
  delete locked.paperEndings['0000'];
  assert.equal(Post.canLantern(locked,280),false);
  assert.equal(Post.ride(locked,sat,sat,36,280,'lantern'),false);
  for(const bits of codes){
    let log=earlier();
    for(let k=0;k<4;k++){
      assert.equal(Post.chooseRail(log,sat,252+k*7,k,+bits[k],'lantern'),false);
      assert.ok(Post.chooseRail(log,sat,253+k*7,k,+bits[k],'lantern'));
      assert.equal(Post.chooseRail(log,sat,280,k,+bits[k],'lantern'),false);
    }
    assert.equal(Post.railPath(log,'lantern'),bits);
    for(let k=0;k<4;k++){
      const week=sat+k*14,id=keeperId(k,bits[k]);
      assert.equal(Post.train(log,week,280,'lantern').id,id);
      assert.equal(Post.ride(log,week-1,week,id,280,'lantern'),false);
      assert.ok(Post.ride(log,week+1,week,id,280,'lantern'));
      log=Post.read(log);
      assert.equal(Post.ride(log,week,week,id,280,'lantern'),false);
      const owned=Post.inventory(log);
      for(const key of ['h6','h9','h16','h20','f31','f35','h24','h27','f38','h31','f42','h35','f46','h39','f50','h43','f54','h'+(id+9),'f'+(id+20)])assert.ok(owned.includes(key));
      assert.equal(Island.hatLock(id+9,{owned},{}),'');
      assert.equal(Island.lock(id+20,{owned},{}),'');
    }
  }
});

test('all 16 lanterns can be replayed from any main story with separate, validated bookmarks and first-discovery origins',()=>{
  for(const main of codes){
    let log=earlier();
    for(let k=0;k<4;k++)Post.chooseRail(log,sat,280,k,+main[k],'lantern');
    const snapshot=data=>{const {lanternEndings,lanternReplay,...old}=structuredClone(data);return old};
    const before=snapshot(log);
    assert.equal(book.stampMain(log,main,27,tickets,a),false);
    assert.equal(book.stampMain(log,main,28,[b],a),false);
    assert.ok(book.stampMain(log,main,28,tickets,a));
    assert.ok(book.stampMain(log,main,28,tickets,b));
    assert.equal(log.lanternEndings[main],a);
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
      assert.ok(book.savePass(log,main,28,tickets,log.lanternReplay,b,run,true));
      assert.equal(log.lanternEndings[target],b);
      assert.equal(log.lanternReplay,'');
    }
    assert.equal(book.discovered(log,main,28).size,16);
    assert.deepEqual(snapshot(log),before);
  }
});

test('invalid receipts and malformed memories are dropped, independent device changes merge',()=>{
  const base=earlier(),phone=earlier(),tablet=earlier();
  phone.lanternEndings['1000']=a;
  tablet.lanternEndings['0000']=b;
  tablet.lanternOrigin=b;
  tablet.skyEndings['1111']='11110000';
  const joined=Post.read(merge(base,phone,tablet));
  assert.ok(safeState(joined));
  assert.equal(joined.skyEndings['1111'],'11110000');
  assert.equal(joined.lanternOrigin,b);
  assert.equal(joined.lanternEndings['0000'],b);
  assert.equal(joined.lanternEndings['1000'],a);
  const bad=Post.read({lantern:{20813:'g35',20820:'g40',20828:'g36'},lanternPaths:{1:'1:20813'},lanternEndings:{'0101':'1111'},lanternOrigin:'0',lanternReplay:'11111111:1:0::0:'});
  assert.equal(bad.lanternOrigin+bad.lanternReplay,'');
  assert.deepEqual([bad.lantern,bad.lanternPaths,bad.lanternEndings].map(v=>Object.keys(v).length),[0,0,0]);
});

test('four lantern scenes, all outfits and furniture render and each grade has solvable three-part trials',()=>{
  for(let id=36;id<=39;id++){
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
