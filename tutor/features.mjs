// Paraformer frontend. 16 kHz waveform -> 25 ms Hamming frames -> 80
// log-Mel energies -> seven stacked frames every 60 ms, with model CMVN.
const mel=f=>1127*Math.log1p(f/700);
const width=(mel(8000)-mel(20))/81;
const filters=Array.from({length:80},(_,i)=>{
  const center=mel(20)+(i+1)*width,weights=[];
  for(let k=1;k<256;k++){
    const w=1-Math.abs(mel(k*16000/512)-center)/width;
    if(w>0)weights.push([k,w]);
  }
  return weights;
});
const table=(n,fn)=>Float64Array.from({length:n},(_,i)=>fn(i));
const win=table(400,i=>.54-.46*Math.cos(2*Math.PI*i/399));
const cos=table(256,i=>Math.cos(i*Math.PI/256)),sin=table(256,i=>-Math.sin(i*Math.PI/256));
const reverse=table(512,i=>parseInt(i.toString(2).padStart(9,'0').split('').reverse().join(''),2));
function spectrum(x,y){
  for(let step=1;step<512;step*=2){
    for(let start=0;start<512;start+=step*2){
      for(let k=0;k<step;k++){
        const i=start+k,j=i+step,t=k*256/step;
        const a=cos[t]*x[j]-sin[t]*y[j],b=cos[t]*y[j]+sin[t]*x[j];
        x[j]=x[i]-a;y[j]=y[i]-b;
        x[i]+=a;y[i]+=b;
      }
    }
  }
  for(let i=0;i<256;i++)x[i]=x[i]*x[i]+y[i]*y[i];
}
export function normalization(weights){
  const tail=new TextDecoder().decode(weights.subarray(-18000));
  const read=key=>{
    const part=tail.split(key)[1]?.match(/-?\d+\.\d+(?:e[+-]?\d+)?(?:,-?\d+(?:\.\d+)?(?:e[+-]?\d+)?){559}/i);
    if(!part)throw Error('normalization');
    return part[0].split(',').map(Number);
  };
  return [read('neg_mean'),read('inv_stddev')];
}
export function features(samples,[shift,scale]){
  if(samples.length<3200||samples.length>16000*17)return;
  const count=Math.floor((samples.length-400)/160)+1;
  const bank=new Float32Array(80*count),x=new Float64Array(512),y=new Float64Array(512);
  let voiced=0;
  for(let f=0;f<count;f++){
    const base=f*160;
    let mean=0,energy=0;
    for(let i=base;i<base+400;i++){mean+=samples[i];energy+=samples[i]**2}
    mean/=400;
    if(energy/400-mean*mean>.000025)voiced++;
    x.fill(0);y.fill(0);
    let prev=samples[base]-mean;
    for(let i=0;i<400;i++){
      const v=samples[base+i]-mean;
      x[reverse[i]]=(v-.97*prev)*win[i]*32768;
      prev=v;
    }
    spectrum(x,y);
    for(let i=0;i<80;i++){
      let power=0;
      for(const [k,w] of filters[i])power+=w*x[k];
      bank[80*f+i]=Math.log(Math.max(1.192e-7,power));
    }
  }
  if(voiced<12)return;
  const out=new Float32Array(Math.ceil(count/6)*560);
  for(let i=0;i<out.length;i++){
    const j=i%560,frame=Math.floor(i/560)*6+Math.floor(j/80)-3;
    const k=Math.min(count-1,Math.max(0,frame))*80+j%80;
    out[i]=(bank[k]+shift[j])*scale[j];
  }
  return out;
}
export function decode({data,dims},vocab,count){
  const n=dims[2];
  let text='';
  for(let frame=0;frame<Math.min(dims[1],count);frame++){
    const base=frame*n;
    let index=0;
    for(let i=1;i<n;i++)if(data[base+i]>data[base+index])index=i;
    const token=vocab[index];
    if(!token||token.startsWith('<'))continue;
    text+=token.endsWith('@@')?token.slice(0,-2):token+(/^[a-z]+$/i.test(token)?' ':'');
  }
  return text.trim().slice(0,140);
}
