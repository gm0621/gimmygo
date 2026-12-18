'use strict';
// Each route brings a different spoken clue, a keepsake and a callback next year.
const chapters=[
  {
    role:'小小新生',title:'紅氣球的約定',place:'一年級的校門口',
    alt:'學姊把紅氣球送給第一次參加園遊會的你。',
    start:'第一次逛園遊會。鐘聲響了，你卻找不到回家的隊伍。\n「抬頭看！」小晴學姊遞給你一顆紅氣球。一顆會說話的小橘子也向你揮手！',
    ask:'呼！風來了。你要怎麼抓住它？',
    routes:[
      {pick:'拉住細線',lead:'你抓住線。小橘子抓著線搖啊搖。',en:'Hold on!',question:'牠想說什麼？',answers:['抓緊！','放手！'],a:0,tip:'Hold on 是要你抓緊，別鬆手。',reward:'紅緞帶',end:'你把學姊多給的紅緞帶繫在書包上。',echo:'你書包上的紅緞帶一晃，一隻小貓就撲了過來。'},
      {pick:'請學姊幫忙',lead:'你喊了一聲。學姊伸出手，拉住氣球。',en:'Help me, please!',question:'剛才你在說什麼？',answers:['謝謝你。','請幫幫我！'],a:1,tip:'Help 是幫忙，me 指我。',reward:'星星貼紙',end:'學姊送你一張星星貼紙，貼在書包上。',echo:'書包上的星星貼紙一閃，小貓伸出爪子輕輕拍了拍。'}
    ],
    bridge:'「我是吉米果！我記得每一隊的顏色。」',
    beats:['你幫紅隊找到集合牌。','藍色那隊往左轉了。','只剩一個人還沒找到隊伍。就是你。','你終於看見自己的隊伍，大家正在等你！'],
    close:'學姊說：「等你長大了，換你拿著紅氣球，去接一個找不到路的人，好嗎？」',
    next:'隔年春天，你在樹下聽到一聲「喵」。'
  },
  {
    role:'遊行小隊長',title:'一隻不敢出發的貓',place:'二年級的花圃',
    alt:'你和吉米果蹲下來認識動物遊行的小貓。',
    start:'動物大遊行就要開始了。領隊的小貓阿橘卻躲在樹下，一直發抖。\n「我第一天來，也不敢往前走。」你蹲下來說。',
    ask:'怎麼讓阿橘放心？',
    routes:[
      {pick:'陪牠走第一步',lead:'你把手伸到阿橘面前，輕輕地說……',en:'Come with me.',question:'你在邀牠做什麼？',answers:['回家睡覺','跟我一起走'],a:1,tip:'With me 就是跟我一起。',reward:'貓掌印',end:'阿橘跟著你走完第一圈，在手冊上印下一個小腳印。',echo:'你拿出蓋著貓掌印的手冊，翻到空白的一頁，準備記下第一張訂單。'},
      {pick:'請兔子來作伴',lead:'阿橘抬起頭。你指了指牠身邊的長耳朵。',en:'Here is your friend.',question:'誰在阿橘身邊？',answers:['牠的朋友','牠的老師'],a:0,tip:'Friend 是朋友。',reward:'兔耳別針',end:'阿橘和小兔並肩走完遊行。小安把兔耳別針別在你胸前。',echo:'小安認出了你圍裙上的兔耳別針，笑著把蛋糕遞給你。'}
    ],
    bridge:'吉米果打開名單。快聽聽誰要先上場！',
    beats:['阿橘探出一隻前腳。','小狗搖著尾巴，站在阿橘後面。','小安抱起兔子，朝你揮手。','聽到你說喜歡貓，阿橘把尾巴翹得高高的。'],
    close:'「你可以教我怎麼跟陌生人說話嗎？」小安小聲地問。你們約好明年一起開一家小店。',
    next:'一年後，烤箱「叮」了一聲。'
  },
  {
    role:'蛋糕店搭檔',title:'沒說出口的訂單',place:'三年級的蛋糕攤',
    alt:'你和吉米果在園遊會包裝草莓小蛋糕。',
    start:'你和小安開了蛋糕店。第一位小客人把硬幣握得緊緊的，嘴巴開了又閉。\n小安小聲說：「以前的我也這樣。給他一點時間吧。」',
    ask:'你們決定先做什麼？',
    routes:[
      {pick:'畫一張圖畫菜單',lead:'你畫好菜單，小客人指向小蛋糕。',en:'This one, please.',question:'小客人想要什麼？',answers:['指著的這個','全部都要'],a:0,tip:'This one 就是指著的這一個。',reward:'圖畫菜單',end:'客人帶走了兩個蛋糕。你發現，畫一張圖也能幫人開口。',echo:'你翻到去年畫的菜單背面，畫了一張帳篷地圖。'},
      {pick:'讓吉米果示範',lead:'吉米果排在小客人身旁，示範怎麼開口。',en:'May I have a cake?',question:'吉米果在做什麼？',answers:['問蛋糕多少錢','客氣地點蛋糕'],a:1,tip:'May I have… 是向別人要一樣東西的客氣說法。',reward:'點餐小卡',end:'客人說出自己的訂單了！你把吉米果說過的話寫成一張小卡。',echo:'還記得那張點餐小卡嗎？這次，魔術師需要一張能問路的卡。'}
    ],
    bridge:'客人終於開口了。聽清楚，他的盒子裡要裝幾個？',
    beats:['你把空盒子放到桌上。','第一個蛋糕裝好了。','小客人終於大聲說出數量。','他把兩個蛋糕捧在手心，朝帳篷跑去。'],
    close:'傍晚，盒子被送回來了。裡頭放著兩張票和一行字：「明年，請來看我哥哥變魔術。」',
    next:'隔年的魔術秀，有樣東西真的消失了。'
  },
  {
    role:'後台小偵探',title:'消失的道具',place:'四年級的魔術帳篷',
    alt:'你和吉米果在帳篷裡找魔術師的星星背包。',
    start:'你帶著小安來赴約。魔術師卻在後台急得團團轉。\n「我會讓鴿子消失，可我沒學過讓背包消失啊！」再過五分鐘就要上台了。',
    ask:'第一條線索要去哪裡找？',
    routes:[
      {pick:'找後台的小助手',lead:'小助手提起剛剛收好的道具。',en:'The hat is on the chair.',question:'帽子在哪裡？',answers:['椅子下','椅子上'],a:1,tip:'On 表示在物體表面上。',reward:'星星帽徽',end:'小助手把一枚帽徽別在你的領口。原來你也能幫忙撐起一場演出。',echo:'去年那枚星星帽徽，今天正好別在你的主持人證上。'},
      {pick:'翻開最後一張紙條',lead:'紙條上寫著藏道具的地方。',en:'Look under the table.',question:'要往哪裡看？',answers:['桌子下面','桌子旁邊'],a:0,tip:'Under 表示在下方。',reward:'魔術紙牌',end:'魔術師從你的耳朵旁抽出一張紙牌，背面寫著「謝謝你」。',echo:'你把那張魔術紙牌夾在講稿裡，給自己一點勇氣。'}
    ],
    bridge:'帳篷裡的門邊傳來鈴聲。那會是背包上的小鈴鐺嗎？',
    beats:['你在地上撿到一顆小鈴鐺。','書裡夾著一張後台照片。','魔術師照著你的話，向大家求助。','小安拉開門簾，背包就在那裡！'],
    close:'魔術師打開背包，放出一整串紅氣球。台下的人都在笑，吉米果湊過來：「看，跟小一那顆一樣。你還記得和學姊的約定嗎？」',
    next:'明年，輪到你站到麥克風前。'
  },
  {
    role:'雙語主持人',title:'播音室的紅燈',place:'五年級的播音室',
    alt:'長大一點的你戴著耳機，準備廣播園遊會時間。',
    start:'麥克風的紅燈亮了。你第一次當主持人，卻收到兩張不同的節目表。\n台下的小安比了個手勢。離廣播還有一分鐘，得先確認哪一張才對。',
    ask:'你想先跟誰確認？',
    routes:[
      {pick:'問舞台邊的小安',lead:'小安從對講機裡傳來一個提醒。',en:'The band is not here today.',question:'今天發生什麼事？',answers:['樂團沒來','鼓隊提早開始'],a:0,tip:'Not here 表示不在這裡。',reward:'對講機',end:'你按住對講機說了聲謝謝，小安在另一端用力鼓掌。',echo:'雨打在屋頂，對講機傳來小安的聲音：「還有一個孩子沒到。」'},
      {pick:'打給魔術師',lead:'魔術師再三確認自己手上的錶。',en:'I go on stage after the drums.',question:'他在什麼時候上台？',answers:['打鼓之前','打鼓之後'],a:1,tip:'After 是在某件事之後。',reward:'廣播手稿',end:'你用紅筆圈起正確的時間，把這張廣播手稿折好，收進口袋。',echo:'你翻過去年的廣播手稿，在背面寫下今晚的雨天集合地點。'}
    ],
    bridge:'你戴好耳機。第一個要核對的，是魔術秀的時間。',
    beats:['你在講稿旁寫下正確的時刻。','舊海報還沒換掉，難怪大家都跑錯。','你請小安去入口接 Amy。','紅燈熄了。台下傳來一陣掌聲。'],
    close:'一個小男孩跑到播音室門口。「明年我就要來這裡上學了。要是我迷路，聽你的聲音就找得到你嗎？」你告訴他：「記得找紅氣球。」',
    next:'又過了一年，畢業前的最後一場園遊會遇上了大雨。'
  },
  {
    role:'迎新隊長',title:'換我來接你',place:'六年級的雨夜',
    alt:'你拿著紅氣球，陪穿黃色雨衣的新生走向亮著星星燈的體育館。',
    start:'你是六年級的迎新隊長。大家都進了體育館，門口卻少了一盞星星燈。\n一則訊息跳了出來。「我是 Alex。去年你說，要我找紅氣球。可是我只看見雨。」',
    ask:'你要用什麼方式帶他回來？',
    routes:[
      {pick:'帶著氣球去接他',lead:'老師陪你走到有屋簷的走廊。你打給 Alex。',en:'Can you see my red balloon?',question:'你要 Alex 找什麼？',answers:['紅色雨衣','紅氣球'],a:1,tip:'Balloon 就是氣球。',reward:'紅氣球',end:'你把紅氣球舉得好高。走廊那頭，一盞小小的星星燈朝你晃了兩下。',echo:'你把紅氣球的線，交給了 Alex。'},
      {pick:'用廣播告訴他路線',lead:'你請老師到走廊接人，自己打開播音室的紅燈。',en:'Follow the lights to the gym.',question:'廣播請 Alex 怎麼走？',answers:['沿著燈走向體育館','留在操場等人'],a:0,tip:'Follow 是跟著，gym 是體育館。',reward:'引路星燈',end:'你和同學在走廊亮起一排星星燈。最後一盞，從一件黃色雨衣底下探了出來。',echo:'你在門口把紅氣球繫上 Alex 的星星燈。'}
    ],
    bridge:'小安留下來陪你核對通知。一定要說清楚地點、時間，還有該帶的東西。',
    beats:['你找到他原本等人的地方。','新時間和新地點都確認好了。','訊息顯示「已讀」。三個小點跳了一下。','門口傳來一聲：「我看見你了！」'],
    close:'Alex 仰起頭：「你怎麼知道我會害怕？」你笑了。小一那年，站在門口找不到隊伍的人，正是你。',
    next:'「等我長大，也能去接下一個人嗎？」'
  }
];

const farewell=[
  {text:'You are not alone. I will wait for you by the red balloon.',zh:'你不是一個人。我會在紅氣球旁邊等你。',reply:'隔年開學，一顆紅氣球在校門口飄啊飄。握著線的人是 Alex。他正等著一位新同學。'},
  {text:'Let us go together. I will show you the way.',zh:'我們一起走吧。我來帶路。',reply:'隔年開學，Alex 在門口牽起一隻小小的手。他把你寫的第一句英文，說給新同學聽。'}
];
function storyState(){
  const raw=getLocal('fairStory');
  return {
    choices:chapters.map((_,i)=>[0,1].includes(raw.choices?.[i])?raw.choices[i]:null),
    checked:Number.isInteger(raw.checked)&&raw.checked>=0&&raw.checked<64?raw.checked:0,
    last:Number.isInteger(raw.last)&&raw.last>=1&&raw.last<=6?raw.last:0,
    letter:[0,1].includes(raw.letter)?raw.letter:null
  };
}
function hasScene(state,i){
  return state.choices[i]!==null && !!(state.checked&(1<<i));
}
function yearEcho(state,i,all){
  return i>0&&all[i-1].earned&&hasScene(state,i-1)?chapters[i-1].routes[state.choices[i-1]].echo:'';
}
function nextYear(all,state){
  const last=state.last-1;
  if(all[last]&&all[last].step<4&&(!all[last].earned||all[last].started))return last+1;
  const active=all.findIndex(s=>s.started&&s.step<4);
  if(active>=0)return active+1;
  const gap=all.findIndex(s=>!s.earned);
  return gap<0?0:gap+1;
}
function sceneImage(year){
  return '<div class="sceneImage year'+year+'" role="img" aria-label="'+chapters[year-1].alt+'"></div>';
}
