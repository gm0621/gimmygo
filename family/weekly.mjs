import {footprintNote,noFootprints} from './footprints.mjs?v=79';
import {memoryKey,readLearning} from '../tutor/memory.mjs?v=78';
import {report,subjects,grades,iso,short,civil,feedbackDeadline,quizSummary} from './week.mjs?v=97';
import {gameWeekPanel} from './game-week-panel.mjs?v=97';
import {weeklyDemo} from './weekly-games.mjs?v=97';
import {guides,ratings,signal,diagram} from './coach.mjs?v=78';
import {readEntries,recoverSessions} from '../school/exam-history.mjs?v=34';

const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const url=new URL(location.href),query=url.searchParams,demo=query.get('demo')==='1';
const child=demo?null:query.get('child');
const device=window.GimmyStore?.device;
const back='./?v=34'+(child?'&child='+encodeURIComponent(child):'');
$('back').href=back;
const filters=['all','english','math'];
let subject=filters.includes(query.get('subject'))?query.get('subject'):'all';
let requested=query.get('week'),data,range,loading=false;
let saving=false,simulate;
const scenarios=new Map();
const delta=n=>n>0?'多 '+n:n<0?'少 '+Math.abs(n):'持平';
const sign=n=>n>0?'+'+n:String(n);
const dateRange=(s,e)=>short(s)+' – '+short(e);
function badge(subject){return `<span class="tag ${subject}">${subjects[subject]}</span>`}
function notebookLink(t){
  if(!t.pending)return '';
  const params=new URLSearchParams({v:34,tab:'mistakes',subject:t.subject,unit:t.key});
  if(demo){
    params.set('demo','1');
    if(query.get('recall')==='1'){params.set('recall','1');params.set('view','review')}
    else params.set('from','weekly');
  }
  else if(child)params.set('child',child);
  return `<a class="jump" href="../school/progress.html?${esc(params)}">${demo?'試做範例錯題':child?'查看這個單元的錯題與解析':'到錯題本訂正這個單元'} ›</a>`;
}
function calendar(r){
  const peak=Math.max(1,...r.days.map(d=>d.english+d.math));
  return `<section class="card days"><div class="row"><h3>每天學了多少？</h3>
    <div class="legend">${r.courses.map(c=>`<span class="${c.subject}">${subjects[c.subject]}</span>`).join('')}</div></div>
    <div class="chart">${r.days.map(d=>`<div class="day ${d.future?'future':''}" aria-label="星期${d.label}，${d.future?'尚未到來':`英文 ${d.english} 次，數學 ${d.math} 次`}">
      <div class="stack"><b>${d.future?'':d.english+d.math}</b>
        <i class="math" style="height:${d.math/peak*100}%"></i><i class="english" style="height:${d.english/peak*100}%"></i>
      </div><span>${d.label}</span><small>${short(d.n)}</small></div>`).join('')}</div>
    <p class="sub">每完成一個活動、交一份考卷或訂正一回，各算一次。</p></section>`;
}
function comparisons(r){
  return `<section class="card comparisons"><h3>跟上週比一比</h3><p class="sub">對照 ${dateRange(range.start-7,range.end-7)}${range.end!==range.start+6?' 同星期範圍':''}</p>
    ${r.courses.map(({subject:s,activities,diff,baseline,comparison:c,improved})=>{
      const paired=c&&c.prior!==undefined;
      const adjust=paired?c.score-c.prior:0;
      return `<div class="compare"><div class="row">${badge(s)}
        <b>完成 ${activities} 次活動${baseline?' · '+delta(diff)+(diff?' 次':''):''}</b></div>
        ${c?`<div class="scores">${paired?`<span>${c.prior} → </span>`:''}${c.score} 分
          ${paired?`<strong class="${adjust<0?'down':''}">${adjust?sign(adjust)+' 分':'持平'}</strong>`:''}</div>
          <p class="sub">${esc(c.book)} · ${c.total} 題${paired?'':' · 上週無可比較考卷'}</p>`:
          '<p class="sub">這週沒有模擬考成績。</p>'}
        ${improved.length?`<p class="progressNote">「${esc(improved[0])}」上週需要提示或重試，這週最近一次獨立完成了。</p>`:''}</div>`;
    }).join('')}
    <p class="sub">取這週最近一次模擬考，對照上週同冊、同單元且題數相同的最近一次成績。重做錯題另計。</p>
    </section>`;
}
function course(c){
  return `<section class="card course"><div class="row"><h3>${subjects[c.subject]}學了什麼？</h3>${badge(c.subject)}</div>
    ${c.topics.map(t=>`<div class="topic">
      <small>${esc(t.book)} · ${[...t.labels].join('、')}</small>
      <div class="row"><b>${esc(t.title)}</b><span>${[t.tasks?t.tasks+' 次活動':'',t.total?'答對 '+t.right+'/'+t.total:''].filter(Boolean).join(' · ')}</span></div>
      ${t.mailQuiz||t.training?`<p class="progressNote">${esc(quizSummary(t))}</p>`:''}
      </div>`).join('')||'<p class="sub">這週沒有可列出的主題。</p>'}
    ${c.corrections?`<p class="sub">另外完成 ${c.corrections} 回訂正或重做。</p>`:''}
  </section>`;
}
function voiceButton(text){
  return text&&'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window?
    `<button class="hear" data-voice="${esc(text)}">▶ 聽英文</button>`:'';
}
function feedbackTools(r,cards){
  if(!demo&&!child)return '';
  if(demo&&range.start!==range.current)return '<p class="sub">回到範例週就能試填家長陪學回饋。</p>';
  const closed=Date.now()>=feedbackDeadline(range.start);
  const prompt=demo?'在卡片下方選一項，再切換孩子的模擬作答。立刻看下週怎麼練，不會儲存或寄信。':
    closed?'這份週報的回饋已截止，可以查看當時的選擇。':
    `這份卡片請在 ${short(range.start+13)}（日）晚上 8 點前填寫或修改。下份週報會一起參考孩子的作答。`;
  const previous=child&&range.start===range.current&&r.earlier&&Date.now()<feedbackDeadline(range.start-7);
  if(!cards[0].key&&!previous)return '';
  return `<div class="familyTip"><div><b>家長陪學回饋${demo?' · 試玩':''}</b>
    <p>${previous?'這週正在練上週開出的題目嗎？請回上週的卡片填寫。':''}${cards[0].key?prompt:''}</p></div>
    ${previous?'<button id="rateLast">回上週填寫 ›</button>':''}</div>`;
}
function choices(unit,week){
  const selected=data.feedback?.find(f=>f.week===week&&f.unit===unit)?.level;
  if(demo&&range.start!==range.current)return '';
  if(!demo&&Date.now()>=feedbackDeadline(range.start))
    return selected?`<p class="archived">當時回饋 · ${ratings[selected]}</p>`:'';
  return `<div class="feedback" data-unit="${esc(unit)}" data-week="${week}">
    <div class="rateHead"><b>這次孩子能自己做嗎？</b>
      <button class="undo" data-rate="" ${selected?'':'hidden'}>清除</button></div>
    <div class="votes" role="group" aria-label="家長陪學回饋">
      ${Object.entries(ratings).map(([level,label])=>`<button data-rate="${level}" aria-pressed="${selected===level}">${label}</button>`).join('')}
    </div>
    <div class="saved" role="status">${selected?(demo?'已選擇 · 僅供試玩':'已儲存 · 可改選或清除'):''}</div>
    ${demo?'<div class="simulation"></div>':''}
  </div>`;
}
function demoPreview(el){
  const unit=el.dataset.unit;
  const box=el.querySelector('.simulation');
  if(!data.feedback.some(f=>f.unit===unit)){box.replaceChildren();return}
  const next=simulate(data,scenarios);
  const g=guides(report(next.events,next.now,'','all',next.feedback)).find(t=>t.key===unit);
  if(!g?.change)return;
  const mode=scenarios.get(unit)||'solo',hasMistake=el.closest('article').querySelector('.jump');
  box.innerHTML=`<label>模擬這週的作答<select data-scenario>
    ${[['solo',hasMistake?'獨立完成，錯題也訂正了':'獨立完成'],['help',hasMistake?'用了提示，錯題還沒改對':'用過提示或重試'],['none','還沒練這個單元']].map(([value,label])=>
      `<option value="${value}" ${value===mode?'selected':''}>${label}</option>`).join('')}</select></label>
    <div class="peek" aria-live="polite">
      <b>下週預覽 · ${g.change.label}</b><p>${esc(g.reason)}</p>
      <strong>${esc(g.aim)}</strong><p>${esc(g.ask)}</p>${voiceButton(g.voice)}
      <details><summary>提示與參考答案</summary><p>${esc(g.hint)}</p><p>${esc(g.answer)}</p></details>
    </div>
    <button class="letter" data-preview>預覽下週整封信 ›</button>`;
}
function refreshChoices(){
  for(const el of document.querySelectorAll('.feedback')){
    const saved=data.feedback?.find(f=>f.unit===el.dataset.unit&&f.week===el.dataset.week);
    const level=saved?.level;
    for(const b of el.querySelectorAll('[data-rate]')){
      b.disabled=saving;
      if(b.dataset.rate)b.setAttribute('aria-pressed',String(b.dataset.rate===level));
      else b.hidden=!level;
    }
    if(demo&&el.dataset.selection!==(level||'')){
      el.dataset.selection=level||'';
      demoPreview(el);
    }
  }
}
async function rate(button){
  if(saving||loading||(!child&&!demo))return;
  const el=button.closest('.feedback'),{unit,week}=el.dataset,level=button.dataset.rate;
  const message=el.querySelector('.saved');
  saving=true;
  message.textContent='儲存中…';
  message.classList.remove('error');
  try{
    if(demo){
      data.feedback=data.feedback.filter(f=>f.week!==week||f.unit!==unit);
      if(level)data.feedback.push({week,unit,level,updated:data.now});
      else scenarios.delete(unit);
    }else{
      refreshChoices();
      const {parent}=await import('./api.mjs?v=26');
      const result=await parent(level?'feedback':'clear_feedback',{child,unit,week,level});
      if(!Array.isArray(result.feedback))throw Error('unavailable');
      data.feedback=result.feedback;
    }
    message.textContent=level?(demo?'已選擇 · 試試切換下方的作答':'已儲存 · 下份週報會參考這次回饋'):'已清除回饋';
  }catch(e){
    message.classList.add('error');
    message.textContent=/feedback_closed/.test(e.message)?'已過本週截止時間，請重新整理。':
      /login_required|not_allowed|JWT/.test(e.message)?'尚未儲存，請回家庭中心重新登入。':'無法確認儲存，請檢查連線後再按一次。';
  }finally{
    saving=false;
    refreshChoices();
    if(demo&&level)el.scrollIntoView({block:'nearest'});
    if(el.isConnected&&!level)el.querySelector('.votes button').focus({preventScroll:true});
  }
}
$('report').addEventListener('change',e=>{
  if(!demo||!e.target.matches('[data-scenario]'))return;
  stopVoice();
  const el=e.target.closest('.feedback');
  scenarios.set(el.dataset.unit,e.target.value);
  demoPreview(el);
  el.querySelector('select').focus({preventScroll:true});
});
$('report').addEventListener('click',async e=>{
  const vote=e.target.closest('[data-rate]');
  if(vote)return rate(vote);
  if(e.target.closest('#rateLast')){go(range.start-7);$('nextWeek').scrollIntoView();return}
  if(!demo||!e.target.closest('[data-preview]'))return;
  const next=simulate(data,scenarios);
  const {weeklyEmail}=await import('./mail.mjs?v=97');
  $('nextLetter').srcdoc=weeklyEmail({children:[next],now:next.now,demo:true}).html;
  $('previewMail').showModal();
});
$('closePreview').onclick=()=>$('previewMail').close();
function advice(r){
  const cards=guides(r,subject),remaining=r.units.filter(t=>!cards.some(g=>g.key===t.key));
  if(!cards[0].key&&r.trail.length)return '<section id="nextWeek" class="advice"><h3>下週陪孩子試試看</h3><p>挑一張學習腳印，照著「在家試一試」陪練。隔天換一題，讓孩子自己說出做法。</p></section>';
  const intro=r.followUps.length?(r.empty&&!r.trail.length?'本週還沒作答，先依上份週報的回饋安排練習。':'已參考上份週報的陪學回饋和本週作答。'):r.units.length?
    (r.pending?`共 ${r.pending} 題待訂正。`:'已完成練習，這次試著不看提示。'):r.empty?'':'這週的活動和考卷沒有待訂正的項目。';
  return `<section class="advice" id="nextWeek">
    <div class="row"><h3>下週陪孩子試試看</h3><b>${dateRange(range.start+7,range.start+13)}</b></div>
    <p class="sub">${intro}先做第一張，讓孩子先回答，再打開提示或答案。</p>
    ${feedbackTools(r,cards)}
    <div class="guideGrid" data-count="${cards.length}">
      ${cards.map((g,i)=>`<article class="card practice ${g.subject||'english'}"><div class="exercise">
        <div class="row"><b>${short(range.start+7+i*2)} ${g.day} · ${g.minutes} 分鐘</b>${g.subject?badge(g.subject):''}</div>
        <h4>${esc(g.title)}</h4><small>${esc(g.book)}</small>
        <p class="whyNow">${g.change?`<b>${g.change.label}</b><br>`:''}${esc(g.reason)}</p>
        <strong>${esc(g.aim)}</strong>
        <p class="ask">${esc(g.ask)}</p>${voiceButton(g.voice)}
        <details><summary>卡住時怎麼提示？</summary><p>${esc(g.hint)}</p></details>
        <details><summary>看參考答案</summary><p>${esc(g.answer)}</p>${diagram(g.picture)}</details>
        <details><summary>換一題，看看學會了嗎？</summary><p>${esc(g.again)}</p>${voiceButton(g.againVoice)}
          <details><summary>看答案和判斷方式</summary><p>${esc(g.check)}</p></details></details>
        <div>${notebookLink(g)}</div></div>
        ${(child||demo)&&g.key?choices(g.key,iso(range.start)):''}
      </article>`).join('')}
    </div>
    ${remaining.length?`<details class="rest"><summary>還有 ${remaining.length} 個單元，可以之後再練</summary>
      ${remaining.map(t=>`<div class="topic">${badge(t.subject)} <b>${esc(t.title)}</b> · ${esc(t.book)}<p>${esc(signal(t))}</p>${notebookLink(t)}</div>`).join('')}</details>`:''}
    <p class="how">答得出來，也說得出理由，就可以先休息。還需要提示的話，先一起做一次，隔天再試。</p>
    ${r.pending?`<p class="how"><b>完成訂正</b>　${demo?'範例可以試做，不會寫入成績。':''}家長可以看解析。請孩子在配對裝置從冒險島首頁打開「家長看板 · 錯題本」，選科目和「錯題本」，找到單元後按「練類似題」。每回 3 題，都不看提示答對就移到「已訂正」。模擬考錯題也能按「我來訂正」重做原題。週報保留當週狀態，錯題本顯示最新進度。</p>`:''}
  </section>`;
}
let utterance;
function stopVoice(){
  if(utterance){speechSynthesis.cancel();utterance=null}
}
$('report').addEventListener('click',event=>{
  const button=event.target.closest('[data-voice]');
  if(!button)return;
  stopVoice();
  utterance=new SpeechSynthesisUtterance(button.dataset.voice);
  utterance.lang='en-US';utterance.rate=0.82;
  utterance.onerror=e=>{if(e.utterance===utterance)button.textContent='播放失敗，請照著上方句子念'};
  speechSynthesis.speak(utterance);
});
window.addEventListener('pagehide',stopVoice);
function reviewPanel(r){
  const {lines,count,passed,returned,due,dueSteps}=r.reviews;
  const notebookDue=due>dueSteps;
  if(!lines.length)return '';
  const params=new URLSearchParams({v:34,tab:'mistakes',view:notebookDue?'review':returned?'pending':'resolved'});
  if(child)params.set('child',child);
  if(subject!=='all')params.set('subject',subject);
  if(demo){params.set('demo','1');params.set('recall','1');params.set('view','review')}
  return `<section class="card recall">
    <h3>隔幾天，還記得嗎？</h3>
    <div class="recallStats">${[[count,'本週複習'],[passed,'獨立答對'],[returned,'答錯回練'],[due,'到期未做']].map(([v,label])=>`<div><b>${v}</b>${label}</div>`).join('')}</div>
    ${lines.slice(count?1:0).map(l=>`<p>${esc(l)}</p>`).join('')}
    <a class="jump" href="../school/progress.html?${esc(params)}">${child?'查看孩子最新錯題本':demo?'試玩到期複習':notebookDue?'去做到期複習':'去看最新錯題本'} ›</a>
  </section>`;
}
function footprintCard(t){
  return `<article class="stepCard ${t.kind}">
    <div class="row"><span class="stepKind">${t.label}</span><small>${subjects[t.subject]} · ${grades[t.grade]}</small></div>
    <h4>${esc(t.title)}</h4>
    <strong>自己答對</strong>
    <div class="stepScore">${t.comparison}</div>
    <p>${esc(t.evidence)}</p>
    <p class="stepMethod"><b>怎麼說比較好懂？</b>${esc(t.teaching)}</p>
    ${t.lesson?'<button type="button" class="stepLaunch">立即練習　›</button>':''}
    <div class="stepHome"><b>在家試一試</b><p>${esc(t.home[0])}</p>${diagram(t.picture)}
      <details><summary>怎麼知道學會了？</summary><p>${esc(t.home[1])}</p></details></div>
  </article>`;
}
function footprintPanel({trail,stepResults}){
  const summary=stepResults.length?`<section class="card stepRecap"><h3>學習腳印 · 加強練習成果</h3>${stepResults.map(line=>'<p>'+esc(line)+'</p>').join('')}</section>`:'';
  if(!trail.length&&summary)return summary;
  return summary+`<section id="footprints">
    <div class="row"><h3>學習腳印</h3>${trail.length?'<a href="#nextWeek">看下週陪練 ↓</a>':''}</div>
    ${trail.length?`<p class="sub">先肯定孩子做得到的地方，再挑一個觀念陪他練。</p>
      <div class="guideGrid" data-count="${Math.min(3,trail.length)}">${trail.slice(0,3).map(footprintCard).join('')}</div>
      ${trail.length>3?`<details class="rest"><summary>看其他 ${trail.length-3} 個觀念</summary>
        <div class="guideGrid" data-count="${Math.min(3,trail.length-3)}">${trail.slice(3).map(footprintCard).join('')}</div></details>`:''}
      <p class="sub">${footprintNote}</p>`:`<p class="sub">${noFootprints}</p>`}
  </section>`;
}
async function startGame(link,anchor){
  if(link.ariaBusy==='true')return;
  link.ariaBusy='true';
  link.textContent='吉米果正在準備遊戲…';
  try{
    const url='review.html?v=97&mode=boost&weekly=';
    if(!child){
      const token=crypto.randomUUID();
      sessionStorage.setItem('gimmy.weekly.'+token,JSON.stringify({space:window.GimmyStore.space,anchor}));
      location.assign(url+'local#'+token);
      return;
    }
    const {auth,project}=await import('./api.mjs?v=26');
    const {data:{session}}=await (await auth()).getSession();
    if(!session)throw Error('login');
    const res=await fetch(project+'/functions/v1/weekly-mail',{method:'POST',credentials:'omit',cache:'no-store',
      headers:{Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},
      body:JSON.stringify({action:'weekly_launch',child,anchor}),signal:AbortSignal.timeout(16000)});
    if(!res.ok)throw Error(res.status===401?'login':res.status===410?'changed':'retry');
    const {key}=await res.json();
    if(!/^[a-f0-9-]{36}$/.test(key))throw Error('retry');
    location.assign(url+'parent#'+key);
  }catch(err){
    link.ariaBusy='false';
    link.textContent=err.message==='login'?'請回家庭中心重新登入':err.message==='changed'?'請從最新週報或錯題本練習':'準備失敗，點此重試';
  }
}
function draw(){
  stopVoice();
  const anchors=new Map();
  const r=report(data.events,data.now||Date.now(),requested,subject,data.feedback,data.state,anchors);
  const playLinks=[];
  const games=gameWeekPanel(r.games,esc,{
    notice:demo?'試玩完成後可以預覽遊戲成果信和下一份週報，不會寫入家庭紀錄。':undefined,
    launch:item=>{
      if(demo)return data.gamePreview&&item.subject==='english'?weeklyDemo:null;
      if(!anchors.has(item)||Date.now()>=feedbackDeadline(r.range.start))return;
      playLinks.push(anchors.get(item));
      return '#games';
    }
  });
  range=r.range;
  const {current,start,end}=range,{activities,days,exams}=r.current;
  const period=iso(start).slice(0,4)+' / '+dateRange(start,start+6);
  requested=iso(start);
  query.set('week',requested);query.set('subject',subject);
  history.replaceState(null,'',url);
  $('period').textContent=period;
  $('date').value=requested;$('date').max=iso(range.today);
  $('next').disabled=$('today').disabled=start===current;
  $('today').textContent=demo?'範例週':'本週';
  $('prev').disabled=start<=civil(Date.UTC(2000,0,3));
  document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(subject===b.dataset.filter)));
  $('tools').hidden=false;
  $('status').hidden=true;
  const extra=activities-r.prior.activities;
  const onlyTrail=r.empty&&r.trail.length;
  const headline=onlyTrail?`這週留下 ${r.trail.length} 個觀念的腳印`:r.empty?'這週還沒有學習紀錄':`這週學了 ${r.current.topics.length} 個主題`;
  const desc=onlyTrail?'腳印也會記下還在練習的題目。下方數字只計已完成的活動和考卷。':!r.empty&&r.prior.activities?`和上週同期比，完成的活動${extra?delta(extra)+' 次':'次數持平'}。`:
    r.empty?'可以切換週次，或從下方的學習建議開始。':'已完成的活動與交卷成果都會列在下方。';
  $('report').innerHTML=`<section class="hero">
    <img src="../brand/guide.webp" alt="">
    <div class="hello"><span>${esc(data.name)} · ${subjects[subject]||'英文與數學'} · ${dateRange(start,end)}</span>
    <h2>${headline}</h2><p>${desc}</p></div>
    <div class="metrics">${[[days,'學習天數'],[activities,'完成活動'],[exams,'模擬考卷'],[r.fixed,'訂正題數']].map(([v,k])=>`<div><b>${v}</b>${k}</div>`).join('')}</div>
    </section>
    ${games?'<section id="games">'+games+'</section>':''}
    ${footprintPanel(r)}
    ${reviewPanel(r)}
    ${advice(r)}
    ${r.empty&&!onlyTrail&&!demo?`<div class="empty">${child?'請確認孩子的裝置已完成同步。':'完成課程或交卷後就能看到這週的成果。'}<a href="weekly.html?v=97&demo=1">試看範例報告</a></div>`:''}
    <div class="grid">${calendar(r)}${comparisons(r)}</div>
    <div class="grid ${r.courses.length===1?'single':''}">${r.courses.map(course).join('')}</div>
    <footer>${period} · 台灣時間週一至週日${start===current?'，統計至 '+short(end):''}。${data.updated?'上次雲端同步 '+esc(new Date(data.updated).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'}))+'。':''}
    <p>每個完成的關卡、短課或練習回合算一次活動，重練也計入。訂正題數只計這週由待訂正轉為已訂正、截至當時仍答對的題目。相同題目只算一次。</p>
    <p>課程活動從週報功能上線後開始記錄。先前有日期的考卷仍會列入，缺少原始日期的補存考卷不列入比較。${r.unknown?'這份紀錄中有補存的舊考卷。':''}</p></footer>`;
  if(!demo)document.querySelectorAll('#games .weeklyPlay').forEach((link,i)=>{
    link.onclick=e=>{e.preventDefault();startGame(link,playLinks[i])};
  });
  document.querySelectorAll('.stepCard').forEach((card,i)=>{
    const launch=card.querySelector('.stepLaunch');
    if(launch)launch.onclick=async()=>{
      stopVoice();
      const {openSteps}=await import('./step-ui.mjs?v=79');
      if(launch.isConnected)openSteps({lesson:r.trail[i].lesson,week:start,...(demo?{demo:true}:child?{child}:{local:true})},
        saved=>{if(saved&&!demo)load()});
    };
  });
  refreshChoices();
}
function go(start){requested=iso(start);draw()}
$('prev').onclick=()=>go(range.start-7);
$('next').onclick=()=>go(range.start+7);
$('today').onclick=()=>go(range.current);
$('period').onclick=()=>{
  try{$('date').showPicker()}catch{$('date').focus();$('date').click()}
};
$('date').onchange=e=>{if(e.target.value){requested=e.target.value;draw()}};
$('print').onclick=()=>{document.querySelectorAll('#report details').forEach(d=>d.open=true);window.print()};
document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{subject=b.dataset.filter;draw()});
async function load(){
  if(loading||saving)return;
  loading=true;
  try{
    if(demo){
      $('demo').hidden=false;
      const {gameWeek,sampleFollowUp}=await import('./sample-week.mjs?v=97');
      data={...await gameWeek(),feedback:[]};
      if(query.get('recall')==='1')data=(await import('../school/review-sample.mjs?v=34')).reviewWeek(data.now);
      simulate=sampleFollowUp;
    }else if(child){
      const {parent}=await import('./api.mjs?v=26');
      data=await parent('view',{child});
    }else{
      await recoverSessions();
      const events=await readEntries(true),store=window.GimmyStore;
      if(store?.same()===false)throw Error('changed');
      const state=Object.fromEntries(Object.keys(subjects).map(s=>[memoryKey(s),readLearning(store,s)]));
      data={name:device?.name||'本機訪客',events,state};
    }
    const first=!range;
    draw();
    if(first&&['#nextWeek','#footprints','#games'].includes(location.hash))$(location.hash.slice(1))?.scrollIntoView({block:'start'});
  }catch{
    $('report').replaceChildren();$('tools').hidden=true;$('status').hidden=false;
    $('status').innerHTML=`<h2>無法讀取這份週報</h2><p>${child?'請回家庭中心確認已登入這位孩子的家長帳號。':'請檢查網路與瀏覽器儲存設定。'}</p><a href="${back}">回家庭中心</a>`;
  }finally{loading=false}
}
if(!demo){
  window.addEventListener('gimmy-restored',load);
  window.addEventListener('pageshow',e=>{if(e.persisted)load()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
}
load();
