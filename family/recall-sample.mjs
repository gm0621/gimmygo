import {recallAnswer,addRecallSheets} from './step-recall.mjs?v=82';
import {stepSpec,gradeRound,lessonFor} from './step-lesson.mjs?v=81';
import {reminderEmail} from './reminder-email.mjs?v=82';

// One first check, one second check. All scores and dates use the same
// replay code as a real child. Nothing is written to the device or cloud.
export function exampleRecall(now=Date.now()){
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
  const sheets=addRecallSheets({children:[child],now},[]);
  sheets[0].targets.sort((a,b)=>a.stage-b.stage);
  return sheets;
}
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
