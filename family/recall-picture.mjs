// Drawing coordinates come exclusively from the curriculum model.
export function drawCoach(box,art){
  box.replaceChildren();
  box.hidden=!art;
  if(!art)return;
  if(art.kind==='tags'){
    const cards=document.createElement('div');
    cards.className='clue-cards';
    for(const word of art.words){
      const card=document.createElement('span');
      card.textContent=word;cards.append(card);
    }
    box.append(cards);
    return;
  }
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  function add(tag,props,text){
    const node=document.createElementNS(svg.namespaceURI,tag);
    for(const [key,value] of Object.entries(props))node.setAttribute(key,String(value));
    if(text)node.textContent=text;
    svg.append(node);
  }
  const band=art.kind==='strip';
  const cols=band?art.d:art.x,rows=band?art.k:art.y;
  if(![cols,rows].every(n=>Number.isInteger(n)&&n>0&&n<=25))return;
  const w=Math.min(282/cols,(band?99:116)/rows),h=band?Math.min(32,99/rows):w;
  const width=cols*w,height=rows*h;
  svg.setAttribute('viewBox','-5 -5 '+(width+10)+' '+(height+10));
  svg.setAttribute('role','img');
  const caption=document.createElement('p');
  caption.textContent=band?'直線分大格，虛線把每格切小。':
    '長 '+cols+' 公尺，寬 '+rows+' 公尺。每格邊長 1 公尺。';
  svg.setAttribute('aria-label',band?'原有 '+cols+' 欄，每欄分成 '+rows+' 格，左邊 '+art.n+' 欄塗色。':
    caption.textContent+(art.edge?'用橘線圈出周長。':'用綠色塗出面積。'));
  add('rect',{width,height,fill:!band&&!art.edge?'#acf1c9':'#f5fafc'});
  if(band)add('rect',{width:art.n*w,height,fill:'#ffd772'});
  for(let i=1;i<cols;i++)add('path',{d:'M'+i*w+' 0v'+height,stroke:'#33686b','stroke-width':band?2:1});
  for(let i=1;i<rows;i++)add('path',{d:'M0 '+i*h+'h'+width,stroke:'#33686b','stroke-width':1.4,'stroke-dasharray':band?'4 3':'none'});
  add('rect',{width,height,fill:'none',stroke:art.edge?'#dd7100':'#17695d','stroke-width':art.edge?5:2.5,rx:2});
  if(band){
    for(let i=0;i<(art.paint?art.n:1);i++)for(let j=0;j<rows;j++){
      const x=(i+.5)*w,y=(j+.5)*h;
      if(art.paint)add('circle',{cx:x,cy:y,r:3.5,fill:'#8b4805'});
      else add('text',{x,y:y+5,'font-size':14,'text-anchor':'middle',fill:'#66420e'},String(j+1));
    }
  }
  box.append(svg,caption);
}
