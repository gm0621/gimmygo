import {wishkeepers,previewWish,wishLevels,wishSpell,starForm,novaForm} from './wishkeepers.mjs?v=68';
import {guardians,realmOf,validGuardian} from './guardians.mjs?v=68';
import {cosmicCrew,followCosmic,changeStar,adopted,adopt,released,wishProfile,wishCrew,befriend,spirit,recruited,choose,invite,gateStep} from './partners.mjs?v=68';
import {portrait,preview} from './guard-art.mjs?v=68';
import {castWish} from './wish-skill.mjs?v=68';
import {gates} from './gate-stories.mjs?v=68';

const $=id=>document.getElementById(id);
const sound=()=>window.dispatchEvent(new Event('gimmy-chime'));
const button=(cmd,label,style='')=>`<button data-dream="${cmd}" class="${style}">${label}</button>`;
const primary=(cmd,text)=>button(cmd,text,'keeperMain');
const options=wishkeepers.slice(1);
const roads=id=>[...gates.values()].filter(g=>g.zone===id-1);
const hues=v=>'--ink2:'+v.dark+';--lit:'+v.light;
const effects=['','排除一張干擾卡','保留兩張候選卡','逐步引路、雙線索連擊'];
const stages=['初遇','覺醒','星冕'];

export function wishBook({getLog,homes,update,sheet,sail,openGate,openKeeper,openWish,openStars,openCosmic}){
  const body=$('wishBody'),entry=$('wishEntry');
  let wish,base,key,level,mate,screen;
  const current=()=>wishCrew(getLog());
  const known=n=>adopted(getLog(),n);
  const aboard=n=>current()?.wish===n||current()?.second===n||cosmicCrew(getLog())?.wish===n;
  const here=()=>aboard(wish);
  const dest=()=>homes.findIndex((_,i)=>i>0&&!getLog().outings['isle-w'+wish+'-'+i]);
  const face=form=>portrait(previewWish(wish,form,key));
  const helper=()=>mate?spirit(getLog(),mate)||preview(mate,3):null;
  function display(page,title,link,content){
    screen=page;body.dataset.view=page;
    body.innerHTML=`<div class="syncHeading"><h2 tabindex="-1">${title}</h2>${link}</div>
      ${content}<p class="keeperError" role="alert"></p>`;
    sheet.scrollTop=0;
    if(sheet.open)body.querySelector('h2').focus({preventScroll:true});
  }
  function issue(){
    const msg=body.querySelector('.keeperError');
    msg.innerHTML='進度有變動或未存好，請重新查看。'+button('book','回圖鑑');
    msg.scrollIntoView({block:'nearest'});
  }
  function gallery(){
    const log=getLog(),count=options.filter(p=>known(p.wish)).length;
    display('book','星願守護者',`<strong>收服 ${count} / 11</strong>`,`
      ${button('stars','✦ 雙星願守護者 · 組隊看故事 ›','dreamShortcut')}
      <p class="guardGuide">解救星願副本的隱藏 Boss，牠就能跟你同行。先挑一位試試合體技吧！</p>
      <div class="guardianRoster">${options.map(p=>{
        const n=p.wish,me=wishProfile(log,n),saved=me?.source||released(log,n),source=saved||roads(n)[0].key;
        const status=me?(aboard(n)?'同行中':'已收服')+' · Lv.'+me.level:saved?'♥ 可以收服':'試玩合體 ›';
        return `<button data-dream-id="${n}" class="${saved?'friend':''}" style="${hues(Island.gates[source])}">
          <span>${portrait(me||previewWish(n,1,source))}</span>
          <b>${p.name}</b><small>${p.skill}</small><em>${status}</em></button>`;
      }).join('')}</div>
      <div class="syncTools">${button('gates','星願副本圖鑑')+button('old','原守護者圖鑑')}</div>`);
  }
  function open(n,source,trialMate){
    if(!validGuardian(n))return gallery();
    wish=n;base=wishkeepers[n];
    const log=getLog(),me=wishProfile(log,wish),paths=roads(n);
    const cleared=released(log,wish);
    key=me?.source||(realmOf(source)===n&&gateStep(log,source)===4?source:cleared)||
      (realmOf(source)===n?source:paths.find(g=>gateStep(log,g.key)>=0)?.key||paths[0].key);
    level=me?.level||1;
    mate=current()?.wish===wish&&!current().second?current().guard:gates.get(key).ids[0];
    if(validGuardian(trialMate)){level=3;mate=trialMate;return trial()}
    profile();
  }
  function select(){
    const guard=helper();
    return `<div class="keeperPair">${guard?portrait(guard):face(level)}
      <div><small>${mate?'星願合體 · '+wishSpell(wish,mate):'單獨同行 · '+base.skill}</small>
      <select id="wishPartner" aria-label="選擇原守護者搭檔">
        <option value="0" ${!mate?'selected':''}>只帶星願守護者</option>
        ${guardians.slice(1).map(p=>`<option value="${p.id}" ${mate===p.id?'selected':''}>${p.name}${recruited(getLog(),p.id)?' ♥':' · 試玩'}</option>`).join('')}
      </select></div></div>`;
  }
  function profile(){
    const log=getLog(),me=wishProfile(log,wish),saved=released(log,wish);
    const now=current()?.wish===wish&&!current().second&&current().guard===mate,ready=!mate||recruited(log,mate);
    const destId=dest(),form=me?.level||1;
    const progress=me?me.goal?'再 '+(me.goal-me.xp)+' 經驗進化成「'+me.forms[form]+'」':'星冕滿級 · 合體技最強形態':
      saved?'你解開了我的心結！我可以跟你一起走嗎？':'正式通關下方任一條解救路線，就能收服我。';
    const go=!me?saved?primary('adopt','♥ 收服'+base.name):primary('try','試玩進化與合體技 ›'):
      !ready?primary('try','試玩這組合體技 ›'):now?primary('go',destId>0?'一起去'+homes[destId][0]+'　經驗 +1 ›':'一起回世界地圖 ›'):
      primary('join',mate?'和'+guardians[mate].name+'一起出發 ›':'帶'+me.name+'出發 ›');
    display('profile',base.name,button('book','星願圖鑑 ›'),`
      <section class="keeperStage" style="${hues(Island.gates[key])}">
        <span class="keeperTag">${here()?'同行中':me?'已收服':saved?'已解救':'等你解救'}</span>
        <div class="keeperOrbit">${me?portrait(me):face(form)}</div><b>Lv.${form}　${me?.name||base.name}</b>
        ${me?`<div class="keeperGauge"><i style="width:${me.percent}%"></i></div><small>${me.xp}${me.goal?' / '+me.goal:''} 經驗　·　到過 ${me.islands} / 11 島</small>`:
          `<small>《${gates.get(key).title}》</small>`}
      </section>
      <div class="keeperHint">${progress}</div>
      <div class="keeperSteps">${base.forms.map((name,i)=>`<button data-form-pick="${i+1}" class="${form===i+1?'lit':''}">
        ${face(i+1)}<b>${name}</b><small>${wishLevels[i]} 點 · ${stages[i]}</small></button>`).join('')}</div>
      ${me?wardrobe(log,me):''}
      <p class="keeperBlurb"><b>${base.skill}</b>　${base.info}</p>
      ${cosmicCrew(log)?.wish===wish?button('sky','查看同行的星河守護者 ›','dreamShortcut'):''}
      ${button('pair',here()&&current()?.second?'查看雙星默契與故事 ›':'和另一位星願守護者組隊 ›','dreamShortcut')}
      ${me?select():''}
      ${go}
      <div class="syncTools">
        ${me&&!ready?button('other','去找'+guardians[mate].name):me||saved?button('try','試玩技能'):button('gate','去解救牠')}
        ${here()?button('rest','讓牠休息'):''}
        ${button('routes','五條解救路線')}</div>
      <details class="keeperRules"><summary>成長與合體說明</summary>
        <p>初訪一座島、完成每日小遊戲各 +1，今日冒險和每日來信每關 +2，各季週末 Boss 首勝 +6。換隊會保留經驗，同一任務不重複計分。</p>
        <p>可單獨同行，也能和另一位星願守護者組隊。搭配原守護者時，Lv.1 排除一張干擾卡，Lv.2 縮小到兩張，Lv.3 逐步引路，還能用兩條線索接力。雙星願守護者的合體技則看兩位的默契度。</p>
      </details>`);
  }
  function wardrobe(log,me){
    const looks=[];
    for(const [k,s] of Object.entries(log.starPairs||{})){
      if(!k.split('-').includes(String(wish)))continue;
      if(s.step)looks.push(k);
      if(s.galaxy?.step===4)looks.push('nova-'+k);
    }
    if(!looks.length)return '';
    const tiles=['',...looks].map(code=>{
      const nova=code.startsWith('nova-');
      const other=code?code.replace(/^nova-/,'').split('-').map(Number).find(id=>id!==wish):0;
      const label=nova?'星河 · '+novaForm(wish,other):other?starForm(wish,other):'成長造型';
      return `<button data-star-look="${code}" aria-pressed="${(log.starLooks?.[wish]||'')===code}">
        ${portrait({...me,starMate:other,nova})}${label}</button>`;
    });
    return `<details class="keeperRules"><summary>雙星與星河進化 · ${looks.length} / 20</summary>
      <div class="auraShelf">${tiles.join('')}</div></details>`;
  }
  function routes(){
    display('routes','解救'+base.name,button('profile','回介紹'),`
      <p class="guardGuide">讓以下任一組原守護者累積 8 點默契，正式通關星願副本。首次收服的徽記和經驗會一直保留。</p>
      <div class="keeperPaths">${roads(wish).map(g=>{
        const step=gateStep(getLog(),g.key);
        return `<button data-dream-gate="${g.key}">${portrait(previewWish(wish,1,g.key))}
          <span>${g.title}<small>${g.ids.map(id=>guardians[id].name).join(' × ')}</small></span>
          <b>${step===4?'已通關':step<0?'試玩':'第 '+(step+1)+' 關'} ›</b></button>`;
      }).join('')}</div>`);
  }
  function trial(){
    const p=previewWish(wish,level,key);
    display('trial','星願練習場',button('profile','回介紹'),`
      <div class="dreamTrial" style="${hues(Island.gates[key])}">${portrait(p)}<div>
        <small>試玩 · 不存檔</small><b>${p.name}</b><span>${p.skill}</span></div></div>
      <div class="keeperSwitch">${stages.map((s,i)=>`<button data-form-pick="${i+1}" aria-pressed="${level===i+1}">Lv.${i+1} ${s}</button>`).join('')}</div>
      ${select()}
      <div class="keeperHint">${mate?'合體效果 · '+effects[level]:'選一位原守護者，試試星願合體。'}</div>
      <div class="mateAid"><div id="dreamPractice" class="mateTools"></div></div>
      <div class="syncTools">${button('profile','回介紹')+button('book','換一位試試')}</div>`);
    castWish($('dreamPractice'),p,helper(),p.sample,{challenge:host=>challenge(host,p.wish)});
  }
  function joined(){
    display('joined','收服成功！','<strong>星願守護者</strong>',`
      <section class="keeperStage joined" style="${hues(Island.gates[key])}">
        <div class="keeperOrbit">${face(1)}</div><b>${base.name}</b><small>專屬技能 · ${base.skill}</small></section>
      <p class="keeperQuote">「${base.line}」</p>
      ${primary('profile','挑選搭檔，一起出發 ›')}
      <div class="syncTools">${button('gate','回副本看獎勵')+button('try','試玩合體技')}</div>`);
  }
  function leave(island){
    sheet.close();
    if(island>0){$('atlas').scrollIntoView({block:'nearest'});sail(island)}
    else if($('atlas').hidden)location.hash='world';
    else $('atlas').scrollIntoView({block:'nearest'});
  }
  body.onchange=e=>{
    if(e.target.id!=='wishPartner')return;
    mate=+e.target.value;
    if(screen==='trial')trial();else profile();
    $('wishPartner').focus({preventScroll:true});
  };
  body.onclick=e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled)return;
    const d=b.dataset;
    if('starLook' in d){
      if(b.getAttribute('aria-pressed')==='true')return;
      if(!update(log=>changeStar(log,wish,d.starLook)))return issue();
      sound();return;
    }
    if(d.dreamId)return open(+d.dreamId);
    if(d.formPick){level=+d.formPick;return trial()}
    if(d.dreamGate)return openGate(d.dreamGate);
    switch(d.dream){
      case 'sky':return openCosmic(cosmicCrew(getLog())?.cosmic);
      case 'pair':return openStars(null,wish);
      case 'stars':return openStars();
      case 'profile':return open(wish,key);
      case 'book':return gallery();
      case 'try':level=3;return trial();
      case 'routes':return routes();
      case 'gate':return openGate(key);
      case 'gates':return openGate('book');
      case 'old':return openKeeper();
      case 'other':return openKeeper(mate);
      case 'adopt':
        if(!update(data=>adopt(data,key)))return issue();
        sound();return joined();
      case 'join':
        if(!update(data=>befriend(data,wish,mate)))return issue();
        sound();return leave();
      case 'go':return leave(dest());
      case 'rest':
        if(!update(data=>{
          const sky=cosmicCrew(data);
          if(sky?.wish===wish)return followCosmic(data,sky.cosmic);
          const team=wishCrew(data);
          if(team?.second&&(team.wish===wish||team.second===wish))
            return befriend(data,team.wish===wish?team.second:team.wish);
          return team?.wish===wish&&(team.guard?invite(data,team.guard):choose(data,0));
        }))return issue();
        return leave();
    }
  };
  const waiting=()=>options.find(p=>!known(p.wish)&&released(getLog(),p.wish));
  entry.onclick=()=>openWish(waiting()?.wish||current()?.wish);
  function render(){
    const fresh=waiting(),member=wishProfile(getLog());
    entry.hidden=false;
    entry.textContent=fresh?'♥ 收服星願守護者 · '+fresh.name+' ›':
      member?'✦ 星願守護者 · '+member.name+' Lv.'+member.level+' ›':
      '✦ 星願守護者　'+options.filter(p=>known(p.wish)).length+' / 11　·　試玩合體技 ›';
    if(!sheet.open||body.hidden)return;
    if(screen==='profile')profile();
    if(screen==='book')gallery();
    if(screen==='routes')routes();
  }
  return {open,render};
}

// A second question lets a guest try the same one-distractor assist as a
// real mail or Boss question. It never calls the learning or reward APIs.
const challenges=[null,
  ['I see a blue star. 星星是什麼顏色？',['藍色','黃色','紫色'],0,'blue 是藍色。'],
  ['火車依序停在 5、10、15 號站，下一站呢？',['16','20','25'],1,'每次前進 5 站，15 ＋ 5 ＝ 20。'],
  ['盒子還缺 4 顆才滿 10 顆，裡面有幾顆？',['14','4','6'],2,'6 ＋ 4 正好是 10。'],
  ['信封上寫著 MAP，對應哪個小寫單字？',['map','mat','nap'],0,'M、A、P 的小寫是 m、a、p。'],
  ['冰盤分成 6 等份，吃掉 2 份，還剩整盤的幾分之幾？',['2/6','4/6','6/6'],1,'剩 4 份，每份是整盤的六分之一。'],
  ['羽毛由大到小排好，哪個數字在中間？ 18、9、12',['9','18','12'],2,'18 大於 12，12 大於 9。'],
  ['11:50 出發，過 25 分鐘抵達。幾點到站？',['12:05','12:15','12:25'],1,'先走 10 分鐘到 12 點，再走 15 分鐘。'],
  ['每排有 4 顆種子，3 排共有幾顆？',['12','7','16'],0,'4 ＋ 4 ＋ 4 ＝ 12。'],
  ['哪一個字母能把 n＿ght 補成「夜晚」？',['a','e','i'],2,'night 是夜晚，第二個字母是 i。'],
  ['先往上飛，再往左飛。哪一組指令正確？',['up, left','left, up','up, right'],0,'up 是往上，left 是往左。'],
  ['咚、嗒、叮、咚、嗒、叮、咚，下一拍呢？',['叮','嗒','咚'],1,'每三拍重複一次，咚的下一拍是嗒。']
];
function challenge(host,id){
  const [line,choices,correct,why]=challenges[id];
  const away=(correct+1+(id%2))%choices.length;
  host.innerHTML=`<div class="keeperTool dreamExam">
    <b>✦ 星願爆發！排除一項，換你選。</b>
    <div class="keeperField">${line}</div>
    <div class="keeperKeys">${choices.map((x,i)=>`<button type="button" ${i===away?'disabled class="echoMiss"':''}>${x}</button>`).join('')}</div>
    <output aria-live="polite"></output>
  </div>`;
  const buttons=[...host.querySelectorAll('button')];
  buttons.forEach((b,i)=>b.onclick=()=>{
    const reply=host.querySelector('output');
    if(i!==correct){
      reply.textContent='差一點！'+why+' 再點一次。';
      reply.scrollIntoView({block:'nearest'});return;
    }
    for(const choice of buttons)choice.disabled=true;
    b.setAttribute('aria-pressed','true');
    reply.textContent='★ 合體挑戰成功！'+why;
    reply.className='dreamSuccess';
    reply.scrollIntoView({block:'nearest'});
    sound();
  });
}
