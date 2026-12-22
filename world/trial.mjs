// Three connected locks. The key from each of the first two is visible when
// solving the last one, so a child can concentrate on applying the final clue.
const signals=[
  ['red','blue','green','yellow'],['pink','white','purple','orange'],
  ['small','big','long','short'],['left','right','top','bottom']
];
const names={red:'紅色',blue:'藍色',green:'綠色',yellow:'黃色',pink:'粉紅色',white:'白色',purple:'紫色',orange:'橘色',
  small:'小的',big:'大的',long:'長的',short:'短的',left:'左邊',right:'右邊',top:'上方',bottom:'下方'};
const goods=['雲朵','貝殼','月石','星星','鈴鐺','水桶','書包','時鐘','桃子','花盆','小鼓','稜鏡','鈴鐺','笛子','鼓墊','音符','種子','蓮子','橡果','雪花貼紙'];
const phrases=['發射飛船','敲響音樂盒','升起月亮','點亮燈塔','敲響發車鈴','放下彩虹橋','打開晚霞書櫃','停住秒針','轉動花輪','澆灌森林','喚醒太陽','點亮稜鏡塔','調準貓掌鈴','吹響竹笛','解凍鼓棒','打開月光大幕','裝滿花車','打開水閘','送出落葉信','擦亮溫室','調準望遠鏡','打開月牙海的出口','啟動工具箱','點亮山頂星圖','啟動磨坊','找回果醬標籤','放下吊籃','敲響早安鐘','轉動發條','啟動水車','叫醒七個夢','敲響暮鐘','找到摺線','找回墨水','畫出逗號','打開閱覽室','排好竹條','找回羽毛的顏色','拉開戲院布幕','點亮星海港','找出倒放的雨傘','調好雨天的顏色','敲響聽雨鼓','送出彩虹'];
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
function rainClue(grade,i){
  const weather=['sunny','windy','rainy','cloudy'],meanings=['晴天','有風','下雨','多雲'];
  const x=weather[i],y=weather[(i+1)%4];
  const [voice,ask,help]=[
    [x+'!', '棉棉說的天氣是什麼？','sun、wind、rain、cloud 分別是太陽、風、雨和雲。'],
    ['It is '+x+' today.','今天天氣如何？','留意 is 後面的天氣。'],
    ['It is '+y+' here. It is '+x+' at the lake.','湖邊的天氣如何？','at the lake 指在湖邊。'],
    ['It was '+y+' yesterday. Now it is '+x+'.','現在天氣如何？','yesterday 是昨天，now 是現在。'],
    ['It will be '+y+' after lunch, but the morning will be '+x+'.','上午的天氣如何？','after lunch 指午餐後，morning 才是上午。'],
    ['We can fly if it is '+x+'. If it is '+y+', we will stay home.','依照這個約定，什麼天氣才可以出發飛行？','聽 can fly 後面的條件。stay home 是待在家裡。']
  ][grade-1];
  return {voice,ask,help,answer:meanings[i],others:[meanings[(i+1)%4],meanings[(i+2)%4]],why:x+' 表示「'+meanings[i]+'」。'+help};
}
function rainMath(grade,i){
  const n=3+i;
  switch(grade){
    case 1:return ['小鴨接到 '+n+' 滴雨，又接到 2 滴，共有幾滴？',n+2,'從 '+n+' 往後數兩次。',n+' ＋ 2 ＝ '+(n+2)];
    case 2:return ['每排有 4 把傘，排了 '+n+' 排，共有幾把傘？',4*n,'每排都是 4 把。','4 × '+n+' ＝ '+4*n];
    case 3:return ['把 '+(6*n+2)+' 雙雨靴，每箱裝 6 雙，可裝滿幾箱？',n,'只算裝滿的箱子。',(6*n+2)+' ÷ 6 ＝ '+n+' 餘 2，裝滿 '+n+' 箱。'];
    case 4:return ['長方形接雨布長 '+(n+3)+' 公尺、寬 4 公尺，面積是幾平方公尺？',4*(n+3),'面積是長乘以寬。',(n+3)+' × 4 ＝ '+4*(n+3)];
    case 5:return ['水桶裡有 '+(5*n)+' 公升雨水，拿出五分之二澆花，還有幾公升？',3*n,'用掉五份中的兩份，還剩三份。',(5*n)+' ÷ 5 × 3 ＝ '+3*n];
    case 6:return ['黃傘和藍傘的數量比是 2 比 3，共有 '+(5*n)+' 把。藍傘有幾把？',3*n,'先算每一份有幾把，再取三份。',(5*n)+' ÷ (2 ＋ 3) × 3 ＝ '+3*n];
  }
}
function lanternClue(grade,i){
  const colors=['red','blue','green','yellow'];
  const names=['紅色','藍色','綠色','黃色'];
  const x=colors[i],y=colors[(i+1)%4];
  const [voice,ask,help]=[
    [x+'!','微微想要什麼顏色？','聽聽顏色的英文。'],
    ['A '+x+' lantern, please.','客人想要什麼顏色的燈？','lantern 是燈籠，顏色放在前面。'],
    ['My lantern is '+y+'. Your lantern is '+x+'.','你的燈是什麼顏色？','your 是你的，留意第二句。'],
    ['Put the '+y+' light above the '+x+' one.','下面那盞燈是什麼顏色？','above 表示在上方，後面提到的燈在下面。'],
    ['Light the '+y+' lantern after the '+x+' one.','哪一種顏色要先點亮？','after 是在某件事之後，先點後面提到的燈。'],
    ['We used to meet under the '+y+' light, but tonight we’ll meet by the '+x+' one.','今晚要在哪種顏色的燈旁集合？','used to 是以前的習慣，聽聽 tonight 後面說什麼。']
  ][grade-1];
  return {voice,ask,help,answer:names[i],others:[names[(i+1)%4],names[(i+2)%4]],why:x+' 是「'+names[i]+'」。'+help};
}
function lanternMath(grade,i){
  const a=3+i,b=6+i;
  switch(grade){
    case 1:return ['已點亮 '+a+' 盞燈，又點亮 3 盞。現在亮了幾盞？',a+3,'從亮著的盞數再往後數 3 下。',a+' ＋ 3 ＝ '+(a+3)];
    case 2:return ['有 '+(42+i)+' 張燈紙，用掉 7 張。還有幾張？',35+i,'把用掉的張數扣掉。',42+i+' − 7 ＝ '+(35+i)];
    case 3:return ['每排掛 '+b+' 盞燈，掛滿 '+a+' 排後，還剩 2 盞沒掛。原本有幾盞？',b*a+2,'掛好的盞數加上沒掛的兩盞。',b+' × '+a+' ＋ 2 ＝ '+(b*a+2)];
    case 4:return ['用彩帶繞長 '+b+' 公分、寬 '+a+' 公分的長方形燈框一圈，不重疊。需要幾公分？',2*(a+b),'兩條長邊、兩條短邊，全部加起來。','('+b+' ＋ '+a+') × 2 ＝ '+(2*(a+b))];
    case 5:return ['一條 '+(5*b)+' 公分的緞帶，用掉全長的 2/5。還剩幾公分？',3*b,'把緞帶分成 5 份，剩下 3 份。',5*b+' × 3/5 ＝ '+3*b];
    case 6:return ['做了 '+(4*b)+' 盞燈，已有 75% 送到。還有幾盞沒送到？',b,'100% 減掉 75%，剩下四分之一。',4*b+' × 25% ＝ '+b];
  }
}
function paperClue(grade,i){
  const words=grade<3?['book','pen','bag','desk']:['left','right','up','down'];
  const names=grade<3?['書','筆','書包','書桌']:['左','右','上','下'];
  const x=words[i],y=words[(i+1)%4];
  const [voice,ask,help]=[
    ['A '+x+'!','翻翻看到了什麼？','聽聽 a 後面的字。'],
    ['Here is my '+x+'.','翻翻在介紹自己的什麼東西？','my 後面說的就是牠的東西。'],
    ['Go '+x+' one step.','往哪個方向走一格？','聽聽 go 後面的方向。'],
    ['Go '+y+', then go '+x+'.','第二步往哪個方向？','then 是接著，留意第二個 go。'],
    ['Before you go '+y+', move '+x+' two steps.','第一步往哪個方向？','before 是在某件事之前，先做 move 後面的動作。'],
    ['I thought we should go '+y+', but the new map says to go '+x+' instead.','按照新地圖，往哪個方向走？','but 後面是更新過的路線，instead 表示改為。']
  ][grade-1];
  return {voice,ask,help,answer:names[i],others:[names[(i+1)%4],names[(i+2)%4]],why:x+' 是「'+names[i]+'」。'+help};
}
function paperMath(grade,i){
  const a=3+i,n=6+i;
  switch(grade){
    case 1:return ['翻翻帶來 '+a+' 本書，又借了 4 本。共有幾本？',a+4,'先數帶來的，再往後數 4 下。',a+' ＋ 4 ＝ '+(a+4)];
    case 2:return ['書架有 '+(32+i)+' 本書，借走 8 本，還有幾本？',24+i,'把借走的書從總數扣掉。',(32+i)+' − 8 ＝ '+(24+i)];
    case 3:return ['每層有 '+n+' 本書，放滿 '+a+' 層後，還有 5 本放在桌上。共有幾本？',n*a+5,'先算書架上有幾本。',n+' × '+a+' ＋ 5 ＝ '+(n*a+5)];
    case 4:return ['要送 '+(n*a+1)+' 本書，每袋最多裝 '+n+' 本。至少要幾袋？',a+1,'除完剩下的書也要有袋子裝。',(n*a+1)+' ÷ '+n+' ＝ '+a+' 餘 1，共要 '+(a+1)+' 袋。'];
    case 5:return ['做三角形書籤，底 '+(2*n)+' 公分，對應的高 '+a+' 公分。面積是幾平方公分？',a*n,'底乘以高，再除以 2。',2*n+' × '+a+' ÷ 2 ＝ '+(n*a)];
    case 6:return ['紅墨水和藍墨水的體積比是 3：5，共 '+(8*n)+' 毫升。藍墨水有幾毫升？',5*n,'把總量分成 8 份，藍墨水占 5 份。',8*n+' ÷ (3 ＋ 5) × 5 ＝ '+5*n];
  }
}
function clockClue(grade,i){
  const numbers=['three','four','five','six'],x=numbers[i],y=numbers[(i+1)%4];
  const [voice,ask,help]=[
    [x+'!','滴答說的是哪個數字？','從 one 開始慢慢數，數到你聽到的字。'],
    ['I see '+x+' clocks.','滴答看見幾個鐘？','聽聽 clocks 前面的數字。'],
    ['It’s '+x+' o’clock.','現在幾點？','o’clock 前面的數字就是幾點。'],
    ['We play at '+x+' and eat at '+y+'.','幾點開始玩？','play 是玩，找它後面的時間。'],
    ['Meet me at half past '+x+'.','約在幾點半？','half past five 指五點半。'],
    ['We planned to meet at '+y+', but the new time is a quarter past '+x+'.','改成幾點十五分？','but 後面是新時間，a quarter past 是過了十五分鐘。']
  ][grade-1];
  const labels=['三','四','五','六'];
  return {voice,ask,help,answer:labels[i],others:[labels[(i+1)%4],labels[(i+2)%4]],why:x+' 是「'+labels[i]+'」。'+(grade>=3?help:'')};
}
function clockMath(grade,i){
  const h=3+i,n=5+i;
  switch(grade){
    case 1:return ['大鐘剛敲了 '+h+' 下，接著又敲 3 下。共敲幾下？',h+3,'從剛才的數字繼續數 3 下。',h+' ＋ 3 ＝ '+(h+3)];
    case 2:return ['上午 '+h+' 點整開始計時，兩小時後是上午幾點？',h+2,'短針往前走兩大格。',h+' ＋ 2 ＝ '+(h+2)];
    case 3:return ['下午 3 點 '+(50+i)+' 分出發，走了 25 分鐘。到達時是下午 4 點幾分？',15+i,'一小時有 60 分鐘。',(50+i)+' ＋ 25 − 60 ＝ '+(15+i)];
    case 4:return ['做一只懷錶要 '+n+' 分鐘。連做 8 只，中間只休息一次，共休息 5 分鐘。總共幾分鐘？',8*n+5,'做錶的時間乘以 8，再加休息時間。',n+' × 8 ＋ 5 ＝ '+(8*n+5)];
    case 5:return ['今天有 '+(4*n)+' 分鐘空檔。用掉 3/4 後，還有幾分鐘？',n,'剩下的時間占全部的 1/4。',4*n+' × 1/4 ＝ '+n];
    case 6:return ['大小齒輪轉的圈數比是 2：5。大齒輪轉了 '+(h*2)+' 圈，小齒輪轉幾圈？',h*5,'先用大齒輪的圈數除以 2，求出一份，再取 5 份。',h*2+' ÷ 2 × 5 ＝ '+h*5];
  }
}
function bakeryClue(grade,i){
  const foods=['bread','milk','honey','jam'],tools=['cup','bowl','spoon','plate'];
  const names=grade%2?['麵包','牛奶','蜂蜜','果醬']:['杯子','碗','湯匙','盤子'];
  const words=grade%2?foods:tools;
  const x=words[i],y=words[(i+1)%4];
  const [voice,ask,help]=[
    ['I like '+x+'.','發發喜歡什麼？','I like 後面就是喜歡的東西。'],
    ['A '+x+', please.','客人想拿什麼？','please 是請，聽聽前面的字。'],
    ['We have some '+y+', but we need more '+x+'.','店裡還需要什麼？','need more 的意思是還需要更多。'],
    ['Put the '+y+' next to the '+x+'. Then give me the '+x+'.','最後要拿給店長什麼？','留意 give me 後面的物品。'],
    ['The '+y+' is for tomorrow. Please use the '+x+' for breakfast today.','今天早餐要用什麼？','tomorrow 是明天，today 是今天。'],
    ['I was going to wash the '+y+' first, but the baker needs the '+x+' right away.','烘焙師現在急著用什麼？','right away 是馬上，注意 but 後的改變。']
  ][grade-1];
  return {voice,ask,help,answer:names[i],others:[names[(i+1)%4],names[(i+2)%4]],why:x+' 是「'+names[i]+'」。'+(grade>=3?help:'')};
}
function bakeryMath(grade,i){
  const a=i+2,b=i+6,n=a*b;
  switch(grade){
    case 1:return ['盤裡有 '+b+' 個麵包，送出 2 個，還有幾個？',b-2,'把送出的兩個拿掉。',b+' − 2 ＝ '+(b-2)];
    case 2:return ['上午賣出 '+(24+b)+' 份，下午比上午多賣 8 份。下午賣出幾份？',32+b,'從上午的份數往上加。',(24+b)+' ＋ 8 ＝ '+(32+b)];
    case 3:return ['每盤有 '+b+' 個麵包，烤了 '+a+' 盤，又多烤了 3 個。共有幾個？',n+3,'先乘，再把多烤的加進去。',b+' × '+a+' ＋ 3 ＝ '+(n+3)];
    case 4:return ['有 '+(n+2)+' 份早餐，每箱最多裝 '+b+' 份。全部裝完至少要幾箱？',a+1,'剩下的早餐也要裝在箱子裡。',(n+2)+' ÷ '+b+' ＝ '+a+' 餘 2，還要多一箱，共 '+(a+1)+' 箱。'];
    case 5:return ['有 '+(4*b)+' 個麵包，賣出全部的 3/4。還剩幾個？',b,'賣掉 3 份，還剩 1 份。',(4*b)+' × 1/4 ＝ '+b];
    case 6:return ['麵粉和水的重量比是 3：2。用了 '+(30*b)+' 公克麵粉，水要幾公克？',20*b,'先用麵粉重量除以 3 求出每份重量，再取 2 份。',30*b+' ÷ 3 × 2 ＝ '+20*b];
  }
}
function starClue(grade,i){
  const things=['kite','boat','bell','lamp'],moves=['stop','turn','jump','fly'];
  const words=grade%2?things:moves;
  const names=grade%2?['風箏','船','鈴鐺','燈']:['停下來','轉彎','跳起來','飛起來'];
  const x=words[i],y=words[(i+1)%4];
  const [voice,ask,help]=[
    ['Show me the '+x+'.','跳跳想看什麼？','聽聽 the 後面的字。'],
    ['Please '+x+'!','跳跳請你做什麼？','Please 是請，接著就是要做的動作。'],
    ['Is that your '+y+'? No, it’s my '+x+'.','跳跳手上的是什麼？','注意 No 後面的回答。'],
    ['Don’t '+y+' yet. First, '+x+'.','第一個動作是什麼？','Don’t 表示先別做，first 表示首先。'],
    ['I can see the '+y+' from here, but the '+x+' is hidden behind a cloud.','什麼被雲遮住了？','behind a cloud 是在雲的後面。'],
    ['We planned to '+y+' at the gate, but now we need to '+x+' instead.','現在決定做哪個動作？','planned 是原來的計畫，注意 now 後面的改變。']
  ][grade-1];
  return {voice,ask,help,answer:names[i],others:[names[(i+1)%4],names[(i+2)%4]],why:x+' 是「'+names[i]+'」。'+(grade>=3?help:'')};
}
function starMath(grade,i){
  const a=i+2,b=i+5,n=a*b;
  switch(grade){
    case 1:return ['左邊有 '+a+' 顆星，右邊有 4 顆。一共有幾顆？',a+4,'兩邊合起來，往後數 4 下。',a+' ＋ 4 ＝ '+(a+4)];
    case 2:return ['一條船坐 '+b+' 人，坐滿 3 條船有幾人？',3*b,'把每條船的人數加三次。',b+' × 3 ＝ '+3*b];
    case 3:return ['每袋有 '+b+' 顆星砂，帶來 '+a+' 袋，用掉 4 顆。還有幾顆？',n-4,'先算全部，再減去用掉的。',b+' × '+a+' − 4 ＝ '+(n-4)];
    case 4:return ['晚上 7 點 '+(50+i)+' 分開始觀星，過了 25 分鐘，是晚上 8 點幾分？',15+i,'到 8 點還差幾分鐘？從 25 分鐘扣掉它。',(50+i)+' ＋ 25 − 60 ＝ '+(15+i)];
    case 5:return ['三角形的星圖底邊長 '+(b*2)+' 公分，對應的高是 '+a+' 公分。面積是幾平方公分？',n,'底乘以高，再除以 2。',2*b+' × '+a+' ÷ 2 ＝ '+n];
    case 6:return ['星圖的比例尺是 1：5000。圖上 '+b+' 公分的小路，實際長幾公尺？',b*50,'圖上 1 公分代表 5000 公分，也就是 50 公尺。',b+' × 5000 ÷ 100 ＝ '+b*50];
  }
}
function gardenClue(grade,i){
  const nouns=['seed','leaf','flower','tree'],actions=['dig','plant','water','wait'];
  const terms=grade%2?nouns:actions;
  const names=grade%2?['種子','葉子','花','樹']:['挖土','種植','澆水','等待'];
  const x=terms[i],y=terms[(i+1)%4];
  const [voice,ask,help]=[
    ['Point to the '+x+'.','要指哪一樣東西？','聽聽看最後一個字。'],
    ['Let’s '+x+'!','點點邀你做什麼？','Let’s 是邀大家一起做一件事。'],
    ['I see a '+y+', but I need a '+x+'.','點點需要什麼？','need 表示需要。'],
    ['First we '+y+'. Then we '+x+'.','接著要做什麼？','注意 then 後面的動作。'],
    ['I was looking for a '+y+' when I found a '+x+'.','實際找到的是什麼？','look for 是尋找，found 是找到了。'],
    ['Before we '+y+', we have to '+x+'.','得先做什麼？','before 是在某件事之前，先做 have to 後面的動作。']
  ][grade-1];
  return {voice,ask,help,answer:names[i],others:[names[(i+1)%4],names[(i+2)%4]],why:x+' 是「'+names[i]+'」。'+(grade>=3?help:'')};
}
function gardenMath(grade,i,u){
  const a=i+2,b=i+6,n=a*b,unit=u==='雪花貼紙'?'張':'顆';
  switch(grade){
    case 1:return ['盒裡有 '+b+' '+unit+u+'，送給點點 3 '+unit+'。還有幾'+unit+'？',b-3,'從原來的數量倒數三下。',b+' − 3 ＝ '+(b-3)];
    case 2:return ['第一袋有 '+(19+a)+' '+unit+u+'，第二袋比它多 9 '+unit+'。第二袋有幾'+unit+'？',28+a,'從第一袋的數量往上加。',(19+a)+' ＋ 9 ＝ '+(28+a)];
    case 3:return ['把 '+n+' '+unit+u+'平均分給 '+a+' 位花匠。每人分到幾'+unit+'？',b,'平均分，用總數除以人數。',n+' ÷ '+a+' ＝ '+b];
    case 4:return ['長方形花圃長 '+b+' 公尺、寬 '+a+' 公尺。繞一圈圍籬，留 1 公尺當入口。圍籬要幾公尺？',2*(a+b)-1,'四邊長度加起來，再扣掉入口。','（'+b+' ＋ '+a+'）× 2 − 1 ＝ '+(2*(a+b)-1)];
    case 5:return ['有 '+(5*n)+' 顆種子，其中 3/5 已發芽。還有幾顆沒發芽？',2*n,'每 5 份有 2 份還沒發芽。',(5*n)+' ÷ 5 × 2 ＝ '+2*n];
    case 6:return ['花園有 '+(5*n)+' 株花，紅花與黃花的株數比為 2：3。移走幾株黃花後，兩色會一樣多？',n,'總共 5 份，黃花比紅花多 1 份。',(5*n)+' ÷ (2 ＋ 3) × (3 − 2) ＝ '+n];
  }
}
function musicClue(grade,i){
  const instrument=['bell','flute','drum','piano'],action=['sing','dance','clap','jump'];
  const english=grade%2===1?instrument:action;
  const chinese=grade%2===1?['鈴鐺','笛子','鼓','鋼琴']:['唱歌','跳舞','拍手','跳起來'];
  const x=english[i],y=english[(i+1)%4];
  const [voice,ask,help]=[
    ['Find the '+x+'.','找出要用的樂器。','慢慢念一次，找出 the 後面的字。'],
    ['Let’s '+x+'!','小休邀你做什麼？','Let’s 表示邀大家一起做。'],
    ['I can play the '+x+', but I can’t play the '+y+'.','我會演奏什麼？','can 表示會，can’t 表示不會。'],
    ['First we '+y+', and then we '+x+'.','第二個動作是什麼？','then 表示接著要做的事。'],
    ['The '+y+' was too loud, so I chose the '+x+'.','最後選了哪一種樂器？','chose 的意思是選了。'],
    ['We usually '+y+' at the end, but tonight we will '+x+' instead.','今晚結尾要做什麼？','usually 說明平常的習慣，注意今晚的改變。']
  ][grade-1];
  return {voice,ask,help,answer:chinese[i],others:[chinese[(i+1)%4],chinese[(i+2)%4]],why:x+' 是「'+chinese[i]+'」。'+(grade>=3?help:'')};
}
function musicMath(grade,i,u){
  const a=i+2,b=6+i,n=a*b,unit=u==='笛子'?'支':'個';
  switch(grade){
    case 1:return ['舞臺上有 '+a+' '+unit+u+'，又拿來 3 '+unit+'。共有幾'+unit+'？',a+3,'從原本的數往後數三下。',a+' ＋ 3 ＝ '+(a+3)];
    case 2:return ['第一排放了 '+(15+a)+' '+unit+u+'，第二排比第一排少 8 '+unit+'。第二排有幾'+unit+'？',7+a,'比第一排少，要從第一排的數量減掉 8。',(15+a)+' − 8 ＝ '+(7+a)];
    case 3:return ['每小節有 4 拍，演奏 '+b+' 小節，共有幾拍？',b*4,'每小節都一樣多。','4 × '+b+' ＝ '+b*4];
    case 4:return ['每排有 '+b+' 個座位，坐滿 '+a+' 排後，還有 3 位觀眾站著。共來了幾位觀眾？',n+3,'先算坐著的，再加站著的。',b+' × '+a+' ＋ 3 ＝ '+(n+3)];
    case 5:return ['一首歌有 '+(4*n)+' 拍，休息的拍數占 1/4。要演奏幾拍？',3*n,'演奏占全部的四分之三。',(4*n)+' ÷ 4 × 3 ＝ '+3*n];
    case 6:return ['門票原價 '+(10*n)+' 元，學生票打八折。一張學生票可以省幾元？',2*n,'付八成，省下兩成。',(10*n)+' × 20% ＝ '+2*n];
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
  const rain=kind>=40,lantern=kind>=36,paper=kind>=32,clock=kind>=28,bakery=kind>=24,star=kind>=20,garden=kind>=16,moon=kind>=12,sky=kind>=8,rail=kind>=4,one=rain?rainClue(grade,i):lantern?lanternClue(grade,i):paper?paperClue(grade,i):clock?clockClue(grade,i):bakery?bakeryClue(grade,i):star?starClue(grade,i):garden?gardenClue(grade,i):moon?musicClue(grade,i):sky?skyClue(grade,i):rail?ticket(grade,i):signal(grade,i);
  const [ask,value,help,why]=rain?rainMath(grade,i):lantern?lanternMath(grade,i):paper?paperMath(grade,i):clock?clockMath(grade,i):bakery?bakeryMath(grade,i):star?starMath(grade,i):garden?gardenMath(grade,i,goods[kind]):moon?musicMath(grade,i,goods[kind]):sky?skyMath(grade,i,goods[kind]):rail?railMath(grade,i,goods[kind]):math(grade,i,kind);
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
