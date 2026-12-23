// The portrait belongs to the current lesson, never to the player's log.
(() => {
  'use strict';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const faces=new WeakMap();
  let active,unbind,frame,uid=0;
  function portrait(host){
    const root=host.closest('dialog,#desk,.paper,.seaTask,.question,#stage,#lesson');
    if(!root)return;
    let svg=root.querySelector('svg.ggTeacher,.mascot svg.fruit,.award svg.fruit');
    if(!svg&&typeof WorldArt!=='undefined'){
      const old=root.querySelector('.seaAsk img,.coachLine img,.guidePortrait,.coach img,.guide img,.train-top img');
      const temp=document.createElement('div');
      const suit={scarf:'#008f80',brooch:'',crown:''};
      temp.innerHTML=WorldArt.fruit({hat:0,scarf:0},0,suit);
      svg=temp.firstElementChild;
      svg.classList.remove('fruit');
      if(old)old.replaceWith(svg);
      else host.prepend(svg);
    }
    if(!svg)return;
    if(!svg.classList.contains('ggTeacher')){
      const id='ggPeel'+(++uid);
      svg.classList.add('ggTeacher');
      svg.querySelector('[fill="url(#orange)"]').setAttribute('fill','url(#'+id+')');
      svg.insertAdjacentHTML('afterbegin',`<defs><radialGradient id="${id}" cx=".38" cy=".24" r=".8">
        <stop stop-color="#fff08b"/><stop offset=".44" stop-color="#ffbf27"/><stop offset=".83" stop-color="#ff9010"/><stop offset="1" stop-color="#f67210"/>
        </radialGradient></defs>`);
      svg.querySelector('.smile').innerHTML=`<path class="jaw" fill="#632513" d="M76 94Q87 104 98 94"/>
        <path class="tongue" fill="#ff9c93" stroke="none" d="M79 101Q87 96 95 101Q87 112 79 101"/>`;
      svg.querySelector('.eyes').insertAdjacentHTML('afterend',`<g class="ggBrows" stroke="#a85416" fill="none" stroke-width="3.7"><path d="M55 66 Q62 60 70 65"/><path d="M102 65 Q110 60 118 66"/></g>
        <path class="ggWink" d="M100 84Q109 74 119 82" stroke="#492511" stroke-width="5" fill="none"/>
        <g class="ggShine" fill="#fff9d7" stroke="none"><circle cx="50" cy="94" r="1.8"/><circle cx="119" cy="94" r="1.8"/></g>`);
      svg.insertAdjacentHTML('beforeend',`<g class="ggSigns" stroke-width="3">
        <g class="ggStars" fill="#ffdc48" stroke="#fffbe0"><path d="M15 30l4 11 10 4-10 4-4 12-4-12-11-4 11-4Z"/><path d="M151 10l4 12 11 4-11 4-4 12-4-12-10-4 10-4Z"/><path d="M133 6l1 5 6 2-6 2-1 5-2-5-5-2 5-2Z"/></g>
        <g class="ggBulb"><path d="M13 54C13 47 5 47 5 37a13 13 0 0 1 26 0c0 10-8 10-8 17Z" fill="#fff496" stroke="#a96916"/><path d="M14 58h8m-6 5h4" stroke="#e1f9ff" stroke-width="4"/><path d="M18 49V39l-5-4m5 4 5-4" fill="none" stroke="#fa951e"/><path stroke="#ffda50" d="M18 17v-6M5 22l-4-4m30 4 5-5"/></g>
        <path class="ggHeart" fill="#ff7395" stroke="#fff2ee" d="M18 60C12 54 0 47 1 38Q5 24 18 35Q31 23 35 38C36 47 24 55 18 60Z"/>
        <path class="ggCurious" d="M6 38C6 23 31 23 29 38Q29 44 22 47Q17 49 17 54M17 63v.3" stroke="#ffea96" stroke-width="7" fill="none"/>
      </g>`);
    }
    const face={host,svg,jaw:svg.querySelector('.jaw'),tongue:svg.querySelector('.tongue')};
    faces.set(host,face);
    return face;
  }
  function mouth(face,n){
    if(!face||face.level===n)return;
    face.level=n;
    const wide=face.svg.dataset.feeling==='win'||face.svg.dataset.feeling==='proud';
    const r=wide?14:9+n*.56,h=3+n*2.5;
    face.jaw.setAttribute('d',n?
      `M${87-r} 93 Q87 98 ${87+r} 93 C${87+r} ${93+h} ${87-r} ${93+h} ${87-r} 93Z`:
      `M${87-r} 94 Q87 ${wide?110:103} ${87+r} 94`);
    face.jaw.setAttribute('fill',n?'#572314':'none');
    face.tongue.style.display=n>3?'inline':'none';
    if(n>3){
      const y=93+h*.6;
      face.tongue.setAttribute('d',`M80 ${y} Q87 ${y-5} 94 ${y} Q87 ${y+h*.25} 80 ${y}`);
    }
    face.svg.dataset.jaw=String(n);
  }
  function pose(host,feeling){
    const face=faces.get(host)||portrait(host);
    if(!face)return;
    const svg=face.svg;
    if(svg.dataset.feeling===feeling&&!reduced.matches&&svg.getAnimations){
      // Restart a single gesture when two consecutive responses are alike.
      for(const a of svg.getAnimations({subtree:true})){
        if(a.animationName?.startsWith('gg')&&a.effect.getTiming().iterations!==Infinity)a.currentTime=0;
      }
    }
    svg.dataset.feeling=feeling;
    face.level=-1;
    mouth(face,0);
  }
  function rest(){
    if(frame)cancelAnimationFrame(frame);
    frame=0;
    if(active){
      mouth(active,0);
      active.svg.removeAttribute('data-talking');
      active.host.classList.remove('talking');
      active=null;
    }
    document.body?.removeAttribute('data-speaking');
  }
  function stop(){
    unbind?.();unbind=null;
    rest();
  }
  function animate(host,level){
    const face=faces.get(host);
    if(!face||!face.svg.isConnected)return;
    active=face;
    face.svg.dataset.talking='true';
    host.classList.add('talking');
    document.body.dataset.speaking='';
    function tick(now){
      if(!face.svg.isConnected||!host.isConnected||document.hidden)return stop();
      if(reduced.matches){mouth(face,0);frame=0;return}
      mouth(face,level(now));
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
  // Match audio time, including buffering, replay and slow playback. For
  // browser voices there is no PCM stream. Approximate syllables between
  // word boundaries, using the voice's own start, pause and end events.
  function watch(source,host=document.querySelector('dialog[open] .goVoice')||document.querySelector('.goVoice')){
    stop();
    if(!faces.has(host)||!source?.addEventListener)return;
    const audio=typeof source.currentTime==='number';
    const url=audio?new URL(source.src||source.currentSrc,document.baseURI):null;
    const track=url&&window.GimmyTracks?.[url.pathname.split('/').slice(-3).join('/')];
    let origin=0,word=0;
    const events={};
    const boundary=e=>{origin=performance.now();word=e.charIndex||0};
    const start=()=>{
      rest();origin=performance.now();
      animate(host,now=>{
        if(audio){
          const time=source.currentTime;
          if(track)return Number(track[Math.floor(time*25)])||0;
          return Math.round(Math.abs(Math.sin(time*14))*5.5);
        }
        const beat=(now-origin)*(source.rate||1)/205;
        const pulse=beat%1;
        const accent=1+((word+Math.floor(beat))%3);
        return Math.round((4+accent)*Math.sin(Math.PI*Math.min(pulse*1.22,1)));
      });
    };
    if(audio)Object.assign(events,{playing:start,waiting:rest,pause:rest,ended:stop,error:stop});
    else Object.assign(events,{start,boundary,pause:rest,resume:start,end:stop,error:stop});
    for(const [name,fn] of Object.entries(events))source.addEventListener(name,fn);
    unbind=()=>{for(const [name,fn] of Object.entries(events))source.removeEventListener(name,fn)};
  }
  window.GimmyTeacher={pose,watch,stop};
})();
