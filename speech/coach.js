'use strict';

// Only the initial invitation is loaded with the lesson. Neither downloads
// nor microphone access start until the learner chooses them.
window.BuddySpeech=(()=>{
  const base=new URL('.',document.currentScript.src);
  const paths={
    close:'M6 6l12 12M18 6L6 18', play:'M7 4v16l13-8z',
    mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0z M5 11a7 7 0 0 0 14 0M12 18v4M9 22h6',
    speaker:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8M19 5q7 7 0 14',
    stop:'M6 6h12v12H6z', check:'m4 12 5 5 11-11', slow:'M12 7v5l4 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
    load:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4'
  };
  const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>';
  const button=(key,label,symbol,style='')=>'<button type="button" data-speech="'+key+'" class="spBtn '+style+'">'+(symbol?icon(symbol):'')+label+'</button>';
  const release=stream=>stream?.getTracks().forEach(track=>track.stop());
  let active;

  function open({title,line,translation,clip,previous,complete,maxSeconds=12}){
    if(active)return;
    const groups=line.match(/[A-Za-z']+[,!?.]?/g);
    const tokens=groups.map(s=>s.replace(/[,!?.]/g,''));
    const dlg=document.createElement('dialog');
    dlg.className='speechCoach';
    dlg.setAttribute('aria-labelledby','spTitle');
    const el=name=>dlg.querySelector('.sp'+name);
    const chips=groups.map((word,i)=>'<button type="button" data-chip="'+i+'" aria-label="聽單字 '+tokens[i]+'">'+word+'</button>').join(' ');
    dlg.innerHTML='<div class="spTop"><img src="../fruit/art/buddy.webp" alt="Buddy">'+
      '<div><div class="spPlace">'+title+'</div><h2 id="spTitle">AI 發音評分</h2></div>'+
      '<button type="button" aria-label="關閉發音練習" data-speech="close">'+icon('close')+'</button></div>'+
      '<div class="spText"><div class="spChips" lang="en">'+chips+'</div><p>'+translation+'</p>'+
      '<div class="spRow">'+button('listen','聽示範','speaker')+button('slow','慢慢聽','slow')+'</div></div>'+
      '<div class="spFeedback" role="status" aria-live="polite"></div>'+
      '<div class="spControls"></div><div class="spNote"></div><div class="spExit"></div>';
    document.body.append(dlg);
    const buttons=Array.from(dlg.querySelectorAll('[data-chip]'));
    const player=new Audio();
    let phase='idle', recording, stream, attempt, ticker, context, timeout, worker, take=previous, ownURL;
    let result, sample=false, disposed=false, hasTake=false;
    const micAvailable=!!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder);
    const feedback=(heading,body='')=>{
      el('Feedback').innerHTML='<div><strong>'+heading+'</strong>'+(body?'<p>'+body+'</p>':'')+'</div>';
    };
    const note=msg=>{el('Note').textContent=msg};
    const setControls=html=>{el('Controls').innerHTML=html};
    function stopSound(){
      player.onended=player.onerror=null;
      player.pause();
      dlg.querySelectorAll('.spPlaying').forEach(n=>n.classList.remove('spPlaying'));
    }
    function play(url,b,rate=1){
      stopSound();
      player.src=url;
      player.playbackRate=rate;
      b.classList.add('spPlaying');
      const failed=()=>{stopSound();note('播放失敗，請檢查網路，或再試一次。')};
      player.onended=stopSound;
      player.onerror=failed;
      player.play().catch(err=>{if(err.name!=='AbortError'&&!disposed)failed()});
    }
    function releaseMic(){
      attempt=null;
      clearInterval(ticker);
      if(recording?.state==='recording')recording.stop();
      recording=null;
      release(stream);
      stream=null;
      if(context){context.close().catch(()=>{});context=null}
    }
    function shutdown(){
      clearTimeout(timeout);
      worker?.terminate();
      worker=null;
    }
    function close(done=false){
      if(disposed)return;
      disposed=true;
      stopSound();
      player.removeAttribute('src');
      player.load();
      releaseMic();
      shutdown();
      if(ownURL)URL.revokeObjectURL(ownURL);
      take=null;
      document.removeEventListener('visibilitychange',pause);
      window.removeEventListener('pagehide',closePage);
      dlg.close();
      dlg.remove();
      active=null;
      if(done)complete?.();
    }
    function closePage(){close()}
    function pause(){
      if(!document.hidden)return;
      stopSound();
      if(attempt){releaseMic();ready('錄音已暫停，回來後可以再錄一次。')}
    }
    function showWords(detail){
      buttons.forEach((b,i)=>{
        const info=detail?.[i];
        b.className=info?(info.clear?'spClear':'spTry'):'';
        b.setAttribute('aria-label','聽單字 '+tokens[i]+(info?(info.clear?'，清楚':'，再練一次'):''));
      });
    }
    function choices(){
      phase='ready';
      setControls((micAvailable?button('record',take?'再錄一次':'開始錄音','mic','spPrimary'):'')+
        (take?button('playback','聽我的錄音','play'):'')+
        (!take?button('sample','用示範音試評',null,'spPlain'):''));
      note('錄音只在這台裝置分析，不上傳。分數是練習參考，可能會聽錯，不影響過關。');
      el('Exit').innerHTML=hasTake&&complete?button('done','完成口說練習','check','spPlain'):'';
    }
    function ready(message){
      feedback(message||(micAvailable?'換你念整段英文！':'這裡無法錄音，試聽示範再跟著念。'),
        micAvailable?'按下錄音，念完就按停止。最多 '+maxSeconds+' 秒。':'可以用示範音試評，或回到課程練習。');
      choices();
    }
    function failed(){
      if(disposed)return;
      shutdown();
      phase='failed';
      feedback('AI 暫時沒有準備好','請檢查網路或換個瀏覽器。也可以回到課程，直接朗讀或聽回放。');
      setControls(button('load','重新載入 AI','load','spPrimary')+(take?button('playback','聽我的錄音','play'):''));
      note('首次下載約 137 MB，建議使用 Wi-Fi。錄音不會上傳。');
    }
    function paint(out){
      clearTimeout(timeout);
      result=out;
      showWords(out.detail);
      if(out.retry){
        feedback(out.retry==='quiet'?'聲音太小了，這次先不打分。':'這次沒聽清楚整句，先不打分。',
          out.retry==='quiet'?'靠近麥克風一點，再說一次。':'先慢慢聽，再從第一個字開始念。');
      }else{
        const focus=out.detail.reduce((best,q,i)=>!q.clear&&(best<0||out.detail[best].ratio<q.ratio)?i:best,-1);
        const good=out.detail.filter(d=>d.clear).length;
        const caption=sample?'示範音試評':'發音相似度';
        el('Feedback').innerHTML='<div class="spScore" style="--arc:'+out.score+'%"><b>'+out.score+'</b><small> / 100</small></div>'+
          '<div><div class="spCaption">'+caption+' · '+good+' / '+tokens.length+' 個字清楚</div><strong>'+
          (focus<0?(sample?'聽聽看，再換你挑戰！':'每個字都很清楚！'):'先練 <span lang="en">'+tokens[focus]+'</span>，點橘色的字聽聽看。')+
          '</strong><p class="spTip">'+(focus<0?'試試看，把整句自然地說給家人聽。':out.detail[focus].tip)+'</p></div>';
      }
      choices();
    }
    function arm(ms){
      clearTimeout(timeout);
      timeout=setTimeout(failed,ms);
    }
    async function analyze(isSample=false){
      stopSound();
      sample=isSample;
      phase='thinking';
      result=null;
      showWords();
      setControls('<div class="spPulse"></div>');
      feedback(sample?'正在分析示範音…':'正在聽你的發音…','比對每個字的聲音。');
      arm(45000);
      const current=worker;
      try {
        const blob=sample?await (await fetch(clip)).blob():take;
        const audio=await new OfflineAudioContext(1,1,16000).decodeAudioData(await blob.arrayBuffer());
        if(disposed||worker!==current)return;
        const samples=audio.getChannelData(0).slice(0,16000*(maxSeconds+1));
        worker.postMessage({tokens,samples},[samples.buffer]);
      }catch{
        if(disposed||worker!==current)return;
        clearTimeout(timeout);
        ready('這段聲音無法分析，請再試一次或聽回放。');
      }
    }
    function load(){
      if(phase!=='idle'&&phase!=='failed')return;
      phase='loading';
      feedback('正在準備 AI，可以先聽示範。','點上方的單字，也能分開聽。');
      setControls('<progress aria-label="載入 AI" max="100" value="0"></progress><b>0%</b>');
      note('首次下載約 137 MB，關閉視窗就會停止載入。');
      arm(60000);
      try {
        worker=new Worker(new URL('worker.mjs?v=7',base),{type:'module'});
        worker.onerror=failed;
        worker.onmessage=({data})=>{
          if(disposed||!worker)return;
          if(data.error)return failed();
          if(data.percent){
            arm(60000);
            el('Controls').querySelector('progress').value=data.percent;
            el('Controls').querySelector('b').textContent=data.percent+'%';
            if(data.percent===100)feedback('正在啟動 AI…');
          }
          if(data.ready){clearTimeout(timeout);take?analyze():ready()}
          if(data.result){
            if(!sample&&!data.result.retry)hasTake=true;
            paint(data.result);
          }
        };
        worker.postMessage({load:true});
      }catch{failed()}
    }
    function stop(){
      if(phase!=='recording')return;
      phase='stopping';
      clearInterval(ticker);
      setControls('');
      recording.stop();
      release(stream);
    }
    function monitor(){
      let analyser, wave;
      try {
        context=new AudioContext();
        analyser=context.createAnalyser();
        context.createMediaStreamSource(stream).connect(analyser);
        wave=new Float32Array(analyser.fftSize);
      }catch{}
      const started=performance.now();
      const pulse=()=>{
        const elapsed=(performance.now()-started)/1000;
        if(elapsed>=maxSeconds){stop();return}
        el('Time').textContent=Math.ceil(maxSeconds-elapsed)+' 秒';
        if(analyser){
          analyser.getFloatTimeDomainData(wave);
          const rms=Math.sqrt(wave.reduce((a,v)=>a+v*v,0)/wave.length);
          el('Meter').value=Math.min(1,Math.sqrt(rms*6));
        }
      };
      if(!analyser)el('Meter').hidden=true;
      ticker=setInterval(pulse,100);
      pulse();
    }
    async function record(){
      stopSound();
      result=null;
      showWords();
      el('Exit').replaceChildren();
      const token=attempt={};
      phase='asking';
      feedback('準備好要開口了嗎？','允許使用麥克風後就開始錄音。');
      setControls(button('cancel','取消',null));
      const fail=err=>{
        if(token!==attempt)return;
        releaseMic();
        ready(err?.name==='NotAllowedError'?'沒開啟麥克風，可以允許後再試或直接跟讀。':'沒有錄到聲音，請確認麥克風能使用。');
      };
      try {
        const input=await navigator.mediaDevices.getUserMedia({audio:true});
        if(attempt!==token){release(input);return}
        stream=input;
        const recorder=recording=new MediaRecorder(stream);
        const chunks=[];
        recorder.ondataavailable=e=>{if(e.data.size&&token===attempt)chunks.push(e.data)};
        recorder.onerror=fail;
        recorder.onstop=()=>{
          if(token!==attempt)return;
          if(!chunks.length)return fail();
          releaseMic();
          if(ownURL){URL.revokeObjectURL(ownURL);ownURL=null}
          take=new Blob(chunks,{type:recorder.mimeType||chunks[0].type});
          analyze();
        };
        recorder.start();
        phase='recording';
        feedback('正在錄音，請念上面的英文。');
        setControls('<meter aria-label="麥克風音量" class="spMeter" min="0" max="1"></meter><b aria-hidden="true" class="spTime"></b>'+button('stop','念完了，評分','stop','spStop'));
        monitor();
      }catch(err){fail(err)}
    }
    dlg.addEventListener('click',e=>{
      const b=e.target.closest('button');
      if(!b)return;
      const key=b.dataset.speech;
      if(key==='close')return close();
      if(key==='cancel'){releaseMic();return ready('已取消錄音。')}
      if(key==='stop')return stop();
      if(attempt||phase==='thinking')return;
      if(b.dataset.chip!==undefined){
        const i=Number(b.dataset.chip);
        const file=tokens[i].toLowerCase().replace("'","")+'.mp3';
        play(new URL('words/'+file,base),b,.9);
        if(result?.detail){
          el('Tip').textContent=result.detail[i].tip;
          el('Feedback').querySelector('strong').textContent='跟著念 '+tokens[i];
        }
      }else if(key==='listen'||key==='slow')play(clip,b,key==='slow'?.76:1);
      else if(key==='load')load();
      else if(key==='record')record();
      else if(key==='sample')analyze(true);
      else if(key==='playback'){ownURL||=URL.createObjectURL(take);play(ownURL,b)}
      else if(key==='done')close(true);
    });
    dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
    document.addEventListener('visibilitychange',pause);
    window.addEventListener('pagehide',closePage);
    active=closePage;
    feedback('先聽一遍，再跟著念。','點單字可以慢慢聽。AI 會用整段英文評分，標出可以再練的字。');
    if(window.Worker&&window.OfflineAudioContext&&window.WebAssembly){
      setControls(button('load',take?'啟用 AI，評這段錄音':'啟用 AI 評分','load','spPrimary'));
      note('首次下載約 137 MB，建議用 Wi-Fi。錄音只在這台裝置分析，不會上傳。');
    }else failed();
    dlg.showModal();
  }
  return {open,close:()=>active?.()};
})();
