import {islandState,project} from './repairs.mjs?v=75';
import {paintIsland} from './repair-art.mjs?v=75';
import {cosmicCrew,galaxyStep,starKey,wishCrew,bond,escort,twinKey,gateStep,crew,pairKey} from './partners.mjs?v=68';
import {duets} from './duets.mjs?v=68';
import {createParty} from './party.mjs?v=68';
import {createFriends} from './friends.mjs?v=68';
import {seasons} from './rail-album.mjs?v=55';
import {cameo} from './seascape.mjs?v=55';
import {createArcade} from './arcade.mjs?v=68';

const $=id=>document.getElementById(id);
const {icon}=WorldArt;
const homes=[
  ['橘子小屋'],
  ['星鯨灣',3,'星鯨王','小鯨聽不見燈塔的聲音，你會怎麼叫牠回家？',
    ['朝海面揮手','牠看見你的手了！瞧，牠正用尾巴跟你打招呼。'],['唱一首晚安曲','聽！遠方的浪也跟著你哼起來了。']],
  ['明天號',4,'風鈴狐','火車要開了，還有一個空位。你想帶誰上車？',
    ['帶上小鯨','牠把車窗當作魚缸，吐出一串串彩色泡泡！'],['帶上風','叮鈴！有了風，整節車廂都變成了風鈴。']],
  ['雲上城',9,'薄荷熊','這片雲好像少了顏色。借我一個好嗎？',
    ['借你橘子色','好暖和！雲朵一碰到你的顏色，就變成了日出。'],['借你薄荷綠','涼涼的！雲間冒出一片可以散步的草原。']],
  ['月光劇場',12,'鈴尾貓','輪到你指揮了！月亮升起時，樂隊要做什麼？',
    ['一起拍兩下','啪、啪！我用尾巴補了第三拍，星星全醒啦。'],['安靜一拍','噓……你聽見了嗎？原來月亮會輕輕唱歌。']],
  ['四季花園',16,'春芽刺蝟','我背上黏著最後一顆種子，要在哪裡種下它？',
    ['埋進土裡','看，是一棵小樹！等它長大，我們來掛鞦韆。'],['種在舊靴子裡','靴子長出一朵花！它可以穿著鞋去旅行了。']],
  ['星圖島',20,'星砂天馬','有一顆星星跑出了星圖，我們要追嗎？',
    ['張開翅膀追','抓緊！我們飛過的地方，變成了一條新的銀河。'],['在沙灘畫顆星','牠以為是新朋友，自己跳回你的手心了！']],
  ['晨光麵包店',24,'麥穗小羊','今天的第一塊麵糰交給你，要捏成什麼呢？',
    ['捲成小月牙','叮！牛角麵包出爐了，一人一半，留一點給月亮。'],['揉成小太陽','好香！還在賴床的太陽也來排隊吃早餐了。']],
  ['鐘錶店',28,'發條柴犬','我撿到一分鐘！你想把它送給誰？',
    ['送給快遲到的兔子','牠終於來得及綁好鞋帶，還有時間跟你道謝。'],['留給我們玩','汪！快丟球！這一分鐘我要跑得比秒針還快。']],
  ['紙龍島',32,'摺紙浣熊','小紙龍掉進故事書了，摺什麼去接牠呢？',
    ['一架紙飛機','咻！飛機穿過第九頁，小紙龍坐在機翼上笑了。'],['一艘小紙船','字變成一條小河，牠正順著標點符號划回來呢！']],
  ['願望燈會',36,'竹編小熊貓','這盞燈留給你，把你想照亮的地方告訴我吧。',
    ['點亮回家的路','小路亮起來了！連螢火蟲都排著隊跟你回家。'],['照向河面','一盞在手上，一盞在水裡。你的願望變成兩份了！']],
  ['晴天鎮',40,'雨衣小鴨','有一場雨寄錯地址了！你覺得誰正需要它？',
    ['乾巴巴的花園','滴答！花兒喝飽水，全都朝你點了點頭。'],['愛踩水的朋友','噗通！我的雨靴裝滿了水，也裝滿了你的笑聲。']]
];
const wide=[[11,18],[36,14],[60,19],[86,15],[84,47],[61,51],[37,46],[13,50],[12,82],[36,78],[61,83],[86,79]];
const narrow=[[16,12],[49,10],[82,13],[83,37],[50,34],[17,36],[16,60],[49,58],[82,61],[83,85],[50,82],[17,84]];
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const chime=()=>window.dispatchEvent(new Event('gimmy-chime'));
export function createHarbour(voyage,update){
  const arcade=createArcade(update);
  const party=createParty({homes,update,getGrade:()=>plan?.grade||1,mission:n=>friends.start(n),sail:n=>{
    if(!$('atlas').hidden)return travel(n);
    window.addEventListener('hashchange',()=>{if(pane==='world')travel(n)},{once:true});
    location.hash='world';
  }});
  const friends=createFriends({homes,update,greet,invite:n=>{talk.close();party.open(n)}});
  $('partyDoor').addEventListener('click',stop);
  let friendLink;
  const sea=$('ocean'),kid=$('traveller'),talk=$('islandTalk'),box=$('conversation');
  const tabs=[...document.querySelectorAll('[data-page]')];
  const sections=[...document.querySelectorAll('[data-section]')];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let log,plan,pane,points,here=0,frame,poseTimer,x,y,playingLink=false;
  const buttons=homes.map(([name],n)=>{
    const btn=document.createElement('button');
    btn.type='button';btn.disabled=true;
    btn.className='landmark';
    btn.setAttribute('aria-describedby','seaTip');
    btn.style.setProperty('--col',n%4);
    btn.style.setProperty('--row',Math.floor(n/4));
    btn.innerHTML=`<i></i><b><em>${n||icon('home')}</em>${name}</b>${n?icon('heart'):''}`;
    btn.setAttribute('aria-label',n?'第 '+n+' 季，'+name+'，拜訪'+homes[n][2]:'前往我的家園');
    btn.onclick=()=>travel(n);
    btn.onkeydown=e=>{
      const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
      if(!dir)return;
      e.preventDefault();
      const [a,b]=points[n];
      const next=points.map(([x,y],i)=>({i,dist:(x-a)*dir[0]+(y-b)*dir[1]>10?Math.hypot(x-a,y-b):Infinity})).sort((a,b)=>a.dist-b.dist)[0];
      if(Number.isFinite(next.dist)){buttons[next.i].focus();travel(next.i,false)}
    };
    $('ports').append(btn);
    return btn;
  });
  function move(a,b){
    x=a;y=b;
    kid.classList.toggle('mateRight',x<28);
    kid.style.left=x+'%';kid.style.top=y+'%';
  }
  function dock(n){
    const [a,b]=points[n];
    return [a+(a>70?-1:1)*(points===wide?7.6:9),b+4];
  }
  function layout(){
    if(!sea.clientWidth)return;
    // Match the CSS container breakpoint.
    const grid=sea.clientWidth<625?narrow:wide;
    if(grid===points)return;
    points=grid;
    stop();
    let path='';
    grid.forEach(([a,b],n)=>{
      const el=buttons[n];
      el.style.left=a+'%';el.style.top=b+'%';
      if(n===0)path=`M${a*10} ${b*10}`;
      else{
        const [from,to]=grid[n-1];
        const curve=n%2===0?55:-55;
        const vertical=Math.abs(from-a)<8;
        path+=` Q${(from+a)*5+(vertical?curve:0)} ${(to+b)*5+(vertical?0:curve)} ${a*10} ${b*10}`;
      }
    });
    $('courseLine').innerHTML=`<path d="${path}"/><path d="${path}"/>`;
    move(...dock(here));
  }
  function pose(mood,duration=950){
    clearTimeout(poseTimer);
    kid.dataset.mood=mood;
    poseTimer=setTimeout(()=>{kid.dataset.mood=''},duration);
  }
  function stop(){
    cancelAnimationFrame(frame);
    kid.classList.remove('walking','sailing');
    $('seaTip').textContent=party.restingTip();
  }
  function travel(n,chat=true,destination){
    stop();
    const selection=log?.partner;
    const [a,b]=destination||dock(n),sx=x,sy=y;
    const distance=Math.hypot((a-x)*sea.clientWidth,(b-y)*sea.clientHeight)/100;
    const duration=reduce.matches||distance<1?0:clamp(distance*1.15+460,660,1250);
    const start=performance.now();
    kid.classList.toggle('west',a<sx);
    $('seaTip').textContent=destination?'乘風破浪！':'前往'+homes[n][0]+'…';
    pose('curious',duration);
    function tick(now){
      if(document.querySelector('dialog[open]')){stop();return}
      const t=duration?clamp((now-start)/duration,0,1):1;
      const boat=destination||distance>95&&t>.24&&t<.76;
      const progress=distance>95&&!destination?(t<.24?t*.4:t>.76?1-(1-t)*.4:.096+(t-.24)*.808/.52):t;
      kid.classList.toggle('walking',!boat);
      kid.classList.toggle('sailing',!!boat);
      move(sx+(a-sx)*progress,sy+(b-sy)*progress-Math.sin(Math.PI*progress)*Math.min(distance/70,6));
      if(t<1){frame=requestAnimationFrame(tick);return}
      stop();
      if(destination){kid.classList.add('sailing');return}
      here=n;
      const notice=party.arrive(n,selection);
      if(notice)$('seaTip').textContent=notice;
      pose('happy');
      if(!chat)return;
      if(!n){location.hash='me';return} // The original walkable island lives here.
      greet(n,0,true,notice);
    }
    tick(start);
  }
  sea.onclick=e=>{
    if(e.target.closest('button'))return;
    const r=sea.getBoundingClientRect();
    travel(here,false,[clamp((e.clientX-r.left)/r.width*100,7,93),clamp((e.clientY-r.top)/r.height*100,14,95)]);
  };
  kid.onclick=()=>{pose('happy');chime();$('seaTip').textContent='嗨！一起去島上找朋友吧！'};
  new ResizeObserver(layout).observe(sea);

  function greet(n,answer=0,saved=true,notice=''){
    friends.leave();
    const [name,id,friend,prompt,...choices]=homes[n],{days,length,ready}=voyage.status(n);
    const previous=log.visits[n];
    const {latest,pending,count}=islandState(log.repairs,n);
    const repairId=n+'-'+(pending||latest);
    const key=pairKey(crew(log)),combo=duets.get(key);
    const story=combo&&(log.duets[key]?.step||notice.includes('合體故事'))?combo:null;
    const title=n===1?'星鯨的回家路':Object.values(seasons)[n-2].series;
    $('isleName').textContent='第 '+n+' 季 · '+title;
    const thanks=latest?'謝謝你把'+project(n+'-'+latest).item+'送來！':'';
    const line=answer?choices[answer-1][1]:thanks+prompt;
    box.innerHTML=`<div class="portScene"><div>${cameo(id)}</div><span data-mood="${answer?'happy':'curious'}">${$('deckKid').innerHTML}</span></div>
      ${notice?'<div class="mateGain" role="status">✦ '+notice+' · 初次同行到這座島</div>':''}
      ${story?'<button class="visitDuo" data-double>✦ '+story.skill+' · '+story.title+' ›</button>':''}
      ${combo&&bond(log,key)?.level===4?'<button class="visitDuo" data-vault-map>✦ 雙人副本 · 挑戰隱藏 Boss ›</button>':''}
      ${combo?'<button class="visitDuo" data-sync-map>♥ 查看默契與限定造型 ›</button>':''}
      ${gateStep(log,twinKey(log))>=0?'<button class="visitDuo" data-wish-gate>✦ 星願副本 · 挑戰隱藏 Boss ›</button>':''}
      ${cosmicCrew(log)?'<button class="visitDuo" data-cosmic-map>✦ 查看星河守護者成長 ›</button>':''}
      ${galaxyStep(log)>=0?'<button class="visitDuo" data-galaxy-map>✦ 默契滿級 · 挑戰星河副本 ›</button>':''}
      ${starKey(log)?'<button class="visitDuo" data-linked-map>✦ 查看雙星默契與故事 ›</button>':wishCrew(log)?'<button class="visitDuo" data-star-map>✦ 查看星願守護者成長 ›</button>':''}
      ${twinKey(log)?'<button class="visitDuo" data-twin-map>✦ 雙守護者 · 查看默契與星願故事 ›</button>':escort(log)?'<button class="visitDuo" data-keeper-map>✦ 查看守護者成長 ›</button>':''}
      ${latest||pending?'<button class="visitDuo" data-repaired="'+repairId+'">'+(count?project(repairId).landmark+'已修復 '+count+' 站':'接著幫忙修復')+' · 修復手冊 ›</button>':'<button class="visitDuo" data-try-site="'+n+'">試玩修復任務 · '+project(n+'-1').landmark+' ›</button>'}
      ${friends.teaser(n)}
      <div class="say"><b>${name} · ${friend}</b><span role="status">${line}</span></div>
      ${answer?`<div class="said">${icon('heart')}${saved?'我們是朋友了！':'還沒存好，請再試一次。'}<button data-again>再聊聊</button></div>`:
      `<div class="replies">${choices.map(([label],i)=>`<button data-say="${i+1}">${label}</button>`).join('')}</div>
        <p>${previous?'上次你選了「'+choices[previous-1][0]+'」。':'和我聊聊，收集一顆友誼愛心！'}</p>`}
      <div class="sailRow"><button data-sail>${ready?(days?'繼續故事':'進入故事'):'試玩本季'} ›</button><button data-shelf>${n===1||ready?'結局收藏冊':'試看收藏冊'}</button></div>
      <p>${ready?'已解鎖 '+days+' / '+length+' 話':n===1?'完成今日三關、領寶箱，就能解鎖第一話。':'試玩不影響進度。完成上一季後接續故事。'}</p>`;
    box.onclick=e=>{
      const btn=e.target.closest('button');
      if(!btn)return;
      if(btn.dataset.repaired||btn.dataset.trySite)return;
      if('cosmicMap' in btn.dataset){talk.close();party.openCosmic(cosmicCrew(log)?.cosmic);return}
      if('galaxyMap' in btn.dataset){talk.close();party.openGalaxy();return}
      if('linkedMap' in btn.dataset){talk.close();party.openStars();return}
      if('starMap' in btn.dataset){talk.close();party.openWish(wishCrew(log)?.wish);return}
      if('wishGate' in btn.dataset){talk.close();party.openGate(twinKey(log));return}
      if('twinMap' in btn.dataset){talk.close();party.openTwins();return}
      if('keeperMap' in btn.dataset){talk.close();party.openKeeper(escort(log)?.id);return}
      if('vaultMap' in btn.dataset){talk.close();party.openVault(key);return}
      if('syncMap' in btn.dataset){talk.close();party.openBond(key);return}
      if('double' in btn.dataset){talk.close();party.openDuo(key);return}
      if(btn.dataset.mission)return friends.start(n);
      if(btn.hasAttribute('data-again'))return greet(n);
      if(btn.dataset.say){
        const choice=+btn.dataset.say;
        const ok=update(record=>{record.visits[n]=choice;return true});
        if(ok){log.visits[n]=choice;chime()}
        greet(n,choice,ok===true);
        return;
      }
      talk.close();
      voyage.sail(n,btn.hasAttribute('data-shelf'));
    };
    if(!talk.open)talk.showModal();
    talk.scrollTop=0;
    box.querySelector('button').focus({preventScroll:true});
  }
  $('friendBook').onclick=()=>{stop();friends.showBook()};
  $('friends').onclick=()=>{
    stop();friends.leave();
    $('isleName').textContent='島上的朋友 · '+$('friendScore').textContent;
    box.innerHTML='<div class="pals">'+homes.slice(1).map(([name,id,friend],i)=>
      `<button data-pal="${i+1}" title="好友任務 ${Post.friendship(log,i+1)}/3">${cameo(id)}<span>${friend}<small>${name}</small></span>${log.visits[i+1]?icon('heart'):icon('next')}</button>`).join('')+'</div>';
    box.onclick=e=>{
      const btn=e.target.closest('[data-pal]');
      if(btn){talk.close();travel(+btn.dataset.pal)}
    };
    talk.showModal();
    talk.scrollTop=0;
  };
  function route(){
    const hash=location.hash.slice(1);
    const shortcut=/^friend-([1-9]|1[01])$/.exec(hash);
    friendLink=shortcut?+shortcut[1]:hash==='bonds'?'book':hash==='party'?'party':null;
    if(hash==='duo'||hash==='flags'||duets.has(hash.slice(4))&&hash.startsWith('duo-'))friendLink=hash;
    if(hash==='cosmos'||/^cosmic-([1-9]|1[01])$/.test(hash)||/^fusion-([1-9]|1[01])-([1-9]|1[01])$/.test(hash))friendLink=hash;
    if(hash==='galaxy'||hash==='galaxies'||hash.startsWith('galaxy-')&&duets.has(hash.slice(7)))friendLink=hash;
    if(hash==='starpairs'||hash==='starbook'||hash.startsWith('starpair-')&&duets.has(hash.slice(9)))friendLink=hash;
    if(hash==='wishkeepers'||/^wishkeeper-([1-9]|1[01])$/.test(hash)||/^wishpower-([1-9]|1[01])-([1-9]|1[01])$/.test(hash))friendLink=hash;
    if(hash==='wishgate'||hash==='wishgates'||hash.startsWith('wishgate-')&&duets.has(hash.slice(9)))friendLink=hash;
    if(hash==='twins'||hash==='wishes'||hash.startsWith('twins-')&&duets.has(hash.slice(6)))friendLink=hash;
    if(hash==='guardians'||/^guardian-([1-9]|1[01])$/.test(hash))friendLink=hash;
    if(hash==='vault'||hash==='vaults'||hash.startsWith('vault-')&&duets.has(hash.slice(6)))friendLink=hash;
    if(hash==='harmony'||hash==='styles'||hash.startsWith('harmony-')&&duets.has(hash.slice(8)))friendLink=hash;
    if($('party').open)$('party').close();
    if(talk.open){friends.leave();talk.close()}
    const key=friendLink?'world':['map','daily','shop','album'].includes(hash)?'me':hash==='school'?'learn':hash;
    const exploring=sections.some(tab=>tab.dataset.section===key);
    pane=exploring||tabs.some(t=>t.dataset.page===key)?key:'today';
    $('exploreNav').hidden=!exploring;
    for(const tab of sections){
      if(tab.dataset.section===pane)tab.setAttribute('aria-current','page');
      else tab.removeAttribute('aria-current');
    }
    stop();
    $('port').dataset.pane=pane;
    for(const t of tabs){
      if(t.dataset.page===(exploring?'world':pane))t.setAttribute('aria-current','page');
      else t.removeAttribute('aria-current');
    }
    for(const [id,scope] of Object.entries({atlas:['world'],tasksColumn:['today'],missionList:['missions'],voyBanner:['world'],seasonShelf:['world'],library:['learn'],homeland:['me'],parents:['parents']})){
      $(id).hidden=!scope.includes(pane);
    }
    $('expandSea').innerHTML=icon(pane==='world'?'sunrise':'expand')+(pane==='world'?'回冒險':'展開地圖');
    layout();
    if(points)move(...dock(here));
    window.scrollTo(0,0);
    playingLink=hash==='play';
    if((playingLink||friendLink)&&plan)runLink();
  }
  function runLink(){
    playingLink=false;
    const target=friendLink;friendLink=null;
    if(document.querySelector('dialog[open]'))return;
    if(target==='cosmos')return party.openCosmic();
    if(typeof target==='string'&&target.startsWith('cosmic-'))return party.openCosmic(+target.split('-')[1]);
    if(typeof target==='string'&&target.startsWith('fusion-')){
      const [,id,wish]=target.split('-');
      return party.openCosmic(+id,null,+wish);
    }
    if(target==='galaxies')return party.openGalaxy('book');
    if(typeof target==='string'&&target.startsWith('galaxy'))return party.openGalaxy(target.slice(7));
    if(target==='starbook')return party.openStars('book');
    if(typeof target==='string'&&target.startsWith('starpair'))return party.openStars(target.slice(9));
    if(target==='wishkeepers')return party.openWish();
    if(typeof target==='string'&&target.startsWith('wishkeeper-'))return party.openWish(+target.split('-')[1]);
    if(typeof target==='string'&&target.startsWith('wishpower-')){
      const [,wish,mate]=target.split('-');
      return party.openWish(+wish,null,+mate);
    }
    if(target==='wishgates')return party.openGate('book');
    if(typeof target==='string'&&target.startsWith('wishgate'))return party.openGate(target.slice(9));
    if(target==='wishes')return party.openTwins('book');
    if(typeof target==='string'&&target.startsWith('twins'))return party.openTwins(target.slice(6));
    if(target==='guardians')return party.openKeeper();
    if(typeof target==='string'&&target.startsWith('guardian-'))return party.openKeeper(+target.slice(9));
    if(target==='vaults')return party.openVault(null,true);
    if(typeof target==='string'&&target.startsWith('vault'))return party.openVault(target.slice(6));
    if(target==='styles')return party.openBond(null,true);
    if(typeof target==='string'&&target.startsWith('harmony'))return party.openBond(target.slice(8));
    if(target==='party')return party.open();
    if(target==='flags')return party.openDuo(null,true);
    if(typeof target==='string'&&target.startsWith('duo'))return party.openDuo(target.slice(4));
    if(target==='book')return friends.showBook();
    if(target){
      here=target;move(...dock(here));friends.start(here);return;
    }
    arcade.open();
  }
  $('expandSea').onclick=()=>{location.hash=pane==='world'?'today':'world'};
  window.addEventListener('hashchange',route);
  route();
  return {render(next,record){
    plan=next;log=record;
    const partners=crew(log),guard=escort(log),stars=wishCrew(log),link=starKey(log),sky=cosmicCrew(log);
    buttons.forEach((btn,n)=>{
      btn.disabled=false;
      if(!n)return;
      const {ready,active,days}=voyage.status(n);
      const hearts=Post.friendship(log,n);
      const repaired=paintIsland(btn.querySelector('i'),n,log.repairs);
      const stamp=sky?!!log.outings['isle-c'+sky.cosmic+'-'+n]&&(!sky.wish||!!log.outings['isle-w'+sky.wish+'-'+n]):
        link?log.starPairs?.[link]?.islands?.[n]:stars?!!log.outings['isle-w'+stars.wish+'-'+n]&&(!stars.guard||!!log.outings['isle-g'+stars.guard+'-'+n]):
        guard?.second?log.twins?.[twinKey(log)]?.islands?.[n]:guard?!!log.outings['isle-g'+guard.id+'-'+n]:partners.length===2?!!log.duets[pairKey(partners)]?.islands?.[n]:
        partners.length&&log.outings['isle-'+partners[0]+'-'+n]===partners[0];
      btn.classList.toggle('together',!!stamp);
      btn.classList.toggle('met',!!log.visits[n]||hearts>0);
      btn.dataset.bond=hearts;
      btn.setAttribute('aria-label','第 '+n+' 季，'+homes[n][0]+'，拜訪'+homes[n][2]+'，好感度 '+hearts+' / 3'+(stamp?'，已和夥伴探索':'')+(repaired?'，已修復 '+repaired+' 站':''));
      btn.classList.toggle('current',active);
      btn.title=(active?'目前的故事 · ':'')+homes[n][2]+(ready?' · 已解鎖 '+days+' 話':' · 可試玩');
      if(active)btn.setAttribute('aria-current','step');
      else btn.removeAttribute('aria-current');
    });
    friends.render(plan,log);
    party.render(log);
    $('friendBook').disabled=false;
    $('friends').disabled=false;
    $('friendScore').textContent=Object.keys(log.visits).length+'/11';
    document.querySelectorAll('#tripProgress i').forEach((el,i)=>el.classList.toggle('earned',i<plan.count));
    const first=voyage.status(1);
    $('voySea').innerHTML=cameo(3)+'<b>第一季</b><span>星鯨的回家路</span><strong>'+(first.ready?first.days+' / '+first.length+' 話':'試玩')+' ›</strong>';
    arcade.render(plan,log);
    if(playingLink||friendLink)runLink();
  }};
}
