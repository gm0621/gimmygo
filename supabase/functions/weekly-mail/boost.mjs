import {advanceBoost} from '../../../school/boost.mjs?v=95';

export async function boostRequest(input,{admin,uuid,reply,user}){
  const {action,key,qid,choice}=input;
  const attempt=action==='boost_answer'?input.attempt:undefined;
  if(!uuid(key)||(action!=='boost_open'&&!uuid(qid))||
    (action==='boost_answer'&&(!uuid(attempt)||!Number.isInteger(choice)||choice<0||choice>2)))
    return reply({error:'bad_request'},400);
  for(let retry=0;retry<3;retry++){
    const identity=user?{owner:user}:{};
    const ctx=await admin('boost_context',{key,attempt,opening:action==='boost_open',...identity});
    if(ctx.error)return reply({error:'expired'},410);
    if(ctx.receipt)return reply(ctx.receipt);
    const {change,response,error}=advanceBoost(ctx,{action,qid,choice});
    if(error)return reply({error},error==='changed'?409:400);
    if(change){
      const saved=await admin('boost_save',{key,attempt,...identity,version:ctx.version,rev:ctx.rev,
        ...change,receipt:attempt?response:undefined});
      if(saved.error==='stale')continue;
      if(saved.receipt)return reply(saved.receipt);
      if(saved.error==='slow')return reply({error:'slow'},429);
      if(!saved.ok)return reply({error:'expired'},410);
    }
    return reply(response);
  }
  return reply({error:'retry'},503);
}
