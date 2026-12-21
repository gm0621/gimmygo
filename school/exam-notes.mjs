// Concrete steps supplement each question's teaching tip. Keep arithmetic
// and its printed form together. If wording changes, never show a mismatched sum.
function worked(q){
  const k=Number(q.skill.slice(1)),id=Number(q.id.split('-').at(-1));
  const old=id<2,second=id%2===1;
  const [a,b,c,d]=q.prompt.match(/\d+(?:\.\d+)?/g)?.map(Number)||[];
  const answer=q.answers[0],number=Number(answer);
  const eq=(line,value)=>Number.isFinite(number)&&Math.abs(number-value)<1e-6?line+' ＝ '+answer+'。':'';
  const sum=(x,y)=>eq(`${x} ＋ ${y}`,x+y);
  const sub=(x,y)=>eq(`${x} − ${y}`,x-y);
  const mult=(x,y)=>eq(`${x} × ${y}`,x*y);
  const div=(x,y)=>eq(`${x} ÷ ${y}`,x/y);
  const factor=(x,y,z)=>eq(`${x} × ${y} × ${z}`,x*y*z);
  const many=(x,y,z)=>eq(`${x} × ${y} ＋ ${z}`,x*y+z);
  const share=(x,y,z)=>eq(`${x} × ${y} ÷ ${z}`,x*y/z);
  const less=(x,y,z)=>eq(`${x} × ${y} − ${z}`,x*y-z);
  switch(k){
    case 10:case 28:return `數到最後一個指定圖案，一共是 ${answer} 個。`;
    case 11:{
      const lengths=q.prompt.split('\n').slice(1).map(v=>v.split('━').length-1);
      return `甲有 ${lengths[0]} 格，乙有 ${lengths[1]} 格。`;
    }
    case 12:return `從指定的方向數到第 ${answer} 個，就會遇到它。`;
    case 13:return old||second?sub(a,b):sum(a,b);
    case 14:case 47:case 119:{
      const rule={
        球:'球面沒有平平的底，能往各個方向滾。',皮球:'整個表面是彎曲的，可以往不同方向滾。',
        球體:'球體從任何方向看到的輪廓都是圓。',圓形:'圓形是畫在紙上的平面圖形。',
        方盒:'方盒的每個面都是平的。',正方體:'正方體由六個相同的正方形圍成。',
        圓柱罐:'直立時有平底，橫放時可以滾。',圓柱:'兩個大小相同的圓形底面互相平行。',
        圓錐:'從圓形底面往上收成一個尖頂。',三角柱:'兩個三角形底面，再加上三個側面。',
        四角錐:'四邊形底面的四條邊各接一個三角形。'
      };
      return rule[answer]||'';
    }
    case 18:return q.prompt.includes('長針指 6')?`長針走半圈，短針已過 ${a}，所以是 ${a} 點半。`:`短針指向 ${answer} 的位置，長針正好指向 12。`;
    case 15:return old?sum(c,1):second?sub(a,1):sum(b,1);
    case 16:case 20:return sum(a,b);
    case 17:case 22:return sub(a,b);
    case 19:return old?many(a,b,c):second?`${a} 個裡有 ${answer} 個完整的十，剩下 ${a%10} 個。`:many(a,b,c);
    case 21:case 42:{
      const sides=answer.includes('圓')?0:answer.includes('三角')?3:answer.includes('五邊')?5:4;
      return `${answer}有 ${sides} 條直邊、${sides} 個角。`;
    }
    case 23:return !old&&second?sub(a,b):sum(a,b);
    case 24:return !old&&second?`${a} ＝ ${answer} × 10 ＋ ${a%10}。`:many(a,10,b);
    case 25:return old?many(a,10,b*5):second?sub(a,b):many(a,10,b);
    case 26:case 31:case 41:case 61:case 110:return second?sub(a,b):sum(a,b);
    case 27:return old?sum(b,second?2:1):second?sub(b,1):sum(b,2);
    case 30:case 51:return old?eq(`${a} × 100 ＋ ${b} × 10 ＋ ${c}`,100*a+10*b+c):second?`${a} 的十位是 ${answer}，表示 ${number*10}。`:many(a,100,b);
    case 32:return !old&&second?sum(a,b):sub(b,a);
    case 33:return !old&&second?sum(a,b):sub(a,b);
    case 34:case 39:return `甲是 ${a} ${k===34?'格':'杯'}，乙是 ${b} ${k===34?'格':'杯'}。${a===b?'兩邊相同。':(a>b?'甲':'乙')+'比'+(a>b?'乙':'甲')+'多 '+Math.abs(a-b)+'。'}`;
    case 35:return second?eq(`${a} − ${b} ＋ ${c}`,a-b+c):eq(`${a} ＋ ${b} − ${c}`,a+b-c);
    case 36:case 38:case 44:case 63:case 81:case 94:case 123:return mult(a,b);
    case 99:return !old&&second?div(a,b):mult(a,b);
    case 37:return `長針指 ${c??b}，代表 ${c??b} × 5 ＝ ${(c??b)*5} 分鐘。`;
    case 40:return old?many(a,100,b*(second?10:1)):second?mult(Math.floor(a/100),100):many(a,100,b*10);
    case 43:return old||second?`過了 12 月，就換成下一年的 ${answer} 月。`:many(a,12,b);
    case 45:return second?less(a,b,c):many(a,b,c);
    case 46:return !old&&second?div(a-b,100):many(a,100,b);
    case 48:case 70:case 83:case 125:case 143:return div(a,b);
    case 49:return `把 1 平分成 ${a} 份，每一份是 1/${a}。`;
    case 50:return q.prompt.includes('平衡')?'兩邊一樣高，表示一樣重。':`${q.prompt.includes('左低')?'左':'右'}邊下沉，另一邊翹起來，所以${q.prompt.includes('輕')?'比較輕':'比較重'}的是${answer}。`;
    case 60:return old?many(a,1000,b*(second?100:10)):second?eq(`${a} × 1000 ＋ ${b} × 100 ＋ ${c}`,a*1000+b*100+c):mult(Math.floor(a/1000),1000);
    case 64:return q.prompt.includes('時鐘')?`兩針間隔 ${a} 個大格。直角剛好是 3 個大格。`:`長方形和正方形的角都是直角，半個直角比它小，兩個合起來比它大。`;
    case 62:return !old&&second?div(a-b,10):many(a,10,b);
    case 65:return old?mult(a,b):second?less(b,c,d):mult(b,c);
    case 66:return `${a} ÷ ${b} ＝ ${Math.floor(a/b)} 餘 ${a%b}，能裝滿 ${Math.floor(a/b)} 盒，剩 ${a%b} 顆。`;
    case 67:case 72:case 84:return !old&&second?eq(`（${a} ＋ ${b}）÷ 1000`,(a+b)/1000):many(a,1000,b);
    case 68:return !old&&second?`沒塗的有 ${a} − ${b} ＝ ${a-b} 份，占 ${answer}。`:`取出 ${a} 等份中的 ${b} 份，就是 ${answer}。`;
    case 69:return `分子算 ${a} ${second?'−':'＋'} ${c}，分母保留 ${b}，得到 ${answer}。`;
    case 71:return b>a?sum(d??c,b-a):sub(c,a-b);
    case 73:return old?div(b,a):second?sum(a,b/10):div(c,b);
    case 74:return second?div(a,2):mult(a,2);
    case 75:case 90:return share(a,b,c);
    case 76:return eq(`${c-a} × 60 ＋ ${d} − ${b}`,(c-a)*60+d-b);
    case 77:return !old&&second?sub(a,b):`找到題目指定的那一欄，讀出的數量就是 ${answer}。`;
    case 78:return !old&&second?eq(`${a} ÷ ${b} ＋ ${c}`,a/b+c):eq(`${a} ÷ ${b} − ${c}`,a/b-c);
    case 80:return old?mult(a,10000):second?div(a,10000):many(a,10000,b);
    case 82:case 131:return old?`整圈 360 度，取題目指定的部分後是 ${answer} 度。`:div(360,b??a);
    case 85:return `最大的角是 ${a} 度，${a===90?'剛好是一個直角':a<90?'小於直角':'大於直角'}。`;
    case 86:return old?sum(a,b/(second?10:100)):second?div(b,100):sum(a,b/100);
    case 87:return second?eq(`（${a} ＋ ${b}）× ${c}`,(a+b)*c):eq(`${a} ＋ ${b} × ${c}`,a+b*c);
    case 88:return !old&&second?`分子是 ${a} × ${c} ＋ ${b}，所以是 ${answer}。`:`${a} ÷ ${b} ＝ ${Math.floor(a/b)} 餘 ${a%b}。`;
    case 89:return old?mult(a,b):second?div(b,a):eq(`（${b} − ${c}）× ${a}`,(b-c)*a);
    case 91:return ({'梯形':'只有一組對邊平行，另一組延長就會相交。','正方形':'四邊等長，四個角也都是直角。','平行四邊形':'兩組對邊都平行，角不一定要是直角。','長方形':'四個角都是直角，本題的長和寬不同。'})[answer];
    case 92:return `要看的是 ${Math.floor(a/(q.prompt.includes('千')?100:10))%10}，取概數後是 ${answer}。`;
    case 93:return old?many(a,c,b):second?eq(`（${a} − ${b}）÷ ${c}`,(a-b)/c):many(a,c,b);
    case 95:return second?mult(a,b):eq(`（${a} ＋ ${b}）× 2`,(a+b)*2);
    case 96:return `${a}/${b} ＝ ${answer}，分子、分母放大的倍數一樣。`;
    case 97:case 120:return q.prompt.includes('正方體')?factor(a,a,a):factor(a,b,c);
    case 98:return `從 ${a}:${b} ${q.prompt.includes('往前')?'往前':'往後'}數 ${c} 分鐘，是 ${answer}。`;
    case 100:return `分母維持 ${old?c:b}，分子算 ${a} ${!old&&second?'−':'×'} ${old?b:c}，得 ${answer}。`;
    case 101:return !old&&second?eq(`（${a} − ${b}）÷ ${c}`,(a-b)/c):less(a,b,c);
    case 111:return `${a} ÷ ${answer} ＝ ${a/number}，${b} ÷ ${answer} ＝ ${b/number}，兩邊都能整除。`;
    case 112:return `${answer} ＝ ${a} × ${number/a} ＝ ${b} × ${number/b}，這是第一個相同的正倍數。`;
    case 113:return !old&&!second?mult(a,c/b):`分子分母同除以 ${a/parseInt(answer)}，得到 ${answer}。`;
    case 114:return old?mult(second?4:3,180):second?eq(`${a} ÷ 180 ＋ 2`,a/180+2):eq(`（${a} − 2）× 180`,(a-2)*180);
    case 115:return old?`通分後是 ${second?'6/12 ＋ 3/12':'4/12 ＋ 3/12'} ＝ ${answer}。`:`通分後是 2/${d} ${second?'−':'＋'} 1/${d} ＝ ${answer}。`;
    case 116:return ['三邊不同長，找不到能對摺重合的線。','只有通過頂點或底邊中點的那條中線可以重合。','有兩條。菱形沿對角線，長方形沿對邊中點的連線對摺。','三個頂點各連向對邊中點，得到三條。','兩條對角線加上兩條對邊中點的連線，共四條。'][parseInt(answer)];
    case 117:return old&&second?eq('（136 − 36 ＋ 1）× 25',2525):eq(`（${a} ${second?'−':'＋'} ${c}）× ${b}`,(second?a-c:a+c)*b);
    case 118:return second?mult(a,b):share(a,b,2);
    case 121:return q.prompt.includes('平分')?`${a}/${b} ÷ ${c} ＝ ${a}/${b*c} ＝ ${answer}。`:`${a}/${b} × ${c} ＝ ${answer}。`;
    case 122:return !old&&second?div(b,a):factor(a,b,c);
    case 124:return `兩段分別變化 ${Math.abs(b-a)} 人、${Math.abs(c-b)} 人，比較這兩個數。`;
    case 126:return factor(a,a,!old&&second?5:6);
    case 127:return `${!old&&second?a-b:b} ÷ ${a} × 100% ＝ ${answer}。`;
    case 128:return old?`${a} × ${b} ＝ ${a*b} 分鐘，也就是 ${answer}。`:second?eq(`（${b} × 60 ＋ ${c}）÷ ${a}`,(b*60+c)/a):mult(a,b);
    case 129:return old?mult(a,100):second?div(a,100):mult(a,10000);
    case 130:return !old&&second?div(a,b):mult(a,b);
    case 132:return div(a,c);
    case 133:return old?'長方體上下面各有 4 個角，兩面之間還有 4 條連接的邊。':second?mult(a,b):eq(`（${a} ＋ ${b} ＋ ${c}）× 4`,(a+b+c)*4);
    case 140:return second?`${answer} 同時是 ${a} 的 ${number/a} 倍、${b} 的 ${number/b} 倍。`:`${a} 和 ${b} 分別除以 ${answer}，得到 ${a/number} 和 ${b/number}。`;
    case 141:return `${a}/${b} ÷ ${c}/${d} ＝ ${a}/${b} × ${d}/${c} ＝ ${answer}。`;
    case 144:return !old&&second?share(c,a,b):share(c,b,a);
    case 145:return q.prompt.includes('半徑')?factor(a,2,3.14):mult(a,3.14);
    case 146:return second?eq(`${a} × ${a} × 3.14 ÷ 2`,a*a*3.14/2):factor(a,a,3.14);
    case 147:return !old&&second?mult(a,b):div(b,a);
    case 148:return !old&&second?share(c,100,b):share(b,c,100);
    case 149:return old?(second?'（1.5 ＋ 0.5）× 4 ＝ 8。':'1.5 ＋ 0.5 × 4 ＝ 3.5。'):second?sub(a,.25*2):sum(a,.5*3);
    case 150:return old?eq(`（${a} ＋ ${c}）÷ 3`,(a+c)/3):eq(`（${a*b} ＋ ${c*d}）÷ ${b+d}`,(a*b+c*d)/(b+d));
    case 151:return !second?mult(a,b):old?many(a,2,b):eq(`${a} × 2 ＋ ${b} × ${c}`,a*2+b*c);
    case 152:return mult(a,(100+(second?-b:b))/100);
    case 153:return eq(`（${a} ${second?'＋':'−'} ${b}）÷ 2`,(second?a+b:a-b)/2);
    case 154:return share(a,!old&&second?100-b:b,100);
    case 155:return `連續除以 ${b}，${a} ＝ ${Array(number).fill(b).join(' × ')} × ${a/(b**number)}。`;
    case 156:return second?eq(`${a} × ${a} × 3.14 ÷ 4`,a*a*3.14/4):eq(`2 × ${a} × 3.14 ÷ 4`,2*a*3.14/4);
    case 157:{
      const rabbits=(b-2*a)/2;
      return `兔子有（${b} − ${a} × 2）÷ 2 ＝ ${rabbits} 隻。`+(!old&&second?`雞有 ${a} − ${rabbits} ＝ ${answer} 隻。`:'');
    }
    case 158:return !old&&second?div(a,b):eq(`${a} ÷ ${b} ＋ 1`,a/b+1);
    case 159:return !old&&second?eq(`${a} × 3 − ${b} × 2`,3*a-2*b):eq(`（${a} ＋ ${b} ＋ ${c}）÷ 3`,(a+b+c)/3);
    case 160:return old?factor(a,a,3.14):eq(`${a/2} × ${a/2} × 3.14 × ${second?2:1}`,a*a*3.14*(second?2:1)/4);
    case 161:return !old&&second?eq(`（180 − ${a}）÷ 2`,(180-a)/2):eq(`180 − ${a} − ${b}`,180-a-b);
    case 162:return !old&&second?sub(a,b):`兩邊變化一樣多，所以仍相差 ${answer}。`;
    default:return '';
  }
}

export function explain(q){
  const detail=q.work||(q.keyword?`聽到「${q.keyword}」，對應「${q.answers[0]}」。`:/^m\d+$/.test(q.skill)?worked(q):'');
  return detail?`${q.tip} ${detail}`:q.tip;
}
