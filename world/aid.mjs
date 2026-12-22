import {team,profile} from './partners.mjs?v=58';
import {cameo} from './seascape.mjs?v=55';

const dictionary=[
  ['數字','zero 零','one 一','two 二','three 三','four 四','five 五','six 六','seven 七','eight 八','nine 九','ten 十'],
  ['方向','up 上','down 下','left 左','right 右','north 北','south 南','east 東','west 西'],
  ['顏色','red 紅','yellow 黃','blue 藍','green 綠','white 白','black 黑','pink 粉紅','orange 橘'],
  ['運算','plus 加','minus 減','times 乘','divided by 除以','total 總數','more 更多','less 更少','equal 相等']
];
function element(host,tag,text){
  const el=document.createElement(tag);
  if(text!=null)el.textContent=text;
  host.append(el);
  return el;
}
function button(host,label,fn){
  const b=element(host,'button',label);
  b.type='button';
  b.onclick=()=>fn(b);
  return b;
}
function chunks(line){
  return line.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*|\d+(?:[.:/]\d+)*|[\u3400-\u9fff]{1,4}|[^\s]/gu)||[line];
}
function draw(host){
  const canvas=element(host,'canvas');
  canvas.width=720;canvas.height=272;
  canvas.setAttribute('aria-label','手指或滑鼠畫圖區');
  const ctx=canvas.getContext('2d');
  ctx.lineWidth=5;ctx.lineCap='round';ctx.strokeStyle='#315390';
  const point=e=>{
    const r=canvas.getBoundingClientRect();
    return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height];
  };
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    ctx.beginPath();ctx.moveTo(...point(e));ctx.lineTo(...point(e));ctx.stroke();
  };
  canvas.onpointermove=e=>{
    if(canvas.hasPointerCapture(e.pointerId)){ctx.lineTo(...point(e));ctx.stroke()}
  };
  button(host,'清空畫板',()=>ctx.clearRect(0,0,canvas.width,canvas.height));
}
function abacus(host){
  let count=0;
  const total=element(host,'output');
  const keys=[-10,-1,1,10].map(step=>button(host,(step>0?'+':'')+step,()=>{count+=step;show()}));
  function show(){
    total.textContent=`${count} 個 ＝ ${Math.floor(count/10)} 袋 ＋ ${count%10} 個　`+'🥖'.repeat(count%10);
    keys.forEach((b,i)=>{b.disabled=count+[-10,-1,1,10][i]<0||count+[-10,-1,1,10][i]>999});
  }
  button(host,'歸零',()=>{count=0;show()});
  show();
}
function play(host,id,line,context){
  const words=chunks(line),tip=text=>element(host,'span',text);
  const out=()=>element(host,'output');
  if(id===1){
    const {choices,correct}=context;
    if(choices?.length>=3&&choices[correct]&&choices.every(b=>!b.disabled)){
      const i=(correct+1+Math.floor(Math.random()*(choices.length-1)))%choices.length;
      choices[i].disabled=true;
      choices[i].classList.add('echoMiss');
      context.onHelp?.();
      tip('回聲排除了一個選項！再比比看剩下的線索。');
    }else{
      tip('先讀一小段，再用自己的話說一遍。');
      let k=0;
      const part=out(),next=()=>{part.textContent=words.slice(k,k+3).join(' ');k=k+3>=words.length?0:k+3};
      next();button(host,'下一段 ↻',next);
    }
  }else if(id===2){
    out().textContent=words.join('  ');
    if(window.speechSynthesis&&window.SpeechSynthesisUtterance){
      button(host,'▶ 慢慢讀',()=>{
        speechSynthesis.cancel();
        for(const piece of line.match(/[A-Za-z][A-Za-z ’'-]*|[^a-zA-Z]+/g)||[]){
          const speech=new SpeechSynthesisUtterance(piece);
          speech.lang=/[a-z]/i.test(piece)?'en-US':'zh-TW';speech.rate=.68;
          speechSynthesis.speak(speech);
        }
      });
    }else tip('這台裝置無法朗讀，試著一格一格慢慢念。');
  }else if(id===3){
    tip('點字上色，重複點可以換色或擦掉。');
    for(const word of words)button(host,word,b=>{b.dataset.ink=((+b.dataset.ink||0)+1)%4});
  }else if(id===4){
    let k=0;
    const word=out(),notes=[523,659,784,880];
    word.textContent='♫ 一起拍手念念看';
    button(host,'♫ 下一拍',()=>{
      word.textContent=`${k+1} / ${words.length}　${words[k]}`;
      window.dispatchEvent(new CustomEvent('gimmy-note',{detail:{hz:notes[k%4],beat:240}}));
      k=(k+1)%words.length;
    });
  }else if(id===5){
    const steps=/[0-9]/.test(line)?['找數字和單位','說出要求什麼','估一估答案']:['先讀一遍','找出關鍵字','用自己的話說'];
    const report=out();
    const cards=steps.map(s=>button(host,'🌱 '+s,b=>{
      b.disabled=true;b.textContent='🌸 '+s;
      report.textContent=cards.every(c=>c.disabled)?'開花了！換你試試看。':'還有 '+cards.filter(c=>!c.disabled).length+' 步';
    }));
  }else if(id===6)draw(host);
  else if(id===7)abacus(host);
  else if(id===8){
    const timer=out();
    timer.textContent='先呼吸兩次，想好了再作答。';
    button(host,'開始 8 秒',b=>{
      b.disabled=true;
      let left=8;
      const tick=()=>{
        if(!timer.isConnected||host.hidden)return;
        timer.textContent=left?((left-1)%4>=2?'吸氣':'吐氣')+' · '+left:'準備好了！再讀一次題目。';
        if(left){left--;setTimeout(tick,1000)}else b.disabled=false;
      };
      tick();
    });
  }else if(id===9){
    const note=element(host,'textarea');
    note.placeholder='寫下剛學到的字或算式，留在這一題就好。';
    note.setAttribute('aria-label','暫存練習紙');note.maxLength=160;
    button(host,'摺起來',b=>{note.hidden=!note.hidden;b.textContent=note.hidden?'打開核對':'摺起來'});
  }else if(id===10){
    const tokens=line.match(/[a-zA-Z]+|\d+(?:[.:/]\d+)*|公里|公尺|公分|公斤|元|公升|個|本|分鐘|小時|[＋－+−×÷=-]/g)||words;
    const focus=tokens.filter(token=>!/^(a|an|the|I|am|is|are|it|and|of|to|in|on)$/i.test(token));
    const clues=[...new Set(focus.length?focus:tokens)];
    const list=out();let index=0;
    list.textContent='點亮燈籠，想想每條線索代表什麼。';
    button(host,'點亮線索',b=>{
      index++;
      list.textContent=clues.slice(0,index).map(c=>'✦ '+c).join('　');
      b.disabled=index===clues.length;
    });
  }else if(id===11){
    const card=out();
    const show=row=>{card.textContent=row.slice(1).join('　')};
    for(const row of dictionary)button(host,row[0],()=>show(row));
    show(dictionary.find(row=>row.slice(1).some(pair=>line.toLowerCase().split(/[^a-z]+/).includes(pair.split(' ')[0])))||dictionary[0]);
  }
}
export function mountAid(host,context){
  const who=context.preview||profile(context.log);
  if(!who||!host)return;
  host.classList.add('mateAid');
  const bar=element(host,'div');
  bar.className='mateBar';
  bar.innerHTML=cameo(who.art);
  element(bar,'strong',context.preview?'試用技能':who.name+' Lv.'+who.level);
  const tools=element(host,'div');
  tools.className='mateTools';tools.hidden=true;
  let selected;
  for(const id of [who.n,...(who.level>=3?[who.bonus]:[])]){
    const b=button(bar,team[id].skill,btn=>{
      const hide=btn===selected&&!tools.hidden;
      selected?.setAttribute('aria-expanded','false');
      selected=btn;btn.setAttribute('aria-expanded',String(!hide));
      tools.hidden=hide;tools.replaceChildren();
      if(hide)return;
      const line=(typeof context.line==='function'?context.line():context.line)||'找出題目中的線索';
      play(tools,id,line.trim().slice(0,280),context);
    });
    b.setAttribute('aria-expanded','false');
  }
}
