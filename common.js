'use strict';
const $ = id=>document.getElementById(id);
const englishHall=document.body.classList.contains('english');
const isMath=document.body.classList.contains('math');
const root='../';
const paths={
  badge:'<path d="m6.5 14.5-2 7L9 20l3 2 3-2 4.5 1.5-2-7"/><circle cx="12" cy="9" r="7.5" fill="white"/><path d="m9 9 2 2 4-4"/>',
  play:'<path d="M6 4.7q0-2 2-1l12 7q2 1.3 0 2.6l-12 7q-2 1-2-1Z" fill="currentColor" stroke="none"/>',
  clock:'<circle cx="12" cy="12" r="9.3"/><path d="M12 6.4V12l3.6 2.2"/>',
  map:'<path d="m2.4 5 6.4-2.5 6.5 2.6 6.3-2.6v16l-6.3 2.8-6.5-2.9-6.4 2.9Zm6.4-2.5v16m6.5-13.4v16"/>',
  sprout:'<path d="M4 21h16m-8 0v-6c1-8 4-11 10-11 0 7-3 10-10 10m-1 2C5 16 2 13 2 8c6 0 9 3 9 8Z"/>',
  cap:'<path d="m1.5 9 10.5-5 10.5 5L12 14ZM5 11v5q7 6 14 0v-5m3.5-2v7"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  chart:'<rect x="3" y="12" width="4" height="9" rx="1.4"/><rect x="10" y="3" width="4" height="18" rx="1.4"/><rect x="17" y="8" width="4" height="13" rx="1.4"/>',
  home:'<path d="m3 10 9-7 9 7v10q0 1-2 1h-5v-7h-4v7H5q-2 0-2-2Z"/>',
  check:'<path d="m4 12 5.4 5.5L20 6.3" stroke-width="3.2"/>',
  restart:'<path d="M4 10a8.4 8.4 0 1 1 .8 6M4 4v6h6"/>',
  speaker:'<path d="M2 9h4l6-5v16l-6-5H2z" fill="currentColor"/><path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  hint:'<path d="M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4Zm1 4h4"/>',
  mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4m-3 0h6"/>',
  stop:'<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
  book:'<path d="M12 6C9 4 6 4 2 5v14q5-2 10 1 5-3 10-1V5q-6-1.5-10 1v14"/>',
  listen:'<path d="M3 16v-4a9 9 0 1 1 18 0v4"/><rect x="3" y="12" width="5" height="9" rx="2"/><rect x="16" y="12" width="5" height="9" rx="2"/>',
  pencil:'<path d="m3 21 5-1L21 7q1-1-1-3t-3-1L4 16ZM14 6l4 4"/>',
  pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>'
};
const ico=k=>'<svg aria-hidden="true" class="icon" viewBox="0 0 24 24">'+paths[k]+'</svg>';
const stationNames=['認識新同學','看懂新課表','問路找教室','聊聊放學生活','聽懂校園廣播','回覆社團邀請'];
const caseNames=['這是誰的背包？','被改過的課表','地圖上的空白格','今天誰能上場？','消失的十分鐘','最後一張入場券'];
function getLocal(key){
  try{
    const raw=JSON.parse((globalThis.GimmyStore||localStorage).getItem('buddy1.'+key));
    if(!raw||typeof raw!=='object')return {};
    const isStep=n=>Number.isInteger(n)&&n>=0&&n<=6;
    if(key==='fruit')return {step:isStep(raw.step)?raw.step:0,done:raw.done===true};
    if(key==='campus'||key==='cases'){
      const max=key==='cases'?8:6;
      const out={};
      for(let n=0;n<6;n++){
        const x=raw[n];
        if(!x||!Number.isInteger(x.step)||x.step<0||x.step>max)continue;
        const list=(k,limit=max===8?6:5)=>Array.isArray(x[k])?[...new Set(x[k].filter(i=>Number.isInteger(i)&&i>=0&&i<limit))]:[];
        out[n]={step:x.step,done:x.done===true,review:list('review'),first:list('first'),assisted:list('assisted')};
        if(key==='cases')out[n].pairs=list('pairs',10);
      }
      return out;
    }
    return raw;
  }catch{return {}}
}
function putLocal(key,data){
  try{(globalThis.GimmyStore||localStorage).setItem('buddy1.'+key,JSON.stringify(data));return true}catch{return false}
}
const savedCampus=isMath?{}:getLocal('campus');
const doneCount=()=>stationNames.filter((name,i)=>savedCampus[i]?.done).length;
const night=isMath||document.body.classList.contains('quest');
const logoFile=night?'wordmark-night':'wordmark';
const backToHall=!isMath&&!englishHall;
const backLink=backToHall?'../english/?v=20':'../?v=20';
const subjectName=isMath?'Math':'English';
const brandLink='<a class="brand" href="../?v=20" aria-label="GimmyGo 吉米果首頁"><img src="../brand/'+logoFile+'.svg" alt="GimmyGo"><span>'+subjectName+'</span></a>';
$('nav').innerHTML=brandLink+'<nav><a class="navlink" href="'+backLink+'">'+ico(backToHall?'book':'home')+(backToHall?'英文館':'首頁')+'</a>'+
  '<button class="navlink" id="report" aria-label="學習紀錄">'+ico('chart')+'學習紀錄</button></nav>';
document.querySelectorAll('[data-ico]').forEach(el=>el.outerHTML=ico(el.dataset.ico));
const stats=document.createElement('dialog');
stats.setAttribute('aria-labelledby','reportTitle');
document.body.append(stats);
function mathReport(){
  const math=readVoyage(getLocal('math'));
  const pending=mistakes(math);
  const mathStatus=i=>{
    const n=math.steps[2*i]+math.steps[2*i+1];
    const review=pending.filter(([route])=>Math.floor(route/2)===i).length;
    return n?(lit(math,i)?'★ ':'')+n+' / 8 題'+(review?' · 複習 '+review+' 題':''):'尚未開始';
  };
  return (typeof summerReport==='function'?summerReport():'')+'<div class="summary">星鯨回航計畫 · 已點亮 '+totals(math).lamps+' / 6 座</div>'+
    islands.map(({name},i)=>'<a class="reportLine" href="'+root+'math/?v=15#tower-'+(i+1)+'"><b>'+name+'</b><span>'+mathStatus(i)+'</span></a>').join('');
}
function englishReport(){
  const market=getLocal('fruit');
  const cases=getLocal('cases');
  const count=caseNames.filter((_,i)=>cases[i]?.done).length;
  return '<a href="../fruit/?v=10" class="summary"><b>水果市集</b><span>'+(market.done?'已通關':market.step?'已完成 '+market.step+' / 6 關':'還沒開始')+'</span></a>'+
    '<div class="summary"><b>時間膠囊之謎</b><span>已完成 '+count+' / 6 站</span></div>'+
    caseNames.map((name,i)=>{
      const s=cases[i],status=s?.done?(s.review.length?'可再練 '+s.review.length+' 題':'已破案'):s?'已完成 '+s.step+' / 8 步':'尚未開始';
      return '<a class="reportLine" href="'+root+'campus/?v=10#'+(i+1)+'"><b>'+name+'</b><span>'+status+'</span></a>';
    }).join('')+
    '<details><summary class="summary" style="cursor:pointer">基礎複習 · 已完成 '+doneCount()+' / 6 站 ▾</summary>'+
    stationNames.map((name,i)=>{
      const s=savedCampus[i];
      let status='尚未開始';
      if(s?.done)status=s.review?.length?'可再練 '+s.review.length+' 題':'已過關';
      else if(s?.step)status='已完成 '+s.step+' / 6 題';
      return '<a class="reportLine" href="'+root+'campus/basic.html?v=10#'+(i+1)+'"><b>'+name+'</b><span>'+status+'</span></a>';
    }).join('')+'</details>';
}
$('report').onclick=()=>{
  document.dispatchEvent(new Event('report-open'));
  stats.innerHTML='<div class="reportHead"><h2 id="reportTitle">'+(isMath?'數學':'英文')+'學習紀錄</h2><button aria-label="關閉" class="close">'+ico('close')+'</button></div>'+
    (isMath?mathReport():(typeof fairReport==='function'?fairReport():'')+englishReport())+
    '<p>答錯或看過提示的題目可以再練。訪客進度留在本機，配對後可跨裝置學習。</p>';
  stats.querySelector('.close').onclick=()=>stats.close();
  stats.showModal();
};
stats.onclick=e=>{
  const station=e.target.closest('.reportLine');
  if(station){
    stats.close();
    if(station.pathname===location.pathname){
      e.preventDefault();
      const hash=station.hash;
      if(location.hash===hash)window.dispatchEvent(new Event('hashchange'));
      else location.hash=hash;
    }
  } else if(e.target===stats) {
    const box=stats.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)stats.close();
  }
};
