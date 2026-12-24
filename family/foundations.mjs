// Record one observation per completed round. A dozen retries on the same
// question are still just one observation. Keep the teaching and marking
// stages separate. Nothing in the learner's text is copied into a lesson.
export function trackRounds(recent,note,p,vote){
  const unit=note.unit;
  if(!vote||p.right===3){recent.delete(unit);return}
  const last=recent.get(unit)||[];
  const same=last.at(-1)?.coach.topic===p.coach.topic;
  const rows=[...(same?last:[]),p].slice(-3);
  recent.set(unit,rows);
  return rows;
}

export function guideKind(steps){
  const labels={'看整條':'strip','指一指':'garden','先找主角':'person','圈出關鍵字':'word',
    '找數字':'numbers','選算式':'calc','找線索':'clue'};
  return labels[steps[0].name]||'clue';
}

const stages={
  strip:['找出每大格切成幾份','數出塗色的小格','把塗色和全部寫成分數'],
  garden:['分清外框和裡面','選周長或面積的算法','把數字和單位放回題目'],
  person:['找出題目問的人','把形容詞和動作配對','把人名和特徵放回整句'],
  word:['找出關鍵字','配對字詞和意思','聽懂完整句子'],
  numbers:['找出題目給的數量','分清合起來或拿走','把數量放進算式'],
  calc:['選出第一個算式','算出題目要的量','自己重做整題'],
  clue:['找出題目線索','用線索選答案','自己重做整題']
};
export function lessonLabel({path,basic}){
  if(typeof path==='string'&&Object.hasOwn(stages,path)&&[1,2,3].includes(basic))
    return stages[path][basic-1];
}

const questions={
  strip:['孩子能分清原本有幾大格，以及每一大格又被切成幾小格嗎？',
    '孩子可能數了原來塗色的欄數。紙帶切細後，黃色的部分也要一格一格重新數。',
    '請確認孩子能分清分子記錄塗色格數，分母記錄全部格數。'],
  person:['孩子可能聽到形容詞就先選了。試著先找出題目問誰，再讀那個人的句子。',
    '先確認孩子能單獨聽懂形容詞，再放回句子裡。',
    '單字放回兩個人的句子後，孩子還能把特徵和人名配對嗎？'],
  garden:['先看看孩子能不能指出圍一圈和鋪滿分別要量哪裡。',
    '孩子能分清何時要把四條邊相加，何時要數裡面的格子嗎？',
    '算完後，請孩子說出算的是長度還是面積，確認單位有沒有跟著換。']
};
const tags=(...words)=>({kind:'tags',words});
const strip=(n,d,k,paint=true)=>({kind:'strip',n,d,k,paint});
function task(name,goal,prompt,yes,no,reason,retry,art,voice){
  return {name,goal,prompt,choices:[String(yes),String(no)],reason,retry,art,voice};
}
function plan(steps,ask,help,check){return {steps,ask,help,check}}

function fractions(step){
  const all=task('數全部','一條紙帶有 3 大格。每格切成上下 2 小格。','連白色一起數，整條有幾小格？',
    6,3,'上面 3 格、下面 3 格，3 ＋ 3 ＝ 6 格。','手指先從左到右數上排，再數下排。',strip(1,3,2,false));
  const yellow=task('數黃色','先遮住白色，只看黃色的地方。','黃色有 2 欄，每欄 2 小格。共有幾小格？',
    4,2,'一欄 2 格，兩欄是 2 ＋ 2 ＝ 4 格。','每個咖啡色小點代表一小格。點一下，數一下。',strip(2,3,2));
  if(step===2)return plan([
    task('只看一欄','一格黃色紙切成上下兩半，顏色沒有消失。','這一欄有幾小格是黃色？',
      2,1,'上、下都還是黃色，所以是 2 小格。','沿著虛線看，上面和下面各有一點。',strip(1,2,2)),yellow],
    '畫 3 個一樣大的格子，塗黃前 2 格。橫畫一條線，把每格平分。問「只看黃色，現在有幾小格？」',
    '如果孩子說 2，先遮住白色，再請他一格點一下。問「下排是不是也有顏色？」',
    '孩子能數出 4 格，說出 2/3 和 4/6 塗的一樣多。再只塗 1 格試試，應該是 1/3 ＝ 2/6。');
  if(step===3)return plan([yellow,
    task('排好位置','全部 6 小格，有 4 格塗黃。上面寫塗色，下面寫全部。','黃色占整條的幾分之幾？',
      '4/6','6/4','上面是黃色的 4，下面是全部的 6。','先指著全部的 6 小格。哪個分數下面是 6？',strip(2,3,2))],
    '拿 6 個瓶蓋，翻面 4 個。問「翻面的有幾個？全部幾個？分數怎麼寫？」',
    '如果上下寫反，先畫一條線，請孩子把全部的數量填在線下。',
    '先說出 4/6。改翻 2 個，孩子能自己改成 2/6，並說出為什麼下面還是 6。');
  return plan([
    task('看一大格','先看最左邊一欄，虛線把一大格切開。','一大格被切成幾小格？',2,3,
      '上面一小格，下面一小格。每大格都分成 2 份。','遮住右邊兩欄，沿著數字往下數。',strip(1,3,2,false)),all],
    '把紙折成 3 欄，再橫對折。攤開問「一欄有幾小格？三欄共有幾小格？」',
    '先遮住兩欄，讓孩子數出 2 格，再逐欄打開，一起數 2、4、6。',
    '孩子能說出每欄 2 格、共 6 格。改成 4 欄再對折，能說出 8 格。');
}

function people(step,q){
  const pair=task('配對人名','先讀人名，再跟著讀同一句的特徵。','Ben is tall. Mia is short.\n誰個子高？',
    'Ben','Mia','Ben 和 tall 在同一句。','先遮住 Mia 那一句，找找 tall 前面的人名。',tags('Ben is tall.','Mia is short.'),'Ben is tall. Mia is short.');
  const move=task('做動作','tall 把手舉高，short 把手放低。','聽到 short，手要往哪裡？',
    '放低','舉高','short 是個子矮，手放低。','想想舉高是 tall，那 short 呢？',tags('tall ↑','short ↓'),'short');
  if(step===2&&/thin\.$/.test(q.voice))return plan([move,
    task('認識 thin','thin 是瘦瘦的。把雙手靠近一點。','聽到 thin，手要怎麼做？','雙手靠近','舉高雙手',
      'thin 是瘦瘦的，tall 是個子高。','看兩手間的距離縮小。',tags('thin','tall'),'thin')],
    '和孩子約定 thin 雙手靠近、tall 舉高。輪流說兩個詞，請孩子做動作。',
    '先示範一次 thin，讓孩子跟著做再說一次。',
    '換孩子說英文，家長故意做錯動作，孩子能發現並示範正確的動作。');
  if(step===2&&/(tall|short)\.$/.test(q.voice))return plan([move,
    task('反過來想','這次把手往上舉。','個子高可以用哪個字？','tall','short',
      'tall 是高，short 是矮。','想像伸手摸天花板。',tags('tall ↑','short ↓'),'tall. short.')],
    '把手舉高說 tall，放低說 short。再說一個詞，讓孩子只做動作。',
    '如果兩個詞記反了，先用舉高的手幫孩子記住 tall。',
    '家長做動作讓孩子用英文說，換順序也能說出 tall 和 short。');
  if(step===2)return plan([move,
    task('換一個詞','strong 是強壯的。彎起手臂，秀出肌肉。','聽到 strong，要做哪個動作？','秀肌肉','把手舉高',
      'strong 是強壯，舉高表示 tall。','想想誰最有力氣。',tags('strong','tall'),'strong')],
    '和孩子約定 tall 舉高、short 放低、strong 秀肌肉。打亂順序念一次，請孩子只做動作。',
    '先只留 tall 和 short 兩個動作，答對兩次再加回 strong。',
    '孩子能聽詞做動作，也能看你做動作說出英文。');
  const name=task('先看問誰','Ben 和 Mia 都在這裡。先用手點一下 Mia。','要找 Mia 的特徵，先看哪張名字卡？',
    'Mia','Ben','先找 Mia，其他人的句子先遮住。','找 M 開頭的名字。',tags('Ben','Mia'),'Mia');
  return plan([step===3?move:name,pair],
    '寫兩張卡「Ben is short.」「Mia is tall.」問「要找 Mia，先指哪張卡？Mia 是高還是矮？」',
    '如果選到 Ben，先遮住他的卡，讓孩子圈出 Mia，再從左到右慢慢念完這一句。',
    '孩子能指出 Mia 和 tall。接著把兩張卡的特徵交換，問「現在誰高？」能改答 Ben。');
}

function garden(step,edge){
  const art={kind:'garden',x:3,y:2,edge};
  const point=task('比一比',edge?'沿橘色外框繞一圈，走回起點。':'用綠色小方格把裡面鋪滿。',
    edge?'圍上緞帶，要量哪裡？':'貼滿小紙片，要看哪裡？',edge?'外框':'裡面',edge?'裡面':'外框',
    edge?'外框一圈的長度叫周長。':'鋪滿的大小叫面積。','用手指比比看，要沿邊走，還是填滿？',art);
  const count=edge?task('走四邊','上、下各 3 公尺，左、右各 2 公尺。','走一圈是幾公尺？',10,5,
    '3 ＋ 2 ＋ 3 ＋ 2 ＝ 10 公尺。','走完一長一短才到對角，再走兩邊才能回家。',art):
    task('一排排數','每排 3 格，共 2 排。','鋪滿要幾格？',6,5,'3 ＋ 3 ＝ 6 格。','上排有 3 格，下面還有一排。',art);
  const unit=task('找單位',edge?'量長度用公尺。':'每小格是 1 平方公尺。',edge?'一圈的長度用哪個單位？':'鋪滿的面積用哪個單位？',
    edge?'公尺':'平方公尺',edge?'平方公尺':'公尺','邊量長度，格子量面積。','一條線和一塊紙，哪一個有面積？',art);
  return plan(step===3?[count,unit]:step===2?[task('拆小步',edge?'上、下兩條邊都長 3 公尺。':'每排有 3 格。',
    edge?'只走上、下兩邊，共幾公尺？':'兩排要怎麼加？',edge?6:'3 ＋ 3',edge?3:'3 ＋ 2',
    '兩個 3 要相加。','用手指分別點出兩個 3。',art),count]:[point,count],
    '畫長 3、寬 2 公分的長方形。問「手指沿邊走一圈有多長？換成貼滿 1 平方公分的貼紙，要幾張？」',
    '用橘筆描外框，再用綠筆塗滿，讓孩子指一指要量的是哪裡。',
    '能說出周長 10 公分、面積 6 平方公分。把紙轉向後，兩個答案都一樣。');
}

function arithmetic(step,op){
  const [story,why,small,other,answer,trap,action]={
    '＋':['有 3 顆，再放 2 顆','兩堆合起來','3 ＋ 2','3 − 2',5,1,'從 3 往前數 2 下，4、5。'],
    '−':['有 5 顆，拿走 2 顆','從原來的數量拿走一些','5 − 2','5 ＋ 2',3,7,'從 5 倒數 2 下，4、3。'],
    '×':['有 3 包，每包 2 顆','每一包都一樣多','2 × 3','2 ＋ 3',6,5,'排成 3 包，2 ＋ 2 ＋ 2 ＝ 6。'],
    '÷':['有 6 顆，平分到 3 個碗','每個碗都要分到一樣多','6 ÷ 3','6 − 3',2,3,'每碗先放 1 顆，再各放 1 顆，就分完了。']
  }[op];
  const art=tags(story);
  const select=task('想想動作',story+'。',op==='÷'?'要算每碗幾顆，怎麼列式？':'要算現在共有幾顆，怎麼列式？',
    small,other,why+'，可以用 '+op+'。',why+'。',art);
  const count=task('動手排排看',story+'。',small+' ＝ ？',answer,trap,action,action,tags(small));
  const fill=task('換個位置',action,'哪一個算式等於 '+answer+'？',small,other,small+' ＝ '+answer+'。',why+'。',tags(String(answer)));
  return plan(step===3?[count,fill]:step===2?[task('認識符號',story+'。',why+'，用哪個符號？',
    op,other.split(' ')[1],small+' ＝ '+answer+'。',why+'。',art),count]:[select,count],
    '拿幾顆豆子示範「'+story+'」。請孩子邊做動作，邊說要用什麼算式。',
    '先不寫算式，一起排排看。'+action,
    '孩子能說出 '+small+' ＝ '+answer+'，也能說出理由。'+why+'。');
}

function basics(q,math,step){
  const correct=q.choices[q.correct],other=q.choices.find(c=>c!==correct);
  const hint=q.hint||q.reason,words=q.voice||q.prompt;
  const word=!math&&q.reason.match(/聽到「([^」]+)」，對應/)?.[1];
  const number=math&&q.prompt.match(/\d+(?:\.\d+)?/)?.[0];
  const op=math&&(q.reason.match(/\d+(?:\.\d+)?\s*([＋−×÷])\s*\d+(?:\.\d+)?\s*[＝=]/)?.[1]||
    (/要用加法|合起來用加法/.test(hint)?'＋':/要用減法|拿走用減法/.test(hint)?'−':null));
  if(op)return arithmetic(step,op);
  const clue=word&&words.toLowerCase().includes(word.toLowerCase())?word:
    !math?words.match(/[a-z]+(?:['’][a-z]+)?/i)?.[0]:number;
  const rival=math?[1,2,3,4,5,6,7,8,9,10,100].map(String).find(x=>!words.includes(x)):
    ['apple','red','Monday','zoo'].find(x=>!words.toLowerCase().includes(x.toLowerCase()));
  const look=clue&&rival?task(math?'找一個數量':'找一個字',words,math?'題目裡出現哪個數字？':'你有看到哪個字或詞？',
    clue,rival,'先找到「'+clue+'」，再想想它在題目中的意思。','慢慢指著題目找「'+clue+'」。',tags(String(clue)),q.voice):
    task('慢慢讀一次',words,'可以先試哪個方法？',hint,'只看選項的長短猜答案',hint,hint,null,q.voice);
  const model=task('一起配對',word?word+' 的意思是「'+correct+'」。':q.reason,
    word?'哪個意思和 '+word+' 配成一對？':q.prompt,correct,other,q.reason,hint,word?tags(word):null,word||q.voice);
  const check=task('換你判斷',q.prompt,'有人選了「'+other+'」。你會同意嗎？','先換一個答案','我也會這樣選',
    q.reason,'一起看解法。'+q.reason,null,q.voice);
  return plan(step===3?[model,check]:step===2?[look,{...model,name:'對照例子'}]:[look,model],
    '先把選項遮起來，讀「'+q.prompt.replaceAll('\n',' ')+'」'+(math?'請孩子指一個已知條件，說說題目要找什麼。':'請孩子指出一句或一個字，說說它的意思。'),
    '先給一個小提示。'+hint,
    '能自己選出「'+correct+'」並說出原因。'+q.reason);
}

// Use only distractors in the current public question bank. Count affected
// rounds, never individual clicks. No diagnosis from one lucky/unlucky pick.
function pattern(p,kind,pool){
  for(const m of p.mistakes){
    const q=pool.find(t=>t.prompt===m.prompt);
    if(!q||!q.choices.includes(m.selected)||m.answer!==q.choices[q.correct]||m.answer===m.selected)continue;
    if(kind==='strip'){
      const a=q.prompt.match(/分成 (\d+) 等份，塗了 (\d+) 份。每份再平分成 (\d+)/);
      if(a&&m.selected===a[2]+'/'+(a[1]*a[3]))return '分母跟著變了，分子還是原來的數字';
    }
    if(kind==='garden'){
      const a=q.prompt.match(/長 (\d+) 公尺、寬 (\d+) 公尺/);
      if(a&&Number(m.selected)===Number(a[1])+Number(a[2])&&/圍網/.test(q.prompt))return '只加了一條長邊和一條短邊';
    }
    if(kind==='person'){
      const a=q.voice?.match(/^Ben is (\w+)\. Lily is /);
      if(a&&q.prompt.includes('哪個特徵屬於 Lily')&&m.selected===({tall:'高個子',short:'矮個子',thin:'瘦瘦的',strong:'強壯的'})[a[1]])
        return '題目問 Lily，選到了 Ben 的特徵';
    }
  }
}

// Both the parent letter and the private session call this with the same
// three eligible rounds. Basic lessons have a different order, so don't mix
// their retry indices into the original lesson's steps.
export function foundation(rows,kind,q,pool,math){
  if(rows?.length!==3||!q)return;
  const last=rows.at(-1);
  const regular=rows.filter(p=>!p.coach.basic&&(p.coach.path===kind||p.coach.path===undefined));
  const counts=[0,1,2].map(i=>regular.filter(p=>p.guideRetries[i]>0).length);
  const times=Math.max(...counts);
  const examples=rows.map(p=>pattern(p,kind,pool)).filter(Boolean);
  const signs=examples.length>=2?examples[0]:null;
  const intro='連續 3 回都有答錯。';
  let observed=intro,step=0;
  const repeat=last.coach.path===kind&&[1,2,3].includes(last.coach.basic);
  if(repeat&&last.guideRetries.some(Boolean)){
    const i=last.guideRetries.findIndex(n=>n>0);
    step=i===2?3:last.coach.basic;
    observed+='上回基礎引導的第 '+(i+1)+' 步重試了 '+last.guideRetries[i]+' 次。';
  }else if(repeat){
    step=3;
    observed+='上回基礎引導都一次答對，換成獨立練習時還有錯題。';
  }else if(times>=2){
    step=counts.indexOf(times)+1;
    const named=regular.filter(p=>p.guideRetries[step-1]).every(p=>p.coach.path===kind);
    observed+='有 '+times+' 回在第 '+step+' 步'+(named?'「'+stages[kind][step-1]+'」':'')+'需要重試。';
  }else if(signs){
    step=kind==='person'?1:2;
  }
  if(signs)observed+='有 '+examples.length+' 回出現「'+signs+'」。';
  const label=stages[kind][(step||1)-1];
  const focus=step?(questions[kind]?.[step-1]||'請先陪孩子練「'+label+'」，再把這一步放回原題試試。'):'目前還看不出固定卡點，先從「'+label+'」確認。';
  const lesson=kind==='strip'?fractions(step):kind==='person'?people(step,q):
    kind==='garden'?garden(step,/圍網|柵欄/.test(q.prompt)):basics(q,math,step);
  return {...lesson,step:step||1,label,observed,focus,identified:!!step};
}
