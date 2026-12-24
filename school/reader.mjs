import {focusTask,coachHint,coachWin} from '../classroom/focus.mjs?v=77';
import {classroomRepair} from '../world/repair-ui.mjs?v=77';
import {completeLink} from '../world/trip-links.mjs?v=77';
import {getBook,bookKey,publishersFor,practiceBank,selectChapter,matchChapter,practiceStatus,updatePractice,drawRound} from './books.mjs?v=26';
import {explain} from './exam-notes.mjs?v=26';
import {shuffle} from './course.mjs?v=20';

const $=id=>document.getElementById(id);
const numbers=Array.from({length:16},(_,i)=>i+1);
export function openReader(context){
  const {subject,grade,term,publisher,semesterLabel,read,save,ico,fruit,growth,nickname,scene,here,url,storyHall,params,stop}=context;
  const publishers=publishersFor(subject),bank=practiceBank(subject,publisher);
  const math=subject==='math',key=bookKey(subject),heading=publishers[publisher];
  const book=getBook(subject,publisher,grade,term,read(key).custom);
  const {id,series,chapters,order}=book;
  const manual=!order.length;
  const chapterName=n=>math?'第 '+n+' 單元':(book.lessons?'Lesson ':'Unit ')+n;
  const fullName=c=>(c.topic?'Topic '+c.topic+' · ':'')+chapterName(c.n);
  const route=c=>url()+'&chapter='+c.n;
  const active=chapters.find(c=>c.n===Number(params.get('chapter')));
  const state=()=>{
    const saved=read(key).progress||{};
    return Object.fromEntries(chapters.map(c=>[c.skill,practiceStatus(saved[c.skill],c)]));
  };
  const pinned=chapters.find(c=>c.n===read(key).pinned?.[id]);
  const current=()=>selectChapter(chapters,state(),read(key).last?.[id],pinned?.n);
  const title=heading+' · '+series;
  const linkToSource=`<a class="source" href="${book.link}" target="_blank" rel="noopener noreferrer">${book.reference} ↗</a>`;
  const note=manual?'國教院 115 學年度國小英語審定清單未列南一。請依手上的教材自己配對單元，這裡不提供南一官方課序。':
    (grade<3&&!math?'低年級採彈性教材，請核對封面系列。':'')+'依公開資料排列，列出各單元的代表觀念。各校、版次可能不同，可調整配對。';
  const bookStory=here[Math.min(3,Math.floor((active?.n-1)*4/(order.length||16)))||0];
  document.title=(active?chapterName(active.n)+' · ':'')+title+'｜'+semesterLabel+' · 吉米果';
  if(active){
    $('library').hidden=true;
    $('layout').hidden=false;
    return play();
  }
  const reader=$('reader');
  reader.hidden=false;
  const query=$('query');
  query.placeholder=math?'找本冊單元，例如 3、分數':book.lessons?'找 Topic、Lesson 或主題':'找本冊 Unit 或主題';
  const progress=state(),done=chapters.filter(c=>progress[c.skill]?.done).length;
  const review=chapters.filter(c=>progress[c.skill]?.review);
  const start=current();
  const startText=start?(progress[start.skill]?.done?'再挑戰':done?'繼續練':'開始練')+' · '+chapterName(start.n):'配對我的第一課';
  const fact=pinned?'老師教到「'+pinned.title+'」':manual&&!start?'看課本目錄，幫我把課次和練習配在一起。':'每課 10 題，每次抽 2 題。陪我玩 5 回合，題目不重複！';
  reader.innerHTML=`<section id="readerHero"><div class="intro">
    <div class="coach">${fruit()}</div>
    <div class="introText"><span>${semesterLabel}　/　${heading}${manual?'・自行配對':''}</span>
    <h2>${series}</h2><p>${fact}</p>
    <a class="go" id="readNow" href="${start?route(start):'#editBook'}">${startText}　›</a></div>
    <div class="postcard">${scene(here[0])}<span>★　${nickname}　Lv.${growth().level+1}</span></div>
  </div></section>
  <div class="brief">${manual?'<strong>自訂教材</strong> ':''}${note} ${linkToSource}</div>
  ${start?`<label class="teacherAt">${ico('book')}老師教到<select id="pin" aria-label="老師教到哪一課">
    <option value="">自動接續上次進度</option>
    ${chapters.map(c=>`<option value="${c.n}" ${pinned===c?'selected':''}>${fullName(c)}　${c.title}</option>`).join('')}
  </select></label>`:''}
  <div class="bookTitle"><h2>${manual?'我的目錄':'跟著課本學'}</h2>
    <span id="bookScore">已練 ${done} / ${chapters.length} 課</span>
    <button id="customize">${ico('pen')}${manual?'配對單元':'調整目錄'}</button></div>
  <details id="editBook" ${!start?'open':''}><summary>${manual?'選課次和學習主題':'課本順序不同？自己配對這一冊'}</summary>
    <form id="pairForm"><label>課次<select id="part"></select></label>
      <label>練習主題<select id="concept"></select></label>
      <button class="go" type="submit">儲存配對</button>
      <button type="button" id="restore">還原這一課</button>
    </form>
    <p>選一個主題，儲存後就能從目錄進入。調整只影響這一冊，原有的學習紀錄都會保留。</p>
  </details>
  <p id="readerStatus" role="status"></p>
  ${review.length?`<a class="returnTip" href="${route(review[0])}">${ico('review')} 還有 ${review.length} 課需要練習，從「${review[0].title}」開始 ›</a>`:''}
  <div id="chapters"></div>
  <div class="bookFoot"><a href="${url(grade,term,subject,'free')}">${ico('tiles')} 自主學習 · 四堂短課 ›</a>
    <a href="${storyHall}">${ico('book')} 回${math?'數學':'英文'}館玩故事 ›</a></div>
  <p class="edition">吉米果自編練習。每個主題首次完成得 2 點，換版本不重複計點。${math?'':'不同聽力題分開記錄。'}訪客進度留在本機，配對後可跨裝置學習。</p>`;
  const render=()=>{
    const q=query.value.trim(),rows=chapters.filter(c=>matchChapter(c,q));
    $('readerHero').hidden=!!q;
    $('readerStatus').textContent=q?'本冊找到 '+rows.length+' 課':'';
    $('chapters').innerHTML=rows.map(c=>{
      const s=progress[c.skill],status=c===pinned?'上課中':s?.review?'再練習':s?.done?'已完成':c===start?'從這開始':'練一練';
      return `<a href="${route(c)}" data-chapter="${c.n}" class="chapterRow ${s?.done?'finished':''} ${pinned===c?'pinned':''}">
        <i>${s?.done?'✓':String(c.n).padStart(2,'0')}</i><div><small>${fullName(c)}${c.edited?' · 自訂':''}</small>
        <h3>${c.title}</h3></div><b>${status} ›</b></a>`;
    }).join('')||`<div class="empty">${q?'本冊沒有符合的課次。':'選好一課，這裡就會出現你的練習。'}
      ${q?'<button id="clearBook">清除搜尋 ×</button>':''}</div>`;
    if($('clearBook'))$('clearBook').onclick=()=>{query.value='';render();query.focus()};
  };
  query.oninput=render;
  render();
  if($('pin'))$('pin').onchange=e=>{
    const data=read(key),n=+e.target.value;
    save(key,{...data,pinned:{...data.pinned,[id]:n}});
    query.value='';
    openReader(context);
    $('pin').focus({preventScroll:true});
    $('readerStatus').textContent=n?'已記住本冊進度。下次回來可以直接練這一課。':'已改為自動接續上次進度。';
  };
  const editor=$('editBook'),part=$('part'),concept=$('concept');
  part.innerHTML=numbers.map(n=>`<option value="${n}">${chapterName(n)}</option>`).join('');
  // Put the age-appropriate topics first, then allow teachers to bridge other grades.
  const suggested=new Set();
  for(const p of Object.keys(publishers).filter(p=>p!=='free'))for(const t of [term,3-term]){
    for(const skill of getBook(subject,p,grade,t).order)suggested.add(skill);
  }
  const options=keys=>keys.map(k=>`<option value="${k}">${bank[k].title}</option>`).join('');
  concept.innerHTML=`<option value="">請選擇主題</option><optgroup label="這個年級">${options([...suggested])}</optgroup>
    <optgroup label="其他年級">${options(Object.keys(bank).filter(k=>!suggested.has(k)))}</optgroup>`;
  function sync(){
    const c=chapters.find(c=>c.n===+part.value);
    concept.value=c?.skill||'';
    $('restore').disabled=!c?.edited;
    $('restore').textContent=c?.base?'還原這一課':'取消配對';
  }
  part.value=String(manual?numbers.find(n=>!chapters.some(c=>c.n===n))||1:start.n);
  part.onchange=sync;
  sync();
  function edit(){editor.open=true;part.focus();editor.scrollIntoView({block:'nearest'})}
  $('customize').onclick=edit;
  if(!start)$('readNow').onclick=e=>{e.preventDefault();edit()};
  function pair(value){
    const data=read(key),custom={...data.custom},overrides={...custom[id]};
    if(value&&value!==order[+part.value-1])overrides[part.value]=value;
    else delete overrides[part.value];
    custom[id]=overrides;
    const pinned={...data.pinned};
    if(!value&&!order[+part.value-1]&&pinned[id]===+part.value)delete pinned[id];
    save(key,{...data,custom,pinned});
    query.value='';
    openReader(context);
    $('readerStatus').textContent=chapterName(part.value)+(value?' 已配對「'+bank[value].title+'」':order[+part.value-1]?' 已還原':' 已取消配對');
    const target=reader.querySelector('[data-chapter="'+part.value+'"]')||$('customize');
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'nearest'});
  }
  concept.required=true;
  $('pairForm').onsubmit=e=>{e.preventDefault();if(Object.hasOwn(bank,concept.value))pair(concept.value)};
  $('restore').onclick=()=>pair('');

  function play(){
    const desk=$('desk');
    const {skill}=active;
    const data=read(key);
    const {items,history,round,total}=drawRound(active.items,data.draws?.[skill]);
    if(params.get('today')!=='review')data.last={...data.last,[id]:active.n};
    save(key,{...data,draws:{...data.draws,[skill]:history}});
    let i=0,assisted=false,solved=false,sound;
    const next=chapters[chapters.indexOf(active)+1];
    function record(passed){
      const data=read(key),progress={...data.progress};
      const old=progress[skill];
      progress[skill]=updatePractice(old,active,assisted,passed);
      save(key,{...data,progress});
      if(passed)globalThis.GimmyStore?.learn?.(subject,'book',grade,skill,active.title,active.n,assisted,term,publisher);
      return passed&&!old?.done;
    }
    function pause(){
      if(sound){sound.pause();sound=null}
      stop();
    }
    window.onpagehide=pause;
    function listen(slow){
      pause();
      const item=items[i];
      const fail=()=>{
        $('audioNote').textContent='這台裝置沒有播出語音，可以看文字作答。';
        if($('transcript'))$('transcript').open=true;
      };
      if(item.voice){
        const a=sound=new Audio('listen/'+item.clip+'.mp3');
        a.playbackRate=slow ? .76 : 1;
        GimmyGuide.watch(a);
        a.play().catch(()=>{if(a===sound)fail()});
      }else if(window.speechSynthesis&&window.SpeechSynthesisUtterance){
        const options=Array.from(desk.querySelectorAll('[data-pick] span'),option=>option.textContent);
        const speech=new SpeechSynthesisUtterance([item.prompt,...options].join('。'));
        speech.lang='zh-TW';speech.rate=.88;
        speech.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))fail()};
        window.GimmyGuide?.watch(speech);
        speechSynthesis.speak(speech);
      }else fail();
    }
    function shelf(){
      const progress=state();
      $('shelf').innerHTML=`<h2>${ico('book')} ${title}</h2><p>${semesterLabel}　·　${fullName(active)}</p>
        <div class="lessons">${chapters.map(c=>`<a href="${route(c)}" ${c===active?'aria-current="true"':''}><i>${c.n}</i>${c.title}
        <small>${progress[c.skill]?.review?'再練習':progress[c.skill]?.done?'✓':''}</small></a>`).join('')}</div>
        <a class="automatic" href="${url()}">${ico('tiles')} 換一本課本 ›</a>`;
      $('hall').href=bookStory.story;
      $('hall').innerHTML=scene(bookStory)+'<span>回原本的故事<br>第 '+bookStory.part+' 堂 ›</span>';
    }
    function ask(){
      solved=false;
      const item=items[i],tip=item.tip,choices=shuffle(item.answers);
      const phrase=math?'':`<div class="spoken" lang="en">${item.voice}</div>`;
      desk.innerHTML=`<div class="taskhead"><a href="${url()}">‹ 回目錄</a><b>${heading} · ${chapterName(active.n)}${active.edited?'（自訂）':''}</b><span>${semesterLabel}</span></div>
        <div class="roundTrack">
          <span class="roundMeter">第 ${round} / ${total} 回合
            <span aria-hidden="true">${Array.from({length:total},(_,j)=>`<i class="${j<round-1?'past':j===round-1?'current':''}"></i>`).join('')}</span>
          </span>
          <ol class="track"><li class="${i?'done':'now'}"><b>1</b>找線索</li><li class="${i?'now':''}"><b>2</b>換你挑戰</li></ol>
        </div>
        <div class="board"><div class="meta"><span>${active.title}</span><div class="sounds">
          <button class="listen" data-play>${ico('audio')}${math?'讀題':'聽英文'}</button>${math?'':'<button class="listen" data-slow>慢速</button>'}
        </div></div>
        ${grade<3&&!math?`<details id="transcript"><summary>看英文</summary>${phrase}</details>`:phrase}
        <h2 id="question" class="${skill==='m11'?'compareLength':''}">${item.prompt}</h2>
        <div class="pupil"><div class="mascot">${fruit()}</div><div id="bubble"><small>${nickname}</small>${i?'換個題目，再陪我試一次！':math?'先找題目要問什麼。':'按「聽英文」，幫我找出線索！'}</div></div>
        <i class="chalk" aria-hidden="true"></i></div>
        <section id="work"><div class="action"><h3>選出正確答案</h3><button id="help">${ico('idea')} 提示</button></div>
          <div class="choices three compact">${choices.map((v,j)=>`<button data-pick="${j}"><i>${'ABC'[j]}</i><span>${v}</span></button>`).join('')}</div>
          <div id="feedback" role="status"></div><div id="advance"></div></section>`;
      const deliver=classroomRepair(params,subject,grade,i+1,2);
      shelf();
      const card=q=>({...q,src:q.voice?'listen/'+q.clip+'.mp3':null,
        work:explain({...q,skill,id:skill+'-'+active.items.indexOf(q)})});
      focusTask({label:semesterLabel,step:'第 '+(i+1)+' / 2 題',stop:pause,
        deck:{current:card(item),others:active.items.filter(q=>!items.includes(q)).map(card)},
        context:{subject:math?'math':'english',grade,skill:'b'+grade+'.'+skill,topic:active.title,choices,rule:tip},
        english:item.voice,src:item.voice?'listen/'+item.clip+'.mp3':null});
      desk.focus({preventScroll:true});
      if(desk.getBoundingClientRect().top<0)desk.scrollIntoView({block:'start'});
      desk.onclick=e=>{
        const b=e.target.closest('button');
        if(!b||b.disabled||!b.matches('[data-play],[data-slow],[data-pick],#help,#again,#next'))return;
        if(b.matches('[data-play],[data-slow]'))return listen(b.hasAttribute('data-slow'));
        pause();
        if(solved){
          if(b.id==='again'){play();return}
          if(b.id==='next'){i=1;ask()}
          return;
        }
        const feedback=$('feedback');
        if(b.id==='help'||choices[+b.dataset.pick]!==item.answers[0]){
          if(b.id!=='help'){b.classList.add('try');b.disabled=true}
          assisted=true;record(false);
          feedback.textContent='小提示　'+tip;
          feedback.className='hint';
          shelf();
          coachHint(b.id!=='help');
          feedback.scrollIntoView({block:'nearest'});
          return;
        }
        solved=true;
        b.classList.add('correct');
        desk.querySelectorAll('[data-pick],#help').forEach(el=>el.disabled=true);
        desk.querySelector('.mascot').classList.add('happy');
        feedback.className='yes';
        const bonus=i&&record(true);
        const message=i?(assisted?'跟著提示完成，已標記再練習！':'兩題都答對了！'):'答對了！';
        feedback.innerHTML=`<b>${message}${bonus?'　成長點數 +2':''}</b><p>${!math?item.voice+'　':''}${item.answers[0]}　·　${tip}</p>`;
        $('advance').innerHTML=i?`<button class="go" id="again">${round===total?'重新洗牌，再玩兩題':'再玩兩題'} ›</button>
          <a id="continue" class="listen" href="${next?route(next):url()}">${next?'下一課 · '+chapterName(next.n):'看本冊進度'} ›</a>`:
          '<button id="next" class="go">下一題 ›</button>';
        shelf();
        if(i&&params.has('today')){
          $('continue').outerHTML=completeLink;
          $('again').className='listen';
          $('advance').prepend($('next'));
        }
        $(i&&!params.has('today')?'again':'next').focus({preventScroll:true});
        $('advance').scrollIntoView({block:'nearest'});
        if(i)deliver?.(math?item.answers[0]:item.voice,assisted);
        coachWin($(i&&!params.has('today')?'again':'next'),assisted);
      };
    }
    ask();
  }
}
