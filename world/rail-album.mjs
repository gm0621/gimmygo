import {codes,digits,hint,number,suggest} from './endings.mjs?v=44';
import * as rainStory from './rain.mjs?v=55';
import {umbrellaBadge,rainGame} from './rain-play.mjs?v=55';
import * as lanternStory from './lantern.mjs?v=54';
import {lanternBadge,festival} from './lights.mjs?v=54';
import * as paperStory from './paper.mjs?v=53';
import {dragonBadge,delivery} from './paper-play.mjs?v=53';
import * as clockStory from './clock.mjs?v=52';
import {watchBadge,workshop} from './watch.mjs?v=52';
import * as bakeryStory from './bakery.mjs?v=51';
import {recipeBadge,kitchen} from './recipe.mjs?v=51';
import * as starStory from './star.mjs?v=50';
import {chartBadge,chart} from './starmap.mjs?v=50';
import * as gardenStory from './garden.mjs?v=49';
import {bloomBadge,nursery} from './bloom.mjs?v=49';
import {player} from './moon-player.mjs?v=48';
import * as moonStory from './moon.mjs?v=48';
import * as skyStory from './sky.mjs?v=47';
import {keepers as railKeepers,series as express} from './railway.mjs?v=45';
import * as train from './rail-forks.mjs?v=46';
import {station} from './rail-forks.mjs?v=46';
import {cameo} from './seascape.mjs?v=55';
import {routeEpisode} from './branches.mjs?v=43';

export const ticketTitle=code=>routeEpisode(27,digits(code)).title;
export const ticketNo=code=>String(number(code)).padStart(2,'0');
export const button=(id,text,style='')=>`<button data-rail="${id}" class="${style}">${text}</button>`;
export const row=(...children)=>`<div class="voyRow">${children.join('')}</div>`;
export const go=(id,text)=>button(id,text,'voyGo');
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
function railEmblem(bits){
  const image=images[number(bits)-1];
  const icon=typeof image==='number'?WorldArt.furniture(image):'<svg class="ticketIcon" viewBox="0 0 100 100" stroke="#402752" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">'+image+'</svg>';
  return '<span aria-hidden="true" class="endStamp ticketArt tone'+number(bits)%4+'">'+icon+'</span>';
}
// Each facet records a choice: wheel or wings, tree or drum, sun or
// stars, framed in a window or sailing away.
function crystal(bits){
  const [wings,drum,stars,ship]=digits(bits);
  const colors=['#f573ad','#39cabc','#ffad38','#a389fb'];
  const ink=colors[2*drum+wings];
  const rim=ship?'M5 57H95L75 86H25Z':'M11 87V45A39 39 0 0 1 89 45V87Z';
  const sky=stars?'<path d="M50 3L57 18L74 20L61 32L64 49L50 40L36 49L39 32L26 20L43 18Z" fill="#fff191"/>':'<circle cx="50" cy="25" r="17" fill="#ffcb47"/>';
  const base=wings?'<path d="M49 62Q16 18 3 29Q0 60 36 66L12 63Q20 89 49 72Q80 89 88 63L64 66Q100 60 97 29Q84 18 49 62" fill="#c3fff5"/>':'<circle cx="50" cy="55" r="36" stroke="#993567" stroke-width="8" fill="none" stroke-dasharray="12 5"/>';
  const heart=drum?'<path d="M28 52V73Q48 86 72 73V52Z" fill="#ff795f"/><ellipse fill="#fff3bf" cx="50" cy="51" rx="22" ry="9"/><path d="M33 59L44 76L55 60L64 75" fill="none"/>':'<path d="M49 80V51" stroke-width="7"/><path d="M50 62Q19 66 23 40Q49 36 50 62Q51 36 77 40Q81 66 50 62Z" fill="#70e09e"/>';
  return '<span class="endStamp ticketArt tone'+number(bits)%4+'" aria-hidden="true"><svg class="ticketIcon" viewBox="0 0 100 100" stroke="#423365" stroke-width="4" stroke-linejoin="round"><path fill="'+ink+'" d="'+rim+'"/>'+base+sky+heart+'</svg></span>';
}

const records=['#fe9e68','#70e3c6','#99bbff','#ff90b4'];
function disc(bits){
  const n=number(bits)-1,color=records[n>>2],label=records[n%4];
  const grooves=[30,35,40].map(r=>`<circle r="${r}" fill="none" stroke="${color}" stroke-width="1.6" opacity=".58"/>`).join('');
  return `<span class="moonDisc" aria-hidden="true"><svg viewBox="-51 -51 102 102">
    <circle r="48" fill="#211f45" stroke="${color}" stroke-width="4"/>${grooves}
    <g transform="rotate(${n*22.5})"><path d="M-16 -42Q-2 -48 9 -44L4 -25L-9 -24ZM16 42Q2 48 -9 44L-4 25L9 24Z" fill="#fff" opacity=".46"/></g>
    <circle r="23" fill="${label}"/><path d="M-3 7V-13L10 -9V-3L1 -6V8C1 18 -16 18 -13 9Q-11 4 -3 7" fill="#251e48"/>
    </svg></span>`;
}
export const seasons={
  rail:{...train,series:express,keepers:railKeepers,base:4,prefix:'第二季',prize:'車票',buttonId:'voyRail',previous:'第一季',shelf:'明天號 · 紀念車票',emblem:railEmblem},
  sky:{...skyStory,base:8,prefix:'第三季',prize:'彩晶',buttonId:'voySky',previous:'第二季',shelf:'雲上城 · 第八色彩晶',emblem:crystal},
  moon:{...moonStory,base:12,prefix:'第四季',prize:'唱片',buttonId:'voyMoon',previous:'第三季',shelf:'月光劇場 · 唱片收藏冊',emblem:disc},
  garden:{...gardenStory,base:16,prefix:'第五季',prize:'花朵',buttonId:'voyGarden',previous:'第四季',shelf:'四季花園 · 結局收藏冊',emblem:bloomBadge},
  star:{...starStory,base:20,prefix:'第六季',prize:'星圖',buttonId:'voyStar',previous:'第五季',shelf:'跳跳的星圖收藏冊',emblem:chartBadge},
  bakery:{...bakeryStory,base:24,prefix:'第七季',prize:'食譜',buttonId:'voyBakery',previous:'第六季',shelf:'發發的食譜收藏冊',emblem:recipeBadge},
  clock:{...clockStory,base:28,prefix:'第八季',prize:'懷錶',buttonId:'voyClock',previous:'第七季',shelf:'星期八 · 懷錶收藏冊',emblem:watchBadge},
  paper:{...paperStory,base:32,prefix:'第九季',prize:'紙龍',buttonId:'voyPaper',previous:'第八季',shelf:'第九頁 · 紙龍收藏冊',emblem:dragonBadge},
  lantern:{...lanternStory,base:36,prefix:'第十季',prize:'花燈',buttonId:'voyLantern',previous:'第九季',shelf:'微微的花燈收藏冊',emblem:lanternBadge},
  rain:{...rainStory,base:40,prefix:'第十一季',prize:'雨傘',buttonId:'voyRain',previous:'第十季',shelf:'棉棉的雨傘收藏冊',emblem:umbrellaBadge}
};
const titles=[ticketTitle,train.endingName,skyStory.endingName,moonStory.endingName,gardenStory.endingName,starStory.endingName,bakeryStory.endingName,clockStory.endingName,paperStory.endingName,lanternStory.endingName];
const memoryNames=code=>code.match(/.{4}/g).map((c,i)=>titles[i](c));
export const memories=code=>memoryNames(code).join(' × ');
function gardenDiary(e,origin){
  return `<details class="gardenDiary"><summary>點點的日記 · 四段回憶怎麼幫了我？</summary>
    ${memoryNames(origin).map((name,k)=>`<div><b>第 ${(k+1)*7} 話 · ${name}</b>${e.memories[k]}</div>`).join('')}</details>`;
}
export function createShelf(id){
  const {switches,keeperId,endingName,lineEpisode,keepers,prefix:season,prize,emblem,previous,base}=seasons[id];
  const sky=id==='sky',moon=id==='moon',garden=id==='garden',star=id==='star',bakery=id==='bakery',clock=id==='clock',paper=id==='paper',lantern=id==='lantern',rain=id==='rain';
  const option=(k,b)=>switches[k].options[b];
  function startList(source){
    return digits(source).map((b,i)=>button('start-'+source+'-'+i,
      `${cameo(keeperId(i,b))}<span><b>第 ${station(i)+1} 話 · ${keepers[i].port}</b>
      <span>走過「${option(i,b).name}」</span><small>另一條路 · ${option(i,1-b).name}</small></span><i>›</i>`)).join('');
  }
  function drawStarts(source,main){
    return `<div class="voyBody"><h2 id="voyTitle">從哪一站重玩？</h2>
      <p class="endGuide">${source===main?season+'主線':'從「'+endingName(source)+'」出發'}。保留前面的選擇，從這一站重新決定。只會練習 Boss，不影響週末挑戰和獎勵。</p>
      <div class="routeOptions">${startList(source)}</div>
      ${source.length<4?'<p class="endGuide">主線選過的地點都能重玩。</p>':''}
      ${row(button('shelf','回'+season+'收藏冊'))}</div>`;
  }
  function drawShelf(found,main,saved,sample){
    const n=found.size,idea=suggest(found);
    const cards=codes.map(key=>{
      const got=found.has(key);
      const face=got?emblem(key):'<span class="endMystery">'+WorldArt.icon('lock')+'</span>';
      return button('stamp-'+key,`<small>${tag(key)}</small>${face}<b>${got?endingName(key):'未發現'}</b>`,got?'endCard known':'endCard');
    }).join('');
    const tip=idea&&!saved?button('stamp-'+idea.target,
      WorldArt.icon('star')+'<span>'+tag(idea.target)+' 的線索　從第 '+(station(idea.stage)+1)+' 話出發</span>›','endHint'):'';
    const guide=rain?(n===16?'16 把傘全到齊！挑一把，陪棉棉再送一場雨。':n?'點雨傘玩分雨遊戲，點小鎖看線索。每把傘都收著第一次找到它時的十張訂單。':'第 28 話打開第一把傘。走過的地方都可以重玩。'):lantern?(n===16?'16 盞花燈全亮了！選一盞，再陪微微辦一次燈會。':n?'點花燈玩九宮格，點小鎖找線索。每盞燈都記得第一次點亮它時的九段回憶。':'陪微微走到第 28 話，點亮第一盞花燈。去過的地點都能重玩。'):paper?(n===16?'16 隻紙龍都來了！挑一隻，陪牠把故事書送回八個家。':n?'點紙龍玩送書遊戲，點小鎖看線索。每隻紙龍都記得你第一次遇見牠時的八段故事。':'一路陪翻翻找到第九頁，第 28 話會遇見第一隻紙龍。走過的路都可以重玩。'):clock?(n===16?'16 只懷錶到齊了！挑一只，替七位朋友對時吧。':n?'點懷錶幫朋友對時，點小鎖找線索。每只懷錶都記得第一次找到它時的七段回憶。':'陪滴答走到第 28 話，收下第一只懷錶。去過的地點都能重玩。'):bakery?(n===16?'16 份早餐都出爐了！挑一份食譜，回廚房陪發發做早餐吧。':n?'點食譜做早餐，點小鎖找線索。每份食譜都記得第一次收到它時的六段回憶。':'陪發發走過四站，到第 28 話收下第一份食譜。選過的路線都能重玩。'):star?(n===16?'星空全亮了！挑一張星圖，再陪跳跳連一次星星。':n?'點星圖連星星，點小鎖找線索。每張星圖都記得第一次遇見跳跳時的五段回憶。':'和跳跳讀到第 28 話，收下第一張星圖。選過的路線都能重玩。'):garden?(n===16?'16 朵花全開了！點一朵花，和點點再種一次。':n?'點一朵花，種花、聽歌、回顧故事。點小鎖找線索，換一條路開出新花。':'和點點走過四季，在第 28 話收下第一朵花。走過的路都能重玩。'):moon?(n===16?'16 張唱片都到齊了！選一張，和小休再合奏一次。':n?
      '點唱片聽歌、跟著演奏。點小鎖找線索。每張唱片會記得第一次集到它時的三段回憶。':
      '和小休走過四站，在第 28 話收下第一張月光唱片。走過的路都能重玩。'):sky?(n===16?'16 顆彩晶都亮了！點彩晶重讀你的故事。':n?
      '點彩晶重讀，點小鎖找線索。每顆彩晶會記得第一次找到它時的兩段前情。':
      '陪白白走過四次選擇，在第 28 話收下第一顆彩晶。選過的路可以先重玩。'):n===16?'16 張紀念車票都到齊了！點車票重讀結局。':n?
      '點車票重讀，點小鎖找線索。換第一季郵票能看不同的到站故事，同一張車票只算一次。':
      '走完四次選擇，在第 28 話打開車門，就能收到第一張紀念車票。'+(main?'已選過的車站可以先重玩。':'');
    return `<div class="endCover railCover"><div>${cameo(base+3)}<div><h2 id="voyTitle">${season}結局收藏冊</h2>
      <span>${rain?(n===16?'★ 晴天鎮送雨師 ★':'雨傘　'+n+' / 16 把'):lantern?(n===16?'★ 星海點燈人 ★':'花燈　'+n+' / 16 盞'):paper?(n===16?'★ 紙龍說書人 ★':'紙龍　'+n+' / 16 隻'):clock?(n===16?'★ 時間魔法師 ★':'懷錶　'+n+' / 16 只'):bakery?(n===16?'★ 日出烘焙大師 ★':'食譜　'+n+' / 16 份'):star?(n===16?'★ 銀河製圖師 ★':'星圖　'+n+' / 16 張'):garden?(n===16?'★ 四季花園守護者 ★':'四季花朵　'+n+' / 16 朵'):moon?(n===16?'★ 月光樂團指揮家 ★':'月光唱片　'+n+' / 16 張'):sky?(n===16?'★ 第八色調色師 ★':'第八色彩晶　'+n+' / 16 顆'):n===16?'★ 明天號特等車長 ★':'紀念車票　'+n+' / 16 張'}</span></div></div>
      <progress aria-label="${season}${prize}收藏" value="${n}" max="16"></progress></div>
      <div class="voyBody">
      ${row(saved?go('continue','接著重玩 · 第 '+(saved.run.page+1)+' 話'):'',
        main?button('starts-'+main,'重玩分支 ›',saved?'':'voyGo'):go('main',rain?'去找棉棉 ›':lantern?'去找微微 ›':paper?'去找翻翻 ›':clock?'去找滴答 ›':bakery?'去找發發 ›':star?'去找跳跳 ›':garden?'去四季花園 ›':moon?'去月光劇場 ›':sky?'去雲上城 ›':'搭上明天號 ›'))}
      ${tip}<p class="endGuide">${guide}</p><div class="endGrid">${cards}</div>
      ${row(button('main','回'+season+'主線'),sample?button('reset','重置試玩'):button('album',previous+'收藏冊'))}
      ${rain?'':lantern?row(button('rainBook','第十一季 · 雨傘收藏冊 ›','voyBlue')):paper?row(button('lanternBook','第十季 · 花燈收藏冊 ›','voyBlue')):clock?row(button('paperBook','第九季 · 紙龍收藏冊 ›','voyBlue')):bakery?row(button('clockBook','第八季 · 懷錶收藏冊 ›','voyBlue')):star?row(button('bakeryBook','第七季 · 食譜收藏冊 ›','voyBlue')):garden?row(button('starBook','第六季 · 星圖收藏冊 ›','voyBlue')):moon?row(button('gardenBook','第五季 · 花朵收藏冊 ›','voyBlue')):sky?row(button('moonBook','第四季 · 唱片收藏冊 ›','voyBlue')):row(button('skyBook','第三季 · 彩晶收藏冊 ›','voyBlue'))}</div>`;
  }
  function drawClue(found,key){
    const clue=hint(found,key);
    if(!clue)return `<div class="voyBody"><h2 id="voyTitle">${tag(key)} · 神祕${prize}</h2>
      <p class="voyText">${rain?'第 28 話打開第一把傘，再回來找線索吧。':lantern?'第 28 話點亮第一盞花燈，再回來找線索吧。':paper?'第 28 話遇見第一隻紙龍，再回來找同伴吧。':clock?'第 28 話收到第一只懷錶後，就能在這裡找線索。':bakery?'和發發在第 28 話收下第一份食譜，就能回來找線索。':star?'第 28 話收下第一張星圖，就能在這裡找線索。':garden?'先在第 28 話收下第一朵花，再來找線索。':moon?'先在第 28 話收下第一張唱片，再跟小休來找線索。':sky?'先在第 28 話收下第一顆彩晶，再回來找線索。':'先跟米粒找到最後一節車廂。收下第一張車票後，這裡會告訴你從哪裡換車。'}</p>
      ${row(button('shelf','回收藏冊'),go('main','回'+season+'主線'))}</div>`;
    const {source,stage}=clue,b=key[stage];
    return `<div class="voyBody"><div class="voyHello">${cameo(keeperId(stage,b))}
      <div><h2 id="voyTitle">從第 ${station(stage)+1} 話出發</h2><p>${tag(key)} · 神祕${prize}</p></div></div>
      <p class="voyText">沿用「${endingName(source)}」的路線，在${keepers[stage].port}改選「${option(stage,b).name}」。</p>
      <div class="voyNote">接下來跟著 ★ 選擇，就能找到新結局！</div>
      ${row(button('shelf','回收藏冊'),go('start-'+source+'-'+stage+'-'+key,rain?'去找這把雨傘':lantern?'去找這盞花燈':paper?'去找這隻紙龍':clock?'去找這只懷錶':bakery?'去找這份食譜':star?'去找這張星圖':garden?'去找這朵花':moon?'去找這張唱片':sky?'去找這顆彩晶':'去找這張車票'))}</div>`;
  }
  function drawEnding(bits,origin,total,status){
    const e=lineEpisode(27,origin,bits);
    const ribbon=status==='new'?(total===16?'★ 16 種全收集！':garden?'新花開了！':'得到新'+prize+'！'):status==='again'?'這個結局已收藏':status==='main'?'主線結局':'結局回顧';
    return `<div class="endReveal railCover${status==='new'?' endFresh':''}">${emblem(bits)}
      <div><small>${ribbon} · ${tag(bits)}</small><h2 id="voyTitle">${e.arrival.name}</h2></div></div>
      <div class="voyBody">
      ${rain||lantern||paper||clock?'<p class="voyText">'+e.story+'</p>':''}
      <p class="voyText">${e.arrival.story}</p>
      ${rain||lantern||paper||clock||bakery||star?(rain?rainGame(bits,origin):lantern?festival(bits,origin):paper?delivery(bits,origin):clock?workshop(bits,origin):bakery?kitchen(bits,origin):chart(bits,origin))+'<details class="skyNotes"><summary>'+(rain?'讀前十季的訂雨單':lantern?'看看前九季送來的燈':paper?'翻開前八季的故事頁':clock?'翻開七封回信':bakery?'打開六季回憶包裹':'五段回憶怎麼幫了跳跳？')+'</summary>'+e.memories.map((m,i)=>'<div><b>第'+'一二三四五六七八九十'[i]+'季 · '+m.title+'</b>'+m.story+'</div>').join('')+'</details>':''}
      ${moon?player(bits,origin):''}
      ${garden?nursery(bits)+'<details class="gardenTune"><summary>重聽第四季 · '+moonStory.endingName(origin.slice(12))+'</summary>'+player(origin.slice(12),origin.slice(0,12))+'</details>':''}
      ${rain||lantern||paper||clock?'':star||bakery?'<p class="voyText">'+e.story+'</p>':garden?gardenDiary(e,origin)+'<p class="voyText">'+e.story+'</p>':`<div class="railHome"><b>${id==='rail'?'回到第一季 · '+ticketTitle(origin):memories(origin)}</b><p>${e.story}</p></div>`}
      <div class="voyTrail railTrail">${digits(bits).map((b,k)=>`<div class="sailed">${cameo(keeperId(k,b))}<span>${option(k,b).name}</span>${garden?'<small>'+[['藤籃','葉舟'],['金黃色','露水藍'],['尖花瓣','圓花瓣'],['愛心','星星']][k][b]+'</small>':''}</div>`).join('')}</div>
      ${row(go('shelf','結局收藏冊 '+total+'/16'),button('starts-'+bits,'從這條路重玩'))}
      ${rain?'':lantern?row(go('rain','帶著十段回憶去第十一季 ›')):paper?row(go('lantern','帶著九段回憶去第十季 ›')):clock?row(go('paper','帶著八段回憶去第九季 ›')):bakery?row(go('clock','帶著七段回憶去第八季 ›')):star?row(go('bakery','帶著六段回憶去第七季 ›')):garden?row(go('star','帶著五段回憶去第六季 ›')):moon?row(go('garden','帶著四段回憶去第五季 ›')):sky?row(go('moon','帶著三段回憶去第四季 ›')):row(go('sky','帶著這兩段回憶去第三季 ›'))}
      ${row(button('main','回'+season+'主線'),button('close','回今日冒險'))}
      </div>`;
  }
  return {drawStarts,drawShelf,drawEnding,drawClue};
}
