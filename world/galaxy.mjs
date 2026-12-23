import {galaxies} from './galaxy-stories.mjs?v=67';
import {starKey,galaxyStep} from './partners.mjs?v=67';

export const floors=['星語雷達','雙環引擎','折光護盾','星心密語'];
export const shades=[['red','紅','#ff667d'],['blue','藍','#55bfff'],['yellow','黃','#ffda55']];
export const shapes=[['star','星星'],['heart','愛心'],['moon','月亮']];
function shuffle(list,seed){
  list=list.slice();
  for(let i=list.length-1;i>0;i--){
    seed=seed*48271%2147483647;
    const j=seed%(i+1);
    [list[i],list[j]]=[list[j],list[i]];
  }
  return list;
}
function radar(seed,band){
  const deck=shuffle(Array.from({length:9},(_,id)=>({color:id%3,shape:Math.floor(id/3)})),seed);
  const signals=[0,1].map(i=>{
    const color=(seed+i)%3,shape=(Math.floor(seed/3)+2*i)%3;
    const [c,cn]=shades[color],[s,sn]=shapes[shape];
    const [x,y]=[1,2].map(d=>shades[(color+d)%3]);
    const text=[c+' '+s,'Find the '+c+' '+s+'.','Choose the '+s+' that is neither '+x[0]+' nor '+y[0]+'.'][band];
    const tip=band===2?'neither … nor … 表示兩個都不要。找出不是'+x[1]+'色也不是'+y[1]+'色的'+sn+'。':c+' 是'+cn+'色，'+s+' 是'+sn+'。';
    return {color,shape,text,tip,answer:deck.findIndex(d=>d.color===color&&d.shape===shape)};
  });
  return {deck,signals};
}
function dial(seed,grade,side){
  // Both rotations start away from the correct value.
  const a=3+seed%6,b=2+Math.floor(seed/3)%5;
  const factor=2+seed%3,perimeter=(a+b)*2,rate=[25,50,75][seed%3];
  const [prompt,answer,hint]=[
    [a+' ＋ '+b,a+b,'從 '+a+' 開始，往前數 '+b+' 格。'],
    [(20+a)+' − '+(10+b),10+a-b,'先減 10，再減 '+b+'。'],
    [a+' × '+b,a*b,'把 '+b+' 個 '+a+' 加起來。'],
    ['長 '+a+'、寬 '+b+' 的長方形周長',perimeter,'把長和寬加起來，再乘 2。'],
    [(factor*a/10).toFixed(1)+' × '+b,factor*a*b/10,'先用 '+factor*a+' 乘 '+b+'，再把小數點往左移一位。'],
    [4*a+' 的 '+rate+'%',4*a*rate/100,'先除以 4 得到 25%，再乘 '+rate/25+'。']
  ][grade-1];
  const slot=1+(seed+side)%3;
  const values=[0,1,2,3].map(i=>+(answer+(i-slot)*(grade===5?.1:1)).toFixed(1));
  return {prompt,answer,hint,values};
}
// Four mirrors carry the beam from the left bank through three distinct
// rows. Simulate actual reflections so a wrong turn is visible on the board.
function optics(seed){
  const [r,s,t]=shuffle([0,1,2,3],seed);
  const a=seed%2,b=2+Math.floor(seed/2)%2;
  const mirrors=[[a,r],[a,s],[b,s],[b,t]];
  const answer=[s>r,s>r,t>s,t>s];
  const start=answer.map((v,i)=>i===seed%4?v:!v);
  return {r,t,mirrors,start,answer};
}
export function shine(field,angles,reverse=false){
  let x=reverse?4:-1,y=reverse?field.t:field.r,dx=reverse?-1:1,dy=0;
  const points=[[x+dx*.35,y]],hits=[],seen=new Set();
  while(true){
    x+=dx;y+=dy;
    if(x<0||y<0||x>3||y>3){
      points.push([x-dx*.4,y-dy*.4]);break;
    }
    const state=[x,y,dx,dy].join();
    if(seen.has(state))break;
    seen.add(state);
    const n=field.mirrors.findIndex(([u,v])=>u===x&&v===y);
    if(n===-1)continue;
    hits.push(n);points.push([x,y]);
    [dx,dy]=angles[n]?[dy,dx]:[-dy,-dx];
  }
  const next=hits.find(i=>angles[i]!==field.answer[i])??-1;
  const reached=reverse?x===-1&&y===field.r:x===4&&y===field.t;
  return {points,hits,next,lit:reached&&new Set(hits).size===4};
}
export function mission(key,grade){
  if(!galaxies.has(key)||!Number.isInteger(grade)||grade<1||grade>6)return null;
  const story=galaxies.get(key),seed=story.index*17+grade*53,band=Math.floor((grade-1)/2);
  const [text,translation]=story.messages.slice(2*band),words=text.slice(0,-1).split(' ');
  const cards=shuffle(words,seed);
  if(cards.every((w,i)=>w===words[i]))cards.push(cards.shift());
  return {key,grade,radar:radar(seed,band),rings:[dial(seed,grade,0),dial(seed+7,grade,1)],
    field:optics(seed),message:{words,cards,text,translation}};
}
export function solved(q,step,data){
  if(!q||!data||data.cast!==true)return false;
  const match=(arr,n,valid)=>Array.isArray(arr)&&arr.length===n&&Array.from(arr).every(valid);
  if(step===0)return match(data.picks,2,(v,i)=>v===q.radar.signals[i].answer);
  if(step===1)return match(data.slots,2,(v,i)=>Number.isInteger(v)&&q.rings[i].values[v]===q.rings[i].answer);
  if(step===2)return match(data.angles,4,v=>typeof v==='boolean')&&shine(q.field,data.angles).lit;
  if(step===3)return match(data.words,q.message.words.length,(v,i)=>v===q.message.words[i]);
  return false;
}
// Check the selection again inside the storage transaction. A trial or a
// replay can never advance a live run, even if the child switches teams.
export function recordFloor(log,run){
  const {key,grade,mode,selection,step,data}=run;
  if(mode!=='play'||log.partner!==selection||starKey(log)!==key||galaxyStep(log,key)!==step||
     !solved(mission(key,grade),step,data))return false;
  ((log.starPairs??={})[key]??={}).galaxy={step:step+1};
  return true;
}
