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
  if((query.get('demo')==='1'||query.has('child'))&&location.pathname.endsWith('/progress.html'))return;
  store.ready=import(new URL('sync.mjs?v=25',base)).then(m=>m.watch(store));
})();
