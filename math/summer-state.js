'use strict';
function summerDone(s,g){return s.steps[2*g]===4||s.steps[2*g+1]===4}
function summerCount(s){return summerChapters.filter((_,i)=>summerDone(s,i)).length}
function summerReview(s){return s.review.flatMap((mask,k)=>[0,1,2,3].filter(j=>mask&(1<<j)).map(j=>[k,j]))}
function summerFirstRows(s){
  return [0,6,7,8].map(g=>({
    earned:summerDone(s,g),started:!!(s.steps[2*g]||s.steps[2*g+1]),
    step:Math.max(s.steps[2*g],s.steps[2*g+1]),review:s.review[2*g]||s.review[2*g+1]
  }));
}
function readSummer(raw={}){
  const list=fn=>Array.from({length:18},(_,i)=>fn(i));
  const steps=list(i=>asInt(raw.steps?.[i],4));
  const s={steps,last:asInt(raw.last,17),worn:[],end:0,
    review:list(i=>asInt(raw.review?.[i],15)&((1<<steps[i])-1)),
    helped:list(i=>asInt(raw.helped?.[i],15)&(1<<steps[i])),
    choices:Array.from({length:9},(_,g)=>asInt(raw.choices?.[g],1))};
  s.worn=[0,1,2].map(slot=>{
    const i=raw.worn?.[slot];
    return Number.isInteger(i)&&i>=0&&i<6&&i%3===slot&&summerDone(s,i)?i:null;
  });
  for(let i=0;i<9;i++)if(steps[2*i+s.choices[i]]!==4)s.choices[i]=steps[2*i+1]===4?1:0;
  if(summerCount(s)===6)s.end=asInt(raw.end,2);
  return s;
}
function summerNext(s){
  const pending=k=>k<12&&s.steps[k]>0&&s.steps[k]<4&&!summerDone(s,k>>1);
  if(pending(s.last))return s.last>>1;
  const active=s.steps.findIndex((_,i)=>pending(i));
  return active<0?summerChapters.findIndex((_,g)=>!summerDone(s,g)):active>>1;
}
function summerPass(s,k,i,helped){
  const g=k>>1,first=!summerDone(s,g);
  if(i>s.steps[k])return;
  if(i===s.steps[k]){
    s.steps[k]++;
    s.last=k;
    if(s.steps[k]===4){
      s.choices[g]=k%2;
      if(first&&g<6)s.worn[g%3]=g;
    }
  }
  if(helped||s.helped[k]&(1<<i))s.review[k]|=1<<i;
  else s.review[k]&=~(1<<i);
  s.helped[k]&=~(1<<i);
}
function summerMatch(q,v){
  if(q.kind==='number')return matches({type:'number',answer:String(q.answer)},String(v));
  if(q.kind==='matchShell')return v.length===10&&v.every((on,i)=>on===(i<q.answer));
  if(['teams','stars','lamps','school'].includes(q.kind))return v.filter(Boolean).length+(q.kind==='school'?10:0)===q.answer;
  if(Array.isArray(q.answer))return Array.isArray(v)&&v.length===q.answer.length&&q.answer.every((x,i)=>x===v[i]);
  return q.answer===v;
}
function summerReport(){
  const s=readSummer(getLocal('summers')),pending=summerReview(s);
  return (typeof FirstGrade==='undefined'?'':FirstGrade.report('math',summerFirstRows(s)))+'<details open><summary class="summary" style="cursor:pointer">六個夏天 · 收集 '+summerCount(s)+' / 6 個音符 ▾</summary>'+
    summerChapters.map((c,g)=>{
      const count=s.steps[2*g]+s.steps[2*g+1],rev=pending.filter(([k])=>(k>>1)===g).length;
      return '<a class="reportLine" href="../math/?v=14#summer-'+(g+1)+'"><b>'+c.grade+' · '+c.title+'</b><span>'+(summerDone(s,g)?'♪ ':'')+(count?count+' / 8 題':'未開始')+(rev?' · 複習 '+rev:'')+'</span></a>';
    }).join('')+'</details>';
}
