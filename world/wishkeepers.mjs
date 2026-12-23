import {guardians} from './guardians.mjs?v=67';

// Zone order matches the bosses in Island.gates. Each creature gets its own
// exercise, including when no English or numbers occur in the lesson.
const species=[
  ['夢燈水母','逐夢水母','星海織夢師','夢燈尋字','順著夢燈亮起的順序，把句子裡的字找回來。','我會把回家的路點亮。今晚，一起去收集美夢吧！','I see a blue star.','織夢'],
  ['星鐵螃蟹','銀軌蟹將','星穹列車長','星軌接龍','找出相鄰兩站差多少，接上下一節車廂。','我剪斷過鐵軌，現在想替你鋪一條新路。','第 4 站開始，每站相隔 2 公里。','星鐵'],
  ['新月巨蚌','月影珍蚌','滿月珠后','珍珠補數','把空格補滿，練習湊十和湊整數。','你願意聽我唱歌嗎？這是我第一次打開貝殼唱給人聽。','貝殼裡有 7 顆珍珠。','月珠'],
  ['風信蛾','彩翼信使','風之郵長','字母投遞','把信封上的大寫字母，送到對應的小寫信箱。','我學會認信封上的字了！下一封，先寄給你。','Send a letter to May.','風信'],
  ['雪雲海豹','雪原領航員','極地冰后','冰盤分數','看冰盤塗色的格子，找出對應的分數。','春天來了！我們把最後一塊冰做成小船吧。','把冰分成 4 份。','雪雲'],
  ['暮光孔雀','彩翎靈雀','虹光天后','彩羽排序','從小到大點亮羽毛，再試試倒著排。','少了一根羽毛也能跳舞。你來選今天的舞步吧！','羽毛上有 8、5、2 三個數字。','虹羽'],
  ['時間蝸牛','時鐘旅人','永晝鐘王','時光快轉','推算經過幾分鐘後，時鐘會指在哪裡。','你願意等我，我就不用把時間停下來了！','火車 8:45 出發，15 分鐘後到站。','流星'],
  ['芽芽樹怪','綠蔭樹精','千年森王','樹屋點陣','把種子排成一行一行，用加法或乘法計算總數。','以前總怕樹根絆到人。現在它們是你的秘密階梯。','幫 3 棵樹種下種子。','森芽'],
  ['藏光狸','星火靈狸','曙光使者','微光拼字','仔細看單字，把躲起來的字母放回去。','我藏了一點光，這次留給你讀睡前故事。','Light up the night.','晨光'],
  ['砂海魟魚','飛沙翼魟','銀沙天翼','沙丘導航','照英文方向指令，一步步飛過沙丘。','我們飛低一點，把沙子畫成一張探險地圖！','Fly up and turn right.','砂海'],
  ['雷鼓河豚','雷鳴鼓手','風暴樂師','雷鼓節拍','找出不斷重複的節拍，敲回缺少的音。','以前緊張就會打雷。你數一、二、三，我來打鼓！','跟著 3 拍的旋律打鼓。','雷鳴']
];
export const wishkeepers=[null,...species.map(([name,second,last,skill,info,line,sample,spell],i)=>({
  wish:i+1,name,forms:[name,second,last],skill,info,line,sample,spell
}))];
export const wishLevels=[0,3,8];
export const wishSpell=(wish,id)=>wishkeepers[wish].spell+guardians[id].spell;
export const previewWish=(wish,level,source)=>({...wishkeepers[wish],source,level,name:wishkeepers[wish].forms[level-1]});

export const starRanks=[[0,'雙星接力'],[3,'同心引路'],[8,'星河爆發']];
export const starSpell=ids=>ids.map(n=>wishkeepers[n].spell).join('')+['陣','橋','曲','舞','環'][(ids[0]+ids[1])%5];
const titles=['','燈靈','鐵甲蟹','珠貝','羽蛾','海豹','孔雀','蝸牛','樹靈','光狸','飛魟','鼓手'];
const novaTitles=['','幻燈仙','機甲將','月珠姬','飛羽使','冰海王','千羽后','時空旅人','森林神','流光客','飛天翼','雷鳴王'];
export const novaForm=(wish,mate)=>wishkeepers[mate].spell+novaTitles[wish];
export function starForm(wish,mate){
  return wishkeepers[mate].spell+titles[wish];
}
