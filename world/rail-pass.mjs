import {codes,decode,encode,reachable,completed} from './endings.mjs?v=44';

// Each stamp keeps the first set of earlier endings used to discover it.
// A replay bookmark includes its own origins so switching devices is safe.
export function createPass(season='rail'){
  const stamps=season+'Endings',bookmark=season+'Replay',width={rail:4,sky:8,moon:12,garden:16,star:20,bakery:24,clock:28,paper:32,lantern:36,rain:40}[season];
  const valid=code=>typeof code==='string'&&code.length===width&&/^[01]+$/.test(code);
  const accepts=(tickets,origin)=>valid(origin)&&tickets.includes(origin);
  function discovered(log,main,days){
    if(!completed(main,days))return new Set();
    return new Set(codes.filter(key=>valid(log[stamps][key])));
  }
  function stampMain(log,main,days,tickets,origin){
    if(!completed(main,days)||!codes.includes(main)||!accepts(tickets,origin))return false;
    log[stamps][main]??=origin;
    return true;
  }
  function resumePass(log,main,days,tickets){
    const saved=log[bookmark];
    if(!saved||saved[width]!==':')return null;
    const origin=saved.slice(0,width),run=decode(saved.slice(width+1));
    if(!accepts(tickets,origin)||!reachable(run,main,days,discovered(log,main,days)))return null;
    return {origin,run};
  }
  function savePass(log,main,days,tickets,token,origin,run,end=false){
    if(log[bookmark]!==token||!accepts(tickets,origin)||
       !reachable(run,main,days,discovered(log,main,days)))return false;
    if(end){
      if(!completed(main,days)||!codes.includes(run.bits))return false;
      log[stamps][run.bits]??=origin;
      log[bookmark]='';
    }else log[bookmark]=origin+':'+encode(run);
    return true;
  }
  return {discovered,stampMain,resumePass,savePass};
}
export const {discovered,stampMain,resumePass,savePass}=createPass();
