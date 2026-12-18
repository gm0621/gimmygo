'use strict';
const saved=getLocal('cases');
const count=()=>mysteries.filter((_,i)=>saved[i]?.done).length;
// Each bit is one solved lead. Experience is derived, never incremented on a replay.
const species=['赤狐','夜貓','小鴞'];
const coats=['海洋藍','松石綠','莓果紅','南瓜橘'];
const gear=['格紋獵帽','實驗護鏡','蝴蝶領結','閃電頭帶','星光墨鏡','彩虹圍巾'];
const scenes=['晴空校園','夕陽天台','星夜觀測站','極光山谷'];
const sceneCases=[0,1,3,6];
const ranks=['見習偵探','線索獵人','校園探員','解謎高手','推理專家','首席探長','膠囊守護者','傳奇偵探'];
const valid=(v,len)=>Number.isInteger(v)&&v>=0&&v<len;
const available=i=>!!(agent.solved[i]||saved[i]?.done);
function loadAgent(raw){
  const solved=gear.map((_,i)=>valid(raw.solved?.[i],4)?raw.solved[i]:0);
  const active=solved.map((mask,i)=>{
    const v=raw.active?.[i];
    return valid(v,2)&&(mask&(1<<v))?v:null;
  });
  const worn=[0,1,2].map(slot=>{
    const v=raw.worn?.[slot];
    return valid(v,gear.length)&&v%3===slot&&(solved[v]||saved[v]?.done)?v:null;
  });
  return {solved,active,worn,animal:valid(raw.animal,species.length)?raw.animal:0,
    coat:valid(raw.coat,coats.length)?raw.coat:0,
    scene:valid(raw.scene,scenes.length)&&sceneCases[raw.scene]<=count()?raw.scene:0};
}
const agent=loadAgent(getLocal('detective'));
function keepAgent(){
  canSave=putLocal('detective',agent);
  if(!canSave&&$('warn'))$('warn').textContent='目前無法儲存偵探進度，關閉分頁後會重設。';
}
const collected=i=>agent.solved[i]===3?2:agent.solved[i]?1:0;
const leads=()=>gear.reduce((sum,_,i)=>sum+collected(i),0);
function growth(){
  const xp=gear.reduce((sum,_,i)=>sum+(saved[i]?.done?80:(saved[i]?.step||0)*10),leads()*20);
  const level=Math.floor(xp/100);
  return {xp,level:level+1,title:ranks[level],left:level===7?0:100-xp%100};
}
function solveLead(i,n){
  const fresh=!(agent.solved[i]&(1<<n));
  agent.solved[i]|=1<<n;
  agent.active[i]=n;
  keepAgent();
  return fresh;
}
function equip(i){
  if(!available(i))return;
  const slot=i%3;
  agent.worn[slot]=agent.worn[slot]===i?null:i;
  keepAgent();
}
function currentLead(i){
  return storyPaths[i][agent.active[i]];
}
function caseFile(i){
  const c=mysteries[i],path=currentLead(i);
  return path?{...c,proof:path.proof,note:path.note||c.note}:c;
}
function epilogue(){
  const countA=agent.active.filter(n=>n===0).length;
  const countB=agent.active.filter(n=>n===1).length;
  if(leads()===12)return ['隱藏結局 · 第七位偵探','十二張線索卡拼成一面小鏡子。鏡子裡是你！學長姐留的最後一句話是「下一件校園謎案，就由你來設計。」'];
  if(countA>countB)return ['物證結局 · 隱形地圖','你把找到的物證一件件擺上窗台，影子竟然拼出學校的輪廓。校門旁有一個小小的星號，是下一個故事的起點。'];
  if(countB>countA)return ['證人結局 · 午夜電台','按下膠囊裡的播放鍵，熟悉的聲音接力唸出你的偵探代號。原來大家瞞著你，一起錄了一段破案特輯！'];
  return ['平衡結局 · 兩把鑰匙','你把紙條上的符號和錄音裡的節奏對在一起。喀噠！底層暗格打開了，裡面是偵探社交給下一屆的鑰匙。'];
}
