'use strict';
const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const num=n=>String(n).replace('-','−');
const coord=([x,y])=>'('+num(x)+', '+num(y)+')';
const toolButton=(v,html,pressed,desc='',cls='')=>'<button type="button" data-set="'+v+'" class="'+cls+'" aria-pressed="'+pressed+'"'+(desc?' aria-label="'+desc+'"':'')+'>'+html+'</button>';
const meter=(min,max,n,label)=>'<div class="meter"><button type="button" data-delta="-1" aria-label="減少一格" '+(n<=min?'disabled':'')+'>−</button><output>'+label+'</output><button type="button" data-delta="1" aria-label="增加一格" '+(n>=max?'disabled':'')+'>＋</button></div>';
function initialValue(q){
  switch(q.type){
    case 'parts':return [];
    case 'line':return q.settings[0];
    case 'balance':return 0;
    default:return null;
  }
}
function labMarkup(q,v){
  if(q.type==='choice'){
    return '<div class="answers">'+q.opts.map(([label],i)=>toolButton(i,'<i>'+'ABC'[i]+'</i><span>'+label+'</span>',v===i,'','answer')).join('')+'</div>';
  }
  if(q.type==='number'){
    const frac=typeof q.answer==='string';
    return '<div class="amount"><label for="number">你的答案</label><input id="number" maxlength="22" inputmode="'+(frac?'text':'decimal')+'" autocomplete="off" placeholder="'+(frac?'分數或小數':'請輸入數字')+'"><b>'+q.unit+'</b></div>'+
      '<div class="keyRow"><button type="button" data-key="sign">± 正負號</button><button type="button" data-key="slash">／ 分數線</button><button type="button" data-key="clear">清除</button></div>';
  }
  const [a,b,c]=q.settings;
  if(q.type==='line'){
    return '<div class="sea"><div class="seaTop"><span>海面下</span><span>海面上</span></div><div class="track">'+
      '<div class="buoy" style="left:'+((v+8)/16*100)+'%">'+(b==='升降梯'?'<svg viewBox="0 0 58 44"><rect x="12" y="4" width="34" height="36" fill="#ffa945" rx="5"/><path d="M17 12h24v16H17Z" fill="#bcf5ff"/><path d="M29 12v16M13 34h33"/></svg>':'<svg viewBox="0 0 58 44"><path d="M28 17V7h8" fill="none" stroke-width="4"/><path d="m14 25-10-7v19l10-6Z" fill="#fa724d"/><rect x="10" y="15" width="44" height="24" rx="12" fill="#ffbf39"/><circle cx="41" cy="26" r="7" fill="#b0faff"/><path d="M16 24h11m-11 6h8"/></svg>')+'</div>'+
      series(17,i=>'<button type="button" data-set="'+(i-8)+'" aria-label="'+num(i-8)+' 公尺" class="'+(i===8?'zero ':'')+(i-8===a?'origin':'')+'" aria-pressed="'+(v===i-8)+'"><span>'+num(i-8)+'</span></button>')+
      '</div><div class="seaTop"><span>← 下潛</span><span>上升 →</span></div></div>'+
      meter(-8,8,v,b+'位置　'+num(v)+' 公尺')+'<small>起點在 '+num(a)+' 公尺。點數字或用 ＋、− 移動。</small>';
  }
  if(q.type==='signal'){
    return '<div class="pulses">'+[a,b].map((period,j)=>'<div><b>'+('甲乙'[j])+' · 每 '+period+' 秒</b><div class="tickRow">'+series(12,k=>'<i data-tick="'+(k+1)+'" class="'+((k+1)%period===0?'on':'')+'">'+(k+1)+'</i>')+'</div></div>').join('')+
      '<div class="seq">'+series(24,k=>toolButton(k+1,k+1,k+1===v,(k+1)+' 秒'))+'</div></div><small>亮點表示有響。選一個秒數，看看兩座聲納的反應。</small><button class="soundTest" data-action="ping" type="button">'+ico('speaker')+' 試聽前 12 秒 · 4 倍速</button><output>'+(v===null?'尚未選擇':v+' 秒　甲'+(v%a?'無聲':'響起')+' · 乙'+(v%b?'無聲':'響起'))+'</output>';
  }
  if(q.type==='rope'){
    return '<div class="ropes">'+[a,b].map(len=>'<b>'+len+' 公尺</b><div class="cord" style="width:'+len/b*100+'%">'+series(len,i=>'<i class="'+(v&&i>=len-len%v?'rem ':'')+(v&&i%v===v-1?'cut':'')+'"></i>')+'</div>').join('')+
      '<div class="seq">'+series(18,i=>toolButton(i+1,i+1,i+1===v,'每段 '+(i+1)+' 公尺'))+'</div></div><small>試選每段的公尺數。白線是切口，橘色表示餘料。</small><output>'+(v===null?'請選每段長度':'每段 '+v+' 公尺，分別剩 '+a%v+' 和 '+b%v+' 公尺')+'</output>';
  }
  if(q.type==='parts'){
    return '<div class="cells '+(b?'fabric':'')+'" style="--cols:'+(a===8?4:a===12?6:5)+'">'+series(a,i=>toolButton(i,'',v.includes(i),'第 '+(i+1)+' 格'))+'</div>'+
      '<output>'+(b?'藍布 '+v.length+' 塊　金布 '+(a-v.length)+' 塊':'已塗 '+v.length+' / '+a+' 格')+'</output><small>逐格點選，再點一下可以取消。</small>';
  }
  if(q.type==='plane'){
    const dot=q.settings.length>0;
    return '<div class="coordBox"><span class="yName">y ↑</span><div class="plot">'+series(81,k=>{
      const x=k%9-4,y=4-Math.floor(k/9);
      const mark=dot&&x===a&&y===b;
      return toolButton(k,mark?'★':'<i></i>',v?.[0]===x&&v?.[1]===y,coord([x,y]),mark?'goldDot':'');
    })+'</div><div class="xAxis">'+series(9,i=>'<span>'+num(i-4)+'</span>')+'</div><div class="yAxis">'+series(9,i=>'<span>'+num(4-i)+'</span>')+'</div><span class="xName">x →</span></div>'+
      '<output>'+(v?coord(v):'請在交點上點一下')+'</output>';
  }
  if(q.type==='balance'){
    return '<div class="balance"><div class="pans"><div>'+series(a,()=>'<i>x</i>')+(b>v?'<strong>＋ '+(b-v)+'</strong>':'')+'</div><b>＝</b><div><strong>'+(c-v)+'</strong></div></div><div class="beam"></div><div class="pivot"></div></div>'+
      '<output>'+a+'x'+(b-v?' ＋ '+(b-v):'')+' ＝ '+(c-v)+'</output>'+
      meter(0,b,v,'兩邊各扣掉 '+v)+'<small>按 ＋ 同時取下，按 − 同時放回。</small>';
  }
}
function labResponse(q,v){
  if(q.type==='choice')return q.opts[v][1];
  if(q.type==='line')return '目前在 '+num(v)+' 公尺，從起點'+(v===q.settings[0]?'還沒有移動。':(v<q.settings[0]?'下降':'上升')+Math.abs(v-q.settings[0])+' 公尺。')+'再看看移動方向和格數。';
  if(q.type==='parts')return '目前塗了 '+v+' 格。'+q.tip;
  if(q.type==='plane')return (v[0]===q.answer[0]?'橫向位置對了，檢查 y 的高度。':v[1]===q.answer[1]?'高度對了，檢查 x 的左右方向。':'先找出 x 在哪一欄，再看 y 在哪一列。');
  if(q.type==='signal')return v%q.settings[0]||v%q.settings[1]?'這一秒沒有同時響，兩邊都要剛好走完完整週期。':'兩邊都有響！還有更早的時刻嗎？';
  if(q.type==='rope')return q.settings.some(n=>n%v)?'橘色表示還有剩下的繩子。試試能整除兩條繩長的數。':'兩條都能剛好切完！看看有沒有更長的切法。';
  if(q.type==='balance')return '左邊還有 '+(q.answer-v)+' 的固定量，用 ＋ 繼續取下。';
  return q.tip;
}
