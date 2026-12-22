import {codes,decode,encode,reachable,completed} from './endings.mjs?v=44';

// One stamp per season-two story. The value remembers which first-season
// ticket was in the reader's pocket the first time it was found.
export function discovered(log,main,days){
  const found=new Set(codes.filter(key=>codes.includes(log.railEndings[key])));
  if(!completed(main,days))return new Set();
  return found;
}
export function stampMain(log,main,days,tickets,origin){
  if(!completed(main,days)||!codes.includes(main)||!codes.includes(origin)||!tickets.includes(origin))return false;
  log.railEndings[main]??=origin;
  return true;
}
export function resumePass(log,main,days,tickets){
  const saved=log.railReplay;
  if(!saved||saved[4]!==':')return null;
  const origin=saved.slice(0,4),run=decode(saved.slice(5));
  if(!tickets.includes(origin)||!reachable(run,main,days,discovered(log,main,days)))return null;
  return {origin,run};
}
export function savePass(log,main,days,tickets,token,origin,run,end=false){
  if(log.railReplay!==token||!tickets.includes(origin)||!codes.includes(origin)||
     !reachable(run,main,days,discovered(log,main,days)))return false;
  if(end){
    if(!completed(main,days)||!codes.includes(run.bits))return false;
    log.railEndings[run.bits]??=origin;
    log.railReplay='';
  }else log.railReplay=origin+':'+encode(run);
  return true;
}
