import {footprints} from './footprints.mjs?v=79';
import {stepSpec} from './step-lesson.mjs?v=79';
import {recallQueue} from './step-recall.mjs?v=82';
import {methods,memoryKey} from '../tutor/memory.mjs?v=78';
import {reviewSummary} from './review-summary.mjs?v=82';
import {weeklyGames} from './weekly-games.mjs?v=95';
import {guides,ratings} from './coach.mjs?v=78';
import {isEvent,summarize,byTime,unitKey,scopeKey} from '../school/exam-history.mjs?v=34';

const day=86400000,shift=8*3600000;
export const civil=ms=>Math.floor((ms+shift)/day);
export const midnight=n=>n*day-shift;
export const iso=n=>new Date(n*day).toISOString().slice(0,10);
export const monday=n=>n-((n+3)%7+7)%7;
export const short=n=>{const d=new Date(n*day);return (d.getUTCMonth()+1)+'/'+d.getUTCDate()};
export const subjects={english:'英文',math:'數學'};
export const areas={school:'學校同步',book:'課本練習',story:'故事任務',review:'智慧複習',teach:'換你當老師',daily:'每日任務'};
export const grades=['','小一','小二','小三','小四','小五','小六','國一銜接'];
const editions={kang:'康軒',hanlin:'翰林',nani:'南一',hess:'何嘉仁',free:'自主學習'};
function book(r){
  return grades[r.grade]+(['','上','下'][r.term]||'')+(Object.hasOwn(editions,r.publisher)?' · '+editions[r.publisher]:'');
}
export function period(now,requested){
  const today=civil(now),current=monday(today);
  let start=current;
  if(/^\d{4}-\d\d-\d\d$/.test(requested)){
    const n=Date.parse(requested+'T00:00:00Z')/day;
    if(Number.isFinite(n)&&n>=Date.UTC(2000,0,1)/day&&n<=today)start=monday(n);
  }
  const end=Math.min(today,start+6);
  return {today,current,start,end,from:midnight(start),to:Math.min(now+1,midnight(end+1))};
}
function comparable(r){
  return JSON.stringify([scopeKey(r),r.total,r.units.map(u=>u.skill).sort()]);
}
function examComparison(rows,previous){
  const exams=rows.filter(r=>r.kind==='exam'),last=exams.at(-1);
  if(!last)return null;
  const prior=previous.filter(r=>r.kind==='exam'&&comparable(r)===comparable(last)).at(-1);
  return {count:exams.length,score:last.score,prior:prior?.score,book:book(last),total:last.total};
}
// A Sunday-night practice belongs to the next report even before Monday.
export function practiceWeek(now,sourceWeek){
  const week=monday(civil(now));
  const upcoming=week+(now>=midnight(week+6)+20*3600000?7:0);
  return Number.isInteger(sourceWeek)?Math.max(upcoming,sourceWeek+7):upcoming;
}
export function stepResults(events){
  const rows=new Map();
  for(const r of events){
    const q=r.mailQuiz;
    if(r.task!=='mail-quiz'||!Object.hasOwn(methods,q?.footprint)||
      ![0,1,2].includes(q.right)||![0,1,2].includes(q.hints))continue;
    const key=activityKey(r);
    const old=rows.get(key);
    rows.set(key,{r,count:(old?.count||0)+1});
  }
  return [...rows.values()].map(({r,count})=>{
    const {right,hints,footprint}=r.mailQuiz;
    return subjects[r.subject]+' · '+r.title+'｜跟吉米果練了 '+count+' 回。最近用「'+methods[footprint]+'」後，換題答對 '+
      right+'/2 題，'+(hints?'有 '+hints+' 題用提示。':'沒有用提示。')+
      (right<2?'先到錯題本看看卡住的題目。':hints?'下次試著先不看提示。':'隔兩天換一題，請孩子說說做法。');
  });
}
function activityKey(r){
  if(['book','school'].includes(r.area))return unitKey(r,r.unit);
  return [r.subject,r.grade,r.area==='daily'?'daily':'story',r.unit].join('.');
}
function counts(rows,answers){
  const days=new Set(),topics=new Map();
  let activities=0,exams=0,corrections=0;
  const add=(key,r,title,area)=>{
    if(!topics.has(key))topics.set(key,{key,subject:r.subject,book:book(r),title,labels:new Set(),tasks:0,right:0,total:0});
    const t=topics.get(key);
    t.labels.add(area);
    return t;
  };
  for(const r of rows){
    days.add(civil(r.time));
    if(r.kind==='activity'){
      activities++;
      const t=add(activityKey(r),r,r.title,areas[r.area]);
      t.tasks++;
      const q=r.mailQuiz;
      if(r.task==='mail-quiz'&&q&&[0,1,2].includes(q.right)&&[0,1,2].includes(q.hints)){
        if(Object.hasOwn(methods,q.footprint)){
          t.labels.add('學習腳印練習');
          continue; // Counts and teaching method have their own report section.
        }
        t.labels.add('週報練習');
        t.mailQuiz={count:(t.mailQuiz?.count||0)+1,right:q.right,hints:q.hints};
      }
    }else if(r.kind==='exam'){
      exams++;
      for(const u of r.units){
        const t=add(unitKey(r,u.skill),r,u.title,'模擬考');
        t.right+=u.right;t.total+=u.total;
      }
    }else{
      if(!['mail-miss','spaced'].includes(r.task))corrections++;
      const units=r.kind==='redo'?r.units:[answers.get(scopeKey(r)+'/'+r.key)].filter(Boolean);
      for(const u of units){
        const t=add(r.mailUnit||unitKey(r,u.skill),r,u.title,r.task==='spaced'?'到期複習':r.task==='mail-miss'?'週報錯題':r.task==='similar'?'類似題':'錯題訂正');
        if(r.task==='similar')t.training={count:(t.training?.count||0)+1,...r.practice};
      }
    }
  }
  return {days:days.size,activities,exams,corrections,topics:[...topics.values()]};
}
export function quizSummary(t){
  const q=t.mailQuiz;
  const s=t.training;
  const practice=s?'類似題練了 '+s.count+' 回，最近一次答對 '+s.right+'/3 題，'+(s.hints?'有 '+s.hints+' 題看過提示。':'沒看提示。')+
    (s.right===3&&!s.hints?'這回能獨立完成。':'可以再練一回。'):'';
  if(!q)return practice;
  const attempts=q.count>1?`練了 ${q.count} 回，最近一次`:'';
  return `週報練習 · ${attempts}答對 ${q.right}/2 題，${q.hints?`有 ${q.hints} 題看過提示`:'沒看提示'}。`+practice;
}
const taskKey=r=>[activityKey(r),r.area,r.task].join('/');
function improvement(rows,prior){
  // The unit, exercise type and step must match. Rotating questions can differ.
  const latest=events=>new Map(events.filter(r=>r.kind==='activity'&&r.area!=='daily').map(r=>[taskKey(r),r]));
  const before=latest(prior),after=latest(rows);
  return [...new Set([...after].filter(([k,r])=>before.get(k)?.helped&&!r.helped).map(([,r])=>r.title))];
}
function priority(rows,start,history){
  const practice=new Map(),weak=new Map();
  // Evaluate progress at the end of the selected week, never with later corrections.
  const {notebook,pending}=history;
  const fixed=notebook.filter(n=>n.resolved&&n.checked>=start).length;
  for(const n of pending){
    if(!weak.has(n.unit))weak.set(n.unit,{key:n.unit,subject:n.exam.subject,title:n.item.title,
      book:book(n.exam),pending:0,recent:0,helped:0,skips:0});
    const u=weak.get(n.unit);
    u.pending++;
    if((n.reopened||n.exam.time)>=start)u.recent++;
    if(!n.reopened&&n.item.selected===null)u.skips++;
  }
  for(const r of rows){
    if(r.kind!=='activity'||r.time<start)continue;
    practice.set(taskKey(r),r);
  }
  for(const r of practice.values()){
    if(!r.helped)continue;
    const key=activityKey(r);
    if(!weak.has(key))weak.set(key,{key,subject:r.subject,title:r.title,book:book(r),
      pending:0,recent:0,helped:0,skips:0});
    const unit=weak.get(key);
    unit.helped++;
    if(r.task==='mail-quiz'&&r.mailQuiz?.right<2&&!r.mailQuiz.hints)unit.quizMiss=true;
  }
  const units=[...weak.values()].sort((a,b)=>b.recent-a.recent||b.pending-a.pending||b.helped-a.helped);
  return {units,pending:pending.length,fixed};
}
// A vote refers to the report whose card was practised. On the next report
// use only that same unit's new work, even when comparing partial weeks.
export const feedbackDeadline=start=>midnight(start+13)+20*3600000;
function followUps(feedback,range,valid,here,answers,subject){
  const last=iso(range.start-7),votes=new Map();
  for(const f of feedback){
    if(f?.week!==last||!Object.hasOwn(ratings,f.level)||!Number.isFinite(f.updated)||
      f.updated<midnight(range.start-7)||f.updated>=range.to||f.updated>=feedbackDeadline(range.start-7))continue;
    if(!votes.has(f.unit)||votes.get(f.unit).updated<f.updated)votes.set(f.unit,f);
  }
  if(!votes.size)return [];
  const known=new Map(counts(valid,answers).topics.map(t=>[t.key,t]));
  const result=new Map(),steps=new Map();
  for(const [key,{level,topic}] of votes){
    // A repeated follow-up can outlive the two weeks of activity included in mail.
    const t=known.get(key)||(topic?.title&&Object.hasOwn(subjects,topic.subject)&&key.startsWith(topic.subject+'.')?
      {key,title:topic.title,subject:topic.subject,book:book(topic)}:null);
    if(!t||(subject!=='all'&&subject!==t.subject))continue;
    result.set(key,{key,subject:t.subject,title:t.title,book:t.book,
      evidence:{level,solo:0,helped:0,right:0,total:0,fixed:0,attempts:0}});
  }
  for(const r of here){
    if(r.kind==='activity'){
      steps.set(taskKey(r),r);
      continue;
    }
    if(r.kind==='drill'){
      if(r.task==='mail-miss')continue;
      const item=answers.get(scopeKey(r)+'/'+r.key);
      const e=item&&result.get(r.mailUnit||unitKey(r,item.skill))?.evidence;
      if(e&&r.task==='spaced'){e[r.success?'solo':'helped']++;if(!r.success)e.reviewMiss=true}
      else if(e){e.attempts++;if(r.success)e.fixed++}
      continue;
    }
    for(const u of r.units){
      const e=result.get(unitKey(r,u.skill))?.evidence;
      if(!e)continue;
      if(r.kind==='exam'){e.right+=u.right;e.total+=u.total}
      else{e.fixed+=u.right;e.attempts+=u.total}
    }
  }
  for(const r of steps.values()){
    const e=result.get(activityKey(r))?.evidence;
    if(e){
      e[r.helped?'helped':'solo']++;
      if(r.task==='mail-quiz'&&r.mailQuiz?.right<2&&!r.mailQuiz.hints)e.quizMiss=true;
    }
  }
  return [...result.values()];
}
export function report(events,now=Date.now(),requested='',subject='all',feedback=[],state,gameAnchors){
  const range=period(now,requested),{start,end,from,to}=range;
  const seen=new Set(),scoped=events.filter(r=>{
    if(!isEvent(r)||r.legacy||r.time>=to||seen.has(r.id)||(subject!=='all'&&subject!==r.subject))return false;
    seen.add(r.id);return true;
  }).sort(byTime);
  const games=weeklyGames(range,book,gameAnchors);
  const history=summarize(scoped.filter(r=>r.kind!=='activity'),{onPractice:games.observe});
  const accepted=new Set(history.reviews.map(item=>item.event));
  const valid=scoped.filter(r=>r.task!=='spaced'||accepted.has(r));
  const here=valid.filter(r=>r.time>=from);
  const priorFrom=midnight(start-7),priorTo=midnight(end-6);
  const previous=valid.filter(r=>r.time>=priorFrom&&r.time<priorTo);
  const answers=new Map();
  for(const r of valid)for(const m of (r.task==='mail-miss'?[r.item]:r.kind==='exam'||r.kind==='redo'?r.mistakes:[]))
    answers.set(scopeKey(r)+'/'+m.key,m);
  const current=counts(here,answers),prior=counts(previous,answers);
  const days=Array.from({length:7},(_,i)=>{
    const n=start+i,list=here.filter(r=>civil(r.time)===n);
    return {n,label:'一二三四五六日'[i],future:n>end,
      english:list.filter(r=>r.subject==='english').length,math:list.filter(r=>r.subject==='math').length};
  });
  const courses=Object.keys(subjects).filter(s=>subject==='all'||subject===s).map(s=>{
    const select=r=>r.subject===s;
    const rows=here.filter(select),before=previous.filter(select),topics=current.topics.filter(select);
    const diff=rows.filter(r=>r.kind==='activity').length-before.filter(r=>r.kind==='activity').length;
    return {subject:s,topics,comparison:examComparison(rows,before),improved:improvement(rows,before),diff,baseline:before.some(r=>r.kind==='activity'),
      activities:rows.filter(r=>r.kind==='activity').length,corrections:rows.filter(r=>r.kind==='drill'&&!['mail-miss','spaced'].includes(r.task)||r.kind==='redo').length};
  });
  const memory=Object.fromEntries(courses.map(({subject:s})=>[s,state?.[memoryKey(s)]?.tutorMemory]));
  const scheduledSteps=recallQueue({memory,events:scoped},range.to-1,range.to-1);
  const trail=footprints(state,courses.map(c=>c.subject),from,to,priorFrom,priorTo);
  for(const t of trail)if(t.kind==='help')t.lesson=stepSpec(t,current.topics);
  return {range,days,current,prior,courses,trail,stepResults:stepResults(here),games:games.finish(history),reviews:reviewSummary(history,range,here,scheduledSteps),...priority(valid,from,history),followUps:followUps(feedback,range,valid,here,answers,subject),
    hasPrior:!!previous.length,empty:!here.length,
    earlier:valid.some(r=>r.time<from),unknown:events.some(r=>r.legacy&&(subject==='all'||r.subject===subject))};
}

export function plan(r,subject='all'){
  const cards=guides(r,subject);
  const parts=cards.map(t=>t.title+' · '+t.ask);
  if(parts.length<3)parts.push(cards[0].again);
  if(parts.length<3)parts.push(cards[0].check);
  return parts;
}
