import test from 'node:test';
import assert from 'node:assert/strict';
import {report,period} from '../family/week.mjs';
import {weeklyEmail,mailCards,stepCards,gameCards} from '../family/mail.mjs';
import {gameWeek} from '../family/sample-week.mjs';
import {comparisonSample} from '../family/coach-sample.mjs';
import {advanceBoost} from '../school/boost.mjs';
import {reviewEntry,reviewQuestion} from '../school/retention.mjs';
import {summarize} from '../school/exam-history.mjs';

const day=86400000,now=Date.parse('2026-12-27T20:00:00+08:00');
const uuid=()=>crypto.randomUUID();
const sample=await gameWeek(now+day);
const fixture=(slot=0,personal=true,at=now-3600000)=>comparisonSample(slot,at,personal);
const weekly=(ctx,cutoff=now)=>report(ctx.events,cutoff).games;

test('weekly gameplay is per subject, independent of stars and hints, and matches the real continuation',()=>{
  const events=[...sample.events,...sample.events].reverse();
  const all=report(events,now).games;
  assert.equal(all.length,2);
  const [english,math]=all;
  assert.deepEqual(report(events,now,'','math').games,[math]);
  assert.deepEqual(report(events,now,'','english').games,[english]);
  assert.deepEqual(english.games.map(g=>[g.name,g.solo,g.rounds]),[['小小郵差',4,2],['名牌偵探',2,2]]);
  assert.deepEqual(math.games.map(g=>[g.name,g.solo,g.rounds]),[['果凍切切樂',3,2],['星星巧克力',5,2]]);
  assert.match(english.trend,/2\/3 → 1\/3，獨立少答對 1 題/);
  assert.match(math.trend,/1\/3 → 3\/3，獨立多答對 2 題/);
  assert.equal(math.leader,'星星巧克力');
  assert.match(math.next,/12\/30.*到期複習/);
  assert.ok(!math.replay&&english.replay);
  const q=advanceBoost(fixture(1),{action:'boost_open'}).response;
  assert.equal(english.leader,q.coach.game);
  assert.ok(english.next.includes(q.coach.foundation));
  assert.match(english.next,/先玩「小小郵差」.*先示範/);
  assert.doesNotMatch(JSON.stringify(all),/practice|guideRetries|prompt|topic|fr-|answeredAt|firstPlay/);
});

test('this week and rolling selection have separate windows, including Sunday night rollover',()=>{
  const ctx=fixture(),{from}=period(now);
  for(const event of ctx.events.slice(0,-1)){
    event.time-=7*day;
    if(event.answeredAt)event.answeredAt-=7*day;
  }
  const one=weekly(ctx)[0];
  assert.equal(one.rounds,1);
  assert.equal(one.leader,null);
  assert.match(one.trend,/上週最後一回到本週首回/);
  assert.match(one.next,/近 30 天.*星星巧克力.*用過提示/);
  assert.equal(report(ctx.events,now,'2026-12-14').games[0].rounds,3);
  const latest=ctx.events.at(-1);
  latest.practice.coach.firstPlay=latest.answeredAt;
  assert.match(weekly(ctx)[0].next,/先換成「果凍切切樂」/);
  latest.answeredAt=now+60000;
  latest.time=from+7*day;
  assert.deepEqual(weekly(ctx),[]);
  assert.deepEqual(report(ctx.events,now+day,'2026-12-21').games,[]);
  assert.equal(weekly(ctx,now+day)[0].rounds,1);
});

test('no winner for incomplete, tied, invalid or sparse observations and no raw answer leakage',()=>{
  const ctx=fixture(1,false);
  assert.equal(weekly(ctx)[0].reason,'tied');
  const old=ctx.events.at(-4).practice;
  old.coach.gameTitle='PRIVATE';old.coach.label='PRIVATE';
  old.right=2;old.hints=1;delete old.hinted;
  old.mistakes=[{prompt:'PRIVATE',selected:'PRIVATE',reason:'PRIVATE',answer:'PRIVATE'}];
  const incomplete=weekly(ctx)[0];
  assert.equal(incomplete.leader,null);
  assert.equal(incomplete.reason,'missing');
  assert.doesNotMatch(incomplete.next,/近 30 天/);
  const mail=weeklyEmail({children:[{name:'A',events:ctx.events}],now,key:uuid()});
  for(const part of [mail.html,mail.text])assert.doesNotMatch(part,/PRIVATE|gameTitle|NaN|undefined|fr-/);
  old.coach.topic='b4.m96';
  assert.equal(weekly(ctx)[0].reason,'sparse');
  ctx.events.at(-3).practice.guideRetries=[-1];
  assert.equal(weekly(ctx)[0].rounds,2);
  ctx.events.at(-2).practice.coach.game=55;
  assert.match(weekly(ctx)[0].trend,/還沒有可比較/);
  ctx.events.pop();
  assert.deepEqual(weekly(ctx),[]);
});

test('a subsequent failed spaced check cancels the game pass and points back to the notebook',()=>{
  const ctx=fixture(0,false,now-4*day);
  const note=summarize(ctx.events).notebook[0];
  assert.match(weekly(ctx)[0].next,/已到期/);
  ctx.events.push(reviewEntry(note,reviewQuestion(note,[]),note.item.selected,uuid(),now-100));
  const t=weekly(ctx)[0];
  assert.equal(t.rounds,4);
  assert.match(t.next,/錯題本/);
  assert.doesNotMatch(t.next,/已獨立過關/);
});

test('HTML, text and web agree, isolate siblings and never put the fictional game link in production',()=>{
  const empty={id:uuid(),name:'另一位',events:[]};
  const job={now,key:uuid(),children:[{...sample,id:uuid()},empty]};
  const real=weeklyEmail({...job,cardKeys:mailCards(job).map(uuid),stepKeys:stepCards(job).map(uuid)});
  const demo=weeklyEmail({now,children:[sample],demo:true,test:true});
  for(const body of [real.html,real.text]){
    const [a,b]=body.split('另一位 的這一週');
    for(const item of weekly(sample)){
      for(const line of [item.comparison,item.next,item.trend])assert.ok(a.includes(line),line);
    }
    assert.match(a,/4 款遊戲 · 8 回挑戰 · 2 個觀念/);
    assert.doesNotMatch(b,/小小郵差|星星巧克力|個人化遊戲/);
    assert.doesNotMatch(body,/fr-|demo=|receipt=|gamePreview/);
    assert.ok(body.includes('#stop='+job.key));
  }
  for(const body of [demo.html,demo.text]){
    assert.match(body,/試玩小橘子下週的英文遊戲/);
    assert.match(body,/receipt=weekly/);
    assert.doesNotMatch(body,/#stop=|fr-/);
  }
});

test('long reports preserve every feedback and practice link while keeping game plans readable',()=>{
  for(const n of [4,8]){
    const children=Array.from({length:n},(_,i)=>({...sample,id:uuid(),name:'小橘子'+i}));
    const input={children,now,key:uuid()};
    const cardKeys=mailCards(input).map(uuid),stepKeys=stepCards(input).map(uuid);
    const gameKeys=gameCards(input).map(uuid);
    const mail=weeklyEmail({...input,cardKeys,stepKeys,gameKeys});
    assert.equal(gameKeys.length,n);
    for(const key of gameKeys)assert.equal(mail.html.split('weekly=mail#'+key).length,2);
    assert.ok(Buffer.byteLength(mail.html)<100000);
    assert.equal(mail.html.split('個人化遊戲 · 本週成果').length,n+1);
    for(const key of cardKeys)assert.equal(mail.html.split('#'+key+'.').length,4);
    for(const key of stepKeys)assert.equal(mail.html.split('#'+key).length,2);
  }
});
