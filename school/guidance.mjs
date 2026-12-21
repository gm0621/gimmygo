// A streak is local to one notebook item and correction cycle. Hints alone
// never count as mistakes. Teaching steps are separate from graded attempts.
export const needsGuide=count=>count>=2;
export const streakAfter=(count,p)=>p.right<3?(count||0)+1:0;
export const validRetries=a=>Array.isArray(a)&&a.length===3&&a.every(v=>Number.isInteger(v)&&v>=0&&v<=99);

const step=(name,goal,prompt,choices,reason,retry,art,voice)=>
  ({name,goal,prompt,choices:choices.map(String),reason,retry,art,voice});
const plan=(focus,ask,check,steps)=>({parent:{focus,ask,check},steps});
function fractions(q,miss){
  const [d,n,k]=q.prompt.match(/\d+/g).map(Number);
  const bottomOnly=miss?.selected===n+'/'+(d*k);
  return plan(bottomOnly?'這次選到只改分母的分數。可以先確認孩子有沒有把塗色的格子一起細分。':
    '先確認孩子能不能分開數出全部格數和塗色格數，並說出為什麼塗色範圍不變。',
    '把一張紙分成 4 等份，塗 1 份，再把每份對半分。問「全部有幾小格？塗色有幾小格？」',
    '共 8 格、塗了 2 格。孩子能指著紙說「1/4 和 2/8 一樣大，只是切得更細」。',[
      step('數全部','一張紙分成 3 等份，先塗 2 份。每一份再切成 2 小格。','現在整張紙共有幾小格？',[6,3],
        '每一大份都變成 2 格，所以有 3 × 2 ＝ 6 格。','一欄有上、下兩格。手指從左數到右，兩排都要數。','split'),
      step('數塗色','分母數全部，分子只數塗色的部分。','原先塗的 2 份，現在變成幾小格？',[4,2],
        '兩份各有 2 格，塗色共有 2 × 2 ＝ 4 格。所以 2/3 ＝ 4/6。','遮住沒塗色的那欄。上下兩排各有幾格塗色？','filled'),
      step('換張紙','換張紙想一想。這次塗了 1/2，每份再平分成 3 格。','哪個分數和 1/2 一樣大？',['3/6','1/6','3/5'],
        '全部變成 6 格，塗色也變成 3 格。分子、分母一起乘 3，塗色範圍不變。','2 份都各切成 3 格。原來塗的那一份也一起切，試著數數看。','half')
    ]);
}
function rectangle(q){
  const square=q.prompt.includes('正方形'),compare=q.prompt.includes('兩張卡片');
  return plan(square?'先確認孩子能從繩長找出正方形的邊長，再用邊長算面積。':
    compare?'先確認孩子是否知道，周長相同的兩張卡片，面積還是可能不同。':'先分辨題目問繞一圈的長度，還是鋪滿裡面的大小。',
    '畫一個長 5、寬 2 公分的長方形。問「沿著邊走一圈要多遠？用 1 平方公分的紙片鋪滿要幾片？」',
    '四邊共 14 公分，裡面有 2 排、每排 5 片，共 10 片。請孩子指著邊和裡面各說一次。',[
      step('找邊線','每小格邊長 1 公分。手指沿著外框走，從起點走回起點。','要算周長，該數哪裡？',['四條外邊','裡面的格子'],
        '沿邊走一圈才是周長。','想像用緞帶圍住卡片，緞帶要貼在哪裡？','edge'),
      step('數格子','同一張卡片，改用小紙片鋪滿裡面。','一排 4 格，有 3 排。面積是多少？',['12 平方公分','14 平方公分'],
        '4 × 3 ＝ 12 平方公分。周長才是 4 ＋ 3 ＋ 4 ＋ 3 ＝ 14 公分。','算算 4 ＋ 4 ＋ 4，一排一排加起來。','area'),
      square?step('換正方形','正方形四條邊一樣長。','16 公分的繩子圍成正方形，面積是幾平方公分？',[16,4,64],
        '邊長 16 ÷ 4 ＝ 4，面積 4 × 4 ＝ 16 平方公分。','先把繩長平均分成 4 段，再算一個邊長乘另一個邊長。'):
      compare?step('比面積','兩張卡片的周長都是 12 公分。','甲長 5 寬 1，乙長 4 寬 2。哪張面積大？',['乙','甲','一樣大'],
        '甲是 5 格，乙有 8 格，所以乙比較大。','各算一次長乘寬，比較格數。'):
      step('換個尺寸','換成長 6、寬 2 公尺的菜園。','沿邊圍一圈，要多少公尺的網子？',[16,12,8],
        '兩條長、兩條寬，6 ＋ 2 ＋ 6 ＋ 2 ＝ 16 公尺。','只算 6 ＋ 2 還沒回到起點，再走一次長和寬。')
    ]);
}
function colors(q,miss){
  if(q.voice.startsWith('What color is the kite')){
    const words={red:'紅色',green:'綠色',pink:'粉紅色',purple:'紫色',blue:'藍色'};
    const a=q.voice.match(/It's (\w+)/)?.[1],b=Object.keys(words).find(w=>words[w]===miss?.selected)||'blue';
    if(Object.hasOwn(words,a)&&a!==b)return plan('先確認孩子有沒有抓到 What color 在問顏色，再分辨 '+a+' 和 '+b+'。',
      '用兩枝色鉛筆，念「'+a+'」和「'+b+'」。請孩子先指顏色，再換孩子念給你聽。',
      a+' 是'+words[a]+'，'+b+' 是'+words[b]+'。把筆交換位置再問一次。',
      [step('聽問題','What 是什麼，color 是顏色。','What color is the kite? 在問什麼？',['風箏的顏色','風箏的大小'],'What color 是問什麼顏色。','注意 color 這個字。',null,'What color is the kite?'),
       step('配顏色',a+' 是'+words[a]+'，'+b+' 是'+words[b]+'。','It’s '+a+'. 是哪一色？',[words[a],words[b]],'聽到 '+a+'，就是'+words[a]+'。','慢慢聽 it’s 後面的字。',null,"It's "+a+'.'),
       step('換個顏色','先聽完問題，再找顏色詞。','What color is the kite? It’s '+b+'.',[words[b],words[a]],b+' 是'+words[b]+'。','這次注意最後一個字，想想跟剛才一樣嗎？',null,"What color is the kite? It's "+b+'.')]);
  }
  const bag=q.voice.includes('bag');
  const first=q.voice.match(/^The ball is (\w+)/)?.[1];
  const mixed=first&&miss?.selected===({red:'紅色',green:'綠色',pink:'粉紅色',purple:'紫色'})[first];
  return plan(mixed?'題目問袋子，這次選到球的顏色。可以先確認孩子有沒有聽清楚在問哪個物品。':
    bag?'接連聽到兩個物品時，可以先確認孩子能否把物品和顏色配在一起。':'先確認孩子能不能聽出問的是顏色，再找出顏色詞。',
    '指著球和袋子，慢慢念「The ball is red. The bag is blue.」問「哪個字是袋子？袋子是什麼顏色？」',
    '孩子能指出 bag，回答 blue（藍色）。把兩句的順序對調，再請孩子指出袋子，確認沒有只記順序。',[
      step('認物品','ball 是球，bag 是袋子。先找物品，等等再聽顏色。','聽到 bag，要指哪一個？',['袋子','球'],
        'bag 是袋子，ball 是球。兩個字開頭很像，注意結尾。','背在肩上裝東西的是 bag。再聽一次最後的音。','objects','ball. bag.'),
      step('配顏色','red 是紅色，blue 是藍色。聽到 bag，就找跟它在同一句的顏色。','The ball is red. The bag is blue.\n袋子是什麼顏色？',['藍色','紅色'],
        'The bag is blue. 這一句把袋子和藍色配在一起。','先遮住 The ball 那句。慢慢念 The bag is ...，聽完最後一個字。','pair','The ball is red. The bag is blue.'),
      step('換個順序','兩個物品交換顏色了。先找到 bag，再聽顏色。','The bag is red. The ball is blue.\n這次袋子是什麼顏色？',['紅色','藍色'],
        'bag 和 red 在同一句。就算順序改了，還是先找要問的物品。','這次 bag 在第一句。只念那一句，想想 red 是什麼顏色。',null,'The bag is red. The ball is blue.')
    ]);
}
function height(){
  return plan('先確認孩子能把人名和 tall、short 配對，再聽清楚最後問的是誰。',
    '一隻手舉高、一隻手放低。念「Sam is short. Mia is tall. Who is tall?」請孩子用手勢回答。',
    '答案是 Mia。把兩人的身高對調再問，孩子能說出換成 Sam，也能指出 tall 是關鍵字。',[
      step('聽描述','tall 是高，short 是矮。跟著吉米果舉高手。','聽到 tall，要做哪個動作？',['手舉高','手放低'],'tall 代表個子高。','想像要摸到天花板。',null,'tall'),
      step('找名字','Mia is tall. Jo is short.','誰個子矮？',['Jo','Mia'],'Jo 和 short 在同一句。','先聽 short 前面的人名。',null,'Mia is tall. Jo is short.'),
      step('換人試試','聽清楚最後問的字。','Leo is tall. Ben is short. Who is tall?',['Leo','Ben'],'問題問 tall，Leo 是個子高的那位。','先看最後的 tall，再回去找同一個字。',null,'Leo is tall. Ben is short. Who is tall?')
    ]);
}

function example(q,alternative){
  const answer=q.choices[q.correct];
  const next=alternative.choices[alternative.correct];
  const keyword=q.reason.match(/聽到「(.+?)」，對應/)?.[1];
  const calc=q.reason.match(/(?:^|[。 ])(\d+(?:\.\d+)?) ([＋−×÷]) (\d+(?:\.\d+)?) ＝ ([\d.]+)。(?:$| )/);
  const en=!!q.voice||/[a-z]{2}/i.test(q.prompt);
  const method=keyword?'先聽出「'+keyword+'」的意思。':calc?'先分辨要用哪種運算，再算出答案。':q.hint;
  const intro=keyword?
    step('聽關鍵字',q.hint,'「'+keyword+'」對應哪個答案？',[answer,q.choices.find(c=>c!==answer)],
      q.reason,q.reason,null,keyword):
    calc?step('選方法',q.prompt,'依照題意，哪個算式可以用來解這一題？',
      [calc[1]+' '+calc[2]+' '+calc[3],calc[1]+' '+({'＋':'−','−':'＋','×':'＋','÷':'＋'})[calc[2]]+' '+calc[3]],
      q.reason,q.hint):
    step('找線索',q.prompt,'哪個方法可以幫我們解這題？',[q.hint,en?'只看句子的長短就決定':'只挑看起來最大的數字'],
      q.hint,en?'先慢慢念一遍，找出和題意有關的字。':'先說說題目要找什麼，再決定怎麼做。',null,q.voice);
  return plan('可以先和孩子確認這一步。'+method,
    '一起看「'+q.prompt.replaceAll('\n',' ')+'」'+(en?'請孩子慢慢念，問「哪個字幫你選答案？」':'遮住選項，問「你會先做哪一步？為什麼？」'),
    '參考答案是「'+answer+'」。'+q.reason+' 請孩子換句話教你一次。',[
      intro,
      step('一起試',q.hint,q.prompt,[answer,q.choices.find(c=>c!==answer)],q.reason,
        '一起看例題。'+q.reason+' 這題要選「'+answer+'」，請說說理由。',null,q.voice),
      step('換題確認','換一道題，先說出你的方法。',alternative.prompt,[next,...alternative.choices.filter(c=>c!==next)],
        alternative.reason,alternative.hint,null,alternative.voice)
    ]);
}

// Only a current curriculum item can supply teaching text or parent advice.
// A synced response is used solely to look up a known distractor.
export function guidePlan(pool,p,graded=[]){
  const miss=p?.mistakes?.find(m=>pool.some(q=>q.prompt===m.prompt));
  const q=pool.find(q=>q.prompt===miss?.prompt)||pool[0];
  if(!q||pool.length<3)return null;
  if(/^紙帶分成 \d+ 等份，塗了 \d+ 份。每份再平分成 \d+ 小格/.test(q.prompt))return fractions(q,miss);
  if(/^(兩張卡片的周長相同|一條 \d+ 公分的繩子圍成正方形|長方形.+長 \d+ 公尺、寬 \d+ 公尺。)/.test(q.prompt))return rectangle(q);
  if(/^(What color is the kite|The ball is \w+\. The bag is)/.test(q.voice))return colors(q,miss);
  if(/Who is (tall|short)\?/.test(q.voice))return height();
  const others=pool.filter(v=>v!==q);
  return example(q,others.find(v=>!graded.includes(v.prompt))||others[0]);
}

function shuffle(q){
  const choices=q.choices.slice();
  for(let i=choices.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [choices[i],choices[j]]=[choices[j],choices[i]];
  }
  return {...q,choices,correct:choices.indexOf(q.choices[q.correct??0]),id:crypto.randomUUID()};
}
export function startGuide(plan){
  return {steps:plan.steps.map(shuffle),index:0,retries:[0,0,0]};
}
export function answerGuide(g,choice){
  const i=g.index,q=g.steps[i],ok=choice===q.correct;
  if(ok)g.index++;
  else{
    g.retries[i]=Math.min(99,g.retries[i]+1);
    g.steps[i]=shuffle(q);
  }
  return {teaching:true,saved:true,correct:q.correct,finished:g.index===3,
    reason:ok?q.reason:g.retries[i]===1?q.retry:q.reason+' 再試一次，想想為什麼。'};
}
