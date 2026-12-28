// A paired device plays from its own partition. Email and parent sessions
// never use this path and never get a copy of the local notebook.
export async function deviceGame(token){
  const key='gimmy.weekly.'+token;
  const saved=JSON.parse(sessionStorage.getItem(key)||'null');
  if(!saved?.anchor)throw Error('410');
  if(!window.GimmyStore)await new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='store.js?v=77';
    script.onload=resolve;script.onerror=reject;
    document.head.append(script);
  });
  const store=window.GimmyStore;
  await store.ready;
  const [{readEntries,saveEntry},{advanceBoost},{civil,monday,midnight,feedbackDeadline}]=await Promise.all([
    import('../school/exam-history.mjs?v=95'),import('../school/boost.mjs?v=96'),import('./week.mjs?v=95')
  ]);
  let state={},receipt,attempt;
  return async input=>{
    const events=await readEntries(true);
    if(!store.same()||saved.space!==store.space)throw Error('410');
    const game=events.find(e=>e.id===saved.anchor&&e.task==='similar'&&e.practice?.coach?.game);
    const missed=game&&events.find(e=>e.id===game.parent&&e.task==='mail-miss');
    const check=missed&&events.find(e=>e.id+'-0'===missed.id&&e.task==='footprint-review'&&e.success===false);
    if(!check||!check.review||missed.mailUnit!==game.mailUnit||check.mailUnit!==game.mailUnit)throw Error('410');
    const week=monday(civil(game.time)),now=Date.now();
    if(now>=feedbackDeadline(week)||game.time>now)throw Error('410');
    if(input.attempt&&attempt===input.attempt)return receipt;
    const scope={unit:missed.mailUnit,refs:[{parent:missed.id,number:missed.item.number,review:null}],
      weeklyFrom:midnight(week+7),practiceSince:game.practice.coach.firstPlay||0};
    const {response,error,change}=advanceBoost({events,state,scope,now,sample:false,coaching:{[missed.id]:check.review}},input);
    if(error)throw Error('409');
    if(change?.entry)await saveEntry(change.entry);
    if(change)state=change.state;
    if(input.attempt){attempt=input.attempt;receipt=response}
    return response;
  };
}
