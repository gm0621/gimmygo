import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Post,Island,WorldArt,plain,legacy,keepers} from './wish-fixture.mjs';
import {linkStars,starKey,starBond,finishStar,dressStars,changeStar,befriend,teamUp,
  travelling,pact,wishProfile,earn,settle} from '../world/partners.mjs';
import {starStories} from '../world/star-stories.mjs';
import {starSpell,starForm} from '../world/wishkeepers.mjs';
import {chart,trace} from '../world/star-chart.mjs';
import {portrait} from '../world/guard-art.mjs';
import {merge,safeState} from '../family/merge.mjs';

const ready=()=>Post.read(legacy(Object.values(keepers),{wishkeepers:keepers}));
const save=log=>Post.read(plain(log));

test('55 star pairs retain unique stories, spells, two evolutions and one room item in either order',()=>{
  globalThis.Island=Island;
  globalThis.WorldArt=WorldArt;
  try{
    const log=ready(),before=plain(log);
    assert.equal(starStories.size,55);
    const distinct=['title','opening','middle','ending','skill','gift','item','art','look','face'];
    const seen=Object.fromEntries(distinct.map(k=>[k,new Set()]));
    for(const [key,story] of starStories){
      const [a,b]=story.ids,v=Island.starPairs[key];
      assert.ok(a<b&&linkStars(log,b,a,100+story.index));
      assert.equal(linkStars(log,a,b),false);
      assert.equal(starKey(log),key);
      assert.equal(pact(log).skill,starSpell([a,b]));
      assert.deepEqual(travelling(log).map(p=>p.wish),[b,a]);
      assert.equal(finishStar(log,log.partner,key,1),false);
      assert.equal(dressStars(log,key),false);
      for(let i=1;i<=8;i++){
        const stamp='isle-w'+b+'-'+i;
        assert.ok(earn(log,log.partner,stamp));
        assert.equal(earn(log,log.partner,stamp),'');
        assert.equal(starBond(log).total,i);
        assert.equal(starBond(log).level,i<3?1:i<8?2:3);
        if(i!==3)continue;
        assert.equal(finishStar(log,log.partner,key,2),false);
        assert.ok(finishStar(log,log.partner,key,1));
        assert.ok(dressStars(log,key));
        const copy=save(log);
        assert.equal(starBond(copy).step,1);
        assert.ok(!Post.inventory(copy).includes('f'+v.item));
        for(const [id,mate] of [[a,b],[b,a]]){
          const p=wishProfile(copy,id);
          assert.equal(p.starMate,mate);
          assert.equal(p.name,starForm(id,mate));
          seen.look.add(p.name);
          seen.face.add(portrait(p));
        }
      }
      assert.ok(finishStar(log,log.partner,key,2));
      assert.equal(finishStar(log,log.partner,key,2),false);
      const copy=save(log),items=Post.inventory(copy);
      assert.equal(starBond(copy).step,2);
      assert.equal(items.filter(x=>x==='f'+v.item).length,1);
      assert.equal(Island.lock(v.item,{owned:items},{}),'');
      const room=Island.restore({room:{[v.item]:[50,75]}},{english:0,math:0,extra:0},items).room;
      assert.deepEqual(plain(room[v.item]),[50,75]);
      const values={...story,skill:pact(copy).skill,gift:v.gift,item:v.item,art:WorldArt.furniture(v.item)};
      for(const k of distinct.slice(0,8))seen[k].add(values[k]);
    }
    for(const [name,set] of Object.entries(seen)){
      assert.equal(set.size,['look','face'].includes(name)?110:55,name);
      for(const value of set)assert.ok(value&&!/undefined|NaN/.test(value),name);
    }
    const done=save(log);
    assert.ok(safeState(plain(done)));
    for(const k of ['twins','keepers','wishkeepers','duets','suit','auras','pennant','semester'])
      assert.deepEqual(plain(done[k]),before[k]);
    assert.equal(Object.keys(done.starPairs).length,55);
    for(let id=1;id<=11;id++)assert.equal(wishProfile(done,id).xp,8);
  }finally{delete globalThis.Island;delete globalThis.WorldArt}
});

test('each grade can trace both acts of all 55 stories, including repeated letters and exact arithmetic',()=>{
  for(const {key,word} of starStories.values()){
    for(let grade=1;grade<=6;grade++)for(const act of [1,2]){
      const q=chart(key,act,grade),used=[];
      assert.equal(q.tiles.length,9);
      if(act===1)assert.equal(q.path.join(''),word);
      else{
        assert.equal(new Set(q.path).size,4);
        for(const [i,prompt] of q.prompts.entries()){
          const [a,op,b]=prompt.split(' '),x=Number(a),y=parseFloat(b);
          const result={'＋':x+y,'−':x-y,'×':x*y,'÷':x/y,'增加':x+x*y/100}[op];
          assert.ok(result>0&&Math.abs(result-Number(q.path[i]))<1e-8,prompt);
        }
      }
      for(const value of q.path){
        assert.ok(q.prompts[used.length]&&q.hints[used.length]);
        const n=q.tiles.findLastIndex((v,i)=>v===value&&!used.includes(i));
        assert.ok(trace(q,used,n));
        assert.ok(!trace(q,used,q.tiles.findIndex(v=>v!==value)));
        used.push(n);
        assert.ok(!trace(q,used,n));
      }
      assert.ok(q.tiles.every((_,n)=>!trace(q,used,n)));
    }
  }
  for(const input of [['2-1',1,3],['1-2',3,1],['1-2',1,0],['1-2',2,7]])assert.equal(chart(...input),null);
});

test('shared outings give each child’s team credit once, with no repeat XP or stale rewards',()=>{
  const log=ready();
  for(const id of [1,2]){
    assert.ok(befriend(log,id,0,id));
    assert.ok(earn(log,log.partner,'isle-w'+id+'-1'));
  }
  assert.ok(linkStars(log,2,1,100));
  const selection=log.partner;
  assert.equal(earn(log,selection,'isle-w1-1'),'');
  assert.doesNotMatch(earn(log,selection,'isle-w2-1'),/經驗/);
  const plan={day:5,tasks:[{slot:'english',done:{time:99}},{slot:'math',done:{answeredAt:120}}]};
  assert.equal(settle(log,plan,200).length,1);
  assert.equal(settle(log,plan,200).length,0);
  assert.equal(starBond(log).total,3);
  assert.equal(log.outings['trip-5-math'],'w1-w2');
  assert.ok(finishStar(log,selection,'1-2',1));
  assert.ok(dressStars(log,'1-2'));
  for(const stamp of ['play-10-1','mail-10-0','boss-10-2']){
    assert.ok(earn(log,selection,stamp));
    assert.equal(earn(log,selection,stamp),'');
  }
  assert.ok(linkStars(log,2,3,300));
  assert.equal(earn(log,selection,'boss-11-1'),'');
  assert.equal(earn(log,log.partner,'trip-5-math'),'');
  assert.equal(starBond(log).total,0);
  assert.ok(linkStars(log,1,2,400));
  assert.equal(earn(log,log.partner,'isle-w1-1'),'');
  assert.equal(finishStar(log,selection,'1-2',2),false);
  assert.ok(finishStar(log,log.partner,'1-2',2));
  assert.ok(changeStar(log,1,''));
  assert.ok(befriend(log,1,3,500));
  assert.equal(starKey(log),'');
  assert.ok(teamUp(log,1,2,600));
  const copy=save(log);
  assert.equal(starBond(copy,'1-2').total,12);
  assert.equal(starBond(copy,'1-2').step,2);
  assert.deepEqual(plain(copy.starLooks),{2:'1-2'});
  for(const id of [1,2])assert.equal(wishProfile(copy,id).xp,12);
});

test('a partial gate, missing stamp, invalid pair or premature chapter cannot grant twin rewards',()=>{
  const log=ready();
  assert.ok(!linkStars(log,1,1)&&!linkStars(log,1,12)&&!linkStars(log,1,2,0));
  for(const partner of ['w1+w1:1','w1+w12:1','w1+w2+w3:1','w0+w2:1','w1+w2:0']){
    assert.equal(save({...log,partner}).partner,'');
  }
  log.partner='w1+w2:90';
  Object.assign(log.outings,{'isle-w1-2':'w1','trip-10-math':'w2-w1','boss-40-2':'w2-w2','mail-40-3':'w1-w2'});
  log.starPairs={'1-2':{step:2,islands:{2:true}},'2-1':{step:2},'1-1':{step:2}};
  log.starLooks={1:'1-2',2:'1-2',3:'1-2'};
  const copy=save(log);
  assert.equal(starBond(copy).total,0);
  assert.deepEqual(plain(copy.starPairs),{});
  assert.deepEqual(plain(copy.starLooks),{});
  assert.ok(!Post.inventory(copy).includes('f'+Island.starPairs['1-2'].item));
  log.twins[keepers[2]].gate.step=3;
  log.outings['boss-40-1']='w1-w2';
  const partial=save(log);
  assert.equal(partial.partner,'');
  assert.equal(partial.outings['boss-40-1'],undefined);
  assert.equal(starBond(partial,'1-2'),null);
  assert.ok(!linkStars(partial,1,2));
});

test('devices keep distinct islands, one shared task, and the furthest unlocked chapter',()=>{
  const base=ready();
  linkStars(base,1,2);
  const a=save(base),b=save(base);
  for(const [log,n] of [[a,1],[b,2]]){
    assert.ok(earn(log,log.partner,'isle-w1-'+n));
    assert.ok(earn(log,log.partner,'trip-8-english'));
    assert.ok(finishStar(log,log.partner,'1-2',1));
  }
  assert.ok(earn(b,b.partner,'boss-9-1'));
  assert.ok(finishStar(b,b.partner,'1-2',2));
  assert.ok(dressStars(a,'1-2'));
  for(const [x,y] of [[a,b],[b,a]]){
    const merged=save(merge(plain(base),plain(x),plain(y)));
    assert.equal(starBond(merged).total,10);
    assert.equal(starBond(merged).step,2);
    assert.equal(wishProfile(merged,1).xp,10);
    assert.deepEqual(plain(merged.starLooks),{1:'1-2',2:'1-2'});
  }
});
