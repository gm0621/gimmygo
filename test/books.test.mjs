import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {drawRound} from '../school/books.mjs';
import {listeningPool} from '../school/listening-pool.mjs';
import {mathPool} from '../school/math-pool.mjs';
import {getBook,skills,bookKey,selectChapter,matchChapter,mark,publishersFor,practiceStatus,updatePractice} from '../school/books.mjs';
const Island=runInNewContext(readFileSync(new URL('../world/state.js',import.meta.url),'utf8')+'\nIsland');
const volumes=(subject,publisher)=>Array.from({length:12},(_,i)=>getBook(subject,publisher,1+(i>>1),1+i%2));

test('math chapter counts by grade, semester and edition',()=>{
  const counts={
    kang:[9,9,10,10,9,9,10,10,10,10,9,6],
    hanlin:[9,9,10,10,9,9,10,10,10,10,8,6],
    nani:[9,9,10,10,9,10,10,10,10,10,8,6]
  };
  for(const [p,expected] of Object.entries(counts)){
    const books=volumes('math',p);
    assert.deepEqual(books.map(b=>b.chapters.length),expected);
    assert.ok(books.every(b=>b.link.includes('junyiacademy.org')));
  }
  assert.deepEqual(['kang','hanlin','nani'].map(p=>getBook('math',p,1,2).order[0]),['m19','m20','m24']);
  assert.deepEqual(['kang','hanlin','nani'].map(p=>getBook('math',p,4,2).order.indexOf('m95')+1),[6,7,7]);
});

test('English starter books and middle/upper grade series reflect different teaching sequences',()=>{
  const k=volumes('english','kang'),h=volumes('english','hanlin');
  assert.deepEqual([k[0].series,k[3].series,k[4].series,k[11].series],['Cool ABC 1','Cool ABC 4','Wonder World 1','Wonder World 8']);
  assert.deepEqual([h[0].series,h[3].series,h[4].series,h[11].series],['Hooray 1','Hooray 4','Here We Go 1','Here We Go 8']);
  assert.ok([...k,...h].every(b=>b.chapters.length===4));
  assert.equal(k[0].chapters[2].title,'字母 G–I');
  assert.equal(h[0].chapters[2].title,'字母 G–J');
  assert.equal(k[4].chapters[0].skill,'age');
  assert.equal(h[4].chapters[0].skill,'name');
  assert.ok(volumes('english','nani').every(b=>b.chapters.length===0&&b.link.includes('naer.edu.tw')));
});

test('HESS is English-only with four Fun World and eight Super Fun volumes',()=>{
  assert.equal(publishersFor('english').hess,'何嘉仁');
  assert.ok(!Object.hasOwn(publishersFor('math'),'hess'));
  assert.throws(()=>getBook('math','hess',3,2),RangeError);
  const books=volumes('english','hess');
  for(const [i,book] of books.entries()){
    assert.equal(book.series,i<4?'Fun World '+(i+1):'Super Fun '+(i-3));
    assert.equal(book.chapters.length,4);
    assert.deepEqual(book.chapters.map(c=>c.topic),i<4?[null,null,null,null]:[1,1,2,2]);
  }
  assert.deepEqual(books.map(b=>b.order[0]),['abc','nop','abc2','nop2','name','tools','family','toys','weekday','action','country','past']);
  assert.deepEqual(books[10].order,['country','hobby','groceries','breakfast']);
  assert.deepEqual(books[11].order,['past','where','future','owner']);
  const all=books.flatMap(b=>b.chapters);
  assert.equal(new Set(all.map(c=>c.audio)).size,48);
  assert.equal(new Set(all.flatMap(c=>c.items.slice(0,2).map(i=>i.voice))).size,96);
  assert.ok(all.every(c=>c.audio==='hess-'+c.skill));
  assert.equal(Island.bookXP(key=>key===bookKey('english')?{progress:Object.fromEntries(all.map(c=>[c.skill,{done:true}]))}:{}),96);
});

test('HESS searches, bookmarks, alternate recordings and edited topics stay in the right volume',()=>{
  const {chapters}=getBook('english','hess',3,1);
  const alternate=getBook('english','hanlin',3,1).chapters[0];
  assert.equal(chapters[0].skill,alternate.skill);
  assert.notEqual(chapters[0].items[0].voice,alternate.items[0].voice);
  for(const term of ['Lesson 3','L03','第３課','身高']){
    assert.deepEqual(chapters.filter(c=>matchChapter(c,term)).map(c=>c.n),[3]);
  }
  assert.deepEqual(chapters.filter(c=>matchChapter(c,'Topic 2')).map(c=>c.n),[3,4]);
  const custom={'hess-3-1':{1:'height',2:'pet'}};
  const adjusted=getBook('english','hess',3,1,custom).chapters;
  assert.equal(adjusted[0].audio,'hess-height');
  assert.equal(adjusted[1].skill,'pet');
  assert.equal(adjusted[1].audio,undefined);
  assert.equal(getBook('english','hess',3,2,custom).chapters[0].skill,'tools');
  assert.equal(getBook('english','nani',3,1,{'nani-3-1':{2:'height'}}).chapters[0].audio,'hess-height');
});

test('different listening exercises keep separate checklists and preserve old credit in either order',()=>{
  const [old,fresh]=['hanlin','hess'].map(p=>getBook('english',p,3,1).chapters[0]);
  const legacy={done:true,review:true};
  assert.equal(practiceStatus(legacy,fresh),undefined);
  for(const [first,second] of [[old,fresh],[fresh,old]]){
    let record=first===old?legacy:updatePractice(null,first,true,true);
    const read=k=>k===bookKey('english')?{progress:{name:record}}:{};
    assert.equal(Island.bookXP(read),2);
    assert.equal(practiceStatus(record,second),undefined);
    record=updatePractice(record,second,true,false);
    assert.deepEqual(practiceStatus(record,second),{done:false,review:true});
    record=updatePractice(record,second,false,true);
    assert.deepEqual(practiceStatus(record,second),{done:true,review:false});
    assert.deepEqual(practiceStatus(record,first),legacy);
    assert.equal(Island.bookXP(read),2);
  }
});

test('all 476 chapter links resolve to ten distinct questions with matching tips and complete audio',()=>{
  let total=0;
  for(const [subject,bank] of Object.entries(skills)){
    const covered=new Set();
    for(const p of Object.keys(publishersFor(subject)).filter(p=>p!=='free'))for(const b of volumes(subject,p)){
      assert.equal(new Set(b.order).size,b.chapters.length);
      assert.equal(new URL(b.link).protocol,'https:');
      b.chapters.forEach((c,i)=>{
        total++;covered.add(c.skill);
        assert.equal(c.n,i+1);
        assert.ok(!c.edited&&c.tip&&c.title);
        assert.equal(c.items.length,10);
        assert.equal(new Set(c.items.map(q=>(q.voice||q.prompt).toLowerCase())).size,10,c.title);
        assert.notEqual(c.items[0].answers[0],c.items[1].answers[0]);
        c.items.forEach((item,n)=>{
          assert.ok(item.prompt&&item.tip);
          assert.equal(new Set(item.answers).size,3,c.title);
          assert.ok(item.answers.every(a=>a.trim()&&!/NaN|undefined/.test(a)));
          if(subject==='english'){
            assert.ok(item.voice);
            if(n<2)assert.equal(item.clip,(c.audio||c.skill)+'-'+n);
            assert.ok(statSync(new URL('../school/listen/'+item.clip+'.mp3',import.meta.url)).size>1000);
          }
        });
      });
    }
    assert.deepEqual(covered,new Set(Object.keys(bank)));
  }
  assert.equal(total,476);
});

test('corrections and custom entries are strictly scoped to one volume and valid topic IDs',()=>{
  const custom={'nani-3-2':{5:'class',3:'__proto__',17:'transport'},'kang-4-2':{1:'m95',2:'missing',11:'m80'}};
  const book=getBook('english','nani',3,2,custom);
  assert.deepEqual(book.chapters.map(c=>[c.n,c.skill,c.edited]),[[5,'class',true]]);
  assert.equal(getBook('english','nani',3,1,custom).chapters.length,0);
  const k=getBook('math','kang',4,2,custom);
  assert.deepEqual(k.chapters.filter(c=>c.edited).map(c=>c.n),[1,11]);
  assert.equal(getBook('math','kang',4,2).chapters[0].skill,'m90');
  assert.equal(getBook('math','nani',3,2,custom).chapters[4].skill,'m65');
  assert.notEqual(bookKey('math'),bookKey('english'));
});

test('a teacher bookmark takes precedence over auto-resume and invalid bookmarks are ignored',()=>{
  const {chapters}=getBook('math','kang',4,2);
  const saved={m95:{done:true}};
  assert.equal(selectChapter(chapters,{},6).n,6);
  assert.equal(selectChapter(chapters,saved,6).n,7);
  assert.equal(selectChapter(chapters,saved,6,6).n,6);
  assert.equal(selectChapter(chapters,saved,6,15).n,7);
  assert.equal(selectChapter([],{},0),undefined);
  for(const term of ['６','第 6 單元','周長','面積'])assert.ok(matchChapter(chapters[5],term));
  assert.ok(matchChapter(getBook('english','kang',3,1).chapters[0],'Unit 01'));
});

test('replaying a topic across publishers shares review status and counts growth once',()=>{
  const s={};
  const read=k=>s[k];
  const k=getBook('math','kang',4,2).order[5],h=getBook('math','hanlin',4,2).order[6];
  const progress={};
  s[bookKey('math')]={progress};
  progress[k]=mark(null,true,false);
  assert.equal(Island.bookXP(read),0);
  progress[k]=mark(progress[k],true,true);
  assert.equal(Island.bookXP(read),2);
  assert.ok(progress[h].review);
  progress[h]=mark(progress[h],false,true);
  assert.equal(Island.bookXP(read),2);
  assert.equal(progress[k].review,false);
  s[bookKey('english')]={progress:{age:{done:true},abc:{done:'yes'}}};
  assert.equal(Island.bookXP(read),4);
});

test('each topic gets eight extras with valid answer choices, including custom English maps',()=>{
  assert.deepEqual(new Set(Object.keys(mathPool)),new Set(Object.keys(skills.math)));
  assert.deepEqual(new Set(Object.keys(listeningPool)),new Set(Object.keys(skills.english)));
  assert.equal(Object.values(mathPool).flat().length,1024);
  assert.equal(new Set(Object.values(listeningPool).flat().map(q=>q.clip)).size,568);
  const value=s=>{
    const fraction=s.match(/^(\d+)\/(\d+)$/);
    return fraction?+fraction[1]/+fraction[2]:Number.isFinite(+s)?+s:s;
  };
  for(const [key,list] of Object.entries({...mathPool,...listeningPool})){
    assert.equal(list.length,8);
    for(const item of list){
      assert.equal(new Set(item.answers.map(value)).size,3,key+' '+item.prompt);
      assert.ok(!/[#@]|NaN|undefined/.test([item.prompt,item.tip,item.voice,...item.answers].join(' ')));
    }
    if(listeningPool[key]){
      const c=getBook('english','nani',2,1,{'nani-2-1':{9:key}}).chapters[0];
      assert.equal(c.items.length,10);
      assert.deepEqual(c.items.slice(2),list);
    }
  }
});

test('five rounds exhaust the deck, including an interrupted visit, without an immediate boundary repeat',()=>{
  for(const list of [getBook('english','hess',1,2),getBook('math','nani',6,1)]){
    for(const {items} of list.chapters){
      let history,previous=[0,1];
      for(let cycle=0;cycle<30;cycle++){
        const seen=new Set();
        for(let n=1;n<=5;n++){
          const draw=drawRound(items,history);
          assert.equal(draw.round,n);
          assert.equal(draw.total,5);
          assert.equal(draw.items.length,2);
          const ids=draw.items.map(item=>items.indexOf(item));
          for(const id of ids){
            assert.ok(id>=0&&!seen.has(id)&&!previous.includes(id));
            seen.add(id);
          }
          previous=ids;
          history=JSON.parse(JSON.stringify(draw.history));
          assert.equal(history.length,n*2);
        }
        assert.equal(seen.size,10);
      }
      for(const bad of ['abc',[2],[-1,9],[0,10],[3,3],[{},1]]){
        assert.equal(drawRound(items,bad).round,1);
      }
    }
  }
});

test('variable math problems match independent calculations',()=>{
  const check=(id,answer)=>{
    for(const {prompt,answers} of mathPool['m'+id]){
      const values=prompt.match(/\d+(?:\.\d+)?/g).map(Number);
      assert.equal(+answers[0],+answer(prompt,...values).toFixed(6),prompt);
    }
  };
  check(31,(p,x,y)=>p.includes('−')?x-y:x+y);
  check(66,(p,x,y)=>p.includes('剩')?x%y:Math.floor(x/y));
  check(95,(p,x,y)=>p.includes('圍')?2*(x+y):x*y);
  check(110,(p,x,y)=>p.includes('−')?x-y:x+y);
  check(118,(p,x,y)=>p.includes('三角')?x*y/2:x*y);
  check(124,(_,x,y,z)=>Math.max(Math.abs(y-x),Math.abs(z-y)));
  check(143,(_,x,y)=>x/y);
  check(150,(_,x,h,y,k)=>(x*h+y*k)/(h+k));
  check(157,(p,x,y)=>p.includes('雞有')?(4*x-y)/2:(y-2*x)/2);
});
