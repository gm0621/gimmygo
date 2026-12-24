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

export function drawBoard(box,art,game){
  if(!art||!['flip','post','jelly','tiles'].includes(art.kind))return false;
  const board=el('div','play-board');
  board.setAttribute('role','group');board.setAttribute('aria-label',game);
  if(art.kind==='jelly'||art.kind==='tiles')tiles(board,art);
  else cards(board,art,game);
  box.replaceChildren(board);box.hidden=false;
  return true;
}
