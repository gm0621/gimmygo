'use strict';
const $ = id => document.getElementById(id);
const lesson = $('lesson'), activity = $('activity'), footer = $('direction'), voice = $('voice'), pauseMenu = $('pauseMenu');
const icon = id => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
const btn = (act,label,symbol,cls='soft') => '<button type="button" class="btn '+cls+'" data-do="'+act+'">'+(symbol?icon(symbol):'')+label+'</button>';
const instruction = (symbol,html) => '<div class="instruction">'+icon(symbol)+'<span>'+html+'</span></div>';
const fruitPic = f => '<img draggable="false" alt="" src="art/'+f+'.webp">';
const names = {apple:'蘋果',banana:'香蕉',orange:'橘子'};
const fruits = Object.keys(names);
const decks = [
  ['banana','apple','orange'],['orange','apple','banana'],['banana','orange','apple'],
  ['apple','banana','orange'],[],['orange','banana','apple']
];
const praise = {apple:'Yes! It’s an apple!', banana:'That’s right! A banana!', orange:'Great! It’s an orange!'};
const requests = {
  AB: ['an apple and a banana','一顆蘋果和一根香蕉'],
  BO: ['a banana and an orange','一根香蕉和一顆橘子'],
  AO: ['an apple and an orange','一顆蘋果和一顆橘子']
};
const total = 6;
let fruitCare;
let stage, stars, keys, chosen, shown, fave, misses, phrase, shopping, plan, success;
let playingId=0, noticeTimer, applauding, recordingMode, recordedURL, recordingSession, recordTimer, media;
let speakingRoute, words, progress, practiceNote, recordedBlob;
const action = name => document.querySelector('[data-do="'+name+'"]');

let completedBefore=false;
function keepProgress(){
  if (stars===total)completedBefore=true;
  try{(globalThis.GimmyStore||localStorage).setItem('buddy1.fruit',JSON.stringify({step:stars===total?0:stars,fave,misses,done:completedBefore}))}catch{}
}
function restore(){
  let s={};
  try{s=JSON.parse((globalThis.GimmyStore||localStorage).getItem('buddy1.fruit'))||{}}catch{}
  completedBefore=!!s.done;
  if(!Number.isInteger(s.step)||s.step<=0||s.step>=total)return reset();
  stage=stars=s.step;
  fave=fruits.includes(s.fave)?s.fave:'apple';
  misses=Array.isArray(s.misses)?s.misses.filter(x=>fruits.includes(x)):[];
  speakingRoute='';
  start(true);
}
function reset(){
  stage=0;
  stars=0;
  misses=[];
  fave='apple';
  speakingRoute='';
  keepProgress();
  start();
}

function prepareDialogue(){
  // The last request repeats an earlier difficult word and the child's own choice.
  if(stage===5){
    const pair = [...new Set([...misses, fave, 'banana','orange'])].slice(0,2).sort();
    shopping = pair.map(f=>f[0].toUpperCase()).join('');
    keys=pair;
  } else keys=[fruits[stage]];
  const fruit=fruits[stage];
  const question = [
    ['start','Can you find the <em>apple</em>?','你能找到蘋果嗎？'],
    ['second','Where is the <em>banana</em>?','香蕉在哪裡呢？'],
    ['third','Can you find the <em>orange</em>?','你能找到橘子嗎？'],
    ['favorite','Which fruit do you <em>like</em>?','你喜歡哪一種水果呢？'],
    [fave+'Like','I like <em>'+fave+'s</em>.','我喜歡'+names[fave]+'。'],
    stage===5 ? ['pair'+shopping,'Can I have '+requests[shopping][0]+', please?','可以給我'+requests[shopping][1]+'嗎？'] : null
  ][stage];
  const tasks=[
    ['hand','點選一張水果卡回答吉米果'],
    ['ears','聽聽看，吉米果在找哪一種水果？'],
    ['ears','聽英文，選出正確的水果'],
    ['hand','選一個你喜歡的水果'],
    null,['basket','聽聽購物清單，選出兩種水果']
  ];
  return {audio:question[0],en:question[1],zh:question[2],fruit,task:tasks[stage]};
}

const banner=document.createElement('div');
banner.id='fruitVoice';
document.querySelector('.bubble').prepend(banner);
const tellFruit=GimmyGuide.mount(banner,stopAudio);
function fruitCue(line,clip=phrase.audio,after='',lead='',mood='ask'){
  tellFruit(line,{mood,lead:lead?'voice/'+lead+'.mp3':'',src:'voice/'+clip+'.mp3',english:phrase.en.replace(/<\/?em>/g,''),after,
    fallback:()=>{$('prompt').textContent=phrase.en.replace(/<\/?em>/g,'')}});
}
function start(resuming=false){
  stopAudio();
  discardRecording();
  closeNotice();
  banner.querySelector('.goTalk')?.remove();
  success=false;
  chosen=[];
  shown=false;
  progress=0;
  recordingMode='choose';
  practiceNote='';
  lesson.className=stage===4?'practice':'';
  plan=prepareDialogue();
  phrase=plan;
  banner.querySelector('.askGimmy')?.remove();
  const context={grade:1,subject:'english',topic:'水果市集',prompt:plan.task?.[1]||'挑一種喜歡的水果',
    english:plan.en.replace(/<\/?em>/g,''),rule:plan.zh,choices:decks[stage]};
  GimmyGuide.ask(banner,stopAudio,context);
  fruitCare?.end();
  if(stage<3||stage===5)fruitCare=GimmyGuide.story(footer,stopAudio,context,'fruit');
  setHeader();
  drawBubble();
  if(stage===4){
    words=['I','like',fave+'s'];
    drawPractice();
  } else {
    activity.innerHTML=decks[stage].map((f,i)=>{
      const key='ABC'[i];
      const label=stage===1||stage===2||stage===5?'':('<b lang="en">'+f+'</b>');
      return '<button type="button" class="fruit" data-id="'+f+'" data-do="pick" aria-label="'+key+' '+names[f]+(label?' '+f:'')+'"><span class="badge">'+key+'</span>'+fruitPic(f)+label+'</button>';
    }).join('');
    footer.innerHTML=instruction(...plan.task);
    const picks=Array.from(activity.querySelectorAll('[data-do=pick]'));
    import('../speech/answer.mjs?v=75').then(({choiceTalk})=>{
      if(!success&&picks[0]?.isConnected)choiceTalk(banner.querySelector('.goVoice'),picks,{
        stop:stopAudio,labels:picks.map(b=>b.dataset.id),done:()=>success
      });
    });
  }
  fruitCue(stage===4?'跟著吉米果說說看。':plan.task[1]);
}

function setHeader(){
  const step = Math.min(total,stage+1);
  $('steps').textContent=step+' / '+total;
  $('track').innerHTML=Array.from({length:total},(_,i)=>'<i class="'+(i<step?'filled':'')+'"></i>').join('');
  $('track').setAttribute('aria-valuenow',step);
  $('track').setAttribute('aria-valuetext','第 '+step+' 關，共 '+total+' 關');
  $('stars').textContent=stars;
  $('stars').parentNode.setAttribute('aria-label','已收集 '+stars+' 顆星星');
  $('stars').parentNode.classList.toggle('scored',success);
  $('break').style.visibility=stage===total?'hidden':'';
}

function drawBubble(){
  const masked = !success && (stage===1||stage===2) && !shown;
  const mask = '<span class="blank" aria-label="聽聽看"><i></i><i></i><i></i><i></i><i></i></span>';
  $('prompt').innerHTML=masked?phrase.en.replace(/<em>.*?<\/em>/,mask):phrase.en;
  $('prompt').classList.toggle('long',$('prompt').textContent.length>27);
  $('meaning').textContent=phrase.zh;
  $('meaning').hidden=!shown;
  $('listening').hidden=stage===total;
  $('zhText').textContent=shown?'收起中文':'看中文';
  action('translate').setAttribute('aria-expanded',shown);
  $('listenText').textContent=stage===0&&!success?'聽聽看':'再聽一次';
  lockSound();
}
function lockSound(){
  const disabled = ['asking','recording','saving'].includes(recordingMode);
  banner.inert=disabled;
  action('listen').disabled=disabled;
  action('slower').disabled=disabled;
}
function closeNotice(){clearTimeout(noticeTimer);$('notice').textContent=''}
function notice(text){closeNotice();$('notice').textContent=text;noticeTimer=setTimeout(closeNotice,3300)}
function stopAudio(){
  GimmyGuide.stop();
  ++playingId;
  voice.onended=null;
  voice.onerror=null;
  voice.pause();
  lesson.classList.remove('talking');
  document.querySelectorAll('.sounding').forEach(el=>el.classList.remove('sounding'));
}
function play(clip,slow=false,source=null){
  stopAudio();
  if(pauseMenu.open) return;
  const id=playingId;
  const own=clip==='self';
  const control=source||action(slow?'slower':'listen');
  if(own&&!recordedURL)return;
  voice.src=own?recordedURL:'voice/'+clip+'.mp3';
  voice.playbackRate=slow ? .74 : 1;
  control?.classList.add('sounding');
  if(!own) lesson.classList.add('talking');
  const failed=()=>{
    if(id!==playingId)return;
    stopAudio();
    notice(own?'錄音暫時無法播放，可以重錄或改用字卡。':'聲音暫時無法播放，點「看中文」也能練習。');
  };
  voice.onended=()=>{if(id===playingId)stopAudio()};
  voice.onerror=failed;
  if(!own)GimmyGuide.watch(voice);
  voice.play().catch(failed);
}
function wrong(card,f){
  fruitCare?.help(true);
  plan.helped=true;
  if(stage<3&&!misses.includes(plan.fruit))misses.push(plan.fruit);
  card.classList.remove('tried');
  void card.offsetWidth;
  card.classList.add('tried');
  const feedback = stage===5?'這是'+names[f]+'，再聽一次清單吧！':'你選的是 '+f+'（'+names[f]+'），再試一次！';
  footer.innerHTML='<div class="feedback">'+feedback+'</div>';
  fruitCue('再聽一次，換一張水果卡試試看。',plan.audio,'',f+'Try','retry');
}
function mark(card){
  card.classList.add('chosen');
  card.disabled=true;
  card.querySelector('.badge').innerHTML=icon('check');
}
function pick(card){
  if(success||card.disabled||stage===4||stage>=total)return;
  const f=card.dataset.id;
  document.querySelectorAll('.tried').forEach(el=>el.classList.remove('tried'));
  if(stage!==3&&!keys.includes(f)){wrong(card,f);return}
  mark(card);
  chosen.push(f);
  if(stage===5&&chosen.length===1){
    fruitCue('再找一種水果！',plan.audio,'','more','progress');
    footer.innerHTML=instruction('basket','已選'+names[f]+'，再找一種水果！');
    return;
  }
  if(stage===3)fave=f;
  const fruitText = f[0].toUpperCase()+f.slice(1);
  if(stage===5) win('complete','Thank you! We did it!','謝謝你，水果都買齊了！');
  else if(stage===3) win(f+'Fav',fruitText+'s! Yum!','你選了'+names[f]+'！下一關一起說英文。');
  else win(f+'OK',praise[f],'答對了！這是'+names[f]+'。');
}
function win(audio,en,zh){
  if(success)return;
  success=true;
  fruitCare?.win();
  banner.querySelector('.goTalk')?.remove();
  globalThis.GimmyStore?.learn?.('english','story',1,'fruit','水果市集',stage,plan.helped);
  stars++;
  keepProgress();
  shown=true;
  stopAudio();
  phrase={audio,en,zh};
  lesson.classList.add('won');
  setHeader();
  drawBubble();
  activity.querySelectorAll('.fruit').forEach(el=>el.disabled=true);
  footer.innerHTML=btn('next',['下一關','下一關','選最愛的水果','跟著吉米果說','去買水果','領取獎勵'][stage],'','go');
  shower(stage===5?55:20);
  fruitCue('',audio,footer.textContent,'',plan.helped?'proud':'win');
}
function shower(count){
  $('confetti').replaceChildren();
  const colors=['#ff6749','#ffcd26','#32b3ff','#28c482','#ff89bd'];
  for(let i=0;i<count;i++){
    const el=document.createElement('i');
    el.style.cssText='left:'+Math.random()*100+'%;background:'+colors[i%5]+';animation-delay:'+Math.random()*.54+'s;--sway:'+(Math.random()*180-90)+'px';
    $('confetti').append(el);
  }
  clearTimeout(applauding);
  applauding=setTimeout(()=>$('confetti').replaceChildren(),2300);
}

function drawPractice(){
  lockSound();
  const pad=(inner,cls='')=>{activity.innerHTML='<div class="pad '+cls+'">'+inner+'</div>'};
  const row=html=>'<div class="lower">'+html+'</div>';
  const micAvailable = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
  const puzzle=btn('puzzle','用字卡拼句','blocks');
  const ai=window.GimmySpeech?btn('pronounce','AI 發音評分','mic','play'):'';
  const note=practiceNote||(!micAvailable?'沒有可用的麥克風，跟著念再用字卡拼句吧！':'錄音只在這台裝置分析或回放，離開本關就刪除。');
  footer.innerHTML=instruction('mic','跟著吉米果說說看');
  if(recordingMode==='choose'){
    pad('<h2>換你說說看！</h2>'+row(ai+(micAvailable?btn('record','錄音練習','mic'):puzzle))+'<p role="status">'+note+'</p>');
    footer.innerHTML=micAvailable?puzzle:instruction('ears','先聽吉米果示範，再自己試試看');
  } else if(recordingMode==='asking'){
    pad('<h2>要使用麥克風嗎？</h2><p>允許後就會開始錄音，最多 8 秒。</p>'+row(puzzle));
  } else if(recordingMode==='recording'){
    pad('<h2 role="status">正在錄音，輪到你囉！</h2>'+btn('stop','停止錄音','stop','rec')+'<p id="seconds">還有 8 秒</p>');
  } else if(recordingMode==='saving'){
    pad('<p role="status">正在準備回放…</p>');
  } else if(recordingMode==='review'){
    pad('<h2>聽聽看自己的聲音</h2>'+row(ai+btn('self','聽我的錄音','ears'))+'<p>跟吉米果比一比，也可以讓 AI 聽聽這段錄音。</p>');
    footer.innerHTML=btn('record','重錄','mic')+btn('practiced','我練習好了','check','go');
  } else if(recordingMode==='puzzle'){
    const pieces=[2,0,1].map(i=>'<button type="button" class="btn word soft" lang="en" data-do="word" data-index="'+i+'" '+(i<progress?'disabled':'')+'>'+words[i]+'</button>').join('');
    const sentence=words.map((w,i)=>i<progress?'<span>'+w+(i===2?'.':'')+'</span>':'<span class="space"></span>').join('');
    pad('<div class="sentence" lang="en" aria-live="polite">'+sentence+'</div>'+row(pieces)+'<p role="status">'+(practiceNote||'照句子的順序點字卡，邊點邊念。')+'</p>','assembly');
    footer.innerHTML=micAvailable?btn('record','改用錄音','mic','soft'):instruction('blocks','試試看，把單字排成一句話');
  } else if(recordingMode==='done'){
    pad('<h2 lang="en">I like '+fave+'s.</h2><p>我喜歡'+names[fave]+'。</p>'+btn('example','再聽示範','speaker'));
  }
}

function finishPractice(route){
  speakingRoute=route;
  discardRecording();
  recordingMode='done';
  drawPractice();
  win(route==='puzzle'?fave+'Like':'likeOK',route==='puzzle'?'I like '+fave+'s.':'Nice work!',route==='puzzle'?'句子拼對了！':'完成口說練習了！');
}
function chooseWord(button){
  const index=Number(button.dataset.index);
  if(index!==progress){
    practiceNote=progress===0?'先找「我」的英文。':'下一個字是「喜歡」喔！';
    drawPractice();
    tellFruit(practiceNote,{mood:'retry',lead:'voice/again.mp3'});
    return;
  }
  practiceNote='';
  if(++progress===3){
    finishPractice('puzzle');
  }else{
    drawPractice();
    tellFruit('',{mood:'progress',src:'voice/'+words[index].toLowerCase()+'.mp3',english:words[index]});
  }
}
function release(stream){stream?.getTracks().forEach(track=>track.stop())}
function discardRecording(){
  window.GimmySpeech?.close();
  recordedBlob=null;
  stopAudio();
  clearInterval(recordTimer);
  recordingSession=null;
  if(media?.state==='recording') media.stop();
  release(media?.stream);
  media=null;
  if(recordedURL){
    if(voice.src===recordedURL){voice.removeAttribute('src');voice.load()}
    URL.revokeObjectURL(recordedURL);
    recordedURL=null;
  }
}
function stopRecording(){
  if(recordingMode!=='recording'||!media)return;
  clearInterval(recordTimer);
  recordingMode='saving';
  drawPractice();
  if(media.state==='recording')media.stop();
  release(media.stream);
}
async function record(){
  discardRecording();
  const session = recordingSession={};
  recordingMode='asking';
  drawPractice();
  let stream;
  const fail=()=>{
    release(stream);
    if(recordingSession!==session)return;
    discardRecording();
    recordingMode='choose';
    practiceNote='這次沒有錄到聲音，可以再試一次或用字卡拼句。';
    drawPractice();
  };
  try{
    stream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(recordingSession!==session){release(stream);return}
    const recorder=media=new MediaRecorder(stream);
    const pieces=[];
    recorder.ondataavailable=e=>{if(e.data.size&&recordingSession===session)pieces.push(e.data)};
    recorder.onerror=fail;
    recorder.onstop=()=>{
      release(stream);
      if(recordingSession!==session)return;
      clearInterval(recordTimer);
      if(!pieces.length){fail();return}
      recordedBlob=new Blob(pieces,{type:recorder.mimeType||pieces[0].type});
      recordedURL=URL.createObjectURL(recordedBlob);
      recordingMode='review';
      drawPractice();
    };
    recorder.start();
    recordingMode='recording';
    drawPractice();
    let remaining=8;
    recordTimer=setInterval(()=>{
      remaining--;
      if(remaining<=0)stopRecording();
      else if($('seconds'))$('seconds').textContent='還有 '+remaining+' 秒';
    },1000);
  }catch{fail()}
}
function summary(){
  stopAudio();
  success=false;
  shown=true;
  lesson.className='end';
  setHeader();
  phrase={audio:'finish',en:'Great job!',zh:'水果市集過關！你收集了 '+stars+' 顆星星。'};
  drawBubble();
  const review=fruits.map(f=>'<button data-do="review" data-id="'+f+'" lang="en">'+fruitPic(f)+f+icon('speaker')+'</button>').join('');
  activity.innerHTML='<div class="pad"><div class="reward">'+icon('star').repeat(stars)+'</div><h2>今天的水果字卡</h2><div class="review">'+review+'</div><p>'+(speakingRoute==='puzzle'?'拼句':speakingRoute==='record'?'口說':'句型')+'練習完成 · 點水果再聽一次發音</p></div>';
  footer.innerHTML=btn('restart','再玩一次','restart','go')+'<a class="btn soft" href="../english/?v=12">回英文館</a>';
  fruitCue(phrase.zh,'finish','','','proud');
  shower(55);
}
function pause(){
  if(stage>=total||pauseMenu.open)return;
  stopAudio();
  if(stage===4&&['asking','recording','saving'].includes(recordingMode)){
    discardRecording();
    recordingMode='choose';
    practiceNote='上一次錄音已取消，你可以重新錄音。';
    drawPractice();
  }
  $('pauseNote').textContent='水果市集 · 第 '+(stage+1)+' 關，共 6 關';
  pauseMenu.showModal();
}
$('break').onclick=pause;
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    stopAudio();
    if(stage===4&&['asking','recording','saving'].includes(recordingMode))pause();
  }
});
window.addEventListener('pagehide',discardRecording);
window.addEventListener('pageshow',e=>{
  if(e.persisted&&stage===4&&['asking','recording','saving','review'].includes(recordingMode)){
    recordingMode='choose';drawPractice();
  }
});
document.addEventListener('click',event=>{
  const b=event.target.closest('button[data-do]');
  if(!b||b.disabled||(pauseMenu.open&&!pauseMenu.contains(b)))return;
  closeNotice();
  switch(b.dataset.do){
    case 'pick': pick(b);break;
    case 'listen': play(phrase.audio);break;
    case 'slower': play(phrase.audio,true);break;
    case 'translate': shown=!shown;if(shown)fruitCare?.help(false);drawBubble();break;
    case 'next': if(success){stage++;stage===total?summary():start()}break;
    case 'restart': pauseMenu.close();reset();break;
    case 'resume': pauseMenu.close();break;
    case 'pronounce':
      stopAudio();
      GimmySpeech.open({
        title:'水果市集 · 第 5 關',line:words.join(' ')+'.',translation:plan.zh,
        clip:'voice/'+fave+'Like.mp3',previous:recordedBlob,maxSeconds:8,
        complete:()=>finishPractice('record')
      });
      break;
    case 'record': record();break;
    case 'stop': stopRecording();break;
    case 'self': play('self',false,b);break;
    case 'practiced': finishPractice('record');break;
    case 'puzzle': discardRecording();recordingMode='puzzle';progress=0;practiceNote='';drawPractice();fruitCue('照順序點字卡，邊點邊念。');break;
    case 'word': chooseWord(b);break;
    case 'example': play(fave+'Like',false,b);break;
    case 'review': play(b.dataset.id,false,b);break;
  }
});
document.addEventListener('keydown',event=>{
  if(event.repeat||event.altKey||event.ctrlKey||event.metaKey||pauseMenu.open||document.querySelector('.speechCoach[open]'))return;
  const index = 'abc'.indexOf(event.key.toLowerCase());
  if(index!==-1&&event.key.length===1)activity.querySelectorAll('.fruit')[index]?.click();
  if(event.key==='Escape')pause();
  if(event.key==='Enter'&&success&&document.activeElement===document.body)action('next')?.click();
});
restore();
