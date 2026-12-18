// Integer civil dates keep intervals independent of time of day and DST.
const DAY = 86400000;
export const dayNumber = (now = new Date()) =>
  Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()) / DAY;
export function dayLabel(day,today=dayNumber()){
  if(day<=today)return '今天';
  if(day===today+1)return '明天';
  const date=new Date(day*DAY);
  return (date.getUTCMonth()+1)+' 月 '+date.getUTCDate()+' 日';
}
export const grades=['自動選題','小一','小二','小三','小四','小五','小六','國一銜接'];
export const storageKey = subject => 'gimmygo.learning.'+subject+'.v1';
const mask = n => Number.isInteger(n) && n>0 && n<=255 ? n : 0;
const arrayMask = v => Array.isArray(v) ? v.reduce((bits,i)=>
  Number.isInteger(i)&&i>=0&&i<8 ? bits|(1<<i) : bits,0) : 0;

export function topics(subject,bank){
  return bank.map(([id,name,hint,why,trap,...examples],index)=>{
    const basic=id.startsWith('b'), fruit=id==='fruit';
    const grade=fruit?1:basic?7:+id[0], part=fruit?1:+id[1];
    const suffix=grade+(part===1?'':'-'+part);
    const label=fruit?'市集':basic?'基礎 '+part:grade===7?'任務 '+part:'第 '+part+' 堂';
    const link=subject==='math' ? '../math/?v=18#'+(grade===7?'tower-'+part:'summer-'+suffix)
      : fruit?'../fruit/':basic?'../campus/basic.html#'+part:grade===7?'../campus/#'+part
      :'../english/grade.html?v=18#'+suffix;
    return {id,name,hint,why,trap,examples,index,grade,part,label,link,suffix};
  });
}

// Only read the corresponding subject. Pending help counts even before passing a step.
// The two branches of a math story occupy distinct bits of the same topic.
export function courseSignal(subject,topic,read){
  const {grade,part,id,suffix}=topic;
  if(subject==='math'){
    const junior=grade===7, data=read(junior?'math':'summers');
    const g=junior?part-1:part===1?grade-1:6+3*(grade-1)+part-2;
    const route=k=>mask(data.review?.[k]) | mask(data.helped?.[k]);
    return {learned:!!(mask(data.steps?.[2*g])||mask(data.steps?.[2*g+1])),
      flags:route(2*g)|(route(2*g+1)<<8)};
  }
  if(id==='fruit'){
    const x=read('fruit');
    const flags=['apple','banana','orange'].reduce((m,f,i)=>
      Array.isArray(x.misses)&&x.misses.includes(f)?m|(1<<i):m,0);
    return {learned:!!(x.done||mask(x.step)),flags};
  }
  if(grade===7){
    const x=read(id.startsWith('b')?'campus':'cases')[part-1]||{};
    return {learned:!!(x.done||mask(x.step)),
      flags:arrayMask(x.review)|(arrayMask(x.assisted)&(1<<mask(x.step)))};
  }
  const x=read('fairEnglish'+suffix),step=mask(x.step);
  return {learned:!!(x.earned||step),
    flags:mask(x.review)|(mask(x.assisted)&(1<<step))};
}

export function history(raw={}){
  const num=n=>Number.isSafeInteger(n)&&n>0&&n<1000000?n:0;
  return {day:num(raw?.day),due:num(raw?.due),streak:Math.min(4,num(raw?.streak)),
    turns:num(raw?.turns),next:num(raw?.next)%3,flags:num(raw?.flags),taught:raw?.taught===true,
    assisted:raw?.assisted===true};
}
const intervals = [1,3,7,14];
export function finish(old,flags,day,teaching,assisted){
  const record=history(old);
  // Extra play never advances the interval early. A miss resets it even on replay.
  if(assisted){
    record.streak=0;
    record.due=day+1;
  }else if(day>=record.due && day!==record.day){
    record.streak=Math.min(intervals.length,record.streak+1);
    record.due=day+intervals[record.streak-1];
  }
  return {...record,flags,day,turns:record.turns+1,assisted,
    taught:record.taught||teaching};
}

export function recommend(list,subject,read,records,today,grade=0,teaching=false){
  const ranked=list.map(topic=>{
    const saved=history(records[topic.id]);
    const {flags,learned}=courseSignal(subject,topic,read);
    const fresh=flags & ~saved.flags;
    const due=saved.due && saved.due<=today;
    let reason='暖身新題', priority=4;
    if(fresh){reason='課堂曾答錯或看提示';priority=0}
    else if(due&&saved.assisted){reason='上次需要幫忙';priority=1}
    else if(due){reason='到了複習日';priority=2}
    else if(saved.turns){
      reason=saved.assisted?'剛才看過提示':'再挑戰一次';
      priority=saved.assisted?5:6;
    }else if(learned){reason='練練上過的課';priority=3}
    return {...topic,saved,flags,priority,reason};
  });
  const compare=(a,b)=>a.priority-b.priority||
    (teaching?Number(a.saved.taught)-Number(b.saved.taught):0)||
    a.saved.due-b.saved.due||a.saved.turns-b.saved.turns||a.index-b.index;
  const active=ranked.filter(t=>t.priority<4||t.saved.turns).sort(compare);
  const target=grade||active[0]?.grade||1;
  // Auto may span grades the learner played. Fill empty seats from the chosen year.
  const pool=ranked.filter(t=>t.grade===target||(!grade && t.priority<4)).sort(compare);
  return {ranked,pool,target};
}
