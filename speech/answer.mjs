import {choicesFor} from './dialogue.mjs?v=75';
export {choicesFor};

// Only model files are cached by the worker. Neither the audio nor the
// hypotheses ever enter the learning store. A lesson still owns every answer.
const mic='<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M9 22h6"/></svg>';
const preview=word=>Object.hasOwn(window.GimmyLines,'example-'+word);
const release=stream=>stream?.getTracks().forEach(track=>track.stop());
const ordinals=['第一個','第二個','第三個','第四個'];
let active,engine,idle,serial=0;
function unload(){
  clearTimeout(idle);
  engine?.terminate();
  engine=null;
}
function leavePage(){active?.close();unload()}
window.addEventListener('pagehide',leavePage);
document.addEventListener('visibilitychange',()=>{if(document.hidden)active?.close()});
document.addEventListener('report-open',()=>active?.close());
function node(parent,tag,cls,text){
  const el=document.createElement(tag);
  el.className=cls;
  if(text!=null)el.textContent=text;
  if(tag==='button')el.type='button';
  parent.append(el);
  return el;
}

export function choiceTalk(host,buttons,{stop,hint,labels,done,repeat,prompt}={}){
  const picks=Array.from(buttons);
  if(!picks.length||picks.length>4)return;
  const names=labels||picks.map(b=>(b.querySelector('span')||b).textContent.trim());
  const scope=host?.closest('dialog,#desk,.taskPage,.desk,#lesson');
  const question=prompt||scope?.querySelector('#question,.coachLine p,#q,#prompt,.train-body h2,.train-body .question')?.innerText;
  return mountTalk(host,{
    options:choicesFor(names),stop,hint,repeat,prompt:question?.length<=72?question:'',done:done||(()=>picks.every(b=>b.disabled)),
    enabled:i=>!picks[i].disabled,
    answer:i=>picks[i].click()
  });
}
export function mountTalk(host,{options,stop=GimmyGuide.stop,hint,done,repeat,prompt='',enabled=()=>true,answer,cargo=false,trial=false,box=false,delivery=false}){
  if(!host?.isConnected||!options.length)return;
  host.querySelector('.goTalk')?.remove();
  const open=node(host,'button','goTalk');
  open.innerHTML=mic+'<span>說答案</span>';
  open.setAttribute('aria-haspopup','dialog');
  host.querySelector('.goAuto')?.before(open);
  const owner=host.closest('dialog');
  const canHint=()=>hint?.isConnected&&!hint.hidden&&!hint.disabled;
  function valid(){return open.isConnected&&(!owner||owner.open)&&!done?.()}
  function launch(){
    if(active||!valid())return;
    stop();
    clearTimeout(idle);
    const dlg=document.createElement('dialog');
    dlg.className='voiceTurn';
    dlg.setAttribute('aria-labelledby','voiceTurnTitle');
    document.body.append(dlg);
    const top=node(dlg,'div','vtTop');
    const title=node(top,'strong','vtTitle',trial?'語音試玩 · 不存檔':'跟吉米果說');
    title.id='voiceTurnTitle';
    const back=node(top,'button','vtBack','回題目 ×');
    const stage=node(dlg,'div','vtStage');
    const hostFace=node(stage,'div','vtPortrait');
    const speech=node(stage,'div','vtBubble');
    speech.setAttribute('role','status');
    speech.setAttribute('aria-live','polite');
    const heading=node(speech,'strong','vtHead');
    const detail=node(speech,'span','vtSub');
    const cards=node(dlg,'div','vtCards');
    const hintText=node(dlg,'p','vtHint');
    const meter=node(dlg,'div','vtMeter');
    meter.setAttribute('aria-hidden','true');
    for(let i=0;i<15;i++)node(meter,'i','');
    const buttons=node(dlg,'div','vtButtons');
    const note=node(dlg,'div','vtNote');
    let phase,token=0,timeout,stream,recorder,audio,timer,sampleClip,modelReady=!!engine;
    const supported=!!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder&&window.AudioContext&&window.OfflineAudioContext);
    const current=()=>active?.dlg===dlg&&valid()&&dlg.open&&!document.hidden;
    const live=k=>k===token&&current();
    function releaseMic(){
      clearInterval(timer);
      if(recorder){
        recorder.onstop=recorder.ondataavailable=recorder.onerror=null;
        if(recorder.state!=='inactive')try{recorder.stop()}catch{}
        recorder=null;
      }
      release(stream);stream=null;
      if(audio){audio.close().catch(()=>{});audio=null}
    }
    function silence(){
      GimmyGuide.stop();
      if(sampleClip){sampleClip.onended=sampleClip.onerror=null;sampleClip.pause();sampleClip=null}
    }
    function close(){
      if(active?.dlg!==dlg)return;
      active=null;token++;
      clearTimeout(timeout);releaseMic();silence();observer.disconnect();
      if(!modelReady||phase==='thinking')unload();
      if(engine){engine.onmessage=engine.onerror=null;idle=setTimeout(unload,120000)}
      if(dlg.open)dlg.close();
      dlg.remove();
    }
    const observer=new MutationObserver(()=>{if(!valid())close()});
    observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
    active={dlg,close};
    back.onclick=close;
    dlg.oncancel=e=>{e.preventDefault();close()};
    dlg.onclose=close;
    dlg.showModal();

    const send=(mood,intro,extra)=>GimmyGuide.reply(hostFace,{mood,intro,...extra});
    function view(state,main,sub='',info=''){
      phase=dlg.dataset.phase=state;
      heading.textContent=main;
      detail.textContent=sub;
      note.textContent=info;
      buttons.replaceChildren();
      cards.hidden=hintText.hidden=!['start','ready','retry','sample'].includes(state);
      hintText.textContent=cargo?'用英文說出數量，例如 one、two、three。':
        '說出卡片上的詞，或說「第一個」、「第二個」等。';
      if(['ready','retry'].includes(state)){
        hintText.textContent+=canHint()?' 也可以說「給我提示」或「再聽一次」。':' 也可以說「再聽一次」。';
      }
      dlg.scrollTop=0;
    }
    function action(text,cb,primary=false){
      const b=node(buttons,'button',primary?'vtMain':'vtAlt',text);
      b.onclick=cb;
      return b;
    }
    function examples(){
      cards.replaceChildren();
      cards.classList.toggle('vtCargo',cargo);
      cards.classList.toggle('vtLong',!cargo&&options.some(o=>o.names[0]?.length>6));
      for(const [i,option] of options.entries()){
        const name=option.names[0];
        const label=option.label;
        const card=node(cards,'button','vtCard');
        card.disabled=!enabled(i);
        const word=name||ordinals[i]||label;
        node(card,'b','',word);
        if(label.toLowerCase()!==word)node(card,'span','',label.replace(/色 · 1 個(.+)圖案$/,'色 $1'));
        card.setAttribute('aria-label','聽示範 '+word);
        card.onclick=()=>{
          if(phase==='sample')return playSample(name);
          if(name)send('teach',null,{english:name,slow:true,manual:true});
          else send('teach',null,{after:word,manual:true});
        };
      }
    }
    function ready(again='',subtitle='',intro){
      if(!current())return;
      clearTimeout(timeout);
      view(again?'retry':'ready',again||'輪到你囉！',subtitle||'按「開始說」，說完我會自動停下來。','點卡片能聽示範。只在這台裝置辨識，不儲存錄音。');
      examples();
      if(supported)action(again?'再說一次':'開始說',record,true);
      else {
        detail.textContent='這台裝置無法使用麥克風。可以回題目點選答案。';
        action('回題目',close,true);
      }
      if(trial&&options.every(o=>preview(o.names[0])))action('用範例試試',sampleMenu);
      if(prompt&&supported&&!again)detail.textContent=prompt;
      if(intro)send(again?'retry':'ask',intro);
      else GimmyTeacher.pose(hostFace,'ask');
    }
    function fail(){
      if(!current())return;
      token++;clearTimeout(timeout);releaseMic();silence();unload();modelReady=false;
      view('error','語音模型沒準備好','請檢查網路或裝置空間，這次不計分。');
      action('重新準備',load,true);action('用點的回答',close);
      GimmyTeacher.pose(hostFace,'retry');
    }
    function load(){
      silence();
      view('loading','我在準備聽你說話','正在載入語音模型…','尚未開啟麥克風。關閉視窗即可停止下載。');
      const progress=node(buttons,'progress','vtProgress');
      progress.setAttribute('aria-label','載入語音模型');
      progress.max=100;progress.value=0;
      const arm=()=>{clearTimeout(timeout);timeout=setTimeout(fail,85000)};
      arm();
      try{
        const worker=engine=new Worker(new URL('worker.mjs?v=75',import.meta.url),{type:'module'});
        worker.onerror=fail;
        worker.onmessage=({data})=>{
          if(!current()||engine!==worker)return;
          if(data.error)return fail();
          if(data.percent){
            arm();progress.value=data.percent;
            detail.textContent=data.percent===100?'快好了，正在啟動…':'準備中 '+data.percent+'%';
          }
          if(data.ready){modelReady=true;ready('','','say-ready')}
        };
        worker.postMessage({load:true});
      }catch{fail()}
    }
    function begin(){
      if(!window.Worker||!window.WebAssembly||!window.OfflineAudioContext||(!supported&&!trial)){
        view('error','這台裝置還不能語音作答','可以用手指選答案，同樣能完成任務。');
        action('回題目',close,true);
        GimmyTeacher.pose(hostFace,'retry');
        return;
      }
      if(modelReady)return ready('','',box?'say-box':delivery?'say-load':'say-turn');
      view('start',box?'你會選哪一箱？':delivery?'你要裝幾份？':'這次換你說！',
        prompt||'點卡片聽示範，再用自己的聲音回答。','第一次約需下載 137 MB，建議用 Wi-Fi。按「開始說」才會開麥克風。錄音只在這台裝置分析，用完即丟。');
      examples();
      action('準備語音',load,true);
      action('先用點的',close);
      send('ask',box?'say-box':delivery?'say-load':'say-turn');
    }
    function sampleMenu(){
      silence();
      view('sample','挑一個範例給我聽','我會聽音檔，再告訴你我聽到了什麼。','這是示範音，不會打開麥克風。');
      hintText.textContent='點一張卡片試試。';
      examples();
      action('換我說',()=>ready());
    }
    function playSample(name){
      if(!preview(name)||phase!=='sample')return;
      silence();
      const k=++token;
      view('example','聽範例音','我也會一起聽。');
      const src=new URL('../classroom/voice/example-'+name+'.mp3',import.meta.url);
      const clip=sampleClip=new Audio(src.href);
      const bad=()=>{if(live(k))ready('範例暫時無法播放','可以改用麥克風或點選答案。')};
      clip.onended=async()=>{
        if(!live(k))return;
        try{
          const response=await fetch(src,{credentials:'omit'});
          if(!response.ok)throw Error();
          await analyze(await response.blob(),k,true);
        }catch{bad()}
      };
      clip.onerror=bad;
      clip.play().catch(bad);
    }
    async function record(){
      if(!current()||!['ready','retry','confirm'].includes(phase))return;
      silence();
      const k=++token;
      view('permission','準備好就允許麥克風','一次聽一句，最長 8 秒。');
      action('取消',close);
      const failed=err=>{
        if(!live(k))return;
        token++;releaseMic();
        const reason=err?.name==='NotAllowedError'?'可以在網站設定允許麥克風，或回題目點選答案。':
          '請確認麥克風可以使用，或回題目點選答案。';
        ready('我還聽不到你',reason);
      };
      try{
        audio=new AudioContext();
        audio.resume().catch(()=>{});
        const take=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
        if(!live(k)){release(take);return}
        stream=take;
        const analyser=audio.createAnalyser();
        audio.createMediaStreamSource(stream).connect(analyser);
        const frame=new Float32Array(analyser.fftSize);
        const data=[];
        recorder=new MediaRecorder(stream);
        recorder.ondataavailable=e=>{if(e.data.size&&live(k))data.push(e.data)};
        recorder.onerror=failed;
        recorder.onstop=()=>{
          if(!live(k))return;
          const type=recorder.mimeType;
          releaseMic();
          analyze(new Blob(data,{type}),k,false);
        };
        const finish=()=>{
          if(!live(k)||phase!=='listening')return;
          clearInterval(timer);phase='stopping';
          try{recorder.stop();release(stream)}catch(err){failed(err)}
        };
        const start=performance.now();
        let voiced=0,last=0;
        view('listening','我在聽，請說！','說完停一下，或按下方按鈕。','聆聽中，最長 8 秒。取消就會丟棄這次錄音。');
        cards.hidden=false;
        for(const card of cards.children)card.disabled=true;
        action('說完了',finish,true);
        action('取消',close);
        GimmyTeacher.pose(hostFace,'wait');
        recorder.start();
        timer=setInterval(()=>{
          if(!live(k))return close();
          const elapsed=performance.now()-start;
          analyser.getFloatTimeDomainData(frame);
          const rms=Math.sqrt(frame.reduce((s,v)=>s+v*v,0)/frame.length);
          if(rms>.012){voiced++;last=elapsed}
          meter.style.setProperty('--strength',Math.min(1,rms*16));
          if(elapsed>=8000||voiced>=3&&elapsed-last>950)finish();
        },55);
      }catch(err){failed(err)}
    }
    async function analyze(blob,k,sample){
      if(!live(k))return;
      view('thinking','讓我聽聽看…',sample?'正在分析範例音。':'你說的話只在這裡比對。');
      timeout=setTimeout(fail,35000);
      try{
        const buffer=await blob.arrayBuffer();
        const audioData=await new OfflineAudioContext(1,1,16000).decodeAudioData(buffer);
        if(!live(k))return;
        const samples=audioData.getChannelData(0).slice(0,16000*9);
        const id=++serial;
        const worker=engine;
        worker.onerror=fail;
        worker.onmessage=({data})=>{
          if(!live(k)||worker!==engine)return;
          if(data.error)return fail();
          if(data.id!==id)return;
          worker.onmessage=null;
          clearTimeout(timeout);
          phase='heard';
          respond(data.result,sample);
        };
        worker.postMessage({samples,options,mode:{cargo,hint:!!canHint()},id},[samples.buffer]);
      }catch{
        if(live(k))ready('這次沒錄清楚','再說一次，或回題目用點的回答。','say-again');
      }
    }
    function respond(hit,sample){
      if(hit.retry){
        const quiet=hit.retry==='quiet';
        return ready(quiet?'聲音有點小':'我沒聽清楚','這次不算答錯。試著只說一個答案。',quiet?'say-quiet':'say-again');
      }
      if(hit.command){
        const target=hit.command==='hint'?hint:host.querySelector('.goHear');
        close();
        if(valid()){
          if(hit.command==='repeat'&&repeat)repeat();
          else target?.click();
        }
        return;
      }
      const {index,line,english,practice}=hit;
      if(!enabled(index))return ready('這個試過了！','聽聽線索，再想一個答案吧。','say-try');
      const accept=()=>{
        if(!current()||!enabled(index))return close();
        close();
        if(!valid())return;
        answer(index);
        if(!valid())open.remove();
      };
      if(trial&&hit.clear&&english&&!sample)return accept();
      const label=options[index].label;
      const heard=english?line:ordinals.includes(line)?line:label;
      const caption=sample?'範例音':practice?'聽起來像':'我聽到';
      view('confirm',caption+'「'+heard+'」',label.toLowerCase()===heard?'是這個答案嗎？':'你想選「'+label+'」嗎？',
        sample?'這是示範音，不代表你的發音。':trial?'試玩不會改變存檔。':'按「就選這個」才會送出答案。');
      if(practice&&!sample){
        const {word,position}=practice;
        const cue=window.GimmyLines['sound-'+word]?'sound-'+word:'sound-'+position;
        const tip=window.GimmyLines['sound-'+word]||practice.tip||window.GimmyLines[cue];
        detail.textContent='一起練 '+word+'。'+tip;
        const model=()=>send('teach',null,{english:word,slow:true,manual:true});
        send('hint','say-tip',{english:word,slow:true,after:tip});
        action('慢慢聽',model);
        action('再說一次',record,true);
        action('就選這個',accept);
      }else{
        if(hit.clear&&english&&!sample)detail.textContent='發音很清楚！'+detail.textContent;
        send('progress',hit.clear&&english&&!sample?'say-clear':'say-heard',{english:english?line:undefined});
        action(sample?'用這個範例回答':'就選這個',accept,true);
        action(sample?'換個範例':'再說一次',sample?sampleMenu:record);
      }
    }
    begin();
  }
  open.onclick=e=>{e.stopPropagation();launch()};
  return open;
}
