import {earn} from './partners.mjs?v=58';
import {mountAid} from './aid.mjs?v=58';
import {dailyGames,equal,sum,compass} from './play-plan.mjs?v=56';
import {taiwanDay} from '../school/retention.mjs?v=34';
const $=id=>document.getElementById(id);
const art={order:7,cargo:2,trail:1};
const instructions={order:'點水果放入籃子，點籃裡的水果取出來。',cargo:'點箱子裝船，再點船上的箱子就能卸貨。',trail:'照英文順序按箭頭，帶吉米果找到寶藏。'};
const kbd=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'];
const chime=()=>window.dispatchEvent(new Event('gimmy-chime'));

export function createArcade(update){
  const dialog=$('arcade'),screen=$('playArea'),tile=$('dailyPlay');
  let ledger,selection,day,grade,games,step,index,round,bag,solved,voice;
  const counts=()=>round.items.map((_,i)=>bag.filter(v=>v===i).length);
  let openAfterRefresh=false;
  function render(plan,log){
    if(dialog.open&&(day!==plan.day||grade!==plan.grade))dialog.close();
    ledger=log;day=plan.day;grade=plan.grade;
    games=dailyGames(day,grade);
    step=log.arcade[day]?.[grade]?.step||0;
    const paid=Post.playDone(log,day);
    const current=games[step%3],sprite=art[current.kind];
    $('gameTitle').textContent=current.title;
    $('gameHint').textContent=step===3?'已完成 · 再玩一次':(step?'接著玩第 '+(step+1)+' 關':'動手玩三關')+(paid?' · 今天已領獎':' · +'+Post.playBonus+' 果幣');
    $('gameArt').style.setProperty('--col',sprite%4);
    $('gameArt').style.setProperty('--row',Math.floor(sprite/4));
    tile.disabled=false;
    if(openAfterRefresh){
      openAfterRefresh=false;
      if(!document.querySelector('dialog[open]'))open();
    }
  }
  function open(){
    if(dialog.open)return;
    if(!games||day!==taiwanDay(Date.now())){
      openAfterRefresh=true;
      window.dispatchEvent(new Event('gimmy-restored'));
      return;
    }
    index=step%3;
    start();
    dialog.showModal();
  }
  tile.onclick=open;
  document.querySelectorAll('.playLink').forEach(btn=>btn.onclick=open);
  function start(){
    selection=ledger.partner;
    round=games[index];bag=[];solved=false;
    $('roundLabel').textContent=Post.grades[grade-1]+' · 每日小遊戲　'+(index+1)+' / 3';
    const {kind,title,voice:line,ask,hint}=round;
    let board='';
    if(kind==='order')board=`<div id="basket" class="bin"></div><div class="supplies">${round.items.map(([emoji,word],i)=>
      `<button data-pickfruit="${i}" lang="en"><span>${emoji}</span>${word}</button>`).join('')}</div>`;
    if(kind==='cargo')board=`<div id="deck" class="bin"></div><b id="scale"></b><div class="supplies">${round.weights.map(w=>
      `<button data-load="${w}"><span>📦</span>+${w} 公斤</button>`).join('')}</div>`;
    if(kind==='trail')board=`<div id="trailGrid" style="--size:${round.size}"></div><div class="pad">${compass.map(([symbol,,name],i)=>
      `<button data-move="${i}" aria-label="往${name}">${symbol}</button>`).join('')}</div>`;
    screen.innerHTML=`<h2 tabindex="-1" id="roundName">${title}</h2>
      <p>${instructions[kind]}</p>
      <div class="playAsk">${line?`<span lang="en" id="spoken">${line}</span>${window.speechSynthesis&&window.SpeechSynthesisUtterance?'<button data-listen aria-label="聽英文">'+WorldArt.icon('sound')+'</button>':''}`:ask}</div>
      <div id="arcadeMate"></div>
      <div id="playBoard">${board}</div>
      <div id="playTips"><button data-reset>重來</button><button data-back>退一步</button><button data-help aria-expanded="false">提示</button></div>
      <p id="clue" hidden>${hint}</p>
      <div id="playReport" role="status"></div>
      <button id="deliver" ${kind==='trail'?'hidden':''}>${kind==='order'?'交出水果':'檢查重量'}</button>`;
    mountAid($('arcadeMate'),{log:ledger,line:line||ask});
    paint();
    dialog.scrollTop=0;
    if(dialog.open)$('roundName').focus({preventScroll:true});
  }
  function paint(){
    $('playReport').textContent='';
    screen.querySelector('[data-back]').disabled=!bag.length;
    if(round.kind==='trail'){
      const i=bag.length,here=round.path[i];
      $('trailGrid').innerHTML=Array.from({length:round.size**2},(_,n)=>
        `<span class="${bag.includes(n)?'passed':''}">${n===here?$('deckKid').innerHTML:n===round.path.at(-1)?'💎':bag.includes(n)?'•':'～'}</span>`).join('');
      $('spoken').innerHTML='Go '+round.moves.map((m,j)=>`<span class="${i===j?'now':j<i?'went':''}">${round.names[m]}</span>`).join(', then ')+'.';
      return;
    }
    const pack=round.kind==='order';
    $(pack?'basket':'deck').innerHTML=bag.map((v,i)=>
      `<button data-remove="${i}" aria-label="取出${pack?round.items[v][2]:v+' 公斤'}">${pack?round.items[v][0]:v+' kg'}</button>`).join('')||(pack?'🧺 把水果放這裡':'⛵ 等待裝貨');
    if(!pack)$('scale').textContent='船上共有 '+sum(bag)+' 公斤';
  }
  function tell(msg){
    $('playReport').textContent=msg;
  }
  function check(){
    if(round.kind==='order'){
      const got=counts();
      if(!equal(got,round.need)){
        const extra=got.findIndex((n,i)=>n>round.need[i]);
        if(extra>=0)return tell(round.items[extra][0]+' 太多了，從籃子裡拿出一些吧！');
        return tell(round.items[got.findIndex((n,i)=>n<round.need[i])][0]+' 還不夠，再放一些！');
      }
    }
    if(round.kind==='cargo'){
      const diff=round.target-sum(bag);
      if(diff)return tell(diff>0?'還差 '+diff+' 公斤。試試再加一箱。':'超過 '+(-diff)+' 公斤。點船上的箱子卸貨。');
    }
    if(day!==taiwanDay(Date.now())){
      dialog.close();window.dispatchEvent(new Event('gimmy-restored'));return;
    }
    const next=index+1;
    let already=false,won=false,gain='';
    const saved=update(log=>{
      const done=log.arcade[day]?.[grade]?.step||0;
      if(done>=next){already=true;return false}
      won=next===3&&!Post.playDone(log,day);
      const first=!Object.values(log.arcade[day]||{}).some(run=>run.step>=next);
      if(!Post.passRound(log,day,grade,next))return false;
      if(first)gain=earn(log,selection,'play-'+day+'-'+next);
      return true;
    });
    if(!saved&&!already){
      tell('進度還沒存好。請檢查儲存權限，或重新開啟小遊戲。');
      $('deliver').hidden=false;$('deliver').textContent='重試儲存';
      return;
    }
    quiet();solved=true;chime();
    const more=next<3;
    const explain=round.kind==='order'?'訂單完成！'+round.hint:round.kind==='cargo'?'船出發了！'+round.hint.split('。')[0]+'。':'找到寶藏了！你走對了 '+bag.length+' 步。';
    screen.innerHTML=`<div class="playWin"><span data-mood="happy">${$('deckKid').innerHTML}</span>
      <h2 tabindex="-1" id="roundName">${more?'過關了！':'三關全過！'}</h2>
      ${gain?'<div class="mateGain">'+gain+'</div>':''}
      <p>${explain}</p><b>${more?'接下來玩「'+games[next].title+'」':won?'獲得 '+Post.playBonus+' 果幣！':'今天已領過果幣，明天再來！'}</b>
      <button id="deliver">${more?'下一關 ›':'完成'}</button>${more?'':'<button data-replay>再玩一次</button>'}</div>`;
    dialog.scrollTop=0;
    $('deliver').focus({preventScroll:true});
  }
  function move(dir){
    if(solved||round.kind!=='trail'||bag.length===round.moves.length)return;
    const expected=round.moves[bag.length];
    if(dir!==expected)return tell('看看亮起來的字。'+round.names[expected]+' 是往'+compass[expected][2]+' '+compass[expected][0]+'。');
    bag.push(round.path[bag.length]);
    paint();
    if(bag.length===round.moves.length)check();
    else tell('方向對了！還剩 '+(round.moves.length-bag.length)+' 步。');
  }
  document.addEventListener('keydown',e=>{
    if(!dialog.open)return;
    const dir=kbd.indexOf(e.key);
    if(e.target.closest('.mateAid'))return;
    if(dir!==-1&&!solved&&round.kind==='trail'){e.preventDefault();if(!e.repeat)move(dir)}
  });
  function quiet(){
    if(voice){speechSynthesis.cancel();voice=null}
  }
  dialog.addEventListener('close',quiet);
  screen.onclick=e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    const d=btn.dataset;
    if(btn.id==='deliver'){
      if(!solved)return check();
      quiet();
      if(++index===3)return dialog.close();
      return start();
    }
    if('replay' in d){index=0;return start()}
    if(solved)return;
    if('listen' in d){
      quiet();
      voice=new SpeechSynthesisUtterance(round.voice);
      voice.lang='en-US';voice.rate=.78;
      voice.onerror=()=>{if(dialog.open&&!solved)tell('這台裝置暫時無法朗讀，可以看文字或按提示。')};
      speechSynthesis.speak(voice);
      return;
    }
    if('help' in d){
      $('clue').hidden=!$('clue').hidden;
      btn.setAttribute('aria-expanded',String(!$('clue').hidden));
      return;
    }
    if('move' in d)return move(+d.move);
    if('reset' in d)return start();
    if('back' in d)bag.pop();
    if('remove' in d)bag.splice(+d.remove,1);
    if('pickfruit' in d||'load' in d){
      if(bag.length>=14)return tell('已經滿了。點上面的物品取出，換個方法試試！');
      bag.push(+(d.pickfruit??d.load));
    }
    paint();
  };
  return {render,open};
}
