import {practiceVote,previewGame} from './recall-coach.mjs?v=94';
import {compareGames} from './game-progress.mjs?v=94';
import {lessonFor,stepSpec} from './step-lesson.mjs?v=81';
import {similarPool} from '../school/similar.mjs?v=39';
import {reviewDate} from '../school/retention.mjs?v=34';

const day=86400000;
const subjectName={math:'數學',english:'英文'};
const pace={
  rebuild:'吉米果先示範，再讓孩子從兩個選項找答案。',
  steady:'先做暖身任務，再用兩個選項重試原題。',
  transfer:'先讓孩子找線索，再收起道具，讓孩子自己試。',
  challenge:'先玩兩個小任務，再重做上次那題。'
};

function trend(rows,prior){
  const last=rows.at(-1).solo;
  const before=rows.length>1?rows[0].solo:prior?.solo;
  if(!Number.isInteger(last))return '最近一回缺少逐題紀錄，暫時無法比較。';
  if(!Number.isInteger(before))return '本週最近一回獨立答對 '+last+'/3 題，還沒有可比較的起點。';
  const diff=last-before;
  const label=rows.length>1?'本週首回到最近一回':'上週最後一回到本週首回';
  return label+'　'+before+'/3 → '+last+'/3，'+(diff===0?'獨立答對題數持平。':
    '獨立'+(diff>0?'多':'少')+'答對 '+Math.abs(diff)+' 題。');
}

function comparison({games,leader,reason}){
  if(games.some(g=>g.solo===null))return '部分紀錄不完整，先不比較。';
  if(leader)return '本週玩完「'+leader+'」後，獨立答對率最高。';
  if(reason==='single')return '本週只玩了這一款，還不能比較。';
  if(reason==='tied')return '本週獨立答對率並列，兩款都可以試。';
  return '有遊戲還沒玩滿 2 回，先不排名。';
}

function gameAdvice(note,index){
  const p=note.practice;
  const plan=previewGame(note,index,similarPool(note.unit,note.item));
  if(!plan)return;
  const {play,level,pick,task}=plan;
  const why=pick?.reason==='switch'?'連續兩回卡住，換成「'+play+'」。':
    pick?'依近 30 天的表現，先玩「'+play+'」。':
    '先換成「'+play+'」，試試另一種玩法。';
  const focus=p.right===3?'用過提示':'答錯';
  return why+'從上次'+focus+'的題目開始，'+(task?'練習「'+task+'」。':'')+pace[level]+'接著獨立挑戰 3 題。';
}

// Only current notebook entries may produce an action. A later review or
// correction supersedes the last game even if the game itself was a pass.
function nextSteps(rows,index,live,range){
  const notes=[...new Set(rows.map(r=>r.note).reverse())].filter(n=>live.has(n));
  const pending=notes.find(n=>!n.resolved);
  const due=notes.map(n=>n.plan?.due).filter(Number.isInteger).sort((a,b)=>a-b)[0];
  const actions=[];
  let replay=false;
  if(pending){
    const row=rows.findLast(r=>r.note===pending&&r.practice===pending.practice);
    if(row&&Number.isInteger(row.solo)&&!pending.lastReview){
      const advice=gameAdvice(pending,index);
      if(advice){actions.push(advice);replay=true}
    }
    if(!replay)actions.push('先從錯題本的「待訂正」重看卡住的那一步，再練 3 題類似題。');
  }
  if(due!=null){
    const when=due<=range.end?'已到期':reviewDate(due)+' 起';
    actions.push((pending?'另一組':'這組')+'已獨立過關，'+when+'，請從首頁「到期複習」換題確認。');
  }
  if(!actions.length)actions.push(notes.some(n=>n.retained)?'兩次複習都答對了。下週換個例子，讓孩子教家長怎麼做。':
    '這組紀錄已更新，請先看錯題本的最新進度。');
  return {next:actions.join(''),replay,attempt:replay?pending.practice:null};
}

// One index per learner and selected report cutoff. The report week uses
// posted time (including Sunday's rollover). Game ranking for the next
// lesson uses the same rolling evidence as an unopened practice link.
export function weeklyGames(range,book,anchors){
  const index=new Map(),attempts=new WeakMap();
  function observe(event,note){
    if(!event.practice.coach?.game)return;
    const vote=practiceVote(note,event,range.to-1,0,index);
    if(vote&&anchors)attempts.set(event.practice,event.id);
  }
  function finish(history){
    const live=new Set(history.notebook),groups=new Map(),items=[];
    for(const [key,rows] of index){
      const last=rows.at(-1),from=last.practice.coach.firstPlay;
      if(Number.isSafeInteger(from)&&from>0&&from<=last.at)index.set(key,rows.filter(r=>r.at>=from));
      for(const row of rows){
        if(row.time<range.from-7*day)continue;
        const concept=JSON.stringify([row.note.unit,row.practice.coach.topic]);
        if(!groups.has(concept))groups.set(concept,[]);
        groups.get(concept).push(row);
      }
    }
    for(const group of groups.values()){
      group.sort((a,b)=>a.time-b.time||a.at-b.at);
      const rows=group.filter(r=>r.time>=range.from);
      if(!rows.length)continue;
      const {note,practice}=rows.at(-1),{subject,grade}=note.exam;
      const spec=stepSpec({subject,grade,id:practice.coach.topic},[{key:note.unit}]);
      const title=lessonFor(spec)?.title;
      if(!title)continue;
      const stats=compareGames(rows);
      const prior=group.findLast(r=>r.time<range.from);
      const {attempt,...plan}=nextSteps(rows,index,live,range);
      const item={subject,title:subjectName[subject]+' · '+title,book:book(note.exam),
        rounds:rows.length,trend:trend(rows,prior),comparison:comparison(stats),...stats,...plan};
      // Do not put event identifiers into report text, serialized items or email URLs.
      if(attempt&&anchors&&attempts.has(attempt))anchors.set(item,attempts.get(attempt));
      items.push(item);
    }
    return items.sort((a,b)=>Number(b.replay)-Number(a.replay));
  }
  return {observe,finish};
}

export const gameHeading='個人化遊戲 · 本週成果';
export const gameRule='每回挑戰 3 題，答對且沒用提示才算獨立答對。每款至少 2 回才比較，結果供陪練參考。這些挑戰也計入類似題回數。';
export const gameFollowUp='完成遊戲後，請孩子自己挑戰 3 題。答完一整回才會記入下週週報，獨立全對會安排 3 天後複習。';
export const weeklyDemo='review.html?v=96&mode=boost&demo=1&receipt=weekly&slot=1';
export function gameTotal(items){
  const games=new Set(items.flatMap(t=>t.games.map(g=>g.name)));
  return games.size+' 款遊戲 · '+items.reduce((sum,t)=>sum+t.rounds,0)+' 回挑戰 · '+items.length+' 個觀念';
}
export function gameScore(g){
  return g.solo===null?'紀錄不足':g.solo+'/'+(g.rounds*3)+' 題（'+Math.round(100*g.solo/(g.rounds*3))+'%）';
}
