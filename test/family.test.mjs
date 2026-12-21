import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {allowed,safeState,equal,merge,resumePath} from '../family/merge.mjs';
import {readable} from '../school/exam-history.mjs';

test('sync allowlist includes each saved course and excludes login, drafts and unrelated site data',()=>{
  for(const key of ['buddy1.fairEnglish6-4','buddy1.summers','buddy1.math','buddy1.cases','buddy1.fruit',
    'gimmygo.books.math.v1','gimmygo.world.v1','gimmygo.post.v1','gimmygo.school.english.v1',
    'gimmygo.school.math.v1.last','gimmygo.school.math.v1.selection','gimmygo.learning.english.v1'])assert.ok(allowed.test(key),key);
  for(const key of ['other.site','gimmygo.parent.v1','gimmygo.device.v1','gimmygo.kid.123','gimmygo.exam.v1.math.kang.1.1','buddy1.fairEnglish7','buddy1.token'])assert.ok(!allowed.test(key),key);
  assert.equal(safeState({one:{choices:[1,2],name:'橘子'}}),true);
  assert.equal(safeState(JSON.parse('{"__proto__":{"x":1}}')),false);
  assert.equal(safeState({k:'<img>'}),false);
});

test('guest data survives pairing, two learners use independent keys, stale tabs cannot write',()=>{
  const data=new Map(),source=readFileSync(new URL('../family/store.js',import.meta.url),'utf8');
  const localStorage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)};
  const open=()=>{
    const window={dispatchEvent(){}};
    runInNewContext(source,{URL,URLSearchParams,window,localStorage,Event,document:{currentScript:{src:'https://example.org/family/store.js'},addEventListener(){}},
      addEventListener(){},location:{pathname:'/school/progress.html',search:'?demo=1'}});
    return window.GimmyStore;
  };
  const guest=open(),key='buddy1.cases';
  guest.setItem(key,'guest');
  const pair=id=>localStorage.setItem(guest.key,JSON.stringify({id:id.repeat(36),token:'test',device:id}));
  pair('a');
  const a=open();
  assert.equal(a.getItem(key),null);
  assert.throws(()=>guest.setItem(key,'stale'));
  a.setItem(key,'child-a');
  pair('b');
  assert.throws(()=>a.setItem(key,'misdirected'));
  const b=open();
  assert.equal(b.getItem(key),null);
  b.setItem(key,'child-b');
  pair('a');
  assert.equal(open().getItem(key),'child-a');
  data.delete(guest.key);
  assert.equal(open().getItem(key),'guest');
});

test('concurrent updates keep progress in different units and combine school, story and daily achievements',()=>{
  const base={111:{mask:1},112:{mask:4}};
  const ours={111:{mask:3},112:{mask:4},113:{mask:8}};
  const theirs={111:{mask:5},112:{mask:6}};
  assert.deepEqual(merge(base,ours,theirs),{111:{mask:7},112:{mask:6},113:{mask:8}});
  assert.deepEqual(merge({steps:[0,0]},{steps:[2,0]},{steps:[1,4]}),{steps:[2,4]});
  assert.deepEqual(merge({}, {owned:['h1'],days:{50:2}},{owned:['f2'],days:{50:1}}),{days:{50:3},owned:['f2','h1']});
  assert.equal(equal({a:1,b:true},{b:true,a:1}),true);
  assert.equal(equal({a:1},{a:2}),false);
  assert.equal(merge({done:true},{done:true},{done:false}).done,false);
});

test('resume links stay on learning pages and omit unrelated parameters',()=>{
  for(const path of ['school/?v=25&grade=2&subject=math','math/?v=25#summer-4','english/grade.html?v=25#3-1','classroom/?mode=teach&subject=math'])assert.equal(resumePath(path),path);
  for(const path of ['https://example.com','//other','../family/','math/../../','javascript:alert(1)','school/?token=x','school/?exam=1','school/progress.html?child=foo'])assert.equal(resumePath(path),'');
});

test('invalid records from another device cannot contribute markup or bogus totals to a report',()=>{
  const entry={id:'entry',time:1,kind:'exam',subject:'math',grade:4,term:2,publisher:'kang',score:0,total:1,right:0,skipped:1,units:[],correct:[],mistakes:[{key:'foo',number:'<b>',choices:['1','2'],answer:'1'}]};
  assert.equal(readable(entry),false);
  assert.equal(readable({...entry,kind:'test'}),false);
});
