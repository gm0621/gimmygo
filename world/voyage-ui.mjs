import {duets} from './duets.mjs?v=68';
import {earn,travelling,pact,crew,pairKey} from './partners.mjs?v=68';
import {mountAid} from './aid.mjs?v=68';
import {createAlbum} from './album.mjs?v=55';
import * as rainStory from './rain.mjs?v=55';
import {bindRain} from './rain-play.mjs?v=55';
import * as lanternStory from './lantern.mjs?v=54';
import {bindLights} from './lights.mjs?v=54';
import * as paperStory from './paper.mjs?v=53';
import {bindDragon} from './paper-play.mjs?v=53';
import * as clockStory from './clock.mjs?v=52';
import {bindWatch} from './watch.mjs?v=52';
import * as bakeryStory from './bakery.mjs?v=51';
import {bindKitchen} from './recipe.mjs?v=51';
import * as starStory from './star.mjs?v=50';
import {bindChart} from './starmap.mjs?v=50';
import * as gardenStory from './garden.mjs?v=49';
import {bindGarden} from './bloom.mjs?v=49';
import * as theatre from './moon.mjs?v=48';
import {bindPlayer} from './moon-player.mjs?v=48';
import {createRail,skyDefault,moonDefault,gardenDefault,starDefault,bakeryDefault,clockDefault,paperDefault,lanternDefault,rainDefault} from './rail-ui.mjs?v=55';
import * as clouds from './sky.mjs?v=47';
import {lineEpisode,switches,pending as railPending} from './rail-forks.mjs?v=46';
import {keepers,length as railLength} from './railway.mjs?v=45';
import {forks,routeEpisode,awaiting,nextPage} from './branches.mjs?v=43';
import {guardians as islandGuardians,journal,seasonLength} from './voyage.mjs?v=42';
import {cameo,seascape} from './seascape.mjs?v=55';
import {trial} from './trial.mjs?v=55';
import {taiwanDay} from '../school/retention.mjs?v=34';

const guardians=[...islandGuardians,...keepers,...clouds.keepers,...theatre.keepers,...gardenStory.keepers,...starStory.keepers,...bakeryStory.keepers,...clockStory.keepers,...paperStory.keepers,...lanternStory.keepers,...rainStory.keepers];
const skyStart=seasonLength+railLength,moonStart=skyStart+railLength,gardenStart=moonStart+railLength,starStart=gardenStart+railLength,bakeryStart=starStart+railLength,clockStart=bakeryStart+railLength,paperStart=clockStart+railLength,lanternStart=paperStart+railLength,rainStart=lanternStart+railLength,beyond=rainStart+railLength;
const seasonOf=id=>['boss','rail','sky','moon','garden','star','bakery','clock','paper','lantern','rain'][Math.floor(id/4)];
const $=id=>document.getElementById(id);
const chime=()=>window.dispatchEvent(new Event('gimmy-chime'));
const button=(action,label,style='')=>`<button data-voy="${action}" class="${style}">${label}</button>`;
const row=(...children)=>`<div class="voyRow">${children.join('')}</div>`;
const main=(action,text)=>button(action,text,'voyGo');
const symbols=['找線索','定航向','點星光'];
const mission=slot=>symbols[['english','math','review'].indexOf(slot)];
const gradeOptions=grade=>Post.grades.map((g,i)=>`<option value="${i+1}" ${grade===i+1?'selected':''}>${g}</option>`).join('');
const title=e=>e.extra>=0?`第 ${e.extra+1} 封　${e.title}`:`第 ${e.number} 話　${e.title}`;
const day=()=>taiwanDay(Date.now());
const fortune=i=>`<div class="voyGifts"><div>${WorldArt.fruit({hat:9+i,scarf:0},0)}<b>${Island.hats[9+i][0]}</b></div>
  <div>${WorldArt.furniture(20+i)}<b>${Island.items[20+i][0]}</b></div></div>`;

export function createVoyage(update){
  const dialog=$('voyDialog'),page=$('voyPage');
  const demoUrl=['demo','branches'].includes(new URLSearchParams(location.search).get('voyage'));
  const albumUrl=new URLSearchParams(location.search).get('voyage')==='album';
  let demoPath=null,reading=0,replayBoss=false;
  let active=1,book,plan,week,log,first=true,preview=false,grade,duel,speech;

  const railQuery=new URLSearchParams(location.search);
  let fromTrain=false;
  function battle(id,sample){
    fromTrain=seasonOf(id);
    preview=sample||trainWeek(fromTrain).id!==id;
    grade=plan.grade;
    lobby(id);
  }
  const rail=createRail({view,update,chime,diary,album:()=>showAlbum(),battle,nextSeason:fly});
  const sky=createRail({view,update,chime,diary,album:()=>train(false,'',0,true),battle,season:'sky',nextSeason:concert});
  const moon=createRail({view,update,chime,diary,album:()=>fly(false,'',0,true),battle,season:'moon',nextSeason:plant});
  const garden=createRail({view,update,chime,diary,album:()=>concert(false,'',0,true),battle,season:'garden',nextSeason:stargaze});
  const star=createRail({view,update,chime,diary,album:()=>plant(false,'',0,true),battle,season:'star',nextSeason:bake});
  const bakery=createRail({view,update,chime,diary,album:()=>stargaze(false,'',0,true),battle,season:'bakery',nextSeason:wind});
  const clock=createRail({view,update,chime,diary,album:()=>bake(false,'',0,true),battle,season:'clock',nextSeason:fold});
  const paper=createRail({view,update,chime,diary,album:()=>wind(false,'',0,true),battle,season:'paper',nextSeason:light});
  const lantern=createRail({view,update,chime,diary,album:()=>fold(false,'',0,true),battle,season:'lantern',nextSeason:shower});
  const rain=createRail({view,update,chime,diary,album:()=>light(false,'',0,true),battle,season:'rain'});
  bindRain(page,chime,speakEnglish,stopVoice);
  bindLights(page,chime);
  bindDragon(page,chime);
  bindWatch(page,chime);
  bindKitchen(page,chime);
  bindChart(page,chime);
  bindGarden(page,chime);
  const stopRecord=bindPlayer(page,dialog);
  const stories={rail,sky,moon,garden,star,bakery,clock,paper,lantern,rain};
  const latest=()=>Object.keys(stories).reverse().find(id=>stories[id].ready())||'boss';
  const backToStory=()=>button('resumeTrain',{rail:'回明天號',sky:'回雲上城',moon:'回月光劇場',garden:'回四季花園',star:'回星圖島',bakery:'回麵包店',clock:'回鐘錶店',paper:'回故事書',lantern:'回星海燈會',rain:'回晴天鎮'}[fromTrain]);
  function trainWeek(season,ledger=log,now=day()){
    return Post.train(ledger,now,journal({...plan,day:now},ledger.chests).total,season);
  }
  // Keep an unfinished decision or a final unstamped chapter visible,
  // even when a returning player has earned enough days for later seasons.
  function nextStop(){
    for(const [story,season,offset] of [[rail,'rail',seasonLength],[sky,'sky',skyStart],[moon,'moon',moonStart],[garden,'garden',gardenStart],[star,'star',starStart],[bakery,'bakery',bakeryStart],[clock,'clock',clockStart],[paper,'paper',paperStart],[lantern,'lantern',lanternStart],[rain,'rain',rainStart]]){
      if(!story.ready())break;
      const bits=Post.railPath(log,season),days=book.total-offset;
      const waiting=railPending(days,bits);
      if(waiting!==null)return offset+waiting;
      if(days>=railLength&&!log[season+'Endings'][bits])return offset+railLength-1;
    }
    return null;
  }
  function shower(demo=false,code='',i=0,showBook=false){
    demoPath=null;preview=false;replayBoss=false;fromTrain=false;
    rain.launch(demo,code,i,showBook);
  }
  function light(demo=false,code='',i=0,showBook=false){
    demoPath=null;preview=false;replayBoss=false;fromTrain=false;
    lantern.launch(demo,code,i,showBook);
  }
  function fold(demo=false,code='',i=0,showBook=false){
    demoPath=null;preview=false;replayBoss=false;fromTrain=false;
    paper.launch(demo,code,i,showBook);
  }
  function wind(demo=false,code='',i=0,showBook=false){
    demoPath=null;preview=false;replayBoss=false;fromTrain=false;
    clock.launch(demo,code,i,showBook);
  }
  function bake(demo=false,code='',i=0,showBook=false){
    demoPath=null;preview=false;replayBoss=false;fromTrain=false;
    bakery.launch(demo,code,i,showBook);
  }
  function stargaze(demo=false,code='',i=0,showBook=false){
    demoPath=null;preview=false;replayBoss=false;fromTrain=false;
    star.launch(demo,code,i,showBook);
  }
  function plant(demo=false,code='',i=0,showBook=false){
    demoPath=null;preview=false;replayBoss=false;fromTrain=false;
    garden.launch(demo,code,i,showBook);
  }
  function concert(demo=false,code='',i=0,showBook=false){
    demoPath=null;preview=false;replayBoss=false;fromTrain=false;
    moon.launch(demo,code,i,showBook);
  }
  function fly(demo=false,code='',i=0,showBook=false){
    demoPath=null;preview=false;replayBoss=false;fromTrain=false;
    sky.launch(demo,code,i,showBook);
  }
  function train(demo=false,code='',i=0,showBook=false){
    demoPath=null;preview=false;replayBoss=false;fromTrain=false;
    rail.launch(demo,code,i,showBook);
  }
  function currentEpisode(i,path){
    if(i>=rainStart&&i<beyond&&rain.ready())return rainStory.lineEpisode(i-rainStart,rainDefault(log),Post.railPath(log,'rain'));
    if(i>=lanternStart&&i<rainStart&&lantern.ready())return lanternStory.lineEpisode(i-lanternStart,lanternDefault(log),Post.railPath(log,'lantern'));
    if(i>=paperStart&&i<lanternStart&&paper.ready())return paperStory.lineEpisode(i-paperStart,paperDefault(log),Post.railPath(log,'paper'));
    if(i>=clockStart&&i<paperStart&&clock.ready())return clockStory.lineEpisode(i-clockStart,clockDefault(log),Post.railPath(log,'clock'));
    if(i>=bakeryStart&&i<clockStart&&bakery.ready())return bakeryStory.lineEpisode(i-bakeryStart,bakeryDefault(log),Post.railPath(log,'bakery'));
    if(i>=starStart&&i<bakeryStart&&star.ready())return starStory.lineEpisode(i-starStart,starDefault(log),Post.railPath(log,'star'));
    if(i>=gardenStart&&i<starStart&&garden.ready())return gardenStory.lineEpisode(i-gardenStart,gardenDefault(log),Post.railPath(log,'garden'));
    if(i>=moonStart&&i<gardenStart&&moon.ready())return theatre.lineEpisode(i-moonStart,moonDefault(log),Post.railPath(log,'moon'));
    if(i>=skyStart&&i<moonStart&&sky.ready())return clouds.lineEpisode(i-skyStart,skyDefault(log),Post.railPath(log,'sky'));
    if(i>=seasonLength&&i<skyStart&&path.length===4)return lineEpisode(i-seasonLength,path.join(''),Post.railPath(log));
    return routeEpisode(i,path);
  }
  $('voyBakery').onclick=()=>bakery.ready()?bake(false,'',Math.max(0,book.index-bakeryStart)):bake(true);
  $('voyClock').onclick=()=>clock.ready()?wind(false,'',Math.max(0,book.index-clockStart)):wind(true);
  $('voyPaper').onclick=()=>paper.ready()?fold(false,'',Math.max(0,book.index-paperStart)):fold(true);
  $('voyRain').onclick=()=>rain.ready()?shower(false,'',Math.max(0,book.index-rainStart)):shower(true);
  $('voyLantern').onclick=()=>lantern.ready()?light(false,'',Math.max(0,book.index-lanternStart)):light(true);
  $('voyStar').onclick=()=>star.ready()?stargaze(false,'',Math.max(0,book.index-starStart)):stargaze(true);
  $('voyGarden').onclick=()=>garden.ready()?plant(false,'',Math.max(0,book.index-gardenStart)):plant(true);
  $('voyMoon').onclick=()=>moon.ready()?concert(false,'',Math.max(0,book.index-moonStart)):concert(true);
  $('voySky').onclick=()=>sky.ready()?fly(false,'',Math.max(0,book.index-skyStart)):fly(true);
  $('voyRail').onclick=()=>rail.ready()?train(false,'',Math.max(0,book.index-seasonLength)):train(true);
  const album=createAlbum({view,update,home:open,chime,train,practice(id){
    replayBoss=true;preview=true;grade=plan.grade;lobby(id);
  }});
  function showAlbum(example=false){
    const original=demoPath?.join('');
    preview=false;demoPath=null;replayBoss=false;fromTrain=false;
    album.launch(example,original);
  }
  $('voyAlbum').onclick=()=>showAlbum();

  function render(next,record){
    plan=next;log=record;
    book=journal(plan,log.chests);
    week=Post.encounter(log,plan.day);
    rail.render(book,log,plan.day);
    sky.render(book,log,plan.day);
    moon.render(book,log,plan.day);
    garden.render(book,log,plan.day);
    star.render(book,log,plan.day);
    bakery.render(book,log,plan.day);
    clock.render(book,log,plan.day);
    paper.render(book,log,plan.day);
    lantern.render(book,log,plan.day);
    rain.render(book,log,plan.day);
    const {id,open,sat}=rail.ready()?trainWeek(latest(),log,plan.day):week;
    const won=log[seasonOf(id)][sat];
    const path=Post.path(log),pending=awaiting(book.total,path);
    const waiting=nextStop();
    const e=currentEpisode(pending??waiting??book.index,path);
    active=Math.floor(e.arc/4)+1;
    const choosing=pending!==null||waiting!==null&&!!e.fork;
    const teaser=waiting===beyond-1?'幫棉棉送出第一場雨！':waiting===rainStart-1?'和微微點亮第十盞願望燈！':waiting===lanternStart-1?'和翻翻打開第九頁，把故事書送回家！':waiting===paperStart-1?'收下懷錶，陪滴答把指針調準吧！':waiting===clockStart-1?'收下食譜，換你為發發做早餐！':waiting===bakeryStart-1?'連起五顆星，畫出你的星圖！':waiting===starStart-1?'和點點一起種下結局花！':waiting===gardenStart-1?'收下唱片，和小休一起演奏！':waiting===moonStart-1?'第八張椅子留給誰？收下結局彩晶！':waiting===skyStart-1?'打開車門，收下你的結局車票！':choosing?'你來選路線，決定遇到哪一位 Boss！':book.today?'點我讀故事，看看明天的線索！':e.clue;
    $('voyArt').innerHTML=seascape(e.arc,'ribbon',e.number,e.design,e.companion);
    $('voyTeaser').innerHTML=`<small>${e.arc>=40?'第十一季 · ':e.arc>=36?'第十季 · ':e.arc>=32?'第九季 · ':e.arc>=28?'第八季 · ':e.arc>=24?'第七季 · ':e.arc>=20?'第六季 · ':e.arc>=16?'第五季 · ':e.arc>=12?'第四季 · ':e.arc>=8?'第三季 · ':e.arc>=4?'第二季 · ':''}${e.series}　·　${choosing?'等你選擇':book.today?'新劇情已解鎖':e.fork?'過三關選路線':'過三關解鎖'}</small>
      <b>${e.ending&&!book.today?'第 28 話　你的專屬結局':title(e)} ›</b><span>${teaser}</span>`;
    $('voyBoss').innerHTML=cameo(id)+`<span><b>週末 Boss</b><small>${won?'已過關 · 看收藏':open?'開始挑戰 ›':'週六開放 · 試玩'}</small></span>`;
    $('voyBoss').classList.toggle('voyActive',open&&!won);
    album.render(book,log);
    if(first&&demoUrl)demo();
    if(first&&albumUrl)showAlbum(true);
    if(first&&railQuery.get('voyage')==='train-album')train(true,'0000',0,true);
    if(first&&railQuery.get('voyage')==='train'){
      const no=Number(railQuery.get('ending'));
      train(true,Number.isInteger(no)&&no>=1&&no<=16?(no-1).toString(2).padStart(4,'0'):'0000');
    }
    if(first){
      const voyage=railQuery.get('voyage')||'',album=voyage.endsWith('-album');
      const season=album?voyage.slice(0,-6):voyage;
      const launches={sky:fly,moon:concert,garden:plant,star:stargaze,bakery:bake,clock:wind,paper:fold,lantern:light,rain:shower};
      if(Object.hasOwn(launches,season)){
        const previous=['sea',...Object.keys(stories)];
        const origin=previous.slice(0,previous.indexOf(season)).map(name=>{
          const n=Number(railQuery.get(name));
          return Number.isInteger(n)&&n>=1&&n<=16?(n-1).toString(2).padStart(4,'0'):'0000';
        }).join('');
        launches[season](true,origin,0,album);
      }
    }
    first=false;
    // Share the exact chapter and outstanding choice used by the journal.
    return {episode:e,season:active,choosing,waiting:waiting!==null,unlocked:book.today,teaser};
  }
  function speakEnglish(text){
    stopVoice();
    speech=new SpeechSynthesisUtterance(text);
    speech.lang='en-US';speech.rate=.8;window.speechSynthesis.speak(speech);
  }
  function stopVoice(){if(speech){window.speechSynthesis?.cancel();speech=null}}
  function view(label,html){
    stopVoice();stopRecord();
    $('voyLabel').textContent=preview?'試玩 · 不存進度或獎勵':label;
    page.innerHTML=html;
    if(!dialog.open)dialog.showModal();
    $('voyTitle').tabIndex=-1;
    $('voyTitle').focus({preventScroll:true});
    dialog.scrollTop=0;
  }
  function open(){demoPath=null;preview=false;replayBoss=false;fromTrain=false;read(book.index)}
  function demo(){demoPath=[];preview=true;grade=plan.grade;read(0)}
  const storyPath=()=>demoPath||Post.path(log);
  const bossFor=(stage,option)=>Post.routes[stage][option];
  const bossOnRoute=()=>{
    const path=storyPath();
    return demoPath&&path.length?bossFor(path.length-1,path.at(-1)):week.id;
  };
  $('voyRead').onclick=open;
  function weekendLobby(season=latest()){
    preview=false;demoPath=null;replayBoss=false;fromTrain=false;grade=plan.grade;
    lobby(stories[season]?.ready()?trainWeek(season).id:week.id);
  }
  $('voyBoss').onclick=()=>weekendLobby();
  dialog.addEventListener('close',()=>{stopVoice();duel=null;demoPath=null;preview=false;replayBoss=false;fromTrain=false});
  function trail(path,links=true){
    return `<div class="voyTrail" aria-label="四站航線">${forks.map((f,k)=>{
      const opt=f.options[path[k]];
      const content=opt?cameo(bossFor(k,path[k]))+'<span>'+opt.name+'</span>':'<b>'+(k+1)+'</b><span>第 '+(k*7+1)+' 話</span>';
      if(opt&&!links)return '<div class="sailed">'+content+'</div>';
      return opt?button('read-'+k*7,content,'sailed'):`<div class="${path.length===k?'portNow':''}">${content}</div>`;
    }).join('')}</div>`;
  }
  function options(stage){
    const f=forks[stage];
    return `<div class="routeQuestion">${f.question}</div><div class="routeOptions">${f.options.map((o,k)=>{
      const id=bossFor(stage,k);
      return button('pick-'+stage+'-'+k,`${cameo(id)}<span><b>${o.name}</b><span>${o.action}</span><small>Boss · ${guardians[id].name}</small></span><i>›</i>`);
    }).join('')}</div>`;
  }
  function read(requested){
    const path=storyPath(),available=demoPath?seasonLength:book.total;
    const i=nextPage(requested,path);
    if(!Number.isInteger(i)||i<0||i>available||demoPath&&i===seasonLength)return;
    if(!demoPath&&i>=seasonLength&&rail.ready()){
      const waiting=nextStop();
      const target=waiting!==null?Math.min(waiting,i):i;
      if(target<skyStart||!sky.ready())return train(false,'',target-seasonLength);
      if(target<moonStart||!moon.ready())return fly(false,'',target-skyStart);
      if(target<gardenStart||!garden.ready())return concert(false,'',target-moonStart);
      if(target<starStart||!star.ready())return plant(false,'',target-gardenStart);
      if(target<bakeryStart||!bakery.ready())return stargaze(false,'',target-starStart);
      if(target<clockStart||!clock.ready())return bake(false,'',target-bakeryStart);
      if(target<paperStart||!paper.ready())return wind(false,'',target-clockStart);
      if(target<lanternStart||!lantern.ready())return fold(false,'',target-paperStart);
      if(target<rainStart||!rain.ready())return light(false,'',target-lanternStart);
      if(target<beyond)return shower(false,'',target-rainStart);
    }
    reading=i;
    const unlocked=i<available, e=currentEpisode(i,path), next=currentEpisode(i+1,path);
    const fork=e.fork&&unlocked,selected=fork&&e.fork.options[path[e.stage]];
    const choosing=fork&&!selected;
    const previous=i>0?button('read-'+(i-1),'‹ 上一話'):'';
    const advance=unlocked&&i+1<available?main('read-'+(i+1),demoPath?'模擬隔天 ›':'下一話 ›'):'';
    const toDo=plan.tasks.map((t,k)=>`<span class="${t.done?'lit':''}">${t.done?'✓ ':''}${symbols[k]}</span>`).join('');
    const last=demoPath&&path.length?path.length-1:null;
    const target=demoPath&&path.length?Math.min(27,path.length*7):0;
    const nextHint=next.extra>=0?'下一封信　'+next.title:next.ending?'最後一話 · 你的專屬結局':`下一話　${next.title}`;
    const gift=selected?`<div class="routeMemory"><b>你的選擇 · ${selected.name}</b>${selected.effect}
      <small>${demoPath?'試玩 Boss':Post.date(+log.paths[e.stage].slice(2)).slice(5)+' 週末'} · ${guardians[bossFor(e.stage,path[e.stage])].name}</small></div>`:'';
    const turn=demoPath&&i%7===1?forks[e.stage].options[path[e.stage]]:null;
    const ending=unlocked&&e.ending;
    const fast=last!==null&&!choosing&&target>i?button('read-'+target,target===27?'快轉到結局 ›':'快轉到第 '+(target+1)+' 話 ›','voyBlue'):'';
    const backToChoice=last!==null&&!choosing?button('redo-'+Math.min(last,e.stage),'重選這一站'):'';
    const skip=advance||main('close',unlocked?'回今日冒險':'去集星光 ›');
    const routeName=!e.fork&&e.stage!==undefined?forks[e.stage].options[path[e.stage]]?.name:null;
    const bossBtn=button(demoPath?'preview':'boss',demoPath&&path.length?'挑戰'+guardians[bossOnRoute()].name+' ›':'週末 Boss ›','voyBlue');
    view('航海日誌 · 已解鎖 '+book.total+' 話',`<div class="voyPicture${choosing?' forkScene':''}">${seascape(e.arc,'scene',e.number)}<span>${routeName||e.series}　·　${e.place}</span></div>
      <div class="voyBody">
      ${ending?`<div class="voyEnding">★　結局圖鑑　第 ${e.ending} 種　★</div>`:''}
      ${turn?`<div class="routeEcho">你選了「${turn.name}」 · ${guardians[bossFor(e.stage,path[e.stage])].name}正在等你</div>`:''}
      <h2 id="voyTitle">${e.ending&&!unlocked?'第 28 話　你的專屬結局':title(e)}</h2>
      <p class="voyText">${e.clue}</p>
      ${unlocked?`<p class="voyText">${e.story}</p>${gift}
        ${choosing?options(e.stage):ending?trail(path):`<div class="voyNote">${nextHint}<br>${next.clue}</div>`}`:
        `<div class="voyKeys">${toDo}</div><p class="voyNote">完成英文、數學和複習，${e.fork?'就能決定米粒的下一段旅程！':'就能打開這一頁。每天一話，休息也不會跳過故事。'}</p>`}
      ${demoPath?
        (choosing?`<p class="routeFoot">第 ${e.stage+1} 次選擇，共 4 次。試玩可以重選、快轉。</p>`:
        row(ending?main('demo','再走一條路'):advance,fast)+row(backToChoice,bossBtn))+
        (i>0&&!ending?row(previous,button('demo','從頭試玩')):ending?row(button('sampleAlbum','試玩結局收藏冊 ›'),button('trainDemo','接著玩第二季 ›','voyBlue')):''):
        (choosing?'':row(previous,skip))+row(button('log','航海日誌'),bossBtn)+
        (ending?row(main('album','已收藏 · 打開結局收藏冊 ›'),button('train','搭上明天號 ›','voyBlue')):selected?row(button('forkReplay-'+e.stage,'從這一站重玩'),button('album','結局收藏冊')):!unlocked?row(button('demo','試玩其他路線 · 不存檔')):'')}
      </div>`);
  }
  function pick(stage,option){
    if(reading!==stage*7||stage!==storyPath().length||!forks[stage]?.options[option])return;
    if(demoPath){
      demoPath.push(option);chime();read(reading+1);return;
    }
    if(reading>=book.total||preview)return;
    const o=forks[stage].options[option],id=bossFor(stage,option);
    const sat=Post.departure(log,day());
    view('確認航線 · 第 '+(stage+1)+' 站',`<div class="voyBody">
      <div class="voyHello">${cameo(id)}<div><h2 id="voyTitle">${o.name}</h2><p>${Post.date(sat).slice(5)} 週末 Boss · ${guardians[id].name}</p></div></div>
      <p class="voyText">${o.effect}</p>${trail([...storyPath(),option],false)}
      <p class="voyNote">出發後，這一站的選擇會記在航海日誌，決定後面的故事和結局。想換一條路看看，可以從收藏冊重玩。</p>
      <p role="status" id="routeError"></p>${row(button('read-'+reading,'再想想'),main('confirm-'+stage+'-'+option,'就這樣出發！'))}
    </div>`);
  }
  function confirm(stage,option){
    if(demoPath||preview||reading!==stage*7||reading>=book.total||!$('routeError'))return;
    let latest;
    const saved=update(ledger=>{latest=ledger;return Post.choose(ledger,day(),stage,option)});
    if(saved===undefined){$('routeError').textContent='這次沒存好，請檢查儲存權限後再試一次。';return}
    log=latest;week=Post.encounter(log,day());
    chime();read(reading);
  }
  function diary(){
    const path=Post.path(log),list=[],pending=awaiting(book.total,path);
    for(let i=Math.min(book.total,seasonLength)-1;i>=0;i--){
      if(pending!==null&&i>pending)continue;
      const e=routeEpisode(i,path),picked=e.fork?.options[path[e.stage]];
      list.push(button('read-'+i,`${cameo(e.arc)}<span>${title(e)}<small>${i===pending?'等你選擇':picked?'已選 · '+picked.name:e.place}</small></span>›`));
    }
    view('吉米果 · 航海日誌',`<div class="voyBody"><h2 id="voyTitle">我的航線 · ${path.length} / 4</h2>
      ${trail(path)}
      <p>第一季已解鎖 ${Math.min(seasonLength,book.total)} / ${seasonLength} 話。${pending!==null?'先選第 '+(pending+1)+' 話的航線，就能接著讀。累積的進度都會保留。':'每天完成三關，陪米粒再往前走一步。'}</p>
      ${row(main('current',pending!==null?'決定航線':book.today?'今天的故事':'今天的線索'),button('boss','週末 Boss'))}
      ${row(button('album','結局收藏冊','voyBlue'),button('demo','試玩其他路線'))}
      ${row(button('train',rail.ready()?'第二季 · 明天號 ›':'試玩第二季 ›','voyBlue'),book.total>seasonLength?button('letter-0','星海郵差 · 漂流信'):'')}
      ${row(button('sky',sky.ready()?'第三季 · 雲上城 ›':'試玩第三季 ›','voyBlue'),button('moon',moon.ready()?'第四季 · 月光劇場 ›':'試玩第四季 ›','voyBlue'))}
      ${row(button('garden',garden.ready()?'第五季 · 四季花園 ›':'試玩第五季 ›','voyBlue'),button('star',star.ready()?'第六季 · 星圖島 ›':'試玩第六季 ›','voyBlue'))}
      ${row(button('bakery',bakery.ready()?'第七季 · 日出麵包店 ›':'試玩第七季 ›','voyBlue'))}
      ${row(button('clock',clock.ready()?'第八季 · 鐘錶店 ›':'試玩第八季 ›','voyBlue'),button('paper',paper.ready()?'第九季 · 小紙龍 ›':'試玩第九季 ›','voyBlue'))}
      ${row(button('lantern',lantern.ready()?'第十季 · 星海燈會 ›':'試玩第十季 ›','voyBlue'),button('rain',rain.ready()?'第十一季 · 晴天鎮 ›':'試玩第十一季 ›','voyBlue'))}
      <div class="voyLog">${list.join('')}</div></div>`);
  }

  // Keep every old drifting letter available even on a day that also unlocks a railway chapter.
  function letter(i){
    const count=book.total-seasonLength;
    if(!Number.isInteger(i)||i<0||i>=count)return;
    const e=routeEpisode(seasonLength+i,[]);
    view('星海郵差 · 漂流信',`<div class="voyPicture">${seascape(e.arc,'scene',e.number)}<span>${e.place}</span></div><div class="voyBody">
      <h2 id="voyTitle">第 ${i+1} 封　${e.title}</h2><p class="voyText">${e.clue}</p><p class="voyText">${e.story}</p>
      ${row(i?button('letter-'+(i-1),'‹ 上一封'):'',button('log','航海日誌'),i+1<count?main('letter-'+(i+1),'下一封 ›'):'')}</div>`);
  }
  function lobby(id=bossOnRoute()){
    const season=seasonOf(id),second=id>=4,w=second?trainWeek(season):week;
    const g=guardians[id],won=second?w.won:!!log.boss[w.sat],live=!preview&&w.open&&id===w.id;
    const status=live?(won?'本週已通關，重玩可以再練習。':'週日 23:59 前完成三關，送你這兩件限定禮物！'):
      preview?'可以選年級和守護者。過關後可以預覽獎勵。':
        '台灣時間 '+Post.date(week.sat).slice(5)+' 週六開放，週日晚上結束。現在可以先試玩！';
    const inventory=Post.inventory(log);
    const k=demoPath?demoPath.length-1:week.stage;
    const option=storyPath()[k];
    const planned=!second&&!replayBoss&&option!==undefined&&bossFor(k,option)===id;
    const line=second&&!preview&&w.stage!==undefined?({rail:switches,sky:clouds.switches,moon:theatre.switches,garden:gardenStory.switches,star:starStory.switches,bakery:bakeryStory.switches,clock:clockStory.switches,paper:paperStory.switches,lantern:lanternStory.switches,rain:rainStory.switches})[season][w.stage].options[Post.railPath(log,season)[w.stage]]:null;
    const routeLine=line?'<div class="routeEcho">第 '+(w.stage+1)+' 站 · '+line.name+'　遇見'+g.name+'</div>':planned?'<div class="routeEcho">「'+forks[k].options[option].name+'」帶你遇到了'+g.name+'！</div>':'';
    const featured=second?w.id:bossOnRoute();
    const gallery=guardians.map((guard,k)=>{
      if(seasonOf(k)!==season)return '';
      const featuredLabel=demoPath?'你的路線':'本週';
      const label=inventory.includes('h'+(k+9))?'已收藏':
        k===featured&&(!second||stories[season].ready())?featuredLabel:'試玩';
      return button('sample-'+k,cameo(k)+guard.name+'<small>'+label+'</small>',k===id?'picked':'');
    }).join('');
    grade=preview?grade||plan.grade:plan.grade;
    const partners=travelling(log),combo=pact(log)||duets.get(pairKey(crew(log)));
    const back=fromTrain?backToStory():replayBoss?button('resumeRun','回重玩分支'):demoPath?button('resume','繼續故事'):button('current','回今日故事');
    view(['第一季','第二季','第三季','第四季','第五季','第六季','第七季','第八季','第九季','第十季','第十一季'][Math.floor(id/4)]+'週末 Boss · '+Post.grades[grade-1],`<div class="voyBody">
      <div class="voyHello">${cameo(id)}<div><h2 id="voyTitle">${g.name}</h2><p>${g.wish}</p></div></div>
      ${routeLine}${fortune(id)}<p class="voyNote">${status}</p>
      ${partners.length?'<div class="mateGain">'+partners.map(p=>p.name+' Lv.'+p.level).join(' ＋ ')+(partners.some(p=>p.art===id)?' · 陪你對練':'')+' · '+(combo?'合體 · '+combo.skill:partners[0].skill)+'　'+(live&&!won?'首勝 +6 經驗':live?'重玩不加經驗':'試玩不加經驗')+'</div>':''}
      ${preview?`<label>試玩年級 <select id="voyGrade">${gradeOptions(grade)}</select></label>`:''}
      ${row(live&&won?button('prize-'+id,'看獎勵'):'',main((live?'start-':'play-')+id,live?(won?'再挑戰 ›':'出發挑戰 ›'):'開始試玩 ›'))}
      <h3>守護者圖鑑 · 點選試玩</h3>
      <div class="voyGallery">${gallery}</div>
      ${row(back,!replayBoss&&!demoPath&&preview&&!fromTrain?button('boss','正式挑戰資訊'):'')}
      ${!preview&&rail.ready()?row(second?button('seaBoss','第一季 Boss','voyBlue'):'',
        season!=='rail'?button('railBoss','第二季 Boss','voyBlue'):'',season!=='sky'&&sky.ready()?button('skyBoss','第三季 Boss','voyBlue'):'',
        season!=='moon'&&moon.ready()?button('moonBoss','第四季 Boss','voyBlue'):'',
        season!=='garden'&&garden.ready()?button('gardenBoss','第五季 Boss','voyBlue'):'',
        season!=='star'&&star.ready()?button('starBoss','第六季 Boss','voyBlue'):'',
        season!=='bakery'&&bakery.ready()?button('bakeryBoss','第七季 Boss','voyBlue'):'',
        season!=='clock'&&clock.ready()?button('clockBoss','第八季 Boss','voyBlue'):'',
        season!=='paper'&&paper.ready()?button('paperBoss','第九季 Boss','voyBlue'):'',
        season!=='lantern'&&lantern.ready()?button('lanternBoss','第十季 Boss','voyBlue'):'',
        season!=='rain'&&rain.ready()?button('rainBoss','第十一季 Boss','voyBlue'):''):''}
    </div>`);
  }
  function start(id,sample){
    const w=id>=4?trainWeek(seasonOf(id)):Post.encounter(log,day());
    if(!sample&&(!w.open||id!==w.id||week.sat!==w.sat))return expired();
    if(sample&&$('voyGrade'))grade=+$('voyGrade').value;
    preview=sample;
    duel={id,sample,selection:log.partner,sat:w.sat,questions:trial(grade,id,Math.floor((w.sat-2)/28)),step:0,solved:false};
    ask();
  }
  function ask(){
    const {id,step,questions}=duel,q=questions[step],g=guardians[id];
    duel.solved=false;
    view(g.name+' · '+Post.grades[grade-1],`<div class="voyBody">
      <div class="voyBattle">${cameo(id)}<div><strong>${g.name} · ${step+1} / 3</strong>
        <div class="voyBeacons">${questions.map((_,k)=>`<span class="${k<step?'lit':''}">★</span>`).join('')}</div></div></div>
      <h2 id="voyTitle">${['英文 · 找線索','數學 · 定航向','合體密碼 · 點星光'][step]}</h2>
      ${step===2?`<div class="voyNote">你的兩把鑰匙　${questions[0].answer}　＋　${questions[1].answer}</div>`:''}
      ${q.voice?`<div class="voyVoice"><b lang="en">${q.voice}</b>${window.speechSynthesis?button('hear','聽英文'):''}</div>`:''}
      <p class="voyText">${q.ask}</p>
      <div id="bossMate"></div>
      <div class="voyAnswers">${q.options.map((s,k)=>button('answer-'+k,`<i>${'ABC'[k]}</i>${s}`)).join('')}</div>
      <p id="voyFeedback" role="status">選一個試試看，答錯可以再想一次。</p><div id="voyNext"></div></div>`);
    if(log.partner===duel.selection)mountAid($('bossMate'),{log,line:q.voice||q.ask,
      choices:[...page.querySelectorAll('.voyAnswers button')],correct:q.options.indexOf(q.answer)});
  }
  function answer(k,b){
    if(!duel||duel.solved)return;
    const q=duel.questions[duel.step],ok=q.options[k]===q.answer;
    b.disabled=true;b.className=ok?'correct':'notYet';
    $('voyFeedback').textContent=ok?'答對了！'+q.why:'再想想。'+q.help;
    if(!ok){$('voyFeedback').scrollIntoView({block:'nearest'});return}
    duel.solved=true;
    page.querySelectorAll('.voyAnswers button').forEach(el=>el.disabled=true);
    page.querySelectorAll('.voyBeacons span')[duel.step].classList.add('lit');
    if(duel.step===2){finish();return}
    chime();
    $('voyNext').innerHTML=row(main('next','下一關 ›'));
    $('voyNext').querySelector('button').focus({preventScroll:true});
    $('voyNext').scrollIntoView({block:'nearest'});
  }
  function expired(){
    const open=Post.weekend(day()).open;
    view('週末 Boss',`<div class="voyBody"><h2 id="voyTitle">${open?'挑戰已更新':'本週挑戰已結束'}</h2><p>${open?'航線有變化，請從首頁重新開啟週末 Boss。':'下個週末有新的守護者在等你。'}</p>${row(main('close','回今日冒險'))}</div>`);
  }
  function finish(){
    const {id,sample,sat}=duel;
    let gain='';
    if(!sample){
      const today=day(),w=id>=4?trainWeek(seasonOf(id),log,today):Post.encounter(log,today);
      if(!w.open||w.sat!==sat||id!==w.id)return expired();
      let same;
      const saved=update(ledger=>{
        let first;
        if(id>=4){
          const active=trainWeek(seasonOf(id),ledger,today);
          same=active.open&&active.id===id&&active.sat===sat;
          first=same&&Post.ride(ledger,today,sat,id,journal({...plan,day:today},ledger.chests).total,seasonOf(id));
        }else{
          same=Post.encounter(ledger,today).id===id;
          first=same&&Post.win(ledger,today,sat,id);
        }
        if(first)gain=earn(ledger,duel.selection,'boss-'+sat+'-'+(1+Math.floor(id/4)));
        return first;
      });
      if(saved===false&&!same)return expired();
      if(saved===undefined){
        $('voyNext').innerHTML='<p>還沒存好，請檢查裝置儲存空間。</p>'+row(main('retry','重新儲存'));
        return;
      }
    }
    const q=duel.questions[2];
    awards(id,q.why,gain);
  }
  function awards(id,why='',gain=''){
    const g=guardians[id];
    view(preview?'試玩':'週末 Boss · 挑戰成功',`<div class="voyBody">
      <div class="voyBattle">${cameo(id)}<div><strong>★ ★ ★</strong><h2 id="voyTitle">${preview?'試玩成功！':'三道星光亮了！'}</h2></div></div>
      ${why?`<p class="voyNote">答對了！${why}</p>`:''}
      ${gain?'<div class="mateGain">'+gain+'</div>':''}
      <p class="voyText">${g.gift}</p>${fortune(id)}
      <p>${preview?'正式週末挑戰通關後，造型和家具就會加入收藏。':'限定禮物已收入收藏冊！重複挑戰不會多領。'}</p>
      ${preview?row(main('sample-'+id,'試玩其他 Boss'),fromTrain?backToStory():replayBoss?button('resumeRun','回重玩分支'):demoPath?button('resume','繼續故事'):button('demo','試玩故事')):
        row(main('wear-'+id,'穿上造型'),main('place-'+id,'放進小屋'))}
      ${row(!preview&&fromTrain?backToStory():'',button('close','回今日冒險'))}</div>`);
    chime();
  }
  page.onclick=event=>{
    const b=event.target.closest('button[data-voy]');
    if(!b||b.disabled)return;
    const [cmd,arg,opt]=b.dataset.voy.split('-'),i=Number(arg);
    if(cmd==='album'||cmd==='sampleAlbum')showAlbum(cmd==='sampleAlbum');
    if(cmd==='forkReplay'&&!preview&&!demoPath&&reading===i*7)album.fromFork(i);
    if(cmd==='resumeRun'&&replayBoss){preview=false;replayBoss=false;album.resume()}
    if(cmd==='demo')demo();
    if(cmd==='resume'&&demoPath)read(reading);
    if(cmd==='pick')pick(i,+opt);
    if(cmd==='confirm')confirm(i,+opt);
    if(cmd==='redo'&&demoPath){demoPath=demoPath.slice(0,i);read(i*7)}
    if(cmd==='read')read(i);
    if(cmd==='current')open();
    if(cmd==='log')diary();
    if(cmd==='close')dialog.close();
    if(cmd==='rain')shower(!rain.ready());
    if(cmd==='lantern')light(!lantern.ready());
    if(cmd==='paper')fold(!paper.ready());
    if(cmd==='clock')wind(!clock.ready());
    if(cmd==='bakery')bake(!bakery.ready());
    if(cmd==='star')stargaze(!star.ready());
    if(cmd==='garden')plant(!garden.ready());
    if(cmd==='moon')concert(!moon.ready());
    if(cmd==='sky')fly(!sky.ready());
    if(cmd==='train')train(!rail.ready());
    if(cmd==='trainDemo'&&demoPath)train(true,demoPath.join(''));
    if(cmd==='resumeTrain'&&fromTrain){preview=false;stories[fromTrain].draw();fromTrain=false}
    if(cmd==='letter')letter(i);
    if(cmd==='boss'||cmd==='seaBoss')weekendLobby('boss');
    if(cmd==='railBoss')weekendLobby('rail');
    if(cmd==='rainBoss')weekendLobby('rain');
    if(cmd==='lanternBoss')weekendLobby('lantern');
    if(cmd==='paperBoss')weekendLobby('paper');
    if(cmd==='clockBoss')weekendLobby('clock');
    if(cmd==='bakeryBoss')weekendLobby('bakery');
    if(cmd==='starBoss')weekendLobby('star');
    if(cmd==='gardenBoss')weekendLobby('garden');
    if(cmd==='moonBoss')weekendLobby('moon');
    if(cmd==='skyBoss')weekendLobby('sky');
    if(cmd==='preview'||cmd==='sample'){preview=true;lobby(cmd==='sample'?i:bossOnRoute())}
    if(cmd==='play'||cmd==='start')start(i,cmd==='play');
    if(cmd==='answer')answer(i,b);
    if(cmd==='hear')speakEnglish(duel.questions[duel.step].voice);
    if(cmd==='next'&&duel?.solved){duel.step++;ask()}
    if(cmd==='retry'&&duel?.solved&&duel.step===2)finish();
    if(cmd==='prize'&&!preview&&(i>=4?log[seasonOf(i)][week.sat]==='g'+i:log.boss[week.sat]&&week.id===i))awards(i);
    if(!preview&&(cmd==='wear'||cmd==='place')){
      dialog.close();
      window.dispatchEvent(new CustomEvent('gimmy-collectible',{detail:cmd==='wear'?'h'+(9+i):'f'+(20+i)}));
    }
  };
  page.onchange=e=>{if(e.target.id==='voyGrade')grade=+e.target.value};
  // The atlas reuses the journal's locks, trial ledgers and replay screens.
  const departures=[null,train,fly,concert,plant,stargaze,bake,wind,fold,light,shower];
  function status(n){
    const route=Object.values(stories)[n-2];
    const ready=n===1?book.total>0:route.ready();
    const length=n===1?seasonLength:railLength;
    const offset=n===1?0:seasonLength+(n-2)*railLength;
    const days=ready?Math.min(length,Math.max(0,book.total-offset)):0;
    return {ready,days,length,active:active===n};
  }
  function sail(n,shelf=false){
    const {ready,days}=status(n),index=Math.max(0,days-1);
    if(n>1)return departures[n-1](!ready,'',index,shelf);
    if(shelf)return showAlbum();
    if(!ready)return demo();
    demoPath=null;preview=false;replayBoss=false;fromTrain=false;
    read(index);
  }
  $('voySea').onclick=()=>sail(1);
  return {render,open,mission,status,sail};
}
