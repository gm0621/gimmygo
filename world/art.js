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
  // The feet, arms and leaves rotate about individual joints while walking.
  function fruit(s,level){
    const scarf=Island.scarves[s.scarf][1], outline='#643414';
    const shoe=(x,side)=>'<g class="foot '+side+'" style="transform-origin:'+x+'px 130px"><path d="M'+x+' 128v20" stroke="#ed7b17" stroke-width="13"/><path d="m'+(x-12)+' 150q1-13 13-12 18 2 15 16-18 4-28 0Z" fill="#007966"/><path d="M'+(x-11)+' 152h25" stroke="#fff6d9" stroke-width="6"/></g>';
    const wing='<path d="M56 136Q0 140 3 78q24 3 39 28M12 105q8 8 19 10M18 121l12 4" stroke="#4088ab" fill="#e3ffff"/>';
    return '<svg class="fruit" viewBox="0 0 170 166" aria-hidden="true" stroke="'+outline+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+
      (level>=6?'<path d="M12 111a73 73 0 1 1 146 0" stroke="#ff78a3" stroke-width="10" fill="none"/><path d="M17 111a68 68 0 1 1 136 0" stroke="#ffe47b" stroke-width="7" fill="none"/>':'')+
      '<rect x="17" y="81" width="59" height="57" rx="15" fill="#238985" stroke="#164b4c"/><path d="M17 100h20m-13-3v9" stroke="#ffd765" stroke-width="6"/>'+
      (level>=4?wing+'<g transform="translate(170) scale(-1 1)">'+wing+'</g>':'')+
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
  const furniture=i=>'<span class="sprite'+(i>=12?' market':'')+'" style="background-position:'+((i%4)*100/3)+'% '+(Math.floor((i%12)/4)*50)+'%" aria-hidden="true"></span>';
  return {icon,fruit,furniture};
})();
