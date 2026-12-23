import {makeVault} from './vault-ui.mjs?v=65';
import {stageOf,stories} from './vaults.mjs?v=65';
import {team,hasSuit,crew,unlocked,pairKey,bond,bondStages,finishEncore,wearSuit} from './partners.mjs?v=65';
import {duets} from './duets.mjs?v=65';
import {encores} from './encores.mjs?v=65';
import {costume,model} from './regalia.mjs?v=65';
import {cameo} from './seascape.mjs?v=55';
import {fuse} from './aid.mjs?v=65';

const $=id=>document.getElementById(id);
const name=ids=>ids.map(n=>team[n].name).join(' × ');
const sound=()=>window.dispatchEvent(new Event('gimmy-chime'));
const avatar=n=>cameo(team[n].art);
const button=(cmd,label,cls='')=>`<button class="${cls}" data-sync="${cmd}">${label}</button>`;
const pairPortrait=ids=>`<div class="syncFaces">${avatar(ids[0])}<i>♥</i>${avatar(ids[1])}</div>`;
const empty={level:1,total:0,islands:[],tasks:0,boss:0,next:bondStages[1]};
export function makeHarmony({sheet,homes,openDuo,openBond,openKeeper,openTwins,update,sail,getGrade}){
  const body=$('harmonyBody'),closet=$('duoWardrobe');
  let log,key,screen,run,filter='all',equipped,earned=[];
  const vault=makeVault({getLog:()=>log,getGrade,show,openDuo,openKeeper,back:open,update,change,issue,sheet});
  const selected=()=>pairKey(crew(log));
  const inspect=code=>bond(log,code)||empty;
  const canWear=code=>!!bond(log,code)?.won;
  const wearButton=code=>button('wear',log.suit===code?'換回日常穿搭':'穿上「'+encores.get(code).suit+'」','syncMain');
  function show(page,markup){
    screen=page;body.innerHTML=markup+'<p id="syncError" role="alert"></p>';
    sheet.scrollTop=0;
    if(sheet.open)body.querySelector('h2')?.focus({preventScroll:true});
  }
  function panel(){
    const t=duets.get(key),chapter=encores.get(key),s=inspect(key),active=selected()===key;
    const island=team.slice(1).find(n=>!s.islands.includes(n.n));
    const locked=t.ids.some(n=>!unlocked(log,n));
    const story=log.duets[key]?.step;
    const progress=s.next?'再 '+(s.next[0]-s.total)+' 點 · '+s.next[2]:s.ready?'默契滿級':'還缺本組星旗';
    const main=s.won?wearButton(key):locked?button('trial','試玩滿級合體與續篇 ›','syncMain'):
      !active?button('pair','先讓這一組同行 ›','syncMain'):
      s.ready?button('start','開啟專屬續篇 ›','syncMain'):
      !s.next?button('pair','完成原故事，領取星旗 ›','syncMain'):
      button('sail','一起去'+homes[island.n][0]+'　＋1 ›','syncMain');
    show('panel',`<div class="syncHeading"><h2 tabindex="-1">搭檔默契</h2>${button('book','造型冊 '+earned.length+'/55 ›')}</div>
      <section class="syncHero">
        <div class="syncBadge">${active?'正在同行':locked?'預覽組合':'已可組隊'}</div>
        ${pairPortrait(t.ids)}<b>${name(t.ids)}</b>
        <div class="syncMeter"><strong>Lv.${s.level} ${bondStages[s.level-1][1]}</strong><span>${s.total} 點默契</span></div>
        <div class="syncTrack" role="progressbar" aria-label="默契進度" aria-valuemin="0" aria-valuemax="10" aria-valuenow="${Math.min(10,s.total)}"><i style="width:${Math.min(100,s.total*10)}%"></i></div>
        <div class="syncStops">${bondStages.map(([point,,label],i)=>`<div class="${s.level>i?'lit':''}"><em>${s.level>i?'✓ ':''}${point} 點</em>${label}</div>`).join('')}</div>
      </section>
      <div class="syncNext">${progress}</div>
      <section class="syncPrize"><div>${model(key)}</div>
        <div><small>${s.won?'已收藏':s.ready?'續篇已解鎖':'10 點默契＋本組星旗'}</small><h3>${chapter.title}</h3>
        <p>限定造型 · ${chapter.suit}</p></div></section>
      ${main}
      <div class="syncTools">
        ${locked?button('pair','找搭檔集心'):button(s.won?'start':'trial',s.won?'重溫續篇':'試玩滿級合體')}
        ${!locked?button('pair',active&&story===1?'去拿星旗':active?'調整組隊':'查看組合'):''}
        ${button('book','換一組看看')}
      </div>
      ${button('vault','✦ 雙人副本 · '+(s.level===4?stories.get(key).title:'試玩隱藏 Boss')+' ›','vaultBanner')}
      <details class="syncSources"><summary>一起累積默契　·　足跡 ${s.islands.length} / 11</summary>
        <p>「${t.skill}」可以交換領隊，把兩條線索留在雙星筆記。滿級後還能把卡片傳回去，換另一位夥伴幫忙。</p>
        <p>每組搭檔分開計算。兩人一起初訪每座島 +1，島上每人原本的足跡都保留。</p>
        <div class="mateStamps">${team.slice(1).map(({n})=>`<span class="${s.islands.includes(n)?'stamped':''}">${s.islands.includes(n)?'✓ ':'○ '}${homes[n][0]}</span>`).join('')}</div>
        <p>今日冒險、每日來信每關 +2，每日小遊戲每關 +1。各季正式週末 Boss 首勝 +6。重玩和試玩不重複加點。</p>
        <div class="sourceRow">登島 ${s.islands.length} 點 · 任務 ${s.tasks} 點 · Boss ${s.boss} 點</div>
      </details>`);
  }
  function gallery(){
    const rows=[...duets.values()].filter(t=>filter==='all'||(filter==='won'?earned.includes(t.key):t.ids.includes(+filter)));
    show('gallery',`<div class="syncHeading"><h2 tabindex="-1">雙星造型冊</h2>${button('back','回默契 ›')}</div>
      <div class="syncFilter"><strong>已收藏 ${earned.length} / 55</strong>
      <select id="syncFilter" aria-label="篩選造型"><option value="all">全部搭檔</option><option value="won">已收藏</option>${team.slice(1).map(n=>`<option value="${n.n}">${n.name}</option>`).join('')}</select></div>
      <div class="syncGrid">${rows.map(t=>{
        const s=inspect(t.key);
        return `<button data-suit="${t.key}" class="${s.won?'got':''}">
          ${model(t.key)}<b>${encores.get(t.key).suit}</b><small>${name(t.ids)}</small>
          <em>${t.key===log.suit?'穿戴中':s.won?'已收藏':s.ready?'可玩續篇':'默契 Lv.'+s.level+' · '+s.total+' 點'}</em></button>`;
      }).join('')}</div>
      ${rows.length?'':'<p>還沒拿到造型。先選「全部搭檔」，挑喜歡的造型試玩吧！</p>'}`);
    $('syncFilter').value=filter;
  }
  function open(code,book=false){
    key=duets.has(code)?code:selected()||'1-2';
    filter='all';run=null;
    if(book==='vault'||book==='vaults')return vault.open(key,book==='vaults');
    if(book)gallery();else panel();
  }
  function start(demo){
    const t=duets.get(key),c=encores.get(key),s=inspect(key);
    if(!demo&&!s.won&&(!s.ready||selected()!==key))return panel();
    run={demo,replay:s.won,selection:log.partner};
    show('story',`<div class="syncHeading"><h2 tabindex="-1">${c.title}</h2><strong>${demo?'試玩 · 不存檔':'默契續篇'}</strong></div>
      <section class="syncStory">${pairPortrait(t.ids)}<b>《${t.title}》之後</b></section>
      <p class="syncPlot">${c.scene}</p><p class="syncAsk">${c.ask}</p>
      <div class="syncChoices">${c.choices.map((label,i)=>`<button data-answer-sync="${i}">${label}</button>`).join('')}</div>
      <p id="syncHint" role="status">選一句按「留住線索」，就能把卡片傳給另一位夥伴。</p>
      <div id="syncPower"></div><div class="syncTools">${button('back','回默契')}</div>`);
    fuse($('syncPower'),t,c.ask,4);
  }
  function solve(btn){
    const c=encores.get(key),{demo,replay,selection}=run;
    if(c.choices[+btn.dataset.answerSync]!==c.answer){
      btn.disabled=true;
      $('syncHint').textContent='再想想。'+c.hint;
      return;
    }
    if(!demo&&!replay){
      if(!update(data=>finishEncore(data,selection,key)))return issue();
    }
    sound();
    show('win',`<div class="syncHeading"><h2 tabindex="-1">${demo?'造型試穿':replay?'重溫成功！':'限定造型到手！'}</h2><strong>默契 Lv.4</strong></div>
      <div class="syncShowcase"><span>${model(key)}</span><b>${c.suit}</b><small>${name(duets.get(key).ids)}</small></div>
      <p class="syncPlot">答對了！${c.end}</p>
      ${demo?'<p>這次只試穿，不存檔。兩位三心好友一起累積 10 點默契、拿到本組星旗，再完成續篇就能穿出門。</p>':wearButton(key)}
      <div class="syncTools">${button('back','回默契')}${button('book','造型冊')}${button('pair','雙人組隊')}</div>`);
  }
  function issue(){
    const alert=$('syncError');
    alert.textContent='隊伍已變動或儲存失敗，請重新打開手冊確認。';
    alert.scrollIntoView({block:'nearest'});
  }
  function change(code){
    if(!update(data=>wearSuit(data,code)))return false;
    sound();
    return true;
  }
  body.onchange=e=>{if(e.target.id==='syncFilter'){filter=e.target.value;gallery();$('syncFilter').focus()}};
  body.onclick=e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;
    const d=b.dataset;
    if(screen==='vault')return vault.click(b);
    if(d.sync==='vault')return vault.open(key);
    if(d.suit){key=d.suit;panel();return}
    if('answerSync' in d&&screen==='story')return solve(b);
    switch(d.sync){
      case 'wear':
        if(!change(log.suit===key?'':key))return issue();
        sheet.close();
        if($('atlas').hidden)location.hash='world';
        else $('atlas').scrollIntoView({block:'nearest'});
        break;
      case 'trial':start(true);break;
      case 'start':start(false);break;
      case 'back':panel();break;
      case 'pair':openDuo(key);break;
      case 'book':gallery();break;
      case 'sail':{
        const dest=team.slice(1).find(t=>!inspect(key).islands.includes(t.n));
        if(!dest||selected()!==key)return panel();
        sheet.close();$('atlas').scrollIntoView({block:'nearest'});sail(dest.n);break;
      }
    }
  };
  closet.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.sync==='twins'){
      $('closet').close();openTwins('book');return;
    }
    if(b.dataset.sync==='vaults'){
      $('closet').close();openBond(null,'vaults');return;
    }
    if(b.dataset.sync==='book'){
      $('closet').close();openBond(null,true);
    }else if(b.dataset.sync==='reset'&&!change(''))$('storageNote').hidden=false;
  };
  function render(record){
    const previous=log;
    log=record;
    const changed=!previous||previous.partner!==log.partner||previous.suit!==log.suit||
      ['outings','duets','friends','twins','keepers'].some(k=>JSON.stringify(previous[k])!==JSON.stringify(log[k]));
    if(!changed)return;
    earned=Object.keys(log.duets).filter(canWear);
    const active=hasSuit(log,log.suit)?log.suit:'';
    const twin=active.startsWith('twin-')?Island.twins[active.slice(5)]:null;
    const special=active.startsWith('vault-')?Island.vaults[active.slice(6)]:null;
    const collected=Object.values(log.duets).filter(s=>s.vault?.step===4).length;
    const current=selected()||'1-2',step=stageOf(log,current);
    const entry=$('vaultEntry');
    entry.hidden=false;
    entry.textContent='✦ 雙人副本 · '+(step<0?'試玩隱藏 Boss':step===4?'已通關 · 查看獎勵':step?'接著玩第 '+(step+1)+' 關':stories.get(current).title)+' ›';
    if(equipped!==active){
      equipped=active;
      window.dispatchEvent(new CustomEvent('gimmy-suit',{detail:twin?WorldArt.twinSuit(twin):special?WorldArt.vaultSuit(special):active?costume(active):null}));
    }
    $('personalGear').hidden=!!active;
    closet.innerHTML=`<div><b>${twin?twin.look:special?special.look:active?encores.get(active).suit:'雙星限定造型'}</b><small>續篇 ${earned.length} / 55　副本 ${collected} / 55</small></div>
      ${active?button('reset','換回日常穿搭'):''}${button('book','造型冊 ›')}${button('vaults','副本圖鑑 ›')}${button('twins','星願冊 ›')}`;
    if(sheet.open&&!body.hidden){
      if(screen==='panel')panel();
      if(screen==='gallery')gallery();
    }
  }
  return {render,open};
}
