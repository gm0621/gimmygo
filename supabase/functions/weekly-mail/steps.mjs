import {lessonFor,gradeRound} from '../../../family/step-lesson.mjs?v=79';
import {civil,midnight,monday,practiceWeek,short} from '../../../family/week.mjs?v=79';

export async function handleStep(input,{admin,reply,uuid,owner,request}){
  const invalid=()=>reply({error:'bad_request'},400);
  const expired=()=>reply({error:'expired'},410);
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
