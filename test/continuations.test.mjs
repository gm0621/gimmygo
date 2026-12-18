import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {words,grade} from '../speech/score.mjs';

const file=p=>new URL('../'+p,import.meta.url);
const src=['brand/first-grade','fair/art','fair/stamps','fair/first','fair/later','math/lessons','math/state',
  'math/summers','math/first','math/later','math/instruments','math/summer-state','math/summer-lab']
  .map(p=>readFileSync(file(p+'.js'),'utf8')).join('\n');
const {FirstGrade:book,englishYears,fairArt,englishChapter,readSummer,mathYears,summerPass,summerCount,
  summerSlot,summerGrade,summerPart,summerMatch,seaLab,laterTides,laterTasks}=
  runInNewContext(src+';({FirstGrade,englishYears,fairArt,englishChapter,readSummer,mathYears,summerPass,summerCount,summerSlot,summerGrade,summerPart,summerMatch,seaLab,laterTides,laterTasks})',{getLocal:()=>({})});

test('24 independent URLs per subject, 24 reversible math slots and a final memory after full completion',()=>{
  const slots=new Set();
  for(const subject of ['english','math']){
    const links=new Set(),rows=subject==='english'?englishYears():mathYears(readSummer());
    assert.equal(rows.length,6);
    assert.ok(statSync(file((subject==='math'?'math':'fair')+'/chapters.webp')).size>100000);
    for(let n=1;n<=6;n++){
      assert.equal(book.contents(subject,n).length,4);
      for(let p=1;p<=4;p++){
        links.add(book.url(subject,p,n));
        const g=summerSlot(n,p);
        slots.add(g);
        assert.equal(summerGrade(g),n);
        assert.equal(summerPart(g),p);
        assert.deepEqual([...book.resume(rows,n)],[n,p]);
        rows[n-1][p-1].earned=true;
      }
      assert.match(book.shelf(subject,rows[n-1],4,n),/firstSurprise/);
    }
    assert.equal(links.size,24);
    assert.match(book.journey(subject,rows),/24 堂全破/);
    assert.deepEqual([...book.resume(rows,6)],[6,0]);
  }
  assert.equal(slots.size,24);
});

test('new English episodes have recorded dialogue, listening tasks, sentence building and speech assets',()=>{
  const audio=p=>assert.ok(statSync(file(p+'.mp3')).size>1500,p);
  const correct=[[1,0,2],[2,0,1],[0,1,2],[1,2,0],[0,2,1],[1,2,0],[1,0,2],[2,1,0],[0,1,2],[1,2,0],[2,0,1],[0,2,1],[1,2,0],[0,1,2],[1,2,0]];
  for(let n=2;n<=6;n++)for(let p=2;p<=4;p++){
    const c=englishChapter(n,p),prefix='fair/audio/'+n+'-'+p+'-';
    assert.equal(c.routes.length,2);
    assert.equal(c.words.length,3);
    assert.equal(c.tasks.length,4);
    assert.notEqual(c.routes[0].echo,c.routes[1].echo);
    for(const [i,r] of c.routes.entries()){
      assert.equal(r.answers[r.a],r.correct);
      assert.ok(r.reward&&r.en&&r.echo&&r.pick);
      audio(prefix+'path'+i);
    }
    for(const [i,[en,zh,pic]] of c.words.entries()){
      assert.ok(en&&zh);
      if(pic)assert.doesNotMatch(fairArt(pic),/undefined/);
      audio(prefix+'word'+(i+1));
    }
    for(const [i,q] of c.tasks.entries()){
      assert.ok(q.audio&&q.ask&&q.why&&q.hint&&c.beats[i]);
      if(i<3)assert.equal(q.a,correct[(n-2)*3+p-2][i]);
      else{assert.equal(q.order.join(' '),c.line);assert.equal(new Set(q.order).size,q.order.length)}
      audio(prefix+(i+1));
    }
    audio(prefix+'say');
    const tokens=c.line.toLowerCase().match(/[a-z']+/g);
    const phonemes=tokens.flatMap(t=>{audio('speech/words/'+t.replace("'",""));return words[t][0].split(' ').map(sound=>({sound}))});
    assert.equal(grade(tokens,phonemes).score,100);
  }
});

test('connected for and our support full and reduced pronunciations',()=>{
  const score=(tokens,s)=>grade(tokens,s.split(' ').map(sound=>({sound}))).score;
  for(const f of ['F AO R','F ER'])assert.equal(score(['for','you'],f+' Y UW'),100);
  for(const a of ['AW ER','AA R'])assert.equal(score(['our','show'],a+' SH OW'),100);
  assert.ok(score(['for','you'],'M AA K Y UW')<80);
});

test('all new math tools reach correct values and the 120 questions reject close misses',()=>{
  const solutions=[[34,42,18,0],[47,55,5,1],[3,2,3,8],[5,2,3,9],[12,3,14,9],[13,4,10,7],[4,1,2,0],[3,1,1,0],[43,720,280,1],[26,440,560,2],[9,15,25,50],[10,10,30,60],[3,135,225,1],[5,225,135,0],[7,1.5,1,700],[9,1.5,0.8,900],[4,72,80,10],[6,90,98,19],[4,1.5,0.5,2.65],[4,2.1,0.7,3.65],[3,12,36,60],[4,9,36,54],[4,3,2,5],[3,6,2,3],[5,36,180,3.6],[6,48,240,4.8],[6,7,200000,1],[4,17.5,500000,1],[5,31.4,78.5,0],[10,62.8,314,0]];
  assert.equal(laterTides.length,15);
  const views=new Set();
  for(const [index,key] of solutions.entries()){
    const r=index%2,g=9+(index>>1),tasks=laterTasks(g,r);
    const c=laterTides[index>>1];
    assert.equal(tasks.length,4);
    assert.equal(c.beats.length,4);
    assert.equal(c.routes[r].length,5);
    for(const [j,q] of tasks.entries()){
      const n=key[j];
      assert.equal(summerMatch(q,n),true,q.ask);
      assert.equal(summerMatch(q,n+1),false,q.ask);
      assert.ok(q.hint&&q.why);
      if(j!==0)continue;
      assert.equal(q.kind,'model');
      views.add(q.view);
      let v=seaLab.initial(q);
      for(let i=v;i<n;i++)v=seaLab.change(q,v,'shift-p1');
      assert.equal(v,n);
      assert.doesNotMatch(seaLab.draw(q,v,r),/undefined|NaN/);
    }
  }
  assert.equal(views.size,10);
});

test('existing saves keep annual notes and do not gain extra equipment or gifts for replaying another branch',()=>{
  const raw={steps:Array(18).fill(4),worn:[0,4,5],end:1};
  const s=readSummer(raw);
  assert.deepEqual(mathYears(s).map(book.count).join(''),'411111');
  for(let k=18;k<48;k++)for(let i=0;i<4;i++)summerPass(s,k,i,k%2===1);
  const saved=readSummer(s);
  assert.equal(saved.steps.length,48);
  assert.equal(saved.review[47],15);
  assert.equal(saved.end,1);
  assert.deepEqual([...saved.worn],raw.worn);
  assert.equal(summerCount(saved),6);
  assert.ok(mathYears(saved).every(rows=>book.count(rows)===4));
});
