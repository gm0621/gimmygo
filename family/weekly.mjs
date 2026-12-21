import {report,subjects,iso,short,civil} from './week.mjs?v=28';
import {guides,signal,diagram} from './coach.mjs?v=28';
import {readEntries,recoverSessions} from '../school/exam-history.mjs?v=26';

const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const url=new URL(location.href),query=url.searchParams,demo=query.get('demo')==='1';
const child=demo?null:query.get('child');
const device=window.GimmyStore?.device;
const back='./?v=28'+(child?'&child='+encodeURIComponent(child):'');
$('back').href=back;
const filters=['all','english','math'];
let subject=filters.includes(query.get('subject'))?query.get('subject'):'all';
let requested=query.get('week'),data,range,loading=false;
const delta=n=>n>0?'多 '+n:n<0?'少 '+Math.abs(n):'持平';
const sign=n=>n>0?'+'+n:String(n);
const dateRange=(s,e)=>short(s)+' – '+short(e);
function badge(subject){return `<span class="tag ${subject}">${subjects[subject]}</span>`}
function notebookLink(t){
  if(!t.pending)return '';
  const params=new URLSearchParams({v:28,tab:'mistakes',subject:t.subject,unit:t.key});
  if(demo){params.set('demo','1');params.set('from','weekly')}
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
      </div>`).join('')||'<p class="sub">這週沒有可列出的主題。</p>'}
    ${c.corrections?`<p class="sub">另外完成 ${c.corrections} 回訂正或重做。</p>`:''}
  </section>`;
}
function voiceButton(text){
  return text&&'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window?
    `<button class="hear" data-voice="${esc(text)}">▶ 聽英文</button>`:'';
}
function advice(r){
  const cards=guides(r,subject),remaining=r.units.filter(t=>!cards.some(g=>g.key===t.key));
  return `<section class="advice" id="nextWeek">
    <div class="row"><h3>下週陪孩子試試看</h3><b>${dateRange(range.start+7,range.start+13)}</b></div>
    <p class="sub">${r.units.length?(r.pending?`共 ${r.pending} 題待訂正。`:'已完成練習，這次試著不看提示。'):r.empty?'':'這週沒有待訂正或需要提示的單元。'}先做第一張，讓孩子先回答，再打開提示或答案。</p>
    <div class="guideGrid" data-count="${cards.length}">
      ${cards.map((g,i)=>`<article class="card practice ${g.subject||'english'}">
        <div class="row"><b>${short(range.start+7+i*2)} ${g.day} · ${g.minutes} 分鐘</b>${g.subject?badge(g.subject):''}</div>
        <h4>${esc(g.title)}</h4><small>${esc(g.book)}</small>
        <p class="whyNow">${esc(g.reason)}</p>
        <strong>${esc(g.aim)}</strong>
        <p class="ask">${esc(g.ask)}</p>${voiceButton(g.voice)}
        <details><summary>卡住時怎麼提示？</summary><p>${esc(g.hint)}</p></details>
        <details><summary>看參考答案</summary><p>${esc(g.answer)}</p>${diagram(g.picture)}</details>
        <details><summary>換一題，看看學會了嗎？</summary><p>${esc(g.again)}</p>${voiceButton(g.againVoice)}
          <details><summary>看答案和判斷方式</summary><p>${esc(g.check)}</p></details></details>
        ${notebookLink(g)}
      </article>`).join('')}
    </div>
    ${remaining.length?`<details class="rest"><summary>還有 ${remaining.length} 個單元，可以之後再練</summary>
      ${remaining.map(t=>`<div class="topic">${badge(t.subject)} <b>${esc(t.title)}</b> · ${esc(t.book)}<p>${esc(signal(t))}</p>${notebookLink(t)}</div>`).join('')}</details>`:''}
    <p class="how">答得出來，也說得出理由，就可以先休息。還需要提示的話，先一起做一次，隔天再試。</p>
    ${r.pending?`<p class="how"><b>完成訂正</b>　${demo?'範例可以試做，不會寫入成績。':''}家長可以看解析。請孩子在配對裝置從冒險島首頁打開「家長看板 · 錯題本」，選科目和「錯題本」，找到單元後按「我來訂正」。答對後會移到「已訂正」。週報保留當週狀態，錯題本顯示最新進度。</p>`:''}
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
function draw(){
  stopVoice();
  const r=report(data.events,data.now||Date.now(),requested,subject);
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
  const headline=r.empty?'這週還沒有學習紀錄':`這週學了 ${r.current.topics.length} 個主題`;
  const desc=!r.empty&&r.prior.activities?`和上週同期比，完成的活動${extra?delta(extra)+' 次':'次數持平'}。`:
    r.empty?'可以切換週次，或從下方的學習建議開始。':'已完成的活動與交卷成果都會列在下方。';
  $('report').innerHTML=`<section class="hero">
    <img src="../brand/guide.webp" alt="">
    <div class="hello"><span>${esc(data.name)} · ${subjects[subject]||'英文與數學'} · ${dateRange(start,end)}</span>
    <h2>${headline}</h2><p>${desc}</p></div>
    <div class="metrics">${[[days,'學習天數'],[activities,'完成活動'],[exams,'模擬考卷'],[r.fixed,'訂正題數']].map(([v,k])=>`<div><b>${v}</b>${k}</div>`).join('')}</div>
    </section>
    ${advice(r)}
    ${r.empty&&!demo?`<div class="empty">${child?'請確認孩子的裝置已完成同步。':'完成課程或交卷後就能看到這週的成果。'}<a href="weekly.html?v=28&demo=1">試看範例報告</a></div>`:''}
    <div class="grid">${calendar(r)}${comparisons(r)}</div>
    <div class="grid ${r.courses.length===1?'single':''}">${r.courses.map(course).join('')}</div>
    <footer>${period} · 台灣時間週一至週日${start===current?'，統計至 '+short(end):''}。${data.updated?'上次雲端同步 '+esc(new Date(data.updated).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'}))+'。':''}
    <p>每個完成的關卡、短課或練習回合算一次活動，重練也計入。訂正題數只計這週由待訂正轉為已訂正、截至當時仍答對的題目。相同題目只算一次。</p>
    <p>課程活動從週報功能上線後開始記錄。先前有日期的考卷仍會列入，缺少原始日期的補存考卷不列入比較。${r.unknown?'這份紀錄中有補存的舊考卷。':''}</p></footer>`;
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
  if(loading)return;
  loading=true;
  try{
    if(demo){
      $('demo').hidden=false;
      data=(await import('./sample-week.mjs?v=26')).sampleWeek();
    }else if(child){
      const {parent}=await import('./api.mjs?v=26');
      data=await parent('view',{child});
    }else{
      await recoverSessions();
      data={name:device?.name||'本機訪客',events:await readEntries(true)};
    }
    const first=!range;
    draw();
    if(first&&location.hash==='#nextWeek')$('nextWeek').scrollIntoView({block:'start'});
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
