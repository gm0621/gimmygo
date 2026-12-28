import test from 'node:test';
import assert from 'node:assert/strict';
import {weeklyResultJob,sampleWeeklyResult,resumeWeeklyResult,weeklyTrial,comparisonSample} from '../family/coach-sample.mjs';
import {collectPractice,practiceEmail} from '../family/practice-report.mjs';
import {report} from '../family/week.mjs';
import {sendResults} from '../supabase/functions/weekly-mail/results.mjs';
import {advanceBoost} from '../school/boost.mjs';

const now=Date.parse('2026-12-27T20:10:00+08:00'),day=86400000;
const uuid=()=>crypto.randomUUID();
const find=(summary,subject)=>summary.topics.find(t=>t.title.startsWith(subject));
const rounds=t=>t.sets.flatMap(s=>s.weekly||[]);

test('Sunday night uses the previous published week, actual review day and one copy of each game',()=>{
  const job=weeklyResultJob(now);
  const {summary}=collectPractice({...job,events:[...job.events,...job.events].reverse()});
  const en=find(summary,'英文'),math=find(summary,'數學');
  assert.equal(summary.rounds,2);
  assert.equal(en.status,'mastered');
  assert.deepEqual(rounds(en).map(r=>[r.before,r.after,r.games[0].name]),[[1,3,'小小郵差']]);
  assert.deepEqual(rounds(math).map(r=>[r.before,r.after,r.games[0].name]),[[2,2,'星星巧克力']]);
  assert.equal(math.status,'practice');
  assert.equal(math.sets[0].hints,1);
  assert.equal(math.sets[0].right,3);
  assert.equal(math.dates.length,0);
  assert.equal(summary.next.date,'2026/12/30（週三）');
  assert.deepEqual(summary.next.titles,[en.title]);
  assert.deepEqual(report(job.events,now+day).games.map(i=>i.rounds),[1,1]);
  const key=uuid(),pause=uuid();
  const mail=practiceEmail(summary,{pause,keys:summary.topics.map(t=>t.scope?key:null)});
  for(const body of [mail.html,mail.text]){
    for(const label of ['本次已掌握','英文 · 身高與外表','還需要加強','數學 · 等值分數','和上週一樣',
      '獨立多答對 2 題','12/21 – 12/27','1 題用過提示','12/30（週三） 00:00 起','尚未排定複習',
      '果凍切切樂','mode=boost#'+key,'#practice='+pause])assert.ok(body.includes(label),label);
    assert.doesNotMatch(body,/試玩|demo=|receipt=|fr-|undefined|NaN|weeklyFrom/);
    for(const id of job.ids)assert.ok(!body.includes(id));
  }
});

test('no previous score before consent, outside the source week, or from a different subject',()=>{
  const job=weeklyResultJob(now);
  const fresh=collectPractice({...job,practiceSince:now-60000}).summary;
  assert.ok(fresh.topics.flatMap(rounds).every(r=>r.before===null));
  const text=practiceEmail(fresh,{sample:true}).text;
  assert.match(text,/先不比較/);
  assert.doesNotMatch(text,/比上週獨立|和上週一樣|上週最後一回.*0\/3/);
  for(const e of job.events){
    if(e.subject!=='english'||job.ids.includes(e.id))continue;
    e.time-=7*day;
    if(e.answeredAt)e.answeredAt-=7*day;
  }
  const {summary}=collectPractice(job);
  assert.equal(rounds(find(summary,'英文'))[0].before,null);
  assert.equal(rounds(find(summary,'數學'))[0].before,2);
});

test('a new attempt within the same batch keeps its prior-week baseline and updates current mastery',()=>{
  const job=weeklyResultJob(now);
  const math=find(collectPractice(job).summary,'數學');
  const origin=job.events.find(e=>e.id===job.ids[0]);
  const ctx={scope:{...math.scope,weeklyFrom:origin.weeklyFrom},state:{},events:job.events,
    now,coaching:{[origin.parent]:Object.values(comparisonSample(0,now,true).coaching)[0]}};
  for(let i=0;i<6;i++){
    const {change,response:q}=advanceBoost(ctx,{action:'boost_open'});
    if(change)ctx.state=change.state;
    const s=ctx.state.session,task=q.teaching?s.guide.steps[q.index]:s.questions[q.index];
    const answer=advanceBoost(ctx,{action:'boost_answer',qid:q.qid,choice:task.correct});
    ctx.state=answer.change.state;
    if(answer.change.entry){
      job.events.push(answer.change.entry);
      job.ids.push(answer.change.entry.id);
    }
  }
  const {summary}=collectPractice(job),updated=find(summary,'數學');
  assert.equal(summary.rounds,3);
  assert.equal(updated.status,'mastered');
  assert.deepEqual(rounds(updated).map(r=>[r.before,r.after,r.count]),[[2,3,2]]);
  assert.deepEqual(rounds(updated)[0].games.map(g=>g.name),['星星巧克力','果凍切切樂']);
  assert.ok(!updated.scope);
});

test('ordinary, malformed and unselected prior weekly games do not produce weekly receipts',()=>{
  const job=weeklyResultJob(now);
  const records=job.events.filter(e=>job.ids.includes(e.id));
  const first=collectPractice({...job,ids:[records[0].id]}).summary;
  assert.equal(first.topics.length,1);
  delete records[0].weeklyFrom;
  records[1].weeklyFrom+=123;
  const {summary}=collectPractice(job);
  assert.equal(summary.topics.flatMap(rounds).length,0);
  assert.doesNotMatch(practiceEmail(summary,{sample:true}).subject,/週報推薦遊戲/);
});

test('one worker sends a single frozen result with a scoped continuation, including on retry',async()=>{
  const id=uuid(),lease=uuid(),ticket=uuid(),pause=uuid(),key=uuid();
  const job={...weeklyResultJob(now),id,lease},sent=[],settled=[];
  let ready;
  for(const retry of [false,true]){
    let first=true;
    const admin=async(action,payload)=>{
      if(action==='take_results'){
        assert.equal(payload.ticket,ticket);
        if(!first)return {empty:true};
        first=false;
        return retry?{id,lease,isPractice:true,retry}:job;
      }
      if(action==='prepare_results'){
        if(!retry)ready={summary:payload.summary,address:'parent@example.invalid',pause,
          keys:payload.summary.topics.map(t=>t.scope?key:null)};
        else assert.equal(payload.summary,undefined);
        return structuredClone(ready);
      }
      assert.equal(action,'settle_results');
      settled.push(payload.result);
    };
    await sendResults(ticket,{admin,sleep:async()=>{},uuid:k=>k===pause||k===key,
      deliver:async(to,mail,tag)=>{sent.push({to,mail,tag});return retry?'accepted':'retry'}});
  }
  assert.deepEqual(settled,['retry','accepted']);
  assert.equal(sent.length,2);
  assert.deepEqual(sent[1],sent[0]);
  assert.equal(sent[0].tag,'result/'+id);
  assert.match(sent[0].mail.subject,/週報推薦遊戲/);
});

test('demo uses the pending math game and offers both previews only after a complete set',async()=>{
  const mail=sampleWeeklyResult(now);
  assert.equal(mail.html.split('href=').length,2);
  assert.match(mail.text,/receipt=weeklyResult&slot=0/);
  assert.doesNotMatch(mail.html,/#practice=|fr-|#stop=/);
  assert.equal(resumeWeeklyResult(0)({action:'boost_open'}).coach.game,'果凍切切樂');
  const play=await weeklyTrial();
  for(const word of ['Lily','thin','瘦瘦的','瘦瘦的','強壯的','矮個子']){
    assert.equal(play.receipt(),undefined);
    assert.equal(play.report(),undefined);
    const q=play({action:'boost_open'});
    play({action:'boost_answer',qid:q.qid,choice:q.choices.indexOf(word)});
  }
  assert.match(play.receipt().subject,/週報推薦遊戲/);
  assert.match(play.report().subject,/每週學習報告/);
  for(const preview of [play.receipt(),play.report()])assert.match(preview.text,/獨立多答對 2 題/);
});
