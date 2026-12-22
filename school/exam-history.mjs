import {streakAfter} from './guidance.mjs?v=40';
import {applyReview,validReview,scheduleAfter} from './retention.mjs?v=34';
import {markPaper,examScope,restorePaper} from './exam.mjs?v=26';
import {explain} from './exam-notes.mjs?v=26';

const space=globalThis.GimmyStore?.space||'';
export const historyDB=space+'gimmygo.exam.history.v1';
const table='entries';
const prefix=historyDB+'.entry.';
export const newID=()=>globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);
export const scopeKey=r=>[r.subject,r.grade,r.term,r.publisher].join('.');
export const unitKey=(r,skill)=>scopeKey(r)+'.'+skill;
const identity=(r,key)=>scopeKey(r)+'/'+key;
const contentKey=q=>JSON.stringify([q.skill,q.voice||'',q.prompt,q.answers[0]]);

// Commit each submission under a stable id. The archived questions stay
// readable even after a textbook mapping or a question bank changes.
export function recordOf(meta,session,parent=null){
  const {subject,grade,term,publisher,series,groups}=meta;
  const {paper,answers,submission}=session;
  const {score,right,total,skipped,misses}=markPaper(paper,answers);
  const units=new Map(),correct=[],mistakes=[];
  for(const [i,q] of paper.entries()){
    const {skill,title}=q;
    if(!units.has(skill))units.set(skill,{skill,title,label:groups.find(g=>g.skill===skill).label,right:0,total:0,skipped:0});
    const unit=units.get(skill);
    unit.total++;
    const key=contentKey(q);
    if(!misses.includes(i)){
      unit.right++;
      correct.push(key);
      continue;
    }
    const selected=q.choices[answers[i]]??null;
    if(selected===null)unit.skipped++;
    mistakes.push({key,skill,title,number:i+1,prompt:q.prompt,voice:q.voice,src:q.src,
      schedule:q.spec?.[0]==='schedule'?q.spec.slice(1):null,selected,answer:q.answers[0],
      choices:[...q.choices],reason:explain(q)});
  }
  return {id:submission.id,time:submission.time,legacy:!!submission.legacy,
    kind:parent?'redo':'exam',parent,subject,grade,term,publisher,series,
    score,right,total,skipped,units:[...units.values()],correct,mistakes};
}

export function correction(owner,item,choice){
  const {subject,grade,term,publisher}=owner;
  return {id:newID(),time:Date.now(),kind:'drill',subject,grade,term,publisher,
    parent:owner.id,key:item.key,choice,success:choice===item.answer};
}

// A Sunday evening miss and later practice can share the same Monday timestamp.
export const byTime=(a,b)=>a.time-b.time||
  (a.answeredAt??a.mailQuiz?.answeredAt??a.time)-(b.answeredAt??b.mailQuiz?.answeredAt??b.time)||
  Number(b.task==='mail-miss')-Number(a.task==='mail-miss')||
  (a.task==='spaced'&&b.task==='spaced'?(a.id<b.id?-1:a.id>b.id?1:0):0);
export function trainingEntry(note,practice){
  const {exam:r,item}=note,now=Date.now();
  return {id:newID(),kind:'drill',task:'similar',time:Math.max(now,r.time),answeredAt:now,
    subject:r.subject,grade:r.grade,term:r.term,publisher:r.publisher,mailUnit:r.mailUnit,
    key:item.key,parent:r.id,success:practice.success,practice};
}

export function summarize(rows,{onPractice,onCorrection}={}){
  const exams=[],units=new Map(),notes=new Map(),reviews=[];
  for(const r of [...rows].sort(byTime)){
    if(r.kind==='drill'){
      const key=identity(r,r.key),note=notes.get(key);
      if(r.task==='mail-miss'){
        notes.set(key,{exam:r,item:r.item,unit:r.mailUnit,resolved:false,times:(note?.times||0)+1,
          rounds:note?.rounds||0,missed:note?.missed||[]});
        continue;
      }
      if(r.task==='spaced'){
        if(applyReview(note,r)){
          note.streak=0;
          reviews.push({event:r,unit:note.unit,title:note.item.title});
        }
        continue;
      }
      if(r.task==='similar'){
        if(!note||note.exam.id!==r.parent)continue;
        onPractice?.(r,note);
        note.rounds=(note.rounds||0)+1;
        note.streak=streakAfter(note.streak,r.practice);
        note.practice=r.practice;
        if(r.success&&!note.plan&&!note.retained){
          note.plan=scheduleAfter(r);
          note.reopened=null;
        }
        const missed=new Map((note.missed||[]).map(m=>[m.prompt,m]));
        for(const m of r.practice.mistakes)missed.set(m.prompt,m);
        note.missed=[...missed.values()];
      }
      if(note&&r.task!=='similar'){
        note.streak=0;
        if(!r.task&&r.parent===note.exam.id&&note.item.choices.includes(r.choice))onCorrection?.(r,note);
      }
      if(note&&!r.success){note.plan=null;note.retained=false}
      if(note&&note.resolved!==r.success){note.resolved=r.success;note.checked=r.time;if(r.success)note.reopened=null}
      continue;
    }
    if(r.kind==='exam'){
      exams.push(r);
      for(const u of r.units){
        const key=unitKey(r,u.skill);
        if(!units.has(key))units.set(key,{key,right:0,total:0,skipped:0,attempts:0});
        const row=units.get(key);
        row.right+=u.right;row.total+=u.total;row.skipped+=u.skipped;row.attempts++;
        row.errors=row.total-row.right;
        row.previous=row.latest;row.latest=u;row.exam=r;
      }
    }
    for(const id of r.correct){
      const note=notes.get(identity(r,id));
      if(note&&!note.resolved){note.resolved=true;note.checked=r.time;note.reopened=null}
    }
    for(const item of r.mistakes){
      const key=identity(r,item.key),prev=notes.get(key);
      notes.set(key,{exam:r,item,unit:unitKey(r,item.skill),resolved:false,
        times:(prev?.times||0)+(r.kind==='exam'?1:0)});
    }
  }
  const notebook=[...notes.values()].sort((a,b)=>(b.reopened||b.exam.time)-(a.reopened||a.exam.time)||a.item.number-b.item.number);
  const pending=notebook.filter(n=>!n.resolved);
  for(const n of pending){
    const u=units.get(n.unit);
    if(u)u.pending=(u.pending||0)+1;
  }
  const topics=[...units.values()].sort((a,b)=>b.errors-a.errors||a.right/a.total-b.right/b.total||b.exam.time-a.exam.time);
  return {exams,topics,notebook,pending,reviews,average:exams.length?Math.round(exams.reduce((n,r)=>n+r.score,0)/exams.length):null};
}

function transact(row,dbName=historyDB){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open(dbName,1);
    request.onupgradeneeded=()=>request.result.createObjectStore(table,{keyPath:'id'});
    request.onblocked=()=>reject(new Error('History is blocked'));
    request.onerror=()=>reject(request.error);
    request.onsuccess=()=>{
      const db=request.result;
      try{
        const tx=db.transaction(table,row?'readwrite':'readonly'),store=tx.objectStore(table);
        const action=row?store.put(row):store.getAll();
        tx.oncomplete=()=>resolve(action.result);
        tx.onabort=()=>reject(tx.error);
      }catch(e){reject(e)}
      finally{db.close()}
    };
  });
}

export async function saveEntry(record,dbName=historyDB,notify=true){
  try{
    await transact(record,dbName);
    if(record.kind==='activity')try{localStorage.removeItem(dbName+'.entry.'+record.id)}catch{}
  }
  catch{localStorage.setItem(dbName+'.entry.'+record.id,JSON.stringify(record))}
  if(notify&&space)window.dispatchEvent(new Event('gimmy-dirty'));
}

// Ignore a damaged entry without hiding the rest of the child's history.
export function readable(r){
  if(r?.kind==='drill'&&(r.task==='mail-miss'||r.task==='similar'||r.task==='spaced')){
    const m=r.item,p=r.practice;
    if(typeof r.id!=='string'||!Number.isFinite(r.time)||typeof r.key!=='string'||typeof r.success!=='boolean'||
      !['english','math'].includes(r.subject)||!Number.isInteger(r.grade)||r.grade<1||r.grade>7||
      ![0,1,2].includes(r.term)||typeof r.publisher!=='string'||!/^[a-z]{0,12}$/.test(r.publisher))return false;
    if(r.task==='spaced')return validReview(r);
    if(r.task==='mail-miss')return typeof r.mailUnit==='string'&&r.mailUnit.startsWith(r.subject+'.'+r.grade+'.')&&
      m?.key===r.key&&[1,2].includes(m.number)&&[m.prompt,m.answer,m.selected,m.title,m.skill,m.reason].every(s=>typeof s==='string')&&
      Array.isArray(m.choices)&&m.choices.includes(m.answer)&&m.choices.includes(m.selected)&&!r.success;
    return typeof r.parent==='string'&&[0,1,2,3].includes(p?.right)&&[0,1,2,3].includes(p.hints)&&
      r.success===(p.right===3&&!p.hints)&&Array.isArray(p.mistakes)&&p.mistakes.length===3-p.right&&
      p.mistakes.every(m=>m&&[m.prompt,m.answer,m.selected,m.reason].every(s=>typeof s==='string'));
  }
  if(!r||typeof r.id!=='string'||!Number.isFinite(r.time)||
    !['english','math'].includes(r.subject)||!Number.isInteger(r.grade)||r.grade<1||r.grade>6||
    ![1,2].includes(r.term)||!/^[a-z]+$/.test(r.publisher))return false;
  if(r.kind==='drill')return typeof r.key==='string'&&typeof r.success==='boolean';
  return ['exam','redo'].includes(r.kind)&&Number.isInteger(r.score)&&r.score>=0&&r.score<=100&&
    [r.right,r.skipped,r.total].every(Number.isInteger)&&r.total>0&&
    Array.isArray(r.correct)&&Array.isArray(r.units)&&r.units.every(u=>u&&
      [u.total,u.right,u.skipped].every(Number.isInteger)&&u.total>0)&&
    Array.isArray(r.mistakes)&&r.mistakes.every(m=>m&&Number.isInteger(m.number)&&typeof m.key==='string'&&
      Array.isArray(m.choices)&&m.choices.includes(m.answer));
}

export function isActivity(r){
  return r?.kind==='activity'&&typeof r.id==='string'&&Number.isFinite(r.time)&&
    ['english','math'].includes(r.subject)&&Number.isInteger(r.grade)&&r.grade>=1&&r.grade<=7&&
    ['school','book','story','review','teach','daily'].includes(r.area)&&
    typeof r.title==='string'&&r.title.length>0&&r.title.length<=96&&
    typeof r.unit==='string'&&/^[a-zA-Z0-9._-]{1,48}$/.test(r.unit)&&
    typeof r.task==='string'&&typeof r.helped==='boolean'&&[0,1,2].includes(r.term)&&
    typeof r.publisher==='string'&&/^[a-z]{0,12}$/.test(r.publisher);
}
export const isEvent=r=>readable(r)||isActivity(r);

export async function readEntries(includeActivities=false){
  const byId=new Map();
  const valid=includeActivities?isEvent:readable;
  let available=false;
  try{
    const rows=await transact();
    for(const r of rows)if(valid(r))byId.set(r.id,r);
    available=true;
  }catch{/* Fall back to the storage used by older browsers. */}
  try{
    for(const key of Object.keys(localStorage)){
      if(key.startsWith(prefix)){
        try{
          const row=JSON.parse(localStorage.getItem(key));
          if(valid(row)&&key===prefix+row.id&&!byId.has(row.id))byId.set(row.id,row);
        }catch{/* Leave one unreadable entry alone. */}
      }
    }
    available=true;
  }catch{/* Local storage can be disabled independently. */}
  if(!available)throw new Error('Storage unavailable');
  return [...byId.values()].sort(byTime);
}

// v23 kept only the current paper per book, in the current tab. Use the
// import time (marked explicitly) when an original submission date is unknown.
export async function recoverSessions(){
  let keys;
  try{keys=Object.keys(sessionStorage)}catch{return}
  const pattern=/^gimmygo\.exam\.v1\.(english|math)\.([a-z]+)\.([1-6])\.([12])$/;
  for(const key of keys){
    if(!key.startsWith(space))continue;
    const parts=pattern.exec(key.slice(space.length));
    if(!parts)continue;
    let state;
    try{state=JSON.parse(sessionStorage.getItem(key))}catch{continue}
    if(![state?.original,state].some(s=>s?.finished===true&&!s.submission?.saved))continue;
    const [,subject,publisher,y,t]=parts,grade=Number(y),term=Number(t);
    const {bookKey,publishersFor}=await import('./books.mjs?v=26');
    if(!Object.hasOwn(publishersFor(subject),publisher))continue;
    let custom,here;
    try{custom=JSON.parse(localStorage.getItem(space+bookKey(subject)))?.custom}catch{/* Optional mapping. */}
    if(publisher==='free'){
      const units=subject==='math'?(await import('./math.mjs?v=20')).mathUnits:(await import('./english.mjs?v=20')).englishUnits;
      const {catalogue}=await import('./course.mjs?v=20');
      here=catalogue(subject,units).filter(u=>u.grade===grade&&u.term===term);
    }
    const meta={subject,publisher,grade,term};
    const {series,groups}=examScope({...meta,custom,here});
    for(const raw of [state.original,state]){
      if(!raw?.finished||raw.submission?.saved)continue;
      const session=restorePaper(groups,raw);
      if(!session)continue;
      if(!raw.submission)raw.submission={id:newID(),time:Date.now()-(raw===state?0:1),legacy:true};
      session.submission=raw.submission;
      sessionStorage.setItem(key,JSON.stringify(state));
      await saveEntry(recordOf({...meta,series,groups},session,raw===state?state.original?.submission?.id:null));
      raw.submission.saved=true;
      sessionStorage.setItem(key,JSON.stringify(state));
    }
  }
}
