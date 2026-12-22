'use strict';
const WorldArt=(()=>{
  const shapes={
    sound:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    mute:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="m16 10 5 5m0-5-5 5"/>',
    book:'<path d="M12 6C10 4 6 4 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/>',
    next:'<path d="m9 5 7 7-7 7" stroke-width="3.4"/>',
    shirt:'<path d="m8 4-6 3 2 5 3-1v9h10v-9l3 1 2-5-6-3C15 9 9 9 8 4Z" fill="#62d4ad"/><path d="m11 13 1 1 2-2"/>',
    home:'<path d="M5 10v10h14V10" fill="#ffdc82"/><path d="m2 11 10-9 10 9-2 2-8-7-8 7z" fill="#ff8361"/><path d="M10 20v-5a2 2 0 1 1 4 0v5" fill="#d98145"/>',
    star:'<path d="M10.6 3a1.6 1.6 0 0 1 2.8 0l2.4 4.9 5.3.8a1.5 1.5 0 0 1 .8 2.6l-3.8 3.8.9 5.3c.2 1.2-1 2.1-2.1 1.5L12 19.4l-4.9 2.5c-1.1.6-2.3-.3-2.1-1.5l.9-5.3-3.8-3.8a1.5 1.5 0 0 1 .8-2.6l5.3-.8Z" fill="#ffcd36" stroke="#aa5c16" stroke-width="1.4"/><path d="m6.3 10.8 3.5-.6 2-4" stroke="#fff6b3" stroke-width="1.7"/>',
    lock:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
    check:'<path d="m5 13 4 4L19 7" stroke-width="3"/>',
    glass:'<path d="m14 14 7 7" stroke-width="4"/><circle cx="10" cy="10" r="7" fill="#c4f7fe"/><path d="M6.5 10Q7 7 10 6.5" stroke="white"/>',
    math:'<circle cx="12" cy="12" r="7" fill="#b0e1ff"/><path d="M5 12C-4 22 9 19 19 12 26 6 20 5 19 5" stroke="#ffdb78" stroke-width="2.5"/><path d="M16 2v3m-1.5-1.5h3" stroke="#fff"/>',
    map:'<path d="m2 5 6-2 8 3 6-2v15l-6 2-8-3-6 2zM8 3v15m8 3V6"/>',
    undo:'<path d="M3 11a9 9 0 1 1 3 8M3 5v6h6"/>',
    box:'<path d="M4 9v11h16V9M2 5h20v4H2zM10 13h4"/>',
    gift:'<path d="M4 11v10h16V11M2 7h20v4H2zM12 7v14M12 7C1 7 8-4 12 7c11 0 4-11 0 0"/>',
    edit:'<path d="m4 16 12-12q2-2 4 0t0 4L8 20l-5 1zm10-10 4 4"/>'
  };
  const icon=k=>'<svg class="ico" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+shapes[k]+'</svg>';
  const gear=[
    '',
    '<g transform="translate(118 47)" stroke="#aa5615" stroke-width="2" fill="#fff6dd">'+[0,60,120,180,240,300].map(a=>'<ellipse cy="-10" rx="7" ry="10" transform="rotate('+a+')"/>').join('')+'<circle r="8" fill="#ffb51f"/></g>',
    '<path d="M46 50Q48 17 85 17T126 50" fill="#ffd57f" stroke="#87502c"/><path d="M45 39Q83 31 126 39L128 51H45Z" fill="#b26a2b" stroke="#854020"/><ellipse cx="85" cy="52" rx="56" ry="10" fill="#ffe2a1" stroke="#905120"/><path d="M55 34Q63 21 78 22" stroke="#fff3c8" fill="none"/>',
    '<path d="M38 51q43-16 94 0" stroke="#9e4220" stroke-width="13"/><g fill="#3aabd1" stroke="#683f24" stroke-width="6"><circle cx="65" cy="51" r="16"/><circle cx="105" cy="51" r="16"/></g><path d="m58 54 11-11m29 11 11-11" stroke="#b8f5ff" stroke-width="6"/>',
    '<path d="M43 46C8 22 48 8 85 13c41-4 70 12 43 33L126 52H44Z" fill="#fffee8"/><path d="M42 44q42-8 86 0l-3 11q-37 11-78 0Z" fill="#173f68"/><path d="M85 24v14m-8-6q8 13 16 0M82 27h6" stroke="#efa728" fill="none"/>',
    '<path d="M54 47 44 11 69 28 85 3l16 25 25-17-10 36Z" fill="#ffce30" stroke="#ac530f"/><path d="M54 45h62" stroke="#fff5ac" stroke-width="7"/><path d="m85 23 7 8-7 9-7-9Z" fill="#ef5359" stroke="#ca6123"/>',
    '<path d="M56 46Q20 3 43 2Q62-3 73 39L97 39Q115-6 130 3Q149 11 111 47Q86 39 56 46" fill="#fff7ef"/><path d="M46 15 62 37M122 14 108 37" stroke="#fa92a0" stroke-width="9"/><path d="M41 58Q87 31 131 58" fill="none" stroke="#f27294" stroke-width="10"/>',
    '<path d="M43 49 70 8Q83-6 116 9L101 17 123 51" fill="#6746bd" stroke="#282963"/><ellipse cx="84" cy="50" rx="55" ry="10" fill="#493499" stroke="#282963"/><path d="M57 38Q84 30 111 38" fill="none" stroke="#ffb842" stroke-width="9"/><path d="m85 17 5 10 12 1-9 8 2 12-10-6-10 6 2-12-9-8 12-1Z" fill="#ffeb88" stroke="#cd861e"/>',
    '<path d="M37 55Q32 13 84 15T133 55Q83 42 37 55Z" fill="#ed5362" stroke="#9b303e"/><path d="M37 57Q83 43 133 57" fill="none" stroke="#b92450" stroke-width="8"/><path d="M84 18 56 23 72 11 74 2 87 10 97 3 98 13 112 21Z" fill="#58bf79" stroke="#196748"/><path d="M53 37v2m19-8v2m19 2v2m19-5v2" stroke="#ffe2a3" stroke-width="5"/>'
  ];
  // Each guardian gives a headpiece and a matching travelling cloak.
  gear.push(
    '<path d="M33 60Q27 5 84 9T137 60L121 48Q86 33 48 49Z" fill="#00a7a4"/><path d="M40 41L14 24Q11 44 37 51M131 41L156 24Q159 44 133 51" fill="#fff9ca"/><rect x="34" y="29" width="102" height="12" rx="6" fill="#784a42"/><g fill="#86eeff" stroke="#ffcd52" stroke-width="6"><circle cx="63" cy="33" r="16"/><circle cx="107" cy="33" r="16"/></g><path d="M56 34l8-8m36 8 8-8" stroke="white" stroke-width="5"/>',
    '<path d="M31 62Q34 8 82 9Q130 4 141 60Q126 76 110 58Q91 72 73 55Q58 69 45 57Z" fill="#cb91f8" stroke="#682e86"/><path d="M52 36Q59 19 81 19" fill="none" stroke="#fff1ff" stroke-width="7"/><g fill="#fffbd6"><circle cx="105" cy="32" r="6"/><circle cx="118" cy="42" r="4"/></g><path d="M33 57Q19 77 31 96m104-39q16 21 3 41" stroke="#a263d4" stroke-width="7" fill="none"/>',
    '<path d="M40 53Q37 11 83 6Q130 12 130 53L114 45L86 58L56 45Z" fill="#27438a" stroke="#152869"/><path d="M34 40Q83 23 136 40L126 52L85 43L44 53Z" fill="#ffbe39"/><path d="M92 4C61 14 81 44 106 27C99 57 62 49 63 25Q66 4 92 4" fill="#ffef87"/><path d="M38 42l-20-18 4 22 18 9M133 42l20-18-4 22-18 9" fill="#ffe090"/>',
    '<path d="M30 67Q28 11 85 12Q143 10 141 67Q85 34 30 67Z" fill="#298ddd" stroke="#1e447c"/><path d="M30 62Q14 66 9 44Q25 43 36 54M140 62Q156 66 161 44Q145 43 134 54" fill="#66d6ff"/><path d="M38 60Q83 41 132 60" stroke="#dbfbff" stroke-width="9" fill="none"/><circle cx="55" cy="39" r="5"/><circle cx="114" cy="39" r="5"/><path d="M86 5L93 20L110 22L98 34L100 50L85 43L69 51L73 33L61 22L78 20Z" fill="#ffde46" stroke="#b97215"/>'
  );
  gear.push(
    '<path d="M41 51L23 4L70 28M128 51L147 4L100 28" fill="#ff8c43"/><path d="M43 49L32 17L60 34M125 49L138 17L110 34" fill="#fff6cb" stroke="none"/><path d="M39 41Q23 21 82 9Q146 18 132 41L128 54H42Z" fill="#167f83" stroke="#203c63"/><path d="M42 39H129V48H42Z" fill="#ffce4c"/><path d="M39 46H131L115 58Q81 67 51 57Z" fill="#20486e" stroke="#1a2647"/><path d="M75 35Q73 18 85 18Q96 18 96 35L101 40H70Z" fill="#ffcb33"/><circle cx="85" cy="42" r="4" fill="#fff4c0"/>',
    '<path d="M26 71C11 24 133 9 149 68L135 68Q115 45 51 58L31 76Z" fill="#ffcb27"/><path d="M28 61Q68 51 143 61" stroke="#ff9b21" stroke-width="12"/><path d="M13 54Q25 12 76 15L87 33L95 15Q145 11 159 55L131 49L104 55L84 48L54 57L34 51Z" fill="#4dc875" stroke="#196746"/><path d="M86 33L36 43M87 33L137 41M87 33L64 47" stroke="#b4ee60" stroke-width="4"/><path d="M87 5Q64 34 86 36Q107 34 87 5" fill="#6debf4" stroke="#27779c"/><path d="M82 23L85 19" stroke="#fff"/>',
    '<path d="M40 61L28 17L65 34M126 61L144 16L110 37" fill="#e9baff"/><path d="M44 55V27H125V55Q84 41 44 55" fill="#9960bf"/><path d="M14 25L83 4L155 25L85 45Z" fill="#494585" stroke="#35244e"/><path d="M85 24L133 34V61" fill="none" stroke="#ffd134" stroke-width="4"/><path d="M133 45L141 63L127 64Z" fill="#ffc844"/><g fill="none" stroke="#6c3564" stroke-width="4"><circle cx="63" cy="81" r="18"/><circle cx="110" cy="81" r="18"/><path d="M81 78H92"/></g>',
    '<path d="M42 59Q12 64 9 31L38 37L30 19L68 36M129 59Q158 64 161 31L132 37L140 19L102 36" fill="#a289ee" stroke="#35244e"/><path d="M56 41Q24 32 41 3Q47 19 77 26L85 43M114 41Q146 32 129 3Q123 19 93 26L85 43" fill="#ffc837"/><path d="M29 68Q40 14 85 22Q130 14 141 68L113 56L84 68L57 56Z" fill="#23b7ad" stroke="#204a71"/><circle cx="85" cy="37" r="21" fill="#ffcf3a"/><circle cx="85" cy="37" r="15" fill="#fff7cd" stroke="none"/><path d="M85 25V37L94 40" fill="none"/>'
  );
  gear.push(
    '<path d="M49 48Q72 3 92 7L126 21L105 27L126 54Z" fill="#ed5690"/><path d="M52 40Q86 31 117 40L124 51H46Z" fill="#ffe477"/><path d="M26 51Q80 33 145 52Q134 68 80 57Q28 68 26 51Z" fill="#ff9bb9"/><path d="M58 31Q63 10 72 30Q93 29 77 44Q85 63 63 52Q45 62 48 43Q29 28 58 31Z" fill="#fff1ce"/><circle cx="63" cy="40" r="8" fill="#ffb849"/>',
    '<path d="M44 49Q47 9 78 12Q123 7 132 52Z" fill="#5bdfb0"/><path d="M83 21Q41 19 50 3Q79 1 83 21Q97 -3 122 4Q113 24 83 21" fill="#218d62"/><path d="M40 36Q83 44 130 34L134 51H36Z" fill="#ffd761"/><path d="M19 50Q84 34 151 50Q149 66 87 57Q20 69 19 50" fill="#83f0bd"/><path d="M100 31L116 37V52L100 56L94 44Z" fill="#ffaf55"/>',
    '<path d="M33 78Q12 68 29 46Q18 18 52 25Q56 3 84 16Q115 -2 121 24Q160 14 145 45Q166 62 139 79Q127 51 106 59L86 48L64 59Q42 47 33 78" fill="#f57531"/><path d="M57 39L48 11L71 23L85 3L102 23L126 12L115 39Q87 48 57 39Z" fill="#ffe365"/><path d="M86 15L95 27L86 37L76 27Z" fill="#ff6e52"/>',
    '<path d="M61 48Q34 41 39 7M38 30Q15 29 14 13M109 48Q135 41 131 7M132 30Q155 29 156 13" stroke="#8445a2" stroke-width="12" fill="none"/><path d="M61 48Q34 41 39 7M38 30Q15 29 14 13M109 48Q135 41 131 7M132 30Q155 29 156 13" stroke="#90ebff" stroke-width="6" fill="none"/><path d="M31 62L53 34L85 43L119 34L142 62L111 53L85 63L58 53Z" fill="#a895ff"/><path d="M69 41L85 19L101 41L85 63Z" fill="#60f5cd"/><path d="M85 27L90 40L85 52L80 40Z" fill="white" stroke="none"/>'
  );
  const cloaks=['#018881','#ad55ca','#3f53ab','#0b80c4','#137985','#ffd743','#794aaf','#37cabc','#d84582','#1a9380','#e05122','#6556d5'];
  // The feet, arms and leaves rotate about individual joints while walking.
  function fruit(s,level){
    const cloak=cloaks[s.hat-9];
    const scarf=Island.scarves[s.scarf][1], outline='#643414';
    const shoe=(x,side)=>'<g class="foot '+side+'" style="transform-origin:'+x+'px 130px"><path d="M'+x+' 128v20" stroke="#ed7b17" stroke-width="13"/><path d="m'+(x-12)+' 150q1-13 13-12 18 2 15 16-18 4-28 0Z" fill="#007966"/><path d="M'+(x-11)+' 152h25" stroke="#fff6d9" stroke-width="6"/></g>';
    const wing='<path d="M56 136Q0 140 3 78q24 3 39 28M12 105q8 8 19 10M18 121l12 4" stroke="#4088ab" fill="#e3ffff"/>';
    return '<svg class="fruit" viewBox="0 0 170 166" aria-hidden="true" stroke="'+outline+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+
      (level>=6?'<path d="M12 111a73 73 0 1 1 146 0" stroke="#ff78a3" stroke-width="10" fill="none"/><path d="M17 111a68 68 0 1 1 136 0" stroke="#ffe47b" stroke-width="7" fill="none"/>':'')+
      '<rect x="17" y="81" width="59" height="57" rx="15" fill="#238985" stroke="#164b4c"/><path d="M17 100h20m-13-3v9" stroke="#ffd765" stroke-width="6"/>'+
      (level>=4?wing+'<g transform="translate(170) scale(-1 1)">'+wing+'</g>':'')+
      (cloak?'<path d="M46 91L17 147Q66 124 87 159Q115 124 154 147L125 91Z" fill="'+cloak+'" stroke="#ffd05a" stroke-width="5"/>':'')+
      shoe(64,'left')+shoe(105,'right')+
      '<g class="body"><path d="M46 113q-12 0-22 15" stroke="#fa9020" stroke-width="15"/><circle cx="21" cy="130" r="10" fill="#fff5db"/>'+
      '<g class="arm"><path d="M129 111q14-1 22-16" stroke="#ff9d18" stroke-width="14"/><path d="M143 95q-8-14 1-13l4 4q-4-17 4-13l3 9q6-13 9-6l-3 10q10-5 6 3-7 18-24 6Z" fill="#fff7e7"/></g>'+
      '<g class="leaves"><path d="M86 40Q49 43 33 11Q70 5 86 40Z" fill="#acd944" stroke="#226446"/><path d="M85 40Q96 2 134 5 123 40 85 40Z" fill="#24ad70" stroke="#116347"/><path d="m85 40 34-26" stroke="#99e577"/></g>'+
      '<path d="M85 38C21 16 5 146 84 144 161 148 157 16 85 38Z" fill="url(#orange)"/>'+
      '<path d="M47 70q4-16 20-20" stroke="#fff1a9" stroke-width="7" fill="none"/><circle cx="47" cy="77" r="3" fill="#ffef9a" stroke="none"/>'+
      '<g fill="#3f2318" stroke="none" class="eyes"><ellipse cx="64" cy="81" rx="6" ry="9"/><ellipse cx="110" cy="81" rx="6" ry="9"/><g fill="white"><circle cx="62" cy="78" r="2.5"/><circle cx="108" cy="78" r="2.5"/></g></g>'+
      '<path d="M49 96h8m60 0h8" stroke="#ff7156" stroke-width="9"/><path d="M76 92q11 4 22 0c1 22-24 20-22 0Z" fill="#522012"/><path d="M80 102q7-7 14 0-7 9-14 0" fill="#ff8f83" stroke="none"/>'+
      '<path d="M36 108q47 27 97 1l-9 17q-14 9-32 10-10 14-35 14l14-16-26-8Z" fill="'+scarf+'" stroke="#185051"/><path d="M49 119q16 7 30 7" stroke="white" opacity=".52"/>'+
      '<circle cx="92" cy="130" r="10" fill="#ffdc54" stroke="#986326"/><path d="m91 126 4 4-4 4" stroke="#005a52" fill="none"/>'+
      gear[s.hat]+'</g></svg>';
  }
  const decor=i=>'<span class="sprite'+(i>=12?' market':'')+'" style="background-position:'+((i%4)*100/3)+'% '+(Math.floor((i%12)/4)*50)+'%" aria-hidden="true"></span>';
  const ornaments=[
    '<path d="M16 32Q12 7 49 8Q89 7 90 31Q92 51 53 54Q16 53 16 32Z" fill="#ff9350"/><path d="M31 13Q14 35 38 51L50 54Q31 29 50 8M68 10Q82 30 64 52L54 53Q68 31 55 8" fill="#fff8d0" stroke="none"/><path d="M15 29L3 20V44L17 36" fill="#4fdad5"/><path d="M32 51L44 68M71 51L57 68"/><path d="M33 63H70L64 79H39Z" fill="#29b5bf"/><path d="M17 67Q2 66 4 80Q4 90 34 87H86Q101 83 94 73Q90 68 85 71Q84 55 68 65Q65 83 40 76Q30 52 17 67Z" fill="#ecffff" stroke="#55add2"/>',
    '<path d="M20 62H80V87Q50 97 20 87Z" fill="#9c64d9"/><ellipse cx="50" cy="62" rx="32" ry="10" fill="#ffd759"/><path d="M28 60Q5 20 25 21Q27 8 41 15Q51 3 61 15Q79 10 76 27Q93 26 71 60Z" fill="#ff9cbe"/><path d="M27 28L46 53M44 24L49 53M64 24L57 53M74 32L61 54" stroke="#fff2c9" stroke-width="5"/><circle cx="50" cy="51" r="15" fill="#a5edfa"/><circle cx="45" cy="45" r="6" fill="white" stroke="none"/><path d="M84 14V5l11 3v8M50 78v9M32 77l1 5M68 77l-1 5" stroke="#fff299" stroke-width="5"/>',
    '<path d="M17 88Q19 8 51 8T85 88" fill="none" stroke="#8353bd" stroke-width="9"/><path d="M28 90H7M72 90H96" stroke-width="9"/><path d="M35 14V56M70 19V65" stroke="#ba8c46"/><path d="M42 24Q32 67 79 53Q73 80 42 74Q11 63 25 37Q30 27 42 24Z" fill="#ffce37"/><path d="M55 9L59 21L71 22L62 30L64 42L55 36L46 42L47 30L39 22L51 21Z" fill="#fff7a6"/>',
    '<path d="M7 84Q15 62 33 74Q48 52 68 74Q90 68 95 86Q55 99 7 84Z" fill="#44c5e1"/><path d="M39 38H65L74 83H29Z" fill="#fffaea"/><path d="M36 51L66 43L68 55L33 65ZM31 74L70 63L72 75L50 84H29Z" fill="#fd6c60" stroke="none"/><path d="M37 22H66V41H37Z" fill="#ffe355"/><path d="M30 23L51 5L74 23ZM26 41H76" fill="#368cd3" stroke-width="5"/><path d="M51 24V39" stroke="white" stroke-width="5"/><path d="M13 33L18 46L29 49L18 52L13 65L9 52L1 49L9 46Z" fill="#ffe870" stroke="none"/>'
  ];
  ornaments.push(
    '<path d="M5 86H95" stroke="#865640" stroke-width="9"/><path d="M5 84H95" stroke="#ffbf4e"/><path d="M8 56H57V75H4L14 63Z" fill="#ffbe4b"/><path d="M17 50V28H32V50" fill="#d54342"/><path d="M14 23H35V32H14Z" fill="#ef6251"/><rect x="9" y="42" width="61" height="25" rx="8" fill="#269795"/><path d="M48 22H88V67H48Z" fill="#f76c52"/><path d="M43 17H93V27H43Z" fill="#185e74"/><rect x="56" y="33" rx="3" width="24" height="18" fill="#fff0a6"/><path d="M12 57H88" stroke="#ffd758" stroke-width="5"/><circle cx="11" cy="51" r="7" fill="#ffe761"/><circle cx="27" cy="70" r="11" fill="#f5744d"/><circle cx="69" cy="68" r="14" fill="#f5744d"/><path d="M28 70L69 68" stroke="#ffe19a" stroke-width="6"/><g fill="#fffbf2" stroke="#999ac7" stroke-width="2"><circle cx="25" cy="12" r="5"/><circle cx="40" cy="8" r="7"/></g>',
    '<path d="M9 68Q8 93 51 92T92 68" fill="#339ac9"/><ellipse cx="50" cy="68" rx="43" ry="15" fill="#75e3f4"/><path d="M49 68Q55 38 44 27" fill="none" stroke="#218b51" stroke-width="7"/><path d="M39 52Q7 23 7 62M54 38Q89 28 88 61M62 29Q78 22 76 51" stroke="#47c9f1" fill="none" stroke-width="5"/><path d="M20 30Q60 8 77 26Q64 43 21 39L39 31Z" fill="#70da62" stroke="#1f736a"/><path d="M36 21L38 10L48 15L55 5L61 16L73 11Q71 30 36 21" fill="#ff9dd9"/><path d="M34 62Q64 41 81 61Q59 73 31 71L47 64Z" fill="#49bd65" stroke="#246f66"/><path d="M20 70L29 73M57 76L73 71" stroke="white"/>',
    '<path d="M22 81V90M76 81V90" stroke-width="9"/><path d="M12 85V34Q13 8 50 8Q87 8 88 34V85Z" fill="#9b61b9"/><path d="M19 74V36Q18 17 50 17Q81 17 81 36V74Z" fill="#513b86"/><circle cx="50" cy="36" r="13" fill="#ffc654"/><path d="M21 35L42 30L49 43L71 34L80 45H19Z" fill="#f58292" stroke="none"/><path d="M19 44H81M19 75H81" stroke="#ffcb76" stroke-width="6"/><path d="M25 70V53H36V70Z" fill="#ee786a"/><path d="M37 70V49H47V70Z" fill="#5bddca"/><path d="M58 72L50 53L62 50L70 68Z" fill="#fcda6d"/><path d="M51 3L54 10L64 11L56 17L57 24L50 20L43 24L45 16L38 11L47 10Z" fill="#fff474"/>',
    '<path d="M28 59L4 39L6 60L22 70M72 59L96 39L94 60L78 70" fill="#ba8cfc"/><path d="M18 66Q17 19 50 8Q83 19 82 66Q79 86 50 86Q21 86 18 66Z" fill="#32c3b6"/><path d="M29 34Q15 19 25 9Q29 18 42 21M71 34Q85 19 75 9Q71 18 58 21" fill="#ffcc3c"/><circle cx="50" cy="51" r="27" fill="#ffd34c"/><circle cx="50" cy="51" r="20" fill="#fffbd1" stroke="none"/><path d="M50 36V51L61 57" fill="none" stroke-width="4"/><circle cx="50" cy="51" r="4" fill="#ff9257"/><rect x="19" y="79" width="62" height="11" rx="5" fill="#694b9e"/>'
  );
  const wheel=Array.from({length:6},(_,i)=>'<g transform="rotate('+i*60+' 50 43)"><path d="M50 43V12" fill="none"/><circle cx="50" cy="12" r="11" fill="'+(i%2?'#ffafcc':'#fd657b')+'"/><circle cx="48" cy="10" r="4" fill="white" stroke="none"/></g>').join('');
  ornaments.push(
    '<path d="M24 92L50 39L77 92Z" fill="#7e94e9"/><path d="M16 92H84" stroke-width="7"/><circle cx="50" cy="43" r="31" fill="none" stroke-width="6"/>'+wheel+'<circle cx="50" cy="43" r="12" fill="#ffdb47"/>',
    '<path d="M49 39L35 91H70L59 44" fill="#b7664d"/><path d="M22 69Q-7 68 7 43Q-1 24 24 21Q34 -9 57 11Q79 1 82 27Q112 39 90 57Q86 80 62 65Z" fill="#43d6a0"/><path d="M25 60V33L50 18L76 33V60Z" fill="#ffcf79"/><path d="M16 37L49 10L86 37L79 44L49 23L22 44Z" fill="#228978"/><path d="M39 62V47Q50 33 60 47V62" fill="#974653"/><path d="M17 60H83L75 68H23ZM26 69L19 94M40 69L33 94M25 76H37M21 86H35" fill="#fab851"/>',
    '<path d="M15 39V73Q51 94 85 73V39" fill="#f76548"/><path d="M17 50L31 79L49 52L69 79L83 46" fill="none" stroke="#ffe96d" stroke-width="6"/><ellipse cx="50" cy="38" rx="37" ry="14" fill="#ffe5a0"/><circle cx="50" cy="64" r="15" fill="#ffbe31"/><path d="M50 54L53 61L61 64L53 67L50 74L47 67L39 64L47 61Z" stroke="none" fill="#fffbd6"/><path d="M15 8L39 34M85 8L61 34" stroke-width="6"/><circle cx="39" cy="34" r="7" fill="#ff9936"/><circle cx="61" cy="34" r="7" fill="#ff9936"/>',
    '<circle cx="50" cy="42" r="38" fill="#6959cb"/><path d="M15 49Q33 13 51 37T87 32Q65 78 45 55T15 49" fill="#49eccb" stroke="none"/><path d="M14 53Q27 31 48 47T86 37" fill="none" stroke="#fff693"/><path d="M23 69H77L86 89Q50 99 14 89Z" fill="#9862d9"/><path d="M26 28L33 19M24 79H76" stroke="white" stroke-width="5"/><path d="M54 12L59 24L72 29L59 33L55 46L50 33L37 28L50 24Z" fill="#ffe97a" stroke="none"/>'
  );
  const furniture=i=>i<20?decor(i):'<svg class="sprite" style="background:none" viewBox="0 0 100 100" stroke="#483064" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><ellipse cx="50" cy="90" rx="41" ry="6" fill="#423572" opacity=".16" stroke="none"/>'+ornaments[i-20]+'</svg>';
  return {icon,fruit,furniture,decor};
})();
