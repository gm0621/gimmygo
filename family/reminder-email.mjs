const root='https://gm0621.github.io/gimmygo/family/';
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

export function reminderEmail(sheets,{keys,pause},sample=false){
  const steps=sheets.some(s=>s.targets.some(t=>t.footprint));
  const subject='GimmyGo｜'+(sample?'試寄 · ':'')+(steps?'學習腳印到期了，一起複習吧！':'今天的複習到期了');
  const intro=steps?'孩子前幾天已經能自己答對了。今天換一題試試看，請先讓孩子自己選，答完再一起看解析。':'每個觀念只試一題。請把畫面交給孩子，讓孩子自己選，答完就能看解析。';
  const text=[subject,intro];
  const preview='這是小橘子的試玩信。可直接作答，結果只保存在這次範例，不會寫入家庭紀錄。';
  if(sample)text.push(preview);
  const cards=sheets.map((s,i)=>{
    const checks=s.targets.filter(t=>t.footprint);
    const url=root+(sample&&steps?'review.html?v=82&demo=steps':(checks.length?'review.html?v=82#':'review.html?v=35#')+keys[i]);
    const lines=checks.slice(0,6).map(t=>(t.subject==='math'?'數學':'英文')+' · '+t.title+'　'+(t.stage?'第二次確認':'第一次複習'));
    if(checks.length>6)lines.push('另有 '+(checks.length-6)+' 個觀念');
    if(checks.length&&s.targets.length>checks.length)lines.push('另有 '+(s.targets.length-checks.length)+' 題錯題本複習');
    const math=s.targets.filter(t=>t.subject==='math').length;
    const stats=[math?'數學 '+math+' 題':'',s.targets.length>math?'英文 '+(s.targets.length-math)+' 題':''].filter(Boolean).join('　');
    const title=s.name+' · 共 '+s.targets.length+' 題';
    text.push('',title,stats,...lines,'立即複習 '+url);
    return `<div style="padding:18px 6%;margin:16px 0;border:1px solid #c7e9df;background:#effaf6;border-radius:20px">
      <div style="font-size:19px;font-weight:bold;color:#155c51">${esc(title)}</div>
      <div style="margin:6px 0 13px">${stats}</div>
      ${lines.length?`<div style="border-top:1px solid #c7e9df;padding:10px 0 14px">${lines.map(esc).join('<br>')}</div>`:''}
      <a href="${esc(url)}" style="display:block;padding:13px;background:#ffcf4c;color:#4a3002;font-size:18px;text-align:center;font-weight:bold;text-decoration:none;border-radius:14px">立即複習 ›</a></div>`;
  }).join('');
  const guide=steps?'掌握後第 3 天複習。第一次答對後再隔 7 天，第二次也能自己答對就過關。答錯會放進錯題本。可以問孩子「哪個線索幫你找到答案？」再一起讀一次解析。':'第一次答對，7 天後再複習。第二次也答對，就完成這輪。答錯的題目會回到「待訂正」，可以再練 3 題類似題。';
  const privacy='連結 7 天內有效，免登入，請勿轉寄。已完成的題目會自動略過。';
  const manage=root+'mail.html?v=82',stop=manage+'#pause='+pause;
  if(sample)text.push('',guide);else text.push('',guide,privacy);
  if(!sample)text.push('成果會列入家庭週報。','關閉複習提醒 '+stop,'管理訂閱 '+manage);
  const html=`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
    <body style="background:#edf7f5;color:#193d52;margin:0;font:16px/1.65 Arial,'PingFang TC',sans-serif">
    <div style="max-width:580px;margin:auto;background:white;overflow-wrap:anywhere">
    <div style="padding:22px 6%;background:#00695f;color:white"><b style="color:#ffe48a">GimmyGo　吉米果冒險島</b>
    <h1 style="margin:8px 0 0;font-size:25px">隔幾天，還記得嗎？</h1></div>
    <div style="padding:20px 6%">${intro}${sample?'<p style="color:#755008">'+preview+'</p>':''}${cards}
    <b>答完之後</b><p style="margin-top:5px">${guide}${sample?'':'成果會列入家庭週報。'}</p>
    <div style="border-top:1px solid #d3e2eb;padding-top:14px;font-size:14px;color:#51677c">${sample?'':privacy}
    ${sample?'':'<p><a href="'+stop+'">關閉複習提醒</a>　·　<a href="'+manage+'">管理訂閱</a></p>'}</div></div></div></body></html>`;
  return {subject,text:text.join('\n'),html};
}
