const $=id=>document.getElementById(id);
const show=(id,yes=true)=>$(id).hidden=!yes;
const say=(id,text)=>$(id).textContent=text;
// Some mail clients reuse the current tab for a sibling's link. A change
// to the fragment alone leaves this document and its old key alive.
window.addEventListener('hashchange',()=>{if(location.hash)location.reload()});
const key=location.hash.slice(1);
if(location.hash)history.replaceState(null,'',location.pathname+location.search);
const demo=!key&&new URLSearchParams(location.search).get('demo')==='1';
const endpoint='https://eahzxmrtifkamcgeavpf.supabase.co/functions/v1/weekly-mail';
let local,answered=0,right=0;

async function preview(){
  const [{buildSheets},{recallDemo},{reviewDate,taiwanDay}]=await Promise.all([
    import('../school/review-sheets.mjs?v=35'),import('../school/review-sample.mjs?v=34'),import('../school/retention.mjs?v=34')
  ]);
  const now=Date.now();
  const [{targets}]=buildSheets({children:[{events:recallDemo(now)}],now});
  return input=>{
    if(!targets.length)return {sample:true,done:true};
    const {id,title,stage,subject,question}=targets[0];
    if(input.action==='review_open')return {qid:id,title,stage,subject,...question,sample:true,remaining:targets.length};
    targets.shift();
    return {...question,sample:true,saved:true,next:reviewDate(taiwanDay(Date.now())+7)};
  };
}
async function request(input){
  if(demo){
    local??=await preview();
    return local(input);
  }
  const response=await fetch(endpoint,{
    method:'POST',body:JSON.stringify({...input,key}),headers:{'Content-Type':'application/json'},
    credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000)
  });
  if(!response.ok)throw Error(String(response.status));
  return response.json();
}
function button(label,fn){
  say('go',label);
  $('go').onclick=()=>{show('go',false);fn()};
  show('go');
}
function message(title,note){
  for(const id of ['quiz','go','result','again'])show(id,false);
  say('step','吉米果 · 記憶挑戰');
  say('topic',title);
  say('status',note);
  $('topic').focus();
}
function problem(err,retry){
  if(err.message==='409'){
    message('這題已經更新囉','這次沒有重複計分，繼續看看還有哪些題目。');
    button('繼續複習 ›',openSheet);
  }else if(['410','400'].includes(err.message)){
    message('這個連結已失效','請用最新的提醒信，或在孩子已配對的裝置打開「錯題本 → 到期複習」。');
    say('note','連結依寄出日期保留 7 天，關閉提醒後也會失效。');
  }else{
    say('status','還沒收到確認。請檢查網路，按下重試就能接著做。');
    button('再試一次',retry);
  }
}
async function submit(q,input){
  say('status','正在確認答案…');
  try{
    const result=await request(input);
    if(!result.saved)throw Error('retry');
    const ok=result.correct===input.choice;
    answered++;if(ok)right++;
    const buttons=$('answers').children;
    buttons[result.correct].className='right';
    buttons[result.correct].firstChild.textContent='✓';
    if(!ok){
      buttons[input.choice].className='wrong';
      buttons[input.choice].firstChild.textContent='✕';
    }
    $('result').dataset.right=String(ok);
    say('outcome',ok?'答對了！':'再想一想，答案是 '+q.choices[result.correct]);
    say('reason',result.reason);
    say('later',ok?(result.next?result.next+' 再試一次，看看還記不記得！':'連續兩次複習都答對，這個觀念過關！'):
      (q.sample?'正式練習時，這題會回到錯題本。':'已回到「待訂正」。請在配對裝置開啟錯題本，練 3 題類似題。'));
    say('status','');show('result');
    button(q.remaining>1?'下一題 ›':'看成果 ›',openSheet);
    $('result').focus({preventScroll:true});
    $('go').scrollIntoView({block:'nearest'});
  }catch(err){problem(err,()=>submit(q,input))}
}
async function openSheet(){
  window.speechSynthesis?.cancel();
  message('正在找今天的題目…','');
  try{
    const q=await request({action:'review_open'});
    say('note',q.sample?'小橘子的試玩題組 · 不會寫入家庭紀錄':'僅限這封信的到期題目，作答會自動儲存並納入週報。請勿轉寄。');
    if(q.done){
      message('這封信的複習完成了！',answered?
        '這次完成 '+answered+' 題，答對 '+right+' 題。'+(answered>right?'選一題再說說看，你會怎麼算或怎麼判斷？':'試著把解題方法教給家人吧！'):
        '目前沒有需要再答的題目，已完成的題目會自動略過。');
      show('again',q.sample);
      return;
    }
    say('step',(q.subject==='math'?'數學':'英文')+' · 第 '+(q.stage+1)+' 次複習 · 還有 '+q.remaining+' 題');
    say('topic',q.title);
    say('ask',q.prompt);
    show('speak',!!q.voice&&!!window.speechSynthesis&&!!window.SpeechSynthesisUtterance);
    $('speak').onclick=()=>{
      speechSynthesis.cancel();
      const line=new SpeechSynthesisUtterance(q.voice);
      line.lang='en-US';line.rate=.82;
      speechSynthesis.speak(line);
    };
    $('answers').replaceChildren(...q.choices.map((answer,choice)=>{
      const b=document.createElement('button'),letter=document.createElement('b');
      letter.textContent='ABC'[choice];
      b.append(letter,answer);
      b.onclick=()=>{
        for(const el of $('answers').children)el.disabled=true;
        submit(q,{action:'review_answer',qid:q.qid,choice,attempt:crypto.randomUUID()});
      };
      return b;
    }));
    say('status','自己選一個答案，點一下就送出。');
    show('quiz');
    $('topic').focus();
    window.scrollTo(0,0);
  }catch(err){problem(err,openSheet)}
}
if(demo||/^[a-f0-9-]{36}$/.test(key))openSheet();
else message('請從提醒信打開','請回到家長的提醒信，點孩子名字下方的「立即複習」。');
