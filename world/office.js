'use strict';
function createOffice({current,ring,use}){
  const $=id=>document.getElementById(id);
  const sheet=$('office'),pages=$('pages');
  const {decor,furniture,fruit,icon}=WorldArt;
  const coin=amount=>`<span class="cash">${decor(23)}${amount}</span>`;
  const picture=(id,extra='')=>`<span class="postcard ${extra}" role="img" aria-label="${Letters[id].label}" style="background-position:${id%4*100/3}% ${Math.floor(id/4)*50}%"></span>`;
  const tabs=['daily','shop','album'];
  const kinds=['英文線索','數學包裹','拼回明信片'];
  const grades=Post.grades;
  let log,n=Post.day(),tab='daily',category='cards',filter='all',problem=null,puzzle=null,selected=-1,voice,canSave=true;
  const amount=()=>Post.balance(log);
  const complete=i=>Post.has(log,n,i);
  const today=()=>Post.count(log.days[n]);
  const title=()=>Letters[Post.card(n)];
  const mark=text=>{$('postAlert').textContent=text};
  function read(){
    if(!canSave&&log)return log;
    try{return Post.read(JSON.parse((globalThis.GimmyStore||localStorage).getItem(Post.key)))}
    catch(e){
      if(e.name!=='SyntaxError'){canSave=false;$('storageNote').hidden=false}
      return Post.read({});
    }
  }
  function counter(){
    const value=amount();
    document.querySelectorAll('[data-counter]').forEach(el=>{
      el.innerHTML=coin(value);
      el.setAttribute('aria-label','果幣商店，還有 '+value+' 枚果幣');
    });
    $('todayCount').textContent=today()===3?'✓':today()+'/3';
    $('mailDoor').classList.toggle('allDone',today()===3);
    $('wallArt').hidden=log.wall===null;
    $('wallArt').innerHTML=log.wall===null?'':picture(log.wall);
  }
  function sync(){
    log=read();counter();
    return Post.inventory(log);
  }
  function save(){
    try{(globalThis.GimmyStore||localStorage).setItem(Post.key,JSON.stringify(log));canSave=true}
    catch{canSave=false;$('storageNote').hidden=false}
    current().state.owned=Post.inventory(log);
    counter();
  }
  function stopVoice(){voice?.pause();voice=null}
  function display(html,label){
    stopVoice();
    pages.innerHTML=html;
    sheet.scrollTop=0;
    if(sheet.open)pages.focus({preventScroll:true});
    mark(label||'');
  }
  function open(next){
    if(!tabs.includes(next))return;
    n=Post.day();counter();tab=next;problem=null;puzzle=null;
    $('officeTitle').textContent=['海風郵局','果幣商店','我的收藏'][tabs.indexOf(tab)];
    sheet.querySelectorAll('.officeTabs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)));
    if(tab==='daily')daily();
    if(tab==='shop')shop();
    if(tab==='album')album();
  }
  function dayChanged(){
    if(n===Post.day())return false;
    n=Post.day();counter();
    if(sheet.open&&tab==='daily'){open('daily');mark('新的一天，來信已經送達！')}
    return true;
  }
  function checkDate(){
    if(!document.hidden)dayChanged();
  }
  document.addEventListener('visibilitychange',checkDate);
  window.addEventListener('pageshow',checkDate);
  window.addEventListener('focus',checkDate);
  setInterval(checkDate,15000);
  sheet.addEventListener('close',stopVoice);
  window.addEventListener('pagehide',stopVoice);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoice()});
  const action=(type,value,text,cls='primary')=>`<button class="${cls}" data-${type}="${value}">${text}</button>`;
  function daily(){
    const l=title(),done=today()===3;
    const top=done?picture(Post.card(n)) : decor(20);
    const grade=grades.map((g,i)=>`<option value="${i+1}" ${log.grade===i+1?'selected':''}>${g}</option>`).join('');
    const rows=kinds.map((label,i)=>`<button class="stepRow ${complete(i)?'clear':''}" data-task="${i}">
        <span class="seal">${complete(i)?icon('check'):i+1}</span>
        <span>${label}<small>${complete(i)?'已領取 · 再玩一次':['聽聽看，信裡說了什麼？','替郵差算一算','交換兩格，還原風景'][i]}</small></span>
        ${coin(complete(i)?'已領':'+10')}${icon('next')}</button>`).join('');
    display(`<div class="letter ${done?'delivered':''}">${top}<div><small>${Post.date(n)} · ${l.from} 的信</small>
      <h3>${done?l.title+' · 已收藏':'有一封信給你！'}</h3><p>${done?l.end:l.note}</p></div></div>
      <div class="dayTop"><strong>今日任務　${today()} / 3</strong><label>挑戰年級 <select id="postGrade">${grade}</select></label></div>
      <div class="tasks">${rows}</div>
      <p class="subline">${done?'明信片已蓋上今天的郵戳。明天再來收信！':'完成三關，收藏今天的明信片。'} 依裝置日期，午夜換信。每關每天只發一次果幣，換年級也一樣。</p>
      <div class="rowBtns">${done?action('gallery','cards','看明信片','plain'):''}${action('tab','shop','去果幣商店 ›')}</div>`,'每日任務');
  }
  pages.addEventListener('change',e=>{
    if(e.target.id!=='postGrade'||dayChanged())return;
    log=read();log.grade=Number(e.target.value);save();daily();
  });
  function launch(i){
    if(![0,1,2].includes(i))return;
    problem={i,selection:log.partner};
    const head=`<div class="taskBar">${action('tab','daily','‹ 回信箱','plain')}<strong>${grades[log.grade-1]} · ${kinds[i]}</strong>${complete(i)?'<small>已領取</small>':coin('+10')}</div>`;
    if(i===2){
      puzzle=Post.puzzle(n,log.grade);selected=-1;
      display(head+`<p class="prompt">點兩塊交換位置，拼回明信片！</p>
        <div class="puzzle" id="puzzle"></div><div class="solveTools">
          <button id="answerPic" data-reveal>看原圖</button>${action('assist','','幫我拼一塊','plain')}</div>
        <p id="clue" role="status" class="subline">拼對的圖塊會亮起綠色勾勾。</p>`,'拼明信片');
      paintTiles();
      assist('先找出四個角，再把邊拼起來。');
      return;
    }
    const q=i===0?Post.english(n,log.grade):Post.math(n,log.grade);
    problem.q=q;
    const audio=i===0?`<div class="lineCard"><button data-listen aria-label="聽英文線索">${icon('sound')}聽英文</button><p lang="en">${q.text}</p></div>`:
      `<div class="parcel">${decor(20)}<b>${title().from} 的包裹</b></div>`;
    const opts=q.options.map((v,j)=>`<button data-answer="${j}" aria-label="${q.pictures?Letters[v].label:v}">
      ${q.pictures?picture(v):''}<span>${q.pictures?Letters[v].label:v}</span></button>`).join('');
    display(head+audio+`<p class="prompt">${q.ask}</p><div class="answers ${q.pictures?'pics':i===1?'digits':''}">${opts}</div>
      <div id="clue" role="status">${action('hint','','給我提示','plain')}</div>`,q.ask);
    assist(q.text||q.ask,q.answer);
  }
  function assist(line,correct){
    if(!log.partner||!globalThis.GimmyTeam)return;
    const host=document.createElement('div');
    pages.querySelector('.prompt').after(host);
    GimmyTeam.mountAid(host,{log,line,correct,choices:[...pages.querySelectorAll('.answers button')],
      onHelp:()=>{problem.hintUsed=true}});
  }
  function listen(){
    stopVoice();
    const audio=new Audio(problem.q.clip);voice=audio;
    audio.onended=()=>{if(voice===audio)voice=null};
    audio.play().catch(()=>{
      if(voice===audio)$('clue').textContent='暫時播不了語音，也可以看英文線索。';
    });
  }
  function answer(j,button){
    const q=problem.q;
    if(j===q.answer){reward();return}
    button.classList.add('retry');
    problem.attempts=(problem.attempts||0)+1;
    $('clue').textContent='再想想！'+(problem.attempts>1?q.why:q.hint);
  }
  const solved=()=>puzzle.tiles.every((v,i)=>v===i);
  function paintTiles(){
    const {cols,rows,tiles}=puzzle;
    const box=$('puzzle');
    box.style.gridTemplateColumns='repeat('+cols+',1fr)';
    box.style.gridTemplateRows='repeat('+rows+',1fr)';
    box.innerHTML=tiles.map((v,i)=>{
      const x=v%cols,y=Math.floor(v/cols);
      return `<button data-tile="${i}" aria-label="第 ${i+1} 格，圖案來自第 ${y+1} 排第 ${x+1} 格" aria-pressed="${i===selected}" class="${v===i?'fits':''}">
        <span class="fragment" style="width:${cols*100}%;height:${rows*100}%;left:-${x*100}%;top:-${y*100}%">${picture(Post.card(n))}</span>${v===i?icon('check'):''}</button>`;
    }).join('');
  }
  function swap(a,b){
    const t=puzzle.tiles;
    [t[a],t[b]]=[t[b],t[a]];selected=-1;
    if(solved()){reward();return}
    paintTiles();ring([587]);
    $('clue').textContent='已拼對 '+t.filter((v,i)=>v===i).length+' / '+t.length+' 塊。';
  }
  function tile(i){
    if(selected<0){
      selected=i;paintTiles();
      $('clue').textContent='再選一塊跟它交換。';
    }else swap(selected,i);
    $('puzzle')?.querySelector('[data-tile="'+i+'"]')?.focus({preventScroll:true});
  }
  function reward(){
    if(!problem||dayChanged())return;
    const {i,q,attempts,hintUsed,selection}=problem;problem=null;puzzle=null;
    log=read();
    const fresh=Post.earn(log,n,i);
    if(fresh&&i<2)globalThis.GimmyStore?.learn?.(i===0?'english':'math','daily',log.grade,
      'daily'+Post.card(n),i===0?'每日聽力 · '+Letters[Post.card(n)].word:'每日數學 · '+Letters[Post.card(n)].unit,i,attempts||hintUsed);
    const gain=fresh&&globalThis.GimmyTeam?.earn(log,selection,'mail-'+n+'-'+i);
    if(fresh)save();
    if(gain&&canSave)window.dispatchEvent(new Event('gimmy-outing'));
    const done=today()===3;
    const next=[0,1,2].find(j=>!complete(j));
    const headline=done&&fresh?'明信片送達了！':i===2?'拼好了！':'答對了！';
    const note=q?q.why:'每一塊都回到原來的位置了。';
    ring(done?[523,659,784,1047]:[659,880]);
    display(`<div class="receipt">
      ${done||i===2?picture(Post.card(n)):decor(23)}
      <h3>${headline}</h3>
      <strong class="reward">${fresh?'果幣 +10':'今天已領過這一關的果幣'} ・ 共有 ${amount()} 枚</strong>
      ${gain&&canSave?'<div class="mateGain">'+gain+'</div>':''}
      <p>${note}</p>${done?'<p class="ending"><b>'+title().title+'</b><br>'+title().end+'</p>':'<p>今日完成 '+today()+' / 3 關</p>'}
      <div class="rowBtns">${action('tab','shop','逛商店','plain')}${done?action('gallery','cards','看我的收藏'):action('task',next,'下一關 ›')}</div>
      ${action('tab','daily','回到每日任務','textLink')}</div>`,headline+(fresh?'果幣加十':'已領過果幣'));
  }
  function productArt(id){
    const i=Number(id.slice(1));
    return id[0]==='f'?furniture(i):fruit({...current().state,hat:i},0);
  }
  function shop(){
    const owned=log.owned;
    const links=['all','f','h'].map((id,i)=>`<button aria-pressed="${filter===id}" data-filter="${id}">${['全部','家具','頭飾'][i]}</button>`).join('');
    const goods=Post.stock.filter(p=>filter==='all'||filter===p.id[0]).map(p=>{
      const bought=owned.includes(p.id);
      return `<button data-offer="${p.id}" class="good ${bought?'got':''}">
        ${productArt(p.id)}<b>${p.label}</b>${bought?'<small>已收藏 ›</small>':coin(p.price)}</button>`;
    }).join('');
    display(`<div class="stall">${decor(21)}<div><h3>橘子市集開張囉！</h3><p>挑一件試試看。完成今日冒險或每日來信都能賺果幣，果幣只能在島上用。</p></div></div>
      <div class="filters">${links}<small>已買 ${owned.length} / ${Post.stock.length}</small></div><div class="goods">${goods}</div>
      <div class="rowBtns">${action('tab','daily','解任務賺果幣','plain')}${action('gallery','goods','查看收藏')}</div>`,'果幣商店');
  }
  const bring=id=>action('use',id,id[0]==='h'?'馬上戴上':'放進小屋');
  function offer(id,boughtNow=false){
    const p=Post.find(id);
    if(!p)return;
    const remaining=amount()-p.price,owned=log.owned.includes(id);
    const line=owned?(boughtNow?'已收入收藏冊！':'已經收藏囉！'):remaining<0?'售價 '+p.price+' 枚，還差 '+(-remaining)+' 枚果幣':'花 '+p.price+' 枚果幣，買完剩 '+remaining+' 枚。';
    display(`<div class="receipt"><div class="showcase ${id[0]==='f'?'inRoom':''}">${productArt(id)}</div>
      <small>${p.kind} · ${owned?'已收藏':'買一次就能一直用'}</small><h3>${p.label}</h3>
      <p class="bill">${line}</p>
      <div class="rowBtns">${action('tab','shop','回商店','plain')}
        ${owned?bring(id):remaining<0?action('tab','daily','到每日任務'):action('buy',id,'確認購買 · '+p.price+' 枚')}</div>
      ${owned?action('gallery','goods','打開收藏冊','textLink'):''}</div>`,p.label+'，'+line);
  }
  function buy(id){
    log=read();
    const bought=Post.buy(log,id);
    if(bought){save();ring([659,784,1047])}
    else counter();
    offer(id,bought);
  }
  function album(){
    const {state,progress}=current(),stamps=Post.stamps(log);
    const goods=[
      ...Island.items.map(([label],i)=>({id:'f'+i,label,locked:Island.lock(i,state,progress),active:i in state.room})),
      ...Island.hats.map(([label],i)=>({id:'h'+i,label,locked:Island.hatLock(i,state,progress),active:i===state.hat}))
    ];
    const filled=stamps.filter(s=>s.length).length;
    const subnav=`<div class="filters shelfTabs">
      <button data-gallery="cards" aria-pressed="${category==='cards'}">明信片 ${filled} / ${Letters.length}</button>
      <button data-gallery="goods" aria-pressed="${category==='goods'}">家具和頭飾 ${goods.filter(g=>!g.locked).length} / ${goods.length}</button></div>`;
    const order=Letters.map((_,i)=>(Post.card(n)+i)%Letters.length);
    order.sort((a,b)=>(stamps[b].at(-1)||0)-(stamps[a].at(-1)||0));
    const cards=order.map(id=>{
      const l=Letters[id];
      const dates=stamps[id],wait=(id-Post.card(n)+Letters.length)%Letters.length;
      return `<button data-card="${id}" class="stamp ${dates.length?'got':'missing'}">
        ${picture(id)}<b>${l.title}</b>
        <small>${id===log.wall?'已掛在小屋':dates.length?'已蓋 '+dates.length+' 次郵戳':wait?'再過 '+wait+' 天送達':'今天可以收集'}</small></button>`;
    }).join('');
    const entries=goods.map(({id,label,locked,active})=>{
      const target=locked?Post.find(id)?'offer':'need':'use';
      const desc=locked||(id[0]==='f'?active?'已擺放':'放進小屋':active?'佩戴中':'戴上');
      return `<button data-${target}="${id}" class="good ${locked?'missing':'got'}">${productArt(id)}<b>${label}</b><small>${desc}</small></button>`;
    }).join('');
    display(`<div class="stampInfo">${decor(22)}<div><h3>海風收藏冊</h3><p>已完成 ${stamps.flat().length} 天的來信。點明信片掛進小屋！每 12 天再訪一次，同款可再蓋郵戳。</p></div></div>
      ${subnav}${category==='cards'?'<div class="stamps">'+cards+'</div>':'<div class="goods">'+entries+'</div>'}`,'我的收藏');
  }
  function viewCard(id){
    const dates=Post.stamps(log)[id],l=Letters[id];
    const wait=(id-Post.card(n)+Letters.length)%Letters.length;
    display(`<div class="receipt">
      ${picture(id,dates.length?'':'missing')}<h3>${l.title}</h3>
      ${dates.length?'<p>'+l.end+'</p><p class="postmark">最近郵戳　'+Post.date(dates.at(-1))+' · 共 '+dates.length+' 次</p>':'<p>'+(wait?'再過 '+wait+' 天收到這封信。':'完成今天的三關，就可以收藏！')+'</p>'}
      <div class="rowBtns">${action('gallery','cards','回收藏冊','plain')}${dates.length?action('hang',id,log.wall===id?'從牆上取下':log.wall===null?'掛進小屋':'換上這一張'):action('tab','daily','今日來信')}</div></div>`,l.title);
  }
  sheet.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b||b.classList.contains('close'))return;
    if(dayChanged()&&tab==='daily')return;
    const d=b.dataset;
    if(d.tab){open(d.tab);return}
    if(d.filter){filter=d.filter;shop();return}
    if(d.gallery){category=d.gallery;open('album');return}
    if(d.offer){offer(d.offer);return}
    if(d.buy){buy(d.buy);return}
    if(d.use){use(d.use);return}
    if(d.need){openPanelForLock(d.need);return}
    if(d.card!==undefined){viewCard(+d.card);return}
    if(d.hang!==undefined){
      log=read();
      const id=+d.hang;
      if(!Post.stamps(log)[id]?.length)return;
      log.wall=log.wall===id?null:id;save();ring();use('wall');return;
    }
    if(d.task!==undefined){launch(+d.task);return}
    if(!problem)return;
    if(d.listen!==undefined){listen();return}
    if(d.hint!==undefined){problem.hintUsed=true;$('clue').textContent=problem.q.hint;return}
    if(d.answer!==undefined){answer(+d.answer,b);return}
    if(d.tile!==undefined){tile(+d.tile);return}
    if(d.reveal!==undefined){
      if($('original')){$('original').remove();b.textContent='看原圖';return}
      b.insertAdjacentHTML('beforebegin','<span id="original">'+picture(Post.card(n))+'</span>');
      b.textContent='收起原圖';return;
    }
    if(d.assist!==undefined){
      const a=puzzle.tiles.findIndex((v,i)=>v!==i);
      if(a>=0)swap(a,puzzle.tiles.indexOf(a));
    }
  });
  function openPanelForLock(id){
    const i=Number(id.slice(1)),isHat=id[0]==='h';
    const {state,progress}=current();
    const text=isHat?Island.hatLock(i,state,progress):Island.lock(i,state,progress);
    display(`<div class="receipt"><div class="showcase">${productArt(id)}</div>
      <h3>${(isHat?Island.hats:Island.items)[i][0]}</h3>
      <p>${text.startsWith('Lv.')?'升到 '+text:text}，就可以收藏這件禮物。</p>
      <div class="rowBtns">${action('gallery','goods','回收藏冊','plain')}${action('open','guide','看冒險手冊')}</div></div>`);
  }
  function enter(next){
    // Map and shared links always land on the full shop or postcard list.
    category='cards';
    filter='all';
    open(next);
  }
  return {sync,open:enter,showWall(){if(log.wall!==null)viewCard(log.wall)},canSave:()=>canSave,redraw:()=>open(tab)};
}
