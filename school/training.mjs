import {setQuestions,gradeSet} from './training-core.mjs?v=33';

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
export function openTraining({title,pool,round=0,save,onClose,sample=false}){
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
  close.setAttribute('aria-label','回錯題本');
  const body=add(dialog,'div','train-body');
  const stop=()=>window.speechSynthesis?.cancel();
  const focus=el=>{el.tabIndex=-1;el.focus({preventScroll:true});dialog.scrollTop=0};
  let session,busy=false;
  const dismiss=()=>{if(!busy)dialog.close()};
  close.onclick=dismiss;
  dialog.oncancel=e=>{if(busy)e.preventDefault()};
  dialog.onclose=()=>{stop();dialog.remove();onClose?.()};
  function start(){
    session={attempt:crypto.randomUUID(),round,choices:[],hints:[false,false,false],questions:setQuestions(pool,round)};
    show();
  }
  function show(){
    stop();body.replaceChildren();
    const {choices,questions,hints}=session;
    const i=choices.length,q=questions[i];
    step.textContent=`類似題 · 第 ${round+1} 回`;
    const bar=add(body,'div','train-steps');
    questions.forEach((v,j)=>add(bar,'span',j===i?'current':j>i?'':choices[j]!==v.correct?'retry':hints[j]?'helped':'pass',
      j===i?'第 '+(j+1)+' 題':j>i?'第 '+(j+1)+' 題':choices[j]!==v.correct?'再試試':hints[j]?'有提示':'答對了'));
    const title=add(body,'h2',null,q.prompt);
    const controls=add(body,'div','train-tools');
    if(q.voice&&'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window){
      add(controls,'button',null,'▶ 聽英文').onclick=()=>{
        stop();
        const a=new SpeechSynthesisUtterance(q.voice);
        a.lang='en-US';a.rate=.8;
        speechSynthesis.speak(a);
      };
    }
    const help=add(controls,'button','hint','給我提示');
    const tip=add(body,'p','train-msg retry',q.hint);
    tip.hidden=true;
    help.onclick=()=>{hints[i]=true;tip.hidden=false;help.hidden=true};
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
        next.onclick=i===2?finish:show;
        next.focus({preventScroll:true});next.scrollIntoView({block:'nearest'});
        if(i===2){
          session.result=gradeSet(questions,choices,hints);
          persist();
        }
      };
    });
    focus(title);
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
    stop();session.finished=true;
    const {state,result,error}=session;
    step.textContent='類似題 · 第 '+(round+1)+' 回成果';
    body.replaceChildren();
    const score=add(body,'h2','train-score',`答對 ${result.right} / 3 題`);
    const line=result.success?'三題都靠自己答對了！':result.right===3?'這回答對了！再試一次，看看能不能不看提示。':'先看看剛才的解析，再換一組練習。';
    add(body,'p','train-msg '+(result.success?'pass':'retry'),line);
    for(const m of result.mistakes)reviewMiss(body,m);
    const status=add(body,'p','train-note');
    status.setAttribute('role','status');
    if(state==='saved'){
      status.textContent=(sample?'試玩完成，沒有改變正式成績。':'這回已存入錯題本。')+(result.success?'✓ 已掌握，移到「已訂正」。':'這題還在「待訂正」。');
      add(body,'button','train-primary',result.success?'回錯題本':'再練 3 題 ›').onclick=result.success?dismiss:()=>{round++;start()};
      if(!result.success)add(body,'button','train-back','先休息，回錯題本').onclick=dismiss;
    }else if(state==='failed'){
      status.textContent=({expired:'連結已失效。請回最新的週報。',changed:'題目已更新，請重開週報。',slow:'先休息一分鐘，再試著儲存。'})[error]||'還沒存好，請確認網路後重試。';
      add(body,'button','train-primary','重新儲存').onclick=()=>{persist();finish()};
    }else status.textContent='正在儲存類似題…';
    focus(score);
  }
  dialog.showModal();start();
}
