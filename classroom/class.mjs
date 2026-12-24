import {focusTask,markDot,coachHint,coachWin,recapVoice} from './focus.mjs?v=77';
import {completeLink,todayHeader} from '../world/trip-links.mjs?v=77';
import {english} from './english.mjs?v=20';
import {math} from './math.mjs?v=20';
import {topics,grades,storageKey,recommend,history,finish,dayLabel,dayNumber} from './plan.mjs?v=20';
import {fromReview} from '../tutor/care-plan.mjs?v=77';
import {model,solution} from './tools.mjs?v=20';

const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
if(query.has('today'))todayHeader();
const subject=query.get('subject')==='math'?'math':'english';
const isMath=subject==='math', subjectName=isMath?'數學':'英文';
const teaching=query.get('mode')==='teach';
const list=topics(subject,isMath?math:english);
const pinned=list.find(t=>t.id===query.get('lesson'));
const grade=pinned?.grade||(/^[1-7]$/.test(query.get('grade'))?+query.get('grade'):0);
const key=storageKey(subject);
const icon=name=>`<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`;
const link=(s=subject,teach=teaching,g=grade,id='')=>
  `?v=77&subject=${s}&mode=${teach?'teach':'review'}${g?'&grade='+g:''}${id?'&lesson='+id:''}`;

let blocked=false;
function read(key){
  try{
    const value=JSON.parse((globalThis.GimmyStore||localStorage).getItem(key));
    return value&&typeof value==='object'&&!Array.isArray(value)?value:{};
  }catch(error){
    if(error.name!=='SyntaxError')blocked=true;
    return {};
  }
}
const pet=read('gimmygo.world.v1');
const outfit=(value,options)=>Number.isInteger(value)&&options[value]?value:0;
const mascot=WorldArt.fruit({hat:outfit(pet.hat,Island.hats),scarf:outfit(pet.scarf,Island.scarves)},outfit(pet.seen,Island.ranks));
const nickname=Island.name(pet.name)||'吉米果';
let saved=read(key);
function write(topic,record){
  if(!blocked)saved=read(key);
  saved[topic.id]=record;
  try{(globalThis.GimmyStore||localStorage).setItem(key,JSON.stringify(saved))}
  catch{blocked=true;$('warning').hidden=false}
}
function plan(){
  const cache={};
  return recommend(list,subject,k=>cache[k]??=read('buddy1.'+k),saved,dayNumber(),grade,teaching);
}

document.body.className=subject;
document.title=(teaching?'換你當老師':'智慧複習')+' · '+subjectName+'｜GimmyGo 小教室';
$('english').href=link('english');
$('math').href=link('math');
$(subject).setAttribute('aria-current','page');
$('review').href=link(subject,false,grade,pinned?.id);
$('teach').href=link(subject,true,grade,pinned?.id);
$(teaching?'teach':'review').setAttribute('aria-current','page');
$('grade').innerHTML=grades.map((g,i)=>`<option value="${i}">${g}</option>`).join('');
$('grade').value=grade;
$('grade').onchange=()=>location.href=link(subject,teaching,+$('grade').value);
$('hall').href='../'+subject+'/?v=26'+(grade&&grade<7?'&grade='+grade:'')+(grade===7&&isMath?'#port':'');
$('hall').innerHTML=icon('book')+' 回'+subjectName+'館選課 <span>›</span>';
$('syncMode').href='../school/?v=77&subject='+subject+(grade&&grade<7?'&grade='+grade:'');
$('syncMode').innerHTML=icon('book')+' 學校同步 · '+subjectName+' ›';
const desk=$('desk');
const split=(a,b)=>Math.random()<.5?[a,b]:[b,a];
function shuffled(items){
  for(let i=items.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [items[i],items[j]]=[items[j],items[i]];
  }
  return items;
}

let audio;
function silence(){
  GimmyGuide.stop();
  if(audio){audio.pause();audio=null}
  window.speechSynthesis?.cancel();
  $('audioNote').textContent='';
}
function play(feedback){
  silence();
  const fail=()=>{$('audioNote').textContent='這次沒有播出聲音，可以先看文字。'};
  if(!isMath&&feedback){
    const player=audio=new Audio(`audio/${current.index}-${variant}.mp3`);
    GimmyGuide.watch(player);
    player.play().catch(()=>{if(player===audio)fail()});
  }else if(window.speechSynthesis&&window.SpeechSynthesisUtterance){
    const options=choices.map((c,i)=>'第 '+(i+1)+' 個。'+c).join('。');
    const text=feedback?$('feedback').innerText:
      [$('question').innerText,teaching?$('bubble').innerText.replace(/問吉米果\s*$/,''):'',desk.querySelector('h3')?.textContent||'',options].join('。');
    const message=new SpeechSynthesisUtterance(text);
    message.lang='zh-TW';message.rate=.88;
    message.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))fail()};
    window.GimmyGuide?.watch(message);
    speechSynthesis.speak(message);
  }else fail();
}
window.addEventListener('pagehide',silence);

let current,variant,step,assisted,solved,choices,answer,queue,round,results,example;
function start(){
  const {ranked,pool}=plan();
  const selected=pinned&&ranked.find(t=>t.id===pinned.id);
  queue=selected?[selected]:pool.slice(0,teaching?1:3);
  round=0;results=[];
  $('warning').hidden=!blocked;
  begin();
}
function begin(){
  current=queue[round];
  step=0;
  assisted=false;
  const old=history(saved[current.id]);
  variant=old.next;
  if(!old.turns&&current.id==='fruit'&&current.flags)variant=Math.log2(current.flags&-current.flags);
  show();
}
function shelf(){
  const {ranked,pool}=plan(),year=current.grade;
  const count=ranked.filter(t=>t.saved.taught).length;
  const rows=ranked.filter(t=>t.grade===year);
  const lessons=rows.map(t=>{
    const status=teaching&&t.saved.taught?'教過了':t.priority<=2?'待複習':
      t.saved.turns?dayLabel(t.saved.due)+'複習':t.priority===3?'上過課':'';
    return `<a href="${link(subject,teaching,year,t.id)}" ${t.id===current.id?'aria-current="true"':''}>
      <i>${t.saved.taught?'★':t.id==='fruit'?'✦':t.id.startsWith('b')?'B'+t.part:'0'+t.part}</i>
      <span>${t.name}</span><small>${status}</small></a>`;
  }).join('');
  const due=pool.filter(t=>t.priority<3).length;
  $('shelf').innerHTML=`<h2>${icon('pencil')} ${grades[year]}筆記本</h2>
    <p>${teaching?'小老師印章　'+count+' / '+list.length:due?'有 '+due+' 個觀念等你複習':'挑一個觀念練習吧！'}</p>
    <div class="lessons">${lessons}</div>
    <a class="automatic" href="${link(subject,teaching,0)}">${icon('repeat')} 讓吉米果選題</a>`;
}

function steps(){
  const names=teaching?['找出錯誤','教我原因','批改新題']:queue.map((_,i)=>'第 '+(i+1)+' 題');
  const pos=teaching?step:round;
  return `<ol class="track">${names.map((word,i)=>`<li class="${i===pos?'now':i<pos?'done':''}" ${i===pos?'aria-current="step"':''}><b>${i<pos?'✓':i+1}</b>${word}</li>`).join('')}</ol>`;
}
const listen=label=>`<button class="listen" data-listen>${icon('sound')}${label}</button>`;
function show(){
  silence();
  solved=false;
  const {name,examples,why,trap,reason,label,grade:year}=current;
  example=examples[variant];
  const [question,right,mistake,other,spec]=example;
  let speech,direction;
  if(!teaching){
    speech='我們一起想想，該選哪一個？';
    direction='選出你的答案';
    choices=shuffled([right,mistake,other]);
    answer=choices.indexOf(right);
  }else if(step===0){
    speech=`我寫了 <strong>${mistake}</strong>老師，我好像寫錯了……`;
    direction='小老師，幫我改成正確答案';
    choices=split(right,other);
    answer=choices.indexOf(right);
  }else if(step===1){
    speech=`你幫我改成了 <strong>${right}</strong>為什麼要這樣改呢？`;
    direction='選一句話，教我怎麼想';
    choices=split(why,trap);
    answer=choices.indexOf(why);
  }else{
    const guess=Math.random()<.5?right:mistake;
    speech=`換一題！我寫了 <strong>${guess}</strong>老師，這次我寫對了嗎？`;
    direction='批改我的新答案';
    choices=['✓ 答對了，蓋章！','✎ 改成 '+(guess===right?mistake:right)];
    answer=guess===right?0:1;
  }
  const audioControl='speechSynthesis' in window?listen('讀題'):'';
  desk.innerHTML=`${steps()}
    <div class="board">
      <div class="meta"><span>${grades[year]} · ${label}　${name}</span>${audioControl}</div>
      <h2 id="question">${question}</h2>${model(spec)}
      <div class="pupil"><div class="mascot">${mascot}</div><div id="bubble"><small></small>${speech}</div></div>
      <i class="chalk" aria-hidden="true"></i>
    </div>
    <section id="work">
      <div class="action"><h3>${direction}</h3><button id="help">${icon('bulb')}提示</button></div>
      <div class="choices ${choices.length===3?'three':''} ${step===1?'explain':''} ${choices.every(v=>String(v).length<=7)?'compact':''}">${choices.map((value,i)=>
        `<button data-choice="${i}"><i>${'ABC'[i]}</i><span>${value}</span></button>`).join('')}</div>
      <div id="feedback" role="status"></div>
      <div id="advance"></div>
    </section>
    <div class="why"><span>${icon('repeat')}${query.has('today')?'今日冒險':pinned?'自己選的題目':reason}</span><a href="${current.link}">回原課堂 ›</a></div>`;
  $('bubble').querySelector('small').textContent=nickname;
  shelf();
  const cards=fromReview(current,isMath?i=>solution(current.id,i):null);
  focusTask({step:teaching?'小老師 '+(step+1)+'/3':'複習 '+(round+1)+'/'+queue.length,stop:silence,teaching,
    deck:{current:cards[variant],others:cards.filter((_,i)=>i!==variant)},
    context:{grade:year,subject,skill:'r'+current.id,topic:name,rule:why,choices,example:examples[(variant+1)%examples.length][0]}});
  desk.focus({preventScroll:true});
}

function help(button){
  if(solved)return;
  silence();
  if(!assisted){
    const old=history(saved[current.id]);
    // Leaving midway should still bring the difficult topic back.
    write(current,{...old,assisted:true,due:dayNumber(),streak:0});
    assisted=true;
  }
  if(button){button.classList.add('try');button.disabled=true}
  $('feedback').className='hint';
  $('feedback').textContent=(button?'再想一想。':'小提示　')+current.hint;
  coachHint(!!button);
  reveal($('feedback'));
}
function reveal(el){
  if(el.getBoundingClientRect().bottom>window.innerHeight-10)
    el.scrollIntoView({block:'nearest'});
}
function choose(button){
  if(solved)return;
  if(+button.dataset.choice!==answer){help(button);return}
  silence();
  solved=true;
  button.classList.add('correct');
  desk.querySelectorAll('[data-choice],#help').forEach(b=>b.disabled=true);
  desk.querySelector('.mascot').classList.add('happy');
  const done=!teaching||step===2;
  const old=history(saved[current.id]);
  let title,detail,next;
  if(done){
    const record=finish(old,current.flags,dayNumber(),teaching,assisted);
    record.next=(variant+1)%current.examples.length;
    write(current,record);
    globalThis.GimmyStore?.learn?.(subject,teaching?'teach':'review',current.grade,current.id,current.name,current.id,assisted);
    results.push({topic:current,record,assisted});
    title=teaching?(answer===0?'老師，我學會了！':'謝謝老師把我教會了！'):(assisted?'你找到方法了！':'答對了！');
    detail=current.why;
    next=teaching?'收下小老師印章':round===queue.length-1?'看複習成果':'下一題';
    shelf();
  }else if(step===0){
    title='原來我在這裡寫錯了！';
    detail='老師，可以再告訴我原因嗎？';
    next='教我原因';
  }else{
    title='懂了！我用你的方法再試一次。';
    detail=isMath?solution(current.id,variant):'我記下來了，換一題考考我吧！';
    next='批改新題';
  }
  const worked=isMath&&done?`<strong>${solution(current.id,variant)}</strong>`:'';
  $('feedback').className='yes';
  $('feedback').innerHTML=`<b>${title}</b> ${done||!step?'<strong>'+example[1]+'</strong>':''}${worked}<p>${detail}</p>`;
  const playButton=!isMath?listen('聽英文示範'):'speechSynthesis' in window?listen('聽解法'):'';
  $('advance').innerHTML=`${playButton}<button class="go" id="next">${next}　›</button>`;
  if(done&&query.has('today'))$('next').outerHTML=completeLink;
  $('next').focus({preventScroll:true});
  coachWin(undefined,assisted);
  reveal($('advance'));
}
function next(){
  if(!solved)return;
  silence();
  if(teaching&&step<2){
    if(++step===2)variant=(variant+1)%current.examples.length;
    show();
  }else if(++round<queue.length)begin();
  else summary();
  if(desk.getBoundingClientRect().top<0)desk.scrollIntoView({block:'start'});
}
function summary(){
  const {pool,ranked}=plan();
  const first=results.find(r=>r.assisted)||results[0];
  const upcoming=pool.find(t=>!results.some(r=>r.topic.id===t.id)&&(!teaching||!t.saved.taught))||
    pool.find(t=>t.id!==current.id);
  const count=ranked.filter(t=>t.saved.taught).length;
  const awards=teaching?`<span class="seal">★<br>小老師</span>`:'';
  const reward=teaching?'你教會我「'+current.name+'」了！':'完成 '+results.length+' 題複習！';
  const effort=results.filter(r=>!r.assisted).length;
  const note=teaching?subjectName+'小老師印章　'+count+' / '+list.length+'　·　每個觀念一枚':
    '自己答對 '+effort+' 題　·　跟著提示完成 '+(results.length-effort)+' 題';
  desk.innerHTML=`<section class="recap">
    <div class="award">${mascot}${awards}</div>
    <h2>${reward}</h2><p>${note}</p>
    <div class="report">${results.map(({topic:t,record,assisted:help})=>`
      <div><span>${help?'再練':'✓'}</span><b>${grades[t.grade]} · ${t.name}</b>
      <small>${dayLabel(record.due)}再見</small></div>`).join('')}</div>
    <a class="go" href="${link(subject,!teaching,first.topic.grade,first.topic.id)}">${teaching?'自己試一道新題':'換你當老師，教吉米果'}　›</a>
    <a class="more" href="${link(subject,teaching,grade,teaching?upcoming?.id:'')}">${teaching?'再教一個觀念':'再複習一輪'}</a>
    </section>`;
  shelf();
  recapVoice(silence);
  desk.focus({preventScroll:true});
}
desk.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  if(b.matches('[data-dot]'))markDot(b);
  else if(b.matches('[data-listen]'))play(!!b.closest('#advance'));
  else if(b.id==='help')help();
  else if(b.matches('[data-choice]'))choose(b);
  else if(b.id==='next')next();
});
window.addEventListener('pageshow',e=>{
  if(e.persisted&&!blocked){saved=read(key);start()}
});
start();
