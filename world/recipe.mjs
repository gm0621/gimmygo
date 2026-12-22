import {endingName} from './bakery.mjs?v=51';

const star='<path fill="#783a37" d="M0 -10L3 -4L10 -3L6 2L7 10L0 6L-7 10L-6 2L-10 -3L-3 -4Z"/>';
const nut='<path fill="#ffdf9e" d="M-8 5Q-8 -9 8 -6Q9 8 -8 5Z"/><path d="M-4 2L4 -3"/>';
export function pastry(bits,step=4){
  const [ring,honey,cocoa,cart]=[...bits].map(Number);
  const glaze=honey?'#ffb21f':'#ff6f8d';
  const base=ring?'<path fill-rule="evenodd" d="M80 14A59 52 0 1 0 80 118A59 52 0 1 0 80 14ZM80 48A19 13 0 1 0 80 74A19 13 0 1 0 80 48Z"/>':
    '<path d="M14 103C-10 23 55 21 80 23C123 15 176 51 145 104Q135 116 119 96Q79 78 41 96Q18 117 14 103"/><path d="M32 95Q22 69 32 54M123 43Q144 65 129 96" fill="none"/><path d="M38 35Q80 -1 122 35L104 96Q80 103 56 96Z"/>';
  const topping=ring?'M24 62C16 7 137 -10 136 62Q130 83 120 62Q110 94 102 55Q80 30 59 55Q47 95 39 62Q28 82 24 62Z':
    'M25 56Q38 16 80 16Q124 16 138 55Q124 66 114 50Q110 69 101 51Q96 44 83 47L65 49Q49 69 47 49Q36 64 25 56Z';
  const plate=cart?'<path d="M16 100H144L127 125H33Z" fill="#fb6652"/><g fill="#795575"><circle cx="44" cy="127" r="10"/><circle cx="116" cy="127" r="10"/></g><path d="M68 113H92" stroke="#ffefbe" stroke-width="6"/>':
    '<ellipse cx="80" cy="105" rx="76" ry="23" fill="#70cfbf"/><ellipse cx="80" cy="100" rx="73" ry="18" fill="#faffef"/>';
  const dots=Array.from({length:5},(_,i)=>`<g transform="translate(${[39,57,80,103,122][i]} ${[46,34,28,34,46][i]}) rotate(${i*31})" stroke-width="2">${cocoa?star:nut}</g>`).join('');
  return `<svg viewBox="0 0 160 140" stroke="#612c32" stroke-linejoin="round" stroke-linecap="round" stroke-width="4" aria-hidden="true">
    ${step>=4?plate:''}
    <g fill="#ffc364">${step===0?'<path d="M20 83Q23 29 80 36Q145 26 141 83Q138 113 80 113Q17 113 20 83Z"/>':base}</g>
    ${step>=2?'<path d="'+topping+'" fill="'+glaze+'" stroke="#ac472e" stroke-width="3"/>':''}
    ${step>=3?dots:''}
    <g transform="translate(80 ${ring&&step>0?89:70})"><path d="M-17 -3V1M17 -3V1M-5 2Q0 8 5 2" fill="none"/><path d="M-23 5H-26M23 5H26" stroke="#fa7859" stroke-width="6"/></g>
  </svg>`;
}
export const recipeBadge=bits=>'<span class="recipeBadge">'+pastry(bits)+'</span>';

export function order(bits,history){
  const [ring,honey,cocoa,cart]=[...bits].map(Number);
  const earlier=history.match(/.{4}/g).map(s=>parseInt(s,2));
  const a=1+(earlier[0]+earlier[2]+earlier[4])%4,b=1+(earlier[1]+earlier[3]+earlier[5])%4;
  const qty=a+b,position=(a+b+ring+2*honey+cocoa+cart)%3;
  return [
    {ask:'第一步 · '+(ring?'Make a ring.':'Make a crescent.'),help:ring?'ring 是圓圈，選中間有洞的。':'crescent 是彎月，找找尖尖的兩個角。',options:['牛角','圓圈'],answer:ring},
    {ask:'第二步 · '+(honey?'Add honey.':'Add strawberry jam.'),help:honey?'honey 是蜜蜂釀的蜂蜜。':'strawberry 是草莓，jam 是果醬。',options:['蜂蜜','草莓醬'],answer:1-honey},
    {ask:'第三步 · 放上 '+(cocoa?'chocolate stars（可可星）':'nuts（果仁）')+'。先放 '+a+' 顆，再放 '+b+' 顆，一共幾顆？',
      help:'從 '+a+' 往後數 '+b+' 下。'+a+' ＋ '+b+' ＝ '+qty+'。',options:[0,1,2].map(i=>(i===position?qty:i===(position+1)%3?qty+1:qty-1)+' 顆'),answer:position},
    {ask:'送早餐囉！'+(cart?'To the cart!':'To the table!'),help:cart?'cart 是有輪子的推車。':'table 是桌子。',options:['長桌','早餐車'],answer:cart}
  ];
}
const buttons=q=>q.options.map((name,i)=>`<button data-bake="${i}">${name}</button>`).join('');
export function kitchen(bits,history){
  const q=order(bits,history)[0];
  return `<section class="kitchen" data-bread="${bits}" data-history="${history}" data-step="0" aria-label="發發的小廚房">
    <div class="breadPan">${pastry(bits,0)}</div>
    <div><b>換你當小店長</b><p role="status">${q.ask}</p></div>
    <div class="bakeTools">${buttons(q)}</div></section>`;
}
export function bindKitchen(page,chime){
  page.addEventListener('click',ev=>{
    const btn=ev.target.closest('[data-bake]');
    if(!btn)return;
    const box=btn.closest('.kitchen'),{bread:bits,history,step}=box.dataset;
    const orders=order(bits,history),q=orders[step],status=box.querySelector('[role=status]');
    const repeat=btn.dataset.bake==='again';
    if(!repeat&&Number(btn.dataset.bake)!==q.answer){
      status.textContent=q.ask+'　'+q.help;
      return;
    }
    const next=repeat?0:Number(step)+1,done=next===orders.length;
    box.dataset.step=next;
    box.querySelector('.breadPan').innerHTML=pastry(bits,next);
    box.querySelector('b').textContent=done?endingName(bits)+'出爐！':'換你當小店長';
    status.textContent=done?'發發說「這是第一次，有人做早餐給我吃！」':orders[next].ask;
    box.querySelector('.bakeTools').innerHTML=done?'<button data-bake="again">再做一份</button>':buttons(orders[next]);
    box.querySelector('button').focus({preventScroll:true});
    if(!repeat)chime();
  });
}
