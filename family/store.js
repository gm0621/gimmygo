'use strict';
// Choose the storage partition before any lesson scripts run. Existing guest keys stay untouched.
(() => {
  const key='gimmygo.device.v1',base=new URL('.',document.currentScript.src);
  let device=null;
  try{
    const d=JSON.parse(localStorage.getItem(key));
    if(d?.token&&/^[a-f0-9-]{36}$/.test(d.id))device=d;
  }catch{}
  const space=device?'gimmygo.kid.'+device.id+'.':'';
  const same=()=>JSON.parse(localStorage.getItem(key))?.device===device?.device;
  const store=window.GimmyStore={
    key,device,space,same,
    learn(subject,area,grade,unit,title,task,helped,term=0,publisher=''){
      // Stage a copy synchronously so following a link immediately after a win
      // doesn't lose the event while IndexedDB is opening.
      const time=Date.now(),id=globalThis.crypto?.randomUUID?.()||time+'-'+Math.random().toString(36).slice(2);
      const entry={id,time,kind:'activity',subject,area,grade,unit:String(unit),title,
        task:String(task),helped:!!helped,term,publisher};
      if((area==='school'||area==='book')&&new URLSearchParams(location.search).get('today')==='review')entry.adventure='review';
      const db=space+'gimmygo.exam.history.v1',pending=db+'.entry.'+id;
      try{
        if(!same())return;
        localStorage.setItem(pending,JSON.stringify(entry));
      }catch{/* IndexedDB may still be available. */}
      import(new URL('../school/exam-history.mjs?v=26',base)).then(async m=>{
        if(m.isActivity(entry)&&same())await m.saveEntry(entry,db);
      }).catch(()=>{if(device)window.dispatchEvent(new Event('gimmy-dirty'))});
    },
    getItem(k){return localStorage.getItem(space+k)},
    setItem(k,value){
      if(!same())throw Error('account changed');
      if(localStorage.getItem(space+k)===value)return;
      localStorage.setItem(space+k,value);
      if(device)window.dispatchEvent(new Event('gimmy-dirty'));
    }
  };
  const reloadIfChanged=()=>{try{if(!same())location.reload()}catch{}};
  addEventListener('storage',e=>{if(!e.key||e.key===key)reloadIfChanged()});
  addEventListener('pageshow',reloadIfChanged);
  if(!device){
    document.addEventListener('DOMContentLoaded',()=>{
      const link=document.getElementById('familyLink');
      try{if(link&&sessionStorage.getItem('gimmygo.parent.v1'))link.textContent='家庭中心'}catch{}
    });
    return;
  }
  try{sessionStorage.removeItem('gimmygo.parent.v1')}catch{}
  const query=new URLSearchParams(location.search);
  if((query.get('demo')==='1'||query.has('child'))&&/\/(progress|weekly)\.html$/.test(location.pathname))return;
  store.ready=import(new URL('sync.mjs?v=34',base)).then(m=>m.watch(store));
})();
