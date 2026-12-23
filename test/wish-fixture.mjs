import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {guardians,realmOf} from '../world/guardians.mjs';

const code=['state','art','letters','post'].map(n=>readFileSync(new URL('../world/'+n+'.js',import.meta.url),'utf8')).join('\n');
const {Post,Island,WorldArt}=runInNewContext(code+';({Post,Island,WorldArt})');
const plain=v=>JSON.parse(JSON.stringify(v));
const islands=Object.fromEntries(Array.from({length:10},(_,i)=>[i+1,true]));
const friends=Object.fromEntries(guardians.slice(1).map(g=>[g.id,{step:3}]));
const duets={},keepers={};
for(const key of Object.keys(Island.vaults)){
  const id=realmOf(key);
  if(keepers[id])continue;
  duets[key]={step:2,islands,encore:true,vault:{step:4}};
  keepers[id]=key;
}

function legacy(keys=['1-2'],override={}){
  const twins={},outings={};
  for(const key of keys){
    const visits={};
    for(let i=1;i<=8;i++){
      visits[i]=true;
      for(const n of key.split('-'))outings['isle-g'+n+'-'+i]='g'+n;
    }
    twins[key]={islands:visits,gate:{step:4}};
  }
  return {friends,duets,keepers,twins,outings,partner:'g1+g2:1',suit:'vault-1-2',pennant:'1-2',semester:'42',auras:{1:'1-2'},...override};
}

export {Post,Island,WorldArt,plain,legacy,keepers};
