// No state changes on GET, image loads, prefetch or hidden prerender.
const $=id=>document.getElementById(id);
const match=/^#([0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12})\.(mastered|support|retry)$/.exec(location.hash);
if(location.hash)history.replaceState(null,'',location.pathname+location.search);
window.addEventListener('hashchange',()=>{if(location.hash)location.reload()});
const labels={mastered:'已經會了',support:'需要提示',retry:'還不太懂'};
const buttons=[...document.querySelectorAll('[data-value]')];
let busy=false,done=false,level=match?.[2],saved,timer;
function message(title,note){
  $('title').textContent=title;
  $('note').textContent=note;
}
function expired(){
  $('edit').hidden=$('again').hidden=true;
  message('無法使用這個連結','連結可能已過期或不完整。請從原本的週報重新點選，或到家庭中心查看。');
}
async function record(choice){
  if(!match||busy||!Object.hasOwn(labels,choice))return;
  busy=true;done=true;level=choice;
  $('again').hidden=true;
  for(const b of buttons)b.disabled=true;
  message(`正在儲存「${labels[level]}」`,'請稍候，看到已儲存就可以關閉此頁。');
  try{
    const response=await fetch('https://eahzxmrtifkamcgeavpf.supabase.co/functions/v1/weekly-mail',{
      method:'POST',cache:'no-store',referrerPolicy:'no-referrer',credentials:'omit',
      headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(16000),
      body:JSON.stringify({action:'feedback',key:match[1],level})
    });
    if(response.status===410||response.status===400)return expired();
    if(!response.ok)throw Error('offline');
    const result=await response.json();
    if(!result.saved)throw Error('unconfirmed');
    saved=level;
    if(result.sample){
      $('tag').textContent='家長陪學回饋 · 試寄體驗';
      $('more').href='weekly.html?v=29&demo=1#nextWeek';
      $('more').textContent='試玩下週練習預覽 ›';
    }
    message(`已儲存「${labels[saved]}」`,(result.sample?'這次只儲存在範例單元。':'下週會一起參考這個單元的回饋和孩子的作答。')+'\n可以關閉此頁，回信裡填下一個單元。');
    $('edit').hidden=false;
    for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.value===saved));
  }catch{
    message('還沒確認儲存成功',`請確認網路連線，再送出「${labels[level]}」。重試不會多算一筆。`);
    $('again').hidden=false;
  }finally{
    busy=false;
    for(const b of buttons)b.disabled=false;
  }
}
for(const b of buttons)b.onclick=()=>record(b.dataset.value);
$('again').onclick=()=>record(level);
function foreground(){
  return document.visibilityState==='visible'&&!document.prerendering&&document.hasFocus();
}
function schedule(){
  clearTimeout(timer);
  if(!done&&foreground())timer=setTimeout(()=>{if(!done&&foreground())record(level)},550);
}
if(!match||window.top!==window.self)expired();
else{
  message('準備儲存陪學回饋','請在瀏覽器開啟此頁並稍候。');
  for(const name of ['visibilitychange','prerenderingchange'])document.addEventListener(name,schedule);
  for(const name of ['focus','blur','pageshow'])window.addEventListener(name,schedule);
  schedule();
  // Some embedded mail browsers never report focus. Offer a manual fallback.
  setTimeout(()=>{
    if(done||foreground())return;
    message('等待瀏覽器開啟','若沒有自動儲存，請按下方按鈕。');
    $('again').textContent='送出「'+labels[level]+'」';
    $('again').hidden=false;
  },3000);
}
