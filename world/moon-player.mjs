// The four decisions set the opening, footsteps, pulse and cadence.
// Earlier memories add a backing note to each two-beat phrase.
const notes=['休','Do','Re','Mi','Sol','La','高 Do'];
const pitch=[0,392,440,493.88,587.33,659.25,783.99];
export function score(bits,origin){
  const melody=[...(bits[0]==='0'?[1,3]:[4,3]),...(bits[1]==='0'?[2,1]:[4,5]),
    ...(bits[2]==='0'?[4,3]:[2,4]),0,bits[3]==='0'?1:6];
  const bass=[0,2,4,5,7,9,12,14];
  return melody.map((key,i)=>{
    const k=Math.floor(i/2);
    const chord=4*Number(origin[k])+2*Number(origin[4+k])+Number(origin[8+k]);
    return {key,hz:pitch[key],beat:bits[2]==='0'?350:485,
      // The fourth harmony belongs on the closing note, after the rest.
      low:key&&(i%2===0||i===7)?196*2**(bass[chord]/12):0};
  });
}

export function player(bits,origin){
  const track=score(bits,origin);
  return `<section class="moonMusic" data-bits="${bits}" data-origin="${origin}" aria-label="我的月光唱片">
    <div class="moonKeys">${track.map(({key},i)=>`<button data-beat="${i}" class="note${key}" aria-label="第 ${i+1} 拍 ${notes[key]}" disabled>${notes[key]}</button>`).join('')}</div>
    <div class="moonActions"><button data-play="play">▶ 聽唱片</button><button data-play="learn">換我演奏</button></div>
    <small role="status">第 7 拍，留給小休。${bits[2]==='0'?'準備跟著跳！':'一起慢慢搖。'}</small>
  </section>`;
}

// Start only on an explicit tap. Reuse the island's audio output and
// leave muted visitors a visual beat and a complete playable sequence.
export function bindPlayer(page,dialog){
  let timer,step=-1,playing=false;
  const stop=()=>{
    clearTimeout(timer);playing=false;step=-1;
    window.dispatchEvent(new Event('gimmy-silence'));
  };
  dialog.addEventListener('close',stop);
  page.addEventListener('click',event=>{
    const tap=event.target.closest('button');
    const panel=tap?.closest('.moonMusic');
    if(!panel||tap.disabled)return;
    const track=score(panel.dataset.bits,panel.dataset.origin);
    const keys=[...panel.querySelectorAll('[data-beat]')];
    const status=panel.querySelector('small'),play=panel.querySelector('[data-play="play"]');
    const muted=document.getElementById('sound').getAttribute('aria-pressed')==='false'||!window.AudioContext;
    const paint=(i,done=false)=>keys.forEach((el,k)=>{
      el.classList.toggle('on',k===i);
      el.classList.toggle('done',done&&k<i);
      el.disabled=step<0;
    });
    const sound=i=>{
      if(!muted&&track[i].key)window.dispatchEvent(new CustomEvent('gimmy-note',{detail:track[i]}));
    };
    const reset=()=>{stop();play.textContent='▶ 聽唱片';paint(-1)};
    if(tap.dataset.play==='play'){
      if(playing){reset();status.textContent='停下來了。想再聽一次嗎？';return}
      reset();playing=true;play.textContent='■ 停止';
      let cursor=0;
      const tick=()=>{
        if(!panel.isConnected||!dialog.open){stop();return}
        if(cursor===track.length){reset();status.textContent='曲終！換你跟著亮起的格子演奏。';return}
        const {beat,key}=track[cursor];
        paint(cursor);sound(cursor);
        status.textContent=(muted?'靜音節拍 · ':'')+(key?'第 '+(cursor+1)+' 拍　'+notes[key]:'第 7 拍　噓，和小休一起停一拍。');
        cursor++;
        timer=setTimeout(tick,beat);
      };
      tick();
    }else if(tap.dataset.play==='learn'){
      reset();step=0;paint(0,true);keys[0].focus({preventScroll:true});
      status.textContent='照順序點亮起的格子。遇到「休」，點一下讓它安靜一拍。';
    }else if(step>=0){
      if(Number(tap.dataset.beat)!==step){status.textContent='再找找，下一個是第 '+(step+1)+' 拍。';return}
      sound(step);step++;
      if(step===track.length){
        step=-1;paint(track.length,true);
        status.textContent='合奏成功！小休說「謝謝你替我留了一拍！」';
      }else{
        paint(step,true);keys[step].focus({preventScroll:true});
        status.textContent=step===6?'輪到小休了！點「休」，停一拍。':step===7?'最後一拍，一起收尾！':'第 '+(step+1)+' 拍　'+notes[track[step].key];
      }
    }
  });
  return stop;
}
