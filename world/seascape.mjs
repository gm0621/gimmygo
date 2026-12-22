// Original island characters and sets. Keep SVG paint servers local to each scene.
const palette=[
 ['#273b92','#5688eb','#ffbe72','#b0edff','#6dbde2'],
 ['#322575','#8649ac','#ec98bf','#ffc1ee','#ce70d5'],
 ['#181f5f','#3e589a','#70d4c4','#ffa076','#ed5561'],
 ['#16255f','#3558b0','#a381ec','#55d4ff','#4279d2'],
 ['#238ad0','#77d9ef','#ffe797','#ffae55','#e65d32'],
 ['#257a98','#50cfca','#ffe28d','#9ce95d','#43bc95'],
 ['#613baf','#fa8795','#ffcc86','#cca5ff','#9262ca'],
 ['#1f2361','#3c579c','#f898c3','#6de5de','#3a94d3'],
 ['#7450c1','#ff929b','#ffe4b2','#ffe7ed','#ff80ac'],
 ['#1976a9','#46c6c6','#ffebb0','#97f5cc','#36bca0'],
 ['#ac447c','#ff845b','#ffe391','#ffdf72','#ffaa36'],
 ['#302c82','#8061ce','#60ebee','#cfb9ff','#8483f6'],
 ['#432681','#c458a5','#ffc48f','#ffde9b','#fc8864'],
 ['#133e63','#2e9e94','#c1ffbd','#fffee8','#b0edce'],
 ['#1c357f','#498edf','#a3f5fa','#509bfa','#5f67c8'],
 ['#251952','#6351ba','#ff90af','#c8befc','#787cd5']
];
const sparkle=(x,y,s)=>'<path transform="translate('+x+' '+y+') scale('+s+')" fill="#fff8ab" d="M0 -10Q1 -1 7 0Q1 1 0 10Q-1 1 -7 0Q-1 -1 0 -10"/>';
const eyes='<g fill="#252251" stroke="none"><ellipse cx="73" cy="99" rx="7" ry="10"/><ellipse cx="132" cy="99" rx="7" ry="10"/><g fill="white"><circle cx="75" cy="95" r="3"/><circle cx="134" cy="95" r="3"/></g><g fill="#ff839b"><ellipse cx="56" cy="114" rx="10" ry="5"/><ellipse cx="148" cy="114" rx="10" ry="5"/></g></g><path d="M91 106Q101 113 113 106Q110 120 102 120T91 106Z" fill="#f87385" stroke-width="3"/>';
const crown='<path d="M72 43L62 11L86 25L100 2L117 25L141 11L132 43Z" fill="#ffb737"/><path d="M74 37Q101 29 130 37" fill="none" stroke="#fff58c" stroke-width="7"/><path d="M103 14L111 26L101 35L93 25Z" fill="#ff6687" stroke="#ffe96f" stroke-width="3"/>';
const bodies=[
  '<path d="M40 127Q5 129 7 95Q8 73 32 74Q25 44 61 47C68 6 144 4 146 50Q183 45 177 81Q213 89 193 122Q182 140 154 134Q129 163 101 140Q63 163 40 127Z"/><path d="M24 108Q28 123 51 115Q71 144 100 128Q130 144 149 122Q177 132 183 107" fill="none" stroke="#f6fcff" stroke-width="9"/><g fill="#fcc44a"><path d="M46 53Q94 17 157 52L151 67Q96 54 51 70Z"/><circle cx="72" cy="55" r="21"/><circle cx="125" cy="55" r="21"/></g><g fill="#278bb4" stroke-width="3"><circle cx="72" cy="55" r="14"/><circle cx="125" cy="55" r="14"/></g><path d="M66 56l8-8m45 8 8-8" stroke="#cdfeff" stroke-width="5"/>',
  '<g stroke-width="19" stroke="#eca5ff" fill="none"><path d="M53 115Q63 148 38 157M84 119Q65 170 91 171M114 124Q144 159 118 170M146 125Q145 153 166 157"/></g><path d="M15 109C16 -6 186 -3 189 108Q181 147 152 129Q132 147 103 131Q68 150 46 129Q10 148 15 109Z"/><path d="M33 73Q46 44 75 43" fill="none" stroke="#fff3fd" stroke-width="12"/><g fill="#fcffce" stroke="none"><circle cx="140" cy="56" r="10"/><circle cx="160" cy="71" r="6"/><circle cx="115" cy="47" r="6"/></g>'+crown,
  '<path d="M54 121Q22 95 23 75M151 121Q181 95 183 75M56 123L34 148L19 130M145 123L166 148L184 130" fill="none" stroke="#fd857c" stroke-width="13"/><path d="M44 63Q36 18 15 27L24 52L0 44Q-12 95 32 89ZM158 63Q166 18 187 27L178 52L202 44Q214 95 170 89Z"/><path d="M37 110Q27 55 100 54Q173 55 166 113Q152 157 100 152Q41 153 37 110Z"/><path d="M108 12Q63 37 129 55Q92 82 75 49Q66 21 108 12Z" fill="#ffda46"/>',
  '<path d="M149 94Q179 93 188 66Q174 27 203 26L207 51Q225 33 237 44Q233 69 207 70Q210 141 124 150Q33 161 25 105C18 29 136 9 149 94Z"/><path d="M34 117Q91 144 157 118Q141 151 95 150Q52 151 34 117Z" fill="#ecfdff" stroke="none"/><path d="M153 105Q195 108 179 140Q156 136 146 124M45 109Q18 107 14 139Q37 136 51 124" stroke-width="4"/>'+crown,
  '<path d="M140 145Q200 170 202 65L217 77Q235 150 161 158" fill="#fa8436"/><path d="M202 65L194 97L208 93L207 114L220 100L218 60L202 38Z" fill="#fff1c9"/><path d="M37 86Q13 1 35 7L84 44Q101 40 120 44L172 7Q191 6 166 88L183 110Q158 150 103 153Q49 151 22 110Z"/><path d="M44 59L38 26L67 49M161 59L165 26L141 49" fill="#fe7787" stroke="none"/><path d="M29 110Q61 99 101 124Q143 99 176 110Q109 180 29 110" fill="#fff9e7" stroke="none"/><path d="M47 133Q100 154 154 133L148 151Q104 172 54 151Z" fill="#147c86"/><circle cx="102" cy="156" r="15" fill="#ffce32"/><path d="M95 161H109M102 161V170"/><path d="M60 54L70 31Q102 20 136 31L145 55Z" fill="#165983"/><path d="M48 55H155Q145 73 103 72T48 55Z" fill="#2388a9"/><circle cx="102" cy="44" r="10" fill="#ffdc61"/>',
  '<path d="M50 133L35 161H80L84 144M155 133L170 161H125L120 144" fill="#ffba24"/><path d="M28 90C9 28 65 21 88 56L114 56C139 19 194 34 175 91C203 167 4 167 28 90Z"/><path d="M47 131Q99 103 156 131Q105 166 47 131" fill="#feffcb" stroke="none"/><path d="M32 75Q95 32 176 75Q201 58 164 47Q144 26 104 32L116 47L83 32Q-1 44 32 75Z" fill="#14a97d"/><path d="M49 54L77 48M138 46L162 55" stroke="#82f53e"/><path d="M104 9Q78 40 104 45Q130 40 104 9" fill="#6cecff"/><path d="M50 139Q93 166 154 139M132 151L144 167" stroke="#ef5764" stroke-width="10" fill="none"/>',
  '<path d="M77 146L70 164M123 146L130 164" stroke="#ffbc4c" stroke-width="16"/><path d="M30 74L19 23L66 37Q100 19 138 37L184 23L174 74C219 199 -16 199 30 74Z"/><path d="M30 109Q5 122 12 152L46 144M169 108Q211 110 213 137L169 143" fill="#9671d6"/><path d="M99 76C47 29 14 117 55 132Q98 164 148 131C188 106 151 28 99 76Z" fill="#fff5d3" stroke="none"/><g fill="none" stroke="#774382"><circle cx="70" cy="96" r="26"/><circle cx="134" cy="96" r="26"/><path d="M96 92L108 92"/></g><path d="M37 24L102 2L169 24L102 46Z" fill="#444183"/><path d="M153 29V52" stroke="#ffbe31"/><circle cx="153" cy="57" r="7" fill="#ffba43"/>',
  '<path d="M143 122Q160 83 187 84L185 101L214 92L206 113L226 125L166 146Z" fill="#c78fff"/><path d="M39 86L1 64L8 99L35 111M166 84L204 62L194 99L167 110" fill="#64c7cd"/><path d="M69 57Q30 43 36 9Q63 33 83 28L100 55M130 57Q170 35 166 7Q145 31 127 28L107 59" fill="#ffd359"/><path d="M29 116Q23 40 99 39Q173 39 176 117Q173 153 104 157T29 116"/><path d="M60 131Q105 117 144 131L150 149Q104 166 52 149Z" fill="#fff9c1" stroke="none"/><circle cx="101" cy="43" r="27" fill="#ffcd4f"/><circle cx="101" cy="43" r="19" fill="#fffbd8" stroke="none"/><path d="M101 30V43L113 47" fill="none"/><path d="M45 76L56 66M151 66L162 76" stroke="#ecffff"/>'
];
bodies.push(
  '<path d="M46 79C-9 2 70 -23 82 63L122 63C132 -27 209 1 159 79"/><path d="M60 58L45 24M145 58L158 24" stroke="#ff88a4" stroke-width="14"/><path d="M31 102C30 26 176 26 175 102C185 181 17 181 31 102Z"/><path d="M61 131Q101 99 143 131Q101 163 61 131" fill="#fff0e0" stroke="none"/><path d="M140 44Q146 21 158 40Q184 35 171 56Q187 82 156 73Q136 91 133 68Q104 59 140 44Z" fill="#ff5985"/><circle cx="151" cy="56" r="10" fill="#ffdf5f"/>',
  '<circle cx="48" cy="59" r="32"/><circle cx="157" cy="59" r="32"/><g fill="#259a80"><circle cx="48" cy="59" r="17"/><circle cx="157" cy="59" r="17"/></g><path d="M27 109C21 13 179 12 178 108C192 184 14 182 27 109Z"/><ellipse cx="102" cy="125" rx="33" ry="23" fill="#fffae1" stroke="none"/><path d="M104 50Q61 40 72 4Q102 4 104 50Q117 7 150 16Q149 50 104 50Z" fill="#2bc887"/>',
  '<path d="M30 98Q-11 75 31 54Q21 12 65 24Q90 -13 116 21Q152 0 164 42Q209 36 191 83Q230 117 181 130Q188 177 145 159Q110 198 88 164Q44 189 43 151Q-14 150 30 98Z" fill="#ed6531"/><path d="M42 88Q18 45 62 51Q105 30 144 51Q190 45 163 89C199 167 2 167 42 88Z"/><path d="M75 139Q52 113 102 107Q145 110 129 139Q100 154 75 139Z" fill="#fff9d0" stroke="none"/>'+crown,
  '<path d="M69 68Q33 49 47 8M44 35Q19 36 15 13M139 68Q170 49 158 8M162 35Q187 36 191 13" fill="none" stroke="#ffe685" stroke-width="13"/><path d="M46 101Q11 96 4 54Q41 53 62 76M159 101Q194 96 201 54Q164 53 143 76"/><path d="M40 107C37 24 170 25 166 107C171 179 34 179 40 107Z"/><path d="M59 120Q100 98 147 121Q115 172 59 120" fill="#fffcda" stroke="none"/><path d="M103 29L120 58L103 80L86 58Z" fill="#54efcd"/><path d="M103 43V64" stroke="#fff" stroke-width="6"/>'
);
const ears='<path d="M30 93L22 15Q21 4 33 10L79 43Q100 36 125 43L171 10Q181 4 181 16L174 93C209 189 0 189 30 93Z"/><path d="M39 68L35 29L63 51M164 68L167 29L140 51" fill="#ff91ad"/>';
bodies.push(
  '<path d="M125 144Q225 170 209 64" stroke="#ef9659" stroke-width="21" fill="none"/><path d="M189 68Q207 12 228 68Z" fill="#ffce39"/><circle cx="209" cy="68" r="7" fill="#ffec9a"/>'+ears+'<path d="M84 44L89 61M103 42V66M123 43L118 61M41 114L7 110M45 126L20 138M163 114L198 110M159 126L183 138" stroke="#a15342" stroke-width="6"/><path d="M78 149L106 158L127 148Z" fill="#e94068"/><circle cx="104" cy="160" r="13" fill="#ffcd48"/>',
  '<g fill="#214552"><circle cx="48" cy="53" r="36"/><circle cx="161" cy="53" r="36"/></g><path d="M26 98C32 4 174 4 181 98C199 185 6 185 26 98Z"/><path d="M38 62Q55 19 105 23Q161 18 177 62Q110 42 38 62" fill="#61cfa9"/><path d="M103 27Q67 13 80 1Q106 4 103 27Q122 4 149 10Q142 32 103 27" fill="#b4d852"/><g fill="#446080"><ellipse cx="70" cy="99" rx="21" ry="25" transform="rotate(33 70 99)"/><ellipse cx="136" cy="99" rx="21" ry="25" transform="rotate(-33 136 99)"/></g><path d="M62 138L181 167" stroke="#e8b64e" stroke-width="16"/><path d="M72 135L70 145M150 153L148 164M166 157L164 168" stroke="#6a4839"/>',
  '<path d="M49 140L32 161L79 162L82 144M132 140L129 162H173L153 140" fill="#ffb12e"/><path d="M28 118C-9 124 6 83 43 80M176 111Q217 114 202 64L168 88" fill="#4d7fe0"/><path d="M33 104C30 -7 174 -7 172 104C176 177 27 177 33 104Z"/><path d="M50 114Q38 48 103 78Q161 47 157 115Q142 164 100 152Q49 157 50 114Z" fill="#fffbe7" stroke="none"/><path d="M40 61L41 15L162 15V61Q102 47 40 61" fill="#ed5079"/><path d="M42 23L60 43L84 22L104 45L130 21L161 43" fill="none" stroke="#ffed8c" stroke-width="7"/><path d="M36 56Q102 41 165 56V65Q100 55 36 65Z" fill="#ffcd49"/><path d="M91 115L103 106L116 115L103 127Z" fill="#ffbf3e"/>',
  ears+'<path d="M35 84Q75 44 102 98Q136 48 169 84L189 117Q102 197 14 117Z" fill="#e2eaff"/><path d="M110 11A27 27 0 1 0 138 49Q100 55 110 11" fill="#fff178"/><path d="M69 145L104 161L137 145V176L104 165L69 176Z" fill="#e85a7c"/><circle cx="104" cy="164" r="10" fill="#ffdf51"/>'
);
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
function railway(id,hero,friend,sky,stars,fill){
  const night=id>5;
  const wheel=x=>`<g transform="translate(${x} 0)"><circle r="13" fill="#403257"/><circle r="7" fill="#f56d58" stroke="#ffcd64"/><circle r="2" fill="#fff" stroke="none"/></g>`;
  return `<svg class="voyScene" viewBox="0 0 600 228" aria-hidden="true"><defs>${sky}</defs>
    <rect width="600" height="228" fill="${fill('air')}"/>
    <g fill="#fff" opacity="${night?1:.52}">${stars}</g>
    <circle cx="439" cy="61" r="53" fill="#fff4be" opacity=".3"/><circle cx="439" cy="61" r="42" fill="#ffefaa"/>
    <path d="M0 63Q17 40 37 52Q71 6 104 54Q136 39 145 63ZM334 76Q343 54 358 62Q375 22 414 60Q456 49 460 76ZM492 32Q500 19 529 20Q557 -7 600 17V32Z" fill="white" opacity=".56"/>
    <path d="M0 94L80 52L232 161L355 78L421 112L546 47L600 84V228H0Z" fill="${night?'#6a589b':'#51a7ac'}"/>
    <path d="M37 75L80 52L117 79L83 72L70 82L60 73ZM321 101L355 78L402 103L354 96L338 108ZM499 72L546 47L589 76L546 66L534 80Z" fill="#fff7e2"/>
    <path d="M0 96Q117 167 263 134T600 125V228H0Z" fill="${night?'#3b457d':'#259387'}"/>
    <path d="M0 124L66 141L140 80L223 146L410 197L600 156V228H0Z" fill="${night?'#202c62':'#116776'}"/>
    <g fill="#16385d" opacity=".8">${[1,25,69,301,336,581].map((x,i)=>`<path transform="translate(${x} ${87+i%3*14})" d="M0 0L-14 36H-7L-22 63H-4V86H4V63H23L8 36H15Z"/>`).join('')}</g>
    <path d="M0 171H600V228H568A39 39 0 0 0 490 228H461A39 39 0 0 0 383 228H350A39 39 0 0 0 272 228H234A39 39 0 0 0 156 228H115A39 39 0 0 0 37 228H0Z" fill="#71405a"/>
    <path d="M0 179H600M0 187H600" stroke="#ffb75f" stroke-width="4"/>
    <g class="railPuff" fill="#fffbed"><circle cx="399" cy="98" r="8"/><circle cx="414" cy="82" r="11"/><circle cx="433" cy="80" r="14"/><circle cx="457" cy="64" r="15"/><circle cx="481" cy="62" r="10"/></g>
    <g stroke="#332552" stroke-width="3.5" stroke-linejoin="round" transform="translate(374 158)">
      <path d="M5 -6L-7 10H245V-5" fill="#ff9e33"/><rect x="3" y="-33" width="91" height="32" rx="12" fill="#187f81"/>
      <path d="M15 -34L12 -47H33L29 -34ZM10 -51H35V-44H10Z" fill="#ef5056"/>
      <path d="M47 -33V-41H62V-33M72 -51H120V-4H72ZM137 -46H240V-3H137Z" fill="#f36349"/>
      <path d="M65 -57H125V-48H65ZM130 -51H240V-43H130Z" fill="#164962"/>
      <path d="M4 -13H121M137 -13H240" stroke="#ffd540" stroke-width="6"/>
      <g fill="#ffed9c">${[80,99,144,166,188,210].map(x=>`<rect x="${x}" y="-37" width="14" height="18" rx="3"/>`).join('')}<circle cx="5" cy="-24" r="8"/></g>
      ${[20,51,96,153,210].map(wheel).join('')}<path stroke="#fff5c7" d="M20 0H51"/>
    </g>
    <g class="voyDrift"><g transform="translate(112 12) scale(1.12)">${hero}</g>${friend}</g>
    <g class="voyLights">${sparkle(108,88,1.7)}${sparkle(329,36,1.3)}${sparkle(68,33,1)}${sparkle(352,141,1.8)}${sparkle(536,37,1.4)}</g></svg>`;
}
function carnival(hero,defs,stars,fill,number){
  const pane=['#ff7298','#ffb448','#ffe887','#5ee3c5','#7adaff','#bba6ff'];
  const wheel=pane.map((color,i)=>`<g transform="rotate(${60*i})"><path d="M0 0V-58"/><g transform="translate(0 -58) rotate(${-60*i})"><rect x="-13" y="-14" width="26" height="28" rx="10" fill="${color}"/><rect x="-8" y="-9" width="16" height="12" rx="4" fill="#fffcd5"/></g></g>`).join('');
  const stage=Math.floor((number-1)/7);
  let landmark;
  if(stage===1){
    const tree=(x,y,size)=>`<g transform="translate(${x} ${y}) scale(${size})"><path d="M-12 98L-6 30L-42 14L-10 19L-16 1L1 21L22 4L14 20L41 11L9 32L14 101Z" fill="#c87c64"/>
      <path d="M-45 127Q-78 96 -35 81Q-26 52 0 68Q35 51 39 85Q80 109 45 130Q13 160 -4 139Q-38 164 -45 127Z" fill="#249882"/><path d="M-45 97Q-76 71 -39 55Q-19 23 9 47Q24 31 40 61Q84 79 43 99Q21 121 -8 102Q-34 123 -45 97" fill="#8fd775"/><path d="M-36 69Q-19 59 -9 71M20 66L29 80" stroke="#dcf989" stroke-width="8" stroke-linecap="round"/></g>`;
    landmark=tree(369,46,.88)+tree(547,40,.88)+tree(458,8,1.12);
  }else if(stage===2){
    landmark=`<circle cx="456" cy="87" r="68" fill="#ffe978" stroke="#ffb953" stroke-width="10"/>
      <path d="M307 5Q446 102 600 10" stroke-width="4" fill="none"/>
      ${pane.map((color,i)=>`<path transform="translate(${338+45*i} ${53-3.8*(i-2.5)**2})" d="M-16 0H16L0 31Z" fill="${color}"/>`).join('')}
      <path d="M394 110V164Q451 194 516 164V110Z" fill="#eb575b"/><path d="M399 117L424 170L452 119L485 170L511 118" stroke="#ffce77" stroke-width="9" fill="none"/><ellipse cx="455" cy="109" rx="62" ry="19" fill="#fff3b6"/>
      <path d="M353 78L419 105M553 78L487 105" stroke="#693248" stroke-width="10" stroke-linecap="round"/><circle cx="419" cy="105" r="11" fill="#f67636"/><circle cx="487" cy="105" r="11" fill="#f67636"/>`;
  }else if(stage===3){
    landmark=`<path d="M408 190L425 97H489L510 190" fill="#9f91ea"/><path d="M442 179V138Q457 118 473 138V179" fill="#ffe591"/><path d="M408 95H505V111H408Z" fill="#675dc7"/>
      <path d="M453 28L391 94H519Z" fill="#b7fcff"/><path d="M453 28L440 94H519Z" fill="#7397eb"/><path d="M350 46L454 69" stroke="white" stroke-width="7"/>
      ${[...pane,'#d3a4fe'].map((color,i)=>`<path d="M454 69L605 ${3+20*i}" stroke="${color}" stroke-width="7"/>`).join('')}
      ${sparkle(454,69,2.7)}`;
  }else landmark=`<path d="M339 165V93H381V161M528 158V82H575V162" fill="#ffe598"/><path d="M328 96L359 51L390 96ZM518 85L553 31L587 85Z" fill="#df527b"/>
    <path d="M400 178L460 90L515 175H498L460 110L420 178Z" fill="#ffbabe"/>
    <g transform="translate(460 91)"><circle r="58" fill="#fff8e442" stroke="#fdf8b8" stroke-width="8"/>${wheel}<circle r="16" fill="#ffde6a"/><circle r="6" fill="#ff6682"/></g>`;
  return `<svg class="voyScene" viewBox="0 0 600 228" aria-hidden="true"><defs>${defs}</defs>
    <rect width="600" height="228" fill="${fill('air')}"/><g fill="white">${stars}</g>
    <g fill="none" stroke-width="10" opacity=".7">${pane.map((color,i)=>`<path stroke="${color}" d="M-40 215Q182 ${-155+21*i} 435 180"/>`).join('')}</g>
    <path fill="#fff8e9" opacity=".74" d="M0 130Q45 80 72 117Q144 98 169 149H0ZM352 104Q369 72 404 85Q430 39 470 87L528 98Q567 39 600 66V145H345Z"/>
    <g stroke="#493873" stroke-width="3" stroke-linejoin="round">${landmark}</g>
    <path d="M0 176Q31 108 95 158Q134 134 173 176Q218 109 277 169Q307 128 352 160Q397 135 438 178Q501 131 537 160Q562 119 600 147V228H0Z" fill="#ffeefc"/>
    <path d="M0 194Q60 147 109 196Q140 150 199 201Q253 175 273 191Q308 156 360 190Q430 168 479 211Q525 169 600 175V228H0Z" fill="#bcbeff"/>
    <g class="voyDrift"><g transform="translate(104 11) scale(1.12)">${hero}</g>
    <g transform="translate(258 116)" stroke="#57417f" stroke-width="3"><path d="M23 63Q-8 60 3 36Q8 25 20 27C17 -6 67 -8 68 24Q101 16 96 52Q90 71 69 62Q51 76 23 63Z" fill="#fffdf4"/><path d="M33 38V41M66 38V41M45 44Q50 51 54 44" fill="none" stroke-width="5" stroke-linecap="round"/><path d="M21 48H31M68 48H78" stroke="#ff9aab" stroke-width="6"/></g></g>
    <g class="voyLights">${sparkle(95,90,1.8)}${sparkle(339,32,1.5)}${sparkle(45,132,1.3)}${sparkle(527,145,1.7)}</g></svg>`;
}
function concert(hero,defs,stars,fill,number){
  const stage=Math.floor((number-1)/7);
  const lamps=[351,412,470,530,589].map((x,i)=>`<g transform="translate(${x} ${15+i%2*16})"><path d="M0 -34V13" stroke="#ffe89a"/><rect x="-15" y="7" width="30" height="38" rx="12" fill="#ff9464" stroke="#75385f" stroke-width="3"/><path d="M-13 17H13M-13 35H13M0 46V58" stroke="#fff7a4" stroke-width="4"/></g>`).join('');
  const backs=[
    `<path d="M328 218V110H583V208Z" fill="#6c3969"/><path d="M307 120L386 70L441 110L514 56L618 120Z" fill="#322663"/><path stroke="#ffe0aa" stroke-width="13" stroke-dasharray="19 11" d="M357 150H576"/>${lamps}`,
    [347,390,430,499,543,590].map((x,i)=>`<g transform="translate(${x} ${i%2*54}) rotate(${i%2?9:-9})"><path stroke="#165960" stroke-width="19" d="M0 -60V224"/><path stroke="#80d393" stroke-width="16" stroke-dasharray="48 4" d="M0 -60V220"/><path d="M0 68Q30 19 74 45Q33 48 0 68Q-23 41 -58 55Q-28 25 0 68" fill="#a0df71"/></g>`).join(''),
    '<path d="M302 142L391 60L432 103L497 31L600 114V195H306" fill="#5484bf"/><path d="M337 109L391 60L424 95L394 86L376 101L368 94ZM444 93L497 31L566 86L517 66L490 86L474 73Z" fill="#fffaf3"/><path d="M305 136H600V189H305Z" fill="#8eedff"/><path d="M425 142H560M397 158H504" stroke="white" stroke-width="6"/>',
    '<path d="M336 158Q339 39 451 17Q572 36 576 158Z" fill="#ffe490"/><path d="M353 158Q355 59 451 35Q546 54 563 158" fill="#3e2159"/><path d="M332 38Q450 85 324 152M566 36Q464 90 586 154" fill="#ff6389"/><path d="M448 60A41 41 0 1 0 494 114Q433 118 448 60" fill="#ffe986"/><ellipse cx="459" cy="155" rx="129" ry="18" fill="#f8818a" stroke="#ffe991" stroke-width="5"/>'
  ];
  return `<svg class="voyScene" viewBox="0 0 600 228" aria-hidden="true"><defs>${defs}</defs>
    <rect width="600" height="228" fill="${fill('air')}"/><g fill="#fff">${stars}</g>
    <circle cx="86" cy="56" r="36" fill="#fff6c3"/><path d="M0 133Q105 54 227 119T600 91V228H0Z" fill="#282757" opacity=".69"/>
    ${backs[stage]}<path d="M0 181Q274 147 600 181V228H0Z" fill="#352458"/><path d="M0 193Q229 159 600 194" stroke="#f4bc63" stroke-width="6" fill="none"/>
    <path d="M0 0H132Q69 25 52 106L81 200H0ZM600 0H502Q567 26 570 98L551 194H600Z" fill="#ce3867"/>
    <path d="M31 0Q11 49 28 108L15 193M577 9L589 101L576 190" stroke="#972452" stroke-width="15" fill="none"/>
    <path d="M0 105L54 99M570 99L600 105" stroke="#ffdc6f" stroke-width="9"/>
    <g class="voyDrift"><g transform="translate(87 13)">${hero}</g>
    <g transform="translate(290 46) scale(.88) rotate(10)" stroke="#211942" stroke-width="4"><path d="M44 71V0L86 13V36L57 28V84" fill="#ffc954"/>
    <ellipse cx="31" cy="78" rx="35" ry="30" fill="#302352" stroke="#ffda81"/><path d="M19 68V77M44 68V77M27 84Q32 90 37 84" stroke="#fff" stroke-linecap="round" fill="none"/><path d="M9 83H17M46 83H54" stroke="#ff97aa" stroke-width="6"/></g></g>
    <g class="voyLights">${sparkle(98,108,1.7)}${sparkle(328,41,1.3)}${sparkle(540,112,1.8)}</g></svg>`;
}
export function seascape(id,key='scene',number=1){
  const [night,sky,dusk,top,bottom]=palette[id];
  const fill=k=>'url(#'+key+k+')';
  const gradient=(k,a,b,c)=>'<linearGradient id="'+key+k+'" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset=".64" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>';
  const hero=id<4&&(number<4||number===28)?littleWhale():guardian(id,fill('pet'));
  const friend=id<4&&(number<4||number===28)||key==='ribbon'?'':'<g transform="translate(65 131) scale(.38)">'+littleWhale()+'</g>';
  const stars=Array.from({length:60},(_,i)=>'<circle cx="'+(i*113%600)+'" cy="'+(i*i*13%145)+'" r="'+(i%3+1)*.65+'" opacity=".'+(4+i%6)+'"/>').join('');
  if(id>=12)return concert(hero,gradient('air',night,sky,dusk)+gradient('pet',top,top,bottom),stars,fill,number);
  if(id>=8)return carnival(hero,gradient('air',night,sky,dusk)+gradient('pet',top,top,bottom),stars,fill,number);
  if(id>=4)return railway(id,hero,friend,gradient('air',night,sky,dusk)+gradient('pet',top,top,bottom),stars,fill);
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
