import {mergeMemory} from '../tutor/memory.mjs?v=77';
export const allowed=/^(buddy1\.(fruit|campus|cases|lastCase|lastStation|detective|fairStory|fairEnglish[1-6](-[2-4])?|summers|math)|gimmygo\.((world|post)\.v1|(learning|books|school)\.(math|english)\.v1|school\.(math|english)\.v1\.(selection|last)|resume\.v1))$/;
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
export function safeState(v,depth=0){
  if(depth>12)return false;
  if(Array.isArray(v))return v.every(x=>safeState(x,depth+1));
  if(plain(v))return Object.entries(v).every(([k,x])=>!['__proto__','prototype','constructor'].includes(k)&&
    /^[a-zA-Z0-9:._-]{1,95}$/.test(k)&&safeState(x,depth+1));
  return typeof v!=='string'||(!/[<>]/.test(v)&&v.length<=2048);
}
export function equal(a,b){
  if(a===b)return true;
  if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
  const keys=Object.keys(a);
  return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&equal(a[k],b[k]));
}
// Three-way reconciliation keeps unrelated edits. Only competing changes to
// the same setting prefer this device. Earned milestones are cumulative.
export function merge(base,local,cloud,field=''){
  if(equal(local,base)||local===undefined)return cloud;
  if(equal(cloud,base)||cloud===undefined||equal(local,cloud))return local;
  if(field==='tutorMemory')return mergeMemory(local,cloud);
  if(plain(local)&&plain(cloud)){
    const result={...cloud};
    for(const k of Object.keys(local)){
      const key=field==='days'?'mask':k;
      result[k]=merge(base?.[k],local[k],cloud[k],key);
    }
    return result;
  }
  if(Array.isArray(local)&&Array.isArray(cloud)){
    if(field==='owned')return [...new Set([...cloud,...local])];
    if(['steps','stars','choices','worn','helped','review'].includes(field))
      return Array.from({length:Math.max(local.length,cloud.length)},(_,i)=>
        merge(base?.[i],local[i],cloud[i],field==='steps'?'step':field==='stars'?'done':''));
  }
  if(['mask','need'].includes(field))return local|cloud;
  if(['done','earned','dressed','nest'].includes(field))return !!(local||cloud);
  if(['step','turns','seen'].includes(field)&&Number.isInteger(local)&&Number.isInteger(cloud))return Math.max(local,cloud);
  return local;
}
export function resumePath(value){
  if(typeof value!=='string'||value.length>350||!/^((english|math|campus|fruit|classroom|school)\/(grade\.html|basic\.html|index\.html)?)(\?[A-Za-z0-9_&=.-]*)?(#[a-zA-Z0-9_-]+)?$/.test(value))return '';
  const {searchParams}=new URL(value,'https://example.org/');
  for(const k of searchParams.keys()){
    if(!['v','grade','term','subject','publisher','lesson','unit','chapter','review','mode','part','route'].includes(k))return '';
  }
  return value;
}
export function collect(space=''){
  const data={};
  for(const rawKey of Object.keys(localStorage)){
    if(!rawKey.startsWith(space))continue;
    const k=rawKey.slice(space.length);
    if(!allowed.test(k))continue;
    try{
      const v=JSON.parse(localStorage.getItem(rawKey));
      if(plain(v)&&safeState(v))data[k]=v;
    }catch{}
  }
  return data;
}
