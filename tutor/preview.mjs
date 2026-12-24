import {englishUnits} from '../school/english.mjs?v=20';
import {mathUnits} from '../school/math.mjs?v=20';
import {watchCare} from './care.mjs?v=77';
import {memoryKey,memoryRows,readLearning} from './memory.mjs?v=77';
import {journal,planLabel} from './teaching.mjs?v=77';

// In-memory fixtures use exactly the same teacher as a real lesson. This
// page deliberately never loads the account, activity log or sync scripts.
const $=id=>document.getElementById(id);
const people=['小芽','小海'],units={math:mathUnits[0],english:englishUnits[0]};
const profiles=people.map((_,i)=>{
  const db=new Map();
  for(const [subject,unit] of Object.entries(units)){
    const history=i?['h','c','c']:subject==='math'?['w','wv1']:['h','we1'];
    const row={title:unit.title,grade:1,trail:history.map((t,n)=>'000000000000'+n+'.'+t)};
    db.set(memoryKey(subject),JSON.stringify({tutorMemory:{s111:row}}));
  }
  return {getItem:key=>db.get(key),setItem:(key,v)=>db.set(key,v),turns:{math:0,english:0}};
});
let kid=0,subject='math',care;
function record(){
  const rows=memoryRows(readLearning(profiles[kid],subject));
  $('log').replaceChildren();
  journal($('log'),rows);
  $('now').textContent=people[kid]+'的下一堂　'+planLabel(rows[0]);
}
function render(){
  care?.end();
  GimmyGuide.stop();
  document.querySelectorAll('[data-kid]').forEach(b=>b.setAttribute('aria-pressed',String(kid===+b.dataset.kid)));
  document.querySelectorAll('[data-subject]').forEach(b=>b.setAttribute('aria-pressed',String(subject===b.dataset.subject)));
  const store=profiles[kid],unit=units[subject];
  const cards=unit.examples.map((q,i)=>({...q,tip:unit.rule,src:q.voice?'../school/audio/1-'+(i+1)+'.mp3':null}));
  const current=cards[store.turns[subject]%cards.length];
  const desk=$('desk');
  desk.innerHTML='<div class="guidePortrait"></div><small>小一 · 原題</small><h2></h2><div class="labChoices"></div><div class="labFeedback" role="status"></div><div class="labAudio"></div>';
  desk.querySelector('h2').textContent=[current.voice,current.prompt].filter(Boolean).join('　');
  const voice=GimmyGuide.mount(desk.querySelector('.labAudio'));
  const speak=()=>voice(current.prompt,{src:current.src,english:current.voice});
  const message=desk.querySelector('.labFeedback');
  const answers=current.answers.slice();
  const cut=1+Math.floor(Math.random()*2);
  for(const answer of [...answers.slice(cut),...answers.slice(0,cut)]){
    const b=document.createElement('button');
    b.textContent=answer;
    desk.querySelector('.labChoices').append(b);
    b.onclick=()=>{
      if(answer!==answers[0]){
        b.disabled=true; b.classList.add('try');
        care.help(true);record();
        message.textContent='沒關係，再試試看。';
        voice(unit.rule,{intro:'retry',mood:'hint'});
        return;
      }
      care.win();record();
      for(const choice of desk.querySelectorAll('.labChoices button'))choice.disabled=true;
      b.classList.add('pass');
      message.textContent='答對了！吉米果記下這次的學習腳印了。';
      voice(message.textContent,{mood:'win',intro:'smart'});
      const again=document.createElement('button');
      again.className='labNext';
      again.textContent='試試下一堂 ›';
      again.onclick=()=>{store.turns[subject]++;render()};
      message.append(again);
    };
  }
  record();
  care=watchCare(message,{subject,grade:1,skill:'s111',topic:unit.title,rule:unit.rule,
    sandbox:true,resume:speak},{current,others:cards.filter(q=>q!==current)},GimmyGuide.stop,store);
  if(care.state?.level==='steady')speak();
}
document.querySelectorAll('[data-kid]').forEach(b=>b.onclick=()=>{kid=+b.dataset.kid;render()});
document.querySelectorAll('[data-subject]').forEach(b=>b.onclick=()=>{subject=b.dataset.subject;render()});
render();
