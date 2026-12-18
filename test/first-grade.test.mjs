import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {words,grade} from '../speech/score.mjs';

const file=path=>new URL('../'+path,import.meta.url);
const data={};
const src=['brand/first-grade','fair/first','fair/stamps','fair/art','math/lessons','math/state','math/summers','math/first','math/summer-state','math/summer-lab']
  .map(path=>readFileSync(file(path+'.js'),'utf8')).join('\n');
const {FirstGrade,firstRows,gradeProgress,fairArt,firstEnglish,readSummer,summerFirstRows,summerCount,summerPass,summerMatch,seaLab,tideTasks,firstTides}=
  runInNewContext(src+';({FirstGrade,firstRows,gradeProgress,fairArt,firstEnglish,readSummer,summerFirstRows,summerCount,summerPass,summerMatch,seaLab,tideTasks,firstTides})',
    {getLocal:key=>data[key]||{}});

test('first-year English keeps the original stamp and isolates choices, review and progress per lesson',()=>{
  data.fairEnglish1={step:4};
  data['fairEnglish1-3']={step:2,review:15,choice:0};
  assert.equal(FirstGrade.next(firstRows()),3);
  assert.equal(gradeProgress(1,3).review,3);
  assert.equal(gradeProgress(1,2).review,0);
  assert.equal(gradeProgress(1,3).choice,0);
  assert.equal(FirstGrade.count(firstRows()),1);
  data['fairEnglish1-3']={step:4};
  assert.equal(FirstGrade.next(firstRows()),2);
  assert.equal(gradeProgress(2).earned,false);
  assert.doesNotMatch(FirstGrade.shelf('english',firstRows()),/firstGift/);
  data['fairEnglish1-2']=data['fairEnglish1-4']={step:4};
  assert.equal(FirstGrade.next(firstRows()),0);
  assert.match(FirstGrade.shelf('english',firstRows()),/搖一搖金鈴鐺/);
});

test('all three English continuations have distinct choices, playable sounds and AI references',()=>{
  assert.equal(firstEnglish.length,3);
  const check=path=>assert.ok(statSync(file(path+'.mp3')).size>1400,path);
  for(const [i,c] of firstEnglish.entries()){
    const audio=id=>check('fair/audio/1-'+(i+2)+'-'+id);
    assert.equal(c.routes.length,2);
    assert.notEqual(c.routes[0].echo,c.routes[1].echo);
    c.routes.forEach((r,k)=>{assert.ok(r.answers[r.a]&&r.en&&r.end);audio('path'+k)});
    assert.equal(c.words.length,3);
    c.words.forEach(([,zh,art],j)=>{audio('word'+(j+1));assert.doesNotMatch(fairArt(art),/undefined/)});
    assert.equal(c.tasks.length,4);
    c.tasks.forEach((q,j)=>{
      audio(j+1);
      assert.ok(q.ask&&q.audio&&q.why&&q.hint&&c.beats[j]);
      if(q.order)assert.equal(q.order.join(' '),q.audio);
      else assert.equal(q.a,[[2,0,1,2],[1,2,0],[2,0,1,2]][i][j]);
      for(const pic of q.pictures||[])assert.doesNotMatch(fairArt(pic),/undefined/);
    });
    audio('say');
    const tokens=c.line.toLowerCase().match(/[a-z]+/g);
    const expected=tokens.flatMap(t=>{check('speech/words/'+t);return words[t][0].split(' ').map(sound=>({sound}))});
    assert.equal(grade(tokens,expected).score,100);
  }
});

test('the 24 new math problems accept the solutions and reject near misses',()=>{
  const keys=[[4,7,5,8],[0,3,7,1],[10,4,10,2],[14,2,16,4],[3,8,5,9],[1,4,9,1],[10,2,10,0],[17,2,19,1]];
  assert.equal(firstTides.length,3);
  for(const [i,c] of firstTides.entries()){
    assert.equal(c.beats.length,4);
    assert.equal(c.routes.length,2);
    for(const r of [0,1]){
      const tasks=tideTasks(6+i,r);
      assert.equal(tasks.length,4);
      tasks.forEach((q,j)=>{
        const answer=keys[i+1+r*4][j];
        const initial=seaLab.initial(q);
        assert.doesNotMatch(seaLab.draw(q,initial,r),/undefined|NaN/);
        if(Array.isArray(initial)){
          let v=initial;
          for(let h=q.start;h<answer-(q.kind==='school'?10:0);h++)v=seaLab.change(q,v,'toggle-'+h);
          assert.equal(summerMatch(q,v),true,q.ask);
          assert.equal(summerMatch(q,initial),false);
          if(q.start>0)assert.deepEqual(seaLab.change(q,v,'toggle-0'),v);
        }else{
          assert.equal(summerMatch(q,answer),true,q.ask);
          assert.equal(summerMatch(q,answer+1),false,q.ask);
        }
      });
    }
  }
});

test('old math saves and equipment survive all new routes, one note per year and one special gift',()=>{
  const s=readSummer({steps:Array(12).fill(4),worn:[3,4,5],end:2,choices:Array(6).fill(1)});
  assert.equal(FirstGrade.next(summerFirstRows(s)),2);
  for(let k=12;k<18;k++)for(let i=0;i<4;i++)summerPass(s,k,i,i===1);
  const back=readSummer(s);
  assert.equal(summerCount(back),6);
  assert.equal(back.end,2);
  assert.equal(back.review[17],2);
  assert.deepEqual([...back.worn],[3,4,5]);
  assert.equal(FirstGrade.count(summerFirstRows(back)),4);
  assert.match(FirstGrade.shelf('math',summerFirstRows(back)),/點亮水母夜燈/);
});
