import {bookKey} from './books.mjs?v=25';
import {examScope,limits,makePaper,markPaper,packPaper,restorePaper} from './exam.mjs?v=25';
import {explain} from './exam-notes.mjs?v=25';
import {shuffle} from './course.mjs?v=20';
import {newID,recordOf,saveEntry} from './exam-history.mjs?v=25';

const $=id=>document.getElementById(id);
const seq=n=>Array.from({length:n},(_,i)=>i);
export function openExam(context){
  const {subject,grade,term,publisher,semesterLabel,read,ico,fruit,url,stop,teachingAid}=context;
  const math=subject==='math',manual=!math&&publisher==='nani';
  const root=$('exam'),library=$('library');
  const {series,groups,suggested}=examScope({...context,custom:read(bookKey(subject)).custom});
  const title=semesterLabel+' · '+series;
  const historyURL='progress.html?v=25&subject='+subject;
  const historyLinks=`<div class="historyLinks"><a href="${historyURL}">${ico('tiles')} 成績趨勢</a><a href="${historyURL}&tab=mistakes">${ico('book')} 錯題本</a></div>`;
  const cacheKey=(globalThis.GimmyStore?.space||'')+`gimmygo.exam.v1.${subject}.${publisher}.${grade}.${term}`;
  let session=null,player,original=null,selected=groups,count=10;
  try{
    const snapshot=JSON.parse(sessionStorage.getItem(cacheKey));
    session=restorePaper(groups,snapshot);
    if(session){
      original=restorePaper(groups,snapshot.original);
      session.submission=snapshot.submission;
      if(original)original.submission=snapshot.original.submission;
      const scope=original||session;
      selected=groups.filter(g=>scope.paper.some(q=>q.skill===g.skill));
      count=scope.paper.length;
    }
  }catch{/* This exam can also run without browser storage. */}
  function persist(){
    try{
      const pack=s=>({...packPaper(s),submission:s.submission});
      if(session)sessionStorage.setItem(cacheKey,JSON.stringify({...pack(session),original:original&&pack(original)}));
      else sessionStorage.removeItem(cacheKey);
    }catch{/* Private mode still supports the current page. */}
  }
  async function archive(){
    const status=$('saveStatus');
    const current=session,source=original,rows=[source,current].filter(Boolean);
    for(const s of rows){
      if(!s.submission)s.submission={id:newID(),time:Date.now()-(s===source?1:0),legacy:true};
    }
    persist();
    try{
      for(const s of rows){
        if(s.submission.saved)continue;
        const parent=s===current&&source?source.submission.id:null;
        await saveEntry(recordOf({subject,grade,term,publisher,groups,series},s,parent));
        s.submission.saved=true;
      }
      persist();
      status.textContent=current.submission.legacy?'已在此瀏覽器補存舊成績單。':'✓ 已儲存在此瀏覽器';
    }catch{
      status.innerHTML='無法保存這次紀錄，請確認瀏覽器允許儲存且空間足夠。 <button type="button">再試一次</button>';
      status.querySelector('button').onclick=archive;
    }
  }
  function silence(){
    if(player){player.pause();player=null}
    stop();
  }
  window.addEventListener('pagehide',silence);
  function moveToTop(){
    root.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  function setup(){
    silence();
    library.hidden=false;
    root.hidden=false;
    const half=Math.ceil(groups.length/2);
    root.innerHTML=`<div class="examSetup">
      <div class="paper scope">
        <div class="examHead">
          <div><small>${title}</small><h2>選擇考試範圍</h2><p>勾選想考的單元，吉米果幫你出題！</p></div>
          <div class="examCoach">${fruit()}</div>
        </div>
        ${manual?`<p class="customInfo">${suggested?'尚未配對課本，先選本年級主題。這是吉米果自訂範圍。':'已套用你配對的課本單元。'} <a href="${url()}#editBook">調整目錄 ›</a></p>`:''}
        <div class="scopeShortcuts">
          ${[suggested?'全部':'全冊','前半'+(suggested?'部':'冊'),'後半'+(suggested?'部':'冊'),'清除'].map((s,i)=>`<button data-range="${i}" ${groups.length===1&&(i===1||i===2)?'hidden':''}>${s}</button>`).join('')}
        </div>
        <div id="examUnits" role="group" aria-label="考試單元">
        ${groups.map((g,i)=>`<label><input type="checkbox" value="${i}" ${selected.includes(g)?'checked':''}>
          <span><small>${g.label}</small>${g.title}</span></label>`).join('')}
        </div>
      </div>
      <section class="paper examTicket"><h2>${ico('pen')} 我的試卷</h2>
        <p id="scopeCount" role="status"></p>
        <h3>要考幾題？</h3>
        <div class="sizePresets">${[5,10,20].map(n=>`<button data-size="${n}">${n} 題</button>`).join('')}</div>
        <label class="countPicker">自選題數<select id="examSize"></select></label>
        <p id="sizeNote"></p>
        <button class="go" id="startExam"></button>
        <p class="examFoot">不計時，可返回改答案。交卷後看成績和錯題解析。</p>
        ${historyLinks}
      </section></div>`;
    const boxes=[...root.querySelectorAll('#examUnits input')];
    const sets=[groups,groups.slice(0,half),groups.slice(half),[]];
    function update(){
      selected=groups.filter((_,i)=>boxes[i].checked);
      const {min,max}=limits(selected);
      if(max)count=Math.min(max,Math.max(min,count));
      $('scopeCount').textContent=`已選 ${min} / ${groups.length} 個單元`;
      $('examSize').disabled=!max;
      $('examSize').innerHTML=max?seq(max-min+1).map(i=>`<option value="${i+min}">${i+min} 題</option>`).join(''):'<option>請選單元</option>';
      if(max)$('examSize').value=String(count);
      root.querySelectorAll('[data-size]').forEach(b=>{
        const n=+b.dataset.size;
        b.disabled=n<min||n>max;
        b.setAttribute('aria-pressed',String(!b.disabled&&n===count));
      });
      root.querySelectorAll('[data-range]').forEach(b=>{
        const set=sets[b.dataset.range];
        b.setAttribute('aria-pressed',String(set.length===selected.length&&set.every(g=>selected.includes(g))));
      });
      $('sizeNote').textContent=max?`可選 ${min}～${max} 題，每個單元至少 1 題。`:'先勾選至少一個單元。';
      $('startExam').disabled=!max;
      $('startExam').textContent=max?`開始模擬考 · ${count} 題　›`:'等待選擇範圍';
    }
    root.querySelectorAll('[data-range]').forEach(b=>b.onclick=()=>{
      boxes.forEach((box,i)=>box.checked=sets[b.dataset.range].includes(groups[i]));
      update();
    });
    $('examUnits').onchange=update;
    root.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>{count=+b.dataset.size;update()});
    $('examSize').onchange=e=>{count=+e.target.value;update()};
    $('startExam').onclick=()=>start(makePaper(selected,count));
    update();
  }
  function start(paper,parent=null){
    original=parent;
    session={paper,answers:paper.map(()=>null),index:0,finished:false};
    showQuestion(0);
  }
  function leave(){
    session=original=null;
    persist();
    setup();
    window.scrollTo(0,0);
  }
  function soundButtons(index,review=false){
    return `<div class="examSound"><button data-audio="${index}" class="listen">${ico('audio')}${math?'讀題':review?'重聽':'聽英文'}</button>
      ${math?'':`<button class="listen" data-audio="${index}" data-slow>慢速</button>`}</div>`;
  }
  function play(button){
    silence();
    const q=session.paper[+button.dataset.audio];
    const fail=()=>{
      const note=button.parentElement.querySelector('small')||document.createElement('small');
      note.textContent=math?'無法讀題，請看題目。':'語音未播放，可改看英文。';
      button.parentElement.append(note);
      if($('examTranscript'))$('examTranscript').open=true;
    };
    if(q.src){
      const a=player=new Audio(q.src);
      a.playbackRate=button.hasAttribute('data-slow') ? .76 : 1;
      a.play().catch(()=>{if(a===player)fail()});
    }else if(window.speechSynthesis&&window.SpeechSynthesisUtterance){
      const speech=new SpeechSynthesisUtterance(q.prompt+'。'+(q.spec?.[0]==='schedule'?q.spec.slice(1).join('。'):''));
      speech.lang='zh-TW';speech.rate=.88;
      speech.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))fail()};
      speechSynthesis.speak(speech);
    }else fail();
  }
  root.addEventListener('click',e=>{
    const sound=e.target.closest('[data-audio]');
    if(sound)play(sound);
    const dot=e.target.closest('[data-dot]');
    if(dot)dot.setAttribute('aria-pressed',String(dot.getAttribute('aria-pressed')!=='true'));
  });
  function confirmAction(exit){
    silence();
    const missing=session.answers.filter(v=>v===null).length;
    const dialog=document.createElement('dialog');
    dialog.className='examDialog';
    dialog.setAttribute('aria-labelledby','confirmTitle');
    dialog.innerHTML=`<h2 id="confirmTitle">${exit?'回去重選範圍？':missing?'還有 '+missing+' 題沒回答':'準備交卷了嗎？'}</h2>
      <p>${exit?'這次作答會清除，練習和故事進度會保留。':missing?'沒作答的題目不計分，可以先回去補答。':'交卷後就能看成績，答案也會鎖定。'}</p>
      <div><button class="pale" id="cancelAction">${exit?'繼續考試':missing?'去補答':'再檢查'}</button>
      <button class="go" id="confirmAction">${exit?'重選範圍':missing?'仍要交卷':'確認交卷'}</button></div>`;
    root.append(dialog);
    dialog.onclose=()=>dialog.remove();
    $('cancelAction').onclick=()=>{
      dialog.close();
      if(!exit&&missing)showQuestion(session.answers.indexOf(null));
    };
    $('confirmAction').onclick=()=>{
      dialog.close();
      if(exit)return leave();
      session.finished=true;
      session.submission={id:newID(),time:Date.now()};
      persist();
      report();
    };
    dialog.showModal();
  }
  function showQuestion(index){
    silence();
    session.index=index;
    persist();
    root.hidden=false;
    library.hidden=true;
    const {paper,answers}=session,q=paper[index];
    const size=paper.length;
    const spoken=`<div class="spoken" lang="en">${q.voice||''}</div>`;
    root.innerHTML=`<div class="examTop"><button id="exitExam">‹ ${original?'回成績單':'重選範圍'}</button>
      <span>${title}${original?' · 錯題重做':''}</span></div>
      <div class="examLayout">
      <section class="paper examSheet">
        <div class="examStep"><strong>第 ${index+1} / ${size} 題</strong><span id="answered"></span></div>
        <progress id="answerBar" aria-label="已作答題數" max="${size}"></progress>
        <div class="board">
          <div class="meta"><span>${q.title}</span>${soundButtons(index)}</div>
          ${math?'':grade<3?`<details id="examTranscript"><summary>看英文</summary>${spoken}</details>`:spoken}
          <h2 id="examPrompt" class="${q.skill==='m11'?'ropes':''}">${q.prompt}</h2>${teachingAid(q.spec)}
          <i class="chalk" aria-hidden="true"></i>
        </div>
        <div class="choices three" aria-label="選出一個答案">${q.choices.map((v,i)=>`<button data-choice="${i}"><i>${'ABC'[i]}</i><span>${v}</span></button>`).join('')}</div>
        <div class="examActions">
          <button class="pale" id="prevQ" ${index?'':'disabled'}>‹ 上一題</button>
          <button class="go" id="nextQ">${index===size-1?'檢查並交卷':'下一題 ›'}</button>
        </div>
      </section>
      <aside class="paper examTicket"><h2>${ico('tiles')} 答題卡</h2>
        <div id="questionMap">${seq(size).map(i=>`<button data-jump="${i}" ${index===i?'aria-current="step"':''}>${i+1}</button>`).join('')}</div>
        <p class="examFoot">點題號可以跳題或改答案。填色代表已作答。</p>
        <button class="pale" id="handIn">我要交卷</button>
      </aside></div>`;
    const picks=root.querySelectorAll('[data-choice]'),buttons=root.querySelectorAll('[data-jump]');
    function update(){
      const filled=answers.filter(v=>v!==null).length;
      $('answered').textContent=`已答 ${filled} · 未答 ${size-filled}`;
      $('answerBar').value=filled;
      picks.forEach((b,n)=>b.setAttribute('aria-pressed',String(answers[index]===n)));
      buttons.forEach((b,n)=>{
        b.classList.toggle('filled',answers[n]!==null);
        b.setAttribute('aria-label',`第 ${n+1} 題，${answers[n]!==null?'已答':'未答'}`);
      });
    }
    picks.forEach((b,n)=>b.onclick=()=>{
      silence();
      answers[index]=n;
      persist();
      update();
    });
    buttons.forEach((b,i)=>b.onclick=()=>showQuestion(i));
    $('exitExam').onclick=()=>original?backToReport():confirmAction(true);
    $('prevQ').onclick=()=>showQuestion(index-1);
    $('nextQ').onclick=()=>index===size-1?confirmAction(false):showQuestion(index+1);
    $('handIn').onclick=()=>confirmAction(false);
    update();
    moveToTop();
  }
  function backToReport(){
    session=original;
    original=null;
    persist();
    report();
  }
  function report(){
    silence();
    root.hidden=false;
    library.hidden=true;
    const {paper,answers}=session;
    const {score,right,total,skipped,topics,misses}=markPaper(paper,answers);
    function card(i){
      const q=paper[i],answer=q.choices[answers[i]],correct=q.answers[0];
      return `<article class="paper analysisCard">
        <div class="itemHeading"><b>第 ${i+1} 題 · ${q.title}</b>${!math?soundButtons(i,true):''}</div>
        ${q.voice?`<p class="reviewLine" lang="en">${q.voice}</p>`:''}
        <h3 class="${q.skill==='m11'?'ropes':''}">${q.prompt}</h3>
        ${q.spec?.[0]==='schedule'?teachingAid(q.spec):''}
        <div class="solutions"><span>你的答案　${answer??'未作答'}</span><strong>正確答案　${correct}</strong></div>
        <div class="reason">${ico('idea')}<div><b>解題方法</b><p>${explain(q)}</p></div></div>
      </article>`;
    }
    root.innerHTML=`<div class="examTop"><button id="editScope">‹ ${original?'回原成績單':'調整範圍'}</button><span>${title}</span></div>
      <section class="paper scorePaper">
        <div class="scoreHero">
          <div class="gradeRing" style="--score:${score}%"><div><b>${score}</b> 分</div></div>
          <div><small>${original?'錯題重做':'模擬考'} · 成績單</small>
            <h2>${score===100?'全答對了！':right?'一起把錯題弄懂吧！':'從第一題開始，一起找線索！'}</h2>
            <p>答對 ${right} / ${total} 題　答錯 ${misses.length-skipped} 題　未答 ${skipped} 題</p>
          </div>
          <div class="examCoach">${fruit()}</div>
        </div>
        <div class="scoreFoot">
          <div>${topics.map(t=>`<span>${t.title}　<b>${t.right} / ${t.total}</b></span>`).join('')}</div>
          <div class="replay">${misses.length?`<button id="redo" class="go">重做錯題 · ${misses.length} 題</button>`:''}
            <button id="retake" class="${misses.length?'pale':'go'}">${original?'回原成績單':'同範圍再考'}</button>
            <a href="${url()}">回單元練習 ›</a>
          </div>
        </div>
      </section>
      <div class="saveBar"><span id="saveStatus" role="status">正在儲存成績…</span>${historyLinks}</div>
      ${misses.length?`<h2 class="analysisTitle">錯題解析 <span>${misses.length} 題</span></h2>
        <div class="mistakes">${misses.map(card).join('')}</div>`:'<p class="allRight">這次沒有錯題，可以再挑戰新的範圍！</p>'}`;
    archive();
    $('editScope').onclick=original?backToReport:leave;
    $('retake').onclick=original?backToReport:()=>start(makePaper(selected,count,paper),null);
    if(misses.length)$('redo').onclick=()=>start(shuffle(misses).map(i=>({...paper[i],choices:shuffle(paper[i].answers)})),original||session);
    moveToTop();
  }
  if(!session)setup();
  else if(session.finished)report();
  else showQuestion(session.index);
}
