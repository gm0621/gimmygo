import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleWeek} from '../family/sample-week.mjs';
import {weeklyEmail} from '../family/mail.mjs';
import {guides} from '../family/coach.mjs';
import {report} from '../family/week.mjs';
import {practiceBank} from '../school/books.mjs';
import {englishUnits} from '../school/english.mjs';
import {mathUnits} from '../school/math.mjs';

const sample=sampleWeek(Date.parse('2026-12-21T02:00:00Z'));
const now=sample.now-3*3600000;
const demo={now,children:[sample],key:'token'};

test('each focus gets a different hands-on task and clear evidence, even without a wrong answer',()=>{
  const r=report(sample.events,now),cards=guides(r);
  assert.deepEqual(cards.map(g=>g.key),['math.4.2.kang.m95','english.3.1.hess.height','math.4.2.kang.m96']);
  const [shape,height,fraction]=cards;
  assert.match(shape.reason,/未作答/);
  assert.doesNotMatch(shape.reason,/答錯/);
  assert.match(shape.answer,/16 公分.*15 平方公分/);
  assert.match(shape.check,/12 公分.*8 平方公分/);
  assert.match(height.reason,/答錯/);
  assert.match(height.voice,/Who is tall/);
  assert.match(height.check,/Tom is tall/);
  assert.match(fraction.reason,/提示或重試/);
  assert.doesNotMatch(fraction.reason,/答錯|訂正/);
  assert.match(fraction.answer,/1\/2＝2\/4/);
  assert.match(fraction.check,/2\/3＝4\/6/);
  assert.deepEqual(guides(report(sample.events,now,'','english'),'english').map(g=>g.title),['身高與外表']);
});

test('both email formats include guided examples and dates, with only a week on the family link',()=>{
  const {html,text}=weeklyEmail(demo);
  for(const variant of [html,text]){
    for(const term of ['12/21 週一','12/23 週三','12/25 週五','照著問','卡住時','參考答案','換一題','學會了嗎','我來訂正','report=2026-12-14'])
      assert.ok(variant.includes(term),term);
    assert.doesNotMatch(variant,/child=|[?&]unit=|Lily is tall|鋪滿草皮|undefined|NaN/);
  }
  assert.match(html,/4 格塗 2 格/);
  assert.match(html,/外框是一圈/);
  const siblings=weeklyEmail({...demo,children:Array.from({length:8},(_,i)=>({...sample,name:'小橘子'+i}))});
  assert.ok(Buffer.byteLength(siblings.html)<100000);
  assert.equal((siblings.html.match(/下週陪孩子試試看/g)||[]).length,8);
  assert.equal((siblings.html.match(/#stop=/g)||[]).length,1);
});

test('guided questions come from known textbook and school material across grades',()=>{
  for(const [subject,units] of [['math',mathUnits],['english',englishUnits]]){
    const choices=['kang','hanlin','nani',...(subject==='math'?[]:['hess']),'free'];
    for(const edition of choices){
      const books=edition==='free'?units.map((t,i)=>[''+(Math.floor(i/8)+1)+(Math.floor(i/4)%2+1)+(i%4+1),t]):
        Object.entries(practiceBank(subject,edition));
      for(const [skill,lesson] of books){
        const [grade,term]=edition==='free'?skill:['1','1'];
        const t={key:[subject,grade,term,edition,skill].join('.'),title:lesson.title,subject,helped:1};
        const rows=lesson.items||lesson.examples;
        for(let i=0;i<rows.length;i++){
          const [g]=guides({range:{start:i*7},units:[t]});
          assert.doesNotMatch(JSON.stringify(g),/undefined|NaN|\[object Object\]/);
          for(const field of ['ask','hint','answer','again','check'])assert.ok(g[field],t.key);
          if(!['height','m95','m96'].includes(skill)){
            assert.ok(g.answer.includes(rows[i].answers[0]),t.key);
            assert.ok(g.check.includes(rows[(i+1)%rows.length].answers[0]),t.key);
          }
        }
      }
    }
  }
});

test('when no attempts need attention, practice is optional and no mistakes are invented',()=>{
  const blank=guides(report([],now),'math');
  assert.equal(blank.length,1);
  assert.match(blank[0].ask,/數學/);
  const clean=sample.events.filter(t=>t.kind==='activity'&&!t.helped);
  assert.ok(guides(report(clean,now)).every(t=>!t.pending&&!t.reason.includes('答錯')));
  const mail=weeklyEmail({...demo,children:[{name:'A',events:clean}]});
  assert.doesNotMatch(mail.html,/我來訂正/);
});
