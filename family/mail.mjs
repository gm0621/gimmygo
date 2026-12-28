import {period,iso,report,short,subjects,grades,quizSummary} from './week.mjs?v=96';
import {gameWeekPanel} from './game-week-panel.mjs?v=96';
import {weeklyDemo,gameFollowUp} from './weekly-games.mjs?v=96';
import {footprintNote,noFootprints} from './footprints.mjs?v=79';
import {guides,diagram,ratings} from './coach.mjs?v=78';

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
    const scores=m.prior==null?`${m.score} 分（上週無可比較考卷）`:
      `${m.prior} → ${m.score} 分，${delta===0?'與上週持平':(delta>0?'進步 ':'比上週少 ')+Math.abs(delta)+' 分'}`;
    lines.unshift(`模擬考 · ${scores}`);
  }
  if(c.improved.length)lines.push(`「${list(c.improved)}」這次能自己完成了。`);
  for(const topic of c.topics)if(topic.mailQuiz||topic.training)lines.push(`「${topic.title}」${quizSummary(topic)}`);
  if(!lines.length&&c.corrections)lines.push(`做了 ${c.corrections} 次訂正練習。`);
  return lines;
}
const buttonColors={mastered:['#dcf6e9','#006247'],support:['#fff0bf','#754400'],retry:['#ffe5df','#953624']};
function responses(token,text,compact=false){
  if(!token)return '';
  const heading='家長點選回饋後，孩子就能立即練習';
  text.push(heading);
  const cells=Object.entries(ratings).map(([level,label])=>{
    const [bg,ink]=buttonColors[level];
    const url=`${root}reply.html?v=34#${token}.${level}`;
    text.push(label+'　'+url);
    if(compact)return `<td bgcolor="${bg}"><a style="display:block;color:${ink};padding:12px 0" href="${escape(url)}">${label}</a></td>`;
    return `<td width="33%" bgcolor="${bg}" style="border-radius:10px"><a href="${escape(url)}" style="display:block;color:${ink};padding:13px 0;font:bold 14px/20px Arial,sans-serif;text-decoration:none">${label}</a></td>`;
  });
  if(compact)return '<br><b>家長陪學回饋</b><table width="100%" style="text-align:center;table-layout:fixed"><tr>'+cells.join('')+'</tr></table>';
  return `<div style="border-top:1px dashed #b6ccca;margin-top:14px;padding-top:12px;font-size:15px"><b>${heading}</b>
    <table role="presentation" width="100%" cellspacing="4" cellpadding="0" style="text-align:center;table-layout:fixed"> <tr>${cells.join('')}</tr></table></div>`;
}
function practiceCard(g,i,start,text,pictures,token){
  const color=g.subject==='math'?'#2f509b':'#00695f';
  const when=`${short(start+7+i*2)} ${g.day}　·　${g.minutes} 分鐘`;
  const title=[subjects[g.subject],g.title].filter(Boolean).join(' · ');
  const steps=[['照著問',g.ask],['卡住時',g.hint],['參考答案',g.answer],['換一題',g.again],['學會了嗎？',g.check]];
  const aim=g.change?g.change.label+' · '+g.aim:g.aim;
  text.push('','【'+when+'】'+title,g.book||'',aim,g.reason,...steps.map(([k,v])=>k+'　'+v));
  // Keep all feedback links above mail clients' clipping threshold for
  // large families. The full prompts and answers remain in both formats.
  if(!pictures)return '<hr><b>'+when+'<br>'+escape(title)+' · '+escape(g.book||'')+'</b><br>'+
    escape(aim)+'<br>'+escape(g.reason)+'<br>'+steps.map(([k,v])=>k+'　'+escape(v).replaceAll('\n','<br>')).join('<br>')+
    responses(token,text,true);
  return `<div style="margin:16px 0 0;border:1px solid #d3e4e3;border-top:5px solid ${color};border-radius:15px;padding:16px 5%">
    <b style="font-size:14px;color:${color}">${when}</b>
    <h4 style="font-size:19px;margin:4px 0;line-height:1.45">${escape(title)}</h4>
    ${g.book?`<div style="color:#546e7a;font-size:14px">${escape(g.book)}</div>`:''}
    <p style="margin:9px 0;color:${color}"><b>${escape(aim)}</b></p>
    <p style="font-size:15px;color:#684416;background:#fff5da;padding:10px 12px;border-radius:10px;margin:6px 0">${escape(g.reason)}</p>
    ${steps.map(([label,value],j)=>`<p style="margin:12px 0 0;line-height:1.65;${j===3?'border-top:1px dashed #b6ccca;padding-top:12px':''}"><b style="color:${color}">${label}</b><br>${escape(value).replaceAll('\n','<br>')}</p>${pictures&&j===2?diagram(g.picture):''}`).join('')}
    ${responses(token,text)}
  </div>`;
}

export function mailCards({children,now}){
  return children.flatMap(({id,events,feedback})=>guides(report(events,now,'','all',feedback))
    .filter(g=>g.key).map(g=>({child:id,unit:g.key,title:g.title})));
}
const trailLimit=children=>children.length<=4?3:2;
export function gameCards({children,now}){
  return children.flatMap(({id,events})=>{
    const anchors=new Map();
    const {games}=report(events,now,'','all',[],null,anchors);
    return games.filter(g=>anchors.has(g)).map(g=>({child:id,anchor:anchors.get(g)}));
  });
}
export function stepCards({children,now}){
  return children.flatMap(({id,events,feedback,state})=>report(events,now,'','all',feedback,state).trail
    .slice(0,trailLimit(children)).filter(t=>t.lesson)
    .map(t=>({child:id,title:t.title,lesson:t.lesson})));
}
function footprintBlock({trail,stepResults},text,limit,links,compact){
  if(!trail.length&&stepResults.length)return '';
  text.push('','學習腳印');
  let html='<h3 style="margin:20px 0 6px;font-size:21px">學習腳印</h3>';
  if(!trail.length){
    text.push(noFootprints);
    return html+'<p style="margin:0;color:#496070">'+noFootprints+'</p>';
  }
  for(const t of trail.slice(0,limit)){
    const [ink,bg]=t.kind==='help'?['#844805','#fff5df']:t.kind==='watch'?['#345882','#edf4ff']:['#006859','#e9f9f1'];
    const heading=t.label+'　'+grades[t.grade]+subjects[t.subject]+' · '+t.title;
    const score='自己答對　'+t.comparison;
    text.push('',heading,score,t.evidence,'怎麼說比較好懂？　'+t.teaching,'在家試一試　'+t.home[0],'怎麼知道學會了？　'+t.home[1]);
    let launch='';
    if(t.lesson&&(links.demo||links.keys.length)){
      const url=root+'steps.html?v=79'+(links.demo?'&demo='+(t.subject==='english'?'english':'1'):'#'+links.keys.shift());
      text.push('立即練習　'+url);
      launch=`<a style="display:block;text-align:center;background:#00695f;border-radius:12px;color:white;padding:11px 4px;font-weight:bold;margin-top:12px;text-decoration:none" href="${escape(url)}">立即練習　›</a>
        <div style="font-size:14px;text-align:center">吉米果陪你學，再挑戰 2 題${links.demo?' · 試玩':''}</div>`;
      if(compact)launch='<br><a href="'+escape(url)+'">立即練習　›</a>';
    }
    if(compact){
      html+='<p><b>'+escape(heading)+'</b><br>'+[score,t.evidence,t.teaching,'在家試一試　'+t.home[0],'怎麼知道學會了？　'+t.home[1]].map(escape).join('<br>')+launch+'</p>';
      continue;
    }
    html+=`<div style="padding:14px 5%;margin:12px 0;background:${bg};border-radius:14px">
      <h4 style="color:${ink};font-size:18px;line-height:1.45;margin:0 0 6px">${escape(heading)}</h4>
      <b>自己答對<br>${t.comparison}</b><br>${escape(t.evidence)}
      <p style="margin:9px 0"><b style="color:${ink}">怎麼說比較好懂？</b><br>${escape(t.teaching)}</p>
      <div style="border-top:1px dashed #b1c8c6;padding-top:8px"><b style="color:${ink}">在家試一試</b><br>${escape(t.home[0])}${limit===3?diagram(t.picture):''}
      <br><b>怎麼知道學會了？</b> ${escape(t.home[1])}</div>${launch}</div>`;
  }
  const note=(trail.length>limit?'信中先列 '+limit+' 個觀念，其他請看完整週報。':'')+footprintNote;
  text.push(note,'');
  return html+'<p style="font-size:14px;color:#526979;margin:5px 0 18px">'+note+'</p>';
}

function section({name,events,feedback,state,gamePreview},now,pictures,tokens,limit,links){
  const anchors=new Map();
  const r=report(events,now,'','all',feedback,state,anchors),{days,activities,exams}=r.current;
  const metrics=[['學習天數',days],['完成練習',activities],['模擬考',exams],['訂正成功',r.fixed]];
  const cards=guides(r),first=cards[0];
  const onlyTrail=!first.key&&r.trail.length;
  const lead=onlyTrail?'先挑一張學習腳印，在家試一試。完成活動或交卷後才會計入下方統計。':first.key?`先花 ${first.minutes} 分鐘練「${first.title}」，${first.aim}。`:first.aim+'。';
  const text=[name+' 的這一週',lead,metrics.map(([label,n])=>label+' '+n).join(' · ')];
  let html=`<div style="padding:22px 6%;border-bottom:3px solid #e7f5f1">
    <h2 style="font-size:22px;margin:0 0 14px">${escape(text[0])}</h2>
    <p style="margin:0 0 14px;color:#00695f"><b>${escape(lead)}</b></p>
    <table width="100%" role="presentation" style="table-layout:fixed;text-align:center;border-radius:16px;background:#e6f8f2"><tr>
    ${metrics.map(([label,n])=>`<td style="font-size:13px;padding:10px 0"><b style="font-size:24px;color:#007062">${n}</b><br>${label}</td>`).join('')}</tr></table>`;
  function block(title,lines,color='#00695f'){
    text.push(title,...lines);
    html+=`<h3 style="color:${color};font-size:18px;margin:18px 0 4px">${escape(title)}</h3>`+
      lines.map(line=>`<p style="margin:3px 0">${escape(line)}</p>`).join('');
  }
  const notice=links.demo?'試玩小橘子下週的英文遊戲，完成後可以預覽遊戲成果信和下週週報。試玩不寫入家庭紀錄。':
    gameFollowUp+'開啟「加強練習成果通知」後，還會收到遊戲成果信。連結到 '+short(r.range.start+13)+'（日）晚上 8 點有效，請勿轉寄。';
  html+=gameWeekPanel(r.games,escape,{text,compact:!pictures,limit:links.gameLimit,notice,launch:item=>{
    if(links.demo)return gamePreview&&item.subject==='english'?root+weeklyDemo:null;
    if(!anchors.has(item)||!links.games)return;
    const token=links.games.shift();
    if(token===null)return;
    if(!token)throw Error('missing_game');
    return root+'review.html?v=96&mode=boost&weekly=mail#'+token;
  }});
  if(r.stepResults.length)block('學習腳印 · 加強練習成果',r.stepResults);
  html+=footprintBlock(r,text,limit,links,!pictures);
  if(r.empty&&!r.trail.length)block('本週還沒有同步紀錄',['可以和孩子確認裝置是否已連線，再一起選一個喜歡的主題。']);
  for(const c of r.courses){
    const lines=progress(c);
    if(lines.length)block(subjects[c.subject]+'學習成果',lines,c.subject==='math'?'#3458b2':'#00695f');
  }
  if(r.reviews.lines.length){
    const lines=r.reviews.lines;
    block('隔幾天，還記得嗎？',lines.length<=9?lines:[lines[0],...lines.slice(1,5),'其他單元請看完整週報。',...lines.slice(-4)],'#225b93');
  }
  if(r.courses.some(c=>c.comparison?.prior!=null))
    block('分數怎麼比？',['上週 → 本週，只比同冊、同單元、同題數的最近一次模擬考。'],'#496070');
  if(onlyTrail){
    block('下週陪孩子試試看',['隔天換一題，請孩子先自己做，再說出理由。']);
    return {html:html+'</div>',text:text.join('\n'),hasGames:!!r.games.length};
  }
  const title='下週陪孩子試試看';
  const focus=r.pending?`共 ${r.pending} 題待訂正。`:'已完成練習，這次試著不看提示。';
  const intro=r.followUps.length?
    (r.pending?`共 ${r.pending} 題待訂正。`:'')+(r.empty&&!r.trail.length?'本週還沒作答，先依上份週報的回饋安排練習。':
      '已參考上份週報的家長陪學回饋和這週同單元的作答。')+'每次先練一張卡就好。':r.units.length?
    `${focus}${r.units.length>cards.length?'先選 '+cards.length+' 個單元，其他單元可在完整週報查看。':''}每次挑一個單元，先讓孩子試，再看答案。`:
    r.empty?'先和孩子一起確認學習紀錄。':'這週的活動和考卷沒有待訂正的項目。可以挑一個熟悉的主題玩一輪。';
  text.push('',title,intro);
  html+=`<h3 style="font-size:21px;margin:24px 0 4px">${title}</h3>${intro}`;
  html+=cards.map((g,i)=>practiceCard(g,i,r.range.start,text,pictures,g.key?tokens.shift():null)).join('');
  if(r.pending)block('怎麼完成訂正？',['在孩子的配對裝置，從冒險島首頁打開「家長看板 · 錯題本」，選科目 → 錯題本 → 選單元 → 練類似題。每回 3 題，都不看提示答對就移到「已訂正」。模擬考錯題也能按「我來訂正」重做原題。家長帳號可以看解析，口頭練習不會改變紀錄。']);
  const next='答不出來時，先一起做一遍，隔天再試同一題。能自己答對並說出理由，就可以先停在這裡。';
  text.push(next);
  html+=`<p style="margin:16px 0 0;padding:12px 14px;background:#e7f8ef;border-radius:12px;color:#005549">${next}</p>`;
  return {html:html+'</div>',text:text.join('\n'),hasGames:!!r.games.length};
}

export function weeklyEmail({children,now,test=false,demo=false,key,cardKeys=[],stepKeys=[],gameKeys,demoActions=false}){
  const {start,end}=period(now);
  const dates=short(start)+' – '+short(end);
  const time=new Date(now+8*3600000).toISOString().slice(11,16);
  const title=(test?'試寄 · ':'')+'每週學習報告';
  const subtitle=`${dates}　截至台灣時間 ${short(end)} ${time}`;
  const demoLinks=demo&&(test||demoActions);
  const render=(pictures,gameLimit=Infinity)=>{
    const tokens=cardKeys.slice(),launches={keys:stepKeys.slice(),games:gameKeys?.slice(),demo:demoLinks,gameLimit};
    const parts=children.map(child=>section(child,now,pictures,tokens,trailLimit(children),launches));
    if(launches.keys.length||tokens.length||launches.games?.length)throw Error('unexpected_cards');
    return parts;
  };
  // Include every concept when possible. Only shorten HTML if it still
  // risks being clipped after removing diagrams and decorative markup.
  const fits=parts=>new TextEncoder().encode(parts.map(s=>s.html).join('')).length<=96000;
  let sections=render(children.length<=4);
  if(children.length<=4&&!fits(sections))sections=render(false);
  if(!fits(sections)&&sections.some(s=>s.hasGames))sections=render(false,2);
  const subject=`GimmyGo｜${title} ${dates}`+(demo&&test?
    (sections.some(s=>s.hasGames)?' · 個人化遊戲成果與下週安排｜立即練習':' · 學習腳印立即練習'):'');
  const target=root+'?v=96&report='+iso(start);
  const stop=root+'mail.html?v=96#stop='+encodeURIComponent(key);
  const hasCards=cardKeys.length||children.some(c=>c.events?.length||c.feedback?.length);
  const stepNote=stepKeys.length?'學習腳印的「立即練習」不用填回饋。完成兩題後會自動納入下週週報。'+short(start+13)+'（日）晚上 8 點前有效，請勿轉寄。':demoLinks?'學習腳印可直接試玩，成果僅在範例中預覽。':'';
  const note=stepNote+(!hasCards?'下次上課時，記得讓孩子使用配對的裝置，完成練習後確認已同步。':cardKeys.length?`點選按鈕後會自動儲存家長回饋。按「立即練習」完成兩題。答錯會自動加入錯題本，按「練類似題」再挑戰 3 題。${demo?'作答只記在試玩範例。':'作答會納入下一份週報。'}${short(start+13)}（日）晚上 8 點（台灣時間）截止。按鈕免登入，請勿轉寄這封信。`:
    `練完後，在這份週報的陪練卡點選「家長陪學回饋」。${short(start+13)}（日）晚上 8 點前的回饋和已同步作答，會用來調整下一份週報的練習。`);
  const links=demo?(test?'這封試寄信使用虛構的學習紀錄，沒有變更任何家庭的訂閱。':'這是範例信件，沒有實際寄出。'):
    `<a style="display:inline-block;color:white;background:#00695f;padding:11px 18px;border-radius:12px;margin:12px" href="${escape(target)}">登入家庭中心查看或修改回饋</a><br><a style="color:#526979" href="${stop}">取消訂閱</a>`;
  const header=demo&&test?subtitle+'　·　虛構紀錄示範':subtitle;
  return {subject,html:sheet(headline(title,header)+sections.map(c=>c.html).join('')+
    `<div style="font-size:14px;color:#526979;padding:18px 6%;text-align:center">${note}<br>${links}</div>`),
    text:[subject,header,...sections.map(c=>c.text),note,demo?links:`家庭中心 ${target}\n取消訂閱 ${stop}`].join('\n\n')};
}
