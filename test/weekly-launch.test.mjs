import test from 'node:test';
import assert from 'node:assert/strict';
import {gameCards,weeklyEmail} from '../family/mail.mjs';
import {report,midnight,practiceWeek} from '../family/week.mjs';
import {comparisonSample} from '../family/coach-sample.mjs';
import {advanceBoost} from '../school/boost.mjs';
import {createHandler} from '../supabase/functions/weekly-mail/service.mjs';

const now=Date.parse('2026-12-27T20:00:00+08:00');
const start=midnight(practiceWeek(now)),day=86400000;
const uuid=()=>crypto.randomUUID();
const fixture=slot=>comparisonSample(slot,now-3600000,true);

test('weekly game cards bind each sibling and concept to one opaque link in both formats',()=>{
  const children=['阿綠','小紅'].map(name=>({name,id:uuid(),events:[...fixture(0).events,...fixture(1).events]}));
  const job={now,children,key:uuid()},cards=gameCards(job),gameKeys=cards.map(uuid);
  assert.deepEqual(cards.map(c=>c.child),children.flatMap(c=>[c.id,c.id]));
  assert.deepEqual(new Set(cards.map(c=>c.anchor)),new Set(children.flatMap(c=>[c.events.at(-1).id,
    c.events.findLast(e=>e.subject==='math'&&e.task==='similar').id])));
  const mail=weeklyEmail({...job,gameKeys});
  for(const body of [mail.html,mail.text]){
    const parts=body.split('小紅 的這一週');
    for(const [i,key] of gameKeys.entries()){
      assert.equal(body.split('weekly=mail#'+key).length,2);
      assert.ok(parts[Math.floor(i/2)].includes(key));
      assert.ok(!body.includes(cards[i].child)&&!body.includes(cards[i].anchor));
    }
    assert.doesNotMatch(body,/receipt=|demo=|fr-/);
  }
  assert.throws(()=>weeklyEmail({...job,gameKeys:gameKeys.slice(1)}),/missing_game/);
  assert.throws(()=>weeklyEmail({...job,gameKeys:[...gameKeys,uuid()]}),/unexpected_cards/);
  const partial=weeklyEmail({...job,gameKeys:[null,null,...gameKeys.slice(2)]});
  for(const body of [partial.text,partial.html]){
    const [first,second]=body.split('小紅 的這一週');
    assert.doesNotMatch(first,/weekly=mail/);
    for(const key of gameKeys.slice(2))assert.ok(second.includes('weekly=mail#'+key));
  }
});

for(const [slot,pattern] of [[1,'111'],[0,'11h'],[1,'110']]){
  test('weekly launch to next report, slot '+slot+' answers '+pattern,()=>{
    const ctx=fixture(slot),before=ctx.events.length;
    const prior=report(ctx.events,now).games;
    ctx.now=now+300000;
    ctx.scope.weeklyFrom=start;
    function play(input){
      const {response,change,error}=advanceBoost(ctx,input);
      assert.equal(error,undefined);
      if(change)ctx.state=change.state;
      if(change?.entry)ctx.events.push(change.entry);
      return response;
    }
    const open=()=>play({action:'boost_open'});
    let result;
    for(const mark of '111'+pattern){
      ctx.now+=1000;
      const q=open(),s=ctx.state.session;
      assert.ok(prior[0].next.includes(q.coach.game));
      assert.equal(ctx.events.length,before);
      const task=q.teaching?s.guide.steps[q.index]:s.questions[q.index];
      if(mark==='h')play({action:'boost_hint',qid:q.qid});
      result=play({action:'boost_answer',qid:q.qid,choice:(task.correct+Number(mark==='0'))%task.choices.length});
    }
    assert.equal(ctx.events.length,before+1);
    assert.equal(ctx.events.at(-1).time,start);
    assert.equal(ctx.events.at(-1).answeredAt,ctx.now);
    assert.equal(result.round.report,'2027/1/3（週日）');
    assert.deepEqual(report(ctx.events,ctx.now).games,prior);
    const later=start+6*day,rows=report(ctx.events,later).games;
    assert.equal(rows.length,1);
    assert.equal(rows[0].rounds,1);
    assert.equal(rows[0].games[0].solo,pattern==='111'?3:2);
    assert.equal(rows[0].replay,pattern!=='111');
    const cards=gameCards({now:later,children:[{...ctx,id:uuid()}]});
    if(pattern==='111'){
      assert.match(rows[0].trend,/獨立多答對 2 題/);
      assert.match(rows[0].next,/到期/);
      assert.equal(cards.length,0);
      assert.ok(open().done);
    }else{
      assert.equal(cards[0].anchor,ctx.events.at(-1).id);
      assert.ok(rows[0].next.includes(open().coach.game));
    }
  });
}

test('dashboard requires the authenticated parent on issue and use, ignoring request identity',async()=>{
  const owner=uuid(),key=uuid(),child=uuid(),anchor=uuid(),calls=[];
  const handler=createHandler({env:()=> 'mock',fetcher:async(url,{body})=>{
    if(url.endsWith('/auth/v1/user'))return Response.json({id:owner,email:'sample@example.invalid'});
    const {action,payload}=JSON.parse(body);
    calls.push({action,payload});
    return Response.json(action==='issue_weekly_games'?{gameKeys:[key]}:{error:'expired'});
  }});
  const request=(input,login=false)=>handler(new Request('https://mock.invalid',{method:'POST',
    headers:{'Content-Type':'application/json',...(login?{Authorization:'Bearer mock'}:{})},
    body:JSON.stringify({...input,owner:uuid(),job:uuid()})}));
  const launch={action:'weekly_launch',child,anchor},open={action:'boost_open',dashboard:true,key};
  for(const body of [launch,open])assert.equal((await request(body)).status,401);
  assert.deepEqual(calls,[]);
  assert.deepEqual(await (await request(launch,true)).json(),{key});
  assert.deepEqual(calls[0],{action:'issue_weekly_games',payload:{owner,games:[{child,anchor}]}});
  assert.equal((await request(open,true)).status,410);
  assert.equal(calls[1].payload.owner,owner);
  assert.equal((await request({...open,dashboard:false})).status,410);
  assert.ok(!('owner' in calls[2].payload));
});
