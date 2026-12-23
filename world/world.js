'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const {icon,fruit,furniture}=WorldArt;
  const {ranks,items,hats,scarves,between}=Island;
  const portrait=matchMedia('(max-width:700px), (max-width:960px) and (orientation:portrait)');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const map=$('map'), walker=$('walker');
  const starButtons=[...map.querySelectorAll('[data-star]')];
  const dialogs=[...document.querySelectorAll('dialog:not(#hello)')];
  document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));

  let suit;
  window.addEventListener('gimmy-suit',e=>{suit=e.detail;if(state)refresh()});
  let state,lessons,progress,timer,audio,frame,travel=0;
  let selected=null,drag=null,history=[];
  const read=key=>{
    try {return JSON.parse((globalThis.GimmyStore||localStorage).getItem(key))||{}}
    catch(e){if(e.name!=='SyntaxError')$('storageNote').hidden=false;return {}}
  };
  function sync(){
    lessons=Island.courses(k=>read('buddy1.'+k));
    lessons.school=Island.schoolXP(read('gimmygo.school.english.v1'))+Island.schoolXP(read('gimmygo.school.math.v1'))+Island.bookXP(read);
    state=Island.restore(read(Island.key),lessons,office.sync());
    refresh();
  }
  function store(){
    const {owned,...world}=state;
    try{(globalThis.GimmyStore||localStorage).setItem(Island.key,JSON.stringify(world));$('storageNote').hidden=office.canSave()}
    catch{$('storageNote').hidden=false}
    $('saveHint').textContent=$('storageNote').hidden?'布置會自動儲存':'無法儲存，僅限本次遊玩';
  }
  function ring(notes=[660,880]){
    if(state.muted||!window.AudioContext)return;
    try{
      audio??=new AudioContext();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      notes.forEach((n,i)=>{
        const tone=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.105;
        tone.frequency.value=n;
        gain.gain.setValueAtTime(.0001,t);
        gain.gain.exponentialRampToValueAtTime(.07,t+.012);
        gain.gain.exponentialRampToValueAtTime(.0001,t+.38);
        tone.connect(gain).connect(audio.destination);
        tone.start(t);tone.stop(t+.4);
      });
    }catch{/* Play remains available without Web Audio. */}
  }
  // One short voice per tap, with a quieter harmony on the downbeats.
  const voices=new Set();
  window.addEventListener('gimmy-silence',()=>{
    for(const tone of voices)tone.stop();
    voices.clear();
  });
  window.addEventListener('gimmy-note',({detail:{hz,low,beat}})=>{
    if(state.muted||!window.AudioContext||!hz)return;
    try{
      audio??=new AudioContext();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const t=audio.currentTime;
      for(const [frequency,volume] of [[hz,.08],[hz*2,.018],[low,.034]]){
        if(!frequency)continue;
        const tone=audio.createOscillator(),gain=audio.createGain();
        tone.frequency.value=frequency;
        gain.gain.setValueAtTime(.0001,t);
        gain.gain.exponentialRampToValueAtTime(volume,t+.016);
        gain.gain.exponentialRampToValueAtTime(.0001,t+beat*.00094);
        tone.connect(gain).connect(audio.destination);
        voices.add(tone);
        tone.onended=()=>voices.delete(tone);
        tone.start(t);tone.stop(t+beat*.001);
      }
    }catch{/* Beat highlighting still works on browsers without sound. */}
  });
  function say(line){
    const host=document.querySelector('dialog[open]')||document.body;
    const notice=$('notice');
    host.append(notice);
    notice.textContent=line;
    notice.classList.add('active');
    clearTimeout(timer);
    timer=setTimeout(()=>notice.classList.remove('active'),3200);
  }
  function refresh(line){
    progress=Island.stats(state,lessons);
    const {level,count,title,percent,english,math}=progress;
    $('miniLv').textContent=$('level').textContent='Lv.'+(level+1);
    $('bar').style.width=percent+'%';
    $('nickname').textContent=state.name||'吉米果';
    $('stars').textContent=count+' / 3';
    $('stars').parentElement.setAttribute('aria-label','找星星任務，已找到 '+count+' 顆');
    $('enScore').textContent=english+' / 24 堂';
    $('mathScore').textContent=math+' / 24 堂';
    $('sound').setAttribute('aria-pressed',String(!state.muted));
    $('sound').innerHTML=icon(state.muted?'mute':'sound');
    starButtons.forEach((el,i)=>el.hidden=state.stars[i]);
    const walkMate=$('walkMate'),walkSecond=$('walkSecond');
    for(const el of [walker,$('deckKid'),$('homeFruit'),$('miniFace'),$('portrait'),$('preview'),$('roomPet')])el.innerHTML=fruit(state,level,suit);
    walker.append(walkMate,walkSecond);
    $('tip').textContent=count<3?'點小路散步，找出島上的 '+(3-count)+' 顆星星！':
      !state.nest?'小澄想回家了，去小屋擺上牠的玩偶吧！':
      !state.dressed?'幫吉米果換一條喜歡的領巾吧！':'點選建築出發，每完成一堂新故事課就能得到 10 點！';
    const story=count<3
      ?[4,'小澄的星星掉在島上了！',['「啾！」聽，是小澄在呼喚你。找回 3 顆星，就能帶小澄玩偶回家。','小澄點亮了尾巴，再找到兩顆星，就能看清回家的路。','海面上浮出一道金光，還差最後一顆！'][count],'guide']
      :!(4 in state.room)?[4,'「啾！我找到回家的路了！」','小澄送來一隻藍色的小鯨魚。把牠放進橘子小屋吧！','house']
      :!english?[6,'一顆紅氣球飄過窗戶','是英文偵探社的邀請！完成一堂小學英文，收下氣球禮物。','english']
      :!math?[5,'星星的另一端是什麼？','小澄想帶你看星星。完成一堂小學數學，獲得望遠鏡。','math']
      :[11,'歡迎回家，'+(state.name||'吉米果')+'！','你已經完成 '+(english+math)+' 堂故事課了。來看看你的成長紀錄和禮物。','closet'];
    $('gift').innerHTML=furniture(story[0]);
    $('headline').textContent=story[1];$('message').textContent=story[2];$('story').dataset.open=story[3];
    if(level>state.seen){
      state.seen=level;
      ring([523,659,784,1047]);store();
      say((line?.startsWith('找到三顆星')?'收到小澄玩偶！':'')+'升到 Lv.'+(level+1)+' '+title+'！解鎖'+ranks[level][2]);
    }else if(line)say(line);
  }
  function earn(line){
    refresh(line);store();
  }

  // All coordinates are relative to the artwork, independent of the device size.
  const routes=()=>portrait.matches?
    {center:[50,74],home:[50,34],en:[26,57],math:[75,57],stars:[[22,73],[69,33],[77,76]]}:
    {center:[50,68],home:[50,26],en:[25,55],math:[76,55],stars:[[26,71],[65,28],[72,71]]};
  let point=routes().center;
  function moveTo(x,y){
    point=[x,y];
    walker.classList.toggle('mateRight',x<28);
    walker.style.left=x+'%';walker.style.top=y+'%';
  }
  function stop(){
    travel++;cancelAnimationFrame(frame);walker.classList.remove('walking');
  }
  function walk(steps,arrival){
    stop();
    const order=travel;
    if(reduced.matches){moveTo(...steps.at(-1));arrival?.();return}
    walker.classList.add('walking');
    const follow=()=>{
      if(order!==travel)return;
      if(!steps.length){walker.classList.remove('walking');arrival?.();return}
      const [a,b]=point,[x,y]=steps.shift();
      const duration=between(Math.hypot(x-a,y-b)*15,90,550);
      const from=performance.now();
      const tick=now=>{
        const t=between((now-from)/duration,0,1);
        moveTo(a+(x-a)*t,b+(y-b)*t);
        if(t<1)frame=requestAnimationFrame(tick);else follow();
      };
      frame=requestAnimationFrame(tick);
    };
    follow();
  }
  function place(){
    stop();moveTo(...routes().center);
    starButtons.forEach((el,i)=>{
      const [x,y]=routes().stars[i];el.style.left=x+'%';el.style.top=y+'%';
    });
  }
  portrait.addEventListener('change',place);
  map.addEventListener('click',e=>{
    if(e.target.closest('button,a'))return;
    const rect=map.getBoundingClientRect();
    const x=(e.clientX-rect.left)/rect.width*100,y=(e.clientY-rect.top)/rect.height*100;
    const high=portrait.matches?42:37,low=portrait.matches?68:59;
    const width=y<low-6?5:y>low+14?3:27;
    const target=[between(x,50-width,50+width),between(y,high,portrait.matches?86:82)];
    walker.dataset.mood='curious';
    walk([target],()=>{walker.dataset.mood=''});
  });
  starButtons.forEach((el,i)=>el.onclick=()=>{
    if(state.stars[i])return;
    ring([784,988,1175]);
    state.stars[i]=true;
    const all=state.stars.every(Boolean);
    earn(all?'找到三顆星！小澄玩偶送到小屋了。':'找到星星！成長點數 +5');
    const dest=routes().stars[i];
    walk([dest],()=>{
      walker.dataset.mood='happy';
      setTimeout(()=>{walker.dataset.mood=''},950);
      const id=travel;
      setTimeout(()=>{if(travel===id)walk([routes().center])},360);
    });
  });
  document.querySelectorAll('a.door').forEach(a=>a.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.button!==0||reduced.matches)return;
    e.preventDefault();
    ring([523,784]);
    walk([a.classList.contains('enDoor')?routes().en:routes().math],()=>location.assign(a.href));
  }));
  $('sound').onclick=()=>{state.muted=!state.muted;earn(state.muted?'音效已關閉':'音效已開啟');ring()};

  function openPanel(id){
    stop();
    if(id==='math'||id==='english'){location.assign(id+'/?v=26');return}
    for(const d of dialogs)if(d.open)d.close();
    if(['daily','shop','album'].includes(id)){office.open(id);id='office'}
    if(id==='closet'){
      $('petName').value=state.name;
      closet();
    }else if(id==='house'){
      selected=null;history=[];room();
    }else if(id==='guide')guide();
    if(id){
      $(id).showModal();$(id).scrollTop=0;
    }
  }
  document.addEventListener('click',e=>{
    const action=e.target.closest('[data-open],[data-close],dialog:not(#hello) .close');
    if(!action)return;
    const id=action.dataset.open;
    if(id)ring([740]);
    if(action.classList.contains('houseDoor'))walk([routes().home],()=>openPanel(id));
    else {
      openPanel(id);
      if(action.id==='wallArt')office.showWall();
    }
  });
  dialogs.forEach(d=>{
    d.addEventListener('click',e=>{
      if(e.target!==d)return;
      const b=d.getBoundingClientRect();
      if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close();
    });
    d.onclose=()=>{
      if(d.id==='house')refresh();
      if(!document.querySelector('dialog[open]'))place();
      if(d.contains($('notice')))$('notice').classList.remove('active');
    };
  });

  function closet(){
    const {level,title,xp,next}=progress;
    $('rank').textContent='Lv.'+(level+1)+' '+title;
    $('grow').textContent=xp+' 點 · '+(next?'再 '+(next-xp)+' 點升級':'最高等級');
    $('hats').innerHTML=hats.map(([label,min],i)=>{
      const locked=Island.hatLock(i,state,progress);
      if(locked&&min==='shop')return '';
      return '<button data-hat="'+i+'" aria-pressed="'+(i===state.hat)+'" '+(locked?'disabled':'')+'>'+
        fruit({...state,hat:i},0)+'<span>'+label+'</span>'+(locked?'<small>'+icon('lock')+locked+'</small>':'')+'</button>';
    }).join('');
    $('scarves').innerHTML=scarves.map(([label,color],i)=>'<button data-scarf="'+i+'" aria-pressed="'+(i===state.scarf)+'"><i style="background:'+color+'"></i>'+label+'</button>').join('');
    $('ranks').innerHTML=ranks.map(([xp,title,unlock],i)=>'<li class="'+(level===i?'now':'')+'"><b>Lv.'+(i+1)+' '+title+'</b><span>'+xp+' 點</span>'+unlock+'</li>').join('');
  }
  $('rename').onsubmit=e=>{
    e.preventDefault();
    state.name=Island.name($('petName').value);
    $('petName').value=state.name;
    ring();earn('嗨，'+(state.name||'吉米果')+'！一起出發！');
  };
  $('closet').addEventListener('click',e=>{
    const choice=e.target.closest('[data-hat],[data-scarf]');
    if(!choice||choice.disabled)return;
    const key=choice.hasAttribute('data-hat')?'hat':'scarf',value=Number(choice.dataset[key]);
    if(state[key]===value)return;
    const first=!state.dressed;
    state[key]=value;state.dressed=true;
    ring();earn(first?'第一次換裝！成長點數 +5':'新造型已穿上！');
    closet();
    $('closet').querySelector('[data-'+key+'="'+value+'"]').focus({preventScroll:true});
  });
  function guide(){
    const {count,english,math,extra,xp}=progress;
    const row=(label,detail,done,link)=>'<button '+(link?'data-open="'+link+'"':'data-close')+'><span class="seal '+(done?'done':'')+'">'+icon(done?'check':'star')+'</span><span>'+label+'<small>'+detail+'</small></span>'+icon('next')+'</button>';
    $('quests').innerHTML='<h3>登島任務 <span>共 '+xp+' 點</span></h3>'+
      row('找回星星 '+count+' / 3','每顆 5 點 · 集滿送小澄玩偶',count===3,count===3?'house':'')+
      row('換上新造型','第一次更換領巾或頭飾 +5 點',state.dressed,'closet')+
      row('把家具帶回家','第一次布置 +5 點 · 送水母夜燈',state.nest,'house');
    $('enTotal').textContent=english+'/24';
    $('mathTotal').textContent=math+'/24';
    $('guide').querySelector('.privacy').textContent='學校同步已累積 '+lessons.school+' 點。'+(extra?'其他冒險已累積 '+(extra*10)+' 點。':'')+'訪客進度保存在本機，配對後可同步至家庭帳號。';
  }

  const floor=$('floor'),placed=$('placed');
  function remember(){
    history.push({...state.room});
    if(history.length>40)history.shift();
  }
  function spot(el,i,pos){
    el.style.left=pos[0]+'%';
    el.style.top=pos[1]+'%';
    el.style.zIndex=i===3?0:pos[1];
  }
  function room(){
    const has=i=>i in state.room;
    $('roomTitle').textContent=(state.name||'吉米果')+'的小屋';
    $('roomHint').textContent=selected===null?'選家具放進小屋，拖曳來移動。':items[selected][0]+' · 點地板移動';
    $('undo').disabled=!history.length;
    $('remove').disabled=selected===null;
    $('saveHint').textContent=$('storageNote').hidden?'布置會自動儲存':'僅限本次遊玩';
    $('furniture').innerHTML=items.map(([label],i)=>{
      const why=Island.lock(i,state,progress);
      if(why&&['shop','vault','twin','gate','starPair','galaxy'].includes(items[i][1]))return '';
      return '<button data-pick="'+i+'" aria-pressed="'+(i===selected)+'" class="'+(why?'locked':'')+'">'+furniture(i)+
        '<span>'+label+'</span>'+(why?'<small>'+icon('lock')+why+'</small>':has(i)?icon('check'):'')+'</button>';
    }).join('');
    placed.replaceChildren();
    for(const [key,pos] of Object.entries(state.room)){
      const i=Number(key),el=document.createElement('button');
      el.className='piece';el.dataset.item=i;el.style.width=items[i][2]+'%';
      el.setAttribute('aria-label','移動'+items[i][0]);
      el.setAttribute('aria-pressed',String(selected===i));
      el.innerHTML=furniture(i);spot(el,i,pos);
      placed.append(el);
    }
  }
  const spots=[[16,69],[81,70],[70,88],[50,90],[34,85],[20,93],[37,66],[88,92],[68,67],[58,95],[16,84],[84,85],
    [35,87],[64,70],[13,87],[75,90],[51,93],[23,72],[86,66],[68,74],[25,69],[65,87],[78,78],[41,72],
    [26,92],[80,92],[20,68],[63,72],[45,74],[74,73],[57,91],[30,86],
    [13,72],[69,83],[42,86],[85,75],
    [22,78],[46,92],[79,87],[58,68],
    [31,72],[79,71],[67,90],[29,90],
    [18,72],[69,69],[43,91],[79,86],
    [24,78],[73,83],[52,87],[85,79],
    [28,91],[70,74],[46,89],[82,83],
    [16,81],[77,68],[52,92],[81,86],
    [32,85],[73,70],[64,91],[24,72],
    [19,65],[35,68],[51,66],[68,68],[83,66],[24,80],[42,81],[60,80],[77,81],[33,93],[66,93]];
  $('furniture').onclick=e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    const i=Number(btn.dataset.pick), why=Island.lock(i,state,progress);
    if(why){say(why+'，就能帶回'+items[i][0]+'！');return}
    selected=i;
    if(!(i in state.room)){
      remember();
      const home=spots[i]||[19+((i-Island.vaultItem)%4)*20,72+(Math.floor((i-Island.vaultItem)/4)%2)*18];
      state.room[i]=Island.position(i,...home);
      const first=!state.nest;
      state.nest=true;
      earn(first?'第一次布置 +5 點！收到水母夜燈。':'');
      ring();
    }
    room();
    $('furniture').querySelector('[data-pick="'+i+'"]').focus({preventScroll:true});
  };
  $('undo').onclick=()=>{
    if(!history.length)return;
    state.room=history.pop();selected=null;store();room();
  };
  $('remove').onclick=()=>{
    if(selected===null)return;
    remember();delete state.room[selected];selected=null;store();room();
  };
  function drop(i,pos,keyboard=false){
    if(!state.room[i])return;
    if(pos.some((n,j)=>n!==state.room[i][j])){
      remember();
      state.room[i]=pos;store();
    }
    selected=i;room();
    if(keyboard)placed.querySelector('[data-item="'+i+'"]').focus({preventScroll:true});
  }
  function coords(e){
    const box=floor.getBoundingClientRect();
    return [(e.clientX-box.left)*100/box.width,(e.clientY-box.top)*100/box.height];
  }
  floor.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    const el=e.target.closest('.piece');
    if(!el){
      if(e.target===floor&&selected!==null){
        const [x,y]=coords(e);
        if(y>43)drop(selected,Island.position(selected,x,y));
      }
      return;
    }
    const i=Number(el.dataset.item), [x,y]=coords(e);
    drag={i,el,dx:state.room[i][0]-x,dy:state.room[i][1]-y,id:e.pointerId,pos:state.room[i]};
    el.classList.add('holding');floor.setPointerCapture(e.pointerId);
  };
  floor.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const [x,y]=coords(e);
    drag.pos=Island.position(drag.i,x+drag.dx,y+drag.dy);
    spot(drag.el,drag.i,drag.pos);
  };
  floor.onpointerup=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const {i,pos}=drag;drag=null;drop(i,pos);
  };
  floor.onpointercancel=floor.onlostpointercapture=()=>{if(drag){drag=null;room()}};
  floor.onclick=e=>{
    const btn=e.target.closest('.piece');
    if(e.detail===0&&btn){
      const i=Number(btn.dataset.item);drop(i,state.room[i],true);
    }
  };
  placed.onkeydown=e=>{
    const step={ArrowUp:[0,-3],ArrowDown:[0,3],ArrowLeft:[-3,0],ArrowRight:[3,0]}[e.key];
    if(!step)return;
    e.preventDefault();
    const i=Number(e.target.dataset.item);
    drop(i,Island.position(i,...state.room[i].map((v,k)=>v+step[k])),true);
  };
  function reload(){
    sync();place();
    if($('guide').open)guide();
    if($('closet').open)closet();
    if($('house').open){history=[];selected=null;room()}
  }
  window.addEventListener('pageshow',e=>{if(e.persisted)reload()});
  window.addEventListener('pagehide',stop);
  window.addEventListener('gimmy-restored',reload);
  window.addEventListener('storage',e=>{
    if(GimmyStore.space&&e.key?.startsWith(GimmyStore.space)&&e.key!==GimmyStore.space+'cloud'){reload();return}
    if(e.key===Post.key){
      state.owned=office.sync();
      if($('office').open)office.redraw();
      if($('closet').open)closet();
      if($('house').open)room();
    }else if(e.key===null||e.key===Island.key||e.key.startsWith('buddy1.')||e.key.startsWith('gimmygo.school.')||e.key.startsWith('gimmygo.books.'))reload();
  });
  const office=createOffice({
    ring,
    current:()=>({state,progress}),
    use:useCollectible
  });
  function useCollectible(id){
    if(id==='wall'){openPanel('house');return}
    const furniture=id[0]==='f',index=Number(id.slice(1));
    openPanel(furniture?'house':'closet');
    const selector=furniture?'[data-pick="'+index+'"]':'[data-hat="'+index+'"]';
    document.querySelector(selector)?.click();
  }
  window.addEventListener('gimmy-collectible',e=>{
    if(state.owned.includes(e.detail))useCollectible(e.detail);
  });
  window.addEventListener('gimmy-chime',()=>ring([523,659,784,1047]));
  sync();place();
  function followShortcut(){
    if(['#daily','#shop','#album'].includes(location.hash))openPanel(location.hash.slice(1));
  }
  window.addEventListener('hashchange',followShortcut);
  followShortcut();
})();
