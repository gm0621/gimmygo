import {watchCare} from '../tutor/care.mjs?v=77';
import {fromDrill} from '../tutor/care-plan.mjs?v=77';
import {choiceTalk} from '../speech/answer.mjs?v=75';
import {home,todayHeader,mostMissed} from '../world/trip-links.mjs?v=77';
import {needsGuide} from './guidance.mjs?v=40';
import {reviewDate,taiwanDay,dueNow,scheduled,reviewQuestion,reviewEntry} from './retention.mjs?v=34';
import {similarPool} from './similar.mjs?v=34';
import {openTraining,openCheck,reviewMiss} from './training.mjs?v=77';
import {publishersFor} from './books.mjs?v=26';
import {names,shuffle} from './course.mjs?v=20';
import {newID,summarize,trainingEntry,readEntries,correction,saveEntry,recoverSessions,readable} from './exam-history.mjs?v=41';

const $=id=>document.getElementById(id),panel=$('panel'),params=new URLSearchParams(location.search);
const demo=params.get('demo')==='1';
const recallDemo=demo&&params.get('recall')==='1';
const child=demo?null:params.get('child');
const todayRun=params.get('today')==='review'&&!demo&&!child;
const back=todayRun?'回今日冒險':'回錯題本';
if(todayRun)todayHeader();
const familyLink='../family/?v=77'+(child?'&child='+encodeURIComponent(child):'');
if(child){
  $('familyAccount').href=familyLink;
  $('weekly').href+='&child='+encodeURIComponent(child);
  $('familyAccount').textContent='回家庭中心';
  $('familyName').textContent='正在讀取家庭紀錄…';
  $('privacy').textContent='家長檢視模式，訂正請使用孩子的配對裝置。';
}else if(window.GimmyStore?.device){
  $('familyName').textContent=GimmyStore.device.name+' · 已配對';
  $('privacy').textContent='已交卷的成績與訂正會同步至家庭帳號。';
}
async function records(){
  if(!child)return readEntries();
  const {parent}=await import('../family/api.mjs?v=26');
  const r=await parent('view',{child});
  $('familyName').textContent=r.name+' · 家長檢視';
  return r.events.filter(readable).sort((a,b)=>a.time-b.time);
}
const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const show=(id,yes)=>$(id).hidden=!yes;
const pct=x=>Math.round(x.right*100/x.total);
const delta=d=>d>0?'+'+d:d===0?'持平':String(d);
const tabs=['trend','mistakes','papers'];
const isSubject=value=>value==='math'||value==='english';
const shortDate=time=>new Date(time).toLocaleDateString('zh-TW',{month:'numeric',day:'numeric'});
const date=r=>(r.legacy?'補存於 ':'')+new Date(r.time).toLocaleString('zh-TW',{year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
const book=r=>(names[r.grade]||'國一銜接')+(['','上','下'][r.term]||'')+' · '+
  (r.series||publishersFor(r.subject)[r.publisher]||(r.mailUnit?.includes('.daily.')?'每日任務':'故事任務'));
const kind=r=>r.kind==='redo'?'錯題重做':'模擬考';
const topicText=t=>t.label+' · '+t.title;
const option=(v,label)=>`<option value="${esc(v)}">${esc(label)}</option>`;
const url=r=>'./?v=26&exam=1&subject='+r.subject+'&grade='+r.grade+'&term='+r.term+'&publisher='+r.publisher;
const mascot='<img class="guide" src="../brand/guide.webp" alt="">';
let rows=[],subject=params.get('subject'),tab=tabs.includes(params.get('tab'))?params.get('tab'):'trend';
let filtered=[],stats,view='pending',focusUnit='',page=0,chartIndex,chosen=null,player;
const pageSize=10;
$('year').innerHTML=option('','全部年級')+names.slice(1).map((n,i)=>option(i+1,n)).join('');
function selectSubject(value){
  subject=value;
  document.body.className=subject;
  $('edition').innerHTML=option('','全部版本')+Object.entries(publishersFor(subject)).map(([k,v])=>option(k,v+(k==='nani'&&subject==='english'?'（自訂）':''))).join('');
  document.querySelectorAll('[data-subject]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.subject===subject)));
}
function filter(){
  const [grade,term,publisher]=['year','term','edition'].map(id=>$(id).value);
  filtered=rows.filter(r=>r.subject===subject&&(!grade||r.grade===+grade)&&(!term||r.term===+term)&&(!publisher||r.publisher===publisher));
  stats=summarize(filtered);
  const last=stats.exams.at(-1);
  $('newExam').href=demo?'progress.html?v=34&subject='+subject:url({subject,grade:grade||last?.grade||1,term:term||last?.term||1,publisher:publisher||last?.publisher||'kang'});
  $('newExam').textContent=demo?'回我的紀錄 ›':'去模擬考 ›';
  if(child){$('newExam').href=familyLink;$('newExam').textContent='回家庭中心'}
  show('newExam',!child);
  $('badge').textContent=stats.pending.length||'';
  chartIndex=Math.max(0,stats.exams.length-1);
}
function choose(next,unit='',mode='pending'){
  tab=next;view=mode;focusUnit=unit;page=0;chosen=null;
  filter();
  render();
}
function render(){
  silence();
  const scope=['year','term','edition'].map(id=>$(id).selectedOptions[0].textContent);
  $('printScope').textContent=[subject==='math'?'數學':'英文',...scope].join(' · ');
  show('filters',!chosen);show('tabs',!chosen);
  document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-current',b.dataset.tab===tab?'page':'false'));
  const address=new URL(location.href);
  if(tab==='mistakes'&&focusUnit)address.searchParams.set('unit',focusUnit);
  else address.searchParams.delete('unit');
  if(tab==='mistakes')address.searchParams.set('view',view);
  else address.searchParams.delete('view');
  address.searchParams.set('tab',tab);
  address.searchParams.set('subject',subject);
  history.replaceState(null,'',address);
  if(chosen)detail(chosen);
  else if(tab==='mistakes'&&stats.notebook.length)notebook();
  else if(!stats.exams.length)empty();
  else if(tab==='trend')overview();
  else if(tab==='papers')papers();
  else notebook();
}
function empty(){
  const hasFilters=['year','term','edition'].some(id=>$(id).value);
  const subjectName=subject==='english'?'英文':'數學';
  if(stats.notebook.length){
    panel.innerHTML=`<section class="box blank">${mascot}<h2>週報練習 · ${stats.pending.length} 題待訂正</h2>
      <p>這裡還沒有模擬考成績。週報裡的錯題已經收進錯題本。</p>
      <button class="go" data-action="pending">查看錯題本 ›</button></section>`;
    return;
  }
  panel.innerHTML=`<section class="box blank">${mascot}
    <h2>${hasFilters?'這個範圍還沒有考卷':'從第一份'+subjectName+'模擬考開始'}</h2>
    <p>交卷後，這裡會記下成績、各單元答對的題數和錯題。完成第二份，就能連起兩次的分數。</p>
    <div>${hasFilters?'<button class="soft" data-action="reset">清除篩選</button>':''}
    <a class="go" href="${$('newExam').href}">${child?'回家庭中心':demo?'回我的紀錄':'開始'+subjectName+'模擬考'} ›</a>
    ${demo||child?'':`<a class="soft" href="progress.html?v=34&demo=1&subject=${subject}&tab=${tab}">看看範例</a>`}</div></section>`;
}
function overview(){
  const {exams,average,pending,topics}=stats,last=exams.at(-1),prev=exams.at(-2);
  const same=prev&&!prev.legacy&&!last.legacy&&[prev,last].every(r=>r.grade===last.grade&&r.term===last.term&&r.publisher===last.publisher&&r.total===last.total&&
    r.units.map(u=>u.skill).sort().join()===last.units.map(u=>u.skill).sort().join());
  const diff=last.legacy||prev?.legacy?'舊卷依補存時間排列':!prev?'第一份考卷':!same?'與前次題數或範圍不同':`較上次 ${delta(last.score-prev.score)}${last.score===prev.score?'':' 分'}`;
  panel.innerHTML=`<section class="headline">
    <div class="recent">${mascot}<div><span>最近一次 · ${shortDate(last.time)}</span><h2>${last.score}<small> 分</small></h2><small>${diff}</small></div></div>
    <div class="metric"><span>平均成績</span><b>${average}<small> 分</small></b></div>
    <div class="metric"><span>模擬考</span><b>${exams.length}<small> 次</small></b></div>
    <button class="metric" data-action="pending"><span>待訂正 ›</span><b>${pending.length}<small> 題</small></b></button>
    </section>
    <div class="overview">
      <section class="box trends"><div class="heading"><h2>成績趨勢</h2>
        <div class="paging"><button data-action="earlier" aria-label="上一組成績">‹</button><button data-action="later" aria-label="下一組成績">›</button></div></div>
        <div id="chart"></div>
        <p class="caption">點選分數看考卷。平均與趨勢只計模擬考，考試範圍可能不同。</p>
      </section>
      <section class="box priority"><div class="heading"><h2>建議先複習</h2><button data-action="pending">錯題本 ›</button></div>
        <p class="caption">依答錯與漏答的總題數排序，另列出尚未訂正的題目。</p>
        ${topics.filter(t=>t.pending).slice(0,3).map(t=>unitCard(t)).join('')||
          `<div class="success">✓ ${pending.length?'週報練習還有 '+pending.length+' 題待訂正，請打開錯題本。':topics.some(t=>t.errors)?'已經把錯題全訂正了！':'這個範圍每題都答對了！'}</div>`}
      </section>
    </div>
    <section class="box breakdown">
      <div class="heading"><h2>各單元表現</h2><span>${topics.length} 個單元</span></div>
      <p class="caption">答對率按累積題數計算。點進單元可以複習曾經答錯或漏答的題目。</p>
      <div class="unitRows">${topics.map(t=>unitCard(t,true)).join('')}</div>
    </section>`;
  drawChart();
}
function unitCard(t,full=false){
  const p=pct(t),index=stats.topics.indexOf(t);
  const past=t.previous?`上次 ${t.previous.right}/${t.previous.total} → 最近 ${t.latest.right}/${t.latest.total}`:'只考過 1 次';
  return `<button class="unitRow" data-unit="${index}" ${t.errors||t.pending?'':'disabled'}>
    <small>${esc(book(t.exam))} · ${esc(t.latest.label)}</small>
    <span><b>${esc(t.latest.title)}</b><strong>${p}%</strong></span>
    <i><i style="width:${p}%"></i></i>
    <span><small>答對 ${t.right} / ${t.total} 題</small>
      <em>${t.pending?'待訂正 '+t.pending+' 題 ›':t.errors?'已訂正 ›':'全對'}</em></span>
    ${full?`<small>${past}　·　漏答 ${t.skipped} 題</small>`:''}
  </button>`;
}
function drawChart(){
  const {exams}=stats,n=exams.length;
  const cap=matchMedia('(max-width:520px)').matches?5:8;
  const offset=Math.floor((n-1-chartIndex)/cap)*cap;
  const start=Math.max(0,n-offset-cap),end=n-offset;
  const points=exams.slice(start,end).map((r,i,visible)=>({r,i:start+i,x:(i+.5)*100/visible.length,y:100-r.score}));
  const coords=points.map(p=>p.x+','+p.y).join(' ');
  const selected=exams[chartIndex];
  const repeatDay=new Set(points.map(p=>shortDate(p.r.time))).size<points.length;
  const label=`第 ${chartIndex+1} 次 · ${date(selected)}`;
  $('chart').innerHTML=`<div class="plotBox">
    ${[0,25,50,75,100].map(v=>`<div class="line" style="top:${100-v}%"><span>${v}</span></div>`).join('')}
    <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".26"/><stop offset="1" stop-color="currentColor" stop-opacity=".02"/></linearGradient></defs>
      <polygon points="${points[0].x},100 ${coords} ${points.at(-1).x},100" fill="url(#wash)"/>
      <polyline points="${coords}" vector-effect="non-scaling-stroke" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="3.5"/>
    </svg>
    ${points.map(({r,i,x,y})=>`<button class="point" data-point="${i}" style="left:${x}%;top:${y}%" aria-pressed="${i===chartIndex}" aria-label="第 ${i+1} 次，${date(r)}，${r.score} 分"><b>${r.score}</b></button>
      <small class="tick" style="left:${x}%">${repeatDay?'#'+(i+1):shortDate(r.time)}</small>`).join('')}
    </div>
    <button class="peek" data-paper="${filtered.indexOf(selected)}">
      <span><small>${label}</small><b>${esc(book(selected))}</b></span>
      <strong>${selected.score} 分 ›</strong>
    </button>`;
  const before=panel.querySelector('[data-action=earlier]'),after=panel.querySelector('[data-action=later]');
  before.disabled=start===0;after.disabled=end===n;
  before.onclick=()=>{chartIndex=start-1;drawChart()};
  after.onclick=()=>{chartIndex=Math.min(n-1,end+cap-1);drawChart()};
}

function pages(length){
  return length<=pageSize?'':`<div class="paging pageEnd"><button data-action="prev" ${page?'':'disabled'}>‹</button>
    第 ${page+1} / ${Math.ceil(length/pageSize)} 頁<button data-action="next" ${(page+1)*pageSize>=length?'disabled':''}>›</button></div>`;
}
function papers(){
  const all=filtered.filter(r=>r.kind!=='drill').reverse();
  panel.innerHTML=`<section class="box">
    <div class="heading"><h2>歷次考卷</h2><span>模擬考 ${stats.exams.length} 次 · 重做 ${all.length-stats.exams.length} 次</span></div>
    <p class="caption">每次交卷都會留一份成績單。重做錯題不會改變原來的成績。</p>
    ${all.slice(page*pageSize,(page+1)*pageSize).map(r=>`<button class="paperRow" data-paper="${filtered.indexOf(r)}">
      <span class="stamp ${esc(r.kind)}">${kind(r)}</span>
      <span><small>${date(r)}</small><b>${esc(book(r))}</b><small>${r.units.map(u=>esc(u.title)).join('、')}</small></span>
      <span class="paperTotal"><strong>${r.score} 分 ›</strong><small>答對 ${r.right} / ${r.total} 題</small></span>
    </button>`).join('')}
    ${pages(all.length)}</section>`;
}
function sound(item){
  return item.src||item.voice&&'speechSynthesis' in window?`<div class="sound"><button data-play="1">聽英文</button><button data-play="0.76">慢速</button></div>`:'';
}
function prompt(item){
  return `${item.voice&&!item.prompt.includes(item.voice)?`<p class="spoken" lang="en">${esc(item.voice)}</p>`:''}
    <h3 class="prompt ${item.skill==='m11'?'rope':''}">${esc(item.prompt)}</h3>
    ${item.schedule?`<p>第一班 ${esc(item.schedule[0])}　第二班 ${esc(item.schedule[1])}</p>`:''}`;
}
function explain(item,choice=item.selected){
  return `<div class="answers"><span class="${choice===item.answer?'right':'wrong'}">你的答案　${esc(choice??'未作答')}</span>
    <span class="right">正確答案　${esc(item.answer)}</span></div>
    <p class="reason">${esc(item.reason)}</p>`;
}
function detail(r){
  const parent=filtered.findIndex(x=>x.id===r.parent);
  panel.innerHTML=`<div class="heading"><button data-action="back">‹ 返回</button><span>${date(r)}</span></div>
    <div class="box detail">
      <div class="heading"><div><small>${kind(r)} · 成績單</small><h2>${esc(book(r))}</h2></div><strong>${r.score} 分</strong></div>
      <p>答對 ${r.right} / ${r.total} 題　答錯 ${r.total-r.right-r.skipped} 題　未答 ${r.skipped} 題</p>
      <div class="chips">${r.units.map(u=>`<span>${esc(topicText(u))}　${u.right} / ${u.total}</span>`).join('')}</div>
      ${parent>=0?`<button data-paper="${parent}" class="soft">查看原考卷 ›</button>`:''}
    </div>
    <div class="heading"><h2>錯題解析 · ${r.mistakes.length} 題</h2><button data-action="pending">去錯題本 ›</button></div>
    <div class="cards">${r.mistakes.map((m,i)=>`<article class="box" data-miss="${i}">
      <div class="heading"><b>第 ${m.number} 題 · ${esc(m.title)}</b>${sound(m)}</div>
      ${prompt(m)}${explain(m)}
    </article>`).join('')||'<p class="success">全部答對！</p>'}</div>`;
}
const modes={pending:'待訂正',review:'到期複習',resolved:'已訂正',all:'全部'};
const resetDay=()=>taiwanDay(Date.now());
let today=resetDay();
function currentNotes(mode=view){
  const list=mode==='review'?scheduled(stats.notebook).filter(n=>dueNow(n,today)):stats.notebook;
  return list.filter(n=>(!focusUnit||focusUnit===n.unit)&&(mode==='all'||mode==='review'||n.resolved===(mode==='resolved')));
}
function statusLabel(n){
  if(!n.resolved)return n.reopened?'複習再練':n.item.selected===null?'未作答':'待訂正';
  if(n.retained)return '兩次都答對';
  if(n.plan)return dueNow(n,today)?'到期複習':'已掌握';
  return '已訂正';
}
function scheduleLine(n){
  if(n.plan){
    const when=reviewDate(n.plan.due);
    return '<p class="recall-date">'+(dueNow(n,today)?'已到期 · '+when:'下次 '+when)+'　'+(n.plan.stage?'第二次複習':'第一次複習')+'</p>';
  }
  if(n.retained)return '<p class="recall-date">✓ 兩次都能自己答對，完成這輪複習！</p>';
  if(n.reopened&&!n.resolved)return '<p class="recall-date missed">上次複習答錯，再自己答對 3 題就能重新安排。</p>';
  return '';
}
function recallBanner(){
  const ready=currentNotes('review').length;
  const upcoming=scheduled(stats.notebook).find(n=>(!focusUnit||n.unit===focusUnit)&&!dueNow(n,today));
  if(!ready&&!upcoming)return '';
  return `<div class="recall-banner"><img src="../brand/guide.webp" alt=""><div>
    <b>${ready?'到期複習 · 還有 '+ready+' 題':'下一次複習 · '+reviewDate(upcoming.plan.due)}</b>
    <p>${ready?'每個觀念一題，答完就能看解析。':esc(upcoming.item.title)+'，到時再來試試。'}</p></div>
    ${ready&&view!=='review'?'<button class="go" data-mode="review">查看 ›</button>':''}</div>`;
}
function recap(){
  if(!recallDemo||!stats.reviews.length)return '';
  const right=stats.reviews.filter(r=>r.event.success).length;
  return `<div id="demoRecap"><b>給家長看的複習成果 · 試玩</b><p>本週複習 ${stats.reviews.length} 題，獨立答對 ${right} 題，${stats.reviews.length-right} 題回到「待訂正」。</p></div>`;
}
function reviewCard(n){
  const index=stats.notebook.indexOf(n);
  return `<article class="box note due-card" data-note="${index}">
    <small>${esc(book(n.exam))} · ${n.plan.stage?'第二次':'第一次'}複習</small>
    <h3>${esc(n.item.title)}</h3>
    <p class="caption">${n.plan.due===today?'今天複習':'原訂 '+reviewDate(n.plan.due)+'，今天補做也可以。'}</p>
    ${child?'<p>請孩子在配對裝置上完成。</p>':'<button class="go" data-check="'+index+'">自己試一題 ›</button>'}
  </article>`;
}
function notebook(){
  const visible=currentNotes(),list=visible.slice(page*pageSize,(page+1)*pageSize);
  const items=[...new Map(stats.notebook.map(n=>[n.unit,n])).values()];
  panel.innerHTML=`<section class="box bookHead">
    <div class="heading"><h2>錯題本</h2><select id="topic" aria-label="篩選單元">${option('','全部單元')+items.map(t=>option(t.unit,book(t.exam)+' · '+t.item.title)).join('')}</select></div>
    ${recallBanner()}${recap()}
    <div class="bookTabs">${Object.entries(modes).map(([v,label])=>`<button data-mode="${v}" aria-pressed="${view===v}">${label} ${currentNotes(v).length}</button>`).join('')}</div>
    <p class="caption">類似題 3 題都獨立答對，隔 3 天複習。答對後再隔 7 天，答錯就回「待訂正」。</p>
  </section>
  ${list.length?`<div class="cards">${list.map(n=>{
    if(view==='review')return reviewCard(n);
    const {item:m,exam:r}=n,index=stats.notebook.indexOf(n);
    const mail=r.task==='mail-miss',practice=n.practice;
    return `<article class="box note" data-note="${index}">
      <div class="heading"><span class="stamp ${n.resolved?'solved':'open'}">${statusLabel(n)}</span>
        <small>${mail?'週報答錯':'考錯或漏答'} ${n.times} 次</small></div>
      <small>${esc(book(r))} · ${shortDate(r.answeredAt||r.time)}</small>
      <div class="heading"><b>${esc(m.title)}</b>${sound(m)}</div>
      ${scheduleLine(n)}
      ${prompt(m)}
      ${practice?`<p class="caption">類似題已練 ${n.rounds} 回，最近答對 ${practice.right}/3 題，${practice.hints?'有 '+practice.hints+' 題看過提示。':'沒看提示。'}</p>`:''}
      <div class="noteActions">
        ${!child&&dueNow(n,today)?`<button class="go" data-check="${index}">到期複習 ›</button>`:''}
        ${child||dueNow(n,today)?'':`<button class="go" data-similar="${index}">${!n.resolved&&needsGuide(n.streak)?'跟吉米果一步步學':'練類似題 · 3 題'} ›</button>`}
        ${child||mail||(n.reopened&&!n.resolved)||dueNow(n,today)?'':`<button class="soft" data-retry="${index}">${n.resolved?'再練一次':'我來訂正'} ›</button>`}
        <button class="soft" data-solution>看解析</button>${mail?'':`<button class="link" data-paper="${filtered.indexOf(r)}">原紀錄 ›</button>`}</div>
      <div class="solution" hidden>${explain(m)}</div>
    </article>`;
  }).join('')}</div>${pages(visible.length)}`:
    `<div class="box success">${view==='review'?'今天的複習都完成了！':view==='resolved'?'還沒有已訂正的題目。':view==='pending'?'這裡沒有待訂正的題目！':'這個範圍還沒有錯題。'}</div>`}`;
  for(const el of panel.querySelectorAll('article[data-note]')){
    if(view==='review')continue;
    const n=stats.notebook[+el.dataset.note];
    if(n.lastReview&&!n.lastReview.success){
      reviewMiss(el,n.lastReview.review);
      el.querySelector('.review-miss summary').textContent='看上次複習的錯題解析';
    }
    for(const m of n.missed||[])reviewMiss(el,m);
  }
  $('topic').value=focusUnit;
  $('topic').onchange=e=>{focusUnit=e.target.value;page=0;render()};
}
function check(index){
  const note=stats.notebook[index];
  if(child||!note||!dueNow(note,resetDay()))return;
  silence();
  const q=reviewQuestion(note,similarPool(note.unit,note.item));
  let entry;
  const findNote=()=>stats.notebook.findIndex(n=>n.exam.id===note.exam.id&&n.item.key===note.item.key);
  openCheck({back,title:note.item.title,stage:note.plan.stage,q,sample:demo,
    save:async choice=>{
      entry??=reviewEntry(note,q,choice,newID());
      if(!demo){
        if(!window.GimmyStore?.same())throw Error('account_changed');
        await saveEntry(entry);
        rows=await records();
      }else rows.push(entry);
      filter();
      const applied=stats.reviews.some(r=>r.event.id===entry.id);
      const updated=stats.notebook[findNote()];
      const message=!applied?'這次複習已在其他地方完成或更新，不重複計算。':
        !entry.success?'已回到「待訂正」。看看剛才的解法，再試 3 題。':
        updated?.plan?'下次複習安排在 '+reviewDate(updated.plan.due)+'。':'兩次都答對了！這輪複習完成。';
      return {applied,message};
    },
    onClose:(applied,retrain)=>{
      if(todayRun&&!retrain){location.assign(home);return}
      if(applied)choose('mistakes',focusUnit,!entry.success?'pending':currentNotes('review').length?'review':'resolved');
      else render();
      const i=findNote();
      if(retrain&&i>=0)train(i);else refresh();
    }
  });
}
function skillFor(exam,item){
  if(demo||child)return;
  if(exam.publisher==='free'&&/^[1-6][12][1-4]$/.test(item.skill))return 's'+item.skill;
  return item.skill?'b'+exam.grade+'.'+item.skill:undefined;
}
function train(index){
  if(child)return;
  const note=stats.notebook[index],pool=similarPool(note.unit,note.item);
  if(pool.length<3){drill(index);return}
  silence();
  const saved=new Map();
  openTraining({watchCare,context:{...note.exam,memorySkill:skillFor(note.exam,note.item)},back,title:note.item.title,pool,round:note.rounds||0,previous:note.practice,streak:note.streak,sample:demo,
    save:async({attempt,result})=>{
      if(!saved.has(attempt))saved.set(attempt,trainingEntry(note,result));
      const entry=saved.get(attempt);
      if(!demo)await saveEntry(entry);
      rows.push(entry);
    },
    onClose:()=>{
      if(todayRun){location.assign(home);return}
      filter();page=Math.min(page,Math.max(0,Math.ceil(currentNotes().length/pageSize)-1));
      render();refresh();
    }
  });
}
function drill(index){
  if(child)return;
  const {item,exam}=stats.notebook[index];
  const choices=shuffle(item.choices);
  const dialog=document.createElement('dialog');
  dialog.className='practice';
  dialog.dataset.note=index;
  dialog.setAttribute('aria-label','錯題訂正');
  dialog.innerHTML=`<div class="heading"><b>${esc(item.title)}</b><button id="closeDrill">關閉 ×</button></div>
    ${sound(item)}${prompt(item)}
    <div class="picks">${choices.map((v,i)=>`<button data-choose="${i}">${'ABC'[i]}　${esc(v)}</button>`).join('')}</div>
    <div id="checked" role="status"></div>`;
  panel.append(dialog);
  const row=document.createElement('div');
  dialog.querySelector('.heading').after(row);
  const tell=GimmyGuide.mount(row,silence);
  GimmyGuide.ask(row,silence,{grade:exam.grade,subject:exam.subject,topic:item.title,rule:item.reason,
    prompt:item.prompt,english:item.voice,choices});
  const talk=choiceTalk(row.querySelector('.goVoice'),dialog.querySelectorAll('[data-choose]'),{labels:choices,stop:silence});
  let changed=false;
  dialog.onclose=()=>{
    silence();dialog.remove();
    if(todayRun){location.assign(home);return}
    if(changed){
      filter();page=Math.max(0,Math.min(page,Math.ceil(currentNotes().length/pageSize)-1));render();
    }
  };
  $('closeDrill').onclick=()=>dialog.close();
  dialog.querySelectorAll('[data-choose]').forEach(button=>button.onclick=async()=>{
    silence();
    talk?.remove();
    const choice=choices[+button.dataset.choose],entry=correction(exam,item,choice);
    settled=true;
    if(entry.success)care.win();else care.help(true);
    dialog.querySelectorAll('[data-choose]').forEach(b=>b.disabled=true);
    $('checked').textContent='正在檢查…';
    let saved=true;
    if(!demo)try{await saveEntry(entry)}catch{saved=false}
    if(saved){
      rows.push(entry);changed=true;
      if(!dialog.open){filter();render();return}
    }
    if(!dialog.open)return;
    $('checked').innerHTML=`<b>${entry.success?'答對了！':'再看看這個線索。'}${saved?'':'這次無法儲存，請稍後再試。'}</b>${explain(item,choice)}
      <button class="go" id="doneDrill">${back} ›</button>`;
    $('doneDrill').onclick=()=>dialog.close();
    tell(item.reason+'。'+back,{mood:entry.success?'win':'retry',intro:entry.success?'smart':'retry'});
    $('doneDrill').focus();
  });
  dialog.showModal();
  let settled=false;
  const care=watchCare($('checked'),{skill:skillFor(exam,item),grade:exam.grade,subject:exam.subject,topic:item.title,settled:()=>settled},
    {current:fromDrill(item),others:similarPool(stats.notebook[index].unit,item).map(fromDrill)},silence);
  tell(item.prompt,{english:item.voice,src:/^(audio|listen)\/[a-z0-9-]+\.mp3$/i.test(item.src)?item.src:null});
}
function silence(){
  GimmyGuide.stop();
  window.speechSynthesis?.cancel();
  if(player){player.pause();player=null}
}
function play(button){
  silence();
  const card=button.closest('[data-note],[data-miss]');
  const item=chosen?chosen.mistakes[+card.dataset.miss]:stats.notebook[+card.dataset.note].item;
  if(!item.src&&item.voice&&'speechSynthesis' in window){
    const speech=new SpeechSynthesisUtterance(item.voice);
    speech.lang='en-US';speech.rate=+button.dataset.play;
    window.GimmyGuide?.watch(speech);
    speechSynthesis.speak(speech);return;
  }
  if(!/^(audio|listen)\/[a-z0-9-]+\.mp3$/i.test(item.src))return;
  const a=player=new Audio(item.src);
  a.playbackRate=+button.dataset.play;
  GimmyGuide.watch(a);
  a.play().catch(()=>{if(a===player)button.textContent='暫時無法播放'});
}
function top(){
  panel.focus({preventScroll:true});
  window.scrollTo(0,0);
}
panel.onclick=e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  const d=b.dataset;
  if(d.play)return play(b);
  if(d.check!==undefined)return check(+d.check);
  if(d.similar)return train(+d.similar);
  if(d.retry)return drill(+d.retry);
  if(d.solution!==undefined){
    const box=b.closest('article').querySelector('.solution');
    box.hidden=!box.hidden;
    b.textContent=box.hidden?'看解析':'收起解析';
    return;
  }
  if(d.point){
    chartIndex=+d.point;drawChart();
    panel.querySelector(`[data-point="${chartIndex}"]`).focus({preventScroll:true});return;
  }
  if(d.paper){chosen=filtered[+d.paper];render();top();return}
  if(d.unit){const u=stats.topics[+d.unit];choose('mistakes',u.key,u.pending?'pending':'resolved');top();return}
  if(d.mode){view=d.mode;page=0;render();return}
  switch(d.action){
    case 'pending':choose('mistakes');top();break;
    case 'prev':page--;render();top();break;
    case 'next':page++;render();top();break;
    case 'back':chosen=null;render();top();break;
    case 'reset':for(const id of ['year','term','edition'])$(id).value='';choose(tab);break;
  }
};
document.querySelectorAll('[data-subject]').forEach(b=>b.onclick=()=>{
  if(subject===b.dataset.subject)return;
  selectSubject(b.dataset.subject);choose(tab,'',view==='review'?'review':'pending');
});
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>choose(b.dataset.tab));
$('filters').onchange=()=>choose(tab);
$('print').onclick=()=>window.print();
window.addEventListener('pagehide',silence);
matchMedia('(max-width:520px)').addEventListener('change',()=>{if($('chart'))drawChart()});
async function loadRecords(){
  show('sample',demo);
  show('familyBar',!demo);
  let recovered=true;
  if(!demo&&!child)try{await recoverSessions()}catch{recovered=false}
  try{
    if(recallDemo){
      rows=(await import('./review-sample.mjs?v=34')).recallDemo();
      $('sample').querySelector('span').textContent='試玩到期複習 · 不用等 3 天，現在就能答。重新整理可重玩。';
    }else if(demo&&params.get('from')==='weekly'){
      rows=(await import('../family/sample-week.mjs?v=34')).sampleWeek().events.filter(readable).sort((a,b)=>a.time-b.time);
      $('sample').querySelector('a').href='../family/weekly.html?v=34&demo=1';
      $('sample').querySelector('a').textContent='回週報範例 ›';
    }else rows=demo?(await import('./sample-history.mjs?v=26')).sampleHistory():await records();
    if(!recovered)$('issue').textContent='這個分頁有成績單無法補存。請確認瀏覽器儲存權限與空間。';
    show('issue',!recovered);
  }catch{
    if(child){
      $('familyName').textContent='家長檢視';
      panel.innerHTML=`<section class="box blank"><h2>無法取得雲端紀錄</h2><p>請確認連線，並登入這位孩子的家長帳號。</p><a href="${familyLink}" class="go">回家庭中心</a></section>`;
      show('filters',false);show('tabs',false);
      return;
    }
    $('issue').textContent='這個瀏覽器無法讀取紀錄，請檢查網站儲存權限。';
    show('issue',true);
  }
  const initial=Object.hasOwn(modes,params.get('view'))?params.get('view'):'pending';
  if(!isSubject(subject)){
    const all=summarize(rows);
    const preferred=initial==='review'?scheduled(all.notebook)[0]:initial==='pending'?all.pending[0]:all.notebook.find(n=>n.resolved);
    subject=preferred?.exam.subject||rows.at(-1)?.subject||'english';
  }
  selectSubject(subject);
  const unit=tab==='mistakes'?params.get('unit'):'';
  choose(tab,unit&&summarize(rows.filter(r=>r.subject===subject)).notebook.some(n=>n.unit===unit)?unit:'',initial);
  if(todayRun&&unit&&focusUnit===unit){
    const notes=currentNotes();
    if(initial==='pending')notes.sort(mostMissed);
    const index=stats.notebook.indexOf(notes[0]);
    if(index>=0&&initial==='review')check(index);
    if(index>=0&&initial==='pending')train(index);
  }
}
async function refresh(){
  if(!stats||document.querySelector('dialog[open]'))return;
  if(today!==resetDay()){today=resetDay();render()}
  if(demo)return;
  try{
    const updated=await records();
    if(updated.length===rows.length)return;
    rows=updated;
    filter();
    render();
  }catch{
    if(child){panel.textContent='請回家庭中心重新登入。';show('filters',false);show('tabs',false);return}
    $('issue').textContent='讀取最新紀錄失敗。請重新整理再試。';
    show('issue',true);
  }
}
window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
window.addEventListener('gimmy-restored',refresh);
setInterval(()=>{if(!document.hidden&&today!==resetDay())refresh()},30000);
if(child)setInterval(()=>{if(!document.hidden)refresh()},30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
loadRecords();
