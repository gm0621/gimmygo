import {cameo,seascape} from './seascape.mjs?v=55';
import {picnic} from './picnic.mjs?v=57';
import {challenge,initial,move,judge} from './errands.mjs?v=57';
import {board} from './errand-board.mjs?v=57';

const $=id=>document.getElementById(id);
const {icon,fruit,furniture}=WorldArt;
const hearts=s=>`<span class="fHearts" aria-label="好感度 ${s} / 3">${[1,2,3].map(k=>`<i class="${k<=s?'lit':''}">♥</i>`).join('')}</span>`;
const gradeName=g=>Post.grades[g-1];
const back='<button data-friend="back">回島上聊天</button>';
const album='<button data-friend="album">好友手冊</button>';
const listen=!!(window.speechSynthesis&&window.SpeechSynthesisUtterance);
const chime=()=>window.dispatchEvent(new Event('gimmy-chime'));
const note=i=>window.dispatchEvent(new CustomEvent('gimmy-note',{detail:{hz:[523,587,659,784][i],beat:380}}));
const stages=['初次幫忙','默契夥伴','知心好友'];
function gift(n,tier){
  const hat=tier===3,i=(hat?Island.friendHat:Island.friendItem)+n-1;
  return {key:(hat?'h':'f')+i,name:(hat?Island.hats:Island.items)[i][0],art:hat?fruit({hat:i,scarf:0},0):furniture(i)};
}
function prize(n,tier,step){
  const {key,name,art}=gift(n,tier);
  return `<button data-wear="${key}" ${step<tier?'disabled':''}>${art}<span>${name}<small>${step<tier?tier+' 心解鎖':tier===2?'放進小屋 ›':'馬上穿戴 ›'}</small></span></button>`;
}

export function createFriends({homes,update,greet,invite}){
  const talk=$('islandTalk'),box=$('conversation');
  let log,grade,n,q,state,history,help,voice,timers=[],screen;
  const join=()=>'<button class="mateInvite" data-friend="join">♥ 三心夥伴 · 邀請'+homes[n][2]+'同行 ›</button>';
  const step=i=>Post.friendship(log,i);
  const total=()=>homes.reduce((acc,_,i)=>acc+step(i),0);
  function quiet(){
    if(voice){
      voice.onerror=null;voice.onend=null;window.speechSynthesis.cancel();voice=null;
      box.querySelector('.fReader')?.setAttribute('aria-pressed','false');
    }
    timers.forEach(clearTimeout);timers=[];
    window.dispatchEvent(new Event('gimmy-silence'));
  }
  function leave(){
    quiet();
    delete talk.dataset.friends;
    screen='';
  }
  talk.addEventListener('close',()=>{if(!talk.open)leave()});
  function view(type,title,markup){
    quiet();
    screen=type;talk.dataset.friends=type;
    $('isleName').textContent=title;
    box.innerHTML=markup;
    // Keep the text visible even on devices without a Mandarin voice.
    const reading=box.querySelector('.fStory,.fWon,.fLetter');
    if(listen&&reading){
      reading.querySelector('h2').insertAdjacentHTML('beforeend','<button class="fReader" data-friend="read" aria-pressed="false">'+icon('sound')+'聽故事</button>');
      reading.insertAdjacentHTML('beforeend','<small id="fReaderNote" role="status"></small>');
    }
    box.onclick=action;
    if(!talk.open)talk.showModal();
    talk.scrollTop=0;
    box.querySelector('[tabindex="-1"]')?.focus({preventScroll:true});
  }
  function teaser(i){
    const s=step(i),story=picnic[i];
    return `<button class="fInvite" data-mission="${i}">${furniture(Island.friendItem+i-1)}
      <span><small>好友任務 · ${story.title} ${hearts(s)}</small><b>${s===3?'讀後日談與換裝':'第 '+(s+1)+' 關　'+story.chapters[s][0]}</b></span>${icon('next')}</button>`;
  }
  function showBook(){
    const count=total(),finished=homes.slice(1).filter((_,i)=>step(i+1)===3).length;
    const gifts=finished+homes.slice(1).filter((_,i)=>step(i+1)>=2).length;
    view('book','好友手冊 · '+count+' / 33 心',`<div class="fCover"><div><h2 tabindex="-1">星光野餐會</h2>
      <p>陪每位朋友完成三個任務。兩心送水晶球，三心送造型和一封信。</p></div>${fruit({hat:Island.friendHat+10,scarf:1},0)}</div>
      <button class="fFinal" data-friend="picnic" ${count===33?'':'disabled'}>${icon(count===33?'star':'lock')}${count===33?'全員到齊！打開野餐會結局 ›':'全島結局 · 知心好友 '+finished+' / 11'}</button>
      <div class="fList">${homes.slice(1).map(([name,id,friend],k)=>{
        const i=k+1,s=step(i);
        return `<button data-entry="${i}">${cameo(id)}<span><b>${friend}</b>${hearts(s)}<small>${picnic[i].lesson}</small></span>${icon('next')}</button>`;
      }).join('')}<div class="fTally">${furniture(Island.friendItem+4)}<span>限定禮物<b>${gifts} / 22</b></span></div></div>
      <p>點一位朋友繼續任務。已完成的任務可以重玩，好感度不會重複增加。</p>`);
  }
  function chapterRow(){
    const s=step(n);
    return `<div class="fChapters" aria-label="好友故事進度">${[1,2,3,4].map(k=>{
      const locked=k>s+1,current=k===4?screen==='letter':screen!=='letter'&&q?.chapter===k;
      return `<button data-chapter="${k}" ${locked?'disabled':''} ${current?'aria-current="step"':''}>${locked?icon('lock'):k<=s?icon('heart'):''}${k===4?'後日談':'第 '+k+' 關'}</button>`;
    }).join('')}</div>`;
  }
  function header(){
    return `<div class="fName">${cameo(homes[n][1])}<span>${homes[n][2]}<small>${picnic[n].title}</small></span>${hearts(step(n))}</div>`;
  }
  function start(i,k,variant=0){
    if(!homes[i]||i===0)return;
    n=i;
    const s=step(n);
    if(!k)k=s+1;
    if(k>s+1||k<1||k>4)return;
    if(k===4)return letter();
    q=challenge(n,k,grade,variant);
    state=initial(q);history=[];help=false;
    const [title,intro]=picnic[n].chapters[k-1];
    screen='play';
    view('play',gradeName(grade)+' · '+picnic[n].lesson,`${header()}${chapterRow()}
      <div class="fStory"><h2 tabindex="-1">${title}</h2><p>${intro}</p></div>
      <div class="fActivity" data-kind="${q.kind}">
        <div class="fCue"><span>${q.cue}</span>
        ${q.kind==='bells'?'<button data-friend="playnotes" aria-label="播放旋律">'+icon('sound')+'</button>':listen&&(q.voice||q.kind==='sort')?'<button data-friend="speak" aria-label="聽英文">'+icon('sound')+'</button>':''}</div>
        <p>${q.task}</p><div id="fBoard"></div>
      </div>
      <div class="fTools"><button data-friend="reset">重來</button><button data-friend="undo">退一步</button><button data-friend="help" aria-expanded="false">看提示</button></div>
      <p id="fClue" hidden>${q.hint}</p><div id="fMessage" role="status"></div>
      <button class="fGo" data-friend="check">完成任務 · ${k<=s?'重玩練習':'好感度 +1'}</button>
      <div class="fFooter">${back}${album}</div>`);
    paint();
  }
  function paint(focus){
    $('fBoard').innerHTML=board(q,state,help);
    $('fMessage').textContent='';
    box.querySelector('[data-friend=undo]').disabled=!history.length;
    if(q.kind==='sort'&&listen)box.querySelector('[data-friend=speak]').disabled=!q.items[state.length];
    if(focus!=null){
      const target=box.querySelector('[data-move-friend="'+focus+'"]:not(:disabled)')||box.querySelector('[data-move-friend]:not(:disabled)')||box.querySelector('[data-friend=check]');
      target.focus({preventScroll:true});
    }
  }
  function say(msg){
    $('fMessage').textContent=msg;
    if($('fMessage').getBoundingClientRect().bottom>talk.getBoundingClientRect().bottom)$('fMessage').scrollIntoView({block:'nearest'});
  }
  function check(){
    const message=judge(q,state);
    if(message)return say(message);
    const k=q.chapter;
    let existing=false;
    const saved=update(record=>{
      existing=Post.friendship(record,n)>=k;
      return !existing&&Post.befriend(record,n,k);
    });
    if(!saved&&!existing)return say('還沒存好。請確認裝置的儲存權限後再按一次。');
    if(saved)log.friends[n]={step:k};
    chime();
    const story=picnic[n],s=step(n);
    view('won',homes[n][2]+' · '+story.title,`<div class="fPicture">${seascape(homes[n][1],'visit',7*k)}</div>
      <div class="fWon"><h2 tabindex="-1">${existing?'再次過關！':stages[k-1]+' · 好感度 +1'}</h2>${hearts(s)}
      <p>${story.chapters[k-1][2]}</p></div>
      ${k===1?`<p>第 2 關完成後，就能帶走「${gift(n,2).name}」。</p>`:`<div class="fGifts">${prize(n,k,s)}</div>`}
      ${k===3?join():''}
      <button class="fGo" data-chapter="${k+1}">${k===3?'讀給你的信 · 後日談':'下一關 · '+story.chapters[k][0]} ›</button>
      <div class="fFooter"><button data-friend="again">再玩一次</button>${back}${album}</div>`);
  }
  function letter(){
    if(step(n)<3)return;
    screen='letter';
    const story=picnic[n],reply=log.visits[n];
    view('letter','後日談 · '+story.title,`${header()}${chapterRow()}
      <div class="fLetter">
        <h2 tabindex="-1">給我的知心好友</h2>
        <p>${reply?'我還記得你說過「'+homes[n][reply+3][0]+'」。':''}${story.letter}</p>
        <strong>你的朋友　${homes[n][2]}</strong>
      </div>
      <div class="fGifts">${prize(n,2,3)}${prize(n,3,3)}</div>
      ${join()}
      <button class="fGo" data-friend="${total()===33?'picnic':'album'}">${total()===33?'參加星光野餐會':'看看還有誰需要你'} ›</button>
      <div class="fFooter">${back}<button data-friend="again">重玩學習遊戲</button></div>`);
  }
  function finale(){
    if(total()!==33)return;
    view('ending','全島結局 · 33 / 33 心',`<div class="fParty">${homes.slice(1).map(([,id])=>cameo(id)).join('')}${$('deckKid').innerHTML}</div>
      <div class="fWon"><h2 tabindex="-1">第十二個座位</h2><p>燈塔亮起，火車載著最後的客人來了。小雲把雨停在花毯外，鈴尾貓敲起第一個音。桌邊有十二個座位，卻只有十一位朋友。</p>
      <p>「是不是少了誰？」你剛想起身去找，雨衣小鴨拉住了你。</p><p>「這一趟你一直在幫我們。現在，輪到我們照顧你啦！」大家拉開最後一張椅子，把還熱著的牛角麵包放在你面前。</p></div>
      <button class="fGo" data-friend="album">帶著 11 封信回好友手冊</button>`);
    chime();
  }
  function action(e){
    const b=e.target.closest('button');
    if(!b||b.disabled)return;
    const {friend:cmd,chapter,moveFriend,wear,entry}=b.dataset;
    if(cmd==='join'&&step(n)===3){leave();invite(n);return}
    if(entry)return start(+entry);
    if(chapter)return start(n,+chapter);
    if(wear){
      if(!Post.inventory(log).includes(wear))return;
      leave();talk.close();
      window.dispatchEvent(new CustomEvent('gimmy-collectible',{detail:wear}));
      return;
    }
    if(cmd==='back'){leave();greet(n);return}
    if(cmd==='album')return showBook();
    if(cmd==='picnic')return finale();
    if(cmd==='again')return start(n,screen==='letter'?1:q.chapter,(q?.variant||0)+1);
    if(cmd==='read'){
      const stop=b.getAttribute('aria-pressed')==='true';
      quiet();if(stop)return;
      const lines=[...box.querySelectorAll('.fStory p,.fLetter p,.fWon p')].map(el=>el.textContent);
      const narration=new SpeechSynthesisUtterance(lines.join(' '));
      voice=narration;narration.lang='zh-TW';narration.rate=.9;
      b.setAttribute('aria-pressed','true');
      $('fReaderNote').textContent='';
      narration.onend=()=>{b.setAttribute('aria-pressed','false');voice=null};
      narration.onerror=()=>{
        narration.onend();
        if($('fReaderNote'))$('fReaderNote').textContent='這台裝置暫時無法朗讀中文。';
      };
      speechSynthesis.speak(narration);return;
    }
    if(screen!=='play')return;
    if(cmd==='check')return check();
    if(cmd==='playnotes'){
      quiet();
      timers=q.sample.map((key,i)=>setTimeout(()=>{
        note(key);
        const target=box.querySelector('[data-move-friend="'+key+'"]');
        target?.animate?.([{filter:'brightness(1.45)'},{filter:'none'}],{duration:320});
      },i*420));
      return;
    }
    if(cmd==='speak'){
      quiet();voice=new SpeechSynthesisUtterance(q.voice||q.items[state.length].word);
      voice.lang='en-US';voice.rate=.73;
      voice.onerror=()=>{if(screen==='play')say('目前無法朗讀，請看文字或使用提示。')};
      speechSynthesis.speak(voice);return;
    }
    if(cmd==='help'){
      help=!help;$('fClue').hidden=!help;
      b.textContent=help?'收起提示':'看提示';b.setAttribute('aria-expanded',String(help));paint();
      if(help)$('fClue').scrollIntoView({block:'nearest'});
      return;
    }
    if(cmd==='reset'){quiet();state=initial(q);history=[];paint();return}
    if(cmd==='undo'&&history.length){quiet();state=history.pop();paint();return}
    if(moveFriend==null)return;
    const key=+moveFriend,next=move(q,state,key);
    if(next===state)return say('這裡已經選過或排滿了，可以退一步再調整。');
    if(q.kind==='bells'){quiet();note(key)}
    if(q.kind==='sort'&&key!==q.answer[state.length]){
      const item=q.items[state.length];
      return say(item.word+' 是'+item.meaning+'，再看看哪一類最合適。');
    }
    if(history.length>=100)history.shift();
    history.push(state);state=next;
    paint(e.detail===0?key:null);
  }
  function render(next,record){
    log=record;grade=next.grade;
    $('heartCount').textContent=total()+'/33';
    if(screen==='book'&&talk.open&&talk.dataset.friends==='book'){
      const scroll=talk.scrollTop;
      showBook();talk.scrollTop=scroll;
    }
  }
  return {teaser,showBook,start,render,leave};
}
