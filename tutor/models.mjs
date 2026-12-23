// Only public weights are downloaded. Requests never contain course or chat data.
const asr='https://huggingface.co/csukuangfj/sherpa-onnx-paraformer-zh-small-2024-03-09/resolve/63ddc3cd0f2810b68289a7b3876e62ef5d53d6df/';
const assets={
  ears:[asr+'model.int8.onnx',81828675,'3ef6c19369b912f7caf3cef8e545c5ccd1a33d9d7ec792a46668dc41c4b229ec'],
  tokens:[asr+'tokens.txt',75352,'4b2d964e18b9cf139b473003b6698fb2ed9a2a5ec55b93daa677b28f578897aa'],
  runtime:[new URL('../speech/ort/ort-wasm-simd-threaded.wasm',import.meta.url).href,14848852,'4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d'],
  tutor:['https://huggingface.co/unsloth/Qwen3-0.6B-GGUF/resolve/50968a4468ef4233ed78cd7c3de230dd1d61a56b/Qwen3-0.6B-Q4_K_M.gguf',396705472,'ac2d97712095a558e31573f62f466a3f9d93990898b0ec79d7c974c1780d524a']
};
async function store(){
  try{return await caches.open('gimmygo-tutor-v1')}catch{return null}
}
// Mobile browsers may reject a single ~400 MB cache entry.
function keys(id){
  const [url]=assets[id];
  return id==='tutor'?Array.from({length:4},(_,i)=>url+'?cache-part='+i):[url];
}
export async function cached(id){
  const cache=await store();
  if(!cache)return false;
  for(const url of keys(id))if(!await cache.match(url).catch(()=>null))return false;
  return true;
}
export async function bytes(id,progress=()=>{},signal){
  const [url,size,hash]=assets[id];
  const cache=await store();
  const parts=keys(id);
  const saved=await cached(id);
  const data=new Uint8Array(size);
  let pos=0,last=-1;
  for(const key of saved?parts:[url]){
    const res=saved?await cache.match(key):await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal});
    if(!res?.ok)throw Error('download');
    const reader=res.body.getReader();
    for(;;){
      if(signal?.aborted){await reader.cancel();throw signal.reason}
      const {done,value}=await reader.read();
      if(done)break;
      if(pos+value.length>size){await reader.cancel();throw Error('oversize')}
      data.set(value,pos);pos+=value.length;
      const n=Math.floor(pos*100/size);
      if(n!==last)progress(last=n);
    }
  }
  const digest=await crypto.subtle.digest('SHA-256',data);
  if(pos!==size||Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')!==hash){
    if(saved)for(const key of parts)await cache.delete(key).catch(()=>{});
    throw Error('incomplete model');
  }
  if(!saved&&cache){
    const stride=Math.ceil(size/parts.length);
    for(const [i,key] of parts.entries()){
      if(signal?.aborted)throw signal.reason;
      try{await cache.put(key,new Response(data.subarray(i*stride,(i+1)*stride)))}catch{break}
    }
  }
  return data;
}
