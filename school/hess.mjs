// Original listening scenes. A shared skill ID keeps progress when a child changes books.
// Audio IDs are separate so a new scene can have its own recording.
function activity(skill,title,prompt,line1,answer1,line2,answer2,other,tip){
  return {skill,title,tip,audio:'hess-'+skill,items:[
    {voice:line1,prompt,answers:[answer1,answer2,other]},
    {voice:line2,prompt,answers:[answer2,other,answer1]}
  ]};
}
function sounds(skill,range,one,two,extra){
  const initial=word=>word[0].toUpperCase()+' '+word[0];
  return activity(skill,'字母 '+range,'聽一聽，單字從哪個字母開始？',
    one+'.',initial(one),two+'.',initial(two),initial(extra),
    `${one} 的第一個字母是 ${one[0].toUpperCase()}，${two} 的第一個字母是 ${two[0].toUpperCase()}。`);
}

const volumes=[
  // Fun World 1–4, optional early-grade listening and letter recognition.
  [
    sounds('abc','A–C','apple','book','cat'),
    sounds('def','D–F','egg','fish','dog'),
    sounds('ghi','G–I','goat','hen','ink'),
    sounds('jkm','J–M','juice','monkey','kite')
  ],[
    sounds('nop','N–P','net','ox','pig'),
    sounds('qrs','Q–S','red','sun','quilt'),
    sounds('tuv','T–V','toy','umbrella','vest'),
    sounds('wxz','W–Z','watch','zoo','yellow')
  ],[
    sounds('abc2','A–C','ant','cake','bear'),
    sounds('def2','D–F','duck','frog','egg'),
    sounds('ghi2','G–I','girl','igloo','horse'),
    sounds('jkm2','J–M','key','mouse','jet')
  ],[
    sounds('nop2','N–P','nose','panda','orange'),
    sounds('qrs2','Q–S','rabbit','queen','soup'),
    sounds('tuv2','T–V','train','van','up'),
    sounds('wxz2','W–Z','zebra','water','yes')
  ],
  // Super Fun 1–2
  [
    activity('name','介紹新朋友','幫吉米果選對名牌。',"Hi! My name is Ruby.",'Ruby',"Hello! I'm Max.",'Max','Sam','留意 My name is 和 I’m 後面的名字。'),
    activity('age','詢問年齡','壽星要在蛋糕上插幾根蠟燭？',"I'm seven years old.",'7 根',"I am ten today!",'10 根','8 根','聽歲數。seven 是七，ten 是十。'),
    activity('height','身高與外表','吉米果聽到的是哪個特徵？',"I'm tall.",'個子高',"I'm short.",'個子矮','跑得快','說身高時，tall 是高，short 是矮。'),
    activity('mood','心情怎麼樣','找出最適合的表情。','Are you happy? Yes, I am.','😊 開心',"Are you happy? No, I'm sad.",'😢 難過','😠 生氣','先聽 Yes 或 No，再分辨 happy 和 sad。')
  ],[
    activity('tools','辨認文具','聽聽看，吉米果在找什麼？',"What's this? It's an eraser.",'橡皮擦',"What's that? It's a ruler.",'尺','鉛筆','eraser 用來擦，ruler 用來量。'),
    activity('color','物品的顏色','要拿哪個顏色的袋子？','My bag is red.','🔴 紅色','My bag is green.','🟢 綠色','🟡 黃色','red 像紅蘋果，green 像綠葉。'),
    activity('animal','猜猜是哪種動物','小門後面躲著誰？','Is it a bear? Yes, it is.','🐻 熊',"Is it a bear? No, it's a bird.",'🐦 鳥','🐰 兔子','bear 和 bird 的開頭一樣。留心回答有沒有說 No。'),
    activity('can','我會做的動作','選出表演者會做的事。','Can you sing? Yes, I can.','唱歌',"Can you sing? No, but I can dance.",'跳舞','游泳','唱歌是 sing，跳舞是 dance。but 後面有新線索。')
  ],
  // Super Fun 3–4
  [
    activity('family','家人稱謂','相片裡的人是誰？',"Who's he? He's my brother.",'兄弟',"Who's she? She's my mother.",'媽媽','爸爸','brother 是兄弟，mother 是媽媽。'),
    activity('job','家人的職業','家人的職業是什麼？','My sister is a teacher.','老師','My brother is a nurse.','護理師','農夫','teacher 是老師，nurse 是護理師。'),
    activity('room','房間與人物位置','弟弟在哪裡？','My brother is in the living room.','客廳','My brother is in the bathroom.','浴室','廚房','聽 in the 後面的房間名稱。living room 是客廳。'),
    activity('ownspet','你有養寵物嗎','這個人養了什麼？','Do you have a dog? Yes, I do.','🐶 狗',"Do you have a dog? No, I have a cat.",'🐱 貓','🐰 兔子','have 表示擁有，聽到 No 就繼續聽牠養的寵物。')
  ],[
    activity('toys','玩具與複數','倉庫裡的玩具是哪一組？','These are my kites.','幾個風箏','Those are my robots.','幾個機器人','幾輛車','these、those 指好幾個東西，聽聽看玩具名稱。'),
    activity('position','玩具的位置','球放在哪裡？','The balls are on the chair.','椅子上','The balls are under the chair.','椅子下','椅子後','on 在上面，under 在下面。'),
    activity('time','幾點鐘','挑對舞台上的時鐘。',"It's nine o'clock.",'9:00',"It's nine thirty.",'9:30','3:30','nine 是九，thirty 在這裡是三十分。'),
    activity('likesfood','喜歡的食物','要幫同學準備什麼點心？','Do you like cake? Yes, I do.','蛋糕',"I don't like cake. I like cookies.",'餅乾','麵包','don’t like 表示不喜歡。找出同學喜歡的那樣點心。')
  ],
  // Super Fun 5–6
  [
    activity('weekday','今天星期幾','選出今天的行事曆。','Today is Tuesday. Tomorrow is Wednesday.','星期二','Yesterday was Tuesday. Today is Wednesday.','星期三','星期四','只找 today 後面的星期，Tuesday 是星期二。'),
    activity('daily','起床與作息','他幾點起床？','I get up at seven and eat breakfast at eight.','7:00','On Sundays I get up at eight thirty.','8:30','8:00','get up 是起床，要和吃早餐的時間分開。'),
    activity('weather','天氣預報','島上今天的天氣如何？',"It's sunny today, but it will rain tomorrow.",'晴天','It is cloudy today.','多雲','雨天','找到 today 的消息。sunny 是晴朗，cloudy 是多雲。'),
    activity('favorite','喜歡的科目','主角喜歡哪一科？','I like science. My friend likes art.','自然','I like music. My friend likes science.','音樂','美術','只找 I like 後面的科目，別選到朋友的答案。')
  ],[
    activity('action','現在正在做什麼','Mia 正在做什麼？','Mia is singing and Ben is dancing.','唱歌','Ben is singing and Mia is writing.','寫字','跳舞','先找到 Mia，再聽她正在進行的動作。'),
    activity('sick','描述不舒服的地方','吉米果哪裡不舒服？','I have a stomachache.','肚子痛','I have a toothache.','牙痛','頭痛','ache 代表痛，stomach 是胃，tooth 是牙齒。'),
    activity('go','要去哪裡','大家下一站去哪裡？','We are at the zoo. We are going to the park.','公園','We are at the park. We are going to the library.','圖書館','動物園','at 是現在的位置，going to 後面才是目的地。'),
    activity('transport','怎麼到目的地','用哪一種方式去圖書館？','You can get to the library by bike.','騎腳踏車','Take the train to the library.','搭火車','搭公車','by bike 是騎腳踏車，take the train 是搭火車。')
  ],
  // Super Fun 7–8
  [
    activity('country','朋友來自哪裡','新朋友的家鄉在哪裡？',"I'm from Australia. I live in Japan now.",'澳洲',"I live in Australia, but I'm from Taiwan.",'臺灣','日本','from 指來自哪裡，live in 指現在住的地方。'),
    activity('hobby','休閒活動','主角有空時喜歡做什麼？','I like to play basketball with my classmates.','打籃球','My classmates play basketball, but I like to read.','閱讀','打棒球','找 I like to 後面的動作，分清楚說話的人和同學。'),
    activity('groceries','可數食物與數量','食譜需要幾顆蛋？','We need six eggs and two apples.','6 顆','We have six apples, but we need four eggs.','4 顆','2 顆','找出和 eggs 配對的數字。need 是需要，have 是已經有。'),
    activity('breakfast','三餐與點餐','早上想吃什麼？',"I'd like some toast for breakfast and rice for lunch.",'吐司',"I'd like soup for breakfast and toast for lunch.",'湯','飯','breakfast 是早餐，lunch 是午餐。留意食物和餐別。')
  ],[
    activity('past','過去的時間','他什麼時候在海邊？','I was at the beach last Sunday.','上週日','I was at the beach an hour ago.','一小時前','昨晚','last Sunday 指上週日，an hour ago 表示一小時前。'),
    activity('where','過去的位置','昨天 Ava 在哪裡？','Was Ava at home yesterday? Yes, she was.','家裡','Was Ava at home yesterday? No, she was at the museum.','博物館','學校','先聽 Yes 或 No。若答案是否定的，再聽 was 後面的位置。'),
    activity('future','夢想職業','同學長大想做什麼？','I want to be a doctor like my father.','醫師','My father is a doctor, but I want to be a pilot.','飛行員','護理師','want to be 後面是夢想職業，pilot 是飛行員。'),
    activity('owner','失物是誰的','手錶要交給誰？',"Whose watch is this? It's Lily's.",'Lily',"It isn't Lily's. It's Sam's watch.",'Sam','Ben','Whose 詢問物品屬於誰，注意 isn’t 排除了誰。')
  ]
];

export const hessActivities=Object.fromEntries(volumes.flat().map(a=>[a.skill,a]));
export const hessOrder=volumes.map(book=>book.map(a=>a.skill));
