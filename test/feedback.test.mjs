import {test} from 'node:test';
import assert from 'node:assert/strict';
import {report,iso,midnight,feedbackDeadline} from '../family/week.mjs';
import {guides} from '../family/coach.mjs';
import {sampleWeek,sampleFollowUp} from '../family/sample-week.mjs';
import {weeklyEmail} from '../family/mail.mjs';
import {practiceBank} from '../school/books.mjs';

const sample=sampleWeek(Date.parse('2026-12-28T02:00:00Z'));
const original=report(sample.events,sample.now);
const start=original.range.start;
const next=feedbackDeadline(start);
const [shape,height,fraction]=guides(original);
const vote=(level,card=shape,updated=midnight(start+8))=>({level,unit:card.key,week:iso(start),updated});
const preview=(level,scenario,card=shape)=>sampleFollowUp({...sample,feedback:[vote(level,card)]},new Map([[card.key,scenario]]));
const build=({events,now,feedback},subject='all')=>report(events,now,'',subject,feedback);
const chosen=(data,card=shape)=>guides(build(data)).find(t=>t.key===card.key);
const activity={...sample.events.find(r=>r.unit==='m95'),time:midnight(start+8),helped:false,id:'later'};
const exam=sample.events.findLast(r=>r.kind==='exam'&&r.subject==='math');
const item=exam.mistakes[0];

test('only the preceding report matters, up to Sunday 20:00 Taiwan time, across years',()=>{
  assert.equal(iso(start+13),'2027-01-03');
  const f=vote('retry',shape,next-1);
  const events=[activity];
  assert.equal(report(events,next,'','all',[f]).followUps.length,1);
  for(const invalid of [{...f,updated:next},{...f,week:iso(start+7)},{...f,week:iso(start-7)},
    {...f,updated:NaN},{...f,level:'bad'},null]){
    assert.deepEqual(report(events,next,'','all',[invalid]).followUps,[]);
  }
  assert.deepEqual(report(events,next-2,'','all',[f]).followUps,[]);
  assert.deepEqual(report(events,next+86400000,'','all',[f]).followUps,[]);
  assert.deepEqual(report(sample.events,next,iso(start),'all',[f]).followUps,[]);
  const latest=report(events,next,'','all',[f,vote('mastered')]).followUps;
  assert.equal(latest[0].evidence.level,'retry');
});

test('difficulty responds to both inputs, without changing grades or resolving real mistakes',()=>{
  for(const [card,marker] of [[shape,'周長一樣'],[height,'三個名字'],[fraction,'兩種分法']]){
    const tasks=new Set();
    for(const [level,scenario,mode] of [
      ['mastered','solo','stretch'],['mastered','help','clue'],['mastered','none','check'],
      ['support','solo','check'],['support','help','model'],['support','none','clue'],
      ['retry','solo','clue'],['retry','help','model'],['retry','none','model']
    ]){
      const data=preview(level,scenario,card);
      const g=chosen(data,card);
      assert.equal(g.change.mode,mode);
      if(mode==='stretch')assert.ok(g.aim.includes(marker));
      if(scenario==='none')assert.match(g.reason,/尚無/);
      tasks.add(g.ask);
      const baseline=report(data.events,data.now);
      assert.deepEqual({...build(data),followUps:[]},baseline);
      assert.ok(g.ask!==card.ask&&g.answer!==card.answer&&g.again!==card.again);
      if(g.voice)assert.ok(g.ask.includes(g.voice)&&g.again.includes(g.againVoice));
    }
    assert.equal(tasks.size,4);
  }
});

test('no accidental promotions across books, subjects, unresolved questions, duplicate or legacy work',()=>{
  const old={...activity,id:'old',time:activity.time-7*86400000};
  const data={events:[old,{...activity,publisher:'nani'},{...activity,id:'gone',legacy:true},
    {...activity,time:next+1,id:'future'}],feedback:[vote('mastered')],now:next};
  assert.equal(chosen(data).change.mode,'check');
  assert.equal(build(data,'english').followUps.length,0);
  data.events.push(exam,{...activity,id:'same'},{...activity,id:'same'});
  assert.equal(chosen(data).change.mode,'check');
  assert.equal(build(data).followUps[0].evidence.solo,1);
  assert.match(chosen(data).reason,/漏答/);
  data.events.push({...activity,id:'retry',time:activity.time+5000,helped:true});
  assert.equal(chosen(data).change.mode,'clue');
  assert.equal(build(data).followUps[0].evidence.solo,0);
});

test('exam, redo and drill are attributed to the right skill and a correction alone is not mastery',()=>{
  const data={events:[exam],feedback:[vote('mastered')],now:next};
  const correction={...exam,id:'fix',time:activity.time,kind:'drill',key:item.key,success:true};
  data.events.push(correction);
  assert.equal(chosen(data).change.mode,'check');
  assert.match(chosen(data).reason,/訂正或重做答對 1\/1/);
  const unit=exam.units.find(u=>u.skill===item.skill);
  const clean={...exam,units:[{...unit,right:unit.total,skipped:0}],mistakes:[],time:activity.time+1,id:'redo',kind:'redo'};
  data.events.push(clean);
  assert.equal(chosen(data).change.mode,'check');
  assert.equal(build(data).followUps[0].evidence.fixed,1+unit.total);
  data.events.push({...clean,kind:'exam',id:'new'});
  assert.equal(chosen(data).change.mode,'stretch');
  data.events.push({...exam,id:'miss',time:activity.time+3});
  assert.equal(chosen(data).change.mode,'clue');
  assert.match(chosen(data).reason,/模擬考答對/);
});

test('a recently rated activity remains a practice option after its history leaves the mail window',()=>{
  const topic={title:activity.title,subject:'math',term:2,grade:4,publisher:'kang'};
  const data={events:[],feedback:[{...vote('retry'),topic}],now:next};
  assert.equal(chosen(data).change.mode,'model');
  assert.equal(build(data).current.topics.length,0);
  assert.equal(build(data,'english').followUps.length,0);
  assert.equal(build(data).empty,true);
});

test('mail and web agree per learner and never include votes in links or private answers in messages',()=>{
  const data=preview('mastered','solo');
  const g=chosen(data);
  const message=weeklyEmail({children:[data,{name:'小青',events:data.events}],now:data.now,key:'token'});
  for(const body of [message.html,message.text]){
    for(const value of [g.ask,g.change.label,g.reason,'家長陪學回饋','report='+iso(start+7)])assert.ok(body.includes(value),value);
    assert.doesNotMatch(body.split('小青 的這一週')[1],/上份週報選了|進階挑戰/);
    assert.doesNotMatch(body,/mastered|unit=|child=|鋪滿草皮|undefined|NaN/);
  }
});

test('practice bank variants keep valid questions, hints and solutions at all four levels',()=>{
  for(const subject of ['math','english'])for(const [skill,lesson] of Object.entries(practiceBank(subject,'kang'))){
    const t={subject,key:subject+'.3.1.kang.'+skill,title:lesson.title};
    const variants=new Set();
    for(const [level,solo] of [['retry',0],['support',0],['mastered',0],['mastered',1]]){
      const evidence={level,solo,helped:0,total:0,right:0,attempts:0,fixed:0};
      const [card]=guides({range:{start},units:[],followUps:[{...t,evidence}]});
      variants.add(card.ask);
      for(const field of ['ask','answer','again','check','hint'])assert.ok(card[field]);
      assert.doesNotMatch(JSON.stringify(card),/undefined|NaN|\[object Object\]/);
    }
    assert.equal(variants.size,4);
  }
});
