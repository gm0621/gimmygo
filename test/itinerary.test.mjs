import {test} from 'node:test';
import assert from 'node:assert/strict';
import {itinerary} from '../world/itinerary.mjs';
import {bookKey,getBook,updatePractice,publishersFor} from '../school/books.mjs';
import {schoolKey} from '../school/course.mjs';
import {storageKey,dayNumber} from '../classroom/plan.mjs';
import {recallDemo} from '../school/review-sample.mjs';
import {samplePractice} from '../family/practice-sample.mjs';
import {summarize,correction} from '../school/exam-history.mjs';
import {reviewEntry,reviewQuestion} from '../school/retention.mjs';

const now=Date.parse('2026-12-22T15:59:59Z'),day=86400000;
const plan=(state={},events=[],profile='',time=now)=>itinerary({read:k=>state[k]||{},events,profile,now:time});
const activity=(subject,opts={})=>({kind:'activity',id:'a-'+subject,subject,grade:4,term:2,
  time:now,area:'school',title:'短課',unit:'421',task:'1',publisher:'free',helped:false,...opts});
const school=schoolKey('english'),book=bookKey('math');

test('every grade and term gets two accessible subjects and an age-matched warmup, including custom editions',()=>{
  for(let grade=1;grade<=6;grade++)for(const term of [1,2]){
    const profile=''+grade+term;
    const first=plan({},[],profile);
    assert.deepEqual(first,plan({},[],profile));
    assert.equal(first.count,0);
    assert.equal(first.next.slot,'english');
    assert.deepEqual(first.tasks.map(t=>t.slot),['english','math','review']);
    for(const task of first.tasks){
      assert.match(task.href,new RegExp('&grade='+grade+'&'));
      assert.ok(task.href.endsWith('&today='+task.slot));
      assert.ok(task.title&&task.why&&task.minutes>0);
    }
    for(const [slot,subject] of ['english','math'].entries())for(const publisher of Object.keys(publishersFor(subject))){
      const mission=plan({[bookKey(subject)]:{publisher}},[],profile).tasks[slot];
      const empty=subject==='english'&&publisher==='nani';
      assert.ok(mission.href.includes('&publisher='+(empty?'free':publisher)+'&'));
      assert.ok(mission.href.includes('&term='+term+'&'));
    }
  }
});

test('auto follows recent school settings and completed work, with a persistent optional semester',()=>{
  const state={[school+'.selection']:{grade:2,term:1,at:now-1000},
    [schoolKey('math')+'.selection']:{grade:4,term:2,at:now}};
  assert.equal(plan().grade,1);
  assert.equal(plan({'gimmygo.post.v1':{grade:6}}).grade,6);
  assert.equal(plan(state,[activity('math',{grade:5,time:now-2000})]).grade,4);
  assert.equal(plan(state,[activity('math',{grade:5,time:now+1})]).grade,5);
  assert.equal(plan(state,[],'32').grade,3);
  assert.equal(plan(state,[],77).grade,4);
  assert.equal(plan({},[activity('english',{area:'story',grade:6,term:0})]).grade,6);
  assert.equal(plan({},[activity('english',{grade:7})]).grade,1);
});

test('teacher pins win, custom chapter pairings work, and absent pins continue the last unfinished topic',()=>{
  const {chapters,id}=getBook('math','kang',4,2);
  const [a,b,c]=chapters;
  const state={[book]:{publisher:'kang',pinned:{[id]:a.n},last:{[id]:b.n},
    progress:{[b.skill]:updatePractice(null,b,true,true)}},
    [school+'.last']:{id:'423'},[school]:{423:{mask:3}}};
  const first=plan(state,[],'42');
  assert.equal(first.tasks[1].title,a.title);
  assert.match(first.tasks[1].why,/老師教到第 1 單元/);
  assert.match(first.tasks[0].href,/unit=3&lesson=3/);
  assert.equal(first.tasks[2].title,b.title);
  assert.match(first.tasks[2].href,/chapter=2&today=review/);
  delete state[book].pinned;
  assert.equal(plan(state,[],'42').tasks[1].title,c.title);
  state[bookKey('english')]={publisher:'nani',custom:{'nani-4-2':{5:'height'}}};
  assert.match(plan(state,[],'42').tasks[0].href,/publisher=nani&chapter=5/);
});

test('one real completion fills one slot only and Taiwan midnight starts a new set',()=>{
  const events=[activity('math',{helped:true}),activity('math',{id:'duplicate'}),
    activity('english',{area:'book',adventure:'review'}),
    activity('english',{term:1}),activity('english',{grade:3}),activity('english',{area:'daily'}),null,{}];
  const partial=plan({},events,'42');
  assert.equal(partial.count,2);
  assert.equal(partial.next.slot,'english');
  assert.equal(partial.minutes,partial.next.minutes);
  assert.match(partial.tasks[1].why,/已練習/);
  events.push(activity('english',{id:'lesson'}));
  const done=plan({},events,'42');
  assert.equal(done.count,3);
  assert.equal(done.minutes,0);
  assert.equal(done.next,undefined);
  assert.equal(plan({},events,'42',now+1000).count,0);
  const mail=activity('english',{time:now+5000,task:'mail-quiz',mailQuiz:{answeredAt:now}});
  assert.equal(plan({},[mail],'42').count,1);
  assert.equal(plan({},[mail],'42',now+5000).count,0);
  assert.equal(plan({},[activity('math',{area:'review',term:0})],'42').count,1);
});

test('overdue spaced practice beats pending mistakes, respects grade and records an actual retry even on a miss',()=>{
  const events=recallDemo(now);
  events.pop();
  events.splice(3,1);
  const task=plan({},events,'42').tasks[2];
  assert.match(task.href,/view=review&unit=math.4.2.kang.m95/);
  assert.match(plan({},events,'31').tasks[2].href,/view=pending&unit=english.3.1.hess.height/);
  assert.match(plan({},events,'61').tasks[2].why,/暖身/);
  const note=summarize(events).notebook.find(n=>n.plan);
  const q=reviewQuestion(note,[]);
  const entry=reviewEntry(note,q,q.choices[1],'missed',now);
  assert.equal(plan({},[entry],'42').count,0);
  events.push(entry);
  const after=plan({},events,'42');
  assert.equal(after.count,1);
  assert.match(after.tasks[2].why,/已練習/);
  assert.match(plan({},events,'42',now+day).tasks[2].href,/view=pending/);
});

test('repeat misses lead to guided teaching, incomplete practice does not count, completed corrections do',()=>{
  const events=samplePractice(now-day,true).events;
  const before=plan({},events,'42');
  assert.equal(before.count,0);
  assert.match(before.tasks[2].why,/一步步學/);
  const note=summarize(events).pending.find(n=>n.exam.grade===4);
  const corrected={...correction(note.exam,note.item,note.item.answer),time:now};
  assert.equal(plan({},[...events,corrected],'42').count,1);
  assert.equal(plan({},[...events,{...corrected,parent:'unknown'}],'42').count,0);
  const practiced=plan({},samplePractice(now,true).events,'42');
  assert.equal(practiced.count,1);
  assert.equal(practiced.tasks[2].done.task,'similar');
});

test('story hints and due classroom reviews precede warmups without counting a visit',()=>{
  const state={'buddy1.fairEnglish4':{review:1}};
  const hinted=plan(state,[],'41').tasks[2];
  assert.match(hinted.href,/lesson=41&today=review/);
  assert.match(hinted.why,/看提示/);
  const day=dayNumber(new Date(now));
  state[storageKey('english')]={41:{flags:1,due:day,turns:1}};
  assert.match(plan(state,[],'41').tasks[2].why,/到了複習日/);
  state[storageKey('english')][41].due=day+1;
  assert.match(plan(state,[],'41').tasks[2].why,/暖身/);
  assert.equal(plan(state,[],'41').count,0);
});
