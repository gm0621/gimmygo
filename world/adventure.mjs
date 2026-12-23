import {ready} from './repairs.mjs?v=74';

export const subjects={english:'英文',math:'數學',review:'複習'};

// Only an actual interrupted delivery takes priority over a new lesson.
// A previously completed school activity can also offer an optional repair
// in Explore, but must not turn into a new required step or block a chest.
export function nextAction(plan,site,entry,claimed){
  if(!plan.next)return claimed?{mode:'read'}:
    {mode:'claim',label:'領獎看故事',line:'三關都完成了！打開今天的寶箱吧！'};
  const paused=plan.tasks.find(t=>t.done&&t.resume&&entry?.[t.slot]?.step===1);
  const task=paused||plan.next;
  const {slot}=task;
  const {friend,item,landmark}=site;
  let line;
  if(slot==='review')line='最後一關！陪吉米果複習一下吧！';
  else if(slot==='math')line=ready(entry,'english')?item+'找到了！算好數量送到'+landmark+'吧！':
    '幫'+friend+'算算看，要送幾份'+item+'？';
  else if(ready(entry,'math'))line='數量算好了！聽聽看，要開哪個箱子？';
  else line=site.id==='1-1'?'米粒迷路了，一起找燈石幫牠回家吧！':'聽聽英文線索，幫'+friend+'找到'+item+'吧！';
  return {mode:paused?'resume':'lesson',task,line,label:plan.count?'繼續冒險':'開始冒險'};
}

// Never follow a URL supplied in a hash. The freshly calculated itinerary
// owns the destination, including due reviews and pinned textbook chapters.
export function onward(hash,plan,action){
  const from=/^#after-(english|math)$/.exec(hash)?.[1];
  if(!from||action.mode!=='lesson'||!plan.tasks.some(t=>t.slot===from&&t.done))return;
  return action.task.href;
}
