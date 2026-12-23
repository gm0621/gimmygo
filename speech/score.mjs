// Stress-free ARPAbet, in the order of Peacockery/hubert-base-phoneme-en/vocab.json.
// Entries after [PAD] are special tokens, never speech sounds.
const alphabet = 'AA AE AH AO AW AY B CH D DH EH ER EY F G HH IH IY JH K L M N NG OW OY P R S SH T TH UH UW V W Y Z ZH'.split(' ');
const blank = 40;

// Each word is also a standalone listening exercise. Tips describe one thing
// to try, without claiming that a particular sound was pronounced incorrectly.
export const words = {
  jump: ['JH AH M P','先發出 j 的聲音，最後合起雙唇，輕輕放開。'],
  water: ['W AO T ER','先收圓嘴唇，第一拍念重一點。'],
  together: ['T AH G EH DH ER','中間那一拍最重，結尾舌尖輕碰牙齒出聲。'],
  much: ['M AH CH','先合上嘴唇，結尾短短送出 ch。'],
  for: ['F AO R','上排牙齒碰下唇送氣，收尾舌尖往後。'],
  see: ['S IY','先發出細細的 s，再把嘴角拉開。'],
  on: ['AA N','張開嘴，收尾舌尖輕碰上排牙齒後方。'],
  sunday: ['S AH N D EY','先念 sun，再念 day，前面重一點。'],
  hat: ['HH AE T','輕輕呼氣，嘴巴張開，最後收住 t。'],
  turn: ['T ER N','開頭是短短的 t，舌頭往後再收尾。'],
  left: ['L EH F T','用舌尖起頭，最後輕輕連上 f 和 t。'],
  welcome: ['W EH L K AH M','第一拍重一點，最後合起嘴唇。'],
  our: ['AW ER','從張嘴滑到收圓，再加一點 r 的聲音。'],
  eleven: ['IH L EH V AH N','分成三拍，第二拍念重一點。'],
  if: ['IH F','母音短短的，尾音從下唇送氣。'],
  rains: ['R EY N Z','先念 rain，最後讓喉嚨輕輕震動。'],
  go: ['G OW','舌頭後方起音，尾音收圓嘴唇。'],
  umbrella: ['AH M B R EH L AH','念三拍，中間的 brel 最重。'],
  walk: ['W AO K','嘴唇收圓再張開，最後收住 k。'],
  will: ['W IH L','起頭雙唇收圓，最後舌尖輕輕碰上方。'],
  wait: ['W EY T','先收圓嘴唇，接著念長母音，收住 t。'],
  three: ['TH R IY', '舌尖輕碰上下牙齒中間送氣，再把嘴角拉開念 ee。'],
  thank: ['TH AE NG K', '舌尖輕碰牙齒送氣，張開嘴，最後輕輕收住 k。'],
  cats: ['K AE T S', '嘴巴張開念短母音，結尾讓 t 接著 s。'],
  cakes: ['K EY K S', '中間的母音像字母 A，最後輕輕送出 s。'],
  we: ['W IY', '先把嘴唇收圓，再拉開念長長的 ee。'],
  raining: ['R EY N IH NG', '第一拍念 rain，最後讓氣從鼻子送出。'],
  this: ['DH IH S', '舌尖輕碰上下牙齒中間，收尾送出 s。'],
  bag: ['B AE G', '雙唇合起來再放開，把中間的母音念飽滿。'],
  is: ['IH Z', '母音短短的，結尾輕輕震動，念出 z。'],
  yours: ['Y AO R Z', '從 you 滑到 r，最後留一點 z 的聲音。'],
  because: ['B IH K AH Z', '重音在後半段，第一拍輕輕帶過。'],
  has: ['HH AE Z', '開頭輕輕呼氣，最後讓喉嚨震動，發出 z。'],
  a: ['AH', '單獨念像字母 A，放進句子時常常輕讀。'],
  red: ['R EH D', '先把舌頭稍微往後收，尾音用舌尖輕輕收住。'],
  star: ['S T AA R', '把 s 和 t 連起來，尾音往後收。'],
  inside: ['IH N S AY D', '分成 in 和 side 兩拍，第二拍念重一點。'],
  can: ['K AE N', '先送氣，最後讓舌尖輕輕碰到上排牙齒後方。'],
  bring: ['B R IH NG', '開頭 b 接 r，結尾讓氣從鼻子出來。'],
  boxes: ['B AA K S IH Z', '念完 box 後，多念一拍，結尾像 is。'],
  before: ['B IH F AO R', '第一拍輕，第二拍上排牙齒輕碰下唇，送出 f。'],
  science: ['S AY AH N S', '前半像 sigh，再接上輕輕的後半拍。'],
  there: ['DH EH R', '舌尖先輕碰上下牙齒之間，結尾往後收。'],
  are: ['AA R', '從張口的母音慢慢滑到 r。'],
  blue: ['B L UW', '把 b 和 l 連在一起，嘴唇收圓念完。'],
  area: ['EH R IY AH', '分成三拍，第一拍重，後面兩拍輕。'],
  yellow: ['Y EH L OW', '分成兩拍，第一拍重，結尾收圓嘴唇。'],
  one: ['W AH N', '先收圓嘴唇，結尾用鼻音。'],
  usually: ['Y UW ZH AH L IY', '開頭像 you，接著把中間幾個音輕輕連起來。'],
  but: ['B AH T', '一拍念完，最後用舌尖輕輕收住。'],
  am: ['AE M', '嘴巴先張開，再合起雙唇，發出 m。'],
  reading: ['R IY D IH NG', '先拉長第一拍的 ee，再輕念第二拍。'],
  book: ['B UH K', '雙唇稍微收圓，母音短短的，最後收住 k。'],
  now: ['N AW', '尾音從張嘴滑到收圓，就像 how 的結尾。'],
  your: ['Y AO R', '輕輕滑過開頭的 y，最後舌頭稍往後收。'],
  pass: ['P AE S', '先送出 p 的氣，再輕輕拖長 s。'],
  side: ['S AY D', '中間像 I，舌尖輕輕收住 d。'],
  door: ['D AO R', '先輕碰上排牙齒後方，再收圓嘴唇。'],
  show: ['SH OW', '開頭像請人安靜的噓聲，嘴巴慢慢收圓。'],
  want: ['W AA N T', '嘴唇從圓到開，尾音輕輕收住。'],
  join: ['JH OY N', '中間的音像 boy 的結尾，最後用鼻音收住。'],
  club: ['K L AH B', '開頭 k 和 l 一起念，最後合起雙唇。'],
  draw: ['D R AO', '開頭 d 和 r 連起來，母音稍微拉長。'],
  comics: ['K AA M IH K S', '第一拍重，最後別忘了輕輕念出 s。'],
  hi: ['HH AY', '開頭輕輕呼氣，再把嘴巴張開。'],
  "i'm": ['AY M', '先念 I，最後合起雙唇，發出輕輕的 m。'],
  alex: ['AE L AH K S', '分成 Al 和 ex 兩拍，第一拍重一點。'],
  in: ['IH N', '短短的 i 之後，舌尖輕碰上排牙齒後方。'],
  class: ['K L AE S', '把 k 和 l 連起來，結尾輕輕送出 s。'],
  two: ['T UW', '先送氣，再把嘴唇收圓，把母音拉長。'],
  nice: ['N AY S', '把中間的音念得像 I，最後送出輕輕的 s。'],
  to: ['T UW', '舌尖先抵住上排牙齒後方，再輕輕放開。'],
  meet: ['M IY T', '雙唇先合起來，接著微笑，拉長 ee 的音。'],
  you: ['Y UW', '開頭輕輕滑過去，最後收圓嘴唇。'],
  what: ['W AH T', '嘴唇先收圓，再張開，結尾輕輕收住。'],
  time: ['T AY M', '中間像 I，最後雙唇合起來發 m。'],
  does: ['D AH Z', '只有一拍，結尾輕輕發出會震動的 z。'],
  music: ['M Y UW Z IH K', '分成兩拍，第一拍重一點，中間的 s 念 z。'],
  start: ['S T AA R T', '開頭的 s 和 t 連起來，中間不要加一拍。'],
  it: ['IH T', '母音短短的，舌尖輕輕收住尾音。'],
  starts: ['S T AA R T S', '先念 start，再輕輕接上 s。'],
  at: ['AE T', '嘴巴稍微張開，結尾用舌尖輕輕收住。'],
  ten: ['T EH N', '先念短短的 e，再讓舌尖貼住上排牙齒後方。'],
  excuse: ['IH K S K Y UW Z', '前面輕、後面重，最後發出輕輕的 z。'],
  me: ['M IY', '雙唇先合起來，再像微笑一樣把母音拉長。'],
  "where's": ['W EH R Z', '先念 where，再輕輕接上 z 的音。'],
  the: ['DH AH', '舌尖輕碰上下牙齒之間，輕輕出聲。'],
  library: ['L AY B R EH R IY', '把第一拍 li 念重一點，再慢慢接上後半段。'],
  "it's": ['IH T S', '先念 it，再輕輕接上 s，只念一拍。'],
  next: ['N EH K S T', '慢慢念，聽聽看最後的 k、s、t 怎麼連在一起。'],
  art: ['AA R T', '嘴巴張開，舌頭往後收，再輕輕收尾。'],
  room: ['R UW M', '嘴唇收圓，再合起雙唇，發出 m 的音。'],
  do: ['D UW', '舌尖先碰上排牙齒後方，接著收圓嘴唇。'],
  play: ['P L EY', '開頭的 p 和 l 連起來，不要多加一拍。'],
  basketball: ['B AE S K AH T B AO L', '分成三拍，先念 basket，再接上 ball。'],
  after: ['AE F T ER', '第一拍重一點，讓上排牙齒輕碰下唇，送出 f。'],
  school: ['S K UW L', '開頭 s 和 k 接在一起，整個字只有一拍。'],
  yes: ['Y EH S', '中間的音短短的，最後輕輕送出 s。'],
  i: ['AY', '張開嘴巴再慢慢收回，一拍念完。'],
  how: ['HH AW', '開頭輕輕呼氣，嘴巴從張開變成收圓。'],
  about: ['AH B AW T', '第一拍輕輕帶過，第二拍重一點。'],
  sorry: ['S AA R IY', '分成兩拍，第一拍重，第二拍輕。'],
  could: ['K UH D', '只有一拍，字母 l 不發音。'],
  say: ['S EY', '先輕輕送出 s，再接上像字母 A 的音。'],
  that: ['DH AE T', '舌尖先輕碰上下牙齒之間，再張開嘴巴。'],
  again: ['AH G EH N', '第一拍輕、第二拍重，最後用鼻音收尾。'],
  did: ['D IH D', '中間的 i 短短的，整個字只有一拍。'],
  thirty: ['TH ER T IY', '舌尖放在上下牙齒之間輕輕送氣，第一拍念重。'],
  "i'd": ['AY D', '先念 I，最後讓舌尖碰到上排牙齒後方。'],
  love: ['L AH V', '結尾讓上排牙齒輕碰下唇，輕輕發出 v。'],
  "let's": ['L EH T S', '先念 let，再輕輕送出 s，兩個音連起來。'],
  four: ['F AO R', '讓上排牙齒輕碰下唇送出 f，再收圓嘴唇。'],
  like: ['L AY K', '中間像 I，最後用舌頭後方輕輕收住 k。'],
  apples: ['AE P AH L Z', '先念 apple，最後輕輕加上 z 的音。'],
  bananas: ['B AH N AE N AH Z', '分成三拍，中間那一拍最重，最後加上 z。'],
  oranges: ['AO R AH N JH IH Z', '先念 orange，再加上一拍，結尾像 is。']
};

// Decode CTC peaks, retaining alternatives to soften uncertain boundaries.
export function decode(logits, classes) {
  const phones = [];
  let last = blank;
  for (let t = 0; t < logits.length; t += classes) {
    const row = logits.subarray(t, t + classes);
    const best = row.indexOf(Math.max(...row));
    if (best < alphabet.length) {
      let total = 0;
      const probs = row.map(v => Math.exp(v - row[best]));
      for (const p of probs) total += p;
      const phone = { sound: alphabet[best], probs: probs.map(v => v / total) };
      if (best !== last) phones.push(phone);
      else if (phone.probs[best] > phones.at(-1).probs[best]) phones[phones.length - 1] = phone;
    }
    last = best;
  }
  return phones;
}

const near = ['IH IY AH','AE EH','AA AO','UW UH','T D','K G','B P','S Z','F V','CH JH'].map(x=>x.split(' '));
export function distance({sound:target,word}, phone) {
  if (target === phone.sound) return 0;
  // Common weak forms in connected speech: "to", "do", "at", "the".
  if (['to','do'].includes(word) && target==='UW' && phone.sound==='AH') return 0;
  if (word==='at' && target==='AE' && phone.sound==='AH') return 0;
  if (word==='the' && target==='AH' && phone.sound==='IY') return 0;
  const alternative = phone.probs?.[alphabet.indexOf(target)] || 0;
  if (alternative > .23) return .22;
  if (near.some(g=>g.includes(target) && g.includes(phone.sound))) return .4;
  return alternative > .08 ? .6 : 1;
}

// Global weighted edit alignment keeps repeated words separate. Trace back
// to the original word of each phone, including omissions and extra speech.
export function grade(tokens, phones) {
  const entries = tokens.map(t=>words[t.toLowerCase()]);
  // Connected speech can reduce "for" and pronounce "our" like "are".
  // Compare whole-word pronunciations, without relaxing the matching threshold.
  let best=align(tokens,phones,entries);
  for(const [i,token] of tokens.entries()){
    const alternate={for:'F ER',our:'AA R'}[token.toLowerCase()];
    if(!alternate)continue;
    const variant=entries.slice();
    variant[i]=[alternate,entries[i][1]];
    const candidate=align(tokens,phones,variant);
    if((candidate.score||0)>(best.score||0)){
      best=candidate;
      entries[i]=variant[i];
    }
  }
  return best;
}

function align(tokens,phones,entries){
  const expected = entries.flatMap(([sounds], index) =>
    sounds.split(' ').map(sound => ({sound, index, word:tokens[index].toLowerCase()})));
  const m = expected.length, n = phones.length;
  if (!m || n < Math.max(3, m * .32) || n > 2.2 * m) return {retry:'speech'};
  const dp = Array.from({length:m+1},()=>new Float64Array(n+1));
  const path = Array.from({length:m+1},()=>new Uint8Array(n+1));
  for (let j=1; j<=n; j++) { dp[0][j]=j; path[0][j]=2; }
  for (let i=1; i<=m; i++) {
    dp[i][0]=i;
    path[i][0]=1;
    for (let j=1; j<=n; j++) {
      const match = dp[i-1][j-1]+distance(expected[i-1],phones[j-1]);
      const omit = dp[i-1][j]+1, add = dp[i][j-1]+1;
      const cost = dp[i][j] = Math.min(match,omit,add);
      path[i][j]=cost===match ? 0 : cost===omit ? 1 : 2;
    }
  }
  const score = Math.round(100*(1-dp[m][n]/Math.max(n,m)));
  if (score < 34) return {retry:'speech'};
  const cost = tokens.map(()=>0);
  const boundaries = [];
  for (let i=m,j=n; i || j;) {
    const step = path[i][j];
    const at = expected[Math.max(0,i-1)].index;
    if (step === 1) { cost[at]++; i--; }
    else if (step === 2) {
      // Extra phones before a replaced word can sit at a boundary. Resolve
      // their ownership after we know which neighbour was actually matched.
      if(i>0 && i<m && expected[i].index!==at) boundaries.push(at);
      else cost[at]++;
      j--;
    }
    else { cost[at] += distance(expected[--i],phones[--j]); }
  }
  for(const left of boundaries)cost[cost[left]>cost[left+1]?left:left+1]++;
  const detail = entries.map(([sounds,tip],i) => {
    const ratio = Math.min(1,cost[i]/sounds.split(' ').length);
    return { clear:ratio<.3, ratio, tip };
  });
  return {score,detail};
}

// Reject silence and brief clicks before normalizing. Keep context on both
// sides of speech, but avoid running the network on seconds of trailing quiet.
export function prepare(samples) {
  const windowSize=320;
  let peak=0, sum=0;
  const levels=[];
  for (let i=0; i<samples.length; i++) {
    sum+=samples[i]**2;
    if ((i+1)%windowSize===0) {
      const rms=Math.sqrt(sum/windowSize);
      levels.push(rms);
      peak=Math.max(peak,rms);
      sum=0;
    }
  }
  const voiced=levels.map(x=>x>=Math.max(.003,peak*.04));
  if (voiced.filter(Boolean).length<10) return null;
  const speech=samples.subarray(Math.max(0,voiced.indexOf(true)-3)*windowSize,(voiced.lastIndexOf(true)+4)*windowSize);
  // Use consistent quiet margins around the first and last consonants.
  const x=new Float32Array(speech.length+8000);
  x.set(speech,4000);
  const mean=x.reduce((a,v)=>a+v,0)/x.length;
  const std=Math.sqrt(x.reduce((a,v)=>a+(v-mean)**2,0)/x.length+1e-7);
  return x.map(v=>(v-mean)/std);
}
