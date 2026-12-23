import {lesson,messages,route,tidy,transcript} from './lesson.mjs?v=75.1';
import {device,record} from './device.mjs?v=75';
import {checked} from './numbers.mjs?v=75';
import {cached} from './models.mjs?v=75';

const mic='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/></svg>';
const speaker='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12"/></svg>';
const html=`<div class="tTop"><b id="askTitle">問吉米果</b><button type="button" class="tBack" autofocus>回題目 ×</button></div>
  <div class="tTopic"></div>
  <div class="tStage"><div class="tPortrait"></div><div class="tIntro"></div></div>
  <div class="tHistory" role="log" aria-label="這一題的問答" aria-live="polite"></div>
  <div class="tState" role="status" aria-live="polite"></div>
  <div class="tSetup" hidden></div>
  <div class="tFoot">
    <div class="tPills"></div>
    <div class="tListen" hidden><div class="tMeter" aria-hidden="true"></div><b></b></div>
    <div class="tActions"><button class="tMic" type="button"></button><button class="tCancel" type="button" hidden>停止</button></div>
    <form autocomplete="off"><input name="ask" type="text" maxlength="140" placeholder="也可以打字問我…" aria-label="打字問吉米果" autocomplete="off" spellcheck="false" enterkeyhint="send"><button type="submit">送出</button></form>
    <div class="tOptions"><label hidden><input type="checkbox"> 連續對話</label><button class="tModel" type="button">開啟 AI 自由對話</button></div>
    <small class="tPrivacy">錄音和提問只在這裡處理，關閉就清除。別說姓名或電話喔。</small>
  </div>`;
function node(parent,tag,cls,text){
  const el=document.createElement(tag);
  el.className=cls;
  if(text!=null)el.textContent=text;
  parent.append(el);
  return el;
}
function action(parent,label,fn,cls=''){
  const b=node(parent,'button',cls,label);
  b.type='button';b.onclick=fn;return b;
}
let active;
export function openTutor(trigger,fields){
  if(active||!trigger.isConnected||document.hidden)return;
  const owner=trigger.closest('dialog');
  const c=lesson(fields),turns=[];
  const box=document.createElement('dialog');
  box.className='tutorRoom';box.innerHTML=html;
  box.setAttribute('aria-labelledby','askTitle');
  active=box;document.body.append(box);
  const get=s=>box.querySelector(s);
  const status=get('.tState'),face=get('.tPortrait'),log=get('.tHistory'),setup=get('.tSetup'),pills=get('.tPills');
  const input=get('form input'),micBtn=get('.tMic'),cancel=get('.tCancel'),loop=get('label input'),enable=get('.tModel');
  const supported=!!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder&&window.AudioContext&&window.OfflineAudioContext);
  let engine=device(),generation=0,phase,rec,againTimer;
  const valid=()=>active===box&&box.open&&trigger.isConnected&&!document.hidden&&(!owner||owner.open);
  const live=n=>valid()&&n===generation;
  const pose=mood=>GimmyTeacher.pose(face,mood);
  const note=s=>{status.textContent=s};
  const stopSpeak=()=>{clearTimeout(againTimer);GimmyGuide.stop()};
  function interrupt(){
    generation++;stopSpeak();rec?.cancel();rec=null;
    if(['loading','thinking','decoding'].includes(phase)){engine.stop();engine=device()}
  }
  function close(){
    if(active!==box)return;
    active=null;interrupt();engine.stop();
    turns.length=0;input.value='';log.replaceChildren();observer.disconnect();
    window.removeEventListener('pagehide',close);
    document.removeEventListener('visibilitychange',hide);
    document.removeEventListener('report-open',close);
    if(box.open)box.close();
    box.remove();
    if(trigger.isConnected)trigger.focus({preventScroll:true});
  }
  const hide=()=>{if(document.hidden)close()};
  const observer=new MutationObserver(()=>{if(!valid())close()});
  get('.tBack').onclick=close;box.oncancel=e=>{e.preventDefault();close()};box.onclose=close;
  box.onkeydown=e=>e.stopPropagation();
  box.onclick=e=>e.stopPropagation();
  window.addEventListener('pagehide',close);
  document.addEventListener('visibilitychange',hide);
  document.addEventListener('report-open',close);
  get('.tTopic').textContent=c.label;
  const intro=get('.tIntro');
  node(intro,'strong','','卡在哪裡？我們一起想！');
  node(intro,'span','',c.line||c.prompt);
  box.showModal();
  observer.observe(document.body,{subtree:true,childList:true,attributeFilter:['open']});
  function state(name,msg=''){
    phase=box.dataset.phase=name;
    const idle=name==='idle',listening=name==='listening',confirm=name==='setup';
    setup.hidden=!confirm&&name!=='loading';
    get('.tFoot').hidden=confirm;
    note(msg);
    pills.hidden=!idle;
    get('form').hidden=!idle;
    get('.tOptions').hidden=!idle;
    get('.tListen').hidden=!listening;
    get('.tPrivacy').hidden=!idle;
    micBtn.hidden=!idle&&!listening;
    cancel.hidden=idle;
    cancel.textContent=listening?'取消':'停止';
    get('label').hidden=!engine.ready('ears');
    enable.hidden=engine.ready('tutor');
    micBtn.innerHTML=mic+(listening?'說完了':engine.ready('ears')?'開始說':turns.length?'開口追問':'開口問');
    for(const b of log.querySelectorAll('button'))b.disabled=!idle;
    if(idle){
      const last=turns.at(-1);
      const labels=last?[last.kind==='step'&&last.step<2?'下一步呢？':'為什麼？','換個例子','慢一點再說一次']:
        ['這題怎麼開始？','換個例子'];
      pills.replaceChildren();
      for(const q of labels)action(pills,q,()=>ask(q));
      pose('ask');
    }
    log.scrollTop=log.scrollHeight;
  }
  function idle(msg=''){state('idle',msg)}
  function stopLoop(){loop.checked=false;clearTimeout(againTimer)}
  function speak(turn,manual=false,slow=false){
    stopSpeak();
    const id=generation;
    const continueAfter=loop.checked;
    let failed=false;
    const started=GimmyGuide.explain(face,turn.text,{manual,slow,mood:turn.kind==='win'?'proud':turn.step!=null?'hint':'teach',
      fail:()=>{
        failed=true;stopLoop();
        if(live(id))note('沒有可用的本機語音，先看文字。可在裝置設定下載中文或英文語音。');
      },
      done:()=>{
        if(!live(id)||!continueAfter||failed||!loop.checked||manual||phase!=='idle')return;
        if(turn.kind==='win'||turn.omit){stopLoop();return}
        note('接著聽你說。想停下來，取消「連續對話」。');
        againTimer=setTimeout(()=>{if(live(id)&&loop.checked)listen()},650);
      }
    });
    if(!started&&loop.checked){stopLoop();note('請先開啟課堂語音，再使用連續對話。')}
  }
  function add(turn){
    if(turn.repeat){idle('好，我慢慢說。');speak(turn,!loop.checked,true);return}
    if(turn.omit){stopLoop();idle(turn.text);speak(turn);note(turn.text);return}
    turns.push(turn);
    if(turns.length>10){turns.shift();log.firstElementChild?.remove()}
    const entry=node(log,'div','tPair');
    const user=node(entry,'div','tQuestion');
    node(user,'b','',turn.ask);
    action(user,'改問',()=>{stopLoop();stopSpeak();input.value=turn.ask;input.focus();input.select()});
    const response=node(entry,'div','tAnswer');
    const tag=turn.kind==='ai'?'吉米果 AI · 我也可能答錯喔':turn.step!=null?'吉米果 · 第 '+(turn.step+1)+' 步':'吉米果';
    node(response,'b','',tag);
    node(response,'p','',turn.text);
    const replay=action(response,'',()=>{stopLoop();speak(turn,true,true)});
    replay.innerHTML=speaker+'慢慢聽';
    box.classList.add('hasTurns');
    idle();log.scrollTop=log.scrollHeight;
    speak(turn);
  }
  function fallback(q){
    stopLoop();input.value=q;
    idle('這次我沒把握，換個問法試試。也可以先看課堂提示。');
    if(c.rule)action(pills,'課堂提示',()=>{input.value='';add({ask:'課堂提示',kind:'guide',text:c.rule})});
  }
  async function ask(q){
    if(phase!=='idle'||!valid())return;
    q=q.trim().slice(0,140);
    if(!q){input.focus();return}
    stopSpeak();input.blur();input.value='';
    if(/^(停止|停下來|不要再聽|結束對話|回題目)[。！! ]*$/.test(q)){
      stopLoop();idle('已停止聆聽。');return;
    }
    const turn=route(c,turns,q);
    if(turn.kind!=='ai')return add({...turn,ask:q});
    if(!engine.ready('tutor')){
      input.value=q; // Keep the child's question available if setup is cancelled.
      return offer('tutor',q);
    }
    const id=++generation;
    state('thinking','「'+q+'」我想一下，怎麼說比較好懂…');pose('teach');
    try{
      const text=checked(tidy(await engine.generate(messages(c,turns,q))),c,q);
      if(!live(id))return;
      if(!text)return fallback(q);
      add({...turn,ask:q,text});
    }catch{if(live(id))fallback(q)}
  }
  async function listen(){
    if(!valid()||phase!=='idle')return;
    stopSpeak();
    if(!supported){stopLoop();return note('這台裝置暫時不能錄音。打字也能問我喔。')}
    if(!engine.ready('ears'))return offer('voice');
    const id=++generation;
    state('permission','允許麥克風後，聽到你說完就停止收音。');
    rec=record(()=>{
      if(!live(id))return;
      state('listening','我在聽！用中文問我，說完停一下。');pose('wait');
    },(volume,left)=>{
      get('.tMeter').style.setProperty('--loud',volume);
      get('.tListen b').textContent=left+' 秒';
    });
    try{
      const samples=await rec.result;
      if(!live(id))return;
      rec=null;
      state('decoding','收音結束，讓我聽聽你的問題…');
      const line=transcript(c,await engine.hear(samples));
      if(!live(id))return;
      if(!line){stopLoop();return idle('這次沒聽清楚，可以靠近一點再說。')}
      idle();ask(line);
    }catch(err){
      if(!live(id))return;
      rec=null;stopLoop();
      idle(err?.name==='NotAllowedError'?'沒有開啟麥克風。可在網站設定允許，或直接打字問。':'我沒聽清楚，請重試或改用打字。');
    }
  }
  function offer(type,pending=''){
    stopSpeak();stopLoop();
    const voice=type==='voice';
    const ai=!engine.ready('tutor');
    const full=voice&&ai;
    const size=full?504:voice?97:407;
    state('setup');
    setup.replaceChildren();
    node(setup,'strong','',voice?'準備和我說話':'讓我用 AI 回答你');
    if(pending)node(setup,'p','tPending','你問「'+pending+'」');
    const download=node(setup,'p','','第一次約 '+size+' MB，建議連上 Wi-Fi，請大人一起開啟。從 Hugging Face 下載模型，對話留在裝置上。');
    if(ai)node(setup,'p','','AI 可能答錯。有疑問時，跟老師或家長一起確認。');
    action(setup,full?'準備語音和 AI':voice?'準備語音':'準備 AI 自由問答',()=>load(voice,ai,pending),'tStart');
    if(full)action(setup,'只用語音問課堂提示 · 97 MB',()=>load(true,false,''));
    action(setup,'先不用',()=>idle('可以先點上方問題聽解說。'));
    Promise.all(['ears','tutor'].map(cached)).then(([ears,tutor])=>{
      if(voice&&!ears||ai&&!tutor)return;
      download.textContent='模型已在裝置上，這次會先讀取暫存。對話只在本機處理。';
    }).catch(()=>{});
  }
  async function load(voice,ai,pending){
    const id=++generation;
    state('loading');
    setup.replaceChildren();
    const title=node(setup,'strong','','準備中');
    const bar=node(setup,'progress','');
    bar.max=100;bar.setAttribute('aria-label','下載與載入模型');
    node(setup,'p','',voice?'還沒開啟麥克風。等你按「開始說」才會聽。':pending?'準備好會接著回答你的問題。':'準備好就能打字問我。');
    try{
      for(const key of [...(voice?['ears']:[]),...(ai?['tutor']:[])]){
        const label=key==='ears'?'語音辨識':'AI 自由問答';
        title.textContent='準備'+label+'…';bar.value=0;
        await engine.load(key,n=>{
          if(!live(id))return;
          bar.value=n;
          title.textContent=label+(n<100?' · '+n+'%':' · 正在啟動…');
        });
        if(!live(id))return;
      }
      idle(voice?'準備好了！按「開始說」，用中文問我吧。':'可以自由提問了！');
      if(pending)ask(pending);
    }catch{
      if(!live(id))return;
      idle(engine.ready('ears')?'AI 載入失敗。可以先開口問課堂提示。':'模型沒準備好。請檢查網路或記憶體，先用上方提示一起學。');
    }
  }
  const form=get('form');
  form.onsubmit=e=>{e.preventDefault();stopLoop();ask(input.value)};
  input.onfocus=()=>{stopLoop();stopSpeak()};
  loop.onchange=()=>{
    clearTimeout(againTimer);
    note(loop.checked?'按「開始說」。我回答完會再開麥克風，安靜幾秒或說「停止」就結束。':'不再自動收音。');
  };
  micBtn.onclick=()=>{if(phase==='listening'){rec?.finish();return}listen()};
  cancel.onclick=()=>{interrupt();stopLoop();idle('已停止。')};
  enable.onclick=()=>offer('tutor',input.value.trim());
  idle();
}
