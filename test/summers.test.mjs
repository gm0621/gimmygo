import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const src=['lessons','state','summers','summer-state','summer-lab']
  .map(n=>readFileSync(new URL('../math/'+n+'.js',import.meta.url),'utf8')).join('\n');
const {summerTasks,summerChapters,seaLab,readSummer,summerMatch,summerPass,summerNext,summerCount,summerReview}=
  runInNewContext(src+';({summerTasks,summerChapters,seaLab,readSummer,summerMatch,summerPass,summerNext,summerCount,summerReview})');

// For the two early grades, record how many stars or groups the learner selects.
const keys=[
  [4,7,5,8],
  [3,8,5,9],
  [4,1,10,16],
  [3,1,12,15],
  [[4,4,4],2,5,5],
  [[6,6,6],2,7,7],
  [[5,3],15,16,0],
  [[6,4],24,20,0],
  [[4,3],1,25,15],
  [[6,3],1,15,5],
  [[6,9],45,2,40],
  [[12,16],40,2,56]
];

test('all 48 story tasks accept the solution and reject a near miss',()=>{
  assert.equal(summerChapters.length,6);
  for(const [g,c] of summerChapters.entries()){
    assert.equal(c.routes.length,2);
    assert.equal(c.beats.length,4);
    for(const r of [0,1]){
      const tasks=summerTasks(g,r);
      assert.equal(tasks.length,4);
      tasks.forEach((q,i)=>{
        for(const field of ['ask','hint','why'])assert.ok(q[field].length);
        const key=keys[2*g+r][i];
        const initial=seaLab.initial(q);
        assert.doesNotMatch(seaLab.draw(q,initial,r),/undefined|NaN/);
        const input=n=>{
          if(q.kind==='number')return String(key+n);
          if(q.kind==='stars'||q.kind==='teams')return initial.map((_,j)=>j<key+n);
          if(q.kind==='pick')return (key+n)%q.opts.length;
          return key.map((x,j)=>x+(j===0?n:0));
        };
        assert.equal(summerMatch(q,input(0)),true,q.ask);
        assert.equal(summerMatch(q,input(1)),false,q.ask);
      });
    }
  }
});

test('one round distributes equally or preserves the ratio and obeys supply limits',()=>{
  for(const k of [4,5,10,11]){
    const q=summerTasks(k>>1,k%2)[0];
    let v=seaLab.initial(q);
    for(let j=0;j<({4:4,5:6,10:3,11:4})[k];j++)v=seaLab.change(q,v,'round');
    assert.deepEqual([...v],keys[k][0]);
    if(k<6)assert.deepEqual([...seaLab.change(q,v,'round')],keys[k][0]);
    else assert.deepEqual([...seaLab.change(q,[26,28],'round')],[26,28]);
  }
  const q=summerTasks(4,0)[0];
  assert.deepEqual([...seaLab.change(q,[7,5],'plus-0')],[7,5]);
});

test('start at any grade, resume, and earn just one note per year across replays',()=>{
  const s=readSummer();
  assert.equal(summerNext(s),0);
  summerPass(s,11,2,false);
  assert.equal(s.steps[11],0);
  summerPass(s,11,0,false);
  assert.equal(summerNext(readSummer(s)),5);
  for(let k=11;k>=0;k--){
    for(let i=0;i<4;i++)summerPass(s,k,i,false);
    assert.equal(summerCount(s),6-(k>>1));
    assert.equal(s.choices[k>>1],k%2);
    assert.equal(s.worn[(k>>1)%3],k>>1);
  }
  assert.equal(summerNext(s),-1);
  assert.equal(summerCount(readSummer(s)),6);
});

test('hints survive a reload, independent solutions clear review, invalid saves cannot unlock prizes',()=>{
  const s=readSummer({steps:[0,6,-1],review:[15],helped:[1],worn:[0,1,2],end:2});
  assert.equal(s.end,0);
  assert.deepEqual([...s.worn],[null,null,null]);
  assert.equal(summerReview(s).length,0);
  summerPass(s,0,0,false);
  summerPass(s,0,1,true);
  const again=readSummer(s);
  assert.equal(summerReview(again).length,2);
  summerPass(again,0,0,false);
  summerPass(again,0,1,false);
  assert.equal(summerReview(again).length,0);
  assert.equal(again.steps[0],2);
});
