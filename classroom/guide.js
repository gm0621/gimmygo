// Shared by the module-based desks and the classic story lessons.
// No speech input. A new cue owns playback until interrupted, even if a
// previous utterance or audio request finishes late.
(() => {
  'use strict';
  const pref='gimmygo.guide.v1';
  let auto=true,serial=0,clip,utter,timer,playing;
  try{
    const choice=localStorage.getItem(pref);
    auto=choice==null?!JSON.parse(window.GimmyStore?.getItem('gimmygo.world.v1')||'null')?.muted:choice==='on';
  }catch{}
  const symbols={'＋':'加','+':'加','－':'減','−':'減','×':'乘以','÷':'除以','=':'等於','＝':'等於','>':'大於','<':'小於','□':'空格'};
  function parts(text){
    return String(text||'').replace(/(^|[\s（(=＝])[-−－](?=\d)/g,'$1負')
      .replace(/[\u{1F300}-\u{1FAFF}]/gu,'').replace(/([！？。])。+/g,'$1')
      .replace(/(\d+)\/(\d+)(?!\d*\/)/g,'$2 分之 $1')
      .replace(/(\d+(?:\.\d+)?)\s*[%％]/g,'百分之 $1')
      .replace(/[＋+－−×÷=＝><□]/g,m=>' '+symbols[m]+' ')
      .replace(/[_＿]+/g,'空格').replace(/[›✓✎★→]/g,'')
      .split(/([A-Za-z]+(?:[-'’][A-Za-z]+)*(?:[ ,.?!]+[A-Za-z]+(?:[-'’][A-Za-z]+)*)*[.?!]?)/)
      .map((t,i)=>({text:t.trim().replace(/^[。，、·\s]+/,'').replace(/\s+/g,' '),lang:i%2?'en-US':'zh-TW'}))
      .filter(s=>/[\p{L}\p{N}]/u.test(s.text));
  }
  function stop(){
    ++serial;
    clearTimeout(timer);
    if(clip){clip.onended=clip.onerror=null;clip.pause();clip=null}
    if(utter){utter=null;window.speechSynthesis?.cancel()}
    if(playing){playing.classList.remove('talking');playing=null}
    document.body?.removeAttribute('data-speaking');
  }
  function run(host,list,onFail){
    stop();
    const ticket=serial,live=()=>ticket===serial&&host.isConnected;
    playing=host;
    host.classList.add('talking');
    document.body.setAttribute('data-speaking','');
    function next(){
      if(!live())return;
      clearTimeout(timer);
      const part=list.shift();
      if(!part){stop();return}
      let settled=false;
      function advance(failed){
        if(!live()||settled)return;
        settled=true;
        clearTimeout(timer);
        if(clip){clip.onended=clip.onerror=null;clip.pause();clip=null}
        if(utter&&failed)window.speechSynthesis?.cancel();
        utter=null;
        if(failed){
          if(part.src&&part.text)list.unshift({text:part.text,lang:'en-US',english:true});
          else onFail(part);
        }
        next();
      }
      const bad=()=>advance(true),done=()=>advance(false);
      try{
        if(part.src){
          clip=new Audio(part.src);
          clip.onended=done;clip.onerror=bad;
          timer=setTimeout(bad,30000);
          clip.play()?.catch(bad);
        }else{
          if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return bad();
          utter=new SpeechSynthesisUtterance(part.text);
          utter.lang=part.lang;utter.rate=part.lang==='en-US' ? .82 : .91;
          const voice=speechSynthesis.getVoices?.().find(v=>v.lang.replace('_','-')===part.lang);
          if(voice)utter.voice=voice;
          utter.onend=done;
          utter.onerror=e=>{if(live()&&!settled&&['canceled','interrupted'].includes(e.error))stop();else bad()};
          utter.onstart=()=>{
            if(!live()||settled)return;
            clearTimeout(timer);
            timer=setTimeout(bad,Math.max(9000,part.text.length*650));
          };
          timer=setTimeout(bad,3500);
          speechSynthesis.speak(utter);
        }
      }catch{bad()}
    }
    next();
  }
  function sync(){
    for(const b of document.querySelectorAll('.goVoice .goAuto')){
      b.setAttribute('aria-pressed',String(auto));
      b.textContent=auto?'語音開':'語音關';
      b.title=auto?'關閉自動語音':'開啟自動語音';
    }
  }
  // Pass text, an optional original English recording, then the next action.
  // Replaying a cue never invokes the answer or progress handlers.
  function mount(parent,interrupt=stop){
    const host=document.createElement('div');
    host.className='goVoice';
    host.innerHTML='<button type="button" class="goHear" aria-label="聽吉米果，再聽一次"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12"/></svg>聽吉米果</button><button type="button" class="goAuto" aria-label="自動語音"></button><small role="status"></small>';
    parent.append(host);
    const note=host.querySelector('small');
    let queue=[],fallback;
    const play=(manual=false)=>{
      interrupt();
      note.textContent='';
      run(host,queue.slice(),part=>{
        if(part.english)fallback?.();
        note.textContent=manual||!window.speechSynthesis?'語音暫時無法播放，可以看文字。':'點「聽吉米果」試聽語音';
      });
    };
    sync();
    host.querySelector('.goHear').onclick=e=>{e.stopPropagation();play(true)};
    host.querySelector('.goAuto').onclick=e=>{
      e.stopPropagation();
      auto=!auto;
      try{localStorage.setItem(pref,auto?'on':'off')}catch{}
      sync();
      if(auto)play(true);else{interrupt();stop();note.textContent=''}
    };
    return (text,{src,english,after,lead,fallback:reveal,silent=false}={})=>{
      if(!silent)stop();
      note.textContent='';
      queue=parts(text);
      if(lead)queue.unshift({src:lead});
      if(english||src)queue.push({src,text:english,english:true,lang:'en-US'});
      queue.push(...parts(after));
      fallback=reveal;
      if(auto&&!silent&&!document.hidden&&host.isConnected)play();
    };
  }
  window.GimmyGuide={mount,stop};
  window.addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  document.addEventListener('report-open',stop);
})();
