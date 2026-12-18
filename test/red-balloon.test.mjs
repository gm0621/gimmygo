import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const file=name=>new URL('../fair/'+name,import.meta.url);
const env={raw:{}};
const {chapters,farewell,storyState,hasScene,yearEcho,nextYear}=
  runInNewContext(readFileSync(file('story.js'),'utf8')+';({chapters,farewell,storyState,hasScene,yearEcho,nextYear})',{getLocal:()=>env.raw});
const rows=()=>Array.from({length:6},()=>({started:false,step:0,earned:false}));
test('six illustrated years have two choices, playable audio and four narrative beats each',()=>{
  assert.ok(statSync(file('years.webp')).size>10000);
  assert.equal(chapters.length,6);
  for(const [i,c] of chapters.entries()){
    assert.ok(c.role&&c.start&&c.close&&c.alt&&c.next);
    assert.equal(c.beats.length,4);
    assert.equal(c.routes.length,2);
    assert.notEqual(c.routes[0].reward,c.routes[1].reward);
    for(const [j,r] of c.routes.entries()){
      assert.equal(r.answers.length,2);
      assert.ok(r.answers[r.a]&&r.tip&&r.end&&r.echo&&r.en);
      assert.ok(statSync(file('voices/'+(i+1)+'-'+j+'.mp3')).size>1000);
    }
  }
  assert.equal(farewell.length,2);
  for(const [i,l] of farewell.entries()){
    assert.ok(l.text&&l.zh&&l.reply);
    assert.ok(statSync(file('voices/letter-'+i+'.mp3')).size>1000);
  }
});
test('a memory only appears if that year and its selected story have been completed',()=>{
  const all=rows();
  for(const j of [0,1]){
    env.raw={checked:63,choices:Array(6).fill(j)};
    const state=storyState();
    assert.equal(yearEcho(state,0,all),'');
    for(let i=1;i<6;i++){
      all[i-1].earned=false;
      assert.equal(yearEcho(state,i,all),'');
      all[i-1].earned=true;
      assert.equal(yearEcho(state,i,all),chapters[i-1].routes[j].echo);
      assert.equal(yearEcho({...state,checked:0},i,all),'');
    }
  }
});
test('direct grade access, resume, existing stamps, missing chapters and graduation',()=>{
  env.raw={};
  const all=rows();
  assert.equal(nextYear(all,storyState()),1);
  all[0]={step:4,started:true,earned:true};
  assert.equal(nextYear(all,storyState()),2);
  all[2]={step:1,started:true,earned:false};
  assert.equal(nextYear(all,storyState()),3);
  env.raw={last:6,checked:32,choices:[null,null,null,null,null,0]};
  assert.equal(nextYear(all,storyState()),6);
  all[5]={step:4,earned:true,started:true};
  assert.equal(nextYear(all,storyState()),3);
  for(const row of all){row.step=4;row.earned=true}
  assert.equal(nextYear(all,storyState()),0);
});
test('unusable saved choices cannot inject text or unlock memories',()=>{
  env.raw={checked:999,choices:[{},'1',-1,50],last:7,letter:'1'};
  const state=storyState();
  assert.equal(state.last,0);
  assert.equal(state.letter,null);
  assert.ok(state.choices.every((x,i)=>x===null&&!hasScene(state,i)));
});
