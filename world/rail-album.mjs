import {codes,digits,hint,number,suggest} from './endings.mjs?v=44';
import {keepers} from './railway.mjs?v=45';
import {switches,station,keeperId,endingName,lineEpisode} from './rail-forks.mjs?v=46';
import {cameo} from './seascape.mjs?v=45';
import {routeEpisode} from './branches.mjs?v=43';

export const ticketTitle=code=>routeEpisode(27,digits(code)).title;
export const ticketNo=code=>String(number(code)).padStart(2,'0');
export const button=(id,text,style='')=>`<button data-rail="${id}" class="${style}">${text}</button>`;
export const row=(...children)=>`<div class="voyRow">${children.join('')}</div>`;
export const go=(id,text)=>button(id,text,'voyGo');
const option=(k,b)=>switches[k].options[b];
const tag=bits=>'No. '+ticketNo(bits);
// Match each souvenir to its ending. Some are miniatures of the real
// rewards (the clock, train, bookcase and fountain) already in the room.
const flower='<path d="M50 46Q10 51 16 20L38 24L50 6L62 24L84 20Q90 51 50 46" fill="#ff8497"/><circle cx="50" cy="32" r="9" fill="#ffde49"/>';
const paper='<path d="M7 44L94 12L66 81L44 62L27 83L29 58Z" fill="#fffce6"/><path d="M27 83L43 59L94 12L29 58Z" fill="#81d9fa"/>';
const cloud='<path d="M24 85Q0 82 10 57Q13 49 24 50Q24 25 48 24Q71 20 75 47Q99 46 94 72Q90 87 68 85Z" fill="#fff9df"/>';
const umbrella='<path d="M45 17V8M45 43V77Q45 93 28 82" fill="none" stroke-width="7"/><path d="M5 51Q10 14 45 14Q85 14 88 51Q74 38 63 51Q45 39 29 51Q16 40 5 51Z" fill="#ff665b"/><path d="M29 50Q29 25 45 15Q61 25 63 50Q46 39 29 50Z" fill="#ffdc50"/>';
const mail='<rect x="13" y="35" width="74" height="50" rx="7" fill="#fff8db"/><path d="M16 39L50 66L84 39" fill="#ffd479"/><circle cx="50" cy="65" r="9" fill="#ff676c"/>';
const tiny=shape=>'<g transform="translate(48 45) scale(.53)">'+shape+'</g>';
const images=[
  '<path d="M11 38L50 48L89 38V80L50 90L11 80Z" fill="#ffffdb"/><path d="M50 48V90" fill="none"/>'+flower,
  10,27,24,26,paper+'<path d="M11 72L5 77M20 87L15 92" stroke="#fff" fill="none"/>',
  '<circle cx="50" cy="18" r="9" fill="#fff7aa"/><circle cx="50" cy="78" r="12" fill="#ef8240"/><path d="M15 73Q33 57 27 36Q35 4 67 24Q77 27 77 53L87 73Z" fill="#ffcf2d"/><path d="M38 48Q36 35 49 32" stroke="white" fill="none"/>',
  '<g transform="translate(7 -4) rotate(-9 50 50)">'+mail+'</g><path d="M6 39H23M5 54H19M11 69H29" stroke="white"/>',
  umbrella+'<circle cx="67" cy="66" r="7" fill="#50d1f8"/><circle cx="81" cy="81" r="6" fill="#f490cb"/>',
  cloud+'<g transform="translate(13 0) scale(.75)">'+flower+'</g>',
  cloud+'<path d="M25 59Q31 68 38 59M57 59Q64 68 70 59" fill="none"/><path d="M67 30H89L67 10H89" stroke="#fff" fill="none"/>',
  25,umbrella+tiny(mail),20,11,umbrella+'<path d="M72 52L78 65L93 66L81 76L84 91L71 84L58 91L60 76L50 65L66 64Z" fill="#ffe34c"/>'
];
function emblem(bits){
  const image=images[number(bits)-1];
  const icon=typeof image==='number'?WorldArt.furniture(image):'<svg class="ticketIcon" viewBox="0 0 100 100" stroke="#402752" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">'+image+'</svg>';
  return '<span aria-hidden="true" class="endStamp ticketArt tone'+number(bits)%4+'">'+icon+'</span>';
}
function startList(source){
  return digits(source).map((b,i)=>button('start-'+source+'-'+i,
    `${cameo(keeperId(i,b))}<span><b>第 ${station(i)+1} 話 · ${keepers[i].port}</b>
    <span>走過「${option(i,b).name}」</span><small>另一條路 · ${option(i,1-b).name}</small></span><i>›</i>`)).join('');
}
export function drawStarts(source,main){
  return `<div class="voyBody"><h2 id="voyTitle">從哪一站重玩？</h2>
    <p class="endGuide">${source===main?'第二季主線':'從「'+endingName(source)+'」出發'}。保留前面的選擇，從這一站重新決定。只會練習 Boss，不影響週末挑戰和獎勵。</p>
    <div class="routeOptions">${startList(source)}</div>
    ${source.length<4?'<p class="endGuide">主線選過的車站都能重玩。</p>':''}
    ${row(button('shelf','回第二季收藏冊'))}</div>`;
}
export function drawShelf(found,main,saved,sample){
  const n=found.size,idea=suggest(found);
  const cards=codes.map(key=>{
    const got=found.has(key);
    const face=got?emblem(key):'<span class="endMystery">'+WorldArt.icon('lock')+'</span>';
    return button('stamp-'+key,`<small>${tag(key)}</small>${face}<b>${got?endingName(key):'未發現'}</b>`,got?'endCard known':'endCard');
  }).join('');
  const tip=idea&&!saved?button('stamp-'+idea.target,
    WorldArt.icon('star')+'<span>'+tag(idea.target)+' 的線索　從第 '+(station(idea.stage)+1)+' 話出發</span>›','endHint'):'';
  const guide=n===16?'16 張紀念車票都到齊了！點車票重讀結局。':n?
    '點車票重讀，點小鎖找線索。換第一季郵票能看不同的到站故事，同一張車票只算一次。':
    '走完四次選擇，在第 28 話打開車門，就能收到第一張紀念車票。'+(main?'已選過的車站可以先重玩。':'');
  return `<div class="endCover railCover"><div>${cameo(7)}<div><h2 id="voyTitle">第二季結局收藏冊</h2>
    <span>${n===16?'★ 明天號特等車長 ★':'紀念車票　'+n+' / 16 張'}</span></div></div>
    <progress aria-label="第二季車票收藏" value="${n}" max="16"></progress></div>
    <div class="voyBody">
    ${row(saved?go('continue','接著重玩 · 第 '+(saved.run.page+1)+' 話'):'',
      main?button('starts-'+main,'重玩分支 ›',saved?'':'voyGo'):go('main','搭上明天號 ›'))}
    ${tip}<p class="endGuide">${guide}</p><div class="endGrid">${cards}</div>
    ${row(button('main','回第二季主線'),sample?button('reset','重置試玩'):button('album','第一季收藏冊'))}
    </div>`;
}
export function drawClue(found,key){
  const clue=hint(found,key);
  if(!clue)return `<div class="voyBody"><h2 id="voyTitle">${tag(key)} · 神祕車票</h2>
    <p class="voyText">先跟米粒找到最後一節車廂。收下第一張車票後，這裡會告訴你從哪裡換車。</p>
    ${row(button('shelf','回收藏冊'),go('main','回第二季主線'))}</div>`;
  const {source,stage}=clue,b=key[stage];
  return `<div class="voyBody"><div class="voyHello">${cameo(keeperId(stage,b))}
    <div><h2 id="voyTitle">從第 ${station(stage)+1} 話出發</h2><p>${tag(key)} · 神祕車票</p></div></div>
    <p class="voyText">沿用「${endingName(source)}」的路線，在${keepers[stage].port}改選「${option(stage,b).name}」。</p>
    <div class="voyNote">接下來跟著 ★ 選擇，就能找到新結局！</div>
    ${row(button('shelf','回收藏冊'),go('start-'+source+'-'+stage+'-'+key,'去找這張車票'))}</div>`;
}
export function drawEnding(bits,origin,total,status){
  const e=lineEpisode(27,origin,bits);
  const ribbon=status==='new'?(total===16?'★ 16 張全收集！':'得到新車票！'):status==='again'?'這張已收藏':status==='main'?'主線結局':'結局回顧';
  return `<div class="endReveal railCover${status==='new'?' endFresh':''}">${emblem(bits)}
    <div><small>${ribbon} · ${tag(bits)}</small><h2 id="voyTitle">${e.arrival.name}</h2></div></div>
    <div class="voyBody">
    <p class="voyText">${e.arrival.story}</p>
    <div class="railHome"><b>回到第一季 · ${ticketTitle(origin)}</b><p>${e.story}</p></div>
    <div class="voyTrail railTrail">${digits(bits).map((b,k)=>`<div class="sailed">${cameo(keeperId(k,b))}<span>${option(k,b).name}</span></div>`).join('')}</div>
    ${row(go('shelf','結局收藏冊 '+total+'/16'),button('starts-'+bits,'從這條路重玩'))}
    ${row(button('main','回第二季主線'),button('close','回今日冒險'))}
    </div>`;
}
