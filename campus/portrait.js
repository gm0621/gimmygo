'use strict';
// All portrait layers share a 160-unit drawing grid and head / eyes / collar anchors.
const coatPaint=['#3680e6','#0caa92','#e54869','#f98935'];
const skies=[
  '<path fill="#ade9ee" d="M0 0h160v160H0z"/><circle fill="#ffe476" cx="128" cy="31" r="21"/><path fill="#fff" d="M0 36q10-21 23-6 12-9 18 8H0M108 61q3-12 14-9 6-15 20-4 14-1 18 13"/><path fill="#63cda1" d="M0 80q10-24 34 0l92 3q24-26 34-7v84H0"/>',
  '<path fill="#ffc893" d="M0 0h160v160H0z"/><circle fill="#fff3b4" cx="111" cy="70" r="47"/><path fill="#ec8878" d="M0 75h21V62h16v25h80V59h23V43h20v117H0"/><path fill="#a26579" d="M0 99h160v61H0"/><path stroke="#704f75" stroke-width="4" d="M0 85h160M8 85v25m144 0V84"/>',
  '<path fill="#393777" d="M0 0h160v160H0z"/><path fill="#ffda8a" d="M132 10a18 18 0 1 0 17 25q-24 5-17-25"/><path fill="#746bd3" d="M0 106q8-60 59-18t101-6v78H0"/><path fill="#171f49" d="M122 150V86a27 27 0 0 1 54 0v64M127 68l-13-9 5-9 17 11"/>',
  '<path fill="#174a6a" d="M0 0h160v160H0z"/><path fill="#24b7af" d="M0 0h139Q16 61 0 84"/><path fill="#9cffca" d="M0 72Q38 19 108 0H61Q16 24 0 72"/><path fill="#52d6bb" d="M50 58Q104 24 160 13V0Q88 18 50 58"/><path fill="#879adb" d="m0 62 15-12 50 60 69-60 26 29v81H0"/><path fill="#eefafa" d="m0 62 15-12 20 24-19-8-9 11-7-6m113-1 21-20 26 29-22-9-6 9-7-12"/>'
];
const mirror=s=>s+'<g transform="translate(160 0) scale(-1 1)">'+s+'</g>';
const outfits=[
  '<path fill="#ac5933" d="M32 53Q31 10 80 10t48 43"/><path stroke="#ffcb70" fill="none" d="M50 40q3-17 14-25m30 0q10 11 12 26M41 28q38-10 77 0"/><circle fill="#ffcf6a" cx="80" cy="10" r="5"/><path fill="#f0ad54" d="M29 52q50-25 102 0-1 9-14 7-35-7-76 0-11 2-12-7Z"/><path fill="#fff0b5" d="m76 39-7-9 7-9 8 9Z"/>',
  '<path fill="#e5a329" d="M20 67h120v12H20z"/>'+mirror('<rect x="30" y="58" width="48" height="34" rx="12" fill="#94f2ff" fill-opacity=".49" stroke-width="5"/><path stroke="white" d="m37 73 7-8m3 5 4-5"/>'),
  '<path fill="#e44c50" d="M80 123q-39-24-29 9 0 12 29-2 31 14 29 2 9-33-29-9Z"/><rect fill="#ffb834" x="72" y="118" width="16" height="16" rx="4"/>',
  '<path fill="#e34449" d="M28 46q52-16 104 0l3 15q-57-14-110 0Z"/><path stroke="#ffbf60" d="M29 54q51-15 102 0"/><path fill="#fff8c4" stroke-width="2" d="M84 30 66 48h10l-2 12 18-19H82z"/>',
  '<path d="M20 71h120" stroke-width="6"/>'+mirror('<path fill="#263858" d="m53 51 10 13 17 2-11 13 2 17-18-8-17 8 2-17-12-13 18-2Z" stroke="#ffca41" stroke-width="4"/><path stroke="#99cdff" d="m44 78 8-10m0 9 5-6"/>'),
  '<path fill="#ec5c58" d="m89 127 15-5 19 42H98z"/><path fill="#ffb742" d="M39 109q41 17 82 0l-3 20q-38 14-76 0Z"/><path stroke="#e94863" fill="none" stroke-width="5" d="M44 115q38 13 73 0"/><path stroke="#10a799" stroke-width="5" fill="none" d="M45 125q38 12 70 0m-13 21 9-3"/>'
];
function portrait(a=agent){
  const cat=a.animal===1,owl=a.animal===2;
  const fur=['#ff963d','#62648a','#ca8652'][a.animal];
  const layer=slot=>outfits[a.worn[slot]]||'';
  const ears=owl?'<path fill="#98634b" d="M33 64Q14 40 20 25l44 13h32l44-13q5 20-13 39"/>':
    mirror('<path fill="'+fur+'" d="M28 65Q18 30 25 13q6-6 39 25"/><path fill="#ffbeb0" stroke="none" d="m33 49-2-24 19 16"/>');
  const markings=owl?mirror('<circle cx="55" cy="74" r="30" fill="#fff1c4" stroke="#945226"/><circle cx="55" cy="74" r="21" fill="#febc42" stroke="none"/>'):
    mirror('<path fill="#fff1d6" stroke="none" d="M80 87Q53 70 23 84q4 22 57 32"/>'+
      (cat?'<path stroke="#ffede1" d="m29 84-15-4m15 10-16 3M62 36l4 10"/>':'<path stroke="#9b4c2b" d="m44 57 9-3"/>'));
  return '<svg class="portrait" aria-hidden="true" viewBox="0 0 160 160">'+skies[a.scene]+
    '<path fill="#fff" d="m12 44 2 6 5 2-5 1-2 7-2-7-5-1 5-2m135 42 2 6 5 2-5 1-2 7-2-7-5-1 5-2M69 7l1 3 4 1-4 1-1 4-1-4-3-1 3-1"/>'+
    '<g stroke="#202c42" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">'+
    '<path fill="'+coatPaint[a.coat]+'" d="M21 167q4-65 59-65t59 65"/><path fill="#fff3dc" d="m52 110 28 52 28-52"/><path fill="none" d="m47 119-5 17 13 2-4 9 16 15m46-43 5 17-13 2 4 9-16 15"/>'+
    '<circle cx="120" cy="145" r="7" fill="#ffdf58"/>'+ears+
    '<path fill="'+fur+'" d="M23 76Q22 27 80 27t57 49l7 9-11 4 3 5q-20 24-56 24T24 94l3-5-11-4Z"/>'+
    markings+mirror('<ellipse cx="54" cy="74" rx="'+(owl?13:8)+'" ry="'+(owl?15:11)+'" fill="#202c42"/><circle cx="51" cy="70" r="4" fill="#fff" stroke="none"/><ellipse cx="40" cy="90" rx="8" ry="4" fill="#f78577" stroke="none"/>')+
    (owl?'<path fill="#ff903b" d="m80 80 9 7-9 13-9-13Z"/>':'<path fill="#202c42" d="M73 87q7-4 14 0l-7 6Z"/><path fill="none" d="M67 96q6 7 13-3 7 10 13 3"/>')+
    layer(0)+layer(1)+layer(2)+'</g></svg>';
}
