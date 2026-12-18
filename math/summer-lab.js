'use strict';
const seaLab=(()=>{
  const svg=paths=>'<svg aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="#153759" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+paths+'</svg>';
  const star=svg('<path fill="#ffdd60" d="M22 5q2-4 4 0l5 11 12 1q5 1 1 5l-9 8 2 12q1 5-3 2l-10-6-11 6q-4 3-3-2l2-12-9-8q-4-4 1-5l12-1Z"/><path d="M17 23v3m14-3v3m-10 2q3 4 6 0"/>');
  const jelly=svg('<path d="M11 26q8 5 2 11t1 7m10-17q6 4 0 9t0 8m12-18q-5 5 0 10t-1 8" stroke="#3867b3" stroke-width="3"/><path d="M4 25C5-3 43-3 44 25q-4 8-10 3-6 7-11 0-5 7-10 0-6 5-9-3Z" fill="#f8a9d7"/><path d="M15 18v3m17-3v3m-11 1q3 4 6 0"/><path d="M11 15q3-5 7-6" stroke="#fff"/>');
  const shell=svg('<path fill="currentColor" d="M15 39C10 34-4 22 6 15Q5 6 16 8q8-9 16 0 11-2 10 7 10 7-9 24l-1 5H16Z"/><path d="M6 15l13 20M16 8l6 25M32 8l-6 25m16-18L29 35M15 39h18" stroke="#734d78" stroke-width="1.6"/>');
  const light=svg('<path d="M16 4h16v7H16Z"/><path d="M21 34v9m6-9v9"/><rect x="9" y="10" width="30" height="26" rx="11" fill="currentColor"/><path d="M16 17q3-4 8-3" stroke="#fff" stroke-width="3"/>');
  const control=(key,label,inside,option='')=>'<button type="button" data-tool="'+key+'" aria-label="'+label+'" '+option+'>'+inside+'</button>';
  const disabled=b=>b?'disabled':'';
  function counter(i,v,label,full){
    return '<div class="seaCounter">'+control('minus-'+i,'減少'+label,'−',disabled(!v))+'<b>'+v+'</b>'+control('plus-'+i,'增加'+label,'+',disabled(full))+'</div>';
  }
  function initial(q){
    if(q.kind==='model')return q.start||0;
    switch(q.kind){
      case 'teams':return Array(6).fill(false);
      case 'lamps':case 'matchShell':case 'school':
      case 'stars':return Array.from({length:10},(_,i)=>i<q.start);
      case 'shells':return [0,0,0];
      case 'raft':case 'mix':case 'time':return [0,0];
      default:return null;
    }
  }
  function draw(q,v,r){
    if(q.kind==='model')return Instruments.draw(q,v);
    const sum=Array.isArray(v)?v.reduce((a,b)=>a+Number(b),0):0;
    const total=q.kind==='time'?12:q.total;
    switch(q.kind){
      case 'compare':return '<div class="shellRows">'+q.counts.map((n,i)=>control('pick-'+i,(i?'金黃':'粉紅')+'那排，共 '+n+' 個','<b>'+(i?'金黃':'粉紅')+'</b><span>'+shell.repeat(n)+'</span>','aria-pressed="'+(v===i)+'"')).join('')+'</div>';
      case 'lamps':case 'matchShell':case 'school':{
        const group=q.kind==='school',pair=q.kind==='matchShell';
        const fixed=group?'<div class="oneTen">'+jelly.repeat(10)+'</div>':pair?'<div class="pinkLine">'+shell.repeat(q.answer)+'</div>':'';
        const unit=pair?shell:group?jelly:star;
        const row=v.map((on,i)=>control('toggle-'+i,'第 '+(i+1)+' 格',unit,'aria-pressed="'+on+'" '+disabled(i<q.start))).join('');
        return '<div class="tidalFrame">'+fixed+'<div class="seaTiles '+q.kind+'">'+row+'</div></div><p class="seaSum" aria-live="polite">'+
          (group?'一隊 10 隻，另有 '+sum+' 隻':pair?'粉紅 '+q.answer+' 個　·　金黃 '+sum+' 個':'金燈 '+q.start+' 盞　·　藍燈 '+(sum-q.start)+' 盞')+'</p>';
      }
      case 'stars':case 'teams':{
        const group=q.kind==='teams';
        const buttons=v.map((on,i)=>control('toggle-'+i,'第 '+(i+1)+(group?' 隊':' 格'),group?jelly.repeat(q.k):star,'aria-pressed="'+on+'"')).join('');
        return '<div class="seaTiles '+q.kind+'">'+buttons+'</div><p class="seaSum" aria-live="polite">'+(group?'已點亮 '+sum+' 隊　·　每隊 '+q.k+' 隻':'現在有 '+sum+' 顆星星')+'</p>';
      }
      case 'shells':return '<div class="seaBaskets '+(r?'blueShell':'')+'">'+v.map((n,i)=>'<div><b>第 '+(i+1)+' 家</b><div class="shellPile">'+shell.repeat(n)+'</div>'+counter(i,n,'第 '+(i+1)+' 家的貝殼',sum>=total)+'</div>').join('')+'</div>'+control('round','每家各分一個','分一輪 · 每家 1 個',disabled(total-sum<3))+'<p class="seaSum" aria-live="polite">還有 '+(total-sum)+' 個貝殼沒分</p>';
      case 'raft':return '<div class="seaGrid">'+Array.from({length:35},(_,i)=>{
        const x=i%7+1,y=Math.floor(i/7)+1;
        return control('cell-'+i,'第 '+y+' 排第 '+x+' 格',i===0?'起點':'','aria-pressed="'+(x<=v[0]&&y<=v[1])+'"');
      }).join('')+'</div><p class="seaSum" aria-live="polite">橫向 '+v[0]+' 公尺　×　直向 '+v[1]+' 公尺</p>';
      case 'time':case 'mix':{
        const time=q.kind==='time',names=time?[q.name,'鯨歌']:['金燈','藍燈'];
        const visual=time?'<div class="seaBar">'+Array.from({length:12},(_,i)=>'<i class="'+(i<v[0]?'sun':i<sum?'wave':'')+'">'+(i<v[0]?'●':i<sum?'♪':'')+'</i>').join('')+'</div>':
          '<div class="lampRope">'+(!sum?'<b>調整下方數量，把燈掛上來</b>':'')+'<span class="sun">'+light.repeat(v[0])+'</span><span class="wave">'+light.repeat(v[1])+'</span></div>';
        return visual+'<div class="seaPair">'+names.map((label,i)=>'<div><b>'+(i?'♪ ':'● ')+label+'</b>'+counter(i,v[i],label,time?sum===12:v[i]===28)+'</div>').join('')+'</div>'+(!time?control('round','增加一組燈','加一組 · '+q.pair[0]+' 金 ＋ '+q.pair[1]+' 藍',disabled(v.some((value,i)=>value+q.pair[i]>28))):'')+'<p class="seaSum" aria-live="polite">'+(time?'共 '+sum+' 格　·　還有 '+(12-sum)+' 格':'共 '+sum+' 盞'+(v[0]&&v[1]?'　·　金燈：藍燈 ＝ '+v.join('：'):''))+'</p>';
      }
      case 'pick':return '<div class="seaChoices">'+q.opts.map((label,i)=>'<button type="button" data-tool="pick-'+i+'" aria-pressed="'+(v===i)+'"><b>'+('ABC'[i])+'</b>'+label+'</button>').join('')+'</div>';
      case 'number':return '<label class="seaNumber"><input type="text" autocomplete="off" inputmode="decimal" maxlength="10" id="seaNum" placeholder="？" aria-label="填入答案，單位'+q.unit+'"><b>'+q.unit+'</b></label>';
    }
  }
  function change(q,v,key){
    const [op,index]=key.split('-'),i=Number(index);
    if(op==='shift')return Instruments.change(q,v,index);
    if(op==='pick')return i;
    if(op==='cell')return [i%7+1,Math.floor(i/7)+1];
    const out=v.slice();
    if(op==='round'){
      const next=out.map((value,i)=>value+(q.pair?.[i]??1));
      if(q.kind==='shells'&&next.reduce((a,b)=>a+b,0)>q.total)return out;
      return next.some(x=>x>28)?out:next;
    }
    if(op==='toggle'&&(q.kind==='stars'||q.kind==='teams'||i>=q.start))out[i]=!out[i];
    if(op==='minus')out[i]=Math.max(0,out[i]-1);
    if(op==='plus'&&out[i]<28&&out.reduce((a,b)=>a+b,0)<(q.total??(q.kind==='time'?12:56)))out[i]++;
    return out;
  }
  function feedback(q,v){
    if(q.kind==='school'||q.kind==='matchShell'){
      const count=v.filter(Boolean).length+(q.kind==='school'?10:0);
      if(q.kind==='matchShell'&&count===q.answer)return '數量正確！把金黃貝殼移到粉紅貝殼正下方，讓它們一個對一個。';
      return (count<q.answer?'還不夠，再補一點。':'多了一點，點亮著的格子可以拿掉。')+q.hint;
    }
    if(q.kind==='stars'||q.kind==='teams'){
      const count=v.filter(Boolean).length;
      return '現在有 '+count+(q.kind==='stars'?' 顆，':' 隊，')+(count<q.answer?'還差一點，再多放一些。':'太多了，試著拿掉一些。');
    }
    if(q.kind==='raft')return (q.answer[0]===v[0]?'橫向對了，請再看看排數。':'先數橫向的格子。')+q.hint;
    if(q.kind==='shells'&&new Set(v).size>1)return '三家的數量還不一樣。從較多的籃子拿一個給較少的試試看。';
    if(q.kind==='mix'&&q.answer[0]+q.answer[1]===v[0]+v[1])return '總數對了，配色還要調整。'+q.hint;
    if(q.kind==='time'&&v[0]===q.answer[0])return '第一段對了。十二格裡的四分之一，應該是幾格？';
    return q.hint;
  }
  return {initial,draw,change,feedback};
})();
