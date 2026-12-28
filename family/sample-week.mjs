import {sampleHistory} from '../school/sample-history.mjs?v=26';
import {midnight,monday,civil,iso} from './week.mjs?v=94';
import {memoryKey} from '../tutor/memory.mjs?v=78';
import {unitKey} from '../school/exam-history.mjs?v=34';

// A self-contained example from two complete weeks. No real profile is read.
export function sampleWeek(now=Date.now()){
  const start=monday(civil(now))-7;
  const rows=[],bank=sampleHistory();
  const when=(d,h=18)=>midnight(start+d)+h*3600000;
  function practice(d,subject,area,unit,title,helped=false,task='1'){
    const math=subject==='math',book=area==='book';
    rows.push({id:'sample-'+rows.length,kind:'activity',time:when(d,16)+rows.length*60000,subject,area,
      title,unit,task,helped,grade:math?4:3,term:book||area==='school'?(math?2:1):0,publisher:book?(math?'kang':'hess'):area==='school'?'free':''});
  }
  function paper(subject,i,d){
    const exam={...bank.filter(x=>x.subject===subject)[i],time:when(d)};
    rows.push(exam);return exam;
  }
  function solve(r,i,d){
    const {subject,grade,term,publisher}=r,m=r.mistakes[i];
    rows.push({id:'fix-'+rows.length,time:when(d,19)+rows.length*60000,kind:'drill',subject,grade,term,publisher,
      parent:r.id,key:m.key,choice:m.answer,success:true});
  }
  const eng=(day,help=false)=>practice(day,'english','book','age','詢問年齡',help);
  const mat=(day,help=false)=>practice(day,'math','book','m95','長方形周長與面積',help);
  eng(-7);mat(-6);mat(-5);eng(-3,true);
  const a=paper('english',1,-5),b=paper('math',3,-3);
  a.mistakes.forEach((_,i)=>solve(a,i,-2));
  b.mistakes.forEach((_,i)=>solve(b,i,0));
  eng(0);mat(0,true);
  practice(1,'english','book','height','身高與外表');
  practice(1,'english','story','31','蛋糕訂單');
  practice(2,'math','book','m94','小數乘整數');
  practice(2,'math','book','m96','等值分數',true);
  const en=paper('english',6,2);
  eng(4);mat(4);practice(4,'english','book','mood','心情怎麼樣');
  solve(en,0,4);
  practice(5,'math','review','41','找出圖形的規律');
  paper('math',6,5);
  // A full week of fictional classroom turns. Checks after teaching are
  // distinct from the independent exercise and exam statistics above.
  function topic(grade,title,schedule){
    const trail=schedule.map(([day,code],i)=>
      (when(day,15)+i*60000).toString(36).padStart(8,'0')+'demo'+i+'.'+code);
    return {grade,title,trail};
  }
  const state={
    [memoryKey('english')]:{tutorMemory:{
      'b3.age':topic(3,'詢問年齡',[[-7,'w'],[-7,'h'],[-3,'c'],[-3,'w'],[0,'we1'],[0,'c'],[4,'c'],[4,'c']]),
      'b3.height':topic(3,'身高與外表',[[1,'ws1'],[1,'hs1'],[1,'c'],[3,'h']])
    }},
    [memoryKey('math')]:{tutorMemory:{
      'b4.m95':topic(4,'長方形周長與面積',[[-6,'c'],[-5,'w'],[0,'wv1'],[4,'c'],[5,'ws0'],[5,'hv1']])
    }}
  };
  return {name:'小橘子',events:rows,state,now:when(6,23)};
}

// The weekly preview and test delivery use the same fictional completed
// rounds as the real practice engine, posted before Sunday's cutoff.
export async function gameWeek(now=Date.now()){
  const {comparisonSample}=await import('./coach-sample.mjs?v=94');
  const sample=sampleWeek(now);
  const practice=sample.now-5*3600000;
  sample.events.push(...comparisonSample(0,practice).events,...comparisonSample(1,practice,true).events);
  sample.gamePreview=true;
  return sample;
}

// Only used by the public sandbox. Simulate synced practice and corrections
// as normal events, so the preview follows the same rules as a Sunday job.
export function sampleFollowUp(sample,scenarios){
  const start=monday(civil(sample.now)),events=[...sample.events];
  const feedback=sample.feedback.filter(f=>f.week===iso(start));
  const time=midnight(start+9)+16*3600000;
  for(const {unit} of feedback){
    const choice=scenarios.get(unit)||'solo';
    if(choice==='none')continue;
    const activity=sample.events.find(r=>r.kind==='activity'&&r.area==='book'&&unitKey(r,r.unit)===unit);
    if(activity)events.push({...activity,id:'demo-task-'+events.length,time,helped:choice==='help'});
    const exam=sample.events.findLast(r=>r.kind==='exam'&&r.mistakes.some(m=>unitKey(r,m.skill)===unit));
    if(!exam)continue;
    const m=exam.mistakes.find(m=>unitKey(exam,m.skill)===unit);
    const {subject,grade,term,publisher}=exam,success=choice==='solo';
    events.push({id:'demo-fix-'+events.length,time:time+60000,kind:'drill',subject,grade,term,publisher,
      parent:exam.id,key:m.key,choice:success?m.answer:m.choices.find(c=>c!==m.answer),success});
  }
  return {name:sample.name,events,feedback,now:midnight(start+13)+20*3600000};
}
