import {begin,codes,collection,decide,limit,reachable} from './endings.mjs?v=44';
import {taiwanDay} from '../school/retention.mjs?v=34';
import {seasonLength} from './voyage.mjs?v=42';
import {series,keepers,length} from './railway.mjs?v=45';
import {cameo,seascape} from './seascape.mjs?v=45';
import {switches,station,keeperId,lastPage,pending,lineEpisode} from './rail-forks.mjs?v=46';
import {discovered,resumePass,savePass,stampMain} from './rail-pass.mjs?v=46';
import {ticketTitle,ticketNo,button,row,go,drawStarts,drawShelf,drawEnding,drawClue} from './rail-album.mjs?v=46';

const $=id=>document.getElementById(id);
const testBook=bits=>({bits,railEndings:{},railReplay:''});
const plain=(k,b)=>switches[k].options[b];

export function createRail({view,chime,battle,diary,album,update}){
  let today,book,log,origin,index,shown,first='',available=0;
  let trial=null,run=null,token='',screen='',lastDraw='',lastOrigin='';
  const main=(data=log)=>trial?trial.bits:Post.railPath(data);
  const tickets=(data=log)=>trial?codes:[...collection(data,Post.path(data).join(''),book.total)].sort();
  const ready=()=>first.length===4&&book.total>=seasonLength;
  const days=()=>trial?length:available;
  const ledger=()=>trial||log;
  const found=()=>discovered(ledger(),main(),days());
  const bookmark=()=>resumePass(ledger(),main(),days(),tickets());
  const route=()=>run?run.bits:main();
  const high=()=>run?limit(run,main(),days()):lastPage(days(),main());
  const low=()=>run?station(run.start):0;
  const original=()=>trial?trial.original:first;
  const originFor=bits=>ledger().railEndings[bits]||original();
  function render(progress,record,day){
    book=progress;log=record;first=Post.path(log).join('');
    available=ready()?Math.min(length,book.total-seasonLength):0;
    today=day;
    const bits=Post.railPath(log),stage=Math.floor(Math.max(0,(pending(available,bits)??available-1))/7);
    const count=discovered(log,bits,available).size;
    $('voyRail').innerHTML=cameo(keeperId(stage,bits[stage]||0))+
      '<b>第二季</b><span>'+series+'</span><strong>'+(ready()?(count?'車票 '+count+'/16':available+' / '+length+' 話'):'試玩')+' ›</strong>';
  }
  function show(name,heading,html){
    screen=name;
    const label=trial?'第二季試玩 · 不存檔、不領獎':heading;
    view(label,`<div class="endPage railPage">${html}<p id="endIssue" role="alert"></p></div>`);
  }
  function problem(msg){
    const issue=$('endIssue');
    issue.textContent=msg;
    issue.scrollIntoView({block:'nearest'});
  }
  function launch(demo=false,code='',page=0,showBook=false){
    trial=demo||!ready()?testBook(showBook?'0000':''):null;
    if(trial)trial.original=codes.includes(code)?code:'0000';
    origin=tickets().includes(code)?code:original();
    lastDraw='';lastOrigin='';
    if(trial&&showBook)trial.railEndings['0000']=trial.original;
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
    show('shelf','明天號 · 紀念車票',drawShelf(found(),main(),bookmark(),trial));
  }
  function ending(bits,code,status){
    if(!found().has(bits))return shelf();
    lastDraw=bits;lastOrigin=code;
    run=null;
    show('ending','第二季 · 結局收藏冊',drawEnding(bits,code,found().size,status));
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
        return main(data)===bits&&stampMain(data,bits,days(),tickets(data),origin);
      };
      const ok=trial?patch(trial):update(patch);
      if(ok===undefined)return problem('車票還沒存好，請檢查儲存空間再試一次。');
      if(!trial)log=latest;
      if(!ok){shelf();problem('主線已有更新，請回到故事再試一次。');return}
    }
    ending(bits,origin,owned?'main':'new');
  }
  function starts(source){
    if(!source||source!==main()&&!found().has(source))return shelf();
    show('starts','第二季 · 重玩分支',drawStarts(source,main()));
  }
  // Accept only a current main route or a collected line. Keep the
  // replay cursor and its first-season ticket together across devices.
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
    token=latest.railReplay;
    origin=code;run=next;index=run.page;
    return true;
  }
  function start(source,k,target='',replace=false){
    const next=begin(source,k,target);
    if(!reachable(next,main(),days(),found()))return shelf();
    if(!replace){
      token=ledger().railReplay;
      const saved=bookmark();
      if(saved){
        show('replace','第二季 · 重玩分支',`<div class="voyBody"><h2 id="voyTitle">要換一條路嗎？</h2>
          <p class="voyText">上次停在第 ${saved.run.page+1} 話。換到第 ${station(k)+1} 話會取代第二季的重玩書籤，兩季主線、收藏和獎勵都會保留。</p>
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
    token=ledger().railReplay;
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
      show('confirm','第二季 · 第 '+(k+1)+' 站',`<div class="voyBody">
        <div class="voyHello">${cameo(id)}<div><h2 id="voyTitle">${opt.name}</h2><p>週末 Boss · ${keepers[id-4].name}</p></div></div>
        <p class="voyText">${opt.effect}</p>
        <p class="voyNote">這次選擇會記在第二季主線，依序排入週末挑戰。換第一季郵票也會沿用這個選擇。想看另一條路，隨時可以重玩。</p>
        ${row(button('resume','再想一想'),go('confirm-'+k+'-'+b,'就這樣出發！'))}</div>`);
      return;
    }
    if(trial){trial.bits+=b;trial.original=origin}
    else{
      const expected=main();
      let latest;
      const ok=update(data=>{
        latest=data;
        return Post.path(data).join('')===first&&Post.railPath(data)===expected&&
          Post.chooseRail(data,taiwanDay(Date.now()),book.total,k,b);
      });
      if(ok===undefined)return problem('車票還沒存好，請檢查儲存空間再試一次。');
      log=latest;
      if(!ok){home();problem('主線已有更新，請依最新車票繼續。');return}
    }
    chime();
    if(index<high())move(index+1);
    else{shown=true;draw()}
  }
  function choices(k){
    return `<div class="routeQuestion">${switches[k].ask}</div><div class="routeOptions railOptions">${switches[k].options.map((opt,b)=>{
      const id=keeperId(k,b);
      const guide=run?.target&&run.target.startsWith(route()+b);
      const label=guide?'★ 車票線索 · ':run?.source[k]===String(b)?'上次選了 · ':'';
      return button('pick-'+k+'-'+b,`${cameo(id)}<span><b>${opt.name}</b><span>${opt.action}</span>
        <small>${label}Boss · ${keepers[id-4].name}</small></span><i>›</i>`,guide?'guidedPath':'');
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
    if(index===27)return row(back,go('finish','打開結局車票 ›'));
    const max=high(),atEnd=index===max;
    const forward=atEnd?go(run?'main':'close',run?'回第二季主線':'回今日冒險'):go('go-'+(index+1),'下一話 ›');
    const jump=max===27?'快轉到結局 ›':max%7===0?'下一個選擇 ›':'快轉到第 '+(max+1)+' 話 ›';
    const hint=atEnd?'<p class="railTip">'+(run?'主線解鎖更多故事後，從書籤接著玩。':'下次完成今日三關，就能打開第 '+(index+2)+' 話。')+'</p>':'';
    return hint+row(back,forward,index+1<max?button('go-'+max,jump,'railFast'):'');
  }
  function draw(){
    if(!trial&&(!ready()||!tickets().includes(origin)))return diary();
    if(run&&!reachable(run,main(),days(),found()))return shelf();
    const bits=route(),e=lineEpisode(index,origin,bits),k=e.stage;
    const unlocked=index<days(),open=unlocked&&(!e.action||shown);
    const ask=!!(open&&e.fork&&bits.length===k);
    const selected=bits[k]===undefined?null:plain(k,bits[k]);
    const id=selected?keeperId(k,bits[k]):e.arc;
    const active=Post.train(log,today,book.total);
    const current=!trial&&!run&&active.id===id&&(active.stage===undefined||active.stage===k);
    const boss=current?active.won?'查看獎勵':active.open?'正式挑戰':'週末 Boss':'試玩 Boss';
    const ticket=tickets().map(c=>`<option value="${c}" ${c===origin?'selected':''}>No. ${ticketNo(c)}　${ticketTitle(c)}${!trial&&c===first?'（主線）':''}</option>`).join('');
    const memory=selected&&(e.fork||index%7===1)?
      `<div class="routeMemory"><b>${run?'重玩':'你的選擇'} · ${selected.name}　｜　${keepers[id-4].name}</b>${selected.effect}</div>`:'';
    const label=run?'重玩分支 · 自動存書籤':'第二季 · 已解鎖 '+available+' / 28 話';
    const change=run&&selected?button('redo-'+k,'重選這一站'):
      trial&&selected&&main().length<4?button('try-'+k,'重選這一站'):
      selected&&!!e.fork?button('start-'+main()+'-'+k,'從這站重玩'):'';
    const info=unlocked?open?`<div class="trainStory">${e.action?'<small>✦ '+e.action+(index===8?'　·　來自'+ticketTitle(origin):'')+'</small>':''}<p class="voyText">${e.story}</p></div>`:''
      :`<p class="voyNote">${book.today?'今天三關已完成！明天':'今天'}完成英文、數學和複習，就能打開這一話。${e.fork?'這次由你來選路線！':''}</p>`;
    const collectionButton=button('shelf','結局收藏冊 '+found().size+'/16','railBookLink');
    show('read',label,`<div class="voyPicture${ask?' forkScene':''}">${seascape(id,'train',e.number)}<span>${run?'重玩分支':e.line||series}　·　${e.place}</span></div>
      <div class="voyBody">
      <label class="railTicket"><b>第一季結局</b><select id="railSource" aria-label="切換第一季結局">${ticket}</select></label>
      <h2 id="voyTitle">第 ${e.number} 話　${e.title}</h2>
      <p class="voyText">${e.clue}</p>
      ${e.fork?info+memory:memory+info}
      ${controls(e,unlocked,open,ask)}
      ${ask?'<p class="routeFoot">'+(run?'重玩只會改變這次的路線。':'第 '+(k+1)+' 次選擇，共 4 次。')+'</p>':''}
      ${!ask&&selected?row(button('boss',boss+' · '+keepers[id-4].name,'voyBlue'),change||button('list','選話與信物')):''}
      ${row(collectionButton,run||ask||change||!selected?button('list','選話與信物'):button('starts-'+main(),'重玩分支'))}
      ${!ask?stations():''}
      ${trial?'':row(button('diary','航海日誌'),button('album','第一季收藏冊'))}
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
    show('list','第二季 · 選話',`<div class="voyBody">
      <h2 id="voyTitle">${series}</h2><div class="routeMemory">從「${ticketTitle(origin)}」出發<br>隨身信物 · ${lineEpisode(0,origin,'').item}</div>
      <p>${trial?'任選第一季的車票，試玩四次選擇。可以快轉到下一次選擇。':'第一季車票會改變信物和到站故事。主線選完路，就能在收藏冊從那一站重玩。'}</p>
      ${row(go('resume','回到第 '+(index+1)+' 話'),button('shelf','第二季收藏冊'))}
      <div class="voyLog">${chapters}</div></div>`);
  }
  $('voyPage').addEventListener('change',ev=>{
    if(ev.target.id!=='railSource'||!tickets().includes(ev.target.value))return;
    const code=ev.target.value;
    if(run&&!persist(run,code))return;
    origin=code;shown=false;draw();
  });
  $('voyPage').addEventListener('click',ev=>{
    const el=ev.target.closest('button[data-rail]');
    if(!el||el.disabled)return;
    const [cmd,a,b,c]=el.dataset.rail.split('-');
    if(cmd==='go')return move(+a);
    if(cmd==='reveal'&&index<days()){
      if(index===27)return arrive();
      shown=true;chime();draw();
      $('voyPage').querySelector('.trainStory')?.scrollIntoView({block:'nearest'});
    }
    if(cmd==='pick'&&screen==='read')choose(+a,+b);
    if(cmd==='confirm'&&screen==='confirm')choose(+a,+b,true);
    if(cmd==='try'&&trial&&!run&&main().length<4){
      trial.railReplay='';trial.bits=main().slice(0,+a);index=station(+a);shown=true;draw();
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
      const w=Post.train(log,today,book.total);
      if(bit!==undefined)battle(keeperId(k,bit),!!trial||!!run||w.stage!==undefined&&w.stage!==k);
    }
    if(cmd==='shelf')shelf();
    if(cmd==='main')home();
    if(cmd==='reset'&&trial)launch(true,original());
    if(cmd==='finish'&&index===27)arrive();
    if(cmd==='stamp'&&codes.includes(a)){
      if(found().has(a))ending(a,originFor(a),'read');
      else show('clue','第二季 · 車票線索',drawClue(found(),a));
    }
    if(cmd==='starts')starts(a);
    if(cmd==='start'||cmd==='replace')start(a,+b,c,cmd==='replace');
    if(cmd==='continue')resume();
  });
  return {render,launch,ready,draw};
}
