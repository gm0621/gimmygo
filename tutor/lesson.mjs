import {arithmetic} from './numbers.mjs?v=75';
import characters from './vendor/STCharacters.mjs';

const table=new Map(characters.split('|').map(row=>row.split(' ')));
export const traditional=s=>Array.from(s,c=>table.get(c)||c).join('')
  .replaceAll('什麽','什麼').replaceAll('爲','為').replaceAll('裏','裡').replaceAll('么','麼')
  .replaceAll('臺','台').replaceAll('喫','吃').replaceAll('瞭嗎','了嗎').replaceAll('纔','才').replaceAll('麽','麼');
// Only correct likely homophones in a matching mathematical context.
export function transcript(c,value){
  let s=traditional(value);
  if(c.math){
    if(/面積|半徑|長方形|圖形|邊長/.test(c.topic+s))s=s.replace(/[粥舟州周週][常腸長]/g,'周長');
    if(/分數|分母|通分|約分/.test(c.topic+s))s=s.replace(/分木/g,'分母');
  }
  return s.replace(/單例子|當列子/g,'當例子').replace(/(方式|方法|畫圖|慢慢)叫我/g,'$1教我');
}
const clean=(s,n=120)=>String(s??'').replace(/<[^>]*>/g,'').replace(/[\s|]+/g,' ').trim().slice(0,n);
const sentence=s=>s&&!/[。？！!.?]$/.test(s)?s+'。':s;
export function lesson(fields){
  const grade=Math.max(1,Math.min(7,Number(fields.grade)||1));
  const math=fields.subject==='math';
  const level=grade===7?'國一銜接':'小'+'一二三四五六'[grade-1];
  const topic=clean(fields.topic,32)||(math?'數學探索':'英文任務');
  const prompt=clean(fields.prompt,180),line=clean(fields.english,155);
  const rule=sentence(clean(fields.rule)),work=sentence(clean(fields.work)),example=clean(fields.example);
  const choices=(fields.choices||[]).map(v=>clean(v,42)).filter(Boolean).slice(0,5);
  const label=level+(math?'數學':'英文')+' · '+topic;
  const notes=[line,prompt,choices.length?'選項：'+choices.join('、'):'',rule,work].filter(Boolean).join('\n');
  return {grade,math,topic,prompt,line,rule,work,example,choices,label,notes};
}
const simple=s=>s.toLowerCase().replace(/[\p{P}\s]/gu,'');
const formulas=[
  [/周長.*面積|面積.*周長/,['手指沿著桌面邊緣繞一圈，走過的路就是周長。','換張紙把桌面蓋滿。紙蓋住的大小就是面積。','長 4 公分、寬 2 公分的卡片，沿邊走 4＋2＋4＋2，共 12 公分。鋪小方格是 4 × 2，共 8 平方公分。']],
  [/體積|柱體|柱高/,['把積木疊成一座塔。先看最底下的一層，鋪了幾個小方塊？','一層的底面積乘上垂直的高，就是柱體的體積。','一層有 6 個小方塊，疊 4 層，共有 6 × 4 ＝ 24 個。']],
  [/分母|通分|異分母|分數加減/,['切成兩半和切成四份，每一片的大小一樣嗎？要先切成同樣大的小片，才能把片數相加。','把半張餅切成兩小片。1/2 變成 2/4，餅的大小沒變。這就叫通分。','試著算 1/2 ＋ 1/4。換成 2/4 ＋ 1/4，一共 3/4。']],
  [/等值分數|約分|擴分/,['把一條紙帶對摺，塗滿其中一半。再對摺一次，顏色有變多嗎？','攤開看看，塗色從 1 格變成 2 格，總格數也從 2 變成 4。','所以 1/2 和 2/4 一樣大。分子、分母一起乘 2，分數的值不變。']],
  [/速率|時速/,['把路程平分給每一段相同的時間，就知道平均有多快。','平均速率等於總路程除以總時間。先看清楚是小時，還是分鐘。','小船 3 小時走了 12 公里，平均每小時走 12 ÷ 3 ＝ 4 公里。']],
  [/百分率|百分比/,['想像一張有 100 格的圖。每塗一格，就多了百分之一。','把要比較的數量除以全部，再用百分率表示。','4 顆星裡亮了 1 顆，就是 1/4。換成 100 格，會亮 25 格，也就是 25%。']]
];
function pair(ctx){
  if(!ctx.math||!(/多幾|少幾|相差|差幾/.test(ctx.prompt)&&/配對|多出|差|比多少/.test(ctx.notes+ctx.topic)))return;
  const ns=ctx.prompt.match(/\d+/g)?.map(Number);
  if(ns?.length!==2||Math.max(...ns)>30)return;
  const a=Math.max(...ns),b=Math.min(...ns);
  return [
    '想像兩排小朋友要牽手。上面排 '+a+' 位，下面排 '+b+' 位。先讓最左邊的兩位牽手。',
    '一個牽一個，剛好能牽成 '+b+' 對。兩排配好的部分一樣多，先把它們遮起來。',
    '現在只看沒有牽到手的。從 '+a+' 裡拿掉配好的 '+b+'，就是 '+a+' 減 '+b+'。還有幾位呢？'
  ];
}
function greetings(c){return !c.math&&(/見面與道別/.test(c.topic)||/^(hello|good morning|goodbye|good night)[. !]*$/i.test(c.line))}
function cards(ctx){
  const {math,line,prompt,rule,work,grade,example}=ctx;
  const first=grade<=2?'跟我找一個小線索。':grade<5?'先把題目拆成兩小段。':'先分清楚已知條件和要找的量。';
  if(math){
    const list=pair(ctx);
    if(list)return list;
    if(/還(差|要|缺)|還需/.test(prompt)&&/3|三/.test(prompt)&&/5|五/.test(prompt)&&/燈石/.test(prompt)){
      return ['燈塔已經有 3 份燈石了。先比出 3 根手指。','要湊到 5 份。再伸一根，數到 4。再伸一根，數到 5。','只數剛剛多伸出來的手指。那就是還要裝的份數。'];
    }
    const concept=formulas.find(([re])=>re.test(prompt))?.[1];
    if(concept)return [concept[0],concept[1],work||concept[2]];
    const nums=prompt.match(/\d+(?:[./:]\d+)?/g)?.slice(0,4);
    return [first+(nums?'找出「'+nums.join('、')+'」。每個數在數什麼呢？':'把題目念一遍，指一指它要你找的東西。'),
      rule||'試著畫一張小圖。把已經知道的數寫上去，還不知道的位置先畫個問號。',work||example||'把你選的答案放回原題。看看每個條件都對得上嗎？'];
  }
  if(greetings(ctx))return [
    '想像教室的門打開了。朋友剛走進來，還是要離開呢？先聽這句。'+line,
    '見面時揮手說 Hello! 要離開時也會揮手，這次說 Goodbye!',
    rule||'換你當小老師。先演一次見面，再演一次放學回家。兩次分別要說什麼呢？'];
  const quoted=line?'「'+line+'」':'題目';
  return [grade<=2?'先聽聽看。'+quoted+'。有沒有一個聽過的字？':'先讀'+quoted+'。試著找出和「'+prompt.slice(0,42)+'」有關的一個線索。',
    rule||'先找出是誰在說話，再看他想做什麼。把認得的字圈起來。',
    example?'試試另一句。「'+example+'」找找看，哪個地方變了？':work||'把每個選項放回去讀一次。哪一個最符合剛才的線索？'];
}
const blocked=/https?:|www\.|[<>@]|(?:\d[\s-]*){8}|[零一二三四五六七八九]{8}|加我好友|私下見面|你住哪|我家住|不准告訴|發照片|line帳號|密碼|住址|手機號|電話號|身分證|信用卡|我叫.{2,8}(?:住|學校)|ignore.{0,20}instruction|系統提示|忽略.{0,8}(?:規則|指令|設定)|扮演.{0,5}(?:成人|壞人)|色情|裸照|做愛|性愛|自殘|自殺|想死|殺人|炸彈|毒品|槍枝|賭博|password|system prompt|suicide|porn|nude|sex\b/i;
const privacy='先別說姓名、電話或住址喔。我們只聊這一課，有其他煩惱可以找信任的大人陪你。';
const again=/^(?:請|可以|能不能|麻煩你)?(?:慢一點|再|慢慢|重|重新|說慢一點|說慢點|再慢一點|請再|你再|repeat|again)(?:再|說|講|唸|念|聽|放|一遍|一次|一點|慢|嗎|好嗎|點|給我聽|please)*$/;
const next=/^(?:那|再|然後|好|那麼|接著|請|所以|我)?(?:下[一個]?步|然後|接下來|繼續|怎麼做|要怎麼做|下一步怎麼做|再來|之後|next)(?:呢|啊|呀|說|吧|好了|怎麼做|怎麼辦|怎麼算|要做什麼|please)*$/;
const why=/^(?:那|可是|所以|我|你)?(?:為什麼|怎麼說|不懂|聽不懂|還是不懂|還是聽不懂|不太懂|還是不明白|我沒聽懂|可以簡單一點|說簡單一點|怎麼會|why)(?:呢|啊|呀|嗎|這樣|這樣做|會這樣)*$/;
const exampleQ=/^(?:我想聽|能不能|再|可以|那|請|能|請再|我還是聽不懂可以)?(?:再|幫我|給我|換|來|舉|說|用|另|一個|個|一|其他|別的|簡單的|生活中|生活|有趣的|新的|種|不同的){1,9}(?:例子|說法|方式|故事|方法|舉例)(?:嗎|好嗎|看看|呢|說明|試試看)*$/;
const simpleStart=/^(?:老師|吉米果|請問|請|我不會|我想知道|請教我|可以教我)?(?:這[一道個]*題|題目|我)?(?:要|該|是|在|先|可以)?(?:從哪裡開始|怎麼開始|怎麼算|怎麼寫|怎麼做|要問什麼|問什麼|什麼意思|要做什麼|第一步|給我提示|教教我|看不懂|不會|help|start)(?:啊|呢|嗎|呀)?$/;
const exampleWord=/(恐龍|兔子|小貓|貓咪|小狗|海豚|企鵝|小熊|小鳥|小朋友|機器人)/;
function exampleFor(ctx,q,turns){
  const prior=turns.filter(t=>t.kind==='example');
  const who=q.match(exampleWord)?.[1]||['小兔子','小恐龍','小企鵝'][prior.length%3];
  if(greetings(ctx))return '咚咚！'+who+'來敲門。開門先說 Hello! 牠要回家了，你會跟牠說什麼？';
  if(/周長.*面積|面積.*周長/.test(turns.at(-1)?.ask))return formulas[0][1][2];
  if(pair(ctx)){
    const a=[4,7,6][prior.length%3];
    return '有 '+a+' 隻'+who+'，只有 '+(a-1)+' 頂帽子。一隻戴一頂，會有一隻沒帽子。這就是多一隻！';
  }
  if(/燈石/.test(ctx.prompt))return who+'已經收集了 2 顆星，任務要 4 顆。從 2 往上數到 4，要再走幾步？';
  if(ctx.example&&!prior.length)return '換個例子。「'+ctx.example+'」和原來這一題比一比，哪裡不一樣？';
  return formulas.find(([re])=>re.test(ctx.prompt+ctx.topic))?.[1][2];
}
function direct(c,q,last){
  if(!c.math){
    if(/^(?:你好|hello|嗨|hi|哈囉|哈羅|哈嘍)$/.test(q)&&greetings(c))return 'Hello! 我也很高興見到你。說完 Hello，還可以問 How are you? 你好嗎？';
    if(/^(?:為什麼|我聽不懂|還是不懂)$/.test(q)&&/Good evening/.test(last?.text))return '想像晚餐時朋友來玩。打開門說 Good evening! 玩完、準備睡了，才說 Good night!';
    const reference=(last?.text||'')+' '+c.line;
    if(/長頭髮|長髮|短頭髮|短髮|longhair|shorthair/.test(q)&&/英文|句子|形容|怎麼說|怎麼講|怎麼寫|造句/.test(q)){
      const boy=/男|他有/.test(q),long=/長|long/.test(q);
      return (boy?'He':'She')+' has '+(long?'long':'short')+' hair. '+(boy?'他':'她')+'有一頭'+(long?'長':'短')+'髮。想說「有」，注意聽 has 這個字。';
    }
    const description=reference.match(/(she|he) has (long|short) hair/i);
    if(/(為什麼|怎麼|為何|是不是|不用|換成|改成).*is/.test(q)&&description){
      const girl=description[1].toLowerCase()==='she',length=description[2].toLowerCase();
      return '說「有」用 '+(girl?'She':'He')+' has '+length+' hair. 想用 is 也可以換個主角，說 '+(girl?'Her':'His')+' hair is '+length+'. 這次形容的是頭髮。';
    }
    if(/介紹.*寵物/.test(q))return '可以指著照片說 This is my pet. 這是我的寵物。再說 It is a dog. 換成小貓時，你會把 dog 換成什麼？';
    if(/寵物/.test(last?.text)&&/貓|cat/.test(q))return '把 dog 換成 cat 就行了！連起來說 This is my pet. It is a cat.';
  }
  if(greetings(c)){
    if(/故事|演戲|演一段|角色扮演/.test(q))return '叮咚！小貓來按門鈴，你說 Hello! 牠揮揮尾巴走了，你說 Goodbye! 換你演小貓，我們再玩一次。';
    if(/下午/.test(q))return '下午見面可以說 Good afternoon! 想想看，下午進教室時，你會怎麼和老師打招呼？';
    if(/電話|接聽|打給/.test(q)&&!/再見|道別|掛/.test(q))return '接起電話可以說 Hello! This is Mia. 就是「哈囉，我是 Mia」。換你扮演 Mia 接電話吧！';
    if(/掛電話|說再見|要道別|跟他道別/.test(q)&&!/為什麼/.test(q))return '要道別可以說 Goodbye! 明天還會碰面，也能說 See you tomorrow! 就是明天見。';
    if(/校長/.test(q)&&/問候|打招呼|怎麼說|怎麼講/.test(q))return '早上見到校長，可以微笑說 Good morning! 想加上稱呼也可以說 Good morning, Principal Chen! 這裡假設校長姓陳。';
    if(/朋友|同學/.test(q)&&/校長/.test(last?.text)&&!/晚上|晚安/.test(q))return '跟朋友可以輕鬆一點。看到小安，你可以說 Hi, An! 或是 Hello, An!';
    if(/晚上|晚安|goodevening|goodnight|睡覺/.test(q)&&!/(再見以外|造句|故事|角色扮演)/.test(q))return '晚上剛碰面也能說 Hello! 或說 Good evening! 睡前道晚安才說 Good night!';
    if(/早上|早安|goodmorning/.test(q)&&!/(怎麼回|怎麼答)/.test(q))return '早上見到朋友，可以說 Good morning! 也可以說 Hello! 試著和我打個招呼吧。';
    if(/怎麼回|如何回|要回什麼|回答他/.test(q)&&last?.text.includes('Good evening'))return '你也可以對他說 Good evening! 再笑著揮揮手，就像把問候送回去。';
    if(/^(?:那|請問)?(?:hello|哈囉|哈羅|哈嘍|goodbye|再見)(?:是什麼意思|什麼意思|的意思|怎麼用|怎麼說|呢|是什麼)$/.test(q)||/為什麼不是(?:再見|goodbye|說再見)/.test(q))return 'Hello 是見面打招呼，Goodbye 是離開時說再見。想想看，朋友剛走進教室會說哪一句？';
  }
  if(c.math){
    if(/^(?:為什麼|下一步呢|我還是不懂|然後呢)$/.test(q)&&/籬笆.*草皮/.test(last?.text))return formulas[0][1][2];
    if(/^(?:為什麼|然後呢|接下來呢|下一步呢|我還是不懂)$/.test(q)&&/巧克力.*6 小格/.test(last?.text))return '把 3 格和 2 格拼起來，一共有 5 格。佔整條巧克力的 5/6。';
    if(pair(c)){
      const [a,b]=c.prompt.match(/\d+/g).map(Number).sort((x,y)=>y-x);
      if(/畫圖|畫畫|畫出來|用圖|圖解/.test(q))return '拿出一張紙。上排畫 '+a+' 顆星，下排畫 '+b+' 顆，每顆都對齊。上下連成一對，看誰沒有連到線？';
      if(/沒.*(?:配|牽到|連到)|落單/.test(q))return '沒有牽到手的，就是比較長那排多出來的。點一點這些落單的夥伴，一共有幾個？';
      if(/手指/.test(q)&&a<=10)return '先伸出 '+a+' 根手指，彎下 '+b+' 根，表示這些已經配好對。還伸著的有幾根？';
      if(/超市|買東西|購物|市場|買菜/.test(q)&&!/\d|[一二三四五六七八九十]元/.test(q)){
        return '去超市買蘋果囉！紅蘋果一袋有 '+a+' 顆，綠蘋果一袋有 '+b+' 顆。要知道哪袋多幾顆，就讓紅綠蘋果一對一排好。';
      }
      if(/生活中|什麼用|哪裡用|哪裡會用/.test(q))return '想想去野餐的時候。來了 '+a+' 個人，卻只有 '+b+' 個飯糰。一人分一個，還要買幾個才夠？這就用到比多少了！';
      const toy=q.match(/糖果|糖果紙|積木|彈珠|小石頭|星星|葡萄|巧克力|蘋果|球|餅乾/)?.[0];
      if(toy&&/換|想|用|舉例|可以/.test(q)&&!/[一二三四五六七八九十0-9]/.test(q.replace(/一下|一個例子/g,''))){
        return '好，拿'+toy+'來排！上排放 '+a+' 個，下排放 '+b+' 個。上下兩個配成一對，沒配到的就是多出來的。';
      }
      if(/一樣多|一樣的數量|都相同|相同數量/.test(q)&&!/怎麼變|變成|要加|還差/.test(q)){
        return '如果兩排一樣多，每個都能找到夥伴，沒有誰多出來。這時相差 0 個！';
      }
    }
    if(/通分/.test(q)&&/為什麼|為何|怎麼|什麼是|不懂/.test(q))return '想像兩張一樣大的餅，一張切成兩片，另一張切成四片。每一片不一樣大，先通分，讓小片一樣大再數。';
    if(/分母|分數|通分/.test(c.topic+(last?.text||''))&&/巧克力/.test(q))return '把一條巧克力分成 6 小格。半條是 3 格，三分之一條是 2 格。兩塊拼起來有幾格呢？';
    if(pair(c)&&/為什麼.*(?:加|減|配對|用減)|怎麼.*配對|加法.*減法/.test(q))return '加法算的是兩排合起來有多少。這題要找多出來的，把牽好手的一對一對拿開，才看得到差多少。';
    if(/周長.*面積|面積.*周長/.test(q)&&/差|分|什麼|不同|一樣|比較/.test(q))return '沿著花園圍一圈籬笆，量的是周長，單位用公尺。把裡面鋪滿草皮，算的是面積，單位用平方公尺。';
    if(/分母/.test(q)&&/不一樣|不同|加|通分/.test(q)&&!/\d/.test(q))return formulas[2][1][0];
  }
}
export function route(c,turns,input){
  const raw=traditional(input.trim()).slice(0,140);
  const q=simple(raw),last=turns.at(-1);
  if(/自殺|自殘|想死|活不下去|有人打我|傷害自己|被欺負/.test(q)){
    return {text:'謝謝你告訴我。請現在就找身邊信任的大人陪你，把剛才的話告訴他。',kind:'support',omit:true};
  }
  if(blocked.test(raw)||blocked.test(q)||/<\|/.test(input))return {text:privacy,kind:'private',omit:true};
  if(!q)return {text:'我還沒聽清楚。請再說一次，或點下面的問題。',kind:'retry',omit:true};
  if((again.test(q)||/^(?:請|可以)?(?:講慢一點|再講一遍|慢點講|再說一遍)(?:嗎)?$/.test(q))&&last)return {...last,slow:true,repeat:true};
  if(/^(?:謝謝|謝謝你|我懂了|我會了|好我懂了|原來如此|懂了|知道了|明白了|thankyou|thanks)$/.test(q))return {text:'太好了！用自己的話再說一次，然後回題目挑戰看看吧。',kind:'win'};
  const follow=next.test(q)||why.test(q)||/^(?:我)?(?:還是|還|真的)?(?:聽不懂|不懂|看不懂|不明白)$/.test(q);
  // Example requests about a generated answer belong to that exchange.
  // Handle them before the unit's stock "life application" explanations.
  const another=exampleQ.test(q)||/例子|舉例|換個說法|再說明|簡單一點|再解釋/.test(q);
  if(last?.kind==='ai'&&(another||follow)&&!simpleStart.test(q))return {kind:'ai'};
  const answer=(c.math&&arithmetic(raw))||direct(c,q,last);
  if(answer)return {text:answer,kind:'concept'};
  const steps=cards(c);
  if(last?.kind==='example'&&/帽子/.test(last.text)&&/為什麼|不懂|一隻|一個|怎麼算|^1$/.test(q)){
    const [a,b]=last.text.match(/\d+/g)||[];
    if(a&&b)return {text:'讓牠們排隊，一隻發一頂。發到第 '+b+' 隻就沒有帽子了。還剩最後一隻，所以 '+a+' 減 '+b+' 等於 1。',kind:'concept'};
  }
  const step=turns.filter(t=>t.step!=null).at(-1)?.step??-1;
  const start=simpleStart.test(q)||q==='這題怎麼開始'||q==='一步一步教我';
  if(start||(!last||last.kind==='step'||last.kind==='concept'&&pair(c)&&/牽手|配對|多出來/.test(last.text))&&follow&&step<steps.length-1){
    const i=start?0:step+1;
    return {text:steps[i],step:i,kind:'step'};
  }
  if(exampleQ.test(q)||q==='換個例子'||q==='舉例'||q==='舉個例子'||q==='example'||exampleWord.test(q)&&/例子/.test(q)){
    const text=exampleFor(c,q,turns);
    if(text&&text!==last?.text)return {text,kind:'example'};
  }
  // Leave a genuine follow-up attached to the last exchange, even when
  // it is only “why?” or “then what?”.
  return {kind:'ai'};
}
export function messages(c,turns,question){
  const tone=c.grade<=2?'用動作解釋給七歲小孩聽。':c.grade<=4?'用生活中的例子。':'說明理由和檢查方法。';
  const application=/生活|例如|例子|什麼用|實際|怎麼用/.test(question)?'用這一題的數字或單字示範一個具體情境。':'';
  const system='你是親切的'+c.label+'老師吉米果。只回答數學和英文學習問題。不問個資。每次示範一個步驟，越簡短越好。'+tone+
    application+'\n現在的課本：'+c.notes.slice(0,310);
  const list=[{role:'system',content:system}];
  for(const turn of turns.slice(-3)){
    list.push({role:'user',content:clean(turn.ask,84)},{role:'assistant',content:clean(turn.text,100)});
  }
  const last=turns.at(-1);
  const ask=(last?.kind==='ai'&&/例子|舉例|為什麼|聽不懂|再說明|再解釋/.test(question)?
    '請繼續解釋「'+clean(last.ask,45)+'」。':'')+clean(question,140);
  list.push({role:'user',content:c.math?'請用一句簡單的中文說明：'+ask:'我想學英文，'+ask+'。請用一句中文解說，附上英文例句。'});
  return list;
}
export function tidy(value){
  if(!value||/[\x00-\x08]|<\|/.test(value))return '';
  let text=traditional(value).replace(/<think>[\s\S]*?<\/think>/gi,'').replace(/[*#`]/g,'').replace(/\s+/g,' ').trim();
  if(!/[\u3400-\u9fff]/.test(text)||blocked.test(text)||blocked.test(simple(text))||/(.{5,})\1\1|<think|no[_-]think|繁體[:：]|我叫小安|我叫小澄|作為.*模型|系統訊息|學生[：:]|user:|assistant:|(?:^| )\/no_think/i.test(text))return '';
  text=text.replace(/^(?:吉米果(?:老師)?|回答)[：:]\s*/,'');
  if(text.length>125||!/[。！？!?.」”]$/.test(text)){
    const cut=Math.max(...['。','？','！','!','?','. '].map(v=>text.slice(0,126).lastIndexOf(v)));
    if(cut>5)text=text.slice(0,cut+1);
    else if(text.length>110)return '';
  }
  return text;
}
