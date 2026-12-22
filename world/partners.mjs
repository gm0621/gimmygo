// Indexed by island. The second tool is unlocked at level three.
export const team=[null,
  [3,'星鯨王','回聲探測','排除一個 Boss 或信箱的干擾選項，平時用回聲拆句。','潮汐領航員',10,'聽，海浪把你的腳步聲送回來了！'],
  [4,'風鈴狐','慢速風鈴','把長句放慢，聽清楚每一個字。','乘風信使',3,'我把風收進鈴鐺，陪你慢慢走。'],
  [9,'薄荷熊','彩雲畫筆','點選題目裡的關鍵字，塗上不同顏色。','彩虹畫師',9,'今天的雲，像不像我們的腳印？'],
  [12,'鈴尾貓','月光節拍','跟著音符，逐拍讀完題目。','月夜指揮家',2,'答對一題，我的尾巴就多一個音符！'],
  [16,'春芽刺蝟','萌芽三步','把解題分成三個步驟，每想通一步就種一朵花。','花園守護者',6,'走過的地方，明天都會冒出小芽。'],
  [20,'星砂天馬','星砂畫板','用手指畫圖、列算式，想重畫就清空。','銀河繪圖師',7,'星圖還有空白，留給我們一起畫！'],
  [24,'麥穗小羊','麵包算盤','用整袋和單顆麵包練習加減、進位和退位。','晨光烘焙師',5,'帶了熱麵包，數數看要分給幾位朋友？'],
  [28,'發條柴犬','專心沙漏','跟著沙漏呼吸，再挑戰一次。','時間探險家',4,'汪！停一下，你就能聽見自己的心跳。'],
  [32,'摺紙浣熊','摺紙記憶','寫下想法、摺起來，試著憑記憶再說一次。','紙翼船長',8,'我摺了兩艘船，一艘給你，一艘給我！'],
  [36,'竹編小熊貓','線索燈籠','逐盞點亮數字、英文和單位，找出題目線索。','萬燈使者',11,'把燈提得高高的，連小路都看得清。'],
  [40,'雨衣小鴨','雙語小傘','翻開數字、方向、顏色和運算的中英對照卡。','晴雨博士',1,'水窪裡多了一雙腳印，我們出發吧！']
].map((row,n)=>{
  if(!row)return null;
  const [art,name,skill,info,title,bonus,line]=row;
  return {n,art,name,skill,info,title,bonus,line};
});
export const milestones=[0,3,8,16,26];
export const unlocked=(log,n)=>Number.isInteger(n)&&!!team[n]&&log?.friends?.[n]?.step===3;
export function active(log){
  const match=typeof log?.partner==='string'&&/^([1-9]|1[01]):[1-9]\d{0,14}$/.exec(log.partner);
  return match&&unlocked(log,+match[1])?+match[1]:0;
}
export function choose(log,n,now=Date.now()){
  if(n===active(log)||n!==0&&!unlocked(log,n)||!Number.isSafeInteger(now)||now<=0)return false;
  log.partner=n?n+':'+now:'';
  return true;
}
const points={isle:1,trip:2,mail:2,play:1,boss:6};
export function profile(log,n=active(log)){
  if(!unlocked(log,n))return null;
  let xp=0,islands=0;
  for(const [key,owner] of Object.entries(log.outings||{})){
    if(owner!==n)continue;
    const kind=key.split('-')[0];
    if(kind==='isle')islands++;
    xp+=points[kind]||0;
  }
  const level=milestones.filter(goal=>xp>=goal).length;
  const goal=milestones[level];
  return {...team[n],xp,islands,level,goal,percent:goal?100*(xp-milestones[level-1])/(goal-milestones[level-1]):100};
}
// Capture the selection at launch. A stale tab can't give the next partner credit.
export function earn(log,selection,key){
  const n=active(log);
  if(!n||selection!==log.partner||log.outings[key])return '';
  const before=profile(log,n),gain=points[key.split('-')[0]];
  if(!gain)return '';
  log.outings[key]=n;
  const after=profile(log,n);
  return after.name+' 經驗 +'+gain+(after.level>before.level?'　升到 Lv.'+after.level+'！':'');
}
export function settle(log,plan,now=Date.now()){
  if(!active(log))return [];
  const since=Number(log.partner.split(':')[1]),notices=[];
  for(const {slot,done} of plan.tasks){
    const at=done?.answeredAt??done?.mailQuiz?.answeredAt??done?.time;
    if(!Number.isFinite(at)||at<since||at>now)continue;
    const message=earn(log,log.partner,`trip-${plan.day}-${slot}`);
    if(message)notices.push(message);
  }
  return notices;
}
