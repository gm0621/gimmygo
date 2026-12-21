import {guidePlan} from '../school/guidance.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {similarPool} from '../school/similar.mjs';
import {setQuestions,gradeSet} from '../school/training-core.mjs';
import {summarize,readable,trainingEntry} from '../school/exam-history.mjs';
import {practiceBank} from '../school/books.mjs';
import {exercises} from '../supabase/functions/weekly-mail/exercises.mjs';
import {previewFor} from '../supabase/functions/weekly-mail/preview.mjs';
import {createHandler} from '../supabase/functions/weekly-mail/service.mjs';
import {report,quizSummary} from '../family/week.mjs';
import {weeklyEmail} from '../family/mail.mjs';
const now=Date.parse('2026-12-30T10:00:00+08:00');
const unit='math.4.2.kang.m95';
const data={now,start:'2026-12-28',events:[],unit};
const [q1,q2]=exercises(data,previewFor(data,'mastered',true));
const missed={kind:'drill',task:'mail-miss',id:'note-1',mailUnit:unit,key:'mail:rect',success:false,
  subject:'math',grade:4,term:2,publisher:'kang',time:now-500,answeredAt:now-600,
  item:{...q1,key:'mail:rect',number:1,skill:'m95',title:'周長和面積',answer:q1.choices[q1.correct],selected:q1.choices[0]}};

test('each weekly mistake has at least three playable, distinct same-lesson questions',()=>{
  for(const subject of ['math','english']){
    const units=[];
    for(const edition of ['kang','nani','hanlin',...(subject==='english'?['hess']:[])]){
      for(const k of Object.keys(practiceBank(subject,edition)))units.push([subject,4,2,edition,k].join('.'));
    }
    for(let g=1;g<=6;g++)for(let n=1;n<=4;n++){
      for(const t of [1,2])units.push([subject,g,t,'free',''+g+t+n].join('.'));
      units.push([subject,g,'story',''+g+n].join('.'),[subject,g,'daily','daily'+n].join('.'));
    }
    for(let n=1;n<=6;n++)units.push(subject+'.7.story.7'+n);
    for(const key of units){
      const ctx={...data,unit:key};
      for(const level of ['mastered','support','retry']){
        const questions=exercises(ctx,previewFor(ctx,level,true));
        for(const q of questions){
          const pool=similarPool(key,q);
          assert.ok(pool.length>=3,key);
          for(const r of pool){
            assert.notEqual(r.prompt,q.prompt,key);
            const plan=guidePlan(pool,{mistakes:[{prompt:r.prompt,selected:r.choices[1]}]});
            assert.equal(plan.steps.length,3,key);
            for(const step of plan.steps){
              assert.ok(step.name&&step.goal&&step.prompt&&step.reason&&step.retry,key);
              assert.ok([2,3].includes(step.choices.length),key);
              assert.equal(new Set(step.choices).size,step.choices.length,key);
            }
            assert.ok(plan.parent.focus&&plan.parent.ask&&plan.parent.check,key);
            assert.doesNotMatch(JSON.stringify(plan),/undefined|NaN|\[object Object\]/,key);
            assert.ok(r.prompt&&r.hint&&r.reason&&r.choices[r.correct],key);
            assert.ok([2,3].includes(r.choices.length),key);
            assert.equal(new Set(r.choices).size,r.choices.length,key);
            assert.doesNotMatch(JSON.stringify(r),/undefined|NaN|\[object Object\]/,key);
          }
          for(const round of [0,1,2])assert.equal(new Set(setQuestions(pool,round).map(r=>r.prompt)).size,3,key);
        }
      }
    }
  }
});

test('rectangle follow-ups target the missed operation and change dimensions',()=>{
  for(const q of similarPool(unit,q1))assert.match(q.prompt,/哪一張面積比較大/);
  for(const q of similarPool(unit,q2))assert.match(q.prompt,/正方形/);
  for(const q of similarPool(unit,{prompt:'一圈，周長多少？'}))assert.match(q.prompt,/圍一圈/);
  const fraction=similarPool('math.4.2.kang.m96',{prompt:'對半分'});
  for(const q of fraction){
    const [n,d]=q.choices[q.correct].split('/').map(Number);
    assert.equal(n*2,d);
  }
});

test('hinted answers stay open, unassisted mastery closes just this item, replay keeps one note',()=>{
  const items=similarPool(unit,q1).slice(0,3);
  const mark=(answers,help)=>gradeSet(items,answers,[help,false,false]);
  const again=mark([0,0,0],true),miss=mark([0,1,0],false),win=mark([0,0,0],false);
  const note=summarize([missed]).pending[0];
  const make=(grade,n)=>({...trainingEntry(note,grade),id:'training'+n,time:missed.time,answeredAt:missed.answeredAt+n});
  const a=make(again,1),b=make(miss,2),c=make(win,3);
  const rows=[a,b,missed];
  assert.ok([...rows,c].every(readable));
  assert.equal(summarize(rows).pending[0].missed[0].prompt,items[1].prompt);
  assert.equal(summarize([a,missed]).pending.length,1);
  const result=summarize([c,...rows]);
  assert.equal(result.average,null);assert.equal(result.pending.length,0);
  assert.equal(result.notebook[0].rounds,3);
  const r=report([c,c,...rows],now);
  assert.equal(r.fixed,1);assert.equal(r.current.corrections,3);
  assert.match(quizSummary(r.current.topics[0]),/類似題練了 3 回.*答對 3\/3/);
  const mail=weeklyEmail({children:[{name:'A',events:[c,...rows]}],now,demo:true});
  for(const body of [mail.html,mail.text]){
    assert.match(body,/類似題練了 3 回/);
    assert.ok(!body.includes('mail:rect'));
  }
  const reopened=summarize([...rows,{...missed,id:'note-2',time:now},c]);
  assert.equal(reopened.pending.length,1);assert.equal(reopened.notebook.length,1);
  assert.equal(reopened.pending[0].times,2);
  assert.equal(readable({...b,success:true}),false);
});

test('worker accepts only scoped answer positions, no client scores or learner metadata',async()=>{
  const calls=[];
  const handler=createHandler({env:()=> 'fake',fetcher:async(_,o)=>{
    const body=JSON.parse(o.body);calls.push(body);
    return Response.json({saved:true,sample:false,family:'private'});
  }});
  const fields={attempt:crypto.randomUUID(),key:crypto.randomUUID(),exercise:crypto.randomUUID(),parent:crypto.randomUUID(),
    choices:[0,1,0],hints:[true,false,false],round:1,index:1};
  const send=(patch={})=>handler(new Request('https://example.test',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({action:'similar',...fields,...patch})}));
  for(const bad of [{parent:'x'},{round:-1},{round:1.5},{index:2},{choices:[0,1]},{hints:[0,0,0]}]){
    assert.equal((await send(bad)).status,400);
  }
  assert.deepEqual(await (await send({success:true,key2:'secret',learner:'foreign',right:3})).json(),{saved:true,sample:false});
  assert.deepEqual(calls,[{action:'finish_set',payload:fields}]);
  assert.equal((await send({action:'miss',choices:[1],hints:[false]})).status,200);
  assert.equal(calls[1].action,'record_miss');
  assert.ok(!('parent' in calls[1].payload));
});
