// Shared by the module-based desks and the classic story lessons.
// A new cue owns playback until interrupted, even if a
// previous utterance or audio request finishes late.
(() => {
  'use strict';
  const pref='gimmygo.guide.v1';
  const teacher=window.GimmyTeacher;
  const base=document.currentScript?.src;
  const lines=window.GimmyLines||{};
  const normalize=s=>s.replace(/[\s。？！「」]/g,'');
  const lookup=new Map(Object.entries(lines).map(([id,line])=>[normalize(line),id]));
  function recording(id){
    if(!Object.hasOwn(lines,id))return [];
    const english=/^(signal|example)-/.test(id);
    return [{src:new URL('voice/'+id+'.mp3',base).href,text:lines[id],lang:english?'en-US':'zh-TW',english}];
  }
  function example(text,src){
    if(!src&&text){
      const id=lookup.get(normalize(text))||'example-'+text.toLowerCase().replace(/[.!?]+$/,'');
      if(/^(signal|example)-/.test(id)&&lines[id])return recording(id)[0];
    }
    return {src,text,english:true,lang:'en-US'};
  }
  function phrase(value){
    const text=String(value||'').trim();
    const id=lookup.get(normalize(text));
    return id?recording(id):parts(text);
  }
  const delivery={
    ask:[.91,1.07],hint:[.85,1.03],retry:[.85,.99],progress:[.94,1.08],
    win:[.97,1.13],proud:[.92,1.09],teach:[.9,1.08],wait:[.9,1.02]
  };
  function voiceFor(lang,device=false){
    const voices=window.speechSynthesis?.getVoices?.()||[];
    const available=voices.filter(v=>!device||v.localService);
    const local=available.filter(v=>v.lang.replace('_','-').toLowerCase()===lang.toLowerCase());
    if(device&&!local.length)return available.find(v=>v.lang.startsWith(lang.slice(0,2)));
    return local.find(v=>/natural|premium|enhanced|neural|優質|進階/i.test(v.name))||
      local.find(v=>/Meijia|美佳|HsiaoChen|Samantha|Aria/i.test(v.name))||local[0];
  }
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
    teacher?.stop();
    clearTimeout(timer);
    if(clip){clip.onended=clip.onerror=null;clip.pause();clip=null}
    if(utter){utter=null;window.speechSynthesis?.cancel()}
    if(playing){playing.classList.remove('talking');playing=null}
    document.body?.removeAttribute('data-speaking');
  }
  function run(host,list,onFail,feeling,onDone){
    stop();
    const ticket=serial,live=()=>ticket===serial&&host.isConnected;
    playing=host;
    const [rate,pitch]=delivery[feeling]||delivery.ask;
    function next(){
      if(!live())return;
      clearTimeout(timer);
      const part=list.shift();
      if(!part){stop();onDone?.();return}
      let settled=false;
      function advance(failed){
        if(!live()||settled)return;
        settled=true;
        clearTimeout(timer);
        teacher?.stop();
        if(clip){clip.onended=clip.onerror=null;clip.pause();clip=null}
        if(utter&&failed)window.speechSynthesis?.cancel();
        utter=null;
        if(failed){
          if(part.src&&part.text)list.unshift({text:part.text,lang:part.lang||'en-US',english:part.english});
          else onFail(part);
        }
        next();
      }
      const bad=()=>advance(true),done=()=>advance(false);
      try{
        if(part.src){
          clip=new Audio(part.src);
          if(part.rate)clip.playbackRate=part.rate;
          teacher?.watch(clip,host);
          clip.onended=done;clip.onerror=bad;
          timer=setTimeout(bad,30000);
          clip.play()?.catch(bad);
        }else{
          if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return bad();
          utter=new SpeechSynthesisUtterance(part.text);
          teacher?.watch(utter,host);
          utter.lang=part.lang;
          utter.rate=part.rate||(part.lang==='en-US'?Math.min(.87,rate-.07):rate);
          utter.pitch=pitch+(/[?？]$/.test(part.text) ? .035:0);
          const voice=voiceFor(part.lang,part.device);
          if(part.device&&!voice)return bad();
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
    let queue=[],fallback,feeling='ask';
    const play=(manual=false)=>{
      interrupt();
      note.textContent='';
      teacher?.pose(host,feeling);
      run(host,queue.slice(),part=>{
        if(part.english)fallback?.();
        note.textContent=manual||!window.speechSynthesis?'語音暫時無法播放，可以看文字。':'點「聽吉米果」試聽語音';
      },feeling);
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
    return (text,{src,english,after,lead,fallback:reveal,silent=false,mood='ask',intro,outro,slow=false}={})=>{
      if(!silent)stop();
      note.textContent='';
      feeling=mood;
      queue=[...recording(intro),...phrase(text)];
      if(lead)queue.unshift({src:lead});
      if(english||src)queue.push({...example(english,src),rate:slow ? .76 : 1});
      queue.push(...phrase(after),...recording(outro));
      fallback=reveal;
      if(auto&&!silent&&!document.hidden&&host.isConnected)play();
      else teacher?.pose(host,feeling);
    };
  }
  // Choices are local to this page. Replays reuse the original response.
  const last=new Map();
  function pick(...keys){
    const group=keys.join('|');
    const others=keys.filter(k=>k!==last.get(group));
    const pool=others.length?others:keys;
    const choice=pool[Math.floor(Math.random()*pool.length)];
    last.set(group,choice);
    return choice;
  }
  function listen(host,text,onFail){run(host,[example(text)],onFail,'ask')}
  // Short voice turns do not replace the lesson's replay queue.
  function reply(host,{mood='ask',intro,english,after,outro,slow=false,manual=false}={}){
    stop();
    teacher?.pose(host,mood);
    if((!manual&&!auto)||!host.isConnected||document.hidden)return;
    const queue=recording(intro);
    if(english)queue.push({...example(english),rate:slow ? .76 : 1});
    queue.push(...phrase(after),...recording(outro));
    run(host,queue,()=>{},mood);
  }
  // Free questions are separate from answer controls. Never pass chat
  // replies to a network-backed system voice.
  function explain(host,text,{slow=false,manual=false,mood='teach',fail,done}={}){
    stop();teacher?.pose(host,mood);
    if((!manual&&!auto)||!host.isConnected||document.hidden)return false;
    const list=parts(text).map(p=>({...p,device:true,rate:slow ? .72:undefined}));
    run(host,list,fail,mood,done);
    return true;
  }
  let openedLink=false;
  function ask(parent,stopLesson,context){
    const btn=document.createElement('button');
    btn.type='button';btn.className='askGimmy';
    btn.setAttribute('aria-haspopup','dialog');
    btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 19H6a4 4 0 0 1-4-4V8a5 5 0 0 1 5-5h10a5 5 0 0 1 5 5v6a5 5 0 0 1-5 5h-4l-5 3z"/><path d="M8 10v2m4-5v8m4-6v4"/></svg>問吉米果';
    parent.append(btn);
    btn.onclick=async e=>{
      e.stopPropagation();
      const owner=btn.closest('dialog');
      const valid=()=>btn.isConnected&&(!owner||owner.open)&&!document.hidden;
      if(!valid())return;
      stopLesson?.();stop();
      btn.disabled=true;
      try{
        const {openTutor}=await import(new URL('../tutor/room.mjs?v=75.1',base).href);
        if(valid())openTutor(btn,context);
      }catch{btn.textContent='重新開啟問答'}
      finally{btn.disabled=false}
    };
    if(!openedLink&&new URLSearchParams(location.search).get('ask')==='1'){
      openedLink=true;
      requestAnimationFrame(()=>btn.click());
    }
    return btn;
  }
  // Classic story pages keep their synchronous scoring handlers. Queue only
  // help signals while the matching review bank loads, and drop stale turns.
  function story(anchor,interrupt,context,id){
    let care,ended=false,passed=false;
    const pending=[];
    import(new URL('../tutor/story-care.mjs?v=77',base).href).then(({storyCare})=>{
      if(!passed&&(ended||!anchor.isConnected))return;
      care=storyCare(anchor,context,id,interrupt);
      for(const wrong of pending)care?.help(wrong);
      if(passed)care?.win();
    }).catch(()=>{}); // A missed module must not prevent the lesson from running.
    return {
      help(wrong){if(!ended){if(care)care.help(wrong);else pending.push(wrong)}},
      win(){passed=true;ended=true;care?.win()},
      end(){ended=true;care?.end()}
    };
  }
  window.GimmyGuide={story,ask,explain,reply,mount,stop,pick,listen,recorded:text=>lookup.has(normalize(text)),watch:source=>teacher?.watch(source)};
  window.addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  document.addEventListener('report-open',stop);
})();
