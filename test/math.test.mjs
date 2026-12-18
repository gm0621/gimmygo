import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=['lessons','state','lab','art'].map(name=>readFileSync(new URL('../math/'+name+'.js',import.meta.url),'utf8')).join('\n');
const {islands,missions,lit,readVoyage,totals,mistakes,complete,rational,matches,labMarkup,initialValue,whale}=
  runInNewContext(source+';({islands,missions,lit,readVoyage,totals,mistakes,complete,rational,matches,labMarkup,initialValue,whale})',{ico:()=>''});

test('a pair of independent four-step routes for each lighthouse',()=>{
  assert.equal(islands.length,6);
  assert.equal(missions.length,12);
  const answers=[
    [-2-4,1,4-(-6),2],[5-8,0,6-11+2,1],
    [12,2,Math.floor(60/18),0],[6,1,15,2],
    [12/3+12/4,0,36*5/12,1],[8*3/4,2,0.5,0],
    [15/5*2,1,24/3*5,0],[20*65/100,2,120*55/100,1],
    [[-3,2],0,4-(-1),2],[[2,3],1,3-(-3),0],
    [3,2,(25-4)/3,0],[6,1,(40+8)/4,2]
  ];
  for(const [r,steps] of missions.entries()){
    assert.equal(steps.length,4);
    for(const [i,q] of steps.entries()){
      assert.ok(q.tip&&q.prompt&&q.explain);
      assert.ok(matches(q,answers[r][i]),'route '+r+' step '+i);
      assert.doesNotMatch(labMarkup(q,initialValue(q)),/undefined|NaN/);
      if(q.type==='choice'){
        assert.equal(new Set(q.opts.map(o=>o[0])).size,3);
        for(const [n,opt] of q.opts.entries())if(n!==q.correct)assert.ok(opt[1]);
      }
    }
  }
});
test('numeric input compares fractions exactly, including full-width punctuation and negative answers',()=>{
  const q=missions[5][2];
  for(const v of ['.5','0.50','1/2','４／８',' 5 / 10 ','+1/2'])assert.ok(matches(q,v));
  for(const v of ['','1/0','0/0','3/2','0.5000000001','3-2','1e2','NaN','Infinity','+','.'])assert.ok(!matches(q,v));
  assert.ok(matches(missions[1][2],'−３'));
  assert.equal(rational('0.5+0'),null);
});
test('review requires an independent retry and earns no duplicate XP',()=>{
  const d=readVoyage();
  assert.equal(complete(d,0,0,true),true);
  assert.equal(mistakes(d).length,1);
  assert.equal(complete(d,0,0,true),false);
  assert.equal(mistakes(d).length,1);
  assert.equal(complete(d,0,0,false),false);
  assert.equal(mistakes(d).length,0);
  assert.equal(totals(d).xp,10);
  assert.equal(lit(d,0),false);
});
test('six routes can light all beacons, twelve unlock all 480 XP',()=>{
  const d=readVoyage();
  for(let parity=0;parity<2;parity++){
    for(let r=parity;r<12;r+=2)for(let i=0;i<4;i++)complete(d,r,i,false);
    const report=totals(readVoyage(d));
    assert.equal(report.lamps,6);
    assert.equal(report.routes,6*(parity+1));
    assert.equal(report.xp,240*(parity+1));
  }
  const full=readVoyage({...d,paint:2,worn:[3,4,5],ending:true});
  assert.equal(full.ending,true);
  assert.deepEqual([...full.worn],[3,4,5]);
  assert.doesNotMatch(whale(full),/undefined/);
});
test('damaged progress cannot force equipment, a finale or a skipped task',()=>{
  const d=readVoyage({steps:[-1,'4',5,null],review:[85,-1],last:45,paint:88,worn:[0,4,5],ending:true});
  assert.equal(totals(d).xp,0);
  assert.deepEqual([...d.worn],[null,null,null]);
  assert.equal(d.ending,false);
  assert.equal(d.paint,0);
  assert.equal(d.last,0);
  assert.equal(mistakes(d).length,0);
});
