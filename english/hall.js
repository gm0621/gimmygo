'use strict';
function refreshHall(){
  // Read again on pageshow so returning from a lesson also refreshes a cached hall.
  for(const key of Object.keys(savedCampus))delete savedCampus[key];
  Object.assign(savedCampus,getLocal('campus'));
  const progress=fairStamps.map((_,i)=>gradeProgress(i+1));
  $('stampCount').textContent='已集章 '+progress.filter(s=>s.earned).length+' / 6';
  $('gradeCards').innerHTML=fairStamps.map(({grade,art,name,topic},i)=>{
    const s=progress[i];
    return '<a class="gradeCard tone'+(i+1)+'" href="'+gradeURL(i+1)+'">'+
      '<div class="poster">'+fairArt(art)+'<b>'+grade+'</b>'+(s.earned?'<span aria-label="已集章">✓</span>':'')+'</div>'+
      '<h3>'+name+'</h3><small>'+topic+'</small><strong>'+gradeLabel(s)+' ›</strong></a>';
  }).join('');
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
