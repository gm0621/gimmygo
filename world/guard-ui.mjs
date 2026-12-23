import {guardians,auraName,thresholds,validGuardian,pactName,realmOf} from './guardians.mjs?v=65';
import {team,changeAura,escort,crew,invite,recruit,rescue,recruited,spirit,choose,unlocked} from './partners.mjs?v=65';
import {keeperFace,variant,preview,portrait,evolved} from './guard-art.mjs?v=65';
import {castPact} from './aid.mjs?v=65';
import {cameo} from './seascape.mjs?v=55';

const $=id=>document.getElementById(id);
const action=(cmd,label,style='')=>`<button data-keeper="${cmd}" class="${style}">${label}</button>`;
const sing=()=>window.dispatchEvent(new Event('gimmy-chime'));
const paths=id=>Object.keys(Island.vaults).filter(key=>realmOf(key)===id);
const clue=key=>key.split('-').map(n=>team[n].name).join(' × ');
const rank=['初遇','覺醒','星耀'];

export function keeperBook({getLog,homes,update,sheet,sail,openVault,openTwins,openWish,mission}){
  let id,source,ally,form,screen;
  const body=$('keeperBody');
  const has=n=>recruited(getLog(),n);
  const current=()=>escort(getLog());
  const target=()=>team.slice(1).find(p=>!getLog().outings['isle-g'+id+'-'+p.n]);
  function display(page,title,right,html){
    screen=page;
    body.innerHTML=`<div class="syncHeading"><h2 tabindex="-1">${title}</h2>${right}</div>${html}<p class="keeperError" role="alert"></p>`;
    sheet.scrollTop=0;
    if(sheet.open)body.querySelector('h2').focus({preventScroll:true});
  }
  function issue(){
    const msg=body.querySelector('.keeperError');
    msg.textContent='隊伍或紀錄有變動，請回圖鑑再試一次。';
    msg.scrollIntoView({block:'nearest'});
  }
  const aboard=n=>current()?.id===n||current()?.second===n;
  function book(){
    const log=getLog();
    const list=guardians.slice(1).map(p=>({p,g:spirit(log,p.id),saved:rescue(log,p.id)}));
    const count=list.filter(row=>row.g).length;
    display('book','守護者圖鑑',`<strong>收服 ${count} / 11</strong>`,`
      ${action('twins','✦ 雙守護者 · 55 組星願故事 ›','twinShortcut')}
      ${action('stars','✦ 星願守護者 · 圖鑑與合體技 ›','dreamShortcut')}
      <p class="guardGuide">解救副本裡的隱藏 Boss，就能邀牠同行。點選任一位，看看牠的進化和合體技能。</p>
      <div class="guardianRoster">${list.map(({p,g,saved})=>{
        const v=variant(p.id,g?.source||saved);
        return `<button data-guardian="${p.id}" style="--ink2:${v.dark};--lit:${v.light}" class="${g?'friend':''}">
          <span>${g?portrait(g):keeperFace(p.id,1,v.key)}</span>
          <b>${p.name}</b><small>${p.skill}</small>
          <em>${g?(aboard(p.id)?'同行中':'已收服')+' · Lv.'+g.level:saved?'已解救 · 來收服':'試玩技能 ›'}</em>
        </button>`;
      }).join('')}</div>`);
  }
  function open(n,key){
    if(!validGuardian(n))return book();
    const log=getLog(),p=spirit(log,n),saved=rescue(log,n),active=current();
    id=n;
    source=p?.source||(realmOf(key)===id&&log.duets[key]?.vault?.step===4?key:saved)||variant(id,key).key;
    const partner=crew(log)[0];
    ally=active?.id===id?active.ally:partner||+source.split('-')[0];
    form=p?.level||1;
    panel();
  }
  const ready=()=>!ally||unlocked(getLog(),ally);
  function panel(){
    const log=getLog(),g=spirit(log,id),base=guardians[id],v=variant(id,source);
    const active=current(),paired=!active?.second&&active?.id===id&&active.ally===ally;
    const saved=rescue(log,id);
    const dest=target(),level=g?.level||1;
    const hint=g?g.goal?'再 '+(g.goal-g.xp)+' 點進化成「'+g.forms[level]+'」':'星耀滿級 · 進階技能已解鎖':saved?'封印解除了！我想和你一起旅行。':'正式通關「'+v.name+'」的任一條路線就能收服。';
    const start=!g?saved?action('recruit','收服'+base.name+' ♥','keeperMain'):action('trial','試玩合體與進化 ›','keeperMain'):
      !ready()?action('friend','找'+team[ally].name+'集滿三顆心 ›','keeperMain'):
      paired?action('go',dest?'一起去'+homes[dest.n][0]+'　＋1 經驗 ›':'回地圖繼續冒險 ›','keeperMain'):
      action('invite',ally?'和'+team[ally].name+'一起出發 ›':'只帶'+g.name+'出發 ›','keeperMain');
    display('profile',base.name,action('book','守護者圖鑑 ›'),`
      <section class="keeperStage" style="--ink2:${v.dark};--lit:${v.light}">
        <span class="keeperTag">${g?aboard(id)?'同行中':'已收服':saved?'等你收服':'副本守護者'}</span>
        <div class="keeperOrbit">${g?portrait(g):keeperFace(id,level,source)}</div>
        <b>${g?.aura?'星願進化':'Lv.'+level}　${g?.name||base.forms[level-1]}</b>
        ${g?`<div class="keeperGauge"><i style="width:${g.percent}%"></i></div><small>${g.xp}${g.goal?' / '+g.goal:''} 經驗　·　足跡 ${g.islands} / 11</small>`:`<small>${v.name} · ${base.skill}</small>`}
      </section>
      <div class="keeperHint">${hint}</div>
      <div class="keeperSteps">${base.forms.map((name,i)=>`<button data-evo="${i+1}" class="${level===i+1?'lit':''}">
        ${keeperFace(id,i+1,source)}<b>${name}</b><small>${thresholds[i]} 點 · ${rank[i]}</small></button>`).join('')}</div>
      ${g?auraShelf(log,g):''}
      <p class="keeperBlurb"><b>${base.skill}</b>　${base.info}</p>
      ${action('pair',active?.second&&aboard(id)?'查看雙守護者默契與故事 ›':'和另一位守護者組隊 ›','twinShortcut')}
      ${g?pairMenu():''}
      ${start}
      <div class="syncTools">
        ${g||saved?action('trial','試玩技能'):action('route','去解救牠 ›')}
        ${g&&aboard(id)?action('rest','讓守護者休息'):''}
        ${action('gates','看五條路線')}</div>
      <details class="keeperRules"><summary>怎麼進化和組隊？</summary>
        <p>初訪每座島 +1，每日小遊戲每關 +1，今日冒險和每日來信每關 +2，各季週末 Boss 正式首勝 +6。換隊會保留經驗，重玩同一關不重複計分。</p>
        <p>可以單獨同行，也能和另一位守護者或一位三心好友合體。3 點學會把線索送回好友，8 點開啟進階模式。隨時可以回「雙人合體」換回兩位原夥伴。</p>
      </details>`);
  }
  function auraShelf(log,g){
    const choices=Object.keys(log.twins||{}).filter(k=>log.twins[k].gate?.step===4&&auraName(id,k));
    if(!choices.length)return '';
    return '<details class="keeperRules"><summary>星願進化造型 · '+choices.length+' / 10</summary><div class="auraShelf">'+
      [''].concat(choices).map(k=>'<button data-aura-choice="'+k+'" aria-pressed="'+(k===g.aura)+'">'+
        (k?evolved(id,k,source):keeperFace(id,3,source))+(k?auraName(id,k):'原本造型')+'</button>').join('')+'</div></details>';
  }
  function pairMenu(){
    return `<div class="keeperPair">${ally?cameo(team[ally].art):keeperFace(id,1,source)}
      <div><small>${ally?'合體 · '+pactName(ally,id):'單獨使用專屬技能'}</small>
      <select id="guardPartner" aria-label="選擇守護者搭檔">
        <option value="0" ${ally===0?'selected':''}>只帶守護者</option>
        ${team.slice(1).map(p=>`<option value="${p.n}" ${ally===p.n?'selected':''}>${p.name}${unlocked(getLog(),p.n)?'':' · 試玩'}</option>`).join('')}
      </select></div></div>`;
  }
  function gates(){
    display('paths','解救'+guardians[id].name,action('profile','回介紹'),`
      <p class="guardGuide">選一組默契滿 10 點的搭檔通關。不同路線會遇到同一位守護者，第一次收服時的顏色和徽記會一直保留。</p>
      <div class="keeperPaths">${paths(id).map(key=>{
        const v=Island.vaults[key];
        return `<button data-gate="${key}">${keeperFace(id,1,key)}<span>${clue(key)}<small>${v.name} · ${v.gift}</small></span><b>${getLog().duets[key]?.vault?.step===4?'已通關':'前往'} ›</b></button>`;
      }).join('')}</div>`);
  }
  function trial(){
    const g=preview(id,form,source);
    display('trial','技能練習場',action('profile','回介紹'),`
      <div class="keeperLab">${keeperFace(id,form,source)}<span><b>${g.name}</b><small>試玩 · 不存檔</small></span></div>
      <div class="keeperSwitch">${rank.map((label,i)=>`<button data-evo="${i+1}" aria-pressed="${form===i+1}">Lv.${i+1} ${label}</button>`).join('')}</div>
      ${pairMenu()}
      <p class="keeperBlurb">${g.info} ${form===1?'進化後能把線索傳回好友。':form===2?'可以將練習結果傳回搭檔。':'按「進階模式」試試新難度。'}</p>
      <div class="keeperQuestion">${g.sample}</div>
      <div class="mateAid"><div id="keeperPractice" class="mateTools"></div></div>
      <div class="syncTools">${action('profile','回守護者')}${action('book','換一位試試')}</div>`);
    castPact($('keeperPractice'),g,ally,g.sample);
  }
  function join(key){
    if(has(id))return panel();
    if(!update(data=>recruit(data,key)))return issue();
    sing();
    const base=guardians[id],v=variant(id,key);
    display('joined','收服成功！','<strong>新夥伴</strong>',`
      <section class="keeperStage joined" style="--ink2:${v.dark};--lit:${v.light}">
      <div class="keeperOrbit">${keeperFace(id,1,key)}</div><b>${base.name}</b><small>專屬技能 · ${base.skill}</small></section>
      <p class="keeperQuote">「${base.line}」</p>
      ${action('profile','挑選搭檔，一起出發 ›','keeperMain')}
      <div class="syncTools">${action('trial','試玩守護者技能')}</div>`);
  }
  function depart(n){
    sheet.close();
    if(n){$('atlas').scrollIntoView({block:'nearest'});sail(n)}
    else if($('atlas').hidden)location.hash='world';
    else $('atlas').scrollIntoView({block:'nearest'});
  }
  body.onchange=e=>{
    if(e.target.id!=='guardPartner')return;
    ally=+e.target.value;
    if(screen==='trial')trial();else panel();
    $('guardPartner').focus();
  };
  body.onclick=e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;
    const {keeper:cmd,guardian,gate,evo}=b.dataset;
    if('auraChoice' in b.dataset){
      if(b.getAttribute('aria-pressed')==='true')return;
      if(!update(log=>changeAura(log,id,b.dataset.auraChoice)))return issue();
      sing();return;
    }
    if(guardian)return open(+guardian);
    if(gate)return openVault(gate);
    if(evo){form=+evo;return trial()}
    switch(cmd){
      case 'stars':return openWish();
      case 'twins':return openTwins();
      case 'pair':return openTwins(null,id);
      case 'book':return book();
      case 'profile':return panel();
      case 'trial':form=3;return trial();
      case 'gates':return gates();
      case 'route':return openVault(source);
      case 'recruit':return join(source);
      case 'invite':
        if(!update(data=>invite(data,id,ally)))return issue();
        sing();return depart();
      case 'go':return depart(target()?.n);
      case 'friend':sheet.close();mission(ally);return;
      case 'rest':
        if(!update(data=>{
          const active=escort(data);
          if(active?.second&&(active.id===id||active.second===id))return invite(data,active.id===id?active.second:active.id);
          return active?.id===id&&choose(data,active.ally);
        }))return issue();
        sing();return depart();
    }
  };
  function render(){
    const count=guardians.slice(1).filter(p=>has(p.id)).length;
    const active=current();
    const fresh=guardians.slice(1).find(p=>!has(p.id)&&rescue(getLog(),p.id));
    $('keeperEntry').hidden=false;
    $('keeperEntry').textContent=active?.second?'守護者圖鑑 '+count+'/11 ›':active?'守護者 · '+spirit(getLog(),active.id).name+' ›':fresh?'可收服 · '+fresh.name+' ›':'守護者圖鑑 '+count+'/11 ›';
    if(!sheet.open||body.hidden)return;
    if(screen==='profile')panel();
    if(screen==='book')book();
  }
  return {open,render};
}
