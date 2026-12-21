import {scheduled,dueNow,reviewDate} from '../school/retention.mjs?v=34';

// Keep explanations and answers in the notebook. Reports contain unit names,
// counts and dated next steps, calculated at the selected week's cutoff.
export function reviewSummary(history,range){
  const checks=history.reviews.filter(r=>r.event.time>=range.from&&r.event.time<range.to);
  const queue=scheduled(history.notebook),ready=queue.filter(n=>dueNow(n,range.end));
  const upcoming=queue.filter(n=>!dueNow(n,range.end));
  const count=checks.length,passed=checks.filter(r=>r.event.success).length;
  const graduated=checks.filter(r=>r.event.success&&r.event.review.stage===1).length;
  const lines=[],grouped=new Map(),label=(subject,title)=>(subject==='english'?'英文':'數學')+' · '+title;
  for(const {event,unit,title} of checks){
    if(!grouped.has(unit))grouped.set(unit,{name:label(event.subject,title),right:0,miss:0});
    grouped.get(unit)[event.success?'right':'miss']++;
  }
  if(count){
    lines.push('本週複習 '+count+' 題，獨立答對 '+passed+' 題，答錯 '+(count-passed)+' 題。');
    for(const g of grouped.values())lines.push(g.name+'　'+[g.right?'答對 '+g.right+' 題':'',g.miss?g.miss+' 題回到「待訂正」':''].filter(Boolean).join('，')+'。');
    if(graduated)lines.push('兩次複習都答對的錯題有 '+graduated+' 題，已完成這輪複習。');
    if(count>passed){
      const missed=checks.filter(c=>!c.event.success);
      const open=history.pending.filter(n=>missed.some(c=>c.unit===n.unit&&c.event.key===n.item.key)).length;
      lines.push(open?'還有 '+open+' 題要再練。到「待訂正」看複習解析，再獨立答對 3 題類似題。':'這週複習答錯的題目都已再訂正。');
    }
  }
  if(ready.length)lines.push('還有 '+ready.length+' 題到期未做，不算答錯。先從「'+label(ready[0].exam.subject,ready[0].item.title)+'」開始。');
  if(upcoming.length){
    const first=upcoming[0],day=first.plan.due,sameDay=upcoming.filter(n=>n.plan.due===day).length;
    lines.push('下一次在 '+reviewDate(day)+'，複習「'+label(first.exam.subject,first.item.title)+'」'+
      (sameDay>1?'等 '+sameDay+' 題':'')+'。');
  }
  if(queue.length)lines.push('請孩子在自己的裝置打開冒險島首頁的「到期複習」。掌握後隔 3 天試一次，答對再隔 7 天。');
  return {count,passed,returned:count-passed,graduated,due:ready.length,upcoming:upcoming.length,lines};
}
