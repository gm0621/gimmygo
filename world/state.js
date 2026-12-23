'use strict';
// The island only reads the course saves. Replay and the two math routes count once.
const Island = (() => {
  const key = 'gimmygo.world.v1';
  const ranks = [
    [0,'萌芽果','新家和小花'],
    [15,'小小果','探險帽、地球儀'],
    [35,'探險果','飛行眼鏡、搖搖馬'],
    [65,'勇者果','船長帽、畫架'],
    [125,'星光果','星光翅膀、寶藏箱'],
    [185,'傳奇果','黃金皇冠'],
    [245,'守護果','彩虹光環']
  ];
  const hats = [['樹葉',0],['小花',0],['探險帽',1],['飛行眼鏡',2],['船長帽',3],['黃金皇冠',5],
    ['兔耳朵','shop',20],['魔法帽','shop',45],['草莓帽','shop',30],
    ['霧島飛行員','boss'],['水母公爵','boss'],['月牙騎士','boss'],['星鯨使者','boss'],
    ['風鈴車長','boss'],['荷葉雨衣','boss'],['暮光學者','boss'],['時光龍騎士','boss'],
    ['桃花魔法師','boss'],['薄荷園丁','boss'],['晨光獅王','boss'],['極光使者','boss'],
    ['鈴尾樂手','boss'],['翠竹笛手','boss'],['冰星鼓手','boss'],['月夜指揮家','boss'],
    ['春芽花藝師','boss'],['夏露船長','boss'],['楓糖郵差','boss'],['雪花守夢人','boss'],
    ['星羽領航員','boss'],['月灣潛水員','boss'],['彗星修理師','boss'],['極夜飛行家','boss'],
    ['麥穗烘焙師','boss'],['蜂蜜採集員','boss'],['可可點心師','boss'],['晨光店長','boss'],
    ['齒輪學徒','boss'],['翠羽引路人','boss'],['午夢守護者','boss'],['暮鐘魔法師','boss'],
    ['摺紙小匠','boss'],['墨水畫家','boss'],['標點魔法師','boss'],['書頁騎士','boss'],
    ['小熊貓燈匠','boss'],['孔雀彩衣','boss'],['月影貓俠','boss'],['星海麒麟','boss'],
    ['小鴨雨帽','boss'],['恐龍畫家','boss'],['蝸牛鼓手','boss'],['彩虹飛行員','boss']];
  const scarves = [['薄荷綠','#16b18a'],['莓果紅','#f45763'],['海洋藍','#378de4'],['葡萄紫','#9c69de']];
  // name, unlock rule, width in % of the room
  const items = [
    ['小橘樹','free',19],['故事書櫃','free',25],['星星沙發','free',23],['太陽地毯','free',40],
    ['小澄玩偶','stars',18],['望遠鏡','math',18],['氣球禮物','english',17],['水母夜燈','nest',15],
    ['地球儀',1,16],['搖搖馬',2,21],['海邊畫架',3,19],['星星寶箱',4,18],
    ['阿橘玩偶','shop',19,10],['金魚缸','shop',17,20],['留聲機','shop',20,35],['彩虹沙發','shop',24,50],
    ['追風小船','shop',18,20],['蛋糕櫃','shop',21,30],['蘑菇燈','shop',16,15],['火箭模型','shop',17,55],
    ['雲朵飛船','boss',22],['珊瑚音樂盒','boss',18],['月牙鞦韆','boss',21],['星鯨燈塔','boss',19],
    ['明天號小火車','boss',23],['荷葉噴泉','boss',20],['晚霞書櫃','boss',21],['龍蛋座鐘','boss',18],
    ['花瓣摩天輪','boss',24],['薄荷樹屋','boss',22],['太陽鼓','boss',19],['極光水晶球','boss',18],
    ['貓掌風鈴架','boss',20],['竹林小舞臺','boss',23],['冰晶爵士鼓','boss',23],['月牙唱片機','boss',19],
    ['刺蝟花車','boss',23],['睡蓮小池塘','boss',25],['橡果信箱','boss',18],['雪花玻璃屋','boss',23],
    ['天馬望遠鏡','boss',22],['月灣水族燈','boss',19],['彗星工具桌','boss',24],['飛鼠觀星帳','boss',25],
    ['小羊風車','boss',21],['蜂巢果醬櫃','boss',21],['水豚巧克力鍋','boss',22],['公雞早餐車','boss',25],
    ['柴犬發條鐘','boss',20],['翠鳥水車','boss',22],['無尾熊吊床','boss',25],['小象鐘樓','boss',22],
    ['浣熊摺紙桌','boss',23],['章魚墨水瓶','boss',20],['變色龍書擋','boss',24],['獅王圖書塔','boss',21],
    ['竹編燈架','boss',20],['孔雀琉璃窗','boss',22],['黑貓戲臺','boss',25],['麒麟煙火臺','boss',23],
    ['小鴨浴盆','boss',24],['恐龍筆筒','boss',19],['蝸牛鈴鼓','boss',22],['彩虹拱門','boss',26]
  ];
  // Friend souvenirs are appended after all eleven seasons of Boss gear.
  // Never renumber an existing wardrobe or room entry.
  const souvenirs=[
    ['星鯨王','潮汐星鯨','浪花水手'],
    ['風鈴狐','晚風鈴鐺','晚風信使'],
    ['薄荷熊','彩雲調色盤','雲彩畫家'],
    ['鈴尾貓','月牙音符','月光琴師'],
    ['春芽刺蝟','雙生花苞','花田精靈'],
    ['星砂天馬','星軌彗星','星軌巡航員'],
    ['麥穗小羊','金黃牛角','星夜烘焙師'],
    ['發條柴犬','倒轉懷錶','時刻守門人'],
    ['摺紙浣熊','摺翼紙鶴','紙翼郵差'],
    ['竹編小熊貓','如意紅燈','流光燈使'],
    ['雨衣小鴨','晴雨傘','晴雨特派員']
  ];
  const friendHat=hats.length,friendItem=items.length;
  for(const [,gift,look] of souvenirs){
    hats.push([look,'friend']);
    items.push([gift+'水晶球','friend',19]);
  }
  // Append stable furniture IDs. Each guardian keeps five different gates.
  const realms=[
    ['潮聲洞窟','泡泡海龍','龍騎士','潮汐水族箱','#157dbe','#71edf2'],
    ['琥珀山谷','蜜糖蜂后','蜜羽使','蜂蜜搖椅','#bd631e','#ffcc56'],
    ['月眠古塔','月牙貓頭鷹','月影騎士','彎月吊床','#744bcb','#c0afff'],
    ['花語迷宮','花冠鹿','森語使','鹿角花架','#22846c','#a2efba'],
    ['極光冰原','冰晶企鵝','霜翼衛士','冰晶琴','#297da8','#aadfff'],
    ['雲上王城','雲朵獅','雲騎士','雲朵沙發','#8c60bd','#ffc1ff'],
    ['熔岩工坊','火花小熊','焰心匠','熔岩壁爐','#c44140','#ff9565'],
    ['迴音峽谷','音符蝙蝠','夜歌使','星音留聲機','#5146ae','#bbabff'],
    ['晨曦沙丘','沙漏耳狐','流沙行者','黃金沙漏','#b75430','#ffc57e'],
    ['翡翠沼澤','荷葉蛙王','翠湖衛士','青蛙噴泉','#267960','#9ee073'],
    ['星塵天台','星軌兔','星河旅人','行星儀','#4352b4','#ffb1e2']
  ];
  const vaults={},vaultItem=items.length,counts=realms.map(()=>0);
  for(let a=1;a<=10;a++)for(let b=a+1;b<=11;b++){
    const key=a+'-'+b,zone=(a+b-3)%11,mark=counts[zone]++;
    const [name,boss,look,gift,dark,light]=realms[zone];
    const prefix=['金星','玫瑰','青羽','紫晶','雪光'][mark];
    const accent=['#ffde67','#ff8caa','#65f1db','#c693ff','#e7faff'][mark];
    vaults[key]={key,zone,mark,name,boss,dark,light,accent,look:prefix+look,gift:prefix+gift,item:items.length};
    items.push([prefix+gift,'vault',23,key]);
  }
  // Guardian stories have their own collection, after all legacy room IDs.
  const twins={};
  const marks=['海泡','金蜜','弦月','繁花','霜雪','浮雲','焰心','夜曲','流沙','翠荷','星河'];
  const roles=['航海家','蜜使','夜巡者','花仙子','冰舞者','馴風師','鍛造師','樂師','時旅人','水騎士','觀星師'];
  for(let a=1;a<=10;a++)for(let b=a+1;b<=11;b++){
    const key=a+'-'+b,model=(a+b)%5;
    const look=marks[a-1]+roles[b-1],gift=marks[a-1]+marks[b-1]+['劇場','吊燈','音樂盒','飛船','鞦韆'][model];
    const cast=[a,b].map(n=>({zone:n-1,mark:(n-1)%5,dark:realms[n-1][4],light:realms[n-1][5],accent:'#ffdf78'}));
    twins[key]={key,cast,model,look,gift,item:items.length};
    items.push([gift,'twin',26,key]);
  }
  // Keep existing item IDs stable. Each constellation has five entrances.
  const guardiansOfNight=[
    ['夢燈水母','潮夢','#3853a9','#87faff'],['星鐵螃蟹','星鐵','#bf424e','#ffb66c'],
    ['新月巨蚌','新月','#8540a6','#ffbdf4'],['風信蛾','風信','#12695f','#adf5ac'],
    ['雪雲海豹','雪雲','#3064ae','#d6f6ff'],['暮光孔雀','暮光','#43359e','#56dbc5'],
    ['時間蝸牛','時砂','#ab5b33','#ffdc6e'],['芽芽樹怪','森芽','#288263','#c2ec77'],
    ['藏光狸','秘光','#573975','#ffc0ab'],['砂海魟魚','砂海','#296d8b','#96e2ea'],
    ['雷鼓河豚','雷鼓','#994675','#ffe972']
  ];
  const gates={};
  for(const [key,{zone,mark,accent}] of Object.entries(vaults)){
    const [boss,prefix,dark,light]=guardiansOfNight[zone];
    const gift=prefix+['許願泉','浮空燈','旋轉木馬','搖籃','水晶球'][mark];
    gates[key]={zone,mark,accent,boss,dark,light,gift,item:items.length};
    items.push([gift,'gate',28,key]);
  }
  // Keep room indices append-only. Each piece carries its two residents.
  const starPairs={};
  for(let a=1;a<=10;a++)for(let b=a+1;b<=11;b++){
    const key=a+'-'+b,model=(a+b+2)%5;
    const cast=[a,b].map(n=>{
      const [boss,prefix,dark,light]=guardiansOfNight[n-1];
      return {boss,prefix,dark,light,zone:n-1,mark:(n-1)%5,accent:'#ffdb74'};
    });
    const gift=cast.map(p=>p.prefix).join('')+['列車','沙發','星空床','書桌','夜燈'][model];
    starPairs[key]={key,cast,model,gift,item:items.length};
    items.push([gift,'starPair',29,key]);
  }
  // New rooms append to the catalogue so existing placements keep their IDs.
  const galaxies={};
  const nebulae=[
    ['巡夜星鯨','星潮','#3347a6','#64f1ff'],['彎月玉兔','月珀','#a2438f','#ffb8e9'],
    ['羽信獅鷲','天羽','#944315','#ffc55b'],['雲朵綿羊','絨雲','#3166a2','#a2e3ff'],
    ['焰尾靈狐','赤焰','#af384e','#ff9762'],['流光獨角獸','流彩','#6c31ae','#f4a9ff'],
    ['星頁貓頭鷹','墨星','#325241','#a9ef75'],['夜燈飛蛾','螢光','#45579c','#ffe785'],
    ['綠洲靈鹿','碧泉','#18696d','#8affdd'],['鼓點海龜','鼓浪','#31725b','#fbdb64'],
    ['風鈴幼龍','風鈴','#6730a2','#b3a5ff']
  ];
  for(const [key,{zone,mark,accent}] of Object.entries(vaults)){
    const [boss,prefix,dark,light]=nebulae[zone];
    const gift=prefix+['觀星台','月牙船','星座鐘','小劇院','望遠鏡'][mark];
    galaxies[key]={key,zone,mark,accent,boss,dark,light,gift,item:items.length};
    items.push([gift,'galaxy',31,key]);
  }
  function hatLock(i,s,progress){
    const need=hats[i][1];
    if(need==='friend')return s.owned?.includes('h'+i)?'':souvenirs[i-friendHat][0]+' 3 心';
    if(need==='boss')return s.owned?.includes('h'+i)?'':i>=49?'第十一季 Boss':i>=45?'第十季 Boss':i>=41?'第九季 Boss':i>=37?'第八季 Boss':i>=33?'第七季 Boss':i>=29?'第六季 Boss':i>=25?'第五季 Boss':i>=21?'第四季 Boss':i>=17?'第三季 Boss':i>=13?'第二季 Boss':'週末 Boss';
    if(need==='shop')return s.owned?.includes('h'+i)?'':'商店';
    return need>progress.level?'Lv.'+(need+1):'';
  }
  const between = (v,min,max) => Math.min(max,Math.max(min,v));
  function name(value){
    return typeof value==='string' ? Array.from(value.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069<>]/gu,'').trim()).slice(0,8).join('') : '';
  }
  function courses(read){
    let english=0, math=0, extra=0;
    for(let year=1;year<=6;year++) for(let part=1;part<=4;part++){
      const save=read('fairEnglish'+year+(part===1?'':'-'+part));
      if(save.earned===true || save.step===4) english++;
    }
    const pairs=(data,n)=>Array.from({length:n},(_,i)=>[data.steps?.[2*i],data.steps?.[2*i+1]]).filter(pair=>pair.includes(4)).length;
    math=pairs(read('summers'),24);
    extra=pairs(read('math'),6);
    for(const subject of ['cases','campus']){
      const saved=read(subject);
      for(let i=0;i<6;i++) if(saved[i]?.done===true) extra++;
    }
    if(read('fruit').done===true) extra++;
    return {english,math,extra};
  }
  // A completed school unit grants the same ten points as a story chapter.
  // Count the four distinct lessons and a two-point bonus for the full set.
  function schoolXP(records){
    let total=0;
    for(const [id,record] of Object.entries(records||{})){
      const mask=record?.mask;
      if(!/^[1-6][12][1-4]$/.test(id)||!Number.isInteger(mask)||mask<1||mask>15)continue;
      total+=2*[1,2,4,8].filter(bit=>mask&bit).length+(mask===15?2:0);
    }
    return total;
  }
  function bookXP(read){
    return ['english','math'].reduce((total,subject)=>{
      const data=read('gimmygo.books.'+subject+'.v1');
      return total+2*Object.entries(data?.progress||{}).filter(([key,val])=>
        /^[a-z][a-z0-9]{1,12}$/.test(key)&&val?.done===true).length;
    },0);
  }
  function stats(s,lessons){
    const count=s.stars.filter(Boolean).length;
    const xp=(lessons.english+lessons.math+lessons.extra)*10+(count+Number(s.dressed)+Number(s.nest))*5+(lessons.school||0);
    const level=ranks.filter(([need])=>xp>=need).length-1;
    const [base,title]=ranks[level], next=ranks[level+1]?.[0];
    return {count,xp,level,title,next,percent:next?(xp-base)*100/(next-base):100,...lessons};
  }
  function lock(i,s,progress){
    const requirement=items[i][1];
    if(requirement==='galaxy')return s.owned?.includes('f'+i)?'':'通過星河副本，解救'+galaxies[items[i][3]].boss;
    if(requirement==='starPair')return s.owned?.includes('f'+i)?'':'完成'+starPairs[items[i][3]].cast.map(p=>p.boss).join('和')+'的雙星故事';
    if(requirement==='gate')return s.owned?.includes('f'+i)?'':'通過'+items[i][3].split('-').map(n=>realms[n-1][1]).join('和')+'的星願副本';
    if(requirement==='twin')return s.owned?.includes('f'+i)?'':'完成'+items[i][3].split('-').map(n=>realms[n-1][1]).join('和')+'的星願故事';
    if(requirement==='vault'){
      const key=items[i][3],pair=key.split('-').map(n=>souvenirs[n-1][0]);
      return s.owned?.includes('f'+i)?'':pair.join('和')+'通過'+vaults[key].name;
    }
    if(requirement==='friend')return s.owned?.includes('f'+i)?'':souvenirs[i-friendItem][0]+' 2 心';
    if(requirement==='boss')return s.owned?.includes('f'+i)?'':i>=60?'通過第十一季 Boss':i>=56?'通過第十季 Boss':i>=52?'通過第九季 Boss':i>=48?'通過第八季 Boss':i>=44?'通過第七季 Boss':i>=40?'通過第六季 Boss':i>=36?'通過第五季 Boss':i>=32?'通過第四季 Boss':i>=28?'通過第三季 Boss':i>=24?'通過第二季 Boss':'通過週末 Boss';
    if(requirement==='shop')return s.owned?.includes('f'+i)?'':'果幣商店';
    if(typeof requirement==='number') return progress.level<requirement?'升到 Lv.'+(requirement+1):'';
    if(requirement==='stars'&&progress.count<3)return '找到 3 顆星';
    if(requirement==='nest'&&!s.nest)return '布置小屋一次';
    if(requirement==='math'&&!progress.math)return '數學過 1 堂';
    if(requirement==='english'&&!progress.english)return '英文過 1 堂';
    return '';
  }
  function position(i,x,y){
    const half=items[i][2]/2;
    return [between(Math.round(x),half+1,99-half),between(Math.round(y),i===3?68:55,96)];
  }
  function restore(raw,lessons,owned=[]){
    const data=raw && typeof raw==='object'?raw:{};
    const s={name:name(data.name),stars:[0,1,2].map(i=>data.stars?.[i]===true),
      dressed:data.dressed===true,nest:data.nest===true,muted:data.muted===true,
      owned,hat:0,scarf:0,room:{},seen:Number.isInteger(data.seen)?between(data.seen,0,6):0};
    const progress=stats(s,lessons);
    if(Number.isInteger(data.hat)&&hats[data.hat]&&!hatLock(data.hat,s,progress))s.hat=data.hat;
    if(Number.isInteger(data.scarf)&&scarves[data.scarf])s.scarf=data.scarf;
    items.forEach((_,i)=>{
      const p=data.room?.[i];
      if(!lock(i,s,progress)&&Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))s.room[i]=position(i,...p);
    });
    return s;
  }
  return {key,vaults,twins,gates,starPairs,galaxies,vaultItem,ranks,hats,scarves,items,souvenirs,friendHat,friendItem,name,courses,schoolXP,bookXP,stats,lock,hatLock,position,restore,between};
})();
