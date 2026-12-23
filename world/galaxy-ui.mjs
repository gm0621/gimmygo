import {galaxies} from './galaxy-stories.mjs?v=68';
import {floors,mission,shine,solved,recordFloor,shades,shapes} from './galaxy.mjs?v=68';
import {tamed,starBond,starKey,galaxyStep,dressStars,linkStars} from './partners.mjs?v=68';
import {wishkeepers,previewWish,novaForm,starSpell} from './wishkeepers.mjs?v=68';
import {portrait} from './guard-art.mjs?v=68';

const $=id=>document.getElementById(id);
const btn=(act,text,cls='')=>`<button data-gal="${act}" class="${cls}">${text}</button>`;
const main=(act,text)=>btn(act,text,'novaMain');
const chime=()=>window.dispatchEvent(new Event('gimmy-chime'));
const note=hz=>window.dispatchEvent(new CustomEvent('gimmy-note',{detail:{hz,beat:170}}));
const duo=t=>t.ids.map(n=>wishkeepers[n].name).join(' × ');
const boss=(v,free=false)=>`<svg class="novaBoss" viewBox="-5 -6 112 105" aria-hidden="true">${WorldArt.nova(v,free)}</svg>`;
const planet=`<svg class="novaPlanet" viewBox="0 0 160 118" aria-hidden="true">
  <g transform="rotate(-20 80 60)">
    <ellipse cx="80" cy="60" rx="80" ry="15" fill="none" stroke="#ffc471" stroke-width="5"/>
    <circle cx="80" cy="60" r="48" fill="var(--deep)" stroke="var(--ice)" stroke-width="3"/>
    <path d="M37 41Q64 56 123 40Q115 17 85 12Q53 8 37 41" fill="var(--ice)" opacity=".68"/>
    <path d="M3 60C4 81 155 81 157 60M46 88Q80 102 115 87" fill="none" stroke="#ffdd93" stroke-width="6"/>
    <path d="M80 20L86 43L106 49L86 55L80 75L74 55L54 49L74 43Z" fill="#fff4b7"/>
  </g><circle cx="130" cy="14" r="7" fill="#ffd591"/><circle cx="31" cy="22" r="4" fill="white"/>
</svg>`;
const icons=['M20 2L26 14L39 16L29 25L32 38L20 32L8 38L11 25L1 16L14 14Z',
  'M20 36Q-5 19 4 8Q12 1 20 10Q28 1 36 8Q45 19 20 36Z','M23 2A18 18 0 1 0 38 26Q13 30 23 2Z'];

export function galaxyBook({getLog,getGrade,sheet,update,openStars,openCosmic}){
  const body=$('galaxyBody'),entry=$('galaxyEntry');
  let key,tale,v,page,run,q,filter='all';
  const step=k=>galaxyStep(getLog(),k);
  const count=()=>Object.values(getLog().starPairs||{}).filter(s=>s.galaxy?.step===4).length;
  const active=()=>starKey(getLog())===key;
  const name=i=>wishkeepers[tale.ids[i]].name;
  const dressed=()=>tale.ids.every(id=>getLog().starLooks?.[id]==='nova-'+key);
  const spell=()=>starSpell(tale.ids)+'・星河共鳴';
  function face(i,nova=false,route=tale){
    const n=route.ids[i],source=getLog().wishkeepers[n]||Object.keys(Island.gates).find(k=>Island.gates[k].zone===n-1);
    const member=previewWish(n,3,source);
    return portrait(nova?{...member,nova:true,starMate:route.ids[1-i]}:member);
  }
  function show(view,heading,back,html){
    page=view;
    body.dataset.page=view;
    body.style.setProperty('--deep',v.dark);
    body.style.setProperty('--ice',v.light);
    body.innerHTML=`<div class="syncHeading"><h2 tabindex="-1">${heading}</h2>${back}</div>
      ${html}<p id="novaError" role="alert"></p>`;
    sheet.scrollTop=0;
    if(sheet.open)body.querySelector('h2').focus({preventScroll:true});
  }
  function issue(){
    $('novaError').innerHTML='隊伍或進度已變動，這次沒有存好。'+btn('back','重新查看');
    $('novaError').scrollIntoView({block:'nearest'});
  }
  function scene(label,mode){
    const free=mode==='free';
    return `<div class="novaSky ${mode||''}">
      <div class="novaActors">${face(0,free)}${mode?boss(v,free):planet}${face(1,free)}</div>
      <strong>${label}</strong></div>`;
  }
  function rewards(){
    return `<div class="gatePrizes">${tale.ids.map((id,i)=>`<div>${face(i,true)}<small>星河進化</small>${novaForm(id,tale.ids[1-i])}</div>`).join('')}
      <div>${WorldArt.furniture(v.item)}<small>小屋家具</small>${v.gift}</div></div>`;
  }
  function meet(trial=false){
    const owned=tamed(getLog(),v.zone+1);
    const caption=trial?'試玩'+v.boss+'的合體技':owned?'查看'+v.boss+'的成長':'♥ 收服'+v.boss+'成為星河守護者';
    return btn(trial?'sample':owned?'profile':'rescue',caption+' ›','cosmicMeet');
  }
  function gear(){
    return `<div class="syncTools">${btn('equip',dressed()?'換回成長造型':'穿上兩款星河進化')+btn('house','家具放進小屋')}</div>`;
  }
  function suggested(){
    const log=getLog(),current=starKey(log);
    const keys=Object.keys(log.starPairs||{});
    return current||keys.find(k=>step(k)>=0&&step(k)<4)||keys[0]||'1-2';
  }
  function open(code){
    key=galaxies.has(code)?code:suggested();
    tale=galaxies.get(key);v=Island.galaxies[key];filter='all';
    if(code==='book')gallery();else portal();
  }
  function portal(){
    run=null;
    const n=step(key),ready=n>=0,won=n===4,live=active(),total=starBond(getLog(),key)?.total||0;
    const call=won?main('replay','重遊星河副本 ›'):!ready?main('trial','免費試玩四關 ›'):!live?main('join','換成這組搭檔出發 ›'):
      main('play',n?'接著玩第 '+(n+1)+' 關 · '+floors[n]+' ›':'進入星河副本 ›');
    const status=won?'已通關 · 重玩不重複發獎':!ready?'默契 '+total+' / 8　滿級後能正式挑戰、收藏獎勵':
      live?'默契滿級 · 每過一關自動存檔':'默契滿級 · 換隊會保留原隊進度';
    show('portal','星河副本',btn('book','航線 '+count()+'/55 ›'),`
      ${scene(tale.title,won?'free':'')}
      <div class="novaBy">${duo(tale)}<br>✦ ${spell()}</div>
      <p class="novaLine">${tale.opening}</p>
      <div class="novaSteps">${floors.map((f,i)=>`<span class="${i<n?'done':i===Math.max(n,0)?'on':''}">${i<n?'✓':i+1}<br>${f}</span>`).join('')}</div>
      <div class="novaInfo">${status}</div>
      ${!ready?gradePick():''}${call}
      ${won?meet()+gear():''}
      <div class="syncTools">${btn('pair',ready?'回雙星組隊':'去培養默契')+btn('book','換一條航線')+(won?btn('ending','看結局'):'')}</div>
      ${ready?gradePick()+btn('trial','試玩四關 · 不存檔','novaAlt'):''}
      ${won?rewards():'<p class="novaInfo">通關寶箱 · 星河進化 2 款 ＋ 限定家具 1 件</p>'}`);
  }
  function gradePick(){
    return `<label class="novaGrade">試玩不存檔<select id="novaGrade" aria-label="試玩年級">
      ${Post.grades.map((s,i)=>`<option value="${i+1}" ${i+1===getGrade()?'selected':''}>${s}</option>`).join('')}</select></label>`;
  }
  function gallery(){
    const routes=[...galaxies.values()].filter(t=>{
      if(filter==='ready')return step(t.key)>=0;
      if(filter==='done')return step(t.key)===4;
      return filter==='all'||t.ids.includes(+filter);
    });
    show('book','星河航線圖',btn('back','回副本'),`
      <label class="wishFilter">已通關 ${count()} / 55<select id="novaFilter">
        <option value="all">全部航線</option><option value="ready">默契滿級</option><option value="done">已通關</option>
        ${wishkeepers.slice(1).map(p=>`<option value="${p.wish}">${p.name}</option>`).join('')}</select></label>
      <div class="wishCards">${routes.map(t=>{
        const n=step(t.key),g=Island.galaxies[t.key];
        return `<button data-orbit="${t.key}"><span style="--deep:${g.dark};--ice:${g.light}">${face(0,false,t)}${n===4?boss(g,true):planet}${face(1,false,t)}</span>
          <b>${t.title}</b><small>${duo(t)}</small>
          <em>${n===4?'✓ '+g.boss:n<0?'試玩四關 ›':'第 '+(n+1)+' 關 · '+floors[n]}</em></button>`;
      }).join('')}</div>${routes.length?'':'<p>還沒有這樣的航線，選「全部航線」來試玩吧！</p>'}`);
    $('novaFilter').value=filter;
  }
  function start(mode){
    const n=step(key);
    if(mode==='play'&&(!active()||n<0||n===4)||mode==='replay'&&n!==4)return issue();
    const grade=mode==='trial'?+$('novaGrade').value:getGrade();
    run={key,grade,mode,selection:getLog().partner,step:mode==='play'?n:0};
    q=mission(key,grade);play();
  }
  const tag=()=>run.mode==='trial'?'試玩 · 不存檔':run.mode==='replay'?'重遊':'正式 · 自動存檔';
  function play(){
    const s=run.step;
    run.data={picks:[],slots:[0,0],angles:[...q.field.start],words:[],tokens:[],cast:false};
    const goal=['依照兩道英文訊號，點選正確的星章。','轉動兩個星環，把算式的答案轉到正中央。',
      '點鏡子改變斜面，讓光束穿過四面鏡子，照到右邊的星核。','照中文的意思，依序點選英文單字。'][s];
    const intro=[name(0)+'發現求救訊號！',name(1)+'找到一扇鎖住的星門。','隱藏 Boss 出現了！',v.boss+'說'][s];
    show('play','第 '+(s+1)+' 關 · '+floors[s],btn('back','回副本'),`
      <div class="novaContext"><b>${intro}</b><small>${Post.grades[run.grade-1]} · ${tag()}</small></div>
      <section class="novaMachine">
        <div class="novaTeam">${face(0)}${s<2?`<strong>${spell()}</strong>`:`<div>${boss(v)}<b>${v.boss}</b></div>`}${face(1)}</div>
        ${s===3?`<p>「${tale.fear}」</p>`:''}
        <div id="novaGoal">${goal}</div><div id="novaBoard"></div>
        <output id="novaTip" aria-live="polite"></output>
      </section>
      <div id="novaActions"></div>
      <div class="syncTools">${s===0||s===3?btn('listen','聽英文'):''}${btn('hint','想一想')+btn('reset','本關重來')}</div>`);
    paint();
  }
  function radar(d){
    const {signals,deck}=q.radar,now=signals[d.picks.length];
    return `<strong class="novaSignal">${now?(d.picks.length+1)+' / 2　'+now.text:'✦ 兩道訊號已鎖定'}</strong>
      <div class="novaRadar">${deck.map(({color,shape},i)=>{
        const marked=d.picks.includes(i),dim=now&&d.cast&&now.color!==color;
        return `<button data-signal="${i}" aria-label="${shades[color][1]}色${shapes[shape][1]}"
          class="${marked?'picked':dim?'dim':''}" ${!now||marked?'disabled':''}>
          <svg viewBox="0 0 40 40" aria-hidden="true"><path fill="${shades[color][2]}" stroke="white" stroke-width="1.6" d="${icons[shape]}"/></svg>
          <small>${shades[color][1]}</small></button>`;
      }).join('')}</div>`;
  }
  function rings(d){
    return `<div class="novaRings">${q.rings.map(({values,prompt,answer},i)=>{
      const n=d.slots[i],ready=d.cast&&values[n]===answer;
      return `<div class="novaWheel ${ready?'aligned':''}"><b>${prompt} ＝ ？</b>
        <button data-wheel="${i}" data-turn="-1" aria-label="上一個數字">▲</button>
        <div class="novaValue"><small>${values[(n+3)%4]}</small><strong>${values[n]}</strong><small>${values[(n+1)%4]}</small></div>
        <button data-wheel="${i}" data-turn="1" aria-label="下一個數字">▼</button>
        <small>${ready?'✓ 對準了':name(i)}</small></div>`;
    }).join('')}</div>`;
  }
  function optics(d){
    const {r,t,mirrors}=q.field,{points,hits,next,lit}=shine(q.field,d.angles);
    const x=n=>60+54*n,y=n=>30+54*n;
    const ray=arr=>arr.map(([a,b])=>x(a)+','+y(b)).join(' ');
    const line=ray(points),back=d.cast&&!lit?shine(q.field,d.angles,true):null;
    const colors=Island.starPairs[key].cast.map(p=>p.light);
    const synced=d.angles.filter((a,i)=>a===q.field.answer[i]).length;
    return `<div class="novaLight"><svg viewBox="0 0 282 222" aria-hidden="true">
      <g fill="white" opacity=".4">${Array.from({length:16},(_,i)=>`<circle cx="${x(i%4)}" cy="${y(Math.floor(i/4))}" r="3"/>`).join('')}</g>
      ${back?`<polyline points="${ray(back.points)}" stroke="${colors[1]}" stroke-width="10" opacity=".6"/>
        <polyline points="${ray(back.points)}" stroke="#ffdc6f" stroke-width="4"/>`:''}
      <polyline points="${line}" stroke="${colors[0]}" stroke-width="11" opacity=".55"/>
      <polyline points="${line}" stroke="white" stroke-width="4"/>
      <path d="M5 -12L27 0L5 12Z" fill="#86ffff" transform="translate(0 ${y(r)})"/>
      <g transform="translate(267 ${y(t)})"><circle r="14" fill="${lit?'#fc9844':'#7140aa'}" stroke="#fff5be" stroke-width="2"/>
      <path d="M0 -13L4 -4L13 0L4 4L0 13L-4 4L-13 0L-4 -4Z" fill="#ffe679"/></g></svg>
      ${mirrors.map(([a,b],i)=>`<button data-glass="${i}" style="left:${x(a)/2.82}%;top:${y(b)/2.22}%"
        aria-label="鏡子 ${i+1}，${d.angles[i]?'左上到右下':'左下到右上'}" class="${hits.includes(i)||back?.hits.includes(i)?'hit':''} ${d.cast&&next===i?'turnNext':''}">
        <small>${i+1}</small><i style="transform:rotate(${d.angles[i]?45:-45}deg)"></i></button>`).join('')}</div>
      ${d.cast?`<div class="novaPowerMeter"><b>${name(0)}</b> ${synced} / 4 面對準 <b>${name(1)}</b></div>`:''}`;
  }
  function words(d){
    const {words,cards,translation}=q.message;
    return `<strong class="novaSignal">${translation}</strong>
      <div class="novaSentence">${words.map((w,i)=>`<b>${d.words[i]||'…'}</b>`).join('')}.</div>
      <div class="novaWords">${cards.map((word,i)=>`<button data-token="${i}" ${d.tokens.includes(i)?'disabled':''}>${word}</button>`).join('')}</div>`;
  }
  function tip(text){$('novaTip').textContent=text}
  function hint(){
    const d=run.data;
    if(solved(q,run.step,{...d,cast:true}))return '準備好了，按金色按鈕發動合體技！';
    switch(run.step){
      case 0:return q.radar.signals[d.picks.length].tip;
      case 1:{
        const i=q.rings.findIndex((r,j)=>r.values[d.slots[j]]!==r.answer);
        return (i?'右':'左')+'環 · '+q.rings[i].hint;
      }
      case 2:{
        const i=shine(q.field,d.angles).next;
        return d.cast?'兩端一起發光了！轉動金框的鏡子，接通兩道光。':'從左邊的三角形沿著光走。試試轉動第 '+(i+1)+' 面鏡子。';
      }
      case 3:return '第 '+(d.words.length+1)+' 個字的開頭是「'+q.message.words[d.words.length][0]+'」。';
    }
  }
  function paint(feedback){
    const {step:s,data:d}=run;
    $('novaBoard').innerHTML=[radar,rings,optics,words][s](d);
    const ready=solved(q,s,{...d,cast:true});
    const power=['分色掃描','星環校準','雙向折射','星語提示'][s];
    const done=['傳送訊號','啟動雙環','擊破護盾','解救'+v.boss][s];
    $('novaActions').innerHTML=ready?main('fire','✦ '+starSpell(tale.ids)+' · '+done):
      d.cast?btn('hint','✦ 合體中 · '+power+'　再看提示','novaAlt'):main('power','✦ 發動星河共鳴 · '+power);
    if(d.cast&&s===3){
      const first=q.message.words[d.words.length]?.[0];
      for(const b of body.querySelectorAll('[data-token]'))b.classList.toggle('dim',b.textContent[0]!==first);
    }
    tip(ready?['兩盞訊號燈都亮了！','兩個答案都正確！','星核亮了！趁現在發動合體技！',q.message.text][s]:
      feedback|| (d.cast?hint():['先看顏色，再找形狀。','按 ▲ 或 ▼ 轉動星環。','從左邊的光源出發，讓星核亮起來。','想聽整句話，按下方的「聽英文」。'][s]));
  }
  function pass(){
    const s=run.step;
    run.data.cast=true;
    if(!solved(q,s,run.data))return issue();
    if(run.mode==='play'&&!update(log=>recordFloor(log,run)))return issue();
    chime();
    if(s===3)return ending();
    const lines=[
      '求救聲從星門背後傳來。'+name(1)+'接住兩顆星章，星門的引擎卻一動也不動。',
      '星門緩緩打開。原來是'+v.boss+'困在了鏡子裡！牠越用力掙扎，護盾就變得越厚。',
      '護盾碎成一場流星雨。'+v.boss+'終於說出心裡的話。「'+tale.fear+'」'
    ];
    show('clear','第 '+(s+1)+' 關完成！',btn('back','回副本'),`
      ${scene(s===0?'雙環星門':s===1?'隱藏 Boss · '+v.boss:'護盾已解除',s?'meet':'')}
      <p class="novaLine">${lines[s]}</p><div class="novaInfo">${tag()}</div>
      ${main('next','第 '+(s+2)+' 關 · '+floors[s+1]+' ›')}`);
  }
  function ending(){
    const trial=run?.mode==='trial';
    // The storage transaction succeeds before the async party refresh.
    if(!trial&&run?.mode!=='play'&&step(key)!==4)return issue();
    show('ending','星河重現！',btn('back','回副本'),`
      ${scene('解救了'+v.boss+'！','free')}
      <p class="novaLine"><b>${tale.title} · 尾聲</b><br>${tale.ending}</p>
      <div class="novaInfo">${trial?'試玩預覽 · 正式通關後才能收藏':run?.mode==='play'?'兩款星河進化和家具已收藏！':'已收藏 · 重玩不會重複領獎'}</div>
      ${meet(trial)}${rewards()}${trial?'':gear()}
      ${main('book','探索其他星河航線 ›')}
      <div class="syncTools">${btn('pair','回雙星組隊')+btn('back','重遊副本')}</div>`);
  }
  function interact(b){
    const {signal,wheel,turn,glass,token,gal}=b.dataset,d=run.data;
    let focus;
    if(signal!==undefined){
      const target=q.radar.signals[d.picks.length];
      if(!target)return;
      if(+signal!==target.answer){note(220);tip('再試一次！'+hint());return}
      d.picks.push(+signal);
    }else if(wheel!==undefined){
      d.slots[wheel]=(d.slots[wheel]+Number(turn)+4)%4;
      focus='[data-wheel="'+wheel+'"][data-turn="'+turn+'"]';
    }else if(glass!==undefined){
      d.angles[glass]=!d.angles[glass];focus='[data-glass="'+glass+'"]';
    }else if(token!==undefined){
      if(q.message.cards[token]!==q.message.words[d.words.length]){
        note(220);tip('換個字試試！'+hint());return;
      }
      d.tokens.push(+token);d.words.push(q.message.cards[token]);
    }else if(gal==='power'){
      d.cast=true;
      body.querySelector('.novaTeam').classList.add('powered');
    }else if(gal==='hint')return tip(hint());
    else if(gal==='reset')return play();
    else if(gal==='fire')return pass();
    else if(gal==='listen'){
      const line=run.step===0?q.radar.signals[Math.min(d.picks.length,1)].text:q.message.text;
      if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return tip(line);
      const speech=new SpeechSynthesisUtterance(line);speech.lang='en-US';speech.rate=.74;
      speech.onerror=()=>{if(page==='play')tip(line)};
      speechSynthesis.cancel();speechSynthesis.speak(speech);return;
    }else return;
    note(440+run.step*70+(d.picks.length+d.words.length)*45);
    paint();
    if(focus)body.querySelector(focus)?.focus({preventScroll:true});
  }
  body.onchange=e=>{
    if(e.target.id==='novaFilter'){filter=e.target.value;gallery();$('novaFilter').focus({preventScroll:true})}
  };
  body.onclick=e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled)return;
    const {gal,orbit}=b.dataset;
    if(orbit){const prev=filter;open(orbit);filter=prev;return}
    switch(gal){
      case 'back':return portal();
      case 'pair':return openStars(key);
      case 'sample':return openCosmic(v.zone+1,key,tale.ids[0]);
      case 'profile':return openCosmic(v.zone+1,key);
      case 'rescue':return openCosmic(v.zone+1,key,null,true);
      case 'book':return gallery();
      case 'join':
        if(!update(log=>galaxyStep(log,key)>=0&&linkStars(log,...tale.ids)))return issue();
        return portal();
      case 'play':case 'trial':case 'replay':return start(gal);
      case 'next':if(page==='clear'){run.step++;play()}return;
      case 'ending':return ending();
      case 'equip':
        if(!update(log=>dressStars(log,key,true)))return issue();
        chime();return;
      case 'house':
        if(step(key)!==4)return issue();
        sheet.close();window.dispatchEvent(new CustomEvent('gimmy-collectible',{detail:'f'+v.item}));return;
    }
    if(page==='play')interact(b);
  };
  function render(){
    const n=step(starKey(getLog()));
    entry.hidden=false;
    entry.textContent='✦ 星河副本 · '+(n<0?'試玩隱藏 Boss':n===4?'已通關':n?'接續第 '+(n+1)+' 關':'默契滿級，出發！')+' ›';
    if(!sheet.open||body.hidden)return;
    if(page==='portal')portal();
    if(page==='book')gallery();
    if(page==='ending'){
      const b=body.querySelector('[data-gal=equip]');
      if(b)b.textContent=dressed()?'換回成長造型':'穿上兩款星河進化';
    }
  }
  return {open,render};
}
