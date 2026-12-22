// Each board exposes a small set of moves. Only a solved board can advance a chapter.
const colors=['red','yellow','blue','green','purple','orange'];
const zh=['紅','黃','藍','綠','紫','橘'];
const bells=['Do','Re','Mi','Sol'];
const words=[
  [['cat','貓','🐈'],['sun','太陽','☀️'],['egg','蛋','🥚'],['dog','狗','🐕'],['fox','狐狸','🦊'],['hat','帽子','🎩']],
  [['bird','鳥','🐦'],['star','星星','⭐'],['fish','魚','🐟'],['duck','鴨子','🦆'],['frog','青蛙','🐸'],['boat','船','⛵']],
  [['cloud','雲','☁️'],['whale','鯨魚','🐳'],['tiger','老虎','🐯'],['light','燈光','💡'],['plane','飛機','✈️'],['bread','麵包','🍞']]
];
const lost=[
  ['Animals','動物','🐾',[['cat','貓','🐈'],['dog','狗','🐕'],['rabbit','兔子','🐇'],['monkey','猴子','🐒'],['turtle','烏龜','🐢'],['dolphin','海豚','🐬']]],
  ['Food','食物','🍴',[['egg','蛋','🥚'],['apple','蘋果','🍎'],['bread','麵包','🍞'],['pizza','披薩','🍕'],['sandwich','三明治','🥪'],['carrot','胡蘿蔔','🥕']]],
  ['Clothes','衣物','👚',[['hat','帽子','🎩'],['socks','襪子','🧦'],['shirt','襯衫','👔'],['dress','洋裝','👗'],['jacket','外套','🧥'],['scarf','圍巾','🧣']]]
];
const arr=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const range=n=>arr(n,i=>i);
const sum=a=>a.reduce((v,x)=>v+x,0);
const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const hour=h=>h%12||12;
export const timeText=m=>hour(Math.floor(m/60))+':'+String(m%60).padStart(2,'0');
export const point=(i,size)=>'ABCDE'[i%size]+(Math.floor(i/size)+1);
export const glow=(q,state)=>sum(state.map(i=>q.values[i]));
export const cell=(i,n)=>'第 '+(Math.floor(i/n)+1)+' 排、第 '+(i%n+1)+' 格';

export function challenge(island,chapter,grade,variant=0){
  if(![island,chapter,grade].every(Number.isInteger)||island<1||island>11||chapter<1||chapter>3||grade<1||grade>6)throw RangeError('Invalid friend mission');
  const band=Math.floor((grade-1)/2),level=chapter-1;
  let seed=(island*19013+chapter*2971+grade*761+variant*4463)>>>0;
  const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
  function shuffle(values){
    const out=values.slice();
    for(let i=out.length-1;i>0;i--){
      const j=rand(i+1);[out[i],out[j]]=[out[j],out[i]];
    }
    return out;
  }
  const base={island,chapter,grade,variant};
  switch(island){
    case 1:{
      const count=Math.min(6,3+level+band),tiles=colors.slice(0,count);
      const answer=arr(2+band+level,i=>(i+rand(count))%count);
      if(new Set(answer).size===1)answer[1]=(answer[0]+1)%count;
      const backward=grade>=5&&chapter!==1;
      const pattern=backward?answer.slice().reverse():answer;
      const instruction=backward?'Read from right to left. ':'';
      const cue=instruction+pattern.map(i=>tiles[i]).join(backward?' · ':' → ');
      return {...base,kind:'signal',tiles,answer,cue,voice:instruction+pattern.map(i=>tiles[i]).join(', '),
        task:'根據英文燈號點燈，同一色可以按好幾次。',hint:(backward?'從右邊讀到左邊。':'')+answer.map(i=>zh[i]+'燈').join(' → ')};
    }
    case 2:{
      const count=3+band+(level===2?1:0),values=shuffle(range(9)).slice(0,count).map(n=>n+1);
      const tiles=values.map(n=>[n,n*10+level,n+' × '+(2+level),(n*6)+' ÷ 6',n+'/10','0.'+n][grade-1]);
      const down=chapter===2;
      const answer=range(count).sort((a,b)=>(values[a]-values[b])*(down?-1:1));
      if(same(answer,range(count))){tiles.reverse();answer.reverse()}
      return {...base,kind:'train',tiles,answer,cue:down?'大 → 小':'小 → 大',task:'依照大小點車廂，接到火車後面。',
        hint:'先找最'+(down?'大':'小')+'的 '+tiles[answer[0]]+'，再比較剩下的車廂。'};
    }
    case 3:{
      const paints=[[1,2],[0,1],[0,2]],round=(level+variant)%3;
      const goal=[3,5,4][round],answer=paints[round];
      const tiles=colors.slice(0,3),word=colors[goal];
      return {...base,kind:'paint',goal,tiles,answer,cue:band?'Mix '+word+(band===2?' without '+colors[3-sum(answer)]:'')+'.':word+' · '+zh[goal]+'色',
        voice:'Mix '+word+'.',task:'選兩種不同的顏料，看看混在一起的顏色。',hint:word+' 是'+zh[goal]+'色。試試'+answer.map(i=>zh[i]+'色').join('和')+'。'};
    }
    case 4:{
      const notes=shuffle(range(4)),motif=[[0,1],[0,0,1],[0,1,2,1]][level].map(i=>notes[i]);
      if(band===2)motif.push(notes[3]);
      const sample=motif.concat(motif),answer=arr(2+level+band,i=>motif[i%motif.length]);
      return {...base,kind:'bells',sample,tiles:bells,answer,cue:sample.map(i=>bells[i]).join('  '),
        task:'旋律一直重複，請接著敲 '+answer.length+' 個音。',hint:'每 '+motif.length+' 個音一組。從 '+motif.map(i=>bells[i]).join(' → ')+' 再開始。'};
    }
    case 5:{
      const cols=band===2?3:2,rows=2+Math.min(2,level+band);
      const left=shuffle(range(cols*rows)).slice(0,2+level+band);
      const answer=left.map(i=>i+cols-1-2*(i%cols));
      return {...base,kind:'garden',cols,rows,left,answer,cue:'左邊 ↔ 右邊',
        task:'中間是鏡子。點右邊的格子種花，讓兩邊左右對稱。',hint:'先找靠近鏡子的花，右邊也要一樣靠近鏡子。左邊最外側對應右邊最外側。'};
    }
    case 6:{
      const size=3+band,answer=shuffle(range(size*size)).slice(0,3+level+band);
      return {...base,kind:'stars',size,answer,cue:answer.map(i=>point(i,size)).join(' → '),
        voice:answer.map(i=>point(i,size).split('').join(' ')).join(', '),
        task:'先看上面的字母，再看左邊的數字，依序點星星。',hint:'例如 B2 在 B 欄、第 2 排。第一顆在'+cell(answer[0],size)+'。'};
    }
    case 7:{
      const count=grade===1?2:2+level%2,unit=grade===1?level+2:1+rand(2)+band;
      const weights=grade>=5?[1,level+2]:range(count).map(()=>1);
      const answer=weights.map(w=>w*unit),total=sum(answer);
      const cue=grade>=5?'甲：乙 ＝ '+weights.join('：'):total+' 個麵包，平分給 '+count+' 人';
      return {...base,kind:'bread',total,answer,cue,task:'點籃子放入麵包，把 '+total+' 個全部分完。用減號拿回。',
        hint:grade>=5?`總共有 ${sum(weights)} 份，每份 ${total} ÷ ${sum(weights)} ＝ ${unit} 個。甲拿一份。`:`平均分，每籃都是 ${total} ÷ ${count} ＝ ${unit} 個。`};
    }
    case 8:{
      const step=[60,30,15,15,5,5][grade-1];
      const start=(1+rand(11))*60;
      const delta=step*(1+level+rand(grade>4?11:3))+(grade>3?60:0);
      const answer=[(start+delta)%720];
      return {...base,kind:'clock',step,start,answer,cue:grade<=2?'調到 '+timeText(answer[0]):timeText(start)+' 再過 '+delta+' 分鐘',
        task:'按按鈕撥動時鐘。長針是分針，短針是時針。',hint:'長針走一圈是 60 分鐘，短針前進一格。目標是 '+timeText(answer[0])+'。'};
    }
    case 9:{
      const [word,meaning,picture]=words[band][(level+variant*3+grade)%6];
      const tiles=shuffle([...word.toUpperCase()]);
      if(tiles.join('')===word.toUpperCase())tiles.reverse();
      const available=range(tiles.length);
      const answer=[...word.toUpperCase()].map(ch=>available.splice(available.findIndex(i=>tiles[i]===ch),1)[0]);
      return {...base,kind:'paper',tiles,answer,word,picture,voice:word,
        cue:meaning+' · '+(grade===1||grade===2&&chapter===1?word:word[0]+' _'.repeat(word.length-1)),
        task:'聽單字或看圖，把紙片按正確的拼字順序摺好。',hint:word+' 是'+meaning+'。依序點 '+[...word.toUpperCase()].join(' → ')+'。'};
    }
    case 10:{
      const values=shuffle(range(8)).slice(0,4+band+level).map(i=>i+1);
      const answer=shuffle(range(values.length)).slice(0,2+Math.min(level,band+1));
      if(grade===1){
        values.splice(0,values.length,...shuffle([1,2,3,4,5]));
        answer.splice(0,answer.length,values.indexOf(1+level),values.indexOf(2+level));
      }
      if(grade===2)values.forEach((v,i)=>values[i]=v+10);
      if(grade>=3)values.forEach((v,i)=>values[i]=v*(grade===3?3:grade===4?8:grade===5?12:25));
      const target=sum(answer.map(i=>values[i]));
      return {...base,kind:'lantern',values,target,answer,cue:'目標亮度 '+target,task:'至少點亮兩盞燈籠，讓數字加總剛好等於目標。',
        hint:'可以用 '+answer.map(i=>values[i]).join(' ＋ ')+'。如果有別的湊法也可以！'};
    }
    case 11:{
      const count=band||level?3:2,groups=lost.slice(0,count);
      const items=shuffle(groups.flatMap((group,i)=>shuffle(group[3].slice(0,band===0?3:6)).slice(0,2+band).map(([word,meaning,pic])=>({word,meaning,pic,i}))));
      const answer=items.slice(0,3+level+band).map(it=>it.i);
      return {...base,kind:'sort',groups,items:items.slice(0,answer.length),answer,cue:'失物招領',
        task:'看英文單字，把每件失物送到正確的分類。',hint:groups.map(([a,b])=>a+'＝'+b).join('、')};
    }
  }
}

export function initial(q){
  if(q.kind==='bread')return q.answer.map(()=>0);
  if(q.kind==='clock')return [q.start];
  return [];
}
export function move(q,state,i){
  const out=state.slice();
  if(!Number.isInteger(i))return state;
  if(q.kind==='clock'){
    if(![q.step,-q.step,60,-60].includes(i))return state;
    return [(state[0]+i+720)%720];
  }
  if(q.kind==='bread'){
    const bin=i>=0?i:-i-1;
    if(bin>=out.length||i<0&&!out[bin]||i>=0&&sum(out)>=q.total)return state;
    out[bin]+=i<0?-1:1;return out;
  }
  const max={garden:q.rows*q.cols,lantern:q.values?.length,stars:q.size**2,sort:q.groups?.length}[q.kind]??q.tiles?.length;
  if(i<0||i>=max)return state;
  if(['garden','lantern','paint'].includes(q.kind)&&out.includes(i))return out.filter(v=>v!==i);
  if(['train','paper','stars'].includes(q.kind)&&out.includes(i))return state;
  if(q.kind!=='garden'&&q.kind!=='lantern'&&out.length>=q.answer.length)return state;
  return [...out,i];
}
export function judge(q,state){
  if(q.kind==='lantern'){
    if(state.length<2)return '要讓兩盞以上的燈籠一起發光喔！';
    const diff=q.target-glow(q,state);
    return diff===0?'':diff>0?'還差 '+diff+'，再點亮一盞或換一組。':'多了 '+(-diff)+'，可以先熄掉一盞。';
  }
  if(q.kind==='bread'){
    if(sum(state)<q.total)return '還有 '+(q.total-sum(state))+' 個麵包，記得全部分完。';
    const heavy=state.findIndex((v,i)=>v>q.answer[i]);
    return heavy<0?'':'「'+'甲乙丙'[heavy]+'」多拿了，按減號把麵包分給其他人。';
  }
  if(q.kind==='clock')return state[0]===q.answer[0]?'':'現在是 '+timeText(state[0])+'。再看看長針和短針的位置。';
  if(q.kind==='garden'||q.kind==='paint'){
    const extra=state.find(i=>!q.answer.includes(i)),missing=q.answer.find(i=>!state.includes(i));
    if(q.kind==='garden')return extra!=null?'右邊'+cell(extra,q.cols)+'多了一朵，點一下移除。':missing!=null?'右邊第 '+(Math.floor(missing/q.cols)+1)+' 排還有花沒種。':'';
    return state.length!==2?'選兩種顏料，點選過的顏料可以拿掉。':extra!=null?'還差一點，換掉'+zh[extra]+'色再調一次。':'';
  }
  if(same(state,q.answer))return '';
  // Identical letter tiles (e.g. the two Gs in EGG) can be used in either order.
  if(q.kind==='paper'&&state.map(i=>q.tiles[i]).join('')===q.word.toUpperCase())return '';
  const wrong=state.findIndex((v,i)=>q.kind==='paper'?q.tiles[v]!==q.tiles[q.answer[i]]:v!==q.answer[i]);
  if(wrong===-1)return '還有 '+(q.answer.length-state.length)+' 個位置等著你。';
  const tip={signal:'注意英文顏色的順序。',train:'先比較車廂的大小。',bells:'聽聽重複的那一段。',stars:'先找字母，再找數字。',paper:'再聽聽字母的順序。',sort:q.kind==='sort'?q.items[wrong].word+' 是'+q.items[wrong].meaning+'。':''};
  return '第 '+(wrong+1)+' 個要調整。'+tip[q.kind]+'按「退一步」或重來。';
}
