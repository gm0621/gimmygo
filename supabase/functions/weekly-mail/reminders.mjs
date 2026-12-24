import {buildSheets as notebookSheets,due} from '../../../school/review-sheets.mjs?v=35';
import {taiwanDay,reviewEntry,scheduleAfter,reviewDate} from '../../../school/retention.mjs?v=34';
import {recallDemo} from '../../../school/review-sample.mjs?v=34';

import {recallQueue,recallAnswer,addRecallSheets} from '../../../family/step-recall.mjs?v=82';
import {reminderEmail} from '../../../family/reminder-email.mjs?v=82';

export {reminderEmail};
export const buildSheets=job=>addRecallSheets(job,notebookSheets(job));

export async function sendReminders(ticket,{admin,deliver,sleep,uuid}){
  for(let i=0;i<8;i++){
    if(i)await sleep(650);
    const job=await admin('take_reminders',{ticket});
    if(job.empty)return;
    if(job.skip)continue;
    const {id,attempt}=job;
    let result='retry';
    try{
      const sheets=buildSheets(job);
      if(!sheets.length)result='skipped';
      else{
        const issued=await admin('issue_sheets',{id,attempt,sheets:sheets.map(({id,rev,targets})=>({id,rev,targets}))});
        if(issued.skip)continue;
        if(!Array.isArray(issued.keys)||issued.keys.length!==sheets.length||!issued.keys.every(uuid)||
           new Set(issued.keys).size!==sheets.length||!uuid(issued.pause))throw Error('bad_links');
        result=await deliver(issued.address,reminderEmail(sheets,issued),'review/'+id);
      }
    }catch{/* No student or email details in logs. */}
    await admin('settle_reminders',{id,attempt,result});
  }
}

// Resolve the active anchor afresh on every read and submit. The database
// guards the revision between this decision and the atomic write.
export async function reviewRequest(input,{admin,uuid,reply}){
  const {action,key,qid,choice,attempt}=input,submit=action==='review_answer';
  if(!uuid(key)||submit&&(!uuid(qid)||!uuid(attempt)||!Number.isInteger(choice)||choice<0||choice>2))
    return reply({error:'bad_request'},400);
  for(let i=0;i<3;i++){
    const ctx=await admin('review_context',{key});
    if(ctx.error)return reply({error:'expired'},410);
    const sample=ctx.sample===true;
    if(submit&&ctx.completed[qid]?.attempt===attempt)return reply(ctx.completed[qid].result);
    const events=sample?recallDemo(ctx.created):ctx.events;
    const active=new Map(due(events,ctx.now).map(n=>[n.plan.anchor,n]));
    const recall=new Set(recallQueue({events,memory:ctx.memory},ctx.now)
      .filter(n=>n.plan.due<=taiwanDay(ctx.now)).map(n=>n.plan.anchor));
    const available=ctx.targets.filter(t=>!ctx.completed[t.id]&&(t.footprint?recall:active).has(t.anchor));
    if(!submit){
      if(!available.length)return reply({done:true,sample});
      const {id,title,subject,question,stage,footprint}=available[0];
      const {prompt,voice,choices}=question;
      return reply({qid:id,title,subject,stage,prompt,voice,choices,sample,remaining:available.length,...(footprint?{footprint:true}:{})});
    }
    const target=available.find(t=>t.id===qid);
    if(!target)return reply({error:'changed'},409);
    const q=target.question,note=active.get(target.anchor);
    if(choice>=q.choices.length)return reply({error:'bad_request'},400);
    if(target.footprint){
      const data=recallAnswer(target,choice,ctx.now);
      const saved=await admin('review_submit',{key,qid,attempt,rev:ctx.rev,...data});
      if(saved.error==='stale')continue;
      if(saved.error)return reply({error:saved.error},saved.error==='expired'?410:409);
      return reply(saved);
    }
    const entry=reviewEntry(note,q,q.choices[choice],crypto.randomUUID(),ctx.now);
    const local=new Date(ctx.now+8*3600000);
    if(local.getUTCDay()===0&&local.getUTCHours()>=20)
      entry.time=Math.max(entry.time,(taiwanDay(ctx.now)+1)*86400000-8*3600000);
    const result={saved:true,sample,correct:q.correct,reason:q.reason,
      next:entry.success&&!note.plan.stage?reviewDate(scheduleAfter(entry,1).due):null};
    const saved=await admin('review_submit',{key,qid,attempt,rev:ctx.rev,entry,result});
    if(saved.error==='stale')continue;
    if(saved.error)return reply({error:saved.error},saved.error==='expired'?410:409);
    return reply(saved);
  }
  return reply({error:'retry'},503);
}
