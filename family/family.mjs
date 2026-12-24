import {memoryKey,memoryRows} from '../tutor/memory.mjs?v=77';
import {journal} from '../tutor/teaching.mjs?v=79';
import {dueNow} from '../school/retention.mjs?v=34';
import {auth,parent,problem,rpc} from './api.mjs?v=26';
import {connect,disconnect} from './sync.mjs?v=77';
import {collect,resumePath} from './merge.mjs?v=77';
import {readable,summarize} from '../school/exam-history.mjs?v=34';

const $=id=>document.getElementById(id), params=new URLSearchParams(location.search);
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const format=v=>v?new Date(v).toLocaleString('zh-TW',{year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'尚無學習紀錄';
const show=(id,yes)=>$(id).hidden=!yes;
const store=window.GimmyStore;
let signup=false,user,selected,profiles=[],pending,clock;
function announce(msg){
  $('message').textContent=msg;
  show('message',!!msg);
  if(msg)$('message').scrollIntoView({block:'nearest'});
}
function bind(id,run){
  const el=$(id),form=el.tagName==='FORM';
  const button=form?el.querySelector('button:not([type="button"])'):el;
  el[form?'onsubmit':'onclick']=async e=>{
    e.preventDefault();
    if(button.disabled)return;
    announce('');button.disabled=true;el.setAttribute('aria-busy','true');
    try{await run()}catch(err){announce(problem(err))}
    finally{button.disabled=false;el.removeAttribute('aria-busy')}
  };
}
function role(kid){
  $('adult').setAttribute('aria-pressed',String(!kid));
  $('learner').setAttribute('aria-pressed',String(kid));
  show('account',!kid);show('pair',kid&&!pending);show('approval',kid&&!!pending);
}
function mode(){
  signup=!signup;
  $('accountTitle').textContent=signup?'建立家長帳號':'家長登入';
  $('password').autocomplete=signup?'new-password':'current-password';
  $('login').textContent=signup?'註冊並登入':'登入家庭中心';
  $('mode').textContent=signup?'已有帳號？返回登入':'第一次來？建立家長帳號';
  show('signupInfo',signup);
}
bind('adult',()=>role(false));bind('learner',()=>role(true));bind('mode',mode);
bind('account',async()=>{
  const client=await auth();
  const credentials={email:$('email').value.trim(),password:$('password').value};
  const {data,error}=await client[signup?'signUp':'signInWithPassword'](credentials);
  if(error)throw error;
  $('password').value='';
  if(!data.session)return announce('請至信箱完成確認後再登入。');
  user=data.user;await dashboard();
});
bind('logout',async()=>{
  const client=await auth();
  const {error}=await client.signOut({scope:'local'});
  if(error)throw error;
  location.replace('./?v=34');
});
function adding(on){
  show('create',on);show('cancel',!!profiles.length);
  show('picker',!on);show('newProfile',!on);show('board',!on);
  if(on)$('name').focus({preventScroll:true});
}
bind('newProfile',()=>adding(true));
bind('cancel',()=>adding(false));
bind('create',async()=>{
  const name=$('name').value.trim();
  if(!name||/[<>]/.test(name))return announce('請填寫孩子的暱稱。');
  const child=await parent('create',{name});
  $('name').value='';
  await dashboard(child.id);
  if(params.get('return')!=='mail')await makeCode(child.id);
});
async function dashboard(id){
  show('welcome',false);show('parent',true);
  $('who').textContent=user.email;
  profiles=await parent('list');
  if(profiles.length&&params.get('return')==='mail'){
    location.replace('mail.html?v=87');
    return;
  }
  const requested=params.get('report');
  if(/^\d{4}-\d\d-\d\d$/.test(requested)&&profiles.length){
    const weekURL=c=>'weekly.html?v=79&child='+encodeURIComponent(c.id)+'&week='+requested+'#nextWeek';
    if(profiles.length===1&&!id){location.replace(weekURL(profiles[0]));return}
    $('reportLinks').innerHTML='<h2>選擇孩子查看 '+requested+' 這週的報告</h2><div class="actionRow">'+
      profiles.map(c=>'<a class="secondary" href="'+esc(weekURL(c))+'">'+esc(c.name)+' 的陪練卡</a>').join('')+'</div>';
    show('reportLinks',true);
  }else show('reportLinks',false);
  $('profiles').innerHTML=profiles.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('');
  selected=profiles.find(c=>c.id===id)?.id||profiles[0]?.id;
  adding(!selected);
  if(selected){
    $('profiles').value=selected;
    await load(selected);
  }
}
$('profiles').onchange=()=>load($('profiles').value).catch(e=>announce(problem(e)));
function subjectCard(r,subject){
  const m=subject==='math',data=r.state||{},read=k=>data['buddy1.'+k]||{};
  let stories=0;
  for(let i=0;i<24;i++){
    const q=read('fairEnglish'+(1+Math.floor(i/4))+(i%4?'-'+(i%4+1):''));
    const done=m?[0,1].some(j=>read('summers').steps?.[2*i+j]===4):q.earned||q.step===4;
    if(done)stories++;
  }
  const school='gimmygo.school.'+subject+'.v1';
  const perGrade=Array(6).fill(0);
  for(const [id,u] of Object.entries(data[school]||{})){
    if(/^[1-6][12][1-4]$/.test(id))perGrade[+id[0]-1]+=[1,2,4,8].filter(bit=>bit&u?.mask).length;
  }
  const lessons=perGrade.reduce((a,b)=>a+b),last=data[school+'.last']?.id;
  const gradeNames=['小一','小二','小三','小四','小五','小六'];
  const recent=typeof last==='string'&&/^[1-6][12][1-4]$/.test(last)?
    `<p>最近學習 · ${gradeNames[last[0]-1]}${last[1]==='1'?'上':'下'} 第 ${last[2]} 單元</p>`:'';
  const books=Object.values(data['gimmygo.books.'+subject+'.v1']?.progress||{}).filter(k=>k?.done).length;
  const rows=r.events.filter(x=>readable(x)&&x.subject===subject).sort((a,b)=>a.time-b.time);
  const {exams,pending,notebook}=summarize(rows);
  const due=notebook.filter(n=>dueNow(n)).length;
  const url='../school/progress.html?v=34&child='+r.id+'&subject='+subject;
  return `<article class="subject ${subject}">
    <h3>${m?'數學探險隊':'英文偵探社'}</h3>
    <div class="top"><span>故事課程</span><b>${stories} / 24 堂</b></div><div class="bar"><i style="width:${stories/24*100}%"></i></div>
    <div class="top"><span>學校同步</span><b>${lessons} / 192 堂</b></div><div class="bar"><i style="width:${lessons/192*100}%"></i></div>
    <p>課本練習完成 ${books} 個主題</p>
    ${recent}
    <details class="grades"><summary>查看各年級的學校同步進度</summary>
      ${perGrade.map((n,i)=>`<div class="top"><span>${gradeNames[i]}</span><b>${n} / 32 堂</b></div>`).join('')}</details>
    <div class="top"><span>最近模擬考</span><b>${exams.length?'<strong>'+exams.at(-1).score+'</strong> 分':'尚未交卷'}</b></div>
    ${due?`<div class="links"><a href="${url}&tab=mistakes&view=review">到期複習 ${due} 題 ›</a></div>`:''}
    <div class="links"><a href="${url}">成績趨勢</a><a href="${url}&tab=mistakes">待訂正 ${pending.length} 題</a></div></article>`;
}
let serial=0;
async function load(id){
  selected=id;
  const version=++serial;
  clearInterval(clock);
  $('board').textContent='正在讀取最新進度…';
  const r=await parent('view',{child:id});
  if(version!==serial)return;
  $('board').innerHTML=`<div class="card pairing">
    <img src="../brand/guide.webp" alt=""><div><h2>${esc(r.name)} 的冒險</h2><p>${r.updated?'上次同步 · ':''}${format(r.updated)}</p></div>
    <button class="primary" id="generate">產生配對碼</button></div>
    <div class="card" id="pairingCode" hidden></div>
    <div class="top actionRow"><a class="launch weekLink" href="weekly.html?v=79&child=${r.id}">每週學習報告</a><button id="refresh" class="secondary">更新進度</button><small>${r.devices.length?'已配對 '+r.devices.length+' 台裝置':'在孩子的裝置打開家庭中心，選「我是孩子」。'}</small></div>
    <div class="cards">${subjectCard(r,'english')}${subjectCard(r,'math')}</div>
    <details class="card devices"><summary>管理裝置與檔案（${r.devices.length}）</summary>
      <ul>${r.devices.map((d,i)=>`<li><div>裝置 ${i+1} · ${esc(d.id.slice(0,6))}<br><small>配對於 ${format(d.created)}<br>到期於 ${format(d.expires)}</small></div>
      <button class="secondary" id="forget${i}">解除配對</button></li>`).join('')}</ul>
      <p>解除後，該裝置再次連線時會登出。刪除檔案將一併刪除此孩子的雲端進度、成績與錯題。</p>
      <button class="text danger" id="remove">刪除這位孩子的雲端檔案</button></details>`;
  for(const subject of ['english','math']){
    const area=$('board').querySelector('.subject.'+subject);
    journal(area,memoryRows(r.state?.[memoryKey(subject)]),{child:r.id,subject});
  }
  bind('generate',()=>makeCode(id));bind('refresh',()=>load(id));
  r.devices.forEach((d,i)=>bind('forget'+i,async()=>{
    if(!confirm('解除這台裝置的配對？雲端進度會保留。'))return;
    await parent('revoke',{child:id,device:d.id});await load(id);
  }));
  bind('remove',async()=>{
    if(prompt('如要永久刪除這位孩子的雲端紀錄，請輸入暱稱「'+r.name+'」。')!==r.name)return;
    await parent('delete',{child:id});await dashboard();
  });
}
async function makeCode(id){
  const block=$('pairingCode');
  const {code,expires}=await parent('code',{child:id});
  if(id!==selected||!block?.isConnected)return;
  block.innerHTML=`<h2>在孩子的裝置選「我是孩子」</h2><strong class="code">${code.match(/.{4}/g).join(' ')}</strong>
    <p>請孩子輸入這組一次性配對碼。只交給自己的孩子，每台裝置使用一組。再產生一組會使舊碼失效。</p>
    <div class="actionRow"><button class="secondary" id="copyCode">複製配對碼</button><button class="text" id="cancelCode">取消配對碼</button><b id="clock"></b></div>
    <button id="here" class="text">只有一台裝置？登出家長並在這裡試玩</button>`;
  show('pairingCode',true);
  bind('copyCode',async()=>{await navigator.clipboard.writeText(code);$('copyCode').textContent='已複製'});
  bind('cancelCode',async()=>{await parent('cancel',{child:id});await load(id)});
  bind('here',async()=>{
    if(!confirm('接下來會登出家長帳號，再確認是否將這台裝置配對給孩子。'))return;
    const {error}=await (await auth()).signOut({scope:'local'});
    if(error)throw error;
    clearInterval(clock);
    user=null;show('parent',false);show('welcome',true);
    $('board').replaceChildren();$('reportLinks').replaceChildren();$('who').textContent='';$('email').value='';
    $('profiles').replaceChildren();$('code').value=code;role(true);
    $('pair').requestSubmit();
  });
  clearInterval(clock);
  function tick(){
    const remaining=Math.ceil((Date.parse(expires)-Date.now())/1000);
    if(remaining<=0){block.textContent='配對碼已到期，請重新產生。';clearInterval(clock);return}
    $('clock').textContent='剩下 '+Math.floor(remaining/60)+' 分 '+remaining%60+' 秒';
  }
  clock=setInterval(tick,1000);tick();
  block.scrollIntoView({behavior:'smooth',block:'nearest'});
}
bind('pair',async()=>{
  const code=$('code').value.toUpperCase().replace(/[\s-]/g,'');
  if(!/^[0-9A-F]{12}$/.test(code))return announce('請輸入完整的 12 碼配對碼。');
  pending=await rpc('device','pair',{code});
  $('code').value='';
  $('approval').innerHTML=`<h2>是「${esc(pending.name)}」的裝置嗎？</h2>
    <p>確認後，這台裝置的學習會同步到家長帳號。未來 90 天可直接進入，請使用自己的裝置。</p>
    <label class="check"><input type="checkbox" id="import">我和家長確認過，要把這個瀏覽器的訪客進度、學習腳印、成績與錯題一起匯入。</label>
    <p>共用裝置請勿勾選。原有訪客紀錄會留在本機。</p>
    <button class="primary" id="confirmPair">是，連接裝置</button><button class="text" id="cancelPair">不是我的暱稱，取消</button>`;
  role(true);
  bind('confirmPair',async()=>{
    if((await (await auth()).getSession()).data.session){
      const {error}=await (await auth()).signOut({scope:'local'});
      if(error)throw error;
    }
    await connect(pending,$('import').checked);
    location.replace('./?v=34');
  });
  bind('cancelPair',async()=>{
    await rpc('device','leave',{token:pending.token});pending=null;role(true);
  });
});
async function kid(){
  sessionStorage.removeItem('gimmygo.parent.v1');
  const d=store.device;
  show('welcome',false);show('child',true);
  $('child').innerHTML=`<div class="card pairing"><img src="../brand/guide.webp" alt=""><div>
    <small>已配對 · 裝置 ${esc(d.device.slice(0,6))}</small><h2 class="profileName">${esc(d.name)} 的冒險</h2>
    <p id="syncStatus" role="status">正在讀取雲端進度…</p></div></div>
    <div class="card"><h2>準備好繼續冒險了嗎？</h2>
    <div class="actionRow"><a class="launch" id="resume" hidden>接著上次學</a><a class="secondary" href="../?v=34">前往冒險島</a>
    <button class="secondary" id="syncNow">立即同步</button></div>
    <p>換裝置前，先確認這裡顯示「已同步」。請家長在手機登入自己的家庭中心，就能看到最新進度。</p>
    <div class="actionRow"><a class="secondary weekLink" href="weekly.html?v=79">每週學習報告</a><a class="text" href="../school/progress.html?v=34">我的成績和錯題</a>
    <button class="text danger" id="leave">解除配對，回到登入頁</button></div></div>`;
  const update=()=>{
    const path=resumePath(collect(store.space)['gimmygo.resume.v1']?.path);
    if(path){$('resume').href='../'+path;show('resume',true)}
  };
  window.addEventListener('gimmy-restored',update);
  await store.ready;
  bind('syncNow',async()=>{await store.sync();update()});
  bind('leave',async()=>{
    if(!confirm('解除配對後，這台裝置會回到訪客模式。雲端檔案會保留。'))return;
    if(!await store.sync())return;
    await disconnect();location.replace('./?v=34');
  });
  update();
}
async function start(){
  if(store.device)return kid();
  if(params.has('expired'))announce('這台裝置的配對已到期或已解除，請家長提供新的配對碼。');
  if(params.has('pair')){role(true);return}
  const client=await auth();
  user=(await client.getSession()).data.session?.user;
  if(user)await dashboard(params.get('child'));
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&user&&selected&&$('create').hidden&&$('pairingCode')?.hidden&&!document.querySelector('details.devices[open]'))
    load(selected).catch(e=>announce(problem(e)));
});
start().catch(e=>announce(problem(e)));
