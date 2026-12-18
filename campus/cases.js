'use strict';
const mysteries = [
  {
    "place": "校門口",
    "title": "這是誰的背包？",
    "subtitle": "The Bag Mix-Up",
    "letter": "T",
    "goal": "兩個黑色背包、一張貼錯的名牌。聽完目擊者的對話，幫失物招領站找到真正的主人。",
    "focus": "所有格與代名詞",
    "rule": "my、your、her 後面要有名詞。mine、yours、hers 可以自己代表一樣物品。",
    "example": "This is her bag. The blue one is hers.",
    "words": [
      [
        "backpack",
        "背包",
        "I keep my lunch in my backpack."
      ],
      [
        "pocket",
        "口袋",
        "Look in the front pocket."
      ],
      [
        "belong to",
        "屬於",
        "Does this jacket belong to you?"
      ],
      [
        "owner",
        "物主",
        "We need to find the owner."
      ],
      [
        "similar",
        "相似的",
        "Our shoes look similar."
      ],
      [
        "instead",
        "改為",
        "I take the bus instead."
      ],
      [
        "notice",
        "注意到",
        "Do you notice anything strange?"
      ],
      [
        "inside",
        "在裡面",
        "There is a key inside the box."
      ],
      [
        "label",
        "標籤",
        "Write your name on this label."
      ],
      [
        "borrow",
        "借入",
        "May I borrow your pencil?"
      ]
    ],
    "dialogue": [
      "Leo, is that your backpack? Your name is on the label.",
      "I know, but my bag has a green pocket. This one is all black.",
      "Wait. Mia has a black bag just like that. Is she still here?",
      "No, she's in the library. Let's check the pockets before we call her."
    ],
    "listen": [
      "Why does Leo think the bag is not his?",
      [
        "His name is missing.",
        "The pocket is the wrong color.",
        "He never brings a bag to school."
      ],
      1,
      "注意 but 後面，Leo 說自己的背包有什麼特徵？",
      "名字吻合，但 Leo 的口袋是綠色的，眼前的背包卻全黑。"
    ],
    "source": "Lost and found · 8:15 a.m.",
    "text": [
      "Two students leave their backpacks on a bench near the school gate. Both bags are black, and one has a name label.",
      "One bag has a green pocket. The other has a red star inside the front pocket. Its label says “Leo.”",
      "Mia calls from the library. “My brother draws a red star inside all my bags. I never put my name on the outside.”",
      "Leo looks at the label again. It is a sticker, so it is easy to move it from one bag to the other. A name alone is not enough."
    ],
    "read": [
      "Which bag should Mia take?",
      [
        "The one with a green pocket.",
        "The one with a green star.",
        "The one with Leo’s label."
      ],
      2,
      "標籤可以移動，哪個記號卻跟著背包走？",
      "紅星是 Mia 家的記號。寫著 Leo 的那個背包裡正好有紅星。"
    ],
    "proof": [
      2,
      "哪一段說明紅星跟 Mia 的關係？"
    ],
    "grammar": [
      "My bag has a green pocket. The one with a red star is ___.",
      [
        "her",
        "hers",
        "she",
        "my"
      ],
      1,
      "空格後面沒有名詞，要能單獨代表「她的背包」。",
      "hers 代表 her bag。her 後面還要接 bag，she 則是主詞。"
    ],
    "order": [
      "把 This backpack belongs to Mia. 改成一般疑問句。",
      [
        "Does",
        "this backpack",
        "belong",
        "to",
        "Mia"
      ],
      "belongs",
      "先找助動詞。用了 does，主要動詞還需要 s 嗎？",
      "Does 已表現第三人稱單數，後面用原形 belong。",
      "?"
    ],
    "write": [
      "這個黑色的背包不是我的。",
      [
        "This black backpack is not mine.",
        "This black backpack isn't mine.",
        "This black bag is not mine.",
        "This black bag isn't mine.",
        "This black backpack does not belong to me.",
        "This black backpack doesn't belong to me."
      ],
      "從 This black backpack 開始，最後用一個字表示「我的」。",
      "mine 本身就是「我的東西」，不需要再接 bag。"
    ],
    "note": [
      "寫兩句話給 Mia，告訴她你找到什麼，再寫出你能認出它的理由。",
      "提到物品和辨識線索",
      "I have your black backpack. There is a red star inside the pocket.",
      "backpack|bag",
      "star|pocket|inside|label"
    ],
    "talk": [
      "How do you know this bag is mine?",
      "你是失物招領站的志工。用兩句話回覆 Mia，說出線索，再問她要在哪裡碰面。",
      "This bag is yours because it has a red star inside.",
      "這個背包是你的，因為裡面有一顆紅星。",
      "What time can you meet me at the gate?",
      "Which floor should I go to?"
    ],
    "quiz": [
      "That is my umbrella. Where is ___?",
      [
        "your",
        "you",
        "yours",
        "their"
      ],
      2,
      "",
      "空格後沒有名詞。yours 在這裡表示 your umbrella。"
    ],
    "reward": "打開有紅星的口袋，裡面藏著一張透明字母卡。",
    "pos": [
      15,
      73
    ],
    "fork": [
      "約在校門",
      "約在圖書館"
    ],
    "edit": [
      "The red notebook is her.",
      4,
      "hers",
      "her 後面通常要接名詞。句尾要用能單獨代表「她的東西」的字。"
    ]
  },
  {
    "place": "教室",
    "title": "被改過的課表",
    "subtitle": "A Change of Plans",
    "letter": "E",
    "goal": "今天的實驗課突然換了時間。比對廣播和班群訊息，找出送器材的最佳時機。",
    "focus": "時間介系詞與問句",
    "rule": "星期用 on，確切時間用 at。問「幾點」用 What time，問「哪一天」用 What day。",
    "example": "What time does the lab open on Tuesday?",
    "words": [
      [
        "schedule",
        "課表、行程",
        "Check the new schedule."
      ],
      [
        "switch",
        "對調",
        "Can we switch seats?"
      ],
      [
        "experiment",
        "實驗",
        "Our experiment takes ten minutes."
      ],
      [
        "instead of",
        "取代、而非",
        "Use a pencil instead of a pen."
      ],
      [
        "available",
        "可使用的",
        "Is this room available now?"
      ],
      [
        "deliver",
        "遞送",
        "Please deliver these books to the office."
      ],
      [
        "break",
        "下課休息時間",
        "We talk during the break."
      ],
      [
        "before",
        "在⋯之前",
        "Come here before ten."
      ],
      [
        "finish",
        "結束",
        "The classes finish at four."
      ],
      [
        "equipment",
        "器材",
        "Do not touch the equipment."
      ]
    ],
    "dialogue": [
      "Is our science class still at nine on Tuesday?",
      "No. The lab is busy then. We're switching science and English.",
      "English usually starts at ten, right? So science is at ten now.",
      "Exactly. Can you bring the boxes to the lab before science starts?"
    ],
    "listen": [
      "What does the boy ask his classmate to do?",
      [
        "Take the boxes to the lab before ten.",
        "Open the English classroom at ten.",
        "Bring the boxes after science class."
      ],
      0,
      "留意科學課跟哪一堂課對調，還有最後一句的 before。",
      "英文原本十點開始，對調後科學變成十點。箱子要在上課前送到。"
    ],
    "source": "Class 701 · Group chat",
    "text": [
      "Ms. Wu writes, “The new schedule is only for this Tuesday. English starts at nine and ends at nine fifty. Science starts at ten in the lab.”",
      "Ken has the equipment for the experiment. He cannot leave English class early, and it takes him five minutes to walk to the lab.",
      "The lab door is open from nine forty until the experiment begins at ten. The teacher needs the boxes before the experiment starts.",
      "Ken wants to leave as soon as English is over. His friend offers to help, but she can only meet him at ten fifteen."
    ],
    "read": [
      "If Ken goes straight to the lab after English, what happens?",
      [
        "He has to wait outside.",
        "He gets there with five minutes to spare.",
        "He misses the first fifteen minutes."
      ],
      1,
      "先找到英文課結束時間，再加上走路時間。",
      "9:50 下課，走 5 分鐘是 9:55，距離 10:00 還有 5 分鐘。"
    ],
    "proof": [
      1,
      "哪一段告訴你路程需要多久？"
    ],
    "grammar": [
      "The experiment starts ___ ten ___ Tuesday, not ___ Monday.",
      [
        "on / at / on",
        "at / in / at",
        "at / on / on",
        "in / on / in"
      ],
      2,
      "先辨認哪個是時刻，哪兩個是星期。",
      "at ten 是時刻，on Tuesday 和 on Monday 都是星期。"
    ],
    "order": [
      "把 Science starts at ten on Tuesday. 改成詢問幾點開始的問句，保留星期。",
      [
        "What time",
        "does",
        "science",
        "start",
        "on Tuesday"
      ],
      "starts",
      "What time 取代 at ten，後面接助動詞。",
      "What time does science start on Tuesday? 問的是幾點，不是哪一天。",
      "?"
    ],
    "write": [
      "我們星期二早上九點上英文課。",
      [
        "We have English at nine on Tuesday morning.",
        "We have English class at nine on Tuesday morning.",
        "We have English on Tuesday morning at nine.",
        "We have English class on Tuesday morning at nine.",
        "On Tuesday morning, we have English at nine.",
        "We have English at 9 on Tuesday morning."
      ],
      "用 We have English 開頭，時間和星期各配一個介系詞。",
      "特定的早晨用 on Tuesday morning，時刻用 at nine。"
    ],
    "note": [
      "傳兩句訊息給請假的同學，告訴他星期二改了哪兩堂課，以及新的時間。",
      "兩個科目和新時間",
      "We have English at nine on Tuesday. Science starts at ten.",
      "english",
      "science"
    ],
    "talk": [
      "Can you bring the boxes after English class?",
      "回答能不能幫忙，說出時間。再確認對方會在哪裡等你。",
      "I can bring the boxes before science class starts at ten.",
      "我能在十點科學課開始前把箱子帶來。",
      "What time can you get here?",
      "Who else can help us?"
    ],
    "quiz": [
      "Our next game is ___ Friday afternoon ___ three thirty.",
      [
        "on / at",
        "at / on",
        "in / at",
        "on / in"
      ],
      0,
      "",
      "Friday afternoon 是特定的一天，用 on。three thirty 是確切時刻，用 at。"
    ],
    "reward": "實驗器材準時送達。燈光一照，箱子上的隱形墨水顯出一個字母。",
    "pos": [
      46,
      71
    ],
    "fork": [
      "我可以送",
      "請同學送"
    ],
    "edit": [
      "We have a test in Friday.",
      4,
      "on",
      "Friday 是特定的星期幾。"
    ]
  },
  {
    "place": "圖書館",
    "title": "地圖上的空白格",
    "subtitle": "The Hidden Shelf",
    "letter": "U",
    "goal": "書架在整修，舊地圖也缺了一角。靠館員的指路和新公告，找到藏在書裡的線索。",
    "focus": "There is / are 與方位",
    "rule": "先看後面的名詞是單數還是複數。問句把 is 或 are 移到 there 前面，疑問句常搭配 any。",
    "example": "Are there any books between the two boxes?",
    "words": [
      [
        "shelf",
        "書架",
        "Put the book on the top shelf."
      ],
      [
        "entrance",
        "入口",
        "We meet at the main entrance."
      ],
      [
        "opposite",
        "在對面",
        "The office is opposite the gym."
      ],
      [
        "corner",
        "角落",
        "A cat sleeps in the corner."
      ],
      [
        "between",
        "在兩者之間",
        "Sit between Ben and Lucy."
      ],
      [
        "behind",
        "在後方",
        "Look behind the door."
      ],
      [
        "empty",
        "空的",
        "This seat is empty."
      ],
      [
        "return",
        "歸還",
        "Return the books by Friday."
      ],
      [
        "repair",
        "修理",
        "Can you repair my bike?"
      ],
      [
        "direction",
        "方向",
        "Which direction is north?"
      ]
    ],
    "dialogue": [
      "Excuse me. Are the comics still behind the front desk?",
      "Only the new ones. The old comics are upstairs, opposite the computer room.",
      "So I should go up one floor to find last year's comics?",
      "Right. Take the stairs next to the entrance. The elevator is broken."
    ],
    "listen": [
      "How can the girl get to the old comics?",
      [
        "Take the elevator to the top floor.",
        "Look behind the front desk.",
        "Walk upstairs and look across from the computer room."
      ],
      2,
      "她需要的是去年的漫畫。想想 opposite 和 across from 的關係。",
      "舊漫畫在樓上、電腦教室對面。電梯壞了，只能走樓梯。"
    ],
    "source": "Library desk · Temporary floor guide",
    "text": [
      "The second floor has three reading areas in a row. The yellow area is on the left. The blue area is between the yellow area and the green one.",
      "The computer room is opposite the yellow area. The new magazines are on a table in the green area.",
      "There are two boxes of old comics in the yellow area, but a worker needs to repair a shelf there today.",
      "For the afternoon, we are moving both boxes to the area next to the yellow one. The box with a moon on it has a special message inside."
    ],
    "read": [
      "It is three in the afternoon. Where is the box with the moon now?",
      [
        "In the blue area.",
        "In the yellow area.",
        "In the green area."
      ],
      0,
      "先排出黃、藍、綠的順序，再看下午的臨時更動。",
      "黃色區旁邊只有藍色區。下午兩箱都移走了，舊地圖上的位置已經失效。"
    ],
    "proof": [
      3,
      "哪一段說明今天下午兩箱漫畫的位置改變了？"
    ],
    "grammar": [
      "There ___ a map on the wall, but there ___ any signs near the door.",
      [
        "are / isn’t",
        "is / aren’t",
        "is / isn’t",
        "are / aren’t"
      ],
      1,
      "a map 是一張，signs 卻不只一個。",
      "單數 a map 搭配 is，複數 signs 搭配 are。but 後面否定用 aren’t。"
    ],
    "order": [
      "把 There are some comics behind the desk. 改成一般疑問句，some 改用 any。",
      [
        "Are",
        "there",
        "any comics",
        "behind",
        "the desk"
      ],
      "Is",
      "把 be 動詞移到前面，看看 comics 是不是複數。",
      "Are there any …? 可以用來詢問某地是否有一些物品。",
      "?"
    ],
    "write": [
      "圖書館和美術教室之間有兩間教室。",
      [
        "There are two classrooms between the library and the art room.",
        "There are two classrooms between the art room and the library.",
        "There are 2 classrooms between the library and the art room."
      ],
      "用 There 開頭，再用 between A and B 描述位置。",
      "two classrooms 是複數，用 are。between 兩端用 and 連接。"
    ],
    "note": [
      "朋友拿著舊地圖迷路了。用兩句英文告訴他下午要去哪一區，以及原因。",
      "新位置和移動的原因",
      "Look in the blue area this afternoon. A worker is fixing a shelf in the yellow area.",
      "blue",
      "repair|fix|shelf|worker|broken"
    ],
    "talk": [
      "Where can I find the old comics this afternoon?",
      "扮演館員。說出現在的位置，再用旁邊的區域幫同學定位。",
      "There are two boxes in the blue area next to the yellow one.",
      "藍色區裡有兩個箱子，就在黃色區旁邊。",
      "What color is the area beside it?",
      "What can I see inside the box?"
    ],
    "quiz": [
      "___ there any students in the gym? No, there ___.",
      [
        "Is / isn’t",
        "Are / isn’t",
        "Is / aren’t",
        "Are / aren’t"
      ],
      3,
      "",
      "students 是複數。問句用 Are there，否定回答是 No, there aren’t."
    ],
    "reward": "月亮箱裡有一本倒著放的漫畫，翻開封底就能看到字母。",
    "pos": [
      83,
      65
    ],
    "fork": [
      "用顏色指路",
      "用位置指路"
    ],
    "edit": [
      "There is three maps on the wall.",
      1,
      "are",
      "看一看地圖有幾張。"
    ]
  },
  {
    "place": "操場",
    "title": "今天誰能上場？",
    "subtitle": "The Missing Player",
    "letter": "F",
    "goal": "籃球隊臨時少了一人，校園裡卻有三個穿藍球衣的同學。看懂平常習慣和此刻動作，找出能上場的人。",
    "focus": "現在簡單式與現在進行式",
    "rule": "usually、every Friday 常描述習慣。描述此刻正在做的事，用 am、is、are 加動詞 ing。",
    "example": "Leo usually runs after school, but he is resting now.",
    "words": [
      [
        "usually",
        "通常",
        "We usually eat together."
      ],
      [
        "practice",
        "練習",
        "I practice every day."
      ],
      [
        "player",
        "球員",
        "Our team needs one more player."
      ],
      [
        "coach",
        "教練",
        "Our coach has a new plan."
      ],
      [
        "team",
        "隊伍",
        "Which team are you on?"
      ],
      [
        "match",
        "比賽",
        "The match starts in ten minutes."
      ],
      [
        "rest",
        "休息",
        "You can rest on the bench."
      ],
      [
        "uniform",
        "制服",
        "I wear my school uniform on Monday."
      ],
      [
        "right now",
        "此刻",
        "She is reading right now."
      ],
      [
        "ready",
        "準備好的",
        "Are you ready for the game?"
      ]
    ],
    "dialogue": [
      "Ben usually plays basketball on Fridays. Why isn't he here?",
      "He's helping his sister at the school fair today. We need another player.",
      "How about Sam? He plays soccer, but he's good at basketball, too.",
      "Good idea. He's wearing a blue shirt today. Let's go find him."
    ],
    "listen": [
      "Why are the students looking for Sam?",
      [
        "He has Ben’s soccer ball.",
        "They want him to take Ben’s place.",
        "He is helping at the fair."
      ],
      1,
      "先釐清 Ben 今天在忙什麼，再聽另一個人提到 Sam 的哪個能力。",
      "Ben 去幫姊妹的忙，球隊缺人。Sam 也擅長籃球，所以大家去找他。"
    ],
    "source": "Team chat · Five minutes before the game",
    "text": [
      "Three boys in blue shirts are near the gym. One is riding a bike, one is carrying a guitar, and one is sitting under a tree.",
      "Sam usually rides his bike to school, but his bike is at home today. He is waiting for a friend and reading a comic.",
      "The boy with the guitar is walking to the music room. He has a lesson in five minutes. The boy on the bike is going home.",
      "Only the boy under the tree has a book in his hands. He looks up when the coach calls his name."
    ],
    "read": [
      "Who should the coach ask to join the game?",
      [
        "The boy on the bike.",
        "The boy with the guitar.",
        "The boy under the tree."
      ],
      2,
      "usually 描述平常。今天 Sam 手上拿著什麼？",
      "Sam 正在看漫畫，只有樹下的男孩拿著書。騎車是他平日的習慣。"
    ],
    "proof": [
      1,
      "哪一段告訴你 Sam 平常和今天的差別？"
    ],
    "grammar": [
      "Sam usually ___ to school, but he ___ for a friend now.",
      [
        "rides / is waiting",
        "ride / waits",
        "is riding / waits",
        "rides / waiting"
      ],
      0,
      "把 usually 與 now 分開看，每一邊需要自己的動詞。",
      "Sam 是第三人稱單數，習慣用 rides。正在等人要有 is waiting。"
    ],
    "order": [
      "把 Sam is reading a comic now. 改成否定句，保留完整的 is not。",
      [
        "Sam",
        "is",
        "not",
        "reading",
        "a comic",
        "now"
      ],
      "does",
      "已經有 is 時，not 放在哪個字後面？",
      "進行式的否定直接在 be 動詞後加 not，不加 does。",
      "."
    ],
    "write": [
      "Leo 通常打籃球，但是他現在正在讀書。",
      [
        "Leo usually plays basketball, but he is reading now.",
        "Leo usually plays basketball, but he's reading now.",
        "Leo usually plays basketball, but he is studying now.",
        "Leo usually plays basketball, but he is reading a book now.",
        "Leo usually plays basketball, but now he is reading.",
        "Leo usually plays basketball, but he is reading right now."
      ],
      "先用 usually 寫習慣，再用 but 和 now 接上此刻的動作。",
      "注意 plays 的 s 和 is reading 的 is。兩個動作發生的時間不同。"
    ],
    "note": [
      "你正在轉播比賽。先寫 Sam 平常做的事，再描寫他現在做的事。",
      "平常的習慣和此刻的動作",
      "Sam usually rides his bike to school. He is reading a comic now.",
      "usually|often|every",
      "now|reading|waiting|sitting"
    ],
    "talk": [
      "What do you usually do after school? What are you doing now?",
      "用自己的放學活動回答，對比平常與現在。再反問對方一個問題。",
      "I usually play basketball, but I am reading a book now.",
      "我通常打籃球，但現在正在看書。",
      "Who usually plays with you?",
      "What are you reading these days?"
    ],
    "quiz": [
      "Listen! The students ___ in the hall. They ___ there every Friday.",
      [
        "sing / sing",
        "are singing / sing",
        "are singing / sings",
        "sing / are singing"
      ],
      1,
      "",
      "Listen! 提醒你聽現在的動作。every Friday 描述習慣。"
    ],
    "reward": "Sam 投進致勝球！翻過記分板，背面印著一個字母。",
    "pos": [
      83,
      24
    ],
    "fork": [
      "聊運動",
      "聊閱讀"
    ],
    "edit": [
      "Sam usually walk to school.",
      2,
      "walks",
      "usually 表示習慣。主詞 Sam 可以換成 he。"
    ]
  },
  {
    "place": "活動中心",
    "title": "消失的十分鐘",
    "subtitle": "Beat the Clock",
    "letter": "R",
    "goal": "演出提前了，後台又臨時封閉。算出最晚出發時間，把演員證送到正確的入口。",
    "focus": "祈使句與時間先後",
    "rule": "指示別人做一件事時，用原形動詞開頭。禁止做某事用 Don’t 加原形動詞。before 和 after 會改變動作順序。",
    "example": "Show your pass before you enter. Don’t use the front door.",
    "words": [
      [
        "performance",
        "演出",
        "The performance is about to begin."
      ],
      [
        "rehearsal",
        "彩排",
        "We have a rehearsal at noon."
      ],
      [
        "earlier",
        "更早",
        "Can we meet a little earlier?"
      ],
      [
        "pass",
        "通行證",
        "Show your pass at the door."
      ],
      [
        "audience",
        "觀眾",
        "The audience is very quiet."
      ],
      [
        "stage",
        "舞台",
        "Two singers are on the stage."
      ],
      [
        "side door",
        "側門",
        "Please use the side door."
      ],
      [
        "leave",
        "離開",
        "We leave home at seven."
      ],
      [
        "at least",
        "至少",
        "Bring at least two pencils."
      ],
      [
        "on time",
        "準時",
        "The train is on time."
      ]
    ],
    "dialogue": [
      "The rehearsal is at two thirty, right? I still have time for lunch.",
      "Check the new message. It starts ten minutes earlier today.",
      "Oh, at two twenty! Should I wait at the front door?",
      "No, that's for the audience. Please bring your pass to the side door."
    ],
    "listen": [
      "Which message should the girl send to the actors?",
      [
        "Meet at the front door at two thirty.",
        "Use the side door for the two thirty rehearsal.",
        "Bring your pass. Rehearsal starts at two twenty."
      ],
      2,
      "一個時間提早十分鐘，另一個線索是觀眾才走正門。",
      "兩點半提前十分鐘是兩點二十。演員要帶通行證走側門。"
    ],
    "source": "Stage crew · New instructions",
    "text": [
      "The rehearsal starts at two twenty this afternoon. All actors must be at the side door at least ten minutes before the rehearsal. Please show your pass there.",
      "The front door is for the audience. Do not use the back door today because a large truck is blocking it.",
      "Nina has all the passes in her classroom. She needs five minutes to walk from her classroom to the side door. She does not need to stop anywhere on the way.",
      "If she arrives late, the actors have to wait outside. They cannot get in without their passes."
    ],
    "read": [
      "What is the latest time Nina can leave her classroom?",
      [
        "2:10 p.m.",
        "2:05 p.m.",
        "2:15 p.m."
      ],
      1,
      "從 2:20 倒推兩次。先扣掉集合的十分鐘，再扣路程。",
      "演員最晚 2:10 到側門，Nina 需要走 5 分鐘，最晚 2:05 出發。"
    ],
    "proof": [
      0,
      "哪一段規定了集合和開始時間之間的間隔？"
    ],
    "grammar": [
      "___ your pass with you, and ___ the back door.",
      [
        "Brings / doesn’t use",
        "Bring / not use",
        "Bringing / don’t use",
        "Bring / don’t use"
      ],
      3,
      "兩個指令，一個告訴別人要做什麼，另一個告訴別人不要做什麼。",
      "祈使句用原形 Bring，否定用 don’t use。"
    ],
    "order": [
      "用 before 把兩個指令合併。先出示通行證，再進入大廳。請從 Show 開始。",
      [
        "Show",
        "your pass",
        "before",
        "you",
        "enter",
        "the hall"
      ],
      "after",
      "before 後面放比較晚發生的動作。",
      "先出示，再進入。不要把 before 和 after 的順序弄反。",
      "."
    ],
    "write": [
      "請不要在演出期間使用你的手機。",
      [
        "Please do not use your phone during the performance.",
        "Please don't use your phone during the performance.",
        "Don't use your phone during the show, please.",
        "Please don't use your phone during the show.",
        "Please don't use your cell phone during the performance.",
        "Please do not use your cell phone during the performance."
      ],
      "從 Please 開始。用 during 加上「演出」這個名詞。",
      "不要做某事用 don’t 加上原形動詞。during the performance 指演出期間。"
    ],
    "note": [
      "給遲到的演員寫兩句簡訊，提醒他走哪一個門、帶什麼，以及幾點前要到。",
      "入口、通行證和時間",
      "Please come to the side door by two ten. Bring your pass.",
      "side door|side entrance",
      "pass"
    ],
    "talk": [
      "Where should I go? Do I need to bring anything?",
      "把自己當成舞台經理。告訴演員入口、要帶的物品，以及一件不能做的事。",
      "Bring your pass to the side door before the show starts.",
      "演出開始前，把通行證帶到側門。",
      "How early should I get there?",
      "Can I use the front door instead?"
    ],
    "quiz": [
      "The bell rings at four. Please ___ the room five minutes ___ the bell rings. Be outside by three fifty-five.",
      [
        "leave / before",
        "leave / after",
        "leaves / before",
        "leaving / after"
      ],
      0,
      "",
      "三點五十五分早於四點，用 before。Please 後面接原形 leave。"
    ],
    "reward": "全員準時就位！舞台燈投出一道光，幕布上浮現出一個字母。",
    "pos": [
      50,
      23
    ],
    "fork": [
      "先提醒集合",
      "先提醒入口"
    ],
    "edit": [
      "Please brings your student card.",
      1,
      "bring",
      "這是要別人做一件事的祈使句。"
    ]
  },
  {
    "place": "社團教室",
    "title": "最後一張入場券",
    "subtitle": "One Spot Left",
    "letter": "U",
    "goal": "兩個社團都在招手，只有一個能趕上末班校車。替新同學找出最合適的活動，再回信給社長。",
    "focus": "can、because 與 but",
    "rule": "can 和 can’t 後用原形動詞。because 說明原因，but 連接意思有轉折的兩件事。",
    "example": "I can draw, but I can’t stay late because I have a bus to catch.",
    "words": [
      [
        "invite",
        "邀請",
        "Can we invite another friend?"
      ],
      [
        "member",
        "成員",
        "Each member gets a card."
      ],
      [
        "sign up",
        "報名",
        "You can sign up online."
      ],
      [
        "choose",
        "選擇",
        "Choose one activity."
      ],
      [
        "both",
        "兩者都",
        "Both clubs meet on Friday."
      ],
      [
        "catch",
        "趕上",
        "Can I catch the last bus?"
      ],
      [
        "meeting",
        "聚會",
        "Our first meeting is today."
      ],
      [
        "free",
        "有空的",
        "Are you free on Friday?"
      ],
      [
        "reply",
        "回覆",
        "Please reply before noon."
      ],
      [
        "until",
        "直到",
        "We can stay until five."
      ]
    ],
    "dialogue": [
      "Are you free on Friday? Our art club has one spot left.",
      "I'd love to join, but I have to catch the last school bus.",
      "We have two groups. One draws comics and the other makes posters.",
      "I like both. Can you send me the meeting times before I choose?"
    ],
    "listen": [
      "Why doesn’t the boy choose a group right away?",
      [
        "He wants to check the meeting times.",
        "He can only draw comics.",
        "He has no plans for Friday."
      ],
      0,
      "找出男生最後提出的請求，以及他要趕上的交通工具。",
      "兩種活動他都喜歡，但必須先確認哪一組的時間趕得上校車。"
    ],
    "source": "Art club · A message from the captain",
    "text": [
      "Hi, Jay! Both groups meet on Friday. You can only join one group, and everyone must stay until the end of the meeting.",
      "The comic group meets in Room 302 from three forty to four thirty. The poster group meets in Room 105 from four to four forty.",
      "It takes ten minutes to walk from either room to the bus stop. The last school bus leaves at four forty-five. Everyone must walk to the bus stop.",
      "Please reply before lunch. Tell me which group you want to join and why you cannot choose the other one."
    ],
    "read": [
      "Which group can Jay join if he needs the last bus?",
      [
        "Only the poster group.",
        "Either group.",
        "Only the comic group."
      ],
      2,
      "別只看結束時間，還要加上到車站的路程。",
      "漫畫組 4:30 結束，4:40 到車站。海報組要到 4:50 才到，已經錯過 4:45 的車。"
    ],
    "proof": [
      2,
      "哪一段提供了步行時間和末班車資訊？"
    ],
    "grammar": [
      "I can ___ the comic group, ___ I can’t stay for the poster meeting. Use a word that shows contrast.",
      [
        "join / but",
        "join / because",
        "joins / but",
        "joining / so"
      ],
      0,
      "兩邊一個可以、一個不行。can 後面要用哪種動詞？",
      "can 後面接原形 join，but 表示兩個選項之間的轉折。"
    ],
    "order": [
      "用 because 合併兩句。I can’t stay late. I have to catch the bus. 原因放後面。",
      [
        "I can’t",
        "stay late",
        "because",
        "I have to",
        "catch",
        "the bus"
      ],
      "but",
      "前面講結果，後面接上理由。",
      "because 帶出「必須趕車」這個原因。",
      "."
    ],
    "write": [
      "我星期五可以參加美術社，但我不能待到五點。",
      [
        "I can join the art club on Friday, but I can't stay until five.",
        "I can join the art club on Friday, but I cannot stay until five.",
        "I can join the art club on Friday, but I can't stay until five o'clock.",
        "I can join the art club on Friday, but I can't stay till five.",
        "On Friday, I can join the art club, but I can't stay until five."
      ],
      "用 I can join 開頭，用 but 轉折。until 表示「直到」。",
      "can 和 can’t 後面都用原形動詞。on Friday 表示星期五。"
    ],
    "note": [
      "扮演 Jay，回信給社長。寫出想加入哪一組，並說明另一組為什麼太晚。",
      "社團選擇和理由",
      "I want to join the comic group. I can’t join the poster group because I have to catch the bus.",
      "comic",
      "bus|late|because|time"
    ],
    "talk": [
      "Which club would you like to join, and why?",
      "用自己的興趣挑一個社團，說出理由，再問一個時間或地點問題。",
      "I want to join the art club because I love to draw comics.",
      "我想加入美術社，因為我很喜歡畫漫畫。",
      "What would you like to make first?",
      "When are you free to practice?"
    ],
    "quiz": [
      "Choose the sentence that explains why Tina cannot come.",
      [
        "Tina can’t comes because she has a test.",
        "Tina can come, but she has a test.",
        "Tina can’t come because she has a test.",
        "Tina can’t to come because she has a test."
      ],
      2,
      "",
      "can’t 後面用原形 come。because 交代無法出席的原因。"
    ],
    "reward": "社長拿出一張手繪入場券。把它對準窗戶，字母就藏在透光的地方。",
    "pos": [
      17,
      24
    ],
    "fork": [
      "想選美術社",
      "想選運動社"
    ],
    "edit": [
      "Jay can draws a picture.",
      2,
      "draw",
      "can 已經是助動詞，看看後面的動詞。"
    ]
  }
];
