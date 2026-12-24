'use strict';
const stage=$('stage'),voice=$('player');
const steps=['聽證詞','配單字','找證據','抓語病','改寫','翻譯','寫短訊','開口說'];
const first=()=>Math.max(0,mysteries.findIndex((_,i)=>!saved[i]?.done));
const pad=n=>String(n).padStart(2,'0');
const button=(act,label,cls='minor',symbol='')=>'<button type="button" class="'+cls+'" data-act="'+act+'">'+(symbol?ico(symbol):'')+label+'</button>';
const playButton=(src,title,cls='minor')=>button('play-'+src,title,cls,'speaker');
const shuffle=a=>{
  const copy=[...a];
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
};
const simple=str=>str.toLowerCase().replace(/[’‘]/g,"'").replace(/[.,!?，。！？]/g,'').trim().replace(/\s+/g,' ');
const empty=()=>({step:0,done:false,first:[],assisted:[],review:[],pairs:[]});
let id,info,state,queue,idx,view,mode,failed,hints,answered,canSave=true;
let chosen,matched,round,parts,proof,deck,testNo,correct,missed,guess;
let audioId=0,mic,recordToken,stopTimer,localURL;
const remove=(xs,v)=>xs.filter(x=>x!==v);
const add=(xs,v)=>{if(!xs.includes(v))xs.push(v)};
function persist(){
  saved[id]=state;
  canSave=putLocal('cases',saved);
  if(!canSave&&$('warn'))$('warn').textContent='這個瀏覽器無法保存進度，關掉分頁會重設。';
}
let tellCase,caseCare;
function stopVoice(){
  GimmyGuide.stop();
  ++audioId;
  voice.pause();
  voice.onended=voice.onerror=null;
  stage.querySelectorAll('.playing').forEach(x=>x.classList.remove('playing'));
}
function play(src,b,slow=false){
  if(recordToken)return;
  const toggle=b.classList.contains('playing');
  stopVoice();
  if(toggle)return;
  const ticket=audioId;
  voice.src=src==='mine'?localURL:'clips/'+id+'-'+src+'.mp3';
  voice.playbackRate=slow?.78:1;
  const error=()=>{
    if(ticket!==audioId)return;
    stopVoice();
    $('warn').textContent='音檔暫時無法播放，可以閱讀文字繼續。';
    if(idx===0&&$('dialogue')){$('dialogue').hidden=false;assist()}
  };
  b.classList.add('playing');
  voice.onended=stopVoice;
  voice.onerror=error;
  if(src!=='mine')GimmyGuide.watch(voice);
  voice.play().catch(error);
}
function clearMic(){
  stage.querySelector('.storyCue')?.removeAttribute('inert');
  recordToken=null;
  clearTimeout(stopTimer);
  if(mic?.state==='recording')mic.stop();
  mic?.stream.getTracks().forEach(t=>t.stop());
  mic=null;
}
function clearTake(){
  clearMic();
  if(localURL){
    if(voice.src===localURL){voice.removeAttribute('src');voice.load()}
    URL.revokeObjectURL(localURL);
    localURL=null;
  }
}
function leave(){
  window.GimmySpeech?.close();
  stopVoice();clearTake();
}
function page(name,body){
  caseCare?.end();
  leave();view=name;tellCase=null;
  document.body.classList.toggle('storyTask',view==='task');
  // Keep refresh and shared links on the right case after changing screens.
  const fragment={agent:'agent',story:'story-'+(id+1),task:'case-'+(id+1),map:String(id+1)}[name];
  if(fragment&&location.hash!==('#'+fragment))history.replaceState(null,'','#'+fragment);
  stage.innerHTML=body+'<div id="warn" role="status">'+(canSave?'':'關閉此頁前，請注意進度無法儲存。')+'</div>';
  window.scrollTo(0,0);
  document.title=(name==='map'?'時間膠囊之謎':name==='agent'?'我的偵探':name==='quiz'?'先修小考':name==='lock'?'開啟時間膠囊':info.title)+'｜國一先修 · GimmyGo English';
}
function notify(head,sub='',kind='',hint=false){
  const box=$('feedback');
  box.className='feedback '+kind;
  box.innerHTML=ico(kind==='ok'?'check':'hint')+'<div><b>'+head+'</b>'+(sub?'<p>'+sub+'</p>':'')+'</div>';
  if(tellCase&&!recordToken){
    const mood=kind==='ok'?(failed?'proud':'win'):kind==='help'?
      (hint||/提示|參考|想一想|還缺/.test(head)?'hint':'retry'):'progress';
    tellCase(box.innerText,{mood,intro:{win:'cheer',proud:'brave2',hint:'tip',retry:'retry2'}[mood]});
  }
}
function focusNext(){
  const el=stage.querySelector('[data-act=next]');
  if(!el)return;
  el.focus({preventScroll:true});
  if(el.getBoundingClientRect().bottom>innerHeight)el.scrollIntoView({block:'nearest'});
}
const stampRow=()=>'<div class="stamps" aria-label="已收集的密碼字母">'+mysteries.map((c,i)=>'<b class="'+(saved[i]?.done?'earned':'')+'">'+(saved[i]?.done?c.letter:'·')+'</b>').join('')+'</div>';
function map(n=first()){
  id=n;info=caseFile(n);
  const markers=mysteries.map((m,i)=>'<button class="marker '+(saved[i]?.done?'complete':'')+'" data-point="'+i+'" style="left:'+m.pos[0]+'%;top:'+m.pos[1]+'%" aria-label="第 '+(i+1)+' 站 '+m.place+' '+m.title+'"><b>'+(saved[i]?.done?ico('check'):i+1)+'</b><span>'+m.place+'</span></button>').join('');
  const unlock=count()===6;
  page('map','<div class="mapTop"><div><div class="eyebrow">GRADE 7 &nbsp; / &nbsp; 國一英語先修</div><h1>時間膠囊之謎</h1></div>'+
    '<div class="mapNav">'+agentChip()+'<a href="basic.html?v=10" class="back">'+ico('book')+'基礎複習</a>'+button('quiz','先修小考','back','pencil')+'</div></div>'+
    '<div class="explore"><div class="atlas" role="group" aria-label="選擇校園地點"><img alt="六個可探索的校園地點" src="../art/map.webp">'+markers+'</div><section id="mission" aria-live="polite"></section></div>'+
    '<section class="lockBar"><div class="lockIcon">'+ico(unlock?'badge':'hint')+'</div><div><h2>'+(unlock?'密碼集齊了！':'學長姐留下了一個時間膠囊')+'</h2><p>每破一案，拿到一個字母。集滿六個，拼出開鎖密碼。</p></div>'+stampRow()+(unlock?button('lock','開啟膠囊','cta'):'<b>'+count()+' / 6</b>')+'</section>');
  select(n);
}
function select(i){
  id=i;info=caseFile(i);
  if(location.hash!=='#'+(i+1))history.replaceState(null,'','#'+(i+1));
  const prior=saved[i],num=prior?.review.length;
  stage.querySelectorAll('.marker').forEach((x,j)=>x.setAttribute('aria-pressed',i===j));
  $('mission').innerHTML='<div class="place">'+ico('pin')+info.place+'<b>CASE '+pad(i+1)+'</b></div><h2>'+info.title+'</h2><div class="focus" lang="en">'+info.subtitle+'</div><p class="goal">'+info.goal+'</p>'+
    '<div class="tools"><p>'+ico('book')+info.focus+'</p><p>'+ico('clock')+'2 條路線 · 8 步任務 · 約 15 分鐘</p></div>'+
    '<div class="entryBtns">'+button('start',prior?.done?'重玩本案':prior?.step?'繼續第 '+(prior.step+1)+' 步':currentLead(i)?'開始八步調查':'選路線開始調查','cta',prior?.done?'restart':'play')+
    (currentLead(i)||prior?.step?button('story','調查路線 · '+collected(i)+' / 2','minor','map'):'')+
    (prior?.done&&num?button('review','複習 '+num+' 題','minor','restart'):'')+
    (window.GimmySpeech?button('ai','AI 發音練習','minor speechEntry','mic'):'')+'</div>';
}
function route(){
  const hash=location.hash;
  const m=hash.match(/^#(speak-|case-|story-)?([1-6])$/);
  const last=getLocal('lastCase').id;
  map(m?Number(m[2])-1:Number.isInteger(last)&&mysteries[last]&&!saved[last]?.done?last:first());
  if(hash==='#agent')wardrobe();
  if(m?.[1]==='story-')storyIntro();
  if(m?.[1]==='speak-'){history.replaceState(null,'',hash);openAI()}
  if(m?.[1]==='case-')start(false);
}
function start(review){
  if(!review&&!currentLead(id)&&!saved[id]?.step)return storyIntro();
  info=caseFile(id);
  state=saved[id]||empty();
  mode=review?'review':state.done?'repeat':'normal';
  queue=review?[...state.review]:steps.map((_,i)=>i).slice(state.done?0:state.step);
  if(!queue.length)return results();
  putLocal('lastCase',{id});
  task();
}
function assist(){
  if(idx>=6||answered)return;
  failed=true;
  if(mode==='normal'){add(state.assisted,idx);persist()}
}
function finish(title,detail){
  if(answered)return;
  caseCare?.win();
  answered=true;stopVoice();clearTake();
  globalThis.GimmyStore?.learn?.('english','story',7,'7'+(id+1),info.title,idx,failed);
  if(idx<6){
    if(mode==='normal'&&!failed)add(state.first,idx);
    if(failed)add(state.review,idx);
    else state.review=remove(state.review,idx);
  }
  const previousLevel=growth().level;
  if(mode==='normal'){
    state.step=idx+1;
    state.done=state.step===8;
  }
  persist();
  if($('agentBar'))$('agentBar').outerHTML=agentBar();
  $('challenge').querySelectorAll('button:not([data-act^="play-"]),input,textarea').forEach(b=>b.disabled=true);
  if($('rec'))$('rec').replaceChildren();
  if(previousLevel<growth().level)title+='　升上 Lv. '+growth().level+' '+growth().title+'！';
  notify(title,detail,'ok');
  $('foot').innerHTML='<span class="tip">'+(mode==='normal'?'+10 XP · ':'')+(idx<6?(failed?'已加入複習清單':'獨立解出'):'已完成自評')+'</span>'+button('next',queue.length>1?'下一步':mode==='normal'?'領取字母':'看成果','cta');
  focusNext();
}
const shell=(title,right)=>'<div class="studyTop">'+button('map','回地圖','back','map')+'<strong>'+title+'</strong><b>'+right+'</b></div>';
const actionBox='<div id="feedback" role="status"></div><div class="actions" id="foot"></div>';
const choices=q=>'<h2 lang="en">'+q[0]+'</h2><div class="options">'+q[1].map((o,i)=>'<button data-option="'+i+'" class="choice"><span>'+'ABCD'[i]+'</span><b lang="en">'+o+'</b></button>').join('')+'</div>';
const footHint=()=>button('hint','提示','link','hint');
const wordsPanel=()=>'<details class="notes"><summary>本案單字 · 點例句聽發音</summary>'+info.words.map(([en,zh,ex],i)=>'<button data-act="play-word'+i+'"><b>'+en+'</b> '+zh+'<small lang="en">'+ico('speaker')+ex+'</small></button>').join('')+'</details>';
const grammarCard=()=>'<aside class="rule"><b>'+info.focus+'</b><p>'+info.rule+'</p><p lang="en">'+info.example+'</p></aside>';
function task(){
  idx=queue[0];answered=false;failed=mode==='normal'&&state.assisted.includes(idx);
  hints=0;proof=false;parts=[];
  const c=info;
  const nav=steps.map((s,i)=>'<li class="'+(i===idx?'now':(mode==='normal'&&i<idx)?'past':'')+'" '+(i===idx?'aria-current="step"':'')+'>'+s+'</li>').join('');
  page('task',shell('第 '+(id+1)+' 站 · '+info.place,mode==='review'?'複習 '+queue.length+' 題':(idx+1)+' / 8')+
    '<ol class="trail">'+nav+'</ol><section class="desk work">'+agentBar()+'<div class="taskLabel">CASE '+pad(id+1)+'　'+info.title+'</div><div id="challenge"></div>'+actionBox+'</section>'+
    (idx!==1?wordsPanel():''));
  const box=$('challenge'),foot=$('foot');
  foot.innerHTML=footHint()+(idx===4||idx===5?button('check','檢查答案','cta'):'<span class="tip">點選答案，立即核對</span>');
  if(idx===0){
    box.innerHTML='<div class="radio"><div><b>現場錄音</b><div class="voices">'+[12,22,14,30,18,9,26,31,20,13,7,19,27,10,22,15].map(h=>'<i style="height:'+h+'px"></i>').join('')+'</div></div>'+
      playButton('listen','聽對話','blue')+button('slow','慢速','minor')+button('script','逐字稿','link')+'</div>'+
      '<div id="dialogue" hidden>'+c.dialogue.map((s,i)=>'<p lang="en"><b>'+(i%2?'B':'A')+'</b> '+s+'</p>').join('')+'</div>'+choices(c.listen);
    notify('先聽一次，猜猜發生了什麼事。','可以重播或慢聽。打開逐字稿會把這題放進複習清單。');
  }else if(idx===1){
    matched=mode==='normal'?[...state.pairs]:[];
    if(matched.length===10)matched=[];
    round=matched.length>=5?1:0;
    matching();
  }else if(idx===2){
    box.innerHTML='<div class="article"><h3>'+ico('book')+c.source+'</h3>'+c.text.map((s,i)=>'<button disabled data-section="'+i+'" lang="en"><span>'+(i+1)+'</span>'+s+'</button>').join('')+'</div><div id="question">'+choices(c.read)+'</div>';
    notify('讀完四段再下判斷。','選對答案後，還要回到文中找出證據。');
  }else if(idx===3){
    box.innerHTML='<h2>同學的筆記裡，有一個字用錯了。</h2><div id="editLine" class="tokens" lang="en">'+c.edit[0].split(' ').map((word,i)=>'<button class="token" data-error="'+i+'">'+word+'</button>').join('')+'</div>';
    foot.innerHTML=footHint()+'<span class="tip">點選要修改的字</span>';
    notify('你是今天的英文編輯。','找出有問題的字，再到下一句試試同一個觀念。');
  }else if(idx===4){
    box.innerHTML='<h2>'+c.order[0]+'</h2><div id="line" class="slot"></div><div id="bank" class="tokens"></div>'+button('clear','清空重排','link','restart');
    const options=[...c.order[1],c.order[2]];
    deck=shuffle(options);drawParts();
    notify('有一張多餘的字卡。','照順序選字，點上面的字可以放回去。');
  }else if(idx===5){
    box.innerHTML='<h2>'+c.write[0]+'</h2><label for="writing">翻成完整的英文句子</label><textarea id="writing" lang="en" rows="3" maxlength="200" spellcheck="false" placeholder="Write in English…"></textarea>';
    notify('先自己翻譯，留意主詞和動詞。','題庫會核對常見寫法。其他寫法可以和範例對照後自評。');
  }else if(idx===6){
    box.innerHTML='<h2>'+c.note[0]+'</h2><label for="writing">寫 2～3 句英文，人物請用虛構名字。</label><textarea id="writing" lang="en" rows="4" maxlength="500" placeholder="Write your message…"></textarea><div id="checks"></div>';
    foot.innerHTML=button('sample','看範例','link','book')+button('reflect','檢查短訊','cta');
    notify('讓收到訊息的人知道下一步要做什麼。','系統只提示句數與關鍵字，內容和文法請對照範例自評。短訊不儲存。');
  }else{
    box.innerHTML='<div class="prompt"><small>YOUR TURN</small><h2 lang="en">'+c.talk[0]+'</h2>'+playButton('ask','聽問題')+'</div><p class="role">'+c.talk[1]+'</p><div class="buttons fork">'+c.fork.map((v,i)=>button('branch'+i,v,'minor')).join('')+'</div><div id="follow"></div>';
    foot.innerHTML='';
    notify('先選一個方向，聽同學接著問什麼。','自由回答可以回放自評。也能另外挑戰指定句的 AI 發音評分。');
  }
  const row=document.createElement('div');
  row.className='storyCue';
  row.innerHTML='<img class="guidePortrait" src="../brand/guide.webp" alt="吉米果">';
  box.before(row);
  tellCase=GimmyGuide.mount(row,stopVoice);
  const picks=document.querySelectorAll('#challenge [data-option]');
  if(picks.length)import('../speech/answer.mjs?v=75').then(({choiceTalk})=>{
    if(row.isConnected&&picks[0].isConnected&&![...picks].every(b=>b.disabled)){
      choiceTalk(row.querySelector('.goVoice'),picks,{stop:stopVoice,hint:document.querySelector('[data-act=hint]'),
        labels:Array.from(picks,b=>b.querySelector('b').textContent)});
    }
  });
  const src=idx===0?'listen':idx===7?'ask':'';
  const context={grade:7,subject:'english',topic:steps[idx],
    prompt:idx===0?c.listen[0]:box.innerText,english:idx===0?c.dialogue.join(' '):idx===7?c.talk[0]:'',
    choices:Array.from(picks,b=>b.textContent)};
  GimmyGuide.ask(row,stopVoice,context);
  if(idx<6){
    const q=[c.listen,null,c.read,c.grammar,c.order,c.write][idx];
    caseCare=GimmyGuide.story($('feedback'),stopVoice,{...context,
      prompt:q?.[0]||steps[idx],rule:idx===5?q[2]:q?.[3]},'7'+(id+1));
  }
  tellCase($('feedback').querySelector('b').textContent,{
    src:src?'clips/'+id+'-'+src+'.mp3':null,
    english:idx===0?c.dialogue.join(' '):idx===7?c.talk[0]:null,
    after:idx===0?c.listen[0]:[5,6].includes(idx)?box.querySelector('h2').textContent:''
  });
}
function editWord(b){
  const [sentence,at,replacement,why]=info.edit;
  if(+b.dataset.error!==at){
    b.disabled=true;caseCare?.help(true);assist();notify('這個字可以保留。',why,'help');return;
  }
  const tokens=sentence.replace(/\.$/,'').split(' ');
  const previous=tokens[at];
  tokens[at]=replacement;
  hints=0;
  $('challenge').innerHTML='<div class="rule"><b lang="en"><s>'+previous+'</s> → '+replacement+'</b><p lang="en">'+tokens.join(' ')+'.</p><p>'+why+'</p></div>'+choices(info.grammar);
  $('foot').innerHTML=footHint()+'<span class="tip">點選答案，立即核對</span>';
  notify('找到問題了！換一個情境試試看。');
}
function matching(){
  chosen=null;
  const ids=Array.from({length:5},(_,i)=>round*5+i);
  $('challenge').innerHTML='<div class="matchHead"><h2>線索配對</h2><b id="combo"></b></div><div class="pairs">'+['en','zh'].map((l,col)=>'<div>'+shuffle(ids).map(i=>'<button data-side="'+l+'" data-pair="'+i+'" lang="'+(col?'zh-Hant':'en')+'">'+info.words[i][col]+'</button>').join('')+'</div>').join('')+'</div><div id="sentence"></div>';
  $('foot').innerHTML=footHint()+'<b>第 '+(round+1)+' / 2 輪</b>';
  notify('英文和中文各選一張。','找到配對就能聽例句。選同一側的另一張可以更換選擇。');
  updatePairs();
}
function updatePairs(){
  $('combo').textContent=matched.length+' / 10';
  stage.querySelectorAll('[data-pair]').forEach(b=>{
    b.disabled=matched.includes(+b.dataset.pair);
    b.setAttribute('aria-pressed',b===chosen);
  });
}
function pair(b){
  if(!chosen||b.dataset.side===chosen.dataset.side){chosen=b===chosen?null:b;updatePairs();return}
  const i=Number(b.dataset.pair);
  if(chosen.dataset.pair!==b.dataset.pair){
    caseCare?.help(true);assist();notify('這兩個意思不一樣。','保留第一張，再選一個配對。','help');return
  }
  matched.push(i);chosen=null;updatePairs();
  if(mode==='normal'){state.pairs=[...matched];persist()}
  const [en,zh,ex]=info.words[i];
  $('sentence').innerHTML=playButton('word'+i,ex,'exampleLine');
  notify('配對成功！ '+en+' · '+zh,'點例句可以聽發音。','ok');
  if(matched.length===5)$('foot').innerHTML='<b>第一輪完成</b>'+button('round','下一輪','cta');
  if(matched.length===10){
    $('challenge').insertAdjacentHTML('beforeend',wordsPanel());
    finish('10 組配對完成！','把這些字帶進下一份線索。');
  }
}
function choose(b){
  if(view==='quiz')return answerQuiz(b);
  const q=[info.listen,null,info.read,info.grammar][idx];
  if(+b.dataset.option!==q[2]){
    b.disabled=true;b.classList.add('wrong');caseCare?.help(true);assist();notify('再想一想。',q[3],'help');return;
  }
  document.querySelector('.storyCue .goTalk')?.remove();
  b.classList.add('right');
  if(idx===2){
    proof=true;hints=0;
    $('question').innerHTML='<strong lang="en">'+q[1][q[2]]+'</strong>';
    stage.querySelectorAll('[data-section]').forEach(s=>s.disabled=false);
    $('foot').innerHTML=footHint()+'<span class="tip">點選有證據的段落</span>';
    notify('判斷正確！請點選支持你推理的那一段。');
    stage.querySelector('.article h3').textContent='找證據　'+info.proof[1];
    stage.querySelector('.article').scrollIntoView({block:'start'});return;
  }
  if(idx===0)$('dialogue').hidden=false;
  if(idx===3&&!stage.querySelector('.rule'))$('challenge').insertAdjacentHTML('beforeend',grammarCard());
  finish('推理正確！',q[4]);
}
function cite(b){
  if(!proof)return;
  if(+b.dataset.section!==info.proof[0]){caseCare?.help(true);assist();b.classList.add('miss');notify('這一段少了關鍵線索。',info.read[3],'help');return}
  b.classList.add('found');
  finish('證據吻合！',info.read[4]);
}
function drawParts(){
  const tag=(j,back)=>'<button class="token" lang="en" data-'+(back?'remove':'add')+'="'+j+'" '+(!back&&parts.includes(j)?'disabled':'')+'>'+deck[j]+'</button>';
  $('line').innerHTML=parts.length?parts.map(j=>tag(j,true)).join('')+(parts.length===info.order[1].length?info.order[5]:''):'<span>把改寫後的句子排在這裡</span>';
  $('bank').innerHTML=deck.map((_,j)=>tag(j,false)).join('');
}
function check(){
  if(idx===4){
    const [_,order,,help,why]=info.order;
    if(parts.length<order.length)return notify('還缺幾張字卡。','選到只剩下多餘的那一張。','help');
    if(parts.map(i=>deck[i]).join(' ')===order.join(' '))return finish('改寫成功！',why);
    const bad=parts.findIndex((v,i)=>deck[v]!==order[i]);
    caseCare?.help(true);assist();notify('從第 '+(bad+1)+' 張字卡再看看。',help,'help');return;
  }
  const input=$('writing').value.trim();
  if(!input)return notify('先試著寫一句吧！');
  if(info.write[1].some(s=>simple(input)===simple(s))){
    $('challenge').insertAdjacentHTML('beforeend','<div class="rule" lang="en">'+info.write[1][0]+'</div>');
    finish('寫對了！',info.write[3]);
  }else{
    caseCare?.help(true);assist();notify('這個寫法和題庫不同。',info.write[2]+' 如果意思相同，可點「對照範例」。','help');
    if(!stage.querySelector('[data-act=compare]'))$('foot').insertAdjacentHTML('afterbegin',button('compare','對照範例','link'));
  }
}
function compare(){
  assist();notify('參考寫法',info.write[1][0]+'　'+info.write[3],'help');
  $('foot').innerHTML=button('self','已對照，稍後再練','link')+button('check','再檢查','cta');
}
function reflect(){
  const value=$('writing').value.trim(),n=info.note;
  const sentences=value.split(/[.!?。！？]+/).filter(s=>s.match(/[A-Za-z]+/g)?.length>=2);
  if(sentences.length<2||sentences.length>3)return notify('請試著寫 2～3 句英文。','每句至少兩個字，用句點、問號或驚嘆號分隔。','help');
  const cues=n.slice(3).map(x=>new RegExp('\\b('+x+')s?\\b','i').test(value));
  $('checks').innerHTML='<div class="rule"><b>一種寫法</b><p lang="en">'+n[2]+'</p></div>';
  notify('找到 '+cues.filter(Boolean).length+' / 2 組參考關鍵字。','用自己的說法也可以。檢查是否寫到「'+n[1]+'」，再核對動詞、大小寫和標點。');
  $('foot').innerHTML=button('reflect','再檢查','link')+button('noteDone','我已核對內容','cta','check');
}
function hint(){
  caseCare?.help(false);
  assist();hints++;
  const q=[info.listen,null,info.read,info.grammar,info.order,info.write][idx];
  if($('editLine')){
    const [sentence,at,,why]=info.edit;
    notify('英文編輯提示',hints===1?why:'看看 '+sentence.split(' ')[at].replace(/\.$/,'')+' 這個字。','help');
    return;
  }
  if(idx===1){
    const i=chosen?+chosen.dataset.pair:round*5+Array.from({length:5},(_,n)=>n).find(n=>!matched.includes(round*5+n));
    if(info.words[i])notify(info.words[i][0]+' · '+info.words[i][1],info.words[i][2],'help',true);
    return
  }
  if(idx===3&&!stage.querySelector('.grammarGuide'))$('challenge').insertAdjacentHTML('beforeend','<div class="grammarGuide">'+grammarCard()+'</div>');
  if(hints===1){
    notify('想一想',proof?'找出畫面上方問題的關鍵字。'+info.proof[1]:idx===5?q[2]:q[3],'help');
    stage.querySelector('[data-act=hint]').textContent='看答案';
    return
  }
  if(idx===5)return compare();
  notify('參考答案',proof?'第 '+(info.proof[0]+1)+' 段':idx===4?q[1].join(' ')+q[5]:q[1][q[2]],'help');
}
function branch(n){
  stopVoice();clearTake();
  stage.querySelectorAll('.fork button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
  $('follow').innerHTML='<div class="response"><b>同學追問</b><p lang="en">'+info.talk[4+n]+'</p>'+playButton(n?'b':'a','再聽一次','link')+'</div>'+
    '<p class="formNote">用自己的話回應兩個問題。可錄 25 秒回放自評，離開本題即刪除，不上傳。</p><div id="rec" class="buttons"></div>'+
    '<details class="rule"><summary>需要靈感？試聽指定句</summary><p lang="en">'+info.talk[2]+'</p><p>'+info.talk[3]+'</p><div class="audioLine">'+playButton('model','聽示範')+(window.GimmySpeech?button('ai','AI 發音評分','minor speechEntry','mic'):'')+'</div><small>這裡只比對指定句。自由回答請自行回放，聽聽是否有說出原因或細節。</small></details>';
  recorder();
  notify('把兩個問題連在一起回答。','自己說的內容和追問有關嗎？有用完整句子嗎？');
  $('foot').innerHTML=button('speakDone','我已回答並自評','cta','check');
  const follow=$('follow');
  const b=follow.querySelector('button');
  play(n?'b':'a',b);
  if(b.getBoundingClientRect().bottom>innerHeight)follow.scrollIntoView({block:'nearest'});
}
function openAI(){
  if(!window.GimmySpeech||recordToken)return;
  stopVoice();
  GimmySpeech.open({title:'第 '+(id+1)+' 站 · '+info.place,line:info.talk[2],translation:info.talk[3],clip:'clips/'+id+'-model.mp3',maxSeconds:16});
}
function recorder(text=''){
  if(!$('rec'))return;
  $('rec').innerHTML=(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder?button('record',localURL?'再錄一次':'錄下我的回答','minor','mic'):'請直接開口練習。')+
    (localURL?playButton('mine','聽我的回答','blue'):'')+'<span role="status">'+text+'</span>';
}
function stopMic(){
  clearTimeout(stopTimer);
  if(mic?.state==='recording')mic.stop();
  mic?.stream.getTracks().forEach(t=>t.stop());
}
function cancelMic(){
  clearMic();recorder('已取消錄音。');
}
async function record(){
  stopVoice();clearTake();
  stage.querySelector('.storyCue')?.setAttribute('inert','');
  const token=recordToken={};
  $('rec').innerHTML='請先允許麥克風。'+button('cancel','取消');
  const failure=()=>{
    if(recordToken!==token)return;
    clearMic();recorder('無法錄音，直接開口回答也可以。');
  };
  let stream;
  try{
    stream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(recordToken!==token){stream.getTracks().forEach(t=>t.stop());return}
    const capture=mic=new MediaRecorder(stream);
    const chunks=[];
    capture.ondataavailable=e=>{if(e.data.size&&recordToken===token)chunks.push(e.data)};
    capture.onerror=failure;
    capture.onstop=()=>{
      if(recordToken!==token)return;
      if(!chunks.length)return failure();
      clearMic();
      localURL=URL.createObjectURL(new Blob(chunks,{type:capture.mimeType||chunks[0].type}));
      recorder();
    };
    capture.start();
    $('rec').innerHTML=button('stop','錄音中 · 按下停止','stop','stop');
    stopTimer=setTimeout(stopMic,25000);
  }catch{stream?.getTracks().forEach(t=>t.stop());failure()}
}
function results(){
  const review=state.review.length;
  page('results','<section class="desk caseResult"><div class="eyebrow">CASE '+pad(id+1)+'　/　'+info.place+'</div><div class="letter">'+info.letter+'</div>'+
    '<h1>'+info.title+'　破案！</h1><p>'+info.reward+'</p>'+stampRow()+
    resultCard()+'<p class="stats">首次獨立解出 '+state.first.length+' / 6 題　·　'+(review?'待複習 '+review+' 題':'複習清單已清空')+'</p>'+
    '<ul class="outcome">'+steps.map((s,i)=>'<li>'+ico(state.review.includes(i)?'restart':'check')+s+'<span>'+(state.review.includes(i)?'再練':i>=6?'自評':'完成')+'</span></li>').join('')+'</ul>'+
    '<div class="buttons">'+button('map','回地圖','minor','map')+(review?button('review','只練錯題','minor','restart'):'')+(count()===6?button('lock','解開密碼','cta'):button('continue','下一個案子','cta'))+'</div></section>');
}
function quiz(){
  deck=shuffle([0,1,2,3,4,5]);testNo=0;correct=0;missed=[];quizItem();
}
function quizItem(){
  answered=false;
  const q=mysteries[deck[testNo]].quiz;
  page('quiz',shell('國一先修小考',testNo+1+' / 6')+'<section class="desk work"><div class="taskLabel">混合題型　·　每題只計第一次作答</div><div id="challenge">'+choices(q)+'</div>'+actionBox+'</section>');
  notify('這題沒有提示，選完看解析。','小考不影響校園任務進度。');
}
function answerQuiz(b){
  const c=mysteries[deck[testNo]],q=c.quiz;
  const win=+b.dataset.option===q[2];answered=true;
  if(win)correct++;else{missed.push(deck[testNo]);b.classList.add('wrong')}
  stage.querySelectorAll('[data-option]').forEach(el=>el.disabled=true);
  stage.querySelector('[data-option="'+q[2]+'"]').classList.add('right');
  notify(win?'答對！':'正解是 '+q[1][q[2]],q[4],win?'ok':'help');
  $('foot').innerHTML='<b>目前答對 '+correct+' 題</b>'+button('next',testNo===5?'看成績':'下一題','cta');
  focusNext();
}
function quizResult(){
  page('quiz','<section class="desk caseResult"><div class="eyebrow">QUICK CHECK</div><h1>先修小考　'+correct+' / 6</h1>'+
    '<p>'+(missed.length?'建議再看看這些觀念。點選下方地點，回到對應任務。':'全對！試著不用選項，向同學解釋你怎麼選的。')+'</p>'+
    missed.map(i=>button('revisit'+i,mysteries[i].place+' · '+mysteries[i].focus,'minor revisit','pin')).join('')+
    '<div class="buttons">'+button('map','回地圖')+button('quiz','再考一次','cta')+'</div></section>');
}
function lock(){
  if(count()!==6)return map(id);
  guess=[];
  page('lock',shell('時間膠囊','6 / 6')+'<section class="desk caseResult"><div class="eyebrow">FINAL CODE</div><h1>最後一道鎖</h1>'+
    '<p lang="en" class="riddle">Tomorrow, next month and next year are all part of the <b>______</b>.</p>'+
    '<div id="lockLine" class="letters"></div><div id="lockBank" class="letters"></div>'+actionBox+'</section>');
  $('foot').innerHTML=button('lockHint','提示','link','hint')+button('unlock','試試密碼','cta');
  notify('用六個字母排出一個單字。','點下面的字母放入密碼，點上面的字母可以取回。');
  drawLock();
}
function drawLock(){
  const tile=(i,picked)=>'<button data-tile="'+i+'" '+(!picked&&guess.includes(i)?'disabled':'')+'>'+mysteries[i].letter+'</button>';
  $('lockLine').innerHTML=mysteries.map((_,j)=>j<guess.length?tile(guess[j],true):'<span>·</span>').join('');
  $('lockBank').innerHTML=mysteries.map((_,j)=>tile(j,false)).join('');
}
function unlock(){
  if(guess.map(i=>mysteries[i].letter).join('')!=='FUTURE'){
    notify('還沒打開。',guess.length<6?'要用完全部六個字母。':'想一想，明天、下個月、明年，都屬於哪個時間？','help');return;
  }
  page('lock','<section class="desk caseResult finale"><div class="eyebrow">F U T U R E　/　膠囊已開啟</div><h1>寫給未來的我</h1>'+
    endingCard()+'<blockquote lang="en">Dear seventh grader,<br>We were nervous on our first day, too. A year from now, what will you be glad you tried?<br><b>— Your schoolmates</b></blockquote>'+
    '<p>學長姐也曾經緊張過。挑一個目標，替未來的自己留下英文小卡。</p><div class="buttons">'+['交新朋友','試新運動','讀英文書'].map((t,i)=>button('wish'+i,t,'minor')).join('')+'</div>'+
    '<div id="postcard" aria-live="polite"></div><div class="buttons">'+button('map','回地圖')+button('quiz','挑戰先修小考','cta')+'</div></section>');
}
function wish(i){
  const lines=[['make a new friend','say hello to a classmate tomorrow'],['try a new sport','join a game after school'],['read a book in English','read one page every night']][i];
  stage.querySelectorAll('[data-act^="wish"]').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
  $('postcard').innerHTML=portrait()+'<small>GIMMYGO ENGLISH　 /　 6 CASES SOLVED</small><h2 lang="en">Dear future me,</h2><p lang="en">This year, I want to '+lines[0]+'. My first step is to '+lines[1]+'.</p>'+button('print','列印或另存小卡','minor','badge');
}
function next(){
  if(!answered)return;
  if(view==='quiz'){testNo++;testNo<6?quizItem():quizResult();return}
  queue.shift();queue.length?task():results();
}
function interrupt(){
  stopVoice();if(recordToken)cancelMic();
}
document.addEventListener('report-open',interrupt);
document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt()});
window.addEventListener('pagehide',leave);
window.addEventListener('pageshow',e=>{if(e.persisted&&$('rec')&&!answered)recorder()});
window.addEventListener('hashchange',route);
stage.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  const d=b.dataset,a=d.act;
  if(storyClick(b))return;
  if(d.point!==undefined)return select(+d.point);
  if(d.tile!==undefined){
    const n=+d.tile;
    if(guess.includes(n))guess=remove(guess,n);else guess.push(n);
    drawLock();return;
  }
  if(a?.startsWith('play-'))return play(a.slice(5),b);
  if(a?.startsWith('revisit'))return map(+a.slice(-1));
  if(a?.startsWith('wish'))return wish(+a.slice(-1));
  if(d.option!==undefined&&!answered)return choose(b);
  if(d.error!==undefined&&!answered)return editWord(b);
  if(d.section!==undefined&&!answered)return cite(b);
  if(d.pair!==undefined&&!answered)return pair(b);
  if(d.add!==undefined&&!answered){
    if(parts.length===info.order[1].length)return notify('字卡已滿，先點上面的字放回去。');
    parts.push(+d.add);drawParts();return;
  }
  if(d.remove!==undefined&&!answered){parts=remove(parts,+d.remove);drawParts();return}
  switch(a){
    case 'map':map(id);break;
    case 'start':start(false);break;
    case 'review':start(true);break;
    case 'continue':map(first());break;
    case 'next':next();break;
    case 'hint':hint();break;
    case 'slow':play('listen',b,true);break;
    case 'script':assist();$('dialogue').hidden=!$('dialogue').hidden;b.textContent=$('dialogue').hidden?'逐字稿':'收起';break;
    case 'round':round=1;matching();break;
    case 'clear':parts=[];drawParts();break;
    case 'check':check();break;
    case 'compare':compare();break;
    case 'self':finish('已完成範例對照。',info.write[3]);break;
    case 'sample':notify('參考短訊',info.note[2],'help');break;
    case 'reflect':reflect();break;
    case 'noteDone':finish('短訊完成！','這份訊息有沒有讓對方知道下一步要做什麼？');break;
    case 'branch0':case 'branch1':branch(+a.slice(-1));break;
    case 'ai':openAI();break;
    case 'record':record();break;
    case 'stop':stopMic();break;
    case 'cancel':cancelMic();break;
    case 'speakDone':finish('口說完成！','換個情境，試著用今天的句型聊聊自己的生活。');break;
    case 'quiz':quiz();break;
    case 'lock':lock();break;
    case 'lockHint':notify('「未來」的英文，開頭是 F。','第二個和第四個字母都是 U。');break;
    case 'unlock':unlock();break;
    case 'print':window.print();break;
  }
});
stage.addEventListener('input',e=>{
  if(idx===6&&e.target.id==='writing'&&stage.querySelector('[data-act=noteDone]')){
    $('checks').replaceChildren();
    $('foot').innerHTML=button('sample','看範例','link','book')+button('reflect','重新檢查','cta');
    notify('修改後可以再對照一次。');
  }
});
route();
