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
    run={id:crypto.randomUUID(),index:0,choices:[],hints:[false,false],status:'idle'};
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
    // Save at the second answer, even if the user skips the summary.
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
    $('startQuiz').querySelector('span').textContent=status==='saved'?'查看練習成果':status==='offline'?'回去儲存':'繼續練習';
    if(run.choices.length===2)$('saveNote').textContent=text[status];
  }
  async function save(current){
    if(!['idle','offline','slow'].includes(current.status))return;
    current.status='saving';renderStatus();
    try{
      const response=await fetch(endpoint,{
        method:'POST',cache:'no-store',referrerPolicy:'no-referrer',credentials:'omit',keepalive:true,
        headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(15000),
        body:JSON.stringify({action:'practice',key,exercise:quiz().id,attempt:current.id,
          choices:current.choices,hints:current.hints})
      });
      if(response.status===410)current.status='expired';
      else if(response.status===429)current.status='slow';
      else if(response.status===409||response.status===400)current.status='changed';
      else{
        const result=await response.json();
        if(!response.ok||!result.saved||result.sample!==sample)throw Error('not_confirmed');
        current.status='saved';
      }
    }catch{current.status='offline'}
    if(run===current)renderStatus();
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
    $('saveNote').textContent=sample?'試玩兩題，作答只記在範例中。':'完成兩題就會自動記入下週週報。';
  };
}
