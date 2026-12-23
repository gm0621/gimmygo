'use strict';
// The original first-year storage keys, grade links and annual rewards stay valid.
const FirstGrade=(()=>{
  const grades=['小一','小二','小三','小四','小五','小六'];
  const titles={
    english:[
      ['紅氣球下的小爪印','金鈴鐺','「叮！」阿橘叼來一張邀請卡。明年的遊行，牠想和你一起走。','小小新生'],
      ['一起走第一步','雙人圍裙','小安縫了兩條一樣的圍裙。你在口袋裡摸到明年開店要用的第一枚硬幣。','遊行領隊'],
      ['蛋糕店的約定','魔術金票','金票裡飛出一隻紙鴿子。牠帶你走進明年的魔術帳篷。','小店搭檔'],
      ['紅幕後的三顆星','星光麥克風','試音時傳來熟悉的掌聲。「明年的節目，交給你了！」','舞台救援員'],
      ['聽見我的聲音','雨天圖卡','打開圖卡，星燈和氣球剛好重疊。明年那場大雨，也沖不走這個約定。','雙語主持人'],
      ['換我來接你','畢業星章','六年前學姊舉著氣球等你。現在 Alex 已經學會等下一個人了。','迎新隊長']
    ],
    math:[
      ['小澄的第一趟夜航','水母夜燈','一閃，兩閃！海上也有一盞燈回應你。小水母送來明年的遊行請帖。','潮池小幫手'],
      ['飄向貝殼島','傳信紙船','回信的封蠟上，有三個小爪印。明年的船票也在裡面。','提燈領隊'],
      ['遠海的回音','回音懷錶','秒針停住的地方，刻著一艘船。明年夏天，你要把它造出來。','回音記錄員'],
      ['追風船出發','觀星望遠鏡','鏡頭裡有六顆星。只有四顆會唱歌，你要去哪裡找另外兩個音？','追風船長'],
      ['鐘聲裡的鑰匙','星門鑰匙','鑰匙的齒痕和星門完全吻合。畢業那天，帶它來聽最後一個音。','星門守鑰人'],
      ['穿過金色光環','六夏星環','星環上亮起一顆顆光點，正是下一段航程的六座燈塔。','星海領航員']
    ]
  };
  const books={
    english:[['飛走的氣球','聽顏色'],['書包裡的爪印','找文具'],['長椅下的鈴鐺','數到三'],['樹後的小客人','打招呼']],
    math:[['潮池裡的星星','10 以內加減'],['貝殼指的路','比多少'],['十盞星星燈','湊成 10'],['小水母回家','認識 11～20']]
  };
  function contents(subject,n){
    if(n===1)return books[subject];
    const sea=subject==='math',first=sea?summerChapters[n-1]:fairStamps[n-1];
    const extra=(sea?laterTides:laterEnglish).slice(3*(n-2),3*(n-1));
    return [first,...extra].map(c=>[c.title||c.name,c.topic]);
  }
  function url(subject,p,n=1){
    return (subject==='math'?'#summer-':'../english/grade.html?v=74#')+n+(p===1?'':'-'+p);
  }
  function art(n,p){
    if(p===1)return 'firstPic1 grid'+n;
    if(n===1)return 'firstPic'+p;
    return 'newScene column'+p+' row'+n;
  }
  function image(subject,p,alt,n=1){
    const base=subject==='math'?'summerPic':'sceneImage';
    return '<div class="'+base+' firstPic '+art(n,p)+'" role="img" aria-label="'+alt+'"></div>';
  }
  function next(rows){
    const active=rows.findIndex(s=>(s.started||s.choice!=null)&&!s.earned);
    return (active>=0?active:rows.findIndex(s=>!s.earned))+1;
  }
  const count=rows=>rows.filter(s=>s.earned).length;
  function resume(all,last=1){
    const inPlay=rows=>rows.some(s=>!s.earned&&(s.started||s.choice!=null));
    const order=[last-1,...all.map((_,i)=>i)].filter(i=>all[i]);
    const i=order.find(i=>inPlay(all[i]))??order.find(i=>count(all[i])>0&&count(all[i])<4)??all.findIndex(rows=>count(rows)<4);
    return i<0?[6,0]:[i+1,next(all[i])];
  }
  function souvenir(subject,n){
    const sea=subject==='math',[,prize,story]=titles[subject][n-1];
    const drawing=n>1?
      '<path d="M28 3 36 18 53 21 40 34 43 52 28 43 12 52 16 34 3 21 20 18Z" fill="'+(sea?'#9bf6fa':'#ffcf4e')+'"/><text x="28" y="35" text-anchor="middle" font-size="17" stroke="none" fill="#153659">'+n+'</text>':sea?
      '<path fill="#a4f5ff" d="M8 31C8 1 48 1 48 31Q38 36 28 31 18 36 8 31Z"/><path d="M15 35q6 6 0 13m12-14q6 5 0 16m12-15q6 6 0 13" fill="none"/><path d="M20 23v1m16-1v1m-12 2q4 5 8 0"/>':
      '<circle cx="28" cy="29" r="19" fill="#ffd256"/><path d="M11 33q17 8 34 0M28 36v12"/><circle cx="28" cy="36" r="3" fill="#253350"/><path d="M28 12C5 33 6-9 28 9c22-18 23 24 0 3Z" fill="#ff7669"/>';
    const final=sea?'#encore':'../english/?v=15#album';
    return '<details class="firstGiftBox"><summary class="firstGift"><svg aria-hidden="true" viewBox="0 0 56 56" stroke="#26405d" stroke-width="2.6" stroke-linecap="round">'+drawing+
      '</svg>'+(n>1?'打開':sea?'點亮':'搖一搖')+prize+' <span>♪</span></summary><div class="firstSurprise">'+story+
      '<a href="'+(n===6?final:url(subject,1,n+1))+'">'+(n===6?'翻開成長冊':'接著玩'+grades[n])+' ›</a></div></details>';
  }
  function shelf(subject,rows,part=0,n=1){
    const done=count(rows),go=next(rows),[title,prize,,role]=titles[subject][n-1];
    return '<section class="firstShelf" aria-label="'+grades[n-1]+'自由選課"><div class="firstTitle"><h2>'+grades[n-1]+' · '+title+'</h2><b>'+done+' / 4 堂</b></div><div class="firstBooks">'+contents(subject,n).map(([name,topic],i)=>{
      const p=i+1,s=rows[i],here=part===p;
      const status=here?'這一堂':s.earned?'✓ 完成':s.started?'繼續':p===go?'出發':'選課';
      return '<a href="'+url(subject,p,n)+'" class="firstBook'+(s.earned?' collected':'')+'"'+(here?' aria-current="page"':'')+'>'+
        '<span class="firstThumb '+art(n,p)+'"><b>'+p+'</b></span><strong>'+name+'</strong><small>'+topic+'</small><em>'+status+'</em></a>';
    }).join('')+'</div><p>'+(done===4?'★ '+role+'，收下你的「'+prize+'」！':'這一年的你是'+role+'。完成四堂，收集「'+prize+'」。')+'</p>'+(done===4?souvenir(subject,n):'')+'</section>';
  }
  function journey(subject,all){
    const complete=all.map(rows=>count(rows)===4);
    const total=complete.filter(Boolean).length;
    const rank=total?titles[subject][total-1][3]:'初次出發';
    const extra=subject==='math'?'小澄用尾巴在星海畫了一顆小小的星。你打開掌心，那顆星正好停在當年接住牠的位置。':'畢業照裡，六年前躲在校門口的你，已經站在隊伍最前面。照片背後有兩個字，是 Alex 寫的「換我」。';
    return '<section class="yearTrail"><h2>我的六年收藏 · '+total+' / 6</h2><p>成長稱號　'+rank+'</p><div>'+titles[subject].map(([,prize],i)=>
      '<a class="'+(complete[i]?'earned':'')+'" href="'+url(subject,next(all[i])||4,i+1)+'"><span>'+grades[i]+' · '+count(all[i])+'/4</span><b>'+(complete[i]?'★ ':'')+prize+'</b></a>').join('')+
      '</div>'+(total===6?'<p class="lastPage">24 堂全破 · '+extra+'</p>':'<p>每讀完一個年級的四堂課，就能點亮一件收藏、長大一階。</p>')+'</section>';
  }
  function classroom(subject,grade=0){
    const base='../classroom/?v=74&subject='+subject+(grade?'&grade='+grade:'')+'&mode=';
    return '<div class="schoolLinks"><div><img src="../brand/guide.webp" alt=""><span><b>吉米果小教室</b><small>今天換你教我，好嗎？</small></span></div>'+
      (grade===7?'':'<a class="syncMode" href="../school/?v=74&subject='+subject+(grade?'&grade='+grade:'')+'">'+ico('book')+'學校同步 ›</a>')+
      '<a href="'+base+'review">'+ico('restart')+'智慧複習 ›</a>'+
      '<a href="'+base+'teach">'+ico('cap')+'換你當老師 ›</a></div>';
  }
  function library(subject,all,n,part=0){
    const total=all.reduce((t,rows)=>t+count(rows),0);
    return '<div class="yearLibrary" data-subject="'+subject+'"><div class="libKicker"><b>自由選課</b><span>已完成 '+total+' / 24 堂</span></div><div class="yearTabs">'+grades.map((label,i)=>
      '<button type="button" data-school-year="'+(i+1)+'" aria-pressed="'+(i+1===n)+'">'+label+'<small>'+count(all[i])+' / 4</small></button>').join('')+
      '</div><div class="openBook">'+shelf(subject,all[n-1],part,n)+'</div></div>';
  }
  function report(subject,rows,n=1){
    return '<details><summary class="summary" style="cursor:pointer">'+grades[n-1]+' · '+titles[subject][n-1][0]+'　'+count(rows)+' / 4 堂 ▾</summary>'+
      rows.map((s,i)=>'<a class="reportLine" href="'+url(subject,i+1,n)+'"><b>第 '+(i+1)+' 堂　'+contents(subject,n)[i][0]+'</b><span>'+
        (s.earned?'✓ 完成':s.started?'已過 '+s.step+' / 4 關':'未開始')+(s.review?' · 待複習':'')+'</span></a>').join('')+'</details>';
  }
  if(typeof document!=='undefined')document.addEventListener('click',event=>{
    const tab=event.target.closest('[data-school-year]');
    if(tab){
      const box=tab.closest('.yearLibrary'),subject=box.dataset.subject,n=Number(tab.dataset.schoolYear);
      const rows=subject==='math'?summerFirstRows(readSummer(getLocal('summers')),n):firstRows(n);
      box.querySelectorAll('[data-school-year]').forEach(b=>b.setAttribute('aria-pressed',b===tab));
      box.querySelector('.openBook').innerHTML=shelf(subject,rows,0,n);
      const bar=box.previousElementSibling;
      if(bar?.classList.contains('schoolLinks'))bar.outerHTML=classroom(subject,n);
      return;
    }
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
  return {grades,contents,library,journey,resume,books,url,image,next,count,shelf,report,classroom};
})();
