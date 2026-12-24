import {gradeRound,lessonFor,stepSpec} from './step-lesson.mjs?v=81';
import {collectSteps,stepEmail} from './step-report.mjs?v=81';

// Exercise the same two-question scorer and report builder as a real delivery.
export function sampleJob(now=Date.now()){
  const events=[],ids=[],day=86400000;
  function add(subject,grade,id,method,ago,marks,hints=[false,false]){
    const spec=stepSpec({subject,grade,id,method});
    const round=events.length%4,lesson=lessonFor(spec,round);
    const choices=lesson.questions.map((q,i)=>marks[i]?q.correct:(q.correct+1)%q.choices.length);
    const attempt='00000000-0000-4000-8000-'+String(events.length+1).padStart(12,'0');
    const [activity]=gradeRound(spec,{attempt,round,choices,hints},now-ago);
    events.push(activity);
    if(ago<300000)ids.push(activity.id);
  }
  const both=[true,true];
  add('math',4,'b4.m95','s',6*day,[true,false]);
  add('math',4,'b4.m95','s',5*day,[false,true],[false,true]);
  add('math',4,'b4.m95','v',2*day,both);
  add('english',3,'b3.height','e',4*day,[false,true]);
  add('english',3,'b3.height','e',3*day,[true,false],[true,false]);
  add('english',3,'b3.height','s',day,both);
  add('math',4,'b4.m95','v',235000,both);
  add('math',4,'b4.m96','e',130000,both);
  add('english',3,'b3.height','s',15000,[true,false]);
  return {name:'小橘子',events,ids,stepSince:now-10*day,now};
}
export function sampleSteps({test=false,now=Date.now()}={}){
  const {summary}=collectSteps(sampleJob(now));
  return stepEmail(summary,{demo:true,test});
}
