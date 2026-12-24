import {turnMemory,methods,recommendation} from './memory.mjs?v=77';
import {cues,practice} from './teaching.mjs?v=77';
import {delayFor,invites,planCare,reasoning,checkClue} from './care-plan.mjs?v=77';
import {choiceTalk} from '../speech/answer.mjs?v=75';

function add(parent,tag,cls,value){
  const el=document.createElement(tag);
  el.className=cls;
  if(value!=null)el.textContent=value;
  parent.append(el);
  return el;
}
function button(parent,cls,label,fn){
  const b=add(parent,'button',cls,label);
  b.type='button';
  b.onclick=e=>{e.stopPropagation();fn()};
  return b;
}
function shuffled(list){
  const a=list.slice();
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
function diagram(parent,q,show=false){
  const [kind,a,b]=q.spec||[];
  if(kind==='count'){
    add(parent,'div','careStars','⭐'.repeat(a)).setAttribute('aria-label',Array(a).fill('星星').join('、'));
  }else if(kind==='pair'){
    const row=add(parent,'div','carePair');
    row.setAttribute('aria-hidden','true');
    for(let i=0;i<a;i++){
      const pair=add(row,'span',i<b&&show?'paired':'');
      add(pair,'i','');
      if(i<b)add(pair,'i','');
    }
  }else if(kind==='grid'||kind==='fraction'){
    const grid=add(parent,'div','careGrid');
    grid.style.setProperty('--cols',a);
    for(let i=0;i<(kind==='grid'?a*b:a);i++)add(grid,'i',kind==='fraction'&&i<b?'fill':'');
    grid.setAttribute('aria-hidden','true');
  }
}
function lessonDialog(plan,back,memory,state,desk){
  const {context,original,start,clue,model}=plan;
  const level=state?.level||'steady',pool=practice(plan,level);
  let method=state?.method||'v',taught=false,checked=false,index=0;
  let challenge=desk&&level==='up';
  const dlg=add(document.body,'dialog','careRoom');
  if(desk){
    dlg.classList.add('careWelcome');
    desk.before(dlg);
  }
  dlg.dataset.level=level;
  dlg.setAttribute('aria-label','和吉米果一起想');
  const top=add(dlg,'div','careTop');
  add(top,'span','',context.topic);
  button(top,'careExit',desk?'先做原題 ›':'回原題 ×',()=>dlg.close());
  const why=add(dlg,'div','careWhy',state?.n&&desk?recommendation(state):'');
  const change=add(dlg,'div','careMethod');
  const path=add(dlg,'div','carePath');
  const labels=['找線索','看示範','換你試'];
  const tabs=labels.map((s,i)=>add(path,'span','',(i+1)+' '+s));
  const stage=add(dlg,'div','careStage');
  add(add(stage,'div','careFace'),'span','guidePortrait');
  const title=add(stage,'strong','');
  title.tabIndex=-1;
  const content=add(dlg,'div','careBody');
  const actions=add(dlg,'div','careActions');
  const tools=add(dlg,'div','careTools');
  const speak=GimmyGuide.mount(tools);
  const row=tools.querySelector('.goVoice');
  let askUsed=false;
  const close=()=>dlg.close();
  function teach(){
    taught=true;
    memory?.taught();
  }
  function paint(step,heading,q){
    dlg.dataset.method=method;
    change.replaceChildren();
    if(step!==2){
      add(change,'span','',methods[method]);
      button(change,'careSwitch','換個方法',()=>{
        const all=Object.keys(methods);
        method=all[(all.indexOf(method)+1)%all.length];
        begin();
      });
    }
    why.hidden=step!==0&&!(step===1&&method==='e')&&!challenge;
    path.hidden=!!challenge;
    GimmyGuide.stop();
    tabs.forEach((t,i)=>{
      const rank=method==='e'&&i<2?1-i:i;
      t.style.order=rank;
      t.textContent=(rank+1)+' '+labels[i];
      t.setAttribute('aria-current',step===i?'step':'false');
    });
    dlg.dataset.stage=String(step);
    title.textContent=heading;
    content.replaceChildren();
    actions.replaceChildren();
    row.querySelector('.goTalk')?.remove();
    tools.querySelector('.askGimmy')?.remove();
    const ask=GimmyGuide.ask(tools,GimmyGuide.stop,{...context,prompt:q.prompt,english:q.voice,rule:q.tip||context.rule,
      work:q.work,choices:q.answers,example:''});
    if(step===2)ask.addEventListener('click',()=>{askUsed=true;memory?.taught()});
    if(q.voice)add(content,'div','careEnglish',q.voice).lang='en';
    add(content,'p','careProblem',q.prompt);
    dlg.scrollTop=0;
    title.focus({preventScroll:true});
  }
  const show=(q,intro,after,mood='teach')=>speak(q.prompt,{english:q.voice,src:q.src,slow:true,intro,after,mood});
  function visual(q,paired=false){
    const before=content.childElementCount;
    if(method==='v')diagram(content,q,paired);
    if(method==='v'&&before===content.childElementCount){
      const row=add(content,'div','careTiles');
      for(const text of cues(q,context.subject==='math'))add(row,'span','',text);
    }
  }
  function begin(){
    challenge=false;
    if(method==='e')example();else first();
  }
  function first(){
    paint(0,method==='s'?'第一步，找出問題。':'我們先看一小步。',original);
    visual(original);
    const text=method==='s'?(context.subject==='math'?'先把題目最後一句念出來。它要你找什麼？':'先看問題。你要找的是哪個人、東西或動作？'):start;
    add(content,'p','careNote',text);
    button(actions,'careGo',method==='v'&&original.spec?.[0]==='pair'?'讓它們牽手':'看看線索',second);
    show(original,'first',text);
  }
  function second(){
    teach();
    paint(0,method==='s'?'第二步，照這個方法想。':'找到關鍵了嗎？',original);
    visual(original,true);
    add(content,'p','careNote',clue);
    button(actions,'carePrev','上一步',method==='e'?example:first);
    button(actions,'careGo',method==='e'?'我來試試':'看我做一次',method==='e'?quiz:example);
    speak(clue,{intro:'tip2',mood:'hint'});
  }
  function example(){
    if(method!=='e')teach();
    paint(1,method==='e'?'先看我解另一題。':'看我怎麼用這個方法。',model);
    visual(model,true);
    const reason=reasoning(model);
    add(content,'p','careNote',reason);
    if(method!=='e')button(actions,'carePrev','再看線索',second);
    button(actions,'careGo',method==='e'?'帶回原題想想':'我來試試',method==='e'?second:quiz);
    show(model,'guide',reason);
  }
  function quiz(){
    const q=pool[index];
    const count=Math.min(2,pool.length);
    paint(2,challenge?'進階挑戰　'+(index+1)+' / '+count:level==='warm'?'先暖身！兩個選一個。':'換你了！試試這一題。',q);
    diagram(content,q);
    const choices=add(content,'div','careChoices');
    const msg=add(content,'div','careResponse');
    msg.setAttribute('role','status');
    let helped=false,finished=false;
    const picks=shuffled(q.answers).map(answer=>button(choices,'carePick',answer,()=>{
      if(finished)return;
      if(!checked){
        checked=true;
        if(taught&&!askUsed)memory?.check(method,answer===q.answers[0]);
      }
      if(answer!==q.answers[0]){
        if(challenge)memory?.help(true);
        helped=true;
        picks.find(b=>b.textContent===answer).disabled=true;
        title.textContent='沒關係，一起找找看。';
        msg.textContent=checkClue(q,answer);
        content.querySelector('.carePair')?.remove();
        if(q.spec?.[0]==='pair')diagram(msg,q,true);
        speak(msg.textContent,{intro:'retry2',mood:'hint'});
      }else{
        finished=true;
        row.querySelector('.goTalk')?.remove();
        const recheck=helped&&pool.length>1;
        const another=challenge&&!helped&&index+1<count;
        title.textContent=helped?'跟著線索找到了！':'答對了！你找到方法了！';
        choices.replaceChildren();
        msg.classList.add('careYes');
        msg.textContent=reasoning(q);
        actions.replaceChildren();
        if(another){
          add(msg,'p','','第一題過關！再用一次剛才的方法。');
          button(actions,'careGo','第二題',()=>{index++;quiz()});
        }else if(recheck){
          challenge=false;
          add(msg,'p','','再換一題，這次自己試試看。');
          button(actions,'careGo','再挑戰一題',()=>{index=(index+1)%pool.length;quiz()});
        }else{
          const settled=context.settled?.();
          add(msg,'p','',settled?'記住這個方法，下次再試試。':'帶著這個方法，回去完成原題吧！');
          button(actions,'careGo',settled?'回去看解析':'回原題試試',close);
        }
        speak(msg.textContent,{intro:helped?'progress':'praise-care',mood:'proud'});
        actions.querySelector('button').focus({preventScroll:true});
      }
      if(actions.getBoundingClientRect().bottom>dlg.getBoundingClientRect().bottom)actions.scrollIntoView({block:'nearest'});
    }));
    button(actions,'carePrev',challenge?'陪我想想':'再教我一次',begin);
    if(!challenge)choiceTalk(row,picks,{stop:GimmyGuide.stop,prompt:q.prompt,done:()=>finished});
    if(challenge){
      // Retrieval before recognition. Give time to think before revealing the choices.
      choices.hidden=true;
      row.querySelector('.goTalk')?.remove();
      const reveal=button(actions,'careGo','想好了，看選項',()=>{
        choices.hidden=false;
        reveal.remove();
        choiceTalk(row,picks,{stop:GimmyGuide.stop,prompt:q.prompt,done:()=>finished});
        picks[0].focus({preventScroll:true});
      });
    }
    show(q,'new',challenge?'先自己想，再打開選項。':'','ask');
  }
  dlg.onclose=()=>{GimmyGuide.stop();dlg.remove();back()};
  if(desk)dlg.show();else dlg.showModal();
  if(challenge)quiz();else begin();
  return dlg;
}

let demoShown=false,welcomeShown=false;
// One invitation per turn. Dismissing it leaves a quiet, child-initiated way back.
export function watchCare(anchor,context,deck,stop=GimmyGuide.stop,store=globalThis.GimmyStore){
  const params=new URLSearchParams(location.search);
  const preview=params.get('demo')==='1'||params.has('child')||params.get('care')==='1';
  const memory=preview?null:turnMemory(store,context);
  let state=memory?.snapshot();
  let count=0,timer,panel,dlg,ended=false,engaged=false;
  const desk=anchor.closest('#desk');
  const owner=anchor.closest('dialog');
  const events=new AbortController();
  const live=()=>!ended&&anchor.isConnected&&(!owner||owner.open);
  const blocked=()=>document.hidden||Array.from(document.querySelectorAll('dialog[open]')).some(d=>d!==owner);
  function end(){
    ended=true;
    clearTimeout(timer);
    events.abort();
    panel?.remove();
    panel=null;
    dlg?.close();
  }
  function reset(event){
    if(['pointerdown','keydown','input'].includes(event?.type))engaged=true;
    clearTimeout(timer);
    if(!live())return end();
    if(!panel&&!dlg&&!document.hidden)timer=setTimeout(idle,delayFor(context.grade));
  }
  function idle(){
    if(!live())return end();
    if(blocked()||document.body.hasAttribute('data-speaking')||window.speechSynthesis?.speaking||
      !anchor.parentElement.getClientRects().length||document.querySelector('.sounding'))return reset();
    offer('idle');
  }
  function offer(reason){
    if(!live()||panel||dlg||blocked())return;
    const plan=planCare(context,{...deck,others:shuffled(deck.others)});
    if(plan&&reason==='wrong'&&plan.original.spec?.[0]==='pair'){
      const selected=anchor.closest('#desk')?.querySelector('button.try span')?.textContent;
      if(selected)plan.start=checkClue(plan.original,selected);
    }
    if(!plan)return end();
    clearTimeout(timer);
    panel=document.createElement('div');
    panel.className='careInvite';
    panel.dataset.reason=reason;
    anchor.before(panel);
    const [text,intro]=reason==='memory'?[recommendation(state),'team']:invites[reason];
    const line=add(panel,'strong','');
    line.setAttribute('role','status');
    line.textContent=text;
    const actions=add(panel,'div','');
    function quiet(){
      stop();
      panel.classList.add('careQuiet');
      open.focus({preventScroll:true});
    }
    const open=button(actions,'careGo','一起想',()=>{
      if(!live()||dlg||blocked())return;
      stop();
      deck.accept?.();
      dlg=lessonDialog(plan,()=>{dlg=null;if(live())quiet()},memory,state);
    });
    open.setAttribute('aria-haspopup','dialog');
    button(actions,'careLater','我再想想',quiet);
    // The trial page may still be laying out its audio status and artwork.
    if(reason==='demo'){
      requestAnimationFrame(()=>{if(live()&&!blocked())panel.scrollIntoView({block:'nearest'})});
    }else panel.scrollIntoView({block:'nearest'});
    if(reason==='idle')GimmyGuide.reply(anchor.parentElement.querySelector('.goVoice')||panel,{mood:'hint',intro,after:'要陪你試一步嗎？'});
    return {intro,text:reason==='wrong'?'要一起找線索嗎？':'我們一步一步試，好嗎？'};
  }
  for(const name of ['pointerdown','keydown','input','visibilitychange','focusin','close']){
    document.addEventListener(name,reset,{signal:events.signal,capture:true,passive:true});
  }
  window.addEventListener('pageshow',reset,{signal:events.signal});
  owner?.addEventListener('close',end,{signal:events.signal,once:true});
  function personalize(){
    if(!live()||engaged||blocked()||panel||dlg||!memory||params.has('ask')||params.has('talk'))return;
    state=memory.snapshot();
    if(!state.n||state.level==='steady')return;
    if(!desk){
      if(!context.settled&&state.level==='warm')offer('memory');
      return;
    }
    if(welcomeShown&&!context.sandbox)return;
    const plan=planCare(context,{...deck,others:shuffled(deck.others)});
    if(!plan)return;
    welcomeShown=true;
    clearTimeout(timer);
    stop();
    dlg=lessonDialog(plan,()=>{
      dlg=null;
      if(!live())return;
      engaged=true;
      desk.focus({preventScroll:true});
      context.resume?.();
      reset();
    },memory,state,desk);
  }
  reset();
  if(memory){
    window.addEventListener('gimmy-restored',personalize,{signal:events.signal});
    requestAnimationFrame(personalize);
  }
  if(!demoShown&&new URLSearchParams(location.search).get('care')==='1'){
    demoShown=true;
    requestAnimationFrame(()=>offer('demo'));
  }
  return {end,state,win(){if(!ended)memory?.win();end()},help(wrong){
    if(ended)return;
    engaged=true;
    memory?.help(wrong);
    if(wrong)return offer('wrong');
    if(++count>=2)return offer('hints');
  }};
}
