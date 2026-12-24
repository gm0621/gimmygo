import {advanceBoost} from '../school/boost.mjs?v=84';
import {demoCoachContext} from './recall-sample.mjs?v=85';
import {collectPractice,practiceEmail} from './practice-report.mjs?v=85';

function play(ctx,input,now){
  ctx.now=now;
  const {response,change,error}=advanceBoost(ctx,input);
  if(error)throw Error('409');
  if(change){
    ctx.state=change.state;
    if(change.entry)ctx.events.push(change.entry);
  }
  return response;
}

// Only fictional attempts. Run every teaching step and independent task
// through the ordinary practice engine so dates, hints and scopes agree.
function sequence(trial,patterns,start){
  const ctx=demoCoachContext(trial,0,start-1000);
  const info=ctx.coaching[ctx.scope.refs[0].parent];
  for(const attempt of info.attempts)attempt.method='s';
  let time=start;
  const run=input=>play(ctx,input,time+=3000);
  for(const marks of patterns){
    for(const mark of '111'+marks){
      const q=run({action:'boost_open'});
      const session=ctx.state.session;
      const task=q.teaching?session.guide.steps[q.index]:session.questions[q.index];
      if(mark==='h')run({action:'boost_hint',qid:q.qid});
      run({action:'boost_answer',qid:q.qid,choice:(task.correct+Number(mark==='0'))%task.choices.length});
    }
  }
  return ctx;
}
function job(events,now){
  return {name:'小橘子',events,now,ids:events.filter(e=>e.task==='similar').map(e=>e.id),isPractice:true};
}
export function coachSampleJob(now=Date.now()){
  const math=sequence('sample',['100','110','h10','111'],now-180000);
  const english=sequence('10',['11h'],now-42000);
  return job([...math.events,...english.events],now);
}
export function sampleCoachReport(now=Date.now()){
  return practiceEmail(collectPractice(coachSampleJob(now)).summary,{sample:true,preview:'progress'});
}
export function playCoach(trial,slot){
  const ctx=trial==='progress'?sequence('10',['11h'],Date.now()-42000):demoCoachContext(trial,slot);
  if(!ctx)return ()=>({sample:true,unavailable:true});
  const respond=input=>play(ctx,input,Date.now());
  respond.report=()=>{
    const {summary}=collectPractice(job(ctx.events,Date.now()));
    if(summary)return practiceEmail(summary,{sample:true});
  };
  return respond;
}
