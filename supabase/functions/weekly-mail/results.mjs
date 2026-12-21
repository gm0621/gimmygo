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
      const batch=job.retry?{}:collectResults(job);
      if(batch.hold)result='hold';
      else if(batch.skip)result='skipped';
      else{
        const ready=await admin('prepare_results',{id,lease,summary:batch.summary});
        if(ready.skip)continue;
        if(!uuid(ready.pause)||!ready.summary)throw Error('missing_summary');
        const {summary,keys=[]}=ready;
        const issued=summary.groups.strengthen.flatMap((t,i)=>t.scope?[keys[i]]:[]);
        if(!issued.every(uuid)||new Set(issued).size!==issued.length)throw Error('missing_links');
        const mail=resultEmail(summary,{pause:ready.pause,keys});
        result=await deliver(ready.address,mail,'result/'+id);
      }
    }catch{/* Retry without logging names, event data or credentials. */}
    await admin('settle_results',{id,lease,result});
  }
}
