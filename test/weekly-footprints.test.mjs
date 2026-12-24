import test from 'node:test';
import assert from 'node:assert/strict';
import {turnMemory,memoryKey} from '../tutor/memory.mjs';
import {sampleWeek} from '../family/sample-week.mjs';
import {report} from '../family/week.mjs';
import {mailCards,weeklyEmail} from '../family/mail.mjs';
import {practiceBank} from '../school/books.mjs';

const mon=Date.parse('2026-12-21T00:00:00+08:00'),day=86400000;
const when=mon+2*day+1;
const subject='math',key=memoryKey(subject);
const turn=(d,outcome)=>(mon+d*day).toString(36).padStart(8,'0')+'abcde.'+outcome;
function fixture(trail,title='比多少'){
  return {[key]:{tutorMemory:{s111:{grade:1,title,trail}}}};
}
const weekly=state=>report([],when,'','all',[],state).trail;

test('footprints follow Taipei cutoffs, same weekdays and requested history, including assisted-only lessons',()=>{
  const state=fixture([turn(-8,'c'),turn(-7,'w'),turn(-5,'h'),turn(-4,'c'),turn(0,'c'),turn(1,'c'),turn(3,'we1')]);
  const [t]=weekly(state);
  assert.equal(t.comparison,'上週同期 0/2 次 → 本週 2/2 次');
  assert.equal(t.kind,'gain');
  assert.doesNotMatch(t.teaching,/例題示範/);
  assert.deepEqual(report([],when,'','english',[],state).trail,[]);
  const prior=report([],when,'2026-12-16','math',[],state).trail[0];
  assert.equal(prior.comparison,'上週同期 1/1 次 → 本週 1/3 次');
  assert.equal(prior.kind,'watch');
  assert.deepEqual(weekly(fixture([turn(-1,'c'),turn(4,'c')])),[]);
  const mail=weeklyEmail({children:[{name:'A',events:[],state}],now:when,demo:true});
  assert.doesNotMatch(mail.text,/本週還沒有同步紀錄|先留下一次學習紀錄/);
  assert.match(mail.text,/上週同期 0\/2 次 → 本週 2\/2 次/);
});

test('one real teaching turn gives one footprint with separate first-transfer evidence',()=>{
  const db={},store={getItem:k=>db[k],setItem:(k,v)=>{db[k]=v}};
  for(let i=0;i<3;i++){
    const t=turnMemory(store,{subject,grade:1,skill:'s111',topic:'比多少'},()=>mon+i);
    t.help(i!==0);t.help(false);t.taught();t.check(i===1?'s':'v',i!==1);t.check('e',true);t.win();
  }
  const state={[key]:JSON.parse(db[key])};
  const [t]=weekly(state);
  assert.equal(t.kind,'help');
  assert.equal(t.method,'v');
  assert.equal(t.comparison,'本週 0/3 次');
  assert.match(t.evidence,/2 次曾答錯、1 次用提示/);
  assert.match(t.teaching,/圖卡拆解」後，2 次中答對 2 次.*一步一步」後，1 次中答對 0 次/);
  assert.doesNotMatch(t.teaching,/例題示範/);
  assert.match(t.home[0],/畫圖/);
  assert.match(t.home[1],/2/);
});

test('sparse, mixed, tied and stale records do not prescribe a learning style',()=>{
  const use=codes=>weekly(fixture(codes.map((code,i)=>turn(i/10,code))))[0];
  assert.equal(use(['we1']).kind,'watch');
  for(const codes of [['we1'],['we1','we1','we0'],['ws1','ws1','we1','we1'],['w','h'],['av0','av0']]){
    assert.equal(use(codes).method,undefined);
    assert.doesNotMatch(use(codes).teaching,/下次可以先試/);
  }
  assert.equal(use(['h','c','c']).kind,'gain');
  assert.equal(use(['c','c','c']).kind,'steady');
  assert.equal(use(['a','a']).kind,'watch');
  assert.equal(weekly(fixture([turn(0,'c'),turn(0,'wv1'),'bad',null]))[0].comparison,'本週 0/1 次');
  assert.equal(use(Array(11).fill('c')).comparison,'本週 10/10 次');
  assert.deepEqual(weekly({[key]:{tutorMemory:{s111:{grade:1,title:'bad',trail:1}}}}),[]);
});

test('web and both email formats agree on fictional evidence and home checks without changing cards or scores',()=>{
  const s=sampleWeek(when),now=s.now-10800000;
  const r=report(s.events,now,'','all',[],s.state);
  const old=report(s.events,now);
  assert.deepEqual({...r,trail:[],reviews:{...r.reviews,lines:[],upcoming:0}},old);
  assert.equal(r.reviews.upcoming,1);
  assert.match(r.reviews.lines[0],/學習腳印下次複習.*英文 · 年齡/);
  assert.deepEqual(r.trail.map(t=>t.kind),['gain','help','help']);
  assert.deepEqual(r.trail.map(t=>t.method),[undefined,'v','s']);
  assert.deepEqual(mailCards({children:[s],now}),mailCards({children:[{...s,state:null}],now}));
  const {html,text,subject}=weeklyEmail({children:[s],now,demo:true,test:true});
  assert.doesNotMatch(subject,/小橘子|長方形/);
  for(const body of [html,text]){
    assert.ok(body.includes(r.reviews.lines[0]));
    assert.match(body,/虛構紀錄示範/);
    assert.doesNotMatch(body,/沒有實際寄出|tutorMemory|demo0\.|b4\.m95/);
    for(const t of r.trail)for(const line of [t.label,t.comparison,t.evidence,t.teaching,...t.home])assert.ok(body.includes(line),line);
    assert.match(body,/14 公分、裡面 12 平方公分/);
    assert.match(body,/關鍵字 tall/);
  }
});

test('one child’s footprint can never fill in a sibling’s missing history, raw fields and markup stay out',()=>{
  const state=fixture([turn(0,'w')],'糖果 & "2" <img>');
  state[key].note='PRIVATE';
  const children=[{name:'甲',events:[],state},{name:'乙',events:[]}];
  const mail=weeklyEmail({children,now:when,demo:true});
  assert.match(mail.html,/糖果 &amp; &quot;2&quot;/);
  assert.doesNotMatch(mail.html,/<img|PRIVATE|abcde/);
  for(const body of [mail.html,mail.text]){
    const sibling=body.split('乙 的這一週')[1];
    assert.doesNotMatch(sibling,/糖果|圖卡拆解/);
    assert.match(sibling,/還沒有可用的學習腳印/);
  }
});

test('published English and math lesson banks supply home questions without disclosing learner answers',()=>{
  for(const course of ['math','english']){
    const tutorMemory={};
    for(const [id,t] of Object.entries(practiceBank(course,'kang'))){
      tutorMemory['b2.'+id]={grade:2,title:t.title,trail:[turn(1,'h')]};
    }
    const rows=weekly({[memoryKey(course)]:{tutorMemory}});
    assert.equal(rows.length,Object.keys(tutorMemory).length);
    for(const t of rows)assert.doesNotMatch(t.home.join(''),/undefined|NaN|\[object Object\]/);
  }
});
