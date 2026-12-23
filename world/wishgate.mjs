import {gateStep,twinKey} from './partners.mjs?v=68';
import {gates} from './gate-stories.mjs?v=68';

export const colors=[['blue','藍','#88d6ff'],['red','紅','#ff999c'],['green','綠','#84ecba'],['yellow','黃','#ffe570']];
export const symbols=[['star','星星','★'],['heart','愛心','♥'],['moon','月亮','☾'],['sun','太陽','☀']];
export const moves=[['up','上',0,-1,'↑'],['right','右',1,0,'→'],['down','下',0,1,'↓'],['left','左',-1,0,'←']];
export const stages=['雙星透鏡','鏡像迷宮','破解護盾','共鳴反擊'];
export const mirror=(cell,size)=>cell+size-1-2*(cell%size);
const rotate=(arr,n)=>arr.slice(n%arr.length).concat(arr.slice(0,n%arr.length));

// The left path and the reflected right path must both be open. Reserve at
// least one connected route, then distribute the obstacles between boards.
function maze(seed,size){
  const start=size*(size-1),end=size-1;
  let at=start;
  const path=[at],walls=[[],[]];
  for(let i=0;i<size-1;i++){
    for(const move of seed>>i&1?[1,-size]:[-size,1]){
      at+=move;path.push(at);
    }
  }
  for(let i=0;i<size*size;i++){
    if(path.includes(i)||size===5&&i===size+2)continue;
    const side=(i+Math.floor(i/size)+walls[0].length+seed)%2;
    walls[side].push(side?mirror(i,size):i);
  }
  // Both worlds contribute at least one blocked square.
  for(const side of [0,1])if(!walls[side].length)walls[side].push(mirror(walls[1-side].pop(),size));
  return {start,end,size,walls};
}
export function moveTo({size,walls},pos,dir){
  if(!Number.isInteger(dir)||!moves[dir]||!Number.isInteger(pos)||pos<0||pos>=size*size)return -1;
  const [,,dx,dy]=moves[dir],x=pos%size+dx,y=Math.floor(pos/size)+dy;
  if(x<0||x>=size||y<0||y>=size)return -1;
  const next=y*size+x;
  return walls[0].includes(next)||walls[1].includes(mirror(next,size))?-1:next;
}
export function nextMove(board,pos){
  const seen=new Set([pos]),queue=[[pos,-1]];
  for(const [from,first] of queue){
    if(from===board.end)return first;
    moves.forEach((_,i)=>{
      const to=moveTo(board,from,i);
      if(to!==-1&&!seen.has(to)){seen.add(to);queue.push([to,first<0?i:first])}
    });
  }
  return -1;
}
function shield(seed,grade){
  const a=3+seed%5,b=2+Math.floor(seed/5)%4;
  let x=a,y=b,op='+',target=a+b,unit='',hint='先選左邊，再數數還差多少。';
  if(grade===2){x=30+a;y=10+b;op='−';target=x-y;hint='右邊的數加上目標，就會是左邊的數。'}
  if(grade===3){op='×';target=x*y;hint='想想九九乘法，哪兩個數相乘會得到目標？'}
  if(grade===4){x=a*b;op='÷';target=a;hint='用目標乘右邊的數，看看能不能得到左邊的數。'}
  if(grade===5){x=10+a;target=x+y;unit='分母都是 12，選兩個分數相加。';hint='分母相同，分母不變。把兩個分子相加看看。'}
  if(grade===6){x=a*b;op='∶';target=a;unit='左邊和右邊的比值要等於目標。';hint='左邊是右邊的幾倍？試著用目標乘右邊。'}
  // Vary the size and position of the correct choices. Reject distractors
  // that would create another solution (e.g. 2 × 6 and 3 × 4 together).
  const left=rotate([[x-1,x,x+1],[x-1,x-2,x],[x+1,x,x+2]][seed%3],Math.floor(seed/3));
  const options=rotate([2,3,-2,-3,1,-1,4,-4],seed).map(d=>y+d)
    .filter(n=>n>0&&n<=y+4&&!left.some(m=>evaluate(op,m,n)===target));
  const right=rotate([y,...options.slice(0,2)],Math.floor(seed/5));
  const show=n=>grade===5?n+'/12':String(n);
  return {left,right,op,target,unit,hint,show};
}
const evaluate=(op,x,y)=>op==='+'?x+y:op==='−'?x-y:op==='×'?x*y:x/y;
export function balanced(q,values){
  if(!Array.isArray(values)||values.length!==2||!q.left.includes(values[0])||!q.right.includes(values[1]))return false;
  const [x,y]=values;
  return evaluate(q.op,x,y)===q.target;
}
const waves=[
  [['Left!','左邊！'],['Right!','右邊！'],['Together!','一起！']],
  [['Light the left star.','點亮左邊的星。'],['Light the right star.','點亮右邊的星。'],['Light both stars.','點亮兩顆星。']],
  [['Only the star on your left needs help.','只有左邊的星需要幫忙。'],['Keep the left star dark and light the other one.','左邊不點亮，點亮另一顆。'],['Neither star should be left in the dark.','兩顆星都不能留在黑暗中。']]
];
export function puzzle(key,grade){
  if(!gates.has(key)||!Number.isInteger(grade)||grade<1||grade>6)return null;
  const [a,b]=gates.get(key).ids,seed=(a-1)*11+b-2,band=Math.floor((grade-1)/2);
  const size=band===2?4:3,tiles=[];
  for(let n=0;n<size*size;n++){
    const i=(n*(seed%2?size+1:size*2-1)+seed)%(size*size);
    tiles.push({color:Math.floor(i/size),symbol:i%size});
  }
  const target=(seed*7+grade+2)%(size*size);
  const beats=rotate(seed%2?[1,0,2]:[0,1,2],Math.floor(seed/3));
  return {key,grade,size,tiles,target,maze:maze(seed,3+band),shield:shield(seed,grade),
    waves:beats.map((answer,i)=>({answer,clue:waves[Math.min(band,i)][answer]}))};
}

export function enterGate(log,key,grade,mode){
  const q=puzzle(key,grade),step=gateStep(log,key);
  if(!q||!['trial','play','replay'].includes(mode))return null;
  if(mode==='play'&&(step<0||step===4||twinKey(log)!==key))return null;
  if(mode==='replay'&&step!==4)return null;
  return {q,mode,selection:log.partner,stage:mode==='play'?step:0};
}
export function solved(q,stage,answer){
  if(stage===0)return answer?.light===3&&answer.tile===q.target;
  if(stage===1){
    if(!Array.isArray(answer))return false;
    let pos=q.maze.start;
    for(const dir of answer){
      pos=moveTo(q.maze,pos,dir);
      if(pos<0)return false;
    }
    return pos===q.maze.end;
  }
  if(stage===2)return balanced(q.shield,answer);
  return stage===3&&Array.isArray(answer)&&answer.length===q.waves.length&&q.waves.every((w,i)=>w.answer===answer[i]);
}
// Rebuild a challenge at save time and advance exactly one checkpoint. Trials,
// replays and stale selections never contribute to progress or inventory.
export function saveGate(log,run,answer){
  if(run?.mode!=='play'||!run.q||log.partner!==run.selection)return false;
  const {key,grade}=run.q,q=puzzle(key,grade);
  if(!q||twinKey(log)!==key||gateStep(log,key)!==run.stage||!solved(q,run.stage,answer))return false;
  ((log.twins??={})[key]??={}).gate={step:run.stage+1};
  return true;
}
