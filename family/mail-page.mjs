import {auth,project} from './api.mjs?v=26';

const $=id=>document.getElementById(id);
const show=(id,yes=true)=>$(id).hidden=!yes;
const token=new URLSearchParams(location.hash.slice(1)).get('stop');
const demo=new URLSearchParams(location.search).get('demo')==='1';
const reasons={
  unavailable:'寄信服務暫時無法使用，請稍後再試。',
  provider:'郵件服務尚未確認收件，請先查看信箱和垃圾郵件，稍後再試。',
  slow:'請間隔至少 1 分鐘。每天最多寄 4 次驗證碼、試寄 3 次週報。',
  no_profile:'請先到家庭中心建立孩子檔案，再回來訂閱。',
  verify_first:'請先完成信箱驗證。',
  expired:'驗證碼已失效，請重新寄送。',
  incorrect:'驗證碼不正確，請輸入最新一封信的 6 位數字。',
  login:'請重新登入家長帳號。',
  active:'已經訂閱，請重新整理。',
  bad_request:'這個連結無效，請改由家庭中心管理訂閱。'
};
let busy=false,account,ready;
function message(text,ok=false){
  $('message').textContent=text;
  $('message').dataset.ok=String(ok);
  if(text)$('message').scrollIntoView({block:'nearest'});
}
function failed(e){
  const reason=e?.message;
  if(reason==='login'){
    show('guest');show('settings');
    for(const id of ['request','verify','accountInfo','active','privacy','offline'])show(id,false);
  }
  if(reason==='expired')update({active:false,pending:false,ready});
  if(!reasons[reason]||['unavailable','active','verify_first'].includes(reason))show('reload');
  message(reasons[reason]||'連線未成功，請檢查網路並重新整理。');
}
async function call(action,props={}){
  const headers={'Content-Type':'application/json'};
  if(action!=='unsubscribe'){
    const {data:{session}}=await (await auth()).getSession();
    if(!session||session.user.id!==account)throw Error('login');
    headers.Authorization='Bearer '+session.access_token;
  }
  const response=await fetch(project+'/functions/v1/weekly-mail',{
    method:'POST',headers,body:JSON.stringify({action,...props}),
    cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000)
  });
  const result=await response.json();
  if(!response.ok||result.error)throw Error(result.error||'unavailable');
  return result;
}
function bind(id,fn){
  const el=$(id);
  el[el.tagName==='FORM'?'onsubmit':'onclick']=async e=>{
    e.preventDefault();
    if(busy)return;
    busy=true;
    document.querySelectorAll('button').forEach(b=>b.disabled=true);
    message('處理中…');
    try{await fn()}catch(err){failed(err)}
    finally{busy=false;document.querySelectorAll('button').forEach(b=>b.disabled=false)}
  };
}
function update(status){
  const {active,pending,latest,acceptedAt}=status;
  ready=status.ready;
  show('accountInfo');show('privacy');show('offline',!ready);
  show('active',active);show('test',ready&&active);show('verify',!active&&pending);
  show('request',ready&&!active);show('reload',!ready);
  $('state').textContent=active?'已訂閱':pending?'待驗證':'尚未訂閱';
  $('state').dataset.active=String(active);
  $('request').className=pending?'text':'primary';
  $('request').textContent=pending?'重新寄送驗證碼':'寄送驗證碼';
  $('latest').textContent=latest==='accepted'?'上次交給郵件服務的時間為 '+new Date(acceptedAt).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'})+'（台灣時間）。':
    latest==='failed'?'上次寄送未成功，請嘗試試寄或聯絡網站管理員。':
    latest==='queued'||latest==='sending'?'本週的報告正在寄送中。':'將從下一個週日晚上 8 點開始寄送。';
}
bind('request',async()=>{
  await call('request');
  update({ready,active:false,pending:true});
  $('otp').value='';$('otp').focus();
  message('請到家長信箱查收驗證碼，也可以看看垃圾郵件匣。',true);
});
bind('verify',async()=>{
  const status=await call('verify',{code:$('otp').value.trim()});
  $('otp').value='';
  update(status);
  message('訂閱成功！現在可以先試寄一封，看看本週的成果。',true);
});
bind('test',async()=>{
  await call('test');
  message('測試週報已交給郵件服務，請稍後查看收件匣和垃圾郵件匣。',true);
});
bind('stop',async()=>{
  if(!confirm('確認取消這個家庭的週報訂閱？學習紀錄會保留。'))return message('');
  update(await call('stop'));
  message('已取消週報訂閱。',true);
});
bind('unsubscribe',async()=>{
  await call('unsubscribe',{key:token});
  show('unsubscribe',false);
  history.replaceState(null,'',location.pathname+location.search);
  $('cancelInfo').textContent='此連結對應的訂閱已停用或先前已經取消。';
  message('');
});
$('reload').onclick=()=>location.reload();
async function start(){
  if(token!==null){show('cancel');message('');return}
  if(demo){
    const [{weeklyEmail},{sampleWeek}]=await Promise.all([import('./mail.mjs?v=27'),import('./sample-week.mjs?v=26')]);
    const sample=sampleWeek(),frame=$('letter');
    const resize=()=>{if(frame.contentDocument?.body)frame.style.height=Math.ceil(frame.contentDocument.body.getBoundingClientRect().height)+'px'};
    frame.onload=()=>{resize();new ResizeObserver(resize).observe(frame.contentDocument.body)};
    frame.srcdoc=weeklyEmail({children:[sample],now:sample.now-3*3600000,demo:true}).html;
    show('sample');message('');return;
  }
  show('settings');show('preview');
  const {data:{session}}=await (await auth()).getSession();
  if(!session){show('guest');message('');return}
  account=session.user.id;
  $('address').textContent=session.user.email;
  update(await call('status'));
  message('');
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
start().catch(failed);
