// Calendar days in Taiwan, including practice on Sunday after the mail cutoff.
// Schedules are derived from the existing per-child event stream on every device.
const day=86400000;
export const taiwanDay=ms=>Math.floor((ms+8*3600000)/day);
export const reviewDate=n=>{const d=new Date(n*day);return (d.getUTCMonth()+1)+'/'+d.getUTCDate()};
export const delays=[3,7];
export function scheduleAfter(event,stage=0){
  const stamp=Number.isFinite(event.answeredAt)?event.answeredAt:event.time;
  return {stage,due:taiwanDay(stamp)+delays[stage],anchor:event.id};
}
export const dueNow=(note,today=taiwanDay(Date.now()))=>!!note.plan&&note.plan.due<=today;
export function scheduled(notebook){
  return notebook.filter(n=>n.plan).sort((a,b)=>a.plan.due-b.plan.due||a.item.title.localeCompare(b.item.title,'zh-TW'));
}
export function reviewQuestion(note,pool){
  // Prefer a different item from the last three, then rotate through this
  // concept's bank. Small pools can revisit earlier questions.
  const {item,rounds,plan}=note;
  if(pool.length)return pool[(3*(rounds||1)+plan.stage)%pool.length];
  return {prompt:item.prompt,voice:item.voice,choices:item.choices,correct:item.choices.indexOf(item.answer),reason:item.reason};
}
export function reviewEntry(note,question,choice,id,now=Date.now()){
  if(!dueNow(note,taiwanDay(now))||!question.choices.includes(choice))throw Error('invalid_review');
  const {exam:r,plan,item}=note;
  const answer=question.choices[question.correct];
  // A test email opened early in the week can book its miss for next
  // Monday. Keep that report boundary and sort by the real answer time.
  return {id,time:Math.max(now,r.time),answeredAt:now,kind:'drill',task:'spaced',subject:r.subject,grade:r.grade,term:r.term,
    publisher:r.publisher,mailUnit:r.mailUnit,parent:r.id,key:item.key,success:choice===answer,
    review:{...plan,prompt:question.prompt,selected:choice,answer,reason:question.reason}};
}
export function validReview(r){
  const v=r.review;
  return Number.isFinite(r.answeredAt)&&r.answeredAt<=r.time&&typeof r.parent==='string'&&typeof v?.anchor==='string'&&[0,1].includes(v.stage)&&
    Number.isInteger(v.due)&&[v.prompt,v.selected,v.answer,v.reason].every(s=>typeof s==='string')&&
    r.success===(v.answer===v.selected);
}
export function applyReview(note,event){
  const plan=note?.plan,v=event.review;
  // A retry, a stale device, or a newer mistake must not advance two stages
  // or undo a later correction. Only one answer can consume a scheduled check.
  if(!plan||note.exam.id!==event.parent||!validReview(event)||plan.anchor!==v.anchor||
    plan.stage!==v.stage||plan.due!==v.due||!dueNow(note,taiwanDay(event.answeredAt)))return false;
  note.lastReview=event;
  note.plan=event.success&&v.stage===0?scheduleAfter(event,1):null;
  note.retained=event.success&&v.stage===1;
  if(!event.success){
    note.resolved=false;
    note.reopened=event.time;
  }
  return true;
}
