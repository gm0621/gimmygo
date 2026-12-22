export const home='../?v=42';
export const completeLink='<a class="go" id="next" href="'+home+'">✓ 完成 · 回今日冒險 ›</a>';
export function todayHeader(){
  const link=document.querySelector('header .back');
  if(link){link.href=home;link.textContent='‹ 回今日冒險'}
}
export const mostMissed=(a,b)=>(b.streak||0)-(a.streak||0)||b.times-a.times;
