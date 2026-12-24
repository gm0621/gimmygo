import {methods,levels} from './memory.mjs?v=77';

// Split only authored curriculum text. The learner's speech never enters the journal.
export function cues(q,math){
  const text=q.voice||q.prompt;
  if(math){
    const numbers=text.match(/\d+(?:[.:/]\d+)?%?/g)||[];
    if(numbers.length>=2)return numbers.slice(0,6);
  }
  if(/[a-z]/i.test(text)&&!math){
    const tokens=text.trim().split(/\s+/);
    if(tokens.length<=6)return tokens;
    const size=Math.ceil(tokens.length/4);
    return Array.from({length:Math.ceil(tokens.length/size)},(_,i)=>tokens.slice(i*size,(i+1)*size).join(' '));
  }
  return text.split(/[，。？、！]/).map(s=>s.trim()).filter(Boolean).slice(0,4);
}

function transfer(q){
  if(q.spec?.[0]!=='pair'||!q.prompt.includes('小鯨有'))return q;
  const [,a,b]=q.spec;
  return {
    voice:'',prompt:'小鯨有 '+a+' 顆星，小兔有 '+b+' 顆。小鯨送給小鳥 1 顆後，比小兔多幾顆？',
    answers:[a-b-1,a-b,a-1].map(String),
    tip:'先把送給小鳥的那顆拿走，再跟小兔比。',
    work:'小鯨還有 '+(a-1)+' 顆。再算 '+(a-1)+' − '+b+' ＝ '+(a-1-b)+' 顆。'
  };
}
export function practice(plan,level){
  // Keep the canonical answer at index zero. Random presentation is done only
  // after filtering. No reduced set ever reaches a scored lesson.
  const pool=plan.pool.map(q=>({...q,answers:level==='warm'?q.answers.slice(0,2):q.answers.slice()}));
  const weight=q=>q.prompt.length+(q.voice?.length||0)+q.answers.length*8;
  if(level==='up')pool.sort((a,b)=>weight(b)-weight(a));
  if(level==='warm')pool.sort((a,b)=>weight(a)-weight(b));
  return level==='up'?pool.map(transfer):pool;
}
export function planLabel(state){
  const type=state.level==='up'?'獨立解題':methods[state.method];
  return levels[state.level]+' · '+type;
}
export function summary(row){
  const {n,missed,assisted,correct,best}=row;
  return {
    counts:`最近 ${n} 題　自己答對 ${correct}　答錯 ${missed}　用提示或陪練 ${assisted}`,
    method:best.wins?`用「${methods[best.key]}」後，換題第一次就答對 ${best.wins} / ${best.tries} 次。`:
      row.scores.some(s=>s.tries)?'還在試哪種說法最清楚。':'還沒有解說後的換題紀錄。',
    next:row.level==='up'?'接著試進階挑戰':(row.level==='warm'?'先暖身，試兩個選項':'維持原本難度')+' · '+methods[row.method]
  };
}
export function journal(parent,rows,scope){
  const wrap=document.createElement('details');
  wrap.className='memoryBook';
  const title=document.createElement('summary');
  title.textContent='學習腳印'+(rows.length?' · '+rows.length+' 個觀念':'');
  wrap.append(title);
  const label=(tag,text)=>{
    const el=document.createElement(tag);
    el.textContent=text;
    wrap.append(el);
  };
  if(!rows.length)label('p','從下一次作答開始，吉米果會記住哪些觀念要多練習。');
  else label('small','每個觀念保留最近 10 題。同一題重試只算一次。換題表現用來選下一種解說方式。');
  for(const r of rows){
    const s=summary(r);
    label('b',(r.grade===7?'國一銜接':'小'+'一二三四五六'[r.grade-1])+' · '+r.title);
    if(r.often)label('strong','最近常卡住 · 先陪我練這個觀念');
    label('p',s.counts);
    label('p',s.method);
    label('strong','下次　'+s.next);
    if(scope&&(r.often||r.level==='warm')){
      const practice=document.createElement('button');
      practice.type='button';practice.className='primary';practice.textContent='立即練習';
      practice.onclick=async()=>{
        const [{stepSpec},{openSteps}]=await Promise.all([
          import('../family/step-lesson.mjs?v=79'),import('../family/step-ui.mjs?v=79')
        ]);
        const lesson=stepSpec({...r,subject:scope.subject});
        if(!lesson){practice.textContent='請回原關卡練習';return}
        if(practice.isConnected)openSteps({...scope,lesson});
      };
      wrap.append(practice);
    }
  }
  parent.append(wrap);
  return wrap;
}
