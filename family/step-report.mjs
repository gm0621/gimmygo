import {methods} from '../tutor/memory.mjs?v=78';
import {lessonFor,stepSpec} from './step-lesson.mjs?v=81';
import {home} from './footprints.mjs?v=80';
import {diagram} from './coach.mjs?v=78';

const root='https://gm0621.github.io/gimmygo/family/';
const labels={help:'還需要加強',check:'再確認一次',mastered:'這次已掌握'};
const colors={help:['#854006','#fff3dc'],check:['#2c518c','#edf4ff'],mastered:['#006449','#e3f8ef']};
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const twoFlags=a=>Array.isArray(a)&&a.length===2&&a.every(v=>typeof v==='boolean');
const date=ms=>{
  const d=new Date(ms+28800000);
  return (d.getUTCMonth()+1)+'/'+d.getUTCDate()+' '+d.toISOString().slice(11,16);
};

// Only two completed transfer questions qualify. The Sunday reporting
// timestamp may be in the future. Use the actual submission for this notice.
export function attempt(e,since,now){
  const q=e?.mailQuiz;
  if(e?.kind!=='activity'||e.task!=='mail-quiz'||!/^fp-[a-f0-9-]{36}$/.test(e.id)||
    typeof q?.footprint!=='string'||!Object.hasOwn(methods,q.footprint)||
    !twoFlags(q.marks)||!twoFlags(q.hinted)||q.marks.filter(Boolean).length!==q.right||
    q.hinted.filter(Boolean).length!==q.hints||!Number.isSafeInteger(q.answeredAt)||
    q.answeredAt<since||q.answeredAt>now+300000||typeof e.unit!=='string')return;
  const {subject,grade,area,unit}=e;
  const id=area==='school'?'s'+unit:area==='book'?'b'+grade+'.'+unit:
    area==='story'?'r'+unit:area==='daily'?'d'+grade:null;
  if(!id||!['math','english'].includes(subject)||!Number.isInteger(grade)||grade<1||grade>7)return;
  const key=[subject,grade,id].join('/');
  const solo=q.marks.filter((right,i)=>right&&!q.hinted[i]).length;
  const round=Number.isInteger(q.round)&&q.round>=0&&q.round<100?q.round:null;
  const book=area==='book'&&[1,2].includes(e.term)&&typeof e.publisher==='string'?
    [subject,grade,e.term,e.publisher,unit].join('.'):'';
  return {key,id,subject,grade,at:q.answeredAt,method:q.footprint,solo,right:q.right,hints:q.hints,
    marks:q.marks,hinted:q.hinted,round,swap:[1,2].includes(q.swap)?q.swap:0,book};
}

export function compare(rows){
  const byMethod=new Map();
  for(const r of rows){
    const tally=byMethod.get(r.method)||{key:r.method,solo:0,total:0};
    tally.solo+=r.solo;
    tally.total+=2;
    byMethod.set(r.method,tally);
  }
  const scores=[...byMethod.values()].sort((a,b)=>b.solo*a.total-a.solo*b.total||b.total-a.total);
  const [best,next]=scores;
  const tied=next&&best.solo*next.total===next.solo*best.total;
  const enough=scores.filter(s=>s.total>=4).length>=2&&best.total>=4;
  const leader=enough&&!tied&&best.solo*2>best.total?best.key:null;
  const comment=leader?'目前用「'+methods[leader]+'」後，孩子自己答對的比例最高。':
    !next?'目前只試過「'+methods[best.key]+'」，還不能比較。':
    !enough?'有些教法只試了一回，再多練幾次才好比較。':
    tied?'幾種教法表現相近，讓孩子選喜歡的方式。':'目前還常需要協助，可以換個說法試試。';
  return {scores,leader,comment};
}

function topic(rows,recent){
  const last=rows.at(-1);
  const {id,subject,grade}=last;
  const spec=stepSpec(last);
  const lesson=lessonFor(spec);
  if(!lesson)return;
  const history=recent.filter(r=>r.at<=last.at).slice(-10);
  const comparison=compare(history);
  const state=last.solo<2?'help':history.at(-2)?.solo===2?'mastered':'check';
  const next=comparison.leader||(last.solo?last.method:last.method==='v'?'s':'v');
  const when=state==='help'?'今天陪練 3 分鐘':state==='check'?'明天換一題':'隔 3 天再試';
  const action=state==='mastered'?'先不提示，請孩子教你怎麼想。':
    state==='check'?'這回兩題都自己答對了。下一次先把提示收起來。':
    last.solo===0?'先示範一小步，再讓孩子接手。':'先肯定他自己答對的那一題，再找另一題的線索。';
  const evidence=state==='mastered'?'連續兩回都沒用提示，4 題全對。':
    '最近一回用「'+methods[last.method]+'」，答對 '+last.right+'/2 題，'+
    (last.hints?'有 '+last.hints+' 題用過提示。':'沒用提示。');
  const picture=subject==='math'?({'b4.m95':'footprintRectangle','b4.m96':'halves'})[id]:undefined;
  return {title:(subject==='math'?'數學':'英文')+' · '+(grade===7?'國一銜接':'小'+'一二三四五六'[grade-1])+' · '+lesson.title,
    state,evidence,when,action,comparison,picture,home:home(subject,grade,id,next),
    ...(state==='help'?{scope:{subject,grade,id}}:{})};
}
export function collectSteps({name,events,ids,stepSince,now,missed={}}){
  if(!Number.isFinite(now)||!Number.isFinite(stepSince)||!Array.isArray(ids)||!Array.isArray(events))return {skip:true};
  const selected=new Set(ids),seen=new Set(),all=[],chosen=[];
  const since=Math.max(stepSince,now-30*86400000);
  for(const e of events){
    const r=attempt(e,since,now);
    if(!r||seen.has(e.id)||r.at<=missed[r.key])continue;
    seen.add(e.id);all.push(r);
    if(selected.has(e.id))chosen.push(r);
  }
  if(!chosen.length)return {skip:true};
  const ordered=(a,b)=>a.at-b.at;
  all.sort(ordered);chosen.sort(ordered);
  const priority=Object.keys(labels),topics=[];
  let count=0,solo=0,latest=0;
  for(const key of new Set(chosen.map(r=>r.key))){
    const rows=chosen.filter(r=>r.key===key);
    const t=topic(rows,all.filter(r=>r.key===key));
    if(!t)continue;
    topics.push(t);
    count+=rows.length;
    solo+=rows.reduce((sum,r)=>sum+r.solo,0);
    latest=Math.max(latest,rows.at(-1).at);
  }
  if(!topics.length)return {skip:true};
  topics.sort((a,b)=>priority.indexOf(a.state)-priority.indexOf(b.state));
  return {summary:{kind:'steps',name:String(name||'小冒險家').slice(0,16),latest,count,solo,topics}};
}

export function stepEmail(summary,{pause,keys=[],demo=false,test=false}={}){
  const {name,count,solo,latest,topics}=summary;
  const subject='GimmyGo｜'+(test?'試寄 · ':'')+'學習腳印練習成果';
  const meta=(demo?'虛構範例 · ':'')+date(latest)+' 完成（台灣時間）';
  const title=name+'的學習腳印';
  const stats=`這次練了 ${count} 回，${count*2} 題中有 ${solo} 題自己答對。`;
  const overview=Object.entries(labels).map(([key,label])=>[label,topics.filter(t=>t.state===key).length]);
  const first=topics[0];
  const lead=first.state==='help'?'今天先陪孩子練「'+first.title.split(' · ').at(-1)+'」。':
    first.state==='check'?'這次都能自己完成，明天再試一題看看。':'這次表現很穩定，今天可以先休息。';
  const text=[subject,meta,title,stats,overview.map(([label,n])=>label+' '+n+' 個觀念').join('　'),lead];
  let body=`<div style="background:#00675b;color:white;padding:22px 6%">
    <b style="color:#ffdf88">GimmyGo　吉米果冒險島</b>
    <h1 style="font-size:25px;margin:7px 0;line-height:1.4">${esc(title)}</h1>${meta}</div>
    <div style="padding:18px 5%"><b style="font-size:18px">${stats}</b>
    <table role="presentation" width="100%" cellspacing="4" style="margin:13px 0;table-layout:fixed;text-align:center"><tr>
    ${overview.map(([label,n],i)=>{
      const [ink,bg]=Object.values(colors)[i];
      return `<td bgcolor="${bg}" style="padding:9px 2px;border-radius:12px;color:${ink};font-size:14px"><b style="font-size:24px">${n}</b><br>${label}</td>`;
    }).join('')}</tr></table><p style="margin:8px 0">${esc(lead)}</p>`;
  const guidance='自己答對只計沒用提示就答對的題目。教法只比較同一觀念，採用開啟通知後近 30 天內最近 10 回的練習。題目難度可能不同，適合當作下次陪練的參考。';
  text.push(guidance);
  body+=`<p style="color:#506478;font-size:14px">${guidance}</p>`;
  let linked=false;
  for(const [i,t] of topics.entries()){
    const [ink,bg]=colors[t.state];
    const scores=t.comparison.scores.map(s=>methods[s.key]+'　'+s.solo+'/'+s.total+' 題');
    const [ask,check]=t.home;
    const method='哪種說法最有幫助？';
    text.push('',labels[t.state]+'　'+t.title,t.evidence,method,t.comparison.comment,'自己答對',...scores,
      t.when,t.action,'照著問　'+ask,'怎麼知道會了？　'+check);
    body+=`<div style="border:1px solid #d8e5e4;border-top:5px solid ${ink};border-radius:16px;padding:16px 5%;margin:17px 0">
      <b style="color:${ink};font-size:15px">${labels[t.state]}</b>
      <h2 style="margin:4px 0;font-size:20px;line-height:1.5">${esc(t.title)}</h2>
      ${esc(t.evidence)}
      <h3 style="font-size:17px;color:${ink};margin:13px 0 5px">${method}</h3>${esc(t.comparison.comment)}
      <table role="presentation" width="100%" style="font-size:15px;color:#274864;border-spacing:0;margin:8px 0 13px">
      ${t.comparison.scores.map(s=>`<tr><td style="border-bottom:1px solid #dce6ed;padding:5px 0">${methods[s.key]}</td>
        <td align="right" style="border-bottom:1px solid #dce6ed;padding:5px 0">自己答對 <b>${s.solo}/${s.total}</b> 題</td></tr>`).join('')}</table>
      <div style="padding:13px;background:${bg};border-radius:12px"><b style="color:${ink}">${t.when}</b>
      <p style="margin:5px 0 10px">${esc(t.action)}</p><b>照著問</b><br>${esc(ask)}
      ${diagram(t.picture)}<p style="margin:10px 0 0"><b>怎麼知道會了？</b><br>${esc(check)}</p></div></div>`;
    const target=demo&&t.scope?.id==='b3.height'?'demo=continue':
      !demo&&/^[a-f0-9-]{36}$/.test(keys[i])?'mode=continue#'+keys[i]:'';
    if(t.state==='help'&&t.scope&&target){
      const href=root+'steps.html?v=81&'+target;
      const intro='先一起看上次答錯或用過提示的地方，再換兩題自己試。連續兩回都自己答對就過關。';
      linked=true;
      text.push(intro,'繼續練習　'+href);
      body+=`<div style="border-radius:14px;background:#e6f7f1;padding:14px;margin:-8px 0 22px;color:#124941">
        <b>吉米果陪你練 · ${esc(t.title.split(' · ').at(-1))}</b>
        <p style="margin:6px 0 12px;font-size:15px">${intro}</p>
        <a href="${esc(href)}" style="display:block;background:#00675b;color:white;text-align:center;border-radius:12px;font-size:18px;font-weight:bold;text-decoration:none;padding:13px">繼續練習</a></div>`;
    }
  }
  if(linked){
    const privacy=demo?'試玩連結只使用虛構紀錄，不會寄出另一封信。':'練習連結 7 天內免登入，作答會記入孩子的學習紀錄，請勿轉寄。關閉學習腳印成果通知後，連結就會失效。';
    text.push(privacy);
    body+=`<p style="color:#506478;font-size:14px">${privacy}</p>`;
  }
  const note='「這次已掌握」表示同一觀念連續兩回都自己答對兩題。系統會在 3 天後安排複習，第一次答對再隔 7 天確認。想收到「立即複習」連結，請在週報信箱開啟「到期複習提醒」。';
  const manage=root+'mail.html?v=82';
  const stop=manage+'#stepResults='+encodeURIComponent(pause);
  const footer=demo?'這是虛構的學習紀錄，沒有變更訂閱或孩子的進度。':'這封信只寄給已開啟學習腳印成果通知的家長。';
  text.push('',note,footer);
  if(!demo)text.push('管理通知　'+manage,'關閉學習腳印成果通知　'+stop);
  body+=`<div style="color:#526979;font-size:14px">${note}<p>${footer}</p>
    ${demo?'':`<a style="color:#006459" href="${manage}">管理通知</a>　<a style="color:#496377" href="${stop}">關閉學習腳印成果通知</a>`}</div></div>`;
  const html=`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
    <body style="margin:0;background:#eaf6f3;color:#193c50;font:16px/1.65 Arial,'PingFang TC','Microsoft JhengHei',sans-serif;overflow-wrap:anywhere">
    <div style="max-width:600px;background:white;margin:auto">${body}</div></body></html>`;
  return {subject,text:text.join('\n'),html};
}
