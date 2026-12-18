'use strict';
const audioLines = [
  [
    "Hi, I'm Mia. I'm in Class Two. My brother is in Class Five. Which class are you in?",
    "Hi, I'm Alex. I'm in Class Two. Nice to meet you!",
    "Ben and I are in the same class.",
    "This is my new classmate.",
    "Her name is Mia."
  ],
  [
    "Our first class is English. We have math at nine, and music at ten.",
    "What time does music class start? It starts at ten.",
    "We have English on Monday.",
    "What time does class start?",
    "Art starts at two."
  ],
  [
    "Excuse me. Where's the library? It's on the second floor, next to the art room.",
    "Excuse me. Where's the library? It's next to the art room.",
    "There are two chairs in the library.",
    "Is the library on the second floor?",
    "The library is next to the gym."
  ],
  [
    "I usually play basketball on Tuesdays, but today it's raining. Let's play table tennis inside.",
    "Do you play basketball after school? Yes, I do. How about you?",
    "Leo plays soccer after school.",
    "Does Mia play tennis?",
    "I usually play basketball."
  ],
  [
    "Attention, please. The school concert starts at two thirty, not two fifteen. Please meet in the music room.",
    "Sorry, could you say that again? Did you say two thirty?",
    "Please bring your water bottle.",
    "Don't run in the hall.",
    "The concert starts at two thirty."
  ],
  [
    "Hi, Alex. I'm going to the art club on Friday. We can draw comics together. Would you like to join me?",
    "I'd love to! Let's meet at the art room at four.",
    "I can draw, but I can't dance.",
    "Can you join us on Friday?",
    "Let's meet at four."
  ]
];
const stations = [
  {
    place:'校門口', title:'認識新同學', english:'Nice to meet you!', pos:[15,73],
    goal:'聽出班級，用兩三句話介紹自己。', focus:'I am · She is · We are',
    words:[['class','班級'],['classmate','同學'],['same','相同的']],
    listen:['Which class is Mia in?', ['Class One','Class Two','Class Five'],1,
      '注意 I’m 後面提到的班級，別和 my brother 的班級混在一起。','Mia 說的是「I’m in Class Two.」。五班是她哥哥或弟弟的班級。'],
    grammar:['Ben and I ___ in the same class.', ['am','is','are'],2,
      'Ben and I 代表兩個人，可以換成 we。','Ben and I 等於 we，要接 are。只有 I 自己才用 am。'],
    reading:{label:'New student card', rows:[['Name','Class','Favorite subject'],['Mia','2','Science'],['Ben','5','Math'],['Alex','2','Art']],
      ask:['Who is in Mia’s class and likes art?', ['Alex','Ben','Mia'],0,
      '找到 Mia 的班級，再找同一班、喜歡美術的人。','Mia 和 Alex 都在二班。Alex 最喜歡的科目是 Art。']},
    order:['介紹身邊的朋友，說「這是我的新同學。」',['This','is','my','new','classmate'],'.','用 This is 開頭，my new 放在 classmate 前面。','This is 可以介紹在場的另一個人。介紹自己可以說 I’m Alex.'],
    write:['用 Her name 開頭，寫「她的名字叫 Mia。」','Her name ___ Mia.', ['Her name is Mia.','Her name’s Mia.'], '主詞是單數的 name，記得配對正確的 be 動詞。','Her 用來表達「她的」，單數 name 要接 is。'],
    say:['扮演二班的 Alex，向 Mia 打招呼並介紹自己。','嗨，我是 Alex。我在二班。很高興認識你！','有說出名字、班級，最後還有打招呼嗎？']
  },{
    place:'教室', title:'看懂新課表', english:'What time is class?', pos:[46,71],
    goal:'從課表找出時間和科目，問出幾點上課。', focus:'on Monday · at ten',
    words:[['subject','科目'],['start','開始'],['schedule','課表、行程']],
    listen:['What class do we have at nine?', ['Music','English','Math'],2,
      '注意 nine 後面提到的 ten 是另一堂課。','We have math at nine. 九點是數學，十點才是音樂。'],
    grammar:['We have English ___ Monday.', ['on','at','in'],0,
      '星期是特定的一天，和幾點用的介系詞不同。','星期前用 on，時刻前用 at。例如 on Monday at nine。'],
    reading:{label:'Class 2 · Weekly schedule', rows:[['Time','Mon.','Tue.','Wed.'],['8:00','English','Art','Math'],['9:00','Math','Science','Art'],['10:00','Music','Math','English']],
      ask:['What class is right after art on Tuesday?', ['Math','Science','English'],1,
      '沿著 Tue. 那一欄往下找。after 代表在某件事之後。','星期二先上 Art，下一節九點是 Science。']},
    order:['想知道上課時間，問「幾點開始上課？」',['What','time','does','class','start'],'?','What time 是一組。問句先放 does，再放主詞 class。','問句已經有 does，後面的動詞要用原形 start。'],
    write:['美術課兩點開始。請把時間寫成英文。','Art ___ ___ two.', ['Art starts at two.','Art class starts at two.','Art starts at two o’clock.'],'科目 Art 是單數，start 要有變化。時刻前面用 at。','Art 是單數，動詞加 s。幾點開始用 starts at ...。'],
    say:['和同桌一問一答，確認音樂課開始的時間。','音樂課幾點開始？十點開始。','有問 What time，並回答 at ten 嗎？']
  },{
    place:'圖書館', title:'問路找教室', english:'Where’s the library?', pos:[83,65],
    goal:'聽懂樓層和相對位置，找出要去的教室。', focus:'Where is …? · next to',
    words:[['library','圖書館'],['floor','樓層'],['next to','在⋯旁邊']],
    listen:['Where is the library?', ['On the second floor','On the first floor','On the third floor'],0,
      '抓住 floor 前面的字。first、second、third 分別表示第一、第二、第三。','聽到 on the second floor 就知道在二樓。next to 表示在旁邊。'],
    grammar:['There ___ two chairs in the library.', ['is','are','am'],1,
      '看看有幾張椅子。two chairs 是複數。','有一張椅子用 There is a chair. 複數換成 There are two chairs.'],
    reading:{label:'Building B · Floor guide',rows:[['Floor','Left','Middle','Right'],['3F','Music','Science','Math'],['2F','Art','Library','Office'],['1F','Gym','Café','Hall']],
      ask:['Which room is between the art room and the office?', ['The gym','The music room','The library'],2,
      'between A and B 表示在 A 和 B 的中間。','二樓的 Art 和 Office 之間是 Library。']},
    order:['向同學確認「圖書館在二樓嗎？」',['Is','the library','on','the','second','floor'],'?','將 Is 提到最前面，再放主詞 the library。','把 The library is ... 改成問句時，is 要移到主詞前面。'],
    write:['換到另一棟樓。寫下「圖書館在體育館旁邊。」','The library is ___ ___ the gym.', ['The library is next to the gym.','The library is beside the gym.','The library is right next to the gym.','The library’s next to the gym.'],'在旁邊可以用兩個字 next to。別忘記地點前的 the。','next to 和 beside 都能表示在某個地點旁邊。'],
    say:['你第一次來學校。先禮貌地問路，再扮演同學指路。','不好意思，圖書館在哪裡？就在美術教室旁邊。','有先說 Excuse me，並說清楚 next to 的位置嗎？']
  },{
    place:'操場', title:'聊聊放學生活', english:'Do you play sports?', pos:[83,24],
    goal:'分辨平常和今天的活動，問同學的運動習慣。', focus:'I play · Leo plays · Does he play?',
    words:[['usually','通常'],['after school','放學後'],['inside','在室內']],
    listen:['What does the speaker want to play today?', ['Basketball','Table tennis','Soccer'],1,
      '注意 but 後面改變的計畫。今天和通常做的事不一樣。','平常打籃球，今天下雨，所以改在室內打桌球。'],
    grammar:['Leo ___ soccer after school.', ['plays','play','playing'],0,
      '這是 Leo 平常的習慣。可把 Leo 換成 he。','現在簡單式的肯定句中，主詞是 he、she 或單一人名時，play 變成 plays。'],
    reading:{label:'After-school plans',text:'On Mondays and Fridays, Mia plays tennis with Ben. On Wednesdays, she goes to the library. Ben plays soccer on Wednesdays.',
      ask:['What does Mia do on Wednesdays?', ['She plays soccer.','She plays tennis.','She goes to the library.'],2,
      '先鎖定 Wednesdays，再看 she 代替的是誰。','she 代替 Mia。星期三去圖書館的是 Mia，踢足球的是 Ben。']},
    order:['問同學「Mia 打網球嗎？」',['Does','Mia','play','tennis'],'?','把 Does 放在開頭，後面先放人名。','Does 已經標出第三人稱單數，動詞用 play。回答可以說 Yes, she does.'],
    write:['用 usually 寫「我通常打籃球。」','I ___ play ___.',['I usually play basketball.'],'usually 放在一般動詞 play 前面。basket 和 ball 要連在一起。','頻率副詞通常放在一般動詞前面。打球用 play 加球類名稱。'],
    say:['邀請同學聊聊放學後的運動，回答完也問問對方。','你放學後打籃球嗎？會呀，你呢？','有回答 Yes, I do. 再說 How about you? 嗎？']
  },{
    place:'活動中心',title:'聽懂校園廣播', english:'Listen for the change',pos:[50,23],
    goal:'聽出更改後的時間，讀懂通知和集合規則。',focus:'Please … · Don’t …',
    words:[['concert','音樂會'],['bring','帶來'],['meet','碰面、集合']],
    listen:['What time does the concert start?', ['2:15 p.m.','2:50 p.m.','2:30 p.m.'],2,
      '留意 not 後面的時間，那是要排除的選項。','廣播說 two thirty, not two fifteen。音樂會改成兩點半開始。'],
    grammar:['Please ___ your water bottle.', ['brings','bring','bringing'],1,
      '這是一句請求，Please 後面放原形動詞。','請別人做事時，Please 後直接接原形動詞 bring。'],
    reading:{label:'Concert notice',text:'The concert begins at 2:30 p.m. Please meet in the music room at 2:10 p.m. Bring your student card. No food or drinks in the hall.',
      ask:['It’s 2:10 p.m. Where should you be?', ['In the music room','In the hall','In the library'],0,
      '找出有 meet 的句子，把集合時間和演出時間分開。','集合在兩點十分，地點是 music room。演出則是兩點半開始。']},
    order:['提醒朋友「不要在走廊奔跑。」',['Don’t','run','in','the','hall'],'.','把 Don’t 放在原形動詞前面。','Don’t 加原形動詞表示「別做某事」。hall 在這句指走廊。'],
    write:['音樂會兩點半開始。請把時間寫成英文。','The concert ___ ___ two thirty.',['The concert starts at two thirty.','The concert begins at two thirty.','The concert starts at half past two.','The concert begins at half past two.'],'先說活動，接 starts 或 begins，再用 at 連接時間。','集合和開始是不同的事。活動是單數，寫 starts 或 begins。'],
    say:['廣播太快，請對方再說一次，確認是兩點半。','不好意思，可以再說一次嗎？你是說兩點半嗎？','有用 could you 禮貌請求，並重複關鍵時間嗎？']
  },{
    place:'社團教室',title:'回覆社團邀請',english:'Want to join us?',pos:[17,24],
    goal:'讀懂社團招募訊息，用完整句子回覆邀請。',focus:'Can you …? · Let’s …',
    words:[['join','加入'],['club','社團'],['draw comics','畫漫畫']],
    listen:['What does the speaker invite Alex to do?', ['Draw comics','Play music','Read a book'],0,
      '先聽社團名稱，再找出 We can 後面的活動。','art club 是美術社，draw comics together 是一起畫漫畫。'],
    grammar:['I can ___, but I can’t dance.', ['drawing','draws','draw'],2,
      '情態助動詞 can 後面接原形動詞。','不管主詞是誰，can 和 can’t 後面的動詞都不需要加 s。'],
    reading:{label:'Club fair · Sign up today',rows:[['Club','Day','Time','Room'],['Music','Fri.','3:00','201'],['Art','Fri.','4:00','302'],['Art','Tue.','4:00','205']],
      ask:['Where does the art club meet on Friday?', ['Room 205','Room 302','Room 201'],1,
      '要同時符合 Art 和 Fri. 兩個條件，再沿著同一列找 Room。','星期五的美術社在 302。205 是星期二，201 是音樂社。']},
    order:['問新朋友「星期五你能加入我們嗎？」',['Can','you','join','us','on','Friday'],'?','Can 開頭，再放主詞 you。星期前要有 on。','Can you join us ...? 是邀請別人的說法。join 後面直接接 us。'],
    write:['寫一則給同學的短訊「我們四點見吧！」請用 Let’s 開頭。','Let’s ___ ___ four.', ['Let’s meet at four.','Let’s meet at four o’clock.'],'Let’s 後面接動詞原形 meet，時間前用 at。','Let’s 是 Let us 的縮寫，用來提議一起做某件事。'],
    say:['回覆美術社的邀請，答應對方並確認時間和地點。','我很樂意！我們四點在美術教室碰面吧。','有答應邀請，說出 art room 和 four 嗎？']
  }
];

const warmups = [
  [
    [
      "I am Leo. I am in Class Three.",
      "我是 Leo，我在三班。"
    ],
    [
      "She is Amy. We are classmates.",
      "她是 Amy，我們是同班同學。"
    ],
    "介紹自己用 I am。說一位女生用 She is，說我們就換成 We are。試著用你的班級替換 Class Three。"
  ],
  [
    [
      "We have art on Tuesday.",
      "我們星期二上美術課。"
    ],
    [
      "It starts at eight thirty.",
      "課在八點半開始。"
    ],
    "先看星期用 on，再看幾點用 at。把兩句合起來說說看。"
  ],
  [
    [
      "Where is the music room?",
      "音樂教室在哪裡？"
    ],
    [
      "It's on the first floor, next to the office.",
      "它在一樓，辦公室旁邊。"
    ],
    "聽到 Where 先想地點。指路時可以先說樓層，再補充旁邊有什麼。"
  ],
  [
    [
      "I play soccer. Ben plays tennis.",
      "我踢足球，Ben 打網球。"
    ],
    [
      "Does Ben play soccer? No, he doesn't.",
      "Ben 踢足球嗎？他不踢。"
    ],
    "介紹自己的習慣說 I play。換成 Ben 就用 plays。問句有 Does，動詞回到 play。"
  ],
  [
    [
      "Please meet in the hall at three.",
      "請三點在大廳集合。"
    ],
    [
      "Don't bring food into the hall.",
      "請別帶食物進大廳。"
    ],
    "請別人做某件事，用 Please 加原形動詞。提醒別人不要做，就用 Don’t 加原形動詞。"
  ],
  [
    [
      "Can you come to our music club?",
      "你能來參加我們的音樂社嗎？"
    ],
    [
      "Sure! Let's meet after school.",
      "好啊！我們放學後見。"
    ],
    "邀請別人時用 Can you 加動詞。接受後用 Let’s 加動詞，提出下一步的約定。"
  ]
];
