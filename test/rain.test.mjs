import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {codes,begin,decide,suggest,limit} from '../world/endings.mjs';
import {createPass} from '../world/rail-pass.mjs';
import {lineEpisode,endingName,keeperId,deliveryDays,orders} from '../world/rain.mjs';
import {umbrellaBadge,showers,rainGame} from '../world/rain-play.mjs';
import {trial} from '../world/trial.mjs';
import {seascape} from '../world/seascape.mjs';
import {merge,safeState} from '../family/merge.mjs';

const src=['state','letters','post','art'].map(f=>readFileSync(new URL('../world/'+f+'.js',import.meta.url),'utf8')).join('\n');
const {Post,Island,WorldArt}=runInNewContext(src+';({Post,Island,WorldArt})');
const a='0000'.repeat(10),b='1111'.repeat(10),book=createPass('rain'),sat=20827;
function earlier(){
  const paths=Object.fromEntries([0,1,2,3].map(i=>[i,'0:'+(sat-35+7*i)]));
  const log={paths,endings:{'0000':true,'1111':true},boss:{20813:'g0'},grade:4,days:{20813:7},chests:{20813:true},owned:['h6']};
  ['rail','sky','moon','garden','star','bakery','clock','paper','lantern'].forEach((key,index)=>{
    const width=4*(index+1);
    log[key+'Paths']=paths;
    log[key+'Endings']={'0000':a.slice(0,width),'1111':b.slice(0,width)};
    log[key+'Replay']=b.slice(0,width)+':1111:3:111:21:';
    log[key]={20813:'g'+width};
  });
  return Post.read(log);
}

test('all 40 choices change the action and the story, all 160 past endings affect the opening, an order and the game',()=>{
  const days=[1,2,3,4,5,6,1,2,3,0];
  for(let part=0;part<10;part++){
    for(let k=0;k<4;k++){
      const index=4*part+k,page=7*k+days[part];
      const other=a.slice(0,index)+'1'+a.slice(index+1);
      for(const prop of ['memory','action','story']){
        assert.notEqual(lineEpisode(page,a,'1111')[prop],lineEpisode(page,other,'1111')[prop]);
      }
    }
    const origins=codes.map(code=>a.slice(0,4*part)+code+a.slice(4*part+4));
    for(const page of [0,deliveryDays[part]-1,27]){
      const variations=origins.map(o=>{
        const e=lineEpisode(page,o,'0101');
        if(page===27)return e.memories[part].story;
        return page?e.story:e.clue+e.seals.join();
      });
      assert.equal(new Set(variations).size,16);
    }
    assert.equal(new Set(origins.map(o=>showers('1010',o).flatMap(q=>q.pair)[part].title)).size,16);
  }
  for(const args of [[28,a,'0000'],[-1,a,'0000'],[0,a.slice(4),'0000'],[0,a,'2']])assert.equal(lineEpisode(...args),null);
});

test('28 episodes per path, four forks, illustrated lantern companion and sixteen distinct umbrella endings',()=>{
  const art=new Set(),names=new Set();
  for(const code of codes){
    const origin=code.repeat(10);
    for(let i=0;i<28;i++){
      const e=lineEpisode(i,origin,code);
      assert.equal(e.stage,Math.floor(i/7));
      assert.equal(!!e.fork,i%7===0);
      assert.equal(e.arc,keeperId(e.stage,code[e.stage]));
      assert.equal(e.companion,code);
      assert.ok(e.title&&e.story&&e.clue&&e.action);
      assert.doesNotMatch(JSON.stringify(e),/NaN|undefined|@/);
      if(i%7){
        const flipped=code.split('');
        flipped[e.stage]=code[e.stage]==='0'?'1':'0';
        const other=lineEpisode(i,origin,flipped.join(''));
        assert.notEqual(e.arc,other.arc);
        assert.notEqual(e.story,other.story);
      }
    }
    assert.equal(lineEpisode(27,a,code).arrival.name,endingName(code));
    art.add(umbrellaBadge(code));
    names.add(endingName(code));
  }
  assert.equal(art.size,16);assert.equal(names.size,16);
  assert.notEqual(seascape(40,'trial',1,'0','0000'),seascape(40,'trial',1,'0','1111'));
});

test('five delivery puzzles use every friend once, conserve rain and vary on replay',()=>{
  for(const bits of codes)for(const earlier of codes){
    const o=earlier.repeat(10);
    const game=showers(bits,o);
    assert.deepEqual(game.flatMap(q=>q.pair.map(p=>p.title)),orders(o).map(m=>m.title));
    assert.doesNotMatch(rainGame(bits,o),/NaN|undefined/);
    for(const [i,q] of game.entries()){
      assert.equal(q.total,q.answer[0]+q.answer[1]);
      assert.ok(q.answer.every(n=>n>=1&&n<=8));
      const number='zero one two three four five six seven eight nine'.split(' ')[q.answer[q.side]];
      assert.ok(q.prompt.includes(number+' drop'));
      assert.ok(q.prompt.split('.')[0].includes(q.pair[q.side].en));
      assert.notEqual(q.prompt,showers(bits,o,1)[i].prompt);
    }
  }
});

test('day 281 requires the main lantern, and four weekends preserve earlier rewards on every route',()=>{
  const log=earlier();
  assert.equal(Post.canRain(log,279),false);
  assert.equal(Post.canRain(log,280),true);
  delete log.lanternEndings['0000'];
  assert.equal(Post.canRain(log,308),false);
  assert.equal(Post.ride(log,sat,sat,40,308,'rain'),false);
  for(const route of codes){
    let state=earlier();
    for(let k=0;k<4;k++){
      const pick=n=>Post.chooseRail(state,sat,n,k,+route[k],'rain');
      assert.equal(pick(280+7*k),false);
      assert.ok(pick(281+7*k));
      assert.equal(pick(308),false);
    }
    for(let k=0;k<4;k++){
      const week=sat+14*k,id=keeperId(k,route[k]);
      assert.equal(Post.train(state,week,308,'rain').id,id);
      assert.equal(Post.ride(state,week-1,week,id,308,'rain'),false);
      assert.ok(Post.ride(state,week+1,week,id,308,'rain'));
      state=Post.read(state);
      assert.equal(Post.ride(state,week,week,id,308,'rain'),false);
      const owned=Post.inventory(state);
      for(const item of ['h6','h9','f24','h45','f56','h'+(id+9),'f'+(id+20)])assert.ok(owned.includes(item));
      assert.equal(Island.hatLock(id+9,{owned},{}),'');
      assert.equal(Island.lock(id+20,{owned},{}),'');
    }
  }
});

test('replaying all umbrellas is isolated from the main route, previous albums, bookmarks and receipts',()=>{
  const log=earlier(),main='0101',tickets=[a,b];
  for(let k=0;k<4;k++)Post.chooseRail(log,sat,308,k,+main[k],'rain');
  const snapshot=state=>{const {rainReplay,rainEndings,...old}=structuredClone(state);return old};
  const before=snapshot(log);
  assert.equal(book.stampMain(log,main,27,tickets,a),false);
  assert.equal(book.stampMain(log,main,28,[b],a),false);
  assert.ok(book.stampMain(log,main,28,tickets,a));
  assert.ok(book.stampMain(log,main,28,tickets,b));
  assert.equal(log.rainEndings[main],a);
  for(let i=1;i<16;i++){
    const {source,stage,target}=suggest(book.discovered(log,main,28));
    let run=begin(source,stage,target);
    assert.ok(book.savePass(log,main,28,tickets,'',b,run));
    assert.deepEqual(book.resumePass(Post.read(log),main,28,tickets),{origin:b,run});
    assert.equal(book.resumePass(log,main,28,[a]),null);
    while(run.bits.length<4){
      run=decide(run,+target[run.bits.length]);
      if(run.bits.length<4)run.page=limit(run,main,28);
    }
    assert.ok(book.savePass(log,main,28,tickets,log.rainReplay,b,run,true));
    assert.equal(log.rainEndings[target],b);
  }
  assert.equal(book.discovered(log,main,28).size,16);
  assert.equal(log.rainReplay,'');
  assert.deepEqual(snapshot(log),before);
});

test('independent device discoveries merge, malformed origins and receipts are ignored',()=>{
  const base=earlier(),phone=earlier(),tablet=earlier();
  phone.rainEndings['1000']=a;
  tablet.rainEndings['0000']=b;
  tablet.rainOrigin=b;
  tablet.lanternEndings['0011']=b.slice(4);
  const joined=Post.read(merge(base,phone,tablet));
  assert.ok(safeState(joined));
  assert.equal(joined.lanternEndings['0011'],b.slice(4));
  assert.equal(joined.rainOrigin,b);
  assert.equal(joined.rainEndings['0000'],b);
  assert.equal(joined.rainEndings['1000'],a);
  const bad=Post.read({rain:{20813:'g39',20820:'g44',20828:'g40'},rainPaths:{1:'1:20813'},rainEndings:{'0101':a.slice(4)},rainOrigin:'0',rainReplay:a.slice(4)+':1111:1:0::0:'});
  assert.equal(bad.rainOrigin+bad.rainReplay,'');
  assert.deepEqual([bad.rain,bad.rainPaths,bad.rainEndings].map(v=>Object.keys(v).length),[0,0,0]);
});

test('every rain guardian has art, gear, and a solvable challenge in each grade',()=>{
  for(let id=40;id<=43;id++){
    const scenes=[1,8,15,22].map(day=>seascape(id,'set',day));
    assert.equal(new Set(scenes).size,4);
    for(const image of [...scenes,WorldArt.fruit({hat:9+id,scarf:0},0),WorldArt.furniture(id+20)]){
      assert.match(image,/<svg/);assert.doesNotMatch(image,/undefined|NaN/);
    }
    for(let grade=1;grade<=6;grade++)for(let seed=0;seed<8;seed++){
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
