// Exactly one job at a time per worker. Terminating it also stops downloads.
export function device(){
  const workers=new Map();
  let serial=0;
  const ready=key=>!!workers.get(key)?.ready;
  function release(key){
    const job=workers.get(key);
    if(!job)return;
    workers.delete(key);
    job.worker.terminate();
    job.cancel?.();
  }
  function run(key,data,progress){
    return new Promise((resolve,reject)=>{
      if(data.load){
        const file=key==='ears'?'listener':'brain';
        const worker=new Worker(new URL(file+'.mjs?v=75',import.meta.url),{type:'module'});
        workers.set(key,{worker});
      }
      const job=workers.get(key);
      const {worker}=job;
      const id=++serial;
      const fail=()=>release(key);
      let timeout;
      function arm(){clearTimeout(timeout);timeout=setTimeout(fail,data.load?120000:45000)}
      function clean(){
        clearTimeout(timeout);
        worker.onmessage=worker.onerror=worker.onmessageerror=job.cancel=null;
      }
      job.cancel=()=>{clean();reject(Error(key))};
      worker.onerror=worker.onmessageerror=fail;
      worker.onmessage=({data:result})=>{
        if(result.error)return fail();
        if(result.percent!=null){arm();progress(result.percent);return}
        if(!result.ready&&result.id!==id)return;
        job.ready=true;
        clean();resolve(result.text);
      };
      arm();
      try{worker.postMessage({...data,id},data.samples?[data.samples.buffer]:[])}catch{fail()}
    });
  }
  return {
    ready,
    load:(key,progress)=>ready(key)?Promise.resolve():run(key,{load:true},progress),
    hear:samples=>run('ears',{samples}),
    generate:messages=>run('tutor',{messages}),
    stop(){for(const key of workers.keys())release(key)}
  };
}

export function record(onStart,onLevel){
  let context,recorder,mic,timer,finished=false,ending=false,abort;
  function release(){
    clearInterval(timer);
    if(recorder){
      recorder.onstop=recorder.ondataavailable=recorder.onerror=null;
      if(recorder.state!=='inactive')try{recorder.stop()}catch{}
    }
    mic?.getTracks().forEach(t=>t.stop());
    context?.close().catch(()=>{});
    context=mic=recorder=null;
  }
  function finish(){
    if(!recorder||finished||ending)return;
    ending=true;
    clearInterval(timer);
    try{recorder.stop();mic.getTracks().forEach(t=>t.stop())}catch(err){abort(err)}
  }
  const result=new Promise((resolve,reject)=>{
    abort=err=>{finished=true;release();reject(err)};
    async function begin(){
      context=new AudioContext();
      context.resume().catch(()=>{});
      const stream=await navigator.mediaDevices.getUserMedia({video:false,audio:{echoCancellation:true,noiseSuppression:true}});
      if(finished){stream.getTracks().forEach(t=>t.stop());return}
      mic=stream;
      const analyser=context.createAnalyser();
      context.createMediaStreamSource(mic).connect(analyser);
      const samples=new Float32Array(analyser.fftSize);
      const chunks=[];
      recorder=new MediaRecorder(mic);
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
      recorder.onerror=abort;
      recorder.onstop=async()=>{
        const blob=new Blob(chunks,{type:recorder.mimeType});
        release();
        try{
          const decoded=await new OfflineAudioContext(1,1,16000).decodeAudioData(await blob.arrayBuffer());
          if(!finished){finished=true;resolve(decoded.getChannelData(0).slice(0,16000*16))}
        }catch(e){abort(e)}
      };
      recorder.start();
      onStart();
      let last=0,count=0;
      const start=performance.now();
      timer=setInterval(()=>{
        const ms=performance.now()-start;
        analyser.getFloatTimeDomainData(samples);
        const rms=Math.sqrt(samples.reduce((a,v)=>a+v*v,0)/samples.length);
        if(rms>.012){count++;last=ms}
        onLevel(Math.min(1,rms*15),15-Math.floor(ms/1000));
        if(ms>=15000||(count>=4?ms-last>1150:ms>6800))finish();
      },60);
    }
    begin().catch(abort);
  });
  return {finish,result,cancel:()=>abort(Error('cancelled'))};
}
