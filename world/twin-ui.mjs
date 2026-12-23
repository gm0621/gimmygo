import {guardians} from './guardians.mjs?v=68';
import {recruited,rescue,spirit,twinKey,teamUp,resonance,twinRanks,finishTwin,pairKey,wearSuit,choose,escort} from './partners.mjs?v=68';
import {keeperFace,portrait,preview} from './guard-art.mjs?v=68';
import {castTwins} from './aid.mjs?v=68';
import {wishes,sparkPuzzle} from './wishes.mjs?v=68';

const $=id=>document.getElementById(id);
const btn=(cmd,text,cls='')=>`<button data-twin="${cmd}" class="${cls}">${text}</button>`;
const main=(cmd,text)=>btn(cmd,text,'wishMain');
const chime=()=>window.dispatchEvent(new Event('gimmy-chime'));
const outfit=v=>WorldArt.fruit({hat:0,scarf:0},0,WorldArt.twinSuit(v));
const art=(v,act)=>act===1?outfit(v):WorldArt.furniture(v.item);
const rankInfo=['第一位把題目或練習結果交給第二位。','可以換領隊，也能把結果交回搭檔再練一次。','讓線索來回跑一趟，再按「雙星合成」，兩位就能一起幫忙。'];

export function twinBook({getLog,homes,getGrade,update,sheet,sail,openKeeper,openGate}){
  const body=$('twinBody'),entry=$('twinEntry');
  let ids,key,tale,v,screen,run,departWhen,filter='all';
  const has=id=>recruited(getLog(),id);
  const selected=()=>twinKey(getLog())===key;
  const stats=()=>resonance(getLog(),key);
  const member=id=>spirit(getLog(),id)||preview(id,1);
  const skill=()=>tale.ids.map(n=>guardians[n].spell).join('・');
  const owned=()=>Object.values(getLog().twins||{}).filter(t=>t.step===2).length;
  const dest=()=>homes.findIndex((_,i)=>i>0&&!getLog().twins?.[key]?.islands?.[i]);
  function display(page,title,right,html){
    screen=page;
    body.innerHTML=`<div class="syncHeading"><h2 tabindex="-1">${title}</h2>${right}</div>${html}<p class="wishError" role="alert"></p>`;
    sheet.scrollTop=0;
    if(sheet.open)body.querySelector('h2').focus({preventScroll:true});
  }
  function issue(){
    const p=body.querySelector('.wishError');
    p.textContent='隊伍或進度有變動，請回到組隊頁確認存檔。';
    p.append(' ',document.createElement('br'));
    p.insertAdjacentHTML('beforeend',btn('back','回組隊頁'));
    p.scrollIntoView({block:'nearest'});
  }
  function open(code,first){
    const active=escort(getLog());
    const ready=guardians.slice(1).filter(p=>has(p.id)).map(p=>p.id);
    const candidates=[first,active?.id,active?.second,...ready,1,2].filter(Boolean);
    ids=wishes.has(code)?wishes.get(code).ids.slice():[...new Set(candidates)].slice(0,2);
    if(!first&&active?.second&&(!wishes.has(code)||code===twinKey(getLog())))ids=[active.id,active.second];
    identify();filter='all';
    if(code==='book')gallery();else panel();
  }
  function identify(){
    key=pairKey(ids);tale=wishes.get(key);v=Island.twins[key];
  }
  function scene(label,figures=ids.map(member)){
    const [a,b]=figures,colors=ids.map(n=>v.cast[tale.ids.indexOf(n)].dark);
    return `<div class="wishSky" style="--west:${colors[0]};--east:${colors[1]}">
      <div class="wishSpan"><span>${portrait(a)}</span><i>✦</i><span>${portrait(b)}</span></div>
      <b>${label}</b></div>`;
  }
  function prize(act,unlocked){
    return `<div class="wishPrize">${art(v,act)}<div><small>${unlocked?'已收藏':act===1?'第一幕 · 造型':'第二幕 · 家具'}</small><b>${act===1?v.look:v.gift}</b></div></div>`;
  }
  const equipment=step=>`<div class="syncTools">${step?btn('wear',getLog().suit==='twin-'+key?'換回日常穿搭':'穿上'+v.look):''}${step>=2?btn('house','把家具放進小屋 ›'):''}</div>`;
  function selector(id,i){
    return `<select aria-label="第${i+1}位守護者" data-seat="${i}">
      ${guardians.slice(1).map(p=>`<option value="${p.id}" ${p.id===id?'selected':''} ${ids[1-i]===p.id?'disabled':''}>${p.name}${has(p.id)?' ♥':''}</option>`).join('')}</select>`;
  }
  function panel(){
    run=null;
    const log=getLog(),s=stats(),now=selected(),step=s?.step||0,total=s?.total||0;
    const next=dest(),playable=now&&step<s.level-1;
    const start=!s?main('demo','試玩兩幕故事 ›'):!now?main('invite','帶兩位守護者出發 ›'):
      playable?main('start',step?'第二幕 · 點亮星盤 ›':'第一幕 · 找回英文密語 ›'):
      step===2?main('replay','重溫星願故事 ›'):main('sail','一起去'+homes[next][0]+'　默契 +1 ›');
    const hint=!s?'先試玩，不會改動進度。收服兩位後就能正式組隊。':
      !now?'組隊後，一起探險就能累積這一組的默契。':
      playable?'新劇情開放了！闖關成功就能帶走'+(step?v.gift:v.look)+'。':
      step===2?'兩幕都完成了！你可以換裝、布置小屋，或找下一組搭檔。':
      '再 '+(s.next[0]-total)+' 點開啟第'+(step?'二':'一')+'幕 · '+s.next[1];
    display('panel','雙守護者',btn('book','星願冊 '+owned()+'/55 ›'),`
      ${scene('✦ '+skill())}
      <div class="wishPick">${selector(ids[0],0)}<b>＋</b>${selector(ids[1],1)}</div>
      <div class="wishProgress">
        <div><b>${now?'同行中 · ':''}默契 Lv.${s?.level||1}</b><strong>${total} 點</strong></div>
        <div class="wishTrack"><i style="width:${Math.min(total/8,1)*100}%"></i></div>
        <div>${twinRanks.map(([goal,name])=>`<span class="${total>=goal?'lit':''}">${goal} · ${name}</span>`).join('')}</div>
      </div>
      <section class="wishTicket"><h3>${tale.title}</h3><p>${tale.opening}</p>
        <div class="wishPrizes">${prize(1,step>=1)}${prize(2,step>=2)}</div></section>
      <p class="wishNext">${hint}</p>
      ${s?.level===3?btn('gate','✦ 星願副本 · '+(log.twins[key]?.gate?.step===4?'進化造型':'挑戰隱藏 Boss')+' ›','gateBanner'):''}
      ${start}
      <div class="syncTools">${btn('cast','✦ 試放合體技')}
        ${s?.level===3?'':btn('gate','試玩星願副本')}
        ${s&&step<2?btn('demo','試玩故事'):''}
        ${step===2&&!now?btn('replay','重溫故事'):''}
        ${!s?ids.filter(n=>!has(n)).map(n=>btn('get-'+n,(rescue(log,n)?'收服':'解救')+guardians[n].name)).join(''):''}
        ${now&&next>0&&(playable||step===2)?btn('sail','去探險 +1'):''}
        ${now?btn('rest','讓兩位休息'):''}
      </div>
      ${step?equipment(step):''}
      <details class="keeperRules"><summary>怎麼增加默契？</summary>
        <p>選兩位有 ♥ 的守護者同行。每組第一次到一座島 +1，每日小遊戲每關 +1，今日冒險和每日來信每關 +2，各季週末 Boss 正式首勝 +6。</p>
        <p>默契達 3 點開第一幕，8 點開第二幕，照順序完成就能收藏獎勵。交換順序不會重算，換隊時會保留默契和個人經驗。</p>
        <p>組隊後，打開題目旁的「合體」就能把線索交給守護者。${rankInfo[(s?.level||1)-1]}</p>
      </details>`);
  }
  function gallery(){
    const log=getLog();
    const rows=[...wishes.values()].filter(w=>filter==='all'||(filter==='owned'?log.twins?.[w.key]?.step:
      filter==='ready'?w.ids.every(has):w.ids.includes(+filter)));
    display('gallery','星願冊',btn('back','回組隊頁'),`
      <label class="wishFilter">已完成 ${owned()} / 55 <select id="wishFilter" aria-label="篩選星願故事">
        <option value="all">全部組合</option><option value="ready">能組隊</option><option value="owned">已獲得獎勵</option>
        ${guardians.slice(1).map(g=>`<option value="${g.id}">${g.name}</option>`).join('')}</select></label>
      <div class="wishCards">${rows.map(w=>{
        const r=resonance(log,w.key);
        return `<button data-story="${w.key}"><span>${w.ids.map(id=>keeperFace(id,1,log.keepers[id])).join('')}</span>
          <b>${w.title}</b><small>${w.ids.map(n=>guardians[n].name).join(' × ')}</small>
          <em>${r?(r.step===2?'兩幕完成':r.step?'已拿造型':'可組隊')+' · '+r.total+' 點':'試玩故事 ›'}</em></button>`;
      }).join('')}</div>${rows.length?'':'<p>還沒有符合的組合。先選「全部組合」試玩吧！</p>'}`);
    $('wishFilter').value=filter;
  }
  function lab(level){
    const pair=ids.map(id=>preview(id,level,getLog().keepers[id]));
    display('lab','合體練習場',btn('back','回組隊頁'),`
      ${scene(skill(),pair)}
      <p class="wishNext">試玩 · 不存檔</p>
      <div class="keeperSwitch">${twinRanks.map(([,label],i)=>`<button data-power="${i+1}" aria-pressed="${level===i+1}">${label}</button>`).join('')}</div>
      <p>${rankInfo[level-1]}</p><div class="keeperQuestion">I see ${tale.ids[0]} ${tale.ids[0]===1?'star':'stars'} and ${tale.ids[1]} flowers.</div>
      <div class="mateAid"><div class="mateTools" id="wishLab"></div></div>`);
    castTwins($('wishLab'),pair,level,body.querySelector('.keeperQuestion').textContent);
  }

  function start(mode){
    const s=stats();
    if(mode==='replay'&&s?.step!==2)return issue();
    if(mode==='start'&&(!s||!selected()||s.step>=s.level-1))return issue();
    run={mode,selection:getLog().partner,grade:getGrade(),act:mode==='start'?s.step+1:1};
    challenge();
  }
  const modeLabel=()=>run.mode==='demo'?'試玩 · 不存檔':run.mode==='replay'?'重溫故事':'正式挑戰';
  function challenge(){
    const {grade,act}=run,first=act===1;
    run.pos=0;run.ready=false;
    const letters=[...tale.word];
    for(let i=letters.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [letters[i],letters[j]]=[letters[j],letters[i]];
    }
    if(letters.join('')===tale.word)letters.push(letters.shift());
    const puzzle=sparkPuzzle(key,grade);
    run.math=puzzle;
    const prompt=first?'拼出「'+tale.meaning+'」的英文密語':puzzle.ask;
    const helper=first?(grade<=2?tale.word:grade<=4?tale.word[0]+'…'+tale.word.at(-1):'按提示可以看第一個字母。'):Post.grades[grade-1]+' · 星力挑戰';
    const tiles=first?letters.map(x=>`<button data-letter="${x}">${x}</button>`):puzzle.options.map(x=>`<button data-spark="${x}">${x}</button>`);
    display('play',tale.title,btn('back','回組隊頁'),`
      ${scene(modeLabel()+'　·　'+(first?'第一幕':'第二幕'))}
      <p>${first?tale.opening:tale.turn}</p>
      <div class="wishQuest">
        <small>${guardians[ids[act-1]].name}的任務</small><h3>${prompt}</h3>
        <strong>${helper}</strong>
        ${first?'<div id="wishWord">'+letters.map(()=>'＿').join(' ')+'</div>':''}
        <div class="wishTiles">${tiles.join('')}</div>
        <output id="wishReply" aria-live="polite">想一想，再點選${first?'字母':'答案'}。</output>
      </div>
      <div class="syncTools" id="wishHints">${btn('hint','給我提示')}
        ${first&&window.speechSynthesis&&window.SpeechSynthesisUtterance?btn('listen','聽英文密語'):''}
        ${btn('tool','請守護者幫忙')}</div>
      <div id="wishAction"></div><div class="mateAid" hidden id="wishHelp"><div class="mateTools"></div></div>`);
  }
  function hint(){
    $('wishReply').textContent=run.act===1?'第 '+(run.pos+1)+' 格是 '+tale.word[run.pos]+'，完整密語是 '+tale.word+'。':run.math.hint;
  }
  function solve(b){
    if(screen!=='play'||run.ready)return;
    const first=run.act===1,reply=$('wishReply');
    if(first){
      if(b.dataset.letter!==tale.word[run.pos]){
        reply.textContent='再試一次，下一個字母是 '+tale.word[run.pos]+'。';return;
      }
      b.disabled=true;
      run.pos++;
      $('wishWord').textContent=[...tale.word].map((x,i)=>i<run.pos?x:'＿').join(' ');
      if(run.pos<tale.word.length){
        reply.textContent='拼對了 '+run.pos+' 格，再找下一個！';return;
      }
    }else if(+b.dataset.spark!==run.math.answer){
      b.disabled=true;reply.textContent='差一點！'+run.math.hint;return;
    }
    run.ready=true;
    for(const tile of body.querySelectorAll('.wishTiles button'))tile.disabled=true;
    reply.textContent=first?'✓ '+tale.word+' 就是「'+tale.meaning+'」！':'✓ '+run.math.answer+' 正確！星盤準備好了。';
    $('wishHints').hidden=$('wishHelp').hidden=true;
    $('wishAction').innerHTML=main('finish',first?'把密語傳給'+guardians[ids[1]].name+' ›':'✦ 發動 '+skill());
    $('wishAction').scrollIntoView({block:'nearest'});chime();
  }
  function finish(){
    if(screen!=='play'||!run.ready)return;
    const {mode,act}=run,first=act===1;
    if(mode==='start'&&!update(log=>finishTwin(log,run.selection,key,act)))return issue();
    const more=first&&(mode!=='start'||stats()?.level===3);
    display('result',first?'密語傳到了！':'星願實現了！',btn('back','回組隊頁'),`
      ${scene(tale.title)}
      <p class="wishEnding">${first?guardians[ids[1]].name+'接住了「'+tale.word+'」。兩道星光在空中相遇，拼成一座還沒點亮的星盤。':tale.ending}</p>
      <section class="wishWon">${art(v,act)}<small>${mode==='demo'?'試玩預覽 · 不存檔':mode==='replay'?'已收藏':first?'獲得限定造型':'獲得小屋家具'}</small><b>${first?v.look:v.gift}</b></section>
      ${first?'':btn('gate','✦ 前往星願副本 ›','gateBanner')}
      ${more?main('next','第二幕 · 去點亮星盤 ›'):first?main('back','回去把默契升到 8 點 ›'):main('book','去星願冊選下一組 ›')}
      ${mode!=='demo'?equipment(act):'<p class="wishNext">收服兩位守護者並正式闖關，就能收藏這份獎勵。</p>'}`);
    body.querySelector('.wishSky').classList.add('wishBurst');
    chime();
  }
  function depart(n){
    sheet.close();
    if(!$('atlas').hidden)$('atlas').scrollIntoView({block:'nearest'});
    if(n>0)sail(n);else if($('atlas').hidden)location.hash='world';
  }
  body.onchange=e=>{
    if(e.target.id==='wishFilter'){
      filter=e.target.value;gallery();$('wishFilter').focus();return;
    }
    if(e.target.dataset.seat===undefined)return;
    const seat=+e.target.dataset.seat;
    ids[seat]=+e.target.value;identify();panel();
    body.querySelector('[data-seat="'+seat+'"]').focus({preventScroll:true});
  };
  body.onclick=e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;
    const {story,twin:cmd,power,letter,spark}=b.dataset;
    if(story){ids=wishes.get(story).ids.slice();identify();return panel()}
    if(power)return lab(+power);
    if(letter||spark)return solve(b);
    if(cmd?.startsWith('get-'))return openKeeper(+cmd.slice(4));
    switch(cmd){
      case 'gate':return openGate(key);
      case 'book':return gallery();
      case 'back':return panel();
      case 'cast':return lab(3);
      case 'invite':
        // Travel snapshots the current team. Wait for the new selection to
        // reach the map, even with instant travel under reduced motion.
        if(!update(data=>{
          if(!teamUp(data,...ids))return false;
          departWhen=data.partner;
          return true;
        })){departWhen=null;return issue()}
        chime();return;
      case 'rest':
        if(!update(data=>twinKey(data)===key&&choose(data,0)))return issue();
        return depart();
      case 'sail':if(!selected())return issue();return depart(dest());
      case 'demo':case 'replay':case 'start':return start(cmd);
      case 'hint':return hint();
      case 'listen':{
        const voice=new SpeechSynthesisUtterance(tale.word);voice.lang='en-US';voice.rate=.78;
        speechSynthesis.speak(voice);return;
      }
      case 'tool':{
        const helper=$('wishHelp');helper.hidden=!helper.hidden;
        if(helper.hidden)return;
        const bench=helper.firstElementChild;
        bench.replaceChildren();
        const level=run.mode==='demo'?3:stats()?.level||1;
        castTwins(bench,ids.map(n=>run.mode==='demo'?preview(n,level):member(n)),level,run.act===1?tale.word:run.math.ask);
        helper.scrollIntoView({block:'nearest'});return;
      }
      case 'finish':return finish();
      case 'next':run.act=2;return challenge();
      case 'wear':{
        const code='twin-'+key;
        if(!update(log=>wearSuit(log,log.suit===code?'':code)))return issue();
        chime();return depart();
      }
      case 'house':
        if(stats()?.step!==2)return issue();
        sheet.close();
        window.dispatchEvent(new CustomEvent('gimmy-collectible',{detail:'f'+v.item}));return;
    }
  };
  function render(){
    const log=getLog(),r=resonance(log);
    entry.hidden=false;
    entry.textContent=r?'✦ '+wishes.get(r.key).title+' · '+(r.step<r.level-1?'新劇情！':r.step===2?'已完成':'默契 '+r.total+' / '+r.next[0])+' ›':
      '✦ 雙守護者 · '+(Object.keys(log.keepers).length>=2?'挑選搭檔':'試玩 55 組星願故事')+' ›';
    if(departWhen){
      const go=log.partner===departWhen;
      departWhen=null;
      if(go&&sheet.open&&!body.hidden&&selected())return depart(dest());
    }
    if(!sheet.open||body.hidden)return;
    if(screen==='panel')panel();
    if(screen==='gallery')gallery();
  }
  return {open,render};
}
