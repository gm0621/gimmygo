import {readable,summarize} from './exam-history.mjs?v=34';
import {taiwanDay,scheduled,dueNow,reviewQuestion} from './retention.mjs?v=34';
import {similarPool} from './similar.mjs?v=34';
import {lessonTitle} from '../family/coach.mjs?v=34';

export const due=(events,now)=>scheduled(summarize(events.filter(readable)).notebook).filter(n=>dueNow(n,taiwanDay(now)));

export function buildSheets({children,now}){
  const sheets=[];
  for(const child of children){
    const notified=new Set(child.notified||[]),targets=[];
    for(const note of due(child.events,now)){
      if(notified.has(note.plan.anchor))continue;
      const pool=similarPool(note.unit,note.item);
      // Only curriculum material is allowed in a signed-out browser. An
      // unknown/retired bank can still be practised on the paired device.
      if(!pool.length)continue;
      const q=reviewQuestion(note,pool);
      const choices=q.choices.slice();
      for(let i=choices.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [choices[i],choices[j]]=[choices[j],choices[i]];
      }
      const subject=note.exam.subject;
      targets.push({id:crypto.randomUUID(),anchor:note.plan.anchor,subject,
        title:lessonTitle({key:note.unit,subject}),stage:note.plan.stage,
        question:{prompt:q.prompt,voice:q.voice,choices,correct:choices.indexOf(q.choices[q.correct]),reason:q.reason}});
      if(targets.length===100)break;
    }
    if(targets.length)sheets.push({id:child.id,rev:child.rev,name:child.name,targets});
  }
  return sheets;
}
