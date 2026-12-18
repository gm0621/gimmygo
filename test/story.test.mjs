import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const file=path=>new URL('../campus/'+path,import.meta.url);
const source=['cases','routes','detective','portrait','clues'].map(name=>readFileSync(file(name+'.js'),'utf8')).join('\n');
function season(db={}){
  const store={getLocal:k=>db[k]||{},putLocal(k,v){db[k]=structuredClone(v);return true}};
  return runInNewContext('let canSave;\n'+source+
    '\n;({agent,storyPaths,solveLead,currentLead,caseFile,leads,growth,epilogue,available,equip,portrait,clueIcon})',store);
}
test('every lead changes evidence and writing and has a voiced question, reward and ending',()=>{
  const s=season(),paths=s.storyPaths;
  assert.equal(paths.length,6);
  for(const [i,pair] of paths.entries()){
    assert.equal(pair.length,2);
    const notes=[];
    for(const [n,p] of pair.entries()){
      assert.ok(statSync(file('clips/'+i+'-path'+n+'.mp3')).size>20000);
      assert.ok(p.speaker&&p.question&&p.line&&p.hint&&p.find&&p.end&&p.options[p.answer]);
      assert.equal(new Set(p.options).size,3);
      if(i<5)assert.equal(p.hook.length,2);
      assert.doesNotMatch(s.clueIcon(i,n),/undefined/);
      s.solveLead(i,n);
      const c=s.caseFile(i);
      assert.equal(c.proof,p.proof);
      assert.ok(c.text[c.proof[0]]);
      notes.push(c.note[0]);
      for(const cue of c.note.slice(3))assert.match(c.note[2],new RegExp('\\b('+cue+')s?\\b','i'));
    }
    assert.notEqual(notes[0],notes[1]);
    for(const key of ['label','line','speaker','end','find'])assert.notEqual(pair[0][key],pair[1][key]);
    assert.notEqual(pair[0].proof[0],pair[1].proof[0]);
  }
});
test('switching paths never doubles XP or mutates older progress',()=>{
  const cases={0:{step:4,review:[2]},2:{step:8,done:true}};
  const db={cases:structuredClone(cases)},s=season(db);
  assert.equal(s.growth().xp,120);
  assert.ok(s.available(2));
  assert.equal(s.currentLead(0),undefined);
  assert.equal(s.solveLead(0,0),true);
  assert.equal(s.solveLead(0,1),true);
  assert.equal(s.solveLead(0,0),false);
  assert.equal(s.growth().xp,160);
  const restored=season(db);
  assert.equal(restored.leads(),2);
  assert.equal(restored.currentLead(0).speaker,'Leo');
  assert.deepEqual(db.cases,cases);
});
test('wardrobe locks, swaps by slot and rejects invalid persisted values',()=>{
  const db={detective:{animal:9,scene:3,coat:'bad',worn:[0,5,1],solved:[8,-1,'bad'],active:[1,9,0]}};
  const s=season(db);
  assert.equal(s.agent.animal+s.agent.scene+s.agent.coat,0);
  assert.equal(s.leads(),0);
  s.equip(0);
  assert.deepEqual([...s.agent.worn],[null,null,null]);
  for(const i of [0,1,2,3]){s.solveLead(i,1);s.equip(i)}
  assert.deepEqual([...season(db).agent.worn],[3,1,2]);
  assert.doesNotMatch(s.portrait(),/undefined|NaN/);
  s.equip(1);assert.deepEqual([...s.agent.worn],[3,null,2]);
});
test('three ordinary finales and a hidden one, maximum 720 XP',()=>{
  const cases=Array.from({length:6},()=>({done:true,step:8}));
  for(const [pattern,ending] of [['000000','物證'],['111111','證人'],['010101','平衡']]){
    const s=season({cases});
    [...pattern].forEach((n,i)=>s.solveLead(i,+n));
    assert.ok(s.epilogue()[0].startsWith(ending));
    assert.equal(s.growth().xp,600);
    [...pattern].forEach((n,i)=>s.solveLead(i,1-n));
    assert.match(s.epilogue()[0],/隱藏/);
    assert.equal(s.growth().xp,720);
    assert.equal(s.growth().level,8);
    assert.equal(s.growth().left,0);
  }
});
