import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const file=path=>new URL('../'+path,import.meta.url);
const src=['state','letters','post'].map(name=>readFileSync(file('world/'+name+'.js'),'utf8')).join('\n');
const {Island,Letters,Post}=runInNewContext(src+';({Island,Letters,Post})');
const first=Post.day(new Date(2026,11,18));
const empty={english:0,math:0,extra:0};

test('day keys change at local midnight, all 12 letters rotate and all 36 spoken clues ship',()=>{
  assert.equal(Post.day(new Date(2026,11,18,23,59,59)),first);
  assert.equal(Post.day(new Date(2026,11,19)),first+1);
  assert.equal(Post.date(first),'2026/12/18');
  const seen=new Set(),clips=new Set();
  for(let n=first;n<first+12;n++){
    const id=Post.card(n),l=Letters[id];
    seen.add(l.title);
    assert.equal(Post.card(n+12),id);
    for(let g=1;g<=6;g++){
      const q=Post.english(n,g);
      assert.equal(q.options[q.answer],g<=2?id:g<=4?l.mid[2]:l.high[2]);
      assert.equal(new Set(q.options).size,3);
      assert.ok(statSync(file(q.clip)).size>3000);
      clips.add(q.clip);
    }
  }
  assert.equal(seen.size,12);
  assert.equal(clips.size,36);
  for(const img of ['market','postcards'])assert.ok(statSync(file('world/'+img+'.webp')).size>100000);
});

test('a year of arithmetic at all six grades has one correct choice and solvable puzzles',()=>{
  for(let n=first;n<first+366;n++)for(let g=1;g<=6;g++){
    const q=Post.math(n,g);
    const [a,b,c]=q.ask.match(/\d+/g).map(Number);
    let correct;
    switch(g){
      case 1:case 2:correct=q.ask.includes('還剩')?a-b:a+b;break;
      case 3:correct=q.ask.includes('平分')?a/b:a*b;break;
      case 4:correct=q.ask.includes('至少')?Math.ceil(b/a):b%a;break;
      case 5:correct=a*b/c;break;
      case 6:correct=q.ask.includes('%')?a*b/100:c*b/(a+b);break;
    }
    assert.equal(q.options[q.answer],correct,q.ask);
    assert.equal(new Set(q.options).size,3);
    assert.ok(q.options.every(v=>Number.isInteger(v)&&v>=0));
    assert.ok(q.hint&&q.why);
    const {cols,rows,tiles}=Post.puzzle(n,g);
    const target=Array.from({length:cols*rows},(_,i)=>i);
    assert.deepEqual([...tiles].sort((a,b)=>a-b),target);
    assert.notDeepEqual([...tiles],target);
  }
});

test('replays and grade changes never double-credit, skipping days does not remove coins or stamps',()=>{
  let log=Post.read(null);
  for(const task of [2,0,1]){
    assert.ok(Post.earn(log,first,task));
    log=Post.read({...log,grade:6});
    assert.equal(Post.earn(log,first,task),false);
    if(task!==1)assert.equal(Post.stamps(log).flat().length,0);
  }
  assert.equal(Post.earn(log,first,3),false);
  assert.equal(Post.balance(log),30);
  for(let i=0;i<3;i++)Post.earn(log,first+12,i);
  assert.equal(Post.balance(log),60);
  assert.equal(Post.stamps(log)[Post.card(first)].length,2);
  log.wall=Post.card(first);
  assert.equal(Post.read(log).wall,log.wall);
  assert.equal(Post.read({...log,wall:Post.card(first+1)}).wall,null);
});

test('unaffordable and duplicate merchandise cannot be charged, every receipt unlocks a usable item',()=>{
  const log=Post.read({owned:['h6'],grade:99,days:{invalid:1,123:8}});
  assert.equal(Post.balance(log),0);
  assert.equal(log.grade,1);
  assert.equal(log.owned.length,0);
  assert.equal(Post.buy(log,'f12'),false);
  for(let n=first;n<first+12;n++)for(let i=0;i<3;i++)Post.earn(log,n,i);
  for(const {id,price,i} of Post.stock){
    const before=Post.balance(log);
    assert.ok(Post.buy(log,id));
    assert.equal(Post.buy(log,id),false);
    assert.equal(Post.balance(log),before-price);
    const owned=Post.read(JSON.parse(JSON.stringify(log))).owned;
    const state=Island.restore({room:{[i]:[20,65]},hat:i},empty,owned);
    if(id[0]==='f')assert.deepEqual([...state.room[i]],[20,65]);
    else assert.equal(state.hat,i);
  }
  assert.equal(log.owned.length,11);
  assert.equal(Post.stamps(log).filter(d=>d.length).length,12);
  assert.equal(Post.buy(log,'unknown'),false);
  const old=Island.restore({name:'小光',room:{0:[20,69],12:[30,67]},hat:6},empty);
  assert.equal(old.name,'小光');
  assert.equal(old.hat,0);
  assert.ok(old.room[0]&&!old.room[12]);
});

test('one chest per Taiwan day shares the shop balance, survives receipts and never stamps a postcard',()=>{
  const log=Post.read({semester:'42',chests:{invalid:true,123:'yes'}});
  assert.equal(Post.balance(log),0);
  assert.equal(Post.claim(log,first,2),false);
  assert.equal(Post.claim(log,first,3),true);
  assert.equal(Post.claim(log,first,3),false);
  assert.equal(Post.balance(log),30);
  assert.equal(Post.buy(log,'h6'),true);
  const restored=Post.read(JSON.parse(JSON.stringify(log)));
  assert.equal(restored.semester,'42');
  assert.equal(Post.balance(restored),10);
  assert.equal(Post.stamps(restored).flat().length,0);
  restored.semester='52';
  assert.equal(Post.claim(restored,first,3),false);
  assert.equal(Post.claim(restored,first+1,3),true);
  assert.equal(Post.earn(restored,first,0),true);
  assert.equal(Post.balance(restored),50);
  assert.equal(Post.read({semester:'71'}).semester,'');
});
