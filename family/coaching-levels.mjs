export const ratings={mastered:'已經會了',support:'需要提示',retry:'還不太懂'};
const levels={model:'一起拆小步',clue:'留一個提示',check:'換題確認',stretch:'進階挑戰'};

export function adjustment(t){
  const {level,solo,helped,right,total,fixed,attempts}=t.evidence;
  const observations=[];
  if(solo)observations.push(`${solo} 項練習能獨立完成`);
  if(helped)observations.push(t.evidence.reviewMiss?'到期複習時有題目答錯':t.evidence.quizMiss?'初次做週報練習時曾答錯':`${helped} 項練習用過提示或重試`);
  if(total)observations.push(`模擬考答對 ${right}/${total} 題`);
  if(attempts)observations.push(`訂正或重做答對 ${fixed}/${attempts} 次`);
  const record=observations.length?observations.join('，'):'尚無這個單元的新作答紀錄';
  const open=t.pending?`還有 ${t.pending} 題待訂正${t.skips?'（含 '+t.skips+' 題漏答）':''}。`:'';
  const stuck=helped||right<total||fixed<attempts;
  // A correction alone is encouraging, but not a new independent attempt.
  const ready=!stuck&&!t.pending&&(solo||right);
  let mode;
  if(level==='retry')mode=ready?'clue':'model';
  else if(level==='support')mode=ready?'check':stuck?'model':'clue';
  else mode=ready?'stretch':stuck?'clue':'check';
  const reason=`上份週報選了「${ratings[level]}」。本週${observations.length?'有 ':''}${record}。${open}`;
  return {mode,label:levels[mode],reason};
}

// Worked examples for visual and listening lessons. Keep the two answers
// with their questions so switching levels never reuses an unrelated diagram.
const sets={
  m95:{
    model:['先分辨邊線和裡面','拿一本書，沿封面描一圈，再把手掌放在封面上。問「貼一圈緞帶，要量四條邊，還是數裡面的格子？」',
      '讓手指沿著書邊走，碰到角就轉彎。','要量四條邊。沿邊一圈是周長，蓋滿封面才看面積。',
      '如果要用色紙蓋住整個封面，要看周長還是面積？','面積。孩子能用手指出整片封面就好。'],
    clue:['先畫出要量的地方','長 6 公分、寬 2 公分的卡片要圍一圈緞帶。提醒「先標出兩條一樣長的邊」。總共要幾公分？',
      '還有兩條短邊，分別是多長？','6＋6＋2＋2＝16 公分。長邊和短邊各有兩條。',
      '換一張長 5 公分、寬 2 公分的卡片，這次請孩子自己算一圈。','5＋5＋2＋2＝14 公分。能自己算進四條邊就好。'],
    check:['分兩次算，別漏掉單位','一塊長 7 公尺、寬 3 公尺的菜圃，圍一圈籬笆要多長？鋪滿草皮要多大？',
      '哪個要沿著邊走？哪個要把中間填滿？','籬笆長（7＋3）×2＝20 公尺。草皮面積 7×3＝21 平方公尺。',
      '長 6 公尺、寬 4 公尺的新菜圃也要鋪滿。要多少草皮？','6×4＝24 平方公尺。請孩子說出為什麼這次用平方公尺。'],
    stretch:['周長一樣，面積也一樣嗎？','兩張卡片，一張長 7、寬 3，另一張長 6、寬 4，單位都是公分。各用 20 公分緞帶剛好圍一圈，哪張要用更多色紙才能蓋滿？',
      '先說說緞帶量的是什麼，再分別算出兩張卡片裡面有幾格。','7×3＝21，6×4＝24。第二張要多 3 平方公分。周長相同，面積可以不同。',
      '同一條 20 公分的緞帶改圍成正方形，每邊幾公分？面積又是多少？','20÷4＝5 公分，5×5＝25 平方公分。能說出面積又增加了 1 平方公分。']
  },
  height:{
    model:['先聽懂一個詞','Mia is tall.','說 tall 時把手舉高。問孩子「Mia 個子高還是矮？」','Mia 個子高。再念一次，讓孩子聽到 tall 時把手舉高。',
      'Tom is short.','Tom 個子矮。孩子聽到 short 時把手放低就可以。'],
    clue:['聽名字，配一個手勢','Ben is short. Amy is tall. Who is short?','聽到 short 時把手放低，問孩子剛才聽到了誰的名字。',
      'Ben is short.（Ben 個子矮。）先答 Ben，再跟著說整句。','Amy is short. Ben is tall. Who is short?','Amy is short. 這次不做手勢也能答出 Amy。'],
    check:['換人名，自己找線索','Sam is tall. Eva is short. Who is short?','先分兩句念，請孩子聽 short 前面是哪個名字。',
      'Eva is short.（Eva 個子矮。）','Eva is tall. Sam is short. Who is short?','Sam is short. 聽出描述對調，能自己回答 Sam。'],
    stretch:['聽三個名字，再用整句回答','Mia is tall. Ben is short. Tom is tall. Who is short?','用三個手指代表三人，每聽到一個名字就指一下。',
      'Ben is short. 只有 Ben 的描述是 short。','Mia is tall. Ben is short. Tom is tall. Who is tall?','Mia and Tom are tall. 也可以分兩句說 Mia is tall. Tom is tall. 能找出兩個人就成功。']
  },
  m96:{
    model:['先找出一半','把一張紙對折再攤開，塗滿其中一份。問「一共幾份？塗了幾份？」','先數兩塊一樣大的地方，再指著塗色的那一塊。',
      '平分成 2 份，塗了 1 份，就是 1/2。','再把兩邊各對半分，塗色的地方有變大嗎？','沒有。4 格中塗了 2 格，2/4 還是一半。'],
    clue:['先數總格數，再數塗色格','一條紙帶平分成 3 格，塗 1 格。提醒「每格再分成兩格」。現在塗了幾分之幾？','先數整條有幾小格，再只數有顏色的小格。',
      '共 6 格，塗了 2 格。1/3＝2/6。','一樣分法，原本塗 2 格，現在塗了幾分之幾？','2/3＝4/6。能把每一格分成兩格，自己數出答案。'],
    check:['換一個分母試試','一個披薩平分 4 片，吃了 3 片。每片改切成兩小片，同樣的量相當於吃了幾小片？','先算整個披薩變成幾小片。',
      '共 8 小片，吃的量相當於 6 小片。3/4＝6/8。','如果原本只吃 1 片呢？','1/4＝2/8。要能說出分子、分母都乘 2。'],
    stretch:['找出兩種分法裡相同的量','兩條一樣長的紙帶，第一條塗了 3/4，第二條塗了 6/8。有人說「6 比 3 大，所以第二條塗得多」，你同意嗎？',
      '把第一條的每格再分成兩格，跟第二條比。','一樣多。3/4 的分子與分母都乘 2 就是 6/8，每小格變小了。','如果第二條分成 12 等份，要塗幾份才一樣多？','4×3＝12，所以 3×3＝9。孩子能說明 9/12 和 3/4 相等。']
  }
};

export function adjustedTask(t,mode,base,lesson){
  const skill=lesson?.skill,en=t.subject==='english';
  if(Object.hasOwn(sets,skill)){
    const [aim,first,hint,answer,next,check]=sets[skill][mode];
    if(skill==='height')return {aim,ask:`念「${first}」請孩子說出聽到的身高描述或回答問題。`,voice:first,
      hint,answer,again:`這次不做手勢，念「${next}」`,againVoice:next,check};
    return {aim,ask:first,hint,answer,again:next,check};
  }
  if(mode==='model'){
    const demo=en?'先一起聽，家長示範說出答案，再請孩子找出一個聽懂的詞。':'先一起看一題。家長照著解說做第一步，讓孩子接著做。';
    return {...base,aim:'跟著做一次，再自己試',ask:demo+'\n'+base.ask+'\n'+base.answer,
      hint:base.hint,answer:en?'能指出聽到的詞，或用中文說出意思，就換下一題。':'能指出題目要找什麼、說出第一步，就換下一題。'};
  }
  if(mode==='clue')return {...base,aim:'只給一個線索，第二題讓孩子自己來',
    ask:(en?'先提醒「先聽一個熟悉的字，再想它的意思。」':'先提醒「圈出要找的東西，再指出已經知道的條件。」')+'\n'+base.ask,
    again:'這次收起線索。'+base.again};
  if(mode==='check')return {...base,aim:'換一題，先讓孩子自己試',
    ask:'先不提醒做法，請孩子說說怎麼想。\n'+base.ask,
    again:'隔天再試。'+base.again};
  return {...base,aim:en?'換孩子當老師，說明關鍵字':'換孩子當老師，驗證自己的做法',
    ask:base.ask+'\n'+(en?'再請孩子用中文解釋線索，換一個人或物，自己出一道類似的題目。':'請孩子用畫圖或另一種做法驗證答案，再教你怎麼檢查。'),
    again:base.again+'\n'+(lesson?'選一個不對的選項，說明為什麼不適合。':'請孩子自己改一個條件再回答。'),
    check:base.check+(en?'能用聽到的字或句意解釋理由。':'能對照條件說明自己的判斷。')};
}
