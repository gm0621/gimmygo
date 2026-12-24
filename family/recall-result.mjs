import {taiwanDay} from '../school/retention.mjs?v=34';
import {lessonFor,stepSpec} from './step-lesson.mjs?v=81';
import {home} from './footprints.mjs?v=80';

const root='https://gm0621.github.io/gimmygo/family/';
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function recallTitle(spec){
  const lesson=lessonFor(spec);
  if(lesson)return (spec.subject==='math'?'數學':'英文')+' · '+lesson.title;
}

// Only a graded check from this learner's issued sheet can appear in
// the receipt. Never include the stored prompt, choices or raw title.
export function verifiedRecall(event,targets,now){
  const {id,kind,task,subject,grade,mailUnit,answeredAt,review:v,success}=event;
  if(kind!=='activity'||task!=='footprint-review'||!/^fr-[a-f0-9-]{36}$/.test(id)||
    !Number.isSafeInteger(answeredAt)||answeredAt>now+300000||typeof success!=='boolean'||
    !targets.has(v?.anchor)||![0,1].includes(v?.stage)||!Number.isInteger(v.due)||
    v.due>taiwanDay(answeredAt)||typeof mailUnit!=='string'||typeof v.topic!=='string')return;
  const key='foot:'+subject+'/'+grade+'/'+v.topic+':';
  if(typeof v.anchor!=='string'||!v.anchor.startsWith(key))return;
  const source=v.anchor.slice(key.length);
  if(v.stage===1?!/^fr-[a-f0-9-]{36}$/.test(source):!/^\d{1,16}$/.test(source))return;
  const spec=stepSpec({subject,grade,id:v.topic},[{key:mailUnit}]);
  if(spec?.unit!==mailUnit)return;
  const title=recallTitle(spec);
  if(title)return {event,unit:mailUnit,spec,title,source};
}

export function summarizeRecall(check,recall,history,queue,date){
  const {event,unit,spec,title,source}=check;
  const {stage,topic}=event.review;
  const current=taiwanDay(event.answeredAt);
  const previous=stage===1&&recall.events.find(e=>e.id===source&&e.task==='footprint-review'&&e.success===true&&
    e.subject===event.subject&&e.grade===event.grade&&e.review?.topic===topic&&e.review.stage===0&&
    Number.isSafeInteger(e.answeredAt)&&taiwanDay(e.answeredAt)+7<=current);
  const first=previous?taiwanDay(previous.answeredAt):null;
  const span=first!==null?'第一次在 '+date(first)+'答對。隔了 '+(current-first)+' 天，':'';
  const evidence=span+(stage?'第二次':'第一次')+'複習'+(event.success?'換題也答對了。':'還沒答對。');
  const related=history.notebook.filter(n=>n.unit===unit);
  // A different wrong answer in the same chapter should neither undo
  // this check nor be accessible through its scoped practice link.
  const own=related.find(n=>n.exam.id===event.id+'-0');
  const retry=own?.plan?date(own.plan.due)+'再從錯題本複習。':'再換一題確認。';
  const other=related.filter(n=>n!==own&&!n.resolved).length;
  const note=other?'錯題本另有 '+other+' 題同單元的題目待訂正。':'';
  const item={title,footprint:true};
  if(!event.success){
    const corrected=own?.resolved;
    if(own&&!corrected)item.scope={unit,refs:[{parent:own.exam.id,number:own.item.number,review:own.lastReview?.id||null}]};
    const [ask,answer]=home(spec.subject,spec.grade,spec.id,spec.method);
    return {group:corrected?'confirm':'strengthen',item:{...item,
      detail:evidence+(corrected?'後來已經訂正。'+retry:own?'已放入錯題本，先一起找出哪一步卡住了。':'先陪孩子再試一題。')+note,
      ask,answer}};
  }
  if(stage===1){
    return {group:'mastered',item:{...item,
      detail:(span?evidence:'兩次間隔複習都自己答對了。')+'這個觀念已過關，這輪不用再排複習。'+note}};
  }
  const next=queue.find(n=>n.footprint&&n.plan.anchor.endsWith(':'+event.id));
  return {group:'confirm',item:{...item,
    detail:'第一次複習能自己答對。'+(next?date(next.plan.due)+'再換一題，確認隔幾天還記不記得。':'後續進度已更新，請看最新安排。')+note}};
}

const labels=[
  ['strengthen','還需要加強','#8c4204','#fff2dd'],
  ['confirm','再確認一次','#245390','#eaf3ff'],
  ['mastered','兩次都記得','#006452','#e0f8ed']
];

export function recallReceiptEmail(summary,{pause,keys=[],sample=false,trial=''}={}){
  const {groups,name,day,total,right,next,due,footprintCount,clock,remindersEnabled}=summary;
  if(!/^[01]{2}$/.test(trial))trial='sample';
  const subject='GimmyGo｜'+(sample?'試寄 · ':'')+'學習腳印複習成果'+
    (groups.strengthen.some(row=>row.footprint&&row.scope)?'與吉米果陪練':'');
  const title=name+'完成複習了！';
  const score='這次共 '+total+' 題，自己答對 '+right+' 題。';
  const types=footprintCount===total?'學習腳印':'學習腳印 '+footprintCount+' 題 ＋ 錯題本 '+(total-footprintCount)+' 題';
  const meta=day+' '+clock+' 完成（台灣時間）';
  const intro=sample?'虛構試玩範例，練習不會寫入家庭紀錄。':'';
  const soon=next?.date||(due?'今天還有到期題目':groups.strengthen.length?'先完成加強練習':'這輪已完成');
  const schedule=next?('「'+next.title+'」'+(next.count>1?'等 '+next.count+' 項':'')+'。'+
    (next.footprint?(remindersEnabled?'當天傍晚 6 點起，請從提醒信按「立即複習」。':'要收到當天的提醒信，請先開啟「到期複習提醒」。'):
      '當天可在孩子裝置打開「到期複習」。')):
    groups.strengthen.length?'目前沒有排定新日期。把錯題訂正後，獨立答對同一組 3 題，隔 3 天再複習。':
      due?'已到期的題目可以從提醒信或錯題本繼續。':'目前沒有排定下一次複習。';
  const pending=due?'還有 '+due+' 項到期未做，沒有算成答錯。':'';
  const first=groups.strengthen[0];
  const tip=first?'今天先陪孩子練「'+first.title.split(' · ').at(-1)+'」。':
    groups.confirm.length?'今天先讓孩子說說怎麼想，下次再換一題試試。':'今天可以請孩子當小老師，把會的觀念教給你。';
  const text=[subject,title,meta,types,score,intro,tip,'下次複習（台灣時間）',soon,schedule,pending];
  const stats=labels.map(([key,label,ink,bg])=>{
    const n=groups[key].length;
    text.push(label+' '+n+' 項');
    return `<td bgcolor="${bg}" style="padding:10px 1px;color:${ink};border-radius:12px;font-size:14px;font-weight:bold"><span style="font-size:24px">${n}</span><br>${label}</td>`;
  }).join('');
  let hasPractice=false;
  const cards=labels.map(([key,label,ink,bg])=>groups[key].map((row,i)=>{
    const {title,detail}=row;
    const {ask,answer}=!row.footprint&&key==='strengthen'&&summary.practice?.title===title?summary.practice:row;
    const heading=(row.footprint?'學習腳印':'錯題本')+' · '+label;
    text.push('',heading,title,detail);
    let guide='',button='';
    if(ask&&answer){
      text.push('在家可以這樣問',ask,'怎麼知道會了？',answer);
      guide=`<div style="padding:12px 14px;margin-top:12px;background:${bg};border-radius:12px">
        <b>在家可以這樣問</b><br>${esc(ask)}<p style="margin:8px 0 0"><b>怎麼知道會了？</b><br>${esc(answer)}</p></div>`;
    }
    if(key==='strengthen'&&row.scope&&(keys[i]||sample)){
      const href=root+'review.html?v=88&mode=boost'+(sample?'&demo=1&receipt='+trial+'&slot='+i:'#'+keys[i]);
      if(row.footprint){
        const path='吉米果會從這次錯題開始，參考孩子的作答紀錄，陪孩子練 3 個步驟。接著獨立答對一組 3 題，隔 3 天再複習。';
        text.push(path);
        guide+='<p style="margin:12px 0 0;font-size:15px">'+path+'</p>';
      }
      text.push('立即加強練習 '+href);
      button=`<a href="${esc(href)}" style="display:block;text-align:center;background:#ffcf54;color:#482e00;font-size:18px;text-decoration:none;border-radius:12px;padding:13px;margin-top:14px;font-weight:bold">立即加強練習 ›</a>`;
      hasPractice=true;
    }
    return `<div style="border:1px solid #d1e5df;border-top:5px solid ${ink};border-radius:16px;padding:15px 5%;margin:16px 0">
      <b style="font-size:14px;color:${ink}">${heading}</b>
      <h2 style="font-size:20px;line-height:1.45;margin:5px 0">${esc(title)}</h2>${esc(detail)}${guide}${button}</div>`;
  }).join('')).join('');
  const privacy=hasPractice&&!sample?'加強練習連結 7 天內免登入，請勿轉寄。':'';
  const manage=root+'mail.html?v=88',stop=manage+'#results='+pause;
  const footer='「兩次都記得」代表孩子在兩次間隔複習都能獨立答對。第一次答對後，再隔 7 天確認。';
  text.push('',footer,privacy);
  if(!sample)text.push('家庭中心 '+root,'管理訂閱 '+manage,'關閉複習成果通知 '+stop);
  const html=`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
    <body style="margin:0;background:#edf7f4;color:#193d52;font:16px/1.65 Arial,'PingFang TC',sans-serif;overflow-wrap:anywhere">
    <div style="max-width:600px;background:#fff;margin:auto">
    <div style="padding:20px 6%;background:#00695f;color:white"><b style="color:#ffe48a">GimmyGo　吉米果 · 複習成果</b>
      <h1 style="margin:6px 0;font-size:25px;line-height:1.5">${esc(title)}</h1>${meta}<br>${types}</div>
    <div style="padding:18px 5% 25px">${intro?'<div style="color:#80500a;font-size:14px;margin-bottom:8px">'+intro+'</div>':''}
      <b style="font-size:19px">${score}</b>
      <table role="presentation" width="100%" cellspacing="4" style="table-layout:fixed;text-align:center;margin-top:10px"><tr>${stats}</tr></table>
      <p style="margin:12px 0">${esc(tip)}</p>
      <div style="padding:13px 5%;border:2px solid #93d6c6;border-radius:15px">
      <b style="color:#006452">下次複習（台灣時間）</b><br><b style="font-size:21px">${esc(soon)}</b><br>${esc(schedule)}${pending?'<br>'+pending:''}</div>
      ${cards}
      <div style="font-size:14px;color:#506478">${footer}${privacy?'<p>'+privacy+'</p>':''}
      ${sample?'':`<p><a href="${root}">家庭中心</a>　<a href="${manage}">管理訂閱</a>　<a href="${stop}">關閉複習成果通知</a></p>`}</div>
    </div></div></body></html>`;
  return {subject,html,text:text.filter(Boolean).join('\n')};
}
