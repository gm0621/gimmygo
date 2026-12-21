import {finish,history} from '../classroom/plan.mjs?v=19';
export const names=['','小一','小二','小三','小四','小五','小六'];
export const stages=['看懂觀念','動手排排看','生活應用','換你當老師'];
export const journey={
 english:['紅氣球下的小爪印','一起走第一步','蛋糕店的約定','紅幕後的三顆星','聽見我的聲音','換我來接你'],
 math:['小澄的第一趟夜航','飄向貝殼島','遠海的回音','追風船出發','鐘聲裡的鑰匙','穿過金色光環']
};
export const storylines={
 english:['找回阿橘的紅氣球，第一次和朋友打招呼。','小安開店了，輪到你招呼第一位客人。','從訂單上的字母，找出藏在蛋糕裡的金票。','魔術師在等你的指令，別讓道具走錯位置！','主持人臨時請假了，拿起麥克風幫忙吧。','把新生帶到正確的地方，讓紅氣球繼續旅行。'],
 math:['陪小澄數一數，讓港口的燈一盞盞亮起來。','把船票和禮物備好，一起送出第一封海上信。','海上的回音在報數，幫忙安排船隊與補給。','幫小澄造好追風船，一起找回海上的音符。','找出數量間的關係，拼好開啟星門的鑰匙。','讀懂最後一張航海圖，送小澄回到星海。']
};
export const schoolKey=subject=>'gimmygo.school.'+subject+'.v1';
const aliases=['加法 加減 合成','減法 加減 分解','進位 湊十','金錢 付錢 錢幣 找零','時間 時刻 鐘面 讀鐘','時鐘 時刻 讀鐘','量尺 直尺 公分 尺','重量 公克 公斤','相除 除法','乘法 乘以','速率 速度 時速','百分率 百分比 比率','最小公倍數 公倍數','最大公因數 公因數','等值分數 約分 擴分','角度 量角器 量角','面積 鋪地板','外框 周長','長度 公里 公尺','分裝 平分','圖表 折線圖 圓形圖','方向 問路 左轉','方位 位置詞','自然發音 拼讀 字母音','動物 寵物','英文字母 字母 abc','點餐 購物','喜好 喜歡','打招呼 問候 見面','能力 can','時間 幾點 鐘點','天氣 天候','請和謝謝 禮貌','顏色 色彩','自我介紹 名字','數量 數字 數到五'].map(s=>s.split(' '));
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[，、\s。！？．·!?.]/g,'');
export function catalogue(subject,bank){
  return bank.map((u,index)=>{
    const grade=Math.floor(index/8)+1,term=Math.floor(index/4)%2+1,part=index%4+1;
    const id=''+grade+term+part;
    const searchable=normalize([u.title,u.rule,u.order.prompt,u.order.voice,...u.examples.flatMap(e=>[e.voice,e.prompt])].join(' '));
    const story=subject==='english'?'../english/grade.html?v=19#':'../math/?v=19#summer-';
    return {...u,index,grade,term,part,id,searchable,
      story:story+grade+(part===1?'':'-'+part)};
  });
}
export function findUnits(list,grade,term,query){
  const key=normalize(query.trim());
  if(!key)return list.filter(t=>t.grade===grade&&t.term===term);
  const words=new Set([key]);
  for(const group of aliases)if(group.includes(key))group.forEach(w=>words.add(w));
  const score=t=>(t.grade===grade?4+(t.term===term?1:0):0)+(normalize(t.title).includes(key)?2:0);
  return list.filter(t=>Array.from(words).some(w=>t.searchable.includes(w)))
    .sort((a,b)=>score(b)-score(a));
}
export function progress(raw){
  const bits=x=>Number.isInteger(x)&&x>=0&&x<16?x:0;
  const mask=bits(raw?.mask);
  const retry=[1,3].map((_,i)=>bits(raw?.retry?.[i])%4);
  return {...history(raw),mask,need:bits(raw?.need),retry,count:[1,2,4,8].filter(b=>mask&b).length};
}
// An incorrect review may be a different example from the original lesson.
// Keep its index until the learner can solve it independently.
export function exampleIndex(s,lesson,review){
  const base=lesson===1?0:1;
  if(!review)return base;
  if(s.need&(1<<(lesson-1)))return s.retry[base];
  return (base+1+s.next)%4;
}
export function attempt(old,lesson,variant=lesson===1?0:1){
  const s=progress(old);
  if(lesson===1||lesson===3)s.retry[lesson===1?0:1]=variant;
  return {...s,need:s.need|(1<<(lesson-1)),streak:0,assisted:true};
}
// One bit per short lesson. A review never stamps a story or earns extra points.
export function complete(old,lesson,day,usedHelp,review=false){
  const s=progress(old),bit=1<<(lesson-1);
  const mask=review?s.mask:s.mask|bit;
  const need=usedHelp?s.need|bit:s.need & ~bit;
  const record=finish(s,0,day,!review&&lesson===4,!!need);
  return progress({...record,next:(s.next+1)%3,mask,need,retry:s.retry});
}
export function pending(list,records,today){
  const rows=list.map(topic=>({topic,s:progress(records[topic.id])}));
  return rows.filter(({s})=>s.need || s.due && s.due<=today)
    .sort((a,b)=>Number(!!b.s.need)-Number(!!a.s.need)||a.s.due-b.s.due)
    .map(({topic,s})=>{
      const mask=s.need||s.mask;
      const lessons=[1,2,3,4].filter(n=>mask&(1<<(n-1)));
      return {topic,lesson:lessons[s.turns%lessons.length]||1};
    });
}
export function matchTiles(expected,chosen){
  return expected.length===chosen.length&&expected.every((v,i)=>chosen[i]===v);
}
export function shuffle(values,tiles=false){
  const arr=values.slice();
  for(let i=arr.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [arr[i],arr[j]]=[arr[j],arr[i]];
  }
  if(tiles&&matchTiles(values,arr))arr.push(arr.shift());
  return arr;
}
