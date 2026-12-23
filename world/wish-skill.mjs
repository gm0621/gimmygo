import {portrait} from './guard-art.mjs?v=65';
import {guardSkill} from './guard-skills.mjs?v=65';
import {wishSpell} from './wishkeepers.mjs?v=65';
import {quest} from './wish-quests.mjs?v=65';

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
export function castWish(host,p,ally,line,{assist,challenge}={}){
  const stage=add(host,'div','dreamSpell');
  let round=0;
  const level=p.level;
  function play(clue){
    stage.replaceChildren();
    const q=quest(p,clue,round);
    let at=0,charged=false;
    const bar=add(stage,'div','dreamPair');
    if(ally){
      bar.innerHTML=portrait(p)+'<span>✦</span>'+portrait(ally);
      add(bar,'b','',wishSpell(p.wish,ally.id)+' · Lv.'+level);
    }else add(bar,'b','',p.skill+' · Lv.'+level);
    const turn=add(stage,'div','keeperTool');
    add(turn,'b','',q.prompt);
    const grid=add(turn,'div','keeperField',q.board);
    diagram(grid,q.visual);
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
      const remove=level===1?1:Math.max(1,wrong.length-1);
      tiles.forEach(b=>{
        // Only shade distractors for this step. They may be needed next.
        b.disabled=wrong.slice(-remove).includes(b);
        b.classList.toggle('dreamGuide',level===3&&b.textContent===q.path[at]);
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
    if(ally){
      const charge=press(ops,'✦ 發動合體技',()=>{
        charged=true;charge.disabled=true;
        charge.textContent=['','已排除干擾','已縮小範圍','星願引路中'][level];
        bar.classList.add('lit');
        feedback.textContent=ally.name+'幫你了！'+q.hint;
        note(698);focus();
      },'dreamBurst');
      press(ops,'先用'+ally.skill,()=>relay(clue));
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
