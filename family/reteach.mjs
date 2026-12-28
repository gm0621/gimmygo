import {lessonLabel} from './foundations.mjs?v=89';

const wordMap={tall:['高個子','舉高手'],short:['矮個子','蹲低一點'],strong:['強壯的','秀出肌肉'],thin:['瘦瘦的','兩手靠近']};
const gameNames={
  strip:['果凍切切樂','星星巧克力'],
  person:['小小郵差','名牌偵探'],
  garden:['花園設計師','花園尋寶'],
  numbers:['水果小舖','果子市集'],calc:['水果小舖','果子市集'],
  word:['單字寶箱','單字偵探'],clue:['線索寶箱','線索偵探']
};
export function gameName(c){
  if(!c||!lessonLabel(c)||![1,2].includes(c.game))return;
  return gameNames[c.path][c.game-1];
}

const task=(name,goal,prompt,yes,no,reason,retry,art,voice)=>({
  name,goal,prompt,choices:[String(yes),String(no)],reason,retry,art,voice
});
const flip=(a,b,kind='flip')=>({kind,cards:[a,b]});
const jelly=(d,n,all=false)=>({kind:'jelly',d,n,all});

function cut(step,game){
  const food=game===1?'果凍':'巧克力';
  const count=task('只看一欄','把黃色'+food+'切成上下兩半。按一下，數一塊！',
    '黃色那一欄切開後，有幾小塊？',2,1,'上面一塊，下面一塊。一大塊變成兩小塊。',
    '先點黃色的上半塊，再點它的下半塊。',jelly(2,1));
  const pieces=task('裝進盒子','這盒有兩欄是黃色。把黃色的小塊都點亮！',
    '只算黃色，一共幾小塊？',4,2,'每欄 2 小塊。兩欄就是 2 ＋ 2 ＝ 4 塊。',
    '第一欄 2 塊。第二欄也要切開一起數。',jelly(3,2));
  const total=task('數整盒','每欄都切成兩塊。連白色的一起點亮。','3 欄共有幾小塊？',
    6,3,'每欄 2 塊，3 欄就是 2 ＋ 2 ＋ 2 ＝ 6 塊。','先數上排，再數下排。',jelly(3,2,true));
  const label=task('貼上標籤','整盒 6 小塊，黃色有 4 塊。上面放黃色，下面放全部。','哪張標籤寫對了？',
    '4/6','6/4','黃色 4 塊占全部 6 塊的 4/6。','先找下面寫 6 的標籤。',jelly(3,2));
  if(step===1)return [count,total];
  if(step===3)return [total,label];
  if(game===2)return [pieces,label];
  return [count,pieces];
}

// Pack whole columns into a box. The dimensions come from the teaching
// problem in the question bank, never from a submitted label or answer.
function dimensions(q){
  const paper=q.prompt.match(/分成 (\d+) 等份，塗了 (\d+) 份。每份再平分成 (\d+)/);
  const old=q.prompt.match(/和 (\d+)\/(\d+)/);
  if(!paper&&!old)return;
  const d=Number(paper?.[1]||old[2]),n=Number(paper?.[2]||old[1]);
  const k=Number(q.choices[q.correct].split('/')[1])/d;
  if(!Number.isInteger(k)||k<2||k>6||d<2||d>12||n<1||n>=d||n*k+'/'+(d*k)!==q.choices[q.correct])return;
  return {d,n,k};
}
// Rebuild the child's own fraction with cuttable strips. First count the
// whole tray, then the coloured pieces, before retrying the source item.
function sliceLesson(q,level,step){
  const size=dimensions(q);
  if(!size)return;
  const {d,n,k}=size;
  const art=all=>({kind:'slice',...size,all,assist:level==='rebuild'});
  const whole=task('切開整盤','每條切成 '+k+' 小塊。點一下切一條，連白色也要切。',
    '一共 '+d+' 條果凍，切好有幾小塊？',d*k,d,
    d+' 條，每條 '+k+' 塊，整盤有 '+(d*k)+' 塊。','先切一條看看，每條都要數 '+k+' 塊。',art(true));
  const part=task('找出黃色','只切黃色的 '+n+' 條，看看有幾小塊。',
    '黃色有 '+n+' 條，每條切成 '+k+' 塊。黃色一共有幾塊？',n*k,n,
    '黃色也要切，'+n+' × '+k+' ＝ '+(n*k)+' 塊。','一條有 '+k+' 塊，把每條的黃色小塊加起來。',art(false));
  return step===2?[part,whole]:[whole,part];
}
function chocolate(q,level){
  const size=dimensions(q);
  if(!size)return;
  const {d,n,k}=size;
  const box=(columns,target)=>({kind:'chocolate',d:columns,n:target,k,assist:level==='rebuild'});
  const order='每條有 '+k+' 格，請裝 '+n+' 條巧克力。';
  const one=task('試裝一條','先裝一條，數數上面的星星。','一條巧克力有幾格？',
    k,k+1,'每條有 '+k+' 格。','從上往下數，一顆星算一格。',box(2,1));
  const pack=task('星星訂單',order,'裝好的巧克力共有幾格？',n*k,n,
    n+' 條各有 '+k+' 格，共 '+(n*k)+' 格。','把每一條的星星都算進去。',box(d,n));
  const label=task('貼上盒標',order,'整盒有 '+(d*k)+' 格，裝好的部分占整盒多少？',
    n*k+'/'+(d*k),n+'/'+(d*k),'上下都要算小格，裝了 '+(n*k)+' 格，整盒有 '+(d*k)+' 格。',
    '先數星星，再看整個盒子。',box(d,n));
  return level==='rebuild'?[one,pack]:[pack,label];
}

function post(q,step,game){
  const pair=q.voice?.match(/^Ben is (tall|short|strong|thin)\. Lily is (tall|short|strong|thin)\.$/);
  const word=pair?.[2]||q.voice?.match(/(tall|short|strong|thin)\.$/)?.[1];
  if(!word||wordMap[word][0]!==q.choices[q.correct])return;
  const other=pair?.[1]||Object.keys(wordMap).find(w=>w!==word&&q.choices.includes(wordMap[w][0]));
  if(!other||other===word)return;
  const recipient=pair?'Lily':q.voice.includes('Ben')?'Ben':'我';
  const who=recipient==='Ben'?'Mia':'Ben';
  const actor=recipient==='我'?'I':recipient;
  const sentence=actor+(actor==='I'?' am ':' is ')+word+'.';
  const a=[recipient,word],b=[who,other];
  const mail=game===1?'信封':'名牌';
  const cards=flip(...(game===1?[b,a]:[a,b]),'post');
  const find=task('找收件人','小郵差，找找 '+recipient+' 的'+mail+'。點開看看！',
    '這封信要交給誰？',recipient,who,'先看名字，找到 '+recipient+' 才讀裡面的字。','先遮住 '+who+'，只看另一張。',cards,
    recipient==='我'?'I':recipient);
  const link=task('名字配單字','點開 '+recipient+' 的'+mail+'，另一張先蓋住。',recipient+' 的'+mail+'裡是哪個字？',
    word,other,sentence+' '+word+' 就是「'+wordMap[word][0]+'」。',
    '只念 '+recipient+' 那一張。'+sentence,cards,sentence);
  const act=task('動作密碼','模仿吉米果，跟我'+wordMap[word][1]+'！',
    word+' 要做哪個動作？',wordMap[word][1],wordMap[other][1],word+' 是「'+wordMap[word][0]+'」。',
    '翻開 '+word+' 卡找動作。',flip([word,wordMap[word][1]],[other,wordMap[other][1]]),word);
  const meaning=task('翻出意思','把動作換成中文，再對照卡背。',sentence+' 說的是什麼特徵？',
    wordMap[word][0],wordMap[other][0],sentence+' '+word+' 是「'+wordMap[word][0]+'」。',
    '想一想剛才做的動作。',flip([other,wordMap[other][0]],[word,wordMap[word][0]]),sentence);
  if(step===2)return [act,meaning];
  if(step===3||game===2)return [link,meaning];
  return [find,link];
}

function garden(q,step,game){
  const edge=/圍網|柵欄/.test(q.prompt);
  const art={kind:game===2?'trail':'tiles',edge};
  const a=task('走一走',edge?'小花園要圍籬笆。手指沿著橘色的邊走一圈。':'小花園要鋪草皮。點亮每一塊地。',
    edge?'量籬笆要看哪裡？':'鋪草皮要看哪裡？',edge?'外圍':'裡面',edge?'裡面':'外圍',
    edge?'籬笆沿著外框，算周長。':'草皮鋪滿裡面，算面積。','想想要繞一圈，還是填滿？',art);
  const b=task('花園巡邏',edge?'長 3 公尺、寬 2 公尺。點四邊，走回起點。':'一格 1 平方公尺。點亮兩排草地。',
    edge?'四條邊加起來幾公尺？':'草地有幾平方公尺？',edge?10:6,edge?5:10,
    edge?'兩條長、兩條寬。3 ＋ 2 ＋ 3 ＋ 2 ＝ 10 公尺。':'兩排各 3 格，3 ＋ 3 ＝ 6 平方公尺。',
    edge?'走過一長一短，還要走回起點。':'先數上面 3 格，再加下面 3 格。',art);
  const c=task('挑工具','翻開兩個工具箱，看看各有什麼用。',edge?'量外框，拿哪個工具？':'鋪滿裡面，拿哪個工具？',
    edge?'繩子':'方格紙',edge?'方格紙':'繩子','繩子量一圈，方格紙數面積。','想想是一條邊，還是一塊地。',flip(['繩子','沿著外框'],['方格紙','蓋滿裡面']));
  return step===1?[c,a]:step===2?[a,b]:[c,b];
}

const operations={
  '＋':['兩籃合起來','2 ＋ 1','2 − 1','2 顆再加 1 顆。',3,1,['🍎🍎','🍏']],
  '−':['拿走 1 顆','3 − 1','3 ＋ 1','原有 3 顆，吃掉 1 顆。',2,4,['🍎🍎🍎','吃掉 🍎']],
  '×':['一樣多的兩袋','3 × 2','3 ＋ 2','每袋 3 顆，有 2 袋。',6,5,['🍎🍎🍎','🍏🍏🍏']],
  '÷':['平均分給兩個人','6 ÷ 2','6 − 2','6 顆平分成 2 袋。',3,4,['🍎🍎🍎','🍏🍏🍏']]
};
function fruit(steps,q,stage,game){
  const sign=(steps[0].name==='選算式'?steps[0]:steps[1]).choices[0].match(/ [＋−×÷] /)?.[0].trim();
  const op=operations[sign];
  if(!op)return;
  const [action,math,rival,story,answer,other,images]=op;
  const art=flip(['第一袋',images[0]],[sign==='−'?'點心時間':'第二袋',images[1]]);
  const one=task('水果任務',story,action+'，用哪個算式？',math,rival,story+'可以用 '+math+'。','先翻卡，想想每一袋代表什麼。',art);
  const two=task('分一分',story,math+' ＝ ？',answer,other,math+' ＝ '+answer+'。',sign==='÷'?'只數其中一袋。':'試著用手指一顆一顆數。',art);
  if(stage===1&&game===1)return [one,two];
  const rule=steps[0].name==='選算式'?steps[0]:steps[1];
  const bridge={...rule,name:'搭回原題',goal:q.prompt,art:flip(['小例子',math],['找方法',rule.retry])};
  return stage===3||game===2?[two,bridge]:[one,bridge];
}

function detective(q,steps,step,math){
  const [first,second]=steps;
  const clue=first.choices[0],right=q.choices[q.correct];
  const wrong=q.choices.find(x=>x!==right);
  const key=first.name==='圈出關鍵字'?clue:q.voice||q.prompt;
  const find={...first,name:'找線索',choices:first.choices.slice(0,2),
    art:flip(['看題目',q.prompt],['小提醒',first.retry])};
  const match={...second,name:'翻牌配對',choices:second.choices.slice(0,2),
    art:flip(['線索',key],['想一想',q.hint||second.reason])};
  const judge=task('幫我檢查',q.prompt,'吉米果選了「'+wrong+'」。你也會這樣選嗎？',
    '我會換一個','我也這樣選','這題要選「'+right+'」。'+q.reason,'翻開第二張卡，對照一下。',
    flip(['題目',key],['提示',q.hint||q.reason]),math?null:q.voice);
  return step===3?[match,judge]:step===2?[find,judge]:[find,match];
}

// The game is a server decision. The saved attempt chooses a bank item or
// one of its distractors, never the copy shown on a card.
export function playLesson(p,model,steps,path,eligible,level='challenge',game=p?.coach?.game===1?2:1,switchGame=false){
  if(!eligible||!p||p.success||!lessonLabel(p.coach||{})||model.focus==='review')return;
  if(p.coach.game!=null&&!gameName(p.coach))return;
  const {q,picked,focus,spec}=model;
  if(p.coach.topic!==spec.id)return;
  const math=spec.subject==='math';
  if(![1,2].includes(game))return;
  let step=p.coach.path===path?p.coach.basic:1;
  const retry=p.guideRetries.indexOf(Math.max(...p.guideRetries));
  const stuck=p.guideRetries[retry]>0;
  if(stuck&&retry===2)step=3;
  if(path==='strip'){
    const part=q.prompt.match(/分成 (\d+) 等份，塗了 (\d+) 份。每份再平分成 (\d+)/);
    if(focus==='miss'&&part&&picked.endsWith('/'+(part[1]*part[3])))step=2;
    else if(!stuck)step=3;
  }else if(path==='person'){
    const pair=/^Ben is \w+\. Lily is /.test(q.voice);
    if(!pair)step=2;
    else if(!stuck||step===2)step=1;
  }else if(path==='garden'&&focus==='miss'){
    const size=q.prompt.match(/長 (\d+) 公尺、寬 (\d+) 公尺/);
    if(size){
      const x=Number(size[1]),y=Number(size[2]);
      if(Number(picked)===x+y)step=2;
      else if(Number(picked)===x*y||Number(picked)===2*(x+y))step=1;
    }
  }
  let actions;
  if(path==='strip')actions=(game===2?chocolate(q,level):switchGame&&sliceLesson(q,level,step))||cut(step,game);
  if(path==='person')actions=post(q,step,game);
  if(path==='garden')actions=garden(q,step,game);
  if(path==='calc'||path==='numbers')actions=fruit(steps,q,step,game);
  actions??=detective(q,steps,step,math);
  if(game===2){
    // The second game is a two-sided matching board, not another deck
    // of reveal cards. A name and its attribute must be matched together.
    for(const t of actions){
      const art=t.art;
      if(!['post','flip'].includes(art?.kind))continue;
      t.art={kind:'pairs',cards:art.cards,assist:level==='rebuild'};
      if(path==='person'){
        t.goal=t.name==='動作密碼'?'配對單字和動作，做做看。':t.name==='名字配單字'?
          (q.voice||t.goal):'把英文和中文配在一起。';
        if(t.name==='名字配單字'&&q.voice)t.voice=q.voice;
        if(t.name==='翻出意思')t.name='配對意思';
        t.retry='先選左邊的名牌，再找右邊的搭檔。';
      }else{
        t.goal=t.goal.replace('翻開兩個工具箱，看看各有什麼用。','把工具和用途配在一起。');
        t.retry=t.retry.replace('先翻卡','先配對').replace('翻開第二張卡','配好第二組');
      }
    }
  }
  const third={...steps[2],name:'最後一顆星',goal:'把剛才的方法用在這一題，選出最合適的答案。',
    choices:[q.choices[q.correct],picked]};
  if(level==='transfer'){
    third.choices=q.choices.slice();
    third.correct=q.correct;
    third.retryArt=third.art;
    third.art=null;
    third.goal='收起線索，自己再試上次那一題。';
  }
  return {steps:[...actions,third],stage:step,game,title:gameName({path,basic:step,game})};
}
