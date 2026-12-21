import {rpc,problem} from './api.mjs?v=26';
import {merge,collect,allowed,equal,safeState,resumePath} from './merge.mjs?v=26';
import {historyDB,readEntries,saveEntry,isEvent} from '../school/exam-history.mjs?v=34';

const home=new URL('../',import.meta.url);
const label='gimmygo.resume.v1';
export const spaceFor=id=>'gimmygo.kid.'+id+'.';
export async function connect(device,copy){
  const s=spaceFor(device.id);
  if(copy){
    const local=collect(),prev=collect(s);
    for(const [k,v] of Object.entries(merge({},local,prev)))localStorage.setItem(s+k,JSON.stringify(v));
    for(const r of await readEntries(true))await saveEntry(r,s+'gimmygo.exam.history.v1',false);
  }
  localStorage.setItem(GimmyStore.key,JSON.stringify(device));
}
function clearDevice(store){
  if(!store.same())return;
  localStorage.removeItem(store.key);
  for(const k of Object.keys(localStorage))if(k.startsWith(store.space))localStorage.removeItem(k);
  for(const k of Object.keys(sessionStorage))if(k.startsWith(store.space))sessionStorage.removeItem(k);
  try{indexedDB.deleteDatabase(historyDB)}catch{}
}
export async function disconnect(){
  const s=GimmyStore;
  try{await rpc('device','leave',{token:s.device.token})}
  catch(e){if(e.message!=='device_expired')throw e}
  clearDevice(s);
}
function restore(k,v,s){
  if(!allowed.test(k)||!safeState(v))throw Error('invalid_patch');
  localStorage.setItem(s.space+k,JSON.stringify(v));
}
function status(text,state){
  const link=document.getElementById('familyLink');
  if(link)link.textContent=state==='ok'?'已同步':state==='error'?'待同步':'同步中';
  const area=document.getElementById('syncStatus');
  if(area){area.textContent=text;area.dataset.state=state}
  const note=document.getElementById('saveStatus');
  if(note&&note.textContent.includes('已儲存'))note.textContent=state==='ok'?'✓ 已儲存並同步到家庭帳號':'已儲存在這台裝置 · '+text;
}
export function watch(s){
  let timer,running,again=false;
  const {device,space}=s,token=device.token,meta=space+'cloud';
  async function round(){
    if(!s.same())return;
    const saved=JSON.parse(localStorage.getItem(meta))||{rev:-1,state:{},ids:[]};
    const known=new Set(saved.ids);
    let changed=false;
    for(let n=0;n<60;n++){
      const now=collect(space),patch={};
      for(const [k,v] of Object.entries(now))if(!equal(saved.state[k],v))patch[k]=v;
      const events=(await readEntries(true)).filter(r=>!known.has(r.id)).slice(0,6);
      if(!s.same())return;
      const res=await rpc('device','sync',{token,rev:saved.rev,patch,events});
      if(!s.same())return;
      if(res.accepted){
        Object.assign(saved.state,patch);
        for(const r of events)known.add(r.id);
      }else{
        const current=collect(space);
        for(const [k,v] of Object.entries(res.state||{})){
          const local=current[k],next=merge(saved.state[k],local,v);
          if(!equal(local,next)){restore(k,next,s);changed=true}
        }
        saved.state=res.state||{};
        for(const e of res.events){
          if(known.has(e.id)||!isEvent(e))continue;
          await saveEntry(e,historyDB,false);
          known.add(e.id);changed=true;
        }
      }
      if(!s.same())return;
      saved.rev=res.rev;saved.ids=[...known];saved.updated=res.updated;
      localStorage.setItem(meta,JSON.stringify(saved));
      if(res.accepted&&events.length<6){
        if(changed)window.dispatchEvent(new Event('gimmy-restored'));
        return;
      }
    }
    throw Error('retry');
  }
  function sync(){
    if(running){again=true;return running}
    clearTimeout(timer);
    timer=null;status('正在同步…','busy');
    const job=async()=>{
      try{
        do{again=false;await round()}while(again);
        status('已同步 · '+new Date().toLocaleTimeString('zh-TW',{hour:'2-digit',minute:'2-digit'}),'ok');
        return true;
      }catch(e){
        if(e.message==='device_expired'){
          clearDevice(s);location.replace(new URL('family/?v=26&expired=1',home));
        }
        status(problem(e)+' 目前進度保留在這台裝置。','error');
        return false;
      }finally{running=null}
    };
    running=navigator.locks?navigator.locks.request(meta,job):job();
    return running;
  }
  s.sync=sync;
  const queue=()=>{clearTimeout(timer);timer=setTimeout(sync,350)};
  window.addEventListener('gimmy-dirty',queue);
  window.addEventListener('online',sync);
  window.addEventListener('pageshow',e=>{if(e.persisted)sync()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden||timer)sync()});
  setInterval(()=>{if(!document.hidden&&!running)sync()},45000);
  function remember(){
    const path=resumePath(location.href.slice(home.href.length));
    if(!path||/[?&]exam=1/.test(path))return;
    s.setItem(label,JSON.stringify({path}));
  }
  window.addEventListener('hashchange',remember);
  function init(){
    remember();
    sync();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
  return s;
}
