export const home='../?v=76';
export const completeLink='<a class="go" id="next" href="'+home+'">✓ 完成 · 回今日冒險 ›</a>';
export function todayHeader(){
  const link=document.querySelector('header .back');
  if(link){link.href=home;link.textContent='‹ 回今日冒險'}
  let log;
  try{log=JSON.parse(globalThis.GimmyStore?.getItem('gimmygo.post.v1'))}catch{return}
  if(!log?.partner)return;
  // Keep this optional. Lesson questions are replaced between stages, and
  // notebook reviews render inside a separate modal.
  import('./aid.mjs?v=68').then(({mountAid})=>{
    const style=document.createElement('link');
    style.rel='stylesheet';
    style.href=new URL('./partners.css?v=68',import.meta.url);
    document.head.append(style);
    const desk=document.getElementById('desk');
    const show=()=>{
      const question=document.querySelector('#desk #question,dialog.training .train-body h2,dialog.practice .prompt');
      if(!question||question.nextElementSibling?.classList.contains('mateSlot')||desk?.querySelector('.teamHelp'))return;
      const host=document.createElement('div');
      host.className='mateSlot';
      if(desk?.querySelector('.cueBar')){
        const team=document.createElement('details');
        team.className='teamHelp';
        team.innerHTML='<summary>請夥伴幫忙</summary>';
        team.append(host);
        desk.querySelector('#work').after(team);
        host.addEventListener('click',()=>window.GimmyGuide?.stop(),true);
      }else question.after(host);
      const spoken=question.closest('.board')?.querySelector('.spoken');
      mountAid(host,{log,spoken,line:()=>[spoken?.innerText,question.textContent].filter(Boolean).join(' ')});
    };
    new MutationObserver(show).observe(desk||document.body,{childList:true,subtree:!desk});
    show();
  }).catch(()=>{});
}
export const mostMissed=(a,b)=>(b.streak||0)-(a.streak||0)||b.times-a.times;
