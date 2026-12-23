'use strict';
// A chapter can be read independently. The four practice shortcuts never write lesson progress.
let year,branch,freePlay=false;
const picker=$('picker');
function remember(changes){
  const s=storyState();
  changes(s);
  if(!putLocal('fairStory',s))$('saveNote').textContent='無法保存故事選擇，這一頁仍可以繼續玩。';
}
function pagePicture(){
  return part===1?sceneImage(n):FirstGrade.image('english',part,year.alt,n);
}
function lessonMemory(){
  const state=storyState();
  if(part===2&&gradeProgress(n).earned&&hasScene(state,n-1)){
    const item=chapters[n-1].routes[state.choices[n-1]].reward;
    return [
      '你摸摸書包上的'+item+'，想起剛才的約定。',
      '小安一看到你的'+item+'，就把兔子抱到跑道旁。',
      '你翻到'+item+'背面，開始核對剛才那筆帳。',
      item+'反射出一點金光，舞台旁還有幾個一模一樣的亮點。',
      '你把'+item+'放到地圖旁，記下兩位訪客的位置。',
      '跟著你手裡的'+item+'回到門口，Alex 突然停下了腳步。'
    ][n-1];
  }
  if(part>2||part===1&&n>1){
    const grade=part===1?n-1:n,previous=part===1?4:part-1,prev=gradeProgress(grade,previous);
    if(prev.earned&&prev.choice!==null)return englishChapter(grade,previous).routes[prev.choice].echo;
  }
  return part===1?yearEcho(state,n-1,fairStamps.map((_,i)=>gradeProgress(i+1))):'';
}
function openYear(){
  freePlay=false;
  const echo=lessonMemory();
  const voice=speechAvailable?btn('narrate',ico('speaker')+'聽故事','narrate'):'';
  paint('<div class="spread">'+pagePicture()+'<div class="pageText">'+
    '<div class="pageKicker"><span>'+year.place+'</span>'+voice+'</div><h2>'+year.title+'</h2>'+
    '<div class="narrative">'+(echo?'<p class="echo">'+echo+'</p>':'')+'<p>'+year.start+'</p><b>'+year.ask+'</b></div>'+
    '<div class="paths">'+year.routes.map((r,i)=>btn('path-'+i,r.pick+' ›','pathButton')).join('')+'</div>'+
    '</div></div><div class="turnPage">'+link('./?v=15#album',ico('book')+' 紀念冊','bare')+
    btn('skip',progress.step===4?'回到通關卡 ›':progress.started?'繼續第 '+(progress.step+1)+' 關 ›':'直接練英文 ›','bare')+'</div>','chapter');
}
function fork(i,automatic){
  branch=i;
  const r=year.routes[i];
  paint('<div class="sceneDialogue">'+pagePicture()+'<div class="script">'+
    '<p>'+r.lead+'</p><b lang="en">'+r.en+'</b><div class="listenBar">'+btn('dialogue',ico('speaker')+'聽英文','listen')+btn('slower','慢速')+'</div></div></div>'+
    '<h2 class="sideTitle">'+r.question+'</h2><div class="paths">'+r.answers.map((label,i)=>btn('reply-'+i,label,'pathButton')).join('')+'</div>'+
    '<div id="feedback" role="status"></div><div class="turnPage">'+btn('chapter','‹ 換個選擇','bare')+btn('skip','跳到課程 ›','bare')+'</div>','fork');
  storyCue(stage.querySelector('.sceneDialogue'),r.question,{english:r.en,src:clip('route'),silent:!automatic});
}
function answerDialogue(b,i){
  const r=year.routes[branch];
  if(i!==r.a){
    $('feedback').className='hintBox';
    $('feedback').textContent=r.tip+' 再選一次。';
    tellStory($('feedback').textContent,{mood:'retry',intro:'retry2'});
    b.classList.add('miss');
    return;
  }
  if(part>1){progress.choice=branch;save();remember(s=>{s.last=n})}
  else remember(s=>{s.choices[n-1]=branch;s.checked|=1<<(n-1);s.last=n});
  stage.querySelectorAll('.pathButton').forEach(el=>el.disabled=true);
  b.classList.add('hit');
  $('feedback').className='successBox';
  $('feedback').textContent='聽懂了！'+(progress.earned?'這段選擇已放進你的紀念冊。':'這一章結束時，你會得到「'+r.reward+'」。');
  stage.querySelector('.turnPage').innerHTML=btn('chapter','‹ 換個選擇','bare')+btn('skip',progress.step===4?'看故事結尾 ›':'接著讀 ›','next');
  tellStory($('feedback').textContent+'。'+stage.querySelector('.turnPage .next').textContent,{mood:'win',intro:'great'});
  stage.querySelector('.turnPage .next').focus({preventScroll:true});
  if(stage.querySelector('.turnPage').getBoundingClientRect().bottom>innerHeight)$('feedback').scrollIntoView({block:'center'});
}
function openPicker(){
  stop();
  picker.innerHTML='<div class="reportHead"><h2 id="pickerTitle">自由選關</h2><button class="close" aria-label="關閉">'+ico('close')+'</button></div>'+
    FirstGrade.library('english',englishYears(),n,part)+'<button data-reread>重讀'+stamp.grade+'第 '+part+' 堂 · 換個選擇 ›</button>'+
    '<h3>'+stamp.grade+'第 '+part+' 堂單關練習</h3><p>隨時跳著玩，不影響主線進度。</p>'+
    lesson.tasks.map((q,i)=>'<button data-practice="'+i+'">第 '+(i+1)+' 關　'+(q.order?'排句子':q.pictures||q.amounts?'聽音選圖':q.audio?'聽懂對話':'閱讀找線索')+' ›</button>').join('');
  picker.showModal();picker.scrollTop=0;
}
picker.onclick=e=>{
  const el=e.target.closest('button,a');
  if(!el||el.dataset.schoolYear)return;
  picker.close();
  if(el.hasAttribute('data-reread'))openYear();
  if(el.hash===location.hash){e.preventDefault();route()}
  if(el.dataset.practice!==undefined){freePlay=true;review=false;round(Number(el.dataset.practice))}
};
function afterScene(){
  freePlay=false;
  if(progress.step===4)finish();
  else if(progress.started)round(progress.step);
  else warm();
}
function storyAction(act,j,b){
  switch(act){
    case 'narrate': readAloud(stage.querySelector('.narrative').innerText+'。'+year.routes.map(r=>r.pick).join('，或是'));break;
    case 'chapter':openYear();break;
    case 'path':fork(j,true);break;
    case 'dialogue':case 'slower':play('route',b,act==='slower'?.72:1);break;
    case 'reply':answerDialogue(b,j);break;
    case 'skip':afterScene();break;
    case 'picker':openPicker();break;
    case 'back':route();break;
    default:return false;
  }
  return true;
}
function ending(){
  const state=storyState();
  const choice=part>1?progress.choice:hasScene(state,n-1)?state.choices[n-1]:null;
  const route=year.routes[choice];
  const start=n===6&&part===4&&state.choices[0]!==null&&hasScene(state,0)&&gradeProgress(1).earned?
    (state.choices[0]===0?'你摸到書包上那條褪了色的紅緞帶。':'書包上的星星貼紙已經翹了角。'):'';
  return '<section class="closing"><div>'+pagePicture()+'</div><div><b>'+(route?'紀念物 · '+route.reward:'這一年的回憶')+'</b>'+
    '<p>'+(route?route.end:'')+start+year.close+'</p><em>'+year.next+'</em></div></section>'+
    '<div class="turnPage">'+btn('chapter','重讀故事','bare')+link('./?v=15#album',ico('book')+' 成長紀念冊','bare')+'</div>';
}
