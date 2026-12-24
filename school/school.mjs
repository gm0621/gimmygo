import {focusTask,markDot,coachHint,coachWin,coachOrder,recapVoice} from '../classroom/focus.mjs?v=77';
import {project,onSite} from '../world/repairs.mjs?v=75';
import {classroomRepair} from '../world/repair-ui.mjs?v=77';
import {completeLink,todayHeader} from '../world/trip-links.mjs?v=77';
import {englishUnits} from './english.mjs?v=20';
import {mathUnits} from './math.mjs?v=20';
import {names,stages,journey,storylines,schoolKey,catalogue,findUnits,progress,attempt,complete,pending,matchTiles,shuffle,exampleIndex} from './course.mjs?v=20';
import {dayNumber,dayLabel} from '../classroom/plan.mjs?v=20';
import {model} from '../classroom/tools.mjs?v=20';
import {bookKey,publishersFor} from './books.mjs?v=26';
import {openReader} from './reader.mjs?v=77';
import {openExam} from './exam-ui.mjs?v=26';

const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const math=params.get('subject')==='math',subject=math?'math':'english',subjectName=math?'數學':'英文';
const site=params.get('today')===subject?project(params.get('repair')):null;
const list=catalogue(subject,math?mathUnits:englishUnits);
const key=schoolKey(subject),prefKey=key+'.selection';
const ico=name=>`<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`;
const stageIcon=i=>ico(['book','tiles','pen','teach'][i]);
let offline=false;
const memory={};
function read(k){
  if(offline&&memory[k])return memory[k];
  try{
    const raw=JSON.parse((globalThis.GimmyStore||localStorage).getItem(k));
    return raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
  }catch(e){if(e.name!=='SyntaxError')offline=true;return {}}
}
function save(k,v){
  memory[k]=v;
  try{(globalThis.GimmyStore||localStorage).setItem(k,JSON.stringify(v))}
  catch{offline=true;$('warning').hidden=false}
}
const records=()=>read(key);
function update(id,record){
  const current=records();
  current[id]=record;
  save(key,current);
}
const preferred=read(prefKey);
const number=(s,max)=>Number.isInteger(+s)&&+s>=1&&+s<=max?+s:0;
const grade=number(params.get('grade'),6)||number(preferred.grade,6)||1;
const term=number(params.get('term'),2)||number(preferred.term,2)||1;
const label=(g,t)=>names[g]+(t===1?'上':'下');
const level=t=>label(t.grade,t.term);
const publishers=publishersFor(subject);
const chosen=params.get('publisher')||read(bookKey(subject)).publisher;
const publisher=!params.has('unit')&&typeof chosen==='string'&&Object.hasOwn(publishers,chosen)?chosen:'free';
const url=(g=grade,t=term,s=subject,p=s===subject?publisher:'')=>
  `?v=77&subject=${s}&grade=${g}&term=${t}`+(p?'&publisher='+p:'');
const home=t=>url(t.grade,t.term);
const launch=(t,l,review=false)=>home(t)+'&unit='+t.part+'&lesson='+l+(review?'&review=1':'');
const storyHall='../'+subject+'/?v=77&grade='+grade;
const here=list.filter(t=>t.grade===grade&&t.term===term);
const topic=here[number(params.get('unit'),4)-1],lesson=number(params.get('lesson'),4);
const exam=params.get('exam')==='1'&&!topic&&!params.has('chapter');
const browse=(...args)=>url(...args)+(exam?'&exam=1':'');
const isReview=params.get('review')==='1'&&topic&&lesson&&!!(progress(records()[topic.id]).mask&(1<<(lesson-1)));
const today=dayNumber;
const html=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const pet=read(Island.key);
const outfit=(v,opts)=>Number.isInteger(v)&&opts[v]?v:0;
const nickname=html(Island.name(pet.name)||'吉米果');
function growth(){
  const base=Island.courses(k=>read('buddy1.'+k));
  base.school=Island.schoolXP(read(schoolKey('english')))+Island.schoolXP(read(schoolKey('math')))+Island.bookXP(read);
  return Island.stats({stars:[0,1,2].map(i=>pet.stars?.[i]===true),dressed:pet.dressed===true,nest:pet.nest===true},base);
}
const fruit=()=>WorldArt.fruit({hat:outfit(pet.hat,Island.hats),scarf:outfit(pet.scarf,Island.scarves)},growth().level);
const subjectLabel=!math&&grade<=2?'英文啟蒙':subjectName;
const semesterLabel=label(grade,term)+' · '+subjectLabel;
document.body.className=subject;
$('heading').href=url();
$('warning').hidden=!offline;
if(params.has('today'))todayHeader();
else save(prefKey,{grade,term,at:Date.now()});
const book=journey[subject][grade-1];
const shortTitle=['懂觀念','動手做','生活題','當老師'];
function stampLinks(t,s){
  return stages.map((name,i)=>{
    const passed=s.mask&(1<<i);
    return `<a href="${launch(t,i+1)}" class="${passed?'passed':''}" aria-label="${t.title} · ${name}${passed?'，已完成':''}">${passed?'<b>✓</b>':stageIcon(i)}<span>${shortTitle[i]}</span></a>`;
  }).join('');
}
function scene(t){
  const col=t.part-2,row=t.grade-2,main=t.part===1;
  const style=main?`background-position:${(t.grade-1)%2*100}% ${Math.floor((t.grade-1)/2)*50}%`:
    row===-1?`background-image:url(../brand/first-grade.webp);background-position:${math?100:0}% ${col*50}%`:
    `background-image:url(../${math?'math':'fair'}/chapters.webp);background-size:${math?'322% 524%':'314% 511%'};background-position:${(math?[.5,46.3,94.6]:[.5,48.2,96])[col]}% ${(math?[.3,24.9,48.8,73.5,98]:[.3,25.1,50,74.8,99.6])[row]}%`;
  return `<span aria-hidden="true" class="art" style="${style}"></span>`;
}
function showUnits(){
  const query=$('query').value.trim(),data=records();
  const shown=findUnits(list,grade,term,query);
  $('feature').hidden=!!query;
  $('clear').hidden=!query;
  $('unitTitle').textContent=query?'跨年級搜尋':semesterLabel+'的單元';
  $('termCount').textContent=query?'找到 '+shown.length+' 組':'完成 '+shown.reduce((n,t)=>n+progress(data[t.id]).count,0)+' / 16 堂';
  $('units').innerHTML=shown.map(t=>{
    const s=progress(data[t.id]);
    const next=stages.findIndex((_,i)=>!(s.mask&(1<<i)))+1||1;
    return `<article class="unit">
      <a class="chapter" href="${launch(t,next)}">${scene(t)}
        <div><small>${level(t)}　·　單元 0${t.part}</small><h3>${t.title}</h3>
        <span>${s.count===4?'★ 已完成':s.count?'接著學':'開始學'}　${s.count} / 4　›</span></div>
      </a>
      <div class="mini">${stampLinks(t,s)}</div>
      ${s.need?`<a class="remind" href="${launch(t,pending([t],data,today())[0].lesson,true)}">${ico('review')} 再練一次</a>`:''}
    </article>`;
  }).join('')||`<p class="empty">找不到這個詞。試試「${math?'分數':'顏色'}」或「${math?'速率':'時間'}」，也能切換科目找找看。</p>`;
}
function library(){
  document.title=semesterLabel+'｜學校同步 · GimmyGo';
  $('library').hidden=false;
  $('english').href=browse(grade,term,'english');
  $('math').href=browse(grade,term,'math');
  $(subject).setAttribute('aria-current','page');
  $('first').href=browse(grade,1);
  $('second').href=browse(grade,2);
  $(term===1?'first':'second').setAttribute('aria-current','true');
  $('grade').innerHTML=names.slice(1).map((name,i)=>`<option value="${i+1}">${name}</option>`).join('');
  $('grade').value=grade;
  $('grade').onchange=e=>location.assign(browse(+e.target.value));
  $('publishers').innerHTML=`<strong>${ico('book')} 課本版本</strong>`+
    Object.entries(publishers).map(([p,name])=>`<a data-publisher="${p}" href="${browse(grade,term,subject,p)}" ${publisher===p?'aria-current="page"':''}>${name}${p==='nani'&&!math?'<small>自訂</small>':''}</a>`).join('');
  if(!params.has('today')&&params.has('publisher')&&!params.has('unit')&&Object.hasOwn(publishers,chosen)){
    const k=bookKey(subject);
    save(k,{...read(k),publisher});
  }
  $('examDoor').href=url()+(exam?'':'&exam=1');
  if(exam){
    $('selfStudy').hidden=true;
    $('query').parentElement.hidden=true;
    $('examDoor').textContent='‹ 回單元練習';
    $('heading').textContent='模擬考';
    const link=document.querySelector('header .back').cloneNode(false);
    link.id='practiceLink';
    link.textContent='‹ 回練習';
    link.href=url();
    document.querySelector('header').append(link);
    document.title=semesterLabel+'模擬考｜吉米果';
    return openExam({subject,grade,term,publisher,semesterLabel,read,ico,fruit,here,url,stop,teachingAid});
  }
  if(publisher!=='free'){
    $('selfStudy').hidden=true;
    return openReader({subject,grade,term,publisher,semesterLabel,read,save,ico,fruit,growth,nickname,scene,here,url,storyHall,params,stop});
  }
  $('query').placeholder=math?'找單元，像是周長、分數':'找單元，像是顏色、時間';
  $('query').oninput=showUnits;
  $('clear').onclick=()=>{$('query').value='';showUnits();$('query').focus()};
  const data=records(),due=pending(list,data,today()),last=read(key+'.last');
  const current=here.find(t=>t.id===last.id&&progress(data[t.id]).count<4)||here.find(t=>progress(data[t.id]).count<4);
  const stage=current?stages.findIndex((_,i)=>!(progress(data[current.id]).mask&(1<<i)))+1:0;
  const cta=current?`<a class="go" href="${launch(current,stage)}">${stage===1?'開始':'繼續'} · ${current.title}　›</a>`:
    `<a class="go" href="${storyHall}">本學期全破！回故事館 ›</a>`;
  $('feature').innerHTML=`<section class="intro">
    <div class="coach">${fruit()}</div>
    <div class="introText"><span>${semesterLabel}　/　${book}</span><h2>這週學什麼？</h2>
    <p>${storylines[subject][grade-1]}</p>${cta}</div>
    <div class="postcard">${scene(here[0])}<span>★　${nickname}　Lv.${growth().level+1}</span></div></section>`;
  const steady=here.filter(t=>progress(data[t.id]).streak>=2&&!progress(data[t.id]).need).length;
  $('notes').innerHTML=`<section class="journal"><h3>${ico('pen')} 這學期的學習筆記</h3>
    <p>不同天自己答對兩次的單元　${steady} / 4　·　學校同步共累積 ${growth().school} 點成長點數</p>
    <div>${here.map(t=>{
      const s=progress(data[t.id]);
      const review=pending([t],data,today())[0];
      const lesson=review?.lesson||stages.findIndex((_,i)=>s.mask&(1<<i))+1||1;
      return `<a href="${launch(t,lesson,!!s.mask)}"><b>${t.title}</b><span>${s.need?'需要再練':s.turns?dayLabel(s.due)+'複習':'還沒試'} ›</span></a>`;
    }).join('')}</div>
    <details><summary>怎麼跟上學校進度？</summary>
    <p>可自由點選四堂短課，依課本目錄找同一個觀念。每堂首次完成得 2 點，全單元完成再得 2 點。這裡的進度和故事課分開，成長點數都給同一隻吉米果。</p>
    <p>選「再練一次」能重練卡住的活動。獨立答對後，依照 1、3、7、14 天間隔安排複習，需提示則排隔天。同一天重複答對不會跳級。訪客紀錄留在本機，配對後可同步至家庭帳號。</p></details>
    </section><div class="moreLinks">
    <a href="${due.length?launch(due[0].topic,due[0].lesson,true):'../classroom/?v=77&subject='+subject+'&grade='+grade}">${ico('review')} ${due.length?'本科待複習 '+due.length+' 組':'去小教室智慧複習'} ›</a>
    <a href="${storyHall}">${ico('book')} 回${subjectName}館玩原本的故事 ›</a></div>`;
  showUnits();
}

const desk=$('desk');
const orderLesson=lesson===2,teaching=lesson===4;
let phase=0,assisted=false,solved=false,sample,variant,tiles=[],placed=[],correct,choices,player;
const showAudio=`<button class="listen" data-play>${ico('audio')}聽英文</button>`;
function stop(){
  GimmyGuide.stop();
  if(player){player.pause();player=null}
  window.speechSynthesis?.cancel();
  $('audioNote').textContent='';
}
function listen(slow=false){
  stop();
  const fail=()=>{$('audioNote').textContent='這次沒有播出聲音，可以看文字繼續學習。';if($('transcript'))$('transcript').open=true};
  if(!math){
    const a=player=new Audio(`audio/${topic.index+1}-${variant+1}.mp3`);
    if(slow)a.playbackRate=.76;
    GimmyGuide.watch(a);
    a.play().catch(()=>{if(player===a)fail()});
  }else if(window.speechSynthesis&&window.SpeechSynthesisUtterance){
    const table=desk.querySelector('.schedule')?.innerText||'';
    const u=new SpeechSynthesisUtterance([sample.prompt,table,teaching?$('bubble').innerText.replace(/問吉米果\s*$/,''):'',...(choices||tiles)].filter(Boolean).join('。'));
    u.lang='zh-TW';u.rate=.88;
    u.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))fail()};
    window.GimmyGuide?.watch(u);
    speechSynthesis.speak(u);
  }else fail();
}
function teachingAid(spec){
  if(!spec)return '';
  const [type,a,b]=spec;
  if(type==='schedule')return `<table class="schedule" aria-label="星星港出航時刻"><thead><tr><th>第一班</th><th>第二班</th></tr></thead><tbody><tr><td>${a}</td><td>${b}</td></tr></tbody></table>`;
  if(type==='grid')return `<div class="squares" style="--w:${a}">${Array.from({length:a*b},(_,i)=>`<button data-dot aria-pressed="false" aria-label="第 ${i+1} 格"></button>`).join('')}</div><small class="instruction">點一格，做個記號</small>`;
  if(type==='pie')return `<div class="pie" style="--share:${a}%" role="img" aria-label="黃色占 ${a}%"></div>`;
  if(type==='line')return `<svg class="plot" viewBox="0 0 260 104" aria-label="亮燈數從十盞到二十五盞再到三十盞" role="img"><path d="M12 10v79h236" stroke="white" fill="none"/><path d="M38 70L128 40 218 30" fill="none" stroke="#ffdf7a" stroke-width="3"/>${[10,25,30].map((n,i)=>`<circle fill="#ffdf7a" cx="${38+i*90}" cy="${90-n*2}" r="4"/><text x="${38+i*90}" y="${78-n*2}" fill="white" text-anchor="middle">${n}</text>`).join('')}</svg>`;
  return model(spec).replace('點餅乾，讓小澄吃一口','點一下，做個記號').replace('黃色是拿走的部分','黃色是取出的部分');
}
function notebook(){
  const s=progress(records()[topic.id]);
  $('shelf').innerHTML=`<h2>${ico('book')} ${semesterLabel}</h2><p>${topic.title}　${s.count} / 4 堂</p>
    <div class="lessons">${stages.map((v,i)=>`<a href="${launch(topic,i+1)}" ${lesson===i+1?'aria-current="true"':''}><i>${i+1}</i>${v}<small>${s.need&(1<<i)?'再練習':s.mask&(1<<i)?'✓ 完成':''}</small></a>`).join('')}</div>
    <a class="automatic" href="${url()}">${ico('tiles')} 選別的單元</a>`;
  $('hall').href=topic.story;
  $('hall').innerHTML=scene(topic)+'<span>回原本故事<br>'+book+' ›</span>';
}
function track(){
  const steps=teaching?['訂正','說明原因','批改新題']:shortTitle;
  const pos=teaching?phase:lesson-1;
  return `<div class="taskhead"><a href="${url()}">‹ 選單元</a><b>${isReview?'智慧複習':teaching?'換你當老師':stages[pos]}</b><span>${semesterLabel}</span></div>
    <ol class="track">${steps.map((name,i)=>`<li class="${pos===i?'now':''}"><b>${i+1}</b>${name}</li>`).join('')}</ol>`;
}
let deliver;
function exercise(){
  stop();
  solved=false;
  const prior=progress(records()[topic.id]);
  variant=orderLesson?4:teaching?(phase===2?3:2):exampleIndex(prior,lesson,isReview);
  sample=orderLesson?topic.order:topic.examples[variant];
  if(site&&!teaching)sample=onSite(sample,site,subject,topic.index);
  const [right,mix,extra]=sample.answers||[];
  let line,direction;
  if(orderLesson){
    choices=null;placed=[];tiles=shuffle(sample.pieces,true);
    line=math?'排一排，把每一步接起來。':grade<=2?'聽三個聲音，幫我把圖卡排好。':'聽聽看，幫我把句子接起來。';
    direction='點卡片排順序，再點一次可以收回';
  }else if(teaching&&phase===0){
    line=`我寫了 <strong>${mix}</strong>老師，請你幫我訂正！`;
    direction='幫吉米果改成正確答案';
    choices=shuffle([right,extra]);correct=right;
  }else if(teaching&&phase===1){
    line=`原來是 <strong>${right}</strong>能教我怎麼想嗎？`;
    direction='挑一句話教吉米果';
    choices=shuffle([topic.rule,topic.trap]);correct=topic.rule;
  }else if(teaching){
    const pass=Math.random()<.5;
    line=`我再試一次！我寫了 <strong>${pass?right:mix}</strong>這次對了嗎？`;
    direction='批改吉米果的新答案';
    choices=['✓ 正確，蓋章！','✎ 改成 '+(pass?mix:right)];correct=choices[pass?0:1];
  }else{
    line=lesson===1&&!isReview?topic.rule:storylines[subject][grade-1];
    direction=lesson===1?'想一想，選出答案':'幫我解開今天的任務';
    choices=shuffle(sample.answers);correct=right;
  }
  const hiddenLine=!math&&(grade<3||orderLesson);
  if(site&&!orderLesson&&!teaching){
    line=topic.rule;
    direction=math?'算出倉庫的通關答案':'讀懂送來的訊息';
  }
  const prompt=`<h2 id="question">${sample.prompt}</h2>`;
  const written=math?'':`<div class="spoken" lang="en">${sample.voice}</div>`;
  const phrase=hiddenLine?`<details id="transcript"><summary>看英文</summary>${written}</details>`:written;
  const audio=math?('speechSynthesis'in window?`<button class="listen" data-play>${ico('audio')}讀題</button>`:''):
    `<div class="sounds">${showAudio}<button class="listen" data-slow>慢速</button></div>`;
  desk.innerHTML=`${track()}<div class="board">
    <div class="meta"><span>${topic.title}</span>${audio}</div>
    ${phrase}${prompt}${teachingAid(sample.spec)}
    <div class="pupil"><div class="mascot">${fruit()}</div><div id="bubble"><small>${nickname}</small>${line}</div></div>
    <i class="chalk" aria-hidden="true"></i></div>
    <section id="work"><div class="action"><h3>${direction}</h3><button id="help">${ico('idea')} 提示</button></div>
    ${orderLesson?'<div id="arrange"></div>':`<div class="choices ${choices.length===3?'three':''} ${phase===1?'explain':''} ${choices.every(v=>v.length<=6)?'compact':''}">${choices.map((v,i)=>`<button data-pick="${i}"><i>${'ABC'[i]}</i><span>${v}</span></button>`).join('')}</div>`}
    <div id="feedback" role="status"></div><div id="advance"></div></section>`;
  deliver=classroomRepair(params,subject,grade,teaching?phase+1:1,teaching?3:1,topic.index);
  if(orderLesson)renderTiles();
  notebook();
  focusTask({label:semesterLabel,step:teaching?'小老師 '+(phase+1)+'/3':isReview?'複習':shortTitle[lesson-1],
    stop,teaching,order:orderLesson,english:sample.voice,tip:true,
    deck:{current:{...sample,tip:topic.rule,src:math?null:'audio/'+(topic.index+1)+'-'+(variant+1)+'.mp3'},
      others:topic.examples.map((q,i)=>({...q,tip:topic.rule,src:math?null:'audio/'+(topic.index+1)+'-'+(i+1)+'.mp3'}))
        .filter((_,i)=>i!==variant&&!(teaching&&phase<2&&i===3))},
    context:{subject,grade,skill:'s'+topic.id,topic:topic.title,choices:choices||tiles,rule:topic.rule,work:sample.work,
      example:math?topic.examples[(variant+1)%4].prompt:topic.examples[(variant+1)%4].voice},
    src:math?null:'audio/'+(topic.index+1)+'-'+(variant+1)+'.mp3'});
  desk.focus({preventScroll:true});
}
function tileValues(){return placed.map(i=>tiles[i])}
function renderTiles(){
  const tile=(id,i)=>`<button data-tile="${id}" ${solved?'disabled':''}>${i==null?'':'<small>'+(i+1)+'</small>'}${tiles[id]}</button>`;
  $('arrange').innerHTML=`<div class="answerLine" aria-label="排好的卡片">${placed.map(tile).join('')||'<span>把卡片排在這裡</span>'}</div>
    <div class="pool">${tiles.map((_,i)=>placed.includes(i)?'':tile(i)).join('')}</div>
    <div class="tileEnd"><button id="undo" ${!placed.length||solved?'disabled':''}>↶ 退一張</button>
    <span>${placed.length} / ${tiles.length}</span><button class="go" id="check" ${placed.length!==tiles.length||solved?'disabled':''}>確認順序</button></div>`;
}
function reveal(el){if(el.getBoundingClientRect().bottom>innerHeight-12)el.scrollIntoView({block:'nearest'})}
function help(button,wrong=!!button){
  stop();
  if(!assisted){assisted=true;update(topic.id,attempt(records()[topic.id],lesson,variant))}
  if(button){button.disabled=true;button.classList.add('try')}
  const box=$('feedback');
  const more=box.className==='hint';
  box.className='hint';
  if(orderLesson){
    const actual=tileValues(),first=sample.pieces.findIndex((v,i)=>v!==actual[i]);
    if(first<0)box.textContent='順序看起來不錯，按確認試試！';
    else box.textContent='看第 '+(first+1)+' 張，試著放「'+sample.pieces[first]+'」。點已排好的卡片可以收回。';
  }else{
    box.textContent=(button?'再想一想。':'小提示　')+(math&&more&&(!teaching||phase===2)?sample.work:topic.rule);
  }
  if(math&&!orderLesson&&(!teaching||phase===2))$('help').lastChild.textContent=more?' 再聽提示':' 看算式';
  notebook();coachHint(wrong);reveal(box);
}
function succeed(){
  solved=true;stop();
  if(orderLesson)renderTiles();
  desk.querySelectorAll('[data-pick],#help').forEach(b=>b.disabled=true);
  desk.querySelector('.mascot').classList.add('happy');
  const final=!teaching||phase===2;
  let earned='',next,details;
  if(final){
    const old=progress(records()[topic.id]);
    const record=complete(old,lesson,today(),assisted,isReview);
    update(topic.id,record);
    globalThis.GimmyStore?.learn?.(subject,'school',grade,topic.id,topic.title,lesson,assisted,term,'free');
    const gain=Island.schoolXP({[topic.id]:record})-Island.schoolXP({[topic.id]:old});
    earned=gain?'　成長點數 +'+gain:'';
    next='看學習成果';
    details=orderLesson?(math?'每一步都就位了！':sample.voice):math?sample.work:sample.voice+'　'+sample.answers[0];
    notebook();
  }else{
    next=phase===0?'教我原因':'批改新題';
    details=phase===0?'我改成「'+correct+'」了，可以告訴我為什麼嗎？':'我會用你的方法再試一次。';
  }
  $('feedback').className='yes';
  $('feedback').innerHTML=`<b>${final?(teaching?'謝謝老師！':assisted?'跟著線索完成了！':'答對了！'):'找到關鍵了！'}${earned}</b><p>${details}</p>`;
  $('advance').innerHTML=`${math?'':showAudio}<button class="go" id="next">${next}　›</button>`;
  if(final&&params.has('today'))$('next').outerHTML=completeLink;
  $('next').focus({preventScroll:true});reveal($('advance'));
  if(final)deliver?.(math?sample.answers?.[0]||sample.pieces.join(' '):sample.voice,assisted);
  coachWin(undefined,assisted);
}

function result(){
  stop();
  const data=records(),s=progress(data[topic.id]);
  const missing=stages.findIndex((_,i)=>!(s.mask&(1<<i)));
  const another=here.find(t=>t.id!==topic.id&&progress(data[t.id]).count<4);
  const target=missing!==-1?topic:another;
  const index=target?stages.findIndex((_,i)=>!(progress(data[target.id]).mask&(1<<i))):0;
  const review=pending(list,data,today()).find(r=>r.topic.id!==topic.id);
  const next=isReview?(review?launch(review.topic,review.lesson,true):url()):target?launch(target,index+1):url();
  const title=isReview?'這次複習完成！':s.mask===15?'四堂集滿了！':teaching?'小老師任務完成！':'完成「'+stages[lesson-1]+'」';
  const label=isReview?(review?'下一個複習單元':'回學校同步'):target?(target===topic?'接著學 · '+stages[index]:'下一組 · '+target.title):'回本學期地圖';
  const g=growth();
  desk.innerHTML=`<section class="recap"><div class="award">${fruit()}${!isReview&&teaching?'<span class="seal">★<br>小老師</span>':''}</div>
    <h2>${title}</h2><p>${nickname}　Lv.${g.level+1}　·　${g.xp} 成長點數</p>
    <div class="report"><div><b>${topic.title}</b><small>${s.count} / 4 堂</small></div><div>${assisted?'跟著提示完成':'自己完成'}<small>${dayLabel(s.due)}再複習</small></div></div>
    <p class="takeaway">${topic.rule}</p><a class="go" id="continue" href="${next}">${label} ›</a>
    <a class="more" href="${topic.story}">回故事 · ${book} ›</a><a class="more" href="${url()}">回本學期選課</a></section>`;
  recapVoice(stop);
  desk.focus({preventScroll:true});
}
desk.addEventListener('click',event=>{
  if(publisher!=='free')return;
  const b=event.target.closest('button');
  if(!b||b.disabled)return;
  if(b.matches('[data-dot]')){markDot(b);return}
  if(b.matches('[data-play],[data-slow]'))return listen(b.hasAttribute('data-slow'));
  if(solved&&b.id==='next'){
    if(teaching&&phase<2){phase++;exercise()}else result();
    if(desk.getBoundingClientRect().top<0)desk.scrollIntoView({block:'start'});
    return;
  }
  if(solved)return;
  if(b.id==='help')return help();
  if(b.matches('[data-pick]')){
    if(choices[+b.dataset.pick]!==correct)return help(b);
    b.classList.add('correct');succeed();
  }else if(b.matches('[data-tile]')||b.id==='undo'){
    if(b.id==='undo')placed.pop();
    else{
      const i=+b.dataset.tile,at=placed.indexOf(i);
      if(at===-1)placed.push(i);else placed.splice(at,1);
    }
    $('feedback').textContent='';
    $('feedback').className='';
    renderTiles();
    coachOrder(placed.length===tiles.length);
    const active=$('arrange').querySelector('.pool button')||$('check');
    active.focus({preventScroll:true});
  }else if(b.id==='check'){
    if(matchTiles(sample.pieces,tileValues()))succeed();
    else help(null,true);
  }
});
function boot(){
  if(!topic||!lesson){library();return}
  $('layout').hidden=false;
  document.title=topic.title+' · '+stages[lesson-1]+'｜GimmyGo 學校同步';
  if(params.get('today')!=='review')save(key+'.last',{id:topic.id});
  exercise();
}
window.addEventListener('pageshow',e=>{if(e.persisted&&!exam){if(!topic||!lesson)library();else notebook()}});
window.addEventListener('pagehide',stop);
boot();
