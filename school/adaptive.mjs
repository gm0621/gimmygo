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

// The guided problem is excluded from the graded set. Look for its closest
// curriculum sibling, and preserve the other missed or hinted questions.
// Prefer smaller quantities or shorter utterances when starting gently.
export function continuationSet(lesson,offset,practice){
  const {independent:pool,model,coach}=lesson;
  const rotated=pool.map((_,i)=>pool[(offset+i)%pool.length]);
  const focus=targets(pool,practice).slice(0,2);
  const previous=new Set(Array.isArray(practice.prompts)?practice.prompts.slice(0,3):[]);
  const rest=rotated.filter(q=>!focus.some(f=>f.q===q));
  const affinity=q=>model.voice?Number(q.choices[q.correct]===model.choices[model.correct]):match(q,model);
  const weight=q=>q.voice?q.voice.split(/\s+/).length:
    Math.max(0,...(q.prompt.match(/\d{1,6}/g)||[]).map(Number));
  const newFirst=(a,b)=>Number(previous.has(a.prompt))-Number(previous.has(b.prompt));
  rest.sort((a,b)=>affinity(b)-affinity(a)||newFirst(a,b)||
    (coach.level==='transfer'?weight(b)-weight(a):weight(a)-weight(b)));
  // After hands-on teaching, give unassisted transfer problems. The model
  // has already been removed. Prefer new situations, including two names
  // when the learner missed who a description belonged to.
  if(coach.game){
    const pair=q=>Number(!!q.voice?.includes('Lily is '));
    const target=q=>coach.path==='person'&&pair(model)?pair(q)*5+affinity(q):affinity(q);
    const replay=coach.level!=='challenge';
    const difficulty=(a,b)=>weight(a)-weight(b);
    // Teach the most recent error in the game, revisit a second weak
    // question if present, and leave room for transfer to a fresh example.
    const items=rotated.sort((a,b)=>target(b)-target(a)||newFirst(a,b)||
      (replay&&coach.level==='transfer'&&!model.voice?-difficulty(a,b):difficulty(a,b))).slice(0,3);
    if(coach.previousGame){
      // One previous miss or hint is already the model. Revisit the
      // others and finish with a different bank example where available.
      const candidates=rotated.filter(q=>!focus.some(f=>f.q===q)).sort(newFirst);
      const transfer=candidates.shift();
      const retries=focus.map(f=>f.q);
      const start=[...retries,...candidates].slice(0,2).sort(difficulty);
      items.splice(0,3,...start,transfer);
    }else if(replay&&focus.length){
      const other=focus[0].q;
      if(!items.includes(other))items[1]=other;
    }
    if(!coach.previousGame)items.sort((a,b)=>weight(a)-weight(b));
    return items.map((q,i)=>{
      const retry=replay&&focus.find(t=>t.q===q);
      const goal=retry?(retry.kind==='hint'?'上次用了提示，這次先自己想想。':'再來解開上次卡住的另一題。'):
        ['用剛才的方法，自己試一道類似題。','換個情境，把方法再用一次。','先想一想，再選出你的答案。'][i];
      const easier=coach.previousGame&&(coach.level==='rebuild'?i<2:coach.level==='steady'&&i===0);
      return {...(easier?warmup(q,retry?.selected):q),step:easier?'暖身 · 二選一':['自己試試','換個例子','最後一關'][i],goal};
    });
  }
  const plan=[{q:rest.shift()},...focus];
  rest.sort((a,b)=>newFirst(a,b)||weight(a)-weight(b));
  if(plan.length===1)plan.push({q:rest.shift()});
  if(plan.length===2){
    const fresh=rest.filter(q=>!previous.has(q.prompt));
    plan.push({q:(fresh.length?fresh:rest).at(-1)});
  }
  return plan.map(({q,kind,selected},i)=>{
    const goal=kind==='hint'?'上次有提示，這回先試著自己想。':
      kind==='miss'?'上次這題有點難。用剛學到的方法再試一次。':
      i===0?'換一道類似題，把剛才的方法用一次。':
      i===1?'換個例子，說說你找到的線索。':'最後一題，試著把你的方法說給家人聽。';
    // Store two choices only when we actually need to simplify this task.
    const easy=coach.level==='rebuild'?i<2:coach.level==='steady'&&i===0;
    const task=easy?warmup(q,selected):q;
    return {...task,goal,step:easy?'暖身 · 二選一':i===2?'換題挑戰':'自己試試'};
  });
}

export function easeNext(q){
  const easier=q.choices.length>2?warmup(q):q;
  return {...easier,step:'再暖身 · 二選一',goal:'慢慢來，先比較這兩個選項，再選一個。'};
}
