import {sampleResults,demoSession} from './result-sample.mjs?v=40';
import {collectResults} from './result-mail.mjs?v=38';
import {advanceBoost} from '../school/boost.mjs?v=40';
import {collectPractice,practiceEmail} from './practice-report.mjs?v=40';

// Use the actual three-question grading flow in the isolated preview.
export function samplePractice(now=Date.now(),guided=false){
  const source=sampleResults(now-8*60000,true);
  const topics=collectResults(source).summary.groups.strengthen;
  const events=source.events,ids=[];
  let time=now-5*60000;
  const sets=guided?[[[1,1],[2,0]],[[2,1],[2,0],[2,0]]]:[[[1,1],[2,0],[3,0]],[[2,2],[3,1]]];
  for(const [slot,rounds] of sets.entries()){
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
      let open=run({action:'boost_open'});
      while(open.teaching){
        const g=ctx.state.session.guide;
        const retry=guided&&g.index===1&&!g.retries[1];
        const pos=g.steps[g.index].correct;
        run({action:'boost_answer',qid:open.qid,choice:retry?(pos+1)%open.choices.length:pos});
        open=run({action:'boost_open'});
      }
      for(let i=0;i<3;i++){
        const {qid,choices}=run({action:'boost_open'});
        if(i<hints)run({action:'boost_hint',qid});
        const {correct}=ctx.state.session.questions[i];
        const ball=ctx.state.session.questions[i].voice?.match(/^The ball is (\w+)/)?.[1];
        const demoWrong=slot===0?choices.findIndex(v=>v.startsWith('1/')):
          choices.indexOf(({purple:'紫色',green:'綠色',red:'紅色',pink:'粉紅色'})[ball]);
        const miss=guided&&slot===1?i===(ctx.state.redos?1:2):i>=right;
        const wrong=guided&&demoWrong>=0&&demoWrong!==correct?demoWrong:(correct+1)%choices.length;
        run({action:'boost_answer',qid,choice:miss?wrong:correct});
      }
    }
  }
  return {name:source.name,ids,events,now};
}
export const samplePracticeEmail=now=>practiceEmail(collectPractice(samplePractice(now)).summary,{sample:true});

export const sampleGuidedEmail=now=>practiceEmail(collectPractice(samplePractice(now,true)).summary,{sample:true,guided:true});

export function demoContinue(slot=1,guided=false){
  const job=samplePractice(Date.now(),guided);
  const topic=collectPractice(job).summary.topics[slot];
  return topic?.scope?demoSession(advanceBoost,topic.scope,job.events):()=>({sample:true,done:true});
}
