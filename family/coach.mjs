// Only lesson material can become a worked example. Exam responses, prompts
// and private learner IDs stay out of emails and links.
import {practiceBank} from '../school/books.mjs?v=26';
import {englishUnits} from '../school/english.mjs?v=20';
import {mathUnits} from '../school/math.mjs?v=20';
import {explain} from '../school/exam-notes.mjs?v=26';
import {adjustment,adjustedTask} from './coaching-levels.mjs?v=34';
export {ratings} from './coaching-levels.mjs?v=34';

const lessons={
  m95:{
    picture:'rectangle',
    aim:'分清楚圍一圈和鋪滿的差別',
    ask:'畫一個長 5 公分、寬 3 公分的長方形。問孩子「沿邊貼一圈緞帶要幾公分？用色紙蓋滿要幾平方公分？」',
    hint:'請孩子先用手指沿著四條邊走一圈，再用手掌蓋住中間。問「緞帶貼在哪裡？色紙又貼在哪裡？」',
    answer:'緞帶要 5＋3＋5＋3＝16 公分。色紙要鋪 3 排，每排 5 格，共 5×3＝15 平方公分。',
    again:'換成長 4 公分、寬 2 公分。緞帶要多長？色紙要多大？',
    check:'周長 12 公分，面積 8 平方公分。能說出「一圈算四邊，鋪滿算格子」，也能分清兩種單位。'
  },
  height:{
    aim:'先聽人名，再找出誰高、誰矮',
    voice:'Mia is tall. Tom is short. Who is tall?',
    ask:'念給孩子聽「Mia is tall. Tom is short. Who is tall?」請孩子告訴你誰個子高。',
    hint:'先停在「Mia is tall.」，請孩子重複人名。說 tall 時把手舉高，說 short 時把手放低，再把兩句念一次。',
    answer:'Mia is tall.（Mia 個子高。）Tom is short.（Tom 個子矮。）先答對人名就好，再試著說整句。',
    again:'把描述對調「Mia is short. Tom is tall. Who is tall?」',
    againVoice:'Mia is short. Tom is tall. Who is tall?',
    check:'Tom is tall.（Tom 個子高。）不用看手勢，也能指出這次是 Tom，並說出聽到的 tall。'
  },
  m96:{
    picture:'halves',
    aim:'看出格子變多了，塗色的面積沒變',
    ask:'拿一張長方形紙，對折再打開，塗滿一半。沿原摺痕折好，再對折一次。攤開問「現在有幾份塗色？塗色的地方有變大嗎？」',
    hint:'先數全部有幾格，再數塗色的格子。用手遮住新摺痕，看看剛才塗的範圍有沒有變。',
    answer:'4 份裡有 2 份塗色，仍然是一半。每份又分成 2 份，分子、分母都乘 2，所以 1/2＝2/4。',
    again:'畫 3 個一樣大的格子，塗 2 格。每格再平分成兩格，現在塗了幾分之幾？',
    check:'6 格中塗了 4 格，2/3＝4/6。能說出「格子變小、數量變多，塗色的面積沒變」。'
  }
};

export function signal(t){
  const lines=[];
  if(t.pending){
    const wrong=t.pending-t.skips;
    const count=[t.skips?`${t.skips} 題未作答`:'',wrong?`${wrong} 題答錯`:''].filter(Boolean).join('、');
    lines.push(count+'，還沒訂正。'+(!t.recent?'來自先前的練習或考卷。':''));
    if(t.skips)lines.push('先問「當時來不及，還是不確定題目要找什麼？」');
    else lines.push('先請孩子說說上次怎麼選，再一起找線索。');
  }
  if(t.helped)lines.push((t.quizMiss?'初次做週報練習時曾答錯。':`${t.helped} 項練習用過提示或重試。`)+(t.pending?'':'練習已完成，換一題看看能不能自己做。'));
  return lines.join('')||'這週練過這個主題。隔幾天再試一次，看看還記得多少。';
}

export function source(t){
  const parts=t.key.split('.');
  if(parts.length!==5)return null;
  const [,grade,term,edition,skill]=parts;
  if(edition==='free'){
    if(!/^[1-6][12][1-4]$/.test(skill)||!skill.startsWith(grade+term))return null;
    const unit=(t.subject==='math'?mathUnits:englishUnits)[(+grade-1)*8+(+term-1)*4+Number(skill[2])-1];
    return {items:unit.examples,tip:unit.rule,skill,title:unit.title};
  }
  const bank=practiceBank(t.subject,edition);
  return Object.hasOwn(bank,skill)?{...bank[skill],skill}:null;
}
function prompt(q,limit){
  const intro=q.spec?.[0]==='schedule'?'船班時間為 '+q.spec.slice(1).join('、')+'。':'';
  const options=q.answers.slice(0,limit).sort().join('／');
  return intro+(q.voice?'念「'+q.voice+'」':'')+q.prompt+'（'+options+'）';
}
function activity(t,week,lesson,mode){
  if(!lesson){
    if(t.subject==='english')return {
      aim:'把學過的英文用在生活裡',ask:'請孩子打開這一關，挑一句最喜歡的話。問「這句是在什麼時候說的？可以演給我看嗎？」',
      hint:'先一起聽一遍，按暫停，讓孩子只說最後一個詞，再試整句。',answer:'對照關卡示範，先看意思和情境能不能配起來，不必要求口音完全一樣。',
      again:'關掉畫面，交換角色。你來演剛才的情境，孩子會怎麼回應？',check:'不看畫面也能用英文回應，並說出中文意思。'};
    return {aim:'讓孩子教你第一步',ask:'打開這一關，請孩子挑一題遮住答案。問「題目要我們找什麼？先做哪一步？」',
      hint:'請孩子畫下題目裡的物品或數量，指一指哪個是要找的。',answer:'請孩子說明做法後再看關卡解析，對照第一步與答案是否吻合。',
      again:'隔天從同一關再挑一題，先讓孩子自己做。',check:'不看提示也能做對，並能說明第一步為什麼這樣做。'};
  }
  const {skill,items,tip}=lesson;
  if(Object.hasOwn(lessons,skill))return lessons[skill];
  const i=week%items.length,q=items[i],other=items[(i+1)%items.length],en=t.subject==='english';
  const explanation=explain({...q,tip,skill,id:skill+'-'+i});
  return {
    aim:en?'聽一句，找出關鍵字':'先說做法，再動手算或選答案',
    ask:prompt(q,mode==='clue'?2:undefined),voice:q.voice,
    hint:en?'分段慢慢念，請孩子重複聽懂的一個詞，再看選項。':'遮住選項，先請孩子指出題目要找什麼，再畫圖或列式。',
    answer:`答案是「${q.answers[0]}」。${explanation}`,
    again:prompt(other),againVoice:other.voice,
    check:`答案是「${other.answers[0]}」。`+(en?'不用提示能選對，還能說出聽到的關鍵字。':'不用提示能答對，還能說出第一步怎麼想。')
  };
}
// Use a curriculum example, never a child's raw question or answer in mail.
export function resultExample(topic,day){
  const {ask,answer,picture}=activity(topic,Math.abs(day),source(topic));
  return {ask,answer,picture};
}
function startHere(subject){
  const topic=subject==='english'?'英文':subject==='math'?'數學':'英文或數學';
  return {title:'先留下一次學習紀錄',day:'週一',minutes:5,reason:'本週沒有可安排的單元。若已上過課，先在孩子的家庭中心確認已同步。',
    ask:`問孩子「你想帶我看看這週學校教的哪一課？」打開${topic}的學校同步，挑一堂短課。`,
    hint:'讓孩子挑一個看得懂的詞或數字，從那裡開始。',answer:'請孩子自己說第一步，完成後一起看畫面上的說明。',
    again:'隔兩天再開同一單元，挑一題讓孩子先自己試。',check:'孩子能說出一個重點，家庭中心也能看到這次練習。',aim:'和孩子一起選一堂課'};
}

export function lessonTitle(t){
  return source(t)?.title||(t.key.split('.')[2]==='daily'?'每日任務':'故事任務');
}
function practice(t,start){
  const change=t.evidence?adjustment(t):null,lesson=source(t);
  const base=activity(t,Math.abs(Math.floor(start/7)),lesson,change?.mode);
  return {...(change?adjustedTask(t,change.mode,base,lesson):base),change,
    title:t.title,reason:change?.reason||signal(t),minutes:t.subject==='english'?3:5,book:t.book,subject:t.subject,
    key:t.key,pending:t.pending||0};
}

export function guides(r,subject='all'){
  // Prioritise units that still need help. A resolved unit can return for a
  // check or challenge, without putting it back into the mistake notebook.
  const topics=new Map(r.units.map(t=>[t.key,t]));
  for(const t of r.followUps||[])topics.set(t.key,{...t,...topics.get(t.key)});
  const priority=t=>t.evidence?.level==='retry'?5:t.pending&&t.evidence?4:t.pending?3:
    t.evidence?.level==='support'?2:t.helped?1:0;
  const pool=topics.size?[...topics.values()].sort((a,b)=>priority(b)-priority(a)):r.current.topics;
  if(!pool.length)return [startHere(subject)];
  const selected=[pool[0]];
  // Keep at least one parent follow-up even after a busy week of new exams.
  const followUp=pool.find(u=>u.evidence);
  if(followUp&&!selected.includes(followUp))selected.push(followUp);
  const other=pool.find(u=>u.subject!==pool[0].subject);
  if(other&&selected.every(u=>u.subject!==other.subject))selected.push(other);
  for(const t of pool)if(selected.length<3&&!selected.includes(t))selected.push(t);
  return selected.map((t,i)=>({...practice(t,r.range.start),day:['週一','週三','週五'][i]}));
}

// Plain tables render even in mail clients that suppress external images.
export function diagram(picture){
  if(!picture)return '';
  const grid=(cols,rows,filled)=>{
    const cells=Array.from({length:cols},(_,j)=>`<td height="${rows===3?30:22}" bgcolor="${j<filled?'#96ded1':'#ffffff'}" style="border:1px solid #386c8c;font-size:1px;line-height:1px">&nbsp;</td>`).join('');
    return `<table role="presentation" width="${cols===4&&rows===3?120:160}" cellspacing="0" cellpadding="0" style="border-collapse:collapse;table-layout:fixed;border:2px solid #31568d;margin:6px auto">${('<tr>'+cells+'</tr>').repeat(rows)}</table>`;
  };
  const content=picture==='footprintRectangle'?`${grid(4,3,4)}每格邊長 1 公分。手指沿深色外框走一圈，再數裡面的格子。`:
    picture==='rectangle'?`${grid(5,3,5)}外框是一圈，裡面有 3 排，每排 5 格。`:
    `${grid(2,1,1)}2 格塗 1 格${grid(4,1,2)}4 格塗 2 格，塗色範圍相同。`;
  return `<div style="font-size:14px;text-align:center;line-height:1.5;color:#30536c;margin:8px 0 14px">${content}</div>`;
}
