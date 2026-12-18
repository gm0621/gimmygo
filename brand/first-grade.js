'use strict';
// Each row belongs to one subject. The original first lesson keeps its annual reward.
const FirstGrade=(()=>{
  const books={
    english:[['飛走的氣球','聽顏色'],['書包裡的爪印','找文具'],['長椅下的鈴鐺','數到三'],['樹後的小客人','打招呼']],
    math:[['潮池裡的星星','10 以內加減'],['貝殼指的路','比多少'],['十盞星星燈','湊成 10'],['小水母回家','認識 11～20']]
  };
  function url(subject,p){
    return (subject==='math'?'#summer-1':'../english/grade.html?v=14#1')+(p===1?'':'-'+p);
  }
  function image(subject,p,alt){
    const base=subject==='math'?'summerPic':'sceneImage';
    return '<div class="'+base+' firstPic firstPic'+p+'" role="img" aria-label="'+alt+'"></div>';
  }
  function next(rows){
    const active=rows.findIndex(s=>(s.started||s.choice!=null)&&!s.earned);
    return (active>=0?active:rows.findIndex(s=>!s.earned))+1;
  }
  const count=rows=>rows.filter(s=>s.earned).length;
  function souvenir(sea){
    const drawing=sea?
      '<path fill="#a4f5ff" d="M8 31C8 1 48 1 48 31Q38 36 28 31 18 36 8 31Z"/><path d="M15 35q6 6 0 13m12-14q6 5 0 16m12-15q6 6 0 13" fill="none"/><path d="M20 23v1m16-1v1m-12 2q4 5 8 0"/>':
      '<circle cx="28" cy="29" r="19" fill="#ffd256"/><path d="M11 33q17 8 34 0M28 36v12"/><circle cx="28" cy="36" r="3" fill="#253350"/><path d="M28 12C5 33 6-9 28 9c22-18 23 24 0 3Z" fill="#ff7669"/><path d="M16 25q1-4 5-5" stroke="white"/>';
    return '<details class="firstGiftBox"><summary class="firstGift"><svg aria-hidden="true" viewBox="0 0 56 56" stroke="#26405d" stroke-width="2.6" stroke-linecap="round">'+drawing+
      '</svg>'+(sea?'點亮水母夜燈':'搖一搖金鈴鐺')+' <span>♪</span></summary><div class="firstSurprise">'+(sea?
        '一閃，兩閃！海上也有一盞小燈在回應你。第二年夏天，一張紫色請帖漂上了岸。「今年，換我帶你遊行。」':
        '「叮！」樹後探出一隻小白腳。阿橘叼來一張畫著紅氣球的邀請卡。明年的遊行，牠想和你一起走。')+
      '<a href="'+(sea?'#summer-2':'../english/grade.html?v=14#2')+'">接著玩小二 ›</a></div></details>';
  }
  function shelf(subject,rows,part=0){
    const sea=subject==='math',done=count(rows),go=next(rows);
    const prize=sea?'水母夜燈':'金鈴鐺';
    return '<section class="firstShelf" aria-label="小一自由選課"><div class="firstTitle"><h2>小一 · '+(sea?'小澄的第一趟夜航':'紅氣球下的小爪印')+
      '</h2><b>'+done+' / 4 堂</b></div><div class="firstBooks">'+books[subject].map(([name,topic],i)=>{
        const p=i+1,s=rows[i],here=part===p;
        const status=here?'這一堂':s.earned?'✓ 完成':s.started?'繼續':p===go?'出發':'選課';
        return '<a href="'+url(subject,p)+'" class="firstBook'+(s.earned?' collected':'')+'"'+(here?' aria-current="page"':'')+'>'+
          '<span class="firstThumb firstPic'+p+'"><b>'+p+'</b></span><strong>'+name+'</strong><small>'+topic+'</small><em>'+status+'</em></a>';
      }).join('')+'</div><p>'+(done===4?'★ 收齊四堂，獲得「'+prize+'」！'+(sea?'小澄把水母夜燈掛在碼頭，等你明年回來。':'輕輕搖一搖，阿橘就會跑來找你。'):'可以自由選課。完成四堂，收下'+(sea?'小澄':'阿橘')+'送的「'+prize+'」。')+'</p>'+(done===4?souvenir(sea):'')+'</section>';
  }
  function report(subject,rows){
    return '<details><summary class="summary" style="cursor:pointer">小一連續故事 · '+count(rows)+' / 4 堂 ▾</summary>'+
      rows.map((s,i)=>'<a class="reportLine" href="'+url(subject,i+1)+'"><b>第 '+(i+1)+' 堂　'+books[subject][i][0]+'</b><span>'+
        (s.earned?'✓ 完成':s.started?'已過 '+s.step+' / 4 關':'未開始')+(s.review?' · 待複習':'')+'</span></a>').join('')+'</details>';
  }
  if(typeof document!=='undefined')document.addEventListener('click',event=>{
    const gift=event.target.closest('.firstGift');
    if(!gift||gift.parentElement.open)return;
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    try{
      const ctx=new Audio();
      const notes=gift.closest('.math')?[523,659,784,1047]:[988,1319,988];
      notes.forEach((hz,i)=>{
        const t=ctx.currentTime+i*.16,osc=ctx.createOscillator(),vol=ctx.createGain();
        osc.frequency.value=hz;
        vol.gain.setValueAtTime(0,t);
        vol.gain.linearRampToValueAtTime(.075,t+.02);
        vol.gain.exponentialRampToValueAtTime(.0001,t+.64);
        osc.connect(vol);vol.connect(ctx.destination);
        osc.start(t);osc.stop(t+.68);
      });
      setTimeout(()=>ctx.close().catch(()=>{}),1500);
    }catch{/* The extra scene works without audio. */}
  });
  return {books,url,image,next,count,shelf,report};
})();
