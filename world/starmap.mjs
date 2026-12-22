import {lineEpisode} from './star.mjs?v=50';

const words=['One','Two','Three','Four','Five'];
// Points are visited in story order. Their numbered labels depend on the
// five inherited choices so that switching a memory also changes the puzzle.
export function course(bits,history){
  const boat=bits[0]==='1',bird=bits[1]==='1',lamp=bits[2]==='1',travel=bits[3]==='1';
  const points=boat?[[40,89],[115,29],[142,96],[255,96],[213,151]]:
    [[105,31],[183,71],[119,136],[38,80],[53,159]];
  if(lamp)points[2][0]+=boat?24:16;
  if(travel)points[4]=boat?[154,157]:[194,152];
  if(bird)for(const p of points)p[0]=300-p[0];
  const ids=[1,2,3,4,5];
  history.match(/.{4}/g).forEach((s,k)=>{
    const route=parseInt(s,2),target=(k+route+Math.floor(route/5))%5;
    [ids[k],ids[target]]=[ids[target],ids[k]];
  });
  return points.map(([x,y],k)=>{
    const n=ids[k],a=Math.ceil(n/2);
    return {x,y,n,word:words[n-1],sum:n===1?'2 − 1':a+' ＋ '+(n-a)};
  });
}
const spark=(x,y,r)=>`<path transform="translate(${x} ${y}) scale(${r})" d="M0 -11Q1 -1 9 0Q1 1 0 11Q-1 1 -9 0Q-1 -1 0 -11" fill="#fff2a2"/>`;
const dust=Array.from({length:27},(_,i)=>spark((47*i+11)%300,(i*i*11+12)%183,.2+i%3*.13)).join('');
function art(bits,path,step){
  const [boat,bird,lamp,travel]=[...bits].map(Number);
  const lines=path.slice(0,step).map(p=>p.x+','+p.y).join(' ');
  const sky=travel?'<path d="M0 132Q155 114 300 15L300 48Q195 107 0 144" fill="#a092ff" opacity=".32"/>':
    '<path d="M0 162L50 117L92 155L169 90L232 155L280 113L300 142V190H0Z" fill="#615393"/><path d="M0 178L75 146L123 170L242 118L300 171V190H0Z" fill="#1c2455"/>';
  const helper=bird?'<path d="M-9 1Q-34 -33 -35 -3Q-40 13 -17 17L-34 27Q-2 34 18 9Q30 -5 42 -3Q18 -28 6 -5Z" fill="#5cdffd"/><path d="M-9 0L-18 -31Q7 -23 9 -4" fill="#9af6ff"/><circle cx="18" cy="-8" r="3" fill="#171942"/>':
    '<path d="M-19 1Q4 -32 30 1Q6 32 -19 3L-38 21V-19Z" fill="#ffb845"/><path d="M-4 -13Q-16 -27 15 -19L14 -11M1 -2L-10 9L4 7" fill="#ff8257"/><circle cx="16" cy="-2" r="3" fill="#30234c"/>';
  const badge=lamp?'<rect x="-13" y="-17" width="26" height="34" rx="9" fill="#ff8757"/><path d="M-10 -18H10M-11 17H11M0 17V24"/><circle r="8" fill="#ffea91"/>':
    '<circle cy="13" r="6" fill="#f88e62"/><path d="M-18 11Q-12 4 -12 -6Q0 -28 12 -6Q13 4 18 11Z" fill="#ffe769"/>';
  const [a,b,c,d,e]=path,pt=p=>p.x+','+p.y;
  const ink=bird?'#9ef5ff':'#ffe49e';
  const shape=boat?`<path d="M${pt(a)}L${pt(b)}L${pt(c)}ZM${pt(c)}L${pt(d)}L${pt(e)}H${bird?202:98}L${pt(a)}Z" fill="#76d3ff66" stroke="${ink}" stroke-width="4"/>`:
    `<path d="M${pt(a)}L${pt(b)}L${pt(c)}L${pt(d)}Z" fill="#e993ff77" stroke="${ink}" stroke-width="4"/><path d="M${pt(a)}L${pt(c)}L${pt(e)}M${pt(b)}L${pt(d)}" stroke="${ink}" stroke-width="3" fill="none"/>`;
  return `<svg viewBox="0 0 300 190" aria-hidden="true"><rect width="300" height="190" rx="16" fill="${travel?'#372469':'#1d3260'}"/>${sky}${dust}
    ${step===5?shape:''}
    <polyline points="${lines}" fill="none" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>
    <g transform="translate(${bird?57:242} 40)" stroke="#3a255c" stroke-width="3" stroke-linejoin="round">${helper}</g>
    ${step===5?`<g transform="translate(${e.x} ${e.y})" stroke="#452853" stroke-width="3">${badge}<g stroke="none">${spark(0,0,.85)}</g></g>`:''}
    ${path.slice(0,Math.min(step,4)).map(p=>`<circle cx="${p.x}" cy="${p.y}" r="11" fill="#ffe98d" opacity=".45"/>`+spark(p.x,p.y,1.6)).join('')}</svg>`;
}
export function chartBadge(bits){
  return `<span class="chartBadge">${art(bits,course(bits,'0'.repeat(20)),5)}</span>`;
}
export function chart(bits,history){
  const path=course(bits,history);
  return `<section class="chart" data-chart="${bits}" data-history="${history}" data-step="0" aria-label="連星星">
    <b>幫跳跳畫星圖</b>
    <div class="starBoard"><div class="nightSky">${art(bits,path,0)}</div>
      ${path.map(p=>`<button data-light="${p.n}" aria-label="星星 ${p.n}" style="left:${p.x/3}%;top:${p.y/1.9}%">${p.n}</button>`).join('')}
    </div>
    <div role="status"><p class="starEcho"></p><strong>${ask(path[0])}</strong></div>
    <button data-light="again" hidden>再連一次</button>
  </section>`;
}
const ask=p=>'找 '+p.word+' 這顆星　'+p.sum+' ＝ ？';
export function bindChart(page,chime){
  page.addEventListener('click',ev=>{
    const btn=ev.target.closest('[data-light]');
    if(!btn||btn.disabled)return;
    const box=btn.closest('.chart'),{chart:bits,history}=box.dataset;
    const path=course(bits,history),k=+box.dataset.step,hit=btn.dataset.light;
    const next=box.querySelector('strong'),echo=box.querySelector('.starEcho'),again=box.querySelector('[data-light="again"]');
    if(hit!=='again'&&Number(hit)!==path[k]?.n){
      next.textContent=path[k].word+' 就是 '+path[k].n+'。試試按數字 '+path[k].n+'，前面連好的星星都還在喔！';
      return;
    }
    const step=hit==='again'?0:k+1;
    box.dataset.step=step;
    box.querySelector('.nightSky').innerHTML=art(bits,path,step);
    if(step){
      const memory=lineEpisode(27,history,bits).memories[k];
      echo.textContent='第'+'一二三四五'[k]+'季 · '+memory.title+'　'+memory.story;
      btn.disabled=true;
      chime();
    }else{
      echo.textContent='';
      box.querySelectorAll('button').forEach(el=>el.disabled=false);
    }
    again.hidden=step<5;
    next.textContent=step===5?'五顆星都亮了！跳跳說「這次，我知道怎麼回來了。」':ask(path[step]);
    const focus=step===5?again:box.querySelector('.starBoard button:enabled');
    focus.focus({preventScroll:true});
  });
}
