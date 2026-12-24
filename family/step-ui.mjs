import {lessonFor,gradeRound} from './step-lesson.mjs?v=81';
import {resumePlan,guidedLesson,encouragement} from './step-next.mjs?v=81';
import {methods} from '../tutor/memory.mjs?v=78';
import {midnight,short,practiceWeek,stepResults} from './week.mjs?v=79';
import {saveEntry} from '../school/exam-history.mjs?v=34';

const root=new URL('.',import.meta.url);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const button=(action,label,style='go')=>`<button type="button" data-step="${action}" class="${style}">${esc(label)}</button>`;
const endpoint='https://eahzxmrtifkamcgeavpf.supabase.co/functions/v1/weekly-mail';
async function remote(scope,fields){
  const headers={'Content-Type':'application/json'};
  if(scope.child){
    const {auth}=await import('./api.mjs?v=26');
    const {data:{session}}=await (await auth()).getSession();
    if(!session)throw Error('expired');
    headers.Authorization='Bearer '+session.access_token;
  }
  const res=await fetch(endpoint,{method:'POST',headers,body:JSON.stringify({...scope,...fields}),
    signal:AbortSignal.timeout(16000),cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true});
  if([400,401,410].includes(res.status))throw Error('expired');
  if(res.status===409)throw Error('stale');
  if(res.status===429)throw Error('slow');
  if(!res.ok)throw Error('offline');
  return res.json();
}
export function openSteps(scope,onClose){
  if(document.getElementById('stepTutor'))return;
  if(!document.querySelector('link[href*="steps.css"]')){
    const style=document.createElement('link');
    style.rel='stylesheet';style.href=new URL('steps.css?v=81',root);
    document.head.append(style);
  }
  const dialog=document.createElement('dialog');
  dialog.id='stepTutor';
  dialog.setAttribute('aria-label','吉米果陪你練');
  document.body.append(dialog);
  const demo=scope.demo===true,cloud=!!(scope.key||scope.child||scope.resume);
  const continuing=!!(scope.resume||scope.example);
  let current,next,changed=false;
  const store=window.GimmyStore;
  let spec,plan,phase,round=0,attempt,choices,hints,answeredAt,saved=false,saving=false,done=false;
  const find=s=>dialog.querySelector(s);
  let player;
  const silence=()=>{if(player){player.pause();player=null}};
  window.addEventListener('pagehide',silence);
  const close=()=>{
    if(saving)return;
    silence();window.removeEventListener('pagehide',silence);
    dialog.close();dialog.remove();onClose?.(saved);
  };
  dialog.oncancel=e=>{e.preventDefault();close()};
  function frame(content,step=0){
    if(!dialog.isConnected)return;
    silence();
    dialog.innerHTML=`<div class="stTop"><span>${demo?'範例試玩 · ':''}學習腳印</span>
      <button type="button" data-step="close" aria-label="結束練習" ${saving?'disabled':''}>×</button></div>
      ${step?`<div class="stMeter" aria-label="第 ${step} 步，共 5 步">${[1,2,3,4,5].map(i=>`<i class="${i<=step?'lit':''}"></i>`).join('')}</div>`:''}
      <div class="stContent">${content}</div>`;
    dialog.scrollTop=0;
    find('h2')?.focus({preventScroll:true});
  }
  const mascot=(line)=>`<div class="stSay"><img src="${new URL('../brand/guide.webp',root)}" alt="吉米果"><p>${esc(line)}</p></div>`;
  const title=text=>`<h2 tabindex="-1">${esc(text)}</h2>`;
  const question=q=>`<div class="stPrompt">${q.voice?`<b>${esc(q.voice)}</b>`:''}${esc(q.prompt)}${q.clip?button('listen','▶ 聽英文','soft'):''}</div>`;
  const options=(q,simpler=false)=>`<div class="stAnswers">${q.choices.map((s,i)=>
    simpler&&q.choices.length>2&&i===(q.correct+2)%q.choices.length?'':button('pick'+i,s,'answer')).join('')}</div>`;
  const status=()=>'<div class="stStatus" role="status" aria-live="polite"></div>';
  const progress=clean=>`<div class="stStreak"><span aria-hidden="true">${[1,2].map(i=>`<b class="${clean>=i?'earned':''}">${clean>=i?'✓':i}</b>`).join('')}</span>連續獨立全對　${clean} / 2 回</div>`;
  function begin(guide){
    if(!guide)throw Error('expired');
    if(guide.complete){
      frame(title('兩回都自己答對了！')+mascot('你已經收下這枚腳印了。隔兩天，試著把方法教給家人吧！')+progress(2)+button('close','完成'));
      return;
    }
    current=guide;spec=guide.lesson;round=guide.round;
    saved=false;next=null;changed=false;
    start();
  }
  function start(){
    plan=continuing?guidedLesson(current,spec.method):lessonFor(spec,round);
    if(!plan)throw Error('expired');
    phase=0;choices=[];hints=[false,false];attempt=crypto.randomUUID();answeredAt=0;done=false;
    teach();
  }
  function teach(){
    const {model,steps,shapes}=plan;
    const [label,line,cards]=steps[phase];
    const [cols,rows]=plan.grid||[4,3];
    const picture=shapes&&continuing?
      `<div class="stGarden grid-${cols} ${plan.edge?'outline':'filled'}" role="img" aria-label="花園長 ${cols} 公尺、寬 ${rows} 公尺。">${'<i></i>'.repeat(cols*rows)}</div>`:
      shapes&&spec.method==='v'?
      `<div class="stGarden" role="img" aria-label="長 4 公尺、寬 3 公尺的花園，邊線是柵欄。">${'<i></i>'.repeat(12)}</div>`:'';
    const visual=cards?`<div class="stPieces">${cards.map(s=>`<b>${esc(s)}</b>`).join('')}</div>`:'';
    const modelAnswer=phase===2||spec.method==='e'&&phase===0&&!current?.clean?
      `<div class="stSolution">例題答案　${esc(model.choices[model.correct])}</div>`:'';
    frame(`<small>${esc(plan.title)} · ${methods[spec.method]} ${phase+1}/3</small>
      ${phase===0&&current?progress(current.clean):''}
      ${title(label)}${mascot(phase===0&&current&&!changed?encouragement(current):line)}
      ${phase===0&&current&&!changed?`<p class="stClue">${esc(line)}</p>`:''}
      ${question(model)}${picture}${visual}${modelAnswer}
      ${phase===1?`<p>一起試試看，暖身不計分。</p>${options(model,current?.stuck)}${status()}`:button('next',phase===2?'換我挑戰 2 題　›':'一起做做看　›')}
      <details class="stSwitch"><summary>換個說法</summary>
      ${Object.entries(methods).filter(([k])=>k!==spec.method).map(([k,v])=>button('use'+k,v,'soft')).join('')}</details>`,phase+1);
  }
  function ask(){
    const i=phase-3,q=plan.questions[i];
    frame(`<small>${esc(plan.title)} · 第 ${i+1}/2 題</small>${title(i?'再挑戰一題！':'輪到你了！')}
      ${mascot(i?'慢慢來，把剛才的方法用在這一題。':continuing?'兩題都不用提示答對，就點亮一個勾。卡住時還是可以找我幫忙喔！':'換一題，你想怎麼找答案呢？')}
      ${question(q)}${options(q)}${button('hint','給我提示','soft')}${status()}`,phase+1);
  }
  function pick(n){
    const warm=phase===1,i=phase-3;
    if(!warm&&(i<0||i>1||choices.length!==i))return;
    const q=warm?plan.model:plan.questions[i],buttons=dialog.querySelectorAll('.answer'),box=find('.stStatus');
    const correct=q.correct===n;
    const chosen=find('[data-step="pick'+n+'"]');
    if(!chosen||chosen.disabled)return;
    if(warm&&!correct){
      chosen.disabled=true;
      box.textContent='再想一想。'+q.hint;
      return;
    }
    buttons.forEach(b=>{
      const j=Number(b.dataset.step.slice(4));
      b.disabled=true;
      if(j===q.correct)b.classList.add('yes');
      else if(j===n)b.classList.add('no');
    });
    if(!warm){
      choices.push(n);find('[data-step="hint"]').hidden=true;
      if(i===1){answeredAt=Date.now();save()}
    }
    box.innerHTML=`<p><b>${correct?'答對了！':'沒關係，答案是「'+esc(q.choices[q.correct])+'」。'}</b> ${esc(q.reason)}</p>
      ${button('next',warm?'看看怎麼想　›':i?'看練習成果　›':'下一題　›')}`;
    find('[data-step="next"]').focus({preventScroll:true});
    box.scrollIntoView({block:'nearest'});
  }
  function results(note,retry=false){
    const count=plan.questions.filter((q,i)=>q.correct===choices[i]).length;
    const preview=demo?stepResults(scope.example?
      scope.example.events.filter(e=>e.id.startsWith('fp-')&&!scope.example.sampleIds.has(e.id)):
      gradeRound(spec,{round,attempt,choices,hints},answeredAt))[0]:'';
    const independent=count===2&&!hints.some(Boolean);
    const headline=next?.complete?'過關！連續兩回都靠自己':continuing&&independent?'兩題都自己答對了！':'答對 '+count+' / 2 題';
    const praise=next?.complete?'你收下這枚腳印了！休息一下，過兩天再把方法教給家人。':
      continuing&&independent?'再來一回，看看換題後你是不是也會！':
      continuing&&count===2?'你會用線索找答案了！下一回試著先不看提示。':
      continuing?'有勇氣試就很棒！下一回先陪你弄懂卡住的地方。':
      count===2?'你把方法用在新題上了！':'你完成了兩題！再看一次線索，慢慢來。';
    frame(`<small>${esc(plan.title)} · ${methods[spec.method]}</small>
      ${title(headline)}${mascot(praise)}
      ${next?progress(next.clean):''}
      ${plan.questions.map((q,i)=>`<p>第 ${i+1} 題　${q.correct===choices[i]?'✓ 答對了':'再試試看'}${hints[i]?' · 用過提示':''}</p>`).join('')}
      ${preview?`<div class="stSolution"><b>下週週報預覽</b><p>${esc(preview)}</p></div>`:''}
      <p class="stSave" role="status">${esc(note)}</p>
      ${retry?button('retry','重新儲存'):continuing?
        next&&!next.complete?button('repeat',next.clean?'再挑戰一回　›':'繼續練習　›'):'':
        saved&&round<99?button('repeat','再練一回'):''}
      ${saving?'':button('close',next&&!next.complete?'先休息':'完成',next?.complete?'go':'soft')}`,5);
  }
  let saveNote='',retry=false;
  async function save(){
    if(saving||saved||choices.length!==2)return;
    saving=true;retry=false;saveNote='正在儲存…';
    const closeButton=find('[data-step="close"]');
    if(closeButton)closeButton.disabled=true;
    if(done)results(saveNote);
    const data={attempt,round,choices,hints,method:spec.method};
    try{
      let cutoff='',local='';
      if(cloud){
        const response=await remote(scope,{action:'step_submit',...data,...(continuing?{swap:spec.swap}:{})});
        if(!response.saved)throw Error('offline');
        cutoff=response.cutoff;next=response.next;
      }else if(scope.example){
        const job=scope.example;
        job.sampleIds??=new Set(job.events.map(e=>e.id));
        job.now=answeredAt;
        job.events.push(gradeRound(spec,data,answeredAt)[0]);
        next=resumePlan(job);
      }else if(!demo){
        if(!scope.local||!store?.same())throw Error('expired');
        const week=practiceWeek(answeredAt,scope.week);
        const rows=gradeRound(spec,data,Math.max(midnight(week),answeredAt),answeredAt);
        for(const entry of rows){
          if(!store.same())throw Error('expired');
          await saveEntry(entry);
        }
        local=store.device?'已存在這台裝置，完成同步後':'已存在本機，';
        cutoff=short(week+6);
      }
      saved=true;
      saveNote=demo?'這是試玩預覽，不會寫入正式週報。':(local||'已儲存，')+'會列入 '+cutoff+'（日）的週報。'+
        (plan.questions.some((q,i)=>q.correct!==choices[i])?'答錯的題目已加入錯題本。':'');
    }catch(e){
      if(e.message==='stale'){
        saving=false;done=false;
        frame(title('有更新的練習紀錄')+mascot('這回沒有重複記分。一起從最新進度開始吧！')+button('reload','查看最新進度'));
        return;
      }
      retry=e.message!=='expired';
      saveNote=!retry?'連結或帳號已變更，無法儲存。請從最新的信件再進入。':
        e.message==='slow'?'請等一分鐘再試。':'還沒確認儲存，請保持頁面開啟，連線後再試。';
    }finally{
      saving=false;
      if(done)results(saveNote,retry);
      else if(dialog.isConnected)find('[data-step="close"]').disabled=false;
    }
  }
  dialog.onclick=e=>{
    const action=e.target.closest('button')?.dataset.step;
    if(!action)return;
    if(action==='listen'){
      const clip=(phase<3?plan.model:plan.questions[phase-3]).clip;
      if(!clip||!/^[a-z0-9_-]+$/i.test(clip))return;
      silence();
      const sound=player=new Audio(new URL('../school/listen/'+clip+'.mp3',root).href);
      sound.play().catch(()=>{if(sound===player)e.target.textContent='語音暫時無法播放，請看上方英文'});
      return;
    }
    if(action==='close')return close();
    if(action==='retry')return save();
    if(action==='reload')return load();
    if(action==='repeat'){if(continuing)return begin(next);round++;saved=false;start();return}
    if(action.startsWith('use')){changed=true;spec={...spec,method:action.slice(3)};start();return}
    if(action==='hint'){
      hints[phase-3]=true;
      find('.stStatus').textContent=plan.questions[phase-3].hint;
      e.target.hidden=true;
    }
    if(action.startsWith('pick'))pick(+action.slice(4));
    if(action==='next'){
      if(phase===4){done=true;results(saveNote,retry);return}
      phase++;
      if(phase<3)teach();else ask();
    }
  };
  async function load(){
    try{
      frame(title('準備練習中…'));
      if(continuing)return begin(scope.example?resumePlan(scope.example):(await remote(scope,{action:'step_open'})).plan);
      spec=scope.key?(await remote(scope,{action:'step_open'})).lesson:scope.lesson;
      start();
    }catch(e){
      const expired=e.message==='expired';
      frame(title(expired?'這個連結已失效':'暫時無法開啟')+mascot(expired?'請從最新的學習信件再進入。':'請檢查網路後再試一次。')+
        (expired?'':button('reload','再試一次'))+button('close','返回','soft'));
    }
  }
  dialog.showModal();load();
}
