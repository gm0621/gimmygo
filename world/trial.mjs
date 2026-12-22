// Three connected locks. The key from each of the first two is visible when
// solving the last one, so a child can concentrate on applying the final clue.
const signals=[
  ['red','blue','green','yellow'],['pink','white','purple','orange'],
  ['small','big','long','short'],['left','right','top','bottom']
];
const names={red:'紅色',blue:'藍色',green:'綠色',yellow:'黃色',pink:'粉紅色',white:'白色',purple:'紫色',orange:'橘色',
  small:'小的',big:'大的',long:'長的',short:'短的',left:'左邊',right:'右邊',top:'上方',bottom:'下方'};
const goods=['雲朵','貝殼','月石','星星'];
const phrases=['發射飛船','敲響音樂盒','升起月亮','點亮燈塔'];
function signal(grade,index){
  const row=signals[grade<3?grade-1:grade===3?2:grade===4?3:0];
  const word=row[index],other=row[(index+1)%4];
  const prompts=[
    'Find the '+word+' star.',
    'I need a '+word+' light.',
    'Choose the '+word+' one.',
    'The key is at the '+word+'.',
    'The light was '+other+', but now it is '+word+'.',
    'The '+other+' light is broken. Use the '+word+' one instead.'
  ];
  return {voice:prompts[grade-1],ask:grade===1?'找出星星的顏色。':grade===2||grade===5?'找出燈光的顏色。':grade===3?'要拿哪一把鑰匙？':grade===4?'鑰匙在哪裡？':'哪一盞燈可以用？',
    answer:names[word],others:[names[other],names[row[(index+2)%4]]],
    help:grade===5?'找找 but now 後面的顏色。':grade===6?'broken 表示壞了，看看 Use 後面怎麼說。':grade===4?'at the 後面的字說明位置。':'慢慢念一次，找出 '+word+' 這個字。',
    why:word+' 就是「'+names[word]+'」。'};
}
function math(grade,i,kind){
  const a=i+2,b=i%3+2,u=goods[kind],n=a*b;
  switch(grade){
    case 1:return [u+'有 '+a+' 個，又來了 '+b+' 個。現在有幾個？',a+b,'把兩組合起來數。',a+' ＋ '+b+' ＝ '+(a+b)];
    case 2:return ['有 '+(31+a)+' 個'+u+'，送走 18 個，還剩幾個？',13+a,'從原來的數量減掉送走的數量。',(31+a)+' − 18 ＝ '+(13+a)];
    case 3:return ['每箱有 '+(a+2)+' 個'+u+'，'+b+' 箱共有幾個？',(a+2)*b,'每箱一樣多，試試看乘法。',(a+2)+' × '+b+' ＝ '+(a+2)*b];
    case 4:return ['把 '+(n+1)+' 個'+u+'裝箱，每箱最多 '+b+' 個。全部裝完至少要幾箱？',a+1,'先看能裝滿幾箱。剩下的也需要箱子。',(n+1)+' ÷ '+b+' ＝ '+a+' 餘 1，多準備一箱，共 '+(a+1)+' 箱'];
    case 5:return ['有 '+(3*n)+' 個'+u+'，拿出全部的 2/3。拿出了幾個？',n*2,'先算出 1/3，再拿兩份。',(3*n)+' ÷ 3 × 2 ＝ '+(n*2)];
    case 6:return ['A、B 兩船共載 '+(5*n)+' 個'+u+'，數量比是 2：3。B 船載了幾個？',n*3,'先分成 2 ＋ 3 份，B 船占 3 份。',(5*n)+' ÷ 5 × 3 ＝ '+(3*n)];
  }
}
function rotate(q,offset){
  const opts=[q.answer,...q.others].map(String);
  return {...q,answer:opts[0],options:opts.slice(offset).concat(opts.slice(0,offset))};
}
export function trial(grade,kind,seed=0){
  const i=(seed+kind)%4;
  const one=signal(grade,i),[ask,value,help,why]=math(grade,i,kind);
  const two={ask,answer:value,others:[value+1,value-1],help,why};
  const subtract=grade>=3&&(i%2===1),change=grade===1?1:grade===2?2:Math.min(value-1,grade+1);
  const result=value+(subtract?-change:change);
  const tag=n=>one.answer+' · '+n;
  const three={voice:subtract?'Go back '+change+'.':'Go forward '+change+'.',
    ask:'保留第一關的線索，從數字 '+value+' 出發。哪組密碼能'+phrases[kind]+'？',
    answer:tag(result),others:[tag(value+(subtract?1:-1)),one.others[0]+' · '+result],
    help:(subtract?'back 是往回走，數字要變小。':'forward 是往前走，數字要變大。')+'別換掉第一把鑰匙喔！',
    why:(subtract?'往回走':'往前走')+change+' 格，'+value+(subtract?' − ':' ＋ ')+change+' ＝ '+result+'。配上「'+one.answer+'」就成功了！'};
  return [one,two,three].map((q,k)=>rotate(q,(seed+grade+kind+2*k)%3));
}
