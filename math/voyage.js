'use strict';
const app=$('app'),logbook=readVoyage(getLocal('math'));
const tag=i=>String(i+1).padStart(2,'0');
const progress=()=>totals(logbook);
const clearRoute=r=>done(logbook,r);
const nav=(where,label,cls='sub')=>'<a class="'+cls+'" href="#'+where+'">'+label+'</a>';
const btn=(what,label,cls='sub')=>'<button type="button" data-action="'+what+'" class="'+cls+'">'+label+'</button>';
const statusLab=['動手試','想方法','自己算','說理由'];
const topRow=(heading,subtitle)=>'<div class="navRow">'+nav('port',ico('map')+' 回星港')+'<b>'+heading+'</b><span>'+subtitle+'</span></div>';
let routeId,step,question,value,checked,helped,replaying,queue;
function save(){
  if(!putLocal('math',logbook))$('warn').textContent='目前只能暫時記住進度，關閉此頁後可能會重設。';
}
// Both timbres coincide on their common multiples. Audio is opt-in and entirely local.
let synth,clockId;
function stopPulse(){
  clearInterval(clockId);
  app.querySelectorAll('.activeTick').forEach(el=>el.classList.remove('activeTick'));
  const button=app.querySelector('.soundTest');
  if(button)button.innerHTML=ico('speaker')+' 試聽前 12 秒 · 4 倍速';
}
function listenPulse(button){
  GimmyGuide.stop();
  stopPulse();
  const ctx=window.AudioContext||window.webkitAudioContext;
  if(!ctx)return message('hint','這裡可以直接看亮點','找兩排都亮起的時刻。');
  try{
    synth??=new ctx();
    if(synth.state==='suspended')synth.resume().catch(()=>{});
  }catch{return message('hint','聲音暫時無法播放','找兩排都亮起的時刻。')}
  let sec=0;
  clockId=setInterval(()=>{
    if(!button.isConnected||++sec>12){stopPulse();return}
    app.querySelectorAll('.activeTick').forEach(el=>el.classList.remove('activeTick'));
    app.querySelectorAll('[data-tick="'+sec+'"]').forEach(el=>el.classList.add('activeTick'));
    button.textContent='第 '+sec+' 秒　'+question.settings.map((n,i)=>sec%n?'':('甲乙'[i]+'響 ')).join('');
    question.settings.forEach((period,i)=>{
      if(sec%period)return;
      const osc=synth.createOscillator(),gain=synth.createGain(),t=synth.currentTime;
      osc.frequency.value=i?660:440;
      gain.gain.setValueAtTime(0,t);
      gain.gain.linearRampToValueAtTime(.09,t+.01);
      gain.gain.exponentialRampToValueAtTime(.0001,t+.24);
      osc.connect(gain);gain.connect(synth.destination);
      osc.start(t);osc.stop(t+.25);
    });
  },250);
}
document.addEventListener('report-open',stopPulse);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPulse()});
let tellMath,mathCare;
function page(body,title='星鯨回航計畫'){
  stopPulse();
  GimmyGuide.stop();
  mathCare?.end();
  tellMath=null;
  app.innerHTML=body;
  document.body.classList.toggle('storyTask',!!app.querySelector('.seaTask,.question form'));
  const prompt=app.querySelector('.question h1');
  if(prompt){
    const row=document.createElement('div');
    row.className='storyCue';
    row.innerHTML='<img class="guidePortrait" src="../brand/guide.webp" alt="吉米果">';
    prompt.after(row);
    tellMath=GimmyGuide.mount(row,stopPulse);
    const context={grade:7,subject:'math',topic:title,prompt:prompt.textContent};
    GimmyGuide.ask(app.querySelector('.question'),stopPulse,context);
    if($('exercise'))mathCare=GimmyGuide.story($('feedback'),stopPulse,{...context,rule:question.tip},'7'+((routeId>>1)+1));
    tellMath(prompt.textContent+'。'+($('finish')?'填入時間，再送小澄回家。':'試一試，再按確認答案。'));
  }
  app.focus({preventScroll:true});window.scrollTo(0,0);
  document.title=title+'｜GimmyGo Math';
}
function go(hash){
  if(location.hash==='#'+hash)dispatch();
  else location.hash=hash;
}
function xpStrip(){
  const g=progress();
  return '<div class="xpTitle"><b>Lv. '+(g.rank+1)+'　'+g.name+'</b><strong>'+g.xp+' XP</strong></div><progress max="80" aria-label="本級經驗" value="'+(g.rank===6?80:g.xp%80)+'"></progress>';
}
function profileChip(){
  return nav('whale',whale(logbook)+'<span>我的星鯨<small>Lv. '+(progress().rank+1)+' · '+progress().xp+' XP</small></span>','petLink');
}
function port(){
  const g=progress(),review=mistakes(logbook).length;
  const unfinished=logbook.steps.findIndex((n,i)=>n>0&&!clearRoute(i));
  const next=!clearRoute(logbook.last)&&logbook.steps[logbook.last]?logbook.last:unfinished>=0?unfinished:null;
  const nextIsland=islands.findIndex((_,i)=>!lit(logbook,i));
  page('<div class="navRow">'+nav('years',ico('book')+' 數學館')+'<b>小六升國一</b></div><section class="hero"><div><b class="eyeline">'+starIcon+' 小六升國一　/　數學探險隊</b><h1>星鯨回航計畫</h1>'+
    '<p>跟吉米果解開六座燈塔的謎題，陪星鯨小澄找到回家的路。</p>'+
    '<div class="heroActions">'+(g.lamps===6?nav('final',g.ending?'重返星海':'開啟最終航線','gold'):next!==null?nav('sail-'+(next+1),ico('play')+'繼續'+islands[next>>1].name,'gold'):nav('tower-'+(nextIsland+1),ico('play')+(g.lamps?'前往'+islands[nextIsland].name:'開始第一站'),'gold'))+
    '<b class="lampCount">'+starIcon+g.lamps+' / 6 已點亮</b></div></div></section>'+
    FirstGrade.classroom('math',7)+
    '<div class="deckHeader"><div><h2>選擇燈塔</h2><p>每塔任選一條航線，解開四題就能點燈。</p></div>'+profileChip()+'</div>'+
    '<div class="towers">'+islands.map((isle,i)=>{
      const hits=Number(clearRoute(2*i))+Number(clearRoute(2*i+1));
      const hasProgress=logbook.steps[2*i]||logbook.steps[2*i+1];
      return nav('tower-'+(i+1),'<div class="roundIcon">'+towerIcon(i)+'</div><span><small>航站 '+tag(i)+'</small><strong>'+isle.name+'</strong><em>'+isle.topic+'</em></span>'+
        '<b>'+(hits?starIcon+hits+' / 2':hasProgress?'繼續':'›')+'</b>','tower tone'+i+(hits?' lit':''));
    }).join('')+'</div><div class="extras">'+(review?nav('review',ico('restart')+'重練 '+review+' 題'):'')+
    '<span>已探索 '+g.routes+' / 12 條航線　·　'+(g.routes===12?'星圖已集滿':'集滿星圖解鎖隱藏故事')+'</span></div>');
}
function tower(i){
  const isle=islands[i];
  page('<div class="narrow">'+topRow('航站 '+tag(i),isle.topic)+
    '<section class="panel"><div class="intro tone'+i+'"><div class="roundIcon">'+towerIcon(i)+'</div><div><h1>'+isle.name+'</h1><p>'+isle.intro+'</p></div></div>'+
    '<div class="routePick">'+isle.routes.map((r,j)=>{
      const k=2*i+j,step=logbook.steps[k];
      return nav('sail-'+(k+1),'<div class="routeTag"><b>航線 '+('AB'[j])+'</b><span>'+(clearRoute(k)?'✓ 已點亮':step?step+' / 4 題':'40 XP')+'</span></div>'+
        '<h2>'+r.name+'</h2><p>'+r.brief+'</p><strong>'+(clearRoute(k)?'重玩故事':step?'繼續第 '+(step+1)+' 題':'選這條航線')+' →</strong>','routeCard');
    }).join('')+'</div>'+
    '<div class="friend">'+whale(logbook)+'<div><b>'+(lit(logbook,i)?'已解鎖'+isle.gift:'第一次點亮這座塔，獲得'+isle.gift+'！')+'</b><p>卡住可以看提示，答錯也可以重試。</p></div>'+nav('whale','換裝')+'</div></section></div>',isle.name);
}
function playRoute(r){
  routeId=r;
  logbook.last=r;
  replaying=clearRoute(r);
  step=replaying?0:logbook.steps[r];
  save();
  round();
}
function round(){
  const r=routeId,i=r>>1,isle=islands[i];
  question=missions[r][step];value=initialValue(question);checked=false;
  helped=!queue&&!replaying&&!!(logbook.review[r]&(1<<step));
  const q=question;
  page('<div class="narrow">'+topRow(queue?'複習航線':isle.name+' · '+('AB'[r%2]),queue?'剩 '+queue.length+' 題':(step+1)+' / 4')+
    (!queue?'<ol class="steps">'+statusLab.map((name,j)=>'<li class="'+(j<step?'past':j===step?'now':'')+'">'+name+'</li>').join('')+'</ol>':'')+
    '<section class="panel question"><div class="promptLine"><span>'+isle.topic+'　/　'+routeList[r].name+'</span><b>'+progress().xp+' XP</b></div>'+
    '<h1>'+q.prompt+'</h1><form id="exercise"><div class="lab '+q.type+'" id="lab">'+labMarkup(q,value)+'</div>'+
    '<div id="feedback" role="status"></div><div class="bottomRow" id="actions">'+btn('hint',ico('hint')+'提示','plain')+
    '<button type="submit" class="primary">確認答案 '+ico('check')+'</button></div></form></section>'+
    '<div class="under">'+nav('tower-'+(i+1),'更換航線','plain')+'<span>答錯不扣分　·　每題首次完成 +10 XP</span></div></div>',isle.name);
}
function redrawLab(focus){
  stopPulse();
  $('lab').innerHTML=labMarkup(question,value);
  const el=focus&&$('lab').querySelector(focus);
  if(el&&!el.disabled)el.focus({preventScroll:true});
  if($('feedback').classList.contains('wrong')){$('feedback').replaceChildren();$('feedback').className=''}
}
function markHelp(){
  helped=true;
  logbook.review[routeId]|=1<<step;
  save();
}
function message(kind,title,detail){
  const box=$('feedback');
  box.className=kind;
  box.innerHTML='<b>'+title+'</b><p>'+detail+'</p>';
  const next=$('actions').querySelector('[data-action=next]');
  if(next)$('lab').hidden=true;
  const mood=kind==='ok'?(helped?'proud':'win'):kind==='wrong'?'retry':'hint';
  tellMath?.(box.querySelector('p').textContent+(next?'。按「'+next.textContent+'」。':''),
    {mood,intro:kind==='ok'?(helped?'brave':'calc'):kind==='wrong'?'retry2':'tip'});
  $('actions').scrollIntoView({block:'nearest'});
}
function submit(){
  if(checked)return;
  stopPulse();
  const q=question;
  const answer=q.type==='number'?$('number').value:q.type==='parts'?value.length:value;
  if(q.type==='number'&&!rational(answer))return message('hint','請輸入數值','可輸入整數、小數或分數，例如 −3、0.5 或 1/2。分母不能是 0。');
  if(answer===null)return message('hint','先試試看','在題目下方選一個答案。');
  if(!matches(q,answer)){
    markHelp();
    mathCare.help(true);
    message('wrong','再試一次',labResponse(q,answer));
    $('actions').innerHTML=btn('hint','看提示','plain')+btn('worked','看解法','plain')+'<button type="submit" class="primary">再確認</button>';
    return;
  }
  const before=progress().rank;
  checked=true;
  mathCare.end();
  const gained=complete(logbook,routeId,step,helped);
  globalThis.GimmyStore?.learn?.('math','story',7,'7'+((routeId>>1)+1),islands[routeId>>1].topic,step,helped);
  save();
  $('lab').querySelectorAll('button,input').forEach(b=>b.disabled=true);
  const g=progress();
  document.querySelector('.promptLine b').textContent=g.xp+' XP';
  const title=before!==g.rank?'升級了！'+g.name:'答對了！';
  $('actions').innerHTML='<span>'+(helped?'已放進複習清單':queue?'已完成複習':'推理成功')+'</span>'+
    btn('next',queue?queue.length>1?'下一題':'結束複習':step===3?'前往燈塔':'下一步 →','primary');
  message('ok',title+(gained?'　＋10 XP':''),q.explain);
  $('actions').querySelector('button').focus({preventScroll:true});
}
function advance(){
  if(!checked)return;
  if(queue){
    queue.shift();
    if(!queue.length)return go('port');
    [routeId,step]=queue[0];
  }else if(step===3)return result();
  else step++;
  round();
}
function result(){
  const r=routeId,i=r>>1,isle=islands[i],g=progress();
  const next=islands.findIndex((_,j)=>!lit(logbook,j));
  const missing=routeList.findIndex((_,j)=>!clearRoute(j));
  const other=r%2?r-1:r+1;
  page('<div class="narrow">'+topRow('航線完成',g.lamps+' / 6 座')+
    '<section class="panel result tone'+i+'"><div class="roundIcon">'+towerIcon(i)+'</div>'+
    '<div class="eyeline">航線 '+('AB'[r%2])+'　/　'+routeList[r].name+'</div><h1>'+isle.name+'亮了！</h1><p>'+routeList[r].end+'</p>'+
    '<div class="friend"><div id="mini">'+whale(logbook)+'</div><div>'+xpStrip()+'<p>星圖 '+g.routes+' / 12　·　已解鎖'+isle.gift+'</p></div>'+
    '<div id="wear">'+wearButton(i)+'</div></div>'+
    '<div class="centerRow">'+nav('whale','我的星鯨')+
    (!clearRoute(other)?nav('sail-'+(other+1),'試試航線 '+('AB'[other%2])):missing!==-1?nav('tower-'+((missing>>1)+1),'探索新航線'):'')+
    (next===-1?nav('final','開啟最終航線','primary'):nav('tower-'+(next+1),'前往'+islands[next].name,'primary'))+'</div>'+
    (mistakes(logbook).length?nav('review','重練需要提示的題目','plain'):'')+'</section></div>',isle.name+'亮了');
}
function review(){
  queue=mistakes(logbook);
  if(!queue.length)return go('port');
  [routeId,step]=queue[0];replaying=false;round();
}
function wearButton(i){
  return btn('wear',(logbook.worn[i%3]===i?'取下':'戴上')+islands[i].gift);
}
function wear(i){
  if(!lit(logbook,i))return;
  logbook.worn[i%3]=logbook.worn[i%3]===i?null:i;
  save();
}
function styles(){
  return '<div class="colors">'+paints.map((color,c)=>'<button type="button" data-color="'+c+'" aria-pressed="'+(logbook.paint===c)+'" aria-label="'+['海洋藍','星空紫','松石綠','櫻花粉'][c]+'"><i style="background:'+color+'"></i></button>').join('')+'</div>'+
    '<div class="wardrobe">'+islands.map((isle,i)=>{
      const open=lit(logbook,i);
      const on=logbook.worn[i%3]===i;
      return '<button type="button" data-gear="'+i+'" aria-pressed="'+on+'" '+(open?'':'disabled')+'>'+
        '<svg viewBox="'+['20 0 105 62','105 77 50 50','39 95 125 58','23 49 124 64','127 44 57 60','25 0 100 62'][i]+'" aria-hidden="true"><g stroke="#142b59" stroke-width="3" stroke-linejoin="round">'+finery[i]+'</g></svg><b>'+isle.gift+'</b><small>'+(open?on?'取下':'戴上':isle.name+'解鎖')+'</small></button>';
    }).join('')+'</div>';
}
function cabin(){
  const g=progress(),review=mistakes(logbook).length;
  page('<div class="narrow">'+topRow('我的星鯨',g.routes+' / 12 航線')+
    '<section class="panel"><div class="whaleProfile"><div id="avatar">'+whale(logbook)+'</div><div><h1>小澄</h1>'+xpStrip()+'<p>首次完成一題 +10 XP，每 80 XP 升一級。</p></div></div>'+
    '<div id="styles">'+styles()+'</div></section>'+
    '<section class="panel atlas"><h2>航海星圖　'+g.routes+' / 12</h2><p>點航線就能出發。集滿 12 片星圖，再回最終航線看隱藏故事。</p>'+
    islands.map((isle,i)=>'<div class="logRow"><strong>'+isle.name+'</strong>'+isle.routes.map((r,j)=>{
      const k=i*2+j;
      return nav('sail-'+(k+1),r.name+'<small>'+(clearRoute(k)?'★ 已收集':logbook.steps[k]+' / 4 題')+'</small>',clearRoute(k)?'collected':'');
    }).join('')+'</div>').join('')+
    '<div class="centerRow">'+nav('port','回星港')+(review?nav('review','重練 '+review+' 題'):'')+(g.lamps===6?nav('final','最終航線','primary'):'')+'</div></section></div>','我的星鯨');
}
function finale(){
  if(progress().lamps!==6)return go('port');
  if(logbook.ending)return ending();
  page('<div class="narrow">'+topRow('最終航線','6 / 6 座')+
    '<section class="panel question"><div class="promptLine">最後一道航海指令</div><h1>小澄無風時每小時飛 12 公里，逆風時每小時少飛 3 公里。前 18 公里逆風，後 18 公里無風，總共要飛幾小時？</h1>'+
    '<form id="finish"><div class="amount"><label for="hours">總時間</label><input id="hours" maxlength="16" autocomplete="off" inputmode="decimal" placeholder="可用小數"><b>小時</b></div><div id="feedback" role="status"></div>'+
    '<div class="bottomRow" id="actions">'+btn('finalTip','提示','plain')+'<button class="primary">送小澄回家 →</button></div></form></section></div>','最終航線');
}
function ending(){
  const g=progress();
  const hidden=g.routes===12;
  const a=islands.filter((_,i)=>clearRoute(2*i)).length;
  const b=g.routes-a;
  const story=hidden?['隱藏故事 · 第七盞燈','十二片星圖在夜空裡合成一條小鯨魚。小澄的歌聲從星河傳回來，點亮第七盞燈。它留在你的船頭，等著你帶下一位迷路的朋友回家。']:
    a>b?['星光航道','小澄沿著你畫好的星圖游進夜空。牠甩了一下尾巴，無數顆小星星落在航線上。從今晚起，星港多了一條會發光的路。']:
    b>a?['海風樂隊','小澄和朋友們一同唱起港口的歌。聲納、風帆與浮標全跟著打拍子，歌聲一路送牠回到家人的身邊。']:
    ['海天交會','星空和海面的六盞燈連成一道拱橋。小澄回頭繞著你的船游了一圈，穿過拱橋，游向等待牠的鯨群。'];
  page('<div class="narrow">'+topRow('回航成功',g.routes+' / 12 航線')+
    '<section class="panel result ending"><img src="whale.webp" alt="小澄在星港上空飛翔"><div class="eyeline">'+story[0]+'</div><h1>小澄到家了！</h1><p>'+story[1]+'</p>'+
    '<div class="friend">'+whale(logbook)+'<div><b>領航員 Lv. '+(g.rank+1)+'　'+g.name+'</b><p>逆風 18 ÷ 9 = 2 小時，無風 18 ÷ 12 = 1.5 小時，全程 3.5 小時。</p></div></div>'+
    '<div class="centerRow">'+nav('port','回星港')+nav('whale',hidden?'看我的星鯨':'尋找剩下的星圖','primary')+'</div></section></div>','回航成功');
}
function dispatch(){
  queue=null;
  const key=location.hash.slice(1);
  if(SummerGame.dispatch(key))return;
  if(/^tower-[1-6]$/.test(key))return tower(+key.slice(6)-1);
  if(/^sail-([1-9]|1[0-2])$/.test(key))return playRoute(+key.slice(5)-1);
  if(key==='whale')return cabin();
  if(key==='review')return review();
  if(key==='final')return finale();
  port();
}
window.addEventListener('hashchange',dispatch);
app.addEventListener('submit',event=>{
  event.preventDefault();
  if(event.target.id==='seaAnswer')return;
  if(event.target.id==='exercise')return submit();
  if(matches({type:'number',answer:'3.5'},$('hours').value)){
    logbook.ending=true;save();ending();
  }else message('wrong','檢查兩段時間','逆風那一段是 18 ÷ (12 − 3) = 2 小時。後一段是 18 ÷ 12 小時，最後把兩段時間相加。');
});
app.addEventListener('click',event=>{
  if(event.target.closest('.summerGame'))return;
  const b=event.target.closest('button');
  if(!b||b.disabled)return;
  const d=b.dataset;
  if(d.color!==undefined||d.gear!==undefined){
    if(d.color!==undefined){logbook.paint=+d.color;save()}
    else wear(+d.gear);
    $('avatar').innerHTML=whale(logbook);
    $('styles').innerHTML=styles();
    const selector=d.color!==undefined?'[data-color="'+d.color+'"]':'[data-gear="'+d.gear+'"]';
    app.querySelector(selector).focus({preventScroll:true});
  }
  if(d.action==='wear'){
    const i=routeId>>1;
    wear(i);
    $('mini').innerHTML=whale(logbook);
    $('wear').innerHTML=wearButton(i);
  }
  if(d.action==='next')return advance();
  if(d.action==='finalTip')return message('hint','把航程分成兩段','先求逆風的速度 12 − 3。每一段的時間都是距離除以那一段的速度。');
  if(checked||!$('exercise'))return;
  if(d.action==='ping')return listenPulse(b);
  if(d.set!==undefined){
    const k=+d.set;
    if(question.type==='parts')value=value.includes(k)?value.filter(n=>n!==k):value.concat(k);
    else if(question.type==='plane')value=[k%9-4,4-Math.floor(k/9)];
    else value=k;
    redrawLab('[data-set="'+k+'"]');
  }
  if(d.delta){value+=+d.delta;redrawLab('[data-delta="'+d.delta+'"]')}
  if(d.key){
    const field=$('number');
    if(d.key==='sign')field.value=field.value.startsWith('-')?field.value.slice(1):'-'+field.value;
    if(d.key==='slash'&&!field.value.includes('/'))field.value+='/';
    if(d.key==='clear')field.value='';
    field.focus();
  }
  if(d.action==='hint'||d.action==='worked'){
    markHelp();
    mathCare.help(false);
    if(d.action==='hint')message('hint','先想這一步',question.tip);
    else message('hint','一起算一次，再自己填答',question.explain);
  }
});
dispatch();
