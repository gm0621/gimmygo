'use strict';
const stage=$('lesson');
const pictureLabels={bag:'書包',book:'書',pencil:'鉛筆',paw1:'1 個',paw2:'2 個',paw3:'3 個',blue:'藍氣球',yellow:'黃氣球',balloon:'紅氣球',cat:'貓',dog:'狗',rabbit:'兔子'};
let n,part,stamp,lesson,progress,idx,review,solved,tried,order,bank,player;
function clip(id){
  if(id==='route'&&part===1)return '../fair/voices/'+n+'-'+branch+'.mp3';
  return '../fair/audio/'+n+'-'+(part>1?part+'-':'')+(id==='route'?'path'+branch:id)+'.mp3';
}
const speechAvailable='speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
const btn=(act,label,cls='soft')=>'<button type="button" class="'+cls+'" data-go="'+act+'">'+label+'</button>';
const link=(url,label,cls='soft')=>'<a class="'+cls+'" href="'+url+'">'+label+'</a>';
function save(){
  if(!putLocal(fairKey(n,part),progress))$('saveNote').textContent='這個瀏覽器無法保存進度，可以繼續玩。';
}
function stop(){
  GimmyGuide.stop();
  player?.pause();
  player=null;
  if(speechAvailable)speechSynthesis.cancel();
  stage.querySelectorAll('.sounding').forEach(el=>el.classList.remove('sounding'));
}
function play(part,b,rate=1){
  stop();
  const a=new Audio(clip(part));
  player=a;
  a.playbackRate=rate;
  b?.classList.add('sounding');
  a.onended=()=>{if(player===a)stop()};
  GimmyGuide.watch(a);
  a.play().catch(()=>{
    if(player!==a)return;
    stop();
    if($('transcript'))$('transcript').hidden=false;
    $('audioNote').textContent='暫時播不了聲音，先看文字練習，也可以再點一次。';
  });
}
function readAloud(text){
  if(!speechAvailable)return;
  stop();
  const utter=new SpeechSynthesisUtterance(text);
  utter.lang='zh-TW';utter.rate=.88;
  utter.onerror=e=>{
    if(!['interrupted','canceled'].includes(e.error)&&$('audioNote'))$('audioNote').textContent='這台裝置暫時無法朗讀中文。';
  };
  window.GimmyGuide?.watch(utter);
  speechSynthesis.speak(utter);
}
function guide(text){
  return '<div class="coachLine"><img src="../brand/guide.webp" alt="吉米果"><p>'+text+'</p>'+
    (speechAvailable?btn('read',ico('speaker')+'<span>聽題目</span>','readPrompt'):'')+'</div>';
}
let tellStory,storyCare;
function storyCue(container,text,options){
  const row=document.createElement('div');
  row.className='storyCue';
  container.after(row);
  tellStory=GimmyGuide.mount(row,stop);
  tellStory(text,options);
}
function paint(html,mode){
  stop();
  document.title=stamp.grade+'英文・'+stamp.name+'｜GimmyGo English';
  stage.className='tone'+n;
  document.body.classList.toggle('storyTask',['taskPage','introPage','fork'].includes(mode));
  stage.innerHTML='<div class="lessonHead"><div class="badge">'+fairArt(stamp.art)+'</div><div><p>'+stamp.grade+' 第 '+part+' 堂'+'　·　'+year.role+'</p><h1>'+stamp.name+'</h1></div>'+
    btn('picker','自由選關','changeGrade')+'</div>'+
    '<div class="paper '+mode+'">'+html+'<p class="audioNote" id="audioNote" role="status"></p></div>';
  stage.focus({preventScroll:true});window.scrollTo(0,0);
}
function wordPicture(i,art){
  if(art)return fairArt(art);
  if(n===3&&part===1&&i<2)return '<span class="miniCakes">'+fairArt('cake').repeat(i+1)+'</span>';
  if(n===4&&part===1){
    const [x,y]=[[49,21],[49,71],[85,71]][i];
    return '<svg class="fairArt" aria-hidden="true" viewBox="0 0 100 100"><g stroke="#233c5c" stroke-width="3.5" stroke-linejoin="round"><path d="M22 42h7v44h-7zm40 0h7v44h-7z" fill="#f9c384"/><rect x="14" y="34" width="63" height="12" rx="4" fill="#ffad60"/><circle cx="'+x+'" cy="'+y+'" r="12" fill="#ff6d79"/><path d="M'+(x-6)+' '+(y-2)+'q1-4 5-4" stroke="#fff" stroke-linecap="round" fill="none"/></g></svg>';
  }
  return '';
}
function warm(){
  const tiles=lesson.words.map(([en,zh,art],i)=>
    btn('word-'+(i+1),wordPicture(i,art)+'<b lang="en">'+en+'</b><span>'+zh+'</span>'+ico('speaker'),'word')).join('');
  paint(guide(review||freePlay?lesson.intro:year.bridge)+'<div class="warmTitle"><h2>先聽聽這三個</h2><span>點一下，跟著念</span></div>'+
    '<div class="warmups">'+tiles+'</div><div class="proceed"><small>'+(part>1?'四關完成這一堂':'四關集一枚印章')+'</small>'+
    btn('start',ico('play')+(freePlay?'回到練習':review?'回到複習':progress.step?'繼續第 '+(progress.step+1)+' 關':'出發闖關'),'next')+'</div>','introPage');
  storyCue(stage.querySelector('.coachLine'),'先點單字卡，跟著念。準備好了就按「'+stage.querySelector('[data-go=start]').textContent+'」。');
}
function scrambled(parts){
  const pool=parts.map((_,i)=>i);
  for(let i=pool.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [pool[i],pool[j]]=[pool[j],pool[i]];
  }
  if(pool.every((v,i)=>v===i))pool.push(pool.shift());
  return pool;
}
function drawOrder(){
  const parts=lesson.tasks[idx].order;
  $('answerLine').innerHTML=order.map((id,i)=>btn('remove-'+i,parts[id],'token')).join('')||'<span lang="zh-Hant">點下面的詞，排成一句話</span>';
  $('bank').innerHTML=bank.map(id=>'<button class="token" data-go="add-'+id+'" '+(order.includes(id)?'disabled':'')+'>'+parts[id]+'</button>').join('');
  $('check').disabled=order.length!==parts.length;
}
function clearError(){
  $('feedback').className='';$('feedback').textContent='';
  stage.querySelectorAll('.miss').forEach(el=>el.classList.remove('miss'));
}
function choices(q){
  if(q.order)return '<div class="sentence"><div id="answerLine" lang="en"></div><div id="bank" lang="en"></div></div>'+
    '<div class="buildTools">'+btn('reset',ico('restart')+'重排')+'<button id="check" class="next" data-go="check">確認句子</button></div>';
  const opts=q.options||q.pictures||q.amounts;
  return '<div class="picks '+(q.options?'textPicks':'picPicks')+'">'+opts.map((value,i)=>{
    let label='<b>'+String.fromCharCode(65+i)+'</b><span '+(/^[A-Za-z]/.test(value)?'lang="en"':'')+'>'+value+'</span>';
    if(q.pictures)label=fairArt(value)+'<span>'+pictureLabels[value]+'</span>';
    if(q.amounts)label='<div>'+fairArt('cake').repeat(value)+'</div><span>'+value+' 個</span>';
    return btn('pick-'+i,label,'pick');
  }).join('')+'</div>';
}
function round(i){
  idx=i;order=[];solved=tried=false;
  const q=lesson.tasks[i];
  const dots=lesson.tasks.map((_,j)=>'<i class="'+(j===idx?'here':j<progress.step?'past':'')+'"></i>').join('');
  const sounds=q.audio?'<div class="listenBar">'+btn('listen',ico('speaker')+'聽英文','listen')+btn('slow','慢速')+
    (q.text===q.audio?'':btn('show','看文字','bare'))+'</div>'+
    (q.text===q.audio?'':'<p id="transcript" hidden lang="en">'+q.audio+'</p>'):'';
  paint('<div class="stepBar"><span>'+(freePlay?'單關練習':review?'再練一次':'第 '+(idx+1)+' 關　/　4')+'</span><div>'+dots+'</div>'+btn('words','複習單字','bare')+'</div>'+
    guide(q.ask)+(q.text?'<div class="message" lang="en">'+q.text+'</div>':'')+sounds+
    '<div id="puzzle">'+choices(q)+'</div><div id="feedback" role="status"></div>'+
    '<div id="help">'+btn('hint',ico('hint')+'給我提示','bare')+'</div>','taskPage');
  if(q.order){bank=scrambled(q.order);drawOrder()}
  if(!q.order){
    const buttons=stage.querySelectorAll('.picks .pick');
    const row=stage.querySelector('.taskPage');
    import('../speech/answer.mjs?v=75').then(({choiceTalk})=>{
      if(row.isConnected&&!solved)choiceTalk(row.querySelector('.goVoice'),buttons,{stop,hint:row.querySelector('[data-go=hint]')});
    });
  }
  const context={grade:n,subject:'english',topic:stamp.name,
    prompt:q.ask,english:q.audio||q.text,rule:q.hint,choices:q.options||q.pictures||q.amounts};
  GimmyGuide.ask(stage.querySelector('.coachLine p'),stop,context);
  storyCare?.end();
  storyCare=GimmyGuide.story($('feedback'),stop,{...context,pieces:q.order},''+n+part);
  storyCue(stage.querySelector('.coachLine'),q.ask,{
    english:q.audio,src:q.audio?clip(idx+1):null,
    after:q.order?'點字卡排出句子，再按確認句子。':'',
    fallback:()=>{if($('transcript'))$('transcript').hidden=false}
  });
}
function help(wrong){
  storyCare.help(!!wrong);
  tried=true;
  if(!review&&!freePlay){progress.assisted|=1<<idx;save()}
  $('feedback').className='hintBox';
  $('feedback').textContent=(wrong?'再試一次！ ':'小提示　')+lesson.tasks[idx].hint;
  if(wrong&&lesson.tasks[idx].order)$('feedback').textContent+=' 點上方的詞可退回。';
  tellStory($('feedback').textContent.replace(/^(再試一次！ |小提示　)/,''),{
    mood:wrong?'retry':'hint',intro:wrong?GimmyGuide.pick('retry','retry2'):'tip'
  });
}
function pass(b){
  storyCare.win();
  solved=true;
  stage.querySelector('.goTalk')?.remove();
  const bit=1<<idx,q=lesson.tasks[idx];
  globalThis.GimmyStore?.learn?.('english','story',n,''+n+part,stamp.name,idx,tried);
  stop();
  if(freePlay){
    // No stamp or review credit when jumping straight to a puzzle.
  }else if(review){
    if(!tried)progress.review&=~bit;
  }else{
    progress.step=idx+1;
    if(progress.assisted&bit)progress.review|=bit;
    if(progress.step===4)progress.earned=true;
  }
  if(!freePlay){
    save();
    if(!review)remember(s=>{s.last=n});
  }
  stage.querySelectorAll('#puzzle button').forEach(el=>el.disabled=true);
  stage.querySelectorAll('.miss').forEach(el=>el.classList.remove('miss'));
  b.classList.add('hit');
  stage.querySelector('[data-go=words]').hidden=true;
  if($('transcript'))stage.querySelector('[data-go=show]').hidden=true;
  if($('transcript'))$('transcript').hidden=false;
  $('feedback').className='successBox';
  $('feedback').innerHTML='<b>'+ico('check')+' '+(review&&tried?'這次有提示，稍後可以再練！':'答對了！')+'</b><span>'+q.why+'</span>'+(!freePlay&&!review?'<p class="beat">'+year.beats[idx]+'</p>':'');
  $('help').innerHTML=freePlay?btn('picker','再選一關')+btn('back','回到故事','next'):btn('next',review?'回到集章卡':idx===3?(part===1?'領取印章':'收下紀念物'):'下一關 ›','next');
  $('help').querySelector('button').focus({preventScroll:true});
  if($('help').getBoundingClientRect().bottom>innerHeight)$('help').scrollIntoView({block:'nearest'});
  const next=$('help').querySelector('.next');
  stage.querySelector('.taskPage').classList.add('storyWon');
  tellStory(q.why,{
    mood:tried?'proud':'win',intro:tried?'brave':GimmyGuide.pick('great','cheer','smart'),
    src:q.order?clip('say'):n<=2&&q.audio?clip(idx+1):null,
    english:q.order?lesson.line:n<=2?q.audio:null,after:'按「'+next.textContent+'」。'
  });
}
function finish(){
  review=false;
  const retry=lesson.tasks.map((q,i)=>progress.review&(1<<i)?btn('review-'+i,'再練第 '+(i+1)+' 關'):'').join('');
  const all=fairStamps.map((_,i)=>i+1===n&&part===1?progress:gradeProgress(i+1));
  const count=all.filter(s=>s.earned).length;
  const rows=firstRows(n);
  rows[part-1]=progress;
  const firstGap=all.findIndex(s=>!s.earned)+1;
  const onward=part<4?link(gradeURL(n,part+1),'第 '+(part+1)+' 堂 · '+FirstGrade.contents('english',n)[part][0]+' ›','next'):
    n<6?link(gradeURL(n+1),'升上'+fairStamps[n].grade+' ›','next'):count===6?link('./?v=15#album','讀畢業信 ›','next'):
    link(gradeURL(firstGap),'收集'+fairStamps[firstGap-1].grade+'印章 ›','next');
  paint('<div class="trophy"><div>'+fairArt(stamp.art)+'</div><section><b>'+(stamp.grade+' · '+FirstGrade.count(rows)+' / 4 堂')+'</b><h2>'+stamp.name+'，完成！</h2><p>'+lesson.outro+'</p></section></div>'+ending()+
    '<div class="proceed">'+btn('restart',ico('restart')+'再玩一次')+
    link('../classroom/?v=18&subject=english&mode=teach&lesson='+n+part,'換你當老師')+onward+'</div>'+
    '<section class="say"><h3>換你開口說</h3><p lang="en">'+lesson.line+'</p><span>'+lesson.meaning+'</span>'+
    '<div>'+btn('sample',ico('speaker')+'聽示範')+btn('speak',ico('mic')+'AI 跟讀練習','next')+'</div><small>自由練習，不用錄音也能過關。</small></section>'+
    (retry?'<div class="retry"><p>再自己答對一次，就能從複習清單移除。</p>'+retry+'</div>':'')+
    FirstGrade.shelf('english',rows,part,n)+
    (n===6&&part===4?link('../campus/?v=15','挑戰國一先修 ›','bare bonus'):'') ,'won');
}
function route(){
  window.GimmySpeech?.close();
  const match=/^#([1-6])(?:-([2-4]))?$/.exec(location.hash);
  if(!match){location.replace('./?v=15#fairTitle');return}
  n=Number(match[1]);part=Number(match[2]||1);
  progress=gradeProgress(n,part);
  if(part>1){
    lesson=englishChapter(n,part);
    stamp={grade:fairStamps[n-1].grade,name:FirstGrade.contents('english',n)[part-1][0],art:lesson.art};
    year={...lesson,title:stamp.name};
  }else{
    stamp=fairStamps[n-1];lesson=lessons[n-1];year=chapters[n-1];
  }
  review=false;freePlay=false;
  const s=storyState();
  if(progress.step===4||progress.started||(part===1?hasScene(s,n-1):progress.choice!==null))afterScene();
  else openYear();
}
stage.onclick=e=>{
  const b=e.target.closest('[data-go]');
  if(!b||b.disabled)return;
  const [act,id]=b.dataset.go.split('-'),j=Number(id);
  if(storyAction(act,j,b))return;
  const q=lesson.tasks[idx];
  if(act==='read')return readAloud(stage.querySelector('.coachLine p').innerText.replace(/問吉米果\s*$/,''));
  if(act==='word')return play('word'+j,b);
  if(act==='words')return warm();
  if(act==='start'){if(!freePlay){progress.started=true;save();remember(s=>{s.last=n})}round(freePlay||review?idx:progress.step);return}
  if(act==='listen'||act==='slow')return play(idx+1,b,act==='slow'?.72:1);
  if(act==='sample')return play('say',b);
  if(act==='speak'){
    stop();
    window.GimmySpeech.open({title:stamp.grade+'英文 · '+stamp.name,line:lesson.line,translation:lesson.meaning,clip:clip('say')});
    return;
  }
  if(act==='next')return review||progress.step===4?finish():round(progress.step);
  if(act==='restart'){
    progress={choice:progress.choice,earned:true,started:false,step:0,assisted:0,review:0};
    openYear();return;
  }
  if(act==='review'){review=true;round(j);return}
  if(act==='show'){
    $('transcript').hidden=!$('transcript').hidden;
    b.textContent=$('transcript').hidden?'看文字':'收起文字';
    return;
  }
  if(solved)return;
  if(act==='hint')return help(false);
  if(act==='pick'){
    clearError();
    if(j===q.a)pass(b);
    else{b.classList.add('miss');help(true)}
  }
  if(['reset','remove','add'].includes(act)){
    clearError();
    if(act==='reset')order=[];
    if(act==='remove')order.splice(j,1);
    if(act==='add'&&!order.includes(j))order.push(j);
    drawOrder();
    if(order.length===q.order.length)tellStory('排好了！按確認句子。',{mood:'progress'});
  }
  if(act==='check'){
    if(order.length===q.order.length&&order.every((id,i)=>i===id))pass(b);
    else help(true);
  }
};
document.addEventListener('report-open',stop);
window.addEventListener('hashchange',route);
window.addEventListener('pagehide',stop);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
window.addEventListener('pageshow',e=>{if(e.persisted)route()});
route();
