// A deliberately closed vocabulary. Only the visible answers and a handful
// of lesson commands are candidates. A near match is never a graded attempt.
import {words,distance} from './score.mjs?v=74';
const lexicon={
  ...Object.fromEntries(Object.entries(words).map(([k,[phonemes]])=>[k,phonemes])),
  green:'G R IY N',please:'P L IY Z',heart:'HH AA R T',moon:'M UW N',flower:'F L AW ER',
  hello:'HH AH L OW',goodbye:'G UH D B AY',good:'G UH D',morning:'M AO R N IH NG',night:'N AY T',
  pencil:'P EH N S AH L',eraser:'IH R EY S ER',cat:'K AE T',dog:'D AO G',rabbit:'R AE B IH T',bird:'B ER D',
  apple:'AE P AH L',banana:'B AH N AE N AH',orange:'AO R AH N JH',grapes:'G R EY P S',an:'AE N',
  head:'HH EH D',nose:'N OW Z',hands:'HH AE N D Z',feet:'F IY T',touch:'T AH CH',
  milk:'M IH L K',juice:'JH UW S',tea:'T IY',cake:'K EY K',cookie:'K UH K IY',egg:'EH G',donut:'D OW N AH T',
  run:'R AH N',swim:'S W IH M',dance:'D AE N S',sing:'S IH NG',read:'R IY D',train:'T R EY N',
  dogs:'D AO G Z',rabbits:'R AE B IH T S',ducks:'D AH K S',ball:'B AO L',pen:'P EH N',ruler:'R UW L ER',
  ben:'B EH N',mia:'M IY AH',amy:'EY M IY',leo:'L IY OW',sam:'S AE M',tom:'T AA M',
  zero:'Z IH R OW',five:'F AY V',six:'S IH K S',seven:'S EH V AH N',eight:'EY T',nine:'N AY N',
  twelve:'T W EH L V',thirteen:'TH ER T IY N',fourteen:'F AO R T IY N',fifteen:'F IH F T IY N',
  sixteen:'S IH K S T IY N',seventeen:'S EH V AH N T IY N',eighteen:'EY T IY N',nineteen:'N AY N T IY N',
  twenty:'T W EH N T IY',forty:'F AO R T IY',fifty:'F IH F T IY',sixty:'S IH K S T IY',
  seventy:'S EH V AH N T IY',eighty:'EY T IY',ninety:'N AY N T IY',hundred:'HH AH N D R AH D',
  no:'N OW',right:'R AY T',up:'AH P',down:'D AW N',hot:'HH AA T',cold:'K OW L D',
  choose:'CH UW Z',box:'B AA K S',find:'F AY N D',need:'N IY D',help:'HH EH L P',
  stars:'S T AA R Z',hearts:'HH AA R T S',moons:'M UW N Z',flowers:'F L AW ER Z'
};
const labels={
  '打招呼':'hello','說再見':'goodbye','道早安':'good morning','道晚安':'good night',
  '藍色':'blue','紅色':'red','綠色':'green','黃色':'yellow','藍氣球':'blue','紅氣球':'red','黃氣球':'yellow',
  '書':'book','書包':'bag','鉛筆':'pencil','橡皮擦':'eraser','尺':'ruler','貓':'cat','狗':'dog','兔子':'rabbit','小鳥':'bird',
  '蘋果':'apple','香蕉':'banana','橘子':'orange','葡萄':'grapes','頭':'head','鼻子':'nose','手':'hands','腳':'feet',
  '水':'water','牛奶':'milk','果汁':'juice','茶':'tea','蛋糕':'cake','餅乾':'cookie','甜甜圈':'donut','蛋':'egg',
  '兩聲':'two','三聲':'three','四聲':'four','五聲':'five','跳':'jump','跑步':'run','游泳':'swim','跳舞':'dance',
  '畫畫':'draw','唱歌':'sing','玩':'play','看書':'read','鴨子':'ducks','星星':'star','月亮':'moon','花朵':'flower','愛心':'heart'
};
const small='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const tens='- - twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
function number(n){
  if(n<20)return small[n];
  if(n<100)return tens[Math.floor(n/10)]+(n%10?' '+small[n%10]:'');
  if(n<1000)return small[Math.floor(n/100)]+' hundred'+(n%100?' '+number(n%100):'');
}
export function spokenLabel(label){
  const text=String(label).trim().replace(/^[^\p{L}\p{N}+\-−]+/u,'').trim();
  if(Object.hasOwn(labels,text))return labels[text];
  const quantity=text.match(/^(\d{1,3})(?:\s*(?:份|顆|元|公尺|平方公尺|公分|公斤|個|歲|人|本|隻|張|分鐘|小時|公升|朵|聲))?$/);
  if(quantity)return number(+quantity[1]);
  const line=text.toLowerCase().replace(/’/g,"'").replace(/[.!?,]/g,'').replace(/\s+/g,' ');
  return line.length<=48&&line.split(' ').every(k=>Object.hasOwn(lexicon,k))?line:'';
}
const color=/^(blue|red|yellow|green)$/;
const shape=/^(star|heart|flower|moon)$/;
export function boxAnswers(choices,grade){
  return choices.map(({color:c,shape:s,n,label})=>{
    const full=small[n]+' '+c+' '+s+(n>1?'s':'');
    const names=[full];
    if(choices.filter(v=>v.color===c).length===1)names.push(c);
    if(choices.filter(v=>v.shape===s).length===1)names.push(s);
    if(choices.filter(v=>v.color===c&&v.shape===s).length===1)names.push(c+' '+s);
    return {label,names:[grade===1?c:grade===2?s:grade===3?c+' '+s:full,...names]};
  });
}
export function choicesFor(labels){
  const values=labels.map(spokenLabel);
  return labels.map((label,i)=>({label:String(label),names:values[i]&&values.indexOf(values[i])===values.lastIndexOf(values[i])?[values[i]]:[]}));
}

// The model is English. These short Mandarin commands have several reference
// paths calibrated with synthetic speech. They never receive English feedback.
const ordinals=[
  ['D IY G AH','D IY K AH','DH IY G AH','T IH G AH','D IY G','DH IY G','D IH','DH IY'],
  ['D IY ER G AH','DH IY AA G AH','DH IY AA G UW','T IY AA K AH','DH IY AH G','D IH AA G AH'],
  ['DH IH S AE N G AH','D IY S AE NG K','DH IH S AE N D G UH','T IH S AH NG G','D IY S AH N G AH'],
  ['D IY S G AH','DH IH S G','DH IH S G ER','T IY S K AH']
];
const chinese={
  blue:['L AE N S','L AE N S AH','IY AE N S','L AH N S'],red:['HH UW M Z','HH UW M S','HH UH NG S','HH UW NG S AH'],
  green:['L IY S','L IY S AH'],yellow:['W AH N S','HH W AA NG S','W AH NG S'],
  hello:['DH AE JH OW UW','DH AE JH AH HH UW','D AA JH AW HH UW'],goodbye:['SH UH DH AY D IH','SH UH T AY D IH M','SH W OW Z AY JH IY EH N'],
  one:['IH F AH N','IY F AH N','IY K AH'],two:['L IY AH NG F AH N','L AH NG F AH N','L AH NG TH AH N','Y AH NG','L IY AH NG','AA F AH N','IY AH NG K'],
  three:['S AE N','S AH N','S AE N F AH N','S AH N F','S AE N F UW','S AE NG K','S AH NG K'],
  four:['S IH F AH N','S AH F AH N','S IH G AH'],five:['UW F AH N','UW F AH','UW G AH'],
  six:['L IY OW F AH N','L IH F','L IY OW G AH'],seven:['SH IY F AH N','SH IY K AH'],eight:['B AH F AH N','B AH K AH','B AH F IH NG']
};
const ordinalNames=['第一個','第二個','第三個','第四個'];
const englishPhones=name=>name.split(' ').map(w=>lexicon[w]).join(' ');
function paths(options,{cargo=false,hint=true}={}){
  const rows=[];
  function add(index,line,sounds,english=false,head=0,size=0){
    const expected=sounds.split(' ');
    rows.push({index,line,expected,english,head,size:size||expected.length});
  }
  if(hint)for(const p of ['HH EH L P','HH EH L P M IY','AY N IY D HH EH L P','G EY W AH T IY SH UH','G EH W AH T IH SH','T IY SH','K IY SH','W IH B UH CH UW D AW'])add('hint','給我提示',p);
  for(const p of ['AH G EH N','S AY T IH NG IH T S','S EH T IH NG IH T S','S AY SH UW IY T S','S EH SH L IY T S'])add('repeat','再聽一次',p);
  options.forEach(({names},i)=>{
    if(!cargo&&ordinals[i]){
      for(const path of ordinals[i]){
        add(i,ordinalNames[i],path);
        if(path.split(' ').length>2){
          for(const head of ['W AH SH AH N','SH AE N'])add(i,ordinalNames[i],head+' '+path);
        }
      }
      for(const head of ['N AH M B ER','AA P SH AH N'])add(i,ordinalNames[i],head+' '+lexicon[small[i+1]]);
    }
    for(const name of new Set(names)){
      if(!name||!name.split(' ').every(k=>Object.hasOwn(lexicon,k)))continue;
      for(const cn of chinese[name]||[])add(i,name,cn);
      const raw=englishPhones(name),count=raw.split(' ').length;
      if(name==='hello')add(i,name,'HH EH L OW',true);
      if(name==='four')add(i,name,'F AO',true);
      const variants=[['',''],['i choose',''],["it's",''],['','please']];
      if(color.test(name))variants.push(['the','box'],['','box']);
      if(shape.test(name))variants.push(['find the',''],['the','']);
      if(/^(apple|orange|eraser|egg)$/.test(name))variants.push(['an','']);
      if(/^(book|pencil|cat|dog|rabbit|bird|banana|bag|cake|cookie)$/.test(name))variants.push(['a','']);
      if(cargo)variants.push(['i need','']);
      for(const [before,after] of variants){
        const a=before?englishPhones(before).split(' '):[],b=after?englishPhones(after).split(' '):[];
        add(i,name,[...a,...raw.split(' '),...b].join(' '),true,a.length,count);
      }
    }
  });
  return rows;
}

// Compare the answer itself as well as the entire phrase, so the shared
// "I choose..." or "...please" can never carry an otherwise missing word.
function align(row,heard){
  const {expected,head,size}=row;
  const m=expected.length,n=heard.length;
  if(Math.abs(m-n)>Math.max(2,m*.42))return;
  const grid=Array.from({length:m+1},()=>new Float32Array(n+1));
  const steps=Array.from({length:m+1},()=>new Uint8Array(n+1));
  for(let j=1;j<=n;j++){grid[0][j]=j;steps[0][j]=2}
  for(let i=1;i<=m;i++){
    grid[i][0]=i;steps[i][0]=1;
    for(let j=1;j<=n;j++){
      const sound=expected[i-1],phone=heard[j-1];
      const cost=row.line==='two'&&sound==='T'&&phone.sound==='S' ? .7 :distance({sound},phone);
      const a=grid[i-1][j-1]+cost;
      const b=grid[i-1][j]+1,c=grid[i][j-1]+1;
      const low=Math.min(a,b,c);
      grid[i][j]=low;
      steps[i][j]=low===a?0:low===b?1:2;
    }
  }
  const costs=Array(m).fill(0);
  for(let i=m,j=n;i||j;){
    if(steps[i][j]===1)costs[--i]++;
    else if(steps[i][j]===2){costs[Math.max(0,i-1)]++;j--}
    else{costs[i-1]+=grid[i][j]-grid[i-1][j-1];i--;j--}
  }
  const core=costs.slice(head,head+size),loss=core.reduce((s,c)=>s+c,0);
  const total=grid[m][n]/Math.max(n,m);
  const error=Math.max(total,loss/Math.max(size,n-m+size)*.86);
  let at=core.indexOf(Math.max(...core));
  let focus=row.line;
  if(row.english)for(const word of row.line.split(' ')){
    focus=word;
    if(at<lexicon[word].split(' ').length)break;
    at-=lexicon[word].split(' ').length;
  }
  return {...row,error,focus,at,loss};
}
export function hear(options,phones,mode){
  if(!Array.isArray(options)||phones.length<2||phones.length>48)return {retry:'speech'};
  const matches=new Map();
  for(const row of paths(options,mode)){
    const hit=align(row,phones);
    if(hit&&(!matches.has(hit.index)||matches.get(hit.index).error>hit.error))matches.set(hit.index,hit);
  }
  const [best,other]=[...matches.values()].sort((a,b)=>a.error-b.error);
  if(!best||best.error>.37||other&&other.error-best.error<.085)return {retry:'speech'};
  const {index,line,english,loss,focus,at,size,error}=best;
  if(typeof index==='string')return error<=.17?{command:index}:{retry:'speech'};
  if(!english&&error>.21)return {retry:'speech'};
  if(english&&size<=2&&loss>=.95)return {retry:'speech'};
  const result={index,line,english};
  if(english&&(loss>=.69||error>.235)){
    const position=at===0?'start':at===lexicon[focus].split(' ').length-1?'end':'mid';
    result.practice={word:focus,position,tip:words[focus]?.[1]};
  }
  result.clear=error<=.16&&!result.practice;
  return result;
}
