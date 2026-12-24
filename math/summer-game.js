'use strict';
const SummerGame=(()=>{
  let s=readSummer(getLocal('summers')),current=null,voice=null;
  const list=summerChapters.concat(firstTides,laterTides);
  const part=summerPart,grade=summerGrade;
  const year=g=>FirstGrade.url('math',part(g),grade(g)).slice(1);
  const tasks=(g,r)=>g<6?summerTasks(g,r):g<9?tideTasks(g,r):laterTasks(g,r);
  const shelf=g=>FirstGrade.shelf('math',summerFirstRows(s,grade(g)),part(g),grade(g));
  const path=k=>'route-'+(k+1);
  const lead=(to,text,css='sub')=>'<a href="#'+to+'" class="'+css+'">'+text+'</a>';
  const button=(action,text,css='sub',disabled=false)=>'<button type="button" data-sea="'+action+'" class="'+css+'" '+(disabled?'disabled':'')+'>'+text+'</button>';
  const picture=g=>g>=6?FirstGrade.image('math',part(g),list[g].alt,grade(g)):'<div role="img" aria-label="'+list[g].alt+'" class="summerPic summerPic'+g+'"></div>';
  const states=['掌心幼鯨','浪花寶寶','追光小鯨','貝島歌手','乘風星鯨','月潮信使','星海巨鯨'];
  const companion=()=>whale({paint:0,worn:s.worn});
  const speak=()=>('speechSynthesis' in window&&'SpeechSynthesisUtterance' in window)?button('read',ico('speaker')+'朗讀','sub seaRead'):'';
  const head=(name,back='years',text='自由選關')=>'<div class="navRow">'+lead(back,'‹ '+text)+'<b>'+name+'</b>'+lead('growth',ico('badge')+'成長冊')+'</div>';
  function saveBook(){
    if(!putLocal('summers',s))$('warn').textContent='這個瀏覽器無法保存進度，仍可在這一頁繼續。';
  }
  function silence(){
    GimmyGuide.stop();
    window.speechSynthesis?.cancel();
    if(voice){voice.close().catch(()=>{});voice=null}
  }
  function song(){
    silence();
    const C=window.AudioContext||window.webkitAudioContext;
    if(!C){$('warn').textContent='裝置無法播放旋律。';return}
    try{
      const ctx=voice=new C();
      ctx.resume().catch(()=>{});
      [392,494,587,659,784,988].forEach((f,i)=>{
        if(!summerDone(s,i))return;
        const start=ctx.currentTime+.06+.39*i;
        const gain=ctx.createGain(),o=ctx.createOscillator();
        o.frequency.setValueAtTime(f*.88,start);
        o.frequency.exponentialRampToValueAtTime(f,start+.1);
        gain.gain.setValueAtTime(.0001,start);
        gain.gain.exponentialRampToValueAtTime(.13,start+.075);
        gain.gain.exponentialRampToValueAtTime(.0001,start+.58);
        o.connect(gain);gain.connect(ctx.destination);
        o.start(start);o.stop(start+.6);
      });
      setTimeout(()=>{if(voice===ctx)silence()},3100);
    }catch{$('warn').textContent='這台裝置暫時無法播放旋律。'}
  }
  function show(html,title,cls=''){
    page('<div class="summerGame '+cls+'">'+html+'</div>',title);
  }
  function roll(){
    const count=summerCount(s),all=mathYears(s);
    const selected=Number(new URLSearchParams(location.search).get('grade'));
    const explicit=Number.isInteger(selected)&&selected>0&&selected<7;
    const [n,p]=explicit?[selected,FirstGrade.next(all[selected-1])||1]:FirstGrade.resume(all,grade(s.last>>1));
    const g=p?summerSlot(n,p):-1,next=p?g:23;
    const selectedGrade=n;
    const go=g<0?'encore':year(g);
    const label=g<0?'聽完整的歌':g===0&&!all[0][0].started?'從小一出發':(all[n-1][p-1].started?'繼續':'前往')+list[g].grade+'第 '+p+' 堂';
    const blurb=g<0?'六個音符終於連在一起了。小澄唱完最後一句，星門緩緩打開。':
      g===0?'小一那年，你在潮池裡撿到一隻手掌大的星鯨。六個夏天後，牠要載你飛向星空。':list[g].opening;
    const pending=summerReview(s).length;
    show('<section class="summerCover"><div class="summerCopy"><b class="seaOverline">GimmyGo Math　／　小一到小六</b>'+
      '<h1>我和小澄的<span>六個夏天</span></h1><p>'+blurb+'</p><div class="seaActions">'+lead(go,ico('play')+label,'gold')+
      lead('growth',companion()+'<span>成長冊<small>Lv. '+(count+1)+' · '+states[count]+'</small></span>','petLink')+'</div></div>'+picture(next)+'</section>'+
      FirstGrade.classroom('math',explicit?selected:0)+FirstGrade.library('math',all,selectedGrade)+
      '<div class="deckHeader"><div><h2>六年音符地圖</h2><p>每年第一堂選一條路，過四關，找回一個音符。</p></div><b class="seaPill">♪ '+count+' / 6</b></div>'+
      '<div class="summerCards">'+summerChapters.map((c,i)=>{
        const clear=summerDone(s,i),num=Number(s.steps[2*i]===4)+Number(s.steps[2*i+1]===4);
        return lead(year(i),picture(i)+'<span>'+c.grade+'</span><h3>'+c.title+'</h3><p>'+c.topic+'</p><b>'+
          (clear?'♪ '+num+' / 2 條路':s.steps[2*i]||s.steps[2*i+1]?'繼續 ›':'出發 ›')+'</b>','summerCard'+(clear?' hasNote':''));
      }).join('')+'</div>'+
      '<div class="seaFoot">'+(pending?lead('growth','複習 '+pending+' 題 ›'):'')+
      '<a class="bridge" href="#port"><b>小六升國一</b><span>星鯨回航計畫</span><small>原有六座燈塔 · 12 條航線 ›</small></a></div>',
      '我和小澄的六個夏天','summerHome');
  }
  function schedule(g){
    const c=list[g];
    const n=grade(g),p=part(g);
    let from=p===1?(n===1?-1:summerSlot(n-1,4)):summerSlot(n,p-1);
    if(from>=0&&p===1&&!summerDone(s,from))from=n-2;
    const memory=from>=0&&summerDone(s,from)?list[from].routes[s.choices[from]]:null;
    const echo=!memory?'':p===2?[
      '你手中的'+memory[2]+'又亮了起來。',
      memory[2]+'閃了兩次，貝殼島傳回來的光卻很微弱。',
      '你把'+memory[2]+'收在耳邊。遠方的歌聲暫時停了，海獺端出點心。',
      memory[2]+'迎風鼓起，新船該往哪裡開呢？',
      memory[2]+'留住了第五個音。怎麼才能把它放進懷錶裡？',
      memory[2]+'在星門後轉得飛快。前面還有一段試飛航道。'
    ][n-1]:memory[4];
    const status=i=>s.steps[2*g+i]===4?'回顧結局':s.steps[2*g+i]?'繼續第 '+(s.steps[2*g+i]+1)+' 關':'出發';
    show(head(c.grade+'第 '+part(g)+' 堂'+' · '+c.topic)+'<section class="panel summerStory"><div class="summerSpread">'+picture(g)+
      '<div class="seaText"><div class="seaTopline"><b>第 '+grade(g)+' 年 · '+c.role+'</b>'+speak()+'</div><h1>'+c.title+'</h1>'+
      '<div id="seaRead">'+(echo?'<p class="lastTime">'+echo+'</p>':'')+'<p>'+c.opening+'</p><p>'+c.clue+'</p></div></div></div>'+
      '<div class="routePick">'+c.routes.map(([name,desc],i)=>lead(path(g*2+i),'<div class="routeTag"><b>路線 '+('AB'[i])+'</b><span>'+status(i)+' ›</span></div><h2>'+name+'</h2><p>'+desc+'</p>','routeCard')).join('')+
      '</div><div class="seaTopline"><span>也可以直接練習，不改變故事進度。</span>'+button('picker-'+g,'挑一題練習 ›')+'</div></section>'+shelf(g),c.title,'summerStoryPage');
  }
  function practice(g){
    const c=list[g];
    show(head(c.grade+' · 單關練習',year(g),'回故事')+'<div class="panel"><h1>'+c.title+'</h1><p>點任一題試玩。這裡不會改變原本的進度或複習紀錄。</p>'+
      c.routes.map(([name],r)=>'<h2 class="seaSubtitle">'+name+'</h2><div class="seaMenu">'+tasks(g,r).map((q,j)=>button('try-'+(2*g+r)+'-'+j,'第 '+(j+1)+' 關　'+q.ask,'seaRow')).join('')+'</div>').join('')+'</div>',c.title+' · 單關練習','summerSmall');
  }
  function progressRow(){
    return summerChapters.map((c,g)=>'<span class="'+(summerDone(s,g)?'on':'')+'"><b>♪</b>'+c.grade+'</span>').join('');
  }
  function atlas(){
    const count=summerCount(s),pending=summerReview(s),routes=s.steps.slice(0,12).filter(x=>x===4).length;
    show('<div class="navRow">'+lead('years','‹ 自由選關')+'<b>小澄的成長冊</b>'+lead('port','國一先修')+'</div>'+'<section class="panel growth"><div class="seaPet"><div class="swim" style="--pet:'+(49+count*8)+'%">'+companion()+'</div>'+
      '<div><b>Lv. '+(count+1)+'　·　年度主線 '+routes+' / 12</b><h1>'+states[count]+'</h1><p>每個年級的第一堂過一條路線，小澄就會長大，學會一個音。</p>'+
      '<div class="seaNotes">'+progressRow()+'</div><div class="seaActions">'+button('song','♫ 聽小澄唱歌','primary',!count)+(count===6?lead('encore','看畢業結局 ›','gold'):'')+'</div></div></div>'+
      '<h2 class="seaSubtitle">我的裝備</h2><p>點一下穿上，再點一下收好。同一位置可以換裝。</p>'+
      '<div class="kit">'+summerChapters.map((c,i)=>button('kit-'+i,c.grade+' · '+c.gift+'<small>'+(s.worn.includes(i)?'穿戴中':summerDone(s,i)?'穿上':'尚未取得')+'</small>',s.worn.includes(i)?'wearing':'',!summerDone(s,i))).join('')+'</div>'+
      FirstGrade.journey('math',mathYears(s))+FirstGrade.library('math',mathYears(s),grade(s.last>>1))+'<h2 class="seaSubtitle">六年航海日記</h2><div class="summerDiary">'+summerChapters.map((c,g)=>lead(year(g),picture(g)+'<div><b>'+c.grade+' · '+c.role+'</b><p>'+c.routes.map((route,r)=>s.steps[2*g+r]===4?route[2]:'').filter(Boolean).join('、').replace(/^$/,'還沒取得紀念物')+'</p></div>','diaryRow')).join('')+'</div>'+
      '<h2 class="seaSubtitle">再試一次 · '+pending.length+' 題</h2><p>'+(pending.length?'答錯或看過提示的題目，在這裡自己答對一次就會移除。':'目前沒有需要複習的題目。')+'</p>'+
      '<div class="seaMenu">'+pending.map(([k,j])=>button('review-'+k+'-'+j,list[k>>1].grade+'第 '+part(k>>1)+' 堂'+' · '+list[k>>1].routes[k%2][0]+' · 第 '+(j+1)+' 關 ›','seaRow')).join('')+'</div></section>',
      '小澄的成長冊','summerSmall');
  }
  function trial(k,i,mode='story'){
    silence();
    const g=k>>1,r=k%2,c=list[g],q=tasks(g,r)[i];
    current={k,i,mode,q,v:seaLab.initial(q),correct:false,helped:mode==='story'&&!!(s.helped[k]&(1<<i))};
    const tag=mode==='try'?'單關練習':mode==='review'?'再試一次':mode==='replay'?'重玩故事':'第 '+(i+1)+' 關';
    const title=c.grade+'第 '+part(g)+' 堂'+' · '+c.routes[r][0];
    show(head(title,year(g),'回故事')+'<section class="panel seaTask"><div class="seaTopline"><b>'+tag+'</b><div class="seaDots">'+[0,1,2,3].map(v=>'<i class="'+(v===i?'now':v<i?'ok':'')+'"></i>').join('')+'</div>'+button('picker-'+g,'選關')+'</div>'+
      '<div class="seaAsk"><img src="../brand/guide.webp" alt="吉米果"><h1 id="seaRead">'+q.ask+'</h1>'+speak()+'</div>'+
      '<form id="seaAnswer"><div id="seaTools">'+seaLab.draw(q,current.v,r)+'</div><div class="seaActions handIn">'+
      button('tip',ico('hint')+'提示')+'<button type="submit" class="primary" id="seaCheck">確認答案</button></div></form>'+
      '<div id="seaFeedback" role="status"></div><div class="seaActions" id="seaNext"></div></section>',title,'summerSmall');
    const row=document.createElement('div');
    $('seaRead').parentElement.after(row);
    const instruction=q.kind==='number'?'填入答案':q.kind==='pick'||q.kind==='compare'?'點選你的答案':'動手試一試';
    current.tell=GimmyGuide.mount(row,silence);
    const context={grade:grade(g),subject:'math',topic:c.routes[r][0],prompt:q.ask,rule:q.hint,choices:q.opts};
    GimmyGuide.ask(row,silence,context);
    current.care=GimmyGuide.story($('seaFeedback'),silence,context,''+grade(g)+part(g));
    const round=current;
    if(['pick','compare','stars','teams'].includes(q.kind)){
      import('../speech/answer.mjs?v=75').then(({mountTalk,choicesFor})=>{
        if(current!==round||current.correct||!row.isConnected)return;
        const count=q.kind==='stars'||q.kind==='teams';
        const labels=count?Array.from({length:round.v.length+1},(_,i)=>String(i)):q.kind==='compare'?['粉紅色','金黃色']:q.opts;
        mountTalk(row.querySelector('.goVoice'),{stop:silence,hint:document.querySelector('[data-sea=tip]'),
          options:choicesFor(labels),prompt:$('seaRead').textContent,cargo:count,done:()=>current!==round||round.correct,
          answer:j=>{
            round.v=count?round.v.map((_,i)=>i<j):j;
            $('seaTools').innerHTML=seaLab.draw(q,round.v,r);
            check();
          }});
      });
    }
    current.tell($('seaRead').textContent,{after:instruction+'，再按確認答案。'});
  }
  function feedback(ok,title,body){
    const area=$('seaFeedback');area.className=ok?'seaRight':'seaHint';
    area.innerHTML='<b>'+title+'</b><p>'+body+'</p>';
    if(!ok){
      const wrong=title==='再試試看';
      current.tell(area.querySelector('p').textContent,{mood:wrong?'retry':'hint',intro:wrong?'retry2':'tip'});
    }
  }
  function notifyHelp(){
    const t=current;t.helped=true;
    if(t.mode==='story'){s.helped[t.k]|=1<<t.i;saveBook()}
  }
  function check(){
    if(!current||current.correct)return;
    const t=current,{q,k,i,mode}=t;
    if(q.kind==='number')t.v=$('seaNum').value.trim();
    if(t.v===null||t.v==='')return feedback(false,'還沒作答喔',q.kind==='number'?'先填入你的答案。':'先選一個答案。');
    if(!summerMatch(q,t.v)){
      t.care.help(true);notifyHelp();feedback(false,'再試試看',seaLab.feedback(q,t.v));return;
    }
    silence();t.correct=true;t.care.win();
    document.querySelector('.seaTask .goTalk')?.remove();
    globalThis.GimmyStore?.learn?.('math','story',grade(k>>1),''+grade(k>>1)+part(k>>1),list[k>>1].topic,i,t.helped);
    if(mode==='story'||mode==='review'){summerPass(s,k,i,t.helped);saveBook()}
    $('seaAnswer').querySelectorAll('button,input').forEach(b=>b.disabled=true);
    $('seaAnswer').querySelector('.handIn').hidden=true;
    feedback(true,mode==='review'&&t.helped?'算對了！下次再自己試一次。':'答對了！',q.why);
    if(mode==='story'||mode==='replay')$('seaFeedback').innerHTML+='<span>'+list[k>>1].beats[i]+'</span>';
    const text=mode==='try'?'再選一題':mode==='review'?'回到成長冊':i===3?'看這年結局':'下一關 ›';
    $('seaNext').innerHTML=button('next',text,'primary')+(mode==='try'?lead(year(k>>1),'回到故事'):'');
    $('seaAnswer').hidden=true;
    t.tell($('seaFeedback').querySelector('p').textContent+'。按「'+text+'」。',{
      mood:t.helped?'proud':'win',intro:t.helped?'brave':GimmyGuide.pick('count','calc','cheer')
    });
    $('seaNext').firstChild.focus({preventScroll:true});
    if($('seaNext').getBoundingClientRect().bottom>innerHeight)$('seaNext').scrollIntoView({block:'nearest'});
  }
  function result(k){
    current=null;
    const g=k>>1,c=list[g],r=c.routes[k%2],count=summerCount(s);
    const back=g===5&&summerDone(s,0)?(s.choices[0]===0?'你打開第一年留下的金砂瓶。每一粒砂，都飛回了夜空。':'你舉起第一年留下的月光石。小澄輕輕親了親你的手，就像初見那天。'):'';
    const n=grade(g),p=part(g);
    const next=p<4?summerSlot(n,p+1):n<6?summerSlot(n+1,1):summerNext(s);
    const onward=p<4?'第 '+(p+1)+' 堂 · '+list[next].title:next<0?'':(n<6?'升上':'前往')+list[next].grade;
    show(head(c.grade+' · '+c.role)+'<section class="panel seaResult"><div class="summerSpread">'+picture(g)+'<div class="seaText"><div class="seaTopline"><b>帶回了'+r[2]+'</b>'+speak()+'</div><h1>'+c.title+'，完成！</h1>'+
      '<div id="seaRead"><p>'+r[3]+back+'</p><p>'+c.close+'</p></div></div></div>'+
      '<div class="friend">'+companion()+'<div><b>Lv. '+(count+1)+' · '+states[count]+'</b><p>'+(g>=6?c.grade+' · '+FirstGrade.count(summerFirstRows(s,n))+' / 4 堂':'獲得'+c.gift+'　·　音符 '+count+' / 6')+'</p></div>'+(count?button('song','♫ 聽鯨歌'):'')+'</div>'+
      '<div class="seaActions">'+button('replay-'+k,'重玩這條路')+lead(year(g),'換條路線')+
      '<a class="sub" href="../classroom/?v=18&subject=math&mode=teach&lesson='+n+p+'">換你當老師</a>'+
      (next<0?lead('encore','聽完整的歌 ›','gold'):lead(year(next),onward+' ›','primary'))+'</div></section>'+shelf(g),c.title+' · 完成','summerStoryPage');
  }
  function encore(){
    if(summerCount(s)<6)return atlas();
    const both=s.steps.slice(0,12).every(v=>v===4);
    const end=s.end===1?'你吹出第一次相遇的那聲「啾」。海面浮起一串熟悉的水泡。原來，鯨群一直都聽得到你。':'你把地圖攤在小澄背上。海獺、水母和碼頭上的朋友一起點燈，照出一條通往家人的路。';
    show(head('畢業篇')+'<section class="panel graduation">'+picture(5)+
      '<div class="seaTopline"><b>♪ 6 / 6 個音符</b>'+button('song','♫ 播放六年旋律')+'</div><h1>換我載你，去看星星</h1><p>'+(summerDone(s,23)?list[23].routes[s.choices[23]][4]:list[5].routes[s.choices[5]][4])+'小澄說：「小一那年，是你用手掌接住了我。現在，換我載你飛了。」</p>'+
      (s.end?'<div class="seaLetter"><b>'+(s.end===1?'星鯨的回音':'整座港口的光')+'</b><p>'+end+'</p></div>':'<h2 class="seaSubtitle">出發前，你想怎麼跟港口道別？</h2>')+
      (both?'<p class="hiddenSong">隱藏尾聲 · 你們走過全部十二條路。小澄把十二件紀念物串成風鈴，留在初見的潮池。隔年，另一雙小手撿起風鈴，聽見了第一個音。</p>':'')+
      '<div class="seaActions">'+(s.end?button('end-0','換個結局'):button('end-1','吹一聲口哨','primary')+button('end-2','邀大家點燈','primary'))+
      lead('port','小六升國一 · 點亮六座燈塔 ›','gold')+'</div></section>','換我載你，去看星星','summerSmall');
  }
  function dispatch(key){
    silence();current=null;
    if(key===''||key==='years')roll();
    else if(key==='growth')atlas();
    else if(key==='encore')encore();
    else if(/^summer-[1-6]-[2-4]$/.test(key))schedule(summerSlot(+key[7],+key[9]));
    else if(/^summer-[1-6]$/.test(key))schedule(+key.slice(7)-1);
    else if(/^route-([1-9]|[1-3][0-9]|4[0-8])$/.test(key)){
      const k=+key.slice(6)-1;
      if(s.steps[k]===4)result(k);else trial(k,s.steps[k]);
    }else return false;
    return true;
  }
  document.addEventListener('submit',e=>{if(e.target.id==='seaAnswer'){e.preventDefault();check()}});
  document.addEventListener('click',e=>{
    const link=e.target.closest('.summerGame a');
    if(link?.hash && link.hash===location.hash){e.preventDefault();dispatch(location.hash.slice(1));return}
    const b=e.target.closest('.summerGame button');
    if(!b||b.disabled)return;
    if(b.dataset.tool!==undefined&&current&&!current.correct){
      const t=current,key=b.dataset.tool;
      t.v=seaLab.change(t.q,t.v,key);
      $('seaTools').innerHTML=seaLab.draw(t.q,t.v,t.k%2);
      $('seaTools').querySelector('[data-tool="'+key+'"]')?.focus({preventScroll:true});
      $('seaFeedback').replaceChildren();
      return;
    }
    if(!b.dataset.sea)return;
    const [action,a,z]=b.dataset.sea.split('-'),i=Number(a);
    if(action==='read'){
      silence();
      const u=new SpeechSynthesisUtterance($('seaRead').innerText);
      u.lang='zh-TW';u.rate=.87;
      u.onerror=ev=>{if(!['interrupted','canceled'].includes(ev.error))$('warn').textContent='這台裝置目前無法朗讀，請看文字。'};
      window.GimmyGuide?.watch(u);
      speechSynthesis.speak(u);return;
    }
    if(action==='song')return song();
    if(action==='picker'){current=null;silence();return practice(i)}
    if(action==='kit'&&summerDone(s,i)){
      s.worn[i%3]=s.worn[i%3]===i?null:i;saveBook();
      const y=scrollY;atlas();window.scrollTo(0,y);
      document.querySelector('[data-sea="kit-'+i+'"]').focus({preventScroll:true});return;
    }
    if(action==='end'){s.end=i;saveBook();encore();document.querySelector('.graduation .seaActions').scrollIntoView({block:'nearest'});return}
    if(action==='try'||action==='review')return trial(i,+z,action);
    if(action==='replay')return trial(i,0,'replay');
    if(!current)return;
    if(action==='tip'&&!current.correct){current.care.help(false);notifyHelp();feedback(false,'想一想',current.q.hint)}
    if(action==='next'&&current.correct){
      const {k,i,mode}=current;
      current=null;
      if(mode==='review')return atlas();
      if(mode==='try')return practice(k>>1);
      return i===3?result(k):trial(k,i+1,mode);
    }
  });
  document.addEventListener('report-open',silence);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()});
  window.addEventListener('pagehide',silence);
  window.addEventListener('pageshow',e=>{
    if(e.persisted){s=readSummer(getLocal('summers'));dispatch(location.hash.slice(1))}
  });
  return {dispatch};
})();
