import {guides,lessonTitle,ratings} from '../../../family/coach.mjs?v=29';
import {report,subjects,midnight,iso,civil,short} from '../../../family/week.mjs?v=29';

// Only the requested lesson is evaluated. Reuse the weekly planner, including
// the original week boundary even for a click just after Sunday's delivery.
export function previewFor({unit,start,now,events},level,sample=false){
  if(!Object.hasOwn(ratings,level)||!Number.isFinite(now)||!Array.isArray(events))return;
  const [subject,grade,term,publisher,skill]=unit.split('.');
  if(!Object.hasOwn(subjects,subject))return;
  const first=civil(Date.parse(start+'T00:00:00+08:00'));
  if(!Number.isFinite(first))return;
  const topic={subject,grade:Number(grade),term:Number(term)||0,publisher,title:lessonTitle({key:unit,subject})};
  let scenario='';
  if(sample){
    // Fictional future practice, never a lookup of another family's activity.
    const independent=skill==='m95'||skill==='height';
    scenario=independent?'模擬孩子已經獨立完成一次新練習。':'模擬這週還沒有新的作答。';
    events=independent?[{...topic,kind:'activity',id:'sample-preview',time:midnight(first),
      area:'book',unit:skill,task:'1',helped:false}]:[];
  }
  const asOf=Math.max(now,midnight(first));
  const feedback=[{week:iso(first-7),updated:asOf,unit,level,topic}];
  const r=report(events,asOf,start,subject,feedback);
  const g=guides(r).find(c=>c.key===unit);
  if(!g?.change)return;
  const {mode,label}=g.change;
  const why={
    model:level==='retry'?'先把問題拆成小步驟，讓孩子跟著做一次，再換一題自己試。':'先示範第一步，確認孩子知道怎麼開始，再慢慢收起提示。',
    clue:level==='retry'?'保留一個線索讓孩子安心起步，第二題再放手試試。':
      level==='support'?'第一題只給一個提示，第二題拿掉提示，看看孩子能不能自己做。':'先給一個線索，再換題確認能否獨立完成，暫時不增加難度。',
    check:level==='support'?'先收起提示，換一道同難度的題目，看看孩子能否自己找到線索。':'先換一道同難度的題目確認理解，能獨立完成後再加深。',
    stretch:'把熟悉的概念放進新情境，請孩子自己說明理由，練習舉一反三。'
  }[mode];
  // Public response is built only from catalog material and fixed copy. Do
  // not forward the report, learner fields, scores, wrong answers or tokens.
  return {subject:subjects[subject],title:topic.title,minutes:g.minutes,mode,label,why,scenario,
    cutoff:short(first+6),aim:g.aim,ask:g.ask,hint:g.hint,answer:g.answer,again:g.again,check:g.check,
    voice:g.voice,againVoice:g.againVoice};
}
