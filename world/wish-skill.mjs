import {portrait} from './guard-art.mjs?v=68';
import {guardSkill} from './guard-skills.mjs?v=68';
import {wishSpell,starSpell,starRanks} from './wishkeepers.mjs?v=68';
import {cosmicSpell} from './cosmos.mjs?v=68';
import {cosmicQuest,weave} from './cosmic-quests.mjs?v=68';
import {quest} from './wish-quests.mjs?v=68';

function add(parent,tag,cls,text){
  const node=document.createElement(tag);
  node.className=cls;
  if(text!=null)node.textContent=text;
  parent.append(node);
  return node;
}
function press(parent,label,action,cls=''){
  const b=add(parent,'button',cls,label);
  b.type='button';
  b.onclick=action;
  return b;
}
function diagram(field,v){
  if(!v)return;
  if(v.total){
    const b=add(field,'div','dreamGrid');
    b.style.setProperty('--across',v.total%5===0?5:v.total/2);
    b.setAttribute('role','img');
    b.setAttribute('aria-label',v.total+' 格中有 '+v.n+' 格藍色');
    for(let i=0;i<v.total;i++)add(b,'i',i<v.n?'filled':'');
  }else{
    const t=v.minutes;
    const ticks=Array.from({length:12},(_,i)=>`<path d="M40 6v5" stroke="#684a91" transform="rotate(${30*i} 40 40)"/>`).join('');
    field.insertAdjacentHTML('beforeend',`<svg aria-hidden="true" viewBox="0 0 80 80" stroke-width="3" stroke-linecap="round">
      <circle cx="40" cy="40" r="37" stroke="#653aa1" fill="white"/>${ticks}
      <path d="M40 40V20" stroke-width="5" stroke="#135576" transform="rotate(${t/2} 40 40)"/>
      <path d="M40 40V14" stroke="#cc4b2c" transform="rotate(${t*6} 40 40)"/></svg>`);
  }
}
const note=hz=>window.dispatchEvent(new CustomEvent('gimmy-note',{detail:{hz,beat:190}}));
const beats=['咚','嗒','叮','啪'];

// The star puzzle is a scratchpad. It never submits the exercise for the child.
// Only the optional, earned Boss/mail assist uses the normal hint callback.
export function castWish(host,p,ally,line,{assist,challenge,link}={}){
  const stage=add(host,'div','dreamSpell');
  let round=link?.round||0;
  const level=link?.level||p.level;
  function play(clue){
    const buddy=link?.partner||ally;
    stage.replaceChildren();
    // A veteran wish partner should keep pace with a newly recruited companion.
    const player=link?.cosmic&&p.level>level?{...p,level}:p;
    const q=p.cosmic?cosmicQuest(player,clue,round):quest(player,clue,round);
    let at=0,charged=false;
    const bar=add(stage,'div','dreamPair');
    if(buddy){
      bar.innerHTML=portrait(p)+'<span>✦</span>'+portrait(buddy);
      add(bar,'b','',link?p.skill+' · '+(link.label||starRanks[level-1][1]):wishSpell(p.wish,ally.id)+' · Lv.'+level);
    }else add(bar,'b','',p.skill+' · Lv.'+level);
    const turn=add(stage,'div','keeperTool');
    add(turn,'b','',q.prompt);
    const grid=add(turn,'div','keeperField',q.board);
    diagram(grid,q.visual);
    if(q.colors){
      const colors=add(grid,'div','cosmicColors');
      for(const color of q.colors)add(colors,'i','').style.background=color;
    }
    if(q.voice){
      if(window.speechSynthesis&&window.SpeechSynthesisUtterance){
        press(grid,'▶ 聽英文',()=>{
          const speech=new SpeechSynthesisUtterance(q.voice);speech.lang='en-US';speech.rate=.72;
          speech.onerror=()=>{if(stage.isConnected)feedback.textContent=q.hint};
          speechSynthesis.cancel();speechSynthesis.speak(speech);
        });
      }else if(p.cosmic===1)add(grid,'small','','　對照單字 '+q.voice);
    }
    const path=add(turn,'div','dreamSteps');
    const slots=q.path.map(()=>add(path,'span','','☆'));
    const keys=add(turn,'div','keeperKeys');
    const feedback=add(turn,'output','');
    feedback.setAttribute('aria-live','polite');
    const ops=add(turn,'div','keeperKeys');
    const support=add(stage,'div','mateTools');
    const deck=[...q.keys];
    for(let i=deck.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [deck[i],deck[j]]=[deck[j],deck[i]];
    }
    const tiles=deck.map(s=>press(keys,s,()=>guess(s)));
    press(ops,'想一想',()=>{feedback.textContent=q.hint});
    function focus(){
      const wrong=tiles.filter(b=>b.textContent!==q.path[at]);
      const strength=link?.cosmic?Math.min(3,level+1):level;
      const remove=strength===1?1:Math.max(0,wrong.length-1);
      tiles.forEach(b=>{
        // Only shade distractors for this step. They may be needed next.
        b.disabled=remove>0&&wrong.slice(-remove).includes(b);
        b.classList.toggle('dreamGuide',strength===3&&b.textContent===q.path[at]);
      });
    }
    function relay(text,second){
      support.replaceChildren();
      const rows=second&&second!==text?[text,second]:[text];
      const tabs=add(support,'div','keeperKeys');
      const paper=add(support,'div','mateTools dreamClue');
      function select(i){
        for(const [n,b] of Array.from(tabs.children).entries())b.setAttribute('aria-pressed',String(n===i));
        paper.replaceChildren();
        add(paper,'span','',ally.name+'接到「'+rows[i]+'」');
        guardSkill(paper,ally,rows[i],{relay:'傳回'+p.name+'再練一題',play:(_,result)=>{round++;play(String(result));turnIntoView()}});
      }
      if(rows.length===2){
        press(tabs,'① 星願線索',()=>select(0));
        press(tabs,'② 原題線索',()=>select(1));
      }
      select(0);
      support.scrollIntoView({block:'nearest'});
    }
    function turnIntoView(){stage.scrollIntoView({block:'nearest'})}
    if(buddy){
      const charge=press(ops,'✦ 發動合體技',()=>{
        charged=true;charge.disabled=true;
        charge.textContent=link?.cosmic?(level===1?'縮小到兩張':'星河引路中'):['','已排除干擾','已縮小範圍','星願引路中'][level];
        bar.classList.add('lit');
        feedback.textContent=buddy.name+'幫你了！'+q.hint;
        note(698);focus();
      },'dreamBurst');
      if(ally)press(ops,'先用'+ally.skill,()=>relay(clue));
    }
    function guess(s){
      if(at>=q.path.length)return;
      const ok=s===q.path[at];
      note(p.wish===11?[262,392,523,659][beats.indexOf(s)]:ok?520+at*65:220);
      if(!ok){
        feedback.textContent='再試第 '+(at+1)+' 格。'+q.hint;
        feedback.scrollIntoView({block:'nearest'});return;
      }
      slots[at].textContent=s;
      slots[at++].classList.add('done');
      if(at!==q.path.length){
        feedback.textContent='第 '+at+' 格成功！接著找第 '+(at+1)+' 格。';
        if(charged)focus();
        return;
      }
      for(const b of tiles)b.disabled=true;
      feedback.textContent=(ally?'✦ 合體成功！':'✓ 完成！')+' '+q.clue;
      feedback.className='dreamSuccess';
      ops.replaceChildren();support.replaceChildren();
      window.dispatchEvent(new Event('gimmy-chime'));
      if(link){
        link.solved(q,ops);
        ops.scrollIntoView({block:'nearest'});
        return;
      }
      if(ally){
        // At max level let the child send both clues to the other guardian.
        const extra=level===3?(q.clue!==line?line:q.path.join(' ')):null;
        press(ops,(extra&&extra!==q.clue?'雙線索連擊 · ':'接力 · ')+ally.skill+' ›',()=>relay(q.clue,extra),'dreamBurst');
        if(level===3&&challenge)press(ops,'星願爆發 · 試試挑戰題',()=>{
          support.replaceChildren();
          challenge(support);
          support.scrollIntoView({block:'nearest'});
        },'dreamBonus');
        if(level===3&&assist)press(ops,'星願爆發 · 排除原題一項干擾',function(){
          this.disabled=true;
          this.textContent=assist()?'已排除一項，回原題試試！':'這題已用過提示或已作答';
        },'dreamBurst');
      }
      press(ops,'換一題',()=>{round++;play(line);turnIntoView()});
      ops.scrollIntoView({block:'nearest'});
    }
  }
  play(line);
}

// Two different star exercises run in sequence. Clues belong to this
// question only. A burst can narrow the real choices, never submit one.
export function castStarPair(host,members,level,line,{assist}={}){
  const stage=add(host,'div','starRelay');
  const spell=starSpell(members.map(p=>p.wish).sort((a,b)=>a-b));
  const results=[];
  function restart(){
    results.length=0;
    begin(0,line||members[0].sample);
    reveal();
  }
  function recall(box,i){
    const r=results[i];
    box.replaceChildren();
    add(box,'b','','✦ 星河爆發 · 記憶挑戰 '+(i+1)+' / 2');
    add(box,'div','',r.name+'剛才第一個按的是哪一個？');
    const field=add(box,'div','keeperField',r.board);
    diagram(field,r.visual);
    const keys=add(box,'div','keeperKeys');
    const tip=add(box,'output','');
    tip.setAttribute('aria-live','polite');
    const options=r.keys.filter(s=>s!==r.path[0]).slice(0,2);
    options.splice(Math.floor(Math.random()*3),0,r.path[0]);
    for(const option of options)press(keys,option,function(){
      if(option!==r.path[0]){
        this.disabled=true;tip.textContent='再想想！'+r.hint;note(247);
        return;
      }
      keys.replaceChildren();
      help.remove();
      tip.textContent='✦ 答對了！ '+r.path.join(' → ');
      if(i===0)press(box,'下一顆星 ›',()=>recall(box,1),'dreamBurst');
      else{
        add(box,'div','','★ ★ 兩顆星都找回來了！');
        press(box,'再練一次',restart);
        window.dispatchEvent(new Event('gimmy-chime'));
      }
      box.scrollIntoView({block:'nearest'});
    });
    const help=add(box,'details','');
    add(help,'summary','','看看剛才的任務');
    add(help,'div','',r.prompt+' '+r.hint);
    box.scrollIntoView({block:'nearest'});
  }
  function begin(i,clue){
    stage.classList.remove('fired');
    stage.replaceChildren();
    const head=add(stage,'div','relayTitle');
    add(head,'strong','',spell+' · '+(results.length+1)+' / 2');
    if(!results.length)press(head,'交換領隊',()=>begin(1-i,line||members[1-i].sample));
    else press(head,'重來',restart);
    const p=members[i],partner=members[1-i];
    if(results.length)add(stage,'output','relayChip','✦ '+results[0].name+'完成了！輪到'+p.name+'。');
    castWish(stage,p,null,clue,{link:{level,partner,solved:(q,ops)=>{
      results.push({...q,name:p.name});
      if(results.length===1){
        press(ops,'接力 · '+partner.skill+' ›',()=>{begin(1-i,line||partner.sample);reveal()},'dreamBurst');
        if(level>=2)press(ops,'把線索傳給'+partner.name,()=>{begin(1-i,q.clue);reveal()});
      }else{
        const done=add(stage,'div','relayPrize');
        add(done,'b','',level===3?'✦ 星河爆發就緒！':'✦ 雙星接力成功！');
        for(const r of results)add(done,'div','',r.name+'　'+r.clue);
        if(level===3){
          press(done,'✦ 星河爆發',function(){
            this.remove();
            stage.classList.add('fired');
            const count=assist?.(2);
            note(1000);
            if(!count){
              stage.replaceChildren(head,done);
              return recall(done,0);
            }
            done.querySelector('b').textContent='✦ 星河爆發成功！';
            add(done,'output','','排除了 '+count+' 項干擾，換你回原題作答。');
            done.scrollIntoView({block:'nearest'});
          },'dreamBurst');
        }
        press(done,'再練一次',restart);
        done.scrollIntoView({block:'nearest'});
      }
    }}});
  }
  function reveal(){stage.scrollIntoView({block:'nearest'})}
  begin(0,line||members[0].sample);
}

// Mixed cosmic + wish parties share the same lesson surface as other teams.
// Answers and coordinates in this rehearsal never leave the active card.
export function castCosmic(host,sky,star,line,{assist}={}){
  const stage=add(host,'section','starRelay cosmicRelay');
  const level=sky.level,spell=cosmicSpell(sky.cosmic,star.wish),members=[sky,star];
  const results=[];
  let round=0,lead=0,spent=false;
  function restart(){
    results.length=0;round++;
    begin(lead);stage.scrollIntoView({block:'nearest'});
  }
  function begin(i,signal){
    const p=members[i],buddy=members[1-i];
    stage.replaceChildren();
    const header=add(stage,'div','relayTitle');
    add(header,'strong','',spell+' · '+(1+results.length)+' / 3');
    if(results.length)press(header,'重來',restart);
    else press(header,'交換領隊',()=>{lead=1-i;begin(lead)});
    const label=['','星河接力','極光引路','超新星'][level];
    castWish(stage,p,null,signal||line||p.sample,{link:{cosmic:true,level,partner:buddy,label,round,solved(q,ops){
      results.push({...q,p});
      if(results.length===2){
        press(ops,'✦ 合體 · 點亮星橋',bridge,'dreamBurst bridgeStart');
      }else{
        press(ops,'接力 · '+buddy.skill+' ›',()=>{begin(1-i);stage.scrollIntoView({block:'nearest'})},'dreamBurst relayGo');
        if(level>=2)press(ops,'把線索傳給'+buddy.name,()=>{begin(1-i,q.clue);stage.scrollIntoView({block:'nearest'})},'sendLight');
      }
    }}});
  }
  function bridge(){
    const {route,columns}=weave(results,level);
    stage.replaceChildren();
    add(stage,'b','',spell+' · 3 / 3');
    const box=add(stage,'div','cosmicBridge');
    const faces=add(box,'div','cosmicPilots');
    faces.innerHTML=results.map(r=>portrait(r.p)).join('');
    add(box,'b','','照順序連星星，左藍、右金');
    const pattern=add(box,'div','cosmicPattern');
    const chips=route.map(({side,value})=>{
      const chip=add(pattern,'span','side'+side,value);
      chip.setAttribute('aria-label',(side?'右邊金色 ':'左邊藍色 ')+value);
      return chip;
    });
    const board=add(box,'div','cosmicNodes');
    board.innerHTML='<svg viewBox="0 0 200 180" preserveAspectRatio="none" aria-hidden="true"><polyline points=""/></svg>';
    const ray=board.querySelector('polyline'),path=[],tiles=[];
    const status=add(box,'output','',results[0].p.name+'先出發！');
    status.setAttribute('aria-live','polite');
    const help=press(box,'照亮下一顆',()=>{next().classList.add('guiding')},'cosmicHint');
    const next=()=>tiles.find(t=>t.side===route[path.length].side&&t.value===route[path.length].value).button;
    for(const [side,row] of columns.entries())for(const [i,value] of row.entries()){
      const y=(i+.5)*180/row.length;
      const button=press(board,value,()=>{
        if(path.length>=route.length)return;
        if(button!==next()){
          note(196);status.textContent='看第 '+(path.length+1)+' 顆！找'+(route[path.length].side?'右邊金色':'左邊藍色')+'的「'+route[path.length].value+'」。';return;
        }
        button.classList.remove('guiding');button.classList.add('charged');
        chips[path.length].classList.replace('current','done');
        path.push((50+100*side)+','+y);
        ray.setAttribute('points',path.join(' '));note(440+path.length*75);
        if(path.length===route.length){
          tiles.forEach(t=>t.button.disabled=true);help.remove();
          box.classList.add('launched');
          status.textContent='星橋接通了！';
          press(box,'✦ 發動'+(level===3?'超新星':'合體技')+' · '+spell,finish,'dreamBurst cosmicLaunch');
        }else{
          status.textContent='成功！再點第 '+(path.length+1)+' 顆。';
          chips[path.length].classList.add('current');
        }
      },'side'+side);
      button.style.top=y/1.8+'%';button.setAttribute('aria-label',(side?'金色 ':'藍色 ')+value);
      tiles.push({button,value,side});
    }
    chips[0].classList.add('current');
    function finish(){
      const count=spent?0:assist?.(level);
      if(count)spent=true;
      box.replaceChildren(faces);
      add(box,'b','','★ '+spell+' 合體成功！');
      for(const r of results)add(box,'div','cosmicClue',r.p.skill+'　'+r.clue);
      add(box,'output','',count?'幫你排除了 '+count+' 項干擾，回原題試試看！':'把剛才的兩條線索說給吉米果聽吧！');
      press(box,'再來一回',restart,'dreamBurst cosmicReplay');
      window.dispatchEvent(new Event('gimmy-chime'));
      box.scrollIntoView({block:'nearest'});
    }
    stage.scrollIntoView({block:'nearest'});
  }
  begin(0);
}
