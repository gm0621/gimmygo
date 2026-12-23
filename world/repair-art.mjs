import {cameo,littleWhale} from './seascape.mjs?v=71';
import {project,signal,ready,restored,islandState} from './repairs.mjs?v=71';

const symbols={
  star:'<path d="M0-13 4-5 13-4 6 3 8 12 0 8-8 12-6 3-13-4-4-5Z"/>',
  heart:'<path d="M0 12Q-19-1-10-9Q-5-13 0-6Q5-13 10-9Q19-1 0 12Z"/>',
  moon:'<path d="M4-12A12.5 12.5 0 1 0 12 7Q-6 6 4-12Z"/>',
  flower:'<path d="M-5-5C-7-16 8-15 5-5C16-7 15 8 5 5C7 16-8 15-5 5C-16 7-15-8-5-5Z"/><circle r="3.2" fill="#fff4af"/>'
};
const stroke='stroke="#203c66" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.3"';
const gem=s=>`<g ${stroke} fill="${s.paint}">${symbols[s.shape]}<circle cx="-4" cy="-3" r="2" fill="white" opacity=".7" stroke="none"/></g>`;
export function crate(s){
  const places=[[],[[48,41]],[[32,41],[64,41]],[[48,28],[30,54],[66,54]]][s.n];
  return `<svg aria-hidden="true" viewBox="0 0 96 82"><g stroke="#995127" stroke-linejoin="round" stroke-width="3">
    <path fill="#de8439" d="M6 14 17 4H79L90 14V72L84 78H12L6 72Z"/>
    <rect x="5" y="11" width="86" height="61" rx="6" fill="#ffc76c"/>
    <path d="M6 19H90M6 65H90" stroke="#fff0aa" stroke-width="4"/>
    <path d="M16 14V70M80 14V70M16 33H80M16 50H80" stroke="#d48738" stroke-width="2"/>
    <rect x="9" y="15" width="78" height="53" rx="9" fill="#fffcf2"/>
    </g>${places.map(([x,y])=>`<g transform="translate(${x} ${y})">${gem(s)}</g>`).join('')}</svg>`;
}
const parts=[
  '',
  '<path d="M0-14 11-5 7 9 0 14-9 6-11-5Z" fill="#6debff"/><path d="M-11-5H11L0 14Z" fill="#379aff"/><path d="M-4-7 0-10" stroke="white"/>',
  '<circle cy="9" r="4"/><path d="M-12 8C-5 0-12-10 0-10S5 0 12 8ZM0-10V-14"/>',
  '<path d="M-13 7 0 13 13 7V-7L0-13-13-7Z" fill="#ff84a7"/><path d="M-13-7 0 0 13-7M0 0V13" fill="none"/>',
  '<path d="M-3 6V-9L10-13V2M-3-5 10-9" fill="none" stroke-width="4"/><ellipse cx="-7" cy="7" rx="6" ry="5"/><ellipse cx="6" cy="3" rx="6" ry="5"/>',
  '<path d="M0 8Q0-9-14-9Q-14 3 0 1Q0-12 12-12Q13 0 0 1" fill="#65ed60"/><ellipse cy="8" rx="9" ry="5" fill="#f4a142"/>',
  symbols.star,
  '<path d="M-14 5Q-15-11 0-11T14 5Q12 12 0 12T-14 5Z" fill="#ffbb58"/><path d="m-7-2 2-5M-1-2 1-7M5-2 7-7" stroke="#fffcc1"/>',
  '<path d="M-4-13H4L5-9 11-10 14-3 10 0 14 3 11 10 5 9 4 13H-4L-5 9-11 10-14 3-10 0-14-3-11-10-5-9Z"/><circle r="5" fill="#fff1ca"/>',
  '<path d="M-14-4 14-12 4 13-3 5-9 9-8 1Z" fill="#eaffff"/><path d="M-8 1 14-12-3 5" fill="#65dfff"/>',
  '<path d="M-7-9H7V10H-7ZM0 9V14"/><rect x="-11" y="-8" width="22" height="17" rx="8" fill="#ff6548"/><ellipse rx="4" ry="7"/>',
  '<path d="M0-14Q21 12 0 13Q-20 12 0-14Z" fill="#63ceff"/><path d="M-5 3-3-1" stroke="white"/>'
];
const piece=n=>`<g ${stroke} fill="#ffe057">${parts[n]}</g>`;
export const supply=n=>`<svg viewBox="-17 -17 34 34" aria-hidden="true">${piece(n)}</svg>`;
export const helper=n=>n===1?`<svg aria-hidden="true" viewBox="0 0 245 180">${littleWhale()}</svg>`:cameo([0,3,4,9,12,16,20,24,28,32,36,40][n]);
const blossom=`<g fill="#fe96c4" ${stroke}>${symbols.flower}</g>`;
const beam='<g class="beam"><path d="M51 19 -19 4V31ZM51 19 109 4V34Z" fill="#fff5a5" opacity=".87"/><path d="M51 19 -19 14V23ZM51 19 109 12V24Z" fill="#fff"/></g><circle cx="51" cy="19" r="6" fill="#ffffbf" stroke="#ffbb28" stroke-width="2"/>';
const rainbow=['#ff7485','#ffda52','#98f459','#61edf3','#aa90ff'].map((fill,i)=>`<path d="M-3 49a53 49 0 0 1 106 0" transform="translate(0 ${i*4})" fill="none" stroke="${fill}" stroke-width="4.5"/>`).join('');
const clock=`<g transform="translate(24 26)" ${stroke}><circle r="22" fill="#ffbc46"/><circle r="17" fill="#ffffed"/><path d="M0 1V-12M0 1 10 4" stroke-width="4" class="hand"/></g>`;
const sun=`<g transform="translate(75 13)" fill="#ffe64b" stroke="#ff982b" stroke-width="3" stroke-linecap="round">${Array.from({length:8},(_,i)=>`<path d="M0-19V-24" transform="rotate(${i*45})"/>`).join('')}<circle r="15"/><path stroke="#822f33" fill="none" d="M-8-3V-1M8-3V-1M-4 4Q0 9 4 4"/></g>`;
function effects(n,count){
  const special={1:beam,3:rainbow,6:'<path d="M4 26 27 3 55 14 88 1" fill="none" stroke="#fff" stroke-width="2.5"/>',8:clock,11:sun};
  const route=n===6?[[4,26],[27,3],[55,14],[88,1]]:n===5?[[15,61],[87,58],[55,75]]:
    special[n]?[[12,51],[84,60]]:[[15,34],[78,4],[94,43]];
  const trail=route.map(([x,y],i)=>`<g transform="translate(${x} ${y}) scale(${special[n] ? .53 : .83})"><g class="buoy" style="animation-delay:-${i*.64}s">${n===5?blossom:piece(n)}</g></g>`).join('');
  // Each stop adds a new lamp. Seven lamps become a star, up to four stars.
  const lamps=count%7;
  const chain=Array.from({length:lamps},(_,i)=>{
    const x=50+(i-(lamps-1)/2)*10;
    return '<circle cx="'+x+'" cy="'+(85-Math.abs(x-50)*.23)+'" r="4" stroke="#8c4c19" stroke-width="1.2" fill="#ffed54"/>';
  }).join('');
  const stars=Array.from({length:Math.floor(count/7)},(_,i)=>`<g transform="translate(${50+(i-(Math.floor(count/7)-1)/2)*16} 70) scale(.55)">${piece(6)}</g>`).join('');
  return (special[n]||'')+trail+stars+chain;
}
const overlay=content=>content?`<svg aria-hidden="true" class="siteEffect" viewBox="0 0 100 89">${content}</svg>`:'';
function inProgress(n,entry){
  const emblem=ready(entry,'english')?'<g transform="translate(21 34)" class="signalFlag"><path d="M-7 24V-12H23L19 0 23 12H-7" fill="white" '+stroke+'/><g transform="translate(6 0) scale(.68)">'+gem(signal(n,entry.english.grade).target)+'</g></g>':'';
  return emblem+(ready(entry,'math')?`<g transform="translate(80 55)">${piece(n.season)}</g>`:'');
}
export function paintIsland(el,n,repairs){
  const {latest,pending,count}=islandState(repairs,n);
  const partial=pending>latest?repairs[n+'-'+pending]:null;
  const content=(count?effects(n,count):'')+(partial?inProgress(project(n+'-'+pending),partial):'');
  el.innerHTML=overlay(content);
  el.classList.toggle('rebuilt',!!count);
  return count;
}
export function panorama(p,entry){
  const n=p.season,lit=restored(entry);
  return `<div class="repairSky ${lit?'sunny':''}" aria-hidden="true">
    <div class="repairPlace" style="--col:${n%4};--row:${Math.floor(n/4)}">${overlay(lit?effects(n,1):inProgress(p,entry))}</div>
    <div class="repairGuest">${helper(n)}</div></div>`;
}
