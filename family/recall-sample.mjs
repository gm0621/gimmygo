import {collectResults,resultEmail} from './result-mail.mjs?v=84';
import {recallAnswer,addRecallSheets} from './step-recall.mjs?v=82';
import {stepSpec,gradeRound,lessonFor} from './step-lesson.mjs?v=81';
import {reminderEmail} from './reminder-email.mjs?v=82';

// One first check, one second check. All scores and dates use the same
// replay code as a real child. Nothing is written to the device or cloud.
function scenario(now,extra=false){
  const child={id:'demo',name:'小橘子',events:[]},day=86400000;
  function pair(subject,grade,id,ago){
    const lesson=stepSpec({subject,grade,id});
    for(const round of [0,1]){
      const choices=lessonFor(lesson,round).questions.map(q=>q.correct);
      child.events.push(gradeRound(lesson,{round,choices,hints:[false,false],attempt:crypto.randomUUID()},
        now-ago*day-(1-round)*1000)[0]);
    }
  }
  pair('english',3,'b3.height',10);
  const first=addRecallSheets({children:[child],now:now-7*day},[])[0].targets[0];
  child.events.push(recallAnswer(first,first.question.correct,now-7*day).entry);
  pair('math',4,'b4.m95',3);
  if(extra)pair('math',4,'b4.m96',3);
  const sheets=addRecallSheets({children:[child],now},[]);
  sheets[0].targets.sort((a,b)=>a.stage-b.stage);
  return {child,sheets};
}
export function exampleRecall(now=Date.now()){return scenario(now).sheets}
export const sampleReminder=()=>reminderEmail(exampleRecall(),{},true);

export function demoRecall(){
  const [{targets}]=exampleRecall();
  return input=>{
    if(!targets.length)return {sample:true,done:true};
    const target=targets[0],{id,stage,title,subject,question:{prompt,voice,choices}}=target;
    if(input.action==='review_open')return {sample:true,footprint:true,qid:id,stage,title,subject,prompt,voice,choices,remaining:targets.length};
    if(id!==input.qid)throw Error('409');
    targets.shift();
    return {...recallAnswer(target,input.choice,Date.now()).result,sample:true};
  };
}

// The static example covers all three outcomes. After a demo review, use
// only its two pass/fail marks to replay the very same fictional sheet.
export function sampleReceiptJob(now=Date.now(),trial='sample'){
  const extra=!/^[01]{2}$/.test(trial);
  const {child,sheets}=scenario(now,extra),targets=sheets[0].targets;
  const events=[],ids=[];
  for(const [i,t] of targets.entries()){
    const pass=extra?t.footprint.topic!=='b4.m96':trial[i]==='1';
    const {entry,miss}=recallAnswer(t,pass?t.question.correct:(t.question.correct+1)%t.question.choices.length,now);
    child.events.push(entry);
    if(miss)events.push(miss);
    ids.push(entry.id);
  }
  return {name:child.name,events,ids,anchors:targets.map(t=>t.anchor),now,
    recall:{events:child.events,remindersEnabled:true}};
}
export function sampleReceipt(now=Date.now(),trial='sample'){
  return resultEmail(collectResults(sampleReceiptJob(now,trial)).summary,{sample:true,trial});
}
export async function demoRecallBoost(trial,slot){
  const [{advanceBoost},{demoSession}]=await Promise.all([
    import('../school/boost.mjs?v=84'),import('./result-sample.mjs?v=84')
  ]);
  const job=sampleReceiptJob(Date.now(),trial);
  const scope=collectResults(job).summary.groups.strengthen[slot]?.scope;
  if(!scope)return ()=>({sample:true,unavailable:true});
  const parent=scope.refs[0].parent;
  const check=job.recall.events.find(e=>e.id+'-0'===parent);
  const attempts=job.recall.events.filter(e=>e.mailQuiz&&e.subject===check.subject&&
    e.grade===check.grade&&e.area===check.area&&e.unit===check.unit).map(({mailQuiz:q})=>
    ({method:q.footprint,at:q.answeredAt,marks:q.marks,hinted:q.hinted}));
  return demoSession(advanceBoost,scope,job.events,{[parent]:{...check.review,attempts}});
}
