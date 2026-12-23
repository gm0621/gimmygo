// One work site per season. Each episode has its own signal and delivery.
// All inputs are generated locally, including the accessible names on the crates.
const sites=[
  null,
  ['星鯨灣','米粒','燈塔','燈石','霧吃掉了航線，米粒找不到下一盞燈！','海霧散了，米粒跟著光游向下一站！',['引路燈','港口燈','月牙燈','星光燈']],
  ['明天號','風鈴狐','風鈴站','鈴鐺','風停了，月台上的小狐狸聽不見發車鈴。','叮叮噹！列車載著乘客穿過雲海。',['月台鈴','車門鈴','隧道鈴','發車鈴']],
  ['雲上城','薄荷熊','彩虹橋','彩石','雲朵分開了，小熊過不了山谷。','彩虹連起兩座雲峰，小熊背著畫板過橋了！',['橋墩','橋面','欄杆','拱門']],
  ['月光劇場','鈴尾貓','月光樂臺','音石','月亮不唱歌了，舞臺上只聽得見貓的呼嚕聲。','音符飛上屋頂，月亮終於唱出了下一句！',['低音鼓','風琴','月牙琴','星光麥克風']],
  ['四季花園','春芽刺蝟','花園','種子','花圃空空的，蜜蜂捧著空罐子回來了。','花兒紛紛打開小門，蜜蜂採到花蜜啦！',['春日花圃','夏日花圃','秋日花圃','冬日花圃']],
  ['星圖島','星砂天馬','星圖','星砂','夜空少了一段星路，天馬在原地繞圈圈。','星星牽起手，天馬沿著新星路飛走了！',['東方星路','南方星路','西方星路','北方星路']],
  ['晨光麵包店','麥穗小羊','麵包爐','麵糰','烤盤空了，小羊的早餐車還出不了門。','小麵包膨起肚子，香味叫醒了整條街！',['早餐盤','野餐盤','分享盤','慶典盤']],
  ['鐘錶店','發條柴犬','鐘樓','齒輪','時間卡住了，小狗跳起來卻落不了地。','指針轉起來了！小狗落在軟綿綿的坐墊上。',['秒針','分針','時針','報時鐘']],
  ['紙龍島','摺紙浣熊','紙飛機場','色紙','信件堆成小山，紙龍的郵袋裝不下了。','紙飛機接力起飛，把信送進每一個窗戶。',['摺紙臺','機翼','尾翼','跑道']],
  ['願望燈會','竹編小熊貓','燈會','燈芯','河畔暗了下來，小熊貓找不到許願的地方。','一盞盞燈籠升空，河面上也亮起了願望！',['門口燈','河畔燈','許願燈','團圓燈']],
  ['晴天鎮','雨衣小鴨','晴天臺','雨珠','太陽躲進烏雲，鴨寶寶的雨衣曬不乾。','烏雲散開了，鴨寶寶穿著暖暖的雨衣去踩水！',['集雨槽','雨量筒','風向球','晴天窗']]
];
export const validSite=id=>typeof id==='string'&&/^(?:[1-9]|1[01])-(?:[1-9]|1\d|2[0-8])$/.test(id);
export function siteId({season,episode:e}){
  const n=e.extra>=0?1+e.extra%28:e.number;
  return season+'-'+n;
}
export function project(id){
  if(!validSite(id))return null;
  const [season,number]=id.split('-').map(Number);
  const [island,friend,landmark,item,problem,ending,parts]=sites[season];
  const part=parts[Math.floor((number-1)/7)];
  const stop=(number-1)%7;
  const messages=[
    number===1?problem:part+'需要新的'+item+'，'+friend+'在等你！',part+'的圖紙被風吹走了，快幫'+friend+'補貨！',friend+'找到了空箱子，裡面的'+item+'呢？',
    '送貨船迷路了！幫我把'+item+'送到'+part+'。','再多一點'+item+'，'+part+'就能運作了！',
    friend+'在碼頭等著接收下一批'+item+'。',part+'只差最後一批'+item+'了！'
  ];
  const replies=[ending,'圖紙回來了！'+friend+'把它釘在新貨箱上。','空箱子裝滿啦！'+friend+'在箱蓋上畫了你的笑臉。',
    '船靠岸了！'+friend+'正用力向你揮手。',part+'動起來了！大家一起拍手。','補給安全抵達，碼頭升起了感謝旗。',part+'完工了！'+ending];
  const seed=(season-1)*29+number-1;
  return {id,season,number,island,friend,landmark,item,problem:messages[stop],ending:replies[stop],part,seed};
}
const colors=[['blue','藍','#32adff'],['red','紅','#ff6255'],['green','綠','#2ec992'],['yellow','黃','#ffd438']];
const symbols=[['star','星星'],['heart','愛心'],['moon','月亮'],['flower','花朵']];
function stamp(c,s,n){
  const [color,zh,paint]=colors[c%4],[shape,name]=symbols[s%4];
  return {color,zh,paint,shape,name,n,label:zh+'色 · '+n+' 個'+name+'圖案'};
}
export function signal({seed:k},grade){
  const c=(k+Math.floor(k/4))%4,s=Math.floor(k/2)%4,n=1+k%3;
  const target=stamp(c,s,grade<4?1:n);
  const {color,shape,name,zh}=target;
  const triples=[
    [stamp(c+1,s+1,1),stamp(c+2,s+2,1)],
    [stamp(c+1,s+1,1),stamp(c+2,s+2,1)],
    [stamp(c,s+1,1),stamp(c+1,s,1)],
    [stamp(c,s,n%3+1),stamp(c+1,s,n)],
    [stamp(c,s+1,n),stamp(c+1,s,n)],
    [stamp(c,s,n%3+1),stamp(c,s+1,n)]
  ];
  const count=['','one','two','three'][n],noun=shape+(n===1?'':'s');
  const others=triples[grade-1];
  const [a,b]=others; // The first is the quantity distractor for grade six.
  const line=[
    color[0].toUpperCase()+color.slice(1)+', please!',
    'Find the '+shape+'.',
    'Bring me the '+color+' '+shape+'.',
    'I need '+count+' '+color+' '+noun+'.',
    'Look for '+(n===1?'a ':'')+noun+' on the box. Skip the box marked in '+b.color+'.',
    'Only look at boxes with '+shape+'s. Choose the one with '+(n>a.n?'more':'fewer')+' than '+['','one','two','three'][a.n]+' '+shape+(a.n===1?'':'s')+'.'
  ][grade-1];
  const hint=[
    color+' 是'+zh+'色。',
    shape+' 是'+name+'。',
    color+' 是'+zh+'色，'+shape+' 是'+name+'。兩個條件都要符合。',
    count+' 是 '+n+'，再看 '+color+' 和 '+shape+'。',
    '先找'+name+'，再排除'+b.zh+'色的圖案。',
    '只看'+name+'，'+(n>a.n?'more than 是多於':'fewer than 是少於')+' '+a.n+' 個。'
  ][grade-1];
  const answer=(k*7+grade+Math.floor(k/3))%3;
  const choices=[...others];choices.splice(answer,0,target);
  return {target,choices,line,hint,answer};
}

// An integer earned in the lesson can supply the stock or group size. Fall
// back to the site's numbers for ordering tasks, units, fractions and text.
export function cargo({seed:k,item,part},grade,value){
  const stock=Number.isInteger(value)&&value>=1&&value<=7?value:null;
  const used=stock??(3+k%4);
  const amount=2+(k*3+Math.floor(k/5))%6;
  const make=(question,hint,work,need)=>({question,hint,work,need});
  if(grade<=2){
    const have=grade===1?used:10+used;
    const need=grade===1?Math.min(amount,10-have):amount;
    return make(`${part}需要 ${have+need} 份${item}，已經有 ${have} 份。還差幾份？`,
      `從 ${have} 往上數到 ${have+need}。每數一步，就裝一份。`,`${have+need} − ${have} ＝ ${need}`,need);
  }
  const rows=2+k%3,per=stock&&stock>=2?stock:3+(k+1)%5,all=rows*per;
  switch(grade){
    case 3:return make(`把 ${all} 份${item}平均裝進 ${rows} 輛車。這一車要裝幾份？`,
      `想一想，${rows} 乘以多少會是 ${all}？`,`${all} ÷ ${rows} ＝ ${per}`,per);
    case 4:{
      const need=Math.min(amount,all-1);
      return make(`${part}排成 ${rows} 排，每排 ${per} 份${item}。已有 ${all-need} 份，還要補幾份？`,
        '先用排數乘以每排的數量，再扣掉已經有的。',`${rows} × ${per} − ${all-need} ＝ ${need}`,need);
    }
    case 5:return make(`${part}需要 ${all} 份${item}，已送達全部的 ${rows-1}/${rows}。還缺幾份？`,
      `還缺全部的 1/${rows}。把 ${all} 平分成 ${rows} 組看看。`,`${all} × (1 − ${rows-1}/${rows}) ＝ ${per}`,per);
    case 6:return make(`${item}要分給兩隊，甲隊和乙隊的份數比是 ${rows}：1。共有 ${all+per} 份，乙隊分到幾份？`,
      `把總數分成 ${rows} ＋ 1 等份，乙隊拿其中一份。`,`${all+per} ÷ (${rows} ＋ 1) ＝ ${per}`,per);
  }
}

const slots=['english','math'];
export const ready=(entry,slot)=>entry?.[slot]?.step===2;
export const restored=entry=>slots.every(s=>ready(entry,s));
export function islandState(repairs,season){
  let count=0,latest=0,pending=0;
  for(let i=1;i<=28;i++){
    const entry=repairs?.[season+'-'+i];
    if(restored(entry)){count++;latest=i}
    else if(entry)pending=i;
  }
  return {count,latest,pending};
}
// Read at the moment of the click. Never replace the full ledger with a
// classroom snapshot: the family sync or another tab may have added progress.
export function recordRepair(store,id,slot,grade,step,answer){
  if(!validSite(id)||!slots.includes(slot)||!Number.isInteger(grade)||grade<1||grade>6||![1,2].includes(step))throw Error('invalid work site');
  const key='gimmygo.post.v1';
  const log=JSON.parse(store.getItem(key)??'{}');
  if(!log||typeof log!=='object'||Array.isArray(log))throw Error('unreadable ledger');
  const entries=log.repairs??={};
  const entry=entries[id]??={};
  const old=entry[slot];
  if(Array.isArray(entries)||Array.isArray(entry))throw Error('unreadable work site');
  if(old?.step>=step)return entry;
  const data={step,grade};
  if(slot==='math'&&/^[1-7]$/.test(String(answer)))data.stock=Number(answer);
  entry[slot]=data;
  store.setItem(key,JSON.stringify(log));
  return entry;
}

// One reason for each original free-study unit. The prompts, audio, distractors
// and grading remain those from the unit, even for ordering and teach-back.
export const errands={
  english:[
    '聽聽吉米果怎麼向送貨員問候','聽出貨箱上的顏色','替記錄員找文具','聽鈴聲，確認領貨暗號',
    '認出來送信的小動物','跟著動作傳信號','挑出船員的補給','用有禮貌的話向倉庫求助',
    '確認送貨員的名牌','認出朋友喜歡的動物圖章','聽出幫手能做什麼','找出一起出發的邀請',
    '幫搬運隊準備飲料','替隊員領點心','照指令拿對工具','邀朋友一起搬箱子',
    '聽出倉庫密碼的第一個字母','確認新隊員的身分','聽懂隊長的指令','清點登記用的文具',
    '拼出鎖上的短母音密碼','核對物品和顏色','替工作隊點餐','聽懂領貨人的問候和喜好',
    '找出能打開倉庫的押韻密語','幫失物找到主人','聽懂倉庫的位置','查清楚送貨員的作息',
    '確認領貨時間','幫迷路的送貨員指路','找出隊友能幫什麼忙','排出出發前後的順序',
    '對照課表找出集合日','從節目表確認出發時間','找到集合地點','聽懂隊員的對話',
    '看天氣選出發的衣服','確認補給品的價格','讀懂臨時更動通知','校對要送出的英文信',
    '從描述認出接應的隊員','看懂路標找到接應點','找出求援信的重點','比對兩則消息再出發',
    '確認誰能來幫忙','查清楚下雨時的安排','看懂新隊員的留言','帶新隊員找到集合點'
  ],
  math:[
    '比一比兩堆材料，把多出的留給我','把庫存分成兩堆','清點進出倉庫的材料','替貨架上的物品分類',
    '湊十清點貨箱','看清整箱和零散的數量','比較補給的價錢和長度','查出倉庫開門的時間',
    '找出編號比較大的貨箱','核對補給站的找零','檢查材料的長度','算一算整批的數量',
    '檢查補給站的收據','分兩步清點貨物','公平分配手邊的材料','核對出發前的行程表',
    '統計兩個港口送來的信','算出一批補給的總量','查清材料的尺寸和重量','分配貨物，留意剩下的數量',
    '算好每一隊能領多少','核對清單上的分數和小數','檢查工地的圖形和面積','看懂航行紀錄',
    '估算觀測站的讀數','檢查大批貨物的數量','核對施工圖上的方向和角度','算出還剩多少材料',
    '依照工單分兩步計算','在數線上找正確的刻度','確認工地邊界和大小','核對航程和載貨紀錄',
    '找出剛好分完或同時到達的規律','把不同分法的材料放在一起算','把工單拆成幾步完成','對照圖紙找出對稱和面積',
    '算出整批材料的一部分','檢查小數點有沒有放錯','確認倉庫能裝多少','讀懂進度紀錄',
    '用因數和倍數安排補給','算出材料能分幾份','依比例分配補給','核對圓形標記和地圖的尺寸',
    '算出隊伍何時會到','比較兩批補給的數量','確認柱形零件的用料','找出紀錄裡的數量關係'
  ]
};
export function request(p,subject,index){
  const action=errands[subject]?.[index];
  if(subject==='english')return (action||'解讀倉庫的英文來信')+'，再找出'+p.item+'箱。';
  return (action||'算出補給站的通關數字')+'，再裝好'+p.item+'。';
}

// Recast the opening scene without changing the original examples or keys.
// The wording also reaches the spoken math prompt, not just the chalkboard.
export function onSite(sample,site,subject,index){
  if(!site||!sample.answers)return sample;
  const {friend,island,item}=site;
  let prompt=sample.prompt;
  if(subject==='english'){
    if(index===0)prompt=`聽一聽，吉米果正在跟${friend}做什麼？`;
    if(index===8)prompt=`誰把${item}送來了？選出說話人的名牌。`;
    if(index===16)prompt=`貨箱密碼是這個單字的第一個字母，請選小寫。`;
    if(index===24)prompt=`用押韻的字幫${friend}打開貨箱！哪個字和聽到的字押韻？`;
  }else{
    if(index===0&&sample.spec?.[0]==='pair'){
      const [,a,b]=sample.spec;
      prompt=`小澄帶了 ${a} 份${item}，小安帶了 ${b} 份。小澄比小安多帶幾份？`;
    }
    if(index===8)prompt=`${friend}要編號較大的箱子。`+prompt;
    if(index===16)prompt=prompt.replace('兩個港口',island+'的兩個港口');
    if(index===24)prompt=prompt.replace('觀測站',island+'的觀測站');
  }
  return {...sample,prompt};
}
