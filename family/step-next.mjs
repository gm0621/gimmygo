import {attempt,compare} from './step-report.mjs?v=81';
import {lessonFor,stepSpec} from './step-lesson.mjs?v=81';
import {cues} from '../tutor/teaching.mjs?v=79';

// This module is shared by the server and the fictional demo. Only the
// resulting curriculum coordinates and teaching cues go to the browser.
const same=(a,b)=>a&&b&&a.prompt===b.prompt&&a.voice===b.voice;
function nextPair(lesson,last,previous,focus){
  const start=last.round??0;
  let best;
  for(let offset=1;offset<=12;offset++){
    const round=(start+offset)%100;
    const next=lessonFor(lesson,round);
    const index=next.questions.findIndex(q=>same(q,focus));
    const swap=index<0?0:index+1;
    const pair=swap?lessonFor({...lesson,swap},round).questions:next.questions;
    const fresh=pair.filter(q=>!previous?.questions.some(old=>same(old,q))).length;
    if(!best||best.fresh<fresh)best={round,swap,fresh};
    if(fresh===2)break;
  }
  return best;
}

export function resumePlan({scope,events,stepSince,now,missed={}}){
  if(!scope||!Array.isArray(events)||!Number.isFinite(now)||!Number.isFinite(stepSince))return;
  const since=Math.max(stepSince,now-30*86400000),seen=new Set(),rows=[];
  for(const e of events){
    const row=attempt(e,since,now);
    if(!row||row.subject!==scope.subject||row.grade!==scope.grade||row.id!==scope.id||row.at<=missed[row.key]||seen.has(e.id))continue;
    seen.add(e.id);rows.push(row);
  }
  const history=rows.sort((a,b)=>a.at-b.at).slice(-10);
  const last=history.at(-1),before=history.at(-2);
  if(!last)return;
  const lesson=stepSpec(last,[{key:last.book}]);
  if(!lesson||!lessonFor(lesson))return;
  const clean=last.solo===2?(before?.solo===2?2:1):0;
  if(clean===2)return {clean,complete:true};
  const {leader,scores}=compare(history);
  const stuck=!clean&&before?.solo<2;
  const switchMode=stuck&&before.method===last.method;
  // Prefer the better supported method. Two difficult rounds with the
  // same explanation warrant a change even if it used to work well.
  const alternative=scores.find(t=>t.key!==last.method&&t.solo*2>t.total&&t.total>=4)?.key||
    (last.method==='v'?'s':last.method==='s'?'e':'v');
  lesson.method=clean?last.method:switchMode?alternative:leader||(last.solo?last.method:alternative);
  const wrong=last.marks.findIndex(mark=>!mark);
  const index=wrong>=0?wrong:last.hinted.findIndex(Boolean);
  const previous=last.round===null?null:lessonFor({...lesson,swap:last.swap},last.round);
  const focus=previous?.questions[index];
  const {round,swap}=nextPair(lesson,last,previous,focus||previous?.questions[0]);
  return {clean,lesson:{...lesson,swap},round,stuck,
    support:clean?'check':wrong>=0?'miss':'hint',
    change:lesson.method!==last.method,preferred:!!leader&&leader===lesson.method,
    ...(focus?{focus:{round:last.round,swap:last.swap,index}}:{})};
}

export function guidedLesson(plan,method=plan.lesson.method){
  const {lesson,round,focus,clean}=plan;
  const spec={...lesson,method};
  const quiz=lessonFor(spec,round);
  const previous=focus?lessonFor({...spec,swap:focus.swap},focus.round):null;
  const model=previous?.questions[focus?.index]||quiz.model;
  const math=spec.subject==='math';
  const height=!math&&spec.id.endsWith('.height');
  const trait=height&&model.voice?.match(/He's (tall|short|strong|thin)\./i)?.[1]?.toLowerCase();
  const gesture={tall:'把手往上舉',short:'把手往下放',thin:'雙手靠近一點',strong:'彎起手臂秀肌肉'}[trait];
  const rectangle=quiz.shapes&&model.prompt.match(/長 (\d+) 公尺、寬 (\d+) 公尺/);
  const grid=rectangle?[Number(rectangle[1]),Number(rectangle[2])]:null;
  const edge=grid&&model.prompt.includes('柵欄');
  const clue=grid?(edge?'手指沿著外框走一圈。兩條長邊、兩條短邊，要怎麼加起來？':
    '先數一排有幾格，再數有幾排。把每一排合起來，就知道要鋪幾格草皮。'):
    gesture&&model.voice.includes('Ben')&&!model.voice.includes('Lily')?
      '先找到 Ben，再聽 He’s 後面的字。聽到 '+trait+'，'+gesture+'。現在選出他的特徵。':model.hint;
  const cards=grid?['長 '+grid[0]+' 公尺','寬 '+grid[1]+' 公尺',edge?'圍一圈':'鋪滿裡面']:cues(model,math);
  const first=grid?(edge?'要圍柵欄，先找出花園的邊線。':'要鋪草皮，先看看花園裡面。'):
    math?'慢慢讀，先找出題目要算的量。':
    !model.clip?'先讀一遍，找出跟問題有關的字。':
    height&&model.voice?.includes('Ben')&&!model.voice.includes('Lily')?'先聽一遍，找找看句子在說誰。再聽一次，留意說到 Ben 的哪個特徵。':'先聽一句，找出跟問題有關的字。';
  const steps={
    s:[['先找第一個線索',first],['跟我做一步',clue],['說說你的方法',model.reason]],
    v:[['把線索排出來',grid?first:'指著下面的小卡，哪些線索要一起看？',cards],
      ['把線索連起來',clue,cards],['一起核對',model.reason]],
    e:[['看我示範一次',model.reason],['換你試同一題',clue],
      ['換你當小老師',math?'如果換一個數字，你會先算哪一步？':'是哪個字讓你選了這個答案？把它念給我聽。']]
  }[method];
  if(clean)steps[0]=['先自己想想',first,method==='v'?cards:undefined];
  return {...quiz,model,steps,grid,edge};
}

export function encouragement(plan){
  if(plan.clean)return '上回兩題都自己答對了！再完成一回，就能收下這枚腳印。';
  const where=plan.focus?'上回第 '+(plan.focus.index+1)+' 題':'上回這個觀念';
  const why=plan.support==='hint'?(plan.lesson.method==='e'?'用過提示，先看我示範，再換你做。':'用過提示，這次先自己找線索。'):'有點難，我們一起拆開來看。';
  return where+why+(plan.change?'這次換個說法試試！':plan.preferred?'我們用前幾次最順手的方法。':'');
}
