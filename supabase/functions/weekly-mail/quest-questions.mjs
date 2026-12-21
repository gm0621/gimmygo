import {practiceBank} from '../../../school/books.mjs?v=26';

import {scene,questMathSkill} from '../../../school/quest-bank.mjs';
const summer={
  71:[['海面是 0，海面下 3 公尺記成多少？','−3','3','下方是負數。'],['從 −3 到 2 相差多少？','5','1','先走 3 格到 0，再走 2 格。']],
  75:[['點 (2, 3) 對 y 軸鏡射後在哪裡？','(−2, 3)','(2, −3)','左右對調，改變 x 的正負。'],['點 (2, 3) 對 x 軸鏡射後呢？','(2, −3)','(−2, 3)','上下對調，改變 y 的正負。']],
  76:[['x ＋ 3 ＝ 8，x 是多少？','5','11','兩邊一起減去 3。'],['2x ＝ 12，x 是多少？','6','10','兩邊一起除以 2。']]
};
export function questQuestions(unit,item,week){
  const [subject,grade,area,id]=unit.split('.');
  const daily=area==='daily';
  if(subject==='english'){
    const pair=scene(grade,id,daily);
    if(!pair)return null;
    return [0,2].map(n=>item(pair[n]+' 這句英文是什麼意思？',[pair[n+1],pair[3-n]],
      '先慢慢念一次，找出最重要的詞，再對照兩個選項。',pair[n]+' 表示「'+pair[n+1]+'」。',pair[n]));
  }
  if(!daily&&Object.hasOwn(summer,id))return summer[id].map(([q,a,b,h])=>item(q,[a,b],h,h+'答案是 '+a+'。'));
  const lesson=practiceBank('math','kang')[questMathSkill(grade,id,daily)];
  if(!lesson)return null;
  return [0,1].map(n=>{
    const q=lesson.items[(week+n)%lesson.items.length];
    const intro=q.spec?.[0]==='schedule'?'船班時間為 '+q.spec.slice(1).join('、')+'。':'';
    return item(intro+q.prompt,q.answers,lesson.tip,'答案是「'+q.answers[0]+'」。'+(q.work||lesson.tip));
  });
}
