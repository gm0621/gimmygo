import {nextAction,onward,subjects} from './adventure.mjs?v=75';
import {repairJournal,assignment} from './repair-ui.mjs?v=76';
import {createVoyage} from './voyage-ui.mjs?v=75';
import {createHarbour} from './harbour.mjs?v=75';
import {createLanding} from './landing.mjs?v=75';
import {itinerary} from './itinerary.mjs?v=76';
import {readEntries} from '../school/exam-history.mjs?v=41';
import {taiwanDay} from '../school/retention.mjs?v=34';

import {earn,settle} from './partners.mjs?v=68';
import {mountAid} from './aid.mjs?v=68';
// The original letter office is a classic script shared with the walkable map.
window.GimmyTeam={earn,mountAid};
const $=id=>document.getElementById(id);
const {icon,furniture}=WorldArt;

const art={english:6,math:16,review:5};
const select=$('tripGrade');
const level=(grade,term)=>Post.grades[grade-1]+(term===1?'上':'下');
select.add(new Option('自動',''));
for(let g=1;g<=6;g++)for(const term of [1,2])select.add(new Option(level(g,term),''+g+term));
let plan,revision=0,gainTimer;
const voyage=createVoyage(update);
const harbour=createHarbour(voyage,update);
const landing=createLanding(voyage.open);
const journal=repairJournal();
function read(key){
  try{
    const raw=JSON.parse(GimmyStore.getItem(key));
    if(raw&&typeof raw==='object'&&!Array.isArray(raw))return raw;
  }catch{}
  return {};
}

function card(t,site){
  const el=document.createElement(t.resume?'button':t.done?'div':'a');
  if(t.resume)el.onclick=t.resume;
  el.className='tripCard '+t.slot+(t.done?' stamped':'');
  if(!t.done)el.href=t.href;
  if(t===plan.next)el.setAttribute('aria-current','step');
  el.innerHTML=furniture(art[t.slot])+'<span><small>'+subjects[t.slot]+'<em></em></small><b></b><span></span></span><i>'+icon(t.done&&!t.resume?'check':'next')+'</i>';
  el.querySelector('em').before(' · '+(t.slot==='review'?voyage.mission(t.slot):assignment(site,t.slot)));
  if(t===plan.next)el.querySelector('small').dataset.next=plan.count?'下一關':'第一關';
  el.querySelector('em').textContent=t.resume?'課程完成':t.done?'完成':t.minutes+' 分鐘';
  el.querySelector('b').textContent=t.title;
  el.querySelector('span > span').textContent=t.resume?'接著幫'+site.friend+assignment(site,t.slot)+' ›':t.why;
  return el;
}
function render(log){
  const {grade,term,count,minutes,tasks,next,day}=plan;
  const claimed=!!log.chests[day];
  select.options[0].textContent=log.semester?'自動跟進度':level(grade,term)+' · 自動';
  select.value=log.semester;
  $('tripLevel').textContent=level(grade,term)+' ›';
  $('tripScore').textContent=count+' / 3';
  const pace=next?(count?'還有約 ':'約 ')+minutes+' 分鐘':'三關完成';
  const reward=claimed?'已領 '+Post.bonus+' 果幣':next?'完成領 '+Post.bonus+' 果幣':'快來領寶箱！';
  $('tripHint').textContent=pace+' · '+reward;
  const chapter=voyage.render(plan,log);
  const job=journal(plan,log,chapter);
  const holder=$('tripTasks');
  const focus=[...holder.children].indexOf(document.activeElement);
  holder.replaceChildren(...tasks.map(t=>card(t,job.site)));
  if(focus>=0)holder.children[focus]?.focus({preventScroll:true});
  const action=nextAction(plan,job.site,log.repairs[job.site.id],claimed);
  if(location.hash.startsWith('#after-')){
    const href=onward(location.hash,plan,action);
    history.replaceState(history.state,'',location.pathname+location.search+'#today');
    if(href){location.replace(href);return}
  }
  const start=$('tripStart'),claim=$('tripClaim'),resume=$('tripResume');
  start.hidden=action.mode!=='lesson';
  claim.hidden=action.mode!=='claim';
  resume.hidden=action.mode!=='resume';
  $('tripShop').hidden=!!next||!claimed;
  if(action.task){
    const active=action.task;
    const button=resume.hidden?start:resume;
    if(button===resume)resume.onclick=active.resume;
    else start.href=active.href;
    button.innerHTML=icon('start')+action.label;
    button.setAttribute('aria-label',action.label+'，'+subjects[active.slot]+'，'+active.title);
  }else if(!claimed)claim.innerHTML=furniture(11)+action.label;
  $('dailyPath').innerHTML=tasks.map((t,i)=>{
    const current=t===action.task,done=!current&&t.done;
    return '<li'+(done?' class="passed"':current?' aria-current="step"':'')+'><b>'+
      (done?icon('check'):i+1)+'</b>'+subjects[t.slot]+'</li>';
  }).join('');
  const links=$('tripLinks').querySelectorAll('a');
  for(const [i,subject] of ['english','math'].entries()){
    links[i].href=subject+'/?v=41&grade='+grade+(i===0?'#chapters':'');
    $(subject+'Edition').href=links[i+2].href='school/?v=76&subject='+subject+'&grade='+grade+'&term='+term;
  }
  $('today').hidden=false;
  harbour.render(plan,log);
  landing(plan,log,chapter,claimed,action);
}
function issue(text){
  $('tripIssue').hidden=!text;
  $('tripIssue').textContent=text;
}
async function refresh(){
  const id=++revision;
  let events=[];
  try{events=await readEntries(true)}
  catch{issue('暫時讀不到作答紀錄，先從年級任務開始吧。')}
  if(id!==revision)return;
  try{if(!GimmyStore.same())return}catch{}
  const log=Post.read(read(Post.key));
  const before=plan?.day;
  plan=itinerary({read,events,profile:log.semester});
  if(before!==plan.day)$('tripGain').textContent='';
  const notices=settle(log,plan);
  if(notices.length){
    try{
      GimmyStore.setItem(Post.key,JSON.stringify(log));
      $('tripGain').textContent=notices.join('　');
      clearTimeout(gainTimer);
      gainTimer=setTimeout(()=>{$('tripGain').textContent=''},5200);
    }catch{
      issue('夥伴經驗還沒存好。請檢查儲存空間，再回到今日冒險。');
      return render(Post.read(read(Post.key)));
    }
  }
  render(log);
}
function update(change){
  try{
    const log=Post.read(JSON.parse(GimmyStore.getItem(Post.key)));
    const changed=change(log);
    if(changed)GimmyStore.setItem(Post.key,JSON.stringify(log));
    issue('');
    window.dispatchEvent(new Event('gimmy-restored'));
    return changed;
  }catch{
    issue('這次沒有存好。請檢查網站儲存權限，再試一次。');
    refresh();
  }
}
select.onchange=()=>update(log=>{log.semester=select.value;return true});
$('tripClaim').onclick=()=>{
  if(plan.day!==taiwanDay(Date.now())){refresh();return}
  if(update(log=>Post.claim(log,plan.day,plan.count)))voyage.open();
};
$('tripChoose').onclick=e=>{
  const links=$('tripLinks');
  links.hidden=!links.hidden;
  e.currentTarget.setAttribute('aria-expanded',String(!links.hidden));
};
window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
window.addEventListener('gimmy-restored',refresh);
window.addEventListener('gimmy-outing',refresh);
window.addEventListener('storage',e=>{
  if(!e.key||e.key.startsWith(GimmyStore.space+'gimmygo.')||e.key.startsWith(GimmyStore.space+'buddy1.'))refresh();
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
setInterval(()=>{if(!document.hidden&&plan?.day!==taiwanDay(Date.now()))refresh()},30000);
refresh();
