import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const file=path=>new URL('../'+path,import.meta.url);
const cases=runInNewContext(readFileSync(file('campus/cases.js'),'utf8')+';mysteries');
const common=readFileSync(file('common.js'),'utf8');
test('six independent challenges and one solvable final code',()=>{
  assert.equal(cases.length,6);
  assert.equal(cases.map(c=>c.letter).sort().join(''),[...'FUTURE'].sort().join(''));
  assert.equal(new Set(cases.flatMap(c=>c.words.map(([word])=>word))).size,60);
});
for(const [i,c] of cases.entries()){
  test(c.title+' has coherent options, presentations, and audio files',()=>{
    assert.ok(common.includes(c.title));
    assert.equal(c.words.length,10);
    assert.equal(c.dialogue.length,4);
    const count=c.text.join(' ').split(/\s+/).length;
    assert.ok(count>=80 && count<=150);
    assert.ok(c.text[c.proof[0]]);
    assert.ok(c.edit[0].split(' ')[c.edit[1]]);
    for(const q of [c.listen,c.grammar,c.read,c.quiz]){
      assert.ok(q[1][q[2]]);
      assert.equal(new Set(q[1]).size,q[1].length);
    }
    assert.ok(!c.order[1].includes(c.order[2]));
    assert.equal(c.talk.length,6);
    for(const key of c.note.slice(3))assert.match(c.note[2],new RegExp('\\b('+key+')s?\\b','i'));
    for(const clip of ['listen','ask','a','b','model',...c.words.map((_,j)=>'word'+j)]){
      assert.ok(statSync(file('campus/clips/'+i+'-'+clip+'.mp3')).size>3000);
    }
  });
}
