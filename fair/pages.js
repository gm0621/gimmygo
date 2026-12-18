'use strict';
// A chapter can be read independently. The four practice shortcuts never write lesson progress.
let year,branch,freePlay=false;
const picker=$('picker');
function remember(changes){
  const s=storyState();
  changes(s);
  if(!putLocal('fairStory',s))$('saveNote').textContent='無法保存故事選擇，這一頁仍可以繼續玩。';
}
function openYear(){
  freePlay=false;
  const state=storyState();
  const echo=yearEcho(state,n-1,fairStamps.map((_,i)=>gradeProgress(i+1)));
  const voice=speechAvailable?btn('narrate',ico('speaker')+'聽故事','narrate'):'';
  paint('<div class="spread">'+sceneImage(n)+'<div class="pageText">'+
    '<div class="pageKicker"><span>'+year.place+'</span>'+voice+'</div><h2>'+year.title+'</h2>'+
    '<div class="narrative">'+(echo?'<p class="echo">'+echo+'</p>':'')+'<p>'+year.start+'</p><b>'+year.ask+'</b></div>'+
    '<div class="paths">'+year.routes.map((r,i)=>btn('path-'+i,r.pick+' ›','pathButton')).join('')+'</div>'+
    '</div></div><div class="turnPage">'+link('./?v=12#album',ico('book')+' 紀念冊','bare')+
    btn('skip',progress.step===4?'回到通關卡 ›':progress.started?'繼續第 '+(progress.step+1)+' 關 ›':'直接練英文 ›','bare')+'</div>','chapter');
}
function fork(i,automatic){
  branch=i;
  const r=year.routes[i];
  paint('<div class="sceneDialogue">'+sceneImage(n)+'<div class="script">'+
    '<p>'+r.lead+'</p><b lang="en">'+r.en+'</b><div class="listenBar">'+btn('dialogue',ico('speaker')+'聽英文','listen')+btn('slower','慢速')+'</div></div></div>'+
    '<h2 class="sideTitle">'+r.question+'</h2><div class="paths">'+r.answers.map((label,i)=>btn('reply-'+i,label,'pathButton')).join('')+'</div>'+
    '<div id="feedback" role="status"></div><div class="turnPage">'+btn('chapter','‹ 換個選擇','bare')+btn('skip','跳到課程 ›','bare')+'</div>','fork');
  if(automatic)play('route',stage.querySelector('[data-go=dialogue]'));
}
function answerDialogue(b,i){
  const r=year.routes[branch];
  if(i!==r.a){
    $('feedback').className='hintBox';
    $('feedback').textContent=r.tip+' 再選一次。';
    b.classList.add('miss');
    return;
  }
  remember(s=>{s.choices[n-1]=branch;s.checked|=1<<(n-1);s.last=n});
  stage.querySelectorAll('.pathButton').forEach(el=>el.disabled=true);
  b.classList.add('hit');
  $('feedback').className='successBox';
  $('feedback').textContent='聽懂了！'+(progress.earned?'這段選擇已放進你的紀念冊。':'這一章結束時，你會得到「'+r.reward+'」。');
  stage.querySelector('.turnPage').innerHTML=btn('chapter','‹ 換個選擇','bare')+btn('skip',progress.step===4?'看故事結尾 ›':'接著讀 ›','next');
  stage.querySelector('.turnPage .next').focus({preventScroll:true});
  if(stage.querySelector('.turnPage').getBoundingClientRect().bottom>innerHeight)$('feedback').scrollIntoView({block:'center'});
}
function openPicker(){
  stop();
  picker.innerHTML='<div class="reportHead"><h2 id="pickerTitle">自由選關</h2><button class="close" aria-label="關閉">'+ico('close')+'</button></div>'+
    '<p>選一個年級，讀它的故事。</p><div class="chooseYear">'+fairStamps.map((s,i)=>
      '<a class="tone'+(i+1)+'" href="'+gradeURL(i+1)+'" data-year="'+(i+1)+'">'+fairArt(s.art)+'<b>'+s.grade+(gradeProgress(i+1).earned?' ✓':'')+'</b></a>').join('')+
      '</div><button data-reread>重讀'+stamp.grade+'故事 · 換個選擇 ›</button>'+
    '<h3>'+stamp.grade+'單關練習</h3><p>隨時跳著玩，不影響主線進度。</p>'+
    lesson.tasks.map((q,i)=>'<button data-practice="'+i+'">第 '+(i+1)+' 關　'+(q.order?'排句子':q.pictures||q.amounts?'聽音選圖':q.audio?'聽懂對話':'閱讀找線索')+' ›</button>').join('');
  picker.showModal();
}
picker.onclick=e=>{
  const el=e.target.closest('button,a');
  if(!el)return;
  picker.close();
  if(el.hasAttribute('data-reread'))openYear();
  if(el.dataset.year&&Number(el.dataset.year)===n){e.preventDefault();route()}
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
  const route=hasScene(state,n-1)?year.routes[state.choices[n-1]]:null;
  const start=n===6&&state.choices[0]!==null&&hasScene(state,0)&&gradeProgress(1).earned?
    (state.choices[0]===0?'你摸到書包上那條褪了色的紅緞帶。':'書包上的星星貼紙已經翹了角。'):'';
  return '<section class="closing"><div>'+sceneImage(n)+'</div><div><b>'+(route?'紀念物 · '+route.reward:'這一年的回憶')+'</b>'+
    '<p>'+(route?route.end:'')+start+year.close+'</p><em>'+year.next+'</em></div></section>'+
    '<div class="turnPage">'+btn('chapter','重讀故事','bare')+link('./?v=12#album',ico('book')+' 成長紀念冊','bare')+'</div>';
}
