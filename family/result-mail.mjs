import {verifiedRecall,recallTitle,summarizeRecall,recallReceiptEmail} from './recall-result.mjs?v=89';
import {recallQueue} from './step-recall.mjs?v=82';
import {readable,summarize} from '../school/exam-history.mjs?v=34';
import {scheduled,taiwanDay} from '../school/retention.mjs?v=34';
import {scene,questMathSkill} from '../school/quest-bank.mjs?v=34';
import {source,resultExample,diagram} from './coach.mjs?v=36';

const url='https://gm0621.github.io/gimmygo/family/';
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function date(day){
  const d=new Date(day*86400000);
  return d.getUTCFullYear()+'/'+(d.getUTCMonth()+1)+'/'+d.getUTCDate()+'（週'+'日一二三四五六'[d.getUTCDay()]+'）';
}
function topic(key,subject){
  const [,grade,term,id]=key.split('.');
  const daily=term==='daily',quest=daily||term==='story';
  const label=(subject==='english'?'英文':'數學')+' · ';
  if(quest&&subject==='english'){
    const pair=scene(grade,id,daily);
    if(Array.isArray(pair))return {title:label+pair[1]+'／'+pair[3],example:{
      ask:'請孩子選一個說法來表達「'+pair[1]+'」。念給孩子聽「'+pair[2]+'」和「'+pair[0]+'」。',
      answer:'「'+pair[0]+'」表示「'+pair[1]+'」，「'+pair[2]+'」表示「'+pair[3]+'」。'}};
  }
  const skill=quest&&subject==='math'?questMathSkill(grade,id,daily):null;
  const t={key:skill?'math.'+grade+'.1.kang.'+skill:key,subject};
  return {title:label+(source(t)?.title||(daily?'每日任務':quest?'故事任務':'單元練習')),course:t};
}

export {topic as resultTopic,date as resultDate};

// Only accepted reviews in the current batch count. Replay the entire notebook
// to reject stale syncs and to reflect later corrections and other due dates.
export function collectResults({name,events,ids,now,anchors=[],recall}){
  const rows=events.filter(readable),selected=new Set(ids);
  // A late device can upload the same check with a different id, even an
  // earlier timestamp. Do not re-announce a stage already applied in cloud.
  const prior=summarize(rows.filter(e=>!selected.has(e.id)));
  const seen=new Set(prior.reviews.map(c=>c.event.review.anchor));
  const history=summarize(rows);
  const checks=history.reviews.filter(c=>selected.has(c.event.id)&&!seen.has(c.event.review.anchor));
  const queue=scheduled(history.notebook),targets=new Set(anchors);
  const steps=[];
  if(recall){
    for(const event of recall.events){
      if(!selected.has(event.id)||seen.has(event.review?.anchor))continue;
      const check=verifiedRecall(event,targets,now);
      if(!check)continue;
      steps.push(check);
      seen.add(event.review.anchor);
    }
    for(const {spec,plan} of recallQueue(recall,now)){
      if(!steps.length&&!targets.has(plan.anchor))continue;
      const title=recallTitle(spec);
      if(title)queue.push({plan,unit:spec.unit,exam:{subject:spec.subject},title,footprint:true});
    }
    queue.sort((a,b)=>a.plan.due-b.plan.due);
  }
  if(queue.some(n=>targets.has(n.plan.anchor)))return {hold:true};
  if(!checks.length&&!steps.length)return {skip:true};
  const grouped=new Map(),today=taiwanDay(now);
  for(const {event,unit} of checks){
    if(!grouped.has(unit))grouped.set(unit,[]);
    grouped.get(unit).push(event);
  }
  const groups={mastered:[],strengthen:[],confirm:[]};
  let practice;
  const handled=new Set();
  for(const check of steps){
    const {group,item}=summarizeRecall(check,recall,history,queue,date);
    groups[group].push(item);
    if(item.scope)handled.add(item.scope.refs[0].parent);
  }
  for(const [unit,rows] of grouped){
    const {title,course,example}=topic(unit,rows[0].subject);
    const notes=history.notebook.filter(n=>n.unit===unit&&!handled.has(n.exam.id));
    const pending=notes.filter(n=>!n.resolved).length;
    const next=queue.find(n=>!n.footprint&&n.unit===unit);
    const misses=rows.filter(r=>!r.success).length;
    const score=rows.length>1?'這次答對 '+(rows.length-misses)+'／'+rows.length+' 題。':'';
    const when=next?(next.plan.due<=today?'仍有到期題目，可以今天複習。':
      date(next.plan.due)+'做第'+(next.plan.stage?'二':'一')+'次複習。'):'';
    if(pending){
      const detail=score+(misses?'這次有 '+misses+' 題答錯。':'這次答對了。')+
        '這個單元還有 '+pending+' 題待訂正。'+when;
      // Keep only immutable references in the private job. A later mistake
      // on the same topic must never be reachable with an old link.
      const refs=notes.filter(n=>!n.resolved).map(n=>({
        parent:n.exam.id,number:n.item.number,review:n.lastReview?.id||null
      }));
      groups.strengthen.push({title,detail,scope:{unit,refs}});
      if(!practice)practice={title,...(example||resultExample(course,today))};
    }else if(!next&&rows.every(r=>r.success&&r.review.stage===1)&&
      rows.every(r=>notes.some(n=>n.retained&&n.lastReview?.id===r.id))){
      groups.mastered.push({title,detail:score+'兩次間隔複習都能自己答對，這輪已完成，暫時不用再排複習。'});
    }else{
      const progress=misses?'這次有答錯的題目，後來已訂正。':
        rows.every(r=>r.review.stage===0)?'第一次複習答對了，再隔 7 天確認一次。':
        '這次答對了，這個單元還要再確認。';
      groups.confirm.push({title,detail:score+progress+(when||'目前沒有已排定的日期。')});
    }
  }
  checks.push(...steps);
  const due=queue.filter(n=>n.plan.due<=today).length;
  const first=queue.find(n=>n.plan.due>today);
  const next=first?{date:date(first.plan.due),title:first.title||topic(first.unit,first.exam.subject).title,
    count:queue.filter(n=>n.plan.due===first.plan.due).length,...(first.footprint?{footprint:true}:{})}:null;
  const last=Math.max(...checks.map(c=>c.event.answeredAt));
  return {summary:{name,day:date(taiwanDay(last)),total:checks.length,right:checks.filter(c=>c.event.success).length,
    groups,practice,due,next,...(steps.length?{footprintCount:steps.length,remindersEnabled:recall.remindersEnabled!==false,
      clock:new Date(last+28800000).toISOString().slice(11,16)}:{})}};
}

const labels=[
  ['mastered','已掌握','#036858','#ecfaf3'],
  ['confirm','待確認','#295b9b','#eff6ff'],
  ['strengthen','還需加強','#964509','#fff5e7']
];
export function resultEmail(data,{pause,sample=false,keys=[],trial=''}={}){
  if(data.footprintCount)return recallReceiptEmail(data,{pause,sample,keys,trial});
  const {day,name,total,right,groups,practice,next,due}=data;
  const subject='GimmyGo｜'+(sample?'試寄 · ':'')+
    (practice&&(keys.length||sample)?'孩子的複習成果與加強練習':'孩子的複習成果與下次安排');
  const headline=name+'完成複習了！';
  const score='完成 '+total+' 題，獨立答對 '+right+' 題';
  const intro=sample?'這是小橘子的試玩範例，不會寫入家庭紀錄。':'';
  const text=[subject,'最後作答 · '+day,headline,score,intro];
  const when=next?next.date:due?'今天可以繼續':'目前沒有排定日期';
  const what=next?.footprint?'學習腳印將再次確認「'+next.title+'」。保持到期複習提醒開啟，當天傍晚 6 點起從信裡練習。':next?'當天 00:00 起開放。從孩子裝置首頁的「到期複習」開始，先練「'+next.title+'」'+(next.count>1?'等 '+next.count+' 題':'')+'。':
    due?'請從孩子裝置首頁打開「到期複習」。':
    practice?'完成待訂正的類似題後，系統會重新安排。':'這輪已完成，今天可以休息了！';
  const pending=due?'還有 '+due+' 題到期未做，不算答錯。':'';
  const dateLabel=next&&practice?'目前已排定的複習 · 台灣時間':'下次複習 · 台灣時間';
  text.push('',dateLabel,when,what,pending);
  const blocks=labels.map(([type,label,color,bg])=>{
    const items=groups[type];
    if(!items.length)return '';
    const heading=label+' · '+items.length+' 個單元';
    text.push('',heading);
    const details=items.map(({title,detail},i)=>{
      text.push(title,detail);
      let cta='';
      if(type==='strengthen'&&(keys[i]||sample)){
        const href=url+'review.html?v=37&mode=boost'+(keys[i]?'#'+keys[i]:'&demo=1&slot='+i);
        text.push('立即加強練習 '+href);
        cta=`<a href="${esc(href)}" style="display:block;margin:12px 0 18px;padding:13px 6px;text-align:center;background:#ffcd47;border-radius:14px;text-decoration:none;color:#543005;font-size:18px;font-weight:bold">立即加強練習 ›</a>`;
      }
      return `<div style="margin-top:9px"><b style="font-size:18px">${esc(title)}</b><br>${esc(detail)}${cta}</div>`;
    }).join('');
    return `<div style="padding:15px 5%;border-radius:16px;background:${bg};margin:14px 0">
      <b style="font-size:15px;color:${color}">${heading}</b>${details}</div>`;
  }).join('');
  let guide='';
  if(practice){
    const heading='陪孩子試一題 · '+practice.title;
    const follow=(keys.length||sample?'點上方「立即加強練習」。':'在孩子的裝置打開「錯題本 → 待訂正 → 練類似題」。')+
      '同一回 3 題都不看提示答對，3 天後再複習。答錯或看過提示，可以換一組再試。';
    text.push('',heading,practice.ask,'參考解法',practice.answer,follow);
    guide=`<div style="border:1px solid #bfdcd7;padding:17px 5%;border-radius:16px;margin-top:18px">
      <b style="font-size:18px;color:#00665d">${esc(heading)}</b>
      <p style="margin:9px 0">${esc(practice.ask)}</p>${diagram(practice.picture)}
      <b>參考解法</b><br>${esc(practice.answer)}
      <p style="margin:12px 0 0;color:#36586c">${follow}</p></div>`;
  }
  const privacy=keys.length?'加強練習連結 7 天內免登入，僅限該單元。請勿轉寄。':'';
  if(privacy)text.push(privacy);
  const manage=url+'mail.html?v=37';
  const stop=manage+'#results='+pause;
  const action=sample?'試玩到期複習':'登入家庭中心看錯題本';
  const target=sample?url+'review.html?v=35&demo=1':url+'?v=37';
  const showMore=!sample||!practice;
  if(showMore)text.push('',action+' '+target);
  if(!sample)text.push('關閉複習成果通知 '+stop,'管理訂閱 '+manage);
  const html=`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
    <body style="margin:0;background:#e8f6f2;color:#193851;font:16px/1.65 Arial,'PingFang TC',sans-serif;overflow-wrap:anywhere">
    <div style="max-width:600px;margin:auto;background:#fff">
      <div style="background:#00695f;color:white;padding:20px 6%">
        <b style="color:#ffdf80;font-size:15px">GimmyGo　吉米果冒險島 · 複習成果</b>
        <h1 style="margin:10px 0 3px;font-size:25px;line-height:1.4">${esc(headline)}</h1>
        <div style="font-size:14px">最後作答 · ${esc(day)}</div>
        <div style="font-size:20px;font-weight:bold;margin-top:9px">${score}</div>
      </div>
      <div style="padding:18px 6% 25px">
        ${intro?'<div style="font-size:14px;color:#80500a;margin-bottom:12px">'+intro+'</div>':''}
        <div style="padding:13px 5%;border:2px solid #9ed9ca;border-radius:16px">
          <b style="color:#00695f">${dateLabel}</b><br>
          <b style="font-size:21px">${esc(when)}</b><br>${esc(what)}${pending?'<br>'+pending:''}
        </div>
        ${blocks}
        ${privacy?'<p style="font-size:14px;color:#4f6a7d">'+privacy+'</p>':''}
        ${guide}
        ${showMore?`<a href="${target}" style="display:block;text-align:center;text-decoration:none;background:#e0f5ef;color:#055748;border-radius:14px;margin:20px 0 0;font-weight:bold;padding:13px">${action} ›</a>`:''}
        ${sample?'':'<p style="color:#4f6a7d;font-size:14px">登入後選擇孩子和科目，按「待訂正」看解析。<br><a href="'+stop+'">關閉複習成果通知</a>　·　<a href="'+manage+'">管理訂閱</a></p>'}
      </div>
    </div></body></html>`;
  return {subject,text:text.filter((v,i,a)=>v||a[i-1]).join('\n'),html};
}
