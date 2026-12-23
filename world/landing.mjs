import {team,travelling,rescue,recruited,released,adopted,rescuedCosmic,tamed} from './partners.mjs?v=68';
import {portrait} from './guard-art.mjs?v=68';

// A visitor can introduce their island, but never occupies a real seat,
// earns XP or appears as an unlocked friend in the player's save.
export function beachParty(log,season){
  const seats=travelling(log).map(member=>({member,visiting:false}));
  for(let n=0;n<11&&seats.length<2;n++){
    const member=team[1+(season-1+n)%11];
    if(!seats.some(s=>s.member.n===member.n))seats.push({member,visiting:true});
  }
  return seats;
}

const roster=team.slice(1);
export function crewHint(log,count){
  if(roster.some(({n})=>!tamed(log,n)&&rescuedCosmic(log,n)))return '可收服星河守護者';
  if(roster.some(({n})=>!adopted(log,n)&&released(log,n)))return '可收服星願守護者';
  if(roster.some(({n})=>!recruited(log,n)&&rescue(log,n)))return '可收服守護者';
  if(count)return count+' 位同行 · 換隊';
  return roster.some(({n})=>log.friends[n]?.step===3)?'邀請三心好友':'認識新朋友';
}

const skies=['','day','dawn','day','night','blossom','night','dawn','dusk','day','dusk','blossom'];
export function sceneFor({episode:e,season,choosing,waiting,unlocked,teaser},plan,claimed){
  const letter=e.extra>=0;
  const label=letter?'第 '+(e.extra+1)+' 封':'第 '+e.number+' 話';
  const hiddenEnding=e.ending&&!unlocked&&!waiting;
  const sceneTitle=hiddenEnding?'你的專屬結局':e.title;
  // Long prologues name several earlier companions. Keep one complete
  // sentence on the beach and leave the full clue in the story reader.
  const clue=e.clue.length>26?e.clue.match(/^.{6,25}?[！。？]/u)?.[0]||e.clue:e.clue;
  const line=hiddenEnding?'完成三個任務，看看你的選擇帶來了什麼！':
    choosing||waiting?teaser:unlocked?'今天的故事解鎖了，來看看接下來怎麼走！':clue;
  return {
    season,theme:skies[season],title:sceneTitle,
    route:(letter?'':'第 '+season+' 季 · ')+e.series+' · '+label,
    line,action:choosing?'選擇路線':waiting?'繼續故事':'讀今日故事',
    finished:!plan.next&&claimed
  };
}

export function createLanding(read){
  const $=id=>document.getElementById(id);
  const scene=$('landing'),speech=$('crewSpeech'),host=$('islandHost'),club=$('crewClub');
  const pals=[$('guestLeft'),$('guestRight')];
  const {icon}=WorldArt;
  const stars=scene.querySelectorAll('.seaspray');
  for(const star of stars)star.innerHTML=icon('star');
  let seats,story,plan,timer,selected,voice,step;
  function silence(){
    if(!voice)return;
    voice.onend=voice.onerror=null;
    window.speechSynthesis.cancel();
    voice=null;
  }
  function speak(line){
    if($('sound').getAttribute('aria-pressed')!=='true'||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;
    voice=new SpeechSynthesisUtterance(line);
    voice.lang='zh-TW';voice.rate=.92;
    voice.onend=voice.onerror=()=>{voice=null};
    window.speechSynthesis.speak(voice);
  }
  window.addEventListener('pagehide',silence);
  window.addEventListener('hashchange',silence);
  document.addEventListener('click',e=>{if(!e.target.closest('.beachCrew'))silence()},true);
  $('chapterDoor').onclick=$('readAgain').onclick=read;
  // Close the launchpad before the existing party or dungeon dialog opens.
  club.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(b&&!b.classList.contains('close'))club.close();
  },true);
  $('makeFriends').onclick=()=>$('friendBook').click();
  $('pickTeam').onclick=()=>$('partyDoor').click();

  function reset(){
    clearTimeout(timer);silence();selected=null;
    host.removeAttribute('data-mood');
    for(const pal of pals)pal.classList.remove('speaking');
    const clue=document.createElement('span');
    clue.textContent=story.line;
    speech.replaceChildren(clue);
    speech.setAttribute('aria-label',story.line+' 查看故事');
    speech.removeAttribute('data-speaker');
  }
  function talk(i){
    const repeat=i===selected;
    reset();
    if(repeat)return;
    selected=i;
    const seat=seats[i];
    const guest=seat?.visiting,p=seat?.member;
    const subject={english:'英文',math:'數學',review:'複習'}[step?.slot];
    const tip=step?'下一關是'+subject+'，一起玩 '+step.minutes+' 分鐘吧！':
      story.finished?'三關完成！一起讀今天的故事吧！':'三關都完成了！記得領果幣喔。';
    const line=p?p.name+(guest?'（來訪）':'（Lv.'+p.level+'）')+'：'+(p.line||'我們一起用「'+p.skill+'」找線索吧！'):tip;
    const more=p?(guest?'好友任務':'查看隊伍'):subject?'顯示線索':'看故事';
    speech.textContent=line;
    speak(line);
    const link=document.createElement('b');
    link.textContent=more+' ›';speech.append(link);
    speech.setAttribute('aria-label',line+' '+more);
    speech.dataset.speaker=String(i);
    host.dataset.mood=p?'curious':'happy';
    if(p)pals[i].classList.add('speaking');
    window.dispatchEvent(new CustomEvent('gimmy-note',{detail:{hz:[659,784][i]||523,beat:240}}));
    timer=setTimeout(reset,8500);
  }
  host.onclick=()=>talk(2);
  pals.forEach((pal,i)=>pal.onclick=()=>talk(i));
  speech.onclick=()=>{
    const seat=seats[selected],hint=selected===2;
    reset();
    if(seat?.visiting)location.hash='friend-'+seat.member.n;
    else if(seat)$('partyDoor').click();
    else if(!hint||!plan.next)read();
  };
  return (next,log,chapter,claimed,action)=>{
    plan=next;
    story=sceneFor(chapter,plan,claimed);
    step=action.task;
    if(action.line)story.line=action.line;
    seats=beachParty(log,story.season);
    scene.dataset.sky=story.theme;
    stars.forEach((star,i)=>star.classList.toggle('lit',i<plan.count));
    $('chapterRoute').querySelector('span').textContent=story.route.replace(chapter.episode.series+' · ','');
    $('chapterName').textContent=story.title;
    $('chapterName').classList.toggle('compactTitle',Array.from(story.title).length>8);
    $('chapterDoor').setAttribute('aria-label',story.route+'，'+story.title+'，'+story.action);
    $('readAgain').hidden=!story.finished;
    $('readAgain').innerHTML=icon('book')+story.action;
    const island=$('storyIsle');
    island.style.setProperty('--col',story.season%4);
    island.style.setProperty('--row',Math.floor(story.season/4));
    for(const [i,{member,visiting}] of seats.entries()){
      const pal=pals[i];
      pal.innerHTML=portrait(member)+'<small></small>';
      pal.querySelector('small').textContent=visiting?'來訪':'Lv.'+member.level;
      const label=member.name+' · '+(visiting?'來訪的朋友':'同行 Lv.'+member.level);
      pal.setAttribute('aria-label',label+'，聊聊天');
      pal.title=label;
      pal.classList.toggle('visitor',visiting);
    }
    reset();
    const count=seats.filter(s=>!s.visiting).length;
    $('clubArt').innerHTML=seats.map(s=>portrait(s.member)).join('');
    $('crewHint').textContent=crewHint(log,count);
    $('dailyPlay').setAttribute('aria-label','每日小遊戲，'+$('gameTitle').textContent+'，'+$('gameHint').textContent);
    $('clubDoor').disabled=false;
    scene.hidden=false;
  };
}
