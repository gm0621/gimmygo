// Keep the existing lesson controls and their event handlers. Only the
// question changes between turns; the notebook stays mounted in the drawer.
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
    open.onclick=()=>{stop();menu.showModal();menu.scrollTop=0};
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
let tell,repeat;
export function focusTask({label,step,stop,teaching,order,src,english,tip}){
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
  repeat=silent=>tell(question+(table?'。'+table:''),{src,english,after:task,fallback:reveal,silent});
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
  tell(prompt);
}
export function coachHint(){
  tell(words($('feedback'))+'。再試一次。');
}
export function coachOrder(ready){
  if(ready)tell('排好了！按「確認順序」試試看。');
  else{GimmyGuide.stop();repeat(true)}
}
export function coachWin(next=$('next')){
  $('desk').classList.add('answered');
  const feedback=$('feedback');
  const line=words(feedback.querySelector('b')).split('成長點數')[0].trim();
  const explanation=words(feedback.querySelector('p'));
  const action=words(next).replace(/[›✓]/g,'').trim();
  const say=line+(explanation?'。'+explanation:'')+'。按「'+action+'」。';
  // The island dialog takes over immediately on daily deliveries.
  tell(say,{silent:!!$('repairs')?.open});
}
export function recapVoice(stop){
  $('desk').classList.remove('answered');
  $('lessonMenu').querySelector('.fullReading')?.remove();
  const recap=$('desk').querySelector('.recap');
  const controls=document.createElement('div');
  recap.querySelector('.go').before(controls);
  const say=GimmyGuide.mount(controls,stop);
  say(words(recap.querySelector('h2'))+'。'+words(recap.querySelector('.go')));
}
