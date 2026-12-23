import {cosmos,cosmicPreview,cosmicSpell,cosmicStages} from './cosmos.mjs?v=68';
import {validGuardian,realmOf} from './guardians.mjs?v=68';
import {galaxies} from './galaxy-stories.mjs?v=68';
import {wishkeepers,previewWish} from './wishkeepers.mjs?v=68';
import {galaxyStep,adopted,wishProfile,tamed,rescuedCosmic,tame,cosmicCrew,cosmicProfile,followCosmic,befriend,choose} from './partners.mjs?v=68';
import {portrait} from './guard-art.mjs?v=68';
import {castCosmic,castWish} from './wish-skill.mjs?v=68';

const $=id=>document.getElementById(id);
const btn=(act,text,cls='')=>`<button data-sky="${act}" class="${cls}">${text}</button>`;
const main=(act,text)=>btn(act,text,'keeperMain');
const roster=cosmos.slice(1);
const roads=n=>[...galaxies.values()].filter(t=>t.zone===n-1);
const colors=v=>'--ink2:'+v.dark+';--lit:'+v.light;
const chime=()=>window.dispatchEvent(new Event('gimmy-chime'));
const strength=['','縮小到兩張候選卡，接力點亮星橋。','金框逐步引路，還能把第一道線索傳給搭檔。','金框引路、傳遞線索，再連起兩組答案發動超新星。'];
const sourceFor=n=>Object.keys(Island.gates).find(k=>Island.gates[k].zone===n-1);

export function cosmicBook({sheet,getLog,update,homes,sail,openGalaxy,openWish}){
  const body=$('cosmicBody'),entry=$('cosmicEntry');
  let id,key,base,mate,page,rank;
  const current=()=>cosmicCrew(getLog());
  const waiting=()=>roster.find(p=>!tamed(getLog(),p.cosmic)&&rescuedCosmic(getLog(),p.cosmic));
  const face=level=>portrait(cosmicPreview(id,level,key));
  const here=()=>current()?.cosmic===id;
  const next=()=>homes.findIndex((_,n)=>n>0&&!getLog().outings['isle-c'+id+'-'+n]);
  const ally=()=>mate&&(wishProfile(getLog(),mate)||previewWish(mate,3,sourceFor(mate)));
  function show(view,title,link,content){
    page=view;body.dataset.view=view;
    body.innerHTML=`<div class="syncHeading"><h2 tabindex="-1">${title}</h2>${link}</div>${content}
      <p class="keeperError" role="alert"></p>`;
    sheet.scrollTop=0;
    if(sheet.open)body.querySelector('h2').focus({preventScroll:true});
  }
  function issue(){
    const out=body.querySelector('.keeperError');
    out.innerHTML='隊伍或進度已改變，這次沒有存好。'+btn('book','重新查看');
    out.scrollIntoView({block:'nearest'});
  }
  function open(n,route,trialMate,recruit=false){
    if(!validGuardian(n))return gallery();
    id=n;base=cosmos[id];
    const log=getLog(),me=cosmicProfile(log,id);
    const cleared=rescuedCosmic(log,id),valid=realmOf(route)===id;
    key=me?.source||(valid&&galaxyStep(log,route)===4?route:cleared)||
      (valid?route:roads(id).find(g=>galaxyStep(log,g.key)>=0)?.key||roads(id)[0].key);
    mate=here()?current().wish:galaxies.get(key).ids[0];
    rank=me?.level||1;
    if(recruit&&!me&&valid&&route===key&&cleared)return collect();
    if(validGuardian(trialMate)){rank=3;mate=trialMate;return lab()}
    profile();
  }
  function gallery(){
    const log=getLog();
    show('book','星河守護者',`<strong>收服 ${roster.filter(p=>tamed(log,p.cosmic)).length} / 11</strong>`,`
      <div class="cosmicWelcome"><div>${portrait(cosmicPreview(1,3,'1-2'))}${portrait(previewWish(1,3,'1-2'))}</div>
        <b>星河 × 星願</b><small>兩位夥伴接力，連起星星發動超新星！</small>
        ${btn('sample','試放合體技 ›')}</div>
      <p>正式解救 Boss 就能收服。先選一位，試試牠的三種進化吧！</p>
      <div class="guardianRoster">${roster.map(p=>{
        const n=p.cosmic,member=cosmicProfile(log,n),k=member?.source||rescuedCosmic(log,n);
        const src=k||roads(n)[0].key;
        return `<button data-space-id="${n}" class="${k?'friend':''}" style="${colors(Island.galaxies[src])}">
          <span>${portrait(member||cosmicPreview(n,1,src))}</span><b>${p.name}</b><small>${p.skill}</small>
          <em>${member?(current()?.cosmic===n?'同行中':'已收服')+' Lv.'+member.level:k?'♥ 可以收服':'試玩技能 ›'}</em></button>`;
      }).join('')}</div>
      <div class="syncTools">${btn('routes','星河航線圖')+btn('wishes','星願守護者')}</div>`);
  }
  function chooseMate(){
    return `<div class="keeperPair cosmicPick">${mate?portrait(ally()):face(rank)}
      <div><small>${mate?'合體技 · '+cosmicSpell(id,mate):'單獨同行 · '+base.skill}</small>
      <select id="cosmicPick" aria-label="星願守護者搭檔">
        <option value="0" ${mate?'':'selected'}>只帶星河守護者</option>
        ${wishkeepers.slice(1).map(p=>`<option value="${p.wish}" ${mate===p.wish?'selected':''}>${p.name}${adopted(getLog(),p.wish)?' ♥':' · 試玩'}</option>`).join('')}
      </select></div></div>`;
  }
  function profile(){
    const log=getLog(),me=cosmicProfile(log,id),rescued=rescuedCosmic(log,id);
    const level=me?.level||1,ready=!mate||adopted(log,mate),same=here()&&current().wish===mate,dest=next();
    const hint=me?me.goal?'再 '+(me.goal-me.xp)+' 點進化成「'+base.forms[level]+'」':'已戴上星冠 · 超新星已開放':
      rescued?'你找到我了！願意帶我去看看其他島嗎？':'正式通關下方任一條航線，就能邀請牠加入。';
    const call=!me?rescued?main('tame','♥ 收服'+base.name):main('try','試玩進化與合體技 ›'):
      !ready?main('try','先試玩這組合體技 ›'):!same?main('join',mate?'和'+wishkeepers[mate].name+'一起出發 ›':'帶'+me.name+'出發 ›'):
      main('go',dest>0?'一起去'+homes[dest][0]+'　經驗 +1 ›':'一起回世界地圖 ›');
    show('profile',base.name,btn('book','星河圖鑑 ›'),`
      <section class="keeperStage" style="${colors(Island.galaxies[key])}">
        <span class="keeperTag">${here()?'同行中':me?'已收服':rescued?'已解救':'等待解救'}</span>
        <div class="keeperOrbit">${face(level)}</div><b>Lv.${level}　${me?.name||base.name}</b>
        ${me?`<div class="keeperGauge"><i style="width:${me.percent}%"></i></div>
          <small>${me.xp}${me.goal?' / '+me.goal:''} 經驗　·　探索 ${me.islands} / 11 島</small>`:`<small>《${galaxies.get(key).title}》</small>`}
      </section><div class="keeperHint">${hint}</div>
      <div class="keeperSteps">${base.forms.map((name,i)=>`<button data-cosmic-level="${i+1}" class="${level===i+1?'lit':''}">
        ${face(i+1)}<b>${name}</b><small>${cosmicStages[i][0]} 點 · ${cosmicStages[i][1]}</small></button>`).join('')}</div>
      <p class="keeperBlurb"><b>${base.skill}</b>　${base.info}</p>
      ${me?chooseMate():''}${call}
      <div class="syncTools">
        ${!me&&!rescued?btn('gate','去解救牠'):me&&!ready?btn('find','找'+wishkeepers[mate].name):btn('try','試玩技能')}
        ${here()?btn('rest','讓牠休息'):''}${btn('paths','五條航線')}</div>
      <details class="keeperRules"><summary>如何進化、發動合體技？</summary>
        <p>每位守護者初訪一座島、完成每日小遊戲各 +1，今日冒險和每日來信每關 +2，各季週末 Boss 當週首勝 +6。任務只發一次經驗，換隊會保留成長。</p>
        <p>帶一位星願守護者當搭檔，在課堂、來信或 Boss 題選「星河合體」。先各完成一段練習，再依序點亮藍色和金色星星。</p>
        <p>${strength[level]}來信和 Boss 選擇題可以排除最多 ${level} 個干擾選項，至少留下兩個選項讓你作答。</p></details>`);
  }
  function collect(){
    if(!update(log=>tame(log,key))){
      if(tamed(getLog(),id))return profile();
      return issue();
    }
    chime();
    show('joined','收服成功！',btn('book','星河圖鑑'),`
      <section class="keeperStage joined" style="${colors(Island.galaxies[key])}">
        <div class="keeperOrbit">${face(1)}</div><b>Lv.1　${base.name}</b>
        <small>專屬技能 · ${base.skill}</small>
      </section>
      <p class="keeperQuote">「${base.line}」</p>
      ${main('profile','挑選星願搭檔，一起出發 ›')}
      <div class="syncTools">${btn('try','試玩合體技')+btn('gate','回副本領獎')}</div>`);
  }
  function routes(){
    show('paths','解救'+base.name,btn('profile','回介紹'),`
      <p>任選一組搭檔，累積 8 點默契並正式通關。五條路線共用同一位星河守護者，牠會記住初次收服時的徽記。</p>
      <div class="keeperPaths">${roads(id).map(t=>{
        const n=galaxyStep(getLog(),t.key);
        return `<button data-sky-route="${t.key}">${portrait(cosmicPreview(id,1,t.key))}
          <span>${t.title}<small>${t.ids.map(i=>wishkeepers[i].name).join(' × ')}</small></span>
          <b>${n===4?'已通關':n<0?'試玩':'第 '+(n+1)+' 關'} ›</b></button>`;
      }).join('')}</div>`);
  }
  function lab(){
    const sky=cosmicPreview(id,rank,key),partner=ally();
    show('lab','星河練習場',btn('profile','回介紹'),`
      <div class="dreamTrial" style="${colors(Island.galaxies[key])}">${portrait(sky)}<div><small>試玩 · 不存檔</small>
      <b>${sky.name}</b><span>${sky.skill}</span></div></div>
      <div class="keeperSwitch">${cosmicStages.map(([,s],i)=>`<button data-cosmic-level="${i+1}" aria-pressed="${rank===i+1}">Lv.${i+1} ${s}</button>`).join('')}</div>
      ${chooseMate()}
      <div class="keeperHint">${mate?strength[rank]:base.info}</div>
      <div class="mateAid"><div class="mateTools" id="cosmicPractice"></div></div>
      <div class="syncTools">${btn('book','換守護者')+btn('profile','看成長')+btn('gate','前往副本')}</div>`);
    if(partner)castCosmic($('cosmicPractice'),sky,partner,'');
    else castWish($('cosmicPractice'),sky,null,sky.sample);
  }
  function depart(n){
    sheet.close();
    if(!$('atlas').hidden)$('atlas').scrollIntoView({block:'nearest'});
    if(n>0)sail(n);
    else if($('atlas').hidden)location.hash='world';
  }
  body.onchange=e=>{
    if(e.target.id!=='cosmicPick')return;
    mate=+e.target.value;
    if(page==='lab')lab();else profile();
    $('cosmicPick').focus({preventScroll:true});
  };
  body.onclick=e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled)return;
    const d=b.dataset;
    if(d.spaceId)return open(+d.spaceId);
    if(d.cosmicLevel){rank=+d.cosmicLevel;return lab()}
    if(d.skyRoute)return openGalaxy(d.skyRoute);
    switch(d.sky){
      case 'book':return gallery();
      case 'profile':return open(id,key);
      case 'sample':return open(1,null,1);
      case 'try':rank=3;return lab();
      case 'tame':return collect();
      case 'paths':return routes();
      case 'routes':return openGalaxy('book');
      case 'gate':return openGalaxy(key);
      case 'wishes':return openWish();
      case 'find':return openWish(mate);
      case 'go':if(!here()||current().wish!==mate)return issue();return depart(next());
      case 'join':
        if(!update(log=>followCosmic(log,id,mate)))return issue();
        chime();return depart();
      case 'rest':
        if(!update(log=>{
          const team=cosmicCrew(log);
          return team?.cosmic===id&&(team.wish?befriend(log,team.wish):choose(log,0));
        }))return issue();
        return depart();
    }
  };
  function render(){
    const log=getLog(),fresh=waiting(),me=cosmicProfile(log);
    entry.hidden=false;
    entry.textContent=fresh?'♥ 收服星河守護者 · '+fresh.name+' ›':
      me?'✦ 星河守護者 · '+me.name+' Lv.'+me.level+' ›':
      '✦ 星河守護者 '+Object.keys(log.cosmos||{}).length+'/11 · 試玩合體 ›';
    if(!sheet.open||body.hidden)return;
    if(page==='book')gallery();
    if(page==='profile')profile();
    if(page==='paths')routes();
  }
  return {open,render,suggest:()=>waiting()?.cosmic||current()?.cosmic};
}
