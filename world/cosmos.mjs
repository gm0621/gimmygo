import {wishkeepers} from './wishkeepers.mjs?v=68';

// One species per galaxy zone. The source route stays on the companion
// through both transformations, even after clearing another route.
const roster=[
  ['巡夜星鯨','潮歌飛鯨','銀河領航鯨','鯨歌尋音','聽一聽英文單字，把被浪花蓋住的母音找回來。','現在，我也有一個可以回去的家了。你想搭我的順風船嗎？','A whale can swim.','鯨歌'],
  ['彎月玉兔','月光跳兔','滿月追星兔','月面跳格','沿著數線向前跳或往回跳，找出落腳的數字。','我把月亮留了一半給你，另一半拿來當跳板！','從 8 開始跳。','逐月'],
  ['羽信獅鷲','金翼信使','天際獅鷲王','高空定位','讀英文方位，找出星星旁邊的字母。','這一次我不怕飛了。寫給明天的信，交給我送吧！','Look above the star.','金翼'],
  ['雲朵綿羊','捲雲牧羊','天空織雲師','雲朵打包','數雲朵、看位值，將百位、十位和個位合起來。','我學會把雲織成小口袋了，剛好裝得下你的好點子。','有 24 朵雲。','雲紗'],
  ['焰尾靈狐','火花雙尾狐','赤焰九尾仙','火花算符','觀察算式的結果，補上正確的運算符號。','我的尾巴現在只點亮小火花，答對時就放一朵煙火！','有 9 個火花。','狐焰'],
  ['流光獨角獸','虹橋飛馬','七彩祈願獸','彩虹調色','觀察彩虹光點，依序選出對應的英文顏色。','願意陪我跨出下一步嗎？我們走過的地方會長出彩虹。','Blue, red and yellow.','虹橋'],
  ['星頁貓頭鷹','夜讀博士','星典大賢者','星頁排句','閱讀英文，將散落的單字排回原來的順序。','從前我不敢念出聲。現在，讓我念第一行，你念第二行！','We read under the stars.','星典'],
  ['夜燈飛蛾','螢光巡燈使','永夜明燈王','奇偶點燈','檢查個位，找出所有符合奇偶規則的燈號。','謝謝你讓我休息。我的燈充飽電了，這次換我照亮你。','第 12 盞燈。','夜燈'],
  ['綠洲靈鹿','泉水角鹿','翡翠泉守神','綠洲量水','用量杯接泉水，練習容量加減與公升換算。','還記得那條地下河嗎？我聽見它在叫我們的名字。','量杯裡有 400 毫升。','泉語'],
  ['鼓點海龜','浪鼓戰龜','深海節奏王','龜背分拍','把鼓聲分成同樣長的小節，找出組數和剩下的拍子。','慢一點也沒關係。只要跟著自己的節拍，就不會掉隊。','有 17 拍。','浪鼓'],
  ['風鈴幼龍','鈴風翔龍','天音風龍王','風鈴字母梯','跟著英文字母的順序，補回風鈴缺少的字母。','我會輕輕吹出一串音符，猜猜看裡面藏著哪幾個字母？','Fly with the wind.','鈴風']
];
export const cosmos=[null,...roster.map(([name,second,last,skill,info,line,sample,spell],i)=>({
  cosmic:i+1,name,forms:[name,second,last],skill,info,line,sample,spell
}))];
export const cosmicStages=[[0,'相遇'],[3,'展翼'],[8,'星冠']];
export const cosmicPreview=(id,level,source)=>({...cosmos[id],level,source,name:cosmos[id].forms[level-1]});
export const cosmicSpell=(id,wish)=>cosmos[id].spell+wishkeepers[wish].spell+['光環','星陣','飛瀑','樂章','極光'][(id+wish)%5];
