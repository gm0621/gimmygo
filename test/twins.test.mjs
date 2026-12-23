import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {guardians,realmOf} from '../world/guardians.mjs';
import {teamUp,invite,assemble,crew,escort,twinKey,recruited,travelling,pact,earn,finishTwin,
  resonance,profile,spirit,wearSuit,hasSuit,bond,settle} from '../world/partners.mjs';
import {wishes,sparkPuzzle} from '../world/wishes.mjs';
import {merge,safeState} from '../family/merge.mjs';

const code=['state','art','letters','post'].map(n=>readFileSync(new URL('../world/'+n+'.js',import.meta.url),'utf8')).join('\n');
const {Post,Island,WorldArt}=runInNewContext(code+';({Post,Island,WorldArt})');
const plain=v=>JSON.parse(JSON.stringify(v));
const islands=Object.fromEntries(Array.from({length:10},(_,i)=>[i+1,true]));
const friends=Object.fromEntries(guardians.slice(1).map(g=>[g.id,{step:3}]));
const duets={},keepers={};
for(const key of Object.keys(Island.vaults)){
  const id=realmOf(key);
  if(keepers[id])continue;
  duets[key]={step:2,islands,encore:true,vault:{step:4}};
  keepers[id]=key;
}
const saved=(extra={})=>Post.read({friends,duets,keepers,partner:'2+g1:99',pennant:'1-2',suit:'vault-1-2',semester:'42',...extra});
const arrive=(log,n)=>earn(log,log.partner,'isle-g'+escort(log).id+'-'+n);
const learn=(log,key)=>earn(log,log.partner,key);

test('55 pairs have independent two-act checkpoints, unique artwork, skills, rooms and endings',()=>{
  assert.equal(wishes.size,55);
  assert.deepEqual(Object.keys(Island.twins),[...wishes.keys()]);
  const log=saved();
  const props=['title','opening','turn','ending','word','skill','look','gift','costume','decor'];
  const seen=Object.fromEntries(props.map(k=>[k,new Set()]));
  for(const [key,w] of wishes){
    const [a,b]=w.ids,v=Island.twins[key];
    assert.ok(teamUp(log,b,a,1000+v.item));
    assert.equal(teamUp(log,a,b),false);
    assert.equal(twinKey(log),key);
    assert.deepEqual(travelling(log).map(g=>g.id),[b,a]);
    assert.deepEqual(crew(log),[]);
    assert.equal(resonance(log).total,0);
    assert.equal(bond(log),null);
    const suit='twin-'+key,prize='f'+v.item;
    assert.equal(wearSuit(log,suit),false);
    assert.ok(Island.lock(v.item,{owned:[]},{}));
    assert.equal(finishTwin(log,log.partner,key,1),false);
    for(let n=1;n<=8;n++){
      const msg=arrive(log,n);
      assert.match(msg,/默契 \+1/);
      assert.equal(arrive(log,n),'');
      assert.equal(resonance(log).total,n);
      assert.equal(resonance(log).level,n<3?1:n<8?2:3);
      if(n===3){
        assert.equal(finishTwin(log,log.partner,key,2),false);
        assert.ok(finishTwin(log,log.partner,key,1));
        assert.equal(finishTwin(log,log.partner,key,1),false);
        assert.ok(wearSuit(log,suit));
        const copy=Post.read(plain(log));
        assert.equal(copy.suit,suit);
        assert.equal(resonance(copy).step,1);
        assert.ok(!Post.inventory(copy).includes(prize));
      }
    }
    assert.ok(finishTwin(log,log.partner,key,2));
    assert.equal(finishTwin(log,log.partner,key,2),false);
    const copy=Post.read(plain(log));
    assert.equal(copy.partner,log.partner);
    assert.equal(resonance(copy).step,2);
    assert.equal(copy.suit,suit);
    assert.equal(Island.lock(v.item,{owned:Post.inventory(copy)},{}),'');
    const room=Island.restore({room:{[v.item]:[50,75]}},{english:0,math:0,extra:0},Post.inventory(copy)).room;
    assert.deepEqual(plain(room[v.item]),[50,75]);
    const art={...w,skill:pact(copy).skill,look:v.look,gift:v.gift,costume:JSON.stringify(WorldArt.twinSuit(v)),decor:WorldArt.furniture(v.item)};
    for(const k of props){
      assert.ok(art[k]&&!art[k].includes('undefined')&&!art[k].includes('NaN'));
      seen[k].add(art[k]);
    }
  }
  for(const k of props)assert.equal(seen[k].size,55,k);
  for(const g of guardians.slice(1)){
    assert.equal(spirit(log,g.id).xp,8);
    assert.equal(profile(log,g.id).xp,0);
  }
  assert.ok(safeState(plain(log)));
  assert.equal(log.semester,'42');
  assert.equal(log.pennant,'1-2');
  assert.deepEqual(plain(log.duets),duets);
  assert.ok(assemble(log,[1,2]));
  assert.ok(wearSuit(log,'vault-1-2'));
  assert.equal(plain(Post.read(plain(log))).suit,'vault-1-2');
  assert.ok(hasSuit(log,'twin-10-11'));
});

test('missions, mail, arcade and Boss share receipts while each guardian keeps its own earlier XP',()=>{
  const log=saved({outings:{'isle-g1-1':'g1','isle-g2-1':'g2','trip-80-math':'2-g1'}});
  assert.ok(teamUp(log,2,1,100));
  assert.equal(arrive(log,1),'雙守護者默契 +1');
  assert.equal(learn(log,'isle-g1-2'),'');
  assert.equal(learn(log,'trip-80-math'),'');
  assert.equal(earn(log,'2+g1:99','trip-81-review'),'');
  const plan={day:81,tasks:[{slot:'english',done:{time:99}},{slot:'math',done:{time:200}},{slot:'review',done:{time:301}}]};
  assert.equal(settle(log,plan,300).length,1);
  assert.equal(settle(log,plan,300).length,0);
  assert.ok(learn(log,'play-81-2'));
  assert.ok(learn(log,'mail-81-0'));
  assert.ok(learn(log,'boss-81-11'));
  assert.ok(finishTwin(log,log.partner,'1-2',1));
  const copy=Post.read(plain(log));
  assert.equal(resonance(copy).total,12);
  assert.equal(profile(copy,2).xp,2);
  assert.equal(spirit(copy,1).xp,14);
  assert.equal(spirit(copy,2).xp,12);
  assert.ok(invite(copy,2,0,300));
  assert.equal(travelling(copy).length,1);
  assert.equal(learn(copy,'boss-81-11'),'');
  assert.ok(teamUp(copy,1,2,400));
  assert.equal(finishTwin(copy,log.partner,'1-2',2),false);
  assert.equal(arrive(copy,1),'');
  assert.ok(finishTwin(copy,copy.partner,'1-2',2));
  assert.ok(teamUp(copy,1,11,500));
  assert.equal(resonance(copy).total,0);
  assert.ok(arrive(copy,1));
  assert.equal(spirit(copy,1).xp,14);
  assert.equal(spirit(copy,11).xp,1);
  assert.equal(resonance(copy,'1-2').step,2);
});

test('only two distinct recruited guardians can claim a story and restore its rewards',()=>{
  for(const partner of ['g1+g1:11','g3+g2:11','g1+g2:0','1+g2+g1:11','g11+g12:80','g01+g2:22']){
    const log=saved({keepers:{1:'1-2',2:'1-3'},partner});
    assert.equal(log.partner,'');
    assert.equal(twinKey(log),'');
    assert.equal(recruited(log,3),false);
    assert.equal(teamUp(log,1,3),false);
    assert.equal(teamUp(log,1,1),false);
    assert.equal(teamUp(log,1,'2'),false);
    assert.equal(teamUp(log,1,2,0),false);
  }
  const log=saved({partner:'g1+g2:50',twins:{'1-2':{step:2,islands},'2-1':{step:1},'1-1':{step:2}},
    suit:'twin-1-2',outings:{'trip-1-english':'g2-g1','isle-g1-1':'g1-g2','mail-2-4':'g1-g2','boss-1-1':'g1-g1'}});
  assert.deepEqual(plain(log.outings),{});
  assert.deepEqual(plain(log.twins),{});
  assert.equal(log.suit,'');
  assert.equal(resonance(log).total,0);
  assert.ok(!Post.inventory(log).includes('f'+Island.twins['1-2'].item));
  assert.equal(hasSuit(log,'twin-2-1'),false);
});

test('family merge combines different islands, preserves the higher chapter and counts the same task once',()=>{
  const base=plain(saved({partner:'g1+g2:60'}));
  const a=Post.read(base),b=Post.read(base);
  arrive(a,1);arrive(b,2);
  for(const log of [a,b]){
    assert.ok(learn(log,'boss-82-1'));
    assert.ok(finishTwin(log,log.partner,'1-2',1));
  }
  arrive(a,3);
  assert.ok(finishTwin(a,a.partner,'1-2',2));
  assert.ok(wearSuit(a,'twin-1-2'));
  for(const [left,right] of [[a,b],[b,a]]){
    const c=Post.read(merge(base,plain(left),plain(right)));
    assert.equal(resonance(c).total,9);
    assert.equal(resonance(c).step,2);
    assert.equal(c.suit,'twin-1-2');
    assert.equal(spirit(c,1).xp,9);
    assert.equal(spirit(c,2).xp,9);
    assert.equal(Post.inventory(c).filter(id=>id==='f'+Island.twins['1-2'].item).length,1);
  }
});

test('all 330 grade puzzles have one correct choice and hints',()=>{
  for(const w of wishes.values()){
    assert.match(w.word,/^[a-z]+$/);
    for(let grade=1;grade<=6;grade++){
      const {ask,hint,answer,options}=sparkPuzzle(w.key,grade);
      assert.equal(new Set(options).size,4);
      assert.ok(options.includes(answer)&&options.every(n=>Number.isInteger(n)&&n>0));
      assert.ok(hint);
      const [a,b,c]=ask.match(/\d+/g).map(Number);
      assert.equal(answer,[a+b,a-b,a*b,Math.floor(a/b),a/b*c,c/(a+b)*b][grade-1]);
    }
  }
  assert.equal(sparkPuzzle('2-1',3),null);
  assert.equal(sparkPuzzle('1-2',7),null);
});
