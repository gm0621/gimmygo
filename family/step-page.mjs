import {openSteps} from './step-ui.mjs?v=81';
const params=new URLSearchParams(location.search),sample=params.get('demo');
const demo=['1','english','continue'].includes(sample);
const resume=sample==='continue'||params.get('mode')==='continue';
const key=location.hash.slice(1);
if(key)history.replaceState(null,'',location.pathname+location.search);
// A second mail link may reuse this tab and change only the fragment.
window.addEventListener('hashchange',()=>{if(location.hash)location.reload()});
const message=document.getElementById('message'),back=document.getElementById('back'),again=document.getElementById('restart');
if(demo){
  back.href=resume?'mail.html?v=81&demo=steps':'weekly.html?v=79&demo=1#footprints';
  back.textContent=resume?'回範例成果信':'回範例週報';
}
if(window.top!==window.self||(!demo&&!/^[a-f0-9-]{36}$/.test(key))){
  message.textContent=resume?'請從學習腳印成果信中的「繼續練習」重新進入。':'請從週報信件中的「立即練習」重新進入。';
}else{
  let practice;
  again.onclick=async()=>{
    again.hidden=true;
    try{
      if(!practice&&demo&&resume){
        const {sampleJob}=await import('./step-sample.mjs?v=81');
        practice={demo:true,example:{...sampleJob(),scope:{subject:'english',grade:3,id:'b3.height'}}};
      }
      const lesson=sample==='english'?{subject:'english',grade:3,id:'b3.height',method:'s',unit:'english.3.1.hess.height'}:
        {subject:'math',grade:4,id:'b4.m95',method:'v',unit:'math.4.2.kang.m95'};
      practice??=demo?{demo:true,lesson}:resume?{resume:key}:{key};
      openSteps(practice,()=>{
        message.textContent=demo?'試玩不會更動任何孩子的進度。':resume?'可以從成果信再回來看進度。':'想再試一回嗎？';
        again.hidden=false;
      });
    }catch{
      message.textContent='暫時無法開啟，請稍後再試。';
      again.hidden=false;
    }
  };
  again.click();
}
