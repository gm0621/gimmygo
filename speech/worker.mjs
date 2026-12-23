import * as ort from './ort/ort.wasm.min.mjs';
import {prepare, decode, grade} from './score.mjs?v=75';

const modelHash='87d0debefeef6ebbc2b5e5bcdafeeebf171714c424abe517c66cedac198eba06';
const wasmHash='4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d';
const modelBytes=121921968, wasmBytes=14848852;
const base=new URL('./',import.meta.url);
const parts=['aa','ab','ac','ad'].map(part=>new URL('model/hubert-'+part,base).href);
const wasm=new URL('ort/ort-wasm-simd-threaded.wasm',base).href;
let session, loaded=0, lastPercent=0, cache;

async function verify(data,hash){
  const digest=await crypto.subtle.digest('SHA-256',data);
  return Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')===hash;
}
async function read(url, target, offset, size) {
  const cached=await cache?.match(url).catch(()=>null);
  const response=cached||await fetch(url,{credentials:'omit'});
  if(!response.ok)throw Error('Download failed');
  const reader=response.body.getReader();
  let pos=offset;
  while(true){
    const {value,done}=await reader.read();
    if(done)break;
    target.set(value,pos);
    pos+=value.length;
    loaded+=value.length;
    const percent=Math.floor(loaded*100/(modelBytes+wasmBytes));
    if(percent>lastPercent){postMessage({percent});lastPercent=percent}
  }
  if(pos!==offset+size)throw Error('Incomplete file');
  // Only immutable public assets are stored. Cache errors (e.g. a full disk)
  // do not prevent in-memory use.
  if(!cached && cache)await cache.put(url,new Response(target.slice(offset,pos))).catch(()=>{});
}
async function load(){
  try {cache=await caches.open('buddy-speech-87d0debe-ort1311')} catch {}
  const bytes=new Uint8Array(modelBytes);
  const runtime=new Uint8Array(wasmBytes);
  await Promise.all([read(wasm,runtime,0,wasmBytes),
    ...parts.map((path,i)=>read(path,bytes,i*40000000,Math.min(40000000,modelBytes-i*40000000)))]);
  if(!await verify(bytes,modelHash)||!await verify(runtime,wasmHash)){
    if(cache)await Promise.all([wasm,...parts].map(path=>cache.delete(path)));
    throw Error('Invalid file');
  }
  ort.env.wasm.wasmBinary=runtime;
  ort.env.wasm.numThreads=1;
  ort.env.wasm.wasmPaths=new URL('ort/',base).href;
  session=await ort.InferenceSession.create(bytes,{executionProviders:['wasm']});
  postMessage({ready:true});
}
async function evaluate({samples,tokens,options,mode}){
  const x=prepare(samples);
  if(!x)return {retry:'quiet'};
  const input=new ort.Tensor('float32',x,[1,x.length]);
  let logits;
  try {
    ({logits}=await session.run({input_values:input}));
    const phones=decode(logits.data,logits.dims[2]);
    if(options){
      const {hear}=await import('./dialogue.mjs?v=75');
      return hear(options,phones,mode);
    }
    return grade(tokens,phones);
  }finally{input.dispose();logits?.dispose()}
}
self.onmessage=async({data})=>{
  try {
    if(data.load)await load();
    else postMessage({id:data.id,result:await evaluate(data)});
  }catch{postMessage({error:true})}
};
