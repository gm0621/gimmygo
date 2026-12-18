'use strict';
const album=$('album');
function showStory(progress){
  const state=storyState(),next=nextYear(progress,state),num=next||6;
  const count=progress.filter(s=>s.earned).length;
  const active=progress[num-1].started||state.choices[num-1]!==null;
  const rows=firstRows(),part=FirstGrade.next(rows);
  $('firstYear').innerHTML=FirstGrade.shelf('english',rows);
  const follow=part>1&&next&&next<=2&&!progress[1].started&&!hasScene(state,1);
  const button=follow?'小一第 '+part+' 堂 ›':next?(active?'繼續'+fairStamps[num-1].grade:next===1?'從小一出發':'前往'+fairStamps[num-1].grade):'翻開畢業紀念冊';
  const nextUrl=follow?gradeURL(1,part):next?gradeURL(num):'#album';
  const lead=follow?'「'+FirstGrade.books.english[part-1][0]+'」　'+firstEnglish[part-2].start.split('\n')[0]:next&&active?'上次讀到「'+chapters[num-1].title+'」。'+(progress[num-1].started?'要接著挑戰第 '+(progress[num-1].step+1)+' 關嗎？':'吉米果在等你。'):
    !next?'從被接住的小一新生，到帶路的迎新隊長。還有一封信，等你留給下一位新生。':
    next===1?'小一那年，有人舉著紅氣球來接你。六年後，換你替迷路的孩子帶路。':num===2?'樹下傳來一聲「喵」。動物遊行就要開始了，阿橘還在等你。':chapters[num-2].next;
  $('saga').innerHTML='<div class="coverText"><p class="byline">GimmyGo English　／　英文園遊會</p><h1 id="bookTitle">紅氣球的約定</h1>'+
    '<p class="blurb">'+lead+'</p><div class="sagaLinks"><a id="continue" class="next" href="'+nextUrl+'">'+ico(next?'play':'book')+button+'</a>'+
    (next?'<a href="#album" class="bookLink">'+ico('book')+'成長紀念冊</a>':'<a href="'+gradeURL(1)+'" class="bookLink">回到小一</a>')+'</div></div>'+
    '<div class="coverArt">'+(follow?FirstGrade.image('english',part,firstEnglish[part-2].alt):sceneImage(num))+'<span>'+(follow?'小一 · '+firstEnglish[part-2].role:fairStamps[num-1].grade+' · '+chapters[num-1].role)+'</span></div>';
  $('stampCount').textContent='已集章 '+count+' / 6';
  $('gradeCards').innerHTML=fairStamps.map(({grade,name,topic},i)=>{
    const s=progress[i];
    return '<a class="gradeCard tone'+(i+1)+'" href="'+gradeURL(i+1)+'"><div class="chapterArt">'+sceneImage(i+1)+
      '<b>'+grade+'</b>'+(s.earned?'<span aria-label="已集章">✓</span>':'')+'</div>'+
      '<h3>'+name+'</h3><small>'+topic+'</small><strong>'+(s.earned&&s.step===4?'重溫故事':gradeLabel(s))+' ›</strong></a>';
  }).join('');
}
let letterAudio;
function stopLetter(){letterAudio?.pause();letterAudio=null}
function albumPage(){
  if(location.hash!=='#album'){
    if(album.open)album.close();
    return;
  }
  const state=storyState();
  const rows=fairStamps.map((_,i)=>gradeProgress(i+1));
  const count=rows.filter(s=>s.earned).length;
  const all=count===6;
  const chosen=state.letter;
  const route=i=>hasScene(state,i)?chapters[i].routes[state.choices[i]]:null;
  const epilogue=route(5)?.echo||'你把手裡的紅氣球交給 Alex。';
  const finalCard=chosen===null?'<h3>留一句話給明年的新生。</h3>'+
    farewell.map((l,i)=>'<button class="letterChoice" data-letter="'+i+'"><b lang="en">'+l.text+'</b><span>'+l.zh+'</span></button>').join(''):
    '<div class="letter"><p>給第一天來的你</p><b lang="en">'+farewell[chosen].text+'</b><p>'+farewell[chosen].zh+'</p>'+
    '<button id="hearLetter">'+ico('speaker')+' 聽英文</button><button id="rewrite">換一句</button></div>'+
    '<p class="epilogue">'+farewell[chosen].reply+'</p><a class="next" href="../campus/?v=12">翻到下一頁 · 國一先修 ›</a>';
  album.innerHTML='<div class="reportHead"><h2 id="albumTitle">'+(all?'畢業紀念冊':'我的成長紀念冊')+'</h2><button aria-label="關閉" class="close">'+ico('close')+'</button></div>'+
    '<p class="bookCaption">'+(all?'六枚印章都在這裡了。':'已集章 '+count+' / 6　·　集滿六枚，打開畢業信。')+'</p>'+
    '<div class="memories">'+rows.map((s,i)=>{
      const c=chapters[i],r=route(i);
      return '<a class="memory tone'+(i+1)+(s.earned?'':' pending')+'" href="'+gradeURL(i+1)+'">'+sceneImage(i+1)+
        '<div><small>'+fairStamps[i].grade+' · '+c.role+'</small><b>'+(s.earned?(r?.reward||fairStamps[i].name):'去收集 ›')+'</b>'+
        (s.earned&&r?'<span>'+r.pick+'</span>':'')+'</div></a>';
    }).join('')+'</div>'+
    FirstGrade.shelf('english',firstRows())+
    (all?'<div class="farewell"><p>'+epilogue+'「等我長大，也能去接下一個人嗎？」</p>'+finalCard+'</div>':
      '<a class="next" href="'+gradeURL(rows.findIndex(s=>!s.earned)+1)+'">繼續收集 ›</a>');
  album.querySelector('.close').onclick=()=>album.close();
  if(!album.open)album.showModal();
}
album.onclose=()=>{
  stopLetter();
  if(location.hash==='#album')history.replaceState(null,'',location.pathname+location.search);
};
album.onclick=e=>{
  const b=e.target.closest('button');
  if(!b||b.classList.contains('close'))return;
  stopLetter();
  if(b.id==='hearLetter'){
    letterAudio=new Audio('../fair/voices/letter-'+storyState().letter+'.mp3');
    letterAudio.play().catch(()=>{b.textContent='重試播放'});
  }else if(b.dataset.letter!==undefined||b.id==='rewrite'){
    const state=storyState();
    state.letter=b.id==='rewrite'?null:Number(b.dataset.letter);
    if(!putLocal('fairStory',state)){b.textContent='無法儲存，請允許瀏覽器儲存進度。';return}
    albumPage();
    album.querySelector('.farewell').scrollIntoView({block:'nearest'});
  }
};
window.addEventListener('hashchange',albumPage);
window.addEventListener('pagehide',stopLetter);
function refreshHall(){
  // Read again on pageshow so returning from a lesson also refreshes a cached hall.
  for(const key of Object.keys(savedCampus))delete savedCampus[key];
  Object.assign(savedCampus,getLocal('campus'));
  const progress=fairStamps.map((_,i)=>gradeProgress(i+1));
  showStory(progress);
  albumPage();
  const market=getLocal('fruit');
  $('fruitStart').textContent=market.step?'繼續上課':market.done?'再玩一次':'去逛市集';
  $('fruitProgress').textContent=market.step?'已完成 '+market.step+' / 6 關':market.done?'已通關':'約 5 分鐘 · 6 關';
  const basics=doneCount();
  const cases=getLocal('cases');
  const solved=caseNames.filter((_,i)=>cases[i]?.done).length;
  const activeCases=Object.keys(cases).length;
  const activeBasic=Object.keys(savedCampus).length;
  $('basicStart').textContent=basics===6?'再練一次':activeBasic?'繼續複習':'認識校園';
  $('basicProgress').textContent=activeBasic?'已完成 '+basics+' / 6 站':'每站 6 題 · 6 站';
  $('campusStart').textContent=solved===6?'查看膠囊':activeCases?'繼續調查':'開始調查';
  $('campusProgress').textContent=activeCases?'已破案 '+solved+' / 6 案':'每案約 15 分鐘 · 6 案';
}
window.addEventListener('pageshow',refreshHall);
window.addEventListener('storage',refreshHall);
