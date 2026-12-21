import {getBook,publishersFor} from './books.mjs?v=26';
import {shuffle} from './course.mjs?v=20';

// One source per distinct topic. Repeated custom pairings share a pool.
export function examScope({subject,grade,term,publisher,here,custom}){
  const math=subject==='math';
  let series=publishersFor(subject)[publisher],chapters,suggested=false;
  if(publisher==='free'){
    chapters=here.map(t=>({n:t.part,skill:t.id,title:t.title,items:t.examples.map((q,j)=>({
      ...q,tip:t.rule,src:math?null:`audio/${t.index+1}-${j+1}.mp3`
    }))}));
  }else{
    const book=getBook(subject,publisher,grade,term,custom);
    series+=' · '+book.series;
    chapters=book.chapters;
    if(!chapters.length){
      // Nani English has no verified official sequence. Offer unnumbered
      // topics suitable for the chosen grade until the family maps a book.
      suggested=true;
      // The early readers use overlapping alphabet ranges across publishers.
      const sources=grade<3?['kang']:['kang','hanlin','hess'];
      chapters=sources.flatMap(p=>getBook(subject,p,grade,term).chapters);
    }
  }
  const groups=new Map();
  for(const c of chapters){
    const label=suggested?'自選主題':math?'第 '+c.n+' 單元':c.topic?'Lesson '+c.n:publisher==='free'?'第 '+c.n+' 課':'Unit '+c.n;
    const known=groups.get(c.skill);
    if(known){
      if(!suggested)known.label+='、'+label;
      continue;
    }
    const items=c.items.map((q,index)=>({
      ...q,id:c.skill+'-'+index,skill:c.skill,title:c.title,src:q.clip?'listen/'+q.clip+'.mp3':q.src
    }));
    groups.set(c.skill,{skill:c.skill,label,title:c.title,items});
  }
  return {series,suggested,groups:[...groups.values()]};
}

const content=q=>(q.voice||q.prompt).trim().toLowerCase();
export function limits(groups){
  const unique=new Set(groups.flatMap(g=>g.items.map(content)));
  return {min:groups.length,max:Math.min(50,unique.size)};
}

export function makePaper(groups,count,previous=[]){
  const {min,max}=limits(groups);
  if(!min||!Number.isInteger(count)||count<min||count>max)throw new RangeError('Invalid exam size');
  const recent=new Set(previous.map(content)),seen=new Set();
  const pools=groups.map(g=>shuffle(g.items).sort((a,b)=>recent.has(content(a))-recent.has(content(b))));
  const picked=[];
  // Random round robin balances coverage even for disjoint unit selections.
  while(picked.length<count){
    for(const pool of shuffle(pools)){
      while(pool.length&&seen.has(content(pool[0])))pool.shift();
      if(pool.length){
        const q=pool.shift();
        seen.add(content(q));
        picked.push(q);
      }
      if(picked.length===count)break;
    }
  }
  const paper=shuffle(picked);
  if(paper.length>1&&paper[0].id===previous[0]?.id)paper.push(paper.shift());
  return paper.map(q=>({...q,choices:shuffle(q.answers)}));
}

export function markPaper(paper,answers){
  const byTopic=new Map(),misses=[];
  let skipped=0;
  paper.forEach((q,i)=>{
    if(!byTopic.has(q.skill))byTopic.set(q.skill,{title:q.title,right:0,total:0});
    const row=byTopic.get(q.skill);
    row.total++;
    const pick=answers[i];
    if(pick==null)skipped++;
    if(q.choices[pick]===q.answers[0])row.right++;
    else misses.push(i);
  });
  const total=paper.length,right=total-misses.length;
  return {right,total,skipped,misses,score:Math.round(100*right/total),topics:[...byTopic.values()]};
}

// Only store IDs, shuffled positions and selections. Rebuild text from the
// local curriculum. An edited unit or stale paper must never change a score.
export function packPaper(state){
  const {paper,answers,index,finished}=state;
  return {ids:paper.map(q=>q.id),orders:paper.map(q=>q.choices.map(x=>q.answers.indexOf(x))),answers,index,finished};
}
export function restorePaper(groups,stored){
  if(!stored)return null;
  const {ids,orders,answers,index,finished}=stored;
  if(!Array.isArray(ids)||!ids.length||ids.length>50||new Set(ids).size!==ids.length||
    !Number.isInteger(index)||index<0||index>=ids.length||typeof finished!=='boolean'||
    ![orders,answers].every(a=>Array.isArray(a)&&a.length===ids.length))return null;
  const lookup=new Map(groups.flatMap(g=>g.items.map(q=>[q.id,q])));
  const paper=[];
  for(const [i,id] of ids.entries()){
    const q=lookup.get(id),order=orders[i],pick=answers[i];
    if(!q||!Array.isArray(order)||order.length!==q.answers.length||
      !q.answers.every((_,j)=>order.includes(j))||!(pick===null||Number.isInteger(pick)&&pick>=0&&pick<order.length))return null;
    paper.push({...q,choices:order.map(j=>q.answers[j])});
  }
  return {paper,answers,index,finished};
}
