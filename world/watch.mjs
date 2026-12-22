import {lineEpisode} from './clock.mjs?v=52';

const rotate=(a,shape)=>`<g transform="rotate(${a})">${shape}</g>`;
const ring=(n,draw)=>Array.from({length:n},(_,i)=>rotate(i*360/n,draw(i))).join('');
function dial(bits,time,large){
  const [square,moon,flower,wings]=[...bits].map(Number);
  const ink='#292253',gold='#ffc554',face=moon?'#d5f8ff':'#fff1d2',rim=moon?'#3983bc':'#f07a52';
  const trim=wings?'<path fill="#fff9dc" d="M53 -6Q72 -26 88 -23Q88 -10 79 -5L86 -4Q85 10 71 11L77 14Q71 23 56 21Z"/>':
    '<path fill="#eb605b" d="M28 -46L57 -64L84 -41H65V-4H44V-42Z"/><path fill="#fff2ad" d="M53 -41H65V-16H53Z"/>';
  const decoration=flower?ring(8,()=>'<ellipse cy="-9" rx="6" ry="9" fill="#f67696"/>')+'<circle r="6" fill="#ffdf4c"/>':
    '<path fill="#ffda44" d="M0 -19L6 -6L20 -5L10 5L13 19L0 12L-13 19L-10 5L-20 -5L-6 -6Z"/>';
  const shape=square?'<rect x="-59" y="-59" width="118" height="118" rx="21"/>':'<circle r="62"/>';
  const numerals=Array.from({length:12},(_,i)=>`<text x="${Math.sin(i*Math.PI/6)*41}" y="${5-Math.cos(i*Math.PI/6)*41}">${i||12}</text>`).join('');
  return `<svg viewBox="-93 -91 186 165" aria-hidden="true" stroke="${ink}" stroke-width="${large?2:4}" stroke-linecap="round" stroke-linejoin="round">
    <circle cy="-73" r="13" fill="none" stroke="${gold}" stroke-width="7"/>
    <rect x="-11" y="-73" width="22" height="17" rx="4" fill="${gold}"/>${trim}<g transform="scale(-1 1)">${trim}</g>
    <g fill="${gold}">${shape}</g><g fill="${rim}" transform="scale(.93)">${shape}</g>
    <circle r="51" fill="${face}"/>
    <g stroke="${rim}">${ring(12,i=>`<path d="M0 -48v${large?2:i%3?5:9}"/>`)}</g>
    ${large?`<g text-anchor="middle" stroke="none" fill="${ink}" font-family="system-ui" font-size="12" font-weight="800">${numerals}</g>`:''}
    <g transform="translate(0 ${large?20:16}) scale(${large ? 0.48 : 1})" stroke-width="2">${decoration}</g>
    ${rotate(time/2,'<path d="M0 0V-24" stroke-width="6"/>')}
    ${rotate(time*6,'<path d="M0 0V-33" stroke="#be324b" stroke-width="3.3"/>')}
    <circle r="4" fill="${gold}"/></svg>`;
}
export const watchBadge=bits=>'<span class="watchBadge">'+dial(bits,610,false)+'</span>';
const words=['twelve','one','two','three','four','five','six','seven','eight','nine','ten','eleven'];
const activities=['一起聽海','到月台見','去雲上城畫畫','開始合奏','去花園澆水','出發觀星','來吃麵包'];
const timeLabel=t=>(Math.floor(t/60)||12)+':'+String(t%60).padStart(2,'0');
const wrap=t=>(t+720)%720;
export function meetings(bits,origin){
  const {memories}=lineEpisode(27,origin,bits);
  return memories.map(({title},i)=>{
    const code=parseInt(origin.slice(4*i,4*i+4),2);
    const hour=(code+3+i+Number(bits[i%4]))%12,minute=[0,0,30,30,15,45,15+30*(code%2)][i];
    const goal=hour*60+minute;
    const english=minute===0?words[hour]+" o’clock":minute===30?'half past '+words[hour]:
      minute===15?'a quarter past '+words[hour]:'a quarter to '+words[(hour+1)%12];
    return {title,goal,english,start:wrap(goal-[60,120,30,90,75,45,135][i])};
  });
}
function card(bits,task,i){
  return `<div class="watchHead">滴答的約定 <span>${i+1} / 7</span></div>
    <p>「${task.title}」邀你${activities[i]}！</p><strong lang="en">Let’s meet at ${task.english}.</strong>
    <p>請調到 <b>${timeLabel(task.goal)}</b></p>
    <div class="watchFace">${dial(bits,task.start,true)}</div>
    <output aria-live="polite">現在 ${timeLabel(task.start)}</output>
    <div class="watchTools"><button data-turn="-15">−15 分</button><button data-turn="15">＋15 分</button><button data-turn="60">＋1 小時</button></div>
    <p role="status">短針看小時，紅色長針看分鐘。</p>
    <button data-turn="check">對時看看</button>`;
}
export function workshop(bits,origin){
  const task=meetings(bits,origin)[0];
  return `<section class="watchGame" data-design="${bits}" data-history="${origin}" data-index="0" data-time="${task.start}">${card(bits,task,0)}</section>`;
}
export function bindWatch(page,chime){
  page.addEventListener('click',ev=>{
    const btn=ev.target.closest('[data-turn]'),game=btn?.closest('.watchGame');
    if(!game)return;
    const {design,history,index,time}=game.dataset,i=Number(index),t=Number(time);
    const tasks=meetings(design,history),task=tasks[i],cmd=btn.dataset.turn;
    const status=game.querySelector('[role=status]');
    if(cmd==='again'||cmd==='next'){
      const j=cmd==='again'?0:i+1;
      game.dataset.index=j;game.dataset.time=tasks[j].start;
      game.innerHTML=card(design,tasks[j],j);
      game.querySelector('[data-turn="15"]').focus({preventScroll:true});
      game.scrollIntoView({block:'nearest'});return;
    }
    if(cmd==='check'){
      if(t!==task.goal){
        const ahead=wrap(task.goal-t);
        status.textContent='再試一次！'+(ahead>360?'往回調 '+(720-ahead)+' 分鐘。':ahead>=60?'先按「＋1 小時」，再看分鐘。':'再往前調 '+ahead+' 分鐘。');
        return;
      }
      chime();
      const end=i===tasks.length-1;
      status.textContent=end?'七個約定都準時趕上了！滴答想問你，今天想跟誰玩五分鐘？':'答對了！'+timeLabel(t)+'，正好趕上了。';
      btn.dataset.turn=end?'again':'next';btn.textContent=end?'再玩一次':'下一個約定 ›';
      game.querySelector('.watchTools').hidden=true;
      return;
    }
    const now=wrap(t+Number(cmd));
    game.dataset.time=now;
    game.querySelector('.watchFace').innerHTML=dial(design,now,true);
    game.querySelector('output').textContent='現在 '+timeLabel(now);
    status.textContent='紅色長針走一大格是 5 分鐘。';
  });
}
