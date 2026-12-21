import {buildSheets,due} from '../../../school/review-sheets.mjs?v=35';
import {taiwanDay,reviewEntry,scheduleAfter,reviewDate} from '../../../school/retention.mjs?v=34';
import {recallDemo} from '../../../school/review-sample.mjs?v=34';

export {buildSheets};
const root='https://gm0621.github.io/gimmygo/family/';
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

export function reminderEmail(sheets,{keys,pause},sample=false){
  const subject='GimmyGo｜'+(sample?'試寄 · ':'')+'今天的複習到期了';
  const intro='每個觀念只試一題。請把畫面交給孩子，讓孩子自己選，答完就能看解析。';
  const text=[subject,intro];
  const preview='這是小橘子的試玩信。可直接作答，結果只保存在這次範例，不會寫入家庭紀錄。';
  if(sample)text.push(preview);
  const cards=sheets.map((s,i)=>{
    const url=root+'review.html?v=35#'+keys[i];
    const math=s.targets.filter(t=>t.subject==='math').length;
    const stats=[math?'數學 '+math+' 題':'',s.targets.length>math?'英文 '+(s.targets.length-math)+' 題':''].filter(Boolean).join('　');
    const title=s.name+' · 共 '+s.targets.length+' 題';
    text.push('',title,stats,'立即複習 '+url);
    return `<div style="padding:18px 6%;margin:16px 0;border:1px solid #c7e9df;background:#effaf6;border-radius:20px">
      <div style="font-size:19px;font-weight:bold;color:#155c51">${esc(title)}</div>
      <div style="margin:6px 0 13px">${stats}</div>
      <a href="${url}" style="display:block;padding:13px;background:#ffcf4c;color:#4a3002;font-size:18px;text-align:center;font-weight:bold;text-decoration:none;border-radius:14px">立即複習 ›</a></div>`;
  }).join('');
  const guide='第一次答對，7 天後再複習。第二次也答對，就完成這輪。答錯的題目會回到「待訂正」，可以再練 3 題類似題。';
  const privacy='連結 7 天內有效，免登入，請勿轉寄。已完成的題目會自動略過。';
  const manage=root+'mail.html?v=36',stop=manage+'#pause='+pause;
  text.push('',guide,privacy);
  if(!sample)text.push('成果會列入家庭週報。','關閉複習提醒 '+stop,'管理訂閱 '+manage);
  const html=`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
    <body style="background:#edf7f5;color:#193d52;margin:0;font:16px/1.65 Arial,'PingFang TC',sans-serif">
    <div style="max-width:580px;margin:auto;background:white;overflow-wrap:anywhere">
    <div style="padding:22px 6%;background:#00695f;color:white"><b style="color:#ffe48a">GimmyGo　吉米果冒險島</b>
    <h1 style="margin:8px 0 0;font-size:25px">隔幾天，還記得嗎？</h1></div>
    <div style="padding:20px 6%">${intro}${sample?'<p style="color:#755008">'+preview+'</p>':''}${cards}
    <b>答完之後</b><p style="margin-top:5px">${guide}${sample?'':'成果會列入家庭週報。'}</p>
    <div style="border-top:1px solid #d3e2eb;padding-top:14px;font-size:14px;color:#51677c">${privacy}
    ${sample?'':'<p><a href="'+stop+'">關閉複習提醒</a>　·　<a href="'+manage+'">管理訂閱</a></p>'}</div></div></div></body></html>`;
  return {subject,text:text.join('\n'),html};
}

export async function sendReminders(ticket,{admin,deliver,sleep,uuid}){
  for(let i=0;i<8;i++){
    if(i)await sleep(650);
    const job=await admin('take_reminders',{ticket});
    if(job.empty)return;
    if(job.skip)continue;
    const {id,attempt}=job;
    let result='retry';
    try{
      const sheets=buildSheets(job);
      if(!sheets.length)result='skipped';
      else{
        const issued=await admin('issue_sheets',{id,attempt,sheets:sheets.map(({id,rev,targets})=>({id,rev,targets}))});
        if(issued.skip)continue;
        if(!Array.isArray(issued.keys)||issued.keys.length!==sheets.length||!issued.keys.every(uuid)||
           new Set(issued.keys).size!==sheets.length||!uuid(issued.pause))throw Error('bad_links');
        result=await deliver(issued.address,reminderEmail(sheets,issued),'review/'+id);
      }
    }catch{/* No student or email details in logs. */}
    await admin('settle_reminders',{id,attempt,result});
  }
}

// Resolve the active anchor afresh on every read and submit. The database
// guards the revision between this decision and the atomic write.
export async function reviewRequest(input,{admin,uuid,reply}){
  const {action,key,qid,choice,attempt}=input,submit=action==='review_answer';
  if(!uuid(key)||submit&&(!uuid(qid)||!uuid(attempt)||!Number.isInteger(choice)||choice<0||choice>2))
    return reply({error:'bad_request'},400);
  for(let i=0;i<3;i++){
    const ctx=await admin('review_context',{key});
    if(ctx.error)return reply({error:'expired'},410);
    const sample=ctx.sample===true;
    if(submit&&ctx.completed[qid]?.attempt===attempt)return reply(ctx.completed[qid].result);
    const events=sample?recallDemo(ctx.created):ctx.events;
    const active=new Map(due(events,ctx.now).map(n=>[n.plan.anchor,n]));
    const available=ctx.targets.filter(t=>!ctx.completed[t.id]&&active.has(t.anchor));
    if(!submit){
      if(!available.length)return reply({done:true,sample});
      const {id,title,subject,question,stage}=available[0];
      const {prompt,voice,choices}=question;
      return reply({qid:id,title,subject,stage,prompt,voice,choices,sample,remaining:available.length});
    }
    const target=available.find(t=>t.id===qid);
    if(!target)return reply({error:'changed'},409);
    const q=target.question,note=active.get(target.anchor);
    if(choice>=q.choices.length)return reply({error:'bad_request'},400);
    const entry=reviewEntry(note,q,q.choices[choice],crypto.randomUUID(),ctx.now);
    const local=new Date(ctx.now+8*3600000);
    if(local.getUTCDay()===0&&local.getUTCHours()>=20)
      entry.time=Math.max(entry.time,(taiwanDay(ctx.now)+1)*86400000-8*3600000);
    const result={saved:true,sample,correct:q.correct,reason:q.reason,
      next:entry.success&&!note.plan.stage?reviewDate(scheduleAfter(entry,1).due):null};
    const saved=await admin('review_submit',{key,qid,attempt,rev:ctx.rev,entry,result});
    if(saved.error==='stale')continue;
    if(saved.error)return reply({error:saved.error},saved.error==='expired'?410:409);
    return reply(saved);
  }
  return reply({error:'retry'},503);
}
