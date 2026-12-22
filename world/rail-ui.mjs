import {begin,codes,collection,decide,limit,reachable} from './endings.mjs?v=44';
import {taiwanDay} from '../school/retention.mjs?v=34';
import {seasonLength} from './voyage.mjs?v=42';
import {length} from './railway.mjs?v=45';
import {cameo,seascape} from './seascape.mjs?v=55';
import {station,lastPage,pending} from './rail-forks.mjs?v=46';
import {createPass} from './rail-pass.mjs?v=55';
import {ticketTitle,ticketNo,button,row,go,createShelf,seasons,memories} from './rail-album.mjs?v=55';

const $=id=>document.getElementById(id);
export function skyDefault(log){
  const second=Post.railPath(log);
  const first=Post.path(log).join('');
  const pair=log.skyOrigin||log.railEndings[second]+second;
  const sea=pair.slice(0,4),rail=pair.slice(4);
  return (sea===first||log.endings[sea]?sea:first)+(log.railEndings[rail]?rail:second);
}

export function moonDefault(log){
  const sky=Post.railPath(log,'sky');
  const code=log.moonOrigin||log.skyEndings[sky]+sky;
  const sea=code.slice(0,4),rail=code.slice(4,8),third=code.slice(8),main=Post.path(log).join('');
  return (sea===main||log.endings[sea]?sea:main)+(log.railEndings[rail]?rail:Post.railPath(log))+(log.skyEndings[third]?third:sky);
}

export const gardenDefault=log=>inherited(log,'garden','moon');
export const starDefault=log=>inherited(log,'star','garden');
export const bakeryDefault=log=>inherited(log,'bakery','star');
export const clockDefault=log=>inherited(log,'clock','bakery');
export const paperDefault=log=>inherited(log,'paper','clock');
export const lanternDefault=log=>inherited(log,'lantern','paper');
export const rainDefault=log=>inherited(log,'rain','lantern');
const pastIds=['','rail','sky','moon','garden','star','bakery','clock','paper','lantern'];
const numerals='一二三四五六七八九十';
function inherited(log,season,previous){
  const last=Post.railPath(log,previous),first=Post.path(log).join('');
  const history=log[season+'Origin']||log[previous+'Endings'][last]+last;
  return history.match(/.{4}/g).map((code,i)=>{
    if(!i)return code===first||log.endings[code]?code:first;
    const id=pastIds[i];
    return log[id+'Endings'][code]?code:Post.railPath(log,id);
  }).join('');
}

export function createRail({view,chime,battle,diary,album,update,season='rail',nextSeason}){
  const {prefix,base,prize,switches,keeperId,lineEpisode,series,keepers,previous,buttonId}=seasons[season];
  const sky=season==='sky',moon=season==='moon',garden=season==='garden',star=season==='star',bakery=season==='bakery',clock=season==='clock',paper=season==='paper',lantern=season==='lantern',rain=season==='rain';
  const ids=season==='rail'?['railSource']:['Sea','Rail','Sky','Moon','Garden','Star','Bakery','Clock','Paper','Lantern'].slice(0,base/4).map(s=>season+s);
  const offset=seasonLength+length*(ids.length-1);
  const stamps=season+'Endings',savedKey=season+'Replay';
  const {discovered,resumePass,savePass,stampMain}=createPass(season);
  const {drawStarts,drawShelf,drawEnding,drawClue}=createShelf(season);
  const plain=(k,b)=>switches[k].options[b];
  const testBook=bits=>({bits,[stamps]:{},[savedKey]:''});
  let today,book,log,origin,index,shown,first='',available=0;
  let trial=null,run=null,token='',screen='',lastDraw='',lastOrigin='';
  const main=(data=log)=>trial?trial.bits:Post.railPath(data,season);
  const seaTickets=(data=log)=>trial?codes:[...collection(data,Post.path(data).join(''),book.total)].sort();
  const books=[seaTickets,...pastIds.slice(1).map(name=>(data=log)=>
    trial?codes:codes.filter(code=>data[name+'Endings'][code]))];
  // Validate each album separately. Avoid materializing the Cartesian product of the earlier albums.
  const tickets=(data=log)=>({
    includes:code=>typeof code==='string'&&code.length===base&&
      ids.every((_,i)=>books[i](data).includes(code.slice(i*4,i*4+4)))
  });
  const gate={sky:Post.canSky,moon:Post.canMoon,garden:Post.canGarden,star:Post.canStar,bakery:Post.canBakery,clock:Post.canClock,paper:Post.canPaper,lantern:Post.canLantern,rain:Post.canRain}[season];
  const defaults={sky:skyDefault,moon:moonDefault,garden:gardenDefault,star:starDefault,bakery:bakeryDefault,clock:clockDefault,paper:paperDefault,lantern:lanternDefault,rain:rainDefault}[season];
  const ready=()=>gate?gate(log,book.total):first.length===4&&book.total>=seasonLength;
  const days=()=>trial?length:available;
  const ledger=()=>trial||log;
  const found=()=>discovered(ledger(),main(),days());
  const bookmark=()=>resumePass(ledger(),main(),days(),tickets());
  const route=()=>run?run.bits:main();
  const high=()=>run?limit(run,main(),days()):lastPage(days(),main());
  const low=()=>run?station(run.start):0;
  const original=()=>trial?trial.original:first;
  const originFor=bits=>ledger()[stamps][bits]||original();
  function render(progress,record,day){
    book=progress;log=record;
    first=gate&&ready()?defaults(log):Post.path(log).join('');
    available=ready()?Math.min(length,book.total-offset):0;
    today=day;
    const bits=Post.railPath(log,season),stage=Math.floor(Math.max(0,(pending(available,bits)??available-1))/7);
    const count=discovered(log,bits,available).size;
    $(buttonId).innerHTML=cameo(keeperId(stage,bits[stage]||0))+
      '<b>'+prefix+'</b><span>'+series+'</span><strong>'+(ready()?(count?prize+' '+count+'/16':available+' / '+length+' 話'):'試玩')+' ›</strong>';
  }
  function show(name,heading,html){
    screen=name;
    const label=trial?prefix+'試玩 · 不存檔、不領獎':heading;
    view(label,`<div data-season="${season}" class="endPage railPage${rain?' rainPage':lantern?' lanternPage':paper?' paperPage':clock?' clockPage':bakery?' bakeryPage':star?' starPage':garden?' gardenPage':sky?' skyPage':moon?' moonPage':''}">${html}<p id="endIssue" role="alert"></p></div>`);
  }
  function problem(msg){
    const issue=$('endIssue');
    issue.textContent=msg;
    issue.scrollIntoView({block:'nearest'});
  }
  function launch(demo=false,code='',page=0,showBook=false){
    trial=demo||!ready()?testBook(showBook?'0000':''):null;
    if(trial)trial.original=tickets().includes(code)?code:'0'.repeat(base);
    origin=tickets().includes(code)?code:original();
    lastDraw='';lastOrigin='';
    if(trial&&showBook)trial[stamps]['0000']=trial.original;
    if(showBook)return shelf();
    openMain(page);
  }
  function openMain(page){
    run=null;
    const stop=pending(days(),main());
    index=Math.min(Math.max(page,0),stop??days(),length-1);
    shown=false;
    draw();
  }
  function home(){
    origin=original();
    openMain(pending(days(),main())??Math.max(0,days()-1));
  }
  function shelf(){
    run=null;
    show('shelf',seasons[season].shelf,drawShelf(found(),main(),bookmark(),trial));
  }
  function ending(bits,code,status){
    if(!found().has(bits))return shelf();
    lastDraw=bits;lastOrigin=code;
    run=null;
    show('ending',prefix+' · 結局收藏冊',drawEnding(bits,code,found().size,status));
    if(status==='new'||status==='main')chime();
  }
  function arrive(){
    const bits=main();
    if(index!==27||days()<length||run||!codes.includes(bits))return;
    const owned=found().has(bits);
    if(!owned){
      let latest;
      const patch=data=>{
        latest=data;
        if(main(data)!==bits||!stampMain(data,bits,days(),tickets(data),origin))return false;
        if(season!=='rail'&&!trial)data[season+'Origin']=origin;
        return true;
      };
      const ok=trial?patch(trial):update(patch);
      if(ok===undefined)return problem(prize+'還沒存好，請檢查儲存空間再試一次。');
      if(!trial)log=latest;
      if(!ok){shelf();problem('主線已有更新，請回到故事再試一次。');return}
    }
    ending(bits,origin,owned?'main':'new');
  }
  function starts(source){
    if(!source||source!==main()&&!found().has(source))return shelf();
    show('starts',prefix+' · 重玩分支',drawStarts(source,main()));
  }
  // Accept only a current main route or a collected line. Keep the
  // replay cursor and its earlier endings together across devices.
  function persist(next,code,end=false){
    let latest;
    const patch=data=>{
      latest=data;
      return savePass(data,main(data),days(),tickets(data),token,code,next,end);
    };
    const ok=trial?patch(trial):update(patch);
    if(ok===undefined){problem('書籤還沒存好，請檢查儲存空間再試一次。');return false}
    if(!trial)log=latest;
    if(!ok){shelf();problem('進度已有更新，請從收藏冊接著玩。');return false}
    token=latest[savedKey];
    origin=code;run=next;index=run.page;
    return true;
  }
  function start(source,k,target='',replace=false){
    const next=begin(source,k,target);
    if(!reachable(next,main(),days(),found()))return shelf();
    if(!replace){
      token=ledger()[savedKey];
      const saved=bookmark();
      if(saved){
        show('replace',prefix+' · 重玩分支',`<div class="voyBody"><h2 id="voyTitle">要換一條路嗎？</h2>
          <p class="voyText">上次停在第 ${saved.run.page+1} 話。換到第 ${station(k)+1} 話會取代${prefix}的重玩書籤，各季主線、收藏和獎勵都會保留。</p>
          ${row(button('continue','接著原路玩'),go('replace-'+source+'-'+k+'-'+target,'換一條路'))}
          ${row(button('shelf','回收藏冊'))}</div>`);
        return;
      }
    }
    const from=originFor(source);
    const code=lastDraw===source&&tickets().includes(lastOrigin)?lastOrigin:tickets().includes(from)?from:original();
    if(persist(next,code)){shown=true;draw()}
  }
  function resume(){
    const saved=bookmark();
    if(!saved)return shelf();
    token=ledger()[savedKey];
    origin=saved.origin;run=saved.run;index=run.page;
    shown=index===0;
    draw();
  }
  function move(i,next=run){
    const max=next?limit(next,main(),days()):high();
    if(!Number.isInteger(i)||i<low()||i>max)return;
    if(next){
      if(i===27){
        const status=found().has(next.bits)?'again':'new';
        if(persist(next,origin,true))ending(next.bits,origin,status);
        return;
      }
      if(!persist({...next,page:i},origin))return;
    }
    index=i;shown=i===0&&!!next?.bits.length;
    draw();
  }
  function choose(k,b,confirm=false){
    if(index!==station(k)||k!==route().length||index>=days()||![0,1].includes(b))return;
    if(run){
      const next=decide(run,b);
      if(next)move(Math.min(index+1,limit(next,main(),days())),next);
      return;
    }
    const opt=plain(k,b),id=keeperId(k,b);
    if(!trial&&!confirm){
      show('confirm',prefix+' · 第 '+(k+1)+' 站',`<div class="voyBody">
        <div class="voyHello">${cameo(id)}<div><h2 id="voyTitle">${opt.name}</h2><p>週末 Boss · ${keepers[id-base].name}</p></div></div>
        <p class="voyText">${opt.effect}</p>
        <p class="voyNote">這次選擇會記在${prefix}主線，依序排入週末挑戰。切換前情也會沿用這個選擇。想看另一條路，隨時可以重玩。</p>
        ${row(button('resume','再想一想'),go('confirm-'+k+'-'+b,'就這樣出發！'))}</div>`);
      return;
    }
    if(trial){trial.bits+=b;trial.original=origin}
    else{
      const expected=main();
      let latest;
      const ok=update(data=>{
        latest=data;
        if(!tickets(data).includes(origin)||Post.railPath(data,season)!==expected||
           (season==='rail'&&Post.path(data).join('')!==first))return false;
        if(!Post.chooseRail(data,taiwanDay(Date.now()),book.total,k,b,season))return false;
        if(season!=='rail')data[season+'Origin']=origin;
        return true;
      });
      if(ok===undefined)return problem(prize+'還沒存好，請檢查儲存空間再試一次。');
      log=latest;
      if(!ok){home();problem('主線已有更新，請依最新進度繼續。');return}
    }
    chime();
    if(index<high())move(index+1);
    else{shown=true;draw()}
  }
  function choices(k){
    return `<div class="routeQuestion">${switches[k].ask}</div><div class="routeOptions railOptions">${switches[k].options.map((opt,b)=>{
      const id=keeperId(k,b);
      const guide=run?.target&&run.target.startsWith(route()+b);
      const label=guide?'★ '+prize+'線索 · ':run?.source[k]===String(b)?'上次選了 · ':'';
      return button('pick-'+k+'-'+b,`${cameo(id)}<span><b>${opt.name}</b><span>${opt.action}</span>
        <small>${label}Boss · ${keepers[id-base].name}</small></span><i>›</i>`,guide?'guidedPath':'');
    }).join('')}</div>`;
  }
  function stations(){
    return `<div class="trainStops">${keepers.map((keeper,k)=>{
      const bit=route()[k],id=keeperId(k,bit||0);
      const allowed=station(k)>=low()&&station(k)<=high();
      return `<button data-rail="go-${station(k)}" ${Math.floor(index/7)===k?'aria-current="step"':''} ${allowed?'':'disabled'}>
        ${cameo(id)}<b>${keeper.port}</b><span>${bit===undefined?'第 '+(station(k)+1)+' 話':plain(k,bit).name}</span></button>`;
    }).join('')}</div>`;
  }
  function controls(e,unlocked,open,ask){
    if(ask)return choices(e.stage);
    const back=index>low()?button('go-'+(index-1),'‹ 上一話'):'';
    if(!unlocked)return row(back,go('close','回今日冒險'));
    if(!open)return row(back,go('reveal',e.action+' ›'));
    if(index===27)return row(back,go('finish','打開結局'+prize+' ›'));
    const max=high(),atEnd=index===max;
    const forward=atEnd?go(run?'main':'close',run?'回'+prefix+'主線':'回今日冒險'):go('go-'+(index+1),'下一話 ›');
    const jump=max===27?'快轉到結局 ›':max%7===0?'下一個選擇 ›':'快轉到第 '+(max+1)+' 話 ›';
    const hint=atEnd?'<p class="railTip">'+(run?'主線解鎖更多故事後，從書籤接著玩。':'下次完成今日三關，就能打開第 '+(index+2)+' 話。')+'</p>':'';
    return hint+row(back,forward,index+1<max?button('go-'+max,jump,'railFast'):'');
  }
  function draw(keepHistory=false){
    if(!trial&&(!ready()||!tickets().includes(origin)))return diary();
    if(run&&!reachable(run,main(),days(),found()))return shelf();
    const bits=route(),e=lineEpisode(index,origin,bits),k=e.stage;
    const unlocked=index<days(),open=unlocked&&(!e.action||shown);
    const ask=!!(open&&e.fork&&bits.length===k);
    const selected=bits[k]===undefined?null:plain(k,bits[k]);
    const id=selected?keeperId(k,bits[k]):e.arc;
    const active=Post.train(log,today,book.total,season);
    const current=!trial&&!run&&active.id===id&&(active.stage===undefined||active.stage===k);
    const boss=current?active.won?'查看獎勵':active.open?'正式挑戰':'週末 Boss':'試玩 Boss';
    const picker=(id,label,options,value,title)=>`<label class="railTicket"><b>${label}</b><select id="${id}" aria-label="切換${label}">${options.map(c=>`<option value="${c}" ${c===value?'selected':''}>No. ${ticketNo(c)}　${title(c)}${!trial&&c===first?'（主線）':''}</option>`).join('')}</select></label>`;
    const selectors=ids.map((id,i)=>picker(id,'第'+numerals[i]+'季結局',
      books[i](),origin.slice(i*4,i*4+4),i?seasons[pastIds[i]].endingName:ticketTitle)).join('');
    const recap=origin.match(/.{4}/g).map((part,i)=>{
      const label='第'+numerals[i]+'季 '+ticketNo(part);
      return ids.length>=6?'<b>'+label+'</b>':label;
    }).join(ids.length>=6?'':' · ');
    const displayHistory=keepHistory||(index===0&&!open&&ids.length<6&&(!star||!matchMedia('(max-height:740px)').matches));
    const ticket=ids.length>=3?`<details class="moonHistory" ${displayHistory?'open':''}>
        <summary>切換前${numerals[ids.length-1]}季結局 <span>${recap}</span></summary>
        <div class="skyPair">${selectors}</div></details>`:sky?'<div class="skyPair">'+selectors+'</div>':selectors;
    const memory=selected&&(e.fork||index%7===1)?
      `<div class="routeMemory"><b>${run?'重玩':'你的選擇'} · ${selected.name}　｜　${keepers[id-base].name}</b>${selected.effect}</div>`:'';
    const label=run?'重玩分支 · 自動存書籤':prefix+' · 已解鎖 '+available+' / 28 話';
    const change=run&&selected?button('redo-'+k,'重選這一站'):
      trial&&selected&&main().length<4?button('try-'+k,'重選這一站'):
      selected&&!!e.fork?button('start-'+main()+'-'+k,'從這站重玩'):'';
    const info=unlocked?open?`<div class="trainStory">${e.action?'<small>✦ '+e.action+(e.memory?'　·　來自'+e.memory:season==='rail'&&index===8?'　·　來自'+ticketTitle(origin):'')+'</small>':''}<p class="voyText">${e.story}</p></div>`:''
      :`<p class="voyNote">${book.today?'今天三關已完成！明天':'今天'}完成英文、數學和複習，就能打開這一話。${e.fork?'這次由你來選路線！':''}</p>`;
    const collectionButton=button('shelf','結局收藏冊 '+found().size+'/16','railBookLink');
    show('read',label,`<div class="voyPicture${ask?' forkScene':''}">${seascape(id,'train',e.number,bits,e.companion)}<span>${run?'重玩分支':e.line||series}　·　${e.place}</span></div>
      <div class="voyBody">
      ${ticket}
      <h2 id="voyTitle">第 ${e.number} 話　${e.title}</h2>
      ${(clock||paper||lantern||rain)&&ask&&!index?'':'<p class="voyText">'+e.clue+'</p>'}
      ${e.seals&&!open?'<div class="clockSeals" aria-label="前幾季的印記">'+e.seals.map((title,i)=>'<span>'+['船','車','雲','月','花','星','麵包','懷錶','紙龍'][i]+' · '+title+'</span>').join('')+'</div>':''}
      ${e.fork?info+memory:memory+info}
      ${controls(e,unlocked,open,ask)}
      ${ask?'<p class="routeFoot">'+(run?'重玩只會改變這次的路線。':'第 '+(k+1)+' 次選擇，共 4 次。')+'</p>':''}
      ${!ask&&selected?row(button('boss',boss+' · '+keepers[id-base].name,'voyBlue'),change||button('list','選話與信物')):''}
      ${row(collectionButton,run||ask||change||!selected?button('list','選話與信物'):button('starts-'+main(),'重玩分支'))}
      ${!ask?stations():''}
      ${trial?'':row(button('diary','航海日誌'),button('album',previous+'收藏冊'))}
      </div>`);
  }
  function list(){
    let chapters='';
    for(let i=low();i<=high();i++){
      const e=lineEpisode(i,origin,route()),k=e.stage;
      const choice=route()[k];
      const note=e.fork?choice!==undefined?plain(k,choice).name:'等你選擇':e.action?'動手試試':e.line;
      chapters+=button('go-'+i,cameo(keeperId(k,choice||0))+'<span>第 '+(i+1)+' 話　'+e.title+'<small>'+e.place+' · '+note+'</small></span>›');
    }
    show('list',prefix+' · 選話',`<div class="voyBody">
      <h2 id="voyTitle">${series}</h2><div class="routeMemory">從「${memories(origin)}」出發<br>隨身信物 · ${lineEpisode(0,origin,'').item}</div>
      <p>${rain?'第十季的花燈帶你進入每一站。把第一、二、三季的信物依序和第七、八、九季搭配，接著用第四到六季的本領幫忙。誰在等雨？跟著十張訂單，做出自己的小傘。':lantern?'翻翻先用第九季的本領開路。每站前兩個難題，分別把第一季和第七季、第二季和第八季的選擇配成一組，接著用第三到第六季的信物。你這次的選擇會改變花燈的形狀、燈光、剪影和去處。':paper?'每站先把第七季的早餐和第八季的懷錶合在一起，再依序用到第一至第六季的選擇。翻翻的角、顏色、胸前的記號和出發方式，都由你決定。':clock?'每站先用發發的食譜開門，再依序用上第一到第六季的選擇。換一段回憶，試試不同的解法！這季的四次選擇會決定懷錶的外形、顏色、圖案和去處。':bakery?'每站第 2 到第 7 天，依序用前六季的選擇幫發發。換一段回憶，看看你能用什麼新方法！這次選的形狀、抹醬、配料和分享方式，會變成你的專屬食譜。':star?'每站第 2 到第 6 天，依序用前五季的選擇幫跳跳找路。換一段回憶，同一個難題就有新解法。這次的四個決定，會畫出不同的星圖。':garden?'每站第 3 到第 6 天，依序用前四季的選擇解謎。切換結局，看看點點會發現什麼！這一季的四次選擇，會改變花器、花色、花瓣和花心。':moon?'每站的第 3、4、5 天，依序用到第一、二、三季的一次選擇。換一段前情，看小休怎麼過關。你在這一季的四個決定會變成唱片的旋律。':sky?'兩季的結局會帶來不同信物和幫手。你可以分別換一張郵票或車票。每一站都有兩次用前情解謎的機會。':trial?'任選第一季的車票，試玩四次選擇。可以快轉到下一次選擇。':'第一季車票會改變信物和到站故事。主線選完路，就能在收藏冊從那一站重玩。'}</p>
      ${row(go('resume','回到第 '+(index+1)+' 話'),button('shelf',prefix+'收藏冊'))}
      <div class="voyLog">${chapters}</div></div>`);
  }
  $('voyPage').addEventListener('change',ev=>{
    const {id,value}=ev.target;
    const part=ids.indexOf(id);
    if(part<0||!codes.includes(value))return;
    const code=origin.slice(0,4*part)+value+origin.slice(4*part+4);
    if(!tickets().includes(code))return;
    if(run&&!persist(run,code))return;
    origin=code;shown=false;draw(true);
  });
  $('voyPage').addEventListener('click',ev=>{
    const el=ev.target.closest('button[data-rail]');
    if(!el||el.disabled||el.closest('[data-season]')?.dataset.season!==season)return;
    const [cmd,a,b,c]=el.dataset.rail.split('-');
    if(nextSeason&&['sky','moon','garden','star','bakery','clock','paper','lantern','rain'].includes(cmd)&&screen==='ending')return nextSeason(!!trial,lastOrigin+lastDraw);
    if(nextSeason&&['skyBook','moonBook','gardenBook','starBook','bakeryBook','clockBook','paperBook','lanternBook','rainBook'].includes(cmd))return nextSeason(!!trial,'',0,true);
    if(cmd==='go')return move(+a);
    if(cmd==='reveal'&&index<days()){
      if(index===27)return arrive();
      shown=true;chime();draw();
      const area=$('voyPage');
      ((clock||paper||lantern||rain)&&area.querySelector('.railOptions')||area.querySelector('.trainStory'))?.scrollIntoView({block:'nearest'});
    }
    if(cmd==='pick'&&screen==='read')choose(+a,+b);
    if(cmd==='confirm'&&screen==='confirm')choose(+a,+b,true);
    if(cmd==='try'&&trial&&!run&&main().length<4){
      trial[savedKey]='';trial.bits=main().slice(0,+a);index=station(+a);shown=true;draw();
    }
    if(cmd==='redo'&&run&&+a>=run.start){
      const next={...run,bits:run.bits.slice(0,+a),page:station(+a)};
      if(persist(next,origin)){shown=true;draw()}
    }
    if(cmd==='list')list();
    if(cmd==='resume')draw();
    if(cmd==='close')$('voyDialog').close();
    if(cmd==='diary')diary();
    if(cmd==='album')album();
    if(cmd==='boss'){
      const k=Math.floor(index/7),bit=route()[k];
      const w=Post.train(log,today,book.total,season);
      if(bit!==undefined)battle(keeperId(k,bit),!!trial||!!run||w.stage!==undefined&&w.stage!==k);
    }
    if(cmd==='shelf')shelf();
    if(cmd==='main')home();
    if(cmd==='reset'&&trial)launch(true,original());
    if(cmd==='finish'&&index===27)arrive();
    if(cmd==='stamp'&&codes.includes(a)){
      if(found().has(a))ending(a,originFor(a),'read');
      else show('clue',prefix+' · '+prize+'線索',drawClue(found(),a));
    }
    if(cmd==='starts')starts(a);
    if(cmd==='start'||cmd==='replace')start(a,+b,c,cmd==='replace');
    if(cmd==='continue')resume();
  });
  return {render,launch,ready,draw};
}
