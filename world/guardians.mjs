// One guardian per realm. Its first invitation keeps the gate's crest.
const roster=[
  ['泡泡海龍','潮音飛龍','星海龍王','泡泡拼讀','把單字或句子拆進泡泡，再按順序拼回來。','你聽見海底的汽笛了！下一班船，讓我帶路吧。','Meet me at the blue gate.','泡泡浪'],
  ['蜜糖蜂后','花蜜王后','琥珀女皇','蜂巢分組','把花蜜分進等大的蜂巢，觀察整組和剩餘的數量。','這一罐蜜是送給你的。我們一起找到下一片花田吧！','有 14 滴蜜，每 3 滴裝一罐。','蜜糖陣'],
  ['月牙貓頭鷹','銀月夜梟','月蝕賢者','月光找字','記住指定的線索，再從夜空中的字卡裡找出它。','以前我獨自看守古塔。這次，月光分你一半。','The owl is on the roof.','月光眼'],
  ['花冠鹿','藤蔓靈鹿','森之王鹿','花徑跳格','讓小鹿在數線上向前、向後跳，記錄每次加減。','你走過的地方都開了花，下一朵會在哪裡呢？','從 6 出發，往前跳 3 格。','花徑躍'],
  ['冰晶企鵝','冰河領航員','極光帝企鵝','冰塊配對','翻開冰塊，配對相同數量的英文和數字。','冰原的路很滑，跟著我的小腳印走就好。','There are 5 fish on the ice.','冰晶橋'],
  ['雲朵獅','雷雲雄獅','天穹獅王','雲朵遮字','挑一個字藏進雲裡，從上下文猜回原來的字。','我會把雲捏成階梯，帶你去看更遠的地方。','I have a little red kite.','浮雲幕'],
  ['火花小熊','熔岩鐵匠','太陽炎熊','火種湊十','把火種放入十格爐，練習拆數、補數和湊十。','謝謝你替我打開爐門。我的小火苗也想來幫忙！','有 7 顆火種，再加幾顆就是 10 顆？','火種爐'],
  ['音符蝙蝠','回音樂手','夜空指揮家','回音節奏','聽詞語、看亮起的音符，再依順序敲回同一段節奏。','我記得你解開封印的聲音。來合奏一首冒險曲吧！','Clap your hands and jump.','回音曲'],
  ['沙漏耳狐','流沙旅狐','時光靈狐','沙漏時計','調整指針，跟著題目的時間往前或往後推算。','沙漏翻過來，我們就有一整天可以去旅行了。','現在是 8:30，再過 15 分鐘是幾點？','時光輪'],
  ['荷葉蛙王','翠湖騎士','碧潭蛙皇','荷葉比一比','放入兩個數量，替左右荷葉選出正確的比較符號。','池裡有兩片大荷葉，正好讓我們一起跳！','左邊有 8 隻蝌蚪，右邊有 5 隻。','荷葉秤'],
  ['星軌兔','彗星信使','銀河玉兔','星軌排序','點星星排出數字大小或英文字母的順序。','我把回家的路藏進星座裡。你想一起去找嗎？','把 7、2、5 由小排到大。','星軌圖']
];
export const guardians=[null,...roster.map(([name,second,last,skill,info,line,sample,spell],i)=>({
  id:i+1,name,forms:[name,second,last],skill,info,line,sample,spell
}))];
// The other guardian contributes the colour and the wing silhouette.
const glow=['','碧海','蜜光','弦月','森花','冰晶','雲霄','焰心','夜曲','流沙','翠荷','星河'];
const forms=['','龍皇','蜂后','夜梟','靈鹿','帝企鵝','獅王','炎熊','翼蝠','靈狐','蛙皇','玉兔'];
export function auraMate(id,key){
  if(!realmOf(key))return 0;
  const [a,b]=key.split('-').map(Number);
  return id===a?b:id===b?a:0;
}
export function auraName(id,key){
  const n=auraMate(id,key);
  return n?glow[n]+forms[id]:'';
}
export const thresholds=[0,3,8];
export const validGuardian=n=>Number.isInteger(n)&&n>=1&&n<=11;
export const realmOf=key=>{
  const m=typeof key==='string'&&/^([1-9]|10)-([2-9]|1[01])$/.exec(key);
  return m&&+m[1]<+m[2]?(+m[1]+ +m[2]-3)%11+1:0;
};
const elements=['','鯨歌','風鈴','彩墨','月拍','春芽','天馬','麥穗','發條','紙翼','竹燈','晴雨'];
export const pactName=(n,id)=>elements[n]+guardians[id].spell;
