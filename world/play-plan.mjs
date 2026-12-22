// All games use a stable Taiwan day so a return visit resumes the same puzzle.
const fruit=[
  ['🍎','apple','蘋果'],['🍌','banana','香蕉'],['🍐','pear','梨子'],
  ['🍓','strawberry','草莓'],['🍊','orange','橘子'],['🥝','kiwi','奇異果']
];
const numbers=['zero','one','two','three','four','five','six'];
export const compass=[
  ['↑','up','上',0,-1],['→','right','右',1,0],['↓','down','下',0,1],['←','left','左',-1,0]
];
export const sum=items=>items.reduce((a,b)=>a+b,0);
export const equal=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);

function order(g,rand){
  const first=rand(g<3?3:6),size=g<3?3:g<5?4:5;
  const items=Array.from({length:size},(_,i)=>fruit[(i+first)%(g<3?3:6)]);
  const need=items.map(()=>0);
  const a=rand(size),b=(a+1+rand(size-1))%size;
  const units=g===1?1:1+rand(g<4?2:3);
  need[a]=units;
  if(g>1)need[b]=g===6?2*units:g===5?units+1+rand(2):1+rand(g===2?1:3);
  function name(i,n){
    const word=items[i][1];
    return n===1?word:word==='strawberry'?'strawberries':word+'s';
  }
  const pack=i=>numbers[need[i]]+' '+name(i,need[i]);
  const voice=g===6?`Pack ${pack(a)}. Pack twice as many ${name(b,2)}.`:
    g===5?`I need ${pack(a)} and ${numbers[need[b]-units]} more ${name(b,need[b]-units)} than ${name(a,2)}.`:
    `${g>2?'Bring me ':''}${pack(a)}${g>1?' and '+pack(b):''}, please.`;
  const hint=items.flatMap((it,i)=>need[i]?[it[2]+' × '+need[i]]:[]).join('、');
  return {kind:'order',title:'水果小店長',items,need,voice:voice.replace(/^./,c=>c.toUpperCase()),
    hint:(g===6?'twice 是兩倍。':g===5?'more … than 表示比前一種多。':'')+hint};
}
function cargo(g,rand){
  const a=2+rand(4),b=2+rand(4),c=2+rand(3);
  const [ask,target,weights,explain]=[
    [`先裝 ${a} 公斤，再加 ${b} 公斤`,a+b,[1,2,5],`${a} ＋ ${b} ＝ ${a+b}`],
    [`${a*10} 公斤的貨，送出 ${b} 公斤`,a*10-b,[1,5,10],`${a*10} － ${b} ＝ ${a*10-b}`],
    [`每箱 ${a} 公斤，共 ${b} 箱`,a*b,[1,5,10],`${a} × ${b} ＝ ${a*b}`],
    [`${a*b*c} 公斤平分給 ${c} 艘船，裝一艘的量`,a*b,[1,5,10],`${a*b*c} ÷ ${c} ＝ ${a*b}`],
    [`把 ${a*b} 公斤的 ${b-1}/${b} 裝上船`,a*(b-1),[1,2,5],`先除以 ${b} 再乘 ${b-1}，得到 ${a*(b-1)}`],
    [`米和豆的重量比是 ${a}：${b}，共 ${(a+b)*c} 公斤，只裝米`,a*c,[1,2,5],`每份 ${(a+b)*c} ÷ ${a+b} ＝ ${c}，米有 ${a} 份，重 ${a*c}`]
  ][g-1];
  return {kind:'cargo',title:'港口搬運王',ask,target,weights,hint:explain+' 公斤。點船上的箱子可以卸貨。'};
}
function trail(g,rand){
  const size=g<=2?3:g<=4?4:5;
  let x=rand(2)?0:size-1,y=rand(2)?0:size-1;
  const start=y*size+x,path=[start],moves=[];
  while(moves.length<g+1){
    const options=compass.map(([,,,dx,dy],i)=>({i,a:x+dx,b:y+dy}))
      .filter(({a,b})=>a>=0&&a<size&&b>=0&&b<size&&!path.includes(b*size+a));
    if(!options.length)break;
    const {i,a,b}=options[rand(options.length)];
    moves.push(i);x=a;y=b;path.push(y*size+x);
  }
  const names=g>=5?['north','east','south','west']:compass.map(d=>d[1]);
  return {kind:'trail',title:'藏寶航線',size,path,moves,names,voice:'Go '+moves.map(i=>names[i]).join(', then ')+'.',
    hint:names.map((word,i)=>word+' '+compass[i][0]).join('　')};
}
export function dailyGames(day,grade){
  let state=(day*37+grade*67)>>>0;
  const rand=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state/4294967296*n)};
  const games=[order(grade,rand),cargo(grade,rand),trail(grade,rand)];
  return games.slice(day%3).concat(games.slice(0,day%3));
}
