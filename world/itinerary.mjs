import {mostMissed} from './trip-links.mjs?v=65';
import {catalogue,schoolKey,progress,pending,stages} from '../school/course.mjs?v=20';
import {englishUnits} from '../school/english.mjs?v=20';
import {mathUnits} from '../school/math.mjs?v=20';
import {bookKey,getBook,publishersFor,practiceStatus,selectChapter} from '../school/books.mjs?v=26';
import {topics,storageKey,recommend,dayNumber} from '../classroom/plan.mjs?v=20';
import {english} from '../classroom/english.mjs?v=20';
import {math} from '../classroom/math.mjs?v=20';
import {summarize,readable,isActivity} from '../school/exam-history.mjs?v=41';
import {taiwanDay,scheduled,dueNow} from '../school/retention.mjs?v=34';

const subjects=['english','math'];
const library={english:catalogue('english',englishUnits),math:catalogue('math',mathUnits)};
const story={english:topics('english',english),math:topics('math',math)};
const validGrade=n=>Number.isInteger(n)&&n>=1&&n<=6;
const validTerm=n=>n===1||n===2;
const stamp=r=>Number.isFinite(r.answeredAt)?r.answeredAt:
  Number.isFinite(r.mailQuiz?.answeredAt)?r.mailQuiz.answeredAt:r.time;
const latest=list=>list.reduce((best,r)=>!best||stamp(r)>stamp(best)?r:best,null);

function level(read,rows,profile){
  if(typeof profile==='string'&&/^[1-6][12]$/.test(profile))return {grade:+profile[0],term:+profile[1]};
  const prefs=subjects.map(s=>read(schoolKey(s)+'.selection'))
    .filter(p=>validGrade(p.grade)&&validTerm(p.term))
    .map(p=>({...p,time:Number.isFinite(p.at)?p.at:0}));
  const school=rows.filter(r=>validGrade(r.grade)&&validTerm(r.term)&&
    (r.kind==='exam'||r.kind==='activity'&&['school','book'].includes(r.area)&&r.adventure!=='review'));
  const last=latest([...prefs,...school])||latest(rows.filter(r=>validGrade(r.grade)));
  const fallback=read('gimmygo.post.v1').grade;
  return {grade:last?.grade||(validGrade(fallback)?fallback:1),term:validTerm(last?.term)?last.term:1};
}
const label=s=>s==='english'?'英文':'數學';
function course(subject,grade,term,publisher,detail){
  return 'school/?v=65&subject='+subject+'&grade='+grade+'&term='+term+'&publisher='+publisher+detail;
}

// The same book resolver powers school mode, including teacher pins,
// manually paired catalogs and editions with different audio recordings.
function lesson(subject,grade,term,read,day,localDay){
  const books=read(bookKey(subject)),p=books.publisher,pubs=publishersFor(subject);
  const reviews=[];
  let task;
  if(typeof p==='string'&&p!=='free'&&Object.hasOwn(pubs,p)){
    const {chapters,id}=getBook(subject,p,grade,term,books.custom);
    const state=Object.fromEntries(chapters.map(c=>[c.skill,practiceStatus(books.progress?.[c.skill],c)]));
    const pin=books.pinned?.[id],last=books.last?.[id];
    const active=selectChapter(chapters,state,last,pin);
    const make=(c,why)=>({subject,title:c.title,why:pubs[p]+' · '+why,minutes:4,
      path:course(subject,grade,term,p,'&chapter='+c.n)});
    if(active){
      const pinned=active.n===pin,finished=chapters.every(c=>state[c.skill]?.done);
      const chapterLabel=subject==='math'?' 單元':' 課';
      const pick=finished&&!pinned?chapters[day%chapters.length]:active;
      task=make(pick,pinned?'老師教到第 '+pick.n+chapterLabel:finished?'換題挑戰':'第 '+pick.n+chapterLabel+' · 練 2 題');
      for(const c of chapters)if(c!==pick&&state[c.skill]?.review)
        reviews.push({...make(c,'上次用過提示或答錯'),priority:3});
    }
  }
  const key=schoolKey(subject),records=read(key);
  const here=library[subject].filter(t=>t.grade===grade&&t.term===term);
  const free=(t,l,why,review=false)=>({subject,title:t.title,why,minutes:l===4?4:3,
    path:course(subject,grade,term,'free','&unit='+t.part+'&lesson='+l+(review?'&review=1':''))});
  if(!task){
    const last=read(key+'.last').id;
    const incomplete=t=>progress(records[t.id]).count<4;
    const next=here.find(t=>t.id===last&&incomplete(t))||here.find(incomplete);
    const pick=next||here[day%here.length],s=progress(records[pick.id]);
    const l=next?[1,2,3,4].find(i=>!(s.mask&(1<<(i-1)))):3;
    task=free(pick,l,(next?(s.count?'接著學':'第 '+pick.part+' 單元'):'再挑戰')+' · '+stages[l-1],!next);
  }
  for(const {topic:t,lesson:l} of pending(here,records,localDay)){
    const s=progress(records[t.id]);
    const item=free(t,l,s.need?'上次需要幫忙':'短課複習日',true);
    if(item.path.split('&review=')[0]!==task.path.split('&review=')[0])
      reviews.push({...item,priority:s.need?3:4});
  }
  const rows=recommend(story[subject],subject,k=>read('buddy1.'+k),read(storageKey(subject)),localDay,grade).pool;
  for(const t of rows){
    const warm=t.priority>=4;
    reviews.push({subject,title:t.name,why:warm?'同年級暖身':t.reason,minutes:2,
      priority:[3,4,4,5,6,7,7][t.priority],due:t.saved.due,
      path:'classroom/?v=65&subject='+subject+'&mode=review&grade='+grade+'&lesson='+t.id});
  }
  return {task,reviews};
}

function notebookMission(n,due){
  const subject=n.exam.subject;
  return {subject,title:n.item.title,why:due?'到期複習 · 1 題':n.streak>=2?'一步步學 · 再練 3 題':'錯題本 · 練 3 題',
    minutes:due?2:n.streak>=2?6:4,
    path:'school/progress.html?v=65&tab=mistakes&subject='+subject+'&view='+(due?'review':'pending')+'&unit='+encodeURIComponent(n.unit)};
}

// Rebuild complete days from the same evidence as the three cards, including
// a last answer followed by closing the tab. A chest is optional. Never mix
// grades, or combine an English lesson in one semester with math in another.
function storyDays(activities,practice,day){
  const days=new Set(),marks=new Map();
  function mark(r,bit){
    const when=taiwanDay(stamp(r)),key=when+'/'+r.grade;
    if(!validGrade(r.grade)||when>day||when<0)return;
    const mask=(marks.get(key)||0)|bit;
    marks.set(key,mask);
    if((mask&19)===19||(mask&28)===28)days.add(when);
  }
  for(const r of activities){
    if(isReview(r))mark(r,16);
    else if(validTerm(r.term)&&['school','book'].includes(r.area))
      mark(r,(r.subject==='math'?2:1)<<(r.term===1?0:2));
  }
  for(const r of practice)mark(r,16);
  return [...days].sort((a,b)=>a-b);
}
const isReview=r=>r.adventure==='review'||r.area==='review'||r.area==='teach';

// Rebuild stamps from completed work. Opening a page, tapping a hint or
// starting a set never completes a mission. A single event fills one slot.
export function itinerary({read,events=[],now=Date.now(),profile=''}){
  const day=taiwanDay(now),localDay=dayNumber(new Date(now));
  const rows=events.filter(r=>isActivity(r)||readable(r));
  const {grade,term}=level(read,rows,profile);
  const today=r=>r.grade===grade&&taiwanDay(stamp(r))===day;
  const allActivities=rows.filter(isActivity);
  const activities=allActivities.filter(today);
  const practiced=[];
  const practice=(r,n)=>practiced.push({...r,title:n.item.title});
  const history=summarize(rows.filter(readable),{
    onPractice:practice,onCorrection:practice
  });
  const units=subjects.map(subject=>lesson(subject,grade,term,read,day,localDay));
  const tasks=units.map(({task})=>{
    const done=latest(activities.filter(r=>r.subject===task.subject&&r.term===term&&
      ['book','school'].includes(r.area)&&r.adventure!=='review'));
    return {...task,slot:task.subject,done};
  });
  const due=scheduled(history.notebook).find(n=>n.exam.grade===grade&&dueNow(n,day));
  const pendingNote=history.pending.filter(n=>n.exam.grade===grade).sort(mostMissed)[0];
  const picks=units.flatMap(u=>u.reviews).sort((a,b)=>a.priority-b.priority||
    (a.due||0)-(b.due||0)||Number(a.subject===subjects[day%2])-Number(b.subject===subjects[day%2]));
  const warm=picks.filter(t=>t.priority===picks[0].priority);
  const review=due?notebookMission(due,true):pendingNote?notebookMission(pendingNote,false):
    picks[0].priority>=6?warm[day%warm.length]:picks[0];
  for(const r of history.reviews)practiced.push({...r.event,title:r.title});
  const done=latest([...activities.filter(isReview),...practiced.filter(today)]);
  tasks.push({...review,why:label(review.subject)+' · '+review.why,slot:'review',done});
  for(const t of tasks){
    t.href=t.path+'&today='+t.slot;
    if(t.done){
      t.title=t.done.title||'完成練習';
      t.why=t.done.helped||t.done.success===false?'已練習 · 還能再試':'今天完成了！';
    }
  }
  const count=tasks.filter(t=>t.done).length;
  return {grade,term,day,tasks,count,days:storyDays(allActivities,practiced,day),next:tasks.find(t=>!t.done),
    minutes:tasks.reduce((sum,t)=>sum+(t.done?0:t.minutes),0)};
}
