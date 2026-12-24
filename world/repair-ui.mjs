import {request,siteId,project,cargo,signal,ready,restored,recordRepair,islandState} from './repairs.mjs?v=75';
import {paintIsland,crate,supply,panorama,helper} from './repair-art.mjs?v=75';
import {home} from './trip-links.mjs?v=77';

import {watchCare} from '../tutor/care.mjs?v=77';
import {mountTalk} from '../speech/answer.mjs?v=75';
import {boxAnswers,choicesFor} from '../speech/dialogue.mjs?v=75';
const subjects=['english','math'];
const $=id=>document.getElementById(id);
const labels={english:'英文',math:'數學'};
const receipt=(p,entry)=>restored(entry)?p.ending:
  ready(entry,'english')?p.item+'的信號旗升起來了！再算算該送幾份。':
  ready(entry,'math')?'材料已裝好！讀懂英文信號，就知道該開哪個箱子。':p.problem;
export const assignment=(p,slot)=>slot==='math'?'送'+p.item:'找'+p.item;
function stop(){window.GimmyGuide?.stop()}
function speak(line){
  const fail=()=>{if($('repairTip'))$('repairTip').textContent='語音暫時無法播放，讀上面的英文或按提示也可以。'};
  const host=$('repairs').querySelector('.goVoice');
  if(host&&window.GimmyGuide?.listen)GimmyGuide.listen(host,line,fail);
  else fail();
}
function panel(title,html){
  stop();
  let dialog=$('repairs');
  if(!dialog){
    dialog=document.createElement('dialog');
    dialog.id='repairs';
    dialog.setAttribute('aria-labelledby','repairTitle');
    dialog.onclose=stop;
    window.addEventListener('pagehide',stop);
    document.body.append(dialog);
  }
  dialog.innerHTML=`<div class="repairHead"><strong id="repairTitle" tabindex="-1">${title}</strong><button aria-label="關閉修復任務" class="endRepair">×</button></div>${html}`;
  dialog.querySelector('.endRepair').onclick=()=>dialog.close();
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  $('repairTitle').focus({preventScroll:true});
  return dialog;
}
function ribbon(p,entry){
  return `<div class="repairSteps">${subjects.map(s=>`<span class="${ready(entry,s)?'inPlace':''}">${ready(entry,s)?'✓ ':''}${labels[s]} · ${assignment(p,s)}</span>`).join('')}</div>`;
}
function guidePanel(dialog){
  const row=document.createElement('div');
  dialog.querySelector('.repairWork').prepend(row);
  return window.GimmyGuide?.mount(row,stop)||(()=>{});
}
const fresh=()=>Post.read(JSON.parse(GimmyStore.getItem(Post.key))).repairs;
function mission(p,slot,grade,entry,{trial=false,school=false,assisted=false,answer='',back,follow=false}={}){
  const english=slot==='english',other=english?'math':'english';
  const job=english?signal(p,grade):cargo(p,grade,entry.math?.stock);
  const mark=ready(entry,'english')?signal(p,entry.english.grade).target:null;
  const order=mark?mark.zh+'色'+mark.name+'箱':'材料箱';
  const prefix=(trial?'試玩 · ':'')+p.island+' · '+p.part;
  const task=english?`<div class="soundCode"><button id="hearCode">▶ 聽英文</button><strong lang="en">${job.line}</strong></div>
      <div class="supplyBoxes">${job.choices.map((s,i)=>`<button data-box="${i}" aria-label="${s.label}">${crate(s)}<span>${s.zh}色</span></button>`).join('')}</div>`:
    `<p class="cargoQuestion">${job.question}</p><div class="repairLoad">${Array.from({length:8},(_,i)=>`<button data-unit="${i}" aria-label="第 ${i+1} 格${p.item}" aria-pressed="false">${supply(p.season)}<span>＋</span></button>`).join('')}</div>
      <button class="shipLoad" id="sendCargo">送出 <b>0</b> 份${p.item}</button>`;
  const dialog=panel(prefix,`${panorama(p,entry)}<div class="repairWork">
      <p class="earnedCode" id="earnedCode"></p>
      <h2>${english?'哪一箱是'+p.friend+'要的'+p.item+'？':'幫'+p.friend+'裝好'+p.item}</h2>
      <p class="repairLine">${trial&&!ready(entry,other)?p.problem+' ':''}${english?'讀或聽指令，點選正確的箱子。':'點格子裝進'+order+'，再點一次取回。'}</p>
      ${task}
      <div class="repairHelp"><button id="repairHelp">看提示</button><span id="repairTip" role="status">${trial?'試玩不會改變存檔。':'課程完成！現在來幫'+p.friend+'吧。'}</span></div>
    </div>`);
  let earned=labels[slot]+'任務 · '+p.friend+'的委託';
  if(answer)earned='✓ '+(english?'收到回音':'解開機關')+' · '+answer;
  if(!english&&grade===1&&entry.math?.stock)earned='✓ 可用的'+p.item+'有 '+entry.math.stock+' 份';
  $('earnedCode').textContent=earned;
  const tip=$('repairTip');
  const tell=guidePanel(dialog);
  let helped=false,misses=0;
  const welcome=assisted?{mood:'proud',intro:'brave2'}:school?{mood:'win',intro:'fix'}:{mood:'ask'};
  if(english)tell('聽英文，幫'+p.friend+'找出正確的箱子。',{...welcome,english:job.line});
  else tell(job.question,{...welcome,after:'點格子裝貨，再按送出。'});
  $('repairHelp').onclick=()=>{
    helped=true;
    care.help(false);
    tip.textContent=job.hint;
    if(english&&grade===1)tell('',{mood:'hint',intro:'tip',english:job.line,after:job.target.zh+'色。'});
    else tell(job.hint,{mood:'hint',intro:'tip'});
  };
  function finish(){
    care.win();
    let saved;
    if(trial)saved={...entry,[slot]:{grade,step:2}};
    else{
      try{saved=recordRepair(GimmyStore,p.id,slot,grade,2,entry.math?.stock)}
      catch{tip.textContent='答對了，但沒存好。請確認儲存空間和登入狀態，再試一次。';return}
      if(!school)window.dispatchEvent(new Event('gimmy-restored'));
    }
    const done=restored(saved);
    const explanation=english?'「'+job.line+'」就是這箱，認明'+job.target.label+'！':job.work+'，送出 '+job.need+' 份'+p.item+'！';
    const next=trial&&!done?'下一步 · '+assignment(p,other):trial?'結束試玩':school||follow?'繼續冒險':'看修復手冊';
    const summary=panel(prefix,`${panorama(p,saved)}<div class="repairWork repairWin">
      ${ribbon(p,saved)}<h2>${done?p.landmark+'修復成功！':english?'找到'+p.item+'了！':p.item+'送到了！'}</h2>
      <p class="repairLine">${receipt(p,saved)}</p><p class="repairReason">${explanation}</p>
      <button class="shipLoad" id="repairNext">${next} ›</button>
      ${trial?'<small>試玩不會改變存檔。</small>':school?'<button id="seeLesson">看剛才的解答</button>':''}
    </div>`);
    const outro=trial&&done?'trial-end':trial&&other==='math'&&p.id==='1-1'?'load-next':
      !trial&&(school||follow)?'back':undefined;
    guidePanel(summary)(receipt(p,saved),{
      mood:helped?'proud':'win',intro:helped?(english?'brave':'brave2'):'gift',
      after:outro?'':'按「'+next+'」。',outro
    });
    if($('seeLesson'))$('seeLesson').onclick=()=>summary.close();
    $('repairNext').onclick=()=>{
      if(trial&&!done)return mission(p,other,grade,saved,{trial,back});
      if(school)return location.replace(home+'#after-'+slot);
      if(back)return back();
      summary.close();
    };
    window.dispatchEvent(new Event('gimmy-chime'));
  }
  const talk=dialog.querySelector('.goVoice');
  const context={
    grade,subject:slot,skill:trial?null:'d'+grade,topic:p.island+' · '+assignment(p,slot),
    prompt:english?'根據英文找出正確的箱子。':job.question,english:job.line,
    rule:job.hint,work:job.work,choices:job.choices?.map(s=>s.label)
  };
  GimmyGuide.ask(dialog.querySelector('.repairWork h2'),stop,context);
  const card=j=>english?{
    prompt:context.prompt,voice:j.line,tip:j.hint,
    answers:[j.target.label,...j.choices.filter(s=>s!==j.target).map(s=>s.label)]
  }:{
    prompt:j.question,tip:j.hint,work:j.work,answers:[j.need,j.need-1,j.need+1]
  };
  const others=Array.from({length:12},(_,i)=>{
    const sample={...p,seed:p.seed+i+1};
    return card(english?signal(sample,grade):cargo(sample,grade));
  });
  const care=watchCare(dialog.querySelector('.repairHelp'),context,{current:card(job),others},stop);
  if(english){
    const boxes=dialog.querySelectorAll('[data-box]');
    mountTalk(talk,{stop,trial,box:true,prompt:p.friend+'說「'+job.line+'」',repeat:()=>speak(job.line),hint:$('repairHelp'),options:boxAnswers(job.choices,grade),
      answer:i=>boxes[i].click()});
    $('hearCode').onclick=()=>speak(job.line);
    boxes.forEach((b,i)=>b.onclick=()=>{
      stop();
      if(i===job.answer)return finish();
      care.help(true);
      b.classList.add('wrongBox');
      helped=true;
      misses++;
      if(p.id==='1-1'&&grade===1){
        const cue=misses===1?'say-try':misses===2?'say-blue':'say-blue2';
        tip.textContent='這箱是'+job.choices[i].zh+'色。'+GimmyLines[cue];
        tell('',{mood:'retry',intro:cue,english:job.line,slow:true});
      }else{
        tip.textContent='這箱是'+job.choices[i].label+'。'+job.hint;
        tell(misses===1?'':job.hint,{mood:'retry',intro:'retry-box',english:job.line,slow:true});
      }
    });
  }else{
    const cells=dialog.querySelectorAll('[data-unit]');
    let amount=0;
    const paint=(b,loaded)=>b.setAttribute('aria-pressed',String(loaded));
    mountTalk(talk,{stop,trial,cargo:true,delivery:true,prompt:job.question,repeat:()=>tell(job.question,{after:GimmyLines.load}),hint:$('repairHelp'),options:choicesFor(Array.from(cells,(_,i)=>String(i+1))),
      answer:i=>{
        amount=i+1;
        cells.forEach((b,j)=>paint(b,j<amount));
        $('sendCargo').querySelector('b').textContent=amount;
        $('sendCargo').click();
      }});
    cells.forEach(b=>b.onclick=()=>{
      const loaded=b.getAttribute('aria-pressed')==='true';
      paint(b,!loaded);
      amount+=loaded?-1:1;
      $('sendCargo').querySelector('b').textContent=amount;
      tip.textContent=order+'已裝 '+amount+' 份。確定後按送出。';
      tell('已裝 '+amount+' 份。',{mood:'progress'});
    });
    $('sendCargo').onclick=()=>{
      if(amount===job.need)return finish();
      care.help(true);
      const clue=amount>job.need?'多裝了，點一下取回。':'還不夠，再裝一點。';
      helped=true;
      misses++;
      const step=trial&&p.id==='1-1'&&grade===1&&!entry.math?.stock?
        ['say-math','say-count','say-two'][Math.min(2,misses-1)]:null;
      if(step==='say-two'){
        tip.textContent='從三數到五，還差兩份。試著用英文說 two。';
        tell('還差兩份。試著用英文說',{mood:'hint',english:'two',slow:true});
        return;
      }
      const guidance=step?GimmyLines[step]:misses===1?job.hint:job.work+'，再數一數。';
      tip.textContent=clue+guidance;
      tell(clue,{mood:'retry',after:guidance});
    };
  }
}

// Mount this after the original desk has been drawn. Only the final successful
// answer in the existing lesson is allowed to open the delivery.
export function classroomRepair(params,subject,grade,part=1,total=1,index){
  const p=project(params.get('repair'));
  if(!p||params.get('today')!==subject||!subjects.includes(subject))return;
  const brief=document.createElement('div');
  brief.className='repairBrief';
  const step=total>1?' · '+part+'/'+total:'';
  brief.innerHTML=`${helper(p.season)}<div><b>${p.island} · ${p.friend}的委託${step}</b><p>${part===1?p.problem:''}${request(p,subject,index)}</p></div>`;
  $('desk').querySelector('.board').before(brief);
  return (answer,assisted=false)=>{
    let entry;
    try{entry=recordRepair(GimmyStore,p.id,subject,grade,1,answer)}
    catch{$('warning').hidden=false;return}
    const play=()=>mission(p,subject,grade,entry,{school:true,answer,assisted});
    const action=document.createElement('button');
    action.className='repairReplay';
    action.textContent='繼續島上任務 ›';
    action.onclick=play;
    brief.replaceChildren(action);
    play();
  };
}

export function repairJournal(){
  let plan,repairs,current,first=true;
  function resume(p,slot,entry,follow=false){
    mission(p,slot,entry?.[slot]?.grade||plan.grade,entry||{},{follow,back:()=>{
      if(follow){
        $('repairs').close();
        if(plan.next)location.assign(plan.next.href);
        return;
      }
      repairs=fresh();open(p.id);
    }});
  }
  function open(id=current.id){
    const p=project(id),entry=repairs[id];
    const progress=islandState(repairs,p.season);
    const present=p.id===current.id;
    const jobs=subjects.map(slot=>{
      const t=plan.tasks.find(x=>x.slot===slot);
      const label=labels[slot]+' · '+assignment(p,slot);
      if(ready(entry,slot))return `<span>✓ ${label}</span>`;
      if(entry?.[slot]||present&&t.done)return `<button data-resume="${slot}">${label} ›</button>`;
      if(present)return `<a href="${t.href}">${label} ›</a>`;
      // For an unfinished previous episode, use the current curriculum,
      // and keep the actual project id bound to that visit.
      return `<a href="${repairLink(t,p)}">${label} ›</a>`;
    });
    const available=[...new Set([current.id,...Object.keys(repairs).reverse()])];
    const dialog=panel('修復手冊 · '+p.island,`${panorama(p,entry)}
      <div class="repairWork repairWin">
        <h2>${p.part} · 第 ${p.number} 站</h2>
        <p class="repairLine">${receipt(p,entry)}</p>
        <div class="repairJobs">${jobs.join('')}</div>
        <div class="repairHistory"><b>${p.island} · 已修復 ${progress.count} / 28 站</b>
        <div class="repairDots" aria-hidden="true">${Array.from({length:28},(_,i)=>`<i class="${restored(repairs[p.season+'-'+(i+1)])?'on':''}"></i>`).join('')}</div>
        <small>每修復一站點亮一盞燈，七盞燈合成一顆星。</small>
        <label>選擇紀錄<select id="repairPick">${available.map(key=>{
          const r=project(key);
          return `<option value="${key}" ${key===id?'selected':''}>${key===current.id?'現在 · ':''}${r.island} ${r.number} · ${restored(repairs[key])?'已修復':'待修復'}</option>`;
        }).join('')}</select></label></div>
        <button class="tryRepair">試玩這一站 · 不存檔 ›</button>
      </div>`);
    $('repairPick').onchange=e=>open(e.target.value);
    dialog.querySelector('.tryRepair').onclick=()=>mission(p,'english',plan.grade,{},{trial:true,back:()=>open(id)});
    for(const b of dialog.querySelectorAll('[data-resume]')){
      const slot=b.dataset.resume;
      b.onclick=()=>resume(p,slot,entry);
    }
  }
  $('repairDoor').onclick=()=>open();
  $('conversation').addEventListener('click',e=>{
    const trial=e.target.closest('[data-try-site]')?.dataset.trySite;
    if(trial){
      $('islandTalk').close();
      return mission(project(trial+'-1'),'english',plan.grade,{},{trial:true});
    }
    const id=e.target.closest('[data-repaired]')?.dataset.repaired;
    if(id){$('islandTalk').close();open(id)}
  });
  return (next,log,chapter)=>{
    plan=next;repairs=log.repairs;
    current=project(siteId(chapter));
    const entry=repairs[current.id],complete=restored(entry);
    paintIsland($('storyIsle'),current.season,repairs);
    const wait=subjects.find(slot=>!ready(entry,slot)&&(entry?.[slot]||plan.tasks.find(t=>t.slot===slot).done));
    $('repairDoor').innerHTML=supply(current.season)+'<span>'+(complete?current.part+'已修復':wait?'繼續'+assignment(current,wait):current.friend+'的委託 · '+current.part)+'</span><b>修復手冊 ›</b>';
    $('repairDoor').classList.toggle('resume',!!wait);
    for(const t of plan.tasks)if(subjects.includes(t.slot)){
      t.href=repairLink(t,current);
      if(t.done&&!ready(entry,t.slot))t.resume=()=>resume(current,t.slot,entry,true);
    }
    const trial=new URLSearchParams(location.search).get('rescue');
    if(first&&project(trial)&&!document.querySelector('dialog[open]')){
      const demo=trial==='1-1'&&new URLSearchParams(location.search).get('talk')==='1';
      mission(project(trial),'english',demo?1:plan.grade,{},{trial:true});
      // Consume the one-time preview before a reload can start it again.
      const url=new URL(location.href);
      url.searchParams.delete('rescue');
      history.replaceState(history.state,'',url);
    }
    first=false;
    return {site:current};
  };
}
const repairLink=(t,p)=>t.path+'&repair='+p.id+'&today='+t.slot;
