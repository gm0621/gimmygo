import {readable,summarize} from '../school/exam-history.mjs?v=38';
import {taiwanDay,scheduled} from '../school/retention.mjs?v=34';
import {resultTopic,resultDate} from './result-mail.mjs?v=38';

const url='https://gm0621.github.io/gimmygo/family/';
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const score=r=>({right:r.practice.right,hints:r.practice.hints});
const total=(list,prop)=>list.reduce((n,v)=>n+v[prop],0);

// A comparison must concern the same original mistake and the same
// correction cycle. An intervening delayed review starts a new cycle.
export function collectPractice({name,now,ids,events,practiceSince=0}){
  const selected=new Set(ids),seen=new Set(),courses=new Map(),cycles=new Map();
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
      series={anchor,note,rounds:[]};
      cycles.set(note,series);
    }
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
    const notes=history.notebook.filter(n=>n.unit===unit);
    const pending=notes.filter(n=>!n.resolved).length;
    const title=resultTopic(unit,series.values().next().value.note.exam.subject).title;
    const sets=[];
    const trained=new Set();
    for(const {note,rounds,previous} of series){
      trained.add(note);
      const last=rounds.at(-1);
      latest=Math.max(latest,last.answeredAt);
      const first=rounds.length>1?score(rounds[0]):previous||null;
      const comparable=first?(rounds.length>1?'第 1 回':'上次'):'';
      sets.push({count:rounds.length,right:rounds.reduce((n,r)=>n+r.practice.right,0),
        first,last:score(last),comparable,
        path:rounds.length>2&&rounds.length<=6?rounds.map(r=>r.practice.right):null});
    }
    const passed=[...trained].every(n=>notes.includes(n)&&n.resolved&&n.practice?.success);
    const status=pending?'practice':passed?'mastered':'updated';
    const dates=[...new Set(queue.filter(n=>trained.has(n)).map(n=>n.plan.due))];
    if(dates.length&&(earliest==null||dates[0]<earliest))earliest=dates[0];
    // Practice the child's latest unfinished sets before other open notes
    // in this unit. Only these references can ever be used by this link.
    const open=notes.filter(n=>!n.resolved).sort((a,b)=>Number(trained.has(b))-Number(trained.has(a)));
    const refs=open.map(n=>({parent:n.exam.id,number:n.item.number,review:n.lastReview?.id||null}));
    const first=open[0]?.practice;
    const focus=first?.right<3?'miss':first?.hints?'hint':'unit';
    topics.push({title,status,pending,sets,...(pending?{scope:{unit,refs},focus}:{}),count:total(sets,'count'),right:total(sets,'right'),
      dates:dates.map(day=>({date:resultDate(day),due:day<=today}))});
  }
  // The worker uses the references to mint opaque links. No question text,
  // hint content or selected answers are needed to render the report.
  return {summary:{kind:'practice',name,day:resultDate(taiwanDay(latest)),topics,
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
  return {scores,change:(set.path?'最後一回比第一回':'')+change+'，'+hints+'。'};
}
const styles={
  mastered:['已掌握','#006254','#e9f9f2'],
  practice:['再練一下','#87430c','#fff5df'],
  updated:['進度已更新','#39577d','#eef5ff']
};
function guidance(t){
  if(t.status==='mastered')return '已經能不看提示，自己答對一整回 3 題。';
  if(t.status==='updated')return '訂正紀錄已更新，請到錯題本查看目前的進度。';
  if(t.focus==='hint')return '上回用了提示。先讓孩子做二選一暖身，再挑戰原本卡住的觀念。答完請孩子說說為什麼這樣選。';
  if(t.focus==='miss')return '先從二選一開始，重練答錯的觀念。請孩子說說兩個選項哪裡不同，再試著獨立完成最後一題。';
  if(t.focus==='unit')return '同單元還有待訂正的題目。請孩子先讀題，說說要找什麼，再自己選答案。';
  const last=t.sets.at(-1).last;
  const why=last.right===3&&last.hints?'最後一回全部答對了，再試著不看提示完成。':last.right<3?
    '先請孩子說說上一回哪裡卡住，再一起看解析。':'這組已過關，同單元還有其他題目。';
  return why+'還有 '+t.pending+' 題待訂正。';
}
export function practiceEmail(data,{pause,sample=false,keys=[]}={}){
  const {name,day,topics,rounds,right,next}=data;
  const mastered=topics.filter(t=>t.status==='mastered').length;
  const subject='GimmyGo｜'+(sample?'試寄 · ':'')+'孩子的加強練習成果與下次複習';
  const title=name+'完成了 '+rounds+' 回加強練習';
  const intro=sample?'這是小橘子的試玩範例，不影響家庭紀錄。':'';
  const metrics=[['完成練習',rounds+' 回'],['累計答對',right+' / '+rounds*3],['本次已掌握',mastered+' / '+topics.length+' 單元']];
  const text=[subject,title,'最後練習 · '+day+' · 台灣時間',metrics.map(([k,v])=>k+' '+v).join('　'),intro];
  const when=next?(next.due?'已到期，今天就能複習':next.date):'目前沒有排定日期';
  const what=next?next.titles.join('、')+'。'+(next.due?'':'當天 00:00 起開放。')+'請從孩子裝置首頁點「到期複習」。':
    topics.some(t=>t.pending)?'在同一回獨立答對 3 題後，系統會安排 3 天後複習。':'這些練習目前沒有待複習的題目。';
  text.push('','下次複習 · 台灣時間',when,what);
  const cards=topics.map((t,slot)=>{
    const [label,color,bg]=styles[t.status];
    const heading=t.title+' · '+t.count+' 回';
    text.push('',label+'　'+heading);
    const lines=t.sets.map((s,i)=>{
      const prefix=t.sets.length>1?'第 '+(i+1)+' 組（'+s.count+' 回）　':'';
      const {scores,change}=progress(s);
      text.push(prefix+scores,change);
      return `<p style="margin:10px 0 6px"><b style="font-size:17px">${prefix}${scores}</b><br>${change}</p>`;
    }).join('');
    const advice=guidance(t);
    const dates=t.dates.map(d=>(d.due?'已到期 · ':'下次複習 · ')+d.date);
    text.push(advice,...dates);
    const path=url+'review.html?v=39&mode=boost';
    const link=t.status==='practice'&&t.scope&&(keys[slot]?path+'#'+keys[slot]:
      sample?path+'&demo=1&resume=1&slot='+slot:null);
    const cta='繼續加強練習';
    if(link)text.push(cta+' '+link);
    return `<div style="padding:16px 5%;background:${bg};border-radius:18px;margin:14px 0">
      <b style="color:${color};font-size:14px">${label}</b>
      <div style="font-size:19px;font-weight:bold;color:${color}">${escape(heading)}</div>
      ${lines}
      <div style="border-top:1px solid #ccdeda;padding-top:10px;margin-top:10px;font-size:15px">${advice}</div>
      ${dates.map(d=>'<b style="color:'+color+';font-size:15px">'+d+'</b>').join('<br>')}
      ${link?'<a href="'+escape(link)+'" style="display:block;margin-top:14px;border-radius:14px;text-align:center;text-decoration:none;font-weight:bold;padding:13px;background:#00695f;color:#fff">'+cta+' ›</a>':''}
    </div>`;
  }).join('');
  const hasLink=topics.some(t=>t.status==='practice'&&t.scope);
  const help=hasLink?'每回先自己試，需要時可以點「給我提示」。答錯或用了提示，下回會依最新作答調整。'+
    (sample?'這組示範題不會寄出後續通知。':'連結 7 天內免登入，會儲存作答，請勿轉寄。逾期可從錯題本繼續。'):
    topics.some(t=>t.pending)?
    '在孩子的裝置打開「錯題本 → 待訂正 → 練類似題」。先讓孩子自己試，需要時再看提示，下一回再挑戰獨立完成。':
    '請孩子挑一題當小老師，說說自己怎麼找到答案。隔幾天再試一次，看看還記不記得。';
  const rule='每回 3 題，只比較同一組錯題的練習。獨立全對後隔 3 天複習，第一次複習答對再隔 7 天確認。';
  const manage=url+'mail.html?v=39',stop=manage+'#practice='+pause;
  const target=url+'?v=39';
  const action='登入家庭中心看錯題本';
  text.push('','陪孩子的下一步',help,rule);
  if(!sample)text.push(action+' '+target,'關閉加強練習成果通知 '+stop,'管理訂閱 '+manage);
  const html=`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
  <body style="margin:0;background:#eaf6f2;color:#193851;font:16px/1.65 Arial,'PingFang TC',sans-serif;overflow-wrap:anywhere">
  <div style="max-width:600px;margin:auto;background:#fff">
    <div style="padding:20px 6%;background:#00695f;color:#fff">
      <b style="color:#ffe07a;font-size:15px">GimmyGo　吉米果冒險島</b>
      <h1 style="margin:7px 0 4px;font-size:24px;line-height:1.4">${escape(title)}</h1>
      <div style="font-size:14px">最後練習 · ${day} · 台灣時間</div>
      <table role="presentation" width="100%" style="margin-top:16px;text-align:center;table-layout:fixed;background:#fff;color:#00584f;border-radius:15px">
        <tr>${metrics.map(([k,v])=>'<td style="font-size:14px;padding:10px 1px">'+k+'<br><b style="font-size:17px">'+v+'</b></td>').join('')}</tr>
      </table>
    </div>
    <div style="padding:18px 6% 24px">
      ${intro?'<div style="font-size:14px;color:#7a4a0d;margin-bottom:12px">'+intro+'</div>':''}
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
