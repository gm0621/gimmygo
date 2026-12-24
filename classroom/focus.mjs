// Keep the existing lesson controls and their event handlers. Only the
// question changes between turns; the notebook stays mounted in the drawer.
import {readLearning,memoryRows} from '../tutor/memory.mjs?v=77';
import {journal} from '../tutor/teaching.mjs?v=79';
import {watchCare} from '../tutor/care.mjs?v=77';
import {choiceTalk} from '../speech/answer.mjs?v=75';
const $=id=>document.getElementById(id);
function drawer(stop){
  if(!$('lessonMenu')){
    document.body.classList.add('oneTask');
    const header=document.querySelector('header');
    const menu=document.createElement('dialog');
    menu.id='lessonMenu';
    menu.setAttribute('aria-label','課程與筆記');
    menu.innerHTML='<div class="menuTitle"><button type="button" autofocus>回題目 ×</button></div><div class="lessonInfo"></div>';
    document.body.append(menu);
    menu.querySelector('.menuTitle').prepend(header.querySelector('h1'));
    const filters=document.querySelector('main > nav');
    if(filters)menu.append(filters);
    menu.append(document.querySelector('#layout aside'));
    const open=document.createElement('button');
    open.type='button';open.className='lessonMenuButton';
    open.setAttribute('aria-haspopup','dialog');
    open.innerHTML='<svg aria-hidden="true" class="icon"><use href="#book"/></svg>課程';
    header.querySelector('.back').before(open);
    open.onclick=()=>{
      stop();
      const info=menu.querySelector('.lessonInfo');
      info.querySelector('.memoryBook')?.remove();
      const book=journal(info,memoryRows(readLearning(window.GimmyStore,turn.subject)),{subject:turn.subject,local:true});
      const status=document.createElement('small');
      status.textContent=window.GimmyStore?.device?
        '已配對 · '+window.GimmyStore.device.name+' 的學習腳印，與家庭中心同步。':
        '訪客模式 · 同一瀏覽器會共用這份紀錄。多人使用時，請在家庭中心配對各自的孩子檔案。';
      book.querySelector('summary').after(status);
      menu.showModal();menu.scrollTop=0;
    };
    menu.querySelector('button').onclick=()=>menu.close();
  }
  const info=$('lessonMenu').querySelector('.lessonInfo');
  info.replaceChildren(...$('desk').querySelectorAll(':scope > :is(.track,.taskhead,.roundTrack,.why)'));
  return info;
}

function reveal(){
  const panel=$('desk').querySelector('.audioTools');
  if(panel)panel.open=true;
  const t=$('transcript');
  if(t)t.open=true;
}
const words=el=>el?.innerText.trim().replace(/\s*\n\s*/g,'。')||'';
let tell,repeat,turn,streak=0;
const {pick,recorded}=GimmyGuide;
export function focusTask({label,step,stop,teaching,order,src,english,tip,context,deck}){
  turn?.care?.end();
  const desk=$('desk'),board=desk.querySelector('.board');
  desk.classList.remove('answered');
  const info=drawer(stop);
  const meta=board.querySelector('.meta'),pupil=board.querySelector('.pupil');
  const topic=meta.querySelector('span');
  if(label)topic.textContent=label+' · '+topic.textContent;
  const stage=document.createElement('b');
  stage.textContent=step;
  meta.append(stage);
  const action=desk.querySelector('.action'),title=action.querySelector('h3');
  const sounds=meta.querySelector('.sounds,.listen');
  const bubble=$('bubble'),name=bubble.querySelector('small');
  if(!teaching){
    const line=words(bubble).slice(name.textContent.length).replace(/^。/,'');
    const clue=document.createElement('p');
    clue.textContent=line;
    if(tip)info.append(clue);
    bubble.replaceChildren(name,$('question'));
  }else{
    pupil.before($('question'));
  }
  if(sounds){
    if(english){
      const buttons=document.createElement('div');
      buttons.className='recording';
      buttons.append(sounds);
      if($('transcript'))buttons.append($('transcript'));
      const panel=document.createElement('details');
      panel.className='audioTools';
      panel.innerHTML='<summary>英文錄音'+(buttons.querySelector('#transcript')?'與字幕':'與慢速')+'</summary>';
      panel.append(buttons);
      pupil.after(panel);
    }else{
      // Keep the original full reading (including choices where available).
      const play=sounds.matches('button')?sounds:sounds.querySelector('button');
      const full=document.createElement('button');
      full.type='button';full.className='fullReading';
      full.textContent='朗讀完整題目';
      full.onclick=()=>{$('lessonMenu').close();play.click()};
      info.append(full);
      sounds.hidden=true;
    }
  }
  const spoken=board.querySelector(':scope > .spoken');
  if(spoken)pupil.after(spoken);
  const brief=desk.querySelector('.repairBrief');
  if(brief){
    const copy=brief.querySelector('div'),summary=document.createElement('summary');
    const detail=document.createElement('details');
    summary.append(copy.querySelector('b'));
    detail.append(summary,copy.querySelector('p'));
    copy.replaceWith(detail);
  }
  if(!order&&!teaching)title.remove();
  const controls=document.createElement('div');
  controls.className='cueBar';
  board.after(controls);
  if(title.isConnected)$('work').prepend(title);
  controls.append(action);
  tell=GimmyGuide.mount(controls,stop);
  if(!teaching)meta.after(pupil);
  if(!order)choiceTalk(controls.querySelector('.goVoice'),desk.querySelectorAll('[data-pick],[data-choice]'),{stop,hint:$('help'),repeat:()=>repeat(false)});
  const tools=board.querySelector('.audioTools');
  if(tools){
    const auto=controls.querySelector('.goAuto');
    const openWhenMuted=()=>{if(auto.getAttribute('aria-pressed')==='false')tools.open=true};
    auto.addEventListener('click',openWhenMuted);
    openWhenMuted();
  }
  const question=words($('question'));
  if(question.length>43)$('question').dataset.long='';
  const compact=desk.querySelector('.choices.compact.three');
  if(compact&&Array.from(compact.querySelectorAll('span')).every(el=>el.textContent.length<=3))compact.classList.add('digits');
  const task=teaching?words(bubble).slice(name.textContent.length):order?'點卡片排順序。排好了，按確認順序。':
    words(board.querySelector('.instruction'))||'選一個答案。';
  const table=words(board.querySelector('.schedule'));
  turn={english,src,teaching,subject:context?.subject,wrong:0,hints:0,pair:!!board.querySelector('.model.pair')};
  const prompt=question==='吉米果在做什麼？'?GimmyLines.listen:question+(table?'。'+table:'');
  const after=task==='選一個答案。'?GimmyLines[pick('pick-you','pick-try','invite')]:task;
  const intro=teaching&&step.endsWith('1/3')?'job-35':
    !recorded(prompt)&&!recorded(after)?pick('team','now-try'):undefined;
  repeat=silent=>tell(prompt,{src,english,after,intro,mood:teaching?'teach':'ask',fallback:reveal,silent});
  if(context)GimmyGuide.ask(bubble,stop,{...context,english,prompt:question+(table?'。'+table:'')+(teaching?'。'+task:'')});
  if(deck)turn.care=watchCare($('feedback'),{...context,resume:()=>repeat(false)},deck,stop);
  repeat(false);
}
// Board manipulatives do not count as hints or attempts.
export function markDot(button){
  button.setAttribute('aria-pressed',button.getAttribute('aria-pressed')!=='true');
  const pair=button.closest('.model.pair');
  if(!pair||$('desk').classList.contains('answered')||!$('bubble').contains($('question')))return;
  const line=pair.nextElementSibling;
  line.setAttribute('role','status');
  const [top,bottom]=Array.from(pair.querySelectorAll('.row'),row=>row.querySelectorAll('[aria-pressed=true]').length);
  const count=pair.lastElementChild.children.length;
  const prompt=top>count?'下面最多能配幾對？把上面多選的點回來。':
    top!==bottom?'再點'+(top>bottom?'下面':'上面')+'一顆，配成一對。':
    top===count?'配好了！數數沒配到的有幾顆。':top?'配成一對了！再找下一對。':'點上下兩排，配成一對。';
  line.textContent=prompt;
  tell(prompt,{mood:top>count?'retry':top===bottom&&top>0?'progress':'hint'});
}
function pronunciation(text){
  return /^5\s*−\s*3\s*=\s*2\s*顆$/.test(text)?GimmyLines.minus:text;
}
export function coachHint(wrong=false){
  streak=0;
  const tip=pronunciation(words($('feedback')).replace(/^(?:再想一想。|小提示\s*)/,''));
  const intro=wrong?(++turn.wrong===1?pick('retry','retry2'):pick('retry3','retry4')):
    (++turn.hints>1&&/等於|=/.test(tip)?'worked':pick('tip','tip2'));
  const mood=wrong?'retry':'hint';
  const care=turn.care?.help(wrong);
  if(care){
    tell(care.text,{mood,intro:care.intro});
    return;
  }
  if(/^(Hello|Goodbye)!$/.test(turn.english)&&/打招呼/.test(tip)&&!turn.teaching){
    const clue=turn.wrong>1||turn.hints>1?(turn.english==='Hello!'?'say-hi':'bye'):'letter';
    tell('',{mood,intro,src:turn.src,english:turn.english,slow:true,outro:clue,fallback:reveal});
  }else if(turn.english&&wrong&&!turn.teaching){
    // A second attempt includes the rule after the slowed listening example.
    tell('',{mood,intro,src:turn.src,english:turn.english,slow:true,
      after:turn.wrong>1?tip:'再聽一次，注意開頭的聲音。',fallback:reveal});
  }else if(turn.pair&&wrong&&turn.wrong===1){
    tell('',{mood,intro,outro:'both'});
  }else tell(tip,{mood,intro,outro:recorded(tip)?undefined:'again'});
}
export function coachOrder(ready){
  if(ready)tell('排好了！按「確認順序」試試看。',{mood:'progress'});
  else{GimmyGuide.stop();repeat(true)}
}
export function coachWin(next=$('next'),assisted=false){
  turn.care?.win();
  $('desk').classList.add('answered');
  $('desk').querySelector('.goTalk')?.remove();
  const action=words(next).replace(/[›✓]/g,'').trim();
  if(action==='教我原因'||action==='批改新題'){
    tell('',{mood:'progress',intro:action==='教我原因'?'teach-why':'teach-test'});
    return;
  }
  const help=turn.wrong||turn.hints||assisted;
  streak=help||turn.teaching?0:streak+1;
  const explanation=pronunciation(words($('feedback').querySelector('p')));
  const intro=turn.teaching?'teach':help?(turn.wrong?pick('brave','brave2'):pick('progress','brave2')):
    streak===2?'praise-two':streak===3?'praise-three':
    turn.pair?pick('count','calc'):pick('great','smart','cheer','yes');
  // The island dialog takes over immediately on daily deliveries.
  const options={mood:help||turn.teaching?'proud':'win',intro,silent:!!$('repairs')?.open};
  const greeting={'Hello!':'say-hi','Goodbye!':'bye','Good morning!':'morning','Good night!':'night'}[turn.english];
  if(greeting&&!turn.teaching&&explanation.startsWith(turn.english)&&!explanation.includes('·')){
    return tell('',{...options,src:turn.src,english:turn.english,outro:greeting,fallback:reveal});
  }
  const outro=action==='下一題'?'next':/成果/.test(action)?'report':undefined;
  const after=outro?'':action?'按「'+action+'」。':'';
  // Preserve the original pronunciation instead of reading English twice.
  if(turn.english&&explanation.startsWith(turn.english)){
    tell('',{...options,src:turn.src,english:turn.english,after:explanation.slice(turn.english.length)+'。'+after,outro,fallback:reveal});
  }else tell(explanation,{...options,after,outro});
}
export function recapVoice(stop){
  $('desk').classList.remove('answered');
  $('lessonMenu').querySelector('.fullReading')?.remove();
  const recap=$('desk').querySelector('.recap');
  const controls=document.createElement('div');
  recap.querySelector('.go').before(controls);
  const say=GimmyGuide.mount(controls,stop);
  say(words(recap.querySelector('h2'))+'。'+words(recap.querySelector('.go')),{mood:'proud',intro:'done'});
}
