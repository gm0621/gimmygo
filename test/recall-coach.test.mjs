import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceBoost} from '../school/boost.mjs';
import {summarize,readable} from '../school/exam-history.mjs';
import {reviewEntry,taiwanDay} from '../school/retention.mjs';
import {collectResults} from '../family/result-mail.mjs';
import {collectPractice,practiceEmail} from '../family/practice-report.mjs';
import {chooseMethod,recallCoach} from '../family/recall-coach.mjs';
import {sampleReceiptJob,sampleReceipt,demoRecallBoost} from '../family/recall-sample.mjs';
import {boostRequest} from '../supabase/functions/weekly-mail/boost.mjs';
import {buildSheets} from '../supabase/functions/weekly-mail/reminders.mjs';
import {similarPool} from '../school/similar.mjs';
import {lessonFor,stepSpec} from '../family/step-lesson.mjs';
import {skills} from '../school/books.mjs';
import {math} from '../classroom/math.mjs';
import {english} from '../classroom/english.mjs';

const now=Date.parse('2026-12-27T21:30:00+08:00'),day=86400000;
const trial=(method,success=true,hint=false)=>({method,at:now-day,marks:[success,success],hinted:[hint,hint]});
function fixture(t='sample',i=0){
  const job=sampleReceiptJob(now-100,t);
  const {scope}=collectResults(job).summary.groups.strengthen[i];
  const parent=scope.refs[0].parent;
  const check=job.recall.events.find(e=>e.id+'-0'===parent);
  const info={...check.review,attempts:[trial('v'),trial('v')]};
  const ctx={now,scope,events:job.events,coaching:{[parent]:info},state:{},sample:false};
  function run(input){
    const {change,response,error}=advanceBoost(ctx,input);
    assert.ok(!error,error);
    if(change){
      ctx.state=change.state;
      if(change.entry){
        assert.ok(readable(change.entry));
        ctx.events.push(change.entry);
      }
    }
    ctx.now++;
    return response;
  }
  const open=()=>run({action:'boost_open'});
  const answer=(correct=true)=>{
    const q=open(),session=ctx.state.session;
    const model=q.teaching?session.guide.steps[q.index]:session.questions[q.index];
    const choice=(model.correct+Number(!correct))%q.choices.length;
    return run({action:'boost_answer',qid:q.qid,choice});
  };
  const lesson=()=>{
    for(let j=0;j<3;j++){
      const q=open();assert.ok(q.teaching);assert.equal(q.index,j);
      assert.equal(answer().finished,j===2);
    }
    assert.ok(!open().teaching);
  };
  return {job,ctx,info,open,answer,lesson,run};
}

test('method selection counts recent independent work and transfer checks, ignoring stale, hinted and malformed evidence',()=>{
  const attempts=[trial('v',true,true),trial('v',true,true),trial('e'),trial('e'),trial('s',false),
    {...trial('s'),at:now+day},{...trial('s'),at:now-31*day},null];
  assert.deepEqual(chooseMethod({attempts},'math',now),{method:'e',change:false,supported:true});
  const token=i=>(now-i).toString(36).padStart(8,'0')+'abcde.as1';
  assert.equal(chooseMethod({trail:[token(1),token(1),token(2)]},'math',now).method,'s');
  assert.equal(chooseMethod({},'english',now).supported,false);
  assert.equal(chooseMethod({},'math',now).method,'v');
  assert.notEqual(chooseMethod({attempts},'math',now,{coach:{method:'e'},success:false}).method,'e');
});
test('first opening reconstructs the actual miss, protects records, retries a single step and resumes without credit',()=>{
  const {ctx,open,answer,lesson}=fixture();
  ctx.events[0].item.reason='PRIVATE RESPONSE';
  ctx.events[0].item.title='PRIVATE TITLE';
  const q=open();
  assert.match(q.goal,/3\/6.*18/);assert.ok(q.teaching&&q.coach.supported);
  assert.deepEqual(q.art,{kind:'strip',n:3,d:6,k:3,paint:false});
  assert.doesNotMatch(JSON.stringify(q),/PRIVATE|fr-|correct|attempts|trail|topic|selected/);
  assert.deepEqual(open(),q);
  assert.equal(advanceBoost(ctx,{action:'boost_hint',qid:q.qid}).error,'changed');
  assert.equal(answer(false).finished,false);
  assert.notEqual(open().qid,q.qid);
  assert.equal(advanceBoost(ctx,{action:'boost_answer',qid:q.qid,choice:0}).error,'changed');
  lesson();
  assert.equal(ctx.events.length,1);
  assert.equal(ctx.state.session.questions.some(x=>x.prompt===ctx.events[0].item.prompt),false);
  assert.equal(summarize(ctx.events).notebook[0].plan,undefined);
});
test('hinted perfect score and wrong answers trigger new teaching on that exact question and do not schedule',()=>{
  const {ctx,open,answer,lesson,run}=fixture();
  lesson();
  const first=open();
  assert.ok(run({action:'boost_hint',qid:first.qid}).help);
  answer();answer();
  const r=answer().round;
  assert.deepEqual([r.hints,r.right,r.passed,r.guideNext,r.next],[1,3,false,true,null]);
  const again=open();
  assert.equal(again.coach.focus,'hint');assert.equal(again.coach.change,true);
  assert.notEqual(again.coach.method,'v');
  assert.equal(ctx.state.session.guide.steps[2].prompt,first.prompt);
  const retry=answer(false);assert.ok(retry.reason);
  assert.equal(open().art.kind,'strip');
  lesson();
  const second=open();
  answer(false);answer();
  const lost=answer().round;
  assert.ok(lost.guideNext&&!lost.passed&&!lost.next);
  assert.equal(open().coach.focus,'miss');
  assert.equal(ctx.state.session.guide.steps[2].prompt,second.prompt);
  assert.equal(summarize(ctx.events).pending.length,1);
  const {summary}=collectPractice({name:'D',events:ctx.events,ids:ctx.events.slice(1).map(e=>e.id),now:ctx.now});
  assert.match(practiceEmail(summary,{sample:true}).text,/換個方式/);
});
test('clean three-question set closes the note once, with a Taiwan day +3 review and +7 recheck after Sunday cutoff',()=>{
  const {job,ctx,open,lesson,answer}=fixture();
  lesson();answer();answer();const done=answer().round;
  assert.equal(done.next,'2026/12/30（週三）');
  assert.equal(done.passed,true);
  assert.ok(open().done);assert.equal(open().mastered,1);
  assert.equal(ctx.events.length,2);
  const practice=ctx.events.at(-1);
  assert.equal(practice.time,Date.parse('2026-12-28T00:00:00+08:00'));
  assert.equal(practice.practice.coach.method,'v');
  assert.deepEqual(practice.practice.guideRetries,[0,0,0]);
  const {summary}=collectPractice({events:ctx.events,ids:[practice.id],name:'Demo',now:ctx.now});
  assert.equal(summary.next.date,done.next);assert.equal(summary.topics[0].status,'mastered');
  assert.match(practiceEmail(summary,{sample:true}).text,/圖卡拆解/);
  const due=Date.parse('2026-12-30T00:00:00+08:00');
  const sheets=at=>buildSheets({now:at,children:[{id:'demo',events:ctx.events.concat(job.recall.events)}]});
  assert.equal(sheets(due-1).length,0);
  const [{targets}]=sheets(due);
  assert.equal(targets.length,1);assert.equal(targets[0].anchor,practice.id);
  const n=summarize(ctx.events).notebook[0],q=targets[0].question;
  ctx.events.push(reviewEntry(n,q,q.choices[q.correct],crypto.randomUUID(),due));
  assert.equal(summarize(ctx.events).notebook[0].plan.due,taiwanDay(due)+7);
  assert.ok(open().done);
});
test('server supplies method history on opening only, cannot replace a link scope or get raw evidence',async()=>{
  const {ctx,info}=fixture('00',1);
  info.attempts=[trial('e'),trial('e')];
  const calls=[];
  const admin=async(a,p)=>{
    calls.push(a);
    if(a==='boost_context'){assert.ok(p.opening);return ctx}
    assert.equal(a,'boost_save');ctx.state=p.state;return {ok:true};
  };
  const q=await boostRequest({action:'boost_open',key:crypto.randomUUID(),scope:{},coaching:{}},
    {admin,uuid:()=>true,reply:v=>v});
  assert.deepEqual(calls,['boost_context','boost_save']);
  assert.equal(q.coach.method,'e');assert.match(q.goal,/示範.*Lily/);
  assert.doesNotMatch(JSON.stringify(q),/fr-|mailUnit|trail|marks":\[true|correct|attempts/);
  const invalid=fixture();invalid.info.topic='b4.m95';
  assert.equal(invalid.open().coach,undefined);
});
test('interactive email samples use the same guided entry for each scoped mistake',async()=>{
  const mail=sampleReceipt(now);
  for(const text of [mail.text,mail.html])assert.match(text,/從這次錯題.*3 個步驟/);
  for(const [t,slot,topic] of [['00',0,/長方形/],['00',1,/身高/],['sample',0,/等值分數/]]){
    const play=await demoRecallBoost(t,slot);
    const q=play({action:'boost_open'});
    assert.ok(q.teaching&&q.sample);assert.match(q.title,topic);
    assert.equal(q.index,0);assert.equal(q.marks.length,0);
  }
});
test('every course bank provides answerable teaching steps and three independent tasks',()=>{
  for(const subject of ['math','english']){
    const topics=[...Object.keys(skills[subject]).map(k=>['b4.'+k,4]),
      ...Array.from({length:48},(_,i)=>['s'+(1+Math.floor(i/8))+(i%8<4?'1':'2')+(i%4+1),1+Math.floor(i/8)]),
      ...(subject==='math'?math:english).map(t=>['r'+t[0],Number(t[0][0])||7]),
      ...Array.from({length:6},(_,i)=>['d'+(i+1),i+1])];
    for(const [id,grade] of topics){
      const spec=stepSpec({subject,grade,id});
      for(const [index,q] of lessonFor(spec,2).questions.entries()){
        const item={...q,prompt:(q.voice?q.voice+'\n':'')+q.prompt,answer:q.choices[q.correct],selected:q.choices[(q.correct+1)%q.choices.length]};
        const note={exam:{subject,grade,id:'fr-'+crypto.randomUUID()+'-0'},item,unit:spec.unit};
        const plan=recallCoach(note,{topic:id,index,round:2},similarPool(spec.unit,item),now);
        assert.equal(plan.steps.length,3,id);
        for(const s of plan.steps){
          assert.ok(s.prompt&&s.goal&&s.reason&&s.retry);
          assert.ok(s.choices.length>=2&&s.choices.length<=3&&s.choices.every(Boolean));
        }
        assert.equal(plan.steps[2].choices[0],item.answer);
        assert.ok(plan.independent.length>=3&&!plan.independent.some(t=>t.prompt===item.prompt));
      }
    }
  }
});
