import {guardians,auraName} from './guardians.mjs?v=68';
import {gateStep,resonance,teamUp,twinKey,dressPair} from './partners.mjs?v=68';
import {gates} from './gate-stories.mjs?v=68';
import {keeperFace,evolved} from './guard-art.mjs?v=68';
import {colors,symbols,moves,stages,mirror,moveTo,nextMove,enterGate,solved,saveGate,balanced} from './wishgate.mjs?v=68';

const $=id=>document.getElementById(id);
const btn=(id,text,cls='')=>`<button data-gate-act="${id}" class="${cls}">${text}</button>`;
const main=(id,text)=>btn(id,text,'gateMain');
const sound=()=>window.dispatchEvent(new Event('gimmy-chime'));
const ping=hz=>window.dispatchEvent(new CustomEvent('gimmy-note',{detail:{hz,beat:200}}));
const title=ids=>ids.map(n=>guardians[n].name).join(' × ');
const bossArt=(v,free)=>`<svg class="dreamBoss" viewBox="-5 -3 110 106" aria-hidden="true">${WorldArt.dream(v,free)}</svg>`;
const portal=`<svg viewBox="0 0 160 140" class="gatePortal" aria-hidden="true">
  <path d="M20 126V74Q20 10 80 10T140 74V126Z" fill="#352062" stroke="#68549e" stroke-width="12"/>
  <path d="M28 124V73A52 52 0 0 1 132 73V124Z" fill="var(--night)" stroke="#fcd27f" stroke-width="5"/>
  <ellipse cx="80" cy="120" rx="73" ry="11" fill="#6a51af" stroke="#ffda87" stroke-width="3"/>
  <path d="M80 23L91 62L124 72L91 83L80 115L69 83L36 72L69 62Z" fill="var(--glow)" stroke="#fffbbe" stroke-width="3"/>
  <path d="M80 48L90 72L80 92L70 72Z" fill="#fff"/>
  <g fill="#f8cb77"><path d="M6 116V83L20 63L34 83V116ZM126 116V83L140 63L154 83V116Z"/><circle cx="80" cy="13" r="12"/></g>
  <path d="M80 4L86 13L80 22L74 13ZM20 77L26 87L20 97L14 87ZM140 77L146 87L140 97L134 87Z" fill="var(--night)"/>
</svg>`;
const gradeOptions=n=>Post.grades.map((g,i)=>`<option value="${i+1}" ${i+1===n?'selected':''}>${g}</option>`).join('');

export function gateBook({getLog,getGrade,sheet,update,openTwins,openWish}){
  const body=$('gateBody');
  let key,story,v,page,filter='all',run,action,joining=false;
  const count=()=>Object.values(getLog().twins||{}).filter(x=>x.gate?.step===4).length;
  const stepOf=k=>gateStep(getLog(),k);
  const face=id=>page==='play'&&action?.powered?evolved(id,key,getLog().keepers[id]):keeperFace(id,3,getLog().keepers[id]);
  const equipped=()=>story.ids.every(n=>getLog().auras?.[n]===key);
  function set(k){key=k;story=gates.get(key);v=Island.gates[key]}
  function show(screen,label,back,html){
    page=screen;body.dataset.scene=screen;
    body.innerHTML=`<div class="syncHeading"><h2 tabindex="-1">${label}</h2>${back}</div>
      ${html}<p class="gateError" role="alert"></p>`;
    sheet.scrollTop=0;
    if(sheet.open)body.querySelector('h2').focus({preventScroll:true});
  }
  function error(){
    const p=body.querySelector('.gateError');
    if(!p)return;
    p.innerHTML='沒有存好，請確認隊伍和進度。'+btn('back','回副本');
    p.scrollIntoView({block:'nearest'});
  }
  function stage(label,mode='portal'){
    const free=mode==='free',boss=mode!=='portal';
    const [a,b]=story.ids;
    const cast=id=>free?evolved(id,key,getLog().keepers[id]):keeperFace(id,3,getLog().keepers[id]);
    return `<div class="gateSky ${mode}" style="--night:${v.dark};--glow:${v.light}">
      <div class="gateActors">${cast(a)}${boss?bossArt(v,free):portal}${cast(b)}</div>
      <b>${label}</b></div>`;
  }
  function prizes(){
    const costumes=story.ids.map(n=>`<div>${evolved(n,key,getLog().keepers[n])}<small>限定進化</small>
      <b>${auraName(n,key)}</b></div>`).join('');
    return `<div class="gatePrizes">${costumes}<div>${WorldArt.furniture(v.item)}<small>小屋家具</small><b>${v.gift}</b></div></div>`;
  }
  function suggested(){
    const log=getLog(),active=twinKey(log);
    if(active)return active;
    const ready=Object.keys(log.twins||{}).filter(k=>stepOf(k)>=0);
    return ready.find(k=>stepOf(k)>0&&stepOf(k)<4)||ready.find(k=>stepOf(k)===0)||ready[0]||
      [...gates.keys()].find(k=>stepOf(k)>=0)||'1-2';
  }
  function open(k){
    set(gates.has(k)?k:suggested());
    filter='all';joining=false;
    if(k==='book')gallery();else panel();
  }
  function panel(){
    run=null;
    const step=stepOf(key),s=resonance(getLog(),key),ready=step>=0,active=twinKey(getLog())===key;
    const can=step===4?main('ending','回顧結局與領取獎勵 ›'):!ready?main('trial','試玩完整副本 ›'):
      main(active?'play':'join',(active?'':'組隊後')+(step?'繼續第 '+(step+1)+' 關':'進入星願副本')+' ›');
    const tip=ready?step===4?'已通關 · 造型和家具都已收藏。':(active?'同行中':'將換成這組搭檔')+' · '+Post.grades[getGrade()-1]+'挑戰 · 每過一關都會存檔。':
      (s?'默契 '+s.total+' / 8 點':'收服兩位並累積 8 點默契')+'。試玩不會改動存檔。';
    show('panel','星願副本',btn('gallery','副本圖鑑 '+count()+'/55 ›'),`
      ${stage(title(story.ids),step===4?'free':'portal')}
      <div class="gatePrologue"><small>《${story.origin}》 · ${story.skill}</small><h3>${story.title}</h3><p>${story.opening}</p></div>
      <div class="gatePath">${stages.map((s,i)=>`<span class="${step>i?'done':step===i?'current':''}"><i>${step>i?'✓':i+1}</i>${s}</span>`).join('')}</div>
      <p class="gateNote">${tip}</p>
      ${step===4?inviteBoss(false):''}
      ${can}
      <div class="syncTools">
        ${!ready?`<label>試玩年級 <select id="gateGrade">${gradeOptions(getGrade())}</select></label>`:step===4?btn('replay','重玩副本'):btn('trial','試玩四關')}
        ${btn('pair',ready?'回雙守護者':'去組隊、練默契 ›')}</div>
      ${prizes()}`);
  }
  function gallery(){
    const data=[...gates.values()].map(g=>({...g,step:stepOf(g.key)}));
    const rows=data.filter(t=>filter==='all'||(filter==='ready'?t.step>=0:filter==='won'?t.step===4:t.ids.includes(+filter)));
    show('gallery','星願副本圖鑑',btn('back','回副本'),`
      <label class="wishFilter">已通關 ${count()} / 55<select id="gateFilter" aria-label="篩選星願副本">
        <option value="all">全部組合</option><option value="ready">默契滿級</option><option value="won">已通關</option>
        ${guardians.slice(1).map(g=>`<option value="${g.id}">${g.name}</option>`).join('')}</select></label>
      <div class="gateList">${rows.map(g=>{
        const v=Island.gates[g.key],won=g.step===4;
        return `<button data-gate-key="${g.key}" style="--night:${v.dark};--glow:${v.light}">
          <span class="gateThumb">${won?bossArt(v,true):portal}</span>
          <span><b>${g.title}</b><small>${title(g.ids)}</small><em>${won?'✓ '+v.boss+' · 換裝':g.step<0?'試玩副本':g.step?'接著玩第 '+(g.step+1)+' 關':'可正式挑戰'}</em></span><i>›</i></button>`;
      }).join('')}</div>${rows.length?'':'<p>這裡還沒有副本，選「全部組合」就能先試玩。</p>'}`);
    $('gateFilter').value=filter;
  }
  function start(mode){
    const grade=mode==='trial'&&$('gateGrade')?+$('gateGrade').value:getGrade();
    run=enterGate(getLog(),key,grade,mode);
    if(!run){joining=false;return error()}
    play();
  }
  const badge=()=>run.mode==='trial'?'試玩 · 不存檔':run.mode==='replay'?'重玩 · 已收藏':'正式挑戰';
  const feedback=(text,ok=false)=>{
    const r=$('gateReply');
    r.textContent=text;r.classList.toggle('good',ok);
    if(!ok)ping(247);
    if(r.getBoundingClientRect().bottom>sheet.getBoundingClientRect().bottom)r.scrollIntoView({block:'nearest'});
  };
  function play(){
    const {stage:i,q}=run;
    action={light:0,pos:q.maze.start,steps:[],values:[null,null],answers:[],done:false};
    const boss=i>=2;
    show('play',`${i+1} / 4　${stages[i]}`,btn('back','回副本'),`
      ${stage(boss?'隱藏 Boss · '+v.boss:title(story.ids),boss?'boss':'portal')}
      <div class="gateLabels"><b>${badge()}</b><span>${Post.grades[q.grade-1]} · ${story.title}</span></div>
      ${btn('power','✦ 合體技 · '+story.skill+'　'+['追蹤顏色','星光引路','排除干擾','雙語回聲'][i],'gatePower')}
      <div class="gateBoard">${[lenses,labyrinth,shield,echoes][i](q)}</div>
      <output id="gateReply" aria-live="polite"></output>
      <div class="syncTools" id="gateAssist">${btn('hint','給我提示')}${btn('reset','這關重來')}
        ${(i===0||i===3)&&window.speechSynthesis&&window.SpeechSynthesisUtterance?btn('listen','聽英文'):''}</div>
      <div id="gateNext"></div>`);
  }
  function finish(value,message){
    if(action.done||!solved(run.q,run.stage,value))return;
    if(run.mode==='play'&&!update(log=>saveGate(log,run,value)))return error();
    action.done=true;
    for(const b of body.querySelectorAll('.gateBoard button'))b.disabled=true;
    $('gateAssist').hidden=true;
    body.querySelector('.gatePower').hidden=true;
    body.querySelector('.gateSky').classList.add('gateFlash');
    feedback('✓ '+message,true);sound();
    $('gateNext').innerHTML=main('next',run.stage===3?'打開星願寶箱 ›':run.stage===1?'挑戰隱藏 Boss ›':'下一關 · '+stages[run.stage+1]+' ›');
    $('gateNext').scrollIntoView({block:'nearest'});
  }
  // The stronger fusion is available in every room. It illuminates clues,
  // but children still need to move, pick the symbol, and solve both locks.
  function power(b){
    action.powered=true;
    const {q,stage:i}=run;
    b.disabled=true;
    b.textContent='✦ '+story.skill+' · 已發動';
    body.querySelectorAll('.gateActors .keeperFace').forEach((svg,j)=>svg.outerHTML=face(story.ids[j]));
    ping(820);
    if(i===0){
      if(!(action.light&1))light(0,body.querySelector('[data-gate-act="lens0"]'));
      traceColor();
      feedback(action.light===3?'從金框中找出指定的符號。':'顏色找到了！再點「顯示圖案」。',true);
    }else if(i===1){
      $('gateBoards').innerHTML=boards(q);
      feedback('兩邊的金框都會跟著你移動。跟著左邊的金框走！',true);
    }else if(i===2){
      const {left,right}=q.shield;
      const pair=left.flatMap(a=>right.map(b=>[a,b])).find(values=>balanced(q.shield,values));
      [left,right].forEach((options,j)=>{
        const n=options.find(x=>x!==pair[j]);
        const tile=body.querySelector('[data-bank="'+j+'"][data-value="'+n+'"]');
        tile.disabled=true;tile.setAttribute('aria-pressed','false');
        if(action.values[j]===n)action.values[j]=null;
      });
      $('gateMath').textContent=formula(q.shield);
      feedback('兩位各排除一個干擾數，試著組出正確算式。',true);
    }else{
      $('gateWave').innerHTML=wave();
      feedback('英文指令會加上中文，試著把它們一起念出來。',true);
    }
  }
  function traceColor(){
    const q=run.q;
    for(const tile of body.querySelectorAll('[data-lens-tile]')){
      tile.classList.toggle('gateTrace',q.tiles[+tile.dataset.lensTile].color===q.tiles[q.target].color);
    }
  }
  function lensText(q,zh=false){
    const t=q.tiles[q.target],n=zh?1:0;
    return colors[t.color][n]+(zh?'色的':' ')+symbols[t.symbol][n];
  }
  function lenses(q){
    return `<p>點亮兩位的透鏡，找出指定的符號。</p>
      <strong class="gateClue">Find the ${lensText(q)}.</strong>
      <div class="lensKeys">${story.ids.map((id,i)=>btn('lens'+i,guardians[id].spell+' · 顯示'+(i?'圖案':'顏色'))).join('')}</div>
      <div class="lensGrid" style="--cols:${q.size}">${q.tiles.map((_,i)=>`<button data-lens-tile="${i}" disabled>?</button>`).join('')}</div>`;
  }
  function light(side,b){
    action.light|=1<<side;b.disabled=true;b.setAttribute('aria-pressed','true');ping(side?740:520);
    for(const tile of body.querySelectorAll('[data-lens-tile]')){
      const t=run.q.tiles[+tile.dataset.lensTile];
      const col=colors[t.color],symbol=symbols[t.symbol];
      const name=action.light&1?col[1]:'';
      tile.style.background=name?col[2]:'';
      tile.textContent=(action.light&2?symbol[2]:'？')+name;
      tile.setAttribute('aria-label',name+(action.light&2?symbol[1]:''));
      tile.disabled=action.light!==3;
    }
    feedback(action.light===3?'透鏡合體了！點出正確的一格。':'再點另一位的透鏡。',true);
  }
  function selectTile(tile,b){
    if(action.light!==3)return;
    if(tile===run.q.target){
      b.classList.add('right');
      return finish({light:action.light,tile},lensText(run.q)+' 就是'+lensText(run.q,true)+'。');
    }
    const q=run.q,t=q.tiles[tile],goal=q.tiles[q.target];b.disabled=true;
    feedback(t.color!==goal.color?'先找 '+colors[goal.color][0]+'，也就是'+colors[goal.color][1]+'色。':'顏色對了，再找圖案「'+symbols[goal.symbol][2]+'」。');
  }

  function boards(q){
    const {size,end,walls}=q.maze;
    const next=action.powered?moveTo(q.maze,action.pos,nextMove(q.maze,action.pos)):-1;
    return story.ids.map((id,i)=>{
      const at=i?mirror(action.pos,size):action.pos,goal=i?mirror(end,size):end;
      return `<div><b>${i?'鏡像':'領隊'} · ${guardians[id].name}</b>
        <div class="gateMaze" style="--cols:${size}">${Array.from({length:size*size},(_,n)=>{
          const wall=walls[i].includes(n),trace=next>=0&&n===(i?mirror(next,size):next);
          return `<span class="${n===goal?'exit':wall?'rock':''}${trace?' gateTrace':''}">${n===at?face(id):n===goal?'★':wall?'◆':''}</span>`;
        }).join('')}</div></div>`;
    }).join('');
  }
  function labyrinth(q){
    return `<p>控制左邊的領隊。搭檔會左右相反、上下一起走。避開兩邊的岩石 ◆，一起到達 ★。</p>
      <div id="gateBoards">${boards(q)}</div>
      <div class="gateArrows">${[3,0,2,1].map(i=>`<button data-dir="${i}" aria-label="往${moves[i][1]}">
        ${moves[i][4]}<small>${moves[i][0]}</small></button>`).join('')}</div>`;
  }
  function walk(dir){
    const q=run.q,at=moveTo(q.maze,action.pos,dir);
    if(at<0)return feedback('其中一位被擋住了！兩邊都要有空格才能走。');
    action.pos=at;action.steps.push(dir);ping(360+dir*60);
    $('gateBoards').innerHTML=boards(q);
    if(at===q.maze.end)return finish(action.steps,'兩顆星同時亮起，門後傳來一陣嘆息……');
    feedback('領隊向'+moves[dir][1]+'，搭檔向'+moves[[0,3,2,1][dir]][1]+'。',true);
  }
  function formula(q){
    const [a,b]=action.values.map(n=>n===null?'？':q.show(n));
    return a+' '+q.op+' '+b+' ＝ '+q.show(q.target);
  }
  function shield({shield:q}){
    return `<p>護盾擋住了星光！${q.unit}兩位各選一個數，讓算式成立。</p>
      <strong class="gateClue" id="gateMath">${formula(q)}</strong>
      <div class="gateDials">${[q.left,q.right].map((arr,i)=>`<div><b>${i?'右':'左'} · ${guardians[story.ids[i]].spell}</b>
        ${arr.map(n=>`<button data-bank="${i}" data-value="${n}" aria-pressed="false">${q.show(n)}</button>`).join('')}</div>`).join('')}</div>
      ${main('burst','✦ 發動雙星破盾')}`;
  }
  function burst(){
    const {values}=action;
    if(values.includes(null))return feedback('要兩位一起發動！左邊和右邊各選一個數。');
    if(!solved(run.q,2,values))return feedback('還差一點。'+run.q.shield.hint);
    finish(values,'護盾打開了！'+v.boss+'終於願意說出心事。');
  }
  function wave(){
    const i=action.answers.length,w=run.q.waves[i];
    return `<div class="gateBeats" aria-label="第 ${i+1} 波">${[0,1,2].map(n=>`<span class="${i>n?'lit':''}">★</span>`).join('')}　第 ${i+1} 波</div>
      <strong class="gateClue">${w.clue[0]}${action.powered?'<small>'+w.clue[1]+'</small>':''}</strong>`;
  }
  function echoes(){
    return `<p class="gateWhisper">「${story.secret}」</p>
      <p>看英文指令，讓正確的守護者點亮星星。連過三波，合力解開心結。</p>
      <div id="gateWave">${wave()}</div>
      <div class="gateCalls">${story.ids.map((id,i)=>`<button data-echo="${i}">${face(id)}${i?'右邊':'左邊'}</button>`).join('')}
      <button data-echo="2">✦<br>兩位一起</button></div>`;
  }
  function answer(i){
    const {answers}=action,w=run.q.waves[answers.length];
    if(w.answer!==i)return feedback('聽聽看，「'+w.clue[0]+'」的意思是「'+w.clue[1]+'」');
    answers.push(i);ping(480+120*answers.length);
    if(answers.length===3){
      $('gateWave').innerHTML='<div class="gateBeats"><span class="lit">★ ★ ★</span>　雙星共鳴！</div>';
      return finish(answers,'三道星光合在一起，'+v.boss+'笑了！');
    }
    $('gateWave').innerHTML=wave();
    feedback('成功！換下一波。',true);
  }
  function hint(){
    const {q,stage:i}=run;
    if(i===0)return feedback('兩盞透鏡都亮起來後，找出'+lensText(q,true)+'。',true);
    if(i===1){
      const move=moves[nextMove(q.maze,action.pos)];
      return feedback('下一步，讓左邊的領隊往'+move[1]+'走 '+move[4]+'。',true);
    }
    if(i===2){
      const q=run.q.shield;
      const first=q.left.find(n=>q.right.some(m=>balanced(q,[n,m])));
      return feedback(q.hint+' 先試試左邊選 '+q.show(first)+'。',true);
    }
    return feedback(q.waves[action.answers.length].clue[1],true);
  }
  function inviteBoss(trial){
    const joined=getLog().wishkeepers?.[v.zone+1];
    return btn(trial?'testBoss':'meetBoss',trial?'✦ 試玩'+v.boss+'的合體技 ›':joined?'查看'+v.boss+'的成長 ›':'♥ 收服星願守護者 · '+v.boss+' ›','dreamShortcut');
  }
  function ending(mode){
    const demo=mode==='trial';
    const text=demo?'試玩預覽 · 不存檔，正式通關才能收藏。':mode==='replay'?'已收藏 · 重玩不會重複領獎。':'已解鎖兩款限定進化和一件小屋家具！';
    show('ending',demo?'試玩成功！':'星願實現了！',btn('back','回副本'),`
      ${stage(story.title,'free')}
      <p class="gateFinal">${story.ending}</p><p class="gateNote">${text}</p>
      ${prizes()}
      ${inviteBoss(demo)}
      ${demo?main('pair','去雙守護者組隊 ›'):main('equip',equipped()?'兩位換回原本造型':'✦ 兩位一起進化')}
      <div class="syncTools">${demo?'':btn('house','家具放進小屋')+btn('map','回地圖看造型')}
        ${btn('gallery','副本圖鑑 ›')}</div>
      ${demo?'':'<p class="gateNote">也能從守護者圖鑑單獨換裝。造型不會改變等級與經驗。</p>'}`);
  }
  body.onchange=e=>{
    if(e.target.id==='gateFilter'){
      filter=e.target.value;gallery();$('gateFilter').focus();
    }
  };
  body.onclick=e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;
    const d=b.dataset,cmd=d.gateAct;
    if(d.gateKey){set(d.gateKey);return panel()}
    if(page==='play'&&!action.done){
      if(d.lensTile!==undefined)return selectTile(+d.lensTile,b);
      if(d.dir!==undefined)return walk(+d.dir);
      if(d.echo!==undefined)return answer(+d.echo);
      if(d.bank!==undefined){
        action.values[+d.bank]=+d.value;
        for(const el of b.parentElement.querySelectorAll('button'))el.setAttribute('aria-pressed',String(el===b));
        $('gateMath').textContent=formula(run.q.shield);ping(520+100*(+d.bank));return;
      }
      if(cmd==='power')return power(b);
      if(cmd==='burst')return burst();
      if(cmd==='lens0'||cmd==='lens1')return light(+cmd.at(-1),b);
      if(cmd==='hint')return hint();
      if(cmd==='reset')return play();
      if(cmd==='listen'){
        const phrase=run.stage===0?'Find the '+lensText(run.q):run.q.waves[action.answers.length].clue[0];
        const utterance=new SpeechSynthesisUtterance(phrase);utterance.lang='en-US';utterance.rate=.8;
        speechSynthesis.speak(utterance);return;
      }
    }
    switch(cmd){
      case 'meetBoss':return openWish(v.zone+1,key);
      case 'testBoss':return openWish(v.zone+1,key,story.ids[0]);
      case 'pair':return openTwins(key);
      case 'gallery':return gallery();
      case 'back':return panel();
      case 'play':case 'trial':case 'replay':return start(cmd);
      case 'join':
        joining=true;
        if(!update(log=>gateStep(log,key)>=0&&teamUp(log,...story.ids))){joining=false;error()}
        return;
      case 'next':
        if(!action.done)return;
        if(++run.stage===4)return ending(run.mode);
        return play();
      case 'ending':if(stepOf(key)===4)return ending('play');return error();
      case 'equip':
        if(!update(log=>dressPair(log,key)))return error();
        return sound();
      case 'map':
        sheet.close();
        if($('atlas').hidden)location.hash='world';
        else $('atlas').scrollIntoView({block:'nearest'});
        return;
      case 'house':
        if(stepOf(key)!==4)return error();
        sheet.close();window.dispatchEvent(new CustomEvent('gimmy-collectible',{detail:'f'+v.item}));return;
    }
  };
  body.onkeydown=e=>{
    if(page!=='play'||run.stage!==1||action.done||e.ctrlKey||e.metaKey||e.altKey)return;
    const dir=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);
    if(dir>=0){e.preventDefault();walk(dir)}
  };
  function render(){
    const current=twinKey(getLog()),step=current?stepOf(current):-1,entry=$('gateEntry');
    entry.hidden=false;
    entry.textContent='✦ 星願副本 · '+(step===4?'進化造型':step>0?'接著玩第 '+(step+1)+' 關':step===0?'挑戰隱藏 Boss':'試玩隱藏 Boss')+' ›';
    if(!sheet.open||body.hidden){joining=false;return}
    if(joining){joining=false;return start('play')}
    if(page==='panel')panel();
    if(page==='gallery')gallery();
    if(page==='ending'){
      const wear=body.querySelector('[data-gate-act="equip"]');
      if(wear)wear.textContent=equipped()?'兩位換回原本造型':'✦ 兩位一起進化';
    }
  }
  return {open,render};
}
