import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {codes,digits,collection} from '../world/endings.mjs';
import {routeEpisode} from '../world/branches.mjs';
import {railEpisode,length,keepers} from '../world/railway.mjs';
import {seascape,cameo} from '../world/seascape.mjs';
import {trial} from '../world/trial.mjs';
import {merge,safeState} from '../family/merge.mjs';
const src=['state','letters','post','art'].map(k=>readFileSync(new URL('../world/'+k+'.js',import.meta.url),'utf8')).join('\n');
const {Post,Island,WorldArt}=runInNewContext(src+';({Post,Island,WorldArt})');
const sat=20827;
const load=log=>Post.read(structuredClone(log));
function firstSeason(code='1111'){
  const ledger=Post.read({chests:{20813:true},owned:['h6'],grade:4,semester:'41',boss:{20813:'g0'},endings:{'0001':true},replay:'0001:1:0:7:'});
  for(const [k,n] of digits(code).entries())Post.choose(ledger,sat-28+7*k,k,n);
  return ledger;
}
test('all 16 stamped endings have their own ticket, rescue scene and homecoming across 28 complete chapters',()=>{
  assert.equal(length,28);
  const versions=codes.map(code=>{
    const old=load(firstSeason(code)),main=Post.path(old).join('');
    const ending=routeEpisode(27,digits(main));
    assert.ok(collection(old,main,28).has(code));
    assert.equal(ending.ending,parseInt(code,2)+1);
    const pages=Array.from({length},(_,i)=>railEpisode(i,main));
    for(const [i,e] of pages.entries()){
      assert.equal(e.number,i+1);
      assert.equal(e.place,keepers[Math.floor(i/7)].port);
      assert.equal(e.arc,4+Math.floor(i/7));
      assert.ok(e.clue&&e.story&&e.title);
      assert.doesNotMatch(JSON.stringify(e),/undefined|NaN/);
    }
    assert.equal(new Set(pages.map(e=>e.title)).size,length);
    assert.ok(pages[0].story.includes(pages[0].item));
    assert.ok(pages[8].action.includes(pages[0].item));
    return pages;
  });
  for(const [i,key] of [[0,'clue'],[0,'item'],[8,'story'],[27,'story']]){
    assert.equal(new Set(versions.map(p=>p[i][key])).size,16);
  }
  for(const bad of ['1','1234','10100',null,1111])assert.equal(railEpisode(0,bad),null);
  for(const bad of [-1,28,1.5,NaN])assert.equal(railEpisode(bad,'1111'),null);
});
test('changing any old fork changes how its obstacle is overcome in the new season',()=>{
  [3,10,17,23].forEach((i,k)=>{
    const first=railEpisode(i,'0000'),second=railEpisode(i,codes[8>>k]);
    assert.notEqual(first.action,second.action);
    assert.notEqual(first.story,second.story);
  });
});
test('both weekends may be played independently, without skipping an unplayed stop or losing any saved progress',()=>{
  const log=firstSeason(),before=load(log);
  assert.equal(Post.ride(log,sat,sat,4,27),false);
  assert.equal(Post.ride(firstSeason('011'),sat,sat,4,38),false);
  assert.equal(Post.ride(log,sat-1,sat,4,28),false);
  assert.equal(Post.ride(log,sat+2,sat,4,28),false);
  assert.equal(Post.ride(log,sat,sat,5,28),false);
  assert.equal(Post.ride(log,sat,sat+7,4,28),false);
  for(let i=0;i<4;i++){
    const start=sat+i*14,id=i+4;
    assert.equal(Post.train(log,start-1,28).id,id);
    assert.equal(Post.train(log,start-1,28).open,false);
    assert.equal(Post.ride(log,start,start,id,28),true);
    const next=Post.train(load(log),start+1,28);
    assert.deepEqual({...next},{sat:start,id,won:true,open:true});
    assert.equal(Post.ride(log,start+1,start,id,28),false);
    assert.equal(Post.ride(log,start+1,start,id+1,28),false);
    const owned=Post.inventory(load(log));
    assert.ok(owned.includes('h9')&&owned.includes('f20')&&owned.includes('h6'));
    assert.equal(owned.length,3+(i+1)*2);
    const chosen={hat:9+id,room:{[20+id]:[26,72]}};
    const state=Island.restore(chosen,{english:0,math:0,extra:0},owned);
    assert.equal(state.hat,chosen.hat);
    assert.ok(state.room[20+id]);
    assert.equal(Post.buy(log,'f'+(20+id)),false);
  }
  assert.deepEqual({...load(log),rail:{}},{...before,rail:{}});
  assert.equal(Post.balance(log),Post.balance(before));
  assert.equal(Post.train(log,sat+49,56).id,4);
  assert.ok(Post.win(log,sat,sat));
  assert.equal(Post.train(log,sat,28).id,4);
  assert.equal(Post.inventory(load(log)).length,Post.inventory(log).length);
});
test('rewards follow validated weekend receipts and merge alongside original choices and replay bookmarks',()=>{
  const broken=Post.read({rail:{[sat+1]:'g4',[sat]:'g3',[sat+7]:'g8',[sat+14]:true},owned:['h14','f26']});
  assert.equal(Post.inventory(broken).length,0);
  const before=firstSeason(),a=load(before),b=load(before);
  Post.ride(a,sat,sat,4,28);
  Post.win(b,sat,sat);b.endings['1000']=true;
  const combined=merge(structuredClone(before),structuredClone(a),structuredClone(b));
  assert.ok(safeState(combined));
  const after=load(combined);
  assert.ok(Post.inventory(after).includes('h13')&&Post.inventory(after).includes('f24'));
  assert.equal(after.boss[sat],b.boss[sat]);
  assert.deepEqual(after.paths,before.paths);
  assert.equal(after.replay,before.replay);
  assert.ok(after.endings['1000']);
});
test('all four new guardians, station illustrations, costumes and furniture have complete, distinct art',()=>{
  const sets=[new Set(),new Set(),new Set(),new Set()];
  for(let id=4;id<8;id++){
    const scene=seascape(id,'train',1);
    for(const [,key] of scene.matchAll(/url\(#(\w+)\)/g))assert.ok(scene.includes('id="'+key+'"'));
    const art=[scene,cameo(id),WorldArt.fruit({hat:9+id,scarf:0},0),WorldArt.furniture(20+id)];
    art.forEach((svg,i)=>{
      assert.match(svg,/<svg/);
      assert.doesNotMatch(svg,/undefined|NaN/);
      sets[i].add(svg);
    });
  }
  sets.forEach(set=>assert.equal(set.size,4));
});
test('the rail puzzle has a unique voice clue, correct calculation and matching platform for every grade and rotation',()=>{
  for(let grade=1;grade<=6;grade++)for(let id=4;id<=7;id++)for(let seed=0;seed<24;seed++){
    const tasks=trial(grade,id,seed);
    for(const q of tasks){
      assert.ok(q.ask&&q.help&&q.why&&q.options.includes(q.answer));
      assert.equal(new Set(q.options).size,3);
      assert.doesNotMatch(JSON.stringify(q),/undefined|NaN/);
    }
    const [en,math,combo]=tasks;
    assert.ok(en.voice);
    const i=(seed+id)%4,a=i+2,b=i%3+2;
    assert.equal(+math.answer,[b,37+a,b,2*a*b,3*a*b,4*a*b][grade-1]);
    const [,direction,n]=combo.voice.match(/(forward|back) (\d+)/);
    const result=+math.answer+(direction==='back'?-1:1)*Number(n);
    assert.ok(result>0);
    assert.equal(combo.answer,en.answer+' · '+result);
  }
});
