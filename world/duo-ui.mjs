import {team,crew,bond,profile,unlocked,pairKey,assemble,finishDuo,displayFlag} from './partners.mjs?v=60';
import {duets} from './duets.mjs?v=60';
import {relay,fuse} from './aid.mjs?v=60';
import {cameo} from './seascape.mjs?v=55';
const $=id=>document.getElementById(id);
const portrait=n=>cameo(team[n].art);
const sound=()=>window.dispatchEvent(new Event('gimmy-chime'));
const dyes=['','#1561ad','#91429b','#217d78','#563fa8','#458321','#5147c2','#b15b14','#b03c52','#146591','#853a72','#137795'];
const colors=ids=>`--dye:${dyes[ids[0]]};--edge2:${dyes[ids[1]]}`;
const names=ids=>ids.map(id=>team[id].name).join(' × ');
const number=t=>String(t.number).padStart(2,'0');
function pennant(t){
  return `<span class="pennant" style="${colors(t.ids)}" aria-hidden="true"><span>${t.ids.map(portrait).join('')}<b>✦</b></span></span>`;
}
const status=(log,t)=>log.duets[t.key]?.step||0;
const prize=(log,t)=>`<button class="flagWear" data-flag="${t.key}">${log.pennant===t.key?'收起星旗':'掛在地圖和小屋'}</button>`;
export function createDuos({sheet,update,mission,sail,switchTo,openBond}){
  const body=$('duoBody');
  let log,picks,seat=1,screen,run,filter=0,owned=false;
  const paired=()=>pairKey(crew(log));
  const suggested=()=>{
    const available=team.slice(1).map(t=>t.n).filter(id=>unlocked(log,id));
    return [...new Set([...crew(log),...available,1,2])].slice(0,2);
  };
  function show(html,focus=false){
    body.innerHTML=html+'<p class="duoError" role="alert"></p>';
    sheet.scrollTop=0;
    if(focus)body.querySelector('h2')?.focus({preventScroll:true});
  }
  function issue(){
    const warning=body.querySelector('.duoError');
    warning.textContent='隊伍或進度有變動，或是這次沒有存好。請重新開啟手冊再試一次。';
    warning.scrollIntoView({block:'nearest'});
  }
  function stage(t,slots=false){
    const ids=slots?picks:t.ids;
    return `<div class="duoSky" style="${colors(ids)}"><span class="duoStars" aria-hidden="true">✦　·　✧　　 ✦　　·　✧</span>
      <div class="duoPair">${ids.map((n,i)=>{
        const tag=slots?'button':'div',p=profile(log,n);
        return `<${tag} class="duoBuddy" ${slots?'data-seat="'+i+'" aria-pressed="'+(seat===i)+'"':''}>
          ${portrait(n)}<strong>${team[n].name}</strong><small>${p?'Lv.'+p.level:'♥ '+Post.friendship(log,n)+' / 3'}${slots&&i===seat?' · 更換':''}</small></${tag}>`;
      }).join('<span class="duoPlus" aria-hidden="true">✦</span>')}</div>
      <div class="duoSkill"><strong>合體技 · ${t.skill}</strong><small>${relay(t)}</small></div></div>`;
  }
  function open(key,album=false){
    picks=duets.get(key)?.ids.slice()||suggested();
    seat=unlocked(log,picks[0])?1:0;
    if(album){filter=0;owned=false;collection()}
    else setup();
  }
  function setup(focus=false){
    screen='pair';run=null;
    const key=pairKey(picks),t=duets.get(key),step=status(log,t),current=key===paired();
    const stats=bond(log,key);
    const locked=picks.filter(n=>!unlocked(log,n));
    const action=locked.length?'先試玩合體故事':!current?'兩位一起出發':step===0?'一起登島找故事 ›':step===1?'開啟合體故事 ›':'重溫合體故事 ›';
    const tip=locked.length?'各集滿三顆心就能正式組隊。試玩不會存進度。':!current?'組隊後，兩位夥伴都能獲得任務經驗。':
      step===0?'一起登上任一故事島，或完成一項新任務。':step===1?'線索找到了！解開謎題就能拿到限定星旗。':'星旗已收藏。重玩不會重複領獎。';
    show(`<div class="duoCaption"><h2 tabindex="-1">${t.title}</h2><span>${current?'同行中':'故事 '+number(t)}</span></div>
      ${stage(t,true)}
      <button class="bondStrip" data-harmony="${key}">♥ 默契 Lv.${stats?.level||1} · ${stats?.total||0} 點 <span>${stats?.won?'限定造型':stats?.ready?'開啟續篇':'看續篇與造型'} ›</span></button>
      <div class="duoHint">${tip}</div>
      <button class="duoMain" id="duoGo">${action}</button>
      <div class="duoActions">
        ${locked.map(n=>`<button data-bond="${n}">找${team[n].name}集心 ›</button>`).join('')}
        ${!locked.length&&(!current||!step)?'<button data-demo>先試玩故事</button>':''}
        ${current?'<button data-solo>只帶'+team[picks[0]].name+'</button>':''}
        ${step===2&&!current?'<button data-revisit>重溫故事</button>':''}
        ${step===2?prize(log,t):''}
      </div>
      <h3>替換${seat?'第二':'第一'}位夥伴 <small>點上方角色切換位置</small></h3>
      <div class="duoRoster">${team.slice(1).map(({n,name})=>{
        const i=picks.indexOf(n);
        return `<button data-crew="${n}" aria-pressed="${i!==-1}">${portrait(n)}<b>${name}</b>
          <small>${i!==-1?'第 '+(i+1)+' 位':unlocked(log,n)?'可邀請':'♥ '+Post.friendship(log,n)+'/3'}</small></button>`;
      }).join('')}</div>`,focus);
  }
  function collection(){
    screen='album';run=null;
    const rows=[...duets.values()].filter(t=>(!filter||t.ids.includes(filter))&&(!owned||status(log,t)===2));
    show(`<div class="duoCaption"><h2 tabindex="-1">雙星旗幟收藏</h2><span>${$('flagCount').textContent}</span></div>
      <p>點一面星旗查看故事。收集後，可以掛在冒險地圖和小屋。</p>
      <div class="duoFilters"><select id="duoFilter" aria-label="依夥伴篩選星旗"><option value="0">全部夥伴</option>
      ${team.slice(1).map(t=>`<option value="${t.n}" ${filter===t.n?'selected':''}>${t.name}</option>`).join('')}</select>
      <button data-owned aria-pressed="${owned}">${owned?'✓ ':''}只看已收藏</button></div>
      <div class="flagShelf">${rows.map(t=>{
        const step=status(log,t);
        return `<button class="flagTile" data-tale="${t.key}" data-step="${step}">
          ${step===2?pennant(t):'<span class="flagShadow">'+number(t)+'</span>'}
          <b>${t.skill}</b><small>${names(t.ids)}</small>
          <em>${log.pennant===t.key?'展示中':step===2?'已收藏':step===1?'故事已開啟':'查看組合'}</em></button>`;
      }).join('')}</div>
      ${!rows.length?'<p>還沒有這組星旗。按「只看已收藏」切回全部，挑一組開始吧！</p>':''}`);
  }
  function story(demo){
    const t=duets.get(pairKey(picks));
    screen='intro';run={demo,t,selection:log.partner,replay:status(log,t)===2};
    show(`<div class="duoCaption"><h2 tabindex="-1">${t.title}</h2><span>${demo?'試玩 · 不存檔':run.replay?'重溫故事':'雙星任務'}</span></div>
      ${stage(t)}
      <p class="duoText">${t.intro}</p>
      <button id="castDuo" class="duoMain">✦ 發動合體 · ${t.skill}</button>
      <div class="duoActions"><button data-team>回到組隊</button></div>`,true);
  }
  function cast(){
    const {t,demo}=run;
    screen='play';sound();
    show(`<div class="duoCaption"><h2 tabindex="-1">${t.title}</h2><span>${demo?'試玩 · 不存檔':'雙星任務'}</span></div>
      <p class="duoText">${t.intro}</p><p class="duoQuestion">${t.ask}</p>
      <div class="duoAnswers">${t.choices.map((choice,i)=>`<button data-pair-answer="${i}">${choice}</button>`).join('')}</div>
      <div id="duoResponse" role="status">選一個答案，或用下面的合體技能找線索。</div>
      <div id="duoPower"></div><div class="duoActions"><button data-team>回到組隊</button></div>`,true);
    fuse($('duoPower'),t,t.ask,demo?1:bond(log,t.key)?.level);
  }
  function answer(btn){
    const {t,demo,replay,selection}=run;
    if(t.choices[+btn.dataset.pairAnswer]!==t.answer){
      btn.disabled=true;
      $('duoResponse').textContent='再想想。'+t.hint;
      return;
    }
    if(!demo&&!replay){
      const saved=update(record=>finishDuo(record,selection,t.key));
      if(!saved)return issue();
    }
    screen='end';sound();
    show(`<div class="duoCaption"><h2 tabindex="-1">${demo?'試玩成功！':replay?'故事重溫完成':'得到限定星旗！'}</h2><span>故事 ${number(t)}</span></div>
      <div class="duoTreasure" style="${colors(t.ids)}">${pennant(t)}<strong>${t.skill}星旗</strong><small>${names(t.ids)}</small></div>
      <p class="duoText">答對了，答案是「${t.answer}」！${t.ending}</p>
      ${demo?'<p>試玩不存檔。正式組隊、一起登島再解謎，就能帶回星旗。</p>':prize(log,t)}
      <button class="bondStrip" data-harmony="${t.key}">♥ 查看搭檔默契與續篇 ›</button>
      <div class="duoActions"><button data-team>回到組隊</button><button data-gallery>查看星旗收藏</button></div>`,true);
  }
  function change(ids){
    if(!update(record=>assemble(record,ids)))return issue();
    sound();
    if(ids.length===1){sheet.close();return}
    // Keep the new pair visible while the home screen reads its activity log.
    $('duoGo').disabled=true;
    $('duoGo').textContent='準備出發…';
  }
  body.onchange=e=>{if(e.target.id==='duoFilter'){filter=+e.target.value;collection();$('duoFilter').focus()}};
  body.onclick=e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;
    const d=b.dataset;
    if(d.harmony)return openBond(d.harmony);
    if('seat' in d){seat=+d.seat;setup();body.querySelector('[data-seat="'+seat+'"]').focus({preventScroll:true})}
    if('crew' in d){
      const n=+d.crew,index=picks.indexOf(n);
      if(index===-1){picks[seat]=n;seat=1-seat}
      else seat=1-index;
      setup(true);
    }
    if(d.bond){sheet.close();mission(+d.bond)}
    if('owned' in d){owned=!owned;collection()}
    if(d.tale){
      picks=duets.get(d.tale).ids.slice();seat=1;
      switchTo('pair');setup(true);
    }
    if('revisit' in d)return story(false);
    if('team' in d){switchTo('pair');setup(true)}
    if('gallery' in d){switchTo('album');collection()}
    if('solo' in d)return change([picks[0]]);
    if(b.id==='duoGo'){
      const key=pairKey(picks);
      if(picks.some(n=>!unlocked(log,n)))return story(true);
      if(paired()!==key)return change(picks);
      if(!log.duets[key]){
        sheet.close();$('atlas').scrollIntoView({block:'nearest'});sail(picks[0]);return;
      }
      story(false);
    }
    if('demo' in d)story(true);
    if(b.id==='castDuo'&&screen==='intro')cast();
    if('pairAnswer' in d&&screen==='play')answer(b);
    if(d.flag){
      const key=log.pennant===d.flag?'':d.flag;
      if(!update(record=>displayFlag(record,key)))return issue();
      log.pennant=key;
      b.textContent=key?'已掛上！點我收起':'已收起 · 再掛上';
      sound();
    }
  };
  function render(record){
    const old=log;log=record;
    $('flagCount').textContent=Object.values(log.duets).filter(s=>s.step===2).length+'/55';
    const flag=duets.get(log.pennant);
    for(const id of ['atlasFlag','roomFlag']){
      const el=$(id);el.hidden=!flag;
      el.innerHTML=flag?pennant(flag):'';
      el.setAttribute('aria-label',flag?flag.skill+'星旗':'星旗');
    }
    if(!sheet.open||body.hidden||!old)return;
    const changed=old.partner!==log.partner||JSON.stringify(old.friends)!==JSON.stringify(log.friends)||
      JSON.stringify(old.outings)!==JSON.stringify(log.outings)||
      JSON.stringify(old.duets)!==JSON.stringify(log.duets)||old.pennant!==log.pennant;
    if(!changed)return;
    if(screen==='pair')setup();
    if(screen==='album')collection();
  }
  return {open,render,current:()=>pairKey(picks)};
}
