// A short exercise derives its material from the child's prompt (or a sample
// if there's no usable word/number). No answer key from a lesson is needed.
const count=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
const arrows=['↑','→','↓','←'],dirs=['up','right','down','left'];
const clock=t=>(Math.floor(t/60)%12||12)+':'+String(t%60).padStart(2,'0');
const letters='abcdefghijklmnopqrstuvwxyz';
const range=n=>Array.from({length:n},(_,i)=>i);
const unique=values=>[...new Set(values.map(String))];
const near=n=>[n,n+1,n>1?n-1:n+3,n+2];
const getWords=s=>s.match(/[a-z]+(?:['’][a-z]+)?/ig)||[];
export function quest(p,line,round=0){
  const {wish,level,sample}=p;
  const input=String(line||sample).slice(0,280);
  const words=getWords(input);
  const numbers=(input.match(/\d+|[a-z]+/ig)||[]).map(s=>/^\d+$/.test(s)?Number(s):count.indexOf(s.toLowerCase()))
    .filter(n=>Number.isInteger(n)&&n>=0&&n<1000);
  const seed=(numbers[0]??words[0]?.length??wish)+round;
  const span=level+1;
  function task(prompt,board,values,options,hint,clue,visual){
    const path=values.map(String);
    return {prompt,board,path,keys:unique([...options,...path]),hint,clue:String(clue),visual};
  }
  switch(wish){
    case 1:{
      const row=words.length?words:getWords(sample);
      const offset=round%row.length;
      const text=row.slice(offset).concat(row.slice(0,offset)).slice(0,5);
      // Keep sentence order intact. Shift the hidden words, not the sentence.
      const sentence=row.slice(0,6);
      const holes=range(Math.min(level,Math.max(1,sentence.length-1))).map(i=>(i+offset)%sentence.length).sort((a,b)=>a-b);
      const missing=holes.map(i=>sentence[i]);
      const board=sentence.map((s,i)=>holes.includes(i)?'✦':s).join(' ');
      return task('對照「'+sentence.join(' ')+'」，依序補回星星蓋住的字。',board,missing,
        unique([...missing,...text,...['sun','sky','moon','go']]).slice(0,Math.max(4,missing.length+2)),
        '從左邊讀起，先找到第 '+(holes[0]+1)+' 個字。',sentence.join(' '));
    }
    case 2:{
      const gap=level===1?2:level===2?5:3+round%5,a=seed%30;
      const train=range(3+span).map(i=>a+gap*i);
      return task('從左往右，每站走一樣遠。依序接上車廂。',train.map((n,i)=>i<3?n:'▢').join(' → '),
        train.slice(3),[...train.slice(3),a+3*gap-1,a+3*gap+1],'用 '+train[1]+' 減 '+a+'，再用同樣的間隔往前走。',train.join(' '));
    }
    case 3:{
      const limit=[0,10,20,100][level],unit=limit===100?10:1;
      const value=unit===10&&numbers[0]>0&&numbers[0]%10===0?numbers[0]/10+round:seed;
      const n=(value%(limit/unit)||1)*unit,b=limit-n;
      return task('珍珠要湊滿 '+limit+' 顆。還少幾顆？',n+' ＋ □ ＝ '+limit,[b],
        near(b/unit).map(x=>x*unit),'先數空格，每格代表 '+unit+' 顆珍珠。',n+' + '+b+' = '+limit,{n:n/unit,total:limit/unit});
    }
    case 4:{
      const pool=unique((words.join('')+'mailbox').toLowerCase().match(/[a-z]/g));
      const mail=range(span).map(i=>pool[(round+i)%pool.length]);
      return task('依信封順序，點對應的小寫字母。',mail.map(x=>'✉ '+x.toUpperCase()).join('　'),mail,
        unique([...mail,...letters]).slice(0,span+2),'找出每一組大寫和小寫，例如 A 和 a。',mail.join(''));
    }
    case 5:{
      const total=[0,4,6,8][level],n=1+seed%(total-1);
      const list=range(total-1).map(i=>(i+1)+'/'+total);
      return task('藍色的冰占整盤的幾分之幾？',total+' 等份',[n+'/'+total],
        unique([n+'/'+total,...list,(n+1)+'/'+(total+1)]).slice(0,5),
        '分母是全部格數，分子是藍色格數。',n+' / '+total,{n,total});
    }
    case 6:{
      const pool=unique([...numbers,...range(6).map(i=>seed%18+i+1)]).slice(0,span+1).map(Number).sort((a,b)=>a-b);
      if(level===3)pool.reverse();
      return task('依大小點選數字，讓孔雀開屏。',level===3?'大 → 小':'小 → 大',pool,
        pool,'位數愈多的正整數愈大，位數一樣就從左邊比。',pool.join(' '));
    }
    case 7:{
      const match=input.match(/\b([01]?\d|2[0-3])[:：]([0-5]\d)\b/)||sample.match(/(\d+):(\d+)/);
      const t=Number(match[1])*60+Number(match[2])+5*round,delta=[0,15,35,75][level],end=t+delta;
      return task('蝸牛還要走 '+delta+' 分鐘。幾點到？',clock(t)+' ＋ '+delta+' 分鐘',
        [clock(end)],[end-15,end,end+15,end+60].map(clock),'走到整點還差 '+(60-t%60)+' 分鐘。記得每滿 60 分鐘就進一小時。',clock(end),{minutes:t});
    }
    case 8:{
      const rows=seed%4||4,cols=level+2,n=rows*cols;
      return task('每排種子一樣多。全部有幾顆？',Array(rows).fill('● '.repeat(cols).trim()).join('\n'),
        [n],near(n),'一排 '+cols+' 顆，共有 '+rows+' 排。把每排的數量加起來。',cols+' × '+rows+' = '+n);
    }
    case 9:{
      const pool=words.filter(s=>/^[a-z]{3,10}$/i.test(s));
      const word=(pool.length?pool[round%pool.length]:'light').toLowerCase(),start=(round+1)%(word.length-level+1);
      const path=Array.from(word.slice(start,start+level));
      return task('看清楚「'+word+'」，找回少掉的字母。',word.slice(0,start)+'＿'.repeat(level)+word.slice(start+level),path,
        unique([...path,...word,...letters]).slice(0,level+3),'空格從第 '+(start+1)+' 個字母開始。一格只放一個。',word);
    }
    case 10:{
      const items=words.map(s=>dirs.indexOf(s.toLowerCase())).filter(n=>n>=0);
      const steps=range(span).map(i=>items[i]??(i+round+wish)%4);
      return task('照指令飛行，每個英文點一次箭頭。',steps.map(i=>dirs[i]).join(' · '),steps.map(i=>arrows[i]),
        arrows,'up ↑、right →、down ↓、left ←',steps.map(i=>dirs[i]).join(' '));
    }
    case 11:{
      const beats=['咚','嗒','叮','啪'],unit=range(span).map(i=>beats[(round+i)%4]);
      const start=(seed+1)%span;
      const path=range(span).map(i=>unit[(i+start)%span]);
      return task('找到重複的鼓聲，敲出接下來的 '+span+' 拍。',[...unit,...unit,...unit.slice(0,start),'…'].join(' '),path,
        beats,'每 '+span+' 拍重複一次。從頭數，對齊前一組的節拍。',path.join(' '));
    }
  }
}
