import {englishSkills} from './book-english.mjs?v=20';
import {mathSkills} from './book-math.mjs?v=26';
import {hessActivities,hessOrder} from './hess.mjs?v=21';
import {listeningPool} from './listening-pool.mjs?v=26';
import {mathPool} from './math-pool.mjs?v=26';
import {shuffle} from './course.mjs?v=20';
const common={free:'自主學習',kang:'康軒',hanlin:'翰林'};
const editions={
  english:{...common,hess:'何嘉仁',nani:'南一'},
  math:{...common,nani:'南一'}
};
export const publishersFor=subject=>editions[subject];
export const bookKey=s=>'gimmygo.books.'+s+'.v1';
// Keep the original prompt for existing custom selections. HESS has its own
// sentences and recordings, but uses the same progress key for a shared skill.
export const skills={english:{...hessActivities,...englishSkills},math:mathSkills};
const hessBank={...englishSkills,...hessActivities};
export const practiceBank=(subject,publisher)=>subject==='english'&&publisher==='hess'?hessBank:skills[subject];

// Stable concept IDs are shared across editions. One row per year, split at the semester.
const mathOrder={
  kang:[
    '10 11 12 13 14 15 16 17 18 / 19 20 21 22 23 24 25 26 27',
    '30 31 32 33 34 35 36 37 38 39 / 40 41 42 43 44 45 46 47 48 49',
    '60 61 62 63 64 65 66 67 68 / 69 70 71 72 73 74 75 76 77',
    '80 81 82 83 84 85 86 87 88 89 / 90 91 92 93 94 95 96 97 98 99',
    '110 111 112 113 114 115 116 117 118 119 / 120 121 122 123 124 125 126 127 128 129',
    '140 141 162 143 144 145 146 147 148 / 149 150 151 152 153 154'
  ],
  hanlin:[
    '10 11 12 13 21 16 17 15 18 / 20 23 22 24 14 25 27 26 28',
    '30 31 32 33 39 35 36 37 38 34 / 40 50 41 42 44 46 45 43 48 49',
    '60 61 62 63 64 66 72 68 71 / 70 67 69 74 78 73 76 75 65',
    '80 81 82 88 84 83 85 101 86 89 / 92 87 91 100 99 94 95 96 98 93',
    '124 111 161 112 119 117 115 118 132 131 / 130 121 120 123 129 128 122 127 126 116',
    '140 141 143 144 152 145 148 158 / 149 146 147 154 159 151'
  ],
  nani:[
    '10 11 13 12 15 16 21 17 18 / 24 20 23 22 14 27 25 26 28',
    '51 31 32 33 39 35 36 37 38 42 / 40 41 46 43 44 50 45 48 49 34',
    '60 61 63 62 64 66 67 68 74 / 70 71 76 78 65 72 69 75 73 77',
    '80 81 82 83 85 88 93 87 86 84 / 90 91 100 92 89 94 95 96 98 99',
    '124 111 114 113 116 115 117 118 128 133 / 121 130 123 131 120 125 129 127 122 119',
    '155 141 143 160 144 156 147 162 / 149 154 152 148 157 151'
  ]
};
const englishOrder={
  kang:[
    'abc def ghi jkm / nop qrs tuv wxz',
    'abc2 def2 ghi2 jkm2 / nop2 qrs2 tuv2 wxz2',
    'age feel toy color / animal can family job',
    'weather time whosepen position / room action food pet',
    'drink fruit weekday class / go transport price owner',
    'country sick meal daily / hobby future past where'
  ],
  hanlin:[
    'abc def ghj klm / nop qrs tuw xyz',
    'abc2 def2 ghj2 klm2 / nop2 qrs2 tuw2 xyz2',
    'name age tools color / animal can family job',
    'weather feel fruit4 food / time action room position',
    'weekday class go count / body sick meal owner',
    'country transport hobby daily / where did price season'
  ]
};
const references={
  "ww": "https://945cloud.knsh.com.tw/E/promo/Show/upload/material/12/114%281%29%E8%8B%B1%E8%AA%9EWW%E6%95%99%E5%AD%B8%E5%AF%B6%E5%85%B8.pdf#page=2",
  "cool": "https://945cloud.knsh.com.tw/E/promo/Show/upload/material/11/114%281%29%E8%8B%B1%E8%AA%9E%E4%BD%8E%E5%B9%B4%E7%B4%9A%E6%95%99%E5%AD%B8%E5%AF%B6%E5%85%B8.pdf#page=7",
  "ho": [
    "https://web.stps.tp.edu.tw/teachPlans/uploadDocs/1111-20220818115713-%E5%8A%89%E5%AE%B6%E5%9D%87-%E8%8B%B1%E8%AA%9E.pdf#page=1",
    "https://course.cyc.edu.tw/upfile/course113/file_school/15674048262694938.pdf#page=148",
    "https://www.curriculum.chc.edu.tw/years/114/public-attachments/78990#page=4",
    "https://www.curriculum.chc.edu.tw/years/114/public-attachments/78990#page=4"
  ],
  "hw": [
    "https://www.curriculum.chc.edu.tw/years/115/public-attachments/92691#page=1",
    "https://www.curriculum.chc.edu.tw/years/115/public-attachments/92691#page=54",
    "https://www.curriculum.chc.edu.tw/years/115/public-attachments/92675#page=1",
    "https://www.curriculum.chc.edu.tw/years/115/public-attachments/92675#page=66",
    "https://www.curriculum.chc.edu.tw/years/115/public-attachments/92680#page=1",
    "https://www.curriculum.chc.edu.tw/years/115/public-attachments/92680#page=95",
    "https://www.curriculum.chc.edu.tw/years/115/public-attachments/92685#page=1",
    "https://www.curriculum.chc.edu.tw/years/115/public-attachments/92685#page=93"
  ],
  "na": "https://textbooks.naer.edu.tw/DownLoadFile.aspx?ASParam=TUZIRSs3NSUyNjglMjQlN2QlMWYlMDByJTA4JTA2ZSUxZSUwNSU3ZWIlN2UlMTAlMDBtJTFjJTA3cCUwYSUxYiUxY2l0YiU3ZSUwY2J0eGxyJTAyJTAwJTAwZiUxYiUwNQ%3D%3D#page=11"
};
function source(subject,publisher,grade,term){
  const serial=(grade-1)*2+term;
  const kang=publisher==='kang';
  if(subject==='math'){
    const suffix=publisher[0]+'-m'+grade;
    const path=grade>=5?'tainan-di-'+suffix:suffix+'a';
    return {series:'數學 第 '+serial+' 冊',reference:grade>=5?'均一教育平台・臺南課中差異化教學':'均一教育平台・版本章節',
      link:'https://www.junyiacademy.org/topics/'+path};
  }
  if(publisher==='nani')return {series:'英文・自訂目錄',reference:'國家教育研究院・115 學年度審定清單',link:references.na};
  if(publisher==='hess'){
    const lower=grade<3;
    const page=lower?'05/'+[16,19,20,21][serial-1]:'04';
    return {series:lower?'Fun World '+serial:'Super Fun '+(serial-4),lessons:!lower,
      reference:'何嘉仁・教材資源',link:'https://hessdigi.hess.com.tw/DigiLink/'+page};
  }
  if(grade<=2)return {series:(kang?'Cool ABC ':'Hooray ')+serial,reference:kang?'康軒低年級教材架構':'學校公開教學計畫',
    link:kang?references.cool:references.ho[serial-1]};
  return {series:(kang?'Wonder World ':'Here We Go ')+(serial-4),reference:kang?'康軒課程架構表':'彰化縣陝西國小課程計畫',
    link:kang?references.ww:references.hw[serial-5]};
}
export function getBook(subject,publisher,grade,term,preferences={}){
  if(publisher==='free'||!Object.hasOwn(publishersFor(subject),publisher))throw new RangeError('Unknown textbook');
  const math=subject==='math',bank=practiceBank(subject,publisher);
  const row=(math?mathOrder:englishOrder)[publisher]?.[grade-1];
  const order=publisher==='hess'?hessOrder[(grade-1)*2+term-1]:
    row?row.split(' / ')[term-1].split(' ').map(x=>math?'m'+x:x):[];
  const id=publisher+'-'+grade+'-'+term;
  const info=source(subject,publisher,grade,term);
  const custom=preferences?.[id]||{};
  const chapters=[];
  for(let n=1;n<=16;n++){
    const base=order[n-1];
    const skill=typeof custom[n]==='string'&&Object.hasOwn(bank,custom[n])?custom[n]:base;
    const topic=info.lessons&&base?Math.ceil(n/2):null;
    if(!skill)continue;
    const activity=bank[skill];
    const original=activity.items.map((item,index)=>({
      ...item,tip:activity.tip,clip:math?null:`${activity.audio||skill}-${index}`
    }));
    const extra=math?mathPool[skill]:listeningPool[skill];
    chapters.push({n,skill,base,topic,edited:skill!==base,...activity,items:[...original,...extra]});
  }
  return {id,chapters,order,...info};
}

// Save indices, never answers or a student's choices. The first two slots are
// the original pair for that edition. The remaining slots are shared by topic.
export function drawRound(items,history){
  const ids=items.map((_,i)=>i);
  const valid=Array.isArray(history)&&history.length%2===0&&
    new Set(history).size===history.length&&history.every(id=>ids.includes(id));
  const previous=valid?history:[];
  const seen=previous.length===items.length?[]:previous;
  // Keep both questions fresh across cycle boundaries, including the v21 pair.
  const skip=seen.length?seen:previous.length?previous.slice(-2):[0,1];
  const candidates=shuffle(ids.filter(id=>!skip.includes(id)));
  const first=candidates.shift(),a=items[first];
  const different=id=>a.answers[0]!==items[id].answers[0];
  const varied=id=>a.voice?a.prompt!==items[id].prompt:first%2!==id%2;
  const second=candidates.find(id=>different(id)&&varied(id))??candidates.find(different)??candidates[0];
  return {items:[a,items[second]],history:[...seen,first,second],round:seen.length/2+1,total:items.length/2};
}

export function selectChapter(chapters,progress,last,pinned){
  const target=chapters.find(c=>c.n===pinned);
  if(target)return target;
  const index=chapters.findIndex(c=>c.n===last);
  const pending=c=>!progress[c.skill]?.done;
  return chapters.slice(Math.max(index,0)).find(pending)||chapters.find(pending)||chapters[index]||chapters[0];
}
export const mark=(old,help,passed)=>({done:passed||old?.done===true,review:help});
// The top-level done flag awards XP once per skill. Older saves only contain
// the original exercise, so a new recording starts with a fresh checklist.
export function practiceStatus(saved,chapter){
  if(saved?.exercises)return saved.exercises[chapter.audio||chapter.skill];
  return chapter.audio?undefined:saved;
}
export function updatePractice(saved,chapter,help,passed){
  const result=mark(practiceStatus(saved,chapter),help,passed);
  if(!chapter.audio&&!saved?.exercises)return result;
  const exercises=saved?.exercises||(saved?{[chapter.skill]:saved}:{});
  return {done:saved?.done===true||passed,exercises:{...exercises,[chapter.audio||chapter.skill]:result}};
}
export function matchChapter(chapter,query){
  const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s・～–-]/g,'');
  const q=norm(query);
  if(chapter.topic&&q.startsWith('topic'))return q==='topic'+chapter.topic;
  const number=q.match(/^(?:第|unit|lesson|l)?0*(\d{1,2})(?:課|單元)?$/);
  if(number&&+number[1]<=16)return chapter.n===+number[1];
  return [chapter.title,...chapter.items.map(i=>i.voice||i.prompt)].some(s=>norm(s).includes(q));
}
