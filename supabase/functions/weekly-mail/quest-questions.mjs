import {practiceBank} from '../../../school/books.mjs?v=26';

// Short listening pairs for the same scene, for quests without a book bank.
const scenes={
  fruit:['An apple.','一顆蘋果','An orange.','一顆橘子'],
  11:['A red balloon.','紅色氣球','A blue balloon.','藍色氣球'],
  12:['A blue book.','藍色的書','A yellow pencil.','黃色鉛筆'],
  13:['Three cats.','三隻貓','Two cats.','兩隻貓'],
  14:['Thank you.','謝謝你','You are welcome.','不客氣'],
  21:['I like cats.','我喜歡貓','I like dogs.','我喜歡狗'],
  22:['I can jump.','我會跳','I can run.','我會跑'],
  23:['I want some cake.','我想要蛋糕','I want some milk.','我想要牛奶'],
  24:['What is your name?','你叫什麼名字？','How old are you?','你幾歲？'],
  31:['We need three cakes.','需要三個蛋糕','We need four cakes.','需要四個蛋糕'],
  32:['It is fifteen dollars.','十五元','It is fifty dollars.','五十元'],
  33:['Her ribbon is red.','她的緞帶是紅色','His ribbon is blue.','他的緞帶是藍色'],
  34:['Come on Friday.','星期五來','Come on Saturday.','星期六來'],
  41:['The hat is in the bag.','帽子在袋子裡','The hat is on the bag.','帽子在袋子上'],
  42:['Look under the desk.','看看桌子下方','Look behind the door.','看看門後'],
  43:['Turn left at the gate.','在門口左轉','Turn right at the gate.','在門口右轉'],
  44:['Sing before the show.','表演前唱歌','Sing after the show.','表演後唱歌'],
  51:['We start at half past nine.','九點半開始','We start at nine fifteen.','九點十五分開始'],
  52:['The tent is next to the gate.','帳篷在門口旁','The tent is across from the gate.','帳篷在門口對面'],
  53:['Ten minutes after seven.','七點十分','Ten minutes before seven.','六點五十分'],
  54:['If it rains, stay inside.','下雨就留在室內','If it rains, take an umbrella.','下雨就帶傘'],
  61:['It is cloudy, but we can see the stars.','多雲，卻看得見星星','It is cloudy, so we cannot see the stars.','多雲，所以看不見星星'],
  62:['The umbrella is mine.','傘是我的','The umbrella is hers.','傘是她的'],
  63:['Take the bridge because the road is closed.','道路封閉，改走橋上','Take the road because the bridge is closed.','橋封閉，改走道路'],
  64:['I will write a letter next year.','明年會寫信','I wrote a letter last year.','去年寫了一封信']
};
const postcards=[
  ['A red balloon.','紅氣球'],['A blue whale.','藍鯨'],['A birthday cake.','生日蛋糕'],['A telescope.','望遠鏡'],
  ['A sailboat.','帆船'],['An orange cat.','橘貓'],['A pink jellyfish.','粉紅水母'],['A mushroom house.','蘑菇屋'],
  ['A rainbow.','彩虹'],['A rocket.','火箭'],['A treasure chest.','寶箱'],['A yellow umbrella.','黃雨傘']
];
const mathSkills=['16 12 20 15','36 26 18 32','66 68 72 76','95 82 86 101','115 123 120 115','144 147 148 145'];
const summer={
  71:[['海面是 0，海面下 3 公尺記成多少？','−3','3','下方是負數。'],['從 −3 到 2 相差多少？','5','1','先走 3 格到 0，再走 2 格。']],
  75:[['點 (2, 3) 對 y 軸鏡射後在哪裡？','(−2, 3)','(2, −3)','左右對調，改變 x 的正負。'],['點 (2, 3) 對 x 軸鏡射後呢？','(2, −3)','(−2, 3)','上下對調，改變 y 的正負。']],
  76:[['x ＋ 3 ＝ 8，x 是多少？','5','11','兩邊一起減去 3。'],['2x ＝ 12，x 是多少？','6','10','兩邊一起除以 2。']]
};
export function questQuestions(unit,item,week){
  const [subject,grade,area,id]=unit.split('.');
  const daily=area==='daily';
  if(subject==='english'){
    let pair=scenes[id];
    if(daily){
      const i=Number(id.slice(5));
      if(postcards[i])pair=[...postcards[i],...postcards[(i+1)%postcards.length]];
    }
    if(!pair&&grade==='7')pair=scenes[({71:62,72:51,73:41,74:64,75:44,76:63,b1:24,b2:51,b3:52,b4:22,b5:44,b6:63})[id]];
    if(!pair)return null;
    return [0,2].map(n=>item(pair[n]+' 這句英文是什麼意思？',[pair[n+1],pair[3-n]],
      '先慢慢念一次，找出最重要的詞，再對照兩個選項。',pair[n]+' 表示「'+pair[n+1]+'」。',pair[n]));
  }
  if(!daily&&Object.hasOwn(summer,id))return summer[id].map(([q,a,b,h])=>item(q,[a,b],h,h+'答案是 '+a+'。'));
  const skill=daily?[16,26,75,66,132,127][grade-1]:
    grade==='7'?({72:140,73:149,74:127})[id]:mathSkills[grade-1]?.split(' ')[Number(id[1])-1];
  const lesson=practiceBank('math','kang')['m'+skill];
  if(!lesson)return null;
  return [0,1].map(n=>{
    const q=lesson.items[(week+n)%lesson.items.length];
    const intro=q.spec?.[0]==='schedule'?'船班時間為 '+q.spec.slice(1).join('、')+'。':'';
    return item(intro+q.prompt,q.answers,lesson.tip,'答案是「'+q.answers[0]+'」。'+(q.work||lesson.tip));
  });
}
