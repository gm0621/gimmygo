import {teachingResult,finishResult,resultPanel} from './foundation-result.mjs?v=93';
import {gameProgress,progressPanel} from './game-progress.mjs?v=94';
import {weeklyEvidence,weeklyResultPanel,weeklyOrigin} from './weekly-game-result.mjs?v=97';
import {independent,methodReport,changeInSolo,methodCard} from './coach-results.mjs?v=89';
import {gameName} from './reteach.mjs?v=93';
import {trackRounds} from './foundations.mjs?v=89';
import {coachingSummary,practiceVote,nextLevel,previewGame,recoveryLesson} from './recall-coach.mjs?v=97';
import {guidePlan,needsGuide,streakAfter,validRetries} from '../school/guidance.mjs?v=40';
import {similarPool} from '../school/similar.mjs?v=39';
import {readable,summarize} from '../school/exam-history.mjs?v=40';
import {taiwanDay,scheduled} from '../school/retention.mjs?v=34';
import {resultTopic,resultDate} from './result-mail.mjs?v=38';

const url='https://gm0621.github.io/gimmygo/family/';
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const score=r=>({right:r.practice.right,hints:r.practice.hints,solo:independent(r.practice)});
const total=(list,prop)=>list.reduce((n,v)=>n+v[prop],0);

// A comparison must concern the same original mistake and the same
// correction cycle. An intervening delayed review starts a new cycle.
export function collectPractice({name,now,ids,events,practiceSince=0}){
  const selected=new Set(ids),seen=new Set(),courses=new Map(),cycles=new Map();
  const evidence=new Map(),struggles=new Map(),gameHistory=new Map();
  const weeklyGames=weeklyEvidence();
  const retries=new WeakSet();
  const rows=events.filter(r=>{
    if(!readable(r)||seen.has(r.id))return false;
    seen.add(r.id);
    return true;
  });
  const history=summarize(rows,{onPractice(r,note){
    if(!Number.isFinite(r.answeredAt)||r.answeredAt<practiceSince||r.answeredAt>r.time||
      r.answeredAt>now+300000)return;
    const anchor=note.lastReview?.id;
    let series=cycles.get(note);
    if(!series||series.anchor!==anchor){
      series={anchor,note,rounds:[],games:[]};
      cycles.set(note,series);
    }
    const guided=validRetries(r.practice.guideRetries);
    const coaching=guided&&!anchor&&coachingSummary(note,r.practice);
    const vote=practiceVote(note,r,now,practiceSince,gameHistory);
    // The selected IDs control notifications and practice links. Other
    // eligible games are context only, even when already reported.
    const played=coaching&&gameName(r.practice.coach);
    if(played&&Number.isSafeInteger(r.answeredAt)&&r.answeredAt>=now-30*86400000){
      series.games.push({name:played,solo:vote?.solo??null,selected:selected.has(r.id)});
      weeklyGames.observe(note,r,played,vote?.solo??null,selected.has(r.id));
      if(vote&&selected.has(r.id)&&(weeklyOrigin(r)||r.weeklyRetry===true))retries.add(r.practice);
    }
    if(coaching&&selected.has(r.id)&&r.practice.coach.basic){
      const outcome=teachingResult(note,r.practice,struggles.get(note.unit),coaching,series.outcome,series.lastEligible);
      if(outcome)series.outcome=outcome;
    }
    series.lastEligible=vote?r.practice:null;
    const recent=trackRounds(struggles,note,r.practice,vote);
    if(vote){
      if(!evidence.has(note.unit))evidence.set(note.unit,[]);
      evidence.get(note.unit).push(vote);
    }
    if(coaching&&selected.has(r.id)){
      const basic=recent?.length===3&&recoveryLesson(note,r.practice,recent,similarPool(note.unit,note.item));
      if(basic){
        const {observed,focus,ask,help,check}=basic;
        series.guided={observed,focus,ask,help,check,upcoming:true,basic:true};
      }else series.guided=coaching;
      series.coached=true;
    }else if(selected.has(r.id)&&guided&&needsGuide(series.streak)){
      const guide=guidePlan(similarPool(note.unit,note.item),note.practice);
      if(guide){
        const retries=r.practice.guideRetries;
        const i=retries.indexOf(Math.max(...retries));
        series.guided={...guide.parent,focus:guide.parent.focus.replace('這次選到','先前選到'),observed:retries[i]?
          '完成 3 步引導，其中「'+guide.steps[i].name+'」重試了 '+retries[i]+' 次才答對。':
          '3 步引導都一次答對了。'};
      }
    }
    series.streak=streakAfter(series.streak,r.practice);
    if(!selected.has(r.id)){
      if(!series.rounds.length)series.previous=r.success?null:score(r);
      return;
    }
    const {unit}=note;
    if(!courses.has(unit))courses.set(unit,new Set());
    courses.get(unit).add(series);
    series.rounds.push(r);
  }});
  if(!courses.size)return {skip:true};
  const queue=scheduled(history.notebook),today=taiwanDay(now);
  let latest=0,earliest;
  const topics=[];
  for(const [unit,series] of courses){
    const coached=[...series].some(s=>s.coached);
    // Don't label a successful set unfinished or grant access to another
    // mistake just because it happens to be in the same textbook unit.
    const participants=new Set([...series].map(s=>s.note));
    const notes=history.notebook.filter(n=>n.unit===unit&&(!coached||participants.has(n)));
    const pending=notes.filter(n=>!n.resolved).length;
    const title=resultTopic(unit,series.values().next().value.note.exam.subject).title;
    const sets=[];
    for(const {note,rounds,previous,streak,guided,outcome,games} of series){
      const last=rounds.at(-1);
      latest=Math.max(latest,last.answeredAt);
      const first=rounds.length>1?score(rounds[0]):previous||null;
      const comparable=first?(rounds.length>1?'第 1 回':'上次'):'';
      let support=guided;
      if(!last.practice.coach&&needsGuide(streak)&&!note.resolved&&notes.includes(note)&&note.practice===last.practice){
        const guide=guidePlan(similarPool(unit,note.item),last.practice);
        if(guide)support={...guide.parent,upcoming:true,
          observed:'同一組練習連續 '+streak+' 回都有答錯。'+(guided?.observed||'')};
      }
      const counts=rounds.map(r=>independent(r.practice));
      const weekly=weeklyGames.result(rounds);
      const progress=!weekly.length&&outcome?.games&&gameProgress(games);
      sets.push({...(outcome?{outcome:finishResult(outcome,note,last.practice,support)}:{}),
        ...(weekly.length?{weekly}:{}),
        ...(progress?{progress}:{}),
        ...(counts.every(Number.isInteger)?{solo:counts.reduce((sum,n)=>sum+n,0)}:{}),
        ...(support?{support}:{}),...(coached?{hints:rounds.reduce((n,r)=>n+r.practice.hints,0)}:{}),count:rounds.length,right:rounds.reduce((n,r)=>n+r.practice.right,0),
        first,last:score(last),comparable,
        path:rounds.length>2&&rounds.length<=6?rounds.map(r=>r.practice.right):null});
    }
    const passed=[...participants].every(n=>notes.includes(n)&&n.resolved&&n.practice?.success);
    const status=pending?'practice':passed?'mastered':'updated';
    const dates=[...new Set(queue.filter(n=>participants.has(n)).map(n=>n.plan.due))];
    if(dates.length&&(earliest==null||dates[0]<earliest))earliest=dates[0];
    // Practice the child's latest unfinished sets before other open notes
    // in this unit. Only these references can ever be used by this link.
    const rank=n=>Number(retries.has(n.practice))*4+Number(participants.has(n))*2+Number(needsGuide(n.streak));
    const open=notes.filter(n=>!n.resolved).sort((a,b)=>rank(b)-rank(a));
    const refs=open.map(n=>({parent:n.exam.id,number:n.item.number,review:n.lastReview?.id||null,
      ...(retries.has(n.practice)?{switchGame:true}:{})}));
    const first=open[0]?.practice;
    const focus=first?.right<3?'miss':first?.hints?'hint':'unit';
    const basic=[...series].some(s=>s.guided?.basic&&s.note===open[0]&&s.note.practice===s.rounds.at(-1).practice);
    const plan=first?.coach?.basic&&[...series].some(s=>s.note===open[0]&&s.outcome&&s.lastEligible===first&&s.rounds.at(-1).practice===first)?
      previewGame(open[0],gameHistory,similarPool(unit,open[0].item),retries.has(first)):null;
    const level=plan?plan.level:basic?'rebuild':coached?nextLevel(first):null;
    const scope={unit,refs,...(coached&&practiceSince?{practiceSince}:{})};
    topics.push({title,status,pending,sets,...(coached?{teaching:methodReport(evidence.get(unit)||[]),level,
      ...(plan?.previousGame?{previousGame:plan.previousGame,task:plan.task}:{}),
      ...(plan?{play:plan.play,...(plan.pick?{pick:plan.pick}:{})}:basic?{basic}:{})}:{}),
      ...(pending?{scope,focus}:{}),count:total(sets,'count'),right:total(sets,'right'),
      dates:dates.map(day=>({date:resultDate(day),due:day<=today}))});
  }
  // Links use opaque keys. Only curriculum examples and bounded retry
  // counts go in the coaching copy. Never echo user-supplied responses.
  const footprint=topics.some(t=>t.teaching);
  return {summary:{kind:'practice',name,day:resultDate(taiwanDay(latest)),topics,
    ...(footprint?{footprint:true,clock:new Date(latest+28800000).toISOString().slice(11,16)}:{}),
    rounds:total(topics,'count'),right:total(topics,'right'),
    next:earliest==null?null:{date:resultDate(earliest),due:earliest<=today,
      titles:topics.filter(t=>t.dates[0]?.date===resultDate(earliest)).map(t=>t.title)}}};
}

function progress(set){
  const {first,last,comparable}=set;
  if(!first)return {scores:'這回答對 '+last.right+' / 3 題',change:(last.hints?'有 '+last.hints+' 題看過提示。':'這回沒有用提示。')+'先記下這次成績，下回再比較。'};
  const diff=last.right-first.right,help=last.hints-first.hints;
  const scores=set.path?'每回答對　'+set.path.map(n=>n+'/3').join(' → '):comparable+' '+first.right+'/3 → '+(comparable==='上次'?'這回':'最後一回')+' '+last.right+'/3';
  const change=diff===0?'答對題數相同':(diff>0?'多':'少')+'答對 '+Math.abs(diff)+' 題';
  const hints=help===0?(last.hints?'兩回都有 '+last.hints+' 題看過提示':'兩回都沒有用提示'):
    '使用提示的題數從 '+first.hints+' 題'+(help<0?'減到 ':'增加到 ')+last.hints+' 題';
  return {scores,change:(set.path?(diff===0?'第一回和最後一回':'最後一回比第一回'):'')+change+'，'+hints+'。'};
}
const styles={
  mastered:['已掌握','#006254','#e9f9f2'],
  practice:['再練一下','#87430c','#fff5df'],
  updated:['進度已更新','#39577d','#eef5ff']
};
function guidance(t){
  if(t.status==='mastered')return '已經能不看提示，自己答對一整回 3 題。';
  if(t.status==='updated')return '訂正紀錄已更新，請到錯題本查看目前的進度。';
  if(t.sets.some(s=>s.support?.upcoming))return '點下方按鈕，吉米果會先帶孩子一步一步想。3 步都答對後，再獨立練 3 題。';
  if(t.focus==='hint')return '上回用了提示。先讓孩子做二選一暖身，再挑戰原本卡住的觀念。答完請孩子說說為什麼這樣選。';
  if(t.focus==='miss')return '先從二選一開始，重練答錯的觀念。請孩子說說兩個選項哪裡不同，再試著獨立完成最後一題。';
  if(t.focus==='unit')return '同單元還有待訂正的題目。請孩子先讀題，說說要找什麼，再自己選答案。';
  const last=t.sets.at(-1).last;
  const why=last.right===3&&last.hints?'最後一回全部答對了，再試著不看提示完成。':last.right<3?
    '先請孩子說說上一回哪裡卡住，再一起看解析。':'這組已過關，同單元還有其他題目。';
  return why+'還有 '+t.pending+' 題待訂正。';
}
export function practiceEmail(data,{pause,sample=false,keys=[],guided=false,preview=''}={}){
  const {name,day,topics,rounds,right,next}=data;
  const mastered=topics.filter(t=>t.status==='mastered').length;
  const {footprint,clock}=data;
  const outcomes=topics.filter(t=>t.sets.some(s=>s.outcome));
  const taught=outcomes.length>0;
  const sets=topics.flatMap(t=>t.sets);
  const weekly=sets.some(s=>s.weekly?.length);
  const games=sets.flatMap(s=>s.outcome?.games||[]);
  const played=games.length>0;
  const compared=sets.some(s=>s.progress);
  const personal=topics.some(t=>t.pick);
  const gameNames=[...new Set(games.map(g=>g.name))].join('、');
  const gameCount=total(games,'count');
  const basicMode=footprint&&topics.some(t=>t.basic&&t.scope);
  const continuing=footprint&&topics.some(t=>t.teaching&&t.scope);
  const category=weekly?'週報推薦遊戲 · 練習成果':played?'學習腳印 · 互動小遊戲成果':taught?'學習腳印 · 基礎引導教學成果':footprint?'學習腳印加強練習成果':'孩子的加強練習成果與下次複習';
  const subject=sample&&preview==='weeklySwitch'?'GimmyGo｜試寄 · 週報推薦遊戲 · 練習成果與換遊戲挑戰':
    'GimmyGo｜'+(sample?'試寄 · ':'')+category+
    (weekly?'與下次複習':personal?' · 吉米果為你選的遊戲':compared?' · 換遊戲後的進步':played?(preview==='replay'?' · 換個遊戲再挑戰':'與下次複習'):taught?(preview==='play'?' · 換個玩法再試試':''):basicMode?' · 從基礎再試一次':continuing?' · 繼續加強練習':'');
  const title=name+'完成了 '+rounds+' 回'+(played&&gameCount===rounds?(compared?'小遊戲':'小遊戲挑戰'):'加強練習');
  const combined=compared&&sets.every(s=>s.progress?.added===s.count);
  const intro=(sample?'這是小橘子的試玩範例，不影響家庭紀錄。':'')+
    (weekly?'每回 3 題，答對且沒看提示才算獨立答對。每個觀念都用這次最後一回和上週最後一回比較，題目難度可能不同。':
      personal?'進步幅度看同一組錯題。選遊戲時，吉米果會比較開啟通知後近 30 天內，同一觀念下每款至少 2 回的表現。用過提示就不算獨立答對。題目難度可能不同，結果供陪練參考。':
      compared?'每回 3 題，沒看提示就答對才算獨立答對。只比較開啟通知後近 30 天內，同一組錯題的遊戲表現。題目難度可能不同，結果供陪練參考。':
      played?'星星代表完成引導。收起道具後，換 3 題自己做，沒看提示就答對才算獨立答對。三題都能自己完成，過幾天再確認是否記得。':
      taught?'只比較同一組錯題在基礎引導前一回和引導後最後一回的表現。答對且沒用提示才算獨立答對，3 步引導不計分。':
      basicMode?'今天先選一個單元，照著「在家陪練」問一句，再按「繼續加強練習」，陪孩子從基礎再試一次。':'');
  const allChecked=taught&&sets.every(s=>s.count===1&&Number.isInteger(s.outcome?.after));
  const totalScore=played&&sets.every(s=>Number.isInteger(s.solo))?['獨立答對',total(sets,'solo')+' / '+rounds*3]:
    allChecked?['獨立答對',sets.reduce((n,s)=>n+s.outcome.after,0)+' / '+rounds*3]:
    ['累計答對',right+' / '+rounds*3];
  const metrics=[combined?['近 30 天合計',total(sets.map(s=>s.progress),'rounds')+' 回']:
    played&&gameCount===rounds?['完成遊戲',gameCount+' 回']:['完成練習',rounds+' 回'],
    compared?['本次'+totalScore[0],totalScore[1]]:totalScore,['本次已掌握',mastered+' / '+topics.length+' 單元']];
  const completed='最後練習 · '+day+(clock?' '+clock:'')+' · 台灣時間';
  const gameHeading=compared?'這次玩的遊戲':'玩過的遊戲';
  const gameList=compared?gameNames.split('、').map(v=>'<span style="white-space:nowrap">'+escape(v)+'</span>').join('、'):escape(gameNames);
  const text=[subject,title,...(played?[gameHeading+'　'+gameNames]:[]),completed,metrics.map(([k,v])=>k+' '+v).join('　'),intro];
  const overview=[];
  if(taught){
    for(const [state,caption] of [['mastered',weekly?'本次已掌握':'本次已理解'],['practice',weekly?'還需要加強':'還要加強']]){
      const list=(played?topics:outcomes).filter(t=>t.status===state).map(t=>t.title);
      if(list.length)overview.push([caption,list.join('、')]);
    }
    for(const [caption,body] of overview)text.push(caption+'　'+body);
  }
  const when=next?(next.due?'已到期，今天就能複習':next.date+(played?' 00:00 起':'')):'目前沒有排定日期';
  const what=next?next.titles.join('、')+'。'+(next.due||played?'':'當天 00:00 起開放。')+'請從孩子裝置首頁點「到期複習」。'+
    (footprint&&!next.due?'已開啟「到期複習提醒」的家庭，當天傍晚 6 點起請留意提醒信。':''):
    topics.some(t=>t.pending)?'在同一回獨立答對 3 題後，系統會安排 3 天後複習。':'這些練習目前沒有待複習的題目。';
  text.push('','下次複習 · 台灣時間',when,what);
  const cards=topics.map((t,slot)=>{
    const [label,color,bg]=styles[t.status];
    const heading=(footprint&&!t.teaching?'錯題本 · ':'')+t.title+' · '+(compared?'本次 ':'')+t.count+' 回';
    const status=t.teaching&&t.status==='mastered'?'本次已掌握':label;
    text.push('',status+'　'+heading);
    const lines=t.sets.map((s,i)=>{
      const prefix=t.sets.length>1?'第 '+(i+1)+' 組（'+s.count+' 回）　':'';
      if(s.weekly?.length){
        const panel=weeklyResultPanel(s,prefix,text,escape);
        const result=s.outcome;
        if(!result)return panel;
        const task=result.games?.at(-1)?.label;
        const details=[task&&'這回練習　'+task,result.strength,result.target,result.home?.ask&&'在家試試　'+result.home.ask,
          result.home?.help&&'卡住時　'+result.home.help,result.home?.check&&'確認理解　'+result.home.check].filter(Boolean);
        text.push(...details);
        return panel+details.map(line=>'<p style="margin:6px 0">'+escape(line)+'</p>').join('');
      }
      if(s.progress){
        const panel=progressPanel(s.progress,prefix,text,escape);
        // The trend already compares first and latest scores. Show just
        // the latest check here so there's no competing second baseline.
        const latest={...s.outcome.games.at(-1),count:1,before:null};
        return panel+resultPanel({...s.outcome,games:[latest]},'最近一回 · ',text,escape);
      }
      if(s.outcome)return resultPanel(s.outcome,prefix,text,escape);
      const {scores,change}=t.teaching?{
        scores:s.path?'每回答對　'+s.path.map(n=>n+'/3').join(' → '):
          (s.count===1?'這回答對 ':'共答對 ')+s.right+'/'+(s.count*3)+' 題',
        change:s.hints?'共 '+s.hints+' 題用過提示。':'這次練習沒有用提示。'
      }:progress(s);
      const solo=t.teaching?changeInSolo(s):'';
      text.push(prefix+scores,change,solo);
      const tips=s.support&&(!t.teaching||s.support.upcoming)?[
        [s.support.basic?'最近 3 回的觀察':'作答觀察',s.support.observed],
        ...(s.support.basic?[['可能卡在哪裡',s.support.focus]]:[]),
        ...(!t.teaching?[[s.support.upcoming?'可能卡在哪裡':'引導後再確認',s.support.focus]]:[]),
        [s.support.basic?'在家陪練 · 先問一句':'陪孩子試試看',s.support.ask],
        ...(s.support.help?[['如果答不出來',s.support.help]]:[]),
        ['怎麼知道孩子懂了',s.support.check]
      ]:[];
      if(t.teaching&&s.support&&!s.support.upcoming)tips.push(['最後一回',s.support.observed]);
      for(const [title,body] of tips)text.push(title+'　'+body);
      const coaching=tips.length?'<div style="background:#fff;border-radius:14px;padding:3px 14px 12px;margin:12px 0">'+
        tips.map(([title,body])=>'<div style="margin-top:10px;font-size:15px"><b style="color:#00695f">'+title+'</b><br>'+escape(body)+'</div>').join('')+'</div>':'';
      return `<p style="margin:10px 0 6px"><b style="font-size:17px">${prefix}${scores}</b><br>${change}</p>${solo?'<p style="margin:8px 0;font-weight:bold;color:#164963">'+escape(solo)+'</p>':''}${coaching}`;
    }).join('');
    const hasGames=t.sets.some(s=>s.outcome?.games?.length);
    let comparison='';
    if(t.previousGame){
      const title='換個遊戲　'+t.previousGame+' → '+t.play;
      const why='從這回'+(t.focus==='hint'?'用過提示':'答錯')+'的那一題開始，'+
        (t.task?'練「'+t.task+'」。':'換個方法再試一次。');
      text.push(title,why);
      comparison='<div style="background:#e0f6ee;border-radius:14px;padding:14px;color:#155046;margin-top:12px"><b style="font-size:18px">'+
        escape(title)+'</b><br>'+escape(why)+'</div>';
    }else if(t.pick){
      const pick=t.pick;
      const title='下一回 · '+t.play;
      const why=pick.reason==='switch'?'玩「'+pick.name+'」時，這組題目連續兩回獨立答對的題數沒有增加。換個遊戲，從示範開始。':
        '練這個觀念時，孩子玩完「'+pick.name+'」後，'+pick.rounds+' 回共獨立答對 '+pick.solo+' / '+(pick.rounds*3)+' 題，答對率最高。';
      text.push(title,why);
      comparison='<div style="background:#e0f6ee;border-radius:14px;padding:14px;color:#155046;margin-top:12px"><b style="font-size:18px">'+
        escape(title)+'</b><br>'+escape(why)+'</div>';
    }else if(hasGames&&t.teaching?.leader){
      const tip='近 30 天，孩子用「'+t.teaching.leader+'」後的獨立答對率最高。';
      text.push(tip);
      comparison='<p style="font-size:15px;margin:8px 0">'+escape(tip)+'</p>';
    }else if(!hasGames&&t.teaching)comparison=methodCard(t.teaching,text,escape);
    const completedLesson=t.sets.some(s=>s.outcome);
    const challenge={rebuild:'前兩題先做二選一，最後一題換情境試試。',steady:'先用一題二選一暖身，再獨立解兩題。',transfer:'從上次用過提示的題目開始，接著換新例子，不先給提示。'};
    const pace={rebuild:'吉米果先示範，再把題目拆小，讓孩子從兩個選項中找答案。',
      steady:'先做一個暖身任務，再從兩個選項中重試原題。',
      transfer:'先讓孩子自己找線索，再收起道具重試原題。答錯時會縮減選項，陪孩子比較。'};
    const activity={'果凍切切樂':'切開果凍，分別數出整盤和黃色的小塊。','星星巧克力':'動手把巧克力裝進盒子，數出裝好的小格。','名牌偵探':'把英文單字配到正確的人名或意思。','小小郵差':'先找收件人，再把形容詞送給對的人。','花園尋寶':'沿路找寶藏，分清外框和裡面。'};
    const advice=t.previousGame?(activity[t.play]||'')+pace[t.level]+
      '再挑戰 3 題，最後換個例子。若還需要幫忙，下一回會再換玩法。':
      t.play&&(hasGames||t.pick)?(t.pick?'':'下回玩「'+t.play+'」，')+'先練上次'+(t.focus==='hint'?'用過提示':'答錯')+'的題目。'+
      (activity[t.play]||'')+(pace[t.level]||'')+'再試 3 題，都能自己答對就安排 3 天後複習。':
      t.play?'這次玩「'+t.play+'」！用兩個小任務練習卡住的步驟，再回到上次'+
      (t.focus==='hint'?'用過提示':'答錯')+'的題目。集滿 3 顆星後，收起道具，獨立挑戰 3 道類似題。':
      t.teaching&&t.status==='practice'?
      (t.teaching.leader?'優先用「'+t.teaching.leader+'」。':'吉米果會依最新紀錄調整教法。')+
      (t.basic?'先做兩個基礎小任務，再回到上次的錯題。這 3 步不計分。接著獨立練 3 題，前兩題從二選一開始。':
        (t.focus==='miss'?'一起拆解上次的錯題。':'')+(challenge[t.level]||'再試同一觀念的類似題。'))+
      '若反覆卡住，會換個方式教。':completedLesson&&t.status==='mastered'?'':guidance(t);
    const dates=t.dates.map(d=>(d.due?'已到期 · ':'下次複習 · ')+d.date+(hasGames&&!d.due?' 00:00 起':''));
    if(hasGames&&t.pending&&!dates.length)dates.push('尚未排定複習，先練習這個觀念。');
    if(advice)text.push(advice);
    text.push(...dates);
    const path=url+'review.html?v='+(weekly||t.previousGame?97:93)+'&mode=boost';
    const link=t.status==='practice'&&t.scope&&(keys[slot]?path+'#'+keys[slot]:
      sample&&['weeklyResult','weeklySwitch'].includes(preview)&&t.teaching?path+'&demo=1&receipt='+preview+'&slot='+(t.scope.unit.startsWith('math.')?0:1):
      sample&&t.teaching?(preview==='personal'?path+'&demo=1&receipt=personal&slot='+slot:
        preview==='compare'?path+'&demo=1&receipt=compare&slot='+slot:
        preview==='replay'?path+'&demo=1&receipt=replay&slot='+slot:
        preview==='games'?path+'&demo=1&receipt=games&slot='+slot:
        preview==='play'?path+'&demo=1&receipt=play&slot='+slot:
        preview==='outcome'?path+'&demo=1&receipt=outcome&slot='+slot:
        preview==='basics'?path+'&demo=1&receipt=basics&slot='+slot:
        preview==='adaptive'?path+'&demo=1&receipt=adaptive&slot='+slot:
        preview==='progress'?path+'&demo=1&receipt=progress':null):
      sample?path+'&demo=1&resume=1&slot='+slot+(guided?'&guide=1':''):null);
    const cta=t.teaching?'繼續加強練習':t.sets.some(s=>s.support?.upcoming)?'繼續加強練習 · 先學 3 步':'繼續加強練習';
    if(link)text.push(cta+' '+link);
    return `<div style="padding:16px 5%;background:${bg};border-radius:18px;margin:14px 0">
      <b style="color:${color};font-size:14px">${status}</b>
      <div style="font-size:19px;font-weight:bold;color:${color}">${escape(heading)}</div>
      ${lines}${comparison}
      ${advice?'<div style="border-top:1px solid #ccdeda;padding-top:10px;margin-top:10px;font-size:15px">'+advice+'</div>':''}
      ${dates.map(d=>'<b style="color:'+color+';font-size:15px">'+d+'</b>').join('<br>')}
      ${link?'<a href="'+escape(link)+'" style="display:block;margin-top:14px;border-radius:14px;text-align:center;text-decoration:none;font-weight:bold;padding:13px;background:#00695f;color:#fff">'+cta+' ›</a>':''}
    </div>`;
  }).join('');
  const hasLink=topics.some(t=>t.status==='practice'&&t.scope);
  const help=hasLink?(topics.some(t=>t.sets.some(s=>s.support?.upcoming))?
    '引導不計分，答錯時會停在同一步，換個說法再試。接下來的 3 題才列入練習成果。':
    '每回先自己試，需要時可以點「給我提示」。答錯或用了提示，下回會依最新作答調整。')+
    (sample?'這組示範題不會寄出後續通知。':'連結 7 天內免登入，會儲存作答，請勿轉寄。逾期可從錯題本繼續。'):
    topics.some(t=>t.pending)?
    '在孩子的裝置打開「錯題本 → 待訂正 → 練類似題」。先讓孩子自己試，需要時再看提示，下一回再挑戰獨立完成。':
    '請孩子挑一題當小老師，說說自己怎麼找到答案。隔幾天再試一次，看看還記不記得。';
  const rule=(topics.some(t=>t.previousGame)?'每回都會依最新作答調整。3 題都答對且沒看提示，才算通過。':
    personal?'開始新一回時，吉米果會依最新作答重新選遊戲、調整難度。':'每回 3 題，只比較同一組錯題的練習。')+
    '獨立全對後隔 3 天複習，第一次複習答對再隔 7 天確認。';
  const manage=url+'mail.html?v=97',stop=manage+'#practice='+pause;
  const target=url+'?v=93';
  const action='登入家庭中心看錯題本';
  text.push('','陪孩子的下一步',help,rule);
  if(!sample)text.push(action+' '+target,'關閉加強練習成果通知 '+stop,'管理訂閱 '+manage);
  const html=`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
  <body style="margin:0;background:#eaf6f2;color:#193851;font:16px/1.65 Arial,'PingFang TC',sans-serif;overflow-wrap:anywhere">
  <div style="max-width:600px;margin:auto;background:#fff">
    <div style="padding:20px 6%;background:#00695f;color:#fff">
      <b style="color:#ffe07a;font-size:15px">GimmyGo　${taught?category:footprint?'學習腳印 · 加強練習成果':'吉米果冒險島'}</b>
      <h1 style="margin:7px 0 4px;font-size:24px;line-height:1.4">${escape(title)}</h1>
      ${played?'<div style="font-size:16px;font-weight:bold;margin-bottom:5px">'+gameHeading+'　'+gameList+'</div>':''}
      <div style="font-size:14px">${completed}</div>
      <table role="presentation" width="100%" style="margin-top:16px;text-align:center;table-layout:fixed;background:#fff;color:#00584f;border-radius:15px">
        <tr>${metrics.map(([k,v])=>'<td style="font-size:14px;padding:10px 1px">'+k+'<br><b style="font-size:17px">'+v+'</b></td>').join('')}</tr>
      </table>
    </div>
    <div style="padding:18px 6% 24px">
      ${intro?'<div style="font-size:14px;color:#7a4a0d;margin-bottom:12px">'+intro+'</div>':''}
      ${overview.map(([caption,body])=>'<div style="border-radius:12px;margin-bottom:10px;padding:10px 14px;'+
        (caption==='本次已理解'||caption==='本次已掌握'?'background:#e9f9f2;color:#006254':'background:#fff5df;color:#87430c')+'"><b>'+caption+'</b>　'+escape(body)+'</div>').join('')}
      <div style="border:2px solid #a2dacd;border-radius:16px;padding:13px 5%">
        <b style="color:#00695f">下次複習 · 台灣時間</b><br><b style="font-size:21px">${when}</b><br>${escape(what)}
      </div>
      ${cards}
      <b style="font-size:18px;color:#00665d">陪孩子的下一步</b>
      <div style="margin-top:6px">${help}</div>
      ${sample?'':'<p><a href="'+target+'" style="color:#00695f;font-weight:bold">'+action+' ›</a></p>'}
      <div style="color:#4f6a7d;font-size:14px;margin-top:8px">${rule}</div>
      ${sample?'':'<p style="font-size:14px"><a href="'+stop+'">關閉加強練習成果通知</a>　·　<a href="'+manage+'">管理訂閱</a></p>'}
    </div>
  </div></body></html>`;
  return {subject,text:text.filter((v,i,a)=>v||a[i-1]).join('\n'),html};
}
