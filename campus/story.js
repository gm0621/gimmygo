'use strict';
let pendingLead;
function agentChip(){
  return button('agent',portrait()+'<span>我的偵探<b>Lv. '+growth().level+'　'+growth().xp+' XP</b></span>','agentChip');
}
function progressCard(){
  const g=growth();
  return '<div class="rank"><b>Lv. '+g.level+'　'+g.title+'</b><small>'+g.xp+' XP</small></div>'+
    '<progress class="xp" aria-label="本級經驗值" max="100" value="'+(100-g.left)+'"></progress>'+
    '<small>'+(g.left?'再 '+g.left+' XP 升級':'已達最高等級')+' · 線索 '+leads()+' / 12</small>';
}
function agentBar(){
  const path=currentLead(id);
  return '<div id="agentBar">'+portrait()+'<span>Lv. '+growth().level+' · '+growth().xp+' XP</span>'+
    (path?'<b>'+path.label+' · '+path.speaker+'</b>':'')+'</div>';
}
function nextClue(i){
  if(i<0||!saved[i]?.done)return '';
  const hook=currentLead(i)?.hook;
  return hook?'<div class="nextClue"><b>CASE '+pad(i+2)+'　/　'+mysteries[i+1].place+'</b><p>'+hook[0]+'</p><span lang="en">'+hook[1]+'</span></div>':'';
}
function storyIntro(){
  const pair=storyPaths[id];
  const cards=pair.map((p,n)=>{
    const found=agent.solved[id]&(1<<n);
    const status=found?(agent.active[id]===n?'目前路線':'已收集'):'+20 XP';
    return '<button class="pathCard" data-lead="'+n+'"><span class="pathPic">'+clueIcon(id,n)+'</span>'+
      '<span class="pathInfo"><small>LEAD '+('AB'[n])+'　·　'+p.speaker+'</small><strong>'+p.label+'</strong>'+
      '<span lang="en">'+p.action+'</span></span><b>'+status+'</b></button>';
  }).join('');
  page('story',shell('第 '+(id+1)+' 站 · '+info.place,'序章')+'<section class="desk leadDesk">'+
    '<div class="eyebrow">CASE '+pad(id+1)+'　/　'+info.title+'</div><h1>你要先查哪條線索？</h1><p>'+info.goal+'</p>'+
    nextClue(id-1)+'<div class="paths">'+cards+'</div>'+
    '<div class="guide">'+portrait()+'<div><b>'+(available(id)?'偵探裝備 · '+gear[id]+' 已解鎖':'解開任一路線，獲得「'+gear[id]+'」')+'</b>'+
    '<p>選擇會改變證詞、閱讀任務、短訊與結局。隨時能回來走另一條路。</p></div>'+button('agent','換造型','minor')+'</div>'+
    (currentLead(id)?'<div class="buttons">'+button('investigate',saved[id]?.done?'重玩本案':'沿用目前路線繼續','cta')+'</div>':'')+'</section>');
}
function interview(n){
  pendingLead=n;
  const p=storyPaths[id][n];
  page('interview',shell(p.label,'線索 '+('AB'[n]))+'<section class="desk work leadDesk">'+
    '<div class="witness">'+clueIcon(id,n)+'<b>'+p.speaker+'</b>'+playButton('path'+n,'聽證詞','blue')+
    '<p lang="en">'+p.line+'</p></div><h2 lang="en">'+p.question+'</h2><div class="options">'+p.options.map((o,i)=>
    '<button data-answer="'+i+'" class="choice"><span>'+'ABC'[i]+'</span><b lang="en">'+o+'</b></button>').join('')+'</div>'+
    '<div id="feedback" role="status"></div><div class="buttons">'+button('story','改查另一條','link','restart')+'</div></section>');
  caseCare=GimmyGuide.story($('feedback'),stopVoice,{grade:7,subject:'english',topic:p.label,
    prompt:p.question,english:p.line,rule:p.hint},'7'+(id+1));
  notify('聽聽 '+p.speaker+' 怎麼說，再選出合理的回答。','答錯可以再試，不會扣分。');
}
function answerLead(b){
  const n=pendingLead,p=storyPaths[id][n];
  if(+b.dataset.answer!==p.answer){
    b.disabled=true;b.classList.add('wrong');
    caseCare?.help(true);
    notify('先別急著下結論。',p.hint,'help');
    $('feedback').scrollIntoView({block:'nearest'});
    return;
  }
  caseCare?.win();
  const unlocked=!available(id),before=growth().level;
  const fresh=solveLead(id,n);
  info=caseFile(id);
  const done=saved[id]?.done;
  const awards=[fresh?'+20 XP':'已收集',unlocked?'解鎖'+gear[id]:'',fresh&&collected(id)===2?'雙線集齊':'',growth().level>before?'升級！':''];
  page('found',shell(p.label,'線索 '+('AB'[n]))+
    '<section class="desk found"><div class="eyebrow">'+p.speaker+'　/　線索入手</div>'+
    '<h1>'+awards.filter(Boolean).join(' · ')+'</h1><p>'+p.find+'</p>'+
    (done?ending():'')+
    '<div class="loot"><div id="preview">'+portrait()+'</div><div>'+progressCard()+'<div id="wear">'+wearButton()+'</div></div></div>'+
    '<div class="buttons">'+button('story','換條路線','minor','restart')+
    (done?button('results','看破案紀錄','cta'):button('investigate',saved[id]?.step?'繼續第 '+(saved[id].step+1)+' 步':'開始八步調查','cta','play'))+
    '</div></section>');
}
function wearButton(){
  return button('wear',(agent.worn[id%3]===id?'取下':'戴上')+gear[id],'minor');
}
function ending(){
  const path=currentLead(id);
  return path?'<aside class="storyEnd"><b>'+path.label+'　/　支線結局</b><p>'+path.end+'</p></aside>':'';
}
function endingCard(){
  const [title,detail]=epilogue();
  return '<aside class="storyEnd">'+portrait()+'<b>'+title+'</b><p>'+detail+'</p>'+
    (leads()<12?'<small>蒐集全部 12 條線索，再開膠囊還有隱藏結局。</small>':'')+'</aside>';
}
function resultCard(){
  const scene=sceneCases.indexOf(count());
  return ending()+nextClue(id)+'<div class="guide">'+portrait()+'<div>'+progressCard()+
    (scene>0?'<p>可使用背景「'+scenes[scene]+'」</p>':'')+'</div>'+button('agent','我的偵探','minor')+'</div>'+
    button('story',collected(id)===2?'重看兩條路線':'探索另一條路線','link','restart');
}
function pickRow(key,names){
  return '<div class="picks '+key+'">'+names.map((label,i)=>{
    const locked=key==='scene'&&count()<sceneCases[i];
    const icon=key==='animal'?portrait({...agent,animal:i,worn:[]}):key==='coat'?'<i style="background:'+coatPaint[i]+'"></i>':'';
    return '<button data-pick="'+key+'" data-value="'+i+'" aria-pressed="'+(agent[key]===i)+'" '+(locked?'disabled':'')+'>'+icon+label+
      (locked?'<small>破 '+sceneCases[i]+' 案</small>':'')+'</button>';
  }).join('')+'</div>';
}
function closet(){
  return gear.map((label,i)=>{
    const worn=agent.worn[i%3]===i;
    return '<button data-gear="'+i+'" aria-pressed="'+worn+'" '+(!available(i)?'disabled':'')+'>'+
      '<svg aria-hidden="true" viewBox="0 0 160 160" stroke="#202c42" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">'+
      '<g transform="translate(0 '+[45,5,-48][i%3]+')">'+outfits[i]+'</g></svg>'+
      '<strong>'+label+'</strong><small>'+(available(i)?worn?'取下':'戴上':'第 '+(i+1)+' 案')+'</small></button>';
  }).join('');
}
function journal(){
  return storyPaths.map((pair,i)=>'<div class="entry"><b>'+pad(i+1)+'　'+mysteries[i].place+'</b>'+pair.map((p,n)=>{
    const found=agent.solved[i]&(1<<n);
    return '<button data-journal="'+i+'" data-path="'+n+'" class="'+(found?'known':'')+'">'+clueIcon(i,n)+'<span>'+p.label+'<small>'+
      (found?agent.active[i]===n?'目前路線':'已收集':'去調查')+'</small></span></button>';
  }).join('')+'</div>').join('');
}
function wardrobe(){
  page('agent',shell('我的偵探','S1')+'<section class="desk wardrobe"><div class="levelCard"><div id="avatar">'+portrait()+'</div><div>'+
    progressCard()+'<p>每條新線索 +20 XP，每步新任務 +10 XP。訪客進度留在本機，配對後可跨裝置學習。</p></div></div>'+
    '<div id="styles"></div><div class="buttons">'+button('story','調查第 '+(id+1)+' 案','cta','play')+'</div></section>'+
    '<section class="desk journal"><div class="eyebrow">CASE FILES　/　'+leads()+' of 12</div><h2>我的線索簿</h2><p>點線索就能調查。集滿 12 條線索，破完六案後可開啟隱藏結局。</p>'+
    journal()+'<div class="buttons">'+button('map','回地圖','minor','map')+(count()===6?button('lock','開啟膠囊','cta'):'')+'</div></section>');
  drawStyles();
}
function drawStyles(){
  $('styles').innerHTML='<div class="looks"><div><h3>偵探夥伴</h3>'+pickRow('animal',species)+'</div>'+
    '<div><h3>外套</h3>'+pickRow('coat',coats)+'</div></div>'+
    '<h3>我的裝備 <small>每案解開一條線索，解鎖一件</small></h3><div class="picks gear">'+closet()+'</div>'+
    '<h3>背景</h3>'+pickRow('scene',scenes);
}
function storyClick(b){
  const d=b.dataset;
  if(d.lead!==undefined)interview(+d.lead);
  else if(d.answer!==undefined)answerLead(b);
  else if(d.journal!==undefined){
    id=+d.journal;info=caseFile(id);interview(+d.path);
  }else if(d.pick||d.gear!==undefined){
    const top=window.scrollY;
    if(d.pick){
      if(!['animal','coat','scene'].includes(d.pick))return true;
      agent[d.pick]=+d.value;keepAgent();
    }
    else equip(+d.gear);
    $('avatar').innerHTML=portrait();
    drawStyles();
    const selector=d.pick?'[data-pick="'+d.pick+'"][data-value="'+d.value+'"]':'[data-gear="'+d.gear+'"]';
    stage.querySelector(selector).focus({preventScroll:true});
    window.scrollTo(0,top);
  }else if(d.act==='wear'){
    equip(id);
    $('preview').innerHTML=portrait();
    $('wear').innerHTML=wearButton();
  }else if(d.act==='agent')wardrobe();
  else if(d.act==='story')storyIntro();
  else if(d.act==='results'){state=saved[id];results()}
  else if(d.act==='investigate')start(false);
  else return false;
  return true;
}
