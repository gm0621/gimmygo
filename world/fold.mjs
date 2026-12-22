// Keep the unchosen parts as white paper until the player makes a fold.
export function dragon(bits=''){
  const [horns,tone,mark,travel]=bits;
  const [light,body,shade]=tone===undefined?['#fffef1','#fff1c7','#cab3b2']:
    tone==='0'?['#ffdf8d','#ff9758','#d95240']:['#9ff6c2','#48d2ad','#118997'];
  const mirror=piece=>piece+'<g transform="translate(156) scale(-1 1)">'+piece+'</g>';
  const head=horns===undefined?'':mirror(horns==='0'?
    '<path d="M47 42L37 5L65 34Z" fill="#ffcb37"/><path d="M45 20L53 26" stroke="#d97325"/>':
    '<path fill="#ffcf5a" d="M44 41L34 23L21 20L18 9L36 14L40 3L49 6L46 20L57 36Z"/>');
  const wings=travel==='0'?mirror(`<path fill="${light}" d="M65 92L4 54L11 102L30 95L39 118L57 109Z"/><path fill="${shade}" d="M7 59L54 97L30 95Z" stroke="none"/><path d="M29 94L8 61M29 94L53 98" fill="none" stroke-width="2"/>`):'';
  const tail=travel==='1'?`<path d="M88 112Q137 131 139 72Q164 142 85 138Z"/><path fill="${light}" d="M138 89L117 72L117 51L137 65L153 43L152 74Z"/><path fill="${shade}" stroke="none" d="M139 84L137 66L151 50Z"/>`:'';
  const emblem=mark===undefined?'':mark==='0'?
    '<path fill="#ffe045" d="M78 84L85 97L101 99L90 110L92 125L78 117L64 125L66 110L55 99L71 97Z"/>':
    '<path fill="#ff5880" d="M78 124L55 102Q53 80 78 94Q103 80 101 102Z"/><path d="M64 98l5 -2" stroke="#ffdecc"/>';
  return `<g stroke="#3e2751" stroke-width="3.8" fill="${body}" stroke-linejoin="round" stroke-linecap="round">
    ${tail}${wings}
    <path d="M50 65L107 65L116 115L94 137H57L39 113Z"/><path fill="${light}" stroke="none" d="M49 113L78 79L105 113L89 135H62Z"/>
    ${mirror(`<path fill="${shade}" d="M44 120L63 126L60 139H35Z"/><path d="M46 80L32 98L47 111L56 90Z"/>`)}
    ${emblem}${head}
    <path d="M35 54L15 29L50 35L77 23L104 35L140 29L121 54L127 70L105 86L52 86L28 70Z"/>
    <path fill="${shade}" stroke="none" d="M20 33L47 37L36 50ZM136 33L109 37L120 50Z"/>
    <path fill="${light}" stroke="none" d="M51 37L77 25L105 37L78 52ZM31 69L52 68L78 62L104 68L124 69L104 84H53Z"/>
    ${mirror('<ellipse fill="#342447" stroke="none" cx="54" cy="56" rx="6" ry="8"/><circle cx="56" cy="53" r="2.4" stroke="none" fill="white"/><path d="M40 67h10" stroke="#f47385" stroke-width="6"/>')}
    <path d="M69 67Q78 74 87 67Q79 84 69 67" fill="#ff7781" stroke-width="2.5"/></g>`;
}
export const dragonBadge=bits=>`<span class="paperBadge"><svg aria-hidden="true" viewBox="0 0 156 146">${dragon(bits)}</svg></span>`;
