import {wishkeepers,previewWish,starSpell,starForm,starRanks} from './wishkeepers.mjs?v=68';
import {galaxyStep,adopted,released,wishProfile,wishCrew,starKey,starBond,pairKey,linkStars,finishStar,choose,dressStars} from './partners.mjs?v=68';
import {starStories} from './star-stories.mjs?v=68';
import {chart,trace} from './star-chart.mjs?v=68';
import {portrait} from './guard-art.mjs?v=68';
import {castStarPair} from './wish-skill.mjs?v=68';

const $=id=>document.getElementById(id);
const btn=(cmd,label,cls='')=>`<button data-stars="${cmd}" class="${cls}">${label}</button>`;
const main=(cmd,label)=>btn(cmd,label,'wishMain');
const roster=wishkeepers.slice(1);
const name=id=>wishkeepers[id].name;
const chime=()=>window.dispatchEvent(new Event('gimmy-chime'));
const ping=hz=>window.dispatchEvent(new CustomEvent('gimmy-note',{detail:{hz,beat:180}}));
const sampleKey=id=>Object.keys(Island.gates).find(k=>Island.gates[k].zone===id-1);
const selectGrade=n=>Post.grades.map((g,i)=>`<option value="${i+1}" ${i+1===n?'selected':''}>${g}</option>`).join('');

export function starBook({getLog,getGrade,update,sheet,homes,sail,openWish,openGalaxy}){
  const body=$('starBody'),entry=$('starEntry');
  let ids,key,tale,v,page,run,pending,filter='all';
  const has=id=>adopted(getLog(),id);
  const member=id=>wishProfile(getLog(),id)||previewWish(id,1,sampleKey(id));
  const evolved=(n,other)=>({...member(n),nova:false,starMate:other,name:starForm(n,other)});
  const stats=()=>starBond(getLog(),key);
  const active=()=>starKey(getLog())===key;
  const skill=()=>starSpell(tale.ids);
  const owned=()=>Object.values(getLog().starPairs||{}).filter(s=>s.step===2).length;
  const next=()=>homes.findIndex((_,n)=>n>0&&!getLog().starPairs?.[key]?.islands?.[n]);
  const dressed=()=>ids.every(n=>getLog().starLooks?.[n]===key);
  const wearLabel=()=>dressed()?'兩位換回成長造型':'✦ 穿上兩款限定進化';
  function show(scene,title,link,html){
    page=scene;body.dataset.scene=scene;
    body.innerHTML=`<div class="syncHeading"><h2 tabindex="-1">${title}</h2>${link}</div>${html}
      <div class="wishError" role="alert"></div>`;
    sheet.scrollTop=0;
    if(sheet.open)body.querySelector('h2').focus({preventScroll:true});
  }
  function issue(){
    const el=body.querySelector('.wishError');
    el.innerHTML='隊伍或紀錄已改變，這次沒有存好。'+btn('back','查看隊伍');
    el.scrollIntoView({block:'nearest'});
  }
  function identify(){
    key=pairKey(ids);
    tale=starStories.get(key);v=Island.starPairs[key];
  }
  function open(code,first){
    const current=wishCrew(getLog());
    const ready=roster.map(p=>p.wish).filter(has);
    const list=[first,current?.wish,current?.second,...ready,1,2].filter(Boolean);
    ids=starStories.has(code)?starStories.get(code).ids.slice():[...new Set(list)].slice(0,2);
    if(current?.second&&(!first||first===current.second)&&(!code||code===starKey(getLog())))ids=[current.wish,current.second];
    identify();
    filter='all';pending=null;
    if(code==='book')gallery();else panel();
  }
  function scene(label,transformed=false){
    const pair=ids.map((n,i)=>transformed?evolved(n,ids[1-i]):member(n));
    const [a,b]=pair.map(p=>Island.gates[p.source]);
    return `<div class="wishSky starSky" style="--west:${a.dark};--east:${b.dark}">
      <div class="wishSpan"><span>${portrait(pair[0])}</span><i>✦</i><span>${portrait(pair[1])}</span></div>
      <b>${label}</b></div>`;
  }
  function seat(id,i){
    return `<select aria-label="第 ${i+1} 位星願守護者" data-star-seat="${i}">
      ${roster.map(p=>`<option value="${p.wish}" ${p.wish===id?'selected':''} ${p.wish===ids[1-i]?'disabled':''}>${p.name}${has(p.wish)?' ♥':''}</option>`).join('')}
    </select>`;
  }
  function gear(step){
    if(!step)return '';
    return `<div class="syncTools">${btn('wear',wearLabel())}${step===2?btn('house','家具放進小屋'):''}${btn('map','回地圖')}</div>`;
  }
  function prizes(step){
    return `<div class="gatePrizes starGifts">${ids.map((id,i)=>{
      const p=evolved(id,ids[1-i]);
      return `<div>${portrait(p)}<small>${step?'✓ 已收藏':'第一幕 · 進化'}</small>${p.name}</div>`;
    }).join('')}<div>${WorldArt.furniture(v.item)}<small>${step===2?'✓ 已收藏':'第二幕 · 家具'}</small>${v.gift}</div></div>`;
  }
  function panel(){
    run=null;
    const r=stats(),now=active(),step=r?.step||0,total=r?.total||0,canPlay=now&&step<r.level-1,dest=next();
    const floor=galaxyStep(getLog(),key);
    const galaxy=btn('galaxy','✦ 星河副本 · '+(floor<0?'試玩隱藏 Boss':floor===4?'重溫結局':floor?'接續第 '+(floor+1)+' 關':'默契滿級，出發！')+' ›','novaLink');
    const action=!r?main('demo','試玩兩幕故事 ›'):!now?main('join','帶兩位星願守護者出發 ›'):
      canPlay?main('play',step?'第二幕 · 啟動星光航線 ›':'第一幕 · 點亮英文星座 ›'):
      step===2?main('replay','重溫兩幕故事 ›'):main('sail','一起去'+homes[dest][0]+'　默契 +1 ›');
    const hint=!r?'試玩不存檔。收服兩位後就能組隊收藏。':!now?'換隊會保留兩位的經驗與默契。':
      canPlay?'新劇情開放！完成就能收藏'+(step?'小屋家具':'兩款限定進化')+'。':
      step===2?'兩幕已完成！可以換裝、布置小屋或選下一對。':'再 '+(r.next[0]-total)+' 點默契解鎖第'+(step?'二':'一')+'幕';
    show('team','雙星願守護者',btn('book','故事冊 '+owned()+'/55 ›'),`
      ${scene('✦ '+skill())}
      <div class="wishPick">${seat(ids[0],0)}<b>＋</b>${seat(ids[1],1)}</div>
      <div class="wishProgress">
        <div><b>${now?'同行中 · ':''}默契 Lv.${r?.level||1}</b><strong>${total} 點</strong></div>
        <div class="wishTrack"><i style="width:${Math.min(100,100*total/8)}%"></i></div>
        <div>${starRanks.map(([target,rank])=>`<span class="${total>=target?'lit':''}">${target} · ${rank}</span>`).join('')}</div>
      </div>
      <section class="wishTicket"><h3>${tale.title}</h3><p>${tale.opening}</p></section>
      <div class="starHint">${hint}</div>
      ${action}
      ${floor>=0?galaxy:''}
      <div class="syncTools">
        ${btn('lab','試放合體技')}
        ${r&&step<2?btn('demo','試玩故事'):''}
        ${!r?ids.filter(n=>!has(n)).map(n=>btn('get-'+n,(released(getLog(),n)?'收服':'解救')+name(n))).join(''):''}
        ${step===2&&!now?btn('replay','重溫故事'):''}
        ${now&&dest>0&&(canPlay||step===2)?btn('sail','探索 +1'):''}
        ${now?btn('rest','休息'):''}
      </div>
      ${!r||step<2?`<label class="starGrade">試玩年級<select id="starGrade">${selectGrade(getGrade())}</select></label>`:''}
      ${floor<0?galaxy:''}
      ${prizes(step)}${gear(step)}
      <details class="keeperRules"><summary>怎麼增加默契？</summary>
        <p>每組搭檔第一次共遊一座島或完成每日小遊戲 +1，今日冒險和每日來信每關 +2，每季週末 Boss 當週首勝 +6。每日任務只計一次，交換站位不重算。</p>
        <p>3 點開放第一幕，8 點開放第二幕。完成第一幕就能讓兩位換裝。從星願守護者圖鑑可單獨換回成長造型。</p>
        <p>兩位搭檔各出一題，完成第一題就能接力。3 點可以把線索傳過去，8 點完成兩題還能發動星河爆發，幫來信和 Boss 題排除干擾，或玩記憶挑戰。</p>
      </details>
      <div class="syncTools">${ids.map(n=>btn('get-'+n,name(n)+' ›')).join('')}${btn('keepers','星願圖鑑')}</div>`);
  }
  function gallery(){
    const log=getLog(),known=new Set(roster.map(p=>p.wish).filter(has));
    const rows=[...starStories.values()].filter(t=>filter==='all'||(filter==='won'?log.starPairs[t.key]?.step===2:
      filter==='ready'?t.ids.every(id=>known.has(id)):t.ids.includes(+filter)));
    show('book','雙星故事冊',btn('back','回組隊'),`
      <label class="wishFilter">已完成 ${owned()} / 55<select id="starFilter">
        <option value="all">全部組合</option><option value="ready">可組隊</option><option value="won">已完成</option>
        ${roster.map(p=>`<option value="${p.wish}">${p.name}</option>`).join('')}</select></label>
      <div class="wishCards">${rows.map(t=>{
        const step=log.starPairs?.[t.key]?.step,r=starBond(log,t.key);
        const members=t.ids.map((n,i)=>({...previewWish(n,1,log.wishkeepers?.[n]||sampleKey(n)),starMate:step?t.ids[1-i]:0}));
        return `<button data-star-story="${t.key}"><span>${members.map(portrait).join('')}</span>
          <b>${t.title}</b><small>${t.ids.map(name).join(' × ')}</small>
          <em>${step===2?'✓ 兩幕完成':step?'已進化 · '+r.total+' 點':r?'默契 '+r.total+' 點':'試玩故事 ›'}</em></button>`;
      }).join('')}</div>${rows.length?'':'<p>這裡還沒有故事。選「全部組合」先試玩吧！</p>'}`);
    $('starFilter').value=filter;
  }
  function lab(level=3){
    const members=ids.map((id,i)=>{
      const p=previewWish(id,level,member(id).source);
      return level===3?{...p,starMate:ids[1-i],name:starForm(id,ids[1-i])}:p;
    });
    show('lab','雙星練習場',btn('back','回組隊'),`
      <div class="keeperSwitch">${starRanks.map(([,s],i)=>`<button data-star-level="${i+1}" aria-pressed="${i+1===level}">Lv.${i+1}<br>${s}</button>`).join('')}</div>
      <p class="starHint">試玩 · 不存檔　${name(ids[0])} × ${name(ids[1])}</p>
      <div class="mateAid"><div class="mateTools" id="starPractice"></div></div>
      <div class="syncTools">${btn('back','回組隊')+btn('book','換搭檔')}</div>`);
    castStarPair($('starPractice'),members,level,'');
  }
  function start(mode){
    const r=stats(),step=r?.step||0;
    if(mode==='play'&&(!active()||step>=r.level-1)||mode==='replay'&&step!==2)return issue();
    run={mode,selection:getLog().partner,chapter:mode==='play'?step+1:1,grade:mode==='demo'&&$('starGrade')?+$('starGrade').value:getGrade()};
    play();
  }
  const point=i=>[50+(i%3)*100,33+Math.floor(i/3)*66];
  function play(){
    const {chapter,mode,grade}=run;
    const first=chapter===1,q=chart(key,chapter,grade);
    Object.assign(run,{q,used:[],lit:false});
    const info=mode==='demo'?'試玩 · 不存檔':mode==='replay'?'重溫':Post.grades[grade-1]+' · 正式';
    show('play',first?'第一幕 · 英文星座':'第二幕 · 星光航線',btn('back','回組隊'),`
      <div class="starNames"><b>${tale.title}</b><span>${info}</span></div>
      <p class="wishEnding">${first?tale.opening:tale.middle}</p>
      <section class="starNight">
        <div class="skyCrew">${portrait(member(ids[0]))}<div>
          <b id="starAsk"></b><strong id="starWord"></strong></div>${portrait(member(ids[1]))}</div>
        <div class="skyCells">
          <svg aria-hidden="true" viewBox="0 0 300 198" preserveAspectRatio="none"><polyline id="skyBeam" points=""/></svg>
          ${q.tiles.map((x,n)=>`<button data-star-node="${n}">${x}</button>`).join('')}
        </div>
        <output id="starReply" aria-live="polite">${first?'依序點字母，連成「'+tale.meaning+'」。':'算出答案，依序點亮四顆星。'}</output>
      </section>
      <div id="starAction">
        ${btn('power','✦ 發動合體技 · '+skill(),'wishMain')}
        <div class="syncTools">${btn('hint',first?'看看單字':'給我提示')}
          ${first&&window.speechSynthesis&&window.SpeechSynthesisUtterance?btn('hear','聽英文'):''}${btn('reset','重來')}</div>
      </div>`);
    draw();
  }
  function draw(){
    const {q,used,lit,chapter}=run,i=used.length,complete=i===q.path.length;
    const done=q.path.slice(0,i);
    $('skyBeam').setAttribute('points',used.map(n=>point(n).join(',')).join(' '));
    $('starAsk').textContent=complete?'✦ 連線成功！':q.prompts[i];
    $('starWord').textContent=chapter===1?done.concat(Array(q.path.length-i).fill('＿')).join(' '):done.join(' → ')||'第 1 站';
    const light=lit&&(run.mode!=='play'||stats()?.level===3);
    const target=q.path[i];
    body.querySelectorAll('[data-star-node]').forEach((b,n)=>{
      const hit=used.includes(n),right=q.tiles[n]===target;
      b.disabled=complete||hit;
      b.classList.toggle('traced',hit);
      b.classList.toggle('focusStar',!complete&&!hit&&light&&right);
      b.classList.toggle('shadeStar',!complete&&lit&&!right&&!hit&&n%2===i%2);
      b.setAttribute('aria-label',q.tiles[n]+(hit?' 已連線':light&&right?' 下一顆':''));
    });
    body.querySelectorAll('.skyCrew svg').forEach((el,n)=>el.classList.toggle('lead',!complete&&i%2===n));
  }
  function guide(){
    const {q,used}=run;
    $('starReply').textContent=q.hints[used.length];
  }
  function power(b){
    if(run.lit)return;
    run.lit=true;
    const lights=run.mode!=='play'||stats()?.level===3;
    b.disabled=true;b.textContent=lights?'✦ 星河引路中 · 跟著金框走':'✦ 同心引路中 · 留意亮星';
    const pair=body.querySelector('.skyCrew');
    pair.querySelectorAll('svg').forEach((el,i)=>el.outerHTML=portrait(evolved(ids[i],ids[1-i])));
    pair.classList.add('flash');
    draw();guide();ping(784);
  }
  function pick(n){
    const {q,used,chapter}=run;
    if(used.length===q.path.length)return;
    if(!trace(q,used,n)){
      ping(247);
      const tip=chapter===1?'第 '+(used.length+1)+' 格找「'+q.path[used.length]+'」。':q.hints[used.length];
      $('starReply').textContent='再試試看！'+tip;
      return;
    }
    used.push(n);draw();ping(440+used.length*55);
    if(used.length<q.path.length){
      $('starReply').textContent='成功！換'+name(ids[used.length%2])+'接力。';
      return;
    }
    $('starReply').textContent=chapter===1?'★ '+tale.word+' 就是「'+tale.meaning+'」！':'★ 四站都到齊了！';
    $('starAction').innerHTML=main('finish',chapter===1?'打開進化寶箱 ›':'點亮結局，打開家具寶箱 ›');
    $('starAction').scrollIntoView({block:'nearest'});chime();
  }
  function finish(){
    const {mode,chapter,selection,q,used}=run;
    if(used.length!==q.path.length)return;
    if(mode==='play'&&!update(log=>finishStar(log,selection,key,chapter)))return issue();
    const first=chapter===1,demo=mode==='demo';
    const more=first&&(mode!=='play'||stats()?.level===3);
    show('result',first?'雙星進化！':'雙星故事完成！',btn('back','回組隊'),`
      ${scene(tale.title,true)}
      <p class="wishEnding">${first?tale.middle:tale.ending}</p>
      <div class="starHint">${demo?'試玩預覽 · 正式闖關才能收藏':mode==='replay'?'已收藏 · 重溫不重複領獎':first?'兩款限定進化已收藏！':'家具已收藏！'}</div>
      ${first?prizes(1):`<section class="wishWon">${WorldArt.furniture(v.item)}<b>${v.gift}</b></section>`}
      ${more?main('next','第二幕 · 啟動星光航線 ›'):first?main('back','回去累積 8 點默契 ›'):main('book','去雙星故事冊 ›')}
      ${demo?'':gear(chapter)}
      ${!first?btn('galaxy','✦ 星河副本 · '+(demo?'試玩下一段冒險':'挑戰隱藏 Boss')+' ›','novaLink'):''}
      <div class="syncTools">${btn('lab','試放合體技')+btn('back','回組隊')}</div>`);
    chime();
  }

  function depart(n){
    sheet.close();
    if(!$('atlas').hidden)$('atlas').scrollIntoView({block:'nearest'});
    if(n>0)sail(n);
    else if($('atlas').hidden)location.hash='world';
  }
  body.onchange=e=>{
    const b=e.target;
    if(b.id==='starFilter'){
      filter=b.value;gallery();$('starFilter').focus();return;
    }
    const slot=b.dataset.starSeat;
    if(slot===undefined||ids[1-slot]===+b.value)return;
    ids[slot]=+b.value;identify();panel();
    body.querySelector('[data-star-seat="'+slot+'"]').focus({preventScroll:true});
  };
  body.onclick=e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled)return;
    const {stars:cmd,starStory,starLevel,starNode}=b.dataset;
    if(starStory){ids=starStories.get(starStory).ids.slice();identify();return panel()}
    if(starLevel)return lab(+starLevel);
    if(starNode!==undefined)return pick(+starNode);
    if(cmd?.startsWith('get-'))return openWish(+cmd.slice(4));
    switch(cmd){
      case 'back':return panel();
      case 'book':return gallery();
      case 'galaxy':return openGalaxy(key);
      case 'keepers':return openWish();
      case 'lab':return lab();
      case 'join':
        if(!update(log=>{
          if(!linkStars(log,...ids))return false;
          pending=log.partner;return true;
        })){pending=null;return issue()}
        chime();return;
      case 'rest':
        if(!update(log=>starKey(log)===key&&choose(log,0)))return issue();
        return depart();
      case 'sail':if(!active())return issue();return depart(next());
      case 'map':return depart();
      case 'play':case 'replay':case 'demo':return start(cmd);
      case 'power':return power(b);
      case 'hint':return guide();
      case 'reset':return play();
      case 'hear':{
        const voice=new SpeechSynthesisUtterance(tale.word);voice.lang='en-US';voice.rate=.76;
        speechSynthesis.speak(voice);return;
      }
      case 'finish':return finish();
      case 'next':run.chapter=2;return play();
      case 'wear':if(!update(log=>dressStars(log,key)))return issue();return chime();
      case 'house':
        if(stats()?.step!==2)return issue();
        sheet.close();window.dispatchEvent(new CustomEvent('gimmy-collectible',{detail:'f'+v.item}));return;
    }
  };
  function render(){
    const log=getLog(),pair=starBond(log);
    entry.hidden=false;
    entry.textContent=pair?'✦ 雙星同行 · '+(pair.step===2?'已完成':pair.step<pair.level-1?'新劇情！':'默契 '+pair.total+'/'+pair.next[0])+' ›':
      '✦ 雙星願守護者 · '+(Object.keys(log.wishkeepers).length>=2?'挑選搭檔':'試玩 55 組故事')+' ›';
    if(pending){
      const joined=log.partner===pending;
      pending=null;
      if(joined&&sheet.open&&!body.hidden&&active()&&!stats().total)return depart(next());
    }
    if(!sheet.open||body.hidden)return;
    if(page==='team')panel();
    if(page==='book')gallery();
    if(page==='result'){
      const wear=body.querySelector('[data-stars="wear"]');
      if(wear)wear.textContent=wearLabel();
    }
  }
  return {open,render};
}
