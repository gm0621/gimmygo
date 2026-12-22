import {codes,collection,digits,number} from './endings.mjs?v=44';
import {routeEpisode} from './branches.mjs?v=43';
import {seasonLength} from './voyage.mjs?v=42';
import {series,railEpisode,keepers,length} from './railway.mjs?v=45';
import {cameo,seascape} from './seascape.mjs?v=45';

const title=code=>routeEpisode(seasonLength-1,digits(code)).title;
const ticketNo=code=>String(number(code)).padStart(2,'0');
const button=(id,text,style='')=>`<button data-rail="${id}" class="${style}">${text}</button>`;
const row=(...children)=>`<div class="voyRow">${children.join('')}</div>`;
const $=id=>document.getElementById(id);
export function createRail({view,chime,battle,diary,album}){
  let today,book,log,code,index,sample,shown,main='',available=0;
  const stamps=()=>sample?codes:[...collection(log,main,book.total)].sort();
  const cap=()=>sample?length:available;
  const ready=()=>main.length===4&&book.total>=seasonLength;
  function render(progress,record,day){
    book=progress;log=record;main=Post.path(log).join('');
    available=ready()?Math.min(length,book.total-seasonLength):0;
    today=day;
    $('voyRail').innerHTML=cameo(4+Math.floor(Math.max(0,available-1)/7))+
      '<b>第二季</b><span>'+series+'</span><strong>'+(ready()?available+' / '+length+' 話':'試玩')+' ›</strong>';
  }
  function launch(demo=false,origin='',page=0){
    sample=demo||!ready();
    code=stamps().includes(origin)?origin:sample?codes[0]:main;
    index=Math.min(Math.max(page,0),cap(),length-1);
    shown=false;
    draw();
  }
  function stations(){
    return `<div class="trainStops">${keepers.map((keeper,k)=>{
      const current=Math.floor(index/7)===k;
      return `<button data-rail="go-${7*k}" ${current?'aria-current="step"':''} ${k*7>=cap()?'disabled':''}>
        ${cameo(k+4)}<b>${keeper.port}</b><span>第 ${7*k+1} 話</span></button>`;
    }).join('')}</div>`;
  }
  function draw(){
    if(!sample&&(!ready()||!stamps().includes(code)))return diary();
    const e=railEpisode(index,code),unlocked=index<cap(),last=index===length-1;
    const keeper=keepers[e.arc-4],active=Post.train(log,today,book.total);
    const ticket=stamps().map(c=>`<option value="${c}" ${c===code?'selected':''}>No. ${ticketNo(c)}　${title(c)}${!sample&&c===main?'（主線）':''}</option>`).join('');
    const open=unlocked&&(!e.action||shown);
    const back=index>0?button('go-'+(index-1),'‹ 上一話'):'';
    const next=index+1<cap()?
      button('go-'+(index+1),'下一話 ›','voyGo'):last?button('go-0','回到第 1 話','voyGo'):button('close','回今日冒險','voyGo');
    const act=unlocked&&!open?button('reveal',e.action+' ›','voyGo'):next;
    const current=!sample&&active.id===e.arc;
    const boss=current?active.won?'查看獎勵':active.open?'正式挑戰':'週末 Boss':'試玩 Boss';
    const hint=last?(stamps().length>1?'★ 明天號抵達終點！換一張郵票，看看慢慢會在哪裡下車。':'★ 明天號抵達終點！去結局收藏冊重玩第一季，找一張新車票吧。'):
      index+1===cap()?'下次完成今日三關，就能打開第 '+(index+2)+' 話。':'';
    view(sample?'第二季試玩 · 不存檔、不領獎':'第二季 · 已解鎖 '+available+' / '+length+' 話',
      `<div class="railPage">
      <div class="voyPicture">${seascape(e.arc,'train',e.number)}<span>${series}　·　${e.place}</span></div>
      <div class="voyBody">
      <label class="railTicket"><b>第一季結局</b><select id="railSource" aria-label="切換第一季結局">${ticket}</select></label>
      <h2 id="voyTitle">第 ${e.number} 話　${e.title}</h2>
      <p class="voyText">${e.clue}</p>
      ${unlocked?open?`<div class="trainStory">${e.action?'<small>✦ '+e.action+(index===8?'　·　來自'+title(code):'')+'</small>':''}<p class="voyText">${e.story}</p></div>${hint?'<p class="railTip">'+hint+'</p>':''}`:''
      :`<p class="voyNote">${book.today?'今天的三關已經完成！明天':'今天'}完成英文、數學和複習，就能讀到這一話。${available?'之前的故事可以從下面的車站回顧。':''}</p>`}
      ${row(back,act)}
      ${stations()}
      ${row(button('boss',boss+' · '+keeper.name,'voyBlue'),button('list','選話與信物'))}
      ${sample?(index===0?'<p class="railTip">試試看，換一張郵票，再到第 9 話拯救雨滴。</p>':'')+
        row(index===8?button('go-0','回到開場'):button('go-8','第 9 話 · 救雨滴'),last?button('go-7','回倒雨湖'):button('go-27','直達結局 ›')):
        row(button('diary','航海日誌'),button('album','結局收藏冊'))}
      </div></div>`);
  }
  function list(){
    const item=railEpisode(0,code).item;
    let chapters='';
    for(let i=0;i<cap();i++){
      const e=railEpisode(i,code);
      chapters+=button('go-'+i,cameo(e.arc)+'<span>第 '+(i+1)+' 話　'+e.title+'<small>'+e.place+(e.action?' · 動手試試':'')+'</small></span>›');
    }
    view(sample?'第二季試玩 · 不存檔、不領獎':'第二季 · 選話',`<div class="voyBody">
      <h2 id="voyTitle">${series}</h2><div class="routeMemory">從「${title(code)}」出發<br>隨身信物 · ${item}</div>
      <p>${sample?'試玩可以任選 16 種開場和 28 話。':'主線會接續第一季原本的結局。切換已收藏的郵票可以重讀其他版本，不改變主線。'}</p>
      ${row(button('resume','回到第 '+(index+1)+' 話','voyGo'),sample?'':button('album','找更多郵票'))}
      <div class="voyLog">${chapters}</div></div>`);
  }
  $('voyPage').addEventListener('change',ev=>{
    if(ev.target.id!=='railSource'||!stamps().includes(ev.target.value))return;
    code=ev.target.value;shown=false;draw();
  });
  $('voyPage').addEventListener('click',ev=>{
    const el=ev.target.closest('button[data-rail]');
    if(!el||el.disabled)return;
    const [cmd,n]=el.dataset.rail.split('-');
    if(cmd==='go'&&Number.isInteger(+n)&&+n>=0&&+n<cap()){index=+n;shown=false;draw()}
    if(cmd==='reveal'&&index<cap()){
      shown=true;chime();draw();
      $('voyPage').querySelector('.trainStory')?.scrollIntoView({block:'nearest'});
    }
    if(cmd==='list')list();
    if(cmd==='resume')draw();
    if(cmd==='close')$('voyDialog').close();
    if(cmd==='diary')diary();
    if(cmd==='album')album();
    if(cmd==='boss')battle(railEpisode(index,code).arc,sample);
  });
  return {render,launch,ready,draw};
}
