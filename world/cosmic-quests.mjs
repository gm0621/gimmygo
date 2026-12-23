// Derive short drills from lesson text, never from the original answer key.
const palette=[['red','紅','#ff606f'],['blue','藍','#2583ff'],['yellow','黃','#ffdb27'],['green','綠','#18bb77'],['purple','紫','#ac57f1']];
const compass=[['above','上方'],['right','右邊'],['below','下方'],['left','左邊']];
const alphabet='abcdefghijklmnopqrstuvwxyz';
const range=n=>Array.from({length:n},(_,i)=>i);
const cycle=(xs,i)=>xs.slice(i%xs.length).concat(xs.slice(0,i%xs.length));
const nearby=n=>[n,n+1,n>0?n-1:n+3,n+2];
const wordsOf=s=>s.match(/[A-Za-z]+(?:['’][A-Za-z]+)?/g)||[];
export function cosmicQuest(p,line,round=0){
  const {cosmic:id,level:l,sample}=p;
  const text=String(line||sample).slice(0,240);
  const words=wordsOf(text),number=text.match(/\d{1,3}/);
  const seed=(number?Number(number[0]):words[0]?.length||id)+round;
  const wordPool=words.filter(w=>/^[a-z]{3,10}$/i.test(w));
  function make(prompt,board,steps,choices,hint,clue,extras={}){
    const path=steps.map(String),keys=[...new Set([...path,...choices.map(String)])];
    return {prompt,board,path,keys,hint,clue:String(clue),...extras};
  }
  switch(id){
    case 1:{
      const pool=wordPool.filter(w=>/[aeiou]/i.test(w));
      const source=pool.length?pool:['whale','ocean','music'];
      const word=source[round%source.length].toLowerCase(),tones=[];
      const board=word.replace(/[aeiou]/g,c=>tones.length<l?(tones.push(c),'＿'):c);
      return make('聽單字，依序找回浪花蓋住的母音。',board,tones,[...'aeiou'],
        '原來的單字是 '+word+'。找找 a、e、i、o、u。',word,{voice:word});
    }
    case 2:{
      const jump=[0,1,2,5][l],back=l>1&&seed%2===0;
      const a=seed%9+(back?(l+1)*jump:1),row=range(l+2).map(i=>a+(back?-1:1)*jump*i);
      return make('每跳一次'+(back?'往回':'前進')+jump+' 格。接下來會踩到哪些數字？',
        row.map((n,i)=>i<2?n:'？').join(' → '),row.slice(2),[a,row[1],row[2]+1],
        '從 '+row[1]+' 出發，每次'+(back?'減':'加')+' '+jump+'。',row.join(' → '));
    }
    case 3:{
      const letters=cycle([...'ABCDEFGH'],seed).slice(0,4);
      const start=compass.findIndex(([w])=>new RegExp('\\b'+w+'\\b','i').test(text));
      const order=cycle([0,1,2,3],(start<0?seed:start+round)).slice(0,l);
      const labels=order.map(i=>compass[i][0]);
      const grid='　 '+letters[0]+'　\n'+letters[3]+'  ★  '+letters[1]+'\n　 '+letters[2]+'　';
      return make('以星星為中心，依序找出 '+labels.join(' → ')+' 的字母。',grid,order.map(i=>letters[i]),letters,
        order.map(i=>compass[i].join(' 是')).join('、')+'。',labels.join(' → ')+'：'+order.map(i=>letters[i]).join(' '));
    }
    case 4:{
      const n=[0,10+seed%10,20+seed%80,100+seed%900][l],hundreds=Math.floor(n/100),tens=Math.floor(n/10)%10;
      const board=(hundreds?'百位 '+hundreds+'　':'')+'十位 '+tens+'　個位 '+n%10;
      return make('把雲朵包合起來，共有幾朵？',board,[n],[n+10,n+1,n-1],
        '每個百是 100 朵，每個十是 10 朵。',board+' ＝ '+n);
    }
    case 5:{
      const ops=l===1?['＋','−']:l===2?['＋','−','×']:['＋','−','×','÷'];
      const order=cycle(ops,seed).slice(0,l),b=2+seed%4,a=b*(3+seed%4);
      const val={'＋':a+b,'−':a-b,'×':a*b,'÷':a/b};
      return make('依序填入正確的運算符號。',order.map(op=>a+' □ '+b+' ＝ '+val[op]).join('\n'),order,ops,
        '加、乘會變大，減、除會變小。各算一次試試。',order.map(op=>a+op+b+'＝'+val[op]).join('，'));
    }
    case 6:{
      const listed=words.map(w=>palette.find(([en])=>w.toLowerCase()===en)).filter(Boolean);
      const row=[...new Set([...listed,...cycle(palette,seed)])].slice(0,l+1);
      return make('從左到右，找出每道光的英文顏色。',row.map(c=>c[1]).join(' → '),row.map(c=>c[0]),palette.map(c=>c[0]),
        row.map(c=>c[1]+'色是 '+c[0]).join('，')+'。',row.map(c=>c[0]).join(' '),{colors:row.map(c=>c[2])});
    }
    case 7:{
      const sentence=words.length>=3&&words.every(w=>w.length<=14)?words:wordsOf(sample);
      const row=sentence.slice(0,l+2),hidden=cycle(range(row.length),round).slice(0,l+1).sort((a,b)=>a-b);
      const phrase=row.join(' ');
      return make('依照「'+phrase+'」補回空格。',row.map((w,i)=>hidden.includes(i)?'＿':w).join(' '),
        hidden.map(i=>row[i]),[...row,'under','the','blue'],'從左往右讀，一個空格放一個字。',phrase,{voice:phrase});
    }
    case 8:{
      const begin=1+seed%([0,6,60,600][l]),odd=seed%2,row=range(2*l+2).map(i=>begin+i);
      const line=cycle(row,seed+1),path=line.filter(n=>n%2===odd);
      return make('從左到右點亮所有'+(odd?'奇數':'偶數')+'燈。',line.join('　'),path,line,
        '看個位數，'+(odd?'1、3、5、7、9 是奇數。':'0、2、4、6、8 是偶數。'),path.join(' → '));
    }
    case 9:{
      const unit=l===1?1:50,a=unit*(1+seed%8),b=unit*(2+seed%5);
      const answer=l===3?1000-a:a+b;
      return make(l===3?'倒出一部分後，還剩幾毫升？':'兩杯合起來是幾毫升？',
        l===3?'1 公升 − '+a+' 毫升':a+' 毫升 ＋ '+b+' 毫升',[answer],[answer+unit,answer-unit,answer+2*unit],
        l===3?'1 公升等於 1000 毫升，試著用減法。':'單位相同，可以直接把數字加起來。',answer+' 毫升');
    }
    case 10:{
      const size=1+l,n=size*(2+seed%5)+(l===1?0:seed%size),q=Math.floor(n/size),rest=n%size;
      return make(l===1?'每兩拍一組，可以分成幾組？':'先點完整組數，再點剩餘拍數。',
        n+' 拍 ÷ 每組 '+size+' 拍',l===1?[q]:[q,rest],[...nearby(q),...range(size)],
        '每次圈出 '+size+' 拍，最後不足一組的就是剩下的。',n+' ＝ '+size+' × '+q+' ＋ '+rest);
    }
    case 11:{
      const start=(wordPool.length?alphabet.indexOf(wordPool[0][0].toLowerCase())+round:seed)%(25-l);
      const row=[...alphabet.slice(start,start+l+2)];
      return make('照字母順序，補回風鈴裡的字母。',row.map((c,i)=>i&&i<=l?'♢':c).join('　'),row.slice(1,-1),row,
        '從 '+row[0]+' 開始唱字母歌。',row.join(' '),{voice:row.join(', ')});
    }
  }
}

// Weave up to three answers from each guardian into a new two-colour route.
// A repeated word may reuse its star. The colour disambiguates equal values.
export function weave(results,level){
  const route=[],columns=[];
  for(let i=0;i<level;i++)for(const [side,q] of results.entries()){
    if(q.path[i]!==undefined)route.push({side,value:q.path[i]});
  }
  for(const [side,q] of results.entries()){
    const values=[...new Set([...q.path.slice(0,level),...q.keys])].slice(0,3);
    columns.push(cycle(values,(q.board.length+side+level)%values.length));
  }
  return {route,columns};
}
