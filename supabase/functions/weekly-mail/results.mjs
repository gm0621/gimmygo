import {collectSteps,stepEmail} from '../../../family/step-report.mjs?v=80';
import {collectPractice,practiceEmail} from '../../../family/practice-report.mjs?v=40';
import {collectResults,resultEmail} from '../../../family/result-mail.mjs?v=37';

export async function sendResults(ticket,{admin,deliver,sleep,uuid}){
  for(let i=0;i<8;i++){
    if(i)await sleep(650);
    const job=await admin('take_results',{ticket});
    if(job.empty)return;
    if(job.skip)continue;
    const {id,lease}=job;
    let result='retry';
    try{
      const batch=job.retry?{}:job.isStep?collectSteps(job):job.isPractice?collectPractice(job):collectResults(job);
      if(batch.hold)result='hold';
      else if(batch.skip)result='skipped';
      else{
        const ready=await admin('prepare_results',{id,lease,summary:batch.summary});
        if(ready.skip)continue;
        if(!uuid(ready.pause)||!ready.summary)throw Error('missing_summary');
        const {summary,keys=[]}=ready;
        const practice=summary.kind==='practice',steps=summary.kind==='steps';
        if(steps!==!!job.isStep||practice!==!!job.isPractice)throw Error('wrong_report');
        const topics=steps?[]:practice?summary.topics:summary.groups.strengthen;
        const issued=topics.flatMap((t,i)=>t.scope?[keys[i]]:[]);
        if(!issued.every(uuid)||new Set(issued).size!==issued.length)throw Error('missing_links');
        const mail=(steps?stepEmail:practice?practiceEmail:resultEmail)(summary,{pause:ready.pause,keys});
        result=await deliver(ready.address,mail,'result/'+id);
      }
    }catch{/* Retry without logging names, event data or credentials. */}
    await admin('settle_results',{id,lease,result});
  }
}
