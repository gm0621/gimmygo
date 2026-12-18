'use strict';
// Each recorded clue has a written equivalent, so the puzzle also works without sound.
const lessons=[
  {
    words:[['red','紅色','balloon'],['blue','藍色','blue'],['yellow','黃色','yellow']],
    intro:'隊伍都用氣球當記號。聽清楚每一隊的顏色，找出你要跟的隊伍。',
    line:'It is red.',meaning:'它是紅色的。',outro:'學姊把氣球綁在隊伍最前面。這下，再矮的同學都看得見了！',
    tasks:[
      {ask:'聽一聽，要點哪一顆？',audio:'Red.',pictures:['blue','balloon','yellow'],a:1,hint:'紅色跟熟透的蘋果一樣。',why:'Red 是紅色。跟著念一次，再找找身邊的紅色。'},
      {ask:'換顏色了！這次要哪一顆？',audio:'Blue.',pictures:['yellow','balloon','blue'],a:2,hint:'Blue 是晴天天空的顏色。',why:'藍色是 blue。紅色是 red。'},
      {ask:'聽聽看，這位同學要哪顆氣球？',audio:'A yellow balloon, please.',pictures:['yellow','blue','balloon'],a:0,hint:'找 yellow，和香蕉皮一樣的顏色。',why:'Yellow 是黃色。這位同學拿到黃色氣球了！'},
      {ask:'吉米果說，你的隊伍拿著什麼顏色的氣球？',audio:'It is red.',pictures:['blue','balloon','yellow'],a:1,hint:'最後一個字聽到 red，想一想蘋果。',why:'It is red. 就是「它是紅色的」。'}
    ]
  },
  {
    words:[['cat','貓','cat'],['dog','狗','dog'],['rabbit','兔子','rabbit']],
    intro:'動物遊行少了三位演員。看一看耳朵，聽一聽名字，幫牠們排好隊。',
    line:'I like cats.',meaning:'我喜歡貓。',outro:'小貓打頭陣，小狗和兔子也跟上了！',
    tasks:[
      {ask:'誰要先走紅地毯？',audio:'A cat.',pictures:['dog','rabbit','cat'],a:2,hint:'Cat 有尖耳朵，會喵喵叫。',why:'Cat 是貓。看到尖耳朵和鬍鬚了嗎？'},
      {ask:'聽名字，找下一位演員。',audio:'A dog.',pictures:['rabbit','dog','cat'],a:1,hint:'Dog 會汪汪叫。',why:'Dog 是狗。看牠垂下來的耳朵！'},
      {ask:'誰是小安喜歡的動物？',audio:'I like rabbits.',pictures:['rabbit','cat','dog'],a:0,hint:'聽 like 後面的字。兔子有長長的耳朵。',why:'I like rabbits. 是「我喜歡兔子」。'},
      {ask:'排出「我喜歡貓」。',audio:'I like cats.',order:['I','like','cats.'],hint:'先放 I（我），再放 like（喜歡）。',why:'I like 後面接喜歡的動物。泛指貓咪時用複數 cats。'}
    ]
  },
  {
    words:[['one cake','一個蛋糕'],['two cakes','兩個蛋糕'],['How many?','幾個？']],
    intro:'蛋糕店開張！店員要記得客人想買的東西和數量。聽完再包裝，別裝錯盒。',
    line:'I want two cakes.',meaning:'我想要兩個蛋糕。',outro:'兩個小蛋糕剛好裝滿禮盒，第一張訂單完成了！',
    tasks:[
      {ask:'客人點了幾個蛋糕？',audio:'Two cakes, please.',amounts:[3,1,2],a:2,hint:'One、two、three，想一想 two 排第幾。',why:'Two 是二，兩個蛋糕是 two cakes。'},
      {ask:'哪張訂單寫的是一個蛋糕？',options:['One cake.','One cakes.','Two cakes.'],a:0,hint:'只有一個時，cake 後面不用加 s。',why:'One cake 是一個。兩個以上就用 cakes。'},
      {ask:'店員問數量，要怎麼回答？',audio:'How many cakes do you want?',text:'How many cakes do you want?',options:['It is red.','Two, please.','I am fine.'],a:1,hint:'How many 想知道有幾個。',why:'回答數字，再加 please，客氣又清楚。'},
      {ask:'幫吉米果說「我想要兩個蛋糕」。',order:['I','want','two','cakes.'],hint:'先說「我想要」，接著放數量，最後才是物品。',why:'I want 加上數量和東西，就能自己點餐了。'}
    ]
  },
  {
    words:[['on','在上面'],['under','在下方'],['next to','在旁邊']],
    intro:'表演前，魔術師的背包不見了。帳篷裡有門、桌子和椅子。仔細聽目擊者的線索。',
    line:'The bag is next to the door.',meaning:'背包在門的旁邊。',outro:'找回背包，魔術師趕上表演了！',
    tasks:[
      {ask:'目擊者提到哪個地方？',audio:'Look next to the door.',options:['桌底下','門旁邊','椅子上'],a:1,hint:'Door 是門，next to 表示在旁邊。',why:'Next to the door 指門旁邊，沒有說門的左邊或右邊。'},
      {ask:'桌子下藏了什麼？',text:'A hat is on the chair. A book is under the table. A bag is next to the door.',options:['A bag.','A hat.','A book.'],a:2,hint:'在句子中找 under the table，再往前看。',why:'Under 表示在下方。桌下的是書。'},
      {ask:'哪一句可以用來問背包在哪裡？',options:['Where is my bag?','What color is my bag?','Is this your bag?'],a:0,hint:'問地點時，用 Where 開頭。',why:'Where 問地點，What color 問顏色。'},
      {ask:'排出「背包在門的旁邊」。',order:['The bag','is','next to','the door.'],hint:'先說物品和 is，再放方位和地點。',why:'Next to 兩個字一起用，最後接地點。'}
    ]
  },
  {
    words:[['starts','開始'],['thirteen','十三'],['thirty','三十']],
    intro:'節目表改了！你是今天的雙語主持人，找出正確場次，別讓觀眾撲空。',
    line:'The show starts at ten thirty.',meaning:'表演十點半開始。',outro:'廣播及時更新，觀眾準時坐好，表演開始！',
    tasks:[
      {ask:'廣播說幾點開演？',audio:'The show starts at ten thirty.',options:['10:13','10:30','11:30'],a:1,hint:'Ten 是十點。Thirty 是三十，留意和 thirteen 的不同。',why:'Ten thirty 是十點三十分，也就是十點半。'},
      {ask:'照原本的節目表，魔術之後是哪一場？',text:'10:00  Drum Club\n10:30  Magic Show\n11:15  School Band\n12:00  Lunch',options:['Lunch','Drum Club','School Band'],a:2,hint:'先找到 Magic Show，再看下一行。',why:'魔術之後的第一個活動是 11:15 的學校樂團。'},
      {ask:'節目臨時有變！Amy 十點二十分到，還看得到哪一場完整演出？',text:'The drum show starts at ten and ends at ten fifteen. The magic show starts at ten thirty. The band is not here today.',options:['The magic show.','The drum show.','The band.'],a:0,hint:'鼓隊十點十五分就結束了。再看看今天樂團有沒有來。',why:'Amy 比魔術開演早十分鐘到。樂團今天沒來，不能只看舊節目表。'},
      {ask:'用完整的句子廣播十點半開演。',order:['The show','starts','at','ten thirty.'],hint:'表演只有一場，用 starts。時間前面放 at。',why:'說明確的時刻用 at。換一個時間，自己再播報一次。'}
    ]
  },
  {
    words:[['playground','操場'],['gym','體育館'],['half an hour later','半小時後']],
    intro:'閉幕夜下起雨，戶外遊戲要搬家。讀懂通知、聽新消息，替所有人找出安全的集合地點。',
    line:'We can play inside because it is raining.',meaning:'因為正在下雨，我們可以在室內玩。',outro:'最後一盞星星燈也來了。點名簿上，終於打滿了勾。',
    tasks:[
      {ask:'原本約在哪裡？',text:'Friday Night Games\nMeet at the playground at six. Bring a light. If it rains, go to the gym. Please leave your wet shoes by the door.',options:['At the gym.','At the playground.','By the door.'],a:1,hint:'先看 Meet at 後面，If 才是條件改變時的方案。',why:'原定在操場。If it rains 表示下雨才換地點。'},
      {ask:'聽完最新廣播，該去哪裡，什麼時候到？',text:'Sunny → playground　•　Rainy → gym\nOriginal time → 6:00 p.m.',audio:'It is raining now. We will start half an hour later. Please bring your light.',options:['Playground at 6:30.','Gym at 6:00.','Gym at 6:30.'],a:2,hint:'雨天進 gym。Half an hour later 是比原定晚三十分鐘。',why:'同時用到天氣和時間兩條線索。下雨去體育館，六點延後半小時是六點半。'},
      {ask:'哪一則回覆能讓晚到的 Alex 正確加入？',text:'Alex: I am at the playground. It is wet here. Where are you? Do I still need my light?',options:['Come to the gym and bring your light.','Stay there. We are outside.','Come inside. Leave your light at home.'],a:0,hint:'Alex 問了兩件事，地點和要不要帶燈。',why:'第一則把兩個問題都回答了。請留意 bring 和 leave 的差別。'},
      {ask:'用 because 把決定和理由說清楚，先說決定。',order:['We','can play','inside','because','it is raining.'],hint:'We can 後面接原形動詞。Because 後面接下雨這個原因。',why:'前面說決定，because 後面說原因。挑一個別的天氣，試著自己改寫。'}
    ]
  }
];
