import {period,plan,report,short,subjects} from './week.mjs?v=26';

const root='https://gm0621.github.io/gimmygo/family/';
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const list=values=>values.slice(0,4).join('、')+(values.length>4?'等 '+values.length+' 個主題':'');
const sheet=body=>`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:#edf7f5;color:#1c3851;font:16px/1.7 Arial,'PingFang TC','Microsoft JhengHei',sans-serif;overflow-wrap:anywhere">
<div style="max-width:600px;margin:auto;background:#fff">${body}</div></body></html>`;
function headline(title,subtitle){
  return `<div style="background:#00695f;padding:22px 6%;color:white">
    <b style="color:#ffdc75;font-size:15px;letter-spacing:1px">GimmyGo　吉米果冒險島</b>
    <h1 style="font-size:26px;line-height:1.35;margin:8px 0">${title}</h1>${subtitle}</div>`;
}
export function codeEmail(code){
  const subject='GimmyGo｜確認每週學習報告訂閱';
  const intro='請在家庭中心輸入這組驗證碼，確認每週日晚上收到學習報告。';
  const note='驗證碼 10 分鐘內有效，請勿轉傳。若您沒有申請，請忽略這封信，系統不會開啟訂閱。';
  return {subject,text:[intro,code,note].join('\n\n'),
    html:sheet(headline('確認週報訂閱',intro)+`<div style="padding:24px 6%"><b style="letter-spacing:6px;font-size:30px">${escape(code)}</b><p>${note}</p></div>`)};
}
function progress(c){
  const {comparison:m,diff,activities}=c;
  const lines=[];
  if(c.topics.length)lines.push(list(c.topics.map(t=>t.title))+'。');
  if(activities){
    const change=diff===0?'與上週同期一樣':`比上週同期${diff>0?'多':'少'} ${Math.abs(diff)} 項`;
    lines.push(`完成 ${activities} 項練習${c.baseline?'，'+change:''}。`);
  }
  if(m){
    const delta=m.score-m.prior;
    const change=m.prior==null?'':delta===0?'，與上週同期同範圍、同題數的成績相同':
      `，比上週同期同範圍、同題數的 ${m.prior} 分${delta>0?'進步':'少'} ${Math.abs(delta)} 分`;
    lines.push(`最近一次模擬考 ${m.score} 分${change}。`);
  }
  if(c.improved.length)lines.push(`「${list(c.improved)}」這次能自己完成了。`);
  if(!lines.length&&c.corrections)lines.push(`做了 ${c.corrections} 次訂正練習。`);
  return lines;
}
function section({name,events},now){
  const r=report(events,now),{days,activities,exams}=r.current;
  const metrics=[['學習天數',days],['完成練習',activities],['模擬考',exams],['訂正成功',r.fixed]];
  const text=[name+' 的這一週',metrics.map(([label,n])=>label+' '+n).join(' · ')];
  let html=`<div style="padding:22px 6%;border-bottom:3px solid #e7f5f1">
    <h2 style="font-size:22px;margin:0 0 14px">${escape(text[0])}</h2>
    <table width="100%" role="presentation" style="table-layout:fixed;text-align:center;border-radius:16px;background:#e6f8f2"><tr>
    ${metrics.map(([label,n])=>`<td style="font-size:13px;padding:10px 0"><b style="font-size:24px;color:#007062">${n}</b><br>${label}</td>`).join('')}</tr></table>`;
  function block(title,lines,color='#00695f'){
    text.push(title,...lines);
    html+=`<h3 style="color:${color};font-size:18px;margin:18px 0 4px">${escape(title)}</h3>`+
      lines.map(line=>`<p style="margin:3px 0">${escape(line)}</p>`).join('');
  }
  if(r.empty)block('本週還沒有同步紀錄',['可以和孩子確認裝置是否已連線，再一起選一個喜歡的主題。']);
  for(const c of r.courses){
    const lines=progress(c);
    if(lines.length)block(subjects[c.subject]+'學習成果',lines,c.subject==='math'?'#3458b2':'#00695f');
  }
  if(r.units.length){
    block('可以再練習',r.units.slice(0,3).map(u=>`${subjects[u.subject]} · ${u.title}　`+
      [u.pending?`${u.pending} 題待訂正`:'',u.helped?`${u.helped} 項曾用提示`:''].filter(Boolean).join('，')),'#945009');
  }
  html+='<div style="background:#fff6dc;border-radius:15px;margin-top:18px;padding:1px 16px 14px">';
  block('下週陪孩子試試看',plan(r,'all').map((tip,i)=>'週'+'一三五'[i]+'　'+tip),'#79470c');
  return {html:html+'</div></div>',text:text.join('\n')};
}

export function weeklyEmail({children,now,test=false,demo=false,key}){
  const {start,end}=period(now);
  const dates=short(start)+' – '+short(end);
  const time=new Date(now+8*3600000).toISOString().slice(11,16);
  const title=(test?'試寄 · ':'')+'每週學習報告';
  const subject=`GimmyGo｜${title} ${dates}`;
  const subtitle=`${dates}　截至台灣時間 ${short(end)} ${time}`;
  const sections=children.map(child=>section(child,now));
  const stop=root+'mail.html?v=27#stop='+encodeURIComponent(key);
  const note='僅統計已同步的學習紀錄。每週日晚上 8 點開始寄送。';
  const links=demo?'這是範例信件，沒有實際寄出。':
    `<a style="color:#00695f" href="${root}?v=27">前往家庭中心</a>　·　<a style="color:#526979" href="${stop}">取消訂閱</a>`;
  return {subject,html:sheet(headline(title,subtitle)+sections.map(c=>c.html).join('')+
    `<div style="font-size:14px;color:#526979;padding:18px 6%;text-align:center">${note}<br>${links}</div>`),
    text:[subject,subtitle,...sections.map(c=>c.text),note,demo?links:`家庭中心 ${root}?v=27\n取消訂閱 ${stop}`].join('\n\n')};
}
