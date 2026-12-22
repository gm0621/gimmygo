import {orders,endingName} from './rain.mjs?v=55';
import {cameo} from './seascape.mjs?v=55';
import {umbrellaBadge,cloud} from './rain-art.mjs?v=55';
export {umbrellaBadge};

const friends=[
  [3,'whale','鯨魚'],[4,'fox','狐狸'],[8,'rabbit','兔子'],[12,'cat','貓'],
  [19,'seal','海豹'],[20,'horse','馬'],[24,'sheep','綿羊'],[28,'dog','小狗'],
  [35,'lion','獅子'],[37,'peacock','孔雀']
];
const counts=['zero','one','two','three','four','five','six','seven','eight','nine'];
export function showers(bits,origin,batch=0){
  const mail=orders(origin),design=parseInt(bits,2)+batch;
  return Array.from({length:5},(_,i)=>{
    const first=i*2,second=first+1;
    const a=parseInt(origin.slice(4*first,4*second),2);
    const b=parseInt(origin.slice(4*second,4*second+4),2);
    const total=4+i+(a+design)%2,side=(design+a+b+i)%2;
    const needed=1+(b+design+2*i)%(total-1);
    const answer=[needed,total-needed];
    if(side)answer.reverse();
    const pair=[first,second].map(j=>({id:friends[j][0],en:friends[j][1],zh:friends[j][2],title:mail[j].title}));
    const target=pair[side],num=counts[needed],unit=needed===1?'drop':'drops';
    const prompt=i<2?'Give the '+target.en+' '+num+' '+unit+'.':
      i<4?'Save '+num+' '+unit+' for the '+target.en+'.':
      'The '+target.en+' needs '+num+' '+unit+'. Give the rest to the '+pair[1-side].en+'.';
    const hint=target.en+' 是'+target.zh+'，'+num+' 是 '+needed+'。先分給'+target.zh+'，剩下的給'+pair[1-side].zh+'。';
    return {pair,total,side,needed,answer,prompt,hint};
  });
}
const sky='<svg viewBox="0 0 128 93" aria-hidden="true">'+cloud+'</svg>';
const drops=n=>'<span class="rainBeads" aria-hidden="true">'+'<i></i>'.repeat(n)+'</span>';
function puzzle(q,step){
  const listen=globalThis.speechSynthesis&&globalThis.SpeechSynthesisUtterance?'<button data-drip="hear">聽英文</button>':'';
  const animals=q.pair.map((pet,k)=>`<button data-drip="${k}" aria-label="給${pet.zh}一滴雨">
    ${cameo(pet.id)}<strong lang="en">${pet.en}</strong><small>${pet.title}</small>
    <b>0 滴</b>${drops(0)}</button>`).join('');
  return `<div class="rainBanner">${sky}<div><b>棉棉分雨站</b><span>第 ${step+1} 站 / 5　共 ${q.total} 滴</span></div>${listen}</div>
    <p class="rainAsk" lang="en">${q.prompt}</p>
    <div class="rainBank" aria-live="polite">剩 ${q.total} 滴 ${drops(q.total)}</div>
    <div class="rainFriends">${animals}</div>
    <p role="status">點動物送一滴雨，分完就會核對訂單。</p>
    <div class="rainTools"><button data-drip="hint">看提示</button><button data-drip="undo">收回一滴</button><button data-drip="reset">重分</button></div>`;
}
export function rainGame(bits,origin){
  return `<section class="rainGame" data-style="${bits}" data-mail="${origin}" data-round="0" data-batch="0">${puzzle(showers(bits,origin)[0],0)}</section>`;
}
const finish=bits=>`<div class="rainDone">${sky}${umbrellaBadge(bits)}<b>十張訂單都送到了！</b>
  <p>棉棉把「${endingName(bits)}」留給你。<br>下雨的時候，你想找誰一起玩？</p>
  <button data-drip="again">再送一輪新訂單</button></div>`;
export function bindRain(page,chime,speakEnglish,stopVoice){
  page.addEventListener('click',ev=>{
    const btn=ev.target.closest('[data-drip]'),game=btn?.closest('.rainGame');
    if(!game||btn.disabled)return;
    const state=game.dataset,cmd=btn.dataset.drip;
    const index=Number(state.round),bits=state.style;
    if(cmd==='again'||cmd==='next'){
      stopVoice();
      const next=cmd==='again'?0:index+1;
      if(cmd==='again')state.batch=Number(state.batch)+1;
      state.round=next;state.given='';
      game.innerHTML=next===5?finish(bits):puzzle(showers(bits,state.mail,+state.batch)[next],next);
      game.querySelector('.rainFriends button,.rainDone button').focus({preventScroll:true});
      game.scrollIntoView({block:'nearest'});
      return;
    }
    const q=showers(bits,state.mail,+state.batch)[index],status=game.querySelector('[role=status]');
    if(cmd==='hear'){speakEnglish(q.prompt);return}
    if(cmd==='hint'){status.textContent=q.hint;return}
    let history=state.given||'';
    if(cmd==='reset')history='';
    if(cmd==='undo')history=history.slice(0,-1);
    if(cmd==='0'||cmd==='1'){
      if(history.length>=q.total){status.textContent='雨滴用完了，先收回一滴或按重分。';return}
      history+=cmd;
    }
    state.given=history;
    const left=q.total-history.length,received=[...history].filter(d=>d==='0').length;
    const amounts=[received,history.length-received],diff=amounts[q.side]-q.needed;
    game.querySelector('.rainBank').innerHTML='剩 '+left+' 滴 '+drops(left);
    const animals=game.querySelectorAll('.rainFriends button');
    animals.forEach((el,k)=>{
      el.querySelector('b').textContent=amounts[k]+' 滴';
      el.querySelector('.rainBeads').outerHTML=drops(amounts[k]);
      el.setAttribute('aria-label',q.pair[k].zh+'已收到 '+amounts[k]+' 滴，點一下再給一滴');
    });
    if(left){status.textContent='還有 '+left+' 滴可以送。';return}
    const who=q.pair[q.side].zh;
    if(diff){
      status.textContent=who+(diff>0?'多了 ':'少了 ')+Math.abs(diff)+' 滴。試試收回一滴或重分。';
      return;
    }
    chime();
    animals.forEach(el=>{el.disabled=true});
    status.textContent='送對了！'+q.total+' − '+q.needed+' ＝ '+(q.total-q.needed)+'，'+q.pair[1-q.side].zh+'收到 '+(q.total-q.needed)+' 滴。';
    const tools=game.querySelector('.rainTools');
    tools.innerHTML='<button data-drip="next">'+(index===4?'回去找棉棉':'下一站')+' ›</button>';
    tools.firstElementChild.focus({preventScroll:true});
    tools.scrollIntoView({block:'nearest'});
  });
}
