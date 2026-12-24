'use strict';
const ui=$('stage'), player=$('player');
const skills = ['聽力','句型','閱讀','組句','短寫','口說'];
const icons = ['listen','book','book','pencil','pencil','mic'];
const iconButton=(act,label,symbol,cls='minor')=>'<button type="button" class="'+cls+'" data-action="'+act+'">'+(symbol?ico(symbol):'')+label+'</button>';
const chosenStation=()=>Number(location.hash.slice(1))-1;
const firstOpen=()=>stations.findIndex((_,i)=>!savedCampus[i]?.done);
let stationId=0, current, idx, finished, picked, session, queue, reviewing=false, view, selectedWords, usedHint, firstTry;
let mic, micSession, timer, takeURL, takeBlob, audioRequest=0, canSave=true;
const modelId=[0,2,null,3,4,1];
const capCount=n=>Number.isInteger(n)&&n>=0&&n<=6?n:0;
function persist(){
  savedCampus[stationId]=session;
  canSave=putLocal('campus',savedCampus);
}
let tellBasic,basicCare;
function stopSound(){
  GimmyGuide.stop();
  audioRequest++;
  player.onended=player.onerror=null;
  player.pause();
  document.querySelectorAll('.playing').forEach(b=>b.classList.remove('playing'));
}
function speak(src,btn,slow=false){
  if(btn?.classList.contains('playing')){stopSound();return}
  stopSound();
  const number=audioRequest;
  player.src=src;
  player.playbackRate=slow?0.74:1;
  btn?.classList.add('playing');
  const failed=()=>{
    if(number!==audioRequest)return;
    stopSound();
    if($('audioNote'))$('audioNote').textContent='這段聲音無法播放，請試著閱讀英文文字。';
    if($('transcript')){$('transcript').hidden=false;countAssist()}
  };
  player.onended=stopSound;
  player.onerror=failed;
  if(!src.startsWith('blob:'))GimmyGuide.watch(player);
  player.play().catch(failed);
}
const playClip=(num,btn,slow)=>speak('audio/'+stationId+'-'+num+'.mp3',btn,slow);
function cleanUp(){
  window.GimmySpeech?.close();
  stopSound();
  cancelMic();
  takeBlob=null;
  if(takeURL){player.removeAttribute('src');player.load();URL.revokeObjectURL(takeURL);takeURL=null}
}
function changeScreen(html){
  tellBasic=null;
  document.body.classList.toggle('storyTask',view==='task');
  ui.innerHTML=html;
  window.scrollTo({top:0,behavior:'instant'});
  document.title=(view==='map'?'國一開學日':current.title)+' · GimmyGo English';
}
function showMap(id){
  cleanUp();
  view='map';
  if(!(Number.isInteger(id)&&id>=0&&id<stations.length)){
    const prev=Number(getLocal('lastStation').id);
    id=Number.isInteger(prev)&&stations[prev]&&!savedCampus[prev]?.done?prev:Math.max(0,firstOpen());
  }
  stationId=id;
  const markers=stations.map((s,i)=>'<button class="marker'+(savedCampus[i]?.done?' complete':'')+'" style="left:'+s.pos[0]+'%;top:'+s.pos[1]+'%" data-station="'+i+'" aria-label="第 '+(i+1)+' 站 '+s.place+'，'+s.title+(savedCampus[i]?.done?'，已完成':'')+'"><b>'+(savedCampus[i]?.done?ico('check'):i+1)+'</b><span>'+s.place+'</span></button>').join('');
  changeScreen('<a class="minor" style="width:fit-content;margin-bottom:12px" href="./?v=10">前往國一先修解謎</a><div class="mapTop"><h1>基礎複習</h1><div class="row status">'+ico('badge')+'已完成 '+doneCount()+' / 6 站</div></div>'+
    '<div class="explore"><div class="atlas" role="group" aria-label="選擇校園任務"><img src="../art/map.webp" alt="校園地圖，六個地點都能點選">'+markers+'</div><section id="mission" aria-live="polite"></section></div>');
  selectPlace(id);
}
function selectPlace(id){
  stationId=id;
  current=stations[id];
  const info=savedCampus[id]||{};
  const review=info.done&&info.review?.length;
  const done=info.done;
  document.querySelectorAll('.marker').forEach((m,i)=>m.setAttribute('aria-pressed',i===id));
  const tags=current.words.map(([en,zh])=>'<li><b lang="en">'+en+'</b><span>'+zh+'</span></li>').join('');
  $('mission').innerHTML='<div class="place">'+ico('pin')+'第 '+(id+1)+' 站 · '+current.place+'</div>'+
    '<h2>'+current.title+'</h2><p class="focus" lang="en">'+current.english+'</p><p class="goal">'+current.goal+'</p>'+
    '<ul class="glossary">'+tags+'</ul><div class="entryBtns">'+
    (review?iconButton('review','再練 '+review+' 題','restart','cta'):'')+
    iconButton('begin',done?'重玩本站':info.step?'繼續第 '+(Number(info.step)+1)+' 題':'開始任務',done?'restart':'play',review?'minor':'cta')+
    (window.GimmySpeech?iconButton('pronounce','AI 發音練習','mic','minor speechEntry'):'')+'</div>';
}
function route(){
  const shortcut=location.hash.match(/^#speak-([1-6])$/);
  if(shortcut){
    showMap(Number(shortcut[1])-1);
    if(window.GimmySpeech)openCoach();
    return;
  }
  const id=chosenStation();
  if(Number.isInteger(id)&&stations[id])showMap(id);else showMap();
}
function warmup(){
  cleanUp();
  view='warmup';
  const lesson=warmups[stationId];
  const examples=lesson.slice(0,2).map(([en,zh],i)=>'<button class="example" data-warm="'+(5+i)+'"><span class="sound">'+ico('speaker')+'</span><span><b lang="en">'+en+'</b><small>'+zh+'</small></span></button>').join('');
  changeScreen('<div class="studyTop">'+iconButton('map','校園地圖','map','back')+'<div class="place">'+stationIdLabel()+'</div><b>課前暖身</b></div>'+
    '<section class="desk warm"><p class="place">'+ico('listen')+'點選例句，聽一遍再跟著念。</p>'+
    '<h2 lang="en">'+current.focus+'</h2>'+examples+'<div id="audioNote" role="status"></div>'+
    '<div class="coach"><img src="../brand/guide.webp" alt="吉米果"><p>'+lesson[2]+'</p></div>'+
    '<div class="actions"><span class="tip">接下來有 6 個練習</span>'+iconButton('ready','開始練習','play','cta')+'</div></section>');
}
function startStation(retry){
  const prior=savedCampus[stationId]||{};
  reviewing=retry;
  putLocal('lastStation',{id:stationId});
  session=prior.done&&!retry?{}:{...prior};
  if(!Array.isArray(session.review))session.review=[];
  if(!Array.isArray(session.assisted))session.assisted=[];
  if(!Array.isArray(session.first))session.first=[];
  session.review=session.review.filter(n=>Number.isInteger(n)&&n>=0&&n<5);
  queue=retry?[...session.review]:[0,1,2,3,4,5].slice(Math.min(5,capCount(session.step)));
  session.step=retry?6:Math.min(5,capCount(session.step));
  if(!queue.length){showMap(stationId);return}
  if(!retry&&!session.step)warmup();else renderTask();
}
function questionData(){
  const s=current;
  return [s.listen,s.grammar,s.reading.ask,s.order,s.write,s.say][idx];
}
function table(d){
  const content=d.rows?'<table lang="en">'+d.rows.map((row,i)=>'<tr>'+row.map(cell=>i===0?'<th scope="col">'+cell+'</th>':'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</table>':'<p lang="en">'+d.text+'</p>';
  return '<div class="reading"><h3>'+ico('book')+d.label+'</h3>'+content+'</div>';
}
function orderWords(){
  const result=current.order[1].map((_,i)=>i);
  for(let i=result.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  if(result.every((el,i)=>el===i))result.push(result.shift());
  return result;
}
function taskBody(){
  const q=questionData();
  const heading='<h2 id="q" lang="'+(idx<3?'en':'zh-Hant')+'">'+q[0]+'</h2>';
  if(idx<3){
    let lead='';
    if(idx===0)lead='<div class="audioLine">'+iconButton('listen','聽英文','speaker','blue')+
      iconButton('slow','慢慢聽',null)+iconButton('reveal','看逐字稿','book','link')+'</div>'+
      '<p id="transcript" lang="en" class="transcript" hidden>'+audioLines[stationId][0]+'</p>';
    if(idx===2)lead=table(current.reading);
    return lead+heading+'<div class="options" role="group" aria-labelledby="q">'+q[1].map((opt,i)=>
      '<button class="choice" data-option="'+i+'"><span>'+'ABC'[i]+'</span><b lang="en">'+opt+'</b></button>').join('')+'</div>';
  }
  if(idx===3)return heading+'<div class="slot" id="line" aria-live="polite"></div><div class="tokens" id="bank"></div><button class="link" id="empty" data-action="empty">'+ico('restart')+'清空重排</button>';
  if(idx===4)return heading+'<label for="writing">寫出完整英文句子</label><input id="writing" maxlength="100" placeholder="Write a sentence…" spellcheck="false" autocomplete="off" autocapitalize="sentences" lang="en"><p class="formNote">請用題目中的人物和資料作答。句子不會儲存。</p>';
  return heading+'<section class="model"><p lang="en">'+audioLines[stationId][1]+'</p><p>'+q[1]+'</p></section>'+
    '<div class="audioLine">'+iconButton('listen','聽示範','speaker','blue')+iconButton('slow','慢慢聽',null)+'</div>'+
    '<div id="recorder" aria-live="polite"></div><p class="formNote">可以直接朗讀、錄音回放，或用 AI 聽聽哪些字能再練。最多錄 12 秒，錄音不上傳，離開本題就刪除。</p>';
}
function renderTask(){
  cleanUp();
  view='task';
  idx=queue[0]; finished=false; picked=[];usedHint=0;
  firstTry=reviewing||!session.assisted.includes(idx);
  const label=reviewing?'複習練習 · 還有 '+queue.length+' 題':'第 '+(idx+1)+' / 6 題';
  const steps=skills.map((skill,i)=>'<span class="'+(idx===i?'now':idx>i&&!reviewing?'past':'')+'">'+ico(idx>i&&!reviewing?'check':icons[i])+skill+'</span>').join('');
  changeScreen('<div class="studyTop">'+iconButton('map','校園地圖','map','back')+'<div class="place">'+stationIdLabel()+'</div><b>'+label+'</b></div>'+
    '<div class="steps">'+steps+'</div><section class="desk"><div id="challenge">'+taskBody()+'</div><div id="audioNote" role="status"></div>'+
    '<div class="coach"><img alt="吉米果" src="../brand/guide.webp"><div id="explain" aria-live="polite"></div></div>'+
    '<div class="actions" id="actions"></div></section>');
  if(idx===3){selectedWords=orderWords();drawWords()}
  if(idx===5)drawMic();
  const hints=['聽一遍，再選出正確答案。','讀完整句子，找出適合空格的字。','在資料裡找出符合問題的線索。','點字卡排成一句話。點上方的字可以放回去。','先自己試寫。需要幫忙時，可以看句型或參考答案。',current.say[2]];
  explain(hints[idx]);
  const row=document.createElement('div');
  row.className='storyCue';
  $('challenge').before(row);
  tellBasic=GimmyGuide.mount(row,stopSound);
  const picks=document.querySelectorAll('#challenge [data-option]');
  if(picks.length)import('../speech/answer.mjs?v=75').then(({choiceTalk})=>{
    if(row.isConnected&&picks[0].isConnected&&![...picks].every(b=>b.disabled)){
      choiceTalk(row.querySelector('.goVoice'),picks,{stop:stopSound,hint:document.querySelector('[data-action=hint]'),
        labels:Array.from(picks,b=>b.querySelector('b').textContent)});
    }
  });
  const audio=idx===0?0:idx===5?1:null;
  const context={grade:7,subject:'english',topic:skills[idx],prompt:$('q').textContent,
    english:audio===null?'':audioLines[stationId][audio],rule:hints[idx],choices:Array.from(picks,b=>b.textContent)};
  GimmyGuide.ask(row,stopSound,context);
  basicCare?.end();
  if(idx<5)basicCare=GimmyGuide.story($('actions'),stopSound,{...context,rule:questionData()[3]},'b'+(stationId+1));
  tellBasic(hints[idx],{
    english:audio===null?null:audioLines[stationId][audio],
    src:audio===null?null:'audio/'+stationId+'-'+audio+'.mp3',
    after:idx===5?'':$('q').textContent
  });
  $('actions').innerHTML=idx===5?iconButton('finishTalk','我已朗讀練習','check','cta'):
    iconButton('hint','給我提示','hint','link')+(idx<3?'<span class="tip">選答案後立即核對</span>':iconButton('check','檢查答案',null,'cta'));
}
function stationIdLabel(){return '第 '+(stationId+1)+' 站 · '+current.title}
function explain(msg,kind='',hint=false){
  if(kind==='help')basicCare?.help(!hint);
  $('explain').textContent=msg;
  if(!micSession){
    const mood=kind==='success'?(firstTry?'win':'proud'):kind==='help'?(hint?'hint':'retry'):'ask';
    const intro={win:'cheer',proud:'brave',hint:'tip',retry:'retry2'}[mood];
    tellBasic?.(msg.replace(/^(答對了！|做到了！|再試一次！)/,''),{mood,intro});
  }
  $('explain').parentElement.className='coach '+kind;
}
function countAssist(){
  firstTry=false;
  if(!session.assisted.includes(idx))session.assisted.push(idx);
  if(!session.done)persist();
}
function clue(){
  if(finished||idx>4)return;
  const data=questionData();
  countAssist();
  usedHint++;
  const base=idx===4?data[3]+'　'+data[1]:data[3];
  const solution=idx===3?data[1].join(' ')+data[2]:idx===4?data[2][0]:data[1][data[2]];
  explain(usedHint===1?base:'參考答案　'+solution,'help',true);
  const button=document.querySelector('[data-action=hint]');
  button.innerHTML=ico('hint')+(usedHint===1?'看參考答案':'已顯示答案');
  if(usedHint>1)button.disabled=true;
}
function drawWords(){
  const words=current.order[1];
  const tag=(index,where)=>'<button class="token" lang="en" data-'+where+'="'+index+'" '+(where==='word'&&picked.includes(index)?'disabled':'')+'>'+words[index]+'</button>';
  $('bank').innerHTML=selectedWords.map(i=>tag(i,'word')).join('');
  $('line').innerHTML=picked.length?picked.map(i=>tag(i,'return')).join('')+(picked.length===words.length?current.order[2]:''):'<span>把字卡排在這裡</span>';
}
function normalize(str){
  return str.trim().toLowerCase().replace(/[‘’]/g,"'").replace(/[.!?。！？]+$/,'').replace(/\s+/g,' ').trim();
}
function checkAnswer(){
  if(finished)return;
  const q=questionData();
  if(idx===3){
    if(picked.length!==q[1].length){explain('還有字卡沒用到，再試試看。','help');return}
    if(picked.every((id,i)=>id===i))return succeed(q[4]);
    countAssist();
    const wrong=picked.findIndex((id,i)=>id!==i);
    explain('從第 '+(wrong+1)+' 張卡再看一次。'+q[3],'help');
  }else if(idx===4){
    const input=$('writing').value.trim();
    if(!input){explain('先試著寫一句英文吧。','help');return}
    if(q[2].some(ans=>normalize(ans)===normalize(input))){
      const format=/^[A-Z].*[.!?]$/.test(input)?'':'留意範例的大小寫和句尾標點。';
      return succeed(format+q[4]);
    }
    countAssist();
    explain('和這一題的指定句型還有些不同。'+q[3]+'　'+q[1],'help');
  }
}
function checkChoice(button){
  if(finished)return;
  const q=questionData();
  if(+button.dataset.option===q[2]){
    button.classList.add('right');
    button.querySelector('span').innerHTML=ico('check');
    if(idx===0)$('transcript').hidden=false;
    succeed(q[4]);
  }else{
    button.classList.add('wrong');
    button.querySelector('span').innerHTML=ico('close');
    button.disabled=true;
    countAssist();
    explain('再試一次！'+q[3],'help');
  }
}
function succeed(message){
  if(finished)return;
  document.querySelector('.storyCue .goTalk')?.remove();
  basicCare?.end();
  finished=true;
  globalThis.GimmyStore?.learn?.('english','story',7,'b'+(stationId+1),stationNames[stationId],idx,!firstTry);
  cleanUp();
  if(idx<5){
    session.review=session.review.filter(i=>i!==idx);
    if(!firstTry)session.review.push(idx);
    else if(!reviewing&&!session.first.includes(idx))session.first.push(idx);
  }
  if(!reviewing)session.step=idx+1;
  if(idx===5){session.done=true;$('recorder').replaceChildren()}
  persist();
  const english=idx===4?current.write[2][0]:idx===1?audioLines[stationId][2]:'';
  if(english){
    const example=document.createElement('p');
    example.className='answerLine';example.lang='en';example.textContent=english;
    $('challenge').appendChild(example);
  }
  $('challenge').querySelectorAll('button,input').forEach(el=>el.disabled=true);
  if($('empty'))$('empty').hidden=true;
  explain((idx===5?'完成口說練習！':firstTry?'答對了！':'做到了！')+message+(canSave?'':'　此瀏覽器無法保存進度。'),'success');
  $('actions').innerHTML=(modelId[idx]===null?'<span></span>':iconButton('example',idx===0?'再聽一次':'聽示範','speaker','link'))+
    iconButton('next',queue.length===1?'看成果':'下一題',null,'cta');
  const next=document.querySelector('[data-action=next]');
  next.focus({preventScroll:true});
  if(next.getBoundingClientRect().bottom>innerHeight)next.scrollIntoView({block:'nearest'});
}
function result(){
  cleanUp();
  view='result';
  const n=session.review.length;
  const other=firstOpen();
  const all=other<0;
  const note=n?'可以再練 '+session.review.map(i=>skills[i]).join('、')+'。':'五題都已經能獨立完成。';
  const steps=skills.map((s,i)=>'<li>'+ico(icons[i])+'<b>'+s+'</b><span>'+(i===5?'已練習':session.review.includes(i)?'再練習':'已答對')+'</span></li>').join('');
  changeScreen('<section class="result desk"><img class="portrait" src="../brand/guide.webp" alt="吉米果"><h1>'+(all?'六站完成！':current.title+'，過關！')+'</h1>'+
   '<p>本站第一次獨立答對 '+session.first.length+' / 5 題。'+note+'</p><ul class="outcome">'+steps+'</ul>'+
   '<p class="recap" lang="en">'+audioLines[stationId][1]+'</p><div class="buttons">'+
   iconButton('map','回地圖','map')+(n?iconButton('review','再練 '+n+' 題','restart','cta'):all?'<a class="cta" href="../">回選課首頁</a>':iconButton('continue','下一站',null,'cta'))+
   '</div><p class="formNote">'+(canSave?'口說評分只供練習，不列入答對題數。':'此瀏覽器無法保存進度，離開頁面後會重設。')+'</p></section>');
}

function finishTalk(){
  succeed('把這句話換成自己的說法，再說給家人聽聽。');
}
function openCoach(){
  stopSound();
  GimmySpeech.open({
    title:stationIdLabel(), line:audioLines[stationId][1], translation:current.say[1],
    clip:'audio/'+stationId+'-1.mp3',previous:takeBlob,
    complete:view==='task'?finishTalk:null
  });
}
function drawMic(msg=''){
  const enabled=navigator.mediaDevices?.getUserMedia&&window.MediaRecorder;
  $('recorder').innerHTML=(window.GimmySpeech?iconButton('pronounce','AI 發音評分','mic','minor speechEntry'):'')+
    (enabled?iconButton('record',takeURL?'再錄一次':'錄音練習','mic'):'<span>這裡沒有可用的錄音功能，請直接朗讀。</span>')+
    (takeURL?iconButton('playback','聽我的錄音','listen','blue'):'')+
    (msg?'<p role="status">'+msg+'</p>':'');
}
function release(stream){stream?.getTracks().forEach(t=>t.stop())}
function cancelMic(){
  ui.querySelector('.storyCue')?.removeAttribute('inert');
  clearTimeout(timer);micSession=null;
  if(mic?.state==='recording')mic.stop();
  release(mic?.stream);mic=null;
}
function stopMic(){
  clearTimeout(timer);
  if(mic?.state==='recording')mic.stop();
  release(mic?.stream);
}
function interrupt(){
  stopSound();
  if(micSession){cancelMic();drawMic('錄音已取消，可重新練習。')}
}
async function record(){
  cleanUp();
  let stream;
  ui.querySelector('.storyCue')?.setAttribute('inert','');
  const token=micSession={};
  $('recorder').innerHTML='允許麥克風後就開始錄音。'+iconButton('cancel','取消',null);
  const fail=()=>{
    release(stream);
    if(token!==micSession)return;
    cancelMic();drawMic('沒有錄到聲音，你可以直接朗讀再完成本題。');
  };
  try{
    stream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(token!==micSession){release(stream);return}
    const recorder=mic=new MediaRecorder(stream);
    const chunks=[];
    recorder.ondataavailable=e=>{if(token===micSession&&e.data.size)chunks.push(e.data)};
    recorder.onerror=fail;
    recorder.onstop=()=>{
      release(stream);
      if(token!==micSession)return;
      if(!chunks.length){fail();return}
      cancelMic();
      takeBlob=new Blob(chunks,{type:recorder.mimeType||chunks[0].type});
      takeURL=URL.createObjectURL(takeBlob);
      drawMic();
    };
    recorder.start();
    $('recorder').innerHTML=iconButton('stop','錄音中，按下停止','stop','stop');
    timer=setTimeout(stopMic,12000);
  }catch{fail()}
}
document.addEventListener('report-open',interrupt);
document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt()});
window.addEventListener('pagehide',cleanUp);
window.addEventListener('pageshow',e=>{if(e.persisted&&view==='task'&&idx===5&&!finished)drawMic()});
window.addEventListener('hashchange',route);
ui.addEventListener('keydown',e=>{
  if(e.target.id==='writing'&&e.key==='Enter'&&!e.isComposing){e.preventDefault();checkAnswer()}
});
ui.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  const d=b.dataset;
  if(d.warm!==undefined){playClip(Number(d.warm),b);return}
  if(d.station!==undefined){selectPlace(Number(d.station));return}
  if(d.option!==undefined){checkChoice(b);return}
  if(d.word!==undefined&&!finished){picked.push(Number(d.word));drawWords();return}
  if(d.return!==undefined&&!finished){picked=picked.filter(i=>i!==+d.return);drawWords();return}
  switch(d.action){
    case 'ready':renderTask();break;
    case 'empty':picked=[];drawWords();break;
    case 'map':showMap(stationId);break;
    case 'continue':showMap(firstOpen());break;
    case 'begin':startStation(false);break;
    case 'review':startStation(true);break;
    case 'check':checkAnswer();break;
    case 'hint':clue();break;
    case 'reveal':countAssist();$('transcript').hidden=!$('transcript').hidden;
      b.innerHTML=ico('book')+($('transcript').hidden?'看逐字稿':'收起逐字稿');break;
    case 'listen':case 'slow':case 'example':
      if(micSession)interrupt();
      playClip(modelId[idx],b,d.action==='slow');break;
    case 'record':record();break;
    case 'cancel':interrupt();break;
    case 'stop':stopMic();break;
    case 'playback':if(takeURL)speak(takeURL,b);break;
    case 'pronounce':openCoach();break;
    case 'finishTalk':finishTalk();break;
    case 'next':if(finished){queue.shift();if(queue.length)renderTask();else result()}break;
  }
});
route();
