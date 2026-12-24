import {memoryKey,mergeMemory,methods,observations} from '../tutor/memory.mjs?v=78';
import {english} from '../classroom/english.mjs?v=20';
import {math as mathStories} from '../classroom/math.mjs?v=20';
import {source} from './coach.mjs?v=78';

export const footprintNote='每個觀念最多保留最近 10 次腳印，比較時只看兩週相同星期範圍內仍留存的紀錄。第一次就答對，且沒用提示或陪練，才算「自己答對」。';
export const noFootprints='這週還沒有可用的學習腳印。下次上課，讓孩子先自己試，卡住再請吉米果解說，最後換一題試試看。';
const labels={gain:'有進步',help:'需要加強',steady:'自己做到了',watch:'再觀察'};
const independent=rows=>rows.filter(r=>r.outcome==='c').length;

// An explanation is evaluated only on the first transfer question, not the
// original exercise, repeats or the number of times a hint was requested.
function teaching(rows){
  const checks=rows.map(r=>r.check).filter(Boolean);
  if(!checks.length)return {line:'還沒有解說後的新題紀錄，先讓孩子說說自己的想法。'};
  const stats=Object.entries(methods).map(([key,name])=>{
    const attempts=checks.filter(c=>c[0]===key);
    const n=attempts.length,wins=attempts.filter(c=>c[1]==='1').length;
    return {key,name,n,wins,rate:wins/n,last:attempts.at(-1)};
  }).filter(s=>s.n);
  const reliable=stats.filter(s=>s.wins>=2&&s.rate>0.5&&s.last.endsWith('1'))
    .sort((a,b)=>b.rate-a.rate||b.n-a.n);
  const top=reliable[0];
  const method=top&&top.rate!==reliable[1]?.rate?top.key:undefined;
  const evidence=stats.map(s=>'「'+s.name+'」後，'+s.n+' 次中答對 '+s.wins+' 次').join('。');
  const tip=method?'下次可以先試「'+top.name+'」。':reliable.length?'兩種以上的說法都曾奏效，讓孩子選一種。':
    checks.some(c=>c.endsWith('1'))?'還看不出哪種說法較合適，再試幾次。':'下次換個說法，先一起做第一步。';
  const fallback=stats.filter(s=>s.last.endsWith('1')).sort((a,b)=>b.rate-a.rate)[0]?.key||
    Object.keys(methods).find(k=>!stats.some(s=>s.key===k));
  return {method,fallback,line:'解說後換新題，只看第一次作答。'+evidence+'。'+tip};
}

// These mini activities use public curriculum examples, never a learner's
// actual prompt, answer or recording. No guesses about unmapped story scenes.
export function home(subject,grade,id,method){
  const math=subject==='math';
  if(math&&id==='b4.m95')return [
    '畫 3 排、每排 4 格的長方形，每格邊長 1 公分。問「貼一圈緞帶和塗滿裡面，各要算哪裡？」',
    '先描外框，再塗格子。能說出一圈 14 公分、裡面 12 平方公分，並解釋為什麼單位不同，就可以停了。'
  ];
  if(!math&&id==='b3.age')return [
    '先稱讚孩子願意自己試。拿出玩偶說「I’m eight years old.」問「它幾歲？你聽到了哪個字？」',
    '聽到 eight 就是 8 歲。隔天換成 nine，孩子能自己說出 9 歲就過關。'
  ];
  if(!math&&id==='b3.height')return [
    '先念「Leo is short.」，請孩子把手放低。再念「Amy is tall.」，請孩子把手舉高。',
    '收起手勢，換成「Leo is tall. Amy is short. Who is tall?」能答 Leo，並說出關鍵字 tall 就過關。'
  ];
  if(math&&id==='b4.m96')return [
    '拿一張紙對折，塗滿一半，再對折一次。問「打開後塗了幾格？塗色的地方有變大嗎？」',
    '4 格塗了 2 格，仍是 1/2。能指出摺痕變多、塗色面積沒變就過關。'
  ];
  const key=/^s[1-6][12][1-4]$/.test(id)?[subject,grade,id[2],'free',id.slice(1)]:
    id.startsWith('b'+grade+'.')?[subject,grade,1,'kang',id.slice(3)]:null;
  const lesson=key&&source({subject,key:key.join('.')});
  const story=id.startsWith('r')&&(math?mathStories:english).find(t=>t[0]===id.slice(1));
  const example=story?.[5];
  const q=example?{prompt:example[0],answers:example.slice(1,4)}:lesson?.items?.[0];
  const prompt={
    v:math?'請孩子畫圖，圈出要找的量。':'把關鍵字畫出來，請孩子指圖說意思。',
    e:math?'先示範例題的第一步，再換孩子算。':'先示範念一句，再請孩子換一個字說說看。',
    s:math?'一次讀一句，先問「已經知道什麼？」再問「要找什麼？」':'一次念一小段，每段停下來問「聽到哪個字？」'
  }[method]||(math?'先問「你會從哪一步開始？」':'先問「你聽懂了哪個字？」');
  if(q?.answers?.length&&q.prompt){
    const options=q.answers.slice().sort().join('／');
    const intro=q.spec?.[0]==='schedule'?'船班時間為 '+q.spec.slice(1).join('、')+'。':'';
    const question=intro+(q.voice?'念「'+q.voice+'」':'')+q.prompt+'（'+options+'）';
    return [question+' '+prompt,'答案是「'+q.answers[0]+'」。'+(story?.[3]||'')+(math?'請孩子說出第一步，再換一題獨立試。':'請孩子說出線索，再換一句獨立試。')];
  }
  return ['打開這一關，挑一題遮住答案。'+prompt,'對照關卡解說，隔天換一題。能自己答對、說出理由就過關。'];
}

function describe(subject,id,row,now,prior){
  const n=now.length,solo=independent(now),was=independent(prior);
  const miss=now.filter(t=>t.outcome==='w').length;
  const hints=now.filter(t=>t.outcome==='h').length,coached=n-solo-miss-hints;
  const recent=now.slice(-3),last=now.at(-1);
  const finished=last.outcome==='c';
  const two=finished&&now.at(-2)?.outcome==='c';
  const paired=n>=2&&prior.length>=2;
  const rose=paired&&finished&&solo*prior.length>was*n;
  const recovered=two&&solo<n;
  const help=!finished&&recent.filter(t=>['w','h'].includes(t.outcome)).length>=2;
  const kind=help?'help':rose||recovered?'gain':two?'steady':'watch';
  const count=`本週 ${solo}/${n} 次`;
  const comparison=prior.length?`上週同期 ${was}/${prior.length} 次 → ${count}`:count;
  const breakdown=[miss&&`${miss} 次曾答錯`,hints&&`${hints} 次用提示`,coached&&`${coached} 次接受陪練`].filter(Boolean);
  const detail=rose?'自己答對的比例提高了。':recovered?'這週曾需要協助，最近兩次都能自己答對。':
    two?'最近兩次都能自己答對。':help?'先一起做一題，再讓孩子自己試。':n===1?'這週只有一次紀錄，先多觀察。':'再換一題看看能不能自己完成。';
  const instruction=teaching(now);
  const title=id==='d'+row.grade?'每日任務':row.title.replace(/[\u0000-\u001f\u007f]/g,' ').trim()||'課堂練習';
  const picture=subject==='math'?({'b4.m95':'footprintRectangle','b4.m96':'halves'})[id]:undefined;
  return {subject,id,title,picture,grade:row.grade,kind,label:labels[kind],comparison,method:instruction.method,fallback:instruction.fallback,
    evidence:(breakdown.length?'這週有 '+breakdown.join('、')+'。':'')+detail,
    teaching:instruction.line,home:home(subject,row.grade,id,instruction.method),time:last.time,miss};
}

export function footprints(state,subjects,from,to,priorFrom,priorTo){
  const rows=[];
  for(const subject of subjects){
    const memory=mergeMemory(state?.[memoryKey(subject)]?.tutorMemory,{});
    for(const [id,row] of Object.entries(memory)){
      const turns=observations(row);
      const now=turns.filter(t=>t.time>=from&&t.time<to);
      if(!now.length)continue;
      const prior=turns.filter(t=>t.time>=priorFrom&&t.time<priorTo);
      rows.push(describe(subject,id,row,now,prior));
    }
  }
  // Keep one success and one need visible, even in a busy week.
  const priority={help:0,gain:1,steady:2,watch:3};
  rows.sort((a,b)=>priority[a.kind]-priority[b.kind]||
    (a.kind==='help'?b.miss-a.miss:0)||b.time-a.time);
  const gain=rows.find(r=>r.kind==='gain')||rows.find(r=>r.kind==='steady');
  const help=rows.find(r=>r.kind==='help');
  const featured=new Set([gain,help].filter(Boolean));
  const other=rows.find(r=>r.subject!==(gain||help||rows[0]).subject);
  if(other)featured.add(other);
  return [...new Set([...featured,...rows])];
}
