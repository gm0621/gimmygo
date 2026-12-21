import {mathPool} from './math-pool.mjs?v=26';
import {listeningPool} from './listening-pool.mjs?v=26';
import {explain} from './exam-notes.mjs?v=26';
import {scene,questMathSkill} from './quest-bank.mjs?v=34';
import {source} from '../family/coach.mjs?v=34';

// Keep an immutable canonical order for grading. The screen shuffles the
// displayed choices independently, including when a child tries again.
function question(prompt,answers,hint,reason,voice){
  return {prompt,choices:[...new Set(answers.map(String))],correct:0,hint,reason,voice};
}
function six(make){return Array.from({length:6},(_,i)=>make(i))}
function rectangles(q){
  const text=q.prompt;
  if(/兩張卡片/.test(text))return six(i=>{
    const x=i+8,y=2+i%3,flip=i%2;
    const a=[x,y],b=[x-1,y+1],first=flip?b:a,last=flip?a:b;
    return question(`兩張卡片的周長相同。甲長 ${first[0]}、寬 ${first[1]}，乙長 ${last[0]}、寬 ${last[1]}（公分）。哪一張面積比較大？`,
      [flip?'甲':'乙',flip?'乙':'甲','一樣大'],'各自算長 × 寬，再比較。',
      `甲有 ${first[0]*first[1]} 平方公分，乙有 ${last[0]*last[1]} 平方公分。周長相同，面積卻可能不同。`);
  });
  if(/正方形/.test(text))return six(i=>{
    const a=[3,6,4,7,9,8][i];
    return question(`一條 ${a*4} 公分的繩子圍成正方形，面積是幾平方公分？`,
      [a*a,a*2,a*8===a*a?a*3:a*8],'正方形有四條等長的邊，先把繩長除以 4。',
      `邊長 ${a*4} ÷ 4 ＝ ${a} 公分，面積 ${a} × ${a} ＝ ${a*a} 平方公分。`);
  });
  const both=text.includes('籬笆')&&text.includes('草皮');
  const area=!both&&/蓋住|鋪滿|面積|平方/.test(text);
  return six(i=>{
    const x=7+i,y=2+i%4,p=2*(x+y),a=x*y;
    const object=['花圃','場地','草地','菜園','花園','球場'][i];
    const intro=`長方形${object}長 ${x} 公尺、寬 ${y} 公尺。`;
    const h='圍一圈要走四條邊，鋪滿裡面要數有幾排、每排幾格。';
    const line=`周長 ＝（${x} ＋ ${y}）× 2 ＝ ${p} 公尺。`,fill=`面積 ＝ ${x} × ${y} ＝ ${a} 平方公尺。`;
    return both?question(intro+'周長和面積各是多少？',[`${p} 公尺，${a} 平方公尺`,`${a} 公尺，${p} 平方公尺`,`${x+y} 公尺，${a} 平方公尺`],h,line+fill):
      area?question(intro+'鋪滿要幾平方公尺的草皮？',[a,p,x+y],h,fill):
      question(intro+'沿邊圍一圈需要多少公尺的圍網？',[p,a,x+y],h,line);
  });
}
function fractions(q){
  const half=/對折|對半分/.test(q.prompt);
  return six(i=>{
    const [n,d,k]=half?[1,2,i+2]:[[1,4,2],[2,5,3],[3,5,2],[2,3,3],[3,8,2],[5,6,2]][i];
    const total=d*k,paint=n*k;
    return question(`紙帶分成 ${d} 等份，塗了 ${n} 份。每份再平分成 ${k} 小格，現在塗了整條的幾分之幾？`,
      [`${paint}/${total}`,`${n}/${total}`,`${paint+1}/${total}`],
      '分得更細，塗色範圍沒有變。全部和塗色的格數都要乘上同一個數。',
      `共 ${d} × ${k} ＝ ${total} 格，塗了 ${n} × ${k} ＝ ${paint} 格。所以 ${n}/${d} ＝ ${paint}/${total}。`);
  });
}
function height(q){
  const two=q.choices.some(c=>c.includes(' and '));
  const word=/Who is tall|is tall\.$/.test(q.voice)?'tall':'short';
  const other=word==='tall'?'short':'tall';
  return six(i=>{
    const [a,b,c]=['Leo Zoe Ken','Ann Max May','Jay Lily Tim','Ivy Dan Amy','Jim Sue Tom','Ben Jo Kim'][i].split(' ');
    const pair=[a+' is '+word+'.',b+' is '+other+'.'];
    if(two)pair.push(c+' is '+word+'.');
    if(i%2)pair.reverse();
    const voice=pair.join(' ')+' Who is '+word+'?';
    return question(voice+'\n請選出符合描述的人。',two?[a+' and '+c,a+' and '+b,b+' and '+c]:[a,b],
      'tall 是個子高，short 是個子矮。聽清楚最後問哪一個詞。',
      `${two?a+' 和 '+c:a} 的描述是 ${word}，${b} 的描述是 ${other}。`,voice);
  });
}
function storyEnglish(grade,id,daily){
  const [a,x,b,y]=scene(grade,id,daily)||['Good morning!','早安','Good night!','晚安'];
  const hint='先想想要表達的意思，再把兩個句子念一次。';
  const reason=`${a} 表示「${x}」，${b} 表示「${y}」。`;
  return [question(`想表達「${x}」，選哪一句？`,[a,b],hint,reason),
    question(`吉米果說「${b}」跟「${x}」意思一樣嗎？`,['不一樣','一樣'],hint,reason,b),
    question(`甲說「${b}」；乙說「${a}」。誰的意思是「${x}」？`,['乙','甲'],hint,reason,b+' '+a),
    question(`想表達「${y}」，選哪一句？`,[b,a],hint,reason),
    question(`「${a}」可以用來表示「${x}」嗎？`,['可以','不可以'],hint,reason,a),
    question(`「${a}」和「${b}」依序是什麼意思？`,[x+'、'+y,y+'、'+x],hint,reason,a+' '+b)];
}
function bridge(id,q){
  return six(i=>{
    const a=i+2,b=i%3+2;
    if(id==='71'){
      if(q.prompt.includes('相差'))return question(`從 −${a} 到 ${b} 相差多少？`,[a+b,Math.abs(a-b),a+b+1],
        '先走到 0，再走到正數。',`兩段相加，${a} ＋ ${b} ＝ ${a+b}。`);
      return question(`地面記為 0，地下 ${a+2} 公尺記成多少？`,['−'+(a+2),a+2,0],'往下走用負數。',`比 0 低 ${a+2}，要寫成 −${a+2}。`);
    }
    if(id==='75'){
      const y=q.prompt.includes('y 軸'),xFlip=`(−${a}, ${b})`,yFlip=`(${a}, −${b})`;
      return question(`點 (${a}, ${b}) 對 ${y?'y':'x'} 軸鏡射後在哪裡？`,[y?xFlip:yFlip,y?yFlip:xFlip,`(−${a}, −${b})`],
        '想想左右翻或上下翻，哪個位置不變？',y?'對 y 軸鏡射只改變 x 的正負。':'對 x 軸鏡射只改變 y 的正負。');
    }
    return q.prompt.includes('2x')?question(`${b}x ＝ ${a*b}，x 是多少？`,[a,a+1,a*b],'兩邊同除以係數。',`${a*b} ÷ ${b} ＝ ${a}。`):
      question(`x ＋ ${b} ＝ ${a+b}，x 是多少？`,[a,a+b,a+2*b],'等號兩邊減去同一個數。',`${a+b} − ${b} ＝ ${a}。`);
  });
}
export function match(q,original){
  const text=q.prompt,src=original.prompt;
  // Mixed topics often alternate two operations in the bank.
  const signals=[/剩|少|減|−|找回|取走|用掉/,/共|合起|加|＋/,/每|平均/,/時|分/,/比|差/,/幾倍|乘|×/,/面積|平方/,/周長|圍/,/左/,/右/];
  return signals.filter(re=>re.test(text)&&re.test(src)).length+(q.prompt===original.prompt?2:0);
}
export function similarPool(unit,q){
  const [subject,grade,term,id,skill]=unit.split('.');
  const story=term==='story'||term==='daily';
  if(story&&subject==='english')return storyEnglish(grade,id,term==='daily');
  if(term==='story'&&grade==='7'&&['71','75','76'].includes(id))return bridge(id,q);
  const k=story?questMathSkill(grade,id,term==='daily')||(/送人/.test(q.prompt)?'m17':'m16'):skill;
  if(k==='m95')return rectangles(q);
  if(k==='m96')return fractions(q);
  if(k==='height'&&/Who is|^\w+ is (tall|short)\.$/.test(q.voice)&&!/(thin|strong)/.test(q.voice))return height(q);
  const free=id==='free'&&!story?source({key:unit,subject}):null;
  const bank=free?.items||(subject==='math'?mathPool:listeningPool)[k];
  if(!Array.isArray(bank))return [];
  const variants=bank.map((v,i)=>{
    const tip=v.tip||free?.tip,reason=explain({...v,tip,skill:k,id:k+'-'+(i+2)});
    const intro=v.spec?.[0]==='schedule'?'船班時間為 '+v.spec.slice(1).join('、')+'。\n':'';
    const prompt=intro+(v.voice?v.voice+'\n':'')+v.prompt;
    return question(prompt,v.answers,tip,reason,v.voice);
  });
  const old=new Set([q.prompt,q.voice?q.voice+'\n'+q.prompt:q.prompt]);
  return variants.filter(v=>{
    if(old.has(v.prompt)||(v.voice&&v.voice===q.voice))return false;
    old.add(v.prompt);return true;
  }).sort((a,b)=>match(b,q)-match(a,q));
}
