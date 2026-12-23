import {cameo} from './seascape.mjs?v=55';
import {guardians} from './guardians.mjs?v=62';

// The recruit keeps the colours of the gate where the child first met it.
const motifs=[
  '<path d="M31 31Q10 6 0 25Q12 17 16 39L27 62L42 58Z"/><circle cx="8" cy="9" r="5" fill="#e1ffff"/>',
  '<ellipse cx="17" cy="33" rx="12" ry="26" transform="rotate(-34 17 33)"/><ellipse cx="15" cy="58" rx="13" ry="10" fill="#ffdf62"/>',
  '<path d="M33 34Q7 38 14 4Q-13 38 30 50M9 61L20 39L28 76Z"/>',
  '<path d="M32 49Q-6 47 1 8Q31 12 32 49M4 76Q1 44 31 52L26 68Z"/><path d="M8 19L29 47" fill="none"/>',
  '<path d="M25 74L1 34L16 41L13 1L35 26Z"/><path d="M12 21L25 56M20 32L29 20" stroke="white"/>',
  '<path d="M30 65Q-3 72 9 49Q-9 29 10 22Q20 2 34 21Z"/><circle cx="10" cy="9" r="5" fill="white"/>',
  '<path d="M31 78Q-9 52 6 22L17 33L11 2Q38 27 37 47Z"/><path d="M32 58Q11 52 17 39L26 46Z" fill="#ffe677"/>',
  '<path d="M33 64Q19 38 4 56L1 11Q27 8 38 34Z"/><path d="M7 27L29 51L17 16" fill="none"/>',
  '<path d="M35 69Q0 57 3 6L18 33L28 7L39 61Z"/><circle cx="14" cy="57" r="6" fill="#ffcd64"/>',
  '<path d="M31 72Q-7 65 6 41L20 49Q-7 14 24 11L33 36Z"/><circle cx="9" cy="19" r="7" fill="#ffacc5"/>',
  '<path d="M30 58L1 13L36 33Z"/><path d="M12 4L16 13L27 15L18 23L20 34L11 29L2 34L5 22L-2 15L9 13Z" fill="#ffda66"/>'
];
export function variant(id,source){
  const saved=Island.vaults[source];
  return saved?.zone===id-1?saved:Object.values(Island.vaults).find(v=>v.zone===id-1);
}
export function keeperFace(id,level=1,source){
  const v=variant(id,source),max=level===3,wing=motifs[id-1];
  const scaled=max?'translate(-22 -2) scale(1.18)':'translate(-13 10) scale(.89)';
  const fan=`<g transform="${scaled}">${wing}</g>`;
  const crystal=`<path d="M50 72L59 82L50 94L41 82Z" fill="${v.accent}" stroke="#472957" stroke-width="2.5"/><path d="M50 75L54 82L50 84L46 82Z" fill="white"/>`;
  const wings=`<g fill="${v.light}" stroke="#39265b" stroke-width="2.5" stroke-linejoin="round">${fan}<g transform="translate(100) scale(-1 1)">${fan}</g></g>`;
  const halo=`<g fill="none" stroke="${v.accent}" stroke-width="3"><circle cx="50" cy="42" r="56" stroke-dasharray="16 6"/><circle cx="50" cy="42" r="51"/></g>
    <path d="M16 67L3 96L24 90L30 105L51 89L70 105L76 90L97 96L84 67Z" fill="${v.dark}" stroke="${v.accent}" stroke-width="3"/>`;
  const crown=`<path d="M32 10L27 -12L41 -6L50 -20L59 -6L73 -12L68 10Z" fill="#ffcf59" stroke="#643754" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M50 -12L56 -4L50 6L44 -4Z" fill="${v.dark}"/><path d="M33 8H67" stroke="#fff4b7" stroke-width="3"/>`;
  return `<svg class="keeperFace" viewBox="${max?'-23 -24 146 134':level===2?'-14 -8 128 116':'-6 -5 112 108'}" aria-hidden="true" data-form="${level}">
    ${max?halo:''}${level>1?wings:''}${WorldArt.keeper(v,true)}
    ${level>1?crystal:''}${max?crown:''}</svg>`;
}
export const portrait=who=>who.id?keeperFace(who.id,who.level,who.source):cameo(who.art);
export const preview=(id,level,source)=>({...guardians[id],level,source,name:guardians[id].forms[level-1]});
