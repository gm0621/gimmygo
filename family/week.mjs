import {isEvent,summarize,unitKey,scopeKey} from '../school/exam-history.mjs?v=26';

const day=86400000,shift=8*3600000;
export const civil=ms=>Math.floor((ms+shift)/day);
export const midnight=n=>n*day-shift;
export const iso=n=>new Date(n*day).toISOString().slice(0,10);
export const monday=n=>n-((n+3)%7+7)%7;
export const short=n=>{const d=new Date(n*day);return (d.getUTCMonth()+1)+'/'+d.getUTCDate()};
export const subjects={english:'英文',math:'數學'};
export const areas={school:'學校同步',book:'課本練習',story:'故事任務',review:'智慧複習',teach:'換你當老師',daily:'每日任務'};
const grades=['','小一','小二','小三','小四','小五','小六','國一銜接'];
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
      add(activityKey(r),r,r.title,areas[r.area]).tasks++;
    }else if(r.kind==='exam'){
      exams++;
      for(const u of r.units){
        const t=add(unitKey(r,u.skill),r,u.title,'模擬考');
        t.right+=u.right;t.total+=u.total;
      }
    }else{
      corrections++;
      const units=r.kind==='redo'?r.units:[answers.get(scopeKey(r)+'/'+r.key)].filter(Boolean);
      for(const u of units)add(unitKey(r,u.skill),r,u.title,'錯題訂正');
    }
  }
  return {days:days.size,activities,exams,corrections,topics:[...topics.values()]};
}
const taskKey=r=>[activityKey(r),r.area,r.task].join('/');
function improvement(rows,prior){
  // The unit, exercise type and step must match. Rotating questions can differ.
  const latest=events=>new Map(events.filter(r=>r.kind==='activity'&&r.area!=='daily').map(r=>[taskKey(r),r]));
  const before=latest(prior),after=latest(rows);
  return [...new Set([...after].filter(([k,r])=>before.get(k)?.helped&&!r.helped).map(([,r])=>r.title))];
}
function priority(rows,start){
  const practice=new Map(),weak=new Map();
  const past=rows.filter(r=>r.kind!=='activity');
  // Evaluate progress at the end of the selected week, never with later corrections.
  const {notebook,pending}=summarize(past);
  const fixed=notebook.filter(n=>n.resolved&&n.checked>=start).length;
  for(const n of pending){
    if(!weak.has(n.unit))weak.set(n.unit,{key:n.unit,subject:n.exam.subject,title:n.item.title,
      book:book(n.exam),pending:0,recent:0,helped:0,skips:0});
    const u=weak.get(n.unit);
    u.pending++;
    if(n.exam.time>=start)u.recent++;
    if(n.item.selected===null)u.skips++;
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
    weak.get(key).helped++;
  }
  const units=[...weak.values()].sort((a,b)=>(b.recent+b.helped)-(a.recent+a.helped)||b.pending-a.pending);
  return {units,pending:pending.length,fixed};
}
export function report(events,now=Date.now(),requested='',subject='all'){
  const range=period(now,requested),{start,end,from,to}=range;
  const seen=new Set(),valid=events.filter(r=>{
    if(!isEvent(r)||r.legacy||r.time>=to||seen.has(r.id)||(subject!=='all'&&subject!==r.subject))return false;
    seen.add(r.id);return true;
  }).sort((a,b)=>a.time-b.time);
  const here=valid.filter(r=>r.time>=from);
  const previous=valid.filter(r=>r.time>=midnight(start-7)&&r.time<midnight(end-6));
  const answers=new Map();
  for(const r of valid)for(const m of (r.kind==='exam'||r.kind==='redo'?r.mistakes:[]))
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
      activities:rows.filter(r=>r.kind==='activity').length,corrections:rows.filter(r=>r.kind==='drill'||r.kind==='redo').length};
  });
  return {range,days,current,prior,courses,...priority(valid,from),hasPrior:!!previous.length,empty:!here.length,
    earlier:valid.some(r=>r.time<from),unknown:events.some(r=>r.legacy&&(subject==='all'||r.subject===subject))};
}

function practiceTip(t){
  if(t.subject==='english'&&/年齡/.test(t.title))return '請家長假裝是新同學，問一次「How old are you?」，再和孩子交換角色。';
  if(t.subject==='english'&&/身高|外表/.test(t.title))return '選兩個玩偶，請孩子用 tall、short 各說一句英文，讓家長猜是哪一個。';
  if(t.subject==='english'&&/顏色/.test(t.title))return '一起找三樣不同顏色的物品，輪流用英文說出顏色。';
  if(t.subject==='english'&&/字母|發音/.test(t.title))return '聽一個音，從三張字母卡找出對應字母，再一起說一個例字。';
  if(t.subject==='english')return '先聽一遍，再遮住答案跟讀，最後換一個詞造句。';
  if(/周長|面積/.test(t.title))return '畫一個長方形，分別描出邊線、塗滿內部，再說明兩種量法的差別。';
  if(/分數/.test(t.title))return '把兩張同樣大的紙分成不同等份，塗色比較，再寫出分數。';
  if(/時間|時鐘|時刻/.test(t.title))return '用鐘面撥出開始與結束時間，分段算出經過幾分鐘。';
  return '先圈出題目給的數字和要找的量，再畫圖列式，最後換一組數字重算。';
}
export function plan(r,subject){
  const first=r.units[0],second=r.units.find(u=>u.subject!==first?.subject)||r.units[1];
  const familiar=r.current.topics.find(t=>t.key!==first?.key)||r.current.topics[0];
  if(!first&&!familiar&&!r.current.corrections){
    const s=subject==='math'?'數學':subject==='english'?'英文':'英文或數學';
    return ['選一個學校正在教的'+s+'單元，完成一堂短課。','隔兩天請孩子自己做兩題，卡住時先說出哪一步不懂。','用相同單元做一次短模擬考，留下第一次可比較的成績。'];
  }
  const t=first||familiar;
  const lead=t?'一起複習「'+t.title+'」。'+practiceTip(t):'從已訂正的題目裡挑一題，讓孩子說明當時卡在哪裡。';
  const mid=second?'換到「'+second.title+'」。'+practiceTip(second):
    t?'請孩子當小老師，用自己的話講一次「'+t.title+'」，家長追問「為什麼？」。':'挑兩題相似的新題目，先不用提示試一次。';
  const last=first?.pending?'先從「'+first.title+'」獨立訂正 '+Math.min(first.pending,3)+' 題，再用相同範圍與題數的模擬考驗收。':
    '選本週練過的主題，隔天不看提示再做兩題，看看能不能自己說出做法。';
  return [lead,mid,last];
}
