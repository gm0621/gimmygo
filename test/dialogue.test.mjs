import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {hear,choicesFor,boxAnswers,spokenLabel} from '../speech/dialogue.mjs';
import {project,signal} from '../world/repairs.mjs';

const path=s=>s.split(' ').map(sound=>({sound}));
const boxes=boxAnswers(signal(project('1-1'),1).choices,1);
const say=(s,options=boxes,mode)=>hear(options,path(s),mode);
const no={retry:'speech'};

test('recognition compares all choices, including the distractors, in their current order',()=>{
  for(const [sound,key,index] of [['R EH D','red',0],['B L UW','blue',1],['G R IY N','green',2]]){
    const hit=say(sound);
    assert.equal(hit.index,index);
    assert.equal(hit.line,key);
    assert.equal(hit.clear,true);
    assert.equal(say(sound,[...boxes].reverse()).index,2-index);
  }
  for(const shape of ['B L UW P L IY Z','AY CH UW Z B L UW','DH AH B L UW B AA K S']){
    assert.equal(say(shape).index,1);
    assert.equal(say(shape).clear,true);
  }
});

test('reject silence, unrelated speech, incomplete frames, filler and ambiguous choices',()=>{
  assert.deepEqual(hear(boxes,[]),no);
  for(const line of ['AH','HH AY','AY CH UW Z','P L IY Z','N AH M B ER','EH L AH F AH N T','B L UW R EH D']){
    assert.deepEqual(say(line),no,line);
  }
  assert.deepEqual(say('B L UW',[boxes[1],boxes[1]]),no);
  assert.deepEqual(say('B L UW',choicesFor(['blue','藍色'])),no);
});

test('near matches offer practice with the relevant word and location, never direct submission',()=>{
  for(const [sound,position] of [['G L UW','start'],['B UW','mid'],['B L','end'],['AY CH UW Z G L UW','start']]){
    const hit=say(sound);
    assert.equal(hit.practice.word,'blue');
    assert.equal(hit.practice.position,position);
    assert.equal(hit.clear,false);
  }
  const hit=say('G UH D N AY T',choicesFor(['👋 打招呼','🌙 道晚安','🚪 說再見']));
  assert.equal(hit.index,1);
  assert.equal(hit.clear,true);
});

test('numbers represent answers, ordinal phrases select positions and commands never choose a card',()=>{
  const math=choicesFor(['5','8','2']);
  assert.equal(say('T UW',math).index,2);
  assert.equal(say('N AH M B ER T UW',math).index,1);
  assert.equal(say('DH IY AA G AH',math).index,1);
  assert.equal(say('DH IY AA G AH',math).english,false);
  assert.deepEqual(say('G EY W AH T IY SH UH',math),{command:'hint'});
  assert.deepEqual(say('S AY T IH NG IH T S',math),{command:'repeat'});
  assert.deepEqual(say('HH EH L P',math,{hint:false}),no);
  assert.equal(spokenLabel('24 公分'),'twenty four');
  assert.equal(spokenLabel('2/3'),'');
  assert.equal(spokenLabel('−3'),'');
  assert.equal(spokenLabel('5 − 3 = 2'),'');
  assert.equal(spokenLabel('水'),'water');
  assert.equal(spokenLabel('2.5'),'');
});

test('spoken cargo amounts have a demo for every slot, no ordinal shortcuts',()=>{
  const opts=choicesFor(Array.from({length:8},(_,i)=>i+1));
  const window={};
  runInNewContext(readFileSync(new URL('../classroom/lines.js',import.meta.url),'utf8'),{window});
  for(const o of [...boxes,...opts]){
    const id='example-'+o.names[0];
    assert.equal(window.GimmyLines[id],o.names[0]);
    assert.ok(existsSync(new URL('../classroom/voice/'+id+'.mp3',import.meta.url)));
  }
  assert.deepEqual(say('N AH M B ER T UW',opts,{cargo:true}),no);
  assert.equal(say('T UW',opts,{cargo:true}).index,1);
});

test('the short form of an island answer must identify one box, across all seasons and grades',()=>{
  for(let grade=1;grade<=6;grade++)for(let season=1;season<=11;season++)for(let day=1;day<=28;day++){
    const {choices}=signal(project(season+'-'+day),grade);
    const options=boxAnswers(choices,grade),used=new Map();
    for(const [i,o] of options.entries())for(const name of o.names){
      if(used.has(name))assert.equal(used.get(name),i,name);
      used.set(name,i);
    }
  }
});
