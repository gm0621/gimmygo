import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import {words,prepare,decode,grade} from '../speech/score.mjs';

const file=path=>new URL('../'+path,import.meta.url);
const phones=line=>line.split(' ').map(sound=>({sound}));
const fruits=['I like apples.','I like bananas.','I like oranges.'];
const course=readFileSync(file('campus/course.js'),'utf8');
const cases=runInNewContext(readFileSync(file('campus/cases.js'),'utf8')+';mysteries');
const lines=runInNewContext(course+';audioLines.map(a=>a[1])').concat(fruits,cases.map(c=>c.talk[2]));

test('all fifteen prompts have word audio, tips, and a complete phoneme reference',()=>{
  assert.equal(lines.length,15);
  for(const line of lines){
    const tokens=line.toLowerCase().match(/[a-z']+/g);
    const sounds=tokens.map(token=>{
      assert.ok(words[token]?.[1],token);
      assert.ok(statSync(file("speech/words/"+token.replace("'","")+".mp3")).size>1000);
      return words[token][0];
    });
    const out=grade(tokens,phones(sounds.join(' ')));
    assert.equal(out.score,100);
    assert.ok(out.detail.every(w=>w.clear));
  }
});
test('CTC collapses adjacent duplicates and retains repeats separated by blank',()=>{
  const logits=Float32Array.from([5,5,40,5,21,21].flatMap(k=>Array.from({length:43},(_,i)=>i===k?20:-20)));
  assert.deepEqual(decode(logits,43).map(p=>p.sound),['AY','AY','M']);
});
test('different fruit or missing fruit points to the fruit, preserving the matched words',()=>{
  for(const speech of ['AY L AY K B AH N AE N AH Z','AY L AY K V AH N AE N AH Z','AY L AY K','AY L AY K AO R IH N JH IH Z']){
    const out=grade(['I','like','apples'],phones(speech));
    assert.ok(out.score<80);
    assert.deepEqual(out.detail.map(w=>w.clear),[true,true,false]);
  }
});
test('accept common reduced vowels in connected speech',()=>{
  assert.equal(grade(['do','you','like','the','class'],phones('D AH Y UW L AY K DH IY K L AE S')).score,100);
});
test('silence, clicks, or insufficient phonetic evidence do not generate grades',()=>{
  const x=new Float32Array(16000);
  assert.equal(prepare(x),null);
  x[809]=1;
  assert.equal(prepare(x),null);
  for(const input of [[],phones('AY'),phones('T EH N D EH N T EH N')])
    assert.deepEqual(grade(['I','like','apples'],input),{retry:'speech'});
});
test('model and runtime assets match the pinned releases',()=>{
  const hash=createHash('sha256');
  for(const suffix of ['aa','ab','ac','ad']) hash.update(readFileSync(file('speech/model/hubert-'+suffix)));
  assert.equal(hash.digest('hex'),'87d0debefeef6ebbc2b5e5bcdafeeebf171714c424abe517c66cedac198eba06');
  assert.equal(createHash('sha256').update(readFileSync(file('speech/ort/ort-wasm-simd-threaded.wasm'))).digest('hex'),
    '4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d');
});
