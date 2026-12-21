import {questQuestions} from './quest-questions.mjs';
import {source} from '../../../family/coach.mjs?v=33';
import {civil} from '../../../family/week.mjs?v=33';
import {explain} from '../../../school/exam-notes.mjs?v=26';

// For worked examples the choices check the actual two prompts shown to
// the parent. The first item in each source array is the answer.
const options={
  m95:{
    model:[['量四條邊','數裡面的格子'],['面積','周長']],
    clue:[['16 公分','12 公分'],['14 公分','10 公分','7 公分']],
    check:[['籬笆 20 公尺，草皮 21 平方公尺','籬笆 21 公尺，草皮 20 平方公尺','籬笆 10 公尺，草皮 21 平方公尺'],
      ['24 平方公尺','20 平方公尺','10 平方公尺']],
    stretch:[['第二張，長 6、寬 4','第一張，長 7、寬 3','兩張一樣多'],
      ['邊長 5 公分，面積 25 平方公分','邊長 5 公分，面積 20 平方公分','邊長 10 公分，面積 100 平方公分']]
  },
  m96:{
    model:[['2 份裡塗了 1 份','2 份都塗了'],['沒有，還是一半','有，變成兩倍']],
    clue:[['2/6','1/6'],['4/6','2/6','4/3']],
    check:[['6 小片','3 小片','8 小片'],['2 小片，佔 2/8','1 小片，佔 1/8','4 小片，佔 4/8']],
    stretch:[['不同意，兩條塗得一樣多','同意，第二條塗得多','不同意，第一條塗得多'],['9 份','6 份','8 份']]
  },
  height:{
    model:[['Mia 個子高','Mia 個子矮'],['Tom 個子矮','Tom 個子高']],
    clue:[['Ben','Amy'],['Amy','Ben']],
    check:[['Eva','Sam'],['Sam','Eva']],
    stretch:[['Ben','Mia','Tom'],['Mia and Tom','Ben and Tom','Mia and Ben']]
  }
};
const extraHints={
  m95:{model:'想想看，色紙會蓋住一條線還是一整片？',clue:'先把兩條長邊加起來，再加兩條短邊。',check:'草皮要填滿中間，試算一共有幾排、每排幾格。',stretch:'正方形有四條一樣長的邊，先把緞帶平分。'},
  m96:{model:'把剛才畫的新線遮起來，再看看塗色的地方。',clue:'每一格塗色的地方都變成兩小格。',check:'原本一片分成兩小片，整個披薩也重新分了。',stretch:'想想看，4 要乘幾才會變成 12？'},
  height:{model:'short 說的是個子矮。',clue:'找找看，誰的名字後面接著 is short？',check:'這一次兩個人交換了描述，留意 short。',stretch:'這次要找到兩個名字，分別聽聽誰後面有 tall。'}
};
function item(prompt,choices,hint,reason,voice){
  const answer=choices[0],sorted=[...choices].sort();
  return {prompt,choices:sorted,correct:sorted.indexOf(answer),hint,reason,voice};
}
function strategy(english){
  // Story and daily quests have open-ended prompts. Check the same learning
  // strategy with two self-contained questions instead of scoring free speech.
  return english?[
    item('早上遇見朋友，哪一句適合打招呼？',['Good morning!','Good night!'],'想想 morning 是一天中的什麼時候。','Good morning 是早安，Good night 是晚安。','Good morning!'),
    item('睡前要跟家人說晚安，你會怎麼說？',['Good night!','Good morning!'],'想想 night 的意思。','睡前說 Good night!')]:
    [item('有 6 顆星，送人 2 顆。題目問「還剩幾顆」，要怎麼算？',['6 − 2','6 ＋ 2'],'送人以後，星星會變多還是變少？','送走 2 顆，要從 6 顆裡減掉 2 顆。'),
     item('原來有 6 顆星，又找到 2 顆。現在有幾顆？',['8 顆','4 顆','6 顆'],'這次是增加還是減少？','6 ＋ 2 ＝ 8 顆。')];
}

export function exercises({unit,start},p){
  const subject=unit.split('.')[0],lesson=source({key:unit,subject});
  const week=Math.abs(Math.floor(civil(Date.parse(start+'T00:00:00+08:00'))/7));
  if(!lesson)return questQuestions(unit,item,week)||strategy(subject==='english');
  const {skill,items,tip}=lesson;
  if(Object.hasOwn(options,skill)){
    const english=skill==='height',pair=options[skill][p.mode];
    return pair.map((answers,i)=>{
      const voice=i?p.againVoice:p.voice;
      const prompt=english?voice+(p.mode==='model'?'\n這句話是什麼意思？':'\n請選出正確的人。'):(i?p.again:p.ask);
      const standalone=i&&skill==='m96'?{
        model:'一張紙平分成兩份，塗滿一份。兩邊再各對半分，塗色的地方有變大嗎？',
        clue:'一條紙帶平分成 3 格，塗 2 格。每格再平分成兩格，現在塗了幾分之幾？',
        check:'披薩平分成 4 片，吃了 1 片。每片再對半切，同樣的量等於幾小片、佔整個披薩的幾分之幾？',
        stretch:'紙帶原本塗了 3/4，現在整條平分成 12 等份。要塗幾份才一樣多？'
      }[p.mode]:null;
      return item(standalone||prompt,answers,i?extraHints[skill][p.mode]:p.hint,i?p.check:p.answer,voice);
    });
  }
  return [0,1].map(n=>{
    const i=(week+n)%items.length,q=items[i];
    const intro=q.spec?.[0]==='schedule'?'船班時間為 '+q.spec.slice(1).join('、')+'。\n':'';
    const choices=q.answers.slice(0,n===0&&['model','clue'].includes(p.mode)?2:3);
    const reason=explain({...q,tip,skill,id:skill+'-'+i});
    return item(intro+(q.voice?q.voice+'\n':'')+q.prompt,choices,tip||p.hint,reason||q.work||tip,q.voice);
  });
}
