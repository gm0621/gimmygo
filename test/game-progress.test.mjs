import test from 'node:test';
import assert from 'node:assert/strict';
import {comparisonJob,comparisonSample,playCoach,sampleComparisonReport} from '../family/coach-sample.mjs';
import {collectPractice,practiceEmail} from '../family/practice-report.mjs';
import {gameProgress} from '../family/game-progress.mjs';
import {sendResults} from '../supabase/functions/weekly-mail/results.mjs';

const now=Date.parse('2026-12-30T18:10:00+08:00');
const day=86400000;
const uuid=()=>crypto.randomUUID();
const mathSeries=job=>collectPractice(job).summary.topics.find(t=>t.title.startsWith('數學')).sets[0].progress;

test('history spans prior emails without re-counting them as new, grading stars, or reopening a passed game',()=>{
  const job=comparisonJob(now);
  assert.ok(job.events.every(e=>e.answeredAt<=now));
  const {summary}=collectPractice({...job,events:[...job.events,...job.events].reverse()});
  assert.equal(summary.rounds,4);
  const [math,en]=summary.topics;
  assert.equal(math.status,'mastered');
  assert.ok(!math.scope);
  assert.equal(en.status,'practice');
  assert.equal(en.scope.refs.length,1);
  const a=math.sets[0].progress,b=en.sets[0].progress;
  assert.deepEqual([a.first,a.last,a.added,a.rounds,a.leader],[1,3,2,4,'星星巧克力']);
  assert.deepEqual(a.games.map(g=>[g.name,g.solo,g.rounds]),[['果凍切切樂',3,2],['星星巧克力',5,2]]);
  assert.deepEqual([b.reason,b.leader,b.first,b.last],['tied',null,2,2]);
  assert.deepEqual(b.games.map(g=>[g.name,g.solo]),[['小小郵差',4],['名牌偵探',4]]);
  const mail=sampleComparisonReport(now);
  assert.match(mail.subject,/換遊戲後的進步/);
  for(const body of [mail.html,mail.text]){
    for(const value of ['8 回','9 / 12','近 30 天共練 4 回，這次新增 2 回','獨立多答對 2 題',
      '第 1 回 1/3 → 最近一回 3/3','星星巧克力 · 2 回','5 / 6 題（83%）','3 / 6 題（50%）',
      '玩完「星星巧克力」後','獨立答對率並列','4 / 6 題（67%）','獨立答對題數持平',
      '還要加強','Lily 的特徵','2027/1/2（週六）','receipt=compare','slot=1'])assert.ok(body.includes(value),value);
    assert.doesNotMatch(body,/slot=0|guideRetries|fr-|practiceSince|NaN|undefined/);
  }
});

test('compare rates, not totals, and never rank a single trial, a tie or missing hint data',()=>{
  const measure=(a,b)=>gameProgress([a,b].flatMap((scores,name)=>scores.map(solo=>({name:String(name),solo,selected:true}))));
  assert.equal(measure([2,2,2],[2,3]).leader,'1');
  assert.equal(measure([2,2,2],[2,2]).reason,'tied');
  assert.equal(measure([2,2,2],[3]).reason,'sparse');
  assert.equal(measure([2,null],[3,3]).reason,'missing');
  assert.equal(measure([2,2],[]),undefined);
});

test('old attempts, unselected newer scores, and other topics cannot improve the comparison',()=>{
  const job=comparisonJob(now);
  const games=job.events.filter(e=>e.subject==='math'&&e.practice?.coach?.game);
  const early=mathSeries({...job,ids:[games[1].id]});
  assert.deepEqual([early.rounds,early.added,early.last,early.reason],[2,1,2,'sparse']);
  const afterConsent=mathSeries({...job,practiceSince:games[2].answeredAt});
  assert.deepEqual([afterConsent.rounds,afterConsent.first,afterConsent.leader],[2,2,null]);
  assert.ok(!mathSeries({...job,practiceSince:games[3].answeredAt}));
  assert.equal(mathSeries({...job,now:now+29.5*day}).rounds,2);
  assert.ok(!mathSeries({...job,now:now+31*day}));
  games[0].practice.coach.topic='b3.height';
  games[1].practice.coach.gameTitle='PRIVATE';
  const trimmed=mathSeries(job);
  assert.equal(trimmed.rounds,3);
  assert.equal(trimmed.leader,null);
  assert.doesNotMatch(JSON.stringify(trimmed),/PRIVATE|fr-|小小郵差/);
});

test('a decline and ambiguous hints are described without false progress or a winner',()=>{
  const job=comparisonJob(now);
  const games=job.events.filter(e=>e.subject==='math'&&e.practice?.coach?.game);
  job.ids=[games.at(-1).id];
  const last=games.at(-1),p=last.practice;
  p.right=0;p.success=last.success=false;
  p.mistakes=p.prompts.map(prompt=>({prompt,answer:'PRIVATE',selected:'PRIVATE',reason:'PRIVATE'}));
  const render=()=>practiceEmail(collectPractice(job).summary,{sample:true}).text;
  assert.match(render(),/獨立少答對 1 題/);
  p.hints=1;p.right=1;p.mistakes.pop();delete p.hinted;
  assert.match(render(),/暫時無法比較/);
  assert.doesNotMatch(render(),/PRIVATE|玩完「|獨立多答對/);
});

test('continuation from the comparison adds only one round and recomputes the next review',()=>{
  assert.equal(comparisonSample(1,now).scope.refs.length,1);
  const play=playCoach('compare',1);
  for(const word of ['Lily','short','矮個子','矮個子','瘦瘦的','強壯的']){
    const q=play({action:'boost_open'});
    assert.equal(q.coach.game,'小小郵差');
    assert.equal(play.report(),undefined);
    play({action:'boost_answer',qid:q.qid,choice:q.choices.indexOf(word)});
  }
  const mail=play.report();
  assert.match(mail.text,/共練 5 回，這次新增 1 回/);
  assert.match(mail.text,/小小郵差 · 3 回/);
  assert.match(mail.text,/獨立多答對 1 題/);
  assert.match(mail.text,/00:00/);
  assert.doesNotMatch(mail.text,/果凍切切樂|名牌偵探 · 3 回/);
});

test('automatic delivery freezes comparison and permits only the pending scope across retries',async()=>{
  const id=uuid(),key=uuid(),pause=uuid(),sent=[],settled=[];
  const jobs=[comparisonJob(now),{retry:true,isPractice:true}];
  let frozen;
  const admin=async(action,payload)=>{
    if(action==='take_results')return jobs.length?{id,lease:uuid(),...jobs.shift()}:{empty:true};
    if(action==='settle_results'){settled.push(payload.result);return {}}
    assert.equal(action,'prepare_results');
    if(payload.summary)frozen=JSON.parse(JSON.stringify(payload.summary));
    return {address:'fixture@example.invalid',summary:frozen,pause,keys:[null,key]};
  };
  await sendResults(uuid(),{admin,uuid:k=>[key,pause].includes(k),sleep:async()=>{},
    deliver:async(address,mail,tag)=>{sent.push({address,mail,tag});return sent.length===1?'retry':'accepted'}});
  assert.deepEqual(settled,['retry','accepted']);
  assert.deepEqual(sent[0],sent[1]);
  assert.equal(sent[0].tag,'result/'+id);
  for(const body of [sent[0].mail.html,sent[0].mail.text]){
    assert.equal(body.split('mode=boost#'+key).length,2);
    assert.ok(body.includes('#practice='+pause));
    assert.ok(body.includes('玩完「星星巧克力」後'));
    assert.doesNotMatch(body,/demo=|receipt=|fr-|試寄/);
  }
});
