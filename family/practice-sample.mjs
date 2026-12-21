import {sampleResults,demoSession} from './result-sample.mjs?v=39';
import {collectResults} from './result-mail.mjs?v=38';
import {advanceBoost} from '../school/boost.mjs?v=39';
import {collectPractice,practiceEmail} from './practice-report.mjs?v=39';

// Use the actual three-question grading flow in the isolated preview.
export function samplePractice(now=Date.now()){
  const source=sampleResults(now-8*60000,true);
  const topics=collectResults(source).summary.groups.strengthen;
  const events=source.events,ids=[];
  let time=now-5*60000;
  for(const [slot,rounds] of [[[1,1],[2,0],[3,0]],[[2,2],[3,1]]].entries()){
    const ctx={scope:topics[slot].scope,events,state:{},sample:true};
    function run(input){
      const {change,response}=advanceBoost({...ctx,now:time},input);
      if(change){
        ctx.state=change.state;
        if(change.entry){
          ids.push(change.entry.id);
          events.push(change.entry);
        }
      }
      return response;
    }
    for(const [right,hints] of rounds){
      time+=60000;
      for(let i=0;i<3;i++){
        const {qid,choices}=run({action:'boost_open'});
        if(i<hints)run({action:'boost_hint',qid});
        const {correct}=ctx.state.session.questions[i];
        run({action:'boost_answer',qid,choice:i<right?correct:(correct+1)%choices.length});
      }
    }
  }
  return {name:source.name,ids,events,now};
}
export const samplePracticeEmail=now=>practiceEmail(collectPractice(samplePractice(now)).summary,{sample:true});

export function demoContinue(slot=1){
  const job=samplePractice();
  const topic=collectPractice(job).summary.topics[slot];
  return topic?.scope?demoSession(advanceBoost,topic.scope,job.events):()=>({sample:true,done:true});
}
