import {Wllama} from './vendor/wllama.mjs';
import {bytes} from './models.mjs?v=75';

// A disposable worker keeps the native context, tokens and KV cache off
// the UI thread. No remote inference, conversation store or tool access.
let model;
self.onmessage=async({data})=>{
  try{
    if(data.load){
      const weights=await bytes('tutor',percent=>postMessage({percent}));
      model=new Wllama({default:new URL('./vendor/wllama.wasm',import.meta.url).href},
        {suppressNativeLog:true,logger:{debug(){},log(){},warn(){},error(){}}});
      await model.loadModel([new Blob([weights])],{n_ctx:1536,n_threads:1,n_batch:128,n_gpu_layers:0});
      postMessage({ready:true});
    }else{
      const response=await model.createChatCompletion({
        messages:data.messages,max_tokens:116,temperature:.32,top_k:20,top_p:.85,
        repeat_penalty:1.12,chat_template_kwargs:{enable_thinking:false}
      });
      postMessage({id:data.id,text:response.choices[0].message.content||''});
    }
  }catch{postMessage({error:true})}
}
