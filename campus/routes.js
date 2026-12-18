'use strict';
const storyPaths = [
  [
    {
      "label": "查名牌",
      "action": "Check the name tag.",
      "speaker": "Leo",
      "line": "That label has my name on it, but it can come off. My bag has a green pocket. Does this one have one, too?",
      "question": "What should you check before giving Leo the bag?",
      "options": [
        "The name on the label.",
        "The color of the pocket.",
        "The color of his shirt."
      ],
      "answer": 1,
      "hint": "but 後面藏著疑點。名牌撕得下來，哪個特徵比較可靠？",
      "find": "名牌一角翹了起來，下面竟然還有一層舊貼紙。Leo 請你幫忙找有綠色口袋的包。",
      "proof": [
        3,
        "哪一段解釋名牌為什麼可能貼錯包？"
      ],
      "note": [
        "回覆 Leo，說明你要找什麼特徵，以及為什麼不能只看名字。",
        "口袋特徵和名牌的問題",
        "I will look for a bag with a green pocket. The name label can come off.",
        "green|pocket",
        "label|sticker|name"
      ],
      "end": "Leo 拿回了綠口袋背包。他把那張貼歪的名牌改成失物招領站的第一張「請確認特徵」提醒卡。",
      "hook": [
        "Leo 把舊名牌翻過來，背面竟然印著一小格課表。",
        "Why are there two classes at nine?"
      ]
    },
    {
      "label": "追紅星",
      "action": "Ask Mia about the star.",
      "speaker": "Mia",
      "line": "My brother draws a red star inside the front pocket of every bag I own. Where did you find this star?",
      "question": "You saw it when you opened the front pocket. What do you tell Mia?",
      "options": [
        "Your brother drew it.",
        "I found it at noon.",
        "It was inside the front pocket."
      ],
      "answer": 2,
      "hint": "Where 問地點。想想哪一句說出了星星的位置。",
      "find": "Mia 傳來弟弟的草圖。每顆星星的右邊都拖著一條長長的尾巴，像一顆流星。",
      "proof": [
        2,
        "哪一段說明紅星跟 Mia 的關係？"
      ],
      "end": "Mia 一眼認出了弟弟畫的流星。她送你一張同款貼紙，還答應替偵探社畫社徽。",
      "hook": [
        "Mia 的流星貼紙上沾了一點藍墨水，和教室裡剛改過的課表一模一樣。",
        "Who changed the time on Tuesday?"
      ]
    }
  ],
  [
    {
      "label": "核對課表",
      "action": "Check the new schedule.",
      "speaker": "Ms. Wu",
      "line": "Keep your old schedule for next week. Only this Tuesday is different. English and science are switching places.",
      "question": "When do you need the new schedule?",
      "options": [
        "Just this Tuesday.",
        "Every Tuesday from now on.",
        "Only next Tuesday."
      ],
      "answer": 0,
      "hint": "注意 only 和 this。老師要你下週用哪張課表？",
      "find": "你把兩張課表疊在窗上，只有星期二那一欄對不上。班上還有人在看舊版！",
      "proof": [
        0,
        "哪一段同時列出調課日期和兩堂課的新時間？"
      ],
      "end": "你圈出的兩格新時間被貼上班級公告欄。隔壁班也借走這張課表，終於沒人再跑錯教室。",
      "hook": [
        "課表空白處浮出一行細字，還畫著半張地圖。",
        "Look for the missing piece upstairs."
      ]
    },
    {
      "label": "跟著器材箱",
      "action": "Walk with Ken.",
      "speaker": "Ken",
      "line": "I have to stay until English ends. The walk takes five minutes. If I leave at nine fifty, can I be there before ten?",
      "question": "What time can Ken reach the lab?",
      "options": [
        "At nine forty-five.",
        "At nine fifty-five.",
        "At ten fifteen."
      ],
      "answer": 1,
      "hint": "從 nine fifty 往後算五分鐘，還來得及嗎？",
      "find": "你沿著地上的輪印走到實驗室。推車只能進一趟，得先告訴老師幾點來開門。",
      "proof": [
        1,
        "哪一段說明 Ken 何時才能離開，路上又要走多久？"
      ],
      "note": [
        "你是 Ken。傳訊息給實驗室老師，說明何時出發、路程多久和預計抵達時間。",
        "出發與抵達時間、步行時間",
        "I can leave at nine fifty. It takes five minutes, so I can get there at nine fifty-five.",
        "nine|9",
        "five|5|55|minutes"
      ],
      "end": "Ken 把最後一箱送上實驗桌。你們把五分鐘的路線畫成小地圖，下次值日生就能跟著走。",
      "hook": [
        "Ken 折好推車路線圖，地上卻還有另一串輪印。",
        "Which boxes went to the library?"
      ]
    }
  ],
  [
    {
      "label": "拼回舊地圖",
      "action": "Put the map back together.",
      "speaker": "Ms. Lin",
      "line": "The yellow area is on the left, and the green area is on the right. Only the blue area touches both of them.",
      "question": "Which words belong in the missing part of the map?",
      "options": [
        "Green is between yellow and blue.",
        "Yellow is next to green.",
        "Blue is between yellow and green."
      ],
      "answer": 2,
      "hint": "touches both 表示左右兩邊都相鄰。試著畫出三格。",
      "find": "你把藍色碎片補上，角落浮出一個小月亮。地圖上有個人用鉛筆寫了「下午再來」。",
      "proof": [
        0,
        "哪一段能確定藍區左右各是哪一區？"
      ],
      "note": [
        "地圖又掉了一角。寫兩句英文告訴朋友藍區在哪裡，說明它在什麼顏色的兩區之間。",
        "藍區和兩側的顏色",
        "Go to the blue area. It is between the yellow area and the green one.",
        "blue",
        "between|left|right"
      ],
      "end": "館員把你補好的地圖放回門口。迎著窗光看，原來三種顏色連起來正是一彎月亮。",
      "hook": [
        "地圖背面有個球場記號，旁邊畫著三件藍球衣。",
        "Which player is missing?"
      ]
    },
    {
      "label": "問搬書的人",
      "action": "Follow the moving boxes.",
      "speaker": "Bo",
      "line": "A shelf is broken, so I moved two boxes after lunch. I left them right next to the yellow area, not inside it.",
      "question": "Why did Bo move the boxes?",
      "options": [
        "A shelf needs repairs.",
        "He wants to read the new magazines.",
        "The yellow area is too far away."
      ],
      "answer": 0,
      "hint": "so 連起原因和結果。搬箱子的原因出現在它前面。",
      "find": "搬書車上還留著一張便條，寫著「先開月亮那箱」。但兩個箱子都搬離原位了。",
      "proof": [
        3,
        "哪一段說明兩箱漫畫下午搬到哪裡？"
      ],
      "end": "Bo 在空箱底發現一張舊借書卡。還書日期竟然是今天，剛好是學長姐十年前約定的日子。",
      "hook": [
        "借書卡上最後一個名字是 Sam，館員指了指窗外。",
        "Can you find him near the gym?"
      ]
    }
  ],
  [
    {
      "label": "看單車紀錄",
      "action": "Check the bike log.",
      "speaker": "Coach Lee",
      "line": "Sam usually rides here, but his bike is still at home today. Look for someone who is waiting for a friend.",
      "question": "Which clue helps you find Sam today?",
      "options": [
        "He rides here every Friday.",
        "He is waiting for someone.",
        "He is riding home now."
      ],
      "answer": 1,
      "hint": "usually 描述習慣，today 才是現在要找的人。",
      "find": "Sam 的停車格空著。車棚旁留下一本漫畫的書套，封面上有籃球隊的簽名。",
      "proof": [
        1,
        "哪一段能解釋為什麼今天不能靠單車認出 Sam？"
      ],
      "end": "Sam 把致勝球送給你們保管。你在球上寫下今天的日期，旁邊畫了一輛留在家裡的單車。",
      "hook": [
        "球滾到活動中心前，撞倒一支指錯方向的箭頭。",
        "Which door should the actors use?"
      ]
    },
    {
      "label": "請隊友認人",
      "action": "Ask a teammate for help.",
      "speaker": "Ivy",
      "line": "I can see three blue shirts. One boy is carrying a guitar, and another is on a bike. Only the boy under the tree is reading.",
      "question": "Who should you call if Sam is reading a comic?",
      "options": [
        "The boy on the bike.",
        "The boy with the guitar.",
        "The boy sitting under the tree."
      ],
      "answer": 2,
      "hint": "注意 only。誰手上拿的是可以讀的東西？",
      "find": "樹下的男生抬頭看了你一眼，漫畫書裡掉出一張摺成飛機的戰術圖。",
      "proof": [
        3,
        "哪一段指出唯一手上有書的男生在哪裡？"
      ],
      "note": [
        "寫給 Ivy，描述你找到的男生在哪裡、在做什麼，再請她叫教練。",
        "樹下的位置和正在讀書的動作",
        "The boy under the tree is reading a comic. Please call the coach.",
        "tree|under",
        "read|reading|comic"
      ],
      "end": "Ivy 把摺好的戰術圖交給教練。比賽最後一秒，全隊照著圖傳球，換來了 Sam 那記漂亮的投籃。",
      "hook": [
        "戰術圖背面夾著 Nina 的通行證，開演時間被劃掉了。",
        "How much time do we have left?"
      ]
    }
  ],
  [
    {
      "label": "看入口告示",
      "action": "Read the signs at the doors.",
      "speaker": "Mr. Chen",
      "line": "The front door is for the audience. A truck is blocking the back door. Actors can only use the side door today.",
      "question": "An actor has a pass. Which way should she go?",
      "options": [
        "Through the side door.",
        "Through the front door.",
        "Through the back door."
      ],
      "answer": 0,
      "hint": "audience 是觀眾，blocking 表示擋住。演員還有哪個入口？",
      "find": "你發現一支指向後門的舊箭頭。有人已經跟著它走了，得趕快改好指標！",
      "proof": [
        1,
        "哪一段說明正門和後門各自不能用的原因？"
      ],
      "end": "你把舊箭頭翻過來指向側門。最後一位演員順著指標跑進來，手裡正好拿著開場要用的道具。",
      "hook": [
        "翻過箭頭，兩張社團海報從夾層滑了出來。",
        "Can Jay stay until the end?"
      ]
    },
    {
      "label": "陪 Nina 倒數",
      "action": "Plan the walk with Nina.",
      "speaker": "Nina",
      "line": "Rehearsal starts at two twenty. I need to arrive ten minutes early, and the walk takes five minutes. When should I leave?",
      "question": "What is the latest time Nina can leave?",
      "options": [
        "At two ten.",
        "At two fifteen.",
        "At two oh five."
      ],
      "answer": 2,
      "hint": "先倒推十分鐘找集合時間，再扣掉五分鐘的路程。",
      "find": "Nina 把所有通行證交給你清點，最後一張背面印著一排音符。門口的鐘已經開始倒數。",
      "proof": [
        0,
        "哪一段規定了集合和開始時間之間的間隔？"
      ],
      "note": [
        "幫 Nina 寫兩句提醒，寫出最晚出發時間、要帶的東西和到達時間。",
        "兩個時間與通行證",
        "Leave at two oh five with the passes. Get there by two ten.",
        "two|2",
        "pass|passes"
      ],
      "end": "你和 Nina 及時把通行證送到。她哼起背面的音符，原來這就是第一幕的旋律。",
      "hook": [
        "開場音樂的最後三個音，竟和校車發車的鈴聲一樣。",
        "Will Jay catch the last bus?"
      ]
    }
  ],
  [
    {
      "label": "比對社團海報",
      "action": "Compare the club posters.",
      "speaker": "Ms. Wang",
      "line": "The comic group ends at four thirty. The poster group ends ten minutes later. You have to stay until the end.",
      "question": "What is the earliest time you can leave the poster group?",
      "options": [
        "At four twenty.",
        "At four forty.",
        "At four thirty."
      ],
      "answer": 1,
      "hint": "ten minutes later 要從漫畫組的結束時間往後算。",
      "find": "你在兩張海報的接縫找到一格沒畫完的漫畫。缺的那格，得由趕得上校車的人來畫。",
      "proof": [
        1,
        "哪一段能比對兩個社團實際的結束時間？"
      ],
      "note": [
        "回信給漫畫組社長，寫出你想參加哪組，並確認教室和結束時間。",
        "漫畫組、教室和時間",
        "I want to join the comic group. Is it in Room 302 until four thirty?",
        "comic",
        "302|room"
      ],
      "end": "Jay 替你補上漫畫的最後一格。畫裡是六個地點和一只膠囊，旁邊還留了一小格給未來的你。"
    },
    {
      "label": "找校車司機",
      "action": "Talk to the bus driver.",
      "speaker": "Mr. Wu",
      "line": "The last bus leaves at four forty-five. It takes ten minutes to walk here from either club. I cannot wait for late students.",
      "question": "To be at the stop by four forty-five, when must you start walking at the latest?",
      "options": [
        "At four thirty-five.",
        "At four forty.",
        "At four fifty-five."
      ],
      "answer": 0,
      "hint": "by 表示最遲在那個時間。從發車時間倒推步行需要的十分鐘。",
      "find": "司機給了你一張舊車票。背面寫著「最後一班車，不等人」，車窗的形狀和入場券一樣。",
      "proof": [
        2,
        "哪一段提供了步行時間和末班車資訊？"
      ],
      "end": "Jay 趕上校車，把舊車票貼在窗上。夕陽穿過小小的車窗，在座椅上投出一個和入場券相同的字母。"
    }
  ]
];
