// Mini-tools use the clue supplied by the child, without access to any
// assessment answer or score. All working values are confined to this prompt.
const labels=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
const split=line=>line.match(/[A-Za-z]+(?:['’][a-z]+)?|\d+(?:\.\d+)?|[\u3400-\u9fff]/g)||[line];
const parts=text=>{
  const items=split(text);
  return items.length===1?[...items[0]]:items;
};
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const shuffle=values=>{
  const a=[...values];
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  if(a.length>1&&a.every((x,i)=>x===values[i]))a.push(a.shift());
  return a;
};
function el(parent,tag,text,cls=''){
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  if(text!=null)node.textContent=text;
  parent.append(node);return node;
}
function tap(parent,label,fn){
  const b=el(parent,'button',label);b.type='button';b.onclick=()=>fn(b);return b;
}
const note=hz=>window.dispatchEvent(new CustomEvent('gimmy-note',{detail:{hz,beat:200}}));
export function guardSkill(host,g,clue,returnTo){
  let extra=false;
  const raw=split(clue),text=parts(clue);
  const numbers=raw.map(s=>/^\d+$/.test(s)?+s:labels.indexOf(s.toLowerCase())).filter(x=>x>=0);
  const anchor=numbers[0]??text.length;
  const area=el(host,'div',null,'keeperTool');
  function paint(){
    area.replaceChildren();
    const title=el(area,'div',null,'keeperToolTitle');
    el(title,'b',g.skill);
    if(g.level>=3)tap(title,extra?'回一般模式':'★ 進階模式',()=>{extra=!extra;paint()});
    const task=el(area,'div',null,'keeperTask');
    const field=el(area,'div',null,'keeperField');
    const keys=el(area,'div',null,'keeperKeys');
    const answer=el(area,'output','');answer.setAttribute('aria-live','polite');
    const value=el(area,'div',null,'keeperKeys');
    const back=el(area,'div',null,'mateTools');
    let result=clue;
    tap(value,'重來',paint);
    if(returnTo&&(returnTo.relay||g.level>=2))tap(value,returnTo.relay||'把線索傳回'+returnTo.name+' ›',()=>{
      back.replaceChildren();returnTo.play(back,result);
      back.scrollIntoView({block:'nearest'});
    }).className='keeperReturn';
    const report=(s,word)=>{answer.textContent=s;if(word!=null)result=String(word)};
    const success=(s,word)=>{report('✓ '+s,word);note(880)};
    const show=s=>field.textContent=s;
    const prompt=s=>task.textContent=s;
    function sequence(list,complete){
      let pos=0;
      const buttons=shuffle(list).map(x=>tap(keys,x,b=>{
        if(x!==list[pos])return report('差一點，看看第 '+(pos+1)+' 格。');
        b.disabled=true;pos++;note(390+pos*32);
        show(list.slice(0,pos).concat(Array(list.length-pos).fill('＿')).join(' '));
        if(pos===list.length)success(complete,list.join(' '));else report('已找回 '+pos+' / '+list.length);
      }));
      show(buttons.map(()=>'＿').join(' '));
    }
    switch(g.id){
      case 1:{
        const list=text.slice(0,extra?12:7);
        prompt(extra?'憑記憶點泡泡，重組剛才的字。':'依照原來的順序點泡泡，拼回「'+list.join(' ')+'」。');
        if(extra)tap(value,'再看一次',()=>prompt('再看一次「'+list.join(' ')+'」。'));
        sequence(list,'拼好了！再完整念一遍。');
        keys.classList.add('popWords');break;
      }
      case 2:{
        const total=clamp(anchor,1,extra?60:24);
        prompt('把 '+total+' 滴蜜分組。每罐要裝幾滴？');
        show('⬢ '.repeat(total));
        for(let n=2;n<=(extra?10:5);n++)tap(keys,n+' 滴',()=>{
          const groups=Math.floor(total/n),left=total%n;
          show(Array(groups).fill('['+'⬢'.repeat(n)+']').concat('⬡'.repeat(left)).join(' '));
          report(groups+' 罐，剩 '+left+' 滴',total+' ÷ '+n);
        });
        break;
      }
      case 3:{
        const pool=[...new Set([...text,'moon','owl','rock','star','night','sky'])].slice(0,extra?8:5);
        const target=pool[Math.floor(Math.random()*Math.min(pool.length,text.length))];
        prompt('記住月光卡，再翻面找出相同的字。');show(target);
        tap(keys,'翻面找字',()=>{
          keys.replaceChildren();show('☾　？');
          for(const x of shuffle(pool))tap(keys,x,b=>{
            if(x!==target){b.disabled=true;report('再看看其他字卡。');return}
            keys.replaceChildren();show(target);success('找到了！',target);
          });
        });
        break;
      }
      case 4:{
        let n=clamp(anchor,0,100);
        prompt('讓小鹿往前或往後跳，看看位置怎麼改變。');
        const draw=()=>show(Array.from({length:5},(_,i)=>Math.max(0,n-2)+i).map(x=>x===n?'【'+x+'】':x).join(' ─ '));
        draw();
        for(const k of extra?[-10,-5,-1,1,5,10]:[-2,-1,1,2])tap(keys,k>0?'＋'+k:'−'+(-k),()=>{
          if(n+k<0||n+k>100)return report('這條小徑是 0 到 100，換個方向試試。');
          report(n+(k>0?' ＋ ':' − ')+Math.abs(k)+' ＝ '+(n+k),n+k);n+=k;draw();
        });
        break;
      }
      case 5:{
        const size=extra?4:3,base=clamp(anchor,0,12),items=Array.from({length:size},(_,i)=>(base+i)%13);
        prompt('找出相同的數量。先點數字，再點相符的英文。');
        let pick=null,count=0;
        show('❄ '.repeat(size));
        for(const n of items)tap(keys,n,b=>{
          pick?.b.setAttribute('aria-pressed','false');pick={n,b};b.setAttribute('aria-pressed','true');
        });
        for(const n of shuffle(items))tap(keys,labels[n],b=>{
          if(!pick)return report('先點一個數字。');
          if(n!==pick.n)return report('數量不同，換一塊冰看看。');
          pick.b.disabled=b.disabled=true;pick=null;
          show(n+' = '+labels[n]);
          if(++count===size)success('冰塊全部配對了！',labels[n]);else report('配對成功 '+count+' / '+size,labels[n]);
        });
        break;
      }
      case 6:{
        const list=text.slice(0,extra?12:7),hidden=new Set();
        prompt('點一下把字藏進雲裡，試著念完，再點一次核對。');
        const draw=()=>show(list.map((word,i)=>hidden.has(i)?'☁':word).join(' '));
        const tiles=list.map((word,i)=>tap(keys,word,b=>{
          if(hidden.has(i)){hidden.delete(i);b.textContent=word;report('找回「'+word+'」！',word)}
          else{hidden.add(i);b.textContent='☁';report('藏了 '+hidden.size+' 個，再讀一次。')}
          draw();
        }));
        if(extra)for(let i=0;i<tiles.length;i+=2){hidden.add(i);tiles[i].textContent='☁'}
        draw();break;
      }
      case 7:{
        const limit=extra?20:10,start=anchor%limit;
        let n=start;
        prompt('已放進 '+start+' 顆火種，再加幾顆能湊成 '+limit+'？');
        const draw=()=>show('● '.repeat(start)+'◆ '.repeat(n-start)+'○ '.repeat(limit-n));
        draw();
        for(const d of [-1,1])tap(keys,d===1?'放入一顆':'拿回一顆',()=>{
          n=clamp(n+d,start,limit);draw();
          const sum=start+' ＋ '+(n-start)+' ＝ '+n;
          if(n===limit)success('湊好了！'+sum,sum);else report(sum,sum);
        });
        break;
      }
      case 8:{
        const list=text.slice(0,extra?6:4),tones=[523,659,784,880],beats=list.map((s,i)=>(s.codePointAt(0)+i)%4);
        let pos=0,playing=false,turn=0;
        prompt('看詞語和音符，照順序敲回來。也可以重播。');
        show(list.join(' · '));
        const choices=tones.map((hz,i)=>tap(keys,['Do','Mi','Sol','La'][i],()=>{
          if(playing||!turn)return report('先播放節奏，等我敲完。');
          note(hz);
          if(beats[pos]!==i){pos=0;return report('從第一拍再來一次。')}
          if(++pos===beats.length){success('合奏完成！',list.join(' '));pos=0}
          else report('第 '+pos+' 拍正確。');
        }));
        tap(value,'♫ 播放節奏',b=>{
          b.disabled=playing=true;turn++;pos=0;
          let i=0;
          const tick=()=>{
            if(!area.isConnected||!b.isConnected)return;
            choices.forEach(c=>c.setAttribute('aria-pressed','false'));
            if(i===beats.length){show('換你敲！');playing=b.disabled=false;return}
            const n=beats[i];choices[n].setAttribute('aria-pressed','true');
            show(list[i++]+' · '+choices[n].textContent);note(tones[n]);setTimeout(tick,740);
          };
          tick();
        });break;
      }
      case 9:{
        const clock=clue.match(/(\d{1,2})[:：](\d{2})/);
        let minutes=clock?(+clock[1]*60+(+clock[2]))%720:anchor%12*60;
        prompt('調整時針和分針，試試跨過整點。');
        const draw=()=>{
          const label=(Math.floor(minutes/60)||12)+':'+String(minutes%60).padStart(2,'0');
          field.innerHTML=`<svg aria-hidden="true" viewBox="0 0 80 80"><circle cx="40" cy="40" r="36" fill="#fff" stroke="#72459d" stroke-width="4"/>
            ${Array.from({length:12},(_,i)=>`<path d="M40 6v5" stroke="#8569b4" stroke-width="2" transform="rotate(${i*30} 40 40)"/>`).join('')}
            <path d="M40 40V19" stroke="#27548c" stroke-width="5" transform="rotate(${minutes/2} 40 40)"/>
            <path d="M40 40V11" stroke="#d65c43" stroke-width="3" transform="rotate(${minutes*6} 40 40)"/></svg>`;
          report(label,label);
        };
        for(const d of extra?[-60,-15,-5,-1,1,5,15,60]:[-15,-5,5,15])tap(keys,(d>0?'+':'')+d+' 分',()=>{
          minutes=(minutes+d+720)%720;draw();
        });draw();break;
      }
      case 10:{
        const a=clamp(anchor,0,999),b=clamp(numbers[1]??a+(extra?11:2),0,999);
        prompt('比一比，兩片荷葉中間要放哪個符號？');
        show(a+'　？　'+b);
        for(const symbol of ['＞','＝','＜'])tap(keys,symbol,()=>{
          if((a>b?'＞':a<b?'＜':'＝')!==symbol)return report('開口朝向比較大的數，或兩邊一樣大嗎？');
          show(a+' '+symbol+' '+b);success('大小判斷正確！',a+' '+symbol+' '+b);
        });break;
      }
      case 11:{
        const list=[...new Set(numbers.length>=3?numbers:raw.join('').toUpperCase().match(/[A-Z]/g)||[])];
        if(list.length<3)list.splice(0,list.length,anchor,anchor+3,anchor+1);
        const stars=list.slice(0,extra?6:4).sort((a,b)=>a<b?-1:a>b?1:0);
        if(extra)stars.reverse();
        prompt(typeof stars[0]==='number'?(extra?'由大到小排星星。':'由小到大排星星。'):(extra?'依 Z 到 A 排序。':'依 A 到 Z 排序。'));
        sequence(stars,'星座完成了！');break;
      }
    }
  }
  paint();
}
