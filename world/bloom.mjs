import {endingName} from './garden.mjs?v=49';

const icons={
  water:'<path fill="#62cfff" d="M12 2Q-5 22 12 22Q29 22 12 2Z"/><path d="M8 15Q8 18 11 18" fill="none" stroke="white"/>',
  sun:'<circle cx="12" cy="12" r="6" fill="#ffcb4f"/><path d="M12 2V3M12 21V22M2 12H3M21 12H22M5 5L6 6M18 18L19 19M19 5L18 6M6 18L5 19"/>',
  wait:'<path d="M5 2H19V5Q19 9 14 12Q19 15 19 19V22H5V19Q5 15 10 12Q5 9 5 5Z" fill="#eee2ff"/><path d="M8 6H16L12 10ZM8 19L12 15L16 19Z" fill="#9859c5" stroke="none"/>'
};
const labels={water:'澆水',sun:'陽光',wait:'等一等'};

export function flower(code,step=3){
  const [boat,blue,round,travel]=[...code].map(Number);
  const color=blue?'#63cfff':'#ffbb3e',rim=blue?'#5867bb':'#ba5530';
  const petals=Array.from({length:round?8:5},(_,i)=>{
    const angle=i*360/(round?8:5);
    const path=round?'M0 0C-28 -39 28 -39 0 0Z':'M0 0L-16 -22L-7 -20L0 -34L7 -20L16 -22Z';
    return `<g transform="rotate(${angle})"><path d="${path}" fill="${color}" stroke="${rim}" stroke-width="2.2"/><path d="M0 -21V-9" stroke="white" opacity=".55"/></g>`;
  }).join('');
  const core=travel?'<path d="M0 -13L4 -5L13 -4L7 3L8 12L0 7L-8 12L-7 3L-13 -4L-4 -5Z" fill="#fff99d"/>':'<path d="M0 10Q-22 -5 -10 -10Q-4 -13 0 -7Q4 -13 10 -10Q22 -5 0 10Z" fill="#ff7294"/>';
  const pot=boat?'<path d="M11 76Q53 92 110 72Q100 115 54 111Q20 107 11 76Z" fill="#7ed58b"/><path d="M32 91Q69 103 102 82M72 96L84 106M51 96L40 103" stroke="#258962" fill="none"/>':
    '<path d="M24 81Q25 110 40 112H80Q95 109 96 81Z" fill="#efa761"/><path d="M32 94H88M48 84L49 107M72 84L71 107" stroke="#b96a3f"/><rect x="21" y="77" width="78" height="11" rx="5" fill="#ffdd83"/>';
  const bud=step===0?'<ellipse cx="60" cy="65" rx="14" ry="18" fill="#fed487"/><path d="M54 61V63M66 61V63M57 68Q60 72 63 68" fill="none"/>':
    `<path d="M60 80V${step===1?62:37}" stroke="#219663" stroke-width="7"/>
    <path d="M60 73Q29 79 25 52Q49 47 60 73Q71 47 95 52Q91 79 60 73" fill="#66d578" stroke="#217354"/>
    ${step===1?'':step===2?'<path d="M60 53Q36 43 60 18Q84 43 60 53Z" fill="'+color+'"/><path d="M60 54Q38 58 39 36L60 48L81 36Q82 58 60 54" fill="#61bf68"/>':
      '<g transform="translate(60 37)">'+petals+'<circle r="16" fill="#fff6df"/>'+core+'</g>'}`;
  return `<svg viewBox="0 0 120 120" aria-hidden="true" stroke="#482f51" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="60" cy="111" rx="46" ry="6" fill="#482f5122" stroke="none"/>${bud}${pot}</svg>`;
}
export const bloomBadge=code=>'<span class="bloomBadge">'+flower(code)+'</span>';

// This is a repeatable activity. The flower itself was earned at the ending.
export function care(code){
  const water=code[0]==='1'?2:1,light=code[1]==='1'?1:2;
  return [
    {key:'water',count:water,ask:'Water 是水。請幫點點澆水 '+water+' 次。'},
    {key:'sun',count:light,ask:'Sun 是太陽。還要 '+light+' 束陽光，花苞就會長出來。'},
    {key:'wait',count:1,ask:'Wait 是等待。最後，陪點點安靜一拍。'}
  ];
}
export function nursery(code){
  return `<section class="nursery" data-flower="${code}" aria-label="點點的小花園">
    <div class="budView">${flower(code,0)}</div>
    <div class="budText"><b>種出你的結局花</b><span role="status">${care(code)[0].ask}</span></div>
    <div class="budTools">${Object.keys(icons).map(key=>`<button data-care="${key}"><svg viewBox="0 0 24 24" aria-hidden="true" stroke="#30274b" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${icons[key]}</svg>${labels[key]}</button>`).join('')}</div>
    <button class="again" data-care="again" hidden>再種一次</button>
  </section>`;
}
export function bindGarden(page,chime){
  page.addEventListener('click',ev=>{
    const tap=ev.target.closest('[data-care]');
    if(!tap)return;
    const box=tap.closest('[data-flower]'),code=box.dataset.flower;
    const actions=care(code),status=box.querySelector('[role=status]');
    let stage=Number(box.dataset.stage||0),n=Number(box.dataset.times||0);
    const task=actions[stage];
    if(tap.dataset.care==='again'){
      stage=0;n=0;
    }else if(!task)return;
    else if(task.key!==tap.dataset.care){
      status.textContent='再試試！'+task.ask+' 按「'+labels[task.key]+'」。';
      return;
    }else if(++n<task.count){
      box.dataset.times=n;
      status.textContent='已經有 '+n+' 份，還差 '+(task.count-n)+' 份。再按「'+labels[task.key]+'」。';
      return;
    }else{stage++;n=0;chime()}
    box.dataset.stage=stage;box.dataset.times=n;
    box.querySelector('.budView').innerHTML=flower(code,stage);
    const done=stage===actions.length;
    box.querySelector('.budTools').hidden=done;
    box.querySelector('.again').hidden=!done;
    box.querySelector('b').textContent=done?endingName(code)+'開了！':'種出你的結局花';
    status.textContent=done?'點點說「謝謝你，願意等我慢慢長大。」':actions[stage].ask;
    if(done||!stage)box.querySelector(done?'.again':'[data-care="water"]').focus({preventScroll:true});
  });
}
