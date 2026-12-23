import {cameo} from './seascape.mjs?v=55';
import {guardians,auraMate} from './guardians.mjs?v=68';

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
export const portrait=who=>who.cosmic?cosmicFace(who):who.wish?wishFace(who):who.aura?evolved(who.id,who.aura,who.source):who.id?keeperFace(who.id,who.level,who.source):cameo(who.art);
export const preview=(id,level,source)=>({...guardians[id],level,source,name:guardians[id].forms[level-1]});

export function evolved(id,key,source){
  const other=auraMate(id,key);
  if(!other)return keeperFace(id,3,source);
  const me=variant(id,source),ally=variant(other),gate=Island.gates[key];
  const echo=motifs[other-1],glow=gate.accent;
  const plumes=`<g stroke="#302150" stroke-width="2.4" stroke-linejoin="round">
    <g transform="translate(-22 -16) rotate(-13 32 65) scale(1.2)" fill="${ally.light}">${echo}</g>
    <g transform="translate(-9 107) scale(.82 -.74)" fill="${me.light}">${echo}</g></g>`;
  const stars=Array.from({length:8},(_,i)=>`<path transform="rotate(${i*45} 50 44)" d="M50 -32L55 -21L50 -12L45 -21Z" fill="${i%2?glow:ally.light}" stroke="#563570" stroke-width="1.7"/>`).join('');
  const tiara=`<path d="M23 14L15 -13L34 -4L38 -22L50 -9L62 -22L66 -4L85 -13L77 14Q50 8 23 14Z" fill="${ally.dark}"/>
    <path d="M18 -7L32 7L50 0L68 7L82 -7" fill="none" stroke="#ffe497" stroke-width="4"/>
    <path d="M50 -24L62 -7L50 8L38 -7Z" fill="${glow}"/><path d="M50 -18L55 -7L50 -3L45 -7Z" fill="white" stroke="none"/>`;
  return `<svg class="keeperFace" data-form="3" data-aura="${key}" viewBox="-33 -35 166 158" aria-hidden="true">
    <circle cx="50" cy="44" r="63" stroke="${glow}" stroke-width="4" fill="${ally.dark}" fill-opacity=".45"/>
    <circle cx="50" cy="44" r="57" stroke="white" stroke-dasharray="3 4" stroke-width="2.5" fill="none"/>${stars}
    ${plumes}<g transform="translate(100) scale(-1 1)">${plumes}</g>
    <g stroke="#37204c" stroke-width="2.6" stroke-linejoin="round">
      <path d="M20 64L4 109L31 102L50 119L69 102L96 109L80 64Z" fill="${ally.dark}" stroke="${glow}" stroke-width="4"/>
      ${WorldArt.keeper({...me,light:ally.light},true)}
      <path d="M28 73L50 82L72 73L65 87L50 99L35 87Z" fill="${ally.dark}"/>
      <path d="M50 75L59 84L50 95L41 84Z" fill="${glow}"/>${tiara}
    </g></svg>`;
}

// Route crest and face survive each evolution. The first change adds a pair
// of species-specific fins, then the fins double around a celestial mantle.
const fins=[
  'M20 62Q-26 41-15 11Q11 10 21 38Q0 29-2 47Q3 61 20 62',
  'M24 62L-17 49L-13 10L-3 28L10 6L9 38Z',
  'M26 57Q-13 62-19 32Q-19 19-8 25Q-15 4-1 10Q8-6 18 32Z',
  'M27 62Q-5 15-20 5Q-20 45-2 48Q-22 53-11 80Q4 65 27 62',
  'M22 71L-18 27L-4 31L-1 2L10 26L21 15Z',
  'M22 66Q-21 46-15 9Q19 1 12 33Q-4 42 22 66',
  'M22 61Q-18 58-18 28A16 16 0 0 1 13 27A10 10 0 0 1-6 27L19 44Z',
  'M28 68Q-26 57-12 8Q3 15 9 28L13 12Q28 24 28 68',
  'M26 63C-23 82-20 26-7 7Q-8 27 8 28Q-3 43 26 63',
  'M20 55Q-23 32-18 5Q-4 21 25 15L31 28Z',
  'M25 66L-18 37L-4 36L-17 8L14 25L1 27Z'
];
export function wishFace({wish,source,level,starMate,nova}){
  if(starMate&&nova)return novaFace(wish,source,starMate);
  if(starMate)return linkedFace(wish,source,starMate);
  const v=Island.gates[source],max=level===3;
  const duo=svg=>svg+'<g transform="translate(100) scale(-1 1)">'+svg+'</g>';
  const fin=`<path d="${fins[wish-1]}" fill="${v.light}"/><path d="M-8 27L-2 35L-5 42L-13 34Z" fill="${v.accent}"/>`;
  const plumes=duo(fin+(max?`<g transform="translate(-3 106) scale(.85 -.82)">${fin}</g>`:''));
  const arc=`<circle cx="50" cy="44" r="61" fill="${v.dark}" stroke="#ffdd72" stroke-width="5"/>
    <circle cx="50" cy="44" r="54" fill="none" stroke="${v.light}" stroke-dasharray="2 8" stroke-width="4"/>
    <path d="M25 55L0 103L32 98L50 119L68 98L100 103L75 55Z" fill="${v.dark}" stroke="#ffe79e" stroke-width="4"/>`;
  const collar=`<path d="M26 74Q50 85 74 74L67 87L50 93L33 87Z" fill="#ffba42"/>
    <path d="M50 74L60 85L50 97L40 85Z" fill="${v.light}"/>`;
  const coronet=`<path d="M28 13L14-15L36-3L50-26L64-3L86-15L72 13Q50 6 28 13Z" fill="#ffd359"/>
    <path d="M50-18L55-6L68-3L56 1L50 14L44 1L32-3L45-6Z" fill="${v.light}"/>
    <path d="M50-9L54-3L50 3L46-3Z" fill="white" stroke="none"/>`;
  return `<svg class="keeperFace wishFace" data-wish="${wish}" data-form="${level}" aria-hidden="true"
    viewBox="${max?'-30 -30 160 153':level===2?'-22 -9 144 118':'-6 -6 112 110'}">
    <g stroke="#322152" stroke-width="2.7" stroke-linejoin="round">
      ${max?arc:''}${level>1?plumes:''}${WorldArt.dream(v,true)}
      ${level>1?collar:''}${max?coronet:''}
    </g></svg>`;
}

// A companion lends its silhouette and colours. The star keeps its own
// rescue emblem and normal form underneath this optional outfit.
function linkedFace(wish,source,mate){
  const me=Island.gates[source],key=[wish,mate].sort((a,b)=>a-b).join('-');
  const other=Island.starPairs[key].cast.find(p=>p.zone===mate-1);
  const gem=other.light,gold='#ffe280';
  const wing=`<g transform="translate(-8 -20) rotate(-12 27 42) scale(1.25)">
    <path d="${fins[mate-1]}" fill="${gem}"/>
    <path d="M-5 20L2 34L-6 44L-12 29Z" fill="${other.dark}" stroke="${gold}"/></g>
    <g transform="translate(-12 107) scale(.96 -.74)"><path d="${fins[wish-1]}" fill="${me.light}"/></g>`;
  const ornaments=Array.from({length:8},(_,i)=>`<path transform="rotate(${i*45} 50 44)" d="M50 -35L54 -25L64 -22L54 -19L50 -9L46 -19L36 -22L46 -25Z" fill="${i%2?gold:gem}" stroke-width="2"/>`).join('');
  return `<svg class="keeperFace wishFace linkedFace" data-wish="${wish}" data-link="${key}" viewBox="-39 -39 178 169" aria-hidden="true">
    <g stroke="#302052" stroke-width="2.6" stroke-linejoin="round">
      <circle cx="50" cy="44" r="68" fill="${other.dark}" stroke="${gold}" stroke-width="4"/>
      <circle cx="50" cy="44" r="59" fill="${me.dark}" stroke="${gem}" stroke-dasharray="5 5"/>
      ${ornaments}${wing}<g transform="translate(100) scale(-1 1)">${wing}</g>
      <path d="M17 63L-1 108L24 100L50 119L76 100L101 108L83 63Z" fill="${other.dark}" stroke="${gold}" stroke-width="4"/>
      ${WorldArt.dream({...me,light:gem},true)}
      <path d="M22 70Q50 82 78 70L71 88L50 101L29 88Z" fill="${other.dark}" stroke="${gold}"/>
      <path d="M50 69L63 83L50 100L37 83Z" fill="${me.light}"/><path d="M50 74L54 82L50 87L45 81Z" fill="white" stroke="none"/>
      <path d="M29 14L13-14L35-6L38-24L50-13L62-24L65-6L87-14L71 14Q50 6 29 14Z" fill="${other.dark}" stroke="${gold}" stroke-width="4"/>
      <path d="M50-24L55-10L68-6L56-2L50 12L44-2L32-6L45-10Z" fill="${gem}"/>
    </g></svg>`;
}

// A stellar mantle with comet wings, a partner gem and a satellite carrying
// the rescued Boss. Retain the creature and original rescue crest underneath.
function novaFace(wish,source,mate){
  const me=Island.gates[source],key=[wish,mate].sort((a,b)=>a-b).join('-');
  const v=Island.galaxies[key],gem=Island.starPairs[key].cast.find(p=>p.zone===mate-1).light;
  const wing=`<path d="M34 52Q-15 27 -40 -14Q-40 39 -11 50L-36 48Q-21 83 13 73L-3 98L32 86Z" fill="${gem}"/>
    <path d="M19 47Q-15 33 -29 15Q-19 52 6 57L-17 60L18 69Z" fill="${v.dark}" stroke="${v.light}"/>
    <path d="M20 74L-2 121L30 108L50 145L51 70Z" fill="${v.dark}"/>`;
  return `<svg class="keeperFace wishFace novaFace" data-wish="${wish}" data-nova="${key}" viewBox="-48 -49 196 200" aria-hidden="true">
    <g stroke="#302049" stroke-width="3" stroke-linejoin="round">
      <circle cx="50" cy="40" r="72" fill="${v.dark}" stroke="#ffdc63" stroke-width="6"/>
      <ellipse cx="50" cy="40" rx="97" ry="28" transform="rotate(-28 50 40)" fill="none" stroke="${v.light}" stroke-width="7"/>
      ${wing}<g transform="translate(100 0) scale(-1 1)">${wing}</g>
      <path d="M50 -44L62 -18L93 -27L86 19H14L7 -27L38 -18Z" fill="${v.light}" stroke="#ffdc63"/>
      ${WorldArt.dream(me,true)}
      <path d="M15 71Q50 91 85 71L50 116Z" fill="${v.dark}" stroke="#ffdc63"/>
      <path d="M50 72L64 87L50 108L36 87Z" fill="${gem}"/>
      <path d="M50 -39L57 -19L77 -12L57 -5L50 14L43 -5L23 -12L43 -19Z" fill="${v.accent}"/>
      <g transform="translate(74 78) scale(.59)">${WorldArt.nova(v,true)}</g>
    </g></svg>`;
}

// Use the freed Boss as the core, with species-specific sails. The route's
// original jewel remains visible on the collar and the orbiting crown.
const sails=[
  'M20 74Q-20 60-22 6Q4 35 26 19Q5 43 31 47Z',
  'M25 70Q-13 54-8 3Q0-18 11 12L30 51Z',
  'M26 67L-13 62L-2 51L-26 32L-7 34L-29 0L33 36Z',
  'M31 68Q-15 88-11 59Q-43 47-16 26Q-9 4 19 26L32 37Z',
  'M22 78Q-38 58-17 16Q-9 44 1 25Q14 6 12-9L37 41Z',
  'M24 68Q-29 37-12-10Q6 3 23 5L36 54Z',
  'M35 72L-13 78L-6 55L-25 18Q5 14 27 39Z',
  'M25 52C-45 107-35 26-6 48C-55-29 10-17 25 52Z',
  'M19 67L-15 31L-24 7L-6 20L-4-16L14 26L22 3L37 40Z',
  'M30 75L-14 65L-29 24L-5 5L37 45Z',
  'M31 75L-3 49L-25 63L-13 29L-31 20L-3 6L32 43Z'
];
function cosmicFace({source,cosmic,level}){
  const v=Island.galaxies[source],gold='#ffde78',max=level===3;
  const wing=`<path d="${sails[cosmic-1]}" fill="${v.light}"/>
    <path d="M25 66L-8 34L30 50Z" fill="${v.accent}"/>
    <path d="M-10 15L-5 25L4 28L-5 32L-9 41L-14 32L-23 28L-14 25Z" fill="${max?gold:v.dark}" stroke-width="2"/>`;
  const mantle=`<path d="M17 63L-2 109L28 100L50 126L72 100L102 109L83 63Z" fill="${v.dark}" stroke="${gold}" stroke-width="4"/>
    ${wing}<g transform="translate(100 0) scale(-1 1)">${wing}</g>`;
  const medallion=`<path d="M23 77Q50 88 77 77L50 107Z" fill="${v.dark}" stroke="${gold}"/>
    <path d="M50 75L61 88L50 103L39 88Z" fill="${v.accent}"/><circle cx="48" cy="85" r="3" fill="white" stroke="none"/>`;
  const orbit=`<circle cx="50" cy="46" r="72" fill="${v.dark}" stroke="${gold}" stroke-width="5"/>
    <circle cx="50" cy="46" r="64" stroke="${v.light}" stroke-dasharray="2 9" fill="none" stroke-width="5"/>
    <ellipse cx="50" cy="47" rx="99" ry="32" fill="none" stroke="${v.accent}" stroke-width="6" transform="rotate(-25 50 47)"/>
    <path d="M-20 93L-29 114L-36 93L-52 86L-34 80L-27 59L-19 80L-4 85Z" fill="${gold}"/>`;
  const crown=`<path d="M28 5L12-28L35-20L50-48L65-20L88-28L72 5Q50-4 28 5Z" fill="${gold}"/>
    <path d="M50-37L56-21L70-15L56-10L50 3L44-10L30-15L44-21Z" fill="${v.dark}"/>
    <circle cx="50" cy="-16" r="5" fill="${v.accent}"/>`;
  const frame=['','-10 -12 120 119','-39 -23 178 162','-55 -54 210 188'][level];
  return `<svg class="keeperFace cosmicFace" data-cosmic="${cosmic}" data-form="${level}" viewBox="${frame}" aria-hidden="true">
    <g stroke="#302049" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
      ${max?orbit:''}${level>1?mantle:''}${WorldArt.nova(v,true)}${level>1?medallion:''}${max?crown:''}
    </g></svg>`;
}
