// A four-bit route is a stable ending ID. The main ending is also derived
// from the v43 save, so existing readers need no migration or new playthrough.
export const codes=Array.from({length:16},(_,i)=>i.toString(2).padStart(4,'0'));
export const digits=bits=>[...bits].map(Number);
export const number=bits=>parseInt(bits,2)+1;
export const completed=(bits,total)=>bits.length===4&&total>=28;
export function collection(log,main,total){
  const found=new Set(codes.filter(id=>log.endings?.[id]===true));
  if(completed(main,total))found.add(main);
  return found;
}
function shared(a,b){
  let i=0;
  while(i<a.length&&a[i]===b[i])i++;
  return i;
}
export function hint(found,target){
  if(!found.size||!codes.includes(target)||found.has(target))return null;
  let source='',stage=-1;
  for(const code of found){
    const match=shared(code,target);
    if(match>stage){stage=match;source=code}
  }
  return {source,stage,target};
}
// Search for one missing ending that can be reached by changing the latest fork.
export function suggest(found){
  return codes.map(id=>hint(found,id)).filter(Boolean).sort((a,b)=>b.stage-a.stage)[0]||null;
}
export const encode=r=>[r.source,r.start,r.bits,r.page,r.target].join(':');
export function decode(text){
  if(typeof text!=='string'||!/^([01]{1,4}):[0-3]:[01]{0,4}:(\d|1\d|2[0-6]):([01]{4})?$/.test(text))return null;
  const [source,s,bits,p,target]=text.split(':'),start=+s,page=+p;
  if(source.length<=start||bits.length<start||shared(bits,source)<start||
     page<start*7||page>bits.length*7||target&&shared(target,source)!==start)return null;
  return {source,start,bits,page,target};
}
export function begin(source,start,target=''){
  return decode(encode({source,start,bits:source.slice(0,start),page:start*7,target}));
}
export function reachable(r,main,total,found){
  if(!r||!decode(encode(r)))return false;
  if(!main.startsWith(r.source)&&!found.has(r.source))return false;
  return r.page<=limit(r,main,total)&&r.bits.length<=main.length;
}
// A replay cannot open locked days, answer future main-story choices,
// or change the live Boss schedule.
export const limit=(r,main,total)=>Math.min(total-1,27,main.length*7-1,r.bits.length*7);
export function decide(r,k){
  if(r.page!==r.bits.length*7||r.bits.length===4||![0,1].includes(k))return null;
  return {...r,bits:r.bits+k};
}
export function collect(log,r,main,total){
  if(!completed(main,total)||!r||r.bits.length!==4||!codes.includes(r.bits)||
     !reachable(r,main,total,collection(log,main,total)))return false;
  log.endings[main]=true;
  log.endings[r.bits]=true;
  log.replay='';
  return true;
}
