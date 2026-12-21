import {readEntries,summarize} from '../school/exam-history.mjs?v=34';
import {scheduled,dueNow,taiwanDay} from '../school/retention.mjs?v=34';

const panel=document.getElementById('recall');
let lastDay,revision=0;
async function showReviews(){
  const id=++revision;
  const today=taiwanDay(Date.now());
  try{
    const rows=await readEntries();
    if(id!==revision||!window.GimmyStore?.same())return;
    lastDay=today;
    const queue=scheduled(summarize(rows).notebook).filter(n=>dueNow(n,today));
    panel.hidden=!queue.length;
    for(const a of panel.querySelectorAll('a')){
      const count=queue.filter(n=>n.exam.subject===a.dataset.subject).length;
      a.hidden=!count;
      a.textContent=(a.dataset.subject==='english'?'英文':'數學')+' '+count+' 題 ›';
    }
  }catch{panel.hidden=true}
}
window.addEventListener('gimmy-restored',showReviews);
window.addEventListener('pageshow',showReviews);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)showReviews()});
setInterval(()=>{if(!document.hidden&&lastDay!==taiwanDay(Date.now()))showReviews()},30000);
showReviews();
