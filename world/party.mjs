import {cosmicBook} from './cosmic-ui.mjs?v=68';
import {galaxyBook} from './galaxy-ui.mjs?v=68';
import {starBook} from './star-pair-ui.mjs?v=68';
import {wishBook} from './wishkeeper-ui.mjs?v=68';
import {gateBook} from './gate-ui.mjs?v=68';
import {twinBook} from './twin-ui.mjs?v=68';
import {keeperBook} from './guard-ui.mjs?v=68';
import {portrait} from './guard-art.mjs?v=68';
import {guardians} from './guardians.mjs?v=68';
import {makeHarmony} from './harmony.mjs?v=68';
import {createDuos} from './duo-ui.mjs?v=68';
import {duets} from './duets.mjs?v=68';
import {cosmicCrew,cosmicProfile,starKey,wishCrew,wishProfile,team,bond,active,escort,pact,twinKey,rescue,recruited,spirit,travelling,crew,pairKey,profile,unlocked,choose,earn,milestones} from './partners.mjs?v=68';
import {mountAid} from './aid.mjs?v=68';
import {cameo} from './seascape.mjs?v=55';
const $=id=>document.getElementById(id);
const heart=n=>'♥'.repeat(n)+'♡'.repeat(3-n);
const ribbon=who=>`<span class="mateLevel">Lv.${who.level}</span>`;
const xp=who=>`<span class="mateMeter"><i style="width:${who.percent}%"></i></span>`;
// Practice without writing a lesson, an outing or a heart.
const samples=[null,
  ['燈塔閃了 3 次，又閃了 4 次。共幾次？',['6 次','7 次','8 次'],1,'先數 3 下，再接著數 4 下。'],
  ['I see a red train. 火車是什麼顏色？',['紅色','藍色','綠色'],0,'聽聽看 train 前面的字。'],
  ['雲朵有 5 顆星和 2 個月亮，星星多幾個？',['7 個','2 個','3 個'],2,'把星星和月亮一對一配好，剩下幾顆星？'],
  ['Clap, tap, clap, tap. 下一拍是什麼？',['tap','clap','stop'],1,'先把前兩拍當成一組。'],
  ['每盆種 2 顆種子，種了 3 盆。共幾顆？',['6 顆','5 顆','3 顆'],0,'每一盆都要數 2 顆喔。'],
  ['畫一個長 5 格、寬 2 格的長方形。面積是多少？',['7 格','14 格','10 格'],2,'排成兩行，每行 5 格。'],
  ['有 12 個麵包，送出 5 個，還剩幾個？',['5 個','7 個','17 個'],1,'先按 +10，再按兩次 +1，最後按五次 −1。'],
  ['時鐘指向 8 點，再過 2 小時是幾點？',['10 點','6 點','9 點'],0,'從 8 開始，往後走兩大格。'],
  ['把 moon 寫下來再摺起來。它有幾個 o？',['1 個','3 個','2 個'],2,'回想 m 和 n 之間的字母。'],
  ['9 盞燈籠熄了 3 盞。還有幾盞亮著？',['3 盞','6 盞','12 盞'],1,'從總數拿掉熄掉的部分。'],
  ['Turn left. 小鴨要往哪邊走？',['← 左','↑ 上','→ 右'],0,'打開小傘的「方向」找 left。']
];
function trySkill(host,t,who){
  const [line,options,correct,hint]=samples[t.n];
  host.textContent='試一試　'+line;
  const choices=options.map(label=>{
    const b=document.createElement('button');
    b.textContent=label;
    return b;
  });
  mountAid(host,{preview:who||{...t,level:1},line,choices,correct});
  const row=document.createElement('div'),reply=document.createElement('output');
  row.className='mateSample';
  row.append(...choices);host.append(row,reply);
  choices.forEach((b,i)=>b.onclick=()=>{
    const ok=i===correct;
    b.disabled=true;
    if(ok){
      choices.forEach(btn=>btn.disabled=true);
      b.classList.add('right');
      window.dispatchEvent(new Event('gimmy-chime'));
    }
    reply.textContent=ok?'答對了！'+t.name+'和你擊掌！':hint;
  });
}
export function createParty({homes,update,mission,sail,getGrade}){
  const sheet=$('party'),body=$('partyBody'),door=$('partyDoor'),trip=$('tripMate');
  let log,pick;
  const duos=createDuos({sheet,update,mission,sail,switchTo,openBond});
  const harmony=makeHarmony({sheet,homes,openDuo,openBond,openKeeper,openTwins,update,sail,getGrade});
  const tabs=[...document.querySelectorAll('[data-party-tab]')];
  function switchTo(which){
    body.hidden=which!=='solo';
    $('duoBody').hidden=which!=='pair'&&which!=='album';
    $('keeperBody').hidden=which!=='keepers';
    $('twinBody').hidden=which!=='twins';
    $('gateBody').hidden=which!=='gate';
    $('wishBody').hidden=which!=='wish';
    $('starBody').hidden=which!=='starPair';
    $('galaxyBody').hidden=which!=='galaxy';
    $('cosmicBody').hidden=which!=='cosmic';
    if(['twins','gate','wish','starPair','galaxy','cosmic'].includes(which))which='keepers';
    $('harmonyBody').hidden=which!=='harmony';
    for(const b of tabs)b.setAttribute('aria-pressed',String(b.dataset.partyTab===which));
  }
  function openDuo(key,album=false){
    switchTo(album?'album':'pair');
    duos.open(key,album);
    if(!sheet.open)sheet.showModal();
    sheet.scrollTop=0;
  }
  function openBond(code,book=false){
    switchTo('harmony');
    harmony.open(code,book);
    if(!sheet.open){sheet.showModal();$('harmonyBody').querySelector('h2').focus({preventScroll:true})}
    sheet.scrollTop=0;
  }
  function openKeeper(id,key){
    switchTo('keepers');
    keepers.open(id,key);
    if(!sheet.open){sheet.showModal();$('keeperBody').querySelector('h2').focus({preventScroll:true})}
    sheet.scrollTop=0;
  }
  function openTwins(key,first){
    switchTo('twins');
    twins.open(key,first);
    if(!sheet.open){sheet.showModal();$('twinBody').querySelector('h2').focus({preventScroll:true})}
    sheet.scrollTop=0;
  }
  function openGate(key){
    switchTo('gate');
    gates.open(key);
    if(!sheet.open){sheet.showModal();$('gateBody').querySelector('h2').focus({preventScroll:true})}
    sheet.scrollTop=0;
  }
  function openWish(id,key,trialMate){
    switchTo('wish');
    stars.open(id,key,trialMate);
    if(!sheet.open){sheet.showModal();$('wishBody').querySelector('h2').focus({preventScroll:true})}
    sheet.scrollTop=0;
  }
  function openStars(key,first){
    switchTo('starPair');
    links.open(key,first);
    if(!sheet.open){sheet.showModal();$('starBody').querySelector('h2').focus({preventScroll:true})}
    sheet.scrollTop=0;
  }
  function openGalaxy(key){
    switchTo('galaxy');
    nova.open(key);
    if(!sheet.open){sheet.showModal();$('galaxyBody').querySelector('h2').focus({preventScroll:true})}
    sheet.scrollTop=0;
  }
  function openCosmic(id,key,mate,recruit){
    switchTo('cosmic');
    space.open(id,key,mate,recruit);
    if(!sheet.open){sheet.showModal();$('cosmicBody').querySelector('h2').focus({preventScroll:true})}
    sheet.scrollTop=0;
  }
  const space=cosmicBook({getLog:()=>log,update,sheet,homes,sail,openGalaxy,openWish});
  $('cosmicEntry').onclick=()=>openCosmic(space.suggest());
  const nova=galaxyBook({getLog:()=>log,getGrade,update,sheet,openStars,openCosmic});
  $('galaxyEntry').onclick=()=>openGalaxy();
  const links=starBook({getLog:()=>log,getGrade,update,sheet,homes,sail,openWish,openGalaxy});
  $('starEntry').onclick=()=>openStars();
  const stars=wishBook({getLog:()=>log,update,sheet,homes,sail,openGate,openKeeper,openWish,openStars,openCosmic});
  const gates=gateBook({getLog:()=>log,getGrade,update,sheet,openTwins,openWish});
  $('gateEntry').onclick=()=>openGate();
  const twins=twinBook({getLog:()=>log,homes,getGrade,update,sheet,sail,openKeeper,openGate});
  $('twinEntry').onclick=()=>openTwins();
  const keepers=keeperBook({getLog:()=>log,homes,update,sheet,sail,openVault,openTwins,openWish,mission});
  $('keeperEntry').onclick=()=>{
    const waiting=guardians.slice(1).find(p=>!recruited(log,p.id)&&rescue(log,p.id));
    openKeeper(escort(log)?.id||waiting?.id);
  };
  function openVault(key,album=false){openBond(key,album?'vaults':'vault')}
  $('vaultEntry').onclick=()=>openVault();
  for(const b of tabs)b.onclick=()=>{
    const which=b.dataset.partyTab;
    if(which==='solo')open(active(log)||pick||1);
    else if(which==='keepers')openKeeper();
    else if(which==='harmony')openBond($('duoBody').hidden?null:duos.current());
    else openDuo(null,which==='album');
  };
  $('duoEntry').onclick=()=>{
    if(cosmicCrew(log))return openCosmic(cosmicCrew(log).cosmic);
    const star=wishCrew(log);
    if(star?.second)return openStars();
    if(star?.guard)return openWish(star.wish,null,star.guard);
    return crew(log).length===2?openBond():openDuo();
  };
  const ready=()=>team.slice(1).filter(t=>unlocked(log,t.n));
  const visited=(id,n)=>log.outings['isle-'+id+'-'+n]===id;
  const nextIsland=id=>team.slice(1).find(t=>!visited(id,t.n))?.n;
  const restingTip=()=>{
    const p=profile(log),g=cosmicProfile(log)||wishProfile(log)||spirit(log);
    if(g){
      const skill=pact(log);
      return skill?.ids?skill.skill+' · 默契 Lv.'+skill.level:(skill?.skill||g.name)+' · Lv.'+g.level;
    }
    if(crew(log).length===2)return duets.get(pairKey(crew(log))).skill+' · 默契 Lv.'+bond(log).level;
    return p?p.name+'同行 · '+p.islands+'/11 島':'點島找朋友幫忙！';
  };
  function paint(){
    const current=active(log),t=team[pick],who=profile(log,pick);
    const hearts=Post.friendship(log,pick),selected=crew(log).includes(pick);
    const name=homes[pick][0],next=team[t.bonus].skill;
    const goal=nextIsland(pick);
    const route=selected&&goal?'一起去'+homes[goal][0]+' ›':'一起回地圖 ›';
    const growth=['專屬技能','星星徽章','加學「'+next+'」','金色光環',t.title+' · 星光足跡'];
    const detail=who?
      `<div class="mateStats">${xp(who)}<b>${who.xp} ${who.goal?'/ '+who.goal+' 經驗':'經驗 · 滿級'}</b></div>`:
      `<p>完成「${name}」三關好友任務，就能邀我一起走。</p>`;
    body.innerHTML=`<section class="mateHero">
      <div class="mateIntro"><span class="matePortrait">${cameo(t.art)}</span>
        <div><small>${name}　<span class="mateHearts" aria-label="好感度 ${hearts} 顆心">${heart(hearts)}</span></small>
        <h2 tabindex="-1">${t.name} ${who?ribbon(who):''}</h2>
        ${detail}</div></div>
      <div class="mateSpeech">${t.line}</div>
      <button id="partyGo">${!who?'去做好友任務 · 第 '+(hearts+1)+' 關 ›':selected?route:(current?'單獨帶':'邀請')+t.name+'同行 ›'}</button>
      ${who?'<button id="partyPlus">✦ '+(crew(log).length===2?'調整雙人組合':'再邀一位夥伴')+'</button>':''}
      ${selected?'<button id="partyRest">讓'+t.name+'休息</button>':''}
    </section>
    <div class="mateLesson"><b>${t.skill}</b>　${t.info}
      <div id="partyTry"></div>
    </div>
    <details class="mateGrowth"><summary>${who?'已同行 '+who.islands+'/11 島':'一起出發後'}　·　${who?.goal?'再 '+(who.goal-who.xp)+' 經驗升級':'查看成長獎勵'}</summary>
      ${who?`<div class="mateStamps">${team.slice(1).map(({n})=>
        '<span class="'+(visited(pick,n)?'stamped':'')+'">'+(visited(pick,n)?'✓ ':'○ ')+homes[n][0]+'</span>').join('')}</div>`:''}
      <p>和這位夥伴初訪各島 +1，今日冒險及每日來信每關 +2，每日小遊戲每關 +1。各季週末 Boss 首勝 +6。每日任務每天、Boss 每週各算一次，換人或重玩不重領。</p>
      ${growth.map((award,k)=>`<div class="${who?.level>k?'reached':''}">${who?.level>k?'★':'☆'} Lv.${k+1} · ${milestones[k]} 經驗　${award}</div>`).join('')}
    </details>
    <h3>夥伴手冊 <small>換夥伴也會保留各自的成長</small></h3>
    <div class="mateRoster">${team.slice(1).map(item=>{
      const {n,name,art}=item,p=profile(log,n);
      return `<button data-mate="${n}" aria-pressed="${pick===n}">${cameo(art)}<strong>${name}</strong>
        <small class="${p?'':'mateHearts'}">${p?(crew(log).includes(n)?'同行中 · ':'')+'Lv.'+p.level:heart(Post.friendship(log,n))}</small></button>`;
    }).join('')}</div>
    <p id="partyIssue" role="alert"></p>`;
    trySkill($('partyTry'),t,who);
  }
  function open(n){
    if(!n&&cosmicCrew(log))return openCosmic(cosmicCrew(log).cosmic);
    if(!n&&starKey(log))return openStars();
    if(!n&&wishCrew(log))return openWish(wishCrew(log).wish);
    if(!n&&twinKey(log))return openTwins();
    if(!n&&escort(log))return openKeeper(escort(log).id);
    if(!n&&crew(log).length===2)return openDuo();
    switchTo('solo');
    pick=n||active(log)||ready()[0]?.n||1;
    paint();if(!sheet.open)sheet.showModal();sheet.scrollTop=0;
  }
  function select(n){
    if(!update(record=>choose(record,n))){
      $('partyIssue').textContent='夥伴狀態有變動或未存好，請重新開啟手冊再試。';
      $('partyIssue').scrollIntoView({block:'nearest'});return;
    }
    sheet.close();
    window.dispatchEvent(new Event('gimmy-chime'));
    $('atlas').scrollIntoView({block:'nearest'});
  }
  body.onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.dataset.mate){
      pick=+b.dataset.mate;paint();sheet.scrollTop=0;
      body.querySelector('h2').focus({preventScroll:true});
    }else if(b.id==='partyRest')select(crew(log).find(n=>n!==pick)||0);
    else if(b.id==='partyPlus'){
      const other=[...crew(log),...ready().map(t=>t.n),1,2].find(n=>n!==pick);
      openDuo(pairKey([pick,other]));
    }
    else if(b.id==='partyGo'){
      if(!unlocked(log,pick)){sheet.close();mission(pick)}
      else if(crew(log).includes(pick)){
        sheet.close();$('atlas').scrollIntoView({block:'nearest'});
        const destination=nextIsland(pick);
        if(destination)sail(destination);
      }
      else select(pick);
    }
  };
  door.onclick=trip.onclick=()=>open();
  function render(record){
    const signed=log?.partner!==record.partner;
    const changed=signed||JSON.stringify(log?.friends)!==JSON.stringify(record.friends)||
      JSON.stringify(log?.outings)!==JSON.stringify(record.outings);
    if(log&&signed)$('tripGain').textContent='';
    log=record;
    const who=profile(log),ids=crew(log),key=pairKey(ids),tale=duets.get(key);
    const party=travelling(log),g=cosmicProfile(log)||wishProfile(log)||spirit(log),mixed=pact(log);
    $('partyCount').textContent=ready().length+' / 11';
    duos.render(log);
    harmony.render(log);
    keepers.render();
    twins.render();
    gates.render();
    stars.render();
    links.render();
    nova.render();
    space.render();
    door.disabled=false;
    door.innerHTML=who?cameo(who.art)+who.name+' '+ribbon(who):WorldArt.icon('heart')+'冒險夥伴'+(ready().length?' · '+ready().length:'');
    door.setAttribute('aria-label','冒險夥伴'+(who?' · '+who.name+' Lv.'+who.level:''));
    trip.hidden=!who&&!ready().length;
    if(!who&&!trip.hidden)trip.innerHTML=cameo(ready()[0].art)+'<span>邀請冒險夥伴 ›<small>已有 '+ready().length+' 位三心好友等你同行</small></span>';
    for(const prefix of ['sail','walk']){
      for(const [i,suffix] of ['Mate','Second'].entries()){
        const el=$(prefix+suffix),member=party[i];
        el.parentElement.classList.toggle('pairWalk',party.length===2);
        el.hidden=!member;
        el.dataset.level=member?.level||0;
        el.innerHTML=member?portrait(member)+(member.level>=2?'<i>★</i>':''):'';
      }
    }
    const visit=$('duoEntry');
    visit.hidden=false;
    if(tale||mixed){
      trip.hidden=false;
      door.innerHTML=party.map(p=>portrait(p)).join('')+'合體';
      door.setAttribute('aria-label','雙人同行 · '+party.map(p=>p.name).join('和'));
      trip.innerHTML=party.map(p=>'<span class="tripTeam">'+portrait(p)+'<span>'+p.name+' Lv.'+p.level+
        '<small>'+p.xp+(p.goal?' / '+p.goal:'')+' 經驗</small>'+xp(p)+'</span></span>').join('');
      const s=bond(log);
      if(mixed?.cosmic)visit.textContent='✦ '+mixed.skill+' · 星河合體 Lv.'+mixed.level+' ›';
      else if(starKey(log))visit.textContent='✦ '+mixed.skill+' · 雙星默契 Lv.'+mixed.level+' ›';
      else visit.textContent=mixed?.wish?'✦ '+mixed.skill+' · 試玩星願合體 ›':mixed?.ids?'✦ 切換到三心好友組隊 ›':mixed?'✦ '+mixed.skill+' · 換回雙人合體 ›':'♥ 默契 Lv.'+s.level+' · '+s.total+' 點 · '+(s.won?'限定造型':s.ready?'開啟續篇':s.next?'再 '+(s.next[0]-s.total)+' 點升級':'去拿星旗')+' ›';
    }else visit.textContent='✦ 雙人合體 · '+(ready().length>=2?'挑選搭檔':'試玩 55 組故事')+' ›';
    if(g&&!mixed){
      trip.hidden=false;
      door.innerHTML=portrait(g)+'守護者 '+ribbon(g);
      door.setAttribute('aria-label',g.name+'同行 · Lv.'+g.level);
      trip.innerHTML=portrait(g)+'<span>'+g.name+' Lv.'+g.level+'<small>'+g.skill+'</small></span><span>'+g.xp+(g.goal?' / '+g.goal:'')+' 經驗'+xp(g)+'</span>';
    }
    if(who&&!tale&&!g){
      trip.innerHTML=`${cameo(who.art)}<span>${who.level===5?who.title+' · ':''}${who.name} Lv.${who.level}
        <small>${who.skill}${who.level>=3?' ＋ '+team[who.bonus].skill:''}</small></span>
        <span>${who.xp}${who.goal?' / '+who.goal:''} 經驗${xp(who)}</span>`;
    }
    $('seaTip').textContent=restingTip();
    if(sheet.open&&!body.hidden&&changed){
      const pos=sheet.scrollTop;
      paint();sheet.scrollTop=pos;
    }
  }
  function arrive(n,selection){
    const guard=escort(log),star=wishCrew(log),sky=cosmicCrew(log),id=sky?'c'+sky.cosmic:star?'w'+star.wish:active(log)||(guard?'g'+guard.id:0),key=`isle-${id}-${n}`;
    const ids=crew(log);
    if(!n||!id||!selection)return '';
    if(sky){
      if(log.outings[key]&&(!sky.wish||visited('w'+sky.wish,n)))return '';
    }else if(star?.second){
      if(log.starPairs?.[starKey(log)]?.islands?.[n])return '';
    }else if(star){
      if(log.outings[key]&&(!star.guard||visited('g'+star.guard,n)))return '';
    }else if(guard?.second){
      if(log.twins?.[twinKey(log)]?.islands?.[n])return '';
    }else if(log.outings[key]&&(guard?visited('g'+guard.id,n):!ids[1]||visited(ids[1],n)&&log.duets[pairKey(ids)]?.islands?.[n]))return '';
    let notice='';
    const saved=update(record=>{
      notice=earn(record,selection,key);
      return !!notice;
    });
    return saved?notice:'';
  }
  return {open,openDuo,openBond,openVault,openKeeper,openTwins,openGate,openWish,openStars,openGalaxy,openCosmic,render,arrive,restingTip};
}
