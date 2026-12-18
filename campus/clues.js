'use strict';
// Spot illustrations for the two leads in each investigation.
const clueArt=[
  '<path fill="#fff" d="M10 18h37l15 17-15 17H10z"/><circle cx="47" cy="35" r="4" fill="#ffd56b"/><path d="M47 35q21-5 13-21M17 28h20M17 36h15"/><path stroke="#ed6854" d="M17 43h8"/>',
  '<path fill="#f95e49" d="m34 7 8 17 20 3-15 14 4 20-17-10-18 10 4-20L6 27l20-3Z"/><path d="m19 31 11-2 5-11" stroke="#ffcd88"/>',
  '<rect x="9" y="12" width="50" height="46" rx="6" fill="white"/><path fill="#ff8366" d="M9 24V14h50v10Z"/><path d="M20 7v11M48 7v11M17 34h13m8 0h13m-34 9h10"/><path fill="#ffdc67" d="M34 40h17v12H34z"/>',
  '<path fill="#f1a755" d="m8 20 26-11 26 11v28L34 61 8 48z"/><path fill="#ffe0a1" d="M8 20 34 9l26 11-26 13Z"/><path d="M34 33v28M21 15l26 11v10M16 43l10 5"/>',
  '<path fill="#fff0b6" d="m7 16 17-7 20 7 17-7v43l-17 7-20-7-17 7Z"/><path fill="#76caff" d="M24 9v43l20 7V16Z"/><path stroke="#ce4b3e" stroke-dasharray="4 5" d="M13 47q4-30 18-15t22-10"/><path stroke="#ce4b3e" d="m49 17 9 9m0-9-9 9"/>',
  '<rect x="13" y="13" width="45" height="16" rx="6" fill="#f47763"/><rect x="6" y="29" width="46" height="14" rx="5" fill="#ffda71"/><rect x="15" y="43" width="46" height="14" rx="5" fill="#59ceac"/><path stroke="white" d="M22 21h28M15 36h29M24 50h28"/>',
  '<circle cx="17" cy="45" r="12" fill="white"/><circle cx="51" cy="45" r="12" fill="white"/><path stroke="#e55648" stroke-width="4" d="M17 45 29 26h15L32 45H17m15 0-7-25m26 25L41 15h10M19 20h11"/>',
  '<circle cx="34" cy="34" r="26" fill="#f69248"/><path d="M11 21q18 12 9 34m27-43q-9 24 10 33M26 9q19 23 14 50M9 43q22-13 50-14"/>',
  '<path fill="#ffe177" d="M9 15h33l20 16-20 16H9Z"/><path d="M21 31h24l-9-9m9 9-9 9"/><path fill="#fff" d="M24 47h10v14H24Z"/>',
  '<path d="M34 7v7M28 6h12M52 20l5-5"/><circle cx="34" cy="37" r="24" fill="#fff"/><path fill="#ff9774" d="M34 18v19l15 9a18 18 0 0 0-15-28" stroke="none"/><path d="M34 23v15l11 6"/>',
  '<path fill="white" d="M12 7h44v54H12z"/><path fill="#62d6c2" d="M19 14h30v17H19z"/><path fill="#ff8969" d="M19 37h12v17H19z"/><path d="M38 38h11m-11 7h11m-11 7h7M24 26l10-7 10 7"/>',
  '<path d="M18 48v10m32-10v10" stroke-width="9"/><rect x="11" y="9" width="46" height="44" rx="9" fill="#ffc64e"/><path d="M18 20h32v15H18Z" fill="#ccf3ff"/><path d="M28 15h12M34 20v15M28 46h12"/><circle cx="20" cy="44" r="3" fill="white"/><circle cx="48" cy="44" r="3" fill="white"/>'
];
function clueIcon(i,n){
  return '<svg viewBox="0 0 68 68" class="clueArt" aria-hidden="true" fill="none" stroke="#193448" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+clueArt[2*i+n]+'</svg>';
}
