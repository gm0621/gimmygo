import {createAlbum} from './album.mjs?v=44';
import {forks,routeEpisode,awaiting,nextPage} from './branches.mjs?v=43';
import {guardians,journal,seasonLength} from './voyage.mjs?v=42';
import {cameo,seascape} from './seascape.mjs?v=42';
import {trial} from './trial.mjs?v=42';
import {taiwanDay} from '../school/retention.mjs?v=34';

const $=id=>document.getElementById(id);
const chime=()=>window.dispatchEvent(new Event('gimmy-chime'));
const button=(action,label,style='')=>`<button data-voy="${action}" class="${style}">${label}</button>`;
const row=(...children)=>`<div class="voyRow">${children.join('')}</div>`;
const main=(action,text)=>button(action,text,'voyGo');
const symbols=['找線索','定航向','點星光'];
const mission=slot=>symbols[['english','math','review'].indexOf(slot)];
const gradeOptions=grade=>Post.grades.map((g,i)=>`<option value="${i+1}" ${grade===i+1?'selected':''}>${g}</option>`).join('');
const title=e=>`第 ${e.number} 話　${e.title}`;
const day=()=>taiwanDay(Date.now());
const fortune=i=>`<div class="voyGifts"><div>${WorldArt.fruit({hat:9+i,scarf:0},0)}<b>${Island.hats[9+i][0]}</b></div>
  <div>${WorldArt.furniture(20+i)}<b>${Island.items[20+i][0]}</b></div></div>`;

export function createVoyage(update){
  const dialog=$('voyDialog'),page=$('voyPage');
  const demoUrl=['demo','branches'].includes(new URLSearchParams(location.search).get('voyage'));
  const albumUrl=new URLSearchParams(location.search).get('voyage')==='album';
  let demoPath=null,reading=0,replayBoss=false;
  let book,plan,week,log,first=true,preview=false,grade,duel,speech;

  const album=createAlbum({view,update,home:open,chime,practice(id){
    replayBoss=true;preview=true;grade=plan.grade;lobby(id);
  }});
  function showAlbum(example=false){
    const original=demoPath?.join('');
    preview=false;demoPath=null;replayBoss=false;
    album.launch(example,original);
  }
  $('voyAlbum').onclick=()=>showAlbum();

  function render(next,record){
    plan=next;log=record;
    book=journal(plan,log.chests);
    week=Post.encounter(log,plan.day);
    const {id,open,sat}=week,won=log.boss[sat];
    const path=Post.path(log),pending=awaiting(book.total,path);
    const e=routeEpisode(pending??book.index,path);
    const teaser=pending!==null?'你來選路線，決定遇到哪一位 Boss！':book.today?'點我讀故事，看看明天的線索！':e.clue;
    $('voyArt').innerHTML=seascape(e.arc,'ribbon',e.number);
    $('voyTeaser').innerHTML=`<small>${e.series}　·　${pending!==null?'等你選擇':book.today?'新劇情已解鎖':e.fork?'過三關選路線':'過三關解鎖'}</small>
      <b>${e.ending&&!book.today?'第 28 話　你的專屬結局':title(e)} ›</b><span>${teaser}</span>`;
    $('voyBoss').innerHTML=cameo(id)+`<span><b>週末 Boss</b><small>${won?'已過關 · 看收藏':open?'開始挑戰 ›':'週六開放 · 試玩'}</small></span>`;
    $('voyBoss').classList.toggle('voyActive',open&&!won);
    album.render(book,log);
    if(first&&demoUrl)demo();
    if(first&&albumUrl)showAlbum(true);
    first=false;
  }
  function stopVoice(){if(speech){window.speechSynthesis?.cancel();speech=null}}
  function view(label,html){
    stopVoice();
    $('voyLabel').textContent=preview?'試玩 · 不存進度或獎勵':label;
    page.innerHTML=html;
    if(!dialog.open)dialog.showModal();
    $('voyTitle').tabIndex=-1;
    $('voyTitle').focus({preventScroll:true});
    dialog.scrollTop=0;
  }
  function open(){demoPath=null;preview=false;replayBoss=false;read(book.index)}
  function demo(){demoPath=[];preview=true;grade=plan.grade;read(0)}
  const storyPath=()=>demoPath||Post.path(log);
  const bossFor=(stage,option)=>Post.routes[stage][option];
  const bossOnRoute=()=>{
    const path=storyPath();
    return demoPath&&path.length?bossFor(path.length-1,path.at(-1)):week.id;
  };
  $('voyRead').onclick=open;
  $('voyBoss').onclick=()=>{demoPath=null;preview=false;grade=plan.grade;lobby()};
  dialog.addEventListener('close',()=>{stopVoice();duel=null;demoPath=null;preview=false;replayBoss=false});
  function trail(path,links=true){
    return `<div class="voyTrail" aria-label="四站航線">${forks.map((f,k)=>{
      const opt=f.options[path[k]];
      const content=opt?cameo(bossFor(k,path[k]))+'<span>'+opt.name+'</span>':'<b>'+(k+1)+'</b><span>第 '+(k*7+1)+' 話</span>';
      if(opt&&!links)return '<div class="sailed">'+content+'</div>';
      return opt?button('read-'+k*7,content,'sailed'):`<div class="${path.length===k?'portNow':''}">${content}</div>`;
    }).join('')}</div>`;
  }
  function options(stage){
    const f=forks[stage];
    return `<div class="routeQuestion">${f.question}</div><div class="routeOptions">${f.options.map((o,k)=>{
      const id=bossFor(stage,k);
      return button('pick-'+stage+'-'+k,`${cameo(id)}<span><b>${o.name}</b><span>${o.action}</span><small>Boss · ${guardians[id].name}</small></span><i>›</i>`);
    }).join('')}</div>`;
  }
  function read(requested){
    const path=storyPath(),available=demoPath?seasonLength:book.total;
    const i=nextPage(requested,path);
    if(!Number.isInteger(i)||i<0||i>available||demoPath&&i===seasonLength)return;
    reading=i;
    const unlocked=i<available, e=routeEpisode(i,path), next=routeEpisode(i+1,path);
    const fork=e.fork&&unlocked,selected=fork&&e.fork.options[path[e.stage]];
    const choosing=fork&&!selected;
    const previous=i>0?button('read-'+(i-1),'‹ 上一話'):'';
    const advance=unlocked&&i+1<available?main('read-'+(i+1),demoPath?'模擬隔天 ›':'下一話 ›'):'';
    const toDo=plan.tasks.map((t,k)=>`<span class="${t.done?'lit':''}">${t.done?'✓ ':''}${symbols[k]}</span>`).join('');
    const last=demoPath&&path.length?path.length-1:null;
    const target=demoPath&&path.length?Math.min(27,path.length*7):0;
    const nextHint=next.ending?'最後一話 · 你的專屬結局':`下一話　${next.title}`;
    const gift=selected?`<div class="routeMemory"><b>你的選擇 · ${selected.name}</b>${selected.effect}
      <small>${demoPath?'試玩 Boss':Post.date(+log.paths[e.stage].slice(2)).slice(5)+' 週末'} · ${guardians[bossFor(e.stage,path[e.stage])].name}</small></div>`:'';
    const turn=demoPath&&i%7===1?forks[e.stage].options[path[e.stage]]:null;
    const ending=unlocked&&e.ending;
    const fast=last!==null&&!choosing&&target>i?button('read-'+target,target===27?'快轉到結局 ›':'快轉到第 '+(target+1)+' 話 ›','voyBlue'):'';
    const backToChoice=last!==null&&!choosing?button('redo-'+Math.min(last,e.stage),'重選這一站'):'';
    const skip=advance||main('close',unlocked?'回今日冒險':'去集星光 ›');
    const routeName=!e.fork&&e.stage!==undefined?forks[e.stage].options[path[e.stage]]?.name:null;
    const bossBtn=button(demoPath?'preview':'boss',demoPath&&path.length?'挑戰'+guardians[bossOnRoute()].name+' ›':'週末 Boss ›','voyBlue');
    view('航海日誌 · 已解鎖 '+book.total+' 話',`<div class="voyPicture${choosing?' forkScene':''}">${seascape(e.arc,'scene',e.number)}<span>${routeName||e.series}　·　${e.place}</span></div>
      <div class="voyBody">
      ${ending?`<div class="voyEnding">★　結局圖鑑　第 ${e.ending} 種　★</div>`:''}
      ${turn?`<div class="routeEcho">你選了「${turn.name}」 · ${guardians[bossFor(e.stage,path[e.stage])].name}正在等你</div>`:''}
      <h2 id="voyTitle">${e.ending&&!unlocked?'第 28 話　你的專屬結局':title(e)}</h2>
      <p class="voyText">${e.clue}</p>
      ${unlocked?`<p class="voyText">${e.story}</p>${gift}
        ${choosing?options(e.stage):ending?trail(path):`<div class="voyNote">${nextHint}<br>${next.clue}</div>`}`:
        `<div class="voyKeys">${toDo}</div><p class="voyNote">完成英文、數學和複習，${e.fork?'就能決定米粒的下一段旅程！':'就能打開這一頁。每天一話，休息也不會跳過故事。'}</p>`}
      ${demoPath?
        (choosing?`<p class="routeFoot">第 ${e.stage+1} 次選擇，共 4 次。試玩可以重選、快轉。</p>`:
        row(ending?main('demo','再走一條路'):advance,fast)+row(backToChoice,bossBtn))+
        (i>0&&!ending?row(previous,button('demo','從頭試玩')):ending?row(button('sampleAlbum','試玩結局收藏冊 ›')):''):
        (choosing?'':row(previous,skip))+row(button('log','航海日誌'),bossBtn)+
        (ending?row(main('album','已收藏 · 打開結局收藏冊 ›')):selected?row(button('forkReplay-'+e.stage,'從這一站重玩'),button('album','結局收藏冊')):!unlocked?row(button('demo','試玩其他路線 · 不存檔')):'')}
      </div>`);
  }
  function pick(stage,option){
    if(reading!==stage*7||stage!==storyPath().length||!forks[stage]?.options[option])return;
    if(demoPath){
      demoPath.push(option);chime();read(reading+1);return;
    }
    if(reading>=book.total||preview)return;
    const o=forks[stage].options[option],id=bossFor(stage,option);
    const sat=Post.departure(log,day());
    view('確認航線 · 第 '+(stage+1)+' 站',`<div class="voyBody">
      <div class="voyHello">${cameo(id)}<div><h2 id="voyTitle">${o.name}</h2><p>${Post.date(sat).slice(5)} 週末 Boss · ${guardians[id].name}</p></div></div>
      <p class="voyText">${o.effect}</p>${trail([...storyPath(),option],false)}
      <p class="voyNote">出發後，這一站的選擇會記在航海日誌，決定後面的故事和結局。想換一條路看看，可以從收藏冊重玩。</p>
      <p role="status" id="routeError"></p>${row(button('read-'+reading,'再想想'),main('confirm-'+stage+'-'+option,'就這樣出發！'))}
    </div>`);
  }
  function confirm(stage,option){
    if(demoPath||preview||reading!==stage*7||reading>=book.total||!$('routeError'))return;
    let latest;
    const saved=update(ledger=>{latest=ledger;return Post.choose(ledger,day(),stage,option)});
    if(saved===undefined){$('routeError').textContent='這次沒存好，請檢查儲存權限後再試一次。';return}
    log=latest;week=Post.encounter(log,day());
    chime();read(reading);
  }
  function diary(){
    const path=Post.path(log),list=[],pending=awaiting(book.total,path);
    for(let i=book.total-1;i>=0;i--){
      if(pending!==null&&i>pending)continue;
      const e=routeEpisode(i,path),picked=e.fork?.options[path[e.stage]];
      list.push(button('read-'+i,`${cameo(e.arc)}<span>${title(e)}<small>${i===pending?'等你選擇':picked?'已選 · '+picked.name:e.place}</small></span>›`));
    }
    view('吉米果 · 航海日誌',`<div class="voyBody"><h2 id="voyTitle">我的航線 · ${path.length} / 4</h2>
      ${trail(path)}
      <p>第一季已解鎖 ${Math.min(seasonLength,book.total)} / ${seasonLength} 話。${pending!==null?'先選第 '+(pending+1)+' 話的航線，就能接著讀。累積的進度都會保留。':'每天完成三關，陪米粒再往前走一步。'}</p>
      ${row(main('current',pending!==null?'決定航線':book.today?'今天的故事':'今天的線索'),button('boss','週末 Boss'))}
      ${row(button('album','結局收藏冊','voyBlue'),button('demo','試玩其他路線'))}
      <div class="voyLog">${list.join('')}</div></div>`);
  }

  function lobby(id=bossOnRoute()){
    const g=guardians[id],won=!!log.boss[week.sat],live=!preview&&week.open&&id===week.id;
    const status=live?(won?'本週已通關，重玩可以再練習。':'週日 23:59 前完成三關，送你這兩件限定禮物！'):
      preview?'可以選年級和守護者。過關後可以預覽獎勵。':
        '台灣時間 '+Post.date(week.sat).slice(5)+' 週六開放，週日晚上結束。現在可以先試玩！';
    const inventory=Post.inventory(log);
    const k=demoPath?demoPath.length-1:week.stage;
    const option=storyPath()[k];
    const planned=!replayBoss&&option!==undefined&&bossFor(k,option)===id;
    const routeLine=planned?'<div class="routeEcho">「'+forks[k].options[option].name+'」帶你遇到了'+g.name+'！</div>':'';
    const gallery=guardians.map((guard,k)=>button('sample-'+k,`${cameo(k)}${guard.name}<small>${inventory.includes('h'+(k+9))?'已收藏':k===bossOnRoute()?(demoPath?'你的路線':'本週'):'試玩'}</small>`,k===id?'picked':'')).join('');
    grade=preview?grade||plan.grade:plan.grade;
    view('週末 Boss · '+Post.grades[grade-1],`<div class="voyBody">
      <div class="voyHello">${cameo(id)}<div><h2 id="voyTitle">${g.name}</h2><p>${g.wish}</p></div></div>
      ${routeLine}${fortune(id)}<p class="voyNote">${status}</p>
      ${preview?`<label>試玩年級 <select id="voyGrade">${gradeOptions(grade)}</select></label>`:''}
      ${row(live&&won?button('prize-'+id,'看獎勵'):'',main((live?'start-':'play-')+id,live?(won?'再挑戰 ›':'出發挑戰 ›'):'開始試玩 ›'))}
      <h3>守護者圖鑑 · 點選試玩</h3>
      <div class="voyGallery">${gallery}</div>
      ${replayBoss?row(button('resumeRun','回重玩分支')):demoPath?row(button('resume','繼續故事')):row(button('current','回今日故事'),preview?button('boss','正式挑戰資訊'):'')}
    </div>`);
  }
  function start(id,sample){
    const w=Post.encounter(log,day());
    if(!sample&&(!w.open||id!==w.id||week.sat!==w.sat))return expired();
    if(sample&&$('voyGrade'))grade=+$('voyGrade').value;
    preview=sample;
    duel={id,sample,sat:w.sat,questions:trial(grade,id,Math.floor((w.sat-2)/28)),step:0,solved:false};
    ask();
  }
  function ask(){
    const {id,step,questions}=duel,q=questions[step],g=guardians[id];
    duel.solved=false;
    view(g.name+' · '+Post.grades[grade-1],`<div class="voyBody">
      <div class="voyBattle">${cameo(id)}<div><strong>${g.name} · ${step+1} / 3</strong>
        <div class="voyBeacons">${questions.map((_,k)=>`<span class="${k<step?'lit':''}">★</span>`).join('')}</div></div></div>
      <h2 id="voyTitle">${['英文 · 找線索','數學 · 定航向','合體密碼 · 點星光'][step]}</h2>
      ${step===2?`<div class="voyNote">你的兩把鑰匙　${questions[0].answer}　＋　${questions[1].answer}</div>`:''}
      ${q.voice?`<div class="voyVoice"><b lang="en">${q.voice}</b>${window.speechSynthesis?button('hear','聽英文'):''}</div>`:''}
      <p class="voyText">${q.ask}</p>
      <div class="voyAnswers">${q.options.map((s,k)=>button('answer-'+k,`<i>${'ABC'[k]}</i>${s}`)).join('')}</div>
      <p id="voyFeedback" role="status">選一個試試看，答錯可以再想一次。</p><div id="voyNext"></div></div>`);
  }
  function answer(k,b){
    if(!duel||duel.solved)return;
    const q=duel.questions[duel.step],ok=q.options[k]===q.answer;
    b.disabled=true;b.className=ok?'correct':'notYet';
    $('voyFeedback').textContent=ok?'答對了！'+q.why:'再想想。'+q.help;
    if(!ok){$('voyFeedback').scrollIntoView({block:'nearest'});return}
    duel.solved=true;
    page.querySelectorAll('.voyAnswers button').forEach(el=>el.disabled=true);
    page.querySelectorAll('.voyBeacons span')[duel.step].classList.add('lit');
    if(duel.step===2){finish();return}
    chime();
    $('voyNext').innerHTML=row(main('next','下一關 ›'));
    $('voyNext').querySelector('button').focus({preventScroll:true});
    $('voyNext').scrollIntoView({block:'nearest'});
  }
  function expired(){
    const open=Post.weekend(day()).open;
    view('週末 Boss',`<div class="voyBody"><h2 id="voyTitle">${open?'挑戰已更新':'本週挑戰已結束'}</h2><p>${open?'航線有變化，請從首頁重新開啟週末 Boss。':'下個週末有新的守護者在等你。'}</p>${row(main('close','回今日冒險'))}</div>`);
  }
  function finish(){
    const {id,sample,sat}=duel;
    if(!sample){
      const today=day(),w=Post.encounter(log,today);
      if(!w.open||w.sat!==sat||id!==w.id)return expired();
      let same;
      const saved=update(ledger=>{
        same=Post.encounter(ledger,today).id===id;
        return same&&Post.win(ledger,today,sat,id);
      });
      if(saved===false&&!same)return expired();
      if(saved===undefined){
        $('voyNext').innerHTML='<p>還沒存好，請檢查裝置儲存空間。</p>'+row(main('retry','重新儲存'));
        return;
      }
    }
    const q=duel.questions[2];
    awards(id,q.why);
  }
  function awards(id,why=''){
    const g=guardians[id];
    view(preview?'試玩':'週末 Boss · 挑戰成功',`<div class="voyBody">
      <div class="voyBattle">${cameo(id)}<div><strong>★ ★ ★</strong><h2 id="voyTitle">${preview?'試玩成功！':'三道星光亮了！'}</h2></div></div>
      ${why?`<p class="voyNote">答對了！${why}</p>`:''}
      <p class="voyText">${g.gift}</p>${fortune(id)}
      <p>${preview?'正式週末挑戰通關後，造型和家具就會加入收藏。':'限定禮物已收入收藏冊！重複挑戰不會多領。'}</p>
      ${preview?row(main('preview','試玩其他 Boss'),replayBoss?button('resumeRun','回重玩分支'):demoPath?button('resume','繼續故事'):button('demo','試玩故事')):
        row(main('wear-'+id,'穿上造型'),main('place-'+id,'放進小屋'))}
      ${row(button('close','回今日冒險'))}</div>`);
    chime();
  }
  page.onclick=event=>{
    const b=event.target.closest('button[data-voy]');
    if(!b||b.disabled)return;
    const [cmd,arg,opt]=b.dataset.voy.split('-'),i=Number(arg);
    if(cmd==='album'||cmd==='sampleAlbum')showAlbum(cmd==='sampleAlbum');
    if(cmd==='forkReplay'&&!preview&&!demoPath&&reading===i*7)album.fromFork(i);
    if(cmd==='resumeRun'&&replayBoss){preview=false;replayBoss=false;album.resume()}
    if(cmd==='demo')demo();
    if(cmd==='resume'&&demoPath)read(reading);
    if(cmd==='pick')pick(i,+opt);
    if(cmd==='confirm')confirm(i,+opt);
    if(cmd==='redo'&&demoPath){demoPath=demoPath.slice(0,i);read(i*7)}
    if(cmd==='read')read(i);
    if(cmd==='current')open();
    if(cmd==='log')diary();
    if(cmd==='close')dialog.close();
    if(cmd==='boss'){preview=false;lobby()}
    if(cmd==='preview'||cmd==='sample'){preview=true;lobby(cmd==='sample'?i:bossOnRoute())}
    if(cmd==='play'||cmd==='start')start(i,cmd==='play');
    if(cmd==='answer')answer(i,b);
    if(cmd==='hear'){
      stopVoice();
      speech=new SpeechSynthesisUtterance(duel.questions[duel.step].voice);
      speech.lang='en-US';speech.rate=.8;window.speechSynthesis.speak(speech);
    }
    if(cmd==='next'&&duel?.solved){duel.step++;ask()}
    if(cmd==='retry'&&duel?.solved&&duel.step===2)finish();
    if(cmd==='prize'&&!preview&&log.boss[week.sat])awards(i);
    if(!preview&&(cmd==='wear'||cmd==='place')){
      dialog.close();
      window.dispatchEvent(new CustomEvent('gimmy-collectible',{detail:cmd==='wear'?'h'+(9+i):'f'+(20+i)}));
    }
  };
  page.onchange=e=>{if(e.target.id==='voyGrade')grade=+e.target.value};
  return {render,open,mission};
}
