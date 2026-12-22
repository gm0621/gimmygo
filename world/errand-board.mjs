import {timeText,glow,point,cell} from './errands.mjs?v=57';

const range=n=>Array.from({length:n},(_,i)=>i);
const paints=['#ff686f','#ffd84e','#579aff','#53d893','#b481f5','#ffac4a'];
const sounds=['#ff8270','#ffd455','#52d6be','#a999ff'];
const btn=(i,html,label='',other='')=>`<button type="button" data-move-friend="${i}" ${label?'aria-label="'+label+'"':''} ${other}>${html}</button>`;
const slots=(q,state,content)=>`<div class="fSlots">${q.answer.map((_,i)=>`<b class="${i<state.length?'filled':''}">${i<state.length?content(state[i]):'·'}</b>`).join('')}</div>`;
const dot=(i,name)=>`<span class="fDot" style="--paint:${paints[i]}">${name}</span>`;
const amount=state=>state.reduce((a,b)=>a+b,0);
const active=(state,i)=>'aria-pressed="'+state.includes(i)+'"';
const disabled=(state,i)=>state.includes(i)?'disabled':'';

function clock(m){
  const hand=(length,angle,width,color)=>`<path d="M80 85V${80-length}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" transform="rotate(${angle} 80 80)"/>`;
  const digits=range(12).map(i=>`<text x="${80+57*Math.sin(i*Math.PI/6)}" y="${85-57*Math.cos(i*Math.PI/6)}" text-anchor="middle">${i||12}</text>`).join('');
  return `<svg class="fClock" viewBox="0 0 160 160" aria-label="${timeText(m)}" role="img">
    <circle cx="80" cy="80" r="75" fill="#fffdf0" stroke="#dc9148" stroke-width="8"/>
    <circle cx="80" cy="80" r="69" stroke="#fff5b5" stroke-width="5" fill="none"/>
    <g fill="#704528" font-size="14" font-weight="900">${digits}</g>
    ${hand(33,m*.5,8,'#215384')}${hand(46,m*6,5,'#df5154')}<circle cx="80" cy="80" r="6" fill="#ffcb65" stroke="#724121" stroke-width="2"/>
  </svg>`;
}
export function board(q,state,help){
  const {kind,tiles,answer}=q;
  switch(kind){
    case 'signal':
      return `<div class="fBeacons"><svg width="36" viewBox="0 0 40 54" aria-hidden="true"><g stroke="#533458" stroke-width="2" stroke-linejoin="round"><path fill="#fffcce" d="M13 18H27L32 50H8Z"/><path d="M11 29L28 21L30 31L9 39Z" fill="#ef6357"/><path d="M11 19V9H29V19" fill="#ffca44"/><path d="M7 10L20 2L33 10ZM7 18H33V22H7ZM6 47H34V52H6Z" fill="#f97155"/></g></svg>${slots(q,state,i=>dot(i,tiles[i]))}</div><div class="fKeys">${tiles.map((tile,i)=>btn(i,dot(i,q.grade>2?['紅','黃','藍','綠','紫','橘'][i]:tile),tile)).join('')}</div>`;
    case 'train':
      return `<div class="fTrack">🚂${slots(q,state,i=>tiles[i])}</div><div class="fKeys">${tiles.map((v,i)=>btn(i,`<b>${v}</b><i></i>`,'',disabled(state,i))).join('')}</div>`;
    case 'paint':{
      const mix=state.length<2?state[0]:[null,5,4,3][amount(state)];
      return `<div class="fCloud" style="--mix:${paints[mix]||'white'}"><svg viewBox="0 0 170 96" aria-label="調色結果" role="img"><path d="M37 86C-7 86 2 36 35 38C40 1 91-3 103 28Q138 10 143 45C173 50 164 86 138 86Z" stroke="#31405e" stroke-width="4" fill="var(--mix)"/><path d="M65 51v6M103 51v6M77 61q6 8 14 0" stroke="#31405e" stroke-width="5" fill="none" stroke-linecap="round"/></svg></div>
        <div class="fKeys">${tiles.map((v,i)=>btn(i,dot(i,v)+(state.includes(i)?' ✓':''),v,active(state,i))).join('')}</div>`;
    }
    case 'bells':
      return `${slots(q,state,i=>tiles[i])}<div class="fKeys">${tiles.map((v,i)=>btn(i,`<b>♪</b>${v}`,'','style="--note:'+sounds[i]+'"')).join('')}</div>`;
    case 'garden':{
      const cells=range(q.cols*q.rows);
      return `<div class="fGarden" style="--across:${q.cols}"><div>${cells.map(i=>`<span aria-label="${cell(i,q.cols)+(q.left.includes(i)?'有花':'空格')}">${q.left.includes(i)?'🌸':'·'}</span>`).join('')}</div><div>${cells.map(i=>btn(i,state.includes(i)?'🌸':'＋',cell(i,q.cols),active(state,i))).join('')}</div></div>`;
    }
    case 'stars':{
      const ix=range(q.size),coords=state.map(i=>(i%q.size+1.5)+','+(Math.floor(i/q.size)+1.5)).join(' ');
      return `<div class="fSky" style="--across:${q.size+1}"><svg viewBox="0 0 ${q.size+1} ${q.size+1}" aria-hidden="true"><polyline points="${coords}" stroke="#ffde73" fill="none" stroke-width=".07"/></svg>
        <span></span>${ix.map(i=>'<span>'+'ABCDE'[i]+'</span>').join('')}${ix.map(r=>'<span>'+(r+1)+'</span>'+ix.map(c=>{
          const i=r*q.size+c;
          return btn(i,state.includes(i)?'<b>'+(state.indexOf(i)+1)+'</b>':'✦',point(i,q.size),active(state,i));
        }).join('')).join('')}</div>`;
    }
    case 'bread':
      return `<div class="fLoaves">🥐 還有 ${q.total-amount(state)} 個</div>
        <div class="fBins">${state.map((v,i)=>`<div>${btn(i,`<b>${'甲乙丙'[i]}籃　＋</b><span>${'🥐'.repeat(Math.min(6,v))||'🧺'}</span>${v} 個`,'放進'+'甲乙丙'[i]+'籃，已有 '+v+' 個',amount(state)>=q.total?'disabled':'')}
        ${btn(-i-1,'－ 拿回','從'+'甲乙丙'[i]+'籃拿回',v?'':'disabled')}</div>`).join('')}</div>`;
    case 'clock':
      return `<div class="fTime">${clock(state[0])}<div><b>${timeText(state[0])}</b>
        ${[60,...(q.step===60?[]:[q.step])].map(v=>`<div>${btn(-v,'−'+(v===60?'1 時':v+' 分'))}${btn(v,'+'+(v===60?'1 時':v+' 分'))}</div>`).join('')}</div></div>`;
    case 'paper':
      return `<div class="fFold">${q.picture}${slots(q,state,i=>tiles[i])}</div><div class="fKeys">${tiles.map((v,i)=>btn(i,v,'',disabled(state,i))).join('')}</div>`;
    case 'lantern':
      return `<div class="fShine">現在亮度 <b>${glow(q,state)}</b></div><div class="fKeys">${q.values.map((v,i)=>btn(i,'<b>'+v+'</b>','亮度 '+v,active(state,i))).join('')}</div>`;
    case 'sort':{
      const item=q.items[state.length];
      return `<div class="fLost">${item?(help||q.grade<4?item.pic+' ':'')+'<b lang="en">'+item.word+'</b>'+(help?' · '+item.meaning:''):'全部送到了！'}</div>
        <div class="fKeys">${q.groups.map(([word,meaning,pic],i)=>btn(i,`<b>${pic}</b>${word}${help||q.grade<=2?'<small>'+meaning+'</small>':''}`,'',item?'':'disabled')).join('')}</div>
        <div class="fSent">${state.map((group,i)=>`<span>${q.items[i].word} → ${q.groups[group][2]}</span>`).join('')}<b>${state.length} / ${answer.length}</b></div>`;
    }
  }
}
