// Inside the existing learner/subject partition. No questions, answers, audio
// or chat text. A token is a unique turn, its outcome and an optional first
// transfer attempt after instruction. Tails are bounded even after sync.
export const memoryKey=subject=>'gimmygo.learning.'+subject+'.v1';
export const methods={v:'圖卡拆解',s:'一步一步',e:'例題示範'};
export const levels={warm:'暖身',steady:'練習',up:'挑戰'};
const topicId=/^[sbrdx][a-zA-Z0-9._-]{1,68}$/;
const token=/^([a-z0-9]{13})\.([whca])([vse][01])?$/;
const limit=10;
const clean=s=>String(s??'').replace(/[<>]/g,'').trim().slice(0,36);
const decode=s=>typeof s==='string'&&token.exec(s);
function combine(a,b){
  const turns=new Map();
  for(const src of [a,b])for(const s of Array.isArray(src)?src:[]){
    const t=decode(s);
    if(!t)continue;
    const [,id,outcome,check]=t;
    const prev=turns.get(id);
    const state=prev&&'whca'.indexOf(prev[2])<'whca'.indexOf(outcome)?prev[2]:outcome;
    turns.set(id,[null,id,state,check||prev?.[3]||'']);
  }
  return [...turns.keys()].sort().slice(-limit).map(k=>k+'.'+turns.get(k).slice(2).join(''));
}
export function mergeMemory(local,cloud){
  const result={};
  for(const src of [cloud,local]){
    for(const [k,v] of Object.entries(src||{})){
      if(!topicId.test(k)||!Number.isInteger(v?.grade)||v.grade<1||v.grade>7||typeof v.title!=='string')continue;
      const trail=combine(result[k]?.trail,v.trail);
      if(trail.length)result[k]={title:clean(v.title),grade:v.grade,trail};
    }
  }
  return result;
}
// The first eight base-36 digits are the turn's start in milliseconds.
// Expose no random turn IDs to reports.
export function observations(row){
  return combine([],row?.trail).map(s=>{
    const [,id,outcome,check]=decode(s);
    return {time:parseInt(id.slice(0,8),36),outcome,check};
  });
}
export function analyze(row){
  const turns=combine([],row?.trail).map(decode);
  const outcomes=turns.map(t=>t[2]),n=turns.length;
  const checks=turns.map(t=>t[3]).filter(Boolean);
  const scores=Object.keys(methods).map(key=>{
    const wins=checks.filter(x=>x===key+'1').length,tries=checks.filter(x=>x[0]===key).length;
    return {key,wins,tries,score:(wins+1)/(tries+2)};
  }).sort((a,b)=>b.score-a.score||b.wins-a.wins||
    checks.lastIndexOf(b.key+'1')-checks.lastIndexOf(a.key+'1'));
  // A missed check is evidence to try a different approach. One success is
  // a lead, not a permanent label. New observations displace older ones.
  const last=checks.at(-1);
  const best=last?.endsWith('0')&&scores[0].key===last[0]?scores[1]:scores[0];
  const recent=outcomes.slice(-3);
  const missed=outcomes.filter(x=>x==='w').length;
  const assisted=outcomes.filter(x=>x==='h'||x==='a').length;
  const correct=n-missed-assisted;
  const strong=recent.slice(-2).join('')==='cc';
  const caughtUp=outcomes.at(-1)==='a'&&turns.at(-1)?.[3]?.endsWith('1');
  const level=strong?'up':n&&outcomes.at(-1)!=='c'&&!caughtUp?'warm':'steady';
  return {n,missed,assisted,correct,level,method:best.key,best,scores,
    last:turns.at(-1)?.[1],often:recent.filter(x=>x==='w').length>=2};
}
export function memoryRows(data){
  return Object.entries(mergeMemory(data?.tutorMemory,{})).map(([id,r])=>({
    id,title:r.title,grade:r.grade,...analyze(r)
  })).sort((a,b)=>Number(b.level==='warm')-Number(a.level==='warm')||
    Number(b.often)-Number(a.often)||b.last.localeCompare(a.last));
}
export function recommendation(state){
  const {level,method,best}=state;
  const name=methods[method];
  if(level==='up')return '連續兩題自己答對，來試試進階題！';
  if(best.wins)return '「'+name+'」幫過你，再試一題！';
  if(state.scores.some(s=>s.tries))return '換個方式吧！今天用「'+name+'」陪你想。';
  return level==='warm'?'先用「'+name+'」暖身，再試原題。':'來試試今天的新題目。';
}
export function readLearning(store,subject){
  try{
    if(!store||store.same?.()===false)return;
    const value=JSON.parse(store.getItem(memoryKey(subject))||'{}');
    if(value&&typeof value==='object'&&!Array.isArray(value))return value;
  }catch{}
}
export function turnMemory(store,context,now=Date.now,random=Math.random){
  const {subject,grade,topic,skill}=context;
  if(!store||!['english','math'].includes(subject)||!topicId.test(skill)||!(grade>=1&&grade<=7))return;
  const snapshot=()=>analyze(readLearning(store,subject)?.tutorMemory?.[skill]);
  const id=now().toString(36).padStart(8,'0')+Math.floor(random()*36**5).toString(36).padStart(5,'0');
  let outcome='',proof='',closed=false,coached=false;
  function save(){
    const data=readLearning(store,subject);
    if(!data)return false;
    const row={title:clean(topic),grade,trail:[id+'.'+(outcome||'a')+proof]};
    data.tutorMemory=mergeMemory({[skill]:row},data.tutorMemory);
    try{store.setItem(memoryKey(subject),JSON.stringify(data));return true}catch{return false}
  }
  return {
    snapshot,
    help(wrong){
      if(closed||outcome==='w'||(!wrong&&outcome))return;
      outcome=wrong?'w':'h';return save();
    },
    taught(){coached=true},
    check(method,correct){
      if(closed||proof||!Object.hasOwn(methods,method))return;
      coached=true;proof=method+(correct?'1':'0');return save();
    },
    win(){
      if(closed)return;
      closed=true;
      if(!outcome){outcome=coached?'a':'c';return save()}
    }
  };
}
