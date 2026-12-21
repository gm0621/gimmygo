import {match} from './similar.mjs?v=39';

// Only select from the current curriculum. A synced record can identify
// a problem or distractor, never supply the question, answer or hint.
function targets(pool,p){
  const seen=new Set(),list=[];
  function add(prompt,kind,selected){
    const q=pool.find(q=>q.prompt===prompt);
    if(!q||seen.has(q))return;
    seen.add(q);
    list.push({q,kind,selected});
  }
  for(const m of p.mistakes)add(m.prompt,'miss',m.selected);
  if(p.hints&&Array.isArray(p.hinted)&&Array.isArray(p.prompts)){
    p.prompts.slice(0,3).forEach((prompt,i)=>{
      if(p.hinted[i]===true)add(prompt,'hint');
    });
  }
  return list;
}

function warmup(q,selected){
  const answer=q.choices[q.correct];
  const rival=q.choices.find(c=>c!==answer&&c===selected)??q.choices.find(c=>c!==answer);
  return {...q,choices:[answer,rival],correct:0};
}

// When there is one sticking point, try a related example before retrying
// that exact problem with its full choices. With two or three, cover each.
export function nextSet(pool,offset,p){
  const rotated=pool.map((_,i)=>pool[(offset+i)%pool.length]);
  if(!p||p.right===3&&!p.hints)return rotated.slice(0,3);
  const focus=targets(pool,p);
  const previous=new Set(Array.isArray(p.prompts)?p.prompts.slice(0,3):[]);
  const rest=rotated.filter(q=>!focus.some(f=>f.q===q));
  const known=q=>previous.has(q.prompt)?1:0;
  const target=focus[0]?.q;
  // Prefer the same operation in mixed math units and the same vocabulary
  // in a different sentence in listening units. Rotate ties each round.
  const affinity=q=>!target?0:target.voice?
    Number(q.choices[q.correct]===target.choices[target.correct]):match(q,target);
  rest.sort((a,b)=>affinity(b)-affinity(a)||known(a)-known(b));
  const set=focus.slice(0,3);
  if(set.length<2)set.unshift({q:rest.shift()});
  while(set.length<3)set.push({q:rest.shift()});
  return set.map(({q,kind,selected},i)=>{
    const easy=i===0||(i===1&&p.right<=1);
    const step=easy?'暖身 · 二選一':i===1?'自己試試':'過關挑戰';
    const goal=kind==='miss'?'上次這題卡住了，再想一次。':
      kind==='hint'?'這題上次看過提示，這次試著自己答。':
      i===0?(p.right<3?'先用同觀念的題目找回手感。':'上次用過提示，先練一道類似題。'):
      i===1?'換個例子，用同樣的方法試試。':'最後一題，看看能不能自己完成！';
    return {...(easy?warmup(q,selected):q),step,goal};
  });
}
