import {summarize} from './exam-history.mjs?v=34';
import {reviewEntry,reviewQuestion,taiwanDay} from './retention.mjs?v=34';
import {similarPool} from './similar.mjs?v=34';

// In-memory examples only. The sample resets on reload, so either outcome
// can be tried without reading or changing a paired child's data.
export function recallDemo(now=Date.now()){
  const rows=[];
  const add=(unit,title,prompt,choices,reason,age,voice)=>{
    const [subject,year,term,publisher,skill]=unit.split('.');
    const time=now-age*86400000;
    const id='demo-miss-'+skill,key='sample-'+skill;
    const base={key,kind:'drill',subject,grade:+year,term:+term,publisher,mailUnit:unit};
    const item={key,title,skill,number:1,prompt,choices,reason,answer:choices[0],selected:choices[1],voice};
    rows.push({...base,id,task:'mail-miss',time:time-300000,success:false,item},
      {...base,id:'demo-solo-'+skill,parent:id,task:'similar',time,success:true,
        practice:{right:3,hints:0,success:true,mistakes:[]}});
  };
  add('math.4.2.kang.m95','長方形周長與面積','長 5 公分、寬 2 公分的卡片，圍一圈需要幾公分的緞帶？',
    ['14','10','7'],'沿著四條邊走一圈，5 ＋ 2 ＋ 5 ＋ 2 ＝ 14 公分。',4);
  add('math.4.2.kang.m96','等值分數','把紙對折塗一半，再對折一次，塗了幾分之幾？',
    ['2/4','1/4','3/4'],'分子和分母一起乘以 2，塗色的面積一樣大。',3);
  const voice='Eva is tall. Sam is short. Who is short?';
  add('english.3.1.hess.height','身高與外表',voice+'\n請選出正確的人。',
    ['Sam','Eva'],'Sam is short. Sam 個子矮。',3,voice);
  return rows;
}

// A completed example as of Sunday for the web report and the test message.
export function reviewWeek(now){
  const events=recallDemo(now-86400000);
  const notes=summarize(events).notebook;
  const previous=taiwanDay(now)-13;
  const feedback=[];
  for(const note of notes){
    const id=note.item.skill;
    const level=id==='m95'?'mastered':id==='m96'?'support':'retry';
    feedback.push({unit:note.unit,level,week:new Date(previous*86400000).toISOString().slice(0,10),updated:now-5*86400000});
    if(id==='m96')continue;
    const q=reviewQuestion(note,similarPool(note.unit,note.item));
    const choice=q.choices[id==='m95'?q.correct:(q.correct+1)%q.choices.length];
    events.push(reviewEntry(note,q,choice,'demo-review-'+id,now-(id==='m95'?26:2)*3600000));
  }
  return {name:'小橘子',events,feedback,now};
}
