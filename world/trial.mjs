// Three connected locks. The key from each of the first two is visible when
// solving the last one, so a child can concentrate on applying the final clue.
const signals=[
  ['red','blue','green','yellow'],['pink','white','purple','orange'],
  ['small','big','long','short'],['left','right','top','bottom']
];
const names={red:'紅色',blue:'藍色',green:'綠色',yellow:'黃色',pink:'粉紅色',white:'白色',purple:'紫色',orange:'橘色',
  small:'小的',big:'大的',long:'長的',short:'短的',left:'左邊',right:'右邊',top:'上方',bottom:'下方'};
const goods=['雲朵','貝殼','月石','星星','鈴鐺','水桶','書包','時鐘','桃子','花盆','小鼓','稜鏡'];
const phrases=['發射飛船','敲響音樂盒','升起月亮','點亮燈塔','敲響發車鈴','放下彩虹橋','打開晚霞書櫃','停住秒針','轉動花輪','澆灌森林','喚醒太陽','點亮稜鏡塔'];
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
// The train carries a different puzzle at each stop. The passenger needs
// the right luggage tag, the number of parcels, then the platform sign.
const parcels=[
  ['bell','boot','book','clock','鈴鐺','雨靴','書','時鐘'],
  ['train','ticket','bag','seat','火車','車票','袋子','座位'],
  ['under','behind','beside','on','在下面','在後面','在旁邊','在上面'],
  ['first','second','third','fourth','第一','第二','第三','第四'],
  ['morning','afternoon','evening','night','早上','下午','傍晚','夜晚'],
  ['station','library','garden','lake','車站','圖書館','花園','湖邊']
];
function ticket(grade,i){
  const row=parcels[grade-1],word=row[i],other=row[(i+1)%4];
  const [voice,ask,help]=[
    ['Find the '+word+'.','要找哪一樣東西？','聽聽 the 後面的字。'],
    ['I see a '+word+'.','乘客看見了什麼？','I see 是「我看見」。'],
    ['It is '+word+' the bench.','車票在長椅的哪裡？','bench 是長椅，找找看前面的位置詞。'],
    ['Take the '+word+' train.','要搭第幾班車？','找出 train 前面表示順序的字。'],
    ['We left in the '+other+', but arrived in the '+word+'.','我們什麼時候抵達？','arrived 才是抵達的時間。'],
    ['Before we go to the '+other+', we must stop at the '+word+'.','我們得先去哪裡？','Before 表示在某件事之前。先找 must stop at 後面的地點。']
  ][grade-1];
  return {voice:voice.replace('in the night','at night'),ask,help,answer:row[4+i],
    others:[row[4+(i+1)%4],row[4+(i+2)%4]],why:word+' 的意思是「'+row[4+i]+'」。'};
}
function railMath(grade,i,u){
  const a=i+2,b=i%3+2,n=a*b;
  switch(grade){
    case 1:return ['車上有 '+(a+b)+' 個'+u+'，拿走 '+a+' 個。還有幾個？',b,'從原來的數量往回數。',(a+b)+' − '+a+' ＝ '+b];
    case 2:return ['第一節車廂有 '+(18+a)+' 個'+u+'，第二節有 19 個。共有幾個？',37+a,'先把兩個個位數相加。',(18+a)+' ＋ 19 ＝ '+(37+a)];
    case 3:return [n+' 個'+u+'平均放進 '+a+' 個箱子。每箱有幾個？',b,'找一個數乘上箱數，剛好等於總數。',n+' ÷ '+a+' ＝ '+b];
    case 4:return ['每節放 '+a+' 箱，每箱有 '+b+' 個'+u+'。兩節共有幾個？',2*n,'先算一節，再乘 2。',a+' × '+b+' × 2 ＝ '+(2*n)];
    case 5:return ['共有 '+(4*n)+' 個'+u+'，已送出四分之一。還剩幾個？',3*n,'剩下四分之三，先找出一份。',(4*n)+' ÷ 4 × 3 ＝ '+(3*n)];
    case 6:return ['車上有 '+(10*n)+' 個'+u+'，已卸下 60%。還剩幾個？',4*n,'剩下百分之幾？用 100% 減掉 60%。',(10*n)+' × 40% ＝ '+4*n];
  }
}
function skyClue(grade,i){
  const things=['cloud','star','tree','flower'],colors=['pink','green','yellow','purple'];
  const objects=['雲朵','星星','樹','花'],paints=colors.map(c=>names[c]);
  const j=(i+1)%4;
  const [voice,ask,answers,help]=[
    ['Find the '+things[i]+'.','白白要找什麼？',objects,'注意聽 the 後面的字。'],
    ['The flower is '+colors[i]+'.','小花是什麼顏色？',paints,'找出 is 後面的顏色。'],
    ['Put the key under the '+things[i]+'.','鑰匙要放在哪個東西下面？',objects,'under 表示在下面，留意最後一個字。'],
    ['First paint the door '+colors[i]+', then paint the roof '+colors[j]+'.','門要塗什麼顏色？',paints,'door 是門，roof 是屋頂。'],
    ['I saw a '+things[j]+' before I saw a '+things[i]+'.','白白後來才看到什麼？',objects,'before 是「在……之前」，先看到的是前面那樣東西。'],
    ['If the sky turns dark, use the '+colors[i]+' light. Otherwise, use the '+colors[j]+' one.','天已經黑了。要開哪種顏色的燈？',paints,'If 表示條件，otherwise 是條件不成立時的做法。']
  ][grade-1];
  return {voice,ask,answer:answers[i],others:[answers[j],answers[(i+2)%4]],help,
    why:(answers===paints?colors:things)[i]+' 就是「'+answers[i]+'」。'+(grade>=4?help:'')};
}
function skyMath(grade,i,u){
  const a=i+2,b=i%3+2,n=a*b;
  switch(grade){
    case 1:return ['白白有 '+a+' 個'+u+'，米粒有 '+b+' 個。合起來有幾個？',a+b,'從第一個數接著往上數。',a+' ＋ '+b+' ＝ '+(a+b)];
    case 2:return ['市集有 50 個'+u+'，送給大家 '+(18+a)+' 個，還有幾個？',32-a,'用原來的數量減去送出的。','50 − '+(18+a)+' ＝ '+(32-a)];
    case 3:return ['每層放 '+a+' 個'+u+'，共有 '+b+' 層。再加塔頂 2 個，共有幾個？',n+2,'先算各層合計，再加塔頂的。',a+' × '+b+' ＋ 2 ＝ '+(n+2)];
    case 4:return ['把 '+(n+1)+' 個'+u+'送上塔，一趟最多帶 '+b+' 個。至少要幾趟？',a+1,'有剩下的也要再走一趟。',(n+1)+' ÷ '+b+' ＝ '+a+' 餘 1，共 '+(a+1)+' 趟'];
    case 5:return ['有 '+(5*n)+' 個'+u+'，其中 2/5 在塔裡，其他在市集。市集有幾個？',3*n,'市集占全部的五分之三。',(5*n)+' ÷ 5 × 3 ＝ '+3*n];
    case 6:return ['紅色和藍色的'+u+'共 '+(7*n)+' 個，數量比為 3：4。藍色多幾個？',n,'總共 7 份，藍色比紅色多 1 份。',(7*n)+' ÷ (3 ＋ 4) × (4 − 3) ＝ '+n];
  }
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
  const sky=kind>=8,rail=kind>=4,one=sky?skyClue(grade,i):rail?ticket(grade,i):signal(grade,i);
  const [ask,value,help,why]=sky?skyMath(grade,i,goods[kind]):rail?railMath(grade,i,goods[kind]):math(grade,i,kind);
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
