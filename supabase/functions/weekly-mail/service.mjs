import {validRetries} from '../../../school/guidance.mjs?v=40';
import {boostRequest} from './boost.mjs';
import {sendResults} from './results.mjs';
import {sendReminders,reviewRequest} from './reminders.mjs';
import {similarPool} from '../../../school/similar.mjs?v=34';
import {handleStep} from './steps.mjs';
import {codeEmail,mailCards,stepCards,gameCards,weeklyEmail} from '../../../family/mail.mjs';
import {previewFor} from './preview.mjs';
import {exercises} from './exercises.mjs';

const uuid=value=>typeof value==='string'&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(value);
const mailbox=value=>typeof value==='string'&&/^[^@\s<>,;:"\\()]+@[\w.-]+\.[a-z]{2,}$/i.test(value);
const allowed=['status','request','verify','test','stop','set_reminders','set_results','set_practice_results','set_step_results'];

export function createHandler({env,fetcher=fetch,sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))}){
  const project=env('SUPABASE_URL');
  const secret=env('SUPABASE_SERVICE_ROLE_KEY')||JSON.parse(env('SUPABASE_SECRET_KEYS')||'{}').default;
  const apikey=env('SUPABASE_ANON_KEY')||JSON.parse(env('SUPABASE_PUBLISHABLE_KEYS')||'{}').default;
  const sender=env('WEEKLY_FROM')?.trim(),key=env('RESEND_API_KEY')?.trim();
  const ready=mailbox(sender)&&!!key;
  async function admin(action,payload){
    const headers={apikey:secret,'Content-Type':'application/json'};
    if(!secret.startsWith('sb_secret_'))headers.Authorization='Bearer '+secret;
    const response=await fetcher(project+'/rest/v1/rpc/gimmy_mail_admin',{
      method:'POST',headers,body:JSON.stringify({action,payload}),signal:AbortSignal.timeout(10000)
    });
    if(!response.ok)throw Error('database');
    return response.json();
  }
  async function owner(request){
    const Authorization=request.headers.get('Authorization');
    if(!Authorization?.startsWith('Bearer '))return null;
    const response=await fetcher(project+'/auth/v1/user',{
      headers:{apikey,Authorization},signal:AbortSignal.timeout(8000)
    });
    if(!response.ok)return null;
    const user=await response.json();
    return uuid(user.id)&&user.email&&!user.is_anonymous?user.id:null;
  }
  async function deliver(address,mail,id){
    if(!mailbox(address))return 'failed';
    try{
      const r=await fetcher('https://api.resend.com/emails',{
        method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json','Idempotency-Key':id},
        body:JSON.stringify({from:'GimmyGo 吉米果 <'+sender+'>',to:[address],...mail}),
        signal:AbortSignal.timeout(8000)
      });
      if(r.ok&&(await r.json()).id)return 'accepted';
      return r.status>=500||[408,429].includes(r.status)?'retry':'failed';
    }catch{return 'retry'}
  }
  async function dispatch(ticket,limit){
    let accepted=false;
    for(let i=0;i<limit;i++){
      if(i)await sleep(650);
      const job=await admin('take',{ticket});
      if(job.empty)break;
      if(job.skip)continue;
      let result='retry';
      try{
        const cards=mailCards(job),steps=stepCards(job);
        const {keys,stepKeys=[]}=cards.length||steps.length?await admin('issue_cards',{job:job.id,cards,steps}):{keys:[]};
        if(!Array.isArray(stepKeys)||stepKeys.length!==steps.length||!stepKeys.every(uuid)||
           new Set([...keys,...stepKeys]).size!==keys.length+stepKeys.length)throw Error('incomplete_steps');
        if(!Array.isArray(keys)||keys.length!==cards.length||!keys.every(uuid)||new Set(keys).size!==keys.length)
          throw Error('incomplete_cards');
        const games=gameCards(job);
        const {gameKeys}=games.length?await admin('issue_weekly_games',{job:job.id,games}):{gameKeys:[]};
        if(!Array.isArray(gameKeys)||gameKeys.length!==games.length||!gameKeys.every(k=>k===null||uuid(k)))
          throw Error('incomplete_games');
        const issued=[...keys,...stepKeys,...gameKeys.filter(Boolean)];
        if(new Set(issued).size!==issued.length)throw Error('duplicate_game');
        result=await deliver(job.address,weeklyEmail({...job,cardKeys:keys,stepKeys,gameKeys}),'weekly/'+job.id);
      }
      catch{/* Do not log a family's records, address or unsubscribe link. */}
      await admin('settle',{id:job.id,result});
      if(result==='accepted')accepted=true;
    }
    return accepted;
  }
  return async request=>{
    const origin=request.headers.get('Origin');
    const headers={'Cache-Control':'no-store','Vary':'Origin',
      'Access-Control-Allow-Headers':'authorization, content-type, apikey, x-client-info',
      'Access-Control-Allow-Methods':'POST, OPTIONS'};
    const reply=(data,status=200)=>Response.json(data,{headers,status});
    if(origin){
      if(origin!=='https://gm0621.github.io'&&!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin))
        return reply({error:'origin'},403);
      headers['Access-Control-Allow-Origin']=origin;
    }
    if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
    if(request.method!=='POST')return reply({error:'method'},405);
    const invalid=()=>reply({error:'bad_request'},400);
    if(!request.headers.get('Content-Type')?.startsWith('application/json')||Number(request.headers.get('Content-Length'))>1024)return invalid();
    const input=await request.json().catch(()=>null);
    const action=input?.action;
    try{
      if(action==='step_open'||action==='step_submit')return await handleStep(input,{admin,reply,uuid,owner,request});
      if(action==='weekly_launch'){
        const {child,anchor}=input;
        if(!uuid(child)||!uuid(anchor))return invalid();
        const user=await owner(request);
        if(!user)return reply({error:'login'},401);
        const result=await admin('issue_weekly_games',{owner:user,games:[{child,anchor}]});
        return uuid(result.gameKeys?.[0])?reply({key:result.gameKeys[0]}):reply({error:'expired'},410);
      }
      if(['boost_open','boost_hint','boost_answer'].includes(action)){
        const user=input.dashboard===true?await owner(request):undefined;
        if(input.dashboard===true&&!user)return reply({error:'login'},401);
        return await boostRequest(input,{admin,uuid,reply,user});
      }
      if(action==='review_open'||action==='review_answer')return await reviewRequest(input,{admin,uuid,reply});
      if(action==='pause_reminders'||action==='pause_results'||action==='pause_practice_results'||action==='pause_step_results'){
        if(!uuid(input.key))return invalid();
        await admin(action,{key:input.key});
        return reply({ok:true});
      }
      if(action==='dispatch_reminders'||action==='dispatch_results'){
        if(!uuid(input.ticket))return invalid();
        if(!ready)return reply({error:'unavailable'},503);
        const worker=action==='dispatch_results'?sendResults:sendReminders;
        await worker(input.ticket,{admin,deliver,sleep,uuid});
        return reply({ok:true});
      }
      if(['practice','miss','similar'].includes(action)){
        const {key,exercise,attempt,choices,hints,parent,index,round}=input;
        const size=action==='practice'?2:action==='miss'?1:3;
        if(![key,exercise,attempt].every(uuid)||!Array.isArray(choices)||choices.length!==size||
          !choices.every(i=>Number.isInteger(i)&&i>=0&&i<3)||!Array.isArray(hints)||
          hints.length!==size||!hints.every(h=>typeof h==='boolean'))return invalid();
        const payload={key,exercise,attempt,choices,hints};
        if(action==='similar'){
          if(!uuid(parent)||![0,1].includes(index)||!Number.isInteger(round)||round<0||round>9999)return invalid();
          if(input.guideRetries!==undefined){
            if(!validRetries(input.guideRetries)||round<2)return invalid();
            payload.guideRetries=input.guideRetries;
          }
          Object.assign(payload,{parent,index,round});
        }
        const result=await admin(({practice:'finish_quiz',miss:'record_miss',similar:'finish_set'})[action],payload);
        if(result.error==='slow')return reply({error:'slow'},429);
        if(result.error==='changed')return reply({error:'changed'},409);
        if(result.error==='invalid')return invalid();
        if(!result.saved)return reply({error:'expired'},410);
        return reply({saved:true,sample:result.sample===true});
      }
      // These actions accept opaque capabilities and never return family data.
      if(action==='feedback'){
        if(!uuid(input.key)||!['mastered','support','retry'].includes(input.level))return invalid();
        const r=await admin('save_and_preview',{key:input.key,level:input.level});
        if(!r.saved)return reply({error:'expired'},410);
        const receipt={saved:true,sample:r.sample===true};
        try{
          if(r.context)receipt.preview=previewFor(r.context,input.level,receipt.sample);
          if(receipt.preview){
            const questions=exercises(r.context,receipt.preview);
            const pools=questions.map(q=>similarPool(r.context.unit,q));
            const form={questions,pools,mode:receipt.preview.mode,correct:questions.map(q=>q.correct),sizes:questions.map(q=>q.choices.length)};
            const quiz=await admin('prepare_quiz',{key:input.key,form});
            if(uuid(quiz.id))receipt.preview.quiz={id:quiz.id,questions,pools};
          }
        }catch{/* A preview failure must not turn a confirmed save into an error. */}
        return reply(receipt);
      }
      if(action==='unsubscribe'){
        if(!uuid(input.key))return invalid();
        await admin('unsubscribe',{key:input.key});
        return reply({ok:true});
      }
      if(action==='dispatch'){
        if(!uuid(input.ticket))return invalid();
        if(!ready)return reply({error:'unavailable'},503);
        await dispatch(input.ticket,8);
        return reply({ok:true});
      }
      if(!allowed.includes(action))return invalid();
      const id=await owner(request);
      if(!id)return reply({error:'login'},401);
      if(!ready&&['request','test'].includes(action))return reply({error:'unavailable'});
      const payload={owner:id};
      if(action==='set_reminders'||action==='set_results'||action==='set_practice_results'||action==='set_step_results'){
        if(typeof input.enabled!=='boolean')return invalid();
        if(input.enabled&&!ready)return reply({error:'unavailable'});
        payload.enabled=input.enabled;
      }
      if(action==='verify'){
        if(typeof input.code!=='string'||!/^\d{6}$/.test(input.code))return reply({error:'incorrect'});
        payload.code=input.code;
      }
      const r=await admin(action,payload);
      if(r.error)return reply({error:r.error});
      if(action==='request'){
        const result=await deliver(r.address,codeEmail(r.code),'confirm/'+r.request);
        return reply(result==='accepted'?{pending:true}:{error:'provider'});
      }
      if(action==='test')return reply(await dispatch(r.ticket,1)?{accepted:true}:{error:'provider'});
      return reply({active:r.active,pending:r.pending,latest:r.latest,acceptedAt:r.acceptedAt,reminders:r.reminders===true,results:r.results===true,practiceResults:r.practiceResults===true,stepResults:r.stepResults===true,ready});
    }catch{return reply({error:'unavailable'},503)}
  };
}
