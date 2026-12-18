'use strict';
// Each control operates in whole ticks. Convert to physical units only for display.
const Instruments=(()=>{
  const places=['北','東北','東','東南','南','西南','西','西北'];
  const fmt=x=>Math.round(x*100)/100;
  const wrap=body=>'<svg class="measureArt" viewBox="0 0 340 180" aria-hidden="true" fill="none" stroke="#15375a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
  const text=(x,y,t,size=14,ink='#193857')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+ink+'" text-anchor="middle" stroke="none" font-weight="800">'+t+'</text>';
  const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const point=(a,r)=>[170+r*Math.sin(a*Math.PI/180),90-r*Math.cos(a*Math.PI/180)];
  const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
  const line=(a,b,col='#193857',w=2)=>'<path d="M'+a+'L'+b+'" stroke="'+col+'" stroke-width="'+w+'"/>';
  function draw(q,v){
    const {view,max,scale=1,unit=''}=q,value=fmt(v*scale);
    let label=value+' '+unit,svg='',less='−',more='＋';
    if(view==='clock'||view==='compass'){
      const compass=view==='compass',m=q.base+v*q.minutes,n=compass?8:12;
      svg=circle(170,90,85,'#164574')+circle(170,90,78,'#fffdf3')+
        times(n,i=>{const a=i*360/n,[x,y]=point(a,compass?59:64);
          return text(x,y+5,compass?places[i]:i||12,14)+line(point(a,73),point(a,77))});
      if(compass){
        label='朝'+places[v]+'　·　順時針 '+v*45+'°';less='↶ 45°';more='↷ 45°';
        svg+=line(point(v*45+180,38),[170,90],'#6eb5fd',8)+line([170,90],point(v*45,47),'#ed6751',8);
      }else{
        label=Math.floor(m/60)+'：'+String(m%60).padStart(2,'0');
        less='− '+q.minutes+' 分';more='＋ '+q.minutes+' 分';
        svg+=line([170,90],point(m*.5,32),'#173457',8)+line([170,90],point(m*6,49),'#e56040',4);
      }
      svg+=circle(170,90,5,'#ffcc5f');
    }else if(view==='pie'){
      label='已選 '+v+' / '+max+' 片';
      svg=times(max,i=>'<path d="M170 90L'+point(i*360/max,82)+'A82 82 0 0 1 '+point((i+1)*360/max,82)+'Z" fill="'+(i<v?'#ffc152':'#f9ffff')+'"/>')+
        times(v,i=>circle(...point((i+.5)*360/max,53),5,'#e2757c'));
    }else if(view==='ruler'){
      const start=q.start||0,x=i=>15+i*310/max;
      label='終點 '+value+' '+unit;
      svg='<rect x="5" y="78" width="330" height="56" rx="7" fill="#ffe292"/>'+
        times(max+1,i=>line([x(i),79],[x(i),i%5?92:99])+text(x(i),119,fmt(i*scale),scale<1?11:13))+
        (v>=start?line([x(start),64],[x(v),64],'#009988',11):'')+
        line([x(start),51],[x(start),79])+circle(x(v),64,7,'#ff746d')+text(170,33,'起點 '+fmt(start*scale)+' '+unit);
    }else if(view==='blocks'){
      const cell=(x,y)=>'<path d="M'+x+' '+y+'l18 9v18l-18 9 -18 -9v-18Z" fill="#55aed3"/><path d="M'+x+' '+y+'l18 9 -18 9 -18 -9Z" fill="#c6f5ff"/><path d="M'+x+' '+(y+18)+'v18"/>';
      const cx=170-(q.w-3)*9;
      svg=times(q.w,x=>times(3,y=>'<path d="M'+(cx+(x-y)*18)+' '+(104+(x+y)*9)+'l18 9 -18 9 -18 -9Z" fill="#aed0df"/>'))+
        times(v,z=>times(q.w,x=>times(3,y=>cell(cx+(x-y)*18,86-z*18+(x+y)*9))));
      label=q.w+' × 3 的底面　·　'+v+' 層';
    }else if(view==='ring'){
      svg=circle(170,90,Math.max(1,v*6.8),'#ffdc83')+line([170,90],[170+v*6.8,90],'#d4383e',4)+circle(170,90,3,'#23324a');
      label='半徑 '+v+' 公尺　·　直徑 '+2*v+' 公尺';
    }else if(view==='steps'||view==='flight'){
      const flight=view==='flight',dx=300/max,y=i=>flight?92:152-i*15;
      svg=times(max,i=>'<rect x="'+(20+dx*i)+'" y="'+y(i+1)+'" width="'+dx+'" height="'+(flight?14:161-y(i+1))+'" fill="'+(i<v?'#51dacc':'#d4ecff')+'"/>')+
        circle(20+dx*v,y(v)-14,10,'#ffcd57')+text(170,20,flight?'每分鐘 '+scale+' 公里':'每段 '+scale+' 階');
      label=v+(flight?' 分鐘':' 段')+'　·　'+label;
    }else{
      const coins=view==='coins',big=q.big||1,n=big===1?v:Math.floor(v/big);
      const row=(count,weight,y,color)=>times(count,i=>{
        const x=170+(i-(count-1)/2)*33;
        return (coins?circle(x,y,15,color):'<rect x="'+(x-15)+'" y="'+(y-14)+'" width="30" height="28" rx="7" fill="'+color+'"/>')+text(x,y+4,weight,11);
      });
      svg='<rect x="7" y="14" width="326" height="149" rx="17" fill="#fffefa"/>'+
        text(170,40,coins?'10 個 1 元可換 1 個 10 元':big===1?'每顆 '+scale+' 公斤':'10 個小砝碼可換 1 個大砝碼')+
        row(n,fmt(big*scale),big===1?94:78,'#ffdc79')+row(v%big,scale,124,'#9fe6ff');
    }
    const btn=(d,txt)=>'<button type="button" data-tool="shift-'+(d<0?'m':'p')+Math.abs(d)+'" '+(!q.wrap&&(v+d>max||v+d<(q.start||0))?'disabled':'')+'>'+txt+'</button>';
    return '<div class="instrument">'+wrap(svg)+'<b aria-live="polite">'+label+'</b><div>'+(q.big?btn(-q.big,'− '+q.big*scale):'')+
      btn(-1,q.big?'− '+scale:less)+btn(1,q.big?'＋ '+scale:more)+(q.big?btn(q.big,'＋ '+q.big*scale):'')+'</div></div>';
  }
  function change(q,v,op){
    const delta=Number(op.slice(1))*(op[0]==='m'?-1:1),n=v+delta;
    return q.wrap?(n+q.max+1)%(q.max+1):Math.min(q.max,Math.max(q.start||0,n));
  }
  return {draw,change};
})();
