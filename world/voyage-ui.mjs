import {guardians,episode,journal,seasonLength} from './voyage.mjs?v=42';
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
  const demoUrl=new URLSearchParams(location.search).get('voyage')==='demo';
  let book,plan,week,log,first=true,preview=false,grade,duel,speech;

  function render(next,record){
    plan=next;log=record;
    book=journal(plan,log.chests);
    week=Post.weekend(plan.day);
    const {id,open,sat}=week,won=log.boss[sat];
    const e=episode(book.index);
    $('voyArt').innerHTML=seascape(e.arc,'ribbon',e.number);
    $('voyTeaser').innerHTML=`<small>${e.series}　·　${book.today?'新劇情已解鎖':'過三關解鎖'}</small>
      <b>${title(e)} ›</b><span>${book.today?'點我讀故事，看看明天的線索！':e.clue}</span>`;
    $('voyBoss').innerHTML=cameo(id)+`<span><b>週末 Boss</b><small>${won?'已過關 · 看收藏':open?'開始挑戰 ›':'週六開放 · 試玩'}</small></span>`;
    $('voyBoss').classList.toggle('voyActive',open&&!won);
    if(first&&demoUrl){preview=true;grade=plan.grade;read(0)}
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
  function open(){preview=false;read(book.index)}
  $('voyRead').onclick=open;
  $('voyBoss').onclick=()=>{preview=false;grade=plan.grade;lobby()};
  dialog.addEventListener('close',()=>{stopVoice();duel=null});
  function read(i){
    const available=preview?3:book.total,unlocked=i<available;
    const e=episode(i),next=episode(i+1);
    if(preview&&i>=available)return;
    const previous=i>0?button('read-'+(i-1),'‹ 上一話'):'';
    const advance=unlocked&&i+1<available?main('read-'+(i+1),preview?'模擬隔天 ›':'下一話 ›'):'';
    const toDo=plan.tasks.map((t,k)=>`<span class="${t.done?'lit':''}">${t.done?'✓ ':''}${symbols[k]}</span>`).join('');
    view('航海日誌 · 已解鎖 '+book.total+' 話',`<div class="voyPicture">${seascape(e.arc,'scene',e.number)}<span>${e.series}　·　${e.place}</span></div>
      <div class="voyBody">
      <h2 id="voyTitle">${title(e)}</h2>
      <p class="voyText">${e.clue}</p>
      ${unlocked?`<p class="voyText">${e.story}</p><div class="voyNote">下一話　${next.title}<br>${next.clue}</div>`:
        `<div class="voyKeys">${toDo}</div><p class="voyNote">三道光能照亮船票。完成英文、數學和複習，就能打開這一頁。每天一話，休息也不會跳過故事。</p>`}
      ${row(previous,advance||(!unlocked?main('close','去集星光 ›'):preview?'':main('close','回今日冒險')))}
      ${row(preview?'':button('log','航海日誌'),button(preview?'preview':'boss',preview?'試玩週末 Boss ›':'週末 Boss ›','voyBlue'))}
      </div>`);
  }
  function diary(){
    const list=[];
    for(let i=book.total-1;i>=0;i--){
      const e=episode(i);
      list.push(button('read-'+i,`${cameo(e.arc)}<span>${title(e)}<small>${e.place}</small></span>›`));
    }
    view('吉米果 · 航海日誌',`<div class="voyBody"><h2 id="voyTitle">${book.total>=seasonLength?'星海郵差':'星鯨的回家路'}</h2>
      <p>第一季已解鎖 ${Math.min(seasonLength,book.total)} / ${seasonLength} 話。每天完成三關，陪米粒再往前走一步。</p>
      ${row(main('current',book.today?'今天的故事':'今天的線索'),button('boss','週末 Boss'))}
      <div class="voyLog">${list.join('')}</div></div>`);
  }

  function lobby(id=week.id){
    const g=guardians[id],won=!!log.boss[week.sat],live=!preview&&week.open&&id===week.id;
    const status=live?(won?'本週已通關，重玩可以再練習。':'週日 23:59 前完成三關，送你這兩件限定禮物！'):
      preview?'可以選年級和守護者。過關後可以預覽獎勵。':
        '台灣時間 '+Post.date(week.sat).slice(5)+' 週六開放，週日晚上結束。現在可以先試玩！';
    const inventory=Post.inventory(log);
    const gallery=guardians.map((guard,k)=>button('sample-'+k,`${cameo(k)}${guard.name}<small>${inventory.includes('h'+(k+9))?'已收藏':k===week.id?'本週':'試玩'}</small>`,k===id?'picked':'')).join('');
    grade=preview?grade||plan.grade:plan.grade;
    view('週末 Boss · '+Post.grades[grade-1],`<div class="voyBody">
      <div class="voyHello">${cameo(id)}<div><h2 id="voyTitle">${g.name}</h2><p>${g.wish}</p></div></div>
      ${fortune(id)}<p class="voyNote">${status}</p>
      ${preview?`<label>試玩年級 <select id="voyGrade">${gradeOptions(grade)}</select></label>`:''}
      ${row(live&&won?button('prize-'+id,'看獎勵'):'',main((live?'start-':'play-')+id,live?(won?'再挑戰 ›':'出發挑戰 ›'):'開始試玩 ›'))}
      <h3>守護者圖鑑 · 點選試玩</h3>
      <div class="voyGallery">${gallery}</div>
      ${row(button('current','回今日故事'),preview?button('boss','正式挑戰資訊'):'')}
    </div>`);
  }
  function start(id,sample){
    const w=Post.weekend(day());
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
    view('週末 Boss',`<div class="voyBody"><h2 id="voyTitle">本週挑戰已結束</h2><p>下個週末有新的守護者在等你。</p>${row(main('close','回今日冒險'))}</div>`);
  }
  function finish(){
    const {id,sample,sat}=duel;
    if(!sample){
      const today=day(),w=Post.weekend(today);
      if(!w.open||w.sat!==sat)return expired();
      const saved=update(ledger=>Post.win(ledger,today,sat));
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
      ${preview?row(main('preview','試玩其他 Boss'),button('read-0','重讀故事')):
        row(main('wear-'+id,'穿上造型'),main('place-'+id,'放進小屋'))}
      ${row(button('close','回今日冒險'))}</div>`);
    chime();
  }
  page.onclick=event=>{
    const b=event.target.closest('button[data-voy]');
    if(!b||b.disabled)return;
    const [cmd,arg]=b.dataset.voy.split('-'),i=Number(arg);
    if(cmd==='read')read(i);
    if(cmd==='current')open();
    if(cmd==='log')diary();
    if(cmd==='close')dialog.close();
    if(cmd==='boss'){preview=false;lobby()}
    if(cmd==='preview'||cmd==='sample'){preview=true;lobby(cmd==='sample'?i:week.id)}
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
