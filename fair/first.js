'use strict';
// The final line of one small mystery is the first clue of the next.
const firstEnglish=[
  {
    role:'爪印調查員',place:'園遊會 · 放學前',art:'bag',
    alt:'女孩打開黃色書包，發現藍色的書上有一個小爪印。',
    start:'紅氣球停在長椅邊。咦？書包自己動了一下！\n你翻開書，一個小小的爪印還濕濕的。是誰來過？',
    ask:'先從哪裡找線索？',
    routes:[
      {pick:'翻翻書',lead:'吉米果指著藍色封面。',en:'Open the book.',question:'要打開什麼？',answers:['書','書包'],a:0,tip:'Book 是書。',reward:'爪印書籤',end:'你把印著小爪印的紙條夾進書裡。',echo:'你拿出爪印書籤，跟長椅下的腳印比一比。形狀一樣！'},
      {pick:'找找書包',lead:'書包裡傳出沙沙聲。',en:'Open the bag.',question:'要打開什麼？',answers:['書','書包'],a:1,tip:'Bag 是袋子，這裡指書包。',reward:'小小腳印圖',end:'你用書包裡的紅鉛筆，畫下腳印。',echo:'你拿出紅鉛筆畫的腳印圖。長椅下也有一模一樣的！'}
    ],
    bridge:'吉米果在長椅上排開三樣東西。聽一聽，哪些東西上面有泥巴？',
    intro:'聽名字，找出書包、書和鉛筆。',words:[['bag','書包','bag'],['book','書','book'],['pencil','鉛筆','pencil']],
    tasks:[
      {ask:'哪一樣東西鼓鼓的？',audio:'A bag.',pictures:['pencil','book','bag'],a:2,hint:'Bag 可以把書裝進去。',why:'Bag 是書包。這個書包是黃色的。'},
      {ask:'要用什麼畫下爪印？',audio:'A pencil.',pictures:['pencil','bag','book'],a:0,hint:'找到有尖尖筆頭的那一支。',why:'Pencil 是鉛筆。'},
      {ask:'聽聽看，哪樣東西滾到地上了？',audio:'A red pencil.',pictures:['book','pencil','bag'],a:1,hint:'Red 是紅色，pencil 是鉛筆。',why:'先說顏色，再說物品。A red pencil 是一支紅鉛筆。'},
      {ask:'爪印留在哪裡？聽顏色和物品。',audio:'A blue book.',pictures:['bag','pencil','book'],a:2,hint:'Blue 是藍色。找一本可以翻開的東西。',why:'A blue book 就是一本藍色的書。'}
    ],
    line:'The book is blue.',meaning:'這本書是藍色的。',beats:['拉鍊上有一點泥。','鉛筆上也有泥！','它滾到了長椅底下。','書上的爪印朝著長椅。'],
    outro:'鉛筆停住時，長椅下傳來一聲「叮」。',close:'一串小腳印，從你的鞋尖一路伸到椅子底下。',next:'還有一聲「叮」！你趴下來聽……'
  },
  {
    role:'腳印追蹤員',place:'園遊會 · 長椅底下',art:'paw',
    alt:'女孩和吉米果趴在長椅下，沿著腳印找到一顆繫著紅蝴蝶結的金鈴鐺。',
    start:'「叮！」你趴下來一看，長椅底下有好幾排小腳印。\n「跟著我的聲音，找對那一排！」吉米果說。',
    ask:'這回怎麼找？',
    routes:[
      {pick:'跟著拍手',lead:'你伸出雙手。吉米果說……',en:'Clap twice!',question:'要拍幾下？',answers:['一下','兩下'],a:1,tip:'Twice 就是兩次。',reward:'拍手暗號',end:'你拍了兩下。遠處有誰跟著拍了兩下。',echo:'你試了試拍手暗號。啪、啪！有雙小耳朵跟著動了兩下。'},
      {pick:'跟著數腳印',lead:'吉米果指著一排腳印說……',en:'Count to three!',question:'要數到幾？',answers:['三','二'],a:0,tip:'Three 就是三。',reward:'三步暗號',end:'你走了三步，葉子也跟著晃了三下。',echo:'你照三步暗號走到樹邊。數到 three 時，一雙小耳朵冒出來了。'}
    ],
    bridge:'每一個小爪印算一步。我們從一數到三。',intro:'聽英文，數一數有幾個腳印。',
    words:[['one','一','paw1'],['two','二','paw2'],['three','三','paw3']],
    tasks:[
      {ask:'先找只有一個腳印的那一排。',audio:'One.',pictures:['paw2','paw1','paw3'],a:1,hint:'One 就是一。',why:'一個腳印，one。'},
      {ask:'吉米果現在數到幾？',audio:'Two.',pictures:['paw3','paw1','paw2'],a:2,hint:'Two 就是二。',why:'兩個腳印，two。'},
      {ask:'哪一排通往鈴鐺？',audio:'Three.',pictures:['paw3','paw2','paw1'],a:0,hint:'找比 two 還多一個的那排。',why:'三個腳印，three。'},
      {ask:'跟著聲音，一步一步點出順序。',audio:'One, two, three.',order:['One,','two,','three.'],hint:'先 one，再 two，最後 three。',why:'One, two, three. 一、二、三！'}
    ],
    line:'One, two, three.',meaning:'一、二、三。',beats:['腳印旁有一根橘色的毛。','腳印越來越近。','紅色的蝴蝶結露出來了！','找到一顆金鈴鐺！'],
    outro:'你輕輕搖了一下鈴鐺。',close:'一聲好小好小的「喵」，從大樹後傳來。',next:'鈴鐺的主人會是誰呢？'
  },
  {
    role:'小貓的朋友',place:'園遊會 · 傍晚的大樹下',art:'cat',
    alt:'女孩手拿鈴鐺，和大樹後探出頭來的橘色小貓打招呼。',
    start:'一隻小橘貓躲在樹後，盯著你手裡的金鈴鐺。\n牠跟早上迷路的你一樣，有點想哭。',
    ask:'怎麼讓牠知道你是朋友？',
    routes:[
      {pick:'蹲下來揮手',lead:'你笑著對小貓說……',en:'Hello, little cat!',question:'你在做什麼？',answers:['打招呼','道別'],a:0,tip:'Hello 是你好。',reward:'揮手暗號',end:'你揮揮手，小貓也舉起前腳。',echo:'你向樹下揮揮手。阿橘還記得那個暗號，舉起一隻小白腳。'},
      {pick:'把鈴鐺遞過去',lead:'你伸出手，輕輕地說……',en:'Here you are.',question:'你想對牠說什麼？',answers:['再見。','給你。'],a:1,tip:'把東西交給別人時，可以說 Here you are.',reward:'鈴聲暗號',end:'你搖了一下鈴鐺。小貓用鼻尖碰了碰你的手。',echo:'叮！你聽出阿橘的鈴聲暗號。牠從去年那棵樹後探出頭來。'}
    ],
    bridge:'小貓把你的紅鉛筆推回來了。跟牠說聲你好，再謝謝牠吧！',intro:'三句話，從見面一直用到說再見。',
    words:[['Hello!','你好！','cat'],['Thank you.','謝謝你。','heart'],['Bye!','再見！','balloon']],
    tasks:[
      {ask:'第一次遇見小貓，聽聽你說了什麼。',audio:'Hello!',options:['謝謝。','再見！','你好！'],a:2,hint:'Hello 在剛見面時說。',why:'看到朋友可以先說 Hello!'},
      {ask:'小貓幫你撿回鉛筆。這句話是什麼意思？',audio:'Thank you.',options:['謝謝你。','你好！','再見！'],a:0,hint:'別人幫忙時，記得說謝謝。',why:'Thank you. 可以拿來謝謝幫助你的人。'},
      {ask:'聽一聽，什麼時候用這句話？',audio:'Bye!',options:['收到禮物','要回家了','剛見面'],a:1,hint:'要分開時，揮揮手說 Bye!',why:'Bye! 是輕鬆的道別。'},
      {ask:'小晴學姊還在等你。挑一句話，謝謝她早上帶路。',audio:'Thank you.',options:['Hello!','Bye!','Thank you.'],a:2,hint:'找 Thank 開頭的那一句。',why:'Thank you. 謝謝你陪我找到回家的路。'}
    ],
    line:'Thank you.',meaning:'謝謝你。',beats:['尖尖的耳朵豎起來了。','小貓開心地呼嚕呼嚕。','牠走了兩步，又回頭看你。','學姊說：「看，今天你也接住了別人。」'],
    outro:'原來小貓叫阿橘。牠把鈴鐺推給你，像是說好了明年見。',close:'你把紅氣球舉得高高的，讓阿橘一路都看得見。',next:'隔年春天，動物遊行要開始了。領隊的阿橘，怎麼又躲到了那棵樹下？'
  }
];
