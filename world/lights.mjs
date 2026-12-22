import {visitors,endingName} from './lantern.mjs?v=54';
import {lanternBadge} from './lantern-art.mjs?v=54';
export {lanternBadge};

const rows=['Top row','Middle row','Bottom row'],hints=['最上排','中間那排','最下排'];
const home=['星鯨','明天號','雲上城','月光劇場','四季花園','星圖島','麵包店','鐘錶店','翻翻'];
const sums=[['2 − 1','1 ＋ 1','2 ＋ 1'],['4 − 3','5 − 3','6 − 3'],['7 − 6','8 − 6','9 − 6']];
export function riddles(bits,origin){
  const available=Array.from({length:9},(_,i)=>i);
  const design=parseInt(bits,2);
  return visitors(origin).map(({title},i)=>{
    const code=origin.slice(i*4,i*4+4),id=parseInt(code,2);
    const pick=(id+design+i*2)%available.length;
    const cell=available.splice(pick,1)[0],row=Math.floor(cell/3),col=cell%3;
    return {title,code,cell,row,col,english:rows[row],math:sums[(id+design+i)%3][col]};
  });
}
function board(tasks){
  const lamps=tasks.map((_,i)=>{
    const label=hints[Math.floor(i/3)]+'第 '+(i%3+1)+' 盞';
    return `<button data-beam="${i}" aria-label="${label}">${lanternBadge('',false)}<b>${i%3+1}</b></button>`;
  }).join('');
  return `<div class="litTop"><b>九宮格點燈會</b><span>0 / 9</span></div>
    <div class="litClue" aria-live="polite">${clue(tasks,0)}</div>
    <div class="litGrid">${lamps}</div>
    <p role="status">${guide}</p><button data-beam="hint">看提示</button>`;
}
function clue(tasks,n){
  const q=tasks[n];
  return `<p>${home[n]}送來「${q.title}」</p><strong><span lang="en">${q.english}</span><i>·</i>第 ${q.math} 盞</strong>`;
}
const guide='英文找橫排，算一算從左邊數第幾盞。';
export function festival(bits,origin){
  const tasks=riddles(bits,origin);
  return `<section class="lightGame" data-shape="${bits}" data-visitors="${origin}" data-lit="0">
    ${board(tasks)}</section>`;
}
function finale(bits){
  const sparks=Array.from({length:18},(_,i)=>`<i style="--x:${5+i*37%91}%;--y:${5+i*17%81}%;--lag:-${i%6*.3}s"></i>`).join('');
  return `<div class="litTop"><b>十盞燈都亮了！</b><span>10 / 10</span></div>
    <div class="litFinal">${sparks}${lanternBadge(bits)}</div>
    <strong>${endingName(bits)}</strong><p role="status">微微牽住媽媽的手。「這一盞，送給我們！」<br>你最想陪誰一起看燈？</p>
    <button data-beam="again">再辦一次燈會</button>`;
}
export function bindLights(page,chime){
  page.addEventListener('click',ev=>{
    const btn=ev.target.closest('[data-beam]'),game=btn?.closest('.lightGame');
    if(!game)return;
    const {shape,visitors:origin,lit}=game.dataset,n=Number(lit),cmd=btn.dataset.beam;
    if(cmd==='again'){
      game.outerHTML=festival(shape,origin);
      page.querySelector('.lightGame [data-beam]').focus({preventScroll:true});
      page.querySelector('.lightGame').scrollIntoView({block:'nearest'});return;
    }
    if(cmd==='last'&&n===9){
      chime();game.dataset.lit=10;game.innerHTML=finale(shape);
      game.querySelector('button').focus({preventScroll:true});game.scrollIntoView({block:'nearest'});return;
    }
    if(n>=9)return;
    const tasks=riddles(shape,origin),q=tasks[n],status=game.querySelector('[role=status]');
    if(cmd==='hint'||Number(cmd)!==q.cell){
      const rightRow=Math.floor(Number(cmd)/3)===q.row;
      const line=q.english+' 是'+hints[q.row]+'。';
      const count=q.math+' ＝ '+(q.col+1)+'，從左邊數第 '+(q.col+1)+' 盞。';
      status.textContent=cmd==='hint'?line+count:rightRow?'找對排了！'+count:line+'先找這一排，再算數字。';
      return;
    }
    btn.innerHTML=lanternBadge(q.code);btn.disabled=true;btn.setAttribute('aria-label',q.title+'已點亮');
    chime();game.dataset.lit=n+1;
    game.querySelector('.litTop span').textContent=(n+1)+' / 9';
    const prompt=game.querySelector('.litClue'),hint=game.querySelector('[data-beam="hint"]');
    if(n===8){
      prompt.innerHTML='<p>九位朋友到齊了！</p><strong>第十盞留給微微</strong>';
      status.textContent='陪牠點亮你們一起做的花燈吧。';
      hint.dataset.beam='last';hint.textContent='點亮第十盞願望燈';
      hint.focus({preventScroll:true});hint.scrollIntoView({block:'nearest'});
    }else{
      prompt.innerHTML=clue(tasks,n+1);
      status.textContent='答對了！'+q.english+' 是'+hints[q.row]+'，'+q.math+' ＝ '+(q.col+1)+'。';
      if(ev.detail===0)game.querySelector('.litGrid button:not(:disabled)').focus({preventScroll:true});
    }
  });
}
