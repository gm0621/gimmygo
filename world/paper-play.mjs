import {storyPages} from './paper.mjs?v=53';
import {dragonBadge} from './fold.mjs?v=53';
export {dragonBadge};
const turns={left:[-1,'左','←'],up:[-5,'上','↑'],down:[5,'下','↓'],right:[1,'右','→']};
const names=['海上郵局','明天號','雲上城','月光劇場','四季花園','星圖島','日出麵包店','鐘錶店'];
const book='<svg aria-hidden="true" viewBox="0 0 60 60"><g stroke="#553162" stroke-width="3" stroke-linejoin="round"><path fill="#ffa043" d="M4 16H56V49H4Z"/><path fill="#fff8c6" d="M30 17Q20 8 8 11V42Q19 39 30 47Q41 39 52 42V11Q40 8 30 17ZM30 17V47"/><path d="M14 22L24 24M14 30L24 32M36 24L46 22M36 32L46 30" stroke="#c2685a" stroke-linecap="round"/></g></svg>';
// Two directions and two distances give 16 different destinations per earlier album.
export function trips(bits,origin){
  return storyPages(origin).map(({title},i)=>{
    const id=parseInt(origin.slice(4*i,4*i+4),2)^parseInt(bits,2)^((i*7+1)%16);
    const legs=[{dir:id&2?'left':'right',n:1+(id&1)},{dir:id&8?'up':'down',n:1+((id>>2)&1)}];
    if(i%2)legs.reverse();
    const steps=legs.flatMap(({dir,n})=>Array(n).fill(dir));
    const cells=[12];
    for(const dir of steps)cells.push(cells.at(-1)+turns[dir][0]);
    return {title,legs,steps,cells};
  });
}
const actions=Object.entries(turns).map(([dir,[,name,arrow]])=>`<button data-fly="${dir}" aria-label="往${name}一格">${arrow}<small>${name}</small></button>`).join('');
function board(bits,trip,i){
  return `<div class="paperOrder"><b>翻翻送書去</b><span>${i+1} / 8</span></div>
    <p>送《${trip.title}》到${names[i]}</p>
    <div class="paperLegs" lang="en">${trip.legs.map(({dir,n},j)=>`<span class="${j?'':'moving'}">Go ${dir} ${n} ${n===1?'step':'steps'}</span>`).join('<i>→</i>')}</div>
    <div class="paperMap" aria-hidden="true">${Array.from({length:25},(_,j)=>'<div>'+(j===trip.cells.at(-1)?book:'')+'</div>').join('')}${dragonBadge(bits)}</div>
    <div class="paperPad">${actions}</div>
    <p role="status">每按一次走一格。先走黃色這一段！</p><button data-fly="help">看方向提示</button>`;
}
export function delivery(bits,origin){
  return `<section class="paperGame" tabindex="0" aria-label="翻翻送書去，可以使用方向鍵" data-dragon="${bits}" data-source="${origin}">${board(bits,trips(bits,origin)[0],0)}</section>`;
}
function showStep(section,trip,n){
  const loc=trip.cells[n],done=n===trip.steps.length;
  section.dataset.step=n;
  const piece=section.querySelector('.paperMap .paperBadge');
  piece.style.transform=`translate(${(loc%5-2)*100}%,${(Math.floor(loc/5)-2)*100}%)`;
  const slots=section.querySelectorAll('.paperMap div');
  slots.forEach((slot,j)=>slot.classList.toggle('visited',trip.cells.slice(0,n).includes(j)));
  section.querySelectorAll('.paperLegs span').forEach((s,i)=>{
    const active=n>=trip.legs[0].n?1:0;
    s.className=done||i<active?'sent':i===active?'moving':'';
  });
  if(n&&!done){
    const next=trip.steps[n],again=next===trip.steps[n-1];
    section.querySelector('[role=status]').textContent=again?'方向對了！再走 1 格。':'第一段完成！接著往 '+next+' 走 '+trip.legs[1].n+' 格。';
  }
}
export function bindDragon(page,chime){
  const states=new WeakMap();
  page.addEventListener('keydown',ev=>{
    const game=ev.target.closest('.paperGame');
    if(!game||ev.altKey||ev.ctrlKey||ev.metaKey||ev.shiftKey||game.querySelector('.paperPad').hidden)return;
    const dir={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[ev.key];
    if(!dir)return;
    ev.preventDefault();
    if(!ev.repeat)game.querySelector('[data-fly="'+dir+'"]').click();
  });
  page.addEventListener('click',ev=>{
    const btn=ev.target.closest('[data-fly]'),game=btn?.closest('.paperGame');
    if(!game)return;
    const {dragon:bits,source}=game.dataset;
    if(!states.has(game))states.set(game,trips(bits,source));
    const schedule=states.get(game),cmd=btn.dataset.fly,i=Number(game.dataset.trip||0),n=Number(game.dataset.step||0);
    if(cmd==='next'||cmd==='again'){
      const j=cmd==='again'?0:i+1;
      game.dataset.trip=j;game.innerHTML=board(bits,schedule[j],j);
      showStep(game,schedule[j],0);
      game.querySelector('[data-fly]').focus({preventScroll:true});
      game.scrollIntoView({block:'nearest'});return;
    }
    const task=schedule[i],dir=task.steps[n],status=game.querySelector('[role=status]');
    if(!dir)return;
    if(cmd!==dir){
      const remain=task.steps.slice(n).filter(d=>d===dir).length;
      status.textContent=(cmd==='help'?'':'再試試！')+dir+' 是往'+turns[dir][1]+'，按 '+turns[dir][2]+' 走 '+remain+' 格。';
      return;
    }
    showStep(game,task,n+1);
    if(n+1!==task.steps.length)return;
    chime();
    const last=i===schedule.length-1;
    status.textContent=last?'八本書都送到了！如果還有第十頁，你想畫什麼？':'送到了！'+names[i]+'的朋友正在翻開新書。';
    game.querySelector('.paperPad').hidden=true;
    const next=game.querySelector('[data-fly="help"]');
    next.dataset.fly=last?'again':'next';next.textContent=last?'再送一次':'下一本書 ›';
    next.focus({preventScroll:true});
  });
}
