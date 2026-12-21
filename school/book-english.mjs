// Each row is a listening pair. The last option is a distractor for both scenes.
export const englishSkills={};
function pair(id,title,prompt,a,x,b,y,z,tip){
  englishSkills[id]={title,tip,items:[
    {voice:a,prompt,answers:[x,y,z]},
    {voice:b,prompt,answers:[y,z,x]}
  ]};
}
function letters(id,range,a,b,other){
  const initial=word=>word[0].toUpperCase()+' '+word[0];
  pair(id,'字母 '+range,'聽一聽，哪一張是開頭的字母？',a+'.',initial(a),b+'.',initial(b),initial(other),
    `${a} 從 ${a[0].toUpperCase()} 開始，${b} 從 ${b[0].toUpperCase()} 開始。`);
}
letters('abc','A–C','cat','bird','dog');
letters('def','D–F','dog','fish','cat');
letters('ghi','G–I','hat','ink','jet');
letters('jkm','J–M','kite','lion','hat');
letters('ghj','G–J','girl','jet','kite');
letters('klm','K–M','milk','key','jet');
letters('nop','N–P','nose','pig','sun');
letters('qrs','Q–S','sun','rain','pig');
letters('tuv','T–V','tiger','van','water');
letters('wxz','W–Z','water','zoo','tiger');
letters('tuw','T–W','water','tiger','zoo');
letters('xyz','X–Z','zebra','yellow','water');
letters('abc2','A–C','apple','cup','duck');
letters('def2','D–F','egg','duck','cat');
letters('ghi2','G–I','goat','hen','jam');
letters('jkm2','J–M','jam','map','hat');
letters('ghj2','G–J','jam','goat','map');
letters('klm2','K–M','lake','map','jam');
letters('nop2','N–P','otter','net','queen');
letters('qrs2','Q–S','queen','star','net');
letters('tuv2','T–V','umbrella','toy','watch');
letters('wxz2','W–Z','watch','yam','vest');
letters('tuw2','T–W','vest','watch','yam');
letters('xyz2','X–Z','yellow','zoo','vest');

pair('name','自我介紹','新朋友叫什麼名字？',"Hello! I'm Mia.",'Mia','My name is Ben.','Ben','Amy','聽聽看 I’m 或 My name is 後面的名字。');
pair('age','年齡','小客人幾歲？',"I'm nine years old.",'9 歲','I am eight today!','8 歲','10 歲','nine 是九，eight 是八。years old 用來說年齡。');
pair('feel','心情與感受','吉米果現在怎麼了？',"I'm hungry.",'🍞 餓了',"I'm thirsty.",'💧 口渴','😴 睏了','hungry 想吃，thirsty 想喝。');
pair('toy','玩具','阿橘找的是哪樣玩具？','I have a new kite.','🪁 風箏','This is my ball.','⚽ 球','🧸 玩偶','聽玩具名，kite 是風箏，ball 是球。');
pair('tools','文具','找出桌上的文具。','That is a ruler.','📏 尺','This is my pencil.','✏️ 鉛筆','📘 書','ruler 用來量，pencil 用來寫。');
pair('color','辨識顏色','要拿哪種顏色的氣球？','It is yellow.','🟡 黃色','I want a blue one.','🔵 藍色','🟢 綠色','yellow 像太陽，blue 像天空。');
pair('animal','動物','誰在門後？','Is it a rabbit? Yes!','🐰 兔子',"It's not a cat. It's a dog.",'🐶 狗','🐱 貓','rabbit 有長耳朵。聽到 not，先排除那一個。');
pair('can','我會做什麼','吉米果會做什麼？','I can dance.','跳舞','I can swim.','游泳','唱歌','can 後面是會做的事，dance 跳舞，swim 游泳。');
pair('family','家人稱謂','相片裡的人是誰？','She is my sister.','姊妹','He is my father.','爸爸','媽媽','sister 是姊妹，father 是爸爸。');
pair('job','職業','這位大人做什麼工作？','My aunt is a doctor.','醫師','My uncle is a teacher.','老師','廚師','doctor 看診，teacher 教書。');
pair('weather','天氣','舞台外的天氣如何？',"It's windy today.",'💨 風很大',"It's rainy today.",'🌧️ 下雨','☀️ 晴天','wind 是風，rain 是雨，字尾加 y 可以描述天氣。');
pair('time','看時間','表演幾點鐘開始？',"It starts at eight o'clock.",'8:00','It starts at seven thirty.','7:30','8:30','o’clock 表示整點，thirty 是三十分。');
pair('whosepen','文具與歸屬','東西是誰的？',"Is this your pen? No, it's Ben's.",'Ben',"This is Mia's eraser.",'Mia','吉米果','名字加 ’s 表示是那個人的東西。');
pair('position','物品在哪裡','帽子放在哪裡？','The hat is under the box.','盒子下方','My hat is in the box.','盒子裡面','盒子上方','under 在下方，in 在裡面，on 在上面。');
pair('room','家裡的房間','阿橘在哪個房間？',"I'm in the kitchen.",'廚房','I am in the bedroom.','臥室','浴室','kitchen 是煮飯的地方，bedroom 是睡覺的地方。');
pair('action','正在做的事','朋友現在正忙著什麼？','She is reading a book.','看書','He is drawing a dog.','畫圖','遛狗','看看加了 ing 的動作。reading 在讀，drawing 在畫。');
pair('food','選餐點','客人想吃什麼？','Do you want some rice? Yes, please.','🍚 飯',"I don't want rice. I want pizza.",'🍕 披薩','🍜 麵','先聽 want 前面有沒有 don’t，排除不想吃的。');
pair('pet','喜歡的動物','誰是吉米果喜歡的動物？','I like bears.','🐻 熊',"I don't like bears. I like monkeys.",'🐒 猴子','🐘 大象','like 是喜歡，don’t like 是不喜歡。');
pair('drink','飲料偏好','朋友想喝什麼？','I like milk, not tea.','🥛 牛奶','I like tea, not juice.','🍵 茶','🧃 果汁','注意 like 後面的飲料，not 後面的要排除。');
pair('fruit','水果數量','購物袋裡有什麼？','I need four apples.','四顆蘋果','I need five bananas.','五根香蕉','五顆蘋果','先聽數目，再聽品項。four 是四，five 是五。');
pair('fruit4','水果與複數','攤位上賣什麼？','These are bananas.','🍌 香蕉','Those are oranges.','🍊 柳橙','🍎 蘋果','these 指這些，those 指那些。留意複數字尾 s。');
pair('weekday','一週七天','今天星期幾？','Today is Wednesday.','星期三','It is Friday today.','星期五','星期二','Wednesday 星期三，Friday 星期五。');
pair('class','星期與課表','星期一上哪堂課？','We have math on Monday.','數學','I have art on Monday and math on Friday.','美術','體育','聽到 Monday 時，找和它配在一起的科目。');
pair('go','社區場所','下一站去哪裡？',"I'm going to the library.",'圖書館','We are going to the park.','公園','學校','going to 後面說的是目的地，library 圖書館，park 公園。');
pair('transport','交通工具','他們怎麼到學校？','We go to school by bus.','搭公車','We go to school on foot.','走路','騎腳踏車','by bus 是搭公車，on foot 是步行。');
pair('price','衣物與價格','衣服售價是多少？','This shirt is thirty dollars.','30 元','That dress is three hundred dollars.','300 元','13 元','thirty 是三十，three hundred 是三百。');
pair('owner','物品的主人','失物應該交還給誰？',"The jacket is Leo's.",'Leo',"It's not Leo's. It's Amy's bag.",'Amy','Ben','找出名字後的 ’s，注意 not 否定了哪個人。');
pair('country','來自哪個國家','這位新朋友來自哪裡？','I am from Japan.','日本','My family is from Canada.','加拿大','澳洲','from 後面是來自的地方，Japan 日本，Canada 加拿大。');
pair('body','身體部位','哪裡受傷了？','My right hand hurts.','右手','My left foot hurts.','左腳','左手','left 是左邊，right 是右邊。hand 手，foot 腳。');
pair('sick','身體不舒服','同學有什麼症狀？','I have a headache.','頭痛','I have a cold and a cough.','感冒咳嗽','牙痛','head 是頭，ache 是痛。have a cold 表示感冒。');
pair('meal','晚餐點餐','幫客人送上餐點。',"I'd like some noodles and soup.",'麵和湯','I would like chicken and rice.','雞肉和飯','麵和飯','I’d like 和 I would like 都可以用來點餐。');
pair('daily','生活作息','他幾點起床？','I get up at six and eat at seven.','6:00','I get up at six thirty. School starts at eight.','6:30','8:00','get up 才是起床，先找出這個動作的時間。');
pair('hobby','休閒活動','週末喜歡做什麼？','I like to ride my bike on weekends.','騎腳踏車','On weekends I play baseball with my brother.','打棒球','打籃球','bike 是腳踏車，baseball 是棒球。');
pair('future','夢想職業','朋友長大想做什麼？','I want to be a nurse.','護理師','My mom is a nurse, but I want to be a cook.','廚師','老師','want to be 後面才是夢想，別和家人的工作弄混。');
pair('past','過去的時間','是哪一天去動物園？','I was at the zoo yesterday.','昨天','I was at the zoo two days ago.','前天','今天','yesterday 是昨天，two days ago 是兩天前。');
pair('where','昨天在哪裡','他昨天人在哪裡？','He is home now. He was at school yesterday.','學校','He was at the park yesterday. Today he is home.','公園','家裡','was 和 yesterday 都是過去的線索。');
pair('did','昨天做了什麼','昨晚做了哪件事？','I watched a movie last night.','看電影','I played cards last night. I will watch a movie today.','玩紙牌','看書','last night 指昨晚，動詞字尾的 ed 常表示過去。');
pair('season','最愛的季節','朋友最喜歡哪個季節？','My favorite season is spring.','春天','I like spring, but I love winter the most.','冬天','夏天','favorite 和 the most 都指最喜歡的那一個。');
pair('count','動物有幾隻','樹上有幾隻無尾熊？','There are twelve koalas in the tree.','12 隻','There are ten birds and twenty koalas in the tree.','20 隻','10 隻','注意和 koalas 搭配的數字。twelve 是十二，twenty 是二十。');
