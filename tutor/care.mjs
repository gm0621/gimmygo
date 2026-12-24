import {delayFor,invites,planCare,reasoning,checkClue} from './care-plan.mjs?v=76';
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
function lessonDialog(plan,back){
  const {context,original,start,clue,model,pool}=plan;
  const dlg=add(document.body,'dialog','careRoom');
  dlg.setAttribute('aria-label','和吉米果一起想');
  const top=add(dlg,'div','careTop');
  add(top,'span','',context.topic);
  button(top,'careExit','回原題 ×',()=>dlg.close());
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
  const close=()=>dlg.close();
  function paint(step,heading,q){
    GimmyGuide.stop();
    tabs.forEach((t,i)=>t.setAttribute('aria-current',step===i?'step':'false'));
    dlg.dataset.stage=String(step);
    title.textContent=heading;
    content.replaceChildren();
    actions.replaceChildren();
    row.querySelector('.goTalk')?.remove();
    tools.querySelector('.askGimmy')?.remove();
    GimmyGuide.ask(tools,GimmyGuide.stop,{...context,prompt:q.prompt,english:q.voice,rule:q.tip||context.rule,
      work:q.work,choices:q.answers,example:''});
    if(q.voice)add(content,'div','careEnglish',q.voice).lang='en';
    add(content,'p','careProblem',q.prompt);
    dlg.scrollTop=0;
    title.focus({preventScroll:true});
  }
  const show=(q,intro,after,mood='teach')=>speak(q.prompt,{english:q.voice,src:q.src,slow:true,intro,after,mood});
  function first(){
    paint(0,'我們先看一小步。',original);
    diagram(content,original);
    add(content,'p','careNote',start);
    button(actions,'careGo',original.spec?.[0]==='pair'?'讓它們牽手':'看看線索',second);
    show(original,'first',start);
  }
  function second(){
    paint(0,'找到關鍵了嗎？',original);
    diagram(content,original,true);
    add(content,'p','careNote',clue);
    button(actions,'carePrev','上一步',first);
    button(actions,'careGo','看我做一次',example);
    speak(clue,{intro:'tip2',mood:'hint'});
  }
  function example(){
    paint(1,'看我怎麼用這個方法。',model);
    diagram(content,model,true);
    const reason=reasoning(model);
    add(content,'p','careNote',reason);
    button(actions,'carePrev','再看線索',second);
    button(actions,'careGo','我來試試',quiz);
    show(model,'guide',reason);
  }
  let index=0;
  function quiz(){
    const q=pool[index];
    paint(2,'換你了！試試這一題。',q);
    diagram(content,q);
    const choices=add(content,'div','careChoices');
    const msg=add(content,'div','careResponse');
    msg.setAttribute('role','status');
    let helped=false,finished=false;
    const picks=shuffled(q.answers).map(answer=>button(choices,'carePick',answer,()=>{
      if(finished)return;
      if(answer!==q.answers[0]){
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
        title.textContent=helped?'跟著線索找到了！':'答對了！你找到方法了！';
        choices.replaceChildren();
        msg.classList.add('careYes');
        msg.textContent=reasoning(q);
        actions.replaceChildren();
        if(recheck){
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
    button(actions,'carePrev','再教我一次',first);
    choiceTalk(row,picks,{stop:GimmyGuide.stop,prompt:q.prompt,done:()=>finished});
    show(q,'new','','ask');
  }
  dlg.onclose=()=>{GimmyGuide.stop();dlg.remove();back()};
  dlg.showModal();
  first();
  return dlg;
}

let demoShown=false;
// One invitation per turn. Dismissing it leaves a quiet, child-initiated way back.
export function watchCare(anchor,context,deck,stop=GimmyGuide.stop){
  let count=0,timer,panel,dlg,ended=false;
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
  function reset(){
    clearTimeout(timer);
    if(!live())return end();
    if(!panel&&!document.hidden)timer=setTimeout(idle,delayFor(context.grade));
  }
  function idle(){
    if(!live())return end();
    if(blocked()||document.body.hasAttribute('data-speaking')||window.speechSynthesis?.speaking||
      !anchor.parentElement.getClientRects().length||document.querySelector('.sounding'))return reset();
    offer('idle');
  }
  function offer(reason){
    if(!live()||panel||blocked())return;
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
    const [text,intro]=invites[reason];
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
      dlg=lessonDialog(plan,()=>{dlg=null;if(live())quiet()});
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
  reset();
  if(!demoShown&&new URLSearchParams(location.search).get('care')==='1'){
    demoShown=true;
    requestAnimationFrame(()=>offer('demo'));
  }
  return {end,help(wrong){
    if(wrong)return offer('wrong');
    if(++count>=2)return offer('hints');
  }};
}
