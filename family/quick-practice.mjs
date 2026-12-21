import {streakAfter,needsGuide} from '../school/guidance.mjs?v=40';
import {openTraining,reviewMiss} from '../school/training.mjs?v=40';
const $=id=>document.getElementById(id);
const endpoint='https://eahzxmrtifkamcgeavpf.supabase.co/functions/v1/weekly-mail';

export function quickPractice(key,voice,stopVoice){
  const dialog=$('quiz');
  let preview,sample,run;
  const quiz=()=>preview.quiz;
  const firstQuestion=()=>$('prompt').focus({preventScroll:true});
  function reset(){
    stopVoice();
    $('help').textContent='給我提示';
    run={id:crypto.randomUUID(),index:0,choices:[],hints:[false,false],status:'idle',practice:[[],[]]};
    $('problem').hidden=false;
    $('finish').hidden=true;
    showQuestion();
  }
  function showQuestion(){
    const i=run.index,q=quiz().questions[i];
    $('step').textContent=`第 ${i+1} / 2 題 · ${preview.label}`;
    $('prompt').textContent=q.prompt;
    $('clue').hidden=$('response').hidden=$('advance').hidden=true;
    $('help').hidden=false;
    $('help').setAttribute('aria-expanded','false');
    $('clue').textContent=q.hint;
    voice($('playVoice'),q.voice);
    $('options').replaceChildren(...q.choices.map((option,n)=>{
      const b=document.createElement('button');
      const letter=document.createElement('span');
      letter.textContent='ABC'[n];
      b.append(letter,document.createTextNode(option));
      b.onclick=()=>choose(n);
      return b;
    }));
    dialog.scrollTop=0;
    firstQuestion();
  }
  $('help').onclick=()=>{
    run.hints[run.index]=true;
    $('clue').hidden=!$('clue').hidden;
    $('help').setAttribute('aria-expanded',String(!$('clue').hidden));
    $('help').textContent=$('clue').hidden?'給我提示':'收起提示';
  };
  function choose(n){
    const i=run.index,q=quiz().questions[i];
    if(run.choices.length!==i)return;
    run.choices.push(n);
    stopVoice();
    const correct=n===q.correct;
    [...$('options').children].forEach((b,j)=>{
      b.disabled=true;
      if(j===q.correct){b.className='right';b.firstChild.textContent='✓'}
      else if(j===n){b.className='miss';b.firstChild.textContent='✕'}
    });
    $('help').hidden=$('clue').hidden=true;
    $('response').className=correct?'right':'miss';
    $('verdict').textContent=correct?'答對了！':'再想一想，答案是「'+q.choices[q.correct]+'」。';
    $('why').textContent=q.reason;
    $('advance').textContent=i===0?'下一題 ›':'看練習成果 ›';
    $('response').hidden=$('advance').hidden=false;
    $('advance').focus({preventScroll:true});
    $('advance').scrollIntoView({block:'nearest'});
    // A child may stop at the first explanation. The completed quiz also
    // saves the miss if this checkpoint was lost in transit.
    if(!correct&&i===0&&quiz().pools){
      post({action:'miss',attempt:run.id,choices:[n],hints:[run.hints[0]]}).catch(()=>{});
    }
    if(i===1)save(run);
  }
  function renderStatus(){
    const {status}=run;
    const text={
      saving:'正在儲存練習紀錄…',
      saved:sample?'試玩紀錄已儲存，不影響正式週報。':
        `已儲存！這次練習會列入 ${preview.cutoff}（日）結算的週報，不計入模擬考。`,
      offline:'還沒確認儲存成功。請保持這個頁面開啟，確認網路後重試。',
      slow:'這一分鐘練了好多回。請保留此頁，稍等一分鐘再儲存。',
      expired:'連結已失效，這次作答無法儲存。請使用最新的週報。',
      changed:'練習已更新，這次作答沒有記入週報。請重新開啟信中的連結。'
    };
    $('upload').textContent=text[status]||'';
    $('upload').dataset.status=status;
    $('retryUpload').hidden=!['offline','slow'].includes(status);
    $('playAgain').hidden=status!=='saved';
    if(!$('finish').hidden)showNotes();
    $('startQuiz').querySelector('span').textContent=status==='saved'?'查看練習成果':status==='offline'?'回去儲存':'繼續練習';
    if(run.choices.length===2)$('saveNote').textContent=text[status];
  }
  async function post(fields){
    const response=await fetch(endpoint,{
      method:'POST',cache:'no-store',referrerPolicy:'no-referrer',credentials:'omit',keepalive:true,
      headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(15000),
      body:JSON.stringify({key,exercise:quiz().id,...fields})
    });
    if(response.status===410)throw Error('expired');
    if(response.status===429)throw Error('slow');
    if([409,400].includes(response.status))throw Error('changed');
    const result=await response.json();
    if(!response.ok||!result.saved||result.sample!==sample)throw Error('offline');
  }
  async function save(current){
    if(!['idle','offline','slow'].includes(current.status))return;
    current.status='saving';renderStatus();
    try{
      await post({action:'practice',attempt:current.id,choices:current.choices,hints:current.hints});
      current.status='saved';
    }catch(e){current.status=['expired','slow','changed'].includes(e.message)?e.message:'offline'}
    if(run===current)renderStatus();
  }
  function showNotes(){
    const box=$('miniNotes'),{questions,pools}=quiz();
    box.replaceChildren();
    const misses=questions.flatMap((q,i)=>run.choices[i]!==q.correct?[i]:[]);
    box.hidden=!pools||!misses.length||run.status!=='saved';
    if(box.hidden)return;
    const heading=document.createElement('h3');
    heading.textContent=(sample?'試玩錯題本':'已加入錯題本')+' · '+misses.length+' 題';
    box.append(heading);
    const goal=document.createElement('p');
    goal.textContent='每題都有一組類似題。3 題都不看提示答對，就移到「已訂正」。';
    box.append(goal);
    for(const i of misses){
      const q=questions[i],rounds=run.practice[i],last=rounds.at(-1);
      const card=document.createElement('div');
      card.className='mini-note';
      const label=document.createElement('b');
      label.textContent='第 '+(i+1)+' 題 · '+(last?.success?'✓ 已掌握':'待訂正');
      const details=document.createElement('details');
      const title=document.createElement('summary');
      title.textContent='回看原題和解析';
      const prompt=document.createElement('b');
      prompt.textContent=q.prompt;
      const feedback=document.createElement('p');
      feedback.textContent='你選了「'+q.choices[run.choices[i]]+'」，答案是「'+q.choices[q.correct]+'」。\n'+q.reason;
      details.append(title,prompt,feedback);card.append(label,details);
      if(last){
        const report=document.createElement('p');
        report.textContent='已練 '+rounds.length+' 回，最近答對 '+last.right+'/3 題，'+(last.hints?'有 '+last.hints+' 題看過提示。':'沒看提示。');
        card.append(report);
        for(const m of rounds.flatMap(r=>r.mistakes))reviewMiss(card,m);
      }
      if(!last?.success&&pools[i]?.length>=3){
        const begin=document.createElement('button');
        const streak=rounds.reduce(streakAfter,0);
        begin.textContent=needsGuide(streak)?'跟吉米果一步步學 ›':last?'再練 3 題 ›':'練類似題 · 3 題 ›';
        begin.onclick=()=>openTraining({title:preview.title,pool:pools[i],round:rounds.length,previous:last,streak,sample,
          save:async({attempt,round,choices,hints,result})=>{
            await post({action:'similar',parent:run.id,index:i,attempt,round,choices,hints,guideRetries:result.guideRetries});
            rounds.push(result);
          },onClose:()=>{showNotes();(box.querySelector('button')||$('return')).focus()}});
        card.append(begin);
      }
      box.append(card);
    }
  }
  function finish(){
    stopVoice();
    $('problem').hidden=true;
    $('finish').hidden=false;
    $('step').textContent=sample?'週報練習 · 試玩':'週報練習 · 完成';
    const marks=quiz().questions.map((q,i)=>run.choices[i]===q.correct);
    const score=marks.filter(Boolean).length,count=run.hints.filter(Boolean).length;
    $('total').textContent=`答對 ${score} / 2 題`;
    $('results').replaceChildren(...marks.map((right,i)=>{
      const row=document.createElement('p');
      row.className=right?'right':'miss';
      row.textContent=`${right?'✓':'↗'} 第 ${i+1} 題 · ${right?'答對了':'再練一下'}${run.hints[i]?' · 看過提示':''}`;
      return row;
    }));
    const summary=document.createElement('p');
    summary.textContent=`${sample?'模擬週報':'本次紀錄'} · 答對 ${score}/2 題，${count?'有 '+count+' 題看過提示':'沒看提示'}。`;
    $('results').append(summary);
    renderStatus();
    dialog.scrollTop=0;$('total').focus({preventScroll:true});
  }
  $('advance').onclick=()=>{
    stopVoice();
    if(run.choices.length===2){finish();return}
    run.index=1;$('help').textContent='給我提示';showQuestion();
  };
  $('startQuiz').onclick=()=>{
    stopVoice();
    dialog.showModal();
    if(!run)reset();
    else if(run.choices.length===2)finish();
  };
  $('pause').onclick=$('return').onclick=()=>dialog.close();
  dialog.onclose=()=>{
    stopVoice();
    if(run&&run.choices.length===2&&$('finish').hidden)finish();
    if(run&&run.choices.length<2)$('startQuiz').querySelector('span').textContent='繼續練習';
  };
  $('retryUpload').onclick=()=>save(run);
  $('playAgain').onclick=()=>{
    reset();
  };
  return (p,isSample)=>{
    $('playNow').hidden=!p.quiz;
    if(!p.quiz)return;
    preview=p;sample=isSample;
    run=null;
    $('quizTitle').textContent=p.title;
    $('startQuiz').querySelector('span').textContent='立即練習';
    $('saveNote').textContent=sample?'答錯就能練類似題。試玩只記在範例中。':'答錯自動加入錯題本。完成兩題後，可練類似題，成果會記入下週週報。';
  };
}
