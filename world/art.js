'use strict';
const WorldArt=(()=>{
  const shapes={
    sunrise:'<path d="M2 18h20M7 21h10M12 2v3M3 6l2 2m16-2-2 2M2 13h1m18 0h1" stroke="#e88722"/><path d="M5 17a7 7 0 1 1 14 0" fill="#ffcf46" stroke="#e88722"/>',
    planet:'<circle cx="12" cy="12" r="10" fill="#78d6fc" stroke="#147caa"/><path d="M4 7q6-7 10-4l-3 4-3 1v4l-4-2zm8 8 3-5 6 2-2 6-5 3 1-5z" fill="#81da8d" stroke="#248e86" stroke-width="1.6"/>',
    schoolbag:'<g stroke="#9d5835"><path d="M9 6a3 3 0 0 1 6 0"/><rect x="4" y="5" width="16" height="16" rx="5" fill="#ff997b"/><rect x="7" y="13" width="10" height="6" rx="2" fill="#ffdb67"/><path d="M11 9h2"/></g>',
    family:'<g stroke="#79559e" fill="#eacfff"><circle cx="9" cy="7" r="4"/><path d="M2 20q0-9 7-9t7 9z"/><circle cx="17" cy="11" r="3" fill="#ffc9a5"/><path d="M12 20q0-6 5-6t5 6z" fill="#ffc9a5"/></g>',
    compass:'<circle cx="12" cy="12" r="10" fill="#fffce7"/><path d="m6 18 4-8 8-4-4 8z" fill="#ff7252"/><path d="m10 10 4 4"/>',
    expand:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6"/>',
    heart:'<path d="M12 21Q-2 11 4 5Q8 1 12 6Q16 1 20 5Q26 11 12 21Z" fill="#ff8894" stroke="#bc4264"/>',
    start:'<path d="M6 4v16l13-8z" fill="currentColor"/>',
    game:'<path d="M4 8q1-3 4-3h8q3 0 4 3l2 10q-2 4-6-2H8q-4 6-6 2Z" fill="#dcceff"/><path d="M6 11h4m-2-2v4m7-1h.2m2-2h.2"/>',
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
  shapes.cabin=shapes.home;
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
  gear.push(
    '<path d="M34 61L32 8L70 38Q85 34 103 38L139 8L137 60Q83 43 34 61Z" fill="#f47b43"/><path d="M42 45L40 26L58 40M113 41L132 26L130 46" fill="#ffc5ce"/><path d="M29 55Q83 26 141 55L135 64Q83 47 34 64Z" fill="#b92b64"/><circle cx="85" cy="45" r="14" fill="#ffda42"/><path d="M77 47H93M85 47V57" fill="none"/>',
    '<circle cx="44" cy="23" r="19" fill="#25394d"/><circle cx="127" cy="23" r="19" fill="#25394d"/><path d="M29 55C35 -6 133 -6 141 55Z" fill="#fffbe7"/><path d="M19 54Q87 31 151 54L142 62Q83 50 31 62Z" fill="#34bf9c"/><path d="M88 41Q62 5 49 20Q58 41 88 41Q107 4 127 18Q113 41 88 41" fill="#a0db67"/><path d="M111 45L148 18" stroke="#b8882c" stroke-width="9"/><path d="M136 23L141 30M122 34L127 40"/>',
    '<path d="M43 55L37 16Q81 5 134 16L127 55Z" fill="#cf336a"/><path d="M40 21L60 41L84 17L111 41L130 20" fill="none" stroke="#ffe876" stroke-width="6"/><path d="M29 56Q82 32 144 55L130 62L38 62Z" fill="#4a9ded"/><path d="M85 20L92 34L107 36L96 47L99 60L85 53L71 60L74 46L63 36L79 34Z" fill="#ffdf54"/>',
    '<path d="M52 52L35 11Q83 -4 136 11L118 52Z" fill="#443678"/><path d="M47 34H126L120 49H52Z" fill="#f06e87"/><path d="M22 55Q83 36 148 55Q129 67 84 60Q42 67 22 55" fill="#5c4da1"/><path d="M90 9A21 21 0 1 0 111 39Q79 37 90 9" fill="#ffeb7c"/><path d="M99 14L102 21L110 23L102 26L100 33L96 25L90 23L97 21Z" fill="#fff7b6" stroke="none"/>'
  );
  const daisy=(x,y,c)=>'<g transform="translate('+x+' '+y+')" fill="'+c+'" stroke-width="2.2"><path d="M-8 -9C-8 -22 8 -22 8 -9C22 -10 22 7 10 8C11 22 -10 21 -9 8C-22 8 -22 -10 -8 -9Z"/><circle r="6" fill="#ffdf51"/></g>';
  gear.push(
    '<path d="M25 58Q24 14 71 37Q43 -2 84 22Q125 -4 104 34Q158 11 146 57Q86 39 25 58Z" fill="#50bd79"/>'+daisy(48,46,'#fff3db')+daisy(122,46,'#fff3db')+daisy(85,32,'#ff839d'),
    '<path d="M39 43Q8 12 62 13Q86 -6 111 13Q160 9 132 43Z" fill="#fffdf2"/><path d="M36 37Q85 27 135 37L130 56Q81 46 40 56Z" fill="#224f9b"/><path d="M34 55Q85 42 136 55Q82 86 34 55Z" fill="#51cced"/><path d="M84 20V47M76 28H92M71 37Q86 57 100 37" stroke="#ffdc53" stroke-width="5" fill="none"/><circle cx="84" cy="17" r="5" fill="#ffdc53"/>',
    '<path d="M36 50Q10 21 46 18Q120 -15 141 34L131 50Z" fill="#cc4744"/><path d="M34 48Q85 37 138 48Q129 63 51 62Z" fill="#e48238"/><path d="M67 24H104V47H67ZM67 24L86 38L104 24" fill="#fff9d9" stroke-width="3"/><path d="M111 43L100 20L115 24L121 5L129 19L145 14L141 28L151 33L127 41Z" fill="#ff9729" stroke-width="3"/>',
    '<path d="M27 53Q66 -19 146 25L142 41L119 34L128 61Z" fill="#786add"/><circle cx="145" cy="39" r="17" fill="#eefaff"/><path d="M27 52Q83 21 133 50L129 65Q88 48 32 64Z" fill="#b1ecff"/><path d="M78 9L85 26L103 28L90 41L93 58L78 49L62 58L65 40L52 28L70 26Z" fill="#ffdb54" stroke-width="3"/>'
  );
  gear.push(
    '<path d="M42 57Q4 45 4 13L35 22L24 3Q58 4 74 44M128 57Q165 45 164 13L138 22L147 3Q111 4 95 44" fill="#d2faff"/><path d="M32 51Q82 19 140 51L132 63Q74 47 39 63Z" fill="#7055d8"/><path d="M85 5L95 24L117 29L101 45L105 65L85 56L65 65L69 45L53 29L76 24Z" fill="#ffdf51"/>',
    '<path d="M28 56C18 -8 152 -10 145 56Z" fill="#5ad8ed"/><path d="M49 30Q61 19 88 19" fill="none" stroke="#fff" stroke-width="7"/><path d="M22 60Q34 34 83 40Q135 34 148 60L138 69Q110 51 83 56Q50 51 32 69Z" fill="#185290"/><circle cx="83" cy="45" r="16" fill="#ffda61"/><path d="M85 35A10 10 0 1 0 94 46Q81 46 85 35" fill="#314490" stroke="none"/>',
    '<path d="M23 52Q29 -5 103 9L135 50Z" fill="#d6642e"/><path d="M115 39L144 9L151 16L138 30L157 20L161 32L134 53" fill="#a7bfd8"/><path d="M23 56L39 34H131L143 57Z" fill="#6a4257"/><g fill="#77e5eb"><circle cx="58" cy="40" r="22"/><circle cx="110" cy="40" r="22"/></g><path d="M47 40L58 30M98 40L108 30" stroke="#fff" stroke-width="6"/>',
    '<path d="M35 56L17 11Q38 4 62 27H106Q126 5 151 11L134 59Z" fill="#9773df"/><path d="M25 55Q43 3 104 23Q131 22 149 57Q87 44 25 55Z" fill="#4fc7bd"/><path d="M28 51Q85 36 144 51L136 63Q87 51 33 63Z" fill="#443572"/><path d="M85 11L103 36L85 62L67 36Z" fill="#fff382"/>'
  );
  gear.push(
    '<path d="M43 46Q11 36 30 15Q37 5 62 14Q85 -9 105 15Q136 -3 149 24Q153 40 126 49L127 60H41Z" fill="#fff4d9"/><path d="M41 45H129L130 60H40Z" fill="#f5844c"/><path d="M104 45L132 9M112 37Q99 14 117 12L120 25Q121 0 136 7L132 21L150 16Q145 38 112 37" fill="#ffd349" stroke-width="3"/>',
    '<path d="M60 34L43 13M104 36L122 10" fill="none" stroke-width="6"/><circle cx="43" cy="13" r="9" fill="#4a243d"/><circle cx="122" cy="11" r="9" fill="#4a243d"/><path d="M33 56Q33 14 81 22Q130 14 137 56Z" fill="#ffcf47"/><path d="M58 27L62 48M105 27L101 48" stroke="#803d35" stroke-width="12"/><path d="M20 54Q82 39 149 54L139 63H31Z" fill="#ffb231"/>'+daisy(126,40,'#fffde1'),
    '<path d="M42 48Q15 21 52 12Q83 -8 102 15Q141 5 143 32L126 58Z" fill="#89474a"/><path d="M34 40Q54 26 63 39Q75 50 87 37Q92 29 108 36L134 31L127 62H38Z" fill="#fff2ce"/><path d="M43 59L129 54" stroke="#de6c5a" stroke-width="8"/><path d="M85 16L89 28L102 29L92 39L95 51L84 45L72 51L75 38L66 29L79 28Z" fill="#6d393d" stroke-width="3"/>',
    '<path d="M60 43Q19 9 62 15Q78 -10 93 16Q125 0 120 35Z" fill="#ff6348"/><path d="M33 56Q45 17 114 27Q131 30 132 54Z" fill="#ffedc7"/><path d="M30 51Q80 30 143 52L124 61H42Z" fill="#dc4740"/><path d="M74 39L87 28L99 40L87 51Z" fill="#ffbf33" stroke-width="3"/>'
  );
  gear.push(
    '<path fill="#a64d36" d="M33 57Q56 -15 120 30L134 56Z"/><path d="M27 53Q77 39 141 50L136 65Q78 55 30 67Z" fill="#85422d"/><path d="M77 9H92L94 17L103 15L112 27L106 34L112 43L103 53L95 51L90 60H78L76 51L66 54L57 43L62 35L57 25L66 15L76 18Z" fill="#ffcc38"/><circle cx="85" cy="35" r="13" fill="#fff6cd"/><path d="M85 25V35L94 40" fill="none"/>',
    '<path d="M32 57Q35 22 83 24Q122 34 138 56Z" fill="#117e93"/><path d="M72 47Q106 2 158 5L140 23L156 21Q128 56 72 47Z" fill="#36cfd1"/><path d="M83 48L142 14M120 25l10 -15" stroke="#fffdbb"/><path d="M21 60Q63 37 143 50L146 62Q82 54 23 68Z" fill="#2c76bc"/><circle cx="92" cy="48" r="10" fill="#ffdb4f"/>',
    '<path d="M36 55Q65 -16 121 19L151 53Q123 29 124 59Z" fill="#7766c9"/><path d="M91 14Q81 36 105 31Q82 52 72 32Q68 20 91 14Z" fill="#ffe455" stroke="none"/><circle cx="148" cy="54" r="13" fill="#ffede1"/><path d="M33 49Q85 38 131 48L127 64Q77 56 30 66Z" fill="#fff7d9"/>',
    '<path d="M43 54L96 7L127 55Z" fill="#47428b"/><path d="M60 38L117 33L125 48L44 53Z" fill="#f96865"/><path d="M20 63Q35 42 140 49L150 63Q85 57 20 67Z" fill="#7d74c5"/><path d="M104 27L110 42L125 44L112 52L115 66L102 59L91 65L94 51L83 42L98 41Z" fill="#ffcf3d"/><circle cx="96" cy="8" r="6" fill="#ffcf3d"/>'
  );
  gear.push(
    '<path fill="#ffce46" d="M19 36L151 36L125 62H45Z"/><path fill="#fff7cf" d="M43 35L86 5L125 35Z"/><path d="M20 37L86 54L150 37L124 62L45 62Z" fill="#ea7548"/><path d="M86 7L86 35L122 35Z" fill="#ffbd57"/>',
    '<path fill="#32416f" d="M28 51Q6 20 86 17Q148 18 144 44Q140 60 91 55Z"/><path d="M39 46L131 41L126 57L47 63Z" fill="#4280b7"/><path d="M85 49L148 8" stroke="#f3bc47" stroke-width="7"/><path fill="#ff6e89" d="M122 20Q122 7 148 6Q152 23 129 28Z"/><path fill="#ffce54" d="M79 51L85 42L96 45L99 55L91 62L82 60Z"/>',
    '<path d="M36 56Q87 -29 134 22L102 25L130 51Z" fill="#47b592"/><path d="M18 63Q44 40 147 49L141 62Q83 57 18 68Z" fill="#9de265"/><path d="M100 31Q129 -7 144 18Q158 37 126 40Q106 35 126 20L136 26L128 28" fill="#ffe043"/><path d="M69 26Q100 16 79 53Q78 38 69 41Z" fill="#fff3bd"/>',
    '<path d="M70 25Q63 -1 106 6Q137 9 138 38Q106 23 93 31Z" fill="#d74b55"/><path fill="#75a4c7" d="M29 65Q31 13 84 19Q139 19 140 65L116 55H48Z"/><path d="M28 63Q42 42 84 53Q112 42 141 63L141 46Q104 32 84 42Q56 33 28 46Z" fill="#ffe269"/><path fill="#f46756" d="M84 25L97 42L84 59L71 42Z"/>'
  );
  gear.push(
    '<path d="M23 54L82 11L145 53L82 62Z" fill="#ffbf44"/><path d="M55 51L82 13L113 51M82 20V52" fill="none" stroke="#bd6e28"/><path d="M23 55Q80 43 145 53L139 62Q80 54 31 65Z" fill="#c63843"/><circle cx="82" cy="11" r="7" fill="#f96d3d"/><path d="M29 60V84" stroke="#c63843"/><circle cx="29" cy="82" r="6" fill="#ffd23a"/>',
    '<path d="M86 57Q-9 25 28 14Q60 7 83 45Q48 -5 87 4Q109 6 96 41Q122 0 145 17Q169 43 86 57Z" fill="#26d3aa"/><g fill="#2a71bc" stroke="#ffdb5a" stroke-width="5"><circle cx="36" cy="26" r="10"/><circle cx="83" cy="17" r="10"/><circle cx="134" cy="27" r="10"/></g><path d="M39 51Q87 39 135 52L125 62Q95 55 44 62Z" fill="#198a9e"/><path d="M87 37L99 48L88 65L74 48Z" fill="#fdce4f"/>',
    '<path d="M32 54L24 8L66 36L105 36L148 9L138 52Q128 85 86 54Q40 85 32 54Z" fill="#433959"/><path fill="#f59a97" d="M40 37L34 21L55 34M119 33L140 21L132 37"/><path d="M43 46L71 50Q50 66 43 46M99 50L128 46Q122 66 99 50" fill="#80f5de"/><path d="M87 16Q76 40 100 37Q85 56 72 36Q70 21 87 16Z" fill="#ffdb55"/>',
    '<path d="M67 45L32 34L27 7L42 9L46 24L59 26L58 12L71 14L77 40M98 42L104 12L118 10L116 25L128 23L132 6L146 8L142 34Z" fill="#ffdb4b"/><path d="M32 64Q51 18 87 33Q127 25 142 62Q86 48 32 64Z" fill="#ea5361"/><path d="M85 14L103 43L85 63L68 42Z" fill="#5af2da" stroke="#ffc43a" stroke-width="5"/>'
  );
  gear.push(
    '<path d="M34 56C33 2 72 9 80 12Q74 -2 94 10Q136 8 138 56Z" fill="#ffdd36"/><path d="M23 63Q29 38 85 40Q145 38 151 63Q80 52 23 63" fill="#1ac6b5"/><path d="M67 24v4M104 24v4" stroke-width="6"/><path d="M71 37Q84 24 101 37Q90 49 71 37Z" fill="#ff822c"/>',
    '<path d="M40 50L28 21L58 28L70 5L84 21L103 3L119 22L145 15L131 51Z" fill="#fb7266"/><path d="M28 61Q30 19 84 20Q144 21 141 61L84 54Z" fill="#69e0ac"/><path d="M43 54L56 69L64 51M105 52L116 69L126 54" fill="#fff"/><circle cx="70" cy="34" r="9" fill="#448cff"/><path d="M97 24Q124 28 122 50Q113 58 108 41Q98 50 97 24" fill="#ff78af"/>',
    '<path d="M50 55L23 18M119 54L144 18" stroke-width="7"/><g fill="#ffdf55"><circle cx="21" cy="16" r="12"/><circle cx="146" cy="16" r="12"/></g><path d="M28 63C48 -4 120 -15 143 65Q87 45 28 63" fill="#ff9261"/><path d="M63 47C33 11 120 -3 111 35Q103 52 82 41Q71 33 87 27" fill="none" stroke="#ffeb9f" stroke-width="7"/>',
    '<path d="M28 64Q39 -8 87 15Q104 0 111 7L108 18Q146 22 143 61Z" fill="#484f9f"/><path d="M52 34Q114 -6 153 56L126 50L60 58Z" fill="#ffbc3c"/><path d="M110 26L120 51L153 56Q132 27 110 26" fill="#ff686d"/><path d="M72 33L77 52M90 31L97 49" stroke="#36e1c8" stroke-width="9"/>'
  );
  const cloaks=['#018881','#ad55ca','#3f53ab','#0b80c4','#137985','#ffd743','#794aaf','#37cabc','#d84582','#1a9380','#e05122','#6556d5','#cb3966','#1f9c88','#375ac6','#402e75','#ef7794','#1785bc','#af4938','#7764ce','#6651b9','#1880bb','#d55736','#5d3c9b','#ee884b','#db8a27','#8c4354','#db423a','#c06636','#16879c','#7564c7','#554897','#ef6b43','#384386','#168975','#bd3950','#bd363f','#168991','#5a457a','#ed7359','#17a4b4','#30b68d','#ee7757','#555bce'];
  // The feet, arms and leaves rotate about individual joints while walking.
  function fruit(s,level,suit){
    const cloak=cloaks[s.hat-9];
    const scarf=suit?.scarf||Island.scarves[s.scarf][1], outline='#643414';
    const shoe=(x,side)=>'<g class="foot '+side+'" style="transform-origin:'+x+'px 130px"><path d="M'+x+' 128v20" stroke="#ed7b17" stroke-width="13"/><path d="m'+(x-12)+' 150q1-13 13-12 18 2 15 16-18 4-28 0Z" fill="#007966"/><path d="M'+(x-11)+' 152h25" stroke="#fff6d9" stroke-width="6"/></g>';
    const wing='<path d="M56 136Q0 140 3 78q24 3 39 28M12 105q8 8 19 10M18 121l12 4" stroke="#4088ab" fill="#e3ffff"/>';
    return '<svg class="fruit" viewBox="0 0 170 166" aria-hidden="true" stroke="'+outline+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+
      (level>=6?'<path d="M12 111a73 73 0 1 1 146 0" stroke="#ff78a3" stroke-width="10" fill="none"/><path d="M17 111a68 68 0 1 1 136 0" stroke="#ffe47b" stroke-width="7" fill="none"/>':'')+
      '<rect x="17" y="81" width="59" height="57" rx="15" fill="#238985" stroke="#164b4c"/><path d="M17 100h20m-13-3v9" stroke="#ffd765" stroke-width="6"/>'+
      (level>=4?wing+'<g transform="translate(170) scale(-1 1)">'+wing+'</g>':'')+
      (suit?.cape||(cloak?'<path d="M46 91L17 147Q66 124 87 159Q115 124 154 147L125 91Z" fill="'+cloak+'" stroke="#ffd05a" stroke-width="5"/>':''))+
      shoe(64,'left')+shoe(105,'right')+
      '<g class="body"><path d="M46 113q-12 0-22 15" stroke="#fa9020" stroke-width="15"/><circle cx="21" cy="130" r="10" fill="#fff5db"/>'+
      '<g class="arm"><path d="M129 111q14-1 22-16" stroke="#ff9d18" stroke-width="14"/><path d="M143 95q-8-14 1-13l4 4q-4-17 4-13l3 9q6-13 9-6l-3 10q10-5 6 3-7 18-24 6Z" fill="#fff7e7"/></g>'+
      '<g class="leaves"><path d="M86 40Q49 43 33 11Q70 5 86 40Z" fill="#acd944" stroke="#226446"/><path d="M85 40Q96 2 134 5 123 40 85 40Z" fill="#24ad70" stroke="#116347"/><path d="m85 40 34-26" stroke="#99e577"/></g>'+
      '<path d="M85 38C21 16 5 146 84 144 161 148 157 16 85 38Z" fill="url(#orange)"/>'+
      '<path d="M47 70q4-16 20-20" stroke="#fff1a9" stroke-width="7" fill="none"/><circle cx="47" cy="77" r="3" fill="#ffef9a" stroke="none"/>'+
      '<g fill="#3f2318" stroke="none" class="eyes"><ellipse cx="64" cy="81" rx="6" ry="9"/><ellipse cx="110" cy="81" rx="6" ry="9"/><g fill="white"><circle cx="62" cy="78" r="2.5"/><circle cx="108" cy="78" r="2.5"/></g></g>'+
      '<path d="M49 96h8m60 0h8" stroke="#ff7156" stroke-width="9"/><g class="smile"><path d="M76 92q11 4 22 0c1 22-24 20-22 0Z" fill="#522012"/><path d="M80 102q7-7 14 0-7 9-14 0" fill="#ff8f83" stroke="none"/></g><path class="joyEyes" display="none" d="M55 84q9-15 18 0m28 0q9-15 18 0" fill="none" stroke-width="6"/><ellipse class="wonder" display="none" cx="87" cy="99" rx="6" ry="8" fill="#522012"/>'+
      '<path d="M36 108q47 27 97 1l-9 17q-14 9-32 10-10 14-35 14l14-16-26-8Z" fill="'+scarf+'" stroke="#185051"/><path d="M49 119q16 7 30 7" stroke="white" opacity=".52"/>'+
      '<circle cx="92" cy="130" r="10" fill="#ffdc54" stroke="#986326"/><path d="m91 126 4 4-4 4" stroke="#005a52" fill="none"/>'+
      (suit?suit.brooch+suit.crown:gear[s.hat])+'</g></svg>';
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
  const chimes=[23,50,77].map((x,i)=>'<g transform="translate('+x+' '+(i===1?50:35)+')"><path d="M0 -20V20"/><path d="M-12 18Q-9 -7 0 0Q9 -7 12 18Z" fill="#ffbc36"/><circle cy="20" r="4" fill="#fff793"/></g>').join('');
  ornaments.push(
    '<path d="M9 88H91M12 88V23H88V88" stroke="#a25c53" stroke-width="7" fill="none"/><path d="M14 15H86V30H14Z" fill="#f6935e"/><path d="M33 29Q34 10 50 14Q66 10 67 29Z" fill="#ef7096"/><g fill="#ffc8de"><circle cx="34" cy="11" r="5"/><circle cx="50" cy="7" r="5"/><circle cx="66" cy="11" r="5"/></g>'+chimes,
    '<path d="M10 80L18 22H28L22 80M78 80L74 25H84L90 80" fill="#70c35e"/><ellipse cx="50" cy="80" rx="45" ry="15" fill="#bb814b"/><ellipse cx="50" cy="73" rx="45" ry="13" fill="#ffd473"/><path d="M3 31L50 5L97 31Q83 42 71 32Q52 46 34 32Q18 41 3 31" fill="#45caa5"/><path d="M56 64V44L68 48" fill="none" stroke-width="5"/><ellipse cx="51" cy="65" rx="8" ry="5" fill="#ec6783"/>',
    '<path d="M19 37V88M80 37V88M5 88H94" stroke-width="5"/><ellipse cx="20" cy="33" rx="17" ry="6" fill="#ffcd4a"/><ellipse cx="80" cy="25" rx="17" ry="6" fill="#ffcd4a"/><path d="M28 28H70V51H28Z" fill="#54c4f3"/><ellipse cx="49" cy="28" rx="21" ry="7" fill="#e2fdff"/><circle cx="50" cy="65" r="26" fill="#7495ff"/><circle cx="50" cy="65" r="20" fill="#d8f9ff"/><path d="M50 49L55 60L67 61L58 69L61 80L50 74L39 80L42 69L33 61L45 60Z" fill="#ffdf56"/>',
    '<path d="M11 61H89V90H11Z" fill="#b76968"/><ellipse cx="49" cy="59" rx="39" ry="11" fill="#352953"/><ellipse cx="49" cy="59" rx="13" ry="5" fill="#ff93ae"/><path d="M73 61Q90 38 62 32" fill="none" stroke-width="8"/><path d="M70 28L63 45Q36 48 18 20Q52 4 70 28Z" fill="#ffb733"/><ellipse cx="33" cy="28" rx="22" ry="25" fill="#ffdd6e"/><path d="M36 12A16 16 0 1 0 46 39Q24 35 36 12" fill="#fcf5be"/><path d="M33 75H67" stroke="#ffda66" stroke-width="7"/>'
  );
  ornaments.push(
    '<path d="M15 41L8 23L27 28L35 12L48 23L63 10L71 28L84 21L83 57H18Z" fill="#bd6941"/><path d="M42 48Q67 13 95 52Q94 70 46 69Z" fill="#ffddad"/><circle cx="77" cy="45" r="3"/><circle cx="94" cy="52" r="4"/><path d="M6 46L12 76H78L86 61H49V46Z" fill="#ffa33e"/><path d="M13 61H41" stroke="#ffeaa0" stroke-width="5"/><g fill="#fce6ab"><circle cx="22" cy="80" r="11"/><circle cx="67" cy="80" r="11"/></g>'+daisy(26,34,'#ff81ac')+daisy(53,28,'#fff7ce'),
    '<ellipse cx="50" cy="64" rx="47" ry="25" fill="#50a6bb"/><ellipse cx="50" cy="57" rx="46" ry="25" fill="#77ebfe"/><path d="M9 50Q18 25 55 48L34 53L53 60Q18 72 9 50ZM50 65Q76 47 89 61Q77 79 50 65" fill="#7fd473"/><path d="M55 54Q31 54 26 23Q54 29 55 42Q61 27 83 22Q78 52 55 54" fill="#fe8abb"/><path d="M55 52Q27 35 55 7Q81 34 55 52" fill="#ffd1ef"/><ellipse cx="55" cy="49" rx="14" ry="5" fill="#ffe979"/><path d="M18 69H31M79 45H86" stroke="#fff"/>',
    '<path d="M43 53H57V87H43Z" fill="#9d5c4e"/><ellipse cx="50" cy="88" rx="23" ry="6" fill="#91d56d"/><path d="M18 29H82Q85 72 50 73Q16 72 18 29Z" fill="#ffac4b"/><path d="M47 24Q42 8 62 4L66 13Q55 13 57 24Z" fill="#aa5a3b"/><path d="M10 36Q14 12 50 16Q87 12 90 36Z" fill="#b86347"/><path d="M28 46H72" stroke-width="6"/><path d="M32 46H68V64H32ZM32 46L50 58L68 46" fill="#fff5ca"/><path d="M75 51V16H96L90 23L96 30H76" fill="#ff4356"/>',
    '<path d="M11 87V43L50 11L89 43V87Z" fill="#90e1ff"/><path d="M12 44H88M29 44V80M71 44V80M50 14V44" fill="none"/><path d="M6 46L50 4L94 46L83 51L50 23L16 51Z" fill="#edfaff"/><path d="M36 86V64Q50 44 64 64V86Z" fill="#ffdd61"/><path d="M5 87Q6 71 35 82Q51 75 61 83Q89 69 95 88Q73 97 5 87Z" fill="white"/><path d="M50 23L54 32L64 33L57 40L59 49L50 44L41 49L43 39L36 33L46 32Z" fill="#fff08a" stroke-width="2"/>'
  );
  ornaments.push(
    '<path d="M46 40L24 90M48 42L72 90M48 43V78" stroke="#66448d" stroke-width="8"/><path d="M9 39L69 12L82 40L20 60Z" fill="#9764ec"/><path d="M61 15L82 5L96 36L75 46ZM9 39L22 34L32 55L20 60Z" fill="#ffcd51"/><path d="M43 42Q12 36 10 14L24 18L23 7Q47 12 48 39Z" fill="#dafaff"/><circle cx="49" cy="48" r="10" fill="#ffd85e"/>',
    '<rect x="13" y="15" width="74" height="72" rx="33" fill="#4c92eb"/><path d="M15 59Q21 77 52 68Q82 55 85 47V70Q76 87 54 89Q15 90 15 59" fill="#6ce4e9"/><path d="M20 87H80M31 16H69" stroke="#7354af" stroke-width="10"/><path d="M46 7A18 18 0 1 0 65 23Q43 24 46 7" fill="#ffe677"/><path d="M22 35Q49 58 79 35Q56 94 22 35Z" fill="#c2f3ff"/><path d="M42 51V54M58 51V54"/><circle cx="64" cy="71" r="5" fill="#fff"/>',
    '<path d="M16 87V23H85V87H73V65H30V87Z" fill="#a76654"/><path d="M24 14H80L78 54H25Z" fill="#ffad54"/><path d="M36 21V43M29 23L36 33L44 23M58 20L70 45" fill="none" stroke="#4b4575" stroke-width="6"/><circle cx="58" cy="24" r="7" fill="#77eaff"/><rect x="5" y="50" width="90" height="14" rx="5" fill="#ffe489"/><path d="M12 49L40 18L34 49Z" fill="#fd6f77"/><circle cx="30" cy="44" r="9" fill="#ffe974"/>',
    '<path d="M4 83L37 12L70 18L95 81L51 91Z" fill="#9b86e8"/><path d="M4 83L37 12L56 87Z" fill="#62d7bd"/><path d="M13 80L35 37L46 85Z" fill="#413875"/><path d="M53 10L45 0L37 12L26 4L27 18" fill="#fff7b9"/><path d="M69 34L73 46L85 46L76 53L79 66L68 59L58 66L61 53L51 46L64 46Z" fill="#ffe473"/><ellipse cx="29" cy="81" rx="22" ry="9" fill="#ffbe64"/>'
  );
  ornaments.push(
    '<path d="M21 88L32 37H70L79 88Z" fill="#fff0c7"/><path d="M12 41L50 10L88 41Z" fill="#d95343"/><path d="M32 88V71Q50 50 68 71V88" fill="#914d45"/><g transform="translate(50 41) rotate(30)" fill="#ffc65d">'+[0,90,180,270].map(angle=>'<path transform="rotate('+angle+')" d="M0 0V-39H13V-10H0"/>').join('')+'</g><circle cx="49" cy="44" r="15" fill="#fff6d6"/><path d="M43 43V46M55 43V46M47 51H51"/>',
    '<path d="M18 90H83" stroke-width="7"/>'+[[50,30],[29,66],[71,66]].map(([x,y],i)=>'<g transform="translate('+x+' '+y+')"><path d="M0 -25L22 -12V12L0 24L-21 12V-12Z" fill="#ffce52"/><rect x="-11" y="-8" width="22" height="21" rx="5" fill="'+['#ff8555','#fb5273','#b86bb0'][i]+'"/><path d="M-12 -10H12" stroke-width="6"/><path d="M-4 3H4" stroke="#fff7df" stroke-width="5"/></g>').join(''),
    '<path d="M19 71L13 87H87L81 71Z" fill="#f28138"/><path d="M17 57H9Q0 53 4 40H96Q100 53 91 57H83" fill="#ffc65a"/><path d="M11 42H89Q90 82 51 82Q11 82 11 42Z" fill="#f6b78f"/><ellipse cx="50" cy="40" rx="39" ry="14" fill="#763a38"/><circle cx="39" cy="20" r="8" fill="#b56a39"/><circle cx="68" cy="20" r="8" fill="#b56a39"/><ellipse cx="54" cy="32" rx="23" ry="17" fill="#dc9458"/><path d="M44 29V32M64 29V32M52 37H56"/><path d="M22 55Q50 69 77 55" fill="none" stroke="#fff5d8"/>',
    '<path d="M13 72V28H86V72" fill="#ffedb6"/><path d="M7 52H92V77H7Z" fill="#ee5f49"/><path d="M2 28L21 7H78L98 28Q88 44 73 29Q50 47 35 29Q19 45 2 28" fill="#ffa948"/><path d="M33 10L24 26M54 10L52 31M73 10L80 27" stroke="#fff1e5" stroke-width="9"/><g fill="#69444a"><circle cx="23" cy="82" r="11"/><circle cx="77" cy="82" r="11"/></g><path d="M39 49Q26 32 45 35Q52 21 58 35Q75 32 63 49" fill="#ee4f48"/><circle cx="52" cy="56" r="16" fill="#fff7dd"/><path d="M45 51V54M58 51V54M46 59L52 65L58 59Z" fill="#ffad21"/>'
  );
  const face='<circle cx="50" cy="59" r="18" fill="#fff6d8"/><path d="M50 46V59L59 62" fill="none"/>';
  ornaments.push(
    '<path d="M23 90L30 67H71L79 90Z" fill="#914334"/><path d="M73 58Q98 24 95 62Q92 80 72 76" fill="#ffce63"/><path d="M19 51L19 10L40 23H60L81 10V58Q84 85 49 83Q14 82 19 51Z" fill="#fda048"/><path d="M33 35v3M67 35v3M46 33h8l-4 4Z" fill="#493367"/>'+face,
    '<rect x="10" y="81" width="80" height="10" rx="5" fill="#60dfed"/><circle cx="49" cy="56" r="32" fill="#ffe89b"/><path d="M49 24V88M16 56H82M28 35L70 78M28 78L70 35" stroke="#af633e" stroke-width="7"/><circle cx="49" cy="56" r="10" fill="#ffb549"/><path d="M49 22Q65 -8 83 18L94 23L81 27Q74 46 42 31L27 35Z" fill="#27c6d6"/><circle cx="75" cy="19" r="2"/>',
    '<path d="M12 33V91M89 31V91M5 90H96" stroke="#af6b42" stroke-width="7"/><path d="M13 33Q50 64 90 31Q61 83 22 62" fill="#8174c3"/><circle cx="27" cy="34" r="10" fill="#c1b0e8"/><circle cx="58" cy="29" r="10" fill="#c1b0e8"/><circle cx="44" cy="42" r="19" fill="#dfddfc"/><path d="M32 42l6 -2M50 39l5 1M44 40v6"/><path d="M11 32Q49 86 89 31Q70 113 11 32Z" fill="#ffdc57"/>',
    '<path d="M20 92V34H80V92Z" fill="#f79e68"/><path d="M9 35L50 6L92 35Z" fill="#9854bd"/><path d="M12 84H88V94H12Z" fill="#fbcb49"/><path d="M34 50C-5 15 3 87 34 72M66 50C105 15 97 87 66 72" fill="#8cbeed"/>'+face+'<path d="M50 77Q47 86 63 80" fill="none" stroke="#749dda" stroke-width="7"/>'
  );
  ornaments.push(
    '<path d="M10 66V92H22V72H79V92H91V66Z" fill="#b85a40"/><path d="M25 45L18 9L41 21H59L83 9L76 45Z" fill="#b57a56"/><ellipse cx="50" cy="40" rx="35" ry="24" fill="#dea065"/><path d="M19 32L33 51L49 39L65 51L81 32Q61 26 50 32Q36 26 19 32Z" fill="#654359"/><path d="M33 38h1M66 38h1" stroke="white" stroke-width="5"/><path d="M5 58H95V73H5Z" fill="#f6b959"/><path fill="#87ecdb" d="M22 48L77 48L66 62H35Z"/><path d="M37 48L50 33L64 48Z" fill="#fffaea"/>',
    '<path d="M31 32V17H68V32Q101 50 87 86Q49 99 13 86Q0 50 31 32Z" fill="#a8d6fe"/><path d="M14 52Q26 41 46 56Q67 74 87 48V84Q56 96 14 84Z" fill="#4750a1"/><path d="M26 21V6H74V21Z" fill="#ffc55f"/><path d="M30 65Q20 29 48 34Q74 32 71 63L80 71Q74 80 63 72Q53 89 46 74Q36 82 33 72Q13 80 19 66Z" fill="#ea8ace"/><path d="M40 53v3M60 53v3M47 62l3 1 3-1" fill="none"/>',
    '<path d="M6 90H94V82H6Z" fill="#ffa94d"/><path d="M18 80V24H36V80M37 80V14H54V80" fill="#ec794c"/><path d="M18 35H54M18 67H54" stroke="#ffde5a" stroke-width="6"/><path d="M72 76Q62 77 60 47C53 3 115 20 88 59Q104 87 72 76Z" fill="#6fdca3"/><circle cx="71" cy="36" r="11" fill="#fff7d9"/><circle cx="68" cy="36" r="3"/><path d="M83 56Q61 51 68 70Q77 84 87 71Q88 62 76 64" fill="none"/>',
    '<path d="M8 91V74H84V91ZM18 72V55H93V72ZM10 54V37H83V54Z" fill="#fff4ce"/><path d="M15 75H87V90H15M89 56H13V72H89M16 38H84V54H16" fill="none" stroke="#d7554a" stroke-width="6"/><path d="M22 26L24 12L39 13L47 3L60 12L76 10L79 31L66 45H34Z" fill="#bf5a31"/><ellipse cx="50" cy="27" rx="21" ry="15" fill="#ffce64"/><path d="M40 24v2M60 24v2M47 32h5M63 60v22" stroke-width="4"/>'
  );
  ornaments.push(
    '<path d="M14 88H86M26 85V10M73 85V10M10 17H90M12 76H88" fill="none" stroke="#99542a" stroke-width="7"/><path d="M51 15V89" stroke="#ffbd2e" stroke-width="5"/><rect x="30" y="30" width="39" height="37" rx="15" fill="#f76a4c"/><ellipse cx="50" cy="49" rx="10" ry="19" stroke="#ffdc5d" fill="#ffac4e"/><path d="M38 28h23M38 69h23" stroke-width="5"/>',
    '<path d="M9 88V46C9 -4 89 -4 90 46V88Z" fill="#354fa3"/><path d="M49 79Q-14 55 20 42Q39 37 49 65Q24 14 49 17Q74 14 52 66Q71 27 87 50Q91 67 49 79Z" fill="#49d6b6"/><g fill="#ffe356"><circle cx="24" cy="52" r="6"/><circle cx="50" cy="33" r="7"/><circle cx="75" cy="52" r="6"/></g><path d="M8 86H91" stroke="#df9a56" stroke-width="8"/><path d="M42 83Q50 46 58 83" fill="#4ddcfa"/>',
    '<path d="M8 80V21H92V80Z" fill="#ffe499"/><path d="M15 78L26 45L9 66V15H93V64L73 46L85 78H95V13H5V78Z" fill="#d53460"/><path d="M36 72L43 56L35 33L49 40L66 32L61 57L67 78H35M56 72Q78 72 69 59" stroke="#382859" stroke-width="6" fill="#382859"/><path d="M45 48h1M55 48h1" stroke="#ffdf66" stroke-width="4"/><path d="M6 78H94V90H6Z" fill="#aa4a28"/>',
    '<path d="M10 87H91L79 61H23Z" fill="#e65742"/><path d="M13 83H88M26 63H78" stroke="#ffd453" stroke-width="7"/><g fill="none" stroke="#ec6351" stroke-width="5"><path d="M49 57V15M50 54Q43 30 17 35M51 56Q59 23 80 23"/></g><g fill="#ffdc42"><path d="M48 3L53 12L63 14L54 20L56 29L47 24L37 29L39 19L31 12L42 11Z"/><circle cx="14" cy="36" r="7"/><circle cx="81" cy="21" r="8"/></g><path d="M35 78L30 55L41 64L50 52L61 64L72 55L66 78Z" fill="#6debd3"/>'
  );
  ornaments.push(
    '<path d="M16 75L11 85M83 76L89 85" stroke-width="7"/><path d="M8 50Q50 25 92 50L82 78Q51 97 16 78Z" fill="#39c6bc"/><ellipse cx="50" cy="52" rx="44" ry="11" fill="#c7f4ff"/><path d="M44 38C20 15 63 3 67 25Q72 41 60 42L79 37Q76 63 51 59Q19 55 34 42Z" fill="#ffe442"/><path d="M38 26L24 33L41 36" fill="#ff9634"/><circle cx="48" cy="26" r="2.6"/><circle cx="15" cy="33" r="7" fill="#eefaff"/>',
    '<path d="M28 63L13 16L19 5L29 13L48 65M36 63L48 4L55 2L60 10L56 67" fill="#ffd549"/><path d="M52 50L78 9L85 10L90 20L62 70" fill="#ff7772"/><path d="M13 43L28 35L37 44L46 33L55 44L69 34L79 42L90 40L80 85Q52 96 22 85Z" fill="#5be7ab"/><path d="M35 59v4M65 59v4M40 69L46 76L53 69L59 76L65 69" fill="white"/>',
    '<circle cx="51" cy="50" r="39" fill="#ff7762"/><circle cx="51" cy="50" r="30" fill="#fff6c2"/><path d="M37 69C2 38 63 3 75 42Q83 69 54 71Q34 68 43 49Q51 39 59 54" stroke="#f5835d" stroke-width="6" fill="none"/><g fill="#ffce36"><circle cx="14" cy="50" r="9"/><circle cx="86" cy="50" r="9"/><circle cx="52" cy="13" r="9"/><circle cx="52" cy="87" r="9"/></g>',
    '<path d="M5 78C-3 -12 101 -12 95 78Z" fill="#ff757a"/><path d="M16 78C9 4 90 4 84 78Z" fill="#ffd852"/><path d="M26 78C21 19 79 19 74 78Z" fill="#35c4c0"/><path d="M36 81V65C35 32 65 32 64 65V81" fill="#fffdd7"/><path d="M6 83Q-2 67 12 68Q22 47 31 68Q45 68 39 83ZM60 83Q54 72 69 66Q82 50 85 69Q101 65 95 83Z" fill="#e6faff"/>'
  );
  // Each keepsake appears inside a snow globe and on its matching costume.
  const charms=[
    '<path d="M22 46Q31 15 60 28Q71 32 76 49Q87 47 95 34Q98 64 75 71Q58 91 26 76Q6 64 22 46Z" fill="#60c9fe"/><path d="M22 64Q36 78 65 65Q47 91 22 64" fill="#ecfeff"/><circle cx="33" cy="49" r="4" fill="#33305d"/><path d="M48 24Q23 1 28 21M49 25Q66 -1 66 20" fill="none" stroke="#00a2bc" stroke-width="6"/>',
    '<path d="M50 13V3M41 64L39 97L60 91L56 64" fill="#ff777b"/><path d="M16 57Q14 12 50 13Q85 13 84 57Z" fill="#ffe15b"/><path d="M15 53H85V66H15Z" fill="#ff8561"/><circle cx="50" cy="68" r="8" fill="#73f4ec"/><path d="M32 35L41 27" stroke="white" stroke-width="7"/>',
    '<path d="M53 12C1 12 -1 87 51 87Q72 85 61 69Q48 52 77 56Q95 58 91 39Q85 10 53 12Z" fill="#ffda82"/><circle cx="31" cy="56" r="9" fill="#77d1fc"/><circle cx="42" cy="32" r="9" fill="#fa6884"/><circle cx="68" cy="32" r="9" fill="#7bdf9b"/><path d="M67 82L94 38" stroke-width="8"/>',
    '<path d="M44 12Q-6 57 63 80Q23 101 9 61Q-1 25 44 12Z" fill="#ffdd73"/><path d="M55 64V24L89 13V54M55 36L88 26" stroke-width="7" fill="none"/><g fill="#ff87af"><ellipse cx="46" cy="64" rx="11" ry="9"/><ellipse cx="79" cy="54" rx="11" ry="9"/></g>',
    '<path d="M49 88L30 46M49 88L70 46M45 89Q4 94 9 65Q38 58 45 89M55 89Q95 94 91 65Q65 57 55 89" fill="#54c488"/><path d="M7 22L26 30L34 12L49 27Q44 85 7 43Z" fill="#ff82ac"/><path d="M52 31L64 12L73 24L93 15L91 40Q72 77 52 31Z" fill="#ffdf63"/>',
    '<path d="M9 87Q46 81 77 42L54 29Q10 56 9 87Z" fill="#80d6ff"/><path d="M15 81L55 46" stroke-width="7" stroke="#fdf8fb"/><path d="M55 5L71 20L93 17L84 39L95 58L72 56L58 74L52 52L30 43L50 29Z" fill="#ffdf54"/><path d="M62 34L68 29" stroke="#fff" stroke-width="6"/>',
    '<path d="M10 79Q-3 21 50 13Q103 21 90 79L68 68Q52 48 32 68Z" fill="#ffae41"/><path d="M28 28L39 55H61L72 28Q54 3 28 28ZM11 45L30 64M89 45L70 64" fill="#ffd968"/><path d="M39 27Q50 21 60 27" stroke="#fff4b7" stroke-width="7" fill="none"/>',
    '<circle cx="50" cy="15" r="12" fill="none" stroke-width="6"/><circle cx="50" cy="56" r="38" fill="#ffb644"/><circle cx="50" cy="56" r="30" fill="#fff7cd"/><path d="M50 34V56L68 64" stroke-width="6" fill="none"/><circle cx="50" cy="56" r="5" fill="#ff7275"/>',
    '<path d="M5 39L34 46L58 12L65 50L94 23L77 67L49 82L17 54Z" fill="#f4f8ff"/><path d="M36 61L5 8L72 58L50 80Z" fill="#9bdffd"/><path d="M36 61L72 58L21 26Z" fill="#fff9d8"/><path d="M17 54L5 39L26 42" fill="#ff8174"/>',
    '<path d="M50 5V96M42 78V94M58 78V94" stroke-width="6"/><rect x="32" y="9" width="36" height="69" rx="5" fill="#ffcd4a"/><rect x="11" y="19" width="78" height="49" rx="23" fill="#f55853"/><ellipse cx="50" cy="43" rx="19" ry="25" fill="#ff8875"/><path d="M50 28L61 43L50 58L39 43Z" fill="#ffe65c"/>',
    '<path d="M51 6V79Q45 97 29 82" stroke-width="7" fill="none"/><path d="M5 61Q8 12 51 13Q92 13 96 61Q81 48 66 60Q51 48 36 60Q20 48 5 61Z" fill="#ffd252"/><path d="M36 60Q33 24 51 13Q69 24 66 60Q51 48 36 60" fill="#6bd4ee"/><circle cx="77" cy="79" r="7" fill="#8fdffc"/>'
  ];
  const enamel=['#1572b7','#eb7348','#30a291','#6744ac','#e85387','#4752cb','#dc7634','#17757f','#388bcc','#d94560','#1badb4'];
  charms.forEach((charm,i)=>{
    const color=enamel[i];
    const shape=[
      'M30 54L19 18L56 35L85 5L114 35L151 18L140 54Z',
      'M36 58Q23 28 49 21Q62 2 85 13Q109 2 123 21Q151 30 134 58Z',
      'M30 54Q18 25 26 10Q47 12 56 28Q85 18 114 28Q127 12 144 10Q152 27 140 54Z',
      'M25 57L41 35Q12 7 49 16L85 31L121 16Q158 7 129 35L145 57Z'
    ][i%4];
    gear.push('<path d="'+shape+'" fill="'+color+'"/><path d="M27 51Q85 36 143 51L140 64Q85 51 30 64Z" fill="#ffe186"/><circle cx="85" cy="32" r="31" fill="#fff8db" stroke="#b46b1a"/><g transform="translate(57 4) scale(.56)" stroke-width="5" stroke="#403162">'+charm+'</g>');
    cloaks.push(color);
    ornaments.push('<circle cx="50" cy="42" r="39" fill="#c1f4ff" stroke="'+color+'" stroke-width="4"/><path d="M13 50Q23 82 66 71Q41 88 23 70Z" fill="white" stroke="none"/><g transform="translate(13 5) scale(.74)" stroke-width="4">'+charm+'</g><path d="M20 30Q24 17 38 13" fill="none" stroke="white" stroke-width="6"/><path d="M22 73H78L88 92H12Z" fill="'+color+'"/><path d="M20 83H80" stroke="#ffdb61" stroke-width="5"/><path d="M50 91Q31 81 43 76Q47 74 50 79Q56 70 61 80Q63 85 50 91Z" fill="#ff88a6"/>');
  });
  // The same companion insignia appears on the guardian, helm and souvenir.
  const crests=[
    'M50 1L56 12L69 15L59 25L62 39L50 32L38 39L41 25L31 15L44 12Z',
    'M50 39Q21 18 36 9Q44 4 50 13Q59 1 67 10Q78 20 50 39Z',
    'M34 35Q25 12 69 3Q63 41 34 35L53 18Z',
    'M50 2L66 17L50 39L34 17Z',
    'M31 21H69M40 5L60 37M60 5L40 37M42 10L58 10L66 21L58 32H42L34 21Z'
  ];
  const features=[
    '<path d="M20 51L1 27L20 29L9 9L40 33M80 51L99 27L80 29L91 9L60 33"/><path d="M18 29Q23 3 31 4L38 32M62 32L69 4Q80 7 82 29" fill="#ffda84"/>',
    '<g fill="#ecfcff"><ellipse cx="19" cy="35" rx="17" ry="27"/><ellipse cx="81" cy="35" rx="17" ry="27"/></g><path d="M28 38L21 8M72 38L79 8"/><circle cx="21" cy="8" r="6"/><circle cx="79" cy="8" r="6"/>',
    '<path d="M16 48L6 11L42 29H58L94 11L84 48Z"/><path d="M14 21L28 32L17 36M86 21L72 32L83 36" fill="#fff1cc"/>',
    '<path d="M28 33Q11 22 19 5M16 19L4 14M72 33Q89 22 81 5M84 19L96 14" fill="none" stroke-width="7"/><path d="M31 46Q7 47 4 24Q25 22 31 46M69 46Q93 47 96 24Q75 22 69 46"/>',
    '<path d="M12 50L1 20L27 31L32 6L51 30L71 6L73 31L99 20L88 50Z" fill="#c9fcff"/>',
    '<path d="M16 62Q-8 56 9 33Q3 10 30 15Q50 -7 70 15Q97 10 91 33Q108 56 84 62Z" fill="#fff5e5"/><circle cx="26" cy="28" r="16"/><circle cx="74" cy="28" r="16"/>',
    '<circle cx="22" cy="28" r="18"/><circle cx="78" cy="28" r="18"/><path d="M36 30Q25 16 45 3Q45 14 60 13L65 6Q76 21 61 32Z" fill="#ffb34d"/>',
    '<path d="M34 37L11 8L15 39Q3 34 1 39L2 69Q17 48 30 66H70Q83 48 98 69L99 39Q97 34 85 39L89 8L66 37Z"/>',
    '<path d="M17 54Q1 29 10 1L46 32H54L90 1Q99 29 83 54Z"/><path d="M15 14L33 36L18 37M85 14L67 36L82 37" fill="#ffa7a3"/>',
    '<circle cx="23" cy="32" r="19"/><circle cx="77" cy="32" r="19"/><path d="M29 27L26 8L43 15L50 2L57 15L74 8L71 27Z" fill="#ffda62"/>',
    '<path d="M24 45Q-2 6 19 3Q31 1 43 33M76 45Q102 6 81 3Q69 1 57 33Z"/><path d="M18 14L29 31M82 14L71 31" stroke="#ffbec8" stroke-width="6"/>'
  ];
  const crest=v=>'<path d="'+crests[v.mark]+'" fill="'+v.accent+'" stroke="#53345d" stroke-width="2.6"/>';
  const ears=v=>'<g fill="'+v.light+'">'+features[v.zone]+'</g>';
  function keeper(v,happy=false){
    const eyes=happy?'<path d="M24 54Q32 42 39 54M61 54Q68 42 76 54" stroke-width="4" fill="none"/>':
      '<g fill="#28204d"><ellipse cx="32" cy="52" rx="5.8" ry="8"/><ellipse cx="68" cy="52" rx="5.8" ry="8"/></g><path d="M29 49h1M65 49h1" stroke="white" stroke-width="4"/>';
    return '<g fill="'+v.dark+'" stroke="#35234b" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round">'+ears(v)+
      '<ellipse cx="50" cy="76" rx="31" ry="21"/><ellipse cx="50" cy="79" rx="18" ry="16" fill="'+v.light+'"/>'+
      '<path d="M15 59Q-3 65 9 81Q21 91 35 70M85 59Q103 65 91 81Q79 91 65 70" fill="'+v.light+'"/>'+
      '<rect x="10" y="19" width="80" height="58" rx="29"/><path d="M16 54Q18 27 50 43Q82 27 84 54Q84 73 50 73Q16 73 16 54" fill="#fff3d7" stroke="none"/>'+
      eyes+'<path d="M19 61h7M74 61h7" stroke="#ff9795" stroke-width="5"/><path d="M43 58Q50 60 57 58Q50 74 43 58Z" fill="#e57783"/>'+
      '<g transform="translate(13 9) scale(.74)">'+crest(v)+'</g><path d="M32 76Q50 84 68 76" fill="none" stroke="'+v.accent+'" stroke-width="4"/>'+
      '<circle cx="50" cy="82" r="5" fill="'+v.accent+'"/><ellipse cx="32" cy="91" rx="10" ry="6"/><ellipse cx="68" cy="91" rx="10" ry="6"/></g>';
  }
  function vaultSuit(v){
    const crown='<g stroke="#48284d" stroke-width="3" transform="translate(21 -3) scale(1.28)">'+ears(v)+
      '<path d="M1 51Q1 9 50 14Q99 9 99 51Q50 35 1 51" fill="'+v.dark+'"/>'+
      '<path d="M4 45L19 38L25 39L42 28H58L75 39L81 38L96 45" fill="none" stroke="'+v.light+'" stroke-width="4"/>'+
      '<circle cx="50" cy="26" r="17" fill="#fff5cc"/><g transform="translate(14 11) scale(.72)">'+crest(v)+'</g></g>';
    const cape='<g fill="'+v.dark+'" stroke="#50284c"><path d="M57 96Q10 98 2 153L24 144L25 160L62 138H108L145 160L146 144L168 153Q160 98 113 96Z"/>'+
      '<path d="M13 140L36 130L35 146L58 130M157 140L134 130L135 146L112 130" fill="none" stroke="'+v.accent+'" stroke-width="6"/></g>';
    return {scarf:v.light,crown,cape,brooch:'<g transform="translate(65 118) scale(.54)">'+crest(v)+'</g>'};
  }
  const keepsakes=[
    '<rect x="9" y="23" width="82" height="61" rx="13" fill="#94edff"/><path d="M16 63L2 50V73Z M16 63Q32 43 45 63Q32 81 16 63Z" fill="#ff9f58"/><circle cx="35" cy="60" r="2"/><path d="M24 38H63" stroke="white" stroke-width="6"/><rect x="5" y="16" width="90" height="11" rx="5"/>',
    '<path d="M20 62L12 25Q20 -3 43 20L68 62Z"/><path d="M40 69L31 88M66 69L76 88M7 81Q50 106 93 81" fill="none" stroke-width="7"/><rect x="15" y="55" width="72" height="19" rx="9" fill="#ffdf9b"/>',
    '<path d="M12 90L17 20M88 90L83 20" stroke-width="8"/><path d="M17 29Q50 73 83 29Q72 125 17 29Z"/><path d="M33 5Q23 22 46 24Q17 36 33 5" fill="#ffe382"/>',
    '<path d="M50 85V23M50 45L16 23L14 8M50 45L84 23L86 8M22 28L3 25M78 28L97 25" stroke-width="7" fill="none"/><circle cx="19" cy="15" r="10" fill="#fb8293"/><circle cx="81" cy="15" r="10" fill="#ffdf64"/><path d="M23 64H77L69 89H31Z"/>',
    '<path d="M16 70V90M84 70V90" stroke-width="7"/><path d="M5 67L13 14L37 31L47 5L71 30L90 12L95 71Z"/><rect x="5" y="56" width="90" height="20" fill="white"/><path d="M20 57V75M35 57V75M50 57V75M65 57V75M80 57V75"/>',
    '<path d="M22 79V90M78 79V90" stroke-width="7"/><path d="M14 69Q-5 33 24 29Q50 -8 74 29Q103 33 86 69"/><rect x="8" y="53" width="84" height="28" rx="13" fill="#ffefd5"/><circle cx="14" cy="59" r="12"/><circle cx="86" cy="59" r="12"/>',
    '<path d="M8 88V32H92V88Z"/><rect x="3" y="21" width="94" height="15" rx="7"/><path d="M25 88V66A25 24 0 0 1 75 66V88Z" fill="#55334c"/><path d="M40 86Q29 75 47 57L53 69L60 59Q79 81 56 86Z" fill="#ffb344"/>',
    '<path d="M43 67Q69 51 56 29L83 5Q112 72 43 67Z"/><ellipse cx="62" cy="20" rx="26" ry="12" transform="rotate(-36 62 20)" fill="#ffe185"/><rect x="10" y="61" width="80" height="27" rx="7"/><ellipse cx="40" cy="61" rx="31" ry="7" fill="#3d254e"/>',
    '<path d="M18 16H82L57 50L82 83H18L43 50Z" fill="#e4f8ff"/><path d="M31 76L51 59L69 76Z M37 30H63L50 49Z" fill="#ffc657"/><rect x="9" y="9" width="82" height="12" rx="4"/><rect x="9" y="80" width="82" height="12" rx="4"/>',
    '<path d="M9 64Q51 86 91 64Q87 91 50 91Q13 91 9 64Z"/><ellipse cx="50" cy="64" rx="42" ry="10" fill="#77defb"/><path d="M50 73Q22 0 8 48M50 73Q78 0 92 48" fill="none" stroke="#48adff" stroke-width="6"/>',
    '<path d="M50 54V85M21 87H79" stroke-width="8"/><circle cx="50" cy="44" r="32"/><ellipse cx="50" cy="44" rx="50" ry="13" transform="rotate(-28 50 44)" fill="none" stroke="#efac43" stroke-width="6"/><circle cx="82" cy="16" r="9" fill="#ffe581"/>'
  ];
  function souvenir(v){
    const [x,y]=[[42,32],[30,22],[29,29],[29,22],[30,14],[29,17],[29,1],[4,23],[29,0],[29,22],[30,19]][v.zone];
    return '<g fill="'+v.light+'">'+keepsakes[v.zone]+'</g><g transform="translate('+x+' '+y+') scale(.42)">'+keeper(v,true)+'</g>';
  }
  function twinSuit({cast:[a,b],model}){
    const mantle=v=>'<path d="M78 104Q42 92 8 109L22 122L5 154L30 149L40 162L79 134" fill="'+v.dark+'"/>'+
      '<path d="M15 146L35 139L42 150L59 132" stroke="'+v.light+'" stroke-width="6" fill="none"/>';
    const cape='<g stroke="#35224f">'+mantle(a)+'<g transform="translate(170) scale(-1 1)">'+mantle(b)+'</g></g>';
    const crown='<g stroke="#39204c"><path d="M24 54Q35 9 85 24Q136 9 146 54Z" fill="'+a.dark+'"/>'+
      '<path d="M85 24Q136 9 146 54H85Z" fill="'+b.dark+'"/>'+
      '<path d="M19 60Q85 33 151 60" stroke="#52244c" stroke-width="12" fill="none"/>'+
      '<path d="M19 60Q85 33 151 60" stroke="#ffde72" stroke-width="7" fill="none"/>'+
      '<g transform="translate(18 3) rotate(-12 25 25) scale(.5)">'+keeper(a,true)+'</g>'+
      '<g transform="translate(102 3) rotate(12 25 25) scale(.5)">'+keeper(b,true)+'</g>'+
      '<circle cx="85" cy="40" r="16" fill="#fff7f3"/><g transform="translate(45 24) scale(.8)">'+crest({...a,mark:model})+'</g></g>';
    const brooch='<g transform="translate(59 117) scale(.66)">'+crest({...b,mark:model})+'</g>';
    return {scarf:b.light,crown,cape,brooch};
  }
  function twinDecor({cast:[a,b],model}){
    const frame=[
      '<path d="M8 78V11H92V78L76 56Q88 37 50 26Q12 37 24 56Z"/><path d="M3 14L50 3L97 14Q84 34 50 19Q16 34 3 14" fill="#ff9779"/>',
      '<path d="M50 3V28M13 46L50 22L87 46" stroke-width="5"/><path d="M7 46Q17 6 50 10Q83 6 93 46Z" fill="#ffe292"/><path d="M49 74V96M18 74V89M82 74V89" stroke="#c88728" stroke-width="4"/>',
      '<rect x="10" y="12" width="80" height="68" rx="24"/><rect x="18" y="20" width="64" height="50" rx="16" fill="#fff1c8"/><path d="M49 36V9L65 5V15L49 18"/><ellipse cx="43" cy="36" rx="7" ry="5" fill="#fc979e"/>',
      '<path d="M17 69L28 22H72L83 69" fill="none"/><ellipse cx="50" cy="22" rx="45" ry="18"/><ellipse cx="50" cy="22" rx="22" ry="18" fill="#ffda72"/><path d="M21 69L3 53V77H21M79 69L97 53V77H79" fill="#ffd777"/>',
      '<path d="M5 92L19 10H81L95 92" fill="none" stroke-width="6"/><path d="M18 74L26 14M82 74L74 14" fill="none"/><path d="M7 12Q50 -3 93 12L85 28Q73 18 63 27Q50 17 37 27Q23 18 15 28Z"/>'
    ][model];
    const shelf=model===3?'M9 68H91Q86 95 50 94Q14 95 9 68Z':model===4?'M10 70H90V80H10Z':'M8 69H92L86 89H14Z';
    return '<g fill="'+a.light+'">'+frame+'</g><g transform="translate(10 33) scale(.4)">'+keeper(a,true)+
      '</g><g transform="translate(50 33) scale(.4)">'+keeper(b,true)+'</g><path d="'+shelf+'" fill="'+b.dark+
      '"/><path d="M22 75H78" stroke="'+b.light+'" stroke-width="4"/><g transform="translate(26 66) scale(.48)">'+crest({...a,mark:model})+'</g>';
  }
  // The boss on a souvenir is the same creature the child helped in battle.
  // All shapes share a 100 x 100 stage with the eyes centred around y=51.
  function dream(v,free=false){
    const {zone,dark,light,accent}=v;
    const pair=shape=>shape+'<g transform="translate(100) scale(-1 1)">'+shape+'</g>';
    const base=pair('<ellipse cx="33" cy="83" rx="14" ry="10" fill="'+light+'"/>');
    const belly='<ellipse cx="50" cy="55" rx="34" ry="35"/><ellipse cx="50" cy="62" rx="27" ry="22" fill="'+light+'"/>';
    const shapes=[
      pair('<path d="M23 53C5 69 41 72 17 91M41 48C22 78 56 75 36 95" fill="none" stroke="'+light+'" stroke-width="7"/>')+
        '<path d="M6 57C6 0 94 0 94 57Q83 73 72 62Q62 76 50 65Q38 76 28 62Q17 73 6 57Z"/><path d="M16 38Q26 13 50 21Q74 13 84 38Q51 53 16 38" fill="'+light+'"/>'+
        pair('<ellipse cx="28" cy="28" rx="7" ry="4" transform="rotate(-32 28 28)" fill="#fff" stroke="none"/>'),
      pair('<path d="M31 63L12 51L3 67M25 68L12 74V85M35 76L23 92" stroke-width="5" fill="none"/><path d="M15 48Q-6 26 12 11L17 28L25 14Q36 37 15 48Z" fill="'+light+'"/>')+
        '<rect x="17" y="30" width="66" height="53" rx="24"/><path d="M27 65Q50 77 73 65Q69 83 50 82Q31 83 27 65" fill="'+light+'"/>',
      '<path d="M15 70Q-6 43 11 29Q14 12 32 15Q50 -3 68 15Q85 12 89 29Q106 43 85 70Z"/>'+
        pair('<path d="M15 35L43 65L33 23" fill="none" stroke="'+light+'" stroke-width="5"/>')+
        '<circle cx="50" cy="56" r="28" fill="#fff3ed"/><path d="M4 67Q50 81 96 67Q77 101 50 91Q22 100 4 67Z" fill="'+light+'"/>',
      pair('<path d="M43 58Q2 86 4 22Q24 8 43 58M35 55Q-6 56 12 92Q38 94 35 55" fill="'+light+'"/><path d="M11 28L32 58L14 43Z"/><circle cx="19" cy="72" r="7"/><path d="M43 31Q38 8 16 6" stroke-width="4"/><circle cx="16" cy="6" r="4" fill="'+accent+'"/>')+
        '<ellipse cx="50" cy="59" rx="26" ry="34"/><path d="M29 70Q50 79 71 70L66 87L50 80L34 87Z" fill="#fff8cf"/>',
      base+pair('<path d="M25 51Q-7 68 10 84L31 73" fill="'+light+'"/>')+belly+
        pair('<circle cx="26" cy="63" r="3" fill="#fff" stroke="none"/>')+'<path d="M35 20Q10 3 23 3Q39 0 50 13Q62 0 80 4Q85 13 66 21" fill="'+light+'"/>',
      Array.from({length:7},(_,i)=>'<g transform="rotate('+((i-3)*29)+' 50 49)"><ellipse cx="50" cy="27" rx="12" ry="25"/><path d="M50 5Q30 19 50 27Q70 19 50 5" fill="'+light+'"/><circle cx="50" cy="16" r="5" fill="'+accent+'"/></g>').join('')+
        '<ellipse cx="50" cy="59" rx="27" ry="34"/><path d="M28 64Q50 82 72 64L50 90Z" fill="'+light+'"/>',
      '<circle cx="62" cy="42" r="36"/><path d="M61 42Q81 38 68 27C48 11 25 62 63 66Q83 67 92 48" fill="none" stroke="'+light+'" stroke-width="6"/>'+
        pair('<path d="M39 42L20 13" stroke-width="5"/><circle cx="20" cy="13" r="7" fill="'+accent+'"/>')+
        '<path d="M24 72Q6 46 33 35Q82 21 79 71L96 83Q64 100 9 88Z" fill="'+light+'"/>',
      base+pair('<path d="M35 43L15 31L12 12M15 31L4 32M18 70L4 61L5 46" fill="none" stroke="#804432" stroke-width="6"/>')+
        '<rect x="17" y="14" width="66" height="72" rx="29" fill="#9e5f46"/><rect x="23" y="30" width="54" height="45" rx="20" fill="#ffe3ad"/>'+
        '<path d="M9 34Q-1 10 25 15Q29 -6 49 9Q75 -5 77 14Q105 14 91 35Q76 25 65 38Q50 26 41 38Q27 24 9 34Z" fill="'+light+'"/>',
      base+'<path d="M19 70Q6 40 14 7L39 25H61L86 7Q96 40 81 70Q50 96 19 70Z"/>'+
        pair('<path d="M21 31L19 18L32 28M20 58Q21 31 47 45L43 66Z" fill="'+light+'"/>')+
        '<path d="M30 67Q50 56 70 67L50 83Z" fill="#ffeac1" stroke="none"/>',
      '<path d="M52 63Q52 104 79 85Q88 73 94 91" stroke-width="5" fill="none"/>'+
        '<path d="M2 18Q20 32 32 26Q50 9 68 26Q80 32 98 18Q99 52 80 62L50 83L20 62Q1 52 2 18Z"/>'+
        '<path d="M12 36Q37 46 50 32Q63 46 88 36L69 64L50 75L31 64Z" fill="'+light+'"/>',
      '<path d="M28 29L30 6L44 22L57 3L63 24L86 14L81 37L98 48L83 59L94 82L67 78L57 96L41 80L21 93L18 69L2 59L17 44L6 18Z" fill="'+accent+'"/>'+
        '<circle cx="50" cy="54" r="35"/><ellipse cx="50" cy="65" rx="29" ry="22" fill="'+light+'"/>'+
        pair('<path d="M21 56L6 45V65Z" fill="'+light+'"/>')
    ];
    const eye=free?'<path d="M29 53Q35 42 41 53" fill="none" stroke-width="4"/>':
      '<path d="M28 44L40 47" stroke-width="4"/><ellipse cx="35" cy="53" rx="4" ry="6" fill="#201948"/><circle cx="34" cy="51" r="1.8" stroke="none" fill="#fff"/>';
    const cheeks=pair('<path d="M29 59h7" stroke="#ff9394" stroke-width="4"/>');
    const mouth=free?'M44 59Q50 63 56 59Q50 73 44 59Z':'M44 63Q50 57 56 63';
    return '<g fill="'+dark+'" stroke="#281e50" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">'+shapes[zone]+
      '<g transform="translate(25 16) scale(.5)">'+crest(v)+'</g>'+pair(eye)+cheeks+'<path d="'+mouth+'" fill="'+(free?'#ff798a':'none')+'"/></g>';
  }
  function gateDecor(v){
    const frames=[
      '<path d="M43 88V52H57V88M22 94Q50 71 78 94Z"/><path d="M9 57Q50 81 91 57Q50 105 9 57" fill="'+v.light+'"/><path d="M36 59Q23 5 9 38M64 59Q77 5 91 38" fill="none" stroke="#7cdfff" stroke-width="6"/>',
      '<path d="M50 25V6M50 79V96" stroke-width="6"/><path d="M20 81Q-4 48 21 17H79Q105 48 80 81Z" fill="#fff3c1"/><path d="M12 19L50 5L88 19Z M14 79H86L74 89H26Z"/>',
      '<path d="M19 81V22H81V81" stroke-width="5" fill="'+v.light+'"/><path d="M4 27L50 3L96 27Q79 39 67 26Q50 39 33 26Q17 39 4 27Z"/><path d="M9 79H91L97 93H3Z"/>',
      '<path d="M11 78Q49 105 89 78" fill="none" stroke-width="7"/><path d="M16 63Q8 7 47 9Q29 37 54 60Z" fill="'+v.light+'"/><path d="M9 55H91Q86 101 26 78Z"/>',
      '<circle cx="50" cy="43" r="39" fill="'+v.light+'"/><path d="M21 80L14 94H86L79 80Z"/><path d="M22 34Q27 14 43 13" stroke="white" stroke-width="6" fill="none"/>'
    ];
    const [x,y]=[[24,9],[24,23],[24,28],[31,9],[24,16]][v.mark];
    return '<g fill="'+v.dark+'">'+frames[v.mark]+'</g><g transform="translate('+x+' '+y+') scale(.52)">'+dream(v,true)+'</g><g transform="translate(29 68) scale(.42)">'+crest(v)+'</g>';
  }
  // Two miniature travellers sit in the same piece, even if the team changes.
  function starFurniture({model,cast:[a,b]}){
    const frame=[
      '<path d="M9 70V19H90V70Z" fill="'+a.light+'"/><rect x="14" y="24" width="72" height="42" rx="9" fill="#fff3d0"/><rect x="5" y="12" width="90" height="11" rx="5" fill="'+b.dark+'"/><path d="M50 24V63"/>',
      '<rect x="9" y="23" width="82" height="57" rx="20" fill="'+b.light+'"/><path d="M50 26V72M15 78V91M85 78V91" stroke-width="6"/>',
      '<path d="M9 76V28Q50-6 91 28V76" fill="'+b.dark+'"/><rect x="13" y="34" width="74" height="34" rx="13" fill="#fff4d9"/><path d="M9 22V90M91 22V90" stroke-width="6"/>',
      '<path d="M13 55V15H87V55" fill="'+b.light+'"/><path d="M10 65V91M90 65V91M50 67V80" stroke-width="7"/><path d="M6 18H94" stroke-width="9" stroke="'+a.dark+'"/>',
      '<path d="M12 67Q2 8 50 8T88 67Z" fill="#fff5bf"/><path d="M20 41Q21 23 37 20" stroke-width="6" stroke="white" fill="none"/>'
    ][model];
    const base=[
      '<rect x="5" y="63" width="90" height="17" rx="5"/><circle cx="23" cy="83" r="10"/><circle cx="77" cy="83" r="10"/>',
      '<rect x="6" y="63" width="88" height="18" rx="9"/><rect x="3" y="51" width="13" height="27" rx="6"/><rect x="84" y="51" width="13" height="27" rx="6"/>',
      '<path d="M5 59Q50 72 95 59V86H5Z"/><path d="M6 66Q50 78 94 66" stroke="#fff2c0" fill="none"/>',
      '<rect x="3" y="61" width="94" height="9" rx="4"/><rect x="52" y="70" width="35" height="14" rx="3" fill="'+b.light+'"/><path d="M67 77H73"/>',
      '<path d="M11 67H89V76H60V83H82V91H18V83H40V76H11Z"/>'
    ][model];
    return frame+'<g transform="translate(9 27) scale(.42)">'+dream(a,true)+'</g><g transform="translate(49 27) scale(.42)">'+dream(b,true)+'</g>'+
      '<g fill="'+a.dark+'">'+base+'</g><path d="M50 57L54 65L63 66L56 73L58 82L50 77L42 82L44 73L37 66L46 65Z" fill="#ffdd67"/>';
  }
  // Rounded silhouettes and paired ornaments for the eleven hidden bosses.
  function nova(v,free=false){
    const {zone:z,light:l,dark:d,accent:c}=v;
    const both=s=>s+'<g transform="translate(100 0) scale(-1 1)">'+s+'</g>';
    const arch=(x,y)=>'<path transform="translate('+x+' '+y+')" d="M-6 1Q0-8 6 1" stroke-width="3.5" fill="none"/>';
    const tails=[
      '<path d="M73 64Q91 62 82 42Q63 37 68 18Q83 18 86 31Q90 15 101 16Q106 35 92 41Q109 80 62 84Z"/>',
      both('<ellipse transform="rotate(-24 29 25)" cx="29" cy="25" rx="11" ry="27"/><path d="M32 33L22 11" stroke="#ffa9bd" stroke-width="7"/>'),
      both('<path d="M40 72Q9 72 2 24L14 30L12 16L44 49Z"/><path d="M10 35L30 54L18 51" fill="white"/>'),
      both('<path d="M31 32Q5 9 1 36Q4 55 21 41Q26 26 14 28Q8 29 12 36" fill="#ffc874"/>'),
      both('<path d="M25 46Q-1 44 4 12L28 34Q7 9 33 5Q27 22 39 33"/><path d="M24 80Q-6 75 0 42Q20 46 34 73"/>'),
      both('<path d="M25 36L16 11L40 27ZM31 76Q13 95 2 74Q14 75 9 52L24 32Z"/>')+'<path d="M41 30L52 -2L59 30Z" fill="#ffdb71"/><path d="M47 14L55 18"/>',
      both('<path d="M19 47L11 10L47 25M24 49Q-7 53 9 89L31 70Z"/><path d="M13 66L17 74" stroke="white"/>'),
      both('<path d="M39 50Q-6 -5 0 41Q1 57 16 58Q-3 68 10 85Q26 95 41 66Z"/><circle cx="14" cy="41" r="6" fill="#ffcf58"/><path d="M42 27Q41 8 27 6" fill="none"/><circle cx="27" cy="6" r="5"/>'),
      both('<path d="M27 43Q2 40 5 25Q27 22 32 35"/><path d="M39 29L23 17L24 3M23 17L10 12L7 4" stroke="#ffcb5e" stroke-width="6" fill="none"/>'),
      both('<path d="M32 72Q9 58 2 80Q18 96 35 79M32 57Q6 57 6 27Q24 29 35 44Z"/>')+'<circle cx="50" cy="58" r="38" fill="'+d+'"/>',
      both('<path d="M25 34L19 1L39 25M24 54L7 24L-1 62L11 56L6 76L25 70Z"/><path d="M18 59L10 39" fill="none"/>')
    ];
    const body=z===0?'<ellipse cx="45" cy="56" rx="40" ry="31"/>':z===3?
      '<path d="M21 31Q19 13 38 18Q49 4 62 18Q82 13 81 31Q99 35 87 54Q101 68 81 75Q78 94 60 85Q48 99 35 86Q17 91 17 74Q-1 70 12 54Q1 36 21 31Z"/>':
      '<path d="M20 53Q19 23 50 23Q81 23 80 53Q90 88 50 88Q10 88 20 53Z"/>';
    const face=free?arch(35,53)+arch(65,53):both('<ellipse cx="35" cy="52" rx="4.5" ry="7" fill="#33214b"/><circle cx="34" cy="50" r="2" stroke="none" fill="white"/><path d="M28 41L37 44" fill="none"/>');
    const crest=['M50 4L54 14L65 18L54 22L50 32L46 22L35 18L46 14Z','M50 4L60 18L50 32L40 18Z','M50 31Q25 9 43 8Q49 8 50 14Q55 2 63 11Q69 17 50 31Z','M56 6A13 13 0 1 0 64 23Q45 24 56 6Z','M39 27L34 9L45 15L50 5L56 15L66 9L61 27Z'][v.mark];
    return '<g stroke="#302049" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round" fill="'+l+'">'+tails[z]+
      '<g fill="'+(z===3?'#fff':d)+'">'+body+'</g><ellipse cx="50" cy="57" rx="28" ry="24" fill="'+l+'" stroke="none"/>'+
      (z===6?both('<circle cx="35" cy="52" r="14" fill="#fff4c6"/>'):'')+face+
      (z===2||z===6?'<path d="M44 60L50 55L56 60L50 68Z" fill="#ffc441"/>':free?'<path d="M43 61Q50 63 57 61Q51 77 43 61Z" fill="#ff7088"/>':'<path d="M45 65Q50 60 55 65" fill="none"/>')+
      both('<ellipse cx="28" cy="62" rx="5" ry="3" fill="#ff8c97" stroke="none"/><ellipse cx="31" cy="81" rx="9" ry="7"/>')+
      '<path d="'+crest+'" fill="'+c+'"/><path d="M45 78L50 71L55 78L50 85Z" fill="#ffe784"/></g>';
  }
  function galaxyFurniture(v){
    const a=v.light,b=v.dark,c=v.accent;
    const frame=[
      '<path d="M15 61V43A35 35 0 0 1 85 43V61Z"/><path d="M11 55H89V81H11Z" fill="'+b+'"/><path d="M22 69H78" stroke-dasharray="4 9" stroke-width="9"/>',
      '<path d="M10 22Q23 87 91 47Q79 95 36 84Q-2 71 10 22Z"/><path d="M13 12L17 23L29 27L17 31L13 41L8 31L0 27L9 22Z" fill="'+c+'"/>',
      '<circle cx="50" cy="44" r="39"/><circle cx="50" cy="44" r="32" fill="#fffbd9" stroke-dasharray="2 6"/><path d="M33 36L50 56L68 29" stroke="'+b+'" stroke-width="6" fill="none"/>',
      '<path d="M10 77V27Q50-10 90 27V77Z" fill="'+b+'"/><path d="M9 77V17H91V77L71 72L78 47Q60 36 68 25H32Q40 36 22 47L30 72Z"/>',
      '<path d="M26 89L48 53L73 89M50 48V89" fill="none" stroke-width="7"/><g transform="rotate(-22 50 42)"><rect x="8" y="34" width="80" height="17" rx="4"/><rect x="38" y="22" width="53" height="37" rx="5" fill="'+b+'"/><rect x="80" y="18" width="14" height="45" rx="5"/></g>'
    ][v.mark];
    const pos=['26 12','27 22','32 14','28 27','9 12'][v.mark],scale=[.48,.46,.36,.44,.37][v.mark];
    return '<g fill="'+a+'">'+frame+'<g transform="translate('+pos+') scale('+scale+')">'+nova(v,true)+'</g>'+
      '<rect x="18" y="80" width="64" height="10" rx="5" fill="'+b+'"/><path d="M50 73L56 84L50 94L44 84Z" fill="'+c+'"/></g>';
  }
  const furniture=i=>i<20?decor(i):'<svg class="sprite" style="background:none" viewBox="0 0 100 100" stroke="#483064" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><ellipse cx="50" cy="90" rx="41" ry="6" fill="#423572" opacity=".16" stroke="none"/>'+(Island.items[i][1]==='galaxy'?galaxyFurniture(Island.galaxies[Island.items[i][3]]):Island.items[i][1]==='starPair'?starFurniture(Island.starPairs[Island.items[i][3]]):Island.items[i][1]==='gate'?gateDecor(Island.gates[Island.items[i][3]]):Island.items[i][1]==='twin'?twinDecor(Island.twins[Island.items[i][3]]):i>=Island.vaultItem?souvenir(Island.vaults[Island.items[i][3]]):ornaments[i-20])+'</svg>';
  return {icon,fruit,furniture,decor,keeper,vaultSuit,twinSuit,dream,nova};
})();
