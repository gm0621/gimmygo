import {cameo} from './seascape.mjs?v=55';
import {team} from './partners.mjs?v=64';
import {duets} from './duets.mjs?v=64';

const shapes=[
  '<path fill="#ffc642" d="M10 35Q15 30 15 24A10 11 0 0 1 35 24Q35 30 40 35Z"/><circle cx="25" cy="39" r="4" fill="#ed8320"/><path d="M25 12V8M12 35H39"/>',
  '<path fill="#ffdc66" d="M29 6A19 19 0 1 0 44 32A17 17 0 0 1 29 6Z"/>',
  '<path fill="#71d985" d="M9 37Q3 8 43 6Q44 45 9 37Z"/><path d="M5 44L31 19M20 29V20"/>',
  '<path fill="#ffcd49" d="M25 4L31 17L46 19L35 30L38 44L25 37L12 44L15 30L4 19L19 17Z"/>',
  '<path fill="#ff748a" d="M25 44Q-6 24 9 10Q17 4 25 15Q34 4 41 10Q55 24 25 44Z"/>',
  '<path fill="#ffbe52" d="M25 24A12 12 0 1 1 32 30L19 43H7V34H13V29H19Z"/><circle fill="white" cx="34" cy="16" r="4"/>',
  '<path stroke-width="4" d="M25 4V46M4 25H46M10 10L40 40M10 40L40 10"/><circle cx="25" cy="25" r="14" fill="#ffaa51"/>',
  '<path fill="#6ad7ff" d="M14 25Q26 1 46 25Q26 49 14 25L5 36V14Z"/><circle cx="34" cy="23" r="2"/>',
  '<path fill="#c9ecff" d="M12 39A10 10 0 0 1 10 19A14 14 0 0 1 37 19A10 10 0 0 1 37 39Z"/>',
  '<path fill="#ff7465" d="M25 15Q48 5 40 32Q36 48 25 42Q13 48 9 32Q3 6 25 15Z"/><path d="M25 16Q24 2 37 5Q36 14 25 16" fill="#7ee277"/>',
  '<path fill="#fd9ec5" d="M17 16Q25 -7 33 16Q56 16 38 31Q43 52 25 38Q5 52 12 31Q-6 16 17 16Z"/><circle fill="#ffcc5d" cx="25" cy="25" r="7"/>'
];
export const token=i=>`<svg viewBox="0 0 50 50" aria-hidden="true" fill="none" stroke="#49305a" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.6">${shapes[i]}</svg>`;
export const face=n=>cameo(team[n].art);
export const look=v=>WorldArt.fruit({hat:0,scarf:0},0,WorldArt.vaultSuit(v));
export const guardian=(v,happy)=>`<svg viewBox="-3 -4 106 108" aria-hidden="true">${WorldArt.keeper(v,happy)}</svg>`;
export function vista(v,stage,received=[]){
  const {ids}=duets.get(v.key),boss=stage>=2,won=stage===4;
  const stone=`<path fill="#544f91" d="M-20 142L-18 61L-13 49L-15 41L0 9L15 41L13 49L18 61L20 142Z"/>
    <path fill="#8785bf" d="M-16 132L-14 59L0 40L-6 138Z"/>
    <path fill="#211e54" d="M-14 51L0 14L16 51L1 44Z"/><path fill="#f1bc6c" d="M-16 48L0 39L16 48L0 44Z"/>
    <path fill="#2d2363" d="M-6 91L0 64L6 91L0 117Z"/><path fill="${v.accent}" d="M-4 89L0 75L4 89L0 102Z"/>`;
  const stars=Array.from({length:36},(_,i)=>`<circle cx="${i*137%482}" cy="${8+i*53%110}" r="${i%4?.95:1.9}" fill="${i%2?'white':v.accent}"/>`).join('');
  const ring=Array.from({length:12},(_,i)=>`<path d="M0 -79L4 -71L0 -62L-4 -71Z" fill="${i<stage*3?v.accent:'#ffefbb'}" transform="rotate(${30*i})"/>`).join('');
  return `<div class="vaultVista" style="--sky:${v.dark};--glow:${v.light}">
    <svg class="vaultDusk" viewBox="0 0 480 192" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g class="vaultTwinkle">${stars}</g>
      <path fill="#302869" opacity=".65" d="M0 33L44 87L77 52L129 113L145 82L192 135L272 137L350 71L361 94L433 45L480 78V192H0Z"/>
      <path fill="#1d2050" d="M0 66L36 112L75 94L112 126L153 102L189 145H306L338 123L348 84L376 112L408 91L421 115L480 71V192H0Z"/>
      <path fill="${v.light}" opacity=".8" d="M0 136Q124 124 230 146T480 132V192H0Z"/>
      <path fill="#343060" d="M0 130L128 149L171 138H318L367 148L480 126V192H0Z"/>
      <g transform="translate(49,35) scale(.8)">${stone}</g><g transform="translate(431 35) scale(.8)">${stone}</g>
      <g transform="translate(240,89)"><circle r="80" stroke="#e0ab60" stroke-width="4" fill="#261951"/><circle r="69" stroke="#ffe9a6" stroke-width="1.5" fill="${boss?v.dark:'#41347c'}"/>
      <circle r="58" stroke="${v.light}" stroke-width="4" fill="#252759"/><circle r="51" opacity=".7" stroke="${v.light}" stroke-dasharray="2 5" fill="none" stroke-width="3"/>
      <g class="vaultHalo">${ring}</g>
      ${boss?'':`<path d="M-42 54V-3A42 42 0 0 1 42 -3V54Z" fill="#554594" stroke="#f5ce75" stroke-width="4"/>
        <path d="M0 -44V54M-40 2L0 32L40 2" stroke="#29265f" stroke-width="5" fill="none"/>
        <path d="M0 -33L25 0L0 31L-25 0Z" stroke="#ffdc8a" stroke-width="4" fill="#272058"/>
        <path d="M0 -21L6 -6L16 -1L6 4L0 20L-6 4L-16 -1L-6 -6Z" fill="${stage===1?v.light:'#ffcf6e'}"/>`}</g>
      <g transform="translate(150,13)">${stone}</g><g transform="translate(330,13)">${stone}</g>
      <path fill="#8279bf" stroke="#c3bafc" stroke-width="2" d="M170 149H310L373 192H107Z"/>
      <path fill="none" stroke="#493d82" stroke-width="8" d="M157 156H323M137 171H344M111 188H369"/>
      <ellipse cx="85" cy="164" rx="53" ry="9" fill="#171541"/><ellipse cx="395" cy="164" rx="53" ry="9" fill="#171541"/>
      <path stroke="#ffe69e" stroke-width="3" d="M28 119V141M19 130H37M452 109V131M443 120H461"/>
    </svg>
    <span class="vaultAlly left">${face(ids[0])}</span><span class="vaultAlly right">${face(ids[1])}</span>
    ${boss?`<span class="vaultGuardian">${guardian(v,won)}</span>`:''}
    ${stage===2?'<i class="vaultShield" aria-hidden="true"></i>':''}
    ${received.map((id,i)=>`<i class="vaultSeal seal${i}">${token(id)}</i>`).join('')}
    <b>${won?'封印解除':boss?v.boss:v.name}</b></div>`;
}
