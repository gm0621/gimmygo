import {openSteps} from './step-ui.mjs?v=79';
const sample=new URLSearchParams(location.search).get('demo');
const demo=['1','english'].includes(sample);
const key=location.hash.slice(1);
if(key)history.replaceState(null,'',location.pathname+location.search);
// A second mail link may reuse this tab and change only the fragment.
window.addEventListener('hashchange',()=>{if(location.hash)location.reload()});
const message=document.getElementById('message'),back=document.getElementById('back'),again=document.getElementById('restart');
if(demo){
  back.href='weekly.html?v=79&demo=1#footprints';
  back.textContent='回範例週報';
}
if(window.top!==window.self||(!demo&&!/^[a-f0-9-]{36}$/.test(key))){
  message.textContent='請從週報信件中的「立即練習」重新進入。';
}else{
  again.onclick=()=>{
    again.hidden=true;
    const lesson=sample==='english'?{subject:'english',grade:3,id:'b3.height',method:'s',unit:'english.3.1.hess.height'}:
      {subject:'math',grade:4,id:'b4.m95',method:'v',unit:'math.4.2.kang.m95'};
    openSteps(demo?{demo:true,lesson}:{key},
      ()=>{message.textContent=demo?'試玩不會更動任何孩子的進度。':'想再試一回嗎？';again.hidden=false});
  };
  again.click();
}
