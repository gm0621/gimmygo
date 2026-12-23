import {starStories} from './star-stories.mjs?v=67';

// Trace one word, then plot four stops on a star chart. A repeated letter
// can be taken from either matching star. Each star can only be used once.
export function chart(key,chapter,grade){
  const story=starStories.get(key);
  if(!story||![1,2].includes(chapter)||!Number.isInteger(grade)||grade<1||grade>6)return null;
  const seed=story.index,letters=chapter===1;
  let path=[],prompts=[],hints=[];
  if(letters){
    path=[...story.word];
    prompts=path.map((_,i)=>'「'+story.meaning+'」的第 '+(i+1)+' 個字母');
    hints=path.map(()=>story.word);
  }else{
    // Each track is monotone, so the next stop is always a fresh tile.
    let n=grade===1?1+seed%3:grade===2?6+seed%8:grade===3?2+seed%3:grade===4?96+seed%9*8:grade===5?1+seed%7:64*(1+seed%4);
    for(let i=0;i<4;i++){
      const hop=1+(seed+i)%2,k=2+(seed+i)%3;
      let expression,tip;
      if(grade===1){
        const add=n>=9?1:hop;
        expression=n+' ＋ '+add;tip='從 '+n+' 往前數 '+add+' 格。';n+=add;
      }else if(grade===2){
        const add=6+k;
        expression=n+' ＋ '+add;tip=add===10?'十位加 1，個位不變。':'可以先加 10，再減掉 '+(10-add)+'。';n+=add;
      }else if(grade===3){
        expression=n+' × 2';tip='算算 '+n+' 加上自己。';n*=2;
      }else if(grade===4){
        const diff=4*k;
        expression=i%2?n+' − '+diff:n+' ÷ 2';
        tip=i%2?'往回走 '+diff+' 格。':'把 '+n+' 平分成兩份。';
        n=i%2?n-diff:n/2;
      }else if(grade===5){
        expression=n+' ＋ '+k/10;tip='小數點對齊，十分位加 '+k+'。';n=+(n+k/10).toFixed(1);
      }else{
        const rate=hop===1?50:25;
        expression=n+' 增加 '+rate+'%';
        const extra=n*rate/100;
        tip='先算 '+n+' 的'+(rate===50?'一半':'四分之一')+'，再加回 '+n+'。';n+=extra;
      }
      path.push(String(n));prompts.push(expression+' ＝ ？');hints.push(tip);
    }
  }
  const tiles=path.slice();
  for(let i=0;tiles.length<9;i++){
    const val=letters?String.fromCharCode(97+(seed+i*7)%26):
      String(+(Number(path[i%4])+(grade===5?0.1:1)*(1+Math.floor(i/4))).toFixed(5));
    if(!tiles.includes(val))tiles.push(val);
  }
  let state=seed*73+grade*31+chapter;
  for(let i=tiles.length-1;i>0;i--){
    state=state*16807%2147483647;
    const j=state%(i+1);
    [tiles[i],tiles[j]]=[tiles[j],tiles[i]];
  }
  return {tiles,path,prompts,hints};
}
export function trace(board,used,n){
  return !!board&&Number.isInteger(n)&&n>=0&&n<9&&!used.includes(n)&&
    used.length<board.path.length&&board.tiles[n]===board.path[used.length];
}
