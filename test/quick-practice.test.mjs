import test from 'node:test';
import assert from 'node:assert/strict';
import {createHandler} from '../supabase/functions/weekly-mail/service.mjs';
import {exercises} from '../supabase/functions/weekly-mail/exercises.mjs';
import {questQuestions} from '../supabase/functions/weekly-mail/quest-questions.mjs';
import {previewFor} from '../supabase/functions/weekly-mail/preview.mjs';
import {practiceBank} from '../school/books.mjs';
import {report,quizSummary} from '../family/week.mjs';
import {weeklyEmail} from '../family/mail.mjs';

const now=Date.parse('2026-12-30T10:00:00+08:00'),start='2026-12-28';
const ctx={now,start,events:[],unit:'math.4.2.kang.m95'};
const run={id:'first',kind:'activity',area:'book',time:now-5,grade:4,term:2,subject:'math',publisher:'kang',task:'mail-quiz',
  title:'長方形周長與面積',unit:'m95',helped:true,mailQuiz:{right:1,hints:1,mode:'check'}};
const feedback=[{unit:ctx.unit,level:'mastered',week:'2026-12-21',updated:now-10}];

test('two playable questions with explanations for each bank, grade, quest and level',()=>{
  const verify=qs=>{
    assert.equal(qs.length,2);
    for(const q of qs){
      assert.ok(q.prompt&&q.hint&&q.reason,q.prompt);
      assert.ok(q.choices.length>=2&&q.choices.length<=3);
      assert.equal(new Set(q.choices).size,q.choices.length);
      assert.ok(q.choices[q.correct]);
      assert.doesNotMatch(JSON.stringify(q),/undefined|NaN|\[object Object\]/);
    }
  };
  for(const subject of ['math','english']){
    const units=[];
    for(const edition of ['kang','nani','hanlin',...(subject==='english'?['hess']:[])]){
      for(const skill of Object.keys(practiceBank(subject,edition)))units.push([subject,4,2,edition,skill].join('.'));
    }
    for(let grade=1;grade<=6;grade++)for(let part=1;part<=4;part++){
      for(const term of [1,2])units.push([subject,grade,term,'free',''+grade+term+part].join('.'));
      const story=[subject,grade,'story',''+grade+part].join('.');
      assert.ok(questQuestions(story,(...args)=>args,1),story);units.push(story);
      units.push([subject,grade,'daily','daily'+part].join('.'));
    }
    for(const unit of units)for(const level of ['mastered','support','retry']){
      const data={...ctx,unit};
      const preview=previewFor(data,level,true);
      verify(exercises(data,preview));
    }
  }
});

test('answers affect next report and adaptation, never exam scores, duplicates or other lessons',()=>{
  const data={...ctx,events:[run,run]};
  const r=report(data.events,now,'','all',feedback);
  assert.equal(r.current.activities,1);
  assert.equal(r.current.exams,0);
  assert.equal(quizSummary(r.current.topics[0]),'週報練習 · 答對 1/2 題，有 1 題看過提示。');
  assert.equal(previewFor(data,'mastered').mode,'clue');
  const other={...run,id:'try-again',time:now-1,mailQuiz:{right:2,hints:0},helped:false};
  data.events.push(other);
  assert.equal(previewFor(data,'mastered').mode,'stretch');
  assert.equal(previewFor({...data,unit:'math.4.2.kang.m96'},'mastered').mode,'check');
  const both=weeklyEmail({children:[{name:'A',events:data.events,feedback}],now,demo:true});
  for(const body of [both.html,both.text])assert.match(body,/練了 2 回，最近一次答對 2\/2 題，沒看提示/);
  const wrong=previewFor({...ctx,events:[{...run,mailQuiz:{right:1,hints:0}}]},'mastered');
  assert.equal(wrong.mode,'clue');
});

test('the worker issues keys from the lesson and never trusts client grades, units or learner IDs',async()=>{
  const issued=crypto.randomUUID(),key=crypto.randomUUID(),attempt=crypto.randomUUID(),calls=[];
  const handler=createHandler({env:()=> 'fake',fetcher:async(url,opts)=>{
    const {action,payload}=JSON.parse(opts.body);
    calls.push({action,payload});
    if(action==='save_and_preview')return Response.json({sample:true,saved:true,context:ctx});
    if(action==='prepare_quiz')return Response.json({id:issued});
    if(action==='finish_quiz')return Response.json({saved:true,sample:true,secret:'private'});
    throw Error('unexpected');
  }});
  const send=body=>handler(new Request('https://example.org/weekly-mail',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}));
  const {preview}=await (await send({action:'feedback',key,level:'mastered'})).json();
  const {id,questions}=preview.quiz;
  assert.equal(id,issued);
  assert.match(questions[0].choices[questions[0].correct],/第二張/);
  assert.match(questions[1].choices[questions[1].correct],/25 平方/);
  assert.deepEqual(calls[1].payload.form.correct,questions.map(q=>q.correct));
  const fields={exercise:id,attempt,key,choices:[1,2],hints:[true,false]};
  for(const invalid of [{attempt:'bad'},{choices:[1]},{choices:[0,7]},{hints:[1,true]},{exercise:'bad'}]){
    assert.equal((await send({action:'practice',...fields,...invalid})).status,400);
  }
  const out=await send({action:'practice',...fields,score:100,learner:'other',unit:'wrong'});
  assert.deepEqual(await out.json(),{saved:true,sample:true});
  assert.deepEqual(calls[2],{action:'finish_quiz',payload:fields});
  assert.equal(calls.length,3);
});
