// Original island characters and sets. Keep SVG paint servers local to each scene.
import {dragon} from './fold.mjs?v=53';
import {shade} from './lantern-art.mjs?v=54';
import {cloud,umbrella} from './rain-art.mjs?v=55';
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
 ['#251952','#6351ba','#ff90af','#c8befc','#787cd5'],
 ['#48acc6','#a6e7cd','#ffed9a','#ffecbd','#f39e64'],
 ['#1486b0','#77e4f0','#dbffe9','#d8a06d','#995849'],
 ['#b4526c','#fa8e61','#ffe9ad','#ffb851','#ed674c'],
 ['#4b438a','#94aaf1','#f9cbff','#fff','#aad6fe'],
 ['#241958','#5049ae','#fb8eaa','#fff1e8','#a3affe'],
 ['#101b56','#195991','#36e2e0','#5ed7f8','#5776d4'],
 ['#361957','#9e437f','#ffac67','#f7ac6d','#b15662'],
 ['#1d1b51','#505491','#77f5c5','#b39aed','#69529a'],
 ['#674089','#dd7d9c','#ffc775','#ffdfae','#f89f65'],
 ['#964a8a','#ec8394','#ffdf83','#ffe678','#ffb938'],
 ['#bc5a62','#f48b60','#ffce88','#e5a062','#b86640'],
 ['#ff8259','#ffbd71','#fff1a8','#fffde9','#ffd7b4'],
 ['#30357e','#a25e98','#ffce68','#ffcd72','#f17335'],
 ['#163573','#247eb5','#d4eafc','#61ead4','#1491ce'],
 ['#573088','#ab80cb','#fff0ac','#d2c2f2','#827bba'],
 ['#672f76','#e56c84','#ffe57e','#b2defd','#808bdb'],
 ['#724492','#df737f','#ffcb85','#ecba8d','#956460'],
 ['#224082','#447abb','#6dddd3','#f8a7d1','#ad5bc8'],
 ['#35185c','#7752aa','#e587c6','#b7e96c','#17aa92'],
 ['#a32c64','#ed6747','#ffe069','#ffde7a','#fea942'],
 ['#2d1f62','#9f3d76','#f89266','#e66a3b','#a5343b'],
 ['#1f2563','#116f94','#63e4da','#42cefb','#4773c8'],
 ['#181448','#6d4794','#f88394','#575181','#242044'],
 ['#411561','#c54774','#ffd564','#ffb043','#e96146'],
 ['#1963ad','#50cff2','#b5ffe6','#ffed78','#ffbb43'],
 ['#554cb5','#68c8e7','#f8deb9','#7bf1bc','#2bb2a6'],
 ['#1e6098','#63cab8','#ffe5a5','#ffd9af','#ff957c'],
 ['#4156ab','#66b9f3','#ffdc83','#514c98','#18275d']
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
bodies.push(
  '<path d="M28 141L6 128L13 104L0 80L19 70L12 44L43 45L44 18L73 27L88 4L105 20L132 5L140 30L171 20L168 47L195 49L186 72L204 88L189 111L196 131L175 135Q106 190 28 141Z" fill="#ba624e"/><path d="M21 109Q21 37 102 64Q185 37 184 109Q183 158 102 158Q21 158 21 109"/><path d="M58 37Q85 7 116 39Q133 15 161 43Q144 64 107 50Q82 65 58 37" fill="#73d885"/><g fill="#ff92ac" stroke-width="3"><circle cx="100" cy="24" r="14"/><circle cx="83" cy="38" r="14"/><circle cx="117" cy="38" r="14"/><circle cx="91" cy="52" r="14"/><circle cx="109" cy="52" r="14"/><circle cx="100" cy="38" r="10" fill="#ffe476"/></g>',
  '<circle cx="38" cy="64" r="23"/><circle cx="166" cy="64" r="23"/><path d="M28 100C28 9 174 8 177 100Q179 157 102 160Q24 156 28 100"/><path d="M39 117Q46 88 78 112Q102 85 127 112Q159 88 165 117Q159 148 102 151Q45 148 39 117" fill="#fff3d7" stroke="none"/><path d="M88 94Q101 87 116 94Q103 110 88 94" fill="#342659" stroke-width="3"/><path d="M62 48L43 22Q89 -9 139 17L128 44Z" fill="#fff"/><path d="M61 37L132 29L130 49L65 56Z" fill="#2776ac"/><path d="M92 11L105 23L94 35L81 22Z" fill="#ffd156"/><path d="M29 112L3 109M30 123L9 129M176 112L199 109M175 123L197 129" fill="none" stroke-width="3"/>',
  '<path d="M147 148Q228 157 215 63C207 9 154 22 163 55Q165 68 181 65Q201 98 149 97" fill="#f08c36"/><path d="M172 132Q211 107 205 74" fill="none" stroke="#ffe68f" stroke-width="8"/><path d="M36 84L28 13Q58 12 79 53Q102 43 125 53Q149 11 174 13L168 84Q207 153 102 162Q0 154 36 84"/><path d="M46 45L66 67L50 70M158 45L138 67L154 70" fill="#ffb0aa" stroke-width="3"/><path d="M45 136Q102 170 160 136Q156 112 124 126Q102 104 81 126Q54 111 45 136" fill="#fff0bb" stroke="none"/><path d="M59 54Q68 7 112 29Q155 24 145 58Z" fill="#a74145"/><path d="M54 56Q95 40 151 58L146 68Q108 57 58 68Z" fill="#e95a32"/><path d="M81 25H124V49H81ZM81 25L103 40L124 25" fill="#fff6ce" stroke-width="3"/>',
  '<path d="M57 123Q-4 126 4 165Q16 179 69 147M143 122Q212 126 202 165Q188 179 133 147"/><path d="M30 112Q34 34 101 37Q168 34 174 112Q174 162 101 164Q32 162 30 112"/><path d="M42 62C48 -16 151 24 177 28L151 47L155 66Z" fill="#877ed9"/><circle cx="178" cy="29" r="17" fill="#fff"/><path d="M36 60Q95 28 164 58L159 73Q106 51 40 77Z" fill="#bafaff"/><path d="M93 93H112L102 101Z" fill="#29345b"/><path d="M94 17L101 31L118 34L106 45L108 59L94 51L78 59L81 43L70 32L88 31Z" fill="#ffe469" stroke-width="3"/><path d="M53 104L20 97M52 113L20 115M153 104L183 97M154 113L187 115" stroke-width="3"/>'
);
bodies.push(
  '<path d="M39 137Q-2 134 0 74L28 94L12 52Q44 56 61 94M167 137Q207 134 204 74L175 94L192 52Q161 56 143 94" fill="#b0f1ff"/><path d="M42 94Q33 44 38 15Q73 18 79 52H126Q141 16 166 16Q175 70 163 94Q190 164 103 162Q15 164 42 94"/><ellipse cx="102" cy="121" rx="38" ry="27" fill="#ffc4c7" stroke="none"/><path d="M83 129V132M122 129V132"/><path d="M37 76Q42 17 120 31Q173 33 161 73Q130 78 124 61Q106 90 74 76L83 62Z" fill="#9473ed"/><path d="M102 4L109 23L128 27L114 41L117 60L101 51L84 59L87 39L73 24L94 21Z" fill="#ffdb61" stroke-width="3"/>',
  '<path d="M115 142Q209 185 211 115" fill="none" stroke-width="8"/><path d="M5 23Q64 69 86 49Q100 33 118 49Q141 69 203 23Q199 102 149 136Q104 178 53 136Q9 101 5 23"/><path d="M24 80Q104 119 185 80Q172 117 140 136Q95 166 53 127Z" fill="#c9ffff" stroke="none"/><path d="M78 74Q60 43 83 33M124 74Q146 43 123 33" stroke-width="12" fill="none"/><path d="M97 9A27 27 0 1 0 128 40Q88 48 97 9Z" fill="#ffe483" stroke-width="3"/><g stroke="none" fill="white"><circle cx="47" cy="71" r="7"/><circle cx="22" cy="55" r="5"/><circle cx="157" cy="71" r="7"/><circle cx="181" cy="55" r="5"/></g>',
  '<path d="M117 139Q184 116 179 67Q184 31 205 47Q240 147 145 166Z" fill="#e58d69"/><path d="M165 129L191 145M179 97L207 106M181 65L207 70" stroke-width="15"/><circle cx="50" cy="54" r="30"/><circle cx="151" cy="54" r="30"/><path d="M21 114Q33 33 100 33Q177 33 182 114Q156 162 101 162Q45 162 21 114"/><path d="M37 109L59 79L98 98L118 82L151 83L168 110L134 128L100 103L67 125Z" fill="#81465f" stroke="none"/><path d="M38 78Q50 44 99 65Q158 41 167 78L158 112Q125 135 111 99L101 91L94 100Q81 134 48 111Z" fill="#abecff"/><path d="M54 74L73 68M119 75L137 68" stroke="#fff"/><path d="M87 32L121 9L135 20L114 39L78 50Z" fill="#ffb142"/>',
  '<path d="M38 105Q15 120 3 59Q-8 161 69 167L108 144L139 167Q214 148 202 59Q188 120 165 102" fill="#aa8bde"/><path d="M52 60L35 13Q72 6 82 40H127Q147 5 172 15L155 64Q198 128 140 147Q99 169 56 143Q12 117 52 60"/><path d="M37 105Q41 67 83 83L101 99L124 83Q166 72 165 106Q154 143 102 145Q50 144 37 105" fill="#fff3de" stroke="none"/><path d="M43 63Q70 12 140 40L157 73Q112 47 43 74Z" fill="#67ccc9"/><path d="M42 58L52 72M155 58L147 69" stroke="#fff" stroke-width="7"/><path d="M88 62L101 36L116 62L102 78Z" fill="#ffe577" stroke-width="3"/>'
);
bodies.push(
  '<g fill="#fff7de"><circle cx="41" cy="76" r="29"/><circle cx="66" cy="46" r="30"/><circle cx="107" cy="36" r="33"/><circle cx="148" cy="51" r="29"/><circle cx="164" cy="85" r="29"/><circle cx="151" cy="124" r="31"/><circle cx="109" cy="137" r="32"/><circle cx="67" cy="132" r="29"/><circle cx="39" cy="108" r="31"/><circle cx="104" cy="86" r="72" stroke="none"/></g><path d="M65 93Q20 124 6 82Q16 64 52 71M143 93Q187 124 200 82Q186 66 155 71" fill="#e78b76"/><ellipse cx="102" cy="102" rx="63" ry="49"/><path d="M48 66Q37 28 78 34Q103 -6 126 34Q166 31 155 70Q142 89 121 71Q101 93 81 74Q58 85 48 66" fill="#fffceb"/><path d="M120 64L167 15M135 49Q123 29 139 19L143 39Q147 6 168 6Q173 26 146 39L174 32Q167 58 135 49Z" fill="#ffca4b" stroke-width="4"/>',
  '<g fill="#abf3ff"><ellipse cx="32" cy="75" rx="26" ry="47" transform="rotate(-27 32 75)"/><ellipse cx="176" cy="75" rx="26" ry="47" transform="rotate(27 176 75)"/></g><path d="M77 63L58 16M133 63L152 16"/><circle cx="58" cy="16" r="9" fill="#6d3853"/><circle cx="152" cy="16" r="9" fill="#6d3853"/><ellipse cx="103" cy="102" rx="80" ry="63"/><path d="M39 64Q98 37 167 64L179 84Q102 56 27 84ZM40 143Q102 166 166 143Q102 188 40 143" fill="#6c4058"/>'+crown,
  '<circle cx="44" cy="54" r="20" fill="#984d47"/><circle cx="161" cy="54" r="20" fill="#984d47"/><path d="M26 114Q30 36 82 35H130Q177 37 179 114Q184 161 105 161Q22 161 26 114"/><ellipse cx="102" cy="116" rx="29" ry="24" fill="#efad70" stroke="none"/><path d="M94 94H110Q106 107 94 94Z" fill="#412246"/><path d="M49 66Q21 38 57 23Q81 -7 102 18Q142 -3 156 34Q183 64 143 74L51 74Z" fill="#794048"/><path d="M48 64L78 49L98 66L125 43L155 56L150 76H48Z" fill="#feeaae" stroke-width="3"/><path d="M121 37C90 22 124 -7 144 19L151 40Z" fill="#d88a54" stroke-width="3"/>',
  '<path d="M103 118Q174 149 206 75Q227 135 160 147L206 139Q192 179 124 156" fill="#4bc9b7"/><path d="M78 47C16 26 77 -12 94 25C102 -19 144 3 127 34C161 6 180 57 133 62" fill="#f34f44"/><path d="M24 130Q30 44 102 45Q177 48 183 130L166 123Q157 165 122 148Q103 181 82 148Q50 169 39 126Z"/><path d="M86 106L102 94L119 106L102 128Z" fill="#ffb121" stroke-width="3"/><path d="M38 78Q108 30 169 78" fill="none" stroke="#ed8142" stroke-width="10"/><path d="M72 59L101 46L126 58L102 78Z" fill="#ffdb5e" stroke-width="3"/>'
);
bodies.push(
  // A clockwork shiba, a kingfisher, a sleepy koala and a little bell elephant.
  '<path d="M159 106C186 30 235 109 196 143Q168 165 151 141Q194 140 191 104Q176 128 160 118Z" fill="#fff5d5"/><path d="M33 80Q15 -12 47 18L77 42Q100 34 126 42L156 14Q187 -6 171 78C215 181 -9 185 33 80Z"/><path d="M39 58L38 29L61 47M146 46L165 27L164 59" fill="#ff9484" stroke-width="3"/><path d="M30 106Q53 125 80 112Q103 88 124 112Q145 124 175 105C168 168 40 168 30 106" fill="#fff9da" stroke="none"/><path d="M93 96Q101 91 111 96Q104 107 93 96Z" fill="#32285d" stroke-width="2"/><path d="M66 79l11 -4M128 74l11 4" stroke="#fff3ce" stroke-width="9"/><path d="M102 47V20" stroke-width="12"/><path d="M102 47V20" stroke="#fec02f" stroke-width="6"/><path d="M102 20a13 13 0 1 0-3 9h6a13 13 0 1 0-3-9Z" fill="none" stroke="#ffce39" stroke-width="8"/><path d="M55 148Q100 167 151 146L137 162Q99 177 65 162Z" fill="#f65353"/><circle cx="102" cy="163" r="11" fill="#ffd23e"/>',
  '<path d="M157 102Q208 72 218 93L201 104L215 111Q211 137 166 138Z" fill="#3acddc"/><path d="M44 89Q54 47 99 42Q67 42 59 14L107 28L91 6Q144 8 158 67C221 201 -7 197 44 89Z"/><path d="M57 111Q39 150 71 164Q110 179 151 154L139 108Q110 132 57 111Z" fill="#ffb748" stroke="none"/><path d="M50 94Q77 42 101 94Q122 45 156 98Q146 119 103 110Q68 119 50 94" fill="#f4fff1" stroke="none"/><path d="M44 87Q4 86 4 127L23 118L21 134Q51 140 56 106Z"/><path d="M150 96Q212 132 166 154L166 142L154 148Q136 125 150 96Z"/><path d="M88 105L102 94L116 105L101 122Z" fill="#ffb53b" stroke-width="3"/><path d="M78 55L99 26L136 47L119 63Z" fill="#ffde58"/><path d="M104 48L153 18" stroke="#f05b4a" stroke-width="7"/>',
  '<circle cx="45" cy="67" r="42"/><circle cx="161" cy="67" r="42"/><g fill="#ffc3c9" stroke="white"><circle cx="45" cy="67" r="25"/><circle cx="161" cy="67" r="25"/></g><path d="M34 106C40 16 165 14 171 105Q185 158 104 161Q24 162 34 106Z"/><ellipse cx="102" cy="113" rx="21" ry="26" stroke="none" fill="#fff4d9"/><ellipse cx="102" cy="94" rx="11" ry="14" fill="#453453" stroke-width="3"/><path d="M49 62Q102 -31 181 44Q150 28 147 62Z" fill="#6d61d0"/><path d="M52 55Q105 42 153 56L153 72Q99 60 51 71Z" fill="#fff2cc"/><circle cx="180" cy="44" r="14" fill="#fff2cc"/><path d="M105 17Q94 36 121 33Q97 52 89 30Z" fill="#ffe043" stroke="none"/><path d="M42 153Q104 172 164 150Q130 198 42 153Z" fill="#ffe76d"/>',
  '<path d="M62 74C-22 -43 -17 190 60 137M144 73C228 -41 222 182 146 138"/><path d="M44 76Q10 37 17 93Q18 129 55 126M159 73Q193 32 188 96Q189 133 151 121" fill="#ffb9c5" stroke="none"/><path d="M46 112C24 15 175 8 161 107Q151 144 115 147Q156 180 180 137L197 150Q171 201 103 170L90 145Q53 142 46 112Z"/><path d="M87 138Q89 114 87 99M117 95Q112 131 122 151M98 135h9M105 149l8 -2" fill="none" stroke-width="3"/><path d="M65 62Q86 48 80 29Q106 0 131 33Q124 46 146 61Z" fill="#ffbd38"/><circle cx="104" cy="16" r="8" fill="#ff7e51"/><path d="M72 61Q100 56 140 61" stroke="#ffef91" stroke-width="6"/>'
);
bodies.push(
  // Folded-paper raccoon, inky octopus, comma chameleon, library lion.
  '<path d="M151 112Q222 37 215 117Q209 170 151 153Z"/><path d="M178 91l30 40M164 108l24 48" stroke="#49304e" stroke-width="13"/><path d="M38 76Q-3 9 38 16Q64 19 76 41Q99 32 128 42Q159 1 182 25Q194 40 167 77L189 122Q101 192 15 121Z"/><path fill="#ff9b9e" stroke-width="3" d="M39 58L28 30L61 47M145 47L173 30L165 60"/><path fill="#fff0cc" stroke="none" d="M21 119L57 100L100 85L159 101L181 122Q103 180 21 119"/><path fill="#463556" stroke="none" d="M25 90Q57 56 96 95Q56 137 25 90M180 90Q146 57 108 95Q151 137 180 90"/><path d="M61 102Q65 70 88 98M119 101Q127 71 145 99" fill="#fff5d2" stroke-width="2"/><path d="M96 95h11l-6 6Z" fill="#362e55"/><path d="M51 34L105 5L157 34L130 54L76 54Z" fill="#ffdc65"/><path d="M55 35H153L108 46ZM105 7L105 35" fill="#ff875a" stroke-width="3"/>',
  '<path d="M35 114C20 9 178 4 168 119Q186 151 199 112C234 131 187 189 152 148Q160 178 127 173Q103 169 103 149Q100 179 71 174Q40 170 55 147C19 179 -10 135 11 110Q31 154 35 114Z"/><path d="M60 126Q103 151 146 126M25 134L22 129M73 159h6M127 157h6M184 140l6 -6" stroke="#ffd5df" stroke-width="8" fill="none"/><path d="M113 32L118 10L134 14L129 33M38 57C-9 6 213 11 155 58Q77 76 38 57Z" fill="#273f71"/><path d="M53 56Q76 51 149 47" stroke="#61f1db" stroke-width="8"/><path d="M122 50Q112 89 132 81T146 46" fill="#3652a1" stroke="none"/><circle cx="59" cy="73" r="7" fill="white" stroke="none"/>',
  '<path d="M152 111C216 5 246 164 180 154Q156 150 178 119Q203 101 195 131Q191 137 188 126" fill="none" stroke-width="27"/><path d="M152 111C216 5 246 164 180 154Q156 150 178 119Q203 101 195 131Q191 137 188 126" fill="none" stroke="#7ae0b9" stroke-width="17"/><path d="M34 103Q29 50 55 41L49 18L83 34L102 6L123 33L157 19L149 45Q166 55 165 110Q166 168 98 160Q29 157 34 103Z"/><path d="M54 130Q100 144 149 128Q107 179 54 130" stroke="none" fill="#ffe8a3"/><circle cx="67" cy="89" r="30" fill="#ffde77"/><circle cx="139" cy="89" r="30" fill="#ffde77"/><circle cx="68" cy="93" r="22" fill="#fffdee" stroke="none"/><circle cx="137" cy="93" r="22" fill="#fffdee" stroke="none"/><path d="M99 47Q85 39 100 30Q119 33 101 57Z" fill="#cd59a2" stroke-width="3"/>',
  '<path d="M101 8L129 22L162 16L175 42L197 54L193 82L207 109L185 136L176 160L142 157L122 177L95 164L63 178L43 154L13 145L16 115L1 86L20 61L25 31L53 29L74 12Z" fill="#c45b42"/><circle cx="51" cy="64" r="21"/><circle cx="152" cy="64" r="21"/><path d="M35 98Q37 38 104 48Q172 39 169 106Q165 164 98 149Q34 157 35 98Z"/><path d="M71 111Q98 84 133 112Q159 147 100 142Q47 143 71 111" fill="#fff6dd" stroke="none"/><path d="M92 98h19l-10 6Z" fill="#513057"/><path d="M100 91h5" stroke-width="7"/><g fill="none" stroke="#624267" stroke-width="4"><circle cx="72" cy="96" r="24"/><circle cx="132" cy="96" r="24"/></g><path d="M64 54L58 13L83 25L100 5L119 25L144 13L139 55L101 65Z" fill="#ffe264"/><path d="M70 39L100 49L133 39M101 49V62" stroke-width="4" stroke="#ac453f" fill="none"/>'
);
bodies.push(
  // Red panda with woven hat, peacock, shadow cat, and a festive qilin.
  '<path d="M150 136C218 140 164 64 204 56Q231 55 220 112Q208 167 145 164Z" fill="#cc5038"/><path d="M198 72l18 6M201 100l13 6M191 130l13 8M169 145l6 15" stroke="#ffdb94" stroke-width="10"/><path d="M40 72Q-1 -8 49 18L81 41H126L163 17Q202 6 166 79L184 104Q186 149 107 158Q20 149 17 103Z"/><path d="M37 62L27 23L66 44M143 45L176 23L168 61" fill="#ffe2c8" stroke-width="3"/><path d="M20 115L31 92L44 109L68 134L60 108L81 110Q104 85 125 110L143 107L135 134L163 110L176 94L180 118Q151 155 103 154Q42 150 20 115" fill="#fff4d5" stroke="none"/><path d="M61 82L78 70M127 70L144 82" stroke="#fff8d0" stroke-width="10"/><path fill="#47244a" d="M95 99h14l-7 4Z"/><path d="M34 51L102 9L169 51L108 61Z" fill="#ffce5b"/><path d="M74 49L103 15L129 46M100 15v34" fill="none" stroke="#c98628" stroke-width="4"/><circle cx="103" cy="9" r="6" fill="#e44454"/>',
  '<path d="M57 141C-6 154 -12 108 19 90Q-1 45 50 48Q42 -7 101 28Q154 -9 157 47Q204 39 187 89Q226 148 152 141Z" fill="#148e8a"/><g fill="#ffdd61"><circle cx="28" cy="117" r="12"/><circle cx="32" cy="68" r="12"/><circle cx="68" cy="37" r="12"/><circle cx="137" cy="37" r="12"/><circle cx="173" cy="68" r="12"/><circle cx="178" cy="117" r="12"/></g><path d="M41 111Q42 54 102 52Q163 54 163 112C167 188 39 189 41 111Z"/><path d="M42 105Q71 47 101 101Q125 48 163 106L138 119H74Z" stroke="none" fill="#e9fff4"/><path d="M103 56L86 18M103 56V9M103 56L120 18" fill="none"/><g fill="#61f7c8"><circle cx="86" cy="18" r="8"/><circle cx="103" cy="9" r="8"/><circle cx="120" cy="18" r="8"/></g><path d="M87 104L102 94L117 104L102 126Z" stroke-width="3" fill="#ffa727"/><path d="M67 132Q99 160 137 132" stroke="#7ee5ed" stroke-width="7" fill="none"/>',
  '<path d="M153 128Q221 133 199 83Q179 51 200 47Q228 50 221 112Q217 155 151 153Z"/><path d="M29 80L22 9L81 45Q107 37 128 45L181 9L175 86C217 186 -6 182 29 80Z"/><path d="M41 64L36 30L66 50M141 50L170 31L164 65" fill="#f787b0" stroke-width="2"/><path d="M48 76Q103 91 157 76L148 109L122 119L101 111L80 119L55 112Z" fill="#ffdb58" stroke-width="3"/><path d="M107 46Q96 65 124 65Q104 87 88 63Q87 48 107 46Z" fill="#fff4a4" stroke="none"/><path d="M22 101L3 97M23 114L5 121M181 101l19 -6M181 116l22 8" stroke="#fdebc6" stroke-width="4"/><path d="M61 146Q103 167 144 147L129 166H77Z" fill="#ec6472"/><circle cx="103" cy="162" r="12" fill="#ffce52"/>',
  '<path fill="#f7595c" d="M27 103Q0 75 8 39L45 62L53 33L85 58L129 52L167 30L160 63L198 31L192 87L176 105L197 124L175 150L153 146L143 161L108 174L66 164L48 145L25 148L7 129Z"/><path d="M69 58L42 39L37 10L53 8L57 28L72 38L71 19L85 21L90 54M132 58L166 36L169 11L154 9L150 29L135 40L138 16L121 22L113 55" fill="#ffdc53"/><path d="M37 113Q23 46 98 49Q180 43 168 109C158 179 47 176 37 113Z"/><path d="M62 112Q65 95 100 101Q144 96 141 121Q124 160 85 146Q58 141 62 112" fill="#fff0c2" stroke="none"/><path d="M68 76Q43 84 47 62M136 76Q160 84 157 62" fill="none" stroke="#ffeb65" stroke-width="8"/><path d="M102 30L119 60L102 80L85 60Z" fill="#55eef1"/><path d="M79 127Q42 134 47 111M125 127Q159 133 157 111" fill="none" stroke="#ee7546"/>'
);
bodies.push(
  // Raincoat duckling, painter dinosaur, drum snail and rainbow toucan.
  '<path d="M41 91L6 143L30 135L22 156Q105 185 193 154L170 114L202 125L182 85Z" fill="#04bdaf"/><path d="M22 97Q16 33 82 30C53 3 98 -1 113 29Q152 5 138 37Q191 59 182 101Q176 155 101 155Q26 155 22 97Z"/><path d="M84 108Q88 94 102 97Q116 94 122 108L136 115Q102 151 67 115Z" fill="#ff8a25"/><path d="M18 81Q7 53 29 26L15 12Q45 6 51 33L42 70L24 91Z" fill="#35d4bd"/><circle cx="32" cy="50" r="6" fill="#fffcc8"/>',
  '<path d="M127 119Q188 133 212 70Q245 155 149 156Z"/><path d="M15 87L5 48L40 44L45 10L86 25L110 3L139 27L172 20L179 58L205 75L180 101Z" fill="#ff8673"/><path d="M24 99Q19 31 103 30Q187 34 179 98C180 182 26 181 24 99"/><path d="M33 123Q97 70 174 124Q119 190 33 123Z" fill="#fff9d2"/><path d="M76 122L80 135L89 125M116 125L124 135L130 119" fill="white"/><path d="M34 67Q40 25 79 42L57 59L47 78Z" fill="#f774a4"/><circle cx="135" cy="62" r="11" fill="#4580ee"/><circle cx="156" cy="78" r="5" fill="#ffd136"/>',
  '<circle cx="157" cy="91" r="68" fill="#ff9064"/><path d="M105 85C127 1 242 69 196 117C159 160 118 104 154 84Q173 75 174 94" fill="none" stroke="#ffec80" stroke-width="11"/><path d="M23 114C-4 29 159 12 166 114Q170 147 214 141Q191 176 102 157Q4 167 23 114"/><path d="M57 61L37 29M128 54L141 21" stroke-width="9"/><circle cx="31" cy="24" r="17" fill="#ffdc55"/><circle cx="143" cy="20" r="16" fill="#ffdc55"/><path d="M44 141Q90 127 154 143" fill="none" stroke="#fa9d73" stroke-width="8"/>',
  '<path d="M41 137L6 161L37 105L19 82L51 84C37 -6 143 -7 173 93L201 156Z"/><path d="M56 91Q39 44 80 50Q108 53 127 81Q166 70 169 107Q181 158 113 158Q55 161 56 91" fill="#fffbde"/><path d="M90 59C88 -6 227 0 224 91Q203 71 161 86Q92 98 90 59Z" fill="#ffb836"/><path d="M177 22Q198 49 182 80Q215 73 224 91Q226 48 177 22Z" fill="#f95f65"/><path d="M122 31L134 75M149 29L160 70" stroke="#41d5bd" stroke-width="12"/><path d="M113 67Q147 59 187 64" fill="none"/><path d="M23 119Q29 97 48 100L61 127L28 142Z" fill="#68ceff"/>'
);
function guardian(id,paint){
  return '<g fill="'+paint+'" stroke="#25235b" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">'+bodies[id]+eyes+'</g>';
}
export function cameo(id){
  return '<svg aria-hidden="true" viewBox="-9 -5 240 189">'+guardian(id,palette[id][3])+'</svg>';
}
// Little Mi-Li is identified by the coral scarf instead of the king's crown.
export function littleWhale(){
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
function gardenScene(hero,defs,stars,fill,number){
  const stage=Math.floor((number-1)/7);
  const meadow=['#91d776','#47bfc9','#ffbc68','#d7efff'][stage];
  const scenery=[
    '<path d="M468 70L475 152H510L493 70" fill="#99546b"/><g fill="#ff97b8"><circle cx="440" cy="69" r="41"/><circle cx="488" cy="45" r="43"/><circle cx="535" cy="73" r="38"/><circle cx="486" cy="82" r="36"/></g><path d="M417 63Q431 38 452 50Q468 8 503 25" fill="none" stroke="#ffe6f0" stroke-width="10"/>',
    '<ellipse cx="467" cy="139" rx="103" ry="18" fill="#238672"/><ellipse cx="469" cy="130" rx="84" ry="16" fill="#9dd95a"/><path d="M470 126Q403 128 389 56Q462 62 469 105Q486 60 549 56Q534 126 470 126" fill="#ff92be"/><path d="M470 121Q412 94 470 20Q526 95 470 121" fill="#ffcdd4"/><ellipse cx="472" cy="112" rx="25" ry="12" fill="#ffdd67"/>',
    '<path d="M393 140V76M550 140V68" stroke="#85426c" stroke-width="14"/><path d="M337 90L395 7L442 90ZM497 87L548 12L598 87Z" fill="#ff954c"/><path d="M474 154V116" stroke="#7e4341" stroke-width="20"/><path d="M420 116V75Q420 45 448 45H504Q532 45 532 75V116Z" fill="#d54a43"/><path d="M480 116V75Q480 45 505 45" fill="none"/><path d="M431 76H469V105H431ZM431 76L450 94L469 76" fill="#fffbe4"/><path d="M497 93V57H521V70H497" fill="#ffdc65"/>',
    '<path d="M370 145L436 13L512 145M470 145L545 6L611 145" fill="#9eb8ed"/><path d="M407 72L436 13L465 72L430 57ZM507 76L545 6L578 76L545 59Z" fill="#fff"/><path d="M417 145V79L486 34L551 79V145Z" fill="#a6f8fc"/><path d="M471 145V95Q489 73 505 95V145Z" fill="#ffe88b"/><path d="M411 81L486 26L558 81M419 80H548" stroke="#fafcff" stroke-width="10" fill="none"/>'
  ];
  const dots=Array.from({length:14},(_,i)=>`<g transform="translate(${8+i*46} ${171+i%4*11}) rotate(${i*32})"><path d="M0 0Q-13 -21 5 -26Q15 -4 0 0" fill="${['#ffdae9','#defb99','#da633c','#fff'][stage]}"/>${sparkle(15,6,1)}</g>`).join('');
  return `<svg class="voyScene" viewBox="0 0 600 228" aria-hidden="true">
    <defs>${defs}</defs><rect width="600" height="228" fill="${fill('air')}"/>
    <circle cx="69" cy="58" r="36" fill="#fff7bc"/><g fill="white">${stars}</g>
    <path d="M0 105Q90 63 265 138Q479 73 600 121V228H0Z" opacity=".64" fill="${meadow}"/>
    <path d="M0 139Q201 108 347 146T600 124V228H0Z" fill="${meadow}"/>
    <g stroke="#64395f" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${scenery[stage]}</g>
    <ellipse cx="202" cy="174" rx="130" ry="13" fill="#35235e" opacity=".18"/>
    <g class="voyDrift"><g transform="translate(72 8)">${hero}</g>
    <g transform="translate(314 104) rotate(10)" stroke="#53355e" stroke-linecap="round" stroke-width="4">
      <path d="M0 -20Q-38 -17 -34 -48Q-2 -48 0 -20Q6 -51 30 -49Q30 -23 0 -20Z" fill="#8ce467"/>
      <path d="M-2 -25C-60 0 -18 60 14 28Q43 0 -2 -25Z" fill="#ffda80"/>
      <path d="M-13 2V6M10 2V6M-7 13Q-2 18 4 13" fill="none"/></g></g>
    <g class="voyLights">${dots}${sparkle(335,38,1.8)}${sparkle(64,117,2)}${sparkle(567,76,1.8)}</g></svg>`;
}
function starScene(hero,defs,stars,fill,number){
  const stage=Math.floor((number-1)/7);
  const horizon=[
    '<path d="M395 157L460 72L487 72L527 157M460 91L499 151" fill="none" stroke="#a38dfd" stroke-width="12"/><path d="M402 67L511 20L540 72L425 103Z" fill="#9471dd"/><path d="M495 22L532 6L562 66L525 81Z" fill="#ffd363"/><path d="M429 80L480 58" stroke="#dfbaff" stroke-width="7"/>',
    '<path d="M368 114Q407 92 445 114T516 114T618 112V186H368" fill="#6dc8ed"/><path d="M483 8A62 62 0 1 0 547 88Q459 106 483 8" fill="#fff396"/><path d="M353 131Q434 118 486 136T606 126V155L371 166Z" fill="#3d6abe"/><path d="M395 123H438M487 139H549" stroke="#a1fbff" stroke-width="6"/>',
    '<path d="M404 146V70H529V146Z" fill="#96448a"/><path d="M394 74L447 21L484 47V10H511V61L545 75Z" fill="#fc894d"/><circle cx="458" cy="104" r="36" fill="#ffc651"/><circle cx="458" cy="104" r="18" fill="#742e63"/><path d="M457 57V73M457 135V150M411 104H426M490 104H505" stroke="#ffce58" stroke-width="13"/>',
    '<path d="M330 169L431 38L471 96L519 12L617 156Z" fill="#7361b6"/><path d="M385 96L431 38L459 76L434 66L422 88ZM480 80L519 12L568 84L531 67L517 76L503 57Z" fill="#b1ffeb"/><path d="M418 153V114L460 76L496 114V153Z" fill="#ff9473"/><path d="M407 114L459 68L508 114" stroke="#fff0b9" stroke-width="9"/><path d="M450 148V117H469V148Z" fill="#ffe358"/>'
  ];
  return `<svg class="voyScene" viewBox="0 0 600 228" aria-hidden="true"><defs>${defs}</defs>
    <rect width="600" height="228" fill="${fill('air')}"/><g fill="#fff">${stars}</g>
    <path d="M-50 126Q228 -66 682 36Q141 24 -20 195Z" fill="#d6c1ff" opacity=".2"/>
    <path d="M12 13L79 51L13 94L35 178M356 22L410 41L450 11" opacity=".64" fill="none" stroke="#bef5ff" stroke-width="2"/>
    <g stroke="#282150" stroke-width="4" stroke-linejoin="round">${horizon[stage]}</g>
    <path d="M0 182Q111 149 280 162T600 138V228H0" fill="#262558"/>
    <g class="voyDrift"><g transform="translate(66 7)">${hero}</g>
    <g transform="translate(306 93) rotate(13)" stroke="#381f56" stroke-width="4" stroke-linecap="round">
    <path d="M-8 -34Q0 -62 8 -34L16 -18L42 -15Q55 -9 41 4L26 16L29 42Q28 53 13 43L0 34L-24 47Q-34 45 -29 30L-25 16L-45 -5Q-51 -16 -30 -17L-15 -19Z" fill="#ffdf64"/>
    <path d="M-14 -3V3M11 -3V3M-6 9Q-2 15 4 9" fill="none"/><path d="M-20 8H-17M15 8H18" stroke="#ff8f75" stroke-width="6"/></g></g>
    <g class="voyLights">${[[12,13],[79,51],[13,94],[35,178],[356,22],[410,41],[450,11],[582,94],[277,165],[391,94],[319,30]].map(([x,y],i)=>sparkle(x,y,1+i%3*.45)).join('')}</g></svg>`;
}
function bakeryScene(hero,defs,stars,fill,number){
  const k=Math.floor((number-1)/7);
  const stops=[
    '<path d="M435 164L455 68L502 68L533 164Z" fill="#fff4d2"/><path d="M422 80L481 17L536 80Z" fill="#ec5a43"/><g fill="#ffcb64" transform="translate(479 75) rotate(28)">'+[0,90,180,270].map(a=>'<path transform="rotate('+a+')" d="M0 0V-71H22V-25H0"/>').join('')+'<circle r="12" fill="#fff"/></g>',
    '<path d="M350 140Q390 48 427 102Q522 37 602 100V170H350Z" fill="#90bc68"/><path d="M427 47H518V72Q541 72 534 140H410Q405 72 427 72Z" fill="#ff9199"/><rect x="416" y="29" width="114" height="31" rx="9" fill="#ffc950"/><path d="M413 88H533V128H413Z" fill="#ffe8b1"/><path d="M468 128Q429 86 472 94Q515 88 477 128Z" fill="#e94d63"/><path d="M454 90L472 104L490 88" fill="#71ce7c"/>',
    '<path d="M357 161L415 62L458 107L511 18L614 160Z" fill="#8a4851"/><path d="M388 109L415 62L434 82L475 72L513 15L569 92Q538 73 532 103Q514 120 508 86Q499 62 485 105Q471 145 456 106Q437 130 430 113Q416 98 388 109Z" fill="#ffe6c1"/><path d="M461 150Q496 73 538 150Z" fill="#53264d"/><path d="M484 142L496 117L514 143Z" fill="#ffb347"/>',
    '<path d="M391 147V77H553V147" fill="#ffe483"/><rect x="438" y="92" width="65" height="64" rx="9" fill="#99606c"/><path d="M378 68L405 22H535L565 68Q553 97 527 76Q506 101 478 76Q460 97 433 76Q407 96 378 68Z" fill="#fa6644"/><path d="M430 25L415 73M469 25V79M510 25L527 74" stroke="#fff3ce" stroke-width="19"/>'
  ];
  return `<svg class="voyScene" viewBox="0 0 600 228" aria-hidden="true"><defs>${defs}</defs><rect width="600" height="228" fill="${fill('air')}"/><g fill="white">${stars}</g>
    <circle cx="382" cy="${136-k*27}" r="49" fill="#fff493"/><path d="M0 120Q122 32 319 147T610 94V222H0" fill="#e88474"/>
    <g stroke="#603056" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${stops[k]}</g>
    <path d="M0 178Q253 143 600 146V228H0" fill="#ffcf87"/>
    <path d="M0 197L600 168M15 160L8 228M105 158L109 228M200 150L211 228M292 150L314 228M391 147L416 228M493 144L516 228M580 144L604 228" stroke="#ef7367" stroke-width="24" opacity=".54"/>
    <g class="voyDrift"><g transform="translate(65 10)">${hero}</g>
      <g transform="translate(316 109) rotate(8)" stroke="#5e2c4b" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-43 11C-50 -32 -22 -30 -5 -36Q18 -47 11 -61Q38 -50 39 -24Q63 36 1 37Q-37 37 -43 11Z" fill="#fff1ca"/>
      <path d="M-18 -1V4M14 -1V4M-8 11Q-2 18 4 11" fill="none"/><path d="M-31 9H-24M22 9H29" stroke="#ff977d" stroke-width="7"/></g></g>
    <g class="voyLights">${sparkle(52,56,2)}${sparkle(276,39,1.5)}${sparkle(372,72,1.7)}${sparkle(567,114,2)}</g></svg>`;
}
function clockScene(hero,defs,stars,fill,number){
  const k=Math.floor((number-1)/7);
  const spokes=Array.from({length:8},(_,i)=>'<path transform="rotate('+i*45+')" d="M0 0V47M-7 50H7" stroke-width="8"/>').join('');
  const wheel='<circle r="42" fill="#ffe3a3" stroke-width="9"/>'+spokes+'<circle r="15" fill="#ffc152"/><circle r="6" fill="#594785"/>';
  const stops=[
    '<g stroke="#9e463b"><g transform="translate(481 93) rotate(15)">'+wheel+'</g><g transform="translate(413 122) scale(.58)">'+wheel+'</g><g transform="translate(556 121) scale(.59)">'+wheel+'</g></g>',
    '<path d="M349 134Q477 25 610 124V180Q463 68 350 183Z" fill="#ffc665"/><path d="M359 120Q469 2 609 109M391 95l1 17M428 70v19M534 63v21M570 75v21" fill="none"/><g transform="translate(467 120) scale(.88)" stroke="#754065">'+wheel+'</g>',
    '<path d="M443 188V98M525 165V91" stroke="#713a69" stroke-width="16"/><path d="M440 18Q351 133 439 119Q514 107 440 18ZM528 4Q418 132 533 124Q620 113 528 4Z" fill="#33c4aa"/><path d="M433 122Q497 175 546 103Q500 207 433 122" fill="#ffbf5b"/><path d="M461 65h21l-21 20h21M495 33h25l-25 24h25" fill="none" stroke="#fff9b0"/>',
    '<path d="M432 177V65H521V171" fill="#fff1bd"/><path d="M413 67L477 7L539 67Z" fill="#ed6474"/><circle cx="477" cy="92" r="29" fill="#fffede"/><path d="M477 72V92L456 104M450 138H502" fill="none"/><path d="M383 111Q494 164 616 79" fill="none"/><path d="M400 119l19 29 9 -22M540 117l16 17 10 -28" fill="#ffdd44"/>'
  ];
  return `<svg class="voyScene" viewBox="0 0 600 228" aria-hidden="true"><defs>${defs}</defs><rect width="600" height="228" fill="${fill('air')}"/><g fill="white">${stars}</g>
    <circle cx="358" cy="60" r="37" fill="#fff9b8"/><path d="M0 114Q95 50 229 123T610 93V222H0" fill="#6758a8" opacity=".6"/>
    <g stroke="#3b315b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${stops[k]}</g>
    <path d="M0 159Q99 126 307 155T600 138V228H0" fill="${['#f7ac67','#40c9db','#66ccae','#bc83bb'][k]}"/>
    <path d="M0 179Q193 144 337 182T612 156" fill="none" stroke="#fff3b1" stroke-width="8" opacity=".7"/>
    <g class="voyDrift"><g transform="translate(61 8)">${hero}</g>
    <g transform="translate(323 108) rotate(11)" stroke="#362754" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-17 24L-25 42M17 24L26 42M-30 2L-48 -15M25 3L46 9" stroke-width="7"/><path d="M-37 -22Q-42 -56 -7 -38ZM7 -38Q42 -56 37 -22Z" fill="#ffce41"/>
      <circle r="35" fill="#ff6657"/><circle r="28" fill="#fff8d3" stroke-width="2"/><path d="M-8 -14L0 -8L9 -21M-12 1V4M12 1V4M-5 10Q0 16 5 10" fill="none"/>
      <path d="M-20 9h4M16 9h4" stroke="#ff9d86" stroke-width="5"/></g></g>
    <g class="voyLights">${sparkle(42,48,2)}${sparkle(265,34,1.5)}${sparkle(387,47,1.9)}${sparkle(572,89,1.8)}</g></svg>`;
}
function paperScene(hero,defs,stars,fill,number,bits){
  const k=Math.floor((number-1)/7);
  const tower='<path d="M393 164V121H545V166M412 119V82H559V119M399 82V46H535V82" fill="#fff2bc"/><path d="M408 47H528V82H407M553 82H420V119H550M397 124H534V158H392" fill="none" stroke="#ae485b" stroke-width="10"/><path d="M446 71V44H471V96L459 85L446 98Z" fill="#27c7a4"/>';
  const stops=[
    '<path fill="#fff3d5" d="M373 162L397 75H533L573 172Z"/><path fill="#ff8757" d="M359 83L460 9L564 83L465 57Z"/><path d="M398 143L418 94H453V144M478 97H522L535 146H480Z" fill="#96f1dc"/><path d="M460 11L464 54L552 80Z" fill="#ffcf60"/>',
    '<circle cx="478" cy="68" r="50" fill="#ffdd84" stroke="none"/><path d="M333 136Q390 99 453 131T600 111V201H343" fill="#3999bc" stroke="none"/><path d="M386 113L501 99L551 79L520 140H421Z" fill="#ffd766"/><path d="M421 105L462 47L502 98Z" fill="#fff1c6"/><path d="M463 47L472 97L428 105" fill="#ff8b7e"/>',
    '<path d="M350 160L407 65L434 62L487 16L552 40L610 147Z" fill="#7455ab"/><path d="M390 169L434 93L480 65L513 98L540 159Z" fill="#34285e"/><g fill="#ffe687" stroke="none" font-family="system-ui" font-weight="900"><text x="430" y="138" font-size="59">?</text><text x="501" y="68" font-size="48">!</text></g>',
    tower+'<path d="M473 42V4L511 19L473 31Z" fill="#f74a72"/>'
  ];
  return `<svg class="voyScene" viewBox="0 0 600 228" aria-hidden="true"><defs>${defs}</defs><rect width="600" height="228" fill="${fill('air')}"/><g fill="#fff">${stars}</g>
    <path d="M0 150L114 43L260 133L319 80L440 166L600 40V228H0Z" fill="#3b276a" opacity=".33"/>
    <g stroke="#422745" stroke-width="4" stroke-linejoin="round">${stops[k]}</g>
    <path d="M-10 147Q128 118 293 162Q469 119 611 146V235H-10Z" fill="#ffefca"/>
    <path d="M-1 161Q129 133 293 178Q469 136 611 160M-1 180Q129 155 293 196Q469 151 611 180M293 161V230" stroke="#da9583" fill="none" stroke-width="4"/>
    <g class="voyDrift"><g transform="translate(35 6)">${hero}</g><g transform="translate(257 34) scale(.84)">${dragon(bits)}</g></g>
    <g class="voyLights">${sparkle(20,49,1.8)}${sparkle(256,51,1.8)}${sparkle(390,46,1.5)}${sparkle(574,84,1.9)}</g></svg>`;
}
function lanternScene(hero,defs,stars,fill,number,bits,companion){
  const stage=Math.floor((number-1)/7);
  const stops=[
    '<path d="M407 167V78H536V158M434 150V82H511V157" fill="#ffb350"/><path d="M384 95Q443 70 470 30Q498 71 563 95Z" fill="#df4c63"/><path d="M423 117h102M473 94v63M400 81L396 18M553 76L557 12" fill="none"/>',
    '<path d="M362 135Q466 12 611 117L601 134Q456 41 379 147Z" fill="#ffb359"/><path d="M366 117Q462 -4 622 99M423 70v15M478 53V72M536 60V76" fill="none"/><path d="M412 131Q477 109 522 130T600 124V165H393Z" fill="#57b8cc" stroke="none"/>',
    '<path d="M388 132V43H563V144Z" fill="#ffe7ae"/><path d="M377 142V32H575V143L535 95L562 138H570V40Q518 80 477 45Q434 73 385 44L425 99L393 140Z" fill="#de4260"/><path d="M366 140H589V154H366Z" fill="#ab4663"/>',
    '<path d="M416 142V112H536V145M432 112V81H525V112M449 78V55H507V78" fill="#ffce6f"/><path d="M399 110L473 78L553 110ZM421 80L477 50L537 80ZM431 55L478 17L526 55Z" fill="#d8415c"/>'
  ];
  const stream=Array.from({length:11},(_,i)=>{
    const x=i*59+4,y=3+Math.round(30*Math.sin(i*Math.PI/10));
    return '<g transform="translate('+x+' '+y+')"><path d="M0 0v19" stroke="#fff3a5" stroke-width="2"/><rect x="-6" y="0" width="12" height="14" rx="5" fill="'+(i%2?'#ff8f53':'#ffd659')+'"/></g>';
  }).join('');
  return `<svg class="voyScene" viewBox="0 0 600 228" aria-hidden="true"><defs>${defs}</defs><rect width="600" height="228" fill="${fill('air')}"/>
    <g fill="#fff">${stars}</g><circle cx="514" cy="61" r="40" fill="#ffe995"/><path d="M4 3Q299 61 595 3" fill="none" stroke="#fda76a" stroke-width="3"/>${stream}
    <path d="M0 132L73 62L130 122L264 72L391 152L577 79L620 119V200H0Z" fill="#3a2869" opacity=".5"/>
    <g stroke="#442452" stroke-linecap="round" stroke-linejoin="round" stroke-width="4">${stops[stage]}</g>
    <path d="M0 153Q133 119 280 152T600 138V228H0" fill="#364781"/>
    <path d="M0 164Q173 139 306 175T619 151" stroke="#f2858d" stroke-width="8" fill="none"/>
    <g class="voyDrift"><g transform="translate(22 19) scale(.89)">${hero}</g>
      <g transform="translate(224 76) scale(.62)">${dragon(companion)}</g>
      <g transform="translate(354 101)" stroke="#772853" stroke-linecap="round" stroke-linejoin="round" stroke-width="4">
        <path d="M-34 0Q-27 -12 -24 -29L-16 -17Q5 -28 -1 -59Q26 -44 26 -19L37 -26Q47 1 32 22C11 53 -47 37 -34 0" fill="#ffa13f"/>
        <ellipse cy="7" rx="29" ry="25" stroke="none" fill="#fff1a2"/><path d="M-12 1v5M13 1v5M-5 12Q0 20 6 12" fill="none"/>
        <path d="M-23 28Q2 36 26 25L37 34L23 38L29 49L18 46L12 39Q-15 47 -23 28" fill="#55edc7"/>
      </g></g>
    ${bits.length?'<g transform="translate(432 50) scale(.65)">'+shade(bits)+'</g>':''}
    <g class="voyLights">${sparkle(33,79,1.6)}${sparkle(251,60,2)}${sparkle(389,82,1.9)}${sparkle(567,82,2)}</g></svg>`;
}
function rainScene(hero,defs,fill,number,bits,companion){
  const stage=Math.floor((number-1)/7);
  const sets=[
    '<path d="M357 148V49H450V148M477 150V74H584V150" fill="#ffe4a2"/><path d="M340 61L397 14L464 61ZM448 81L532 22L606 81Z" fill="#f27970"/><path d="M374 81H404V123H374ZM500 99H525V143H500Z" fill="#4aa4bf"/>',
    '<ellipse cx="486" cy="140" rx="132" ry="54" fill="#219fca"/><path d="M376 36L406 95L466 7L530 66L576 34L606 105H365Z" fill="#9bdf8c"/><path d="M391 140L450 140M524 123H578" stroke="white" stroke-width="7"/>',
    '<path d="M330 143Q451 11 598 79V166H330Z" fill="#73c382"/><path d="M366 48V95L398 86V38L366 48M559 39V85" fill="none" stroke="#fff6b8" stroke-width="9"/><g fill="#fff6b8"><circle cx="355" cy="97" r="13"/><circle cx="388" cy="89" r="12"/><circle cx="549" cy="86" r="14"/></g>',
    '<g fill="none" stroke-width="14"><path d="M364 125C357 -23 585 -23 577 124" stroke="#fd767d"/><path d="M377 125C370 -6 571 -6 564 124" stroke="#ffe276"/><path d="M390 125C383 12 557 12 551 124" stroke="#61d4aa"/></g>'
  ];
  const drops=Array.from({length:20},(_,i)=>'<path class="rainFall" style="animation-delay:-'+i*.07+'s" d="M'+(17+i*31)+' '+(i*71%138)+'l-5 14"/>').join('');
  return `<svg class="voyScene" viewBox="0 0 600 228" aria-hidden="true"><defs>${defs}</defs>
    <rect width="600" height="228" fill="${fill('air')}"/><circle cx="391" cy="52" r="32" fill="#fffab9"/>
    <path d="M0 52Q49 28 76 38Q104 -11 145 30Q202 23 217 52ZM421 50Q465 20 492 31Q552 -5 600 19V56Z" fill="#fff" opacity=".65"/>
    <g stroke="#fff" opacity=".75" stroke-width="6" stroke-linecap="round">${drops}</g>
    <g stroke="#315080" stroke-width="4" stroke-linejoin="round">${sets[stage]}</g>
    <path d="M0 136Q145 114 296 145T600 135V228H0" fill="#1898b0"/>
    <ellipse cx="127" cy="174" rx="114" ry="15" fill="#8ce8f8"/><ellipse cx="311" cy="186" rx="60" ry="9" fill="#8ce8f8"/>
    <g class="voyDrift"><g transform="translate(18 12) scale(.95)">${hero}</g>
      <g transform="translate(229 23) scale(1.06)">${cloud}</g></g>
    <g transform="translate(260 105) scale(.46)">${shade(companion||'0000')}</g>
    <g transform="translate(398 27) scale(.88)">${bits?umbrella(bits):'<path d="M22 52L157 25L153 111L20 138Z" fill="#fff2c7" stroke="#384475" stroke-width="5"/><path d="M22 52L95 85L157 25" fill="none" stroke="#384475" stroke-width="5"/><circle cx="94" cy="86" r="14" fill="#ff8464"/>'}</g>
    </svg>`;
}
export function seascape(id,key='scene',number=1,bits='',companion=''){
  const [night,sky,dusk,top,bottom]=palette[id];
  const fill=k=>'url(#'+key+k+')';
  const gradient=(k,a,b,c)=>'<linearGradient id="'+key+k+'" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset=".64" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>';
  const hero=id<4&&(number<4||number===28)?littleWhale():guardian(id,fill('pet'));
  const friend=id<4&&(number<4||number===28)||key==='ribbon'?'':'<g transform="translate(65 131) scale(.38)">'+littleWhale()+'</g>';
  const stars=Array.from({length:60},(_,i)=>'<circle cx="'+(i*113%600)+'" cy="'+(i*i*13%145)+'" r="'+(i%3+1)*.65+'" opacity=".'+(4+i%6)+'"/>').join('');
  if(id>=40)return rainScene(hero,gradient('air',night,sky,dusk)+gradient('pet',top,top,bottom),fill,number,bits,companion);
  if(id>=36)return lanternScene(hero,gradient('air',night,sky,dusk)+gradient('pet',top,top,bottom),stars,fill,number,bits,companion);
  if(id>=32)return paperScene(hero,gradient('air',night,sky,dusk)+gradient('pet',top,top,bottom),stars,fill,number,bits);
  if(id>=28)return clockScene(hero,gradient('air',night,sky,dusk)+gradient('pet',top,top,bottom),stars,fill,number);
  if(id>=24)return bakeryScene(hero,gradient('air',night,sky,dusk)+gradient('pet',top,top,bottom),stars,fill,number);
  if(id>=20)return starScene(hero,gradient('air',night,sky,dusk)+gradient('pet',top,top,bottom),stars,fill,number);
  if(id>=16)return gardenScene(hero,gradient('air',night,sky,dusk)+gradient('pet',top,top,bottom),stars,fill,number);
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
