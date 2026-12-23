// One silhouette and one inlaid emblem per island. The two dyes and the
// split cape belong to this outfit, independent of the usual hat and scarf.
const dye=['','#247ed5','#9c45c0','#19b8a0','#5759c6','#69aa31','#8765ee','#e58328','#cb4e5e','#218aa5','#ce477e','#e9a11b'];
const ink='#523353',gold='#ffdc74';
const shapes=[
  '',
  '<path d="M26 45Q8 41 7 15Q23 13 41 32L56 40M144 45Q162 41 163 15Q147 13 129 32L114 40"/><path d="M31 55L30 29L58 41L85 9L112 41L140 29L139 55Z"/>',
  '<path d="M25 58Q16 28 24 5Q46 10 62 38H108Q124 10 146 5Q154 28 145 58Z"/><path fill="#ffc6b2" d="M35 40L31 19L51 38M135 40L139 19L119 38"/>',
  '<circle cx="39" cy="30" r="23"/><circle cx="131" cy="30" r="23"/><g fill="#ffdcc0"><circle cx="39" cy="30" r="12"/><circle cx="131" cy="30" r="12"/></g>',
  '<path d="M27 52L38 7L68 35L100 31L132 7L143 52Z"/><path d="M118 25Q89 10 111 1Q81 3 94 28Z" fill="#ffdb72"/>',
  '<path d="M18 51L25 23L49 30L51 7L75 18L86 1L105 20L122 10L124 33L148 24L151 55Z"/>',
  '<path d="M53 38Q34 12 5 8Q5 25 17 30Q8 37 39 49M117 38Q136 12 165 8Q165 25 153 30Q162 37 131 49" fill="#e9f9ff"/><path d="M68 35L85 1L101 35L91 39Z" fill="#ffde88"/>',
  '<path d="M21 55Q5 19 38 19Q49 0 67 12Q85 -2 103 12Q121 0 132 19Q165 19 149 55Z" fill="#fff2cf"/><path d="M47 19Q16 7 22 35Q32 48 42 34M123 19Q154 7 148 35Q138 48 128 34" fill="#e29142"/>',
  '<path d="M25 54Q17 30 26 9Q55 5 62 34M145 54Q153 30 144 9Q115 5 108 34"/><path d="M78 35V14Q57 27 59 10Q63 1 85 12Q107 1 111 10Q113 27 92 14V35Z" fill="#ffcf60"/>',
  '<path d="M18 55L85 6L152 55L113 49L86 27L62 47Z"/><path d="M19 55L11 19L72 39L85 13L98 39L159 19L151 55Z" fill="#fff2cd"/>',
  '<path d="M24 60V33Q85 -7 146 33V60Z"/><path d="M9 44L85 7L161 44L152 55L85 37L18 55Z" fill="#ffbb59"/>'
];
const charms=['','',
  '<path d="M-9 6Q-5 3 -6 -3A6 6 0 0 1 6 -3Q5 3 9 6ZM-2 9H2"/>',
  '<path d="M0 -10Q17 8 0 10Q-17 8 0 -10Z"/>',
  '<path d="M6 -9V5A5 4 0 1 1 0 2V-6L6 -9Z"/>',
  '<path d="M-7 8Q-14 -6 8 -9Q12 10 -7 8ZM-7 8L2 -2"/>',
  '<path d="M0 -11L4 -3L11 0L4 4L0 11L-4 4L-11 0L-4 -3Z"/>',
  '<path d="M-7 9V0Q-13 -10 -2 -9H3Q13 -10 7 0V9Z"/>',
  '<circle r="9"/><path d="M0 -6V0L5 3" fill="none"/>',
  '<path d="M-10 -2L10 -9L4 9L-1 3L-4 7V2Z"/>',
  '<path d="M-4 -9H4M-5 8H5M0 8V11"/><ellipse rx="8" ry="6"/>',
  '<path d="M-10 0Q0 -17 10 0Z M0 0V7Q-3 11 -5 7" />'
];
const styles=new Map();
export function costume(key){
  if(styles.has(key))return styles.get(key);
  if(typeof key!=='string'||!/^([1-9]|10)-([2-9]|1[01])$/.test(key))return;
  const [a,b]=key.split('-').map(Number);
  if(!shapes[a]||!charms[b]||a>=b)return;
  const main=dye[a],trim=dye[b];
  const crown=`<g stroke="${ink}" stroke-width="3.2" fill="${main}">
    ${shapes[a]}
    <path d="M22 59Q26 21 85 23Q144 21 148 59Q89 42 22 59Z" fill="${main}"/>
    <path d="M85 23Q144 21 148 59Q117 50 85 51Z" stroke="none" fill="${trim}"/>
    <path d="M23 58Q85 39 147 58" stroke="${gold}" stroke-width="6" fill="none"/>
    <path d="M41 43L61 37M129 43L109 37" stroke="#fff6d1" stroke-width="4"/>
    <g transform="translate(85 37)"><circle r="18" fill="${gold}"/><circle r="13" fill="${trim}" stroke="none"/>
    <g stroke-width="2.1" fill="#fff7d6">${charms[b]}</g></g></g>`;
  const cape=`<g stroke="${ink}"><path d="M85 106Q21 71 4 146L34 140L49 153L84 132L121 153L136 140L166 146Q149 71 85 106Z" fill="${main}"/>
    <path d="M84 106Q149 71 166 146L136 140L121 153L84 132Z" fill="${trim}"/>
    <path d="M10 139L35 134L49 145L66 134M160 139L135 134L121 145L104 134" fill="none" stroke="${gold}" stroke-width="5"/></g>`;
  const suit={crown,cape,scarf:trim,brooch:`<path d="M92 114L97 124L110 126L101 134L103 145L92 140L81 145L83 134L74 126L87 124Z" fill="${gold}" stroke="${ink}"/><circle cx="92" cy="130" r="5" fill="${main}" stroke="none"/>`};
  styles.set(key,suit);return suit;
}
export const model=key=>WorldArt.fruit({hat:0,scarf:0},0,costume(key));
