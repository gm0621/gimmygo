import {recallDemo} from '../school/review-sample.mjs?v=34';
import {summarize} from '../school/exam-history.mjs?v=34';
import {reviewQuestion,reviewEntry} from '../school/retention.mjs?v=34';
import {similarPool} from '../school/similar.mjs?v=34';
import {collectResults,resultEmail} from './result-mail.mjs?v=36';

export function sampleResults(now=Date.now()){
  const day=86400000;
  const events=recallDemo(now).map(e=>e.mailUnit.endsWith('.m95')?{...e,time:e.time-7*day}:e);
  const answer=(skill,when,id,pass)=>{
    const n=summarize(events).notebook.find(n=>n.item.skill===skill);
    const q=reviewQuestion(n,similarPool(n.unit,n.item));
    events.push(reviewEntry(n,q,q.choices[pass?q.correct:(q.correct+1)%q.choices.length],id,when));
  };
  answer('m95',now-7*day,'previous',true);
  answer('m95',now,'retained',true);
  answer('height',now,'again',true);
  answer('m96',now,'retry',false);
  return {name:'小橘子',now,events,ids:['retained','again','retry']};
}
export const sampleResultEmail=now=>resultEmail(collectResults(sampleResults(now)).summary,{sample:true});
