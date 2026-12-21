import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {getBook,skills,bookKey,selectChapter,matchChapter,mark} from '../school/books.mjs';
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

test('all 428 chapter links resolve to playable activities with two distinct questions and complete audio',()=>{
  let total=0;
  for(const [subject,bank] of Object.entries(skills)){
    const covered=new Set();
    for(const p of ['kang','hanlin','nani'])for(const b of volumes(subject,p)){
      assert.equal(new Set(b.order).size,b.chapters.length);
      assert.equal(new URL(b.link).protocol,'https:');
      b.chapters.forEach((c,i)=>{
        total++;covered.add(c.skill);
        assert.equal(c.n,i+1);
        assert.ok(!c.edited&&c.tip&&c.title);
        assert.equal(c.items.length,2);
        assert.notEqual(c.items[0].answers[0],c.items[1].answers[0]);
        c.items.forEach((item,n)=>{
          assert.ok(item.prompt);
          assert.equal(new Set(item.answers).size,3,c.title);
          assert.ok(item.answers.every(a=>a.trim()&&!/NaN|undefined/.test(a)));
          if(subject==='english'){
            assert.ok(item.voice);
            assert.ok(statSync(new URL('../school/listen/'+c.skill+'-'+n+'.mp3',import.meta.url)).size>1000);
          }
        });
      });
    }
    assert.deepEqual(covered,new Set(Object.keys(bank)));
  }
  assert.equal(total,428);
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
