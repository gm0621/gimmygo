// One drawing for the work in progress, the album and the lit wishes.
const rabbit='<path d="M56 69C41 33 58 28 66 59C67 26 87 36 77 66Q97 85 81 99L43 100Q29 91 13 96L38 81Q41 70 56 69Z" transform="translate(18 -3)"/><circle cx="59" cy="83" r="9" fill="#fff9d8"/>';
const whale='<path d="M48 76Q53 49 86 55Q103 59 111 79L123 67L121 83L114 94Q56 115 48 76Z"/><path d="M73 55Q70 41 59 43M78 54Q81 39 90 43" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M54 82Q83 91 105 84Q80 103 59 89Z" fill="#fff1bd"/>';
const border='<path d="M0 0L-4 10L-14 14L-4 18L0 29L4 18L14 14L4 10Z" fill="#ffe66e" stroke="#9f5434" stroke-width="2"/>';
export function shade(bits='',on=true){
  const [shape,blue,animal,river]=bits;
  const diamond=shape==='1',cold=blue==='1',unpainted=blue===undefined;
  const [trim,body,panel,ink]=!on?['#8785bf','#5c6095','#454778','#adafe1']:
    unpainted?['#d5994d','#fff2cc','#fffaf1','#774661']:
    cold?['#31cdb4','#2981c8','#adefff','#243376']:['#ff9c42','#ed5359','#fff399','#932f4e'];
  const edge=diamond?'M80 16L142 74L80 136L18 74Z':'M52 27C-2 44 1 108 52 126H108C159 108 162 44 108 27Z';
  const seams=diamond?'M80 20L45 74L80 132L115 74Z':'M65 25C30 43 33 110 65 128M95 25C130 43 127 110 95 128';
  const base=river==='1'?'<path fill="#ef944a" d="M8 117Q80 145 151 117L128 145H33Z"/><path d="M12 147Q25 137 40 146T71 146T102 146T134 146L150 142" stroke="#79ebed" stroke-width="7" fill="none"/>':
    river==='0'?'<path fill="none" d="M14 143L31 104M146 143L129 104M29 119H131"/>'+[22,80,138].map(x=>`<g transform="translate(${x} 119)">${border}</g>`).join(''):
    '<path d="M80 119V149" stroke="#e48146" stroke-width="8"/>';
  const motif=animal===undefined?'':(animal==='0'?rabbit:whale)+`<circle cx="${animal==='0'?92:64}" cy="${animal==='0'?74:71}" r="4.5" fill="white"/>`;
  return `<g stroke="#352046" stroke-linecap="round" stroke-linejoin="round" stroke-width="4.5">
    <path d="M63 25Q80 -11 97 25" fill="none" stroke="#ffcd65" stroke-width="7"/>
    <path d="${edge}" fill="${body}"/><path d="${seams}" fill="none" stroke="${trim}" stroke-width="6"/>
    <path d="${edge}" fill="${panel}" transform="translate(80 75) scale(.76) translate(-80 -75)" stroke="${trim}" stroke-width="3"/>
    <g stroke="none" fill="${ink}" color="${ink}">${motif}</g>
    <g fill="${trim}"><rect x="49" y="20" width="62" height="12" rx="5"/><rect x="49" y="119" width="62" height="12" rx="5"/></g>${base}
    </g>`;
}
export const lanternBadge=(bits,on=true)=>`<span class="lanternBadge"><svg viewBox="0 0 160 160" aria-hidden="true">${shade(bits,on)}</svg></span>`;
