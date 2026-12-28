// These manipulatives live only on the ungraded prompt. They do not submit
// attempts, affect hint counts, or determine the correct answer.
function el(tag,css,text){
  const n=document.createElement(tag);
  if(css)n.className=css;
  if(text!==undefined)n.textContent=text;
  return n;
}
function button(cls,label){
  const node=el('button',cls);
  node.type='button';
  node.setAttribute('aria-label',label);
  node.setAttribute('aria-pressed','false');
  return node;
}
function info(board,text){
  const live=el('p','play-hint',text);
  live.setAttribute('aria-live','polite');
  board.append(live);
  return live;
}
function cards(board,art,game){
  const post=art.kind==='post';
  const grid=el('div','play-pair'+(post?' play-post':''));
  board.append(grid);
  const help=post?(game==='小小郵差'?'點信封讀信，只看一封就好。':'點一下名牌，看看背面的字。'):'翻開一張卡片，找找線索。';
  const live=info(board,help);
  for(const [i,[front,back]] of art.cards.entries()){
    const b=button('play-card',front+'，點一下翻開');
    const face=el('span','play-face',front);
    const icon=el('span','play-seal',post?'♥':'★');
    icon.setAttribute('aria-hidden','true');
    const hidden=el('span','play-hidden',back);
    b.append(face,icon,hidden);
    function set(open){
      b.setAttribute('aria-pressed',String(open));
      b.setAttribute('aria-label',front+(open?'，'+back:'，點一下翻開'));
      hidden.hidden=!open;icon.hidden=open;
    }
    set(false);
    b.onclick=()=>{
      const next=b.getAttribute('aria-pressed')!=='true';
      for(const other of grid.children)other.closeCard();
      set(next);
      live.textContent=next?(post?front+'  →  '+back:'換另一張看看，或選下面的答案。'):help;
    };
    b.closeCard=()=>set(false);
    b.dataset.slot=String(i);
    grid.append(b);
  }
}
function tiles(board,art){
  const garden=art.kind==='tiles';
  const grid=el('div','play-grid'+(garden?' lawn':'')+(art.d===2?' half':''));
  const cut=el('button','play-cut','✂　沿虛線切一刀');
  cut.type='button';
  const edge=garden&&art.edge;
  if(edge)grid.classList.add('edge');
  const cols=garden?3:art.d;
  const parts=edge?[3,2,3,2]:Array(cols*2).fill(1);
  board.append(grid);
  if(!garden)board.append(cut);
  let count=0;
  const start=art.all?'把每一塊都點亮。':garden?(edge?'沿著外框，點亮四條邊。':'點亮每一格草皮。'):'點一塊黃色，數一塊。';
  const live=info(board,garden?start:'');
  function reveal(){
    grid.classList.remove('uncut');
    cut.hidden=true;
    for(const b of grid.children)if(b.tagName==='BUTTON')b.disabled=false;
    live.textContent=start;
  }
  for(const [i,value] of parts.entries()){
    if(!garden&&!art.all&&i%cols>=art.n){
      const blank=el('span','play-blank');blank.setAttribute('aria-hidden','true');grid.append(blank);
      continue;
    }
    const label=edge?['上面','右邊','下面','左邊'][i]+value+' 公尺':
      (i<cols?'上排':'下排')+'第 '+(i%cols+1)+(garden?' 格':' 塊');
    const b=button('play-piece',label);
    b.disabled=!garden;
    if(!garden&&i%cols>=art.n)b.classList.add('plain');
    b.textContent=edge?String(value):garden?'✿':'';
    b.onclick=()=>{
      const next=b.getAttribute('aria-pressed')!=='true';
      b.setAttribute('aria-pressed',String(next));
      count+=next?value:-value;
      if(!edge)b.textContent=next?'★':garden?'✿':'';
      live.textContent=count?(edge?'走了 '+count+' 公尺':'已點亮 '+count+(garden?' 格':' 塊'))+'　·　再點一下可以取消':start;
    };
    grid.append(b);
  }
  if(!garden){
    grid.classList.add('uncut');
    cut.onclick=()=>{reveal();grid.querySelector('button')?.focus({preventScroll:true})};
  }
}

// Matching and packing are local teaching aids. Keyboard and touch users
// can make and undo a choice without submitting an answer to the lesson.
function pairs(board,{cards,assist}){
  const grid=el('div','badge-pairs');
  const left=el('div'),right=el('div');
  const start='先選左邊，再找右邊的搭檔。';
  let active=-1,matched=0;
  grid.append(left,right);board.append(grid);
  const live=info(board,start);
  const order=Math.random()<.5?[0,1]:[1,0];
  function choose(i){
    active=i;
    for(const [j,b] of [...left.children].entries())b.setAttribute('aria-pressed',String(j===i));
    for(const b of right.children){
      b.disabled=i<0||b.classList.contains('paired');
      b.classList.toggle('clue',assist&&Number(b.dataset.pair)===i);
    }
  }
  for(const [i,[label]] of cards.entries()){
    const b=button('badge-name',String(label));
    b.textContent=label;
    b.onclick=()=>{
      choose(i===active?-1:i);
      live.textContent=active<0?start:'「'+label+'」和哪一張是一組？';
    };
    left.append(b);
  }
  for(const i of order){
    const b=button('badge-word',String(cards[i][1]));
    b.textContent=cards[i][1];b.dataset.pair=String(i);b.disabled=true;
    b.onclick=()=>{
      if(i!==active){
        live.textContent='還差一點！再看看「'+cards[active][0]+'」的線索。';
        return;
      }
      const name=left.children[i];
      b.classList.add('paired');name.classList.add('paired');name.disabled=true;
      if(right.firstChild!==b&&i===0)right.prepend(b);
      else if(right.lastChild!==b&&i===1)right.append(b);
      choose(-1);
      matched++;
      live.textContent=matched===cards.length?'兩組都配對了！換你回答下面的問題。':
        cards[i].join(' → ')+'，配對成功！再找一組。';
      left.querySelector('button:enabled')?.focus({preventScroll:true});
    };
    right.append(b);
  }
}

function slice(board,{d,n,k,all,assist}){
  const grid=el('div','slice-tray');
  const target=all?d:n;
  const count=el('b','slice-total');
  board.append(count,grid);
  const live=info(board,'');
  let cut=0;
  function update(){
    count.textContent=(all?'整盤':'黃色')+'　已切 '+cut+' / '+target+' 條';
    live.textContent=!cut?'點一條果凍，就會分成 '+k+' 小塊。':
      assist?'已切 '+cut+' 條，'+cut+' × '+k+' ＝ '+(cut*k)+' 塊。':
      cut===target?'切好了！數一數小塊，再選下面的答案。':'再切 '+(target-cut)+' 條。';
  }
  for(let i=0;i<d;i++){
    const yellow=i<n;
    const b=button('slice-bar'+(yellow?'':' plain'),(yellow?'黃色':'白色')+'第 '+(i+1)+' 條，切成 '+k+' 塊');
    b.disabled=!all&&!yellow;
    for(let j=0;j<k;j++)b.append(el('span',''));
    b.onclick=()=>{
      const add=b.getAttribute('aria-pressed')==='false';
      b.setAttribute('aria-pressed',String(add));
      cut+=add?1:-1;
      update();
    };
    grid.append(b);
  }
  update();
}

function pack(board,{d,n,k,assist}){
  const grid=el('div','choco-box');
  const count=el('b','choco-label');
  board.append(count,grid);
  const live=info(board,'');
  let packed=0;
  function refresh(){
    count.textContent='星星巧克力　'+packed+' / '+n+' 條';
    live.textContent=packed===n?(assist?'裝好了！'+n+' × '+k+' ＝ '+(n*k)+' 格。':'裝好了！數數星星，挑戰下面的題目。'):
      packed?'還差 '+(n-packed)+' 條。點已裝好的可以取回。':'點空位，放入一整條巧克力。';
  }
  for(let i=0;i<d;i++){
    const b=button('choco-bar','第 '+(i+1)+' 條，共 '+k+' 格');
    for(let j=0;j<k;j++)b.append(el('span','',''));
    b.onclick=()=>{
      const add=b.getAttribute('aria-pressed')==='false';
      if(add&&packed===n){live.textContent='已經裝滿訂單囉！點巧克力可以取回。';return}
      packed+=add?1:-1;
      for(const piece of b.children)piece.textContent=add?'★':'';
      b.setAttribute('aria-pressed',String(add));refresh();
    };
    grid.append(b);
  }
  refresh();
}

function trail(board,{edge}){
  const route=edge?[0,1,2,3]:[0,1,2,5,4,3];
  const values=edge?[3,2,3,2]:[1,1,1,1,1,1];
  const grid=el('div','play-grid lawn'+(edge?' edge':'')+' treasure');
  board.append(grid);
  const live=info(board,'從旗子出發，沿著數字找寶藏！');
  let index=0,sum=0;
  for(const [i,value] of values.entries()){
    const stop=route.indexOf(i)+1;
    const b=button('play-piece','第 '+stop+' 站');
    b.textContent=stop===1?'⚑ 1':String(stop);
    b.onclick=()=>{
      if(route[index]!==i){live.textContent='下一站是 '+(index+1)+' 號。';return}
      b.disabled=true;b.setAttribute('aria-pressed','true');
      b.textContent=edge?value+'m':'★';
      sum+=value;index++;
      live.textContent=(index===route.length?'找到寶藏！':'下一站 '+(index+1)+' 號。')+
        (edge?'走了 '+sum+' 公尺。':'找到 '+sum+' 格草皮。');
    };
    grid.append(b);
  }
}

export function drawBoard(box,art,game){
  if(!art||!['flip','post','jelly','tiles','pairs','chocolate','trail','slice'].includes(art.kind))return false;
  const board=el('div','play-board');
  board.setAttribute('role','group');board.setAttribute('aria-label',game);
  if(art.kind==='pairs')pairs(board,art);
  else if(art.kind==='slice')slice(board,art);
  else if(art.kind==='chocolate')pack(board,art);
  else if(art.kind==='trail')trail(board,art);
  else if(art.kind==='jelly'||art.kind==='tiles')tiles(board,art);
  else cards(board,art,game);
  box.replaceChildren(board);box.hidden=false;
  return true;
}
