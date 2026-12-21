// Read each row as one scene, four prompts, and an independent listening/ordering activity.
function chapter(title,rule,trap,line,rows){
  const examples=rows.map(([voice,prompt,...answers])=>({voice,prompt,answers}));
  const pieces=line.split('|');
  const order=line?{pieces,voice:pieces.join(' '),prompt:'排好字卡，幫吉米果說出這句話。'}:{
    pieces:[2,0,1].map(i=>rows[i][2]),voice:[2,0,1].map(i=>rows[i][0]).join(' '),
    prompt:'照聽到的順序點三張圖卡。'};
  return {title,rule,trap,examples,order};
}
function pick(title,rule,trap,prompt,items,line=''){
  return chapter(title,rule,trap,line,items.map(([voice,label],i)=>
    [voice,prompt,label,items[(i+1)%4][1],items[(i+2)%4][1]]));
}
export const englishUnits=[
  // Year 1. Optional listening and pictures, no spelling test.
  pick('見面與道別','Hello 用來打招呼，Goodbye 用來道別。','見面和離開時都只要說 Goodbye。','吉米果在做什麼？',[
    ['Hello!','👋 打招呼'],['Goodbye!','🚪 說再見'],['Good morning!','🌞 道早安'],['Good night!','🌙 道晚安']]),
  pick('聽顏色','red 像草莓，blue 像藍莓，yellow 像香蕉，green 像樹葉。','red 是藍色，blue 是紅色，yellow 是綠色。','阿橘想找哪一顆氣球？',[
    ['Red.','🔴 紅色'],['Blue.','🔵 藍色'],['Yellow.','🟡 黃色'],['Green.','🟢 綠色']]),
  pick('找文具','book 可以讀，pencil 可以寫，bag 裝東西，ruler 量長度。','book 可以寫，pencil 裝書，ruler 用來擦字。','書包裡要拿出什麼？',[
    ['A book.','📘 書'],['A pencil.','✏️ 鉛筆'],['A bag.','🎒 書包'],['A ruler.','📏 直尺']]),
  pick('數到五','從 one 開始數，接著是 two、three、four、five。','數數先說 two，再說 one、three、five、four。','小安聽到幾聲鈴響？',[
    ['Two.','🔔🔔 兩聲'],['Three.','🔔🔔🔔 三聲'],['Four.','🔔 × 4 四聲'],['Five.','🔔 × 5 五聲']]),
  pick('小動物','cat 喵喵叫，dog 汪汪叫，rabbit 耳朵長，bird 有翅膀。','cat 會飛，dog 喵喵叫，rabbit 有翅膀。','哪位小客人來了？',[
    ['A cat.','🐱 貓'],['A dog.','🐶 狗'],['A rabbit.','🐰 兔子'],['A bird.','🐦 小鳥']]),
  pick('身體與動作','head 是頭，nose 是鼻子，hands 是手，feet 是腳。','head 是手，nose 是腳，hands 是鼻子。','跟著阿橘做動作，要碰哪裡？',[
    ['Touch your head.','🧑 頭'],['Touch your nose.','👃 鼻子'],['Touch your hands.','👐 手'],['Touch your feet.','🦶 腳']]),
  pick('點心水果','apple 是蘋果，banana 是香蕉，orange 是橘子，grapes 是葡萄。','apple 是葡萄，banana 是橘子，orange 是香蕉。','野餐籃裡還少了什麼？',[
    ['An apple.','🍎 蘋果'],['A banana.','🍌 香蕉'],['An orange.','🍊 橘子'],['Grapes.','🍇 葡萄']]),
  pick('請和謝謝','請求時說 please，收到幫忙說 thank you，道歉說 sorry。','收到禮物要說 sorry，道歉才要說 thank you。','這句話適合哪個時候？',[
    ['Thank you!','🎁 收到禮物道謝'],['I am sorry.','🙇 撞到人道歉'],['Water, please.','💧 請人拿水'],["You're welcome!",'😊 回答不客氣']]),
  // Year 2
  pick('我的名字','I 是自己，you 是對方。聽到 name 時，留意誰在介紹。','your name 是我的名字，my name 是你的名字。','哪一張名牌是說話的人？',[
    ["I'm Mia.",'🐱 Mia'],['My name is Ben.','🐻 Ben'],["I'm Amy.",'🐇 Amy'],['My name is Leo.','🦁 Leo']]),
  pick('喜歡的動物','like 後面是喜歡的東西，cats 是貓，dogs 是狗。','聽到 like 就表示討厭後面的動物。','誰是遊行中最喜歡的動物？',[
    ['I like cats.','🐱 貓'],['I like dogs.','🐶 狗'],['I like rabbits.','🐰 兔子'],['I like ducks.','🦆 鴨子']]),
  pick('我會做的動作','can 後面說會做的動作。jump 是跳，run 是跑，swim 是游泳。','can 後面說的是不會做的事。','吉米果要表演哪個動作？',[
    ['I can jump.','🐰 跳'],['I can run.','🏃 跑步'],['I can swim.','🏊 游泳'],['I can dance.','💃 跳舞']]),
  pick('一起玩','Let’s 是邀請大家一起做。draw 是畫畫，sing 是唱歌。','Let’s 是請朋友離開的意思。','小安想邀你一起做什麼？',[
    ["Let's draw!",'🎨 畫畫'],["Let's sing!",'🎤 唱歌'],["Let's dance!",'💃 跳舞'],["Let's read!",'📖 看書']]),
  pick('飲料','water 是水，milk 是牛奶，juice 是果汁，tea 是茶。','water 是牛奶，milk 是果汁，juice 是茶。','把客人要的飲料端上桌。',[
    ['Water, please.','💧 水'],['Milk, please.','🥛 牛奶'],['Juice, please.','🧃 果汁'],['Tea, please.','🍵 茶']]),
  pick('想要的點心','I want 後面是想要的點心。cake 是蛋糕，cookie 是餅乾。','I want 是我吃完了，後面是不要的點心。','客人點了什麼？',[
    ['I want a cake.','🍰 蛋糕'],['I want a cookie.','🍪 餅乾'],['I want a donut.','🍩 甜甜圈'],['I want an egg.','🥚 雞蛋']]),
  pick('聽指令拿物品','Bring me 是請人拿來，聽清楚後面的物品名稱。','Bring me 是請你把後面的物品藏起來。','小店缺了什麼？幫忙拿來。',[
    ['Bring me a cup.','☕ 杯子'],['Bring me a spoon.','🥄 湯匙'],['Bring me a fork.','🍴 叉子'],['Bring me a plate.','🍽️ 盤子']]),
  pick('邀朋友合作','together 是一起，clean 是清理，cook 是煮東西。','together 表示只有自己做。','兩個人接下來一起做什麼？',[
    ["Let's clean together.",'🧹 打掃'],["Let's cook together.",'🍳 做菜'],["Let's eat together.",'🍴 吃飯'],["Let's play together.",'🧸 玩遊戲']]),
  // Year 3. Letter sounds, classroom English, and simple orders.
  pick('字母大小寫與發音','同一個字母有兩種樣子，像 B 和 b，P 和 p。','小寫字母只要倒過來就會變成大寫。','選出這個單字開頭的小寫字母。',[
    ['Book.','b'],['Pen.','p'],['Cat.','c'],['Dog.','d']],'A|B|C|D'),
  pick('自我介紹','I am 表示我是，my name is 後面接自己的名字。','My name is 後面總是說別人的名字。','哪張名牌符合自我介紹？',[
    ['My name is Mia.','Mia'],["I'm Ben.",'Ben'],['I am Leo.','Leo'],['My name is Amy.','Amy']],'My|name|is|Mia.'),
  pick('教室用語','open 和 close 是相反的動作，stand up 是站起來。','open 和 close 都是打開的意思。','老師請大家怎麼做？',[
    ['Open your book.','打開書'],['Close your book.','把書合起來'],['Stand up, please.','站起來'],['Sit down, please.','坐下來']],'Open|your|book,|please.'),
  pick('數量與文具','先聽幾個，再聽物品，pencil 是鉛筆，pen 是原子筆。','只要聽 pen 就可以，數量不影響選擇。','訂單上要放什麼？',[
    ['Two pencils.','兩支鉛筆'],['Three pens.','三支原子筆'],['One book.','一本書'],['Four bags.','四個書包']],'I|have|two|pencils.'),
  pick('短母音拼讀','cat、hat 中間的 a 同音，pen、ten 中間的 e 同音。','只要開頭字母一樣，母音就一定相同。','哪個字和你聽到的字押韻？',[
    ['Cat.','hat'],['Pen.','ten'],['Pig.','big'],['Sun.','run']],'A|big|pig|can|run.'),
  pick('顏色與物品','顏色放在物品前，像 a blue bag 是一個藍色書包。','英文說顏色一定放在物品後面。','挑出正確的道具。',[
    ['A red bag.','紅色書包'],['A blue pen.','藍色筆'],['A yellow hat.','黃色帽子'],['A green book.','綠色書']],'It|is|a|yellow|hat.'),
  pick('數量與點餐','數量和後面的品項是一組，超過一個的 cake 要加 s。','不管數量是多少，cake 都只寫單數。','選對蛋糕店訂單。',[
    ['Two cakes, please.','蛋糕兩個'],['One cookie, please.','餅乾一片'],['Three donuts, please.','甜甜圈三個'],['Four apples, please.','蘋果四個']],'Two|cakes|and|one|apple,|please.'),
  chapter('日常問候與喜好','Do you like 在問喜好，可用 Yes, I do. 或 No, I don’t. 回應。','遇到 Do you like 一定用 I am 回答。','Do|you|like|apples?',[
    ['How are you?','朋友問候你，你覺得很棒。','I am great.','Three apples.','Good night.'],
    ['Do you like milk?','你喜歡牛奶。','Yes, I do.','No, I don’t.','I am Ben.'],
    ['Do you like tea?','你不喜歡茶。','No, I don’t.','Yes, I do.','No, I am.'],
    ['Do you like cakes?','你喜歡蛋糕。','Yes, I do.','Yes, I am.','No, I don’t.']]),
  // Year 4
  pick('拼讀與常用字','相同結尾常可一起讀，像 light、night 都有 ight。','只要第一個字母相同，就一定押韻。','魔術師需要押韻的字。選出跟這個字押韻的夥伴。',[
    ['Light.','night'],['Cake.','lake'],['Tree.','bee'],['Boat.','coat']],'I|see|a|bee.'),
  pick('人物與物品','his 指他的，her 指她的，my 指我的，your 指你的。','his 和 her 要看物品的顏色來選。','這件物品是誰的？',[
    ['This is his hat.','他的'],['This is her key.','她的'],['This is my bag.','我的'],['This is your book.','你的']],'This|is|her|key.'),
  pick('地點與位置詞','in 在裡面，on 在表面，under 在下方，next to 在旁邊。','under 和 on 都表示在上面。','星星躲在哪裡？',[
    ['It is under the chair.','椅子下方'],['It is on the desk.','桌面上'],['It is in the box.','箱子裡'],['It is next to the door.','門旁']],'The|hat|is|under|the|chair.'),
  pick('日常作息','get up 起床，go to bed 上床睡覺，go home 表示回家。','go to bed 和 get up 都是起床。','阿橘這時要做什麼？',[
    ['I get up at six.','起床'],['I eat lunch at twelve.','吃午餐'],['I go home at four.','回家'],['I go to bed at nine.','睡覺']],'I|get|up|at|six.'),
  pick('時間與鐘點','時刻先讀小時再讀分鐘，thirty 是三十，fifteen 是十五。','seven thirty 是三點零七分。','表演幾點開始？',[
    ['At seven thirty.','7:30'],['At eight fifteen.','8:15'],["At nine o'clock.",'9:00'],['At ten forty.','10:40']],'The|show|starts|at|seven.'),
  pick('問路和方向','left 是左，right 是右，straight 是直走，turn around 是轉身。','turn left 表示右轉，turn right 表示左轉。','幫魔術師選出該走的方向。',[
    ['Turn left at the tree.','向左轉'],['Turn right at the door.','向右轉'],['Go straight.','往前直走'],['Turn around.','轉身向後']],'Turn|left|at|the|door.'),
  chapter('動作與能力','can 表示會，cannot 或 can’t 表示不會。','can 和 can’t 都表示會。','I|can|sing|and|dance.',[
    ['I can dance.','這個人有什麼本領？','跳舞','畫畫','唱歌'],
    ['I can draw, but I cannot sing.','哪件事他不會？','唱歌','畫畫','兩件都不會'],
    ['Can you swim? Yes, I can.','可以參加哪一隊？','游泳隊','籃球隊','樂隊'],
    ['She can sing, but she cannot dance.','她能負責什麼？','唱歌','跳舞','兩者都會']]),
  pick('先後順序','First 說第一件事，then 帶出接下來的動作。','聽到 then 後面的動作要最先做。','表演開始，第一個動作是什麼？',[
    ['First, clap. Then, dance.','拍手'],['First, dance. Then, sing.','跳舞'],['First, sing. Then, jump.','唱歌'],['First, jump. Then, clap.','跳起來']],'First,|open|the|box.'),
  // Year 5
  pick('星期與科目','on 接星期，at 接幾點。問星期要找 Monday 等日期詞。','一看到 at 就知道接下來是星期幾。','我要把這堂課貼在星期幾？',[
    ['We have art on Monday.','星期一'],['Math is on Tuesday.','星期二'],['Music is on Thursday.','星期四'],['We have English on Friday.','星期五']],'We|have|art|on|Monday.'),
  chapter('讀節目時間','before 是在之前，after 是在之後。看清楚要找的是哪一場。','after 表示在前，before 表示在後。','Music|starts|after|the|show.',[
    ['Art is at two. Music is at three.','What starts at three?','Music','Art','Dance'],
    ['Dance is at nine. Magic is at ten.','What comes before magic?','Dance','Magic','Music'],
    ['Music comes after art. Art is the first show.','哪一場先開始？','Art','Music','兩場同時'],
    ['Magic is at two. Dance is at three. Music is at four.','What comes after dance?','Music','Magic','Dance']]),
  pick('場地與問路','聽到 next to，找相鄰的地方。across from 表示在對面。','next to 表示在遠處，across from 表示緊鄰。','找到主持人的位置。',[
    ['I am next to the library.','圖書館旁'],['I am across from the library.','圖書館對面'],['I am next to the gym.','體育館旁'],['I am across from the gym.','體育館對面']],'Where|is|the|music|room?'),
  chapter('聽懂短對話','問句提出猜測，回答裡的 No 會否定它，要繼續聽更正的內容。','問句第一個提到的消息一定正確。','Is|the|show|at|three?',[
    ['Is the show at two? No, it starts at three.','幾點要上台？','三點','兩點','五點'],
    ['Are we in Room Five? No, we are in Room Nine.','要去哪一間教室？','九號','五號','四號'],
    ['Is art class on Monday? No, it is on Friday.','哪一天上美術課？','星期五','星期一','星期三'],
    ['Is Amy the host? No, Mia is.','誰是主持人？','Mia','Amy','Ben']]),
  pick('天氣與穿著','先找天氣的線索，rainy 下雨，cold 寒冷，sunny 晴朗。','只要看到 sunny 就應該穿雨衣。','依照廣播，該帶哪樣東西？',[
    ['It is rainy today. Bring an umbrella.','雨傘'],['It is cold. Put on a coat.','外套'],['It is sunny. Wear your hat.','帽子'],['It is hot. Wear a T-shirt.','短袖上衣']],'Bring|your|umbrella|today.'),
  chapter('商店與價錢','How much 問價錢，How many 問數量。不要把買幾個當成幾元。','How much 在問數量，How many 在問幾元。','How|much|is|the|ticket?',[
    ['Two tickets are eighty dollars in total.','一共要付多少錢？','80 元','2 元','40 元'],
    ['One cup is twenty dollars. I want three cups.','How many cups do I want?','3','20','1'],
    ['One bag costs fifty dollars.','要問這個包包多少錢，怎麼問？','How much is it?','How many bags?','Where is it?'],
    ['I bought four pens for sixty dollars in total.','How much did I pay?','60 元','4 元','15 元']]),
  chapter('活動更動通知','now 找新安排，not 排除舊消息，still 表示維持原樣。','看到 not 後面的時間，就當成新的時間。','The|show|is|now|on|Friday.',[
    ['Our show is now on Friday, not Thursday.','哪一天要來？','星期五','星期四','星期六'],
    ['Meet at the gate, not in the gym.','新集合點在哪？','大門口','體育館','教室'],
    ['The game is now on Tuesday. The time is still two.','選正確公告。','Tuesday at two','Thursday at two','Tuesday at four'],
    ['Art is now at nine, not ten. The room is still Room Five.','在哪裡、幾點？','九點，五號教室','十點，五號教室','五點，九號教室']]),
  chapter('拼寫、大小寫與標點','句首、人名和星期首字母要大寫，問句結尾用問號。','所有單字都用小寫，問句也用句號。','Can|Ben|come|on|Friday?',[
    ['See you on Friday.','哪個拼法正確？','Friday','friday','Fryday'],
    ['Is this your bag?','句末要放什麼？','問號 ?','句號 .','逗號 ,'],
    ['Mia likes music.','選出正確寫法。','Mia likes music.','mia likes music.','Mia likes Music'],
    ['Can I help you?','哪個問句寫對了？','Can I help you?','Can i help you.','can I help you?']]),
  // Year 6
  chapter('描述同伴','代名詞要接回故事裡的人。he 指男生，she 指女生，they 可以指兩人。','看到代名詞就一律挑最後出現的名字。','My|friend|has|short|hair.',[
    ['Mia is my sister. She likes art.','Who likes art?','Mia','Ben','外婆'],
    ['My brother Leo has a red bag. He likes soccer.','Who has the bag?','Leo','Amy','The teacher'],
    ['Amy and her brother Ben are here. She has the tickets.','誰拿著票？','Amy','Ben','兩人都拿著'],
    ['Mia and Leo are friends. They both play tennis.','Who plays tennis?','Mia and Leo','Only Mia','Only Leo']]),
  chapter('校園標示與路線','先讀動作再找地標，past 是經過，at 指動作發生的位置。','看到第一個地標就停下，後面的句子不用讀。','Turn|right|at|the|library.',[
    ['Walk past the gym. Stop at the gate.','在哪裡停下？','Gate','Gym','Library'],
    ['Go past the art room and turn left at the stairs.','哪裡左轉？','樓梯口','美術教室','大門口'],
    ['Walk past the gate. Turn right at the library.','在哪裡右轉？','圖書館','大門口','體育館'],
    ['Walk past the stairs and stop at the music room.','在哪裡等新生？','音樂教室','樓梯口','美術教室']]),
  chapter('短文主旨與線索','先找角色遇到的問題，再看行動解決了什麼。because 後面常有原因。','文中第一個物品就是全文主旨。','We|help|new|students|at|school.',[
    ['Ben lost his map. Mia walked with him to class. Ben smiled.','這段小故事主要在說什麼？','幫同學找到教室','買一張新地圖','上美術課'],
    ['It was dark. Leo used a light because he could not see the path.','Why did Leo use a light?','看不清小路','燈泡壞了','想睡覺'],
    ['Mia ran because the new boy was at the wrong gate. She took him to class.','Mia 為何跑過去？','新生走錯門','快下課了','找不到她的鑰匙'],
    ['It began to rain. Amy shared her umbrella with a new student. They walked home together.','哪個標題最合適？','Sharing on a Rainy Day','A Sunny Game','Buying a New Bag']]),
  chapter('比對兩則訊息','same 保留原來的條件，but 後常接改變的條件。時間、地點要分開核對。','只要有新訊息，原本的時間、地點都作廢。','Same|place,|but|at|eleven.',[
    ['Meet at the gate at nine. New note. Meet by the library at the same time.','幾點集合？','九點','十點','沒有說時間'],
    ['See you at the park at ten. Same place, but at eleven.','集合點是哪裡？','公園','圖書館','大門口'],
    ['Meet in the gym at three. New note. Same time, but meet in the art room.','怎麼提醒同伴？','三點去美術教室','三點去體育館','四點去美術教室'],
    ['Meet at the gate at nine. New note. Same place, but one hour later.','新安排是什麼？','十點去門口','九點去門口','十點去教室']]),
  chapter('邀請與回覆','先看能不能去，再回覆邀請。can’t 表示無法參加，可以補上理由。','只要出現 love 就一定表示能去。','Can|you|come|to|the|party?',[
    ['Can you join us? Yes, I can.','這個人會來嗎？','會','不會','沒收到邀請'],
    ['Can you come on Saturday? Sorry, I have a game.','不能來的理由？','有比賽','要上課','要搬家'],
    ['I would love to come, but I have to help my dad.','這個人想表達什麼？','想去但無法參加','一定會到','要帶爸爸來'],
    ['Can you come to the show? I am sorry, I cannot. I have a piano lesson.','不能來的理由是什麼？','要上鋼琴課','要表演','要去比賽']]),
  chapter('天候備案','If 後面是條件，要看實際情況符合哪個條件。','遇到兩個 if，一律照最後一句做。','If|it|rains,|meet|in|the|gym.',[
    ['If it rains, meet in the gym. If it is sunny, meet under the tree. It is raining.','Where should we meet?','In the gym','Under the tree','At the gate'],
    ['If it is cold, wear a coat. If it is hot, wear a T-shirt. It is hot.','該穿什麼？','短袖上衣','外套','雨衣'],
    ['If it rains, stay inside. If it is sunny, play outside. It is raining now.','依照廣播該怎麼做？','留在室內','出去玩','跑回家'],
    ['If it is sunny, meet by the tree. If it rains, meet in the gym. The sun is out.','哪裡見？','By the tree','In the gym','In the library']]),
  chapter('迎新留言','寫留言要讀清楚對象、要帶的東西和時間。Don’t forget 是提醒要記得。','Don’t forget 是叫對方不要帶那件東西。','Please|bring|your|map|tomorrow.',[
    ['Dear Leo, please bring your map tomorrow. From Amy.','誰要帶地圖？','Leo','Amy','兩個人'],
    ['Hi Amy, remember to bring a pen on Friday.','要帶什麼？','A pen','A book','A map'],
    ["Dear Mia, don't forget your red balloon. Meet us at the gate.",'哪一則回覆最合適？','I will bring my red balloon.','I will leave it at home.','I will bring a blue one.'],
    ["Ben, don't forget your ticket. See you at six.",'該提醒 Ben 什麼？','記得帶票','不用帶票','六點買票']]),
  chapter('校園導覽與角色扮演','Where 問地點，When 問時間，Who 問人。先聽問句再回答。','只要聽見 library 就一定要回答圖書館的位置。','Welcome|to|our|school!',[
    ['Excuse me. Where is the library?','你是小導遊，怎麼回？','Next to the gym.','At nine.','Mia is.'],
    ['When does the library open?','要回答什麼？','At eight.','On the second floor.','My teacher.'],
    ['Who can show us the library?','幫新生找到嚮導。','Leo can.','At two.','On the left.'],
    ['Where can we get a map?','你怎麼回答？','At the front desk.','At ten.','My brother can.']])
];
