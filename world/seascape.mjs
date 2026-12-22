// Original island characters and sets. Keep SVG paint servers local to each scene.
const palette=[
 ['#273b92','#5688eb','#ffbe72','#b0edff','#6dbde2'],
 ['#322575','#8649ac','#ec98bf','#ffc1ee','#ce70d5'],
 ['#181f5f','#3e589a','#70d4c4','#ffa076','#ed5561'],
 ['#16255f','#3558b0','#a381ec','#55d4ff','#4279d2']
];
const sparkle=(x,y,s)=>'<path transform="translate('+x+' '+y+') scale('+s+')" fill="#fff8ab" d="M0 -10Q1 -1 7 0Q1 1 0 10Q-1 1 -7 0Q-1 -1 0 -10"/>';
const eyes='<g fill="#252251" stroke="none"><ellipse cx="73" cy="99" rx="7" ry="10"/><ellipse cx="132" cy="99" rx="7" ry="10"/><g fill="white"><circle cx="75" cy="95" r="3"/><circle cx="134" cy="95" r="3"/></g><g fill="#ff839b"><ellipse cx="56" cy="114" rx="10" ry="5"/><ellipse cx="148" cy="114" rx="10" ry="5"/></g></g><path d="M91 106Q101 113 113 106Q110 120 102 120T91 106Z" fill="#f87385" stroke-width="3"/>';
const crown='<path d="M72 43L62 11L86 25L100 2L117 25L141 11L132 43Z" fill="#ffb737"/><path d="M74 37Q101 29 130 37" fill="none" stroke="#fff58c" stroke-width="7"/><path d="M103 14L111 26L101 35L93 25Z" fill="#ff6687" stroke="#ffe96f" stroke-width="3"/>';
const bodies=[
  '<path d="M40 127Q5 129 7 95Q8 73 32 74Q25 44 61 47C68 6 144 4 146 50Q183 45 177 81Q213 89 193 122Q182 140 154 134Q129 163 101 140Q63 163 40 127Z"/><path d="M24 108Q28 123 51 115Q71 144 100 128Q130 144 149 122Q177 132 183 107" fill="none" stroke="#f6fcff" stroke-width="9"/><g fill="#fcc44a"><path d="M46 53Q94 17 157 52L151 67Q96 54 51 70Z"/><circle cx="72" cy="55" r="21"/><circle cx="125" cy="55" r="21"/></g><g fill="#278bb4" stroke-width="3"><circle cx="72" cy="55" r="14"/><circle cx="125" cy="55" r="14"/></g><path d="M66 56l8-8m45 8 8-8" stroke="#cdfeff" stroke-width="5"/>',
  '<g stroke-width="19" stroke="#eca5ff" fill="none"><path d="M53 115Q63 148 38 157M84 119Q65 170 91 171M114 124Q144 159 118 170M146 125Q145 153 166 157"/></g><path d="M15 109C16 -6 186 -3 189 108Q181 147 152 129Q132 147 103 131Q68 150 46 129Q10 148 15 109Z"/><path d="M33 73Q46 44 75 43" fill="none" stroke="#fff3fd" stroke-width="12"/><g fill="#fcffce" stroke="none"><circle cx="140" cy="56" r="10"/><circle cx="160" cy="71" r="6"/><circle cx="115" cy="47" r="6"/></g>'+crown,
  '<path d="M54 121Q22 95 23 75M151 121Q181 95 183 75M56 123L34 148L19 130M145 123L166 148L184 130" fill="none" stroke="#fd857c" stroke-width="13"/><path d="M44 63Q36 18 15 27L24 52L0 44Q-12 95 32 89ZM158 63Q166 18 187 27L178 52L202 44Q214 95 170 89Z"/><path d="M37 110Q27 55 100 54Q173 55 166 113Q152 157 100 152Q41 153 37 110Z"/><path d="M108 12Q63 37 129 55Q92 82 75 49Q66 21 108 12Z" fill="#ffda46"/>',
  '<path d="M149 94Q179 93 188 66Q174 27 203 26L207 51Q225 33 237 44Q233 69 207 70Q210 141 124 150Q33 161 25 105C18 29 136 9 149 94Z"/><path d="M34 117Q91 144 157 118Q141 151 95 150Q52 151 34 117Z" fill="#ecfdff" stroke="none"/><path d="M153 105Q195 108 179 140Q156 136 146 124M45 109Q18 107 14 139Q37 136 51 124" stroke-width="4"/>'+crown
];
function guardian(id,paint){
  return '<g fill="'+paint+'" stroke="#25235b" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">'+bodies[id]+eyes+'</g>';
}
export function cameo(id){
  return '<svg aria-hidden="true" viewBox="-9 -5 240 189">'+guardian(id,palette[id][3])+'</svg>';
}
// Little Mi-Li is identified by the coral scarf instead of the king's crown.
function littleWhale(){
  return '<g stroke="#193172" stroke-width="5" stroke-linejoin="round"><path d="M166 83Q183 81 191 65Q160 36 180 22Q201 33 202 52Q219 29 237 44Q232 66 208 70Q198 139 112 151Q32 168 21 110C8 17 139 2 166 83" fill="#57d4f6"/><path d="M31 120Q104 149 167 113Q137 146 89 150Q48 148 31 120" fill="#fff8e6" stroke="none"/><path d="M27 124Q97 178 176 104L181 116Q88 199 23 131Z" fill="#ff7547"/><path d="M48 106Q21 98 17 135Q40 133 51 119M149 103Q178 112 163 141Q134 138 132 129" fill="#259edc"/><path d="M97 39Q82 19 64 24Q51 2 86 10L100 33Q102 -4 131 4Q159 14 123 23Z" fill="#beffff" stroke-width="3"/><path d="M47 71Q54 56 73 54" fill="none" stroke="white" stroke-width="8" stroke-linecap="round"/>'+eyes+'</g>';
}
export function seascape(id,key='scene',number=1){
  const [night,sky,dusk,top,bottom]=palette[id];
  const fill=k=>'url(#'+key+k+')';
  const gradient=(k,a,b,c)=>'<linearGradient id="'+key+k+'" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset=".64" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>';
  const hero=number<4||number===28?littleWhale():guardian(id,fill('pet'));
  const friend=number<4||number===28||key==='ribbon'?'':'<g transform="translate(65 131) scale(.38)">'+littleWhale()+'</g>';
  const stars=Array.from({length:60},(_,i)=>'<circle cx="'+(i*113%600)+'" cy="'+(i*i*13%145)+'" r="'+(i%3+1)*.65+'" opacity=".'+(4+i%6)+'"/>').join('');
  return `<svg viewBox="0 0 600 228" aria-hidden="true" class="voyScene"><defs>
    ${gradient('air',night,sky,dusk)}${gradient('pet',top,top,bottom)}${gradient('sea','#449fe1','#1954ac','#203579')}
    <radialGradient id="${key}glow"><stop stop-color="#fffeb1"/><stop offset="1" stop-color="#fff2a5" stop-opacity="0"/></radialGradient>
    </defs><rect width="600" height="195" fill="${fill('air')}"/><g fill="white">${stars}</g>
    <path d="M0 175C70 80 113 174 201 116S420 18 598 110" fill="none" stroke="#b6f4ff" stroke-width="2" stroke-dasharray="3 9" opacity=".54"/>
    <circle cx="461" cy="86" r="60" fill="${fill('glow')}"/><circle cx="461" cy="86" r="33" fill="#fff1ac"/>
    <path fill="#eefaff" opacity=".34" d="M305 116q-3-25 25-23q16-53 63-9q20-7 28 12q34-6 36 20ZM424 150q2-20 26-19q18-28 46-5q39-15 50 24Z"/>
    <path d="M0 180L55 121L88 165L150 149L180 180L341 180L416 136L450 170L521 124L565 146L600 104V203H0Z" fill="#434a99"/>
    <path d="M0 175H600V228H0Z" fill="${fill('sea')}"/>
    <path d="M3 185H578M68 195H206M238 212H323M170 221H252M324 184H356M308 197H456M543 219H590" stroke="#8ce7f4" stroke-width="4" stroke-linecap="round" opacity=".64"/>
    <path d="M497 96L259 169L229 204Z" fill="#fff1af" opacity=".43"/>
    <path d="M400 206L437 157L474 152L497 122L567 145L600 112V229H352Z" fill="#1d2767"/>
    <path d="M443 170Q436 121 483 146Q539 102 568 135Q582 110 600 122V151Q519 131 443 170Z" fill="#207e88"/>
    <g transform="translate(463 66)" stroke-linejoin="round" stroke="#253169" stroke-width="3">
    <path d="M21 39H49L58 91H11Z" fill="#fff6d5"/><path d="M20 53L50 45L52 58L17 67ZM16 75L53 65L55 77L14 87Z" fill="#f76159" stroke="none"/>
    <path d="M22 20H48V41H22Z" fill="#fff889"/><path d="M12 21L35 3L57 21ZM14 41H55V46H14Z" fill="#fb6654"/>
    <circle cx="35" cy="32" r="34" fill="${fill('glow')}" stroke="none"/></g>
    <path d="M0 228V136L67 166L91 158L178 228Z" fill="#162961"/>
    <g class="voyDrift"><g transform="translate(150 16) scale(1.09)">${hero}</g>${friend}</g>
    <g class="voyLights">${sparkle(126,89,1.5)}${sparkle(376,60,1)}${sparkle(400,147,1.7)}${sparkle(72,42,.9)}${sparkle(563,78,.8)}${sparkle(140,173,.84)}</g></svg>`;
}
