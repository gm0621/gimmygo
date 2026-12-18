import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const file=path=>new URL('../'+path,import.meta.url);
const read=path=>readFileSync(file(path),'utf8');

test('GimmyGo has two independent entry points and all local page assets resolve',()=>{
  const home=read('index.html');
  assert.deepEqual([...home.matchAll(/class="door [^"]+" href="([^?"]+)/g)].map(m=>m[1]),['english/','math/']);
  for(const path of ['index.html','english/index.html','english/grade.html','math/index.html','campus/basic.html','campus/index.html','fruit/index.html']){
    const html=read(path);
    assert.match(html,/<title>[^<]*GimmyGo/);
    assert.match(html,/brand\/icon\.svg/);
    assert.doesNotMatch(html,/\bBuddy\b/);
    for(const [,link] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
      const url=new URL(link,file(path));
      if(url.protocol!=='file:')continue;
      if(url.pathname.endsWith('/'))url.pathname+='index.html';
      assert.ok(statSync(url).size>0,link);
    }
  }
  for(const [,line] of home.matchAll(/data-say="(\w+)"/g))assert.ok(statSync(file('brand/'+line+'.mp3')).size>0);
});

function openReport(subject){
  const reads=[];
  const seed={'buddy1.cases':{0:{step:4}},'buddy1.campus':{0:{step:3}},'buddy1.fruit':{step:2},
    'buddy1.summers':{steps:[0,4,1]},'buddy1.math':{steps:[4,0,2,-1],review:[2,0,9]}};
  const report={},nav={},dialog={setAttribute(){},querySelector:()=>({}),showModal(){}};
  const document={
    body:{classList:{contains:key=>key===subject},append(){}},
    getElementById:id=>({report,nav})[id],createElement:()=>dialog,dispatchEvent(){},querySelectorAll:()=>[]
  };
  const localStorage={getItem(key){reads.push(key);return JSON.stringify(seed[key])}};
  const sources=subject==='math'?['common.js','math/lessons.js','math/state.js','math/summers.js','math/summer-state.js']:['common.js','fair/stamps.js'];
  runInNewContext(sources.map(read).join('\n'),{document,localStorage,Event:class{}});
  report.onclick();
  return {reads,html:dialog.innerHTML};
}

test('English report resumes all three English courses without reading math',()=>{
  const {reads,html}=openReport('english');
  assert.deepEqual([...new Set(reads)].sort(),['buddy1.campus','buddy1.cases',...Array.from({length:6},(_,i)=>'buddy1.fairEnglish'+(i+1)),'buddy1.fruit']);
  assert.match(html,/英文園遊會/);
  for(const status of ['英文學習紀錄','已完成 4 / 8 步','已完成 3 / 6 題','已完成 2 / 6 關'])assert.ok(html.includes(status));
  assert.doesNotMatch(html,/星鯨|數學|#tower/);
});

test('Math report separates elementary adventures from junior voyages and counts review questions',()=>{
  const {reads,html}=openReport('math');
  assert.deepEqual(reads,['buddy1.math','buddy1.summers']);
  assert.match(html,/六個夏天 · 收集 1 \/ 6 個音符/);
  assert.equal(html.match(/#summer-/g).length,6);
  assert.match(html,/已點亮 1 \/ 6 座/);
  assert.match(html,/★ 4 \/ 8 題 · 複習 1 題/);
  assert.match(html,/2 \/ 8 題 · 複習 1 題/);
  assert.equal(html.match(/#tower-/g).length,6);
  assert.doesNotMatch(html,/英文|水果|campus/);
});
