import {recallDemo} from '../school/review-sample.mjs?v=34';
import {summarize} from '../school/exam-history.mjs?v=34';
import {reviewQuestion,reviewEntry} from '../school/retention.mjs?v=34';
import {similarPool} from '../school/similar.mjs?v=34';
import {collectResults,resultEmail} from './result-mail.mjs?v=37';

export function sampleResults(now=Date.now(),withEnglish=false){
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
  const ids=['retained','again','retry'];
  if(withEnglish){
    const base={kind:'drill',key:'sample-color',mailUnit:'english.3.1.hess.color',subject:'english',grade:3,term:1,publisher:'hess'};
    events.push({...base,id:'miss-color',task:'mail-miss',time:now-4*day,success:false,
      item:{number:1,key:base.key,skill:'color',title:'顏色',prompt:'氣球是什麼顏色？',voice:'The balloon is blue.',
        choices:['藍色','紅色','黃色'],answer:'藍色',selected:'黃色',reason:'blue 是藍色。'}},
      {...base,id:'solo-color',task:'similar',parent:'miss-color',time:now-3*day,success:true,
        practice:{right:3,hints:0,success:true,mistakes:[]}});
    answer('color',now,'retry-color',false);
    ids.push('retry-color');
  }
  return {name:'小橘子',now,events,ids};
}
export const sampleResultEmail=(now,keys=[])=>resultEmail(collectResults(sampleResults(now,true)).summary,{sample:true,keys});

export async function demoBoost(slot=0){
  const {advanceBoost}=await import('../school/boost.mjs?v=40');
  const job=sampleResults(Date.now(),true);
  const scope=collectResults(job).summary.groups.strengthen[slot].scope;
  return demoSession(advanceBoost,scope,job.events);
}
export function demoSession(advanceBoost,scope,events,coaching){
  const ctx={scope,events,coaching,sample:true,state:{}};
  return input=>{
    const {response,change,error}=advanceBoost({...ctx,now:Date.now()},input);
    if(error)throw Error('409');
    if(change){
      ctx.state=change.state;
      if(change.entry)ctx.events.push(change.entry);
    }
    return response;
  };
}
