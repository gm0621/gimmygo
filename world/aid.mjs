import {portrait} from './guard-art.mjs?v=68';
import {cosmicSpell} from './cosmos.mjs?v=68';
import {castWish,castStarPair,castCosmic} from './wish-skill.mjs?v=68';
import {wishSpell} from './wishkeepers.mjs?v=68';
import {guardSkill} from './guard-skills.mjs?v=68';
import {pactName} from './guardians.mjs?v=68';
import {team,crew,pairKey,profile,bond,spirit,resonance,travelling,wishCrew,starBond,cosmicCrew} from './partners.mjs?v=68';
import {duets} from './duets.mjs?v=68';
import {cameo} from './seascape.mjs?v=55';

const dictionary=[
  ['數字','zero 零','one 一','two 二','three 三','four 四','five 五','six 六','seven 七','eight 八','nine 九','ten 十','eleven 十一','twelve 十二'],
  ['符文','bell 鈴鐺','moon 月亮','leaf 葉子','star 星星','heart 愛心','key 鑰匙','sun 太陽','fish 魚','cloud 雲','apple 蘋果','flower 花'],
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
function abacus(host,count=0,send){
  const total=element(host,'output');
  const keys=[-10,-1,1,10].map(step=>button(host,(step>0?'+':'')+step,()=>{count+=step;show()}));
  function show(){
    total.textContent=`${count} 個 ＝ ${Math.floor(count/10)} 袋 ＋ ${count%10} 個　`+'🥖'.repeat(count%10);
    keys.forEach((b,i)=>{b.disabled=count+[-10,-1,1,10][i]<0||count+[-10,-1,1,10][i]>999});
  }
  button(host,'歸零',()=>{count=0;show()});
  if(send)button(host,'送出數量',()=>send(String(count)));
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
// The first partner turns the live question into cue cards. Its output feeds
// the second tool, so changing a cue changes the linked exercise too.
const methods=['','分段讀題','挑字慢讀','上色標記','逐拍拍手','分三步想','畫圖找線索','數麵包','限時回想','摺起線索','找出關鍵字','中英對照'];
export const relay=tale=>tale.ids.map(id=>methods[id]).join(' ＋ ');
// Each direction keeps its own working area. Pinned clues live only for
// the current question and are never part of a child's activity log.
export function fuse(host,tale,line,level=1){
  host.classList.add('mateAid','fusion');
  let direction=0,swap;
  const controls=element(host,'div');
  controls.className='mateTools relayPowers';
  const panels=[],last=[],notes=[],senders=[];
  const activate=()=>{
    if(!panels[direction]){
      const panel=element(host,'div');
      panels[direction]=panel;
      const ids=direction?[...tale.ids].reverse():tale.ids;
      const index=direction;
      senders[index]=transfer(panel,{...tale,ids},line,text=>{last[index]=text});
    }
    panels.forEach((panel,i)=>panel.hidden=i!==direction);
    swap?.setAttribute('aria-pressed',String(!!direction));
  };
  if(level>=2){
    swap=button(controls,'⇄ 交換領隊',()=>{
      direction=1-direction;activate();
    });
    swap.className='swapLead';swap.setAttribute('aria-pressed','false');
  }
  if(level>=3){
    const book=element(host,'div');book.className='duoMemo';book.hidden=true;
    const msg=element(book,'output');msg.setAttribute('aria-live','polite');
    const slots=element(book,'div');slots.className='mateTools';
    const repaint=()=>{
      slots.replaceChildren();
      msg.textContent='雙星筆記 · 點卡片遮住線索，再點一次揭開。';
      for(const {text,from} of notes){
        const row=level>=4?element(slots,'div'):slots;
        if(level>=4)row.className='memoLine';
        let pass;
        const card=button(row,text,b=>{
          const hide=b.getAttribute('aria-pressed')!=='true';
          b.setAttribute('aria-pressed',String(hide));b.textContent=hide?'✦ 回想一下':text;
          if(pass)pass.disabled=hide;
        });
        card.setAttribute('aria-pressed','false');
        if(level>=4){
          const name=team[tale.ids[from]].name;
          pass=button(row,'傳給'+name,()=>{
            // The original sender now gets to use their tool on the same clue.
            direction=1-from;activate();
            senders[direction](text);
            msg.textContent=name+' 接棒了！往下看看同一條線索能怎麼用。';
            panels[direction].querySelector('.relayTarget').scrollIntoView({block:'nearest'});
          });
        }
      }
      if(notes.length)button(slots,'清空',()=>{notes.length=0;book.hidden=true;repaint()});
    };
    button(controls,'★ 留住線索',()=>{
      const cue=last[direction];
      book.hidden=false;
      if(!cue){msg.textContent='先選一條線索，再把它留在筆記裡。';return}
      if(!notes.some(item=>item.text===cue)){
        notes.push({text:cue,from:direction});
        if(notes.length>2)notes.shift();
      }
      repaint();
    }).className='pinClue';
  }
  activate();
  // Dungeon cards and the open-ended notebook use the same two receiving tools.
  return {pass(from,text){
    if(level<4||![0,1].includes(from)||!text)return;
    direction=from;activate();senders[direction](text);
    return last[direction];
  }};
}
function transfer(host,tale,line,remember){
  const [a,b]=tale.ids,keeper=tale.guard;
  const tokens=chunks(line).filter(s=>/[\p{L}\p{N}]/u.test(s));
  const bits=line.split(/[，,。！？、!?；;]|\.(?=\s|$)/).map(s=>s.trim()).filter(Boolean);
  const quotation=line.match(/「([^」]+)」/u)?.[1];
  const parts=quotation?[quotation,...tokens.filter(word=>quotation.includes(word))]:bits.length>1?bits:tokens;
  const clues=tokens.filter(s=>/[0-9a-z]/i.test(s));
  const list=[1,5,6,8,9].includes(a)?parts:a===10&&clues.length?clues:tokens;
  if(!list.length)list.push(line);
  const ribbon=element(host,'div');
  ribbon.className='relayTitle';
  const duo=keeper?methods[a]+' ＋ '+keeper.skill:relay(tale);
  ribbon.innerHTML=cameo(team[a].art)+'<strong>'+tale.skill+'<small>'+duo+'</small></strong>'+portrait(keeper||team[b]);
  const top=element(host,'div');top.className='mateTools relaySource';
  const second=element(host,'div');second.className='mateTools relayTarget';
  const cue=element(second,'output');cue.setAttribute('aria-live','polite');
  const linked=element(second,'div');linked.className='mateTools';
  const garden=new Set();
  let k=0;
  function send(text){
    remember(text);
    cue.textContent=(keeper||team[b]).name+' 接到「'+text+'」';
    if(keeper){
      linked.replaceChildren();
      guardSkill(linked,keeper,text,{name:team[a].name,play:(back,value)=>play(back,a,value,{})});
      return;
    }
    if(b===6&&linked.childElementCount)return; // Preserve the drawing between clues.
    if(b===9&&linked.childElementCount){
      const note=linked.querySelector('textarea');
      note.value=(note.value+' '+text).trim().slice(0,160);
      return;
    }
    linked.replaceChildren();
    if(b===5){
      const report=element(linked,'output');
      const update=()=>report.textContent=garden.size?'花圃　'+[...garden].map(word=>'✿ '+word).join('　'):'把關鍵字種進花圃，再用它們說一遍題目。';
      button(linked,'種下這條線索',()=>{garden.add(text);update()});
      button(linked,'重新種',()=>{garden.clear();update()});update();
    }else if(b===7){
      const digits=text.match(/\d{1,3}/)?.[0];
      abacus(linked,digits?Number(digits):tokens.filter(word=>word===text).length);
    }else{
      play(linked,b,text,{});
      if(b===9)linked.querySelector('textarea').value=text;
    }
  }
  if(keeper)button(top,'傳送整題',()=>send(line));
  if(a===6)draw(top);
  if(a===7)abacus(top,0,send);
  const instructions=['','點一句傳送回聲','點字慢讀並傳送','點字上色並傳送','點下一拍傳送','點一個步驟試試','畫完再選一句','按「送出數量」或選字','看 5 秒，再憑記憶說一次','翻開紙條傳送','點亮一條線索','點選中英卡，把單字傳給搭檔'];
  element(top,'span',instructions[a]);
  if(a===11){
    const cards=dictionary.flatMap(row=>row.slice(1));
    const found=cards.filter(item=>tokens.some(word=>word.toLowerCase()===item.split(' ')[0]||word.includes(item.split(' ').at(-1))));
    const options=found.length?found:list.slice(0,12);
    for(const item of options)button(top,item,()=>send(item));
    list[0]=options[0];
  }else if(a===4){
    button(top,'♫ 下一拍',()=>{
      const notes=[523,659,784,880];
      window.dispatchEvent(new CustomEvent('gimmy-note',{detail:{hz:notes[k%4],beat:260}}));
      send(list[k++%list.length]);
    });
  }else if(a===5){
    ['讀題','找線索','說想法'].forEach((s,i)=>button(top,'🌱 '+s,btn=>{
      btn.textContent='🌸 '+s;send([line,clues.join(' ')||parts[0],parts.at(-1)][i]);
    }));
  }else{
    list.slice(0,24).forEach((word,i)=>{
      const tile=button(top,a===9?'紙條 '+(i+1):word,btn=>{
        if(a===2&&window.speechSynthesis&&window.SpeechSynthesisUtterance){
          speechSynthesis.cancel();
          const v=new SpeechSynthesisUtterance(word);v.lang=/[a-z]/i.test(word)?'en-US':'zh-TW';v.rate=.65;
          speechSynthesis.speak(v);
        }
        if(a===3)btn.dataset.ink=((+btn.dataset.ink||0)+1)%4;
        if(a===9)btn.textContent=btn.textContent===word?'紙條 '+(i+1):word;
        if(a===10)btn.dataset.ink=1;
        send(word);
      });
      if(a===8){
        tile.onclick=()=>{
          tile.disabled=true;tile.textContent=word;send(word);
          setTimeout(()=>{tile.disabled=false;tile.textContent='再看一次';if(cue.textContent.includes('「'+word+'」'))cue.textContent='想想看，剛才是什麼？'},5000);
        };
        tile.textContent='看線索 '+(i+1);
      }
    });
  }
  if(keeper)send(line);
  else if([8,9].includes(a))cue.textContent=team[b].name+' 等你送來線索！';
  else{
    const word=b===11&&list.find(s=>dictionary.some(row=>row.slice(1).some(pair=>s.toLowerCase().split(/[^a-z]+/).includes(pair.split(' ')[0]))));
    send(a===7?'0':word||list[0]);
  }
  return send;
}
export function castPact(host,guard,ally,line){
  if(!ally){guardSkill(host,guard,line);return}
  host.classList.add('mateAid','fusion','pactRelay');
  transfer(host,{ids:[ally,0],guard,skill:pactName(ally,guard.id)},line,()=>{});
}
// Both guardians act on this prompt only. Transfer the child's latest result,
// or the original clue if no tool has been used yet.
export function castTwins(host,members,level,line){
  const wrap=element(host,'div');wrap.className='twinRelay';
  const bar=element(wrap,'div');bar.className='relayLeads';
  const cue=element(wrap,'div');cue.className='relayText';cue.setAttribute('aria-live','polite');
  const bench=element(wrap,'div');bench.className='mateTools';
  const seals=[];
  function send(i,text,received=false){
    bar.replaceChildren();bench.replaceChildren();
    cue.textContent=members[i].name+'接到「'+text+'」';
    members.forEach((member,n)=>{
      const b=button(bar,null,()=>{seals.length=0;send(n,line)});
      b.innerHTML=portrait(member)+'<span>'+member.skill+'</span>';
      b.setAttribute('aria-pressed',String(n===i));
      b.disabled=n===i||level===1&&n===1;
    });
    if(received||seals.length)button(bar,'重來',()=>{seals.length=0;send(0,line)});
    if(level===3&&seals[0]&&seals[1]){
      const clues=seals.map(s=>s.slice(0,80));
      button(bar,'✦ 雙星合成',()=>{
        bench.replaceChildren();
        cue.textContent='雙星合成！一起練習「'+[...new Set(clues)].join('」和「')+'」。';
        for(const g of members){
          // Keep arithmetic out of spelling drills, and include both numbers
          // when comparing, grouping or sorting the two clues.
          const words=clues.find(s=>/[a-z]/i.test(s)&&!/[÷＝＞＜]/.test(s));
          const woven=[...new Set(clues)].join(' ・ ');
          guardSkill(bench,g,[1,3,6,8].includes(g.id)&&words?words:woven);
        }
        bench.scrollIntoView({block:'nearest'});
      }).className='relayBurst';
    }
    if([2,4,5,7,9,10].includes(members[i].id)&&/^[a-z]+[!?.]?$/i.test(text)){
      const letters=text.match(/[a-z]/ig);
      if(!dictionary[0].some(s=>s.split(' ')[0]===letters.join('').toLowerCase()))
        cue.textContent+='。用這 '+letters.length+' 個字母的數量來練習。';
    }
    const next=members[1-i];
    const relay=level===1&&received?null:{
      relay:'傳給'+next.name+' ›',
      play:(_,result)=>{
        seals[i]=String(result).slice(0,200);
        send(1-i,seals[i],true);
        cue.scrollIntoView({block:'nearest'});
      }
    };
    guardSkill(bench,members[i],text,relay);
    element(bench,'small',level===1?(received?'接力成功！再試試另一個題目。':'操作技能後，把結果交給搭檔。'):
      level===2?'點頭像換領隊，也能將結果來回傳遞。':'來回傳一次，就能合成兩道線索，讓兩位同時施展技能。');
  }
  send(0,line);
}
export function mountAid(host,context){
  const guard=context.preview?null:spirit(context.log);
  const pair=guard&&resonance(context.log),twins=pair&&travelling(context.log);
  const stars=!context.preview&&(wishCrew(context.log)||cosmicCrew(context.log))?travelling(context.log):null;
  const who=context.preview||profile(context.log)||guard||stars?.[0];
  if(!who||!host)return;
  const ids=context.preview?[who.n]:crew(context.log),tale=duets.get(pairKey(ids));
  host.classList.add('mateAid');
  const bar=element(host,'div');
  bar.className='mateBar';
  const partners=twins||stars;
  bar.innerHTML=partners?partners.map(portrait).join(''):ids.map(n=>cameo(team[n].art)).join('')+(guard?portrait(guard):'');
  element(bar,'strong',context.preview?'試用技能':partners?partners.map(p=>p.name+' Lv.'+p.level).join(' ＋ '):guard&&ids.length?team[ids[0]].name+' ＋ '+guard.name:tale?ids.map(n=>team[n].name).join(' ＋ '):who.name+' Lv.'+who.level);
  const tools=element(host,'div');
  tools.className='mateTools';tools.hidden=true;
  let selected;
  function toggle(parent,label,action){
    const b=button(parent,label,btn=>{
      const hide=btn===selected&&!tools.hidden;
      selected?.setAttribute('aria-expanded','false');
      selected=btn;btn.setAttribute('aria-expanded',String(!hide));
      tools.hidden=hide;tools.replaceChildren();
      if(hide)return;
      const line=(typeof context.line==='function'?context.line():context.line)||'找出題目中的線索';
      const text=line.trim().slice(0,280);
      if((guard||stars)&&context.spoken&&(btn.classList.contains('keeperCast')||btn.classList.contains('pactCast'))){
        const phrase=context.spoken.textContent.trim().slice(0,280);
        const transcript=context.spoken.closest('details');
        if(phrase&&transcript&&!transcript.open){
          const reveal=button(tools,'用英文原句練習',()=>{
            transcript.open=true;
            tools.replaceChildren();
            action(phrase);
          });
          reveal.className='keeperPhrase';
          action(text);return;
        }
        if(phrase){action(phrase);return}
      }
      action(text);
    });
    b.setAttribute('aria-expanded','false');
    return b;
  }
  let shelf=bar;
  const skills=new Set(ids);
  for(const id of ids)if((context.preview||profile(context.log,id)).level>=3)skills.add(team[id].bonus);
  if(stars){
    const [star,ally]=stars;
    if(ally){
      const {choices,correct}=context;
      const assist=choices?.length>=3&&choices[correct]?(amount=1)=>{
        if(choices.some(b=>b.disabled||!b.isConnected))return false;
        const wrong=choices.filter((_,i)=>i!==correct);
        const count=Math.min(choices.length-2,amount);
        for(let j=0;j<count;j++){
          const [b]=wrong.splice(Math.floor(Math.random()*wrong.length),1);
          b.disabled=true;b.classList.add('echoMiss');
        }
        context.onHelp?.();return count;
      }:null;
      if(star.cosmic){
        toggle(bar,'✦ 星河合體 · '+cosmicSpell(star.cosmic,ally.wish)+' Lv.'+star.level,line=>
          castCosmic(tools,star,ally,line,{assist})).className='duoCast pactCast';
      }else if(ally.wish){
        const bond=starBond(context.log);
        toggle(bar,'✦ 雙星合體 · '+bond.skill+' Lv.'+bond.level,line=>
          castStarPair(tools,stars,bond.level,line,{assist})).className='duoCast pactCast';
      }else toggle(bar,'✦ 星願合體 · '+wishSpell(star.wish,ally.id),line=>
        castWish(tools,star,ally,line,{assist})).className='duoCast pactCast';
      const more=document.createElement('details');
      host.insertBefore(more,tools);
      more.className='soloTools';
      element(more,'summary','個人技能');
      shelf=element(more,'div');shelf.className='mateBar';
    }
    toggle(shelf,star.skill,line=>castWish(tools,star,null,line)).className='keeperCast';
    if(ally)toggle(shelf,ally.skill,line=>ally.wish?castWish(tools,ally,null,line):castPact(tools,ally,0,line)).className='keeperCast';
    return;
  }
  if(tale||twins||guard&&ids.length){
    if(twins){
      toggle(bar,'✦ 合體 · '+pair.skill+' Lv.'+pair.level,line=>
        castTwins(tools,twins,pair.level,line)).className='duoCast pactCast';
    }else if(guard){
      toggle(bar,'✦ 合體 · '+pactName(ids[0],guard.id)+' Lv.'+guard.level,line=>
        castPact(element(tools,'div'),guard,ids[0],line)).className='duoCast pactCast';
    }else{
      const level=bond(context.log,tale.key)?.level||1;
      toggle(bar,'✦ 合體 · '+tale.skill+' Lv.'+level,line=>fuse(element(tools,'div'),tale,line,level)).className='duoCast';
    }
    const more=document.createElement('details');
    host.insertBefore(more,tools);
    more.className='soloTools';
    element(more,'summary','個人技能');
    shelf=element(more,'div');shelf.className='mateBar';
  }
  for(const member of twins||(guard?[guard]:[]))toggle(shelf,member.skill,line=>castPact(tools,member,0,line)).className='keeperCast';
  for(const id of skills)toggle(shelf,team[id].skill,line=>play(tools,id,line,context));
}
