'use strict';
const paints=['#378df4','#7461df','#18afaa','#e6688d'];
const moonStar='<path d="m0-9 2.6 6.2L9-2 4 2.5 5.5 9 0 5.6-5.5 9-4 2.5-9-2-2.6-2.8Z" fill="#ffda66"/>';
const pin=(x,y,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+moonStar+'</g>';
const finery=[
  '<path d="M55 52 47 29q29-21 60-7l-8 28Z" fill="#fffcf2"/><path d="M53 41q19-11 49-5l-2 10q-29-4-44 6Z" fill="#1567d0"/>'+pin(79,34,.9),
  '<path d="m121 101-6 23 12-6 8 6 1-24" fill="#ff5f42"/><circle cx="129" cy="99" r="15" fill="#f39a3b"/>'+pin(129,98,1.2),
  '<path d="M93 121q30 13 55 5l-5 9 7 7q-44-1-65-12Z" fill="#f15e46"/><path d="M52 119q38 13 63-9l6 12q-28 25-70 7Z" fill="#ff7955"/><path d="m64 124 1 8m37-12 5 9" stroke="#ffe7a2"/>',
  '<path d="m34 79 21-4 85-4" stroke="#ffe8a6" stroke-width="9"/><g stroke="#774a31"><circle cx="78" cy="80" r="19" fill="#55ddff" fill-opacity=".4"/><circle cx="43" cy="82" r="14" fill="#55ddff" fill-opacity=".55"/></g><path d="m67 78 7-9m-40 13 7-7" stroke="white"/>',
  '<circle cx="157" cy="61" r="4" fill="#fff7a5"/><path fill="#ffda58" d="M157 66a14 14 0 1 0 11 25q-16 0-11-25Z"/>',
  '<path d="M49 53 36 22l28 8L75 7l17 20 20-12-9 30q-35-1-54 8Z" fill="#ffcd39"/><path d="m75 24 8 9-7 8-8-7Z" fill="#ef6252"/><circle cx="35" cy="21" r="4" fill="#ffe88c"/><circle cx="112" cy="14" r="4" fill="#ffe88c"/><circle cx="75" cy="7" r="5" fill="#ffe88c"/>'
];
function whale(data){
  return '<svg class="whale" viewBox="0 0 214 153" aria-label="星鯨小澄" role="img">'+
    '<g stroke="#142b59" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="'+paints[data.paint]+'">'+
    '<path d="M63 115q-8 29-28 23 7-18 8-33Z" fill="#2375ca"/>'+
    '<path d="M23 89C19 39 83 20 124 47q36 23 51 8-22-6-19-31 23 0 25 19 9-20 28-18 0 23-20 31-3 58-71 71-84 17-95-38Z"/>'+
    '<path d="M24 92q20 25 65 10t88-17q-25 41-80 45-57 6-73-38Z" fill="#fff9e7"/>'+
    '<path d="M54 107q6 11 15 14m2-15q5 11 13 17m3-16q5 11 10 14" fill="none" stroke="#c0dcec" stroke-width="2"/>'+
    '<path d="M112 91q24-4 41 25 3 11-9 10-23-2-36-23"/>'+
    '<path d="M34 89q9 7 17 0" fill="none"/><ellipse cx="78" cy="80" rx="8" ry="11" fill="#102248"/><circle cx="76" cy="76" r="4" fill="white" stroke="none"/>'+
    '<ellipse cx="90" cy="92" rx="9" ry="4" fill="#ffb0a6" stroke="none"/><path d="M38 66q7-10 18-12" stroke="white" opacity=".72"/>'+
    '<g stroke="none">'+pin(116,64,.8)+pin(136,77,.48)+pin(103,75,.3)+'</g>'+
    [0,2,1].map(n=>finery[data.worn[n]]||'').join('')+'</g></svg>';
}
const icons=[
  '<path fill="#ff774a" d="M16 36h40l4 22H12Z"/><path d="m22 36 2-13h24l2 13Z" fill="#ffedc0"/><path d="M18 23 36 8l18 15Z" fill="#ff774a"/><path d="M16 46h40" stroke="#fff5cf" stroke-width="7"/><path d="M31 36V23h10v13Z" fill="#ffc837"/><path d="M10 57q7-7 17 0 8 5 17 0t18 0" stroke="#6fe6fb" stroke-width="6"/>',
  '<circle cx="36" cy="34" r="7" fill="#ffd35a"/><path stroke="#f9fffd" stroke-width="5" d="M22 23q-9 10 0 23m27-23q9 10 0 23M14 15Q-1 34 14 54m44-39q15 19 0 39"/><path d="m36 42-9 20h18Z" fill="#6deddf"/>',
  '<path d="M25 10h22v9h-4v10l15 24q3 9-8 9H22q-12 0-7-10l14-23V19h-4Z" fill="#e8fcff"/><path d="M22 44q10-8 18-1l9-2 8 13q2 7-8 7H22q-10 0-7-7Z" fill="#b597fe"/><circle cx="32" cy="51" r="4" fill="#fff"/><circle cx="41" cy="35" r="3" fill="#c29afe"/>',
  '<path d="M34 46V8l-24 38Z" fill="#fff6d0"/><path d="M39 13v33h24Z" fill="#ff975a"/><path d="M8 50h56L51 62H19Z" fill="#f4b249"/><path d="M38 11h12l-12 8Z" fill="#ff6152"/>',
  '<path d="m33 36-14 27m14-27 14 27M7 39l18-9 5 10-18 9Z" stroke="#e4f8ff" stroke-width="4"/><path d="M19 27 54 9l11 21-36 16Z" fill="#6cd0fa"/><path d="m44 13 10 21" stroke="#fff5c7" stroke-width="6"/>'+pin(15,14,.8),
  '<path fill="#ffbc64" d="M10 60h52V32Q62 7 36 7T10 32Z"/><path fill="#594d97" d="M21 60h30V32a15 15 0 0 0-30 0Z"/>'+pin(36,35,1.2)+'<path d="M6 62h60" stroke="#ffe397" stroke-width="6"/>'
];
const towerIcon=i=>'<svg class="towerIcon" viewBox="0 0 72 72" aria-hidden="true"><g stroke="#0e2750" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" fill="none">'+icons[i]+'</g></svg>';
const starIcon='<svg aria-hidden="true" viewBox="-11 -11 22 22" class="starIcon">'+moonStar+'</svg>';
