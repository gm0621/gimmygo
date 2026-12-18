import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {words,grade} from '../speech/score.mjs';

const url=file=>new URL('../'+file,import.meta.url);
const read=file=>readFileSync(url(file),'utf8');
const store={};
const {lessons,fairStamps,fairArt,gradeProgress,gradeURL,fairReport}=
  runInNewContext(['art','stamps','english'].map(file=>read('fair/'+file+'.js')).join('\n')+
    ';({lessons,fairStamps,fairArt,gradeProgress,gradeURL,fairReport})',{getLocal:key=>store[key]||{}});

test('six independent English lessons, each with a warm-up, four puzzles and a speaking line',()=>{
  assert.equal(lessons.length,6);
  assert.equal(fairStamps.length,6);
  const correct=[[1,2,0,1],[2,1,0,null],[2,0,1,null],[1,2,0,null],[1,2,0,null],[1,2,0,null]];
  for(const [i,lesson] of lessons.entries()){
    assert.equal(lesson.tasks.length,4);
    assert.equal(lesson.words.length,3);
    assert.ok(lesson.intro&&lesson.meaning&&lesson.outro);
    assert.ok(lesson.tasks.some(q=>q.audio));
    assert.doesNotMatch(fairArt(fairStamps[i].art),/undefined/);
    assert.ok(gradeURL(i+1).endsWith('#'+(i+1)));
    for(const [j,q] of lesson.tasks.entries()){
      assert.ok(q.ask&&q.hint&&q.why);
      assert.equal(q.a??null,correct[i][j]);
      if(q.order){
        assert.equal(q.order.join(' '),lesson.line);
        assert.equal(new Set(q.order).size,q.order.length);
      }else{
        const choices=q.options||q.pictures||q.amounts;
        assert.equal(new Set(choices).size,3);
        assert.ok(choices[q.a]);
        for(const picture of q.pictures||[])assert.doesNotMatch(fairArt(picture),/undefined/);
      }
    }
  }
});

test('all clue, warm-up and read-aloud recordings have matching files and AI word references',()=>{
  const hasAudio=file=>assert.ok(statSync(url(file)).size>1000,file);
  for(const [i,lesson] of lessons.entries()){
    const clip=id=>hasAudio('fair/audio/'+(i+1)+'-'+id+'.mp3');
    clip('say');
    lesson.words.forEach((_,j)=>clip('word'+(j+1)));
    lesson.tasks.forEach((q,j)=>{if(q.audio)clip(j+1)});
    const tokens=lesson.line.toLowerCase().match(/[a-z']+/g);
    for(const t of tokens){
      assert.ok(words[t]?.[1],t);
      hasAudio('speech/words/'+t+'.mp3');
    }
    const expected=tokens.flatMap(t=>words[t][0].split(' ').map(sound=>({sound})));
    const out=grade(tokens,expected);
    assert.equal(out.score,100);
    assert.ok(out.detail.every(w=>w.clear));
  }
});

test('progress and stamps are independent and invalid local data does not create a pass',()=>{
  store.fairEnglish1={step:2,review:15};
  store.fairEnglish2={step:4,review:0};
  store.fairEnglish3={step:7,assisted:-5,review:'wrong'};
  store.fairEnglish5={step:1,earned:true};
  assert.equal(gradeProgress(1).review,3);
  assert.equal(gradeProgress(2).earned,true);
  assert.equal(gradeProgress(3).step,0);
  assert.equal(gradeProgress(3).earned,false);
  assert.equal(gradeProgress(5).earned,true);
  assert.equal(gradeProgress(6).started,false);
  assert.match(fairReport(),/已集章 2 \/ 6/);
  assert.equal(fairReport().match(/class="reportLine"/g).length,6);
  assert.doesNotMatch(fairReport(),/math|星鯨/);
});
