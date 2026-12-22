import {begin,codes,collect,collection,decide,decode,digits,encode,hint,limit,number,reachable,suggest} from './endings.mjs?v=44';
import {forks,routeEpisode} from './branches.mjs?v=43';
import {guardians} from './voyage.mjs?v=42';
import {cameo,seascape} from './seascape.mjs?v=52';

const $=id=>document.getElementById(id);
const row=(...items)=>`<div class="voyRow">${items.join('')}</div>`;
const button=(action,text,style='')=>`<button data-ending="${action}" class="${style}">${text}</button>`;
const go=(action,text)=>button(action,text,'voyGo');
const tag=code=>'No. '+String(number(code)).padStart(2,'0');
const final=code=>routeEpisode(27,digits(code));
const first=stage=>stage*7+1;
const boss=(stage,bit)=>Post.routes[stage][bit];
const option=(i,b)=>forks[i].options[b];
const marker=(i,b)=>cameo(boss(i,b));
// Each stamp pairs one island illustration with one of four night skies.
const items=[16,10,21,20,9,14,6,19,1,22,5,11,2,15,8,23];
function stamp(code){
  return `<span aria-hidden="true" class="endStamp tone${+code[0]*2+(+code[1])}">${WorldArt.furniture(items[number(code)-1])}</span>`;
}
function routeStrip(code){
  return `<div class="voyTrail">${digits(code).map((b,k)=>`<div class="sailed">${marker(k,b)}<span>${option(k,b).name}</span></div>`).join('')}</div>`;
}

export function createAlbum({view,update,home,chime,practice,train}){
  let record,book,sample=null,run=null,screen='',token='';
  const ledger=()=>sample||record;
  const main=()=>sample?sample.original:Post.path(record).join('');
  const days=()=>sample?28:book.total;
  const found=()=>collection(ledger(),main(),days());
  function bookmark(){
    const r=decode(ledger().replay);
    return reachable(r,main(),days(),found())?r:null;
  }
  function render(progress,log){
    record=log;book=progress;
    $('voyAlbumCount').textContent=collection(log,Post.path(log).join(''),book.total).size+'/16';
  }
  function show(label,html){
    view(sample?'收藏冊試玩 · 不存入正式紀錄':label,`<div class="endPage">${html}<p id="endIssue" role="alert"></p></div>`);
  }
  function issue(text){
    $('endIssue').textContent=text;
    $('endIssue').scrollIntoView({block:'nearest'});
  }
  function launch(example=false,original='0000'){
    sample=example?{original:codes.includes(original)?original:'0000',endings:{},replay:''}:null;
    shelf();
  }
  function shelf(){
    screen='shelf';run=null;
    const owned=found(),n=owned.size,active=bookmark(),idea=suggest(owned);
    const cards=codes.map(code=>{
      const got=owned.has(code);
      const face=got?stamp(code):`<span class="endMystery">${WorldArt.icon('lock')}</span>`;
      return button('card-'+code,`<small>${tag(code)}</small>${face}<b>${got?final(code).title:'未發現'}</b>`,got?'endCard known':'endCard');
    }).join('');
    const suggestRun=idea&&!active?button('hint-'+idea.target,`${WorldArt.icon('star')}<span>${tag(idea.target)} 的線索　從第 ${first(idea.stage)} 話出發</span>›`,'endHint'):'';
    const locked=main().length===0;
    const note=n===16?'全套 16 枚都到齊了！點一枚郵票重讀故事。':n?'點郵票重讀結局，點小鎖找路線提示。':
      locked?(days()?'第 1 話已解鎖！先在今日故事選一條航線，就可以回來重玩。':'完成今日三關，再選第一條路線，就可以重玩。'):'完成第 28 話和四次選擇，第一枚郵票就會出現。現在可以重玩已開放的章節。';
    show('星鯨的回家路 · 第一季',`<div class="endCover">
      <div>${cameo(3)}<div><h2 id="voyTitle">結局收藏冊</h2><span>${n===16?'★ 星海收藏家 ★':'已收集 '+n+' / 16 枚'}</span></div></div>
      <progress value="${n}" max="16" aria-label="收集進度"></progress></div>
      <div class="voyBody">
      ${row(active?go('continue','接著重玩 · 第 '+(active.page+1)+' 話'):'',locked?go('home','回今日故事'):button('choose-'+main(),'重玩分支 ›',active?'':'voyGo'))}
      ${row(button('trainBook',sample||n===0?'試玩第二季結局收藏冊 ›':'第二季結局收藏冊　'+Object.keys(record.railEndings).length+'/16 ›','railBookLink'))}
      ${suggestRun}
      <p class="endGuide">${note}</p>
      <div class="endGrid">${cards}</div>
      ${row(sample?button('example','重置試玩收藏'):button('home','回今日故事'),sample?button('exit','離開試玩'):button('example','試玩收藏冊'))}
      </div>`);
  }
  function clue(code){
    const target=hint(found(),code);
    if(!target){
      if(found().has(code))return reveal(code);
      show('尚未發現',`<div class="voyBody"><h2 id="voyTitle">${tag(code)} · 神祕郵票</h2>
        <p class="voyText">先在主線完成 28 話，選出自己的結局。收藏第一枚郵票後，這裡會告訴你從哪一站可以找到另一個結局。</p>
        ${row(button('shelf','回收藏冊'),go('home','回今日故事'))}</div>`);
      return;
    }
    const {source,stage}=target,entry=option(stage,code[stage]);
    show('航線提示 · '+tag(code),`<div class="voyBody">
      <div class="voyHello">${marker(stage,code[stage])}<div><h2 id="voyTitle">從第 ${first(stage)} 話出發</h2><p>目標　${tag(code)} 神祕郵票</p></div></div>
      <p class="voyText">沿用「${final(source).title}」的航線，在第 ${stage+1} 站改選「${entry.name}」。</p>
      <div class="voyNote">${stage?'前面選過的路會幫你保留。':''}跟著 ★ 選擇，看看故事怎麼變！</div>
      ${row(button('shelf','回收藏冊'),go('begin-'+source+'-'+stage+'-'+code,'去找這枚郵票'))}</div>`);
  }
  function chooser(source){
    if(source!==main()&&!found().has(source))return shelf();
    const list=digits(source).map((b,i)=>button('begin-'+source+'-'+i,`${marker(i,b)}<span><b>第 ${first(i)} 話 · ${routeEpisode(i*7,digits(source)).title}</b>
      <span>之前選了「${option(i,b).name}」</span><small>另一條路　${option(i,1-b).name}</small></span><i>›</i>`)).join('');
    show('重玩分支 · 選擇起點',`<div class="voyBody">
      <h2 id="voyTitle">從哪一站出發？</h2><p class="endGuide">${source===main()?'主線航程':'從「'+final(source).title+'」重玩'}。之前的選擇會保留到這一站，之後可以重新決定。重玩不改動學習進度、週末 Boss 或獎勵。</p>
      <div class="routeOptions">${list}</div>
      ${source.length<4?'<p class="endGuide">其餘起點會在主線選好路線後開放。</p>':''}
      ${row(button('shelf','回收藏冊'))}</div>`);
  }
  function reveal(code,status=''){
    if(!found().has(code))return shelf();
    screen='ending';
    const e=final(code),total=found().size;
    const message=status==='new'?(total===16?'★ 16 枚全收集！':'新郵票入冊！'):status==='again'?'這枚已收藏':'結局回顧';
    show('結局收藏冊 · '+total+' / 16',`<div class="endReveal${status==='new'?' endFresh':''}">${stamp(code)}
      <div><small>${message}　${tag(code)}</small><h2 id="voyTitle">${e.title}</h2></div></div>
      <div class="voyBody">
      <p class="voyText">${e.clue}</p><p class="voyText">${e.story}</p>
      ${routeStrip(code)}
      <p class="endGuide">${code===main()?'你的主線結局':'重玩分支結局'}　·　已收集 ${total} / 16 枚</p>
      ${row(go('train-'+code,sample?'帶著郵票試玩第二季 ›':'帶著這枚郵票搭明天號 ›'))}
      ${row(button('shelf','回收藏冊'),button('choose-'+code,'從這條路重玩'))}
      </div>`);
  }
  // Only the bookmark and ending set may change. A stale tab must not
  // overwrite the current replay from another tab or a paired device.
  function save(next,end=false){
    let latest;
    const patch=log=>{
      latest=log;
      const path=sample?sample.original:Post.path(log).join('');
      if(log.replay!==token||!reachable(next,path,days(),collection(log,path,days())))return false;
      if(end)return collect(log,next,path,days());
      log.replay=encode(next);
      return true;
    };
    const ok=sample?patch(sample):update(patch);
    if(ok===undefined){issue('這次還沒存好，請檢查儲存權限後再試一次。');return false}
    if(!sample)record=latest;
    if(!ok){shelf();issue('重玩進度已有更新，請從收藏冊接著玩。');return false}
    token=latest.replay;
    run=next;
    return true;
  }
  function start(source,k,target='',replace=false){
    const next=begin(source,k,target);
    if(!reachable(next,main(),days(),found()))return shelf();
    if(!replace){
      token=ledger().replay;
      if(bookmark()){
        show('重玩分支',`<div class="voyBody"><h2 id="voyTitle">要換一條路嗎？</h2>
          <p class="voyText">現在停在第 ${bookmark().page+1} 話。從第 ${first(k)} 話重新出發，會取代這次的重玩書籤，已收集的結局和主線都會保留。</p>
          ${row(button('continue','接著原路玩'),go('replace-'+source+'-'+k+'-'+target,'換一條路'))}
          ${row(button('shelf','回收藏冊'))}</div>`);
        return;
      }
    }
    if(save(next))play();
  }
  function resume(){
    run=bookmark();token=ledger().replay;
    if(!run)return shelf();
    play();
  }
  function move(index,next=run){
    if(!next||!Number.isInteger(index)||index<next.start*7||index>limit(next,main(),days()))return;
    if(index===27){
      const duplicate=found().has(next.bits);
      if(save(next,true)){if(!duplicate)chime();reveal(next.bits,duplicate?'again':'new')}
      return;
    }
    if(save({...next,page:index}))play();
  }
  function play(){
    screen='play';
    const {page:i,bits,target,source,start:origin}=run;
    const e=routeEpisode(i,digits(bits)),k=e.stage,selecting=!!e.fork&&k===bits.length;
    const max=limit(run,main(),days()),id=bits[k]===undefined?null:boss(k,bits[k]);
    const list=selecting?forks[k].options.map((opt,v)=>{
      const recommended=target&&target.startsWith(bits+v);
      const line=recommended?'★ 郵票線索':source[k]===String(v)?'之前走過':'';
      return button('set-'+v,`${marker(k,v)}<span><b>${opt.name}</b><span>${opt.action}</span>
        <small>${line}${line?' · ':''}${guardians[boss(k,v)].name}</small></span><i>›</i>`,recommended?'guidedPath':'');
    }).join(''):'';
    const blocked=!selecting&&i===max;
    const skip=i+1<max?button('jump-'+max,max===27?'快轉到結局 ›':'快轉到第 '+(max+1)+' 話 ›','voyBlue'):'';
    const actions=selecting?`<div class="routeQuestion">${e.fork.question}</div><div class="routeOptions">${list}</div>`:
      (blocked?`<div class="voyNote">已讀到目前開放的地方。主線解鎖更多故事後，可以從這裡繼續。</div>`:
        row(go('jump-'+(i+1),i===26?'揭曉結局 ›':'下一話 ›'),skip))+
      row(button('change-'+k,'重選這一站'),button('practice-'+id,'挑戰'+guardians[id].name));
    show('重玩分支 · 自動存書籤',`<div class="voyPicture${selecting?' forkScene':''}">${seascape(e.arc,'scene',e.number)}
      <span>${e.place}　·　重玩分支</span></div>
      <div class="voyBody">
      ${i%7===1?'<div class="routeEcho">重玩航線 · '+option(k,bits[k]).name+'</div>':''}
      <h2 id="voyTitle">第 ${e.number} 話　${e.title}</h2>
      <p class="voyText">${e.clue}</p><p class="voyText">${e.story}</p>
      ${!selecting&&e.fork?`<div class="routeMemory">${option(k,bits[k]).effect}</div>`:''}
      ${actions}
      ${row(i>origin*7?button('jump-'+(i-1),'‹ 上一話'):'',button('shelf','回收藏冊'),blocked?go('home','回主線'):'')}
      </div>`);
  }
  $('voyPage').addEventListener('click',event=>{
    const el=event.target.closest('button[data-ending]');
    if(!el)return;
    const [cmd,a,b,c]=el.dataset.ending.split('-');
    if(cmd==='trainBook')return train(!!sample||!found().size,main(),0,true);
    if(cmd==='train'&&found().has(a))return train(!!sample,a);
    if(cmd==='shelf')shelf();
    if(cmd==='example')launch(true);
    if(cmd==='home'){sample=null;home()}
    if(cmd==='exit')$('voyDialog').close();
    if(cmd==='card'||cmd==='hint')clue(a);
    if(cmd==='choose')chooser(a);
    if(cmd==='continue')resume();
    if(cmd==='begin'||cmd==='replace')start(a,+b,c,cmd==='replace');
    if(!run||screen!=='play')return;
    if(cmd==='jump')move(+a);
    if(cmd==='practice')practice(+a);
    if(cmd==='change')move(+a*7,{...run,bits:run.bits.slice(0,+a)});
    if(cmd==='set'){
      const next=decide(run,+a);
      if(next)move(Math.min(next.page+1,limit(next,main(),days())),next);
    }
  });
  function fromFork(stage){
    sample=null;shelf();start(main(),stage);
  }
  return {render,launch,resume,fromFork};
}
