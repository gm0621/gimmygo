import {examScope} from './exam.mjs?v=25';
import {recordOf} from './exam-history.mjs?v=25';

// Construct a clearly labelled, memory-only example using actual lesson items.
export function sampleHistory(){
  const rows=[];
  for(const subject of ['english','math']){
    const math=subject==='math';
    const meta={subject,grade:math?4:3,term:math?2:1,publisher:math?'kang':'hess'};
    const {groups,series}=examScope(meta);
    const topics=math?groups.slice(3,7):groups;
    const scores=math?[4,6,5,7,8,7,9]:[5,6,5,8,7,9,8];
    scores.forEach((right,i)=>{
      const order=[0,1,2,3,0,1,2,3,1,2];
      const paper=order.map((u,j)=>{
        const q=topics[u].items[(i*3+j)%10];
        return {...q,choices:q.answers};
      });
      const answers=order.map((_,j)=>j<right?0:j===right&&i%3===0?null:1);
      const submission={time:new Date(2026,9,1+3*i,math?17:16,20).getTime(),id:subject+i};
      rows.push(recordOf({...meta,series,groups},{paper,answers,submission}));
    });
  }
  return rows.sort((a,b)=>a.time-b.time);
}
