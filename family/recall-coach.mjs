import {gameName,playLesson} from './reteach.mjs?v=97';
import {compareGames} from './game-progress.mjs?v=94';
import {foundation,guideKind,lessonLabel} from './foundations.mjs?v=89';
import {independent as soloCount,methodReport} from './coach-results.mjs?v=89';
import {validRetries} from '../school/guidance.mjs?v=40';
import {methods,observations} from '../tutor/memory.mjs?v=78';
import {cues} from '../tutor/teaching.mjs?v=79';
import {stepSpec,lessonFor} from './step-lesson.mjs?v=81';
import {home} from './footprints.mjs?v=80';

const pair=a=>Array.isArray(a)&&a.length===2&&a.every(x=>typeof x==='boolean');
const methodKey=k=>typeof k==='string'&&Object.hasOwn(methods,k);
const day=86400000;

// Only count independent answers and post-explanation checks for this skill.
// Smooth small samples, rotate after a failed/hinted set, and avoid claiming
// a preferred style when the evidence is tied or sparse.
export function chooseMethod(info,subject,now,previous){
  const fallback=subject==='math'?['v','s','e']:['s','v','e'];
  const tallies=Object.fromEntries(fallback.map(m=>[m,{key:m,wins:0,n:0}]));
  function count(at,method,ok){
    if(!methodKey(method)||!Number.isSafeInteger(at)||at<now-30*day||at>now+300000)return;
    const t=tallies[method];
    t.n++;if(ok)t.wins++;
  }
  for(const {time,check} of observations({trail:info.trail})){
    if(check)count(time,check[0],check[1]==='1');
  }
  for(const a of Array.isArray(info.attempts)?info.attempts.slice(0,10):[]){
    if(!pair(a?.marks)||!pair(a.hinted))continue;
    a.marks.forEach((ok,i)=>count(a.at,a.method,ok&&!a.hinted[i]));
  }
  const score=t=>(t.wins+1)/(t.n+2);
  const order=Object.values(tallies).sort((a,b)=>score(b)-score(a)||b.wins-a.wins);
  const last=previous?.coach?.method;
  const change=methodKey(last)&&!previous.success;
  const choices=order.filter(t=>!change||t.key!==last);
  const best=choices[0];
  const supported=best.wins>=2&&score(best)>.5&&score(best)>score(choices[1]);
  return {method:best.key,change,supported};
}

const full=q=>(q.voice?q.voice+'\n':'')+q.prompt;
const answer=q=>q.choices[q.correct];
const card=(name,goal,prompt,values,reason,retry,art,voice)=>({
  name,goal,prompt,choices:[...new Set(values.map(String))].slice(0,3),reason,retry,art,voice
});
const strip=(n,d,k,paint)=>({kind:'strip',n,d,k,paint});
const tags=words=>({kind:'tags',words});

// Work from the missed ratio, including later paper-strip questions.
function fraction(q,picked,focus){
  const old=q.prompt.match(/和 (\d+)\/(\d+)/);
  const paper=q.prompt.match(/紙帶分成 (\d+) 等份，塗了 (\d+) 份。每份再平分成 (\d+)/);
  if(!old&&!paper)return;
  const n=Number(old?.[1]||paper[2]),d=Number(old?.[2]||paper[1]);
  const [top,total]=answer(q).split('/').map(Number);
  const k=total/d;
  if(!Number.isInteger(k)||k<2||n*k!==top||total>48)return;
  const unchanged=focus==='miss'&&picked===n+'/'+total;
  const how='每一大格分成 '+k+' 小格。';
  return [
    card('看整條','上次要把 '+n+'/'+d+' 換成分母是 '+total+' 的分數。'+
      (unchanged?'塗色的部分也要跟著切喔！':'先看全部，再看塗色。'),
      '原本有 '+d+' 大格，現在有 '+total+' 小格。每一大格分成幾小格？',
      [k,k===d?k+1:d],total+' ÷ '+d+' ＝ '+k+'。'+how,'只看第一欄，從上往下數。',strip(n,d,k,false)),
    card('數塗色','塗色的 '+n+' 大格也切細了。'+how,'塗色的地方現在有幾小格？',
      [top,n],n+' × '+k+' ＝ '+top+'，顏色沒有變多，只是格子變小了。',
      '只數黃色，從左邊第一欄開始，每欄都有 '+k+' 格。',strip(n,d,k,true)),
    card('拼回分數','上面寫塗色格數，下面寫全部格數。',q.prompt,[answer(q),picked,...q.choices],
      n+'/'+d+' ＝ '+answer(q)+'。分子、分母一起乘 '+k+'，塗色範圍一樣大。','試著把塗色和全部各乘 '+k+'。',strip(n,d,k,true))
  ];
}
function rectangle(q,picked){
  const size=q.prompt.match(/長 (\d+) 公尺、寬 (\d+) 公尺/);
  if(!size)return;
  const x=Number(size[1]),y=Number(size[2]),edge=/柵欄|圍網/.test(q.prompt);
  const outward='沿著外框走',inside='鋪滿裡面',art={kind:'garden',x,y,edge};
  const rule=edge?'要走兩條長邊和兩條短邊。':'一排有 '+x+' 格，一共有 '+y+' 排。';
  const loop='（'+x+' ＋ '+y+'）× 2',fill=x+' × '+y;
  if(Number(answer(q))!==(edge?2*(x+y):x*y))return;
  return [
    card('指一指',edge&&Number(picked)===x+y?'走過一長一短，還要走回起點喔！':
      edge?'想像吉米果要沿著花園搭圍欄。':'想像吉米果要把草皮鋪滿花園。',
      edge?'搭圍欄要看哪裡？':'鋪草皮要看哪裡？',edge?[outward,inside]:[inside,outward],
      edge?'沿著外框一圈就是周長。':'鋪滿裡面的大小就是面積。','想想手指要沿邊走，還是塗滿格子？',art),
    card('找算法',rule,'長 '+x+' 公尺、寬 '+y+' 公尺，怎麼算'+(edge?'周長':'面積')+'？',
      edge?[loop,fill]:[fill,loop],rule,edge?'試著數數看四條邊。':'用每排的格子數乘排數。',art),
    card('回到原題',edge?'周長用公尺。':'面積用平方公尺。',q.prompt,
      [answer(q),picked,...q.choices],q.reason,rule,art)
  ];
}
function height(q,picked){
  const word=q.voice?.match(/(?:Lily is |He's |I'm )(tall|short|strong|thin)\./)?.[1];
  if(!word)return;
  const gesture={tall:'把手舉高',short:'把手放低',strong:'彎手臂秀肌肉',thin:'雙手靠近一點'};
  const who=q.voice.includes('Lily')?'Lily':q.voice.includes('Ben')?'Ben':'我';
  const clue=who==='我'?'I’m':who;
  const phrase=q.voice.includes('Lily')?'Lily is '+word+'.':q.voice;
  return [
    card('先找主角',q.voice,'「'+q.prompt.split('\n').at(-1)+'」要找誰的特徵？',
      [who,who==='Ben'?'Lily':'Ben'],'先找 '+clue+'，再看旁邊的形容詞。','先念出題目裡的人名。',tags(q.voice.split('. ').filter(Boolean)),q.voice),
    card('做個動作','跟我'+gesture[word]+'，一起念 '+word+'！','「'+phrase+'」描述的是哪個特徵？',
      [answer(q),picked],word+' 就是「'+answer(q)+'」。','跟我'+gesture[word]+'，再想想這個動作的意思。',tags([clue,word]),phrase),
    card('再聽一次','這次自己找出 '+clue+' 的線索。',q.prompt,[answer(q),...q.choices],
      q.reason,'找出 '+word+'，想想剛才的動作。',null,q.voice)
  ];
}
function general(q,picked,math){
  const hint=q.hint||q.reason;
  const correct=answer(q);
  const cards=tags(cues(q,math));
  const calc=q.reason.match(/(\d+(?:\.\d+)?)\s*([＋−×÷])\s*(\d+(?:\.\d+)?)\s*[＝=]/);
  const values=q.prompt.match(/\d+/g)?.map(Number);
  if(!calc&&math&&values?.length===2&&values.every(n=>n>0&&n<=30)&&/還有|剩下|吃了|拿走|送給|多幾|一共|合起來/.test(q.prompt)){
    const [a,b]=values,plus=a+b===Number(correct);
    if(plus||a-b===Number(correct)){
      const rule=plus?'合起來要用加法。':'拿走或比較差多少，要用減法。';
      const equation=a+(plus?' ＋ ':' − ')+b;
      return [
        card('找數字',q.prompt,'題目給了哪兩個數字？',[a+' 和 '+b,a+' 和 '+(b+1)],hint,'先指出第一個數，再指第二個。',cards),
        card('選算法',hint,'要怎麼算？',[equation,a+(plus?' − ':' ＋ ')+b],rule,rule,cards),
        card('算一算',rule,q.prompt,[correct,picked,...q.choices],equation+' ＝ '+correct+'。',hint,null)
      ];
    }
  }
  const word=!math&&q.voice&&(q.reason.match(/聽到「([^」]+)」，對應/)?.[1]||
    q.voice.match(/^(Good morning|Good night|Goodbye|Hello)\b/i)?.[1]);
  if(word&&q.voice.toLowerCase().includes(word.toLowerCase())){
    const phrase=word+' 在這裡的意思是「'+correct+'」。';
    const parts=q.prompt.split('\n').at(-1);
    return [
      card('圈出關鍵字',q.voice,'這句話裡出現了哪個字或詞？',
        [word,['Hello','Good night','Monday','Orange'].find(v=>!q.voice.toLowerCase().includes(v.toLowerCase()))],phrase,'慢慢念，找找「'+word+'」。',cards,q.voice),
      card('配對意思',word,'讀到「'+word+'」，要選哪個意思？',[correct,picked],
        phrase,phrase,tags([word]),word),
      card('聽完整句',parts,q.voice,[correct,...q.choices],phrase,'抓住「'+word+'」。',null,q.voice)
    ];
  }
  const first=math&&calc?
    card('選算式',q.prompt,'第一步可以怎麼算？',
      [calc[1]+' '+calc[2]+' '+calc[3],calc[1]+' '+({'＋':'−','−':'＋','×':'＋','÷':'＋'})[calc[2]]+' '+calc[3]],hint,hint,cards):
    card('找線索',q.prompt,math?'哪個方法能幫我們解題？':'用什麼方法找出意思？',
      [hint,math?'只看第一個數字就作答':'只照句子的長度猜答案'],hint,hint,cards,q.voice);
  return [first,
    card('一起選',hint,q.prompt,[correct,picked],'這裡要選「'+correct+'」。'+q.reason,q.reason,cards,q.voice),
    card('自己說一次',math?'說說看，為什麼要這樣算？':'指出讓你決定答案的字。',q.prompt,
      [correct,...q.choices],q.reason,hint,null,q.voice)];
}

// Both the result email and the next lesson use the same independent
// evidence. A URL cannot prescribe a method, a grade, or a difficulty.
function coachSpec(note,c){
  if(!c||!methodKey(c.method)||!/^fr-[a-f0-9-]{36}-0$/.test(note.exam.id))return;
  const {subject,grade}=note.exam;
  const spec=stepSpec({subject,grade,id:c.topic},[{key:note.unit}]);
  if(spec?.unit===note.unit)return spec;
}
// Rebuild a local index from ONE learner's synced events on each request.
// Different original questions may teach the same concept. Keep the
// curriculum unit, skill and compatible game pair separate.
const gameKey=(unit,c)=>JSON.stringify([unit,c.topic,c.path]);
export function practiceVote(note,event,now,since=0,gameHistory){
  const p=event.practice,at=event.answeredAt;
  if(note.lastReview||!Number.isSafeInteger(at)||at<Math.max(since,now-30*day)||
    at>event.time||at>now+300000||!validRetries(p.guideRetries)||!coachSpec(note,p.coach))return;
  const solo=soloCount(p);
  const name=gameName(p.coach);
  if(gameHistory&&name){
    const key=gameKey(note.unit,p.coach);
    if(!gameHistory.has(key))gameHistory.set(key,[]);
    // Unknown scores block a recommendation instead of inflating it.
    gameHistory.get(key).push({name,solo,practice:p,previous:note.practice,note,at,time:event.time});
  }
  if(solo===null)return;
  return {method:p.coach.method,solo};
}

// The strongest supported method gets another chance even after one miss.
// If this learner stalls twice on it for this specific note, change tack.
function methodFor(note,info,now,history){
  const previous=note.practice;
  const fallback=chooseMethod(info,note.exam.subject,now,previous);
  if(!previous||previous.success||!history?.votes.length)return fallback;
  const report=methodReport(history.votes);
  const key=Object.keys(methods).find(k=>methods[k]===report.leader);
  if(!key)return fallback;
  const last=previous.coach?.method;
  const [a,b]=history.recent.get(note)||[];
  if(last===key&&a?.method===key&&b?.method===key&&a.solo<3&&b.solo<=a.solo){
    return {...fallback,stalled:true};
  }
  return {method:key,supported:true,preferred:true,change:last!==key};
}

function pickQuestion(note,info,pool){
  const {subject,grade}=note.exam;
  const spec=stepSpec({subject,grade,id:info.topic},[{key:note.unit}]);
  if(!spec||spec.unit!==note.unit||![0,1].includes(info.index)||!Number.isInteger(info.round))return;
  const original=lessonFor(spec,info.round)?.questions[info.index];
  if(!original||full(original)!==note.item.prompt||answer(original)!==note.item.answer)return;
  // A synced answer is never instructional text. Look it up in the public bank.
  const source={...original,prompt:full(original)};
  return {spec,source,...practiceTarget(note,[...pool,source],source)};
}
function practiceTarget(note,choices,source){
  const p=note.practice;
  const miss=p?.mistakes.find(m=>choices.some(v=>v.prompt===m.prompt));
  const hint=p?.hints&&Array.isArray(p.prompts)&&Array.isArray(p.hinted)?
    p.prompts.slice(0,3).find((prompt,i)=>p.hinted[i]===true&&choices.some(v=>v.prompt===prompt)):null;
  const q=choices.find(v=>v.prompt===(miss?.prompt||hint))||source;
  if(!q)return;
  const options=q.choices.filter(x=>x!==answer(q));
  const picked=options.find(x=>x===(miss?.selected??note.item.selected))??options[0];
  return {q,picked,focus:miss?'miss':hint?'hint':'review'};
}
export function nextLevel(practice){
  if(!practice||practice.success)return null;
  const solo=soloCount(practice);
  return solo==null||solo<=1?'rebuild':practice.right<3?'steady':'transfer';
}

// Use the same decision for the mail preview and the next unopened lesson.
// A completed first game unlocks the adaptive replay. Stars never count as
// independent answers. Repeated retries in the tutorial warrant more help.
export function gameLevel(p){
  if(!gameName(p?.coach)||!validRetries(p.guideRetries))return 'challenge';
  const level=nextLevel(p);
  if(p.guideRetries.some(n=>n>=2))return level==='transfer'?'steady':'rebuild';
  return level;
}

// Only a validated, unfinished round can start a game. History ranks
// the two available games, never the questions a link grants access to.
function gamePlan(note,gameHistory,path,switchGame=false){
  const p=note.practice,c=p?.coach;
  if(!c?.basic||p.success||c.game!=null&&!gameName(c))return;
  const pair=[1,2].map(game=>gameName({...c,path,game}));
  if(!pair[0])return;
  const rows=gameHistory?.get(gameKey(note.unit,{...c,path}))||[];
  const stats=compareGames(rows);
  const best=stats.games.find(g=>g.name===stats.leader);
  const current=gameName(c);
  let game=c.game===1?2:1;
  let level=gameLevel(p);
  // A recommendation in the weekly report may repeat a past winner.
  // Its follow-up must instead try a different approach for the latest
  // unresolved attempt. The curriculum can change pairs between tasks.
  if(switchGame&&current){
    const last=rows.findLast(r=>r.practice===p);
    const previous=last&&rows.findLast(r=>r.practice===last.previous);
    const stuck=previous?.name===current&&previous.solo<3&&last.solo<=previous.solo;
    if(stuck)level='rebuild';
    const alternative=pair.includes(best?.name)&&best.name!==current?best.name:
      pair.includes(current)?pair.find(name=>name!==current):pair[game-1];
    if(!alternative||alternative===current)return;
    game=pair.indexOf(alternative)+1;
    return {game,play:alternative,level,previousGame:current,firstPlay:rows[0]?.at};
  }
  let pick;
  if(best){
    const last=rows.findLast(r=>r.practice===p);
    const previous=last&&rows.findLast(r=>r.practice===last.previous);
    const stalled=current===best.name&&previous?.name===current&&
      previous.solo<3&&last.solo<=previous.solo;
    if(stalled){
      level='rebuild';
    }else{
      game=pair.indexOf(best.name)+1;
      if(!current)level=nextLevel(p);
    }
    pick={...best,reason:stalled?'switch':'preferred'};
  }
  return {game,play:pair[game-1],level,pick,firstPlay:rows[0]?.at};
}

// A new mistake can call for different props even within the same unit.
// Resolve the task from the bank just as we do on opening the link.
export function previewGame(note,gameHistory,pool,switchGame=false){
  const c=note.practice?.coach,spec=coachSpec(note,c);
  if(!spec)return;
  const target=practiceTarget(note,pool);
  const steps=target&&standardSteps(spec,target.q,target.picked,target.focus);
  const path=steps?guideKind(steps):c.path;
  const plan=gamePlan(note,gameHistory,path,switchGame);
  if(plan&&target){
    const lesson=playLesson(note.practice,{...target,spec},steps,path,true,plan.level,plan.game,!!plan.previousGame);
    if(lesson)plan.task=lessonLabel({path,basic:lesson.stage});
  }
  return plan;
}

function standardSteps(spec,q,picked,focus){
  const math=spec.subject==='math';
  const steps=math&&spec.id.endsWith('.m96')?fraction(q,picked,focus):
    math&&spec.id.endsWith('.m95')?rectangle(q,picked):
    !math&&spec.id.endsWith('.height')?height(q,picked):null;
  return steps||general(q,picked,math);
}

// For parent reports we don't need a private lesson context. Resolve the
// most recent error against the same publisher's public bank.
export function recoveryLesson(note,practice,rows,pool){
  if(rows?.length!==3||!rows.includes(practice)||!pool.length)return;
  const spec=coachSpec(note,practice.coach);
  if(!spec||rows.some(p=>p.coach.topic!==spec.id))return;
  const miss=practice.mistakes.find(m=>pool.some(t=>t.prompt===m.prompt));
  const q=pool.find(t=>t.prompt===miss?.prompt)||pool[0];
  const wrong=q.choices.filter(x=>x!==answer(q));
  const picked=wrong.find(x=>x===miss?.selected)||wrong[0];
  const path=guideKind(standardSteps(spec,q,picked,'miss'));
  const lesson=foundation(rows,path,q,pool,spec.subject==='math');
  return {...lesson,path};
}

export function recallCoach(note,info,pool,now,history,switchGame=false){
  if(!info||note.lastReview||!/^fr-[a-f0-9-]{36}-0$/.test(note.exam.id))return;
  const model=pickQuestion(note,info,pool);
  if(!model)return;
  const {spec,q,picked,source,focus}=model,math=spec.subject==='math';
  let strategy=methodFor(note,info,now,history);
  const steps=standardSteps(spec,q,picked,focus);
  const path=guideKind(steps);
  const plan=history?.eligible?.has(note.practice)&&gamePlan(note,history.gameHistory,path,switchGame);
  const replayLevel=plan?.level;
  const game=plan&&playLesson(note.practice,model,steps,path,true,replayLevel,plan.game,!!plan.previousGame);
  if(game&&strategy.method===note.practice.coach.method)
    strategy=chooseMethod(info,spec.subject,now,note.practice);
  const {method}=strategy;
  const basic=!game&&recoveryLesson(note,note.practice,history?.struggles?.get(note.unit),pool);
  if(game){
    steps.splice(0,3,...game.steps);
  }else if(basic){
    steps.splice(0,2,...basic.steps);
    steps[2].name='回到上次那題';
    steps[2].goal='把剛學的方法用一次。'+steps[2].goal;
  }
  const [first,second]=steps;
  if(game&&replayLevel!=='challenge'){
    if(replayLevel==='rebuild')first.goal=first.reason+' '+first.goal;
  }else if(method==='e'){
    first.goal='看我示範。'+first.goal+' '+first.reason;
    second.goal='換你接手。'+second.goal;
  }else if(method==='s'){
    if(!basic&&!game){first.retryArt=first.art;first.art=null}
    if(second.art?.kind==='tags'){second.retryArt=second.art;second.art=null}
    if(!basic&&!game&&first.retryArt?.kind==='strip')first.goal='先想一想，怎麼把大格分成一樣多的小格？';
  }else{
    first.art??=tags(cues(q,math));
    second.art??=first.art;
  }
  // Reserve the model for teaching only. On a small bank rotate the older
  // review question back in, so independent checks still have three tasks.
  const independent=pool.filter(v=>v.prompt!==q.prompt);
  if(independent.length<3&&!independent.some(v=>v.prompt===source.prompt))independent.push(source);
  if(independent.length<3)return;
  const level=game?replayLevel:basic?'rebuild':nextLevel(note.practice);
  return {steps,independent,model:q,coach:{...strategy,focus,topic:spec.id,level,path:basic?.path||path,
    ...(game?{basic:game.stage,game:game.game,gameTitle:game.title,gameReason:plan.pick?.reason,
      ...(plan.previousGame?{previousGame:plan.previousGame}:{}),
      firstPlay:plan.firstPlay,label:lessonLabel({path,basic:game.stage})}:
      basic?{basic:basic.step,label:basic.label}:{})}};
}

export function coachingSummary(note,practice){
  const c=practice.coach;
  const spec=coachSpec(note,c);
  if(!spec)return;
  const {subject,grade}=note.exam;
  const [ask,check]=home(subject,grade,c.topic,c.method);
  const max=Math.max(...practice.guideRetries);
  const i=practice.guideRetries.indexOf(max);
  const basic=[1,2,3].includes(c.basic);
  return {ask,check,upcoming:!practice.success,observed:'吉米果用「'+methods[c.method]+'」陪孩子完成 3 步'+(basic?'基礎引導':'')+'。'+
    (max?'第 '+(i+1)+' 步重試了 '+max+' 次。':'每一步都一次答對。')+
      (basic&&practice.success?'回到同觀念的 3 題，孩子都能不靠提示答對。':''),

    focus:practice.success?'孩子已能不靠提示完成同觀念的 3 題。':'下回從答錯或用過提示的題目開始。連續卡住會換個方式教。'};
}
