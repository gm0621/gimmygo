// Two listening situations per topic. Each target has a spoken form and
// a child-facing answer. A question always carries its own hint and recording.
export const listeningPool={};
function add(id,voice,prompt,answers,tip,keyword){
  const list=listeningPool[id]??=[];
  list.push({voice,prompt,answers,tip,keyword,clip:`extra-${id}-${list.length}`});
}
function letters(id,words){
  const names=words.split(' ');
  const caps=[...new Set(names.map(w=>w[0].toUpperCase()))];
  for(const [i,w] of names.entries()){
    const cap=w[0].toUpperCase();
    const answers=[cap,...caps.filter(v=>v!==cap)].slice(0,3);
    add(id,w+'.',i%2?'幫單字選出開頭的小寫字母。':'哪個大寫字母是單字的開頭？',
      answers.map(v=>i%2?v.toLowerCase():v),`聽慢速，或打開「看英文」。${w} 的第一個字母是 ${cap} ${w[0]}。`);
  }
}
letters('abc','ant bag cow arm bed car ax bus');
letters('abc2','bear cap airplane bell corn alligator banana crab');
letters('def','duck ear fan doll elephant fox desk eye');
letters('def2','door elbow fruit drum eagle foot deer eight');
letters('ghi','gift hand ice game horse igloo gum house');
letters('ghi2','grape hip insect gold hair inside green heart');
letters('jkm','jam key leaf milk jump king leg moon');
letters('jkm2','jeep koala lemon mango jelly kettle lamp mirror');
letters('ghj','gum hat ink jam goat hen ice juice');
letters('ghj2','garden horse island jet game home igloo jacket');
letters('klm','kite leaf moon king leg monkey kid lion');
letters('klm2','kangaroo lamp music koala lemon melon kitchen lunch');
letters('nop','nut orange pen nest octopus pink nine owl');
letters('nop2','night oven peach neck onion pizza noodle open');
letters('qrs','queen ring star quilt robot sock question rice');
letters('qrs2','quick rose sandwich quiet rope snail quiz river');
letters('tuv','ten up vase tea uniform vet turtle under');
letters('tuv2','tree uncle violin table upstairs vegetable tomato until');
letters('wxz','wolf xylophone zero window yellow zebra wind zip');
letters('wxz2','wing xylophone zipper winter yogurt zero whale yo-yo');
letters('tuw','toy up van wall ten umbrella vet wind');
letters('tuw2','tooth uncle violin winter turtle under vase whale');
letters('xyz','xylophone yo-yo zero x-ray yarn zipper yes zip');
letters('xyz2','x-ray yo-yo zip xylophone yogurt zebra young zipper');

// A slash separates what the child hears from the matching choice.
// @ is the target, # a contrast (a friend, a different day, another item).
function scenes(id,targets,first,second){
  const rows=targets.split(' ').map(entry=>entry.split('/').map(s=>s.replaceAll('_',' ')));
  for(const [i,[line,prompt,tip]] of [first,second].entries()){
    for(const j of (i?[2,0,3,1]:[0,1,2,3])){
      const [word,answer=word]=rows[j],other=rows[(j+1)%4][0];
      const fill=s=>s.replaceAll('@',word).replaceAll('#',other);
      const answers=[answer,...[1,2+i].map(offset=>{const [v,a=v]=rows[(j+offset)%4];return a})];
      add(id,fill(line),prompt,answers,fill(tip),word);
    }
  }
}
scenes('name','Sam Lily Jack Emma',
  ["Good morning! I'm @.",'新同學叫什麼名字？','聽 I’m 後面的名字。'],
  ["Hi, #! My name is @.",'誰正在介紹自己？','Hi 後面是打招呼的對象。找 My name is 後面的名字。']);
scenes('age','six/6歲 eight/8歲 nine/9歲 ten/10歲',
  ["How old are you? I'm @.",'小客人幾歲了？','How old 問年齡，聽回答中的數字。'],
  ["I'm #. My sister is @.",'妹妹幾歲？','聽清楚 my sister is 後面的歲數。']);
scenes('feel','hungry/餓了 thirsty/渴了 tired/累了 cold/覺得冷',
  ["How do you feel? I'm @.",'小朋友現在感覺如何？','聽 I’m 後面的感覺。hungry 是餓，thirsty 是渴。'],
  ["I'm not #. I'm @.",'哪個才是主角的感受？','not 是「不」，留意第二句。tired 是累，cold 是冷。']);
scenes('toy','doll/娃娃 ball/球 robot/機器人 kite/風箏',
  ["Look! I have a @.",'吉米果帶來什麼玩具？','聽 have a 後面的玩具。'],
  ["Is that a #? No, it's a @.",'猜錯了，真正的玩具是什麼？','No 排除第一個猜測，聽 it’s a 後面。']);
scenes('tools','pen/原子筆 ruler/尺 pencil/鉛筆 book/書',
  ["Can I have a @, please?",'請把哪樣東西遞過去？','Can I have 是想借用或拿到某樣東西。'],
  ["I have a #. I need a @.",'書包還缺什麼？','have 是有，need 才是還需要的東西。']);
scenes('color','red/紅色 green/綠色 pink/粉紅色 purple/紫色',
  ["What color is the kite? It's @.",'風箏是哪一色？','What color 問顏色，聽 it’s 後面。'],
  ["The ball is #. The bag is @.",'幫忙拿對顏色的袋子。','bag 才是袋子。球是 ball。']);
scenes('animal','fish/魚 cat/貓 duck/鴨子 horse/馬',
  ["Look at the @!",'剛剛看到哪種動物？','聽 look at the 後面的動物名稱。'],
  ["Is it a #? No, it's a @.",'門打開了，裡面是誰？','No 表示猜錯了，聽最後一個動物。']);
scenes('can','jump/跳躍 run/跑步 sing/唱歌 swim/游泳',
  ["Watch me! I can @.",'台上的同學會做什麼？','can 後面接會做的動作。'],
  ["I can't #, but I can @.",'他可以表演哪一項？','聽 but 之後的 I can。']);
scenes('family','mother/媽媽 father/爸爸 brother/兄弟 sister/姊妹',
  ["This is my @.",'相片裡是哪位家人？','聽 my 後面的稱呼。'],
  ["My # is here. My @ is at home.",'哪位家人現在在家裡？','at home 表示在家，聽第二句的家人。']);
scenes('job','teacher/老師 doctor/醫師 cook/廚師 nurse/護理師',
  ["What does your dad do? He's a @.",'爸爸的職業是什麼？','聽 he’s a 後面的職業。'],
  ["My dad is a #. My mom is a @.",'媽媽的職業是什麼？','先找到 mom，再聽她的工作。']);
scenes('height','tall/高個子 short/矮個子 thin/瘦瘦的 strong/強壯的',
  ["Look at Ben. He's @.",'Ben 有什麼特徵？','tall 和 short 說身高，thin 和 strong 說體型。'],
  ["Ben is #. Lily is @.",'哪個特徵屬於 Lily？','先抓住名字 Lily，再聽後面的形容詞。']);
scenes('mood','happy/開心 sad/難過 angry/生氣 scared/害怕',
  ["How are you? I feel @.",'同學現在心情如何？','聽 feel 後面的心情。'],
  ["Are you #? No, I'm @.",'聽完回答，再選心情。','No 表示猜錯了。angry 是生氣，scared 是害怕。']);
scenes('weather','sunny/晴天 rainy/雨天 cloudy/多雲 windy/風大',
  ["How's the weather? It's @ here.",'島上的天氣如何？','留意 sunny、rainy、cloudy 或 windy。'],
  ["It's # today. It will be @ tomorrow.",'出發日是明天，天氣如何？','tomorrow 是明天，找 will be 後面的預報。']);
scenes('time','six/6:00 seven/7:00 eight/8:00 ten/10:00',
  ["Hurry up! It's @ o'clock.",'現在幾點整？','o’clock 前面是小時。'],
  ["The show is at @. The bus leaves at #.",'表演幾點開始？','要聽 show 的時間。bus 是公車。']);
scenes('whosepen','Mia Ben Jack Amy',
  ["Whose pencil is this? It's @'s.",'鉛筆要還給誰？','名字後加 ’s 表示是這個人的。'],
  ["This is #'s pen. The ruler is @'s.",'誰的尺留在桌上？','找 ruler，不要跟 pen 的主人搞混。']);
scenes('position','in/裡面 on/上面 under/下面 behind/後面',
  ["The cat is @ the box.",'貓在箱子的哪裡？','in 是裡面，on 是上面，under 是下面，behind 是後面。'],
  ["My pen is # the desk. My bag is @ the desk.",'書包在桌子的哪裡？','pen 是筆，bag 才是書包。留心 bag is 的下一個字。']);
scenes('room','bedroom/臥室 bathroom/浴室 kitchen/廚房 living_room/客廳',
  ["Where is Dad? He's in the @.",'去什麼房間找爸爸？','找 in the 後面的房間。'],
  ["Mom is in the #. Dad is in the @.",'爸爸現在在哪裡？','聽 Dad 的位置，別跑到 Mom 的房間。']);
scenes('action','dancing/跳舞 reading/閱讀 singing/唱歌 drawing/畫畫',
  ["What is Sam doing? He's @.",'Sam 正在做什麼？','聽帶有 ing 的動作。'],
  ["Sam is #, but Amy is @.",'Amy 現在忙什麼？','先找到 Amy，再聽她的動作。']);
scenes('food','rice/白飯 chicken/雞肉 soup/湯 pizza/披薩',
  ["Can I have some @, please?",'客人點了哪一道？','some 後面是想要的食物。'],
  ["No # for me. I'd like some @.",'要端哪一道上桌？','留意 I’d like 後面的餐點。']);
scenes('pet','cats/貓 dogs/狗 rabbits/兔子 birds/鳥',
  ["I really like @.",'最想看哪種動物？','聽 like 後面的動物名稱。'],
  ["My sister likes #. I like @.",'主角自己喜歡什麼動物？','I 才是自己。my sister 是姊妹。']);
scenes('ownspet','rabbit/兔子 dog/狗 cat/貓 bird/鳥',
  ["Do you have a pet? Yes, I have a @.",'這位同學養什麼寵物？','聽回答中的 I have。'],
  ["My friend has a #. I have a @.",'主角家裡的寵物是什麼？','分清楚朋友的 has 和自己的 have。']);
scenes('toys','cars/玩具車 balls/球 dolls/娃娃 trains/小火車',
  ["What are these? They're @.",'手邊有哪幾個玩具？','these 指近處的幾樣東西。'],
  ["These are my #. Those are my @.",'遠處是哪組玩具？','those 指比較遠的那一組。']);
scenes('likesfood','bread/麵包 pizza/披薩 chicken/雞肉 rice/白飯',
  ["Do you like @? Yes, I do!",'同學喜歡什麼？','Yes, I do 表示喜歡剛才問的東西。'],
  ["I like @, but I don't like #.",'野餐要帶他喜歡的哪一樣？','but 前面才是他喜歡的。']);
scenes('fruit4','apples/蘋果 bananas/香蕉 oranges/柳橙 peaches/桃子',
  ["Look at these @!",'眼前這些是什麼水果？','聽 these 後面的水果。'],
  ["These are #. Those are @.",'遠處是哪一種水果？','those 是遠處的那些。']);
scenes('drink','milk/牛奶 tea/茶 orange_juice/柳橙汁 water/水',
  ["What would you like? Some @, please.",'客人想喝什麼？','聽 some 後面的飲料。'],
  ["My brother likes #, but I prefer @.",'主角更喜歡喝什麼？','prefer 表示更喜歡。']);
scenes('fruit','three/3顆 five/5顆 seven/7顆 eight/8顆',
  ["I need @ oranges and # bananas.",'購物籃要放幾顆柳橙？','找 oranges 前面的數字。'],
  ["We have # apples. Please buy @ more.",'還要再買幾顆蘋果？','have 是已經有，buy ... more 表示再買。']);
scenes('weekday','Monday/星期一 Tuesday/星期二 Friday/星期五 Sunday/星期日',
  ["What day is it? It's @.",'今天是星期幾？','聽 it’s 後面的星期。'],
  ["We swim on # and play soccer on @.",'足球練習在星期幾？','先找到 soccer，再聽 on 後面的星期。']);
scenes('class','Monday/星期一 Wednesday/星期三 Thursday/星期四 Friday/星期五',
  ["We have English on @ and art on #.",'星期幾上英文？','English 是英文，art 是美術。'],
  ["Science is on #. Music is on @.",'音樂課是哪一天？','留意 Music 的時間。']);
scenes('favorite','math/數學 English/英文 art/美術 science/自然',
  ["My favorite subject is @.",'他最喜歡哪一科？','favorite subject 是最喜歡的科目。'],
  ["I like #, but I like @ the most.",'要選最喜歡的科目。','找 the most 前面的科目。']);
scenes('go','park/公園 zoo/動物園 library/圖書館 museum/博物館',
  ["Let's go to the @ after school.",'放學後去哪裡？','go to 後面是要去的地方。'],
  ["We are leaving the # and going to the @.",'下一站是哪裡？','leaving 是離開，going to 才是前往。']);
scenes('transport','bus/公車 bike/腳踏車 train/火車 car/汽車',
  ["I go to the park by @.",'去公園搭什麼交通工具？','留心 by 後面的字。'],
  ["I come to school by #, but I go home by @.",'回家用哪一種方式？','聽 go home 後面的交通工具。']);
scenes('price','fifteen/15元 fifty/50元 thirty/30元 eighty/80元',
  ["How much is this cap? It's @ dollars.",'帽子多少錢？','聽 dollars 前的數字，留意 teen 和 ty。'],
  ["The shirt is # dollars. The bag is @ dollars.",'只買袋子要幾元？','shirt 是上衣，bag 是袋子。']);
scenes('owner','Ben Sue Max Emma',
  ["Whose coat is this? It's @'s coat.",'外套是哪位同學的？','找 coat 前面的名字。'],
  ["The blue hat is #'s. The red one is @'s.",'紅帽子要還給誰？','the red one 指那頂紅帽子。']);
scenes('count','thirteen/13隻 thirty/30隻 fourteen/14隻 forty/40隻',
  ["There are @ ducks by the lake.",'湖邊有幾隻鴨子？','留意 teen 和 ty 的差別。'],
  ["I see # ducks and @ geese.",'看到了幾隻鵝？','只找 geese 前的數字。']);
scenes('country','Japan/日本 Canada/加拿大 Taiwan/臺灣 Australia/澳洲',
  ["Where are you from? I'm from @.",'新朋友來自哪裡？','from 後面是家鄉。'],
  ["I'm from @, but I live in # now.",'請找出主角的家鄉。','from 表示來自，live in 是目前住的地方。']);
scenes('body','hand/手 foot/腳 arm/手臂 leg/腿',
  ["Please raise your right @.",'教練要大家抬起右邊的哪個部位？','聽 right 後面的身體部位。'],
  ["I hurt my @, not my #.",'哪個部位受了傷？','not 排除第二個部位。']);
scenes('sick','headache/頭痛 cold/感冒 toothache/牙痛 stomachache/肚子痛',
  ["What's wrong? I have a @ today.",'他今天怎麼了？','聽 I have a，ache 表示痛。'],
  ["My brother has a #, but I have a @.",'主角自己哪裡不舒服？','I have 才是在說自己的狀況。']);
scenes('meal','rice/飯 soup/湯 salad/沙拉 bread/麵包',
  ["For dinner, I'd like some chicken and @.",'晚餐除了雞肉，還想吃什麼？','聽 and 之後的食物。'],
  ["I had # for lunch. I'll have @ for dinner.",'晚餐會吃什麼？','dinner 是晚餐，lunch 是午餐。']);
scenes('daily','six/6:00 seven/7:00 six_thirty/6:30 seven_thirty/7:30',
  ["I get up at @ on school days.",'上學日幾點起床？','get up 表示起床，thirty 是三十分。'],
  ["On Saturdays I get up at @ and eat breakfast at eight.",'星期六幾點起床？','找 get up 的時間，別選吃早餐的時間。']);
scenes('hobby','swim/游泳 paint/畫畫 dance/跳舞 play_tennis/打網球',
  ["I love to @ in my free time.",'有空時最喜歡什麼活動？','聽 love to 後面的動作。'],
  ["I like to @, but my friends like to #.",'主角自己的興趣是什麼？','只聽第一位說話者的 I like to。']);
scenes('future','teacher/老師 singer/歌手 pilot/飛行員 cook/廚師',
  ["When I grow up, I want to be a @.",'長大後想做什麼？','want to be 表示想成為。'],
  ["My aunt is a #. My dream is to be a @.",'誰是主角夢想中的自己？','聽 dream 後面的職業。']);
scenes('past','yesterday/昨天 last_night/昨晚 last_week/上週 two_days_ago/兩天前',
  ["I was at the library @.",'主角什麼時候在圖書館？','找句尾的時間，ago 是「以前」。'],
  ["When was the game? It was @.",'比賽是什麼時候？','when 問時間，last 指上一個時段。']);
scenes('where','park/公園 library/圖書館 zoo/動物園 museum/博物館',
  ["Where were you yesterday? I was at the @.",'昨天在哪裡？','was 用來說過去的位置。'],
  ["I was at the @ yesterday. Today I'm at the #.",'要找昨天的位置。','先找昨天 yesterday，別選 today 的地點。']);
scenes('did','played_soccer/踢足球 went_swimming/游泳 watched_a_movie/看電影 went_shopping/購物',
  ["Yesterday I @ with my sister.",'昨天和姊妹一起做了什麼？','Yesterday 後面說昨天做的事。'],
  ["I # on Saturday. On Sunday I @.",'星期日做了哪件事？','找 Sunday 之後的動作。']);
scenes('season','spring/春天 summer/夏天 fall/秋天 winter/冬天',
  ["I like @ the best.",'主角最喜歡什麼季節？','the best 表示最喜歡。'],
  ["Dad loves #. My favorite season is @.",'主角自己最喜歡哪一季？','先聽到 Dad 的喜好，再找 my favorite season。']);
scenes('groceries','two/2顆 three/3顆 five/5顆 seven/7顆',
  ["We need # onions and @ tomatoes.",'食譜需要幾顆番茄？','找 tomatoes 前面的數量。'],
  ["We have # eggs. Please buy @ more eggs.",'還要去買幾顆蛋？','只算要買的，聽 buy 後面的數字。']);
scenes('breakfast','bread/麵包 rice/飯 eggs/蛋 noodles/麵',
  ["Can I have some @ for breakfast?",'想點哪一種早餐？','聽 some 後面的食物。'],
  ["I had # for dinner, but I'd like @ for breakfast.",'現在想吃哪一樣當早餐？','留意 breakfast，不要選昨天的晚餐。']);
