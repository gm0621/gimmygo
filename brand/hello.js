'use strict';
const intro=document.getElementById('hello');
let playing;
function stopLine(){
  playing?.pause();
  playing=null;
  intro.querySelectorAll('[data-say]').forEach(el=>el.classList.remove('listening'));
}
for(const id of ['meet','friend'])document.getElementById(id).onclick=()=>intro.showModal();
intro.querySelector('.close').onclick=()=>intro.close();
intro.onclose=stopLine;
window.addEventListener('pagehide',stopLine);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopLine()});
intro.querySelectorAll('[data-say]').forEach(b=>{
  b.onclick=()=>{
    const active=b.classList.contains('listening');
    stopLine();
    if(active)return;
    const message=document.getElementById('soundStatus');
    message.textContent='';
    const audio=new Audio('brand/'+b.dataset.say+'.mp3');
    playing=audio;
    b.classList.add('listening');
    audio.onended=()=>{if(audio===playing)stopLine()};
    audio.play().catch(()=>{
      if(playing!==audio)return;
      stopLine();
      message.textContent='語音暫時無法播放。';
    });
  };
});
