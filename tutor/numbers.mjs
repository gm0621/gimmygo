// The language model is not the calculator. Restrict this to a single
// spoken expression, so a fragment of a longer problem is never evaluated.
function digits(input){
  const d='零一二三四五六七八九';
  return input.normalize('NFKC').replace(/兩/g,'二').replace(/[零一二三四五六七八九十]+/g,s=>{
    if(s==='一'||s==='十')return s==='十'?'10':'1';
    if(/^([一二三四五六七八九]?)十([一二三四五六七八九]?)$/.test(s)){
      const [a,b]=s.split('十');return 10*(a?d.indexOf(a):1)+(b?d.indexOf(b):0);
    }
    return s.length===1?d.indexOf(s):s;
  }).replace(/(\d+)分之(\d+)/g,'$2/$1');
}
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
export function arithmetic(value){
  const q=digits(value.replace(/\s/g,'')).replace(/[？?！!。，,]+$/g,'');
  const pair=q.match(/^(?:那|如果|是|那麼|算算看|請問|那要是|假如|所以|幫我算|換成|我想問){0,5}(\d{1,3})\/(\d{1,3})(加上?|減去?|[+−-])(\d{1,3})\/(\d{1,3})(?:呢|怎麼算|是多少|等於多少|要怎麼算|怎麼做|啊|的話)*$/);
  if(pair){
    const [,na,da,op,nb,db]=pair,a=+na,b=+nb,x=+da,y=+db;
    if(!x||!y)return '分母不能是零。你想把一張紙平均分成幾份呢？';
    const lcm=x*y/gcd(x,y),r=a*(lcm/x),s=b*(lcm/y),minus=/減|−|-/.test(op);
    const n=minus?r-s:r+s,k=gcd(n,lcm);
    const result=k===1?'':lcm===k?'，就是 '+(n/k):'，約分後是 '+n/k+'/'+lcm/k;
    const start=x===y?'每片都一樣大，分母不變。':'先通分。把每個整體都分成 '+lcm+' 等份。';
    return start+r+'/'+lcm+(minus?' − ':' ＋ ')+s+'/'+lcm+' ＝ '+n+'/'+lcm+result+'。';
  }
  const sum=q.match(/^(?:那|如果|是|請問|所以|換成|幫我算){0,4}(\d{1,4})(加上?|減去?|乘以?|除以|[+−×÷*-])(\d{1,4})(?:呢|怎麼算|是多少|等於多少|要怎麼算|怎麼做|啊|的話){0,3}$/);
  if(sum){
    const [,a,op,b]=sum,x=+a,y=+b;
    if(/[+加]/.test(op))return '把兩堆合起來。從 '+x+' 往上數 '+y+'，就是 '+(x+y)+'。';
    if(/[−減-]/.test(op))return '從 '+x+' 往回走 '+y+' 步，會到 '+(x-y)+'。用加法驗算一下。';
    if(/[×乘*]/.test(op))return '每組有 '+x+' 個，有 '+y+' 組。'+x+' × '+y+' ＝ '+(x*y)+'。';
    if(!y)return '零不能當除數。試試分成兩組，看看每組會有多少。';
    return x+' 平分成 '+y+' 組，每組有 '+Math.floor(x/y)+(x%y?' 個，還剩 '+x%y+' 個。':' 個，剛好分完。');
  }
  const split=q.match(/^(?:那|如果|是|有|只有|請問|把|我有)*(\d{1,3})(顆|張|枚|個|支|本|塊)[\p{Script=Han}]{0,4}?(?:要|想|平均|平)*分給(\d{1,2})(?:個)?(?:人|同學|小朋友)(?:呢|，|,|怎麼分|每人幾個|怎麼辦|要怎麼分)*$/u);
  if(split){
    const [,count,unit,people]=split;
    if(!+people)return '要分給至少一個人。你想分給幾位小朋友？';
    return '先不切開，一人輪流拿一'+unit+'。每人能拿到 '+Math.floor(count/people)+' '+unit+'，'+
      (count%people?'還剩 '+count%people+' '+unit+'。':'剛好分完！');
  }
}
// Reject unsupported numeric assertions instead of reading them aloud.
export function checked(text,c,ask){
  if(!text)return '';
  if(c.math&&!/[\u3400-\u9fff]/.test(text))return '';
  if(!c.math)return text;
  const calc=digits(text).replace(/\s+/g,'').replace(/[－−]|減去?/g,'-').replace(/加上?/g,'+').replace(/乘以?/g,'×').replace(/除以/g,'÷');
  const canonical=s=>s.replace(/(\d+)\/(\d+)/g,(_,a,b)=>String(a/b));
  const formula=/(\d+(?:\/\d+|\.\d+)?)([+\-×÷*])(\d+(?:\/\d+|\.\d+)?)(?:=|等於)(\d+(?:\/\d+|\.\d+)?)/g;
  for(const [,a,op,b,z] of calc.matchAll(formula)){
    const x=+canonical(a),y=+canonical(b),v=+canonical(z);
    const result={'+':x+y,'-':x-y,'×':x*y,'*':x*y,'÷':x/y}[op];
    if(!Number.isFinite(result)||!Number.isFinite(v)||Math.abs(result-v)>1e-8)return '';
  }
  for(const [,a,b] of calc.matchAll(/(\d+\/\d+)(?:=|等於)(\d+\/\d+)/g)){
    if(canonical(a)!==canonical(b))return '';
  }
  if(/(?:多幾|差幾|比多少)/.test(c.prompt)&&/^\s*\d+\s*[-−]/.test(c.work)&&!/\d/.test(digits(ask))){
    const [a,b]=c.work.match(/\d+/g);
    for(const [,x,op,y] of calc.matchAll(/(\d+)([+\-])(\d+)=/g)){
      if(op!=='-'||a!==x||b!==y)return '';
    }
  }
  return text;
}
