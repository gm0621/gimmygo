import {auth,project,parent} from './api.mjs?v=26';

const $=id=>document.getElementById(id);
const show=(id,yes=true)=>$(id).hidden=!yes;
window.addEventListener('hashchange',()=>{if(/^#(pause|results|practice|stepResults|stop)=/.test(location.hash))location.reload()});
const fragment=new URLSearchParams(location.hash.slice(1));
const pause=fragment.has('pause'),stopResults=fragment.has('results');
const stopPractice=fragment.has('practice'),stopStep=fragment.has('stepResults');
const token=fragment.get(stopStep?'stepResults':stopPractice?'practice':stopResults?'results':pause?'pause':'stop');
if(token!==null)history.replaceState(null,'',location.pathname+location.search);
const demo=new URLSearchParams(location.search).get('demo');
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
let busy=false,account,ready,profiles=[];
function message(text,ok=false){
  $('message').textContent=text;
  $('message').dataset.ok=String(ok);
  if(text)$('message').scrollIntoView({block:'nearest'});
}
function failed(e){
  const reason=e?.message;
  if(reason==='login'){
    show('guest');show('settings');
    for(const id of ['request','verify','accountInfo','active','privacy','offline','familyInfo'])show(id,false);
  }
  if(reason==='expired')update({active:false,pending:false,ready});
  if(!reasons[reason]||['unavailable','active','verify_first'].includes(reason))show('reload');
  message(reasons[reason]||'連線未成功，請檢查網路並重新整理。');
}
async function call(action,props={}){
  const headers={'Content-Type':'application/json'};
  if(!['unsubscribe','pause_reminders','pause_results','pause_practice_results','pause_step_results'].includes(action)){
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
function nextSunday(now){
  const day=new Date(now+8*3600000);
  day.setUTCDate(day.getUTCDate()+(7-day.getUTCDay())%7);
  day.setUTCHours(20,0,0,0);
  if(day.getTime()<=now+8*3600000)day.setUTCDate(day.getUTCDate()+7);
  return (day.getUTCMonth()+1)+'/'+day.getUTCDate();
}
function update(status){
  const {active,pending,latest,acceptedAt}=status;
  ready=status.ready;
  show('accountInfo');show('privacy');show('offline',!ready);
  const hasKids=profiles.length>0;
  show('familyInfo');show('steps',!active&&!pending);
  $('names').textContent=hasKids?'週報包含 '+profiles.map(p=>p.name).join('、'):'還沒有孩子檔案';
  $('syncHint').textContent=!hasKids?'請先新增孩子，再回來訂閱。沒有孩子檔案時會暫停寄送。':
    profiles.some(p=>!p.updated)?'有孩子尚無同步紀錄。請在家庭中心產生配對碼，再由孩子完成一堂課並同步。':'只統計週日晚上 8 點前已同步的進度。換裝置時，請先確認孩子的配對暱稱。';
  for(const [prefix,label,value] of [
    ['reminder','複習提醒',status.reminders],
    ['result','複習成果通知',status.results],
    ['practice','加強練習成果通知',status.practiceResults],
    ['stepResult','學習腳印成果通知',status.stepResults]
  ]){
    const enabled=value===true,id=prefix+'Switch';
    $(prefix+'State').textContent=enabled?'已開啟':'未開啟';
    $(id).textContent=(enabled?'關閉':'開啟')+label;
    $(id).setAttribute('aria-pressed',String(enabled));
    $(id).className=enabled?'secondary':'primary';
    show(id,enabled||ready);
  }
  show('demoSwitch',!active);
  show('demoWeeklyResult',!active);
  show('demoPersonal',!active);
  show('demoCompare',!active);
  show('demoReplay',!active);
  show('demoGames',!active);
  show('demoOutcome',!active);
  show('demoCoached',!active);
  show('demoRetention',!active);
  show('demoRecall',!active);
  show('demoSteps',!active);
  show('demoPractice',!active);
  show('demoResults',!active);
  show('active',active);show('test',ready&&active&&hasKids);show('verify',hasKids&&!active&&pending);
  if(active&&location.hash==='#practice-notice')$('practice-notice').scrollIntoView({block:'start'});
  $('nextSend').textContent=active&&ready&&hasKids?'下次預計於 '+nextSunday(Date.now())+'（日）晚上 8 點開始寄送，台灣時間。':'';
  show('request',hasKids&&ready&&!active);show('reload',!ready);
  $('state').textContent=active?'已訂閱':pending?'待驗證':'尚未訂閱';
  $('state').dataset.active=String(active);
  $('request').className=pending?'text':'primary';
  $('request').textContent=pending?'重新寄送驗證碼':'寄送驗證碼';
  $('latest').textContent=latest==='accepted'?'上次交給郵件服務的時間為 '+new Date(acceptedAt).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'})+'（台灣時間）。':
    latest==='failed'?'上次寄送未成功，請嘗試試寄或聯絡網站管理員。':
    latest==='queued'||latest==='sending'?'本週的報告正在寄送中。':'';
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
bind('reminderSwitch',async()=>{
  const enabled=$('reminderSwitch').getAttribute('aria-pressed')!=='true';
  const result=await call('set_reminders',{enabled});
  update(result);
  message(result.reminders?'已開啟！有新到期的題目時，傍晚 6 點起會寄一封提醒信。':'已關閉到期複習提醒。週日學習報告照常寄送。',true);
});
bind('resultSwitch',async()=>{
  const enabled=$('resultSwitch').getAttribute('aria-pressed')!=='true';
  const result=await call('set_results',{enabled});
  update(result);
  message(result.results?'已開啟！下次孩子完成到期複習並同步後，您就會收到成果信。':'已關閉複習成果通知。週報與到期提醒的設定不變。',true);
});
bind('practiceSwitch',async()=>{
  const enabled=$('practiceSwitch').getAttribute('aria-pressed')!=='true';
  const result=await call('set_practice_results',{enabled});
  update(result);
  message(result.practiceResults?'已開啟！孩子完成加強練習或小遊戲後的 3 題挑戰並同步，就會自動寄出成果信。':'已關閉加強練習成果通知。其他訂閱維持原設定。',true);
});
bind('stepResultSwitch',async()=>{
  const enabled=$('stepResultSwitch').getAttribute('aria-pressed')!=='true';
  const result=await call('set_step_results',{enabled});
  update(result);
  message(result.stepResults?'已開啟！下次孩子完成學習腳印練習並同步後，您就會收到成果信。':'已關閉學習腳印成果通知。其他訂閱維持原設定。',true);
});
bind('stop',async()=>{
  if(!confirm('確認取消這個家庭的週報與所有學習通知？學習紀錄會保留。'))return message('');
  update(await call('stop'));
  message('已取消週報訂閱。',true);
});
bind('unsubscribe',async()=>{
  await call(stopStep?'pause_step_results':stopPractice?'pause_practice_results':stopResults?'pause_results':pause?'pause_reminders':'unsubscribe',{key:token});
  show('unsubscribe',false);
  history.replaceState(null,'',location.pathname+location.search);
  $('cancelInfo').textContent=stopStep?'學習腳印成果通知已關閉或連結已失效。其他訂閱維持原設定。':stopPractice?'加強練習成果通知已關閉或連結已失效。其他訂閱維持原設定。':stopResults?'複習成果通知已關閉或連結已失效。週報與到期提醒的設定不變。':pause?'這封信的提醒設定已關閉或先前已經失效。週報設定不變。':'此連結對應的訂閱已停用或先前已經取消。';
  message('');
});
$('reload').onclick=()=>location.reload();
async function start(){
  if(token!==null){
    if(stopStep){
      $('cancel').querySelector('h2').textContent='關閉學習腳印成果通知';
      $('cancelInfo').textContent='確認後停止寄送學習腳印成果信。其他訂閱和孩子的練習紀錄都會保留。';
      $('unsubscribe').textContent='確認關閉學習腳印成果通知';
    }else if(stopPractice){
      $('cancel').querySelector('h2').textContent='關閉加強練習成果通知';
      $('cancelInfo').textContent='確認後停止寄送加強練習成果，先前信中的「繼續加強練習」連結也會失效。週報、到期提醒、複習成果信和練習進度都會保留。';
      $('unsubscribe').textContent='確認關閉加強練習成果通知';
    }else if(stopResults){
      $('cancel').querySelector('h2').textContent='關閉複習成果通知';
      $('cancelInfo').textContent='確認後停止寄送孩子的複習成果，舊的加強練習連結也將失效。週報、到期提醒與學習紀錄都會保留。';
      $('unsubscribe').textContent='確認關閉複習成果通知';
    }else if(pause){
      $('cancel').querySelector('h2').textContent='關閉到期複習提醒';
      $('cancelInfo').textContent='週日學習報告會繼續寄送。已寄出的複習連結將失效，學習紀錄會保留。';
      $('unsubscribe').textContent='確認關閉複習提醒';
    }
    show('cancel');message('');return;
  }
  show('demoSwitch',demo!=='weeklySwitch');
  show('demoWeeklyResult',demo!=='weeklyResult');
  show('demoPersonal',demo!=='personal');
  show('demoCompare',demo!=='compare');
  show('demoReplay',demo!=='replay');
  show('demoGames',demo!=='games');
  show('demoOutcome',demo!=='play');
  show('demoCoached',demo!=='coached'&&demo!=='adaptive'&&demo!=='basics');
  show('demoRetention',demo!=='retention');
  show('demoRecall',demo!=='recall');
  show('demoSteps',demo!=='steps');
  show('demoPractice',demo!=='practice');
  show('demoReview',demo!=='results'&&demo!=='practice');
  show('demoResults',demo!=='results');
  const coachDemo=['coached','adaptive','basics','outcome','play','games','replay','compare','personal','weeklyResult','weeklySwitch'].includes(demo);
  if(coachDemo||['1','results','practice','steps','recall','retention'].includes(demo)){
    const frame=$('letter');
    const resize=()=>{if(frame.contentDocument?.body)frame.style.height=Math.ceil(frame.contentDocument.body.getBoundingClientRect().height)+'px'};
    frame.onload=()=>{
      const body=frame.contentDocument?.body;
      if(!body)return;
      resize();new ResizeObserver(resize).observe(body);
      // Keep the mail preview sandboxed. Open only the local fictional
      // exercise in the parent so the child can interact with it.
      if(demo==='steps')body.querySelectorAll('a').forEach(link=>{
        link.addEventListener('click',e=>{
          e.preventDefault();
          if(new URL(link.href).searchParams.get('demo')==='continue')location.assign('steps.html?v=81&demo=continue');
        });
      });
      if(demo==='1')body.querySelectorAll('a').forEach(link=>{
        link.addEventListener('click',e=>{
          e.preventDefault();
          const href=new URL(link.href);
          if(href.pathname.endsWith('/steps.html'))location.assign('steps.html?v=79&demo='+(href.searchParams.get('demo')==='english'?'english':'1'));
          if(href.pathname.endsWith('/review.html')&&href.searchParams.get('receipt')==='weekly')
            location.assign('review.html?v=97&mode=boost&demo=1&receipt=weekly&slot=1');
        });
      });
      if(demo==='results'||demo==='practice'||demo==='recall'||demo==='retention'||coachDemo)body.querySelectorAll('a').forEach(link=>{
        link.addEventListener('click',e=>{
          e.preventDefault();
          const preview=new URL(link.href);
          if(preview.pathname.endsWith('/review.html'))location.assign('review.html'+preview.search);
        });
      });
    };
    if(coachDemo){
      $('sampleTitle').textContent=demo==='personal'?'吉米果為你選的遊戲':demo==='compare'?'換遊戲後的進步':demo==='replay'?'換個遊戲再挑戰':demo==='games'?'互動小遊戲成果':(demo==='outcome'||demo==='play')?'基礎引導教學成果':'學習腳印加強練習成果';
      $('sampleInfo').textContent='看看小橘子練了幾回、哪種教法比較有幫助。按「繼續加強練習」試答英文，不會寄信或寫入家庭紀錄。';
      show('tryFeedback',false);
      frame.title=$('sampleTitle').textContent;
      const samples=await import('./coach-sample.mjs?v=97');
      if(demo==='weeklyResult'){
        frame.title=$('sampleTitle').textContent='週報推薦遊戲成果信';
        $('sampleInfo').textContent='小橘子從週報完成兩款遊戲。看看英文進步幾題，再點「繼續加強練習」，換個遊戲練等值分數。試玩不寄信，也不會改動家庭紀錄。';
      }
      if(demo==='weeklySwitch'){
        frame.title=$('sampleTitle').textContent='週報遊戲成果 · 換個玩法再挑戰';
        $('sampleInfo').textContent='點英文的「繼續加強練習」，幫 Lily 配對名牌。或選數學，切開果凍重練用過提示的分數題。試玩只用小橘子的虛構紀錄。';
      }
      if(demo==='adaptive')$('sampleInfo').textContent='選數學，試試圖卡和二選一暖身。選英文，從上次用過提示的例句開始。試玩不會寄信或更動家庭紀錄。';
      if(demo==='basics')$('sampleInfo').textContent='看看吉米果怎麼找出卡點。點信裡的「繼續加強練習」，試試數學的數格子或英文的找人名。試玩不會寄信或改動家庭紀錄。';
      if(demo==='outcome')$('sampleInfo').textContent='小橘子這回能自己做完 3 題數學，英文還有 1 題需要提示。點信裡的「繼續加強練習」試玩英文，不會寄出後續通知或改動家庭紀錄。';
      if(demo==='play')$('sampleInfo').textContent='按「繼續加強練習」玩數學的果凍切切樂，或當英文小郵差。集滿 3 顆星後換題驗收。試玩不會寄信或改動家庭紀錄。';
      if(demo==='games')$('sampleInfo').textContent='小橘子玩完兩個遊戲，數學 3 題都自己答對，英文還有 1 題用了提示。按「繼續加強練習」試玩名牌偵探。試玩不寄信，也不影響家庭紀錄。';
      if(demo==='replay')$('sampleInfo').textContent='點信裡的「繼續加強練習」。數學先跟吉米果裝巧克力，英文自己動手配名牌。試玩不寄信，也不影響家庭紀錄。';
      if(demo==='compare')$('sampleInfo').textContent='小橘子這次完成 4 回，加上之前共練了 8 回。看看哪款遊戲後能自己答對更多題，還可以按「繼續加強練習」試玩英文。範例不寄信，也不影響家庭紀錄。';
      if(demo==='personal')$('sampleInfo').textContent='小橘子學分數和英文時，適合的遊戲不一樣。按「繼續加強練習」，看看吉米果如何依照提示和錯題調整難度。試玩不影響家庭紀錄。';
      const report={personal:samples.samplePersonalReport,compare:samples.sampleComparisonReport,replay:samples.sampleReplayReport,games:samples.sampleGameResult,play:samples.sampleGameReport,
        outcome:samples.sampleOutcomeReport,basics:samples.sampleBasicsReport,adaptive:samples.sampleAdaptiveReport,
        coached:samples.sampleCoachReport,weeklyResult:samples.sampleWeeklyResult,weeklySwitch:samples.sampleWeeklySwitch};
      frame.srcdoc=report[demo]().html;
    }else if(demo==='retention'){
      const trial=new URLSearchParams(location.search).get('trial');
      $('sampleTitle').textContent='學習腳印複習成果';
      $('sampleInfo').textContent=/^[01]{2}$/.test(trial)?
        '這是剛才兩題的試玩結果，不會真的寄信。':'按「立即加強練習」，跟吉米果看圖解開小橘子上次的分數題。試玩不會寫入家庭紀錄。';
      show('tryFeedback',false);
      frame.title=$('sampleTitle').textContent;
      frame.srcdoc=(await import('./recall-sample.mjs?v=89')).sampleReceipt(Date.now(),trial).html;
    }else if(demo==='recall'){
      $('sampleTitle').textContent='學習腳印到期提醒';
      $('sampleInfo').textContent='按「立即複習」試玩兩題。這是虛構的學習紀錄，不會寄信。';
      show('tryFeedback',false);
      frame.title=$('sampleTitle').textContent;
      frame.srcdoc=(await import('./recall-sample.mjs?v=89')).sampleReminder().html;
    }else if(demo==='steps'){
      $('sampleTitle').textContent='學習腳印成果通知';
      $('sampleInfo').textContent='看看怎麼比較教法、陪孩子練下一題。按「繼續練習」試玩，使用虛構紀錄，不會寄信。';
      show('tryFeedback',false);
      frame.title=$('sampleTitle').textContent;
      frame.srcdoc=(await import('./step-sample.mjs?v=82')).sampleSteps().html;
    }else if(demo==='results'||demo==='practice'){
      const practice=demo==='practice';
      $('sampleTitle').textContent=practice?'加強練習成果信':'複習成果通知範例';
      $('sampleInfo').textContent='使用虛構的學習紀錄，不會寄信。';
      show('tryFeedback',false);
      frame.title=$('sampleTitle').textContent;
      frame.srcdoc=practice?(await import('./practice-sample.mjs?v=40')).sampleGuidedEmail().html:
        (await import('./result-sample.mjs?v=40')).sampleResultEmail().html;
    }else{
      const [{weeklyEmail},{gameWeek}]=await Promise.all([import('./mail.mjs?v=97'),import('./sample-week.mjs?v=97')]);
      const sample=await gameWeek();
      $('sampleInfo').textContent='看看小橘子這週玩了哪 4 款遊戲、答題有什麼變化，以及下週要怎麼練。使用虛構紀錄，不會寄信。';
      frame.srcdoc=weeklyEmail({children:[sample],now:sample.now-3*3600000,demo:true,demoActions:true}).html;
    }
    show('sample');message('');return;
  }
  show('settings');show('preview');
  const {data:{session}}=await (await auth()).getSession();
  if(!session){show('guest');message('');return}
  account=session.user.id;
  $('address').textContent=session.user.email;
  const [status,list]=await Promise.all([call('status'),parent('list')]);
  profiles=list;
  update(status);
  message('');
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
start().catch(failed);
