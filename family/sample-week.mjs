import {sampleHistory} from '../school/sample-history.mjs?v=26';
import {midnight,monday,civil} from './week.mjs?v=26';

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
  return {name:'小橘子',events:rows,now:when(6,23)};
}
