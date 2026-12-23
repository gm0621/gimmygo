import test from 'node:test';
import assert from 'node:assert/strict';
import {Post,plain,legacy} from './wish-fixture.mjs';
import {merge,safeState} from '../family/merge.mjs';
import {mathUnits} from '../school/math.mjs';
import {englishUnits} from '../school/english.mjs';
import {siteId,project,request,errands,onSite,signal,cargo,restored,recordRepair,islandState} from '../world/repairs.mjs';
import {paintIsland,panorama} from '../world/repair-art.mjs';

const sites=Array.from({length:308},(_,i)=>project(siteId({season:1+Math.floor(i/28),episode:{number:i%28+1}})));
const ledger=(log={})=>{
  let data=JSON.stringify(log),writes=0;
  return {
    getItem(k){assert.equal(k,Post.key);return data},
    setItem(k,s){assert.equal(k,Post.key);data=s;writes++},
    read:()=>JSON.parse(data),writes:()=>writes
  };
};

test('11 seasonal landmarks, four work sites per island and 308 episode keys',()=>{
  assert.equal(new Set(sites.map(p=>p.id)).size,308);
  assert.equal(new Set(sites.map(p=>p.island)).size,11);
  assert.equal(new Set(sites.map(p=>p.part)).size,44);
  for(const p of sites){
    const win={english:{step:2,grade:4},math:{step:2,grade:4}};
    const scene=panorama(p,win);
    assert.match(scene,/sunny/);
    assert.doesNotMatch(panorama(p,{}),/sunny/);
    assert.doesNotMatch(scene+panorama(p,{english:win.english}),/NaN|undefined/);
  }
  assert.equal(siteId({season:1,episode:{number:309,extra:280}}),'1-1');
});

test('each signal has one unambiguous crate for the given spoken rule',()=>{
  for(const p of sites)for(let grade=1;grade<=6;grade++){
    const {target,answer,choices,hint,line}=signal(p,grade);
    assert.equal(choices[answer],target);
    assert.equal(new Set(choices.map(c=>c.label)).size,3);
    assert.doesNotMatch(line+hint,/NaN|undefined/);
    const matches=choices.filter(c=>{
      const shape=c.shape===target.shape,color=c.color===target.color;
      if(grade===1)return color;
      if(grade===2)return shape;
      if(grade===3)return shape&&color;
      if(grade===4)return color&&c.n===target.n;
      if(grade===5)return shape&&!line.includes('in '+c.color+'.');
      const limit=['','one','two','three'].indexOf(line.split(' ').at(-2));
      return shape&&(line.includes('more')?c.n>limit:c.n<limit);
    });
    assert.deepEqual(matches,[target]);
  }
});

test('every delivery fits the tray and the arithmetic matches the quantities in the question',()=>{
  for(const p of sites)for(let g=1;g<=6;g++)for(const stock of [undefined,1,2,3,4,5,6,7]){
    const {need,question,work,hint}=cargo(p,g,stock);
    const [a,b,c]=question.match(/\d+/g).map(Number);
    assert.doesNotMatch(question+work+hint,/undefined|NaN/);
    const expected=[null,a-b,a-b,a/b,a*b-c,a*(c-b)/c,c*b/(a+b)][g];
    assert.equal(expected,need);
    assert.ok(Number.isInteger(need)&&need>=1&&need<=8);
    if(g===1)assert.ok(a<=10);
  }
});

test('all free-study topics retain their voice, options, model, worked solution and ordering keys',()=>{
  for(const [subject,bank] of [['math',mathUnits],['english',englishUnits]]){
    assert.equal(errands[subject].length,bank.length);
    for(const [index,unit] of bank.entries()){
      const p=sites[index];
      assert.ok(request(p,subject,index).includes(errands[subject][index]));
      for(const item of [...unit.examples,unit.order]){
        const before=structuredClone(item),updated=onSite(item,p,subject,index);
        assert.deepEqual(item,before);
        assert.deepEqual({...updated,prompt:item.prompt},before);
      }
    }
  }
  const first=onSite(mathUnits[0].examples[0],sites[0],'math',0);
  assert.match(first.prompt,/燈石/);
  assert.match(cargo(sites[0],1,+first.answers[0]).question,/已經有 2 份/);
});

test('a mid-lesson exit, replay or second subject never clears a prior family save or changes rewards',()=>{
  const before=legacy(['1-2'],{chests:{20000:true},customLocalKey:'leave intact'});
  const store=ledger(before);
  for(const slot of ['math','english']){
    const active=recordRepair(store,'1-3',slot,2,1,'4');
    assert.equal(restored(active),false);
    const done=recordRepair(store,'1-3',slot,2,2,active[slot].stock);
    assert.equal(restored(done),slot==='english');
    recordRepair(store,'1-3',slot,5,1,'6');
    recordRepair(store,'1-3',slot,5,2,'6');
  }
  const {repairs,...after}=store.read();
  assert.equal(store.writes(),4);
  assert.deepEqual(after,before);
  assert.equal(Post.balance(Post.read(store.read())),Post.balance(Post.read(before)));
  assert.deepEqual(plain(Post.read(store.read()).repairs),repairs);
  assert.equal(repairs['1-3'].math.stock,4);
  assert.equal(islandState(repairs,1).count,1);
  assert.equal(islandState(repairs,2).count,0);
});

test('separate devices can solve one side each and their receipts still light the island',()=>{
  const a=ledger(),b=ledger();
  recordRepair(a,'1-1','math',1,2,2);
  recordRepair(b,'1-1','english',1,2);
  const joined=merge({},a.read(),b.read());
  assert.ok(safeState(joined));
  const {repairs}=Post.read(joined);
  const el={classList:{toggle(){}}};
  assert.equal(paintIsland(el,1,repairs),1);
  assert.match(el.innerHTML,/beam/);
  const replay=ledger();
  recordRepair(replay,'1-1','english',1,1);
  assert.ok(restored(merge({},replay.read(),joined).repairs['1-1']));
});

test('malformed progress cannot unlock islands, overwrite a corrupt ledger or use a review slot',()=>{
  const store=ledger(),valid={math:{step:2,grade:5},english:{step:2,grade:5}};
  const repairs={'1-1':{math:{step:3,grade:1},english:{step:2,grade:'1'}}};
  for(const bad of ['0-1','11-29','1-0','12-2','2-01','2-28#','constructor','v']){
    assert.equal(project(bad),null);
    assert.throws(()=>recordRepair(store,bad,'math',1,2));
    repairs[bad]=valid;
  }
  assert.throws(()=>recordRepair(store,'1-2','review',1,2));
  assert.throws(()=>recordRepair(ledger([]),'1-2','math',1,2));
  assert.equal(store.writes(),0);
  assert.deepEqual(plain(Post.read({repairs}).repairs),{});
});
