import test from 'node:test';
import assert from 'node:assert/strict';
import {completedGame,completedGameJob,gameJob,playCoach,sampleGameResult} from '../family/coach-sample.mjs';
import {collectPractice,practiceEmail} from '../family/practice-report.mjs';
import {advanceBoost} from '../school/boost.mjs';
import {sendResults} from '../supabase/functions/weekly-mail/results.mjs';

const now=Date.parse('2026-12-30T18:10:00+08:00');
const uuid=()=>crypto.randomUUID();

test('games show actual independent checks, not stars, and schedule only the unassisted result',()=>{
  const job=completedGameJob(now);
  const {summary}=collectPractice({...job,events:[...job.events,...job.events].reverse()});
  const [math,en]=summary.topics;
  assert.equal(summary.rounds,2);
  assert.equal(math.status,'mastered');
  assert.deepEqual(summary.next.titles,[math.title]);
  assert.ok(!math.scope);
  assert.equal(en.status,'practice');
  assert.equal(en.play,'名牌偵探');
  assert.deepEqual(en.dates,[]);
  assert.equal(en.scope.refs.length,1);
  const games=summary.topics.flatMap(t=>t.sets[0].outcome.games);
  assert.deepEqual(games.map(g=>[g.name,g.before,g.after,g.hints,g.count]),
    [['果凍切切樂',2,3,0,1],['小小郵差',2,2,1,1]]);
  const mail=sampleGameResult(now);
  assert.match(mail.subject,/互動小遊戲成果/);
  for(const body of [mail.html,mail.text]){
    for(const value of ['果凍切切樂、小小郵差','小橘子完成了 2 回','5 / 6','數出塗色的小格','找出題目問的人',
      '上回 2/3 → 遊戲後 3/3','上回 2/3 → 遊戲後 2/3','有 1 題用過提示','Ben 和 Lily','在家問一句',
      '下回玩「名牌偵探」','尚未排定複習','2027/1/2（週六） 00:00 起','receipt=games','slot=1'])
      assert.ok(body.includes(value),value);
    assert.doesNotMatch(body,/slot=0|fr-|#practice=|guideRetries|practiceSince|NaN|undefined/);
  }
  assert.equal(mail.html.split('href=').length,2);
  // A recommendation to play a game is not a completed game.
  assert.doesNotMatch(practiceEmail(collectPractice(gameJob(now)).summary,{sample:true}).subject,/互動小遊戲/);
});

function playRound(ctx,marks){
  const step=input=>{
    ctx.now++;
    const {change,response,error}=advanceBoost(ctx,input);
    assert.ok(!error,error);
    if(change){
      ctx.state=change.state;
      if(change.entry)ctx.events.push(change.entry);
    }
    return response;
  };
  const count=ctx.events.length;
  for(const [i,mark] of [...('111'+marks)].entries()){
    const q=step({action:'boost_open'}),s=ctx.state.session;
    const task=q.teaching?s.guide.steps[q.index]:s.questions[q.index];
    if(mark==='h')step({action:'boost_hint',qid:q.qid});
    step({action:'boost_answer',qid:q.qid,choice:(task.correct+Number(mark==='0'))%task.choices.length});
    assert.equal(ctx.events.length,count+Number(i===5));
  }
  return ctx.events.at(-1).id;
}

test('one batch retains earlier games, latest result and exact number of independent answers',()=>{
  const ctx=completedGame(1,now);
  const ids=[ctx.events.at(-1).id,playRound(ctx,'110'),playRound(ctx,'111')];
  const {summary}=collectPractice({...ctx,ids,name:'Demo'});
  const t=summary.topics[0],set=t.sets[0];
  assert.equal(set.solo,7);
  assert.equal(t.status,'mastered');
  assert.ok(!t.scope&&!t.play);
  assert.deepEqual(new Set(set.outcome.games.map(g=>g.name)),new Set(['小小郵差','名牌偵探']));
  assert.equal(set.outcome.games.reduce((n,g)=>n+g.count,0),3);
  assert.equal(set.outcome.games.at(-1).after,3);
  const mail=practiceEmail(summary,{sample:true});
  assert.match(mail.text,/7 \/ 9/);
  assert.match(mail.text,/2027\/1\/2/);
  assert.doesNotMatch(mail.html,/mode=boost|尚未排定複習/);
});

test('a wrong check invites more practice without a false date, missing baselines and untrusted labels stay out',()=>{
  const ctx=completedGame(1,now),id=playRound(ctx,'110');
  const r=ctx.events.at(-1);
  r.practice.coach.gameTitle='<script>PRIVATE';
  r.practice.coach.label='PRIVATE';
  const job={...ctx,ids:[id],name:'Demo',practiceSince:r.answeredAt};
  const {summary}=collectPractice(job);
  const g=summary.topics[0].sets[0].outcome.games[0];
  assert.equal(g.before,null);
  assert.equal(g.after,2);
  assert.equal(summary.next,null);
  const mail=practiceEmail(summary,{sample:true});
  assert.match(mail.text,/答對 2\/3 題，沒有用提示/);
  assert.match(mail.text,/還沒選對 Lily 的特徵/);
  assert.match(mail.text,/目前沒有排定日期/);
  assert.doesNotMatch(mail.html,/PRIVATE|上回 [0-3]\/3|自己多答對|00:00/);
  r.practice.coach.game=55;
  assert.doesNotMatch(practiceEmail(collectPractice(job).summary,{sample:true}).subject,/互動小遊戲/);
  assert.equal(collectPractice({...job,practiceSince:r.answeredAt+1}).skip,true);
});

test('the in-game preview counts only newly finished games and compares previous ones separately',()=>{
  const demo=playCoach('games',1);
  for(const answer of ['short','矮個子','矮個子','矮個子','瘦瘦的','強壯的']){
    const q=demo({action:'boost_open'});
    assert.equal(demo.report(),undefined);
    assert.equal(q.coach.game,'名牌偵探');
    demo({action:'boost_answer',qid:q.qid,choice:q.choices.indexOf(answer)});
  }
  const mail=demo.report();
  assert.match(mail.text,/完成了 1 回小遊戲/);
  assert.match(mail.text,/遊戲後 3\/3/);
  assert.match(mail.text,/這次玩的遊戲　名牌偵探\n/);
  assert.match(mail.text,/共練 2 回，這次新增 1 回/);
  assert.match(mail.text,/小小郵差 · 1 回/);
  assert.doesNotMatch(mail.text,/#practice=/);
});

test('worker reuses the same game summary, consent, single pending link and delivery key on retry',async()=>{
  const id=uuid(),key=uuid(),pause=uuid(),sent=[],settled=[];
  let frozen;
  const jobs=[completedGameJob(now),{isPractice:true,retry:true}];
  const admin=async(action,payload)=>{
    if(action==='take_results')return jobs.length?{id,lease:uuid(),...jobs.shift()}:{empty:true};
    if(action==='settle_results'){settled.push(payload.result);return {}}
    assert.equal(action,'prepare_results');
    if(payload.summary)frozen=JSON.parse(JSON.stringify(payload.summary));
    return {address:'fixture@example.invalid',summary:frozen,pause,keys:[null,key]};
  };
  await sendResults(uuid(),{admin,uuid:k=>[pause,key].includes(k),sleep:async()=>{},
    deliver:async(address,mail,tag)=>{sent.push({address,mail,tag});return sent.length===1?'retry':'accepted'}});
  assert.deepEqual(settled,['retry','accepted']);
  assert.deepEqual(sent[0],sent[1]);
  const {mail,tag}=sent[0];
  assert.equal(tag,'result/'+id);
  assert.match(mail.subject,/互動小遊戲成果/);
  for(const body of [mail.text,mail.html]){
    assert.equal(body.split('mode=boost#'+key).length,2);
    assert.ok(body.includes('#practice='+pause));
    assert.doesNotMatch(body,/fr-|receipt=|demo=|guideRetries|practiceSince|試寄/);
  }
});
