'use strict';
const fairStamps=[
  {grade:'小一',name:'飛走的氣球',topic:'聽顏色',art:'balloon'},
  {grade:'小二',name:'動物大遊行',topic:'說喜好',art:'cat'},
  {grade:'小三',name:'蛋糕訂單',topic:'問數量',art:'cake'},
  {grade:'小四',name:'魔術師的背包',topic:'找方位',art:'tent'},
  {grade:'小五',name:'誰改了節目表',topic:'讀時間表',art:'clock'},
  {grade:'小六',name:'雨夜的星星燈',topic:'聽讀推理',art:'star'}
];
function fairKey(n,part=1){return 'fairEnglish'+n+(part===1?'':'-'+part)}
function firstRows(n=1){return [1,2,3,4].map(p=>gradeProgress(n,p))}
function englishYears(){return fairStamps.map((_,i)=>firstRows(i+1))}
function gradeProgress(n,part=1){
  const raw=getLocal(fairKey(n,part));
  const step=Number.isInteger(raw.step)&&raw.step>=0&&raw.step<=4?raw.step:0;
  const mask=value=>Number.isInteger(value)&&value>=0&&value<16?value:0;
  const choice=[0,1].includes(raw.choice)?raw.choice:null;
  return {choice,started:raw.started===true||step>0,step,earned:raw.earned===true||step===4,
    assisted:mask(raw.assisted),review:mask(raw.review)&((1<<step)-1)};
}
function gradeLabel(s){
  if(s.step===4)return s.review?'再練習':'已集章';
  if(s.started)return '繼續第 '+(s.step+1)+' 關';
  return s.earned?'再玩一次':'開始';
}
function gradeURL(n,part=1){return '../english/grade.html?v=76#'+n+(part===1?'':'-'+part)}
function fairReport(){
  const total=fairStamps.filter((_,i)=>gradeProgress(i+1).earned).length;
  return (typeof FirstGrade==='undefined'?'':englishYears().map((rows,i)=>FirstGrade.report('english',rows,i+1)).join(''))+'<details open><summary class="summary" style="cursor:pointer">英文園遊會 · 已集章 '+total+' / 6 ▾</summary>'+
    fairStamps.map(({grade,name},i)=>'<a class="reportLine" href="'+gradeURL(i+1)+'"><b>'+grade+'　'+name+'</b><span>'+gradeLabel(gradeProgress(i+1))+'</span></a>').join('')+'</details>';
}
