import * as ort from '../speech/ort/ort.wasm.min.mjs';
import {bytes} from './models.mjs?v=75';
import {normalization,features,decode} from './features.mjs?v=75';

let session,cmvn,vocab;
async function prepare(){
  const [weights,tokens,wasm]=await Promise.all([
    bytes('ears',percent=>postMessage({percent})),bytes('tokens'),bytes('runtime')
  ]);
  vocab=new TextDecoder().decode(tokens).trim().split('\n').map(line=>line.split(' ')[0]);
  cmvn=normalization(weights);
  ort.env.wasm.numThreads=1;
  ort.env.wasm.wasmBinary=wasm;
  ort.env.wasm.wasmPaths=new URL('../speech/ort/',import.meta.url).href;
  session=await ort.InferenceSession.create(weights,{executionProviders:['wasm']});
}
async function listen(samples){
  const x=features(samples,cmvn);
  if(!x)return '';
  const frames=x.length/560;
  const speech=new ort.Tensor('float32',x,[1,frames,560]);
  const speech_lengths=new ort.Tensor('int32',Int32Array.of(frames),[1]);
  let result;
  try{
    result=await session.run({speech,speech_lengths});
    return decode(result.logits,vocab,result.token_num.data[0]);
  }finally{
    for(const t of [speech,speech_lengths,...Object.values(result||{})])t.dispose();
  }
}
self.onmessage=async({data})=>{
  try{
    if(data.load){await prepare();postMessage({ready:true})}
    else postMessage({id:data.id,text:await listen(data.samples)});
  }catch{postMessage({error:true})}
}
