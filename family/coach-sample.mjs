import {advanceBoost} from '../school/boost.mjs?v=97';
import {practiceWeek,midnight} from './week.mjs?v=95';
import {demoCoachContext} from './recall-sample.mjs?v=93';
import {collectPractice,practiceEmail} from './practice-report.mjs?v=97';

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
function sequence(trial,patterns,start,method='s',interval=3000,retryStep=-1,breaks=[]){
  const ctx=demoCoachContext(trial,0,start-1000);
  const info=ctx.coaching[ctx.scope.refs[0].parent];
  for(const attempt of info.attempts)attempt.method=method;
  let time=start;
  const run=input=>play(ctx,input,time+=interval);
  for(const [round,marks] of patterns.entries()){
    if(breaks.includes(round))time+=86400000;
    for(const [index,mark] of [...('111'+marks)].entries()){
      // A real first-try slip during guidance. It must never add a round.
      if(retryStep===index&&round<3){
        const check=run({action:'boost_open'});
        if(check.teaching){
          const t=ctx.state.session.guide.steps[retryStep];
          run({action:'boost_answer',qid:check.qid,choice:(t.correct+1)%t.choices.length});
        }
      }
      const q=run({action:'boost_open'});
      const session=ctx.state.session;
      const task=q.teaching?session.guide.steps[q.index]:session.questions[q.index];
      if(mark==='h')run({action:'boost_hint',qid:q.qid});
      let choice=(task.correct+Number(mark==='0'))%task.choices.length;
      if(mark==='0'&&retryStep>=0){
        const parts=q.prompt.match(/分成 (\d+) 等份，塗了 (\d+) 份。每份再平分成 (\d+)/);
        const ben=q.voice?.match(/^Ben is (\w+)\. Lily is /);
        const target=parts?parts[2]+'/'+(parts[1]*parts[3]):ben&&({tall:'高個子',short:'矮個子',thin:'瘦瘦的',strong:'強壯的'})[ben[1]];
        const wrong=task.choices.indexOf(target);
        if(wrong>=0&&wrong!==task.correct)choice=wrong;
      }
      run({action:'boost_answer',qid:q.qid,choice});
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
// Reuse each learner's graded events, just as a newly issued link does.
export function resumeSample(slot,now=Date.now()){
  const ctx=slot===0?sequence('sample',['110','010','11h','00h'],now-268000,'v',2500):
    sequence('10',['110','100','11h','11h'],now-132000,'e',2500);
  const {summary}=collectPractice(job(ctx.events,now));
  ctx.scope=summary.topics[0].scope;
  ctx.state={};
  ctx.now=now;
  return ctx;
}
export function adaptiveSampleJob(now=Date.now()){
  return job([0,1].flatMap(slot=>resumeSample(slot,now).events),now);
}
export function sampleAdaptiveReport(now=Date.now()){
  return practiceEmail(collectPractice(adaptiveSampleJob(now)).summary,{sample:true,preview:'adaptive'});
}
export function basicsSample(slot,now=Date.now()){
  const ctx=slot===0?sequence('sample',['110','010','010'],now-264000,'v',1950,1):
    sequence('10',['110','100','011'],now-132000,'e',1950,0);
  ctx.scope=collectPractice(job(ctx.events,now)).summary.topics[0].scope;
  ctx.state={};ctx.now=now;
  return ctx;
}
export function basicsJob(now=Date.now()){
  return job([0,1].flatMap(i=>basicsSample(i,now).events),now);
}
export function sampleBasicsReport(now=Date.now()){
  return practiceEmail(collectPractice(basicsJob(now)).summary,{sample:true,preview:'basics'});
}
// Only the two new checks are queued. Earlier attempts remain available to
// the report as history, as they would be after an earlier notification.
export function outcomeSample(slot,now=Date.now(),playAgain=false){
  const ctx=slot===0?sequence('sample',['110','010','010',playAgain?'110':'111'],now-256000,'v',1800,1):
    sequence('10',['110','100','010','11h'],now-130000,'e',1800,0);
  const summary=collectPractice({...job(ctx.events,now),ids:[ctx.events.at(-1).id]}).summary;
  if(summary.topics[0].scope)ctx.scope=summary.topics[0].scope;
  ctx.state={};ctx.now=now;
  return ctx;
}
export function outcomeJob(now=Date.now()){
  const groups=[0,1].map(i=>outcomeSample(i,now).events);
  return {...job(groups.flat(),now),ids:groups.map(es=>es.at(-1).id)};
}
export function sampleOutcomeReport(now=Date.now()){
  return practiceEmail(collectPractice(outcomeJob(now)).summary,{sample:true,preview:'outcome'});
}

export function gameJob(now=Date.now()){
  const groups=[0,1].map(i=>outcomeSample(i,now,true).events);
  return {...job(groups.flat(),now),ids:groups.map(es=>es.at(-1).id)};
}
export function sampleGameReport(now=Date.now()){
  return practiceEmail(collectPractice(gameJob(now)).summary,{sample:true,preview:'play'});
}
// Run the real two games, including the independent checks. Only the new
// rounds enter the simulated delivery, as after a previous foundation email.
export function completedGame(slot,now=Date.now(),replay=false){
  const ctx=slot===0?sequence('sample',['110','010','010','110',replay?'100':'111'],now-260000,'v',1800,1):
    sequence('10',['110','100','010','11h','11h'],now-130000,'e',1800,0);
  const summary=collectPractice({...job(ctx.events,now),ids:[ctx.events.at(-1).id]}).summary;
  if(summary.topics[0].scope)ctx.scope=summary.topics[0].scope;
  ctx.state={};ctx.now=now;
  return ctx;
}
export function completedGameJob(now=Date.now(),replay=false){
  const groups=[0,1].map(i=>completedGame(i,now,replay).events);
  return {...job(groups.flat(),now),ids:groups.map(es=>es.at(-1).id)};
}
export function sampleGameResult(now=Date.now()){
  return practiceEmail(collectPractice(completedGameJob(now)).summary,{sample:true,preview:'games'});
}
export function sampleReplayReport(now=Date.now()){
  return practiceEmail(collectPractice(completedGameJob(now,true)).summary,{sample:true,preview:'replay'});
}
// Two earlier deliveries plus today's last two games. Build every score
// and link from the actual teaching and grading flow, including the hints.
export function comparisonSample(slot,now=Date.now(),personal=false){
  const start=now-2*86400000;
  const math=personal?['100','110','100','11h']:['100','110','110','111'];
  const english=personal?['110','100','11h','100']:['11h','110','11h','11h'];
  const ctx=slot===0?sequence('sample',['110','010','010','110',...math],start-320000,'v',1400,1,[4,6]):
    sequence('10',['110','100','010','11h',...english],start-180000,'e',1200,0,[4,6]);
  const ids=ctx.events.slice(-2).map(e=>e.id);
  const {summary}=collectPractice({...job(ctx.events,now),ids});
  if(summary.topics[0].scope)ctx.scope=summary.topics[0].scope;
  ctx.state={};ctx.now=now;
  return ctx;
}
export function comparisonJob(now=Date.now(),personal=false){
  const groups=[0,1].map(i=>comparisonSample(i,now,personal).events);
  return {...job(groups.flat(),now),ids:groups.flatMap(es=>es.slice(-2).map(e=>e.id))};
}
export function sampleComparisonReport(now=Date.now()){
  return practiceEmail(collectPractice(comparisonJob(now)).summary,{sample:true,preview:'compare'});
}
export function samplePersonalReport(now=Date.now()){
  return practiceEmail(collectPractice(comparisonJob(now,true)).summary,{sample:true,preview:'personal'});
}
// Two fictional recommendations from the previous report. Generate a
// real hinted set and a clean pass, not a handcrafted progress summary.
function weeklyRound(slot,now,retryBoth=false){
  const start=midnight(practiceWeek(now));
  const ctx=comparisonSample(slot,start-6*3600000,true);
  ctx.scope.weeklyFrom=start;
  let t=now-40000;
  const run=input=>play(ctx,input,++t);
  for(const mark of slot===0?'11111h':retryBoth?'111110':'111111'){
    const q=run({action:'boost_open'}),s=ctx.state.session;
    const task=q.teaching?s.guide.steps[q.index]:s.questions[q.index];
    if(mark==='h')run({action:'boost_hint',qid:q.qid});
    const wrong=task.choices.indexOf('瘦瘦的');
    const choice=mark==='0'?(wrong>=0&&wrong!==task.correct?wrong:(task.correct+1)%task.choices.length):task.correct;
    run({action:'boost_answer',qid:q.qid,choice});
  }
  return ctx;
}
export function weeklyResultJob(now=Date.now(),retryBoth=false){
  const groups=[0,1].map(i=>weeklyRound(i,now,retryBoth).events);
  return {...job(groups.flat(),now),ids:groups.map(events=>events.at(-1).id)};
}
export function sampleWeeklyResult(now=Date.now()){
  return practiceEmail(collectPractice(weeklyResultJob(now)).summary,{sample:true,preview:'weeklyResult'});
}
export function sampleWeeklySwitch(now=Date.now()){
  return practiceEmail(collectPractice(weeklyResultJob(now,true)).summary,{sample:true,preview:'weeklySwitch'});
}
export function weeklyRetryContext(slot,now=Date.now(),retryBoth=true){
  const ctx=weeklyRound(slot,now,retryBoth);
  const {summary}=collectPractice({...job(ctx.events,now),ids:[ctx.events.at(-1).id]});
  if(!summary.topics[0].scope)return;
  ctx.scope=summary.topics[0].scope;
  ctx.state={};ctx.now=now;
  return ctx;
}
function receiptPreview(ctx){
  let before=ctx.events.length;
  return ()=>{
    const {summary}=collectPractice({...job(ctx.events,ctx.now),ids:ctx.events.slice(before).map(e=>e.id)});
    if(!summary)return;
    const mail=practiceEmail(summary,{sample:true,preview:'weeklySwitch'});
    const scope=summary.topics[0].scope;
    // Continue this child's in-tab attempts. A new delivery starts a new
    // receipt, while the weekly report retains all completed rounds.
    if(scope)mail.resume=()=>{
      ctx.scope=scope;
      ctx.state={};
      before=ctx.events.length;
    };
    return mail;
  };
}
export function resumeWeeklyResult(slot,retryBoth=false){
  const ctx=weeklyRetryContext(slot,Date.now(),retryBoth);
  if(!ctx)return ()=>({sample:true,done:true});
  const respond=input=>play(ctx,input,Date.now());
  respond.report=receiptPreview(ctx);
  return respond;
}
// Use the same exercise, grading and report code as a real link. No
// practice data or demo answers leave this tab.
export async function weeklyTrial(now=Date.now()){
  const {weeklyEmail}=await import('./mail.mjs?v=97');
  const start=midnight(practiceWeek(now));
  const ctx=comparisonSample(1,start-6*3600000,true);
  ctx.scope.weeklyFrom=start;
  const before=ctx.events.length;
  const respond=input=>play(ctx,input,Math.max(now,Date.now()));
  respond.receipt=receiptPreview(ctx);
  respond.report=()=>{
    if(ctx.events.length===before)return;
    const child={name:'小橘子',events:ctx.events};
    return weeklyEmail({children:[child],now:start+7*86400000-4*3600000,demo:true});
  };
  return respond;
}
export function playCoach(trial,slot){
  const ctx=trial==='personal'?comparisonSample(slot,Date.now(),true):trial==='compare'?comparisonSample(slot):
    trial==='replay'||trial==='games'?completedGame(slot,Date.now(),trial==='replay'):
    trial==='play'||trial==='outcome'?outcomeSample(slot,Date.now(),trial==='play'):
    trial==='basics'?basicsSample(slot):trial==='adaptive'?resumeSample(slot):
    trial==='progress'?sequence('10',['11h'],Date.now()-42000):demoCoachContext(trial,slot);
  if(!ctx)return ()=>({sample:true,unavailable:true});
  const start=['games','play','replay','compare','personal'].includes(trial)?ctx.events.length:0;
  const respond=input=>play(ctx,input,Date.now());
  respond.report=()=>{
    const {summary}=collectPractice({...job(ctx.events,Date.now()),ids:ctx.events.slice(start).filter(e=>e.practice).map(e=>e.id)});
    if(summary)return practiceEmail(summary,{sample:true});
  };
  return respond;
}
