// A care turn borrows lesson content, never the lesson's scoring callbacks.
// In each source bank the first answer is the key. Shuffle only the displayed copy.
const tidy=s=>String(s??'').replace(/\s+/g,' ').trim();
const signature=q=>[q.prompt,q.voice,...(['schedule','count'].includes(q.spec?.[0])?q.spec:[])].map(tidy).join('|');
const samePattern=q=>signature(q).replace(/\d+([./:]\d+)?/g,'#');
export const delayFor=grade=>grade<=2?45000:grade<=4?55000:65000;
export const invites={
  wrong:['沒關係。要一起找線索嗎？','retry'],
  idle:['慢慢想，我在這裡。要陪你試一步嗎？','retry2'],
  hints:['我們換個方法，一步一步試好嗎？','retry3'],
  demo:['要和我一起解開這一題嗎？','team']
};
const greetings=new Map([
  ['hello','朋友走進來了。見面時揮揮手，說 Hello!'],
  ['goodbye','放學要離開了，揮手跟朋友說 Goodbye!'],
  ['good morning','morning 是早上。太陽剛升起，遇見朋友就說 Good morning!'],
  ['good night','night 是夜晚。準備睡覺了，跟家人說 Good night!']
]);
function greeting(q){return greetings.get(q.voice.toLowerCase().replace(/[!.]$/,''))}
export function question(q){
  const answers=[...new Set((q.answers||[]).map(tidy).filter(Boolean))];
  const [type,a,b]=q.spec||[];
  const extra=type==='schedule'?'第一班 '+a+'，第二班 '+b+'。':'';
  return {...q,answers,prompt:extra+tidy(q.prompt),voice:tidy(q.voice),tip:tidy(q.tip),work:tidy(q.work)};
}
export function fromDrill(q){
  const right=q.answer??q.choices[q.correct];
  const prompt=q.voice&&q.prompt.startsWith(q.voice+'\n')?q.prompt.slice(q.voice.length+1):q.prompt;
  return {prompt,voice:q.voice,tip:q.hint||q.reason,work:q.reason,
    answers:[right,...q.choices.filter(v=>v!==right)],spec:q.schedule?['schedule',...q.schedule]:null};
}
export function fromReview({examples,why},solve){
  return examples.map(([prompt,right,a,b,spec],i)=>({prompt,answers:[right,a,b],spec,tip:why,work:solve?.(i)}));
}
function variations(c,q){
  if(c.grade===1&&c.subject==='math'&&/^點空格，放上/.test(q.prompt)){
    return [2,3,4,5,6,7].filter(n=>!q.prompt.includes(n)).map(n=>({
      prompt:'小鯨撿到這些星星。數一數，一共有幾顆？',voice:'',spec:['count',n],
      answers:[n,n-1,n+1],tip:'從左邊開始，每指一顆就數一次。',work:'跟我數。'+Array.from({length:n},(_,i)=>i+1).join('、')+'。一共 '+n+' 顆。'
    }));
  }
  if(q.spec?.[0]==='pair'&&/多帶?幾|相差/.test(q.prompt)){
    return [[6,4],[5,2],[7,3],[8,5],[6,2]].filter(([a,b])=>a!==q.spec[1]&&a-b!==Number(q.answers[0])).map(([a,b])=>({
      prompt:`小鯨有 ${a} 顆星，小兔有 ${b} 顆。小鯨多幾顆？`,
      spec:['pair',a,b],answers:[a-b,a,a+b],tip:'一上一下配成一對。只數沒有配到的星星。',
      work:`配好 ${b} 對，還剩 ${a} − ${b} ＝ ${a-b} 顆。`
    }));
  }
  if(c.subject==='math'&&c.grade>=3&&/長方形|甲板/.test(q.prompt+c.topic)&&/長.{0,10}寬/.test(q.prompt)&&
    /平方|一圈|周長|護欄|面積/.test(q.prompt)&&!/怎麼變|改成|三角形/.test(q.prompt)){
    const edge=/一圈|周長|護欄/.test(q.prompt);
    return [[5,3],[6,2],[7,4],[8,2]].map(([a,b])=>{
      const around=(a+b)*2,area=a*b;
      return {prompt:`長方形花圃長 ${a} 公尺，寬 ${b} 公尺。`+(edge?'沿四周綁一圈彩帶，要幾公尺？':'鋪滿草皮，需要幾平方公尺？'),
        spec:['grid',a,b],answers:edge?[around,area,a+b]:[area,around,a+b],
        tip:edge?'沿著外框走，兩個長和兩個寬都要走到。':'數方格。每排的格數乘上排數，就是鋪滿的格數。',
        work:edge?`${a} ＋ ${b} ＋ ${a} ＋ ${b} ＝ ${around} 公尺`:`${a} × ${b} ＝ ${area} 平方公尺`};
    });
  }
  if(c.subject==='math'&&c.grade>=5&&/異分母/.test(c.topic)&&/加|又|共|＋/.test(q.prompt)&&!/剩|還差|減去/.test(q.prompt)){
    return [6,8,10].map(n=>({
      prompt:`早上讀了故事書的 1/2，下午又讀了全書的 1/${n}。一共讀了全書的幾分之幾？`,
      answers:[(n/2+1)+'/'+n,'2/'+(2+n),'2/'+n],tip:`把一半拆成 ${n} 分之幾，再把讀過的份數加起來。`,
      work:`1/2 ＝ ${n/2}/${n}，再加 1/${n}，共 ${n/2+1}/${n}。`
    }));
  }
  return [];
}
function closeness(a,b){
  const common=[...new Set(a.prompt)].filter(x=>/[\p{L}]/u.test(x)&&b.prompt.includes(x)).length;
  return (samePattern(a)===samePattern(b)?100:0)+(a.spec&&a.spec[0]===b.spec?.[0]?20:0)+
    (a.answers[0]!==b.answers[0]?6:0)+common;
}
export function planCare(context,{current,others}){
  const original=question(current);
  const seen=new Set([signature(original)]);
  const valid=items=>items.map(question).filter(q=>{
    const key=signature(q);
    if(!q.prompt||q.answers.length<2||seen.has(key))return false;
    seen.add(key);
    return true;
  });
  const special=valid(variations(context,original));
  const pool=special.length>=2?special:valid(others).sort((a,b)=>closeness(original,b)-closeness(original,a));
  if(!pool.length)return;
  // Keep the closest match for the independent check. A demonstration never
  // contains its question, even in the small three-example review decks.
  const model=pool.length>=2?pool.splice(1,1)[0]:original;
  const math=context.subject==='math',low=context.grade<=2;
  let start=math?(low?'指一指，題目要我們找什麼？':'先找出題目最後問的量，再看哪些數字和它有關。'):
    (low?'先聽一遍。你聽到了哪個熟悉的字？':'先看問題，再讀一次。找找看，哪幾個字和問題有關？');
  let clue=original.tip||context.rule;
  if(original.pieces){
    start=math?'先看起點，再想每一步要接什麼。':'先聽完整句，再找第一個聲音。';
    clue='前兩張可以這樣接　'+original.pieces.slice(0,2).join(' → ');
  }else if(original.spec?.[0]==='pair'){
    const [,a,b]=original.spec;
    start=`上排有 ${a} 顆，下排有 ${b} 顆。讓上下兩顆牽手，誰會找不到朋友呢？`;
    clue='配好的兩排一樣多。只有沒牽到手的，才算多出來的。';
  }else if(greeting(original)){
    start=/morning|night/i.test(original.voice)?'看看窗外。是太陽剛升起，還是已經要睡覺了？':'想像你在教室門口揮手。是剛見面，還是要離開了？';
    clue='剛見面說 Hello! 要離開說 Goodbye! 早上可以說 Good morning! 睡前說 Good night!';
  }else if(math&&/異分母/.test(context.topic)){
    start='把紙條對摺，再對摺一次。半張紙剛好占四小格裡的幾格呢？';
  }else if(!math&&!original.voice){
    start=low?'先看看圖和問題。哪個字能幫你選答案？':'找出句子裡的關鍵字，試著換成自己的話說說看。';
  }
  return {context,original,start,clue:clue||others[0]?.tip||'把題目拆開，看看下面的例子。',model,pool};
}
export function reasoning(q){
  const right=q.answers[0],reason=greeting(q)||q.work||q.tip;
  if(reason?.includes(right)&&!greeting(q)&&q.work)return reason;
  return [reason,'這一題選「'+right+'」。'].filter(Boolean).join(' ');
}
export function checkClue(q,picked){
  if(q.spec?.[0]==='pair'){
    const [,a,b]=q.spec;
    return (Number(picked)===a+b?'你數了兩排的總數。':Number(picked)===a?'這是上排全部的數量。':'')+
      `先遮住 ${b} 對，只數多出來的。`;
  }
  if(greeting(q))return greeting(q);
  return '再看一次「'+picked+'」。'+(q.tip||'把選項放回題目裡讀讀看。');
}
