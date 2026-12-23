import {cosmicStages,cosmicPreview,cosmicSpell} from './cosmos.mjs?v=68';
import {guardians,auraName,validGuardian,realmOf,thresholds,pactName} from './guardians.mjs?v=68';
import {previewWish,wishLevels,wishSpell,starSpell,starForm,novaForm,starRanks} from './wishkeepers.mjs?v=68';
// Indexed by island. The second tool is unlocked at level three.
export const team=[null,
  [3,'星鯨王','回聲探測','排除一個 Boss 或信箱的干擾選項，平時用回聲拆句。','潮汐領航員',10,'聽，海浪把你的腳步聲送回來了！'],
  [4,'風鈴狐','慢速風鈴','把長句放慢，聽清楚每一個字。','乘風信使',3,'我把風收進鈴鐺，陪你慢慢走。'],
  [9,'薄荷熊','彩雲畫筆','點選題目裡的關鍵字，塗上不同顏色。','彩虹畫師',9,'今天的雲，像不像我們的腳印？'],
  [12,'鈴尾貓','月光節拍','跟著音符，逐拍讀完題目。','月夜指揮家',2,'答對一題，我的尾巴就多一個音符！'],
  [16,'春芽刺蝟','萌芽三步','把解題分成三個步驟，每想通一步就種一朵花。','花園守護者',6,'走過的地方，明天都會冒出小芽。'],
  [20,'星砂天馬','星砂畫板','用手指畫圖、列算式，想重畫就清空。','銀河繪圖師',7,'星圖還有空白，留給我們一起畫！'],
  [24,'麥穗小羊','麵包算盤','用整袋和單顆麵包練習加減、進位和退位。','晨光烘焙師',5,'帶了熱麵包，數數看要分給幾位朋友？'],
  [28,'發條柴犬','專心沙漏','跟著沙漏呼吸，再挑戰一次。','時間探險家',4,'汪！停一下，你就能聽見自己的心跳。'],
  [32,'摺紙浣熊','摺紙記憶','寫下想法、摺起來，試著憑記憶再說一次。','紙翼船長',8,'我摺了兩艘船，一艘給你，一艘給我！'],
  [36,'竹編小熊貓','線索燈籠','逐盞點亮數字、英文和單位，找出題目線索。','萬燈使者',11,'把燈提得高高的，連小路都看得清。'],
  [40,'雨衣小鴨','雙語小傘','翻開數字、方向、顏色和運算的中英對照卡。','晴雨博士',1,'水窪裡多了一雙腳印，我們出發吧！']
].map((row,n)=>{
  if(!row)return null;
  const [art,name,skill,info,title,bonus,line]=row;
  return {n,art,name,skill,info,title,bonus,line};
});
export const milestones=[0,3,8,16,26];
export const unlocked=(log,n)=>Number.isInteger(n)&&!!team[n]&&log?.friends?.[n]?.step===3;
// Original story APIs only see the island friends. A guardian is the other
// seat in the same timestamped selection, never a third passenger.
export const recruited=(log,id)=>validGuardian(id)&&realmOf(log?.keepers?.[id])===id&&clearedVault(log,log.keepers[id]);
export function rescue(log,id){
  if(!validGuardian(id))return '';
  return Object.keys(log.duets||{}).find(key=>realmOf(key)===id&&clearedVault(log,key))||'';
}
export function recruit(log,key){
  const id=realmOf(key);
  if(!id||!clearedVault(log,key)||recruited(log,id))return false;
  (log.keepers??={})[id]=key;
  return true;
}
export function escort(log){
  const two=typeof log?.partner==='string'&&/^g([1-9]|1[01])\+g([1-9]|1[01]):[1-9]\d{0,14}$/.exec(log.partner);
  if(two&&two[1]!==two[2]&&recruited(log,+two[1])&&recruited(log,+two[2]))
    return {id:+two[1],second:+two[2],ally:0};
  const m=typeof log?.partner==='string'&&/^(?:([1-9]|1[01])\+)?g([1-9]|1[01]):[1-9]\d{0,14}$/.exec(log.partner);
  return m&&(!m[1]||unlocked(log,+m[1]))&&recruited(log,+m[2])?{id:+m[2],ally:+m[1]||0}:null;
}
export function invite(log,id,ally=0,now=Date.now()){
  if(!recruited(log,id)||(ally!==0&&!unlocked(log,ally))||!Number.isSafeInteger(now)||now<=0||now>=1e15)return false;
  const current=escort(log);
  if(!current?.second&&current?.id===id&&current.ally===ally)return false;
  log.partner=(ally?ally+'+':'')+'g'+id+':'+now;
  return true;
}
export function crew(log){
  const guard=escort(log);
  if(guard)return guard.ally?[guard.ally]:[];
  const match=typeof log?.partner==='string'&&/^([1-9]|1[01])(?:\+([1-9]|1[01]))?:[1-9]\d{0,14}$/.exec(log.partner);
  if(!match)return [];
  const ids=match[2]?[+match[1],+match[2]]:[+match[1]];
  return ids[0]!==ids[1]&&ids.every(n=>unlocked(log,n))?ids:[];
}
export const active=log=>crew(log)[0]||0;
// Keep the order of the portraits, but store a single story and XP receipt
// for the unordered pair, even if two devices picked it in opposite orders.
export const pairKey=ids=>ids.length===2?[...ids].sort((a,b)=>a-b).join('-'):'';
export function twinKey(log){
  const g=escort(log);
  return g?.second?pairKey([g.id,g.second]):'';
}
export function teamUp(log,a,b,now=Date.now()){
  if(a===b||!recruited(log,a)||!recruited(log,b)||twinKey(log)===pairKey([a,b])||
     !Number.isSafeInteger(now)||now<=0||now>=1e15)return false;
  log.partner='g'+a+'+g'+b+':'+now;
  return true;
}
export function assemble(log,ids,now=Date.now()){
  if(!Array.isArray(ids)||ids.length>2||new Set(ids).size!==ids.length||
    !ids.every(n=>unlocked(log,n))||!Number.isSafeInteger(now)||now<=0||now>=1e15)return false;
  if(!escort(log)&&!wishCrew(log)&&!cosmicCrew(log)&&(ids.join('+')===crew(log).join('+')||pairKey(ids)&&pairKey(ids)===pairKey(crew(log))))return false;
  log.partner=ids.length?ids.join('+')+':'+now:'';
  return true;
}
export const choose=(log,n,now)=>assemble(log,n===0?[]:[n],now);
export function finishDuo(log,selection,key){
  if(!key||log.partner!==selection||pairKey(crew(log))!==key||log.duets?.[key]?.step!==1)return false;
  log.duets[key].step=2;
  return true;
}
export function displayFlag(log,key){
  if(typeof key!=='string')return false;
  if(key!==''&&(!/^(?:[1-9]|10)-(?:[2-9]|1[01])$/.test(key)||log.duets?.[key]?.step!==2||
    !key.split('-').every(n=>unlocked(log,+n))))return false;
  if(log.pennant===key)return false;
  log.pennant=key;
  return true;
}
const points={isle:1,trip:2,mail:2,play:1,boss:6};
export const bondStages=[
  [0,'相識','合體接力'],[3,'合拍','交換領隊'],[6,'同心','雙星筆記'],[10,'閃耀','線索互傳']
];
// Derive progress from independently merged receipts, never from cached totals.
// v59 recorded the pair for tasks and Boss wins, but only individuals for islands.
export function bond(log,key=pairKey(crew(log))){
  const valid=typeof key==='string'&&/^([1-9]|10)-([2-9]|1[01])$/.exec(key);
  if(!valid||+valid[1]>=+valid[2]||!unlocked(log,+valid[1])||!unlocked(log,+valid[2]))return null;
  const story=log.duets?.[key];
  const islands=team.slice(1).filter(t=>story?.islands?.[t.n]===true).map(t=>t.n);
  let tasks=0,boss=0;
  for(const [receipt,owner] of Object.entries(log.outings||{})){
    if(owner!==key)continue;
    if(/^boss-\d{1,6}-(?:[1-9]|1[01])$/.test(receipt))boss+=points.boss;
    else if(/^(?:trip-\d{1,6}-(?:english|math|review)|mail-\d{1,6}-[012]|play-\d{1,6}-[123])$/.test(receipt))tasks+=points[receipt.split('-')[0]];
  }
  const total=islands.length+tasks+boss;
  const level=bondStages.filter(([goal])=>goal<=total).length;
  const next=bondStages[level];
  const ready=!next&&story?.step===2;
  return {key,total,islands,tasks,boss,level,next,ready,won:ready&&story.encore===true};
}
export function finishEncore(log,selection,key){
  const stats=bond(log,key);
  if(!stats?.ready||stats.won||selection!==log.partner||pairKey(crew(log))!==key)return false;
  log.duets[key].encore=true;
  return true;
}
export function clearedVault(log,key){
  return bond(log,key)?.level===4&&log.duets?.[key]?.vault?.step===4;
}
export function hasSuit(log,code){
  if(typeof code==='string'&&code.startsWith('twin-'))return !!resonance(log,code.slice(5))?.step;
  return typeof code==='string'&&(code.startsWith('vault-')?clearedVault(log,code.slice(6)):!!bond(log,code)?.won);
}
export function wearSuit(log,key){
  if(typeof key!=='string'||log.suit===key||key!==''&&!hasSuit(log,key))return false;
  log.suit=key;
  return true;
}
export function profile(log,n=active(log)){
  if(!unlocked(log,n))return null;
  let xp=0,islands=0;
  for(const [key,owner] of Object.entries(log.outings||{})){
    if(owner!==n&&!(typeof owner==='string'&&owner.split('-').includes(String(n))))continue;
    const kind=key.split('-')[0];
    if(kind==='isle')islands++;
    xp+=points[kind]||0;
  }
  const level=milestones.filter(goal=>xp>=goal).length;
  const goal=milestones[level];
  return {...team[n],xp,islands,level,goal,percent:goal?100*(xp-milestones[level-1])/(goal-milestones[level-1]):100};
}
function growth(log,tag,thresholds){
  let xp=0,islands=0;
  for(const [key,owner] of Object.entries(log.outings||{})){
    if(owner!==tag&&!(typeof owner==='string'&&owner.split('-').includes(tag)))continue;
    const kind=key.split('-')[0];
    xp+=points[kind]||0;
    if(kind==='isle')islands++;
  }
  const level=thresholds.filter(t=>xp>=t).length,goal=thresholds[level];
  return {xp,islands,level,goal,percent:goal?100*(xp-thresholds[level-1])/(goal-thresholds[level-1]):100};
}
export function spirit(log,id=escort(log)?.id){
  if(!recruited(log,id))return null;
  const progress=growth(log,'g'+id,thresholds);
  const code=log.auras?.[id],aura=code&&hasAura(log,id,code)?code:'';
  return {...guardians[id],source:log.keepers[id],...progress,
    aura,name:aura?auraName(id,aura):guardians[id].forms[progress.level-1]};
}
// Wish boss IDs live in a separate namespace from both friends and guardians.
// The original gate remains the authority for ownership, including v64 saves.
export const adopted=(log,wish)=>validGuardian(wish)&&realmOf(log?.wishkeepers?.[wish])===wish&&gateStep(log,log.wishkeepers[wish])===4;
export function released(log,wish){
  if(!validGuardian(wish))return '';
  return Object.keys(log.twins||{}).find(key=>realmOf(key)===wish&&gateStep(log,key)===4)||'';
}
export function adopt(log,key){
  const wish=realmOf(key);
  if(!wish||gateStep(log,key)!==4||adopted(log,wish))return false;
  (log.wishkeepers??={})[wish]=key;
  return true;
}
export function wishCrew(log){
  const pair=typeof log?.partner==='string'&&/^w([1-9]|1[01])\+w([1-9]|1[01]):[1-9]\d{0,14}$/.exec(log.partner);
  if(pair&&pair[1]!==pair[2]&&adopted(log,+pair[1])&&adopted(log,+pair[2]))
    return {wish:+pair[1],second:+pair[2],guard:0};
  const m=typeof log?.partner==='string'&&/^w([1-9]|1[01])(?:\+g([1-9]|1[01]))?:[1-9]\d{0,14}$/.exec(log.partner);
  return m&&adopted(log,+m[1])&&(!m[2]||recruited(log,+m[2]))?{wish:+m[1],guard:+m[2]||0}:null;
}
export function befriend(log,wish,guard=0,now=Date.now()){
  if(!adopted(log,wish)||guard!==0&&!recruited(log,guard)||!Number.isSafeInteger(now)||now<=0||now>=1e15)return false;
  const current=wishCrew(log);
  if(!current?.second&&current?.wish===wish&&current.guard===guard)return false;
  log.partner='w'+wish+(guard?'+g'+guard:'')+':'+now;
  return true;
}
export function wishProfile(log,wish=wishCrew(log)?.wish){
  if(!adopted(log,wish))return null;
  const progress=growth(log,'w'+wish,wishLevels);
  const p={...previewWish(wish,progress.level,log.wishkeepers[wish]),...progress};
  const look=log.starLooks?.[wish];
  const mate=look&&starMate(log,wish,look);
  if(!mate)return p;
  const nova=look.startsWith('nova-');
  return {...p,starMate:mate,nova,name:nova?novaForm(wish,mate):starForm(wish,mate)};
}
function earnMixed(log,current,key,kind,leader,island,gain){
  const {wish,guard,cosmic}=current,tag=cosmic?'c'+cosmic:'w'+wish,visit=kind==='isle';
  if(visit?leader!==tag:log.outings[key])return '';
  const stamps=[[tag,cosmic?cosmicProfile(log,cosmic):wishProfile(log,wish)]];
  if(cosmic&&wish)stamps.push(['w'+wish,wishProfile(log,wish)]);
  if(guard)stamps.push(['g'+guard,spirit(log,guard)]);
  // New companions can still earn an island stamp when their escort has one.
  const fresh=stamps.filter(([name])=>!visit||!log.outings['isle-'+name+'-'+island]);
  if(visit){
    for(const [name] of fresh)log.outings['isle-'+name+'-'+island]=name;
  }else log.outings[key]=stamps.map(([name])=>name).join('-');
  return fresh.map(([,p])=>{
    const after=p.cosmic?cosmicProfile(log,cosmic):p.wish?wishProfile(log,wish):spirit(log,guard);
    return p.name+' 經驗 +'+gain+(after.level>p.level?'　進化成「'+after.forms[after.level-1]+'」！':'');
  }).join(' · ');
}
// 'c' and 'w' distinguish a galaxy boss from a wish boss with the same
// number. They may travel together, but never gain each other's island XP.
const cosmicLevels=cosmicStages.map(([n])=>n);
export const tamed=(log,id)=>validGuardian(id)&&realmOf(log?.cosmos?.[id])===id&&galaxyStep(log,log.cosmos[id])===4;
export function rescuedCosmic(log,id){
  if(!validGuardian(id))return '';
  return Object.keys(log.starPairs||{}).find(k=>realmOf(k)===id&&galaxyStep(log,k)===4)||'';
}
export function tame(log,key){
  const id=realmOf(key);
  if(!id||galaxyStep(log,key)!==4||tamed(log,id))return false;
  (log.cosmos??={})[id]=key;
  return true;
}
export function cosmicCrew(log){
  const m=typeof log?.partner==='string'&&/^c([1-9]|1[01])(?:\+w([1-9]|1[01]))?:[1-9]\d{0,14}$/.exec(log.partner);
  return m&&tamed(log,+m[1])&&(!m[2]||adopted(log,+m[2]))?{cosmic:+m[1],wish:+m[2]||0}:null;
}
export function followCosmic(log,id,wish=0,now=Date.now()){
  if(!tamed(log,id)||wish!==0&&!adopted(log,wish)||!Number.isSafeInteger(now)||now<=0||now>=1e15)return false;
  const current=cosmicCrew(log);
  if(current?.cosmic===id&&current.wish===wish)return false;
  log.partner='c'+id+(wish?'+w'+wish:'')+':'+now;
  return true;
}
export function cosmicProfile(log,id=cosmicCrew(log)?.cosmic){
  if(!tamed(log,id))return null;
  const progress=growth(log,'c'+id,cosmicLevels);
  return {...cosmicPreview(id,progress.level,log.cosmos[id]),...progress};
}
export function travelling(log){
  const sky=cosmicCrew(log);
  if(sky){
    const members=[cosmicProfile(log,sky.cosmic)];
    if(sky.wish)members.push(wishProfile(log,sky.wish));
    return members;
  }
  const stars=wishCrew(log);
  if(stars){
    const members=[wishProfile(log,stars.wish)];
    if(stars.second)members.push(wishProfile(log,stars.second));
    if(stars.guard)members.push(spirit(log,stars.guard));
    return members;
  }
  const group=crew(log).map(n=>profile(log,n)),g=spirit(log);
  if(g)group.push(g);
  const second=escort(log)?.second;
  if(second)group.push(spirit(log,second));
  return group;
}
export function pact(log){
  const sky=cosmicCrew(log);
  if(sky?.wish)return {...sky,skill:cosmicSpell(sky.cosmic,sky.wish),level:cosmicProfile(log,sky.cosmic).level};
  const stars=wishCrew(log);
  if(stars?.second)return starBond(log);
  if(stars?.guard)return {...stars,skill:wishSpell(stars.wish,stars.guard),level:wishProfile(log,stars.wish).level};
  const current=escort(log);
  if(current?.second)return resonance(log);
  return current?.ally?{ally:current.ally,guard:spirit(log,current.id),skill:pactName(current.ally,current.id)}:null;
}
// Pair stamps track first visits together, even if both guardians visited solo.
// Daily tasks share one receipt across all teams. Each member gains XP once.
export const twinRanks=[[0,'星光接力'],[3,'雙向傳送'],[8,'雙星合成']];
const pairOwner=(key,prefix)=>prefix+key.replace('-','-'+prefix);
export function resonance(log,key=twinKey(log)){
  return pairProgress(log,key,false);
}
export function starKey(log){
  const p=wishCrew(log);
  return p?.second?pairKey([p.wish,p.second]):'';
}
export function linkStars(log,a,b,now=Date.now()){
  if(a===b||!adopted(log,a)||!adopted(log,b)||starKey(log)===pairKey([a,b])||
     !Number.isSafeInteger(now)||now<=0||now>=1e15)return false;
  log.partner='w'+a+'+w'+b+':'+now;
  return true;
}
export function starBond(log,key=starKey(log)){
  return pairProgress(log,key,true);
}
function pairProgress(log,key,stars){
  if(!realmOf(key))return null;
  const ids=key.split('-').map(Number),has=stars?adopted:recruited;
  if(!ids.every(id=>has(log,id)))return null;
  const ranks=stars?starRanks:twinRanks,owner=pairOwner(key,stars?'w':'g');
  const story=(stars?log.starPairs:log.twins)?.[key];
  const islands=team.slice(1).filter(t=>story?.islands?.[t.n]===true).map(t=>t.n);
  let total=islands.length;
  for(const [receipt,who] of Object.entries(log.outings||{})){
    if(who===owner)total+=points[receipt.split('-')[0]]||0;
  }
  const level=ranks.filter(([goal])=>goal<=total).length;
  const step=[1,2].includes(story?.step)&&story.step<level?story.step:0;
  const skill=stars?starSpell(ids):ids.map(n=>guardians[n].spell).join('・');
  return {key,ids,total,islands,skill,level,step,next:ranks[level]};
}
export function finishStar(log,selection,key,chapter){
  const stats=starBond(log,key);
  if(!stats||key!==starKey(log)||selection!==log.partner||chapter!==stats.step+1||chapter>=stats.level)return false;
  ((log.starPairs??={})[key]??={}).step=chapter;
  return true;
}
export function galaxyStep(log,key=starKey(log)){
  if(starBond(log,key)?.level!==3)return -1;
  const step=log.starPairs?.[key]?.galaxy?.step;
  return [1,2,3,4].includes(step)?step:0;
}
function starMate(log,wish,look){
  if(typeof look!=='string')return 0;
  const nova=look.startsWith('nova-'),key=nova?look.slice(5):look;
  const r=starBond(log,key);
  const unlocked=nova?galaxyStep(log,key)===4:r?.step;
  return unlocked&&r.ids.includes(wish)?r.ids.find(n=>n!==wish):0;
}
export function changeStar(log,wish,key){
  if(!adopted(log,wish)||key!==''&&!starMate(log,wish,key)||(log.starLooks?.[wish]||'')===key)return false;
  (log.starLooks??={})[wish]=key;
  return true;
}
export function dressStars(log,key,nova=false){
  const r=starBond(log,key);
  if(nova?galaxyStep(log,key)!==4:!r?.step)return false;
  const code=nova?'nova-'+key:key;
  const look=r.ids.every(n=>log.starLooks?.[n]===code)?'':code;
  return r.ids.map(n=>changeStar(log,n,look)).some(Boolean);
}
export function gateStep(log,key){
  if(resonance(log,key)?.level!==3)return -1;
  const step=log.twins?.[key]?.gate?.step;
  return [1,2,3,4].includes(step)?step:0;
}
export function hasAura(log,id,key){
  return validGuardian(id)&&!!realmOf(key)&&key.split('-').includes(String(id))&&gateStep(log,key)===4;
}
// An empty selection returns to the normal level-three form. Keep this as a
// per-guardian preference, including after changing travel partners.
export function changeAura(log,id,key){
  if(!recruited(log,id)||key!==''&&!hasAura(log,id,key)||(log.auras?.[id]||'')===key)return false;
  (log.auras??={})[id]=key;
  return true;
}
export function dressPair(log,key){
  if(gateStep(log,key)!==4)return false;
  const ids=key.split('-').map(Number);
  const wear=ids.every(n=>log.auras?.[n]===key)?'':key;
  return ids.map(id=>changeAura(log,id,wear)).some(Boolean);
}
export function finishTwin(log,selection,key,chapter){
  const r=resonance(log,key);
  if(!r||log.partner!==selection||key!==twinKey(log)||chapter!==r.step+1||chapter>=r.level)return false;
  ((log.twins??={})[key]??={}).step=chapter;
  return true;
}
function earnTwins(log,guard,key,kind,leader,island,gain){
  const stars=!!guard.wish,prefix=stars?'w':'g',group=stars?'starPairs':'twins';
  const rank=stars?starRanks:twinRanks,progress=stars?starBond:resonance;
  const r=progress(log),visit=kind==='isle',tag=p=>prefix+(p.wish||p.id);
  if(visit?leader!==tag(guard)||r.islands.includes(+island):log.outings[key])return '';
  const before=travelling(log).filter(p=>!visit||!log.outings['isle-'+tag(p)+'-'+island]);
  if(visit){
    const story=((log[group]??={})[r.key]??={});
    (story.islands??={})[island]=true;
    for(const p of before)log.outings['isle-'+tag(p)+'-'+island]=tag(p);
  }else log.outings[key]=pairOwner(r.key,prefix);
  const lines=before.map(p=>{
    const after=stars?wishProfile(log,p.wish):spirit(log,p.id);
    return p.name+' 經驗 +'+gain+(after.level>p.level?'　進化成「'+after.forms[after.level-1]+'」！':'');
  });
  const after=progress(log);
  lines.push((stars?'雙星願守護者':'雙守護者')+'默契 +'+gain+(after.level>r.level?'　解鎖「'+rank[after.level-1][1]+'」和新劇情！':''));
  return lines.join(' · ');
}
function earnWithGuardian(log,guard,key,kind,leader,island,gain){
  const {id,ally}=guard,tag='g'+id;
  const visit=kind==='isle',owner=ally?ally+'-'+tag:tag;
  if(visit&&leader!==String(ally||tag))return '';
  const before=spirit(log,id),friend=ally&&profile(log,ally);
  const stamp=visit?'isle-'+tag+'-'+island:key;
  const lines=[];
  if(ally&&!log.outings[key])lines.push(friend);
  if(!log.outings[stamp])lines.push(before);
  if(!lines.length)return '';
  if(visit){
    if(ally)log.outings[key]=ally;
    log.outings[stamp]=tag;
  }else log.outings[key]=owner;
  return lines.map(p=>{
    const after=p.id?spirit(log,id):profile(log,ally);
    const extra=after.level>p.level?(p.id?'　進化成「'+after.name+'」！':'　升到 Lv.'+after.level+'！'):'';
    return p.name+' 經驗 +'+gain+extra;
  }).join(' · ');
}
// Capture the selection at launch. A stale tab can't give the next partner credit.
export function earn(log,selection,key){
  const ids=crew(log),pair=pairKey(ids);
  const guard=escort(log),stars=wishCrew(log),sky=cosmicCrew(log);
  if(!ids.length&&!guard&&!stars&&!sky||selection!==log.partner||typeof key!=='string')return '';
  if(!/^(?:isle-[gwc]?(?:[1-9]|1[01])-(?:[1-9]|1[01])|trip-\d{1,6}-(?:english|math|review)|mail-\d{1,6}-[012]|play-\d{1,6}-[123]|boss-\d{1,6}-(?:[1-9]|1[01]))$/.test(key))return '';
  const [kind,leader,island]=key.split('-'),gain=points[kind];
  if(!gain)return '';
  if(stars?.second)return earnTwins(log,stars,key,kind,leader,island,gain);
  if(stars||sky)return earnMixed(log,stars||sky,key,kind,leader,island,gain);
  if(kind==='isle'&&/^[wc]/.test(leader))return '';
  if(guard?.second)return earnTwins(log,guard,key,kind,leader,island,gain);
  if(guard)return earnWithGuardian(log,guard,key,kind,leader,island,gain);
  const shares=ids.map(n=>[n,kind==='isle'?'isle-'+n+'-'+island:key])
    .filter(([,receipt])=>!log.outings[receipt]);
  if(kind==='isle'){
    if(+leader!==ids[0]||!team[+island])return '';
  }else if(!shares.length)return '';
  const progress=pair&&bond(log,pair);
  const before=shares.map(([n])=>profile(log,n));
  for(const [n,receipt] of shares)log.outings[receipt]=kind==='isle'?n:pair||n;
  const lines=before.map(p=>{
    const after=profile(log,p.n);
    return p.name+' 經驗 +'+gain+(after.level>p.level?'　升到 Lv.'+after.level+'！':'');
  });
  // A new team can find a story on a previously visited island without
  // issuing a second exploration stamp to either member.
  if(pair&&!log.duets[pair]){
    log.duets[pair]={step:1};
    lines.push('合體故事解鎖！');
  }
  if(pair){
    if(kind==='isle')(log.duets[pair].islands??={})[island]=true;
    const after=bond(log,pair),value=after.total-progress.total;
    if(value)lines.push('默契 +'+value+(after.level>progress.level?'　解鎖「'+bondStages[after.level-1][2]+'」':''));
  }
  return lines.join(' · ');
}
export function settle(log,plan,now=Date.now()){
  if(!active(log)&&!escort(log)&&!wishCrew(log)&&!cosmicCrew(log))return [];
  const since=Number(log.partner.split(':')[1]),notices=[];
  for(const {slot,done} of plan.tasks){
    const at=done?.answeredAt??done?.mailQuiz?.answeredAt??done?.time;
    if(!Number.isFinite(at)||at<since||at>now)continue;
    const message=earn(log,log.partner,`trip-${plan.day}-${slot}`);
    if(message)notices.push(message);
  }
  return notices;
}
