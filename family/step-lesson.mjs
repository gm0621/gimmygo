// The worker and the browser build the same lesson solely from the public
// curriculum. The link never carries an answer, a child ID or their history.
import {methods} from '../tutor/memory.mjs?v=78';
import {cues} from '../tutor/teaching.mjs?v=79';
import {source} from './coach.mjs?v=78';
import {practiceBank,getBook} from '../school/books.mjs?v=26';
import {mathPool} from '../school/math-pool.mjs?v=26';
import {listeningPool} from '../school/listening-pool.mjs?v=26';
import {explain} from '../school/exam-notes.mjs?v=26';
import {english} from '../classroom/english.mjs?v=20';
import {math} from '../classroom/math.mjs?v=20';
import {signal,cargo} from '../world/repairs.mjs?v=75';

function bookUnit(subject,grade,skill,topics){
  const publishers=subject==='math'?['kang','hanlin','nani']:['kang','hanlin','nani','hess'];
  const prefix=subject+'.'+grade+'.';
  const recent=topics.map(t=>t.key).find(k=>{
    const parts=k.split('.');
    return k.startsWith(prefix)&&parts.length===5&&['1','2'].includes(parts[2])&&publishers.includes(parts[3])&&parts[4]===skill;
  });
  if(recent)return recent;
  for(const publisher of publishers)for(const term of [1,2]){
    if(getBook(subject,publisher,grade,term).order.includes(skill))return prefix+term+'.'+publisher+'.'+skill;
  }
  // A custom selection need not be in a standard edition's order.
  return prefix+'1.gimmy.'+skill;
}
export function stepSpec(t,topics=[]){
  const {subject,grade,id}=t;
  if(!['english','math'].includes(subject)||!Number.isInteger(grade)||grade<1||grade>7||typeof id!=='string')return;
  const prefix=subject+'.'+grade+'.';
  let unit;
  if(/^s[1-6][12][1-4]$/.test(id)&&Number(id[1])===grade)unit=prefix+id[2]+'.free.'+id.slice(1);
  else if(grade<=6&&id.startsWith('b'+grade+'.')&&Object.hasOwn(practiceBank(subject,'kang'),id.slice(3)))
    unit=bookUnit(subject,grade,id.slice(3),topics);
  else if(id.startsWith('r')&&(subject==='math'?math:english).some(r=>r[0]===id.slice(1)))unit=prefix+'story.'+id.slice(1);
  else if(grade<=6&&id==='d'+grade)unit=prefix+'daily.daily0';
  if(!unit)return;
  const method=[t.method,t.fallback].find(k=>typeof k==='string'&&Object.hasOwn(methods,k))||
    (subject==='math'?'v':'s');
  return {subject,grade,id,unit,method};
}
function daily(subject,grade){
  const items=Array.from({length:10},(_,seed)=>{
    if(subject==='english'){
      const {line,hint,target,choices}=signal({seed},grade);
      return {prompt:'根據英文找出正確的箱子。',voice:line,tip:hint,
        answers:[target.label,...choices.filter(c=>c!==target).map(c=>c.label)]};
    }
    const {question,need,hint,work}=cargo({seed,part:'燈塔',item:'燈石'},grade);
    return {prompt:question,tip:hint,work,answers:[need,need+1,need+2]};
  });
  return {title:subject==='math'?'每日任務 · 補給計算':'每日任務 · 辨認箱子',items};
}
function curriculum({id,subject,grade,unit}){
  if(id[0]==='d')return daily(subject,grade);
  if(id[0]==='r'){
    const [,title,tip,work,,...examples]=(subject==='math'?math:english).find(r=>r[0]===id.slice(1));
    return {title,items:examples.map(([prompt,right,a,b])=>({prompt,answers:[right,a,b],work,tip}))};
  }
  const data=source({key:unit,subject});
  if(!data)return;
  const {skill,title,tip}=data;
  const pool=id[0]==='b'?(subject==='math'?mathPool:listeningPool)[skill]:[];
  const items=[...data.items,...(pool||[])].map((q,i)=>{
    const hint=q.tip||tip;
    const work=q.work||explain({...q,tip:hint,skill,id:skill+'-'+i});
    const extras=q.spec?.[0]==='schedule'?'船班時間為 '+q.spec.slice(1).join('、')+'。\n':'';
    const clip=q.clip||(id[0]==='b'&&subject==='english'?(data.audio||skill)+'-'+i:undefined);
    return {...q,clip,tip:hint,work,prompt:extras+q.prompt};
  });
  return {title,items};
}
const garden=(a,b,edge)=>({
  prompt:`花園長 ${a} 公尺、寬 ${b} 公尺。`+(edge?'圍一圈需要幾公尺的柵欄？':'鋪滿草皮需要幾平方公尺？'),
  answers:edge?[(a+b)*2,a*b,a+b]:[a*b,(a+b)*2,a+b],
  tip:edge?'手指沿外框走一圈，四條邊都要走到。':'想一想，每排有幾格？一共有幾排？',
  work:edge?`四邊相加，${a}＋${b}＋${a}＋${b}＝${(a+b)*2} 公尺。`:`每排 ${a} 格，有 ${b} 排，${a}×${b}＝${a*b} 平方公尺。`
});
function makeQuestion(q,index){
  const choices=[...new Set(q.answers.map(String))].slice(0,3);
  const correct=index%choices.length;
  choices.splice(correct,0,choices.shift());
  return {prompt:q.prompt,voice:q.voice||'',clip:q.clip,choices,correct,hint:q.tip||q.work,
    reason:q.work||q.tip};
}
export function lessonFor(spec,round=0){
  if(!spec||typeof spec.unit!=='string'||!Number.isInteger(round)||round<0||round>99)return;
  const checked=stepSpec(spec,[{key:spec.unit}]);
  if(!checked||checked.unit!==spec.unit||checked.method!==spec.method)return;
  const {subject,method,id}=checked;
  const {title,items}=curriculum(checked);
  const shapes=subject==='math'&&id.endsWith('.m95');
  const demo=shapes?garden(4,3,true):items[0];
  const rest=items.slice(1).filter(q=>q.prompt!==demo.prompt||q.voice!==demo.voice);
  if(rest.length<2)return;
  const pair=shapes?[garden(5+round%3,3,true),garden(6+round%3,4,false)]:
    [0,1].map(i=>rest[(round*2+i)%rest.length]);
  if(pair[1].prompt===pair[0].prompt&&pair[1].voice===pair[0].voice){
    pair[1]=rest.find(q=>q.prompt!==pair[0].prompt||q.voice!==pair[0].voice)||pair[1];
  }
  // Tiny banks have just three distinct items. Rotate the spare example
  // into the quiz when the previous transfer question becomes the warm-up.
  let example=demo;
  if(spec.swap===1||spec.swap===2){
    const i=spec.swap-1;
    example=pair[i];
    pair[i]=demo;
  }
  const model=makeQuestion(example,1);
  const mathClass=subject==='math';
  const clue=shapes?'圍柵欄看外框，鋪草皮看裡面。':model.hint;
  const cards=shapes?['長 4 公尺','寬 3 公尺','圍一圈']:cues(example,mathClass);
  const height=id.endsWith('.height')&&subject==='english';
  const first=height?'聽我念一遍。把手舉高，跟著我說 tall！':mathClass?'先找題目要我們算什麼。':'先讀一遍，找出最重要的字。';
  const steps={
    v:[['看圖找線索',shapes?'想像你在花園門口。沿著綠色的外框走一圈吧！':'看著小卡，指一指題目的線索。',cards],
      ['把線索連起來',clue],['跟我核對',model.reason]],
    s:[['先讀題目',first],['只想第一步',clue],['把答案說出來',height?'I’m tall. 就是「我個子高」。換成 short，試試看把手放低。':model.reason]],
    e:[['看我示範',model.reason],['找出原因',clue],['換你教我',mathClass?'用自己的話告訴我，為什麼這樣算？':'試著說給我聽，哪個字幫你找到答案？']]
  }[method];
  return {title,method,steps,model,shapes,questions:pair.map((q,i)=>makeQuestion(q,round+1+i))};
}

export function gradeRound(spec,{round,attempt,choices,hints},time,answeredAt=time){
  if(!Array.isArray(choices)||!Array.isArray(hints)||choices.length!==2||hints.length!==2||
    !hints.every(h=>typeof h==='boolean')||!Number.isInteger(round))return;
  const lesson=lessonFor(spec,round);
  if(!lesson||!lesson.questions.every((q,i)=>Number.isInteger(choices[i])&&choices[i]>=0&&choices[i]<q.choices.length))return;
  const {subject,grade,unit:mailUnit}=spec;
  const [, ,part,edition,skill]=mailUnit.split('.');
  const story=['story','daily'].includes(part),unit=story?edition:skill;
  const area=story?part:edition==='free'?'school':'book';
  const base={time,subject,grade,term:story?0:+part,publisher:story?'':edition};
  const marks=lesson.questions.map((q,i)=>choices[i]===q.correct);
  const right=marks.filter(Boolean).length,help=hints.filter(Boolean).length;
  const id='fp-'+attempt;
  const mailQuiz={right,hints:help,marks,hinted:hints,answeredAt,footprint:spec.method,round,swap:spec.swap||0};
  const events=[{...base,id,area,unit,kind:'activity',task:'mail-quiz',title:lesson.title,helped:right<2||help>0,mailQuiz}];
  lesson.questions.forEach((q,i)=>{
    if(marks[i])return;
    const answer=q.choices[q.correct],prompt=(q.voice?q.voice+'\n':'')+q.prompt;
    const key='mail:'+mailUnit+':'+prompt+':'+answer;
    events.push({...base,id:id+'-'+i,kind:'drill',task:'mail-miss',key,success:false,answeredAt,mailUnit,
      item:{key,number:i+1,skill:unit,title:lesson.title,prompt,voice:q.voice,choices:q.choices,answer,selected:q.choices[choices[i]],reason:q.reason}});
  });
  return events;
}
