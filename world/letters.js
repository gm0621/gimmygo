'use strict';
// Each letter carries an audio clue at three reading levels. The first answer in
// the source data is correct. Choice order changes with the local calendar.
const Letters=[
  {
    title:'跟著風上學',from:'小安',note:'操場集合的鐘聲響了，迎新隊的記號卻飛上了天！請幫新生找到隊伍。',end:'你找到了空中的記號。新生拉著你的手，一路跑進操場。',unit:'串彩旗',
    word:'A red balloon.',label:'紅氣球',
    mid:['Meet me by the school gate at eight.','到哪裡集合？','校門口','教室裡','操場邊','by the school gate 表示在校門旁。'],
    high:['The red balloon flew away. Look for the girl with a green scarf instead.','現在要找誰帶路？','戴綠領巾的女孩','拉紅氣球的男孩','穿綠外套的老師','instead 表示改用另一個辦法，scarf 是領巾。']
  },
  {
    title:'海灣裡的回音',from:'小澄',note:'啾！海浪沖淡了回家的航線。你願意替我點亮碼頭的燈嗎？',end:'燈光連成一條路，小澄跳出水面，尾巴拍出一顆愛心。',unit:'盞船燈',
    word:'A blue whale.',label:'藍鯨',
    mid:['The whale is behind the boat.','小澄躲在哪裡？','船後面','船裡面','船前面','behind 是在後面，in front of 才是在前面。'],
    high:['The boat leaves at four. Please get to the dock fifteen minutes early.','最晚幾點要到碼頭？','下午三點四十五分','下午四點整','下午四點十五分','early 表示提早。從四點往前數十五分鐘。']
  },
  {
    title:'祕密生日會',from:'蛋糕店長',note:'噓！我們要替學姊辦驚喜派對，訂單上的字被奶油遮住了。',end:'蠟燭亮了。學姊許了一個願望，明年還要跟你坐同一桌。',unit:'顆草莓',
    word:'A birthday cake.',label:'生日蛋糕',
    mid:['Put the cake on the small table.','要把蛋糕放哪裡？','小桌上','大桌下','椅子上','on 是在上面，small 是小的。'],
    high:['Mia likes chocolate, but her brother cannot eat it. Pick a fruit cake for them to share.','為什麼要選水果蛋糕？','兩個人都能吃','店裡沒有巧克力','Mia 不愛吃巧克力','but 後面說明弟弟的限制，share 是一起分享。']
  },
  {
    title:'山丘上的流星',from:'觀星員',note:'今晚有一顆拖著金色尾巴的星星。趕在它飛過山丘前，幫我備好觀星用品。',end:'你調好鏡頭的那一秒，夜空畫出一條亮亮的線。快許願！',unit:'張星圖',
    word:'A telescope.',label:'望遠鏡',
    mid:['Bring a star map and a pencil.','觀星要帶哪兩樣東西？','星圖和鉛筆','水壺和鉛筆','星圖和相機','star map 是星圖，pencil 是鉛筆。'],
    high:['We planned to meet at seven, but the sky is still bright. Come one hour later.','集合時間改成幾點？','晚上八點','晚上七點','晚上六點','one hour later 是比原本晚一小時。']
  },
  {
    title:'風帆的方向',from:'追風船長',note:'一陣風把船隊的旗子都捲在一起了。解開訊號，讓小船順風出發！',end:'紅白船帆張開了。船長把船舵交給你，第一站就往貝殼島去！',unit:'面船旗',
    word:'A sailboat.',label:'帆船',
    mid:['The boat has a red and white sail.','船帆是哪兩種顏色？','紅色和白色','藍色和紅色','黃色和白色','red and white 指紅色和白色。'],
    high:['The wind is too strong to sail this morning. We will leave after lunch.','船隊為什麼改到下午？','早上風太強','中午才有船票','船長早上迷路','too strong to sail 表示風大到沒辦法出航。']
  },
  {
    title:'果園小腳印',from:'阿橘',note:'喵！有人在果園留下一排圓圓的腳印。找出牠躲在哪裡，一起把橘子送到市集。',end:'草叢裡露出一條毛尾巴。原來阿橘正抱著最大的那顆橘子打瞌睡！',unit:'顆橘子',
    word:'An orange cat.',label:'橘貓',
    mid:['The cat is under the tree.','阿橘在哪裡？','樹下','屋頂上','門後面','under 是在下方。'],
    high:['Follow the little footprints past the red gate. Stop at the first tree on your left.','經過紅門後，要停在哪裡？','左邊第一棵樹','右邊第一棵樹','紅門正下方','past 表示經過，on your left 是在你的左邊。']
  },
  {
    title:'水母提燈夜',from:'小水母',note:'今晚的提燈隊少了一位領隊。請你讀懂集合暗號，帶大家穿過藍色海洞。',end:'最後一位隊員安全到家了。海洞亮起粉色的光，那是小水母在向你道謝。',unit:'盞提燈',
    word:'A pink jellyfish.',label:'粉紅水母',
    mid:['Turn on the lights at night.','什麼時候要開燈？','晚上','早上','中午','at night 就是在晚上。'],
    high:['Keep the lights off until the last boat arrives. Then we can start the parade.','什麼時候才能亮燈？','最後一艘船抵達後','第一艘船一抵達','天亮之前都可以','until 指要一直等到某個時刻，last 是最後的。']
  },
  {
    title:'森林裡的門鈴',from:'森林郵差',note:'今天有封信沒寫門牌，信封上只畫了一個圓屋頂。請你幫忙找出收件人！',end:'叮咚！紅屋頂的門打開了，小精靈送給你一張親手畫的森林地圖。',unit:'封信',
    word:'A mushroom house.',label:'蘑菇屋',
    mid:['Knock on the little brown door.','要敲哪扇門？','棕色小門','紅色大門','藍色小門','brown 是棕色，little 在這裡指很小。'],
    high:['There are two houses by the river. Leave the letter at the one with white spots on its roof.','信應該留在哪一間？','屋頂有白點的那間','有白色大門的那間','離河最遠的那間','spots 是斑點，roof 指屋頂。']
  },
  {
    title:'瀑布的七色橋',from:'彩虹畫家',note:'大雨停了，水霧裡冒出一道七彩的橋。我想把這一刻畫下來，幫我找回顏料吧！',end:'你在畫紙的角落補上最後一筆。彩虹消失後，畫裡的七色橋還在。',unit:'盒彩筆',
    word:'A rainbow.',label:'彩虹',
    mid:['I can see a rainbow over the water.','彩虹出現在哪裡？','水面上方','森林裡','海水裡','over the water 表示在水面上方。'],
    high:['The rain has stopped. Stand with your back to the sun and look toward the waterfall.','觀察時要面朝哪裡？','瀑布','太陽','天空正上方','with your back to the sun 是背對太陽，toward 表示朝向。']
  },
  {
    title:'星門第一班車',from:'星港領航員',note:'倒數開始！飛往月球的第一班船缺少導航資料，請替領航員核對訊息。',end:'三、二、一，升空！你透過圓窗看見橘子小屋在雲層下閃閃發亮。',unit:'顆能量球',
    word:'A rocket.',label:'火箭',
    mid:['The rocket is going to the moon.','這次的目的地是哪裡？','月球','太陽','地球','moon 是月亮，going to 指前往。'],
    high:['Check the engine before you close the door. Press the green button last.','哪個步驟要最先做？','檢查引擎','關上艙門','按綠色按鈕','before 表示在某事之前，last 表示最後才做。']
  },
  {
    title:'金砂瓶的祕密',from:'貝殼島海獺',note:'潮水退去，沙灘露出半個金色鎖頭。瓶中信說，只要你來就能打開它！',end:'箱子裡的星星飛回夜空。還有一顆留在你手心，成了明信片上的郵票。',unit:'顆星星',
    word:'A treasure chest.',label:'寶箱',
    mid:['The key is in the blue box.','鑰匙放在哪裡？','藍色盒子裡','紅色盒子上','樹旁邊','in 是在裡面，blue 是藍色。'],
    high:['The silver key opens the gate, but only the small gold key opens the chest.','要開寶箱，該拿哪把鑰匙？','小金鑰匙','銀鑰匙','大金鑰匙','only 表示只有這一把能打開，chest 指寶箱。']
  },
  {
    title:'雨天的約定',from:'迎新隊長',note:'園遊會突然下起雨，新生還在校門口等。請你讀懂廣播，幫大家遮雨。',end:'你把傘往新生那邊挪了一點。走到禮堂時，兩個人已經約好明年一起來。',unit:'把雨傘',
    word:'A yellow umbrella.',label:'黃雨傘',
    mid:['Take your umbrella to the gate.','要把傘帶去哪裡？','校門口','圖書館','教室','gate 是大門，umbrella 是雨傘。'],
    high:['Because of the rain, the show will be in the hall instead of the playground.','想看表演要去哪裡？','禮堂','操場','校門口','instead of 是取代原本的安排，hall 是禮堂。']
  }
];
