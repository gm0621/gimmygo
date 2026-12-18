// Small touchable models. Playing with them never counts as a wrong answer.
const copies=(n,render)=>Array.from({length:n},(_,i)=>render(i)).join('');
export function model(spec){
  if(!spec)return '';
  const [kind,a,b]=spec;
  const dots=(n,start=0)=>copies(n,i=>`<button class="dot" data-dot aria-label="第 ${start+i+1} 顆" aria-pressed="false"></button>`);
  const row=n=>`<span class="row">${dots(n)}</span>`;
  let picture='',note='點一點，做個記號';
  if(kind==='take'){picture=row(a);note='點餅乾，讓小澄吃一口'}
  if(kind==='pair'){picture=row(a)+row(b);note='點上下兩排，配成一對'}
  if(kind==='ten'){picture=`<span class="frame">${dots(a)+copies(10-a,i=>`<button data-dot class="dot empty" aria-label="空格 ${i+1}" aria-pressed="false"></button>`)}</span>`;note='點空格，幫我補滿'}
  if(kind==='box')picture=`<span class="frame">${dots(10)}</span>${row(a)}`;
  if(kind==='groups')picture=copies(a,()=>row(b));
  if(kind==='fraction'){
    picture=copies(a,i=>`<i class="${i<b?'filled':''}"></i>`);
    note='黃色是拿走的部分';
  }
  if(kind==='clock'){
    const hand=(d,len,color)=>`<path transform="rotate(${d} 60 60)" d="M60 60v-${len}" stroke="${color}" stroke-width="5" stroke-linecap="round"/>`;
    picture=`<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="59" fill="#fff8e4"/>${copies(12,i=>`<text x="${60+46*Math.sin(i*Math.PI/6)}" y="${65-46*Math.cos(i*Math.PI/6)}" text-anchor="middle" fill="#1c3d55" font-size="14">${i||12}</text>`)}${hand(30*a+15,25,'#1a4268')+hand(180,38,'#e55332')}<circle cx="60" cy="60" r="4" fill="#1a4268"/></svg>`;
    note='紅色長針是分針';
  }
  if(kind==='ruler'){
    picture=`<span class="strip" style="left:${a*10}%;width:${(b-a)*10}%"></span>`+
      copies(10,i=>`<button data-dot class="cm" aria-label="${i} 到 ${i+1} 公分" aria-pressed="false"><b>${i}</b></button>`)+'<b>10</b>';
    note='點直尺上的小格，量量看';
  }
  return `<div class="model ${kind}">${picture}</div><small class="instruction">${note}</small>`;
}

// One worked example per question, revealed after a successful attempt.
const working={
  11:['5 − 2 = 3','6 − 2 = 4','7 − 2 = 5'],
  12:['5 − 3 = 2','6 − 2 = 4','4 − 3 = 1'],
  13:['8 + 2 = 10','6 + 4 = 10','3 + 7 = 10'],
  14:['10 + 4 = 14','10 + 7 = 17','10 + 2 = 12'],
  21:['4 × 3 = 12','5 × 4 = 20','3 × 5 = 15'],
  22:['50 − 18 = 32','100 − 45 = 55','50 − 26 = 24'],
  23:['2 點過 30 分','7 點過 30 分','10 點過 30 分'],
  24:['9 − 3 = 6','7 − 2 = 5','8 − 4 = 4'],
  31:['3 艘坐滿，還有 2 人','4 艘坐滿，還有 3 人','5 艘坐滿，還有 1 人'],
  32:['6 份中取 2 份','5 份中取 3 份','8 份中取 3 份'],
  33:['2000 + 50 = 2050','1000 + 250 = 1250','3000 + 5 = 3005'],
  34:['2:45 → 3:00 → 3:10','4:50 → 5:00 → 5:20','7:35 → 8:00 → 8:15'],
  41:['(8 + 3) × 2 = 22','(6 + 4) × 2 = 20','(9 + 5) × 2 = 28'],
  42:['90° × 3 = 270°','90° × 1 = 90°','90° × 2 = 180°'],
  43:['2000 + 400 = 2400','3000 + 500 = 3500','1000 + 700 = 1700'],
  44:['6 × 12 ÷ 3 = 24','8 × 16 ÷ 4 = 32','9 × 15 ÷ 3 = 45'],
  51:['30 + 20 = 50 分','15 + 10 = 25 分','10 + 30 = 40 分'],
  52:['8 × 3 ÷ 10 = 2.4','12 × 4 ÷ 10 = 4.8','15 × 6 ÷ 10 = 9'],
  53:['6 × 4 × 3 = 72','8 × 5 × 2 = 80','7 × 3 × 4 = 84'],
  54:['4/12 + 3/12 = 7/12','5/10 + 2/10 = 7/10','3/12 + 2/12 = 5/12'],
  61:['5 × (6 ÷ 2) = 15','4 × (12 ÷ 3) = 16','7 × (8 ÷ 4) = 14'],
  62:['24 × 45/60 = 18','18 × 20/60 = 6','32 × 15/60 = 8'],
  63:['6 × 500 ÷ 100 = 30','4 × 2000 ÷ 100 = 80','5 × 1000 ÷ 100 = 50'],
  64:['2 × 5 × 3.14 = 31.4','2 × 10 × 3.14 = 62.8','2 × 3 × 3.14 = 18.84'],
  71:['3 − (−7) = 10','8 − (−5) = 13','4 − (−9) = 13'],
  72:['6 × 4 = 8 × 3 = 24','9 × 4 = 12 × 3 = 36','10 × 3 = 15 × 2 = 30'],
  73:['3/4 × 5/2 = 15/8','2/3 × 7/4 = 7/6','5/6 × 8/3 = 20/9'],
  74:['500 × 0.8 × 0.9 = 360','800 × 0.9 × 0.9 = 648','600 × 0.8 × 0.8 = 384'],
  75:['3 變成 −3，高度仍是 −4','−2 變成 2，高度仍是 5','−6 變成 6，高度仍是 −1'],
  76:['x = (21 − 6) ÷ 3 = 5','x = (32 − 8) ÷ 4 = 6','x = (19 − 5) ÷ 2 = 7']
};
export const solution=(id,i)=>working[id][i];
