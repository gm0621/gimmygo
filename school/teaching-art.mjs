export function drawLesson(box,art){
  box.replaceChildren();
  box.hidden=!art;
  if(!art)return;
  const view=document.createElement('div');
  view.className='lesson-art '+art;
  box.append(view);
  const add=(parent,tag,cls,label)=>{
    const item=document.createElement(tag);
    item.className=cls;
    if(label)item.textContent=label;
    parent.append(item);
    return item;
  };
  if(art==='objects'||art==='pair'){
    for(const name of ['ball','bag']){
      const card=add(view,'div','object');
      add(card,'span',name);
      add(card,'b','',name+(art==='pair'?(name==='ball'?' · red':' · blue'):''));
    }
    return;
  }
  const rect=art==='edge'||art==='area';
  const rows=rect?3:2,cols=rect?4:3;
  const sheet=add(view,'div','sheet');
  sheet.setAttribute('role','img');
  sheet.setAttribute('aria-label',rect?'長方形，每排 4 格，有 3 排':art==='half'?
    '上下兩排，每排分成 3 小格，只有上排塗色。':'紙分成三欄，左邊兩欄塗色，每欄又切成上下兩格。');
  for(let i=0;i<rows*cols;i++){
    const colored=rect?art==='area':art==='half'?i<3:i%3<2;
    add(sheet,'span',colored?'paint':'');
  }
  add(view,'div','caption',rect?'每一小格的邊長是 1 公分':'虛線是新摺痕');
}
