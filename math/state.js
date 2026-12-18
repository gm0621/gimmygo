'use strict';
const asInt=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max?n:0;
const routeList=islands.flatMap(i=>i.routes);
const missions=routeList.map(r=>r.steps);
function readVoyage(raw={}){
  const steps=missions.map((m,i)=>asInt(raw.steps?.[i],m.length));
  const review=missions.map((m,i)=>asInt(raw.review?.[i],(1<<m.length)-1));
  const data={steps,review,paint:asInt(raw.paint,3),worn:[],last:asInt(raw.last,11),ending:raw.ending===true};
  data.worn=[0,1,2].map(slot=>{
    const i=raw.worn?.[slot];
    return Number.isInteger(i)&&i>=0&&i<6&&i%3===slot&&lit(data,i)?i:null;
  });
  if(totals(data).lamps<6)data.ending=false;
  return data;
}
const done=(data,r)=>data.steps[r]===missions[r].length;
const lit=(data,i)=>done(data,2*i)||done(data,2*i+1);
function totals(data){
  const lamps=islands.filter((_,i)=>lit(data,i)).length;
  const routes=missions.filter((_,i)=>done(data,i)).length;
  const xp=data.steps.reduce((sum,n)=>sum+n*10,0);
  const rank=Math.min(6,Math.floor(xp/80));
  return {lamps,routes,xp,rank,name:['初航學員','見習舵手','海圖師','守燈人','逐星船長','星港領航員','星鯨守護者'][rank]};
}
const mistakes=data=>data.review.flatMap((mask,r)=>missions[r].flatMap((_,i)=>i<data.steps[r]&&(mask&(1<<i))?[[r,i]]:[]));
function complete(data,r,index,assisted){
  const earned=index===data.steps[r];
  if(earned)data.steps[r]++;
  if(assisted)data.review[r]|=1<<index;
  else data.review[r]&=~(1<<index);
  return earned;
}
// Parse explicit decimal or simple fraction notation only. Compare equivalent fractions exactly.
function rational(value){
  const s=String(value).normalize('NFKC').trim().replace(/[−–]/g,'-').replace(/\s*\/\s*/g,'/');
  const f=s.match(/^([+-]?\d{1,10})\/(\d{1,10})$/);
  if(f)return +f[2]===0?null:[BigInt(f[1]),BigInt(f[2])];
  if(!/^[+-]?(?:\d{1,10}(?:\.\d{1,10})?|\.\d{1,10})$/.test(s))return null;
  return [BigInt(s.replace('.','')),10n**BigInt(s.split('.')[1]?.length||0)];
}
function matches(q,v){
  if(q.type==='number'){
    const a=rational(v),b=rational(q.answer);
    return !!(a&&b&&a[0]*b[1]===b[0]*a[1]);
  }
  if(q.type==='plane')return Array.isArray(v)&&q.answer.every((n,i)=>n===v[i]);
  return v===(q.type==='choice'?q.correct:q.answer);
}
