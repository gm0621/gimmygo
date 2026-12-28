import {drawBoard} from './play-board.mjs?v=97';
import {drawCoach} from './recall-picture.mjs?v=84';
import {methods} from '../tutor/memory.mjs?v=78';
import {drawLesson} from '../school/teaching-art.mjs?v=40';
const $=id=>document.getElementById(id);
const show=(id,yes=true)=>$(id).hidden=!yes;
const say=(id,text)=>$(id).textContent=text;
// Some mail clients reuse the current tab for a sibling's link. A change
// to the fragment alone leaves this document and its old key alive.
window.addEventListener('hashchange',()=>{if(location.hash)location.reload()});
const key=location.hash.slice(1);
if(location.hash)history.replaceState(null,'',location.pathname+location.search);
const params=new URLSearchParams(location.search),boost=params.get('mode')==='boost';
const slot=params.get('slot')==='1'?1:0;
const guided=params.get('guide')==='1';
const resume=params.get('resume')==='1';
const receipt=params.get('receipt'),trialMarks=[];
const demoSteps=!key&&!boost&&params.get('demo')==='steps';
const demo=demoSteps||!key&&params.get('demo')==='1';
const weekly=boost&&(demo?receipt==='weekly'?'demo':'':params.get('weekly'));
if(demoSteps)$('again').href='review.html?v=91&demo=steps';
if(boost){
  document.title='加強練習｜GimmyGo 吉米果';
  say('modeLabel','加強練習');
  $('again').href='review.html?v=40&mode=boost&demo=1&slot='+slot;
}
const endpoint='https://eahzxmrtifkamcgeavpf.supabase.co/functions/v1/weekly-mail';
let local,answered=0,right=0,continued=resume,showGuide=guided;

async function preview(){
  if(weekly==='demo')return (await import('./coach-sample.mjs?v=97')).weeklyTrial();
  if(boost&&['weeklyResult','weeklySwitch'].includes(receipt))return (await import('./coach-sample.mjs?v=97')).resumeWeeklyResult(slot,receipt==='weeklySwitch');
  if(boost&&(receipt==='personal'||receipt==='compare'||receipt==='replay'||receipt==='games'||receipt==='play'||receipt==='outcome'||receipt==='basics'||receipt==='adaptive'||receipt==='progress'||receipt==='sample'||/^[01]{2}$/.test(receipt)))return (await import('./recall-sample.mjs?v=93')).demoRecallBoost(receipt,slot);
  if(demoSteps)return (await import('./recall-sample.mjs?v=93')).demoRecall();
  if(boost&&resume)return (await import('./practice-sample.mjs?v=40')).demoContinue(slot,guided);
  if(boost)return (await import('./result-sample.mjs?v=40')).demoBoost(slot);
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
  if(weekly==='local'){
    local??=await (await import('./weekly-device.mjs?v=97')).deviceGame(key);
    return local(input);
  }
  const headers={'Content-Type':'application/json'};
  if(weekly==='parent'){
    const {auth}=await import('./api.mjs?v=26');
    const {data:{session}}=await (await auth()).getSession();
    if(!session)throw Error('401');
    headers.Authorization='Bearer '+session.access_token;
  }
  const response=await fetch(endpoint,{
    method:'POST',body:JSON.stringify({...input,key,...(weekly==='parent'?{dashboard:true}:{})}),headers,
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
  for(const id of ['quiz','go','result','again','viewReport','viewReceipt'])show(id,false);
  say('step',boost?'吉米果 · 加強練習':'吉米果 · 記憶挑戰');
  say('topic',title);
  say('status',note);
  $('topic').focus();
}
function problem(err,retry){
  if(err.message==='409'){
    message('這題已經更新囉','這次沒有重複計分，繼續看看還有哪些題目。');
    button(boost?'繼續練習 ›':'繼續複習 ›',openSheet);
  }else if(err.message==='401'){
    message('請家長重新登入','請從家庭中心登入，開啟孩子的每週學習報告。');
  }else if(weekly&&['410','400'].includes(err.message)){
    message('這次練習連結已失效','請回到最新的週報，或從錯題本的「待訂正」練習。');
    say('note','週報連結有效至下個週日晚上 8 點。取消週報後，信裡的連結也會失效。');
  }else if(['410','400'].includes(err.message)){
    message('這個連結已失效',boost?'請從最新的成果信開啟，或在配對裝置的「錯題本 → 待訂正」練類似題。':'請從最新的提醒信進入。錯題本的到期題目也能在孩子已配對的裝置複習。');
    say('note',boost?'連結 7 天內有效，關閉對應的成果通知後也會失效。':'連結依寄出日期保留 7 天，關閉提醒後也會失效。');
  }else{
    say('status',err.message==='429'?'先休息一分鐘，再按重試就好。':'還沒收到確認。請檢查網路，按下重試就能接著做。');
    button('再試一次',retry);
  }
}
function steps(q,mark){
  const marks=mark?[...q.marks,mark]:q.marks;
  const stars=q.teaching&&q.coach?.game;
  const labels={pass:stars?'★ 點亮':'✓ 答對',miss:'再練習',hint:'有提示'};
  $('steps').replaceChildren(...[0,1,2].map(i=>{
    const span=document.createElement('span');
    span.className=marks[i]||(i===q.index?'current':'');
    if(stars&&marks[i]==='pass')span.classList.add('star');
    span.textContent=labels[marks[i]]||'第 '+(i+1)+(q.teaching?' 步':' 題');
    return span;
  }));
  show('steps');
}
function lockAnswers(busy){
  for(const el of $('answers').children)el.disabled=busy;
  $('boostHint').disabled=busy;
}
async function hint(q){
  lockAnswers(true);
  try{
    const result=await request({action:'boost_hint',qid:q.qid});
    q.help=result.help;
    say('tip',q.help);show('tip');show('boostHint',false);
    say('status','有提示也能給自己加油！這回練完，換一組試試看。');
    lockAnswers(false);
  }catch(err){problem(err,()=>hint(q))}
}
function allowReport(){
  if(!demo||typeof local?.report!=='function')return;
  const dialog=$('previewReport');
  if(weekly==='demo'){
    say('viewReport','看看下週的週報 ›');
    show('viewReceipt');
    $('viewReceipt').onclick=()=>previewMail(local.receipt(),'遊戲成果通知');
  }
  show('viewReport');
  $('viewReport').onclick=()=>previewMail(local.report(),weekly==='demo'?'下週的學習報告':'加強練習成果信');
  function previewMail(mail,title){
    if(!mail)return;
    dialog.setAttribute('aria-label',title);
    dialog.querySelector('b').textContent=title+' · 試玩';
    // Only the in-memory fixture supplies this HTML. Keep email-specific
    // styling isolated in a script-free frame, outside the practice page.
    const frame=dialog.querySelector('iframe');
    frame.title=title;
    frame.onload=()=>{
      const doc=frame.contentDocument;
      if(!doc?.body)return;
      const sample=new frame.contentWindow.DOMParser().parseFromString(mail.html,'text/html');
      for(const link of [...sample.links])link.removeAttribute('href');
      doc.body.replaceWith(doc.importNode(sample.body,true));
      if(mail.resume){
        const link=doc.querySelector('a');
        if(link){
          link.href='#';
          link.addEventListener('click',e=>{
            e.preventDefault();
            mail.resume();
            dialog.close();
            openSheet();
          },{once:true});
        }
      }
      dialog.showModal();
    };
    frame.src='coach-preview.html?v=91';
  }
}
function boostFeedback(q,ok,round){
  steps(q,!ok?'miss':q.help?'hint':'pass');
  if(!round){
    say('later',ok?'繼續試試下一題！':'看完解法，再試下一題。');
    button('下一題 ›',openSheet);
    return;
  }
  if(q.sample&&q.coach)allowReport();
  if(round.report)say('note',q.sample?'試玩完成！可以預覽這次的遊戲成果信和下週週報。':
    '已儲存，'+(weekly==='local'?'同步後':'')+'會列入 '+round.report+' 的週報。家長有開啟「加強練習成果通知」，就會收到這次的遊戲成果信。');
  else if(q.coach?.game&&!q.sample)say('note','這回已儲存。家長有開啟加強練習成果通知，就會收到遊戲成果信。');
  const score='這回答對 '+round.right+' / 3 題';
  if(round.guideNext&&q.coach?.game){
    say('later',score+(round.hints?'，有 '+round.hints+' 題用了提示。':'。')+'下一回，我們先練剛才需要幫忙的地方！');
    button('繼續加強練習 ›',openSheet);
  }else if(round.guideNext){
    say('later',score+(q.coach?(round.right<3?'。下回先一起拆解卡住的那題，再把步驟慢慢收起來。':
      '，有 '+round.hints+' 題用了提示。跟我再看一次，換題試試！'):'。先跟吉米果一起拆成 3 步，想通了再來！'));
    button('跟吉米果一步步學 ›',openSheet);
  }else if(round.passed){
    say('later',score+'，三題都靠自己完成！\n'+(q.sample?'試玩排程':'已訂正，下次複習')+' · '+round.next);
    button(round.more?'下一個觀念 ›':'看練習成果 ›',openSheet);
  }else{
    say('later',score+(round.hints?'，有 '+round.hints+' 題用了提示。':'。')+'\n下一回先從二選一開始，再挑戰自己答對 3 題。');
    button('再練 3 題 ›',openSheet);
  }
}
async function submit(q,input){
  say('status','正在確認答案…');
  try{
    const result=await request(input);
    if(!result.saved)throw Error('retry');
    const ok=result.correct===input.choice;
    if(demoSteps)trialMarks.push(ok?'1':'0');
    const buttons=$('answers').children;
    if(!q.teaching||ok){
      if(!q.teaching){answered++;if(ok)right++}
      buttons[result.correct].className='right';
      buttons[result.correct].firstChild.textContent='✓';
    }
    if(!ok){
      buttons[input.choice].className='wrong';
      buttons[input.choice].firstChild.textContent='✕';
    }
    $('result').dataset.right=String(ok);
    say('outcome',ok?(q.teaching&&q.coach?.game?'★ 點亮第 '+(q.index+1)+' 顆星！':'答對了！'):q.teaching?'我們換個方法想':'再想一想，答案是 '+q.choices[result.correct]);
    say('reason',result.reason);
    if(q.teaching){
      steps(q,ok?'pass':'miss');
      say('later',result.finished&&q.coach?.game?'集滿 3 顆星！收起道具，換 3 道類似題自己試。':result.finished?(q.coach?.foundation?'3 步完成！再自己試 3 題，就能看到這次的學習成果。':'3 步都會了！換你自己練 3 題。'):ok?'接下來換下一步。':'不扣分。照上面的做法再試一次。');
      button(result.finished?'開始獨立練習 ›':ok?'下一步 ›':'再試這一步 ›',openSheet);
    }else if(boost)boostFeedback(q,ok,result.round);
    else say('later',ok?(result.next?result.next+' 再試一次，看看還記不記得！':'連續兩次複習都答對，這個觀念過關！'):
      (q.sample?'正式練習時，這題會回到錯題本。':q.footprint?'已加入錯題本。跟家人說說哪裡卡住了，再到「待訂正」練習。':'已回到「待訂正」。請在配對裝置開啟錯題本，練 3 題類似題。'));
    say('status','');show('result');
    if(!boost)button(q.remaining>1?'下一題 ›':'看成果 ›',openSheet);
    $('result').focus({preventScroll:true});
    $('go').scrollIntoView({block:'nearest'});
  }catch(err){problem(err,()=>submit(q,input))}
}
async function openSheet(){
  window.speechSynthesis?.cancel();
  message('正在找今天的題目…','');
  try{
    const q=await request({action:boost?'boost_open':'review_open'});
    if(q.sample&&q.teaching)showGuide=true;
    if(showGuide||(q.sample&&q.step&&q.subject==='english'))continued=true;
    if(boost&&q.sample&&receipt)$('again').href='review.html'+location.search;
    else if(boost&&q.sample&&continued)$('again').href='review.html?v=40&mode=boost&demo=1&resume=1&slot='+(q.subject==='math'?0:1)+(showGuide?'&guide=1':'');
    else if(boost&&q.sample&&q.subject)$('again').href='review.html?v=40&mode=boost&demo=1&slot='+(q.subject==='english'?1:0);
    say('note',q.sample?'小橘子的試玩題組 · 不會寫入家庭紀錄':weekly?'完成遊戲和 3 題挑戰，成果就會記入下週週報。請勿轉寄。':boost?'每題自動儲存。答完一回就會更新錯題本和週報，請勿轉寄。':'僅限這封信的到期題目，作答會自動儲存並納入週報。請勿轉寄。');
    if(boost&&q.unavailable){
      message('這一組暫時無法開啟','請在已配對裝置的「錯題本 → 待訂正」練習。');
      return;
    }
    if(boost&&q.done){
      if(weekly==='demo')say('note','這回是試玩紀錄，點「看看下週的週報」可以查看成果。');
      else if(weekly)say('note','這組練習不需要再做一次。回到每週學習報告就能查看其他安排。');
      message(q.mastered?'加強練習過關了！':'這封信的題目已更新',
        (q.mastered?'你已經獨立完成 '+q.mastered+' 組練習。':'這個連結已沒有待練的題目。')+
        (q.next?(q.sample?'試玩排程':'下次複習')+'是 '+q.next+'。':''));
      show('again',q.sample);
      if(q.sample&&q.mastered)allowReport();
      return;
    }
    if(q.done){
      message('這封信的複習完成了！',answered?
        '這次完成 '+answered+' 題，答對 '+right+' 題。'+(answered>right?'選一題再說說看，你會怎麼算或怎麼判斷？':'試著把解題方法教給家人吧！'):
        '目前沒有需要再答的題目，已完成的題目會自動略過。');
      show('again',q.sample);
      if(demoSteps&&trialMarks.length===2)button('看家長會收到的成果信 ›',
        ()=>location.assign('mail.html?v=91&demo=retention&trial='+trialMarks.join('')));
      return;
    }
    if(!boost){
      say('modeLabel',q.footprint?'學習腳印複習':'到期複習');
      say('level',q.stage?'再隔 7 天':'掌握後隔 3 天');
      say('goal','先自己試一題，再一起看解析。');
      show('plan',!!q.footprint);
    }
    if(!boost)say('step',(q.subject==='math'?'數學':'英文')+' · 第 '+(q.stage+1)+' 次複習 · 還有 '+q.remaining+' 題');
    if(boost){
      const coach=q.coach;
      show('approach',!!coach);
      if(coach){
        const method='「'+methods[coach.method]+'」';
        const why=coach.stalled?'這次換個方法，試試'+method+'。':coach.preferred?'之前用'+method+'最順手。':
          (coach.change?'這回換成':coach.supported?'再用一次':'一起試試')+method+'。';
        const focus=coach.focus==='hint'?'一起看上次用過提示的題目。':coach.focus==='miss'?'一起解開上次卡住的題目。':'一起解開上次那題。';
        const goal={rebuild:'先練兩題二選一，再試最後一關。',steady:'先暖身一題，再自己挑戰。',transfer:'試試新題目，這次先不看提示。'};
        if(coach.game){
          const pace={rebuild:'我先示範',steady:'暖身一下',transfer:'你來找線索'}[coach.level];
          const start=coach.previousGame?(coach.focus==='hint'?'上次用了提示，':'上次這題卡住了，')+'換個遊戲試試！':
            coach.gameReason==='preferred'?'這款遊戲之前有幫上忙，':coach.gameReason==='switch'?'換個遊戲試試！':
            coach.focus==='hint'?'上次用了提示，':'上回卡住，';
          const intro=pace?start+pace+'！練「'+coach.foundation+'」。':
            '換個玩法，一起練「'+coach.foundation+'」！';
          say('approach',q.teaching?(q.index?'第 '+(q.index+1)+' 顆星 · '+q.step:intro):
            '自己答對 3 題，就能安排下次複習。');
        }else say('approach',q.teaching?(coach.foundation?
          (q.index?method+' · '+q.step:'我們先練「'+coach.foundation+'」。跟我一起試試！'):
          q.index?method+' · '+q.step:why+focus):
          (q.index===0&&goal[coach.level]||'這 3 題都自己答對，就能安排下次複習。'));
      }
      say('step',(q.subject==='math'?'數學':'英文')+(q.teaching?' · 吉米果陪你學 · 第 '+(q.index+1)+' 步':' · 加強練習 · 第 '+q.round+' 回'));
      say('modeLabel',q.teaching&&coach?.game?coach.game:q.teaching?(coach?.foundation?'基礎小任務':'一步步學'):coach?'自己挑戰':'加強練習');
      if(!coach)drawLesson($('picture'),q.art);
      else if(!coach.game||!drawBoard($('picture'),q.art,coach.game))drawCoach($('picture'),q.art);
      say('level',coach&&q.teaching&&q.index?'':q.step||'');say('goal',q.goal||'');show('plan',!!q.step);
      steps(q);
      $('boostHint').onclick=()=>hint(q);
      show('boostHint',!q.teaching&&!q.help);
      say('tip',q.help||'');show('tip',!!q.help);
    }
    say('topic',q.title);
    say('ask',q.footprint&&q.voice?q.voice+'\n'+q.prompt:q.prompt);
    show('speak',!!q.voice&&!!window.speechSynthesis&&!!window.SpeechSynthesisUtterance);
    $('speak').onclick=()=>{
      speechSynthesis.cancel();
      const line=new SpeechSynthesisUtterance(q.voice);
      line.lang='en-US';line.rate=q.teaching||q.step?.includes('暖身') ? .7 : .82;
      speechSynthesis.speak(line);
    };
    $('answers').replaceChildren(...q.choices.map((answer,choice)=>{
      const b=document.createElement('button'),letter=document.createElement('b');
      letter.textContent='ABC'[choice];
      b.append(letter,answer);
      b.onclick=()=>{
        lockAnswers(true);
        show('boostHint',false);show('tip',false);
        window.speechSynthesis?.cancel();
        submit(q,{action:boost?'boost_answer':'review_answer',qid:q.qid,choice,attempt:crypto.randomUUID()});
      };
      return b;
    }));
    lockAnswers(false);
    say('status',q.teaching&&q.coach?.game?'點亮 3 顆星，不計分，試幾次都可以。':q.teaching?(q.coach?.foundation?'前兩步練基礎，最後再試原題。這 3 步不計分！':'這 3 步不計分，放心試試看！'):boost?'同一回 3 題都自己答對，3 天後再複習！':'自己選一個答案，點一下就送出。');
    show('quiz');
    $('topic').focus();
    window.scrollTo(0,0);
  }catch(err){problem(err,openSheet)}
}
if(demo||/^[a-f0-9-]{36}$/.test(key))openSheet();
else if(boost)message('請從成果信打開','請在對應的單元下方點「繼續加強練習」或「立即加強練習」。');
else message('請從提醒信打開','請回到家長的提醒信，點孩子名字下方的「立即複習」。');
