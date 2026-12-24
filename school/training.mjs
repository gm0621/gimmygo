import {fromDrill} from '../tutor/care-plan.mjs?v=77';
import {needsGuide,guidePlan,streakAfter,startGuide,answerGuide} from './guidance.mjs?v=40';
import {drawLesson} from './teaching-art.mjs?v=40';
import {setQuestions,gradeSet} from './training-core.mjs?v=39';

function trainVoice(dialog,picks,labels,stop,hint,context,q,topic){
  if(context&&window.GimmyGuide?.ask){
    const row=document.createElement('div');
    picks.before(row);
    GimmyGuide.ask(row,stop,{grade:context.grade,subject:context.subject,topic,
      prompt:q.prompt,english:q.voice,rule:q.goal||q.hint||q.reason,choices:labels});
  }
  const host=dialog.querySelector('.goVoice');
  if(!host)return;
  import('../speech/answer.mjs?v=75').then(({choiceTalk})=>{
    if(picks.isConnected&&!picks.firstElementChild.disabled)choiceTalk(host,picks.children,{labels,stop,hint});
  });
  picks.addEventListener('click',()=>host.querySelector('.goTalk')?.remove(),{once:true});
}
function add(parent,tag,name,text){
  const el=document.createElement(tag);
  if(name)el.className=name;
  if(text)el.textContent=text;
  parent.append(el);
  return el;
}
export function reviewMiss(parent,m){
  const d=add(parent,'details','review-miss');
  add(d,'summary',null,'看類似題的錯題解析');
  add(d,'b',null,m.prompt);
  add(d,'p',null,'你選了「'+m.selected+'」，答案是「'+m.answer+'」。');
  add(d,'p',null,m.reason);
}
export function openTraining({watchCare,context,title,pool,round=0,streak=0,previous,save,onClose,back='回錯題本',sample=false}){
  if(!pool||pool.length<3)return;
  const dialog=add(document.body,'dialog','training');
  dialog.setAttribute('aria-label',title+' · 類似題');
  const top=add(dialog,'div','train-top');
  const icon=add(top,'img');
  icon.src=new URL('../brand/guide.webp',import.meta.url).href;icon.alt='';
  const heading=add(top,'div');
  add(heading,'b',null,title);
  const step=add(heading,'div');
  const close=add(top,'button',null,'✕');
  close.setAttribute('aria-label',back);
  const body=add(dialog,'div','train-body');
  const stop=()=>{window.GimmyGuide?.stop();window.speechSynthesis?.cancel()};
  const tell=window.GimmyGuide?.mount(dialog.insertBefore(document.createElement('div'),body),stop);
  const focus=el=>{el.tabIndex=-1;el.focus({preventScroll:true});dialog.scrollTop=0};
  let session,care,busy=false;
  const dismiss=()=>{if(!busy)dialog.close()};
  close.onclick=dismiss;
  dialog.oncancel=e=>{if(busy)e.preventDefault()};
  dialog.onclose=()=>{stop();dialog.remove();onClose?.()};
  function start(){
    session={attempt:crypto.randomUUID(),round,choices:[],hints:[false,false,false],questions:setQuestions(pool,round)};
    if(needsGuide(streak)){
      session.guide=startGuide(guidePlan(pool,previous,session.questions.map(q=>q.prompt)));
      teach();
    }else show();
  }
  function teach(){
    stop();body.replaceChildren();
    const g=session.guide,i=g.index,q=g.steps[i];
    step.textContent='吉米果陪你學 · 第 '+(i+1)+' / 3 步';
    const bar=add(body,'div','train-steps');
    g.steps.forEach((v,j)=>add(bar,'span',i===j?'current':i>j?'pass':'',i>j?'✓ 完成':'第 '+(j+1)+' 步'));
    add(body,'p','train-note',q.name+' · '+q.goal);
    drawLesson(add(body,'div'),q.art);
    const heading=add(body,'h2',null,q.prompt);
    if(q.voice&&window.speechSynthesis&&window.SpeechSynthesisUtterance){
      add(add(body,'div','train-tools'),'button',null,'▶ 慢慢聽').onclick=()=>{
        stop();
        const line=new SpeechSynthesisUtterance(q.voice);
        line.lang='en-US';line.rate=.7;
        window.GimmyGuide?.watch(line);
        speechSynthesis.speak(line);
      };
    }
    const picks=add(body,'div','train-picks');
    add(body,'p','train-note','引導不計分。慢慢想，這一步答對再往下走。');
    q.choices.forEach((choice,j)=>{
      const b=add(picks,'button',null,'ABC'[j]+'　'+choice);
      b.onclick=()=>{
        stop();
        for(const btn of picks.children)btn.disabled=true;
        const outcome=answerGuide(g,j),ok=q.correct===j;
        b.className=ok?'pass':'retry';
        const msg=add(body,'p','train-msg '+b.className,(ok?'答對了！':'換個方法想想。')+outcome.reason);
        msg.setAttribute('role','status');
        const next=add(body,'button','train-primary',outcome.finished?'開始獨立練習 ›':ok?'下一步 ›':'再試這一步 ›');
        tell?.(outcome.reason+'。'+next.textContent,{mood:ok?'progress':'retry',intro:ok?'yes':'retry2'});
        next.onclick=outcome.finished?show:teach;
        next.focus();next.scrollIntoView({block:'nearest'});
      };
    });
    trainVoice(dialog,picks,q.choices,stop,null,context,q,title);
    focus(heading);
    tell?.(q.goal+'。'+q.prompt,{english:q.voice});
  }
  function show(){
    care?.end();
    stop();body.replaceChildren();
    const {choices,questions,hints}=session;
    const i=choices.length,q=questions[i];
    step.textContent=`類似題 · 第 ${round+1} 回`;
    const bar=add(body,'div','train-steps');
    questions.forEach((v,j)=>add(bar,'span',j===i?'current':j>i?'':choices[j]!==v.correct?'retry':hints[j]?'helped':'pass',
      j===i?'第 '+(j+1)+' 題':j>i?'第 '+(j+1)+' 題':choices[j]!==v.correct?'再試試':hints[j]?'有提示':'答對了'));
    const promptHeading=add(body,'h2',null,q.prompt);
    const controls=add(body,'div','train-tools');
    if(q.voice&&'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window){
      add(controls,'button',null,'▶ 聽英文').onclick=()=>{
        stop();
        const a=new SpeechSynthesisUtterance(q.voice);
        a.lang='en-US';a.rate=.8;
        window.GimmyGuide?.watch(a);
        speechSynthesis.speak(a);
      };
    }
    const help=add(controls,'button','hint','給我提示');
    const tip=add(body,'p','train-msg retry',q.hint);
    tip.hidden=true;
    help.onclick=()=>{hints[i]=true;tip.hidden=false;help.hidden=!care;help.textContent='再聽提示';care?.help(false);tell?.(q.hint,{mood:'hint',intro:'tip'})};
    const picks=add(body,'div','train-picks');
    const order=q.choices.map((_,j)=>j);
    for(let n=order.length-1;n>0;n--){
      const j=Math.floor(Math.random()*(n+1));
      [order[j],order[n]]=[order[n],order[j]];
    }
    const msg=add(body,'div','train-msg');
    msg.hidden=true;msg.setAttribute('role','status');
    const next=add(body,'button','train-primary',i===2?'看這回成果 ›':'下一題 ›');
    next.hidden=true;
    const note=add(body,'p','train-note','這回 3 題都自己答對，就能標記為「已掌握」。');
    order.forEach((n,j)=>{
      const b=add(picks,'button',null,'ABC'[j]+'　'+q.choices[n]);
      b.onclick=()=>{
        if(choices.length!==i)return;
        stop();choices.push(n);
        const right=n===q.correct;
        if(right)care?.win();else care?.help(true);
        [...picks.children].forEach((btn,k)=>{
          btn.disabled=true;
          if(order[k]===q.correct)btn.className='pass';
          else if(btn===b)btn.className='retry';
        });
        help.hidden=tip.hidden=note.hidden=true;
        msg.classList.add(right?'pass':'retry');
        add(msg,'b',null,right?'答對了！':'答案是「'+q.choices[q.correct]+'」。');
        add(msg,'p',null,q.reason);
        msg.hidden=next.hidden=false;
        tell?.(msg.textContent.replace(/^答對了！/,'')+'。'+next.textContent,{
          mood:right?(hints[i]?'proud':'win'):'retry',intro:right?(hints[i]?'progress':'smart'):'retry'
        });
        next.onclick=i===2?finish:show;
        next.focus({preventScroll:true});next.scrollIntoView({block:'nearest'});
        if(i===2){
          session.result=gradeSet(questions,choices,hints);
          if(session.guide)session.result.guideRetries=session.guide.retries;
          persist();
        }
      };
    });
    const remaining=pool.filter(v=>!questions.includes(v));
    care=remaining.length&&watchCare?watchCare(msg,{skill:context.memorySkill,grade:context.grade,subject:context.subject,topic:title,settled:()=>choices.length>i},
      {current:fromDrill(q),others:remaining.map(fromDrill),accept:()=>{
        // Opening the walkthrough before a graded choice counts as help, just like the hint button.
        if(choices.length===i){hints[i]=true;note.textContent='這題已用提示。跟著練習，下一回再自己挑戰！'}
      }},stop):null;
    trainVoice(dialog,picks,order.map(n=>q.choices[n]),stop,help,context,q,title);
    focus(promptHeading);
    tell?.(q.prompt,{english:q.voice,after:'選一個答案。'});
  }
  async function persist(){
    busy=close.disabled=true;
    session.state='saving';
    try{
      await save(session);
      session.state='saved';
    }catch(e){
      session.state='failed';
      session.error=e.message;
    }
    busy=close.disabled=false;
    if(session.finished)finish();
  }
  function finish(){
    care?.end();
    stop();session.finished=true;
    const {state,result,error}=session;
    step.textContent='類似題 · 第 '+(round+1)+' 回成果';
    body.replaceChildren();
    const score=add(body,'h2','train-score',`答對 ${result.right} / 3 題`);
    const nextStreak=streakAfter(streak,result);
    const line=needsGuide(nextStreak)?'先跟吉米果一起拆成 3 步，想通了再來！':result.success?'三題都靠自己答對了！':result.right===3?'這回答對了！再試一次，看看能不能不看提示。':'先看看剛才的解析，再換一組練習。';
    add(body,'p','train-msg '+(result.success?'pass':'retry'),line);
    for(const m of result.mistakes)reviewMiss(body,m);
    const status=add(body,'p','train-note');
    status.setAttribute('role','status');
    if(state==='saved'){
      status.textContent=(sample?'試玩完成，沒有改變正式成績。':'這回已存入錯題本。')+(result.success?'✓ 已掌握，移到「已訂正」。首次掌握後隔 3 天複習。':'這題還在「待訂正」。');
      add(body,'button','train-primary',result.success?back:needsGuide(nextStreak)?'跟吉米果一步步學 ›':'再練 3 題 ›').onclick=result.success?dismiss:()=>{
        streak=nextStreak;previous=result;round++;start();
      };
      if(!result.success)add(body,'button','train-back','先休息，'+back).onclick=dismiss;
    }else if(state==='failed'){
      status.textContent=({expired:'連結已失效。請回最新的週報。',changed:'題目已更新，請重開週報。',slow:'先休息一分鐘，再試著儲存。'})[error]||'還沒存好，請確認網路後重試。';
      add(body,'button','train-primary','重新儲存').onclick=()=>{persist();finish()};
    }else status.textContent='正在儲存類似題…';
    focus(score);
    if(state!=='saving')tell?.('三題裡答對 '+result.right+' 題。'+line,
      {mood:result.success?'win':'hint',intro:result.success?'cheer':'first'});
  }
  dialog.showModal();start();
}

// A delayed check is a single independent answer. Reveal the explanation
// after selecting, and keep the same attempt on a storage retry.
export function openCheck({title,stage,q,save,onClose,back='回錯題本',sample=false}){
  const dialog=add(document.body,'dialog','training recall-test');
  dialog.setAttribute('aria-label','到期複習 · '+title);
  const top=add(dialog,'div','train-top');
  const icon=add(top,'img');
  icon.src=new URL('../brand/guide.webp',import.meta.url).href;icon.alt='';
  const heading=add(top,'div');
  add(heading,'b',null,title);
  add(heading,'div',null,'到期複習 · 第 '+(stage+1)+' / 2 次');
  const close=add(top,'button',null,'✕');
  close.setAttribute('aria-label',back);
  const body=add(dialog,'div','train-body');
  add(body,'p','train-note','自己試一題，選好後就能看解析。');
  const prompt=add(body,'h2',null,q.prompt);
  const stop=()=>{window.GimmyGuide?.stop();window.speechSynthesis?.cancel()};
  const tell=window.GimmyGuide?.mount(dialog.insertBefore(document.createElement('div'),body),stop);
  if(q.voice&&'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window){
    add(add(body,'div','train-tools'),'button',null,'▶ 聽英文').onclick=()=>{
      stop();
      const a=new SpeechSynthesisUtterance(q.voice);
      a.lang='en-US';a.rate=.8;
      window.GimmyGuide?.watch(a);
      speechSynthesis.speak(a);
    };
  }
  const picks=add(body,'div','train-picks');
  const feedback=add(body,'div','train-msg');
  feedback.hidden=true;
  feedback.setAttribute('role','status');
  const status=add(body,'p','train-note');
  status.setAttribute('role','status');
  const action=add(body,'button','train-primary');
  action.hidden=true;
  let busy=false,accepted=false,retrain=false,choice;
  const answer=q.choices[q.correct];
  close.onclick=()=>dialog.close();
  dialog.oncancel=e=>{if(busy)e.preventDefault()};
  dialog.onclose=()=>{stop();dialog.remove();onClose(accepted,retrain)};
  async function submit(){
    busy=close.disabled=action.hidden=true;
    status.textContent='正在儲存…';
    try{
      const result=await save(choice);
      accepted=result.applied;
      status.textContent=(sample?'試玩結果只留在這個頁面。':'')+result.message;
      const failed=accepted&&choice!==answer;
      action.textContent=failed?'練類似題 · 3 題 ›':back;
      action.onclick=()=>{retrain=failed;dialog.close()};
      if(failed)add(body,'button','train-back','先'+back).onclick=()=>dialog.close();
    }catch{
      status.textContent='還沒存好，請檢查裝置的儲存空間後重試。';
      action.textContent='重新儲存';action.onclick=submit;
    }
    busy=close.disabled=action.hidden=false;
    action.focus({preventScroll:true});action.scrollIntoView({block:'nearest'});
  }
  const options=q.choices.slice();
  for(let i=options.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [options[i],options[j]]=[options[j],options[i]];
  }
  options.forEach((value,i)=>{
    const button=add(picks,'button',null,'ABC'[i]+'　'+value);
    button.onclick=()=>{
      if(choice!==undefined)return;
      choice=value;stop();
      [...picks.children].forEach((b,j)=>{
        b.disabled=true;
        if(options[j]===answer)b.className='pass';
        else if(b===button)b.className='retry';
      });
      const pass=choice===answer;
      feedback.hidden=false;feedback.classList.add(pass?'pass':'retry');
      add(feedback,'b',null,pass?'還記得，答對了！':'答案是「'+answer+'」。');
      add(feedback,'p',null,q.reason);
      tell?.(feedback.textContent,{mood:pass?'win':'retry',intro:pass?'cheer':'retry2'});
      submit();
    };
  });
  trainVoice(dialog,picks,options,stop);
  dialog.showModal();
  tell?.(q.prompt,{english:q.voice,after:'自己試試看，選一個答案。'});
  prompt.tabIndex=-1;prompt.focus({preventScroll:true});
}
