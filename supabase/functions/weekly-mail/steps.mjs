import {lessonFor,gradeRound} from '../../../family/step-lesson.mjs?v=81';
import {resumePlan} from '../../../family/step-next.mjs?v=81';
import {civil,midnight,monday,practiceWeek,short} from '../../../family/week.mjs?v=79';

export async function handleStep(input,{admin,reply,uuid,owner,request}){
  const invalid=()=>reply({error:'bad_request'},400);
  const expired=()=>reply({error:'expired'},410);
  if(input.resume!==undefined){
    if(!uuid(input.resume)||input.key!==undefined||input.child!==undefined)return invalid();
    const {round,attempt,method,swap,choices,hints}=input;
    const submitting=input.action==='step_submit';
    if(submitting&&(!uuid(attempt)||!['e','s','v'].includes(method)))return invalid();
    const key=input.resume;
    const context=await admin('continue_context',{key,...(submitting?{attempt}:{})});
    const plan=resumePlan(context);
    if(!plan)return expired();
    if(!submitting)return reply({plan});
    // A lost HTTP response must not commit the same pair twice.
    if(Number.isFinite(context.savedAt))return reply({saved:true,cutoff:short(monday(civil(context.savedAt))+6),next:plan});
    const stale=()=>reply({error:'stale'},409);
    if(plan.complete||round!==plan.round||swap!==plan.lesson.swap)return stale();
    const {now,scope,rev}=context,week=practiceWeek(now);
    const entries=gradeRound({...plan.lesson,method},{round,attempt,choices,hints},Math.max(now,midnight(week)),now);
    if(!entries)return invalid();
    const result=await admin('continue_save',{key,attempt,scope,rev,entries});
    if(result.error==='slow')return reply({error:'slow'},429);
    if(result.error==='stale')return stale();
    if(!result.saved)return expired();
    const next=resumePlan({...context,events:[...context.events,entries[0]]});
    return reply({saved:true,cutoff:short(week+6),next});
  }
  let scope;
  if(input.key!==undefined){
    if(!uuid(input.key))return invalid();
    scope={key:input.key};
  }else{
    if(!uuid(input.child))return invalid();
    const user=await owner(request);
    if(!user)return reply({error:'login'},401);
    const {subject,grade,id,unit,method}=input.lesson||{};
    const lesson={subject,grade,id,unit,method};
    if(!lessonFor(lesson))return invalid();
    scope={owner:user,child:input.child,lesson};
  }
  const context=await admin('step_context',scope);
  if(!context.lesson||!Number.isFinite(context.now))return expired();
  const {lesson,now}=context;
  let start=scope.key?civil(Date.parse(context.monday+'T00:00:00+08:00')):input.week;
  if(scope.key&&!Number.isInteger(start))return expired();
  if(start!==undefined&&(!Number.isInteger(start)||start>monday(civil(now))||monday(start)!==start))return invalid();
  const week=practiceWeek(now,start),cutoff=short(week+6);
  if(input.action==='step_open'){
    if(!lessonFor(lesson))return expired();
    return reply({lesson,cutoff});
  }
  if(!uuid(input.attempt)||!['e','s','v'].includes(input.method))return invalid();
  // The browser may switch teaching method but cannot change the linked
  // concept, submit its own questions or choose a grade, timestamp or score.
  const entries=gradeRound({...lesson,method:input.method},input,Math.max(now,midnight(week)),now);
  if(!entries)return invalid();
  const result=await admin('step_save',{...scope,lesson,entries});
  if(result.error==='slow')return reply({error:'slow'},429);
  if(!result.saved)return expired();
  return reply({saved:true,cutoff});
}
