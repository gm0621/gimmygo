import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {englishUnits} from '../school/english.mjs';
import {mathUnits} from '../school/math.mjs';
import {catalogue,findUnits,schoolKey,progress,attempt,complete,pending,matchTiles,shuffle,exampleIndex} from '../school/course.mjs';

const english=catalogue('english',englishUnits),math=catalogue('math',mathUnits);
const Island=runInNewContext(readFileSync(new URL('../world/state.js',import.meta.url),'utf8')+'\nIsland');
const unit=(bank,id)=>bank.find(t=>t.id===id);

for(const [subject,bank] of Object.entries({english,math})){
  test(subject+' provides 6 grades × 2 terms × 4 groups, with 24 preserved story destinations',()=>{
    assert.equal(bank.length,48);
    assert.equal(new Set(bank.map(t=>t.story)).size,24);
    assert.equal(new Set(bank.map(t=>t.title)).size,48);
    for(let grade=1;grade<=6;grade++)for(let term=1;term<=2;term++){
      const group=findUnits(bank,grade,term,'');
      assert.deepEqual(group.map(t=>t.id),[1,2,3,4].map(n=>''+grade+term+n));
      for(const t of group){
        assert.equal(t.story.split('#')[1],(subject==='math'?'summer-':'')+grade+(t.part>1?'-'+t.part:''));
        assert.ok(t.rule&&t.trap&&t.rule!==t.trap&&t.order.prompt);
        assert.equal(t.examples.length,4);
        for(const e of t.examples){
          assert.ok(e.prompt&&(subject==='math'?e.work:e.voice));
          assert.equal(e.answers.length,3);
          assert.equal(new Set(e.answers).size,3);
          for(const a of e.answers)assert.ok(a.trim()&&!/undefined|NaN/.test(a),t.title);
        }
        const cards=t.order.pieces;
        assert.ok(cards.length>=3&&cards.every(c=>c.trim()));
        const mixed=shuffle(cards,true);
        assert.ok(!matchTiles(cards,mixed));
        assert.ok(matchTiles(cards,cards.slice()));
        assert.deepEqual(mixed.sort(),cards.slice().sort());
      }
    }
  });
}

test('all 240 English prompts have local audio, including the three-picture activities',()=>{
  for(const t of english){
    if(t.grade<3)assert.equal(t.order.pieces.length,3);
    [...t.examples,t.order].forEach((e,j)=>{
      assert.ok(e.voice.trim());
      const url=new URL('../school/audio/'+(t.index+1)+'-'+(j+1)+'.mp3',import.meta.url);
      assert.ok(statSync(url).size>1000,url.href);
    });
  }
});

test('cross-grade search supports textbook vocabulary and puts the selected year first',()=>{
  assert.equal(findUnits(math,1,1,'周長')[0].id,'423');
  assert.equal(findUnits(math,6,1,'周長')[0].id,'614');
  assert.equal(findUnits(math,1,1,'速度')[0].id,'621');
  assert.equal(findUnits(english,1,1,'顏 色')[0].id,'112');
  assert.equal(findUnits(english,3,2,'ＣＡＫＥＳ')[0].id,'323');
  assert.deepEqual(findUnits(english,2,1,'<script>'),[]);
  assert.notEqual(schoolKey('english'),schoolKey('math'));
});

test('clocks, calendars, timetables and rectangular decks use consistent units',()=>{
  const times=unit(math,'124').order,dates=unit(math,'224').order;
  assert.match(times.prompt,/時刻/);
  assert.ok(times.pieces.every(v=>v.includes('點')));
  assert.match(dates.prompt,/日期/);
  assert.ok(dates.pieces.every(v=>v.includes('日')));
  const schedule=unit(math,'324').examples[0];
  assert.deepEqual(schedule.spec,['schedule','9:15','9:40']);
  assert.equal(schedule.answers[0],'25');
  const [tiles,rope,rail,change]=unit(math,'423').examples;
  assert.deepEqual(tiles.spec,['grid',6,4]);
  assert.deepEqual([tiles,rope,rail,change].map(e=>e.answers[0]),['24','22','20','多 2 公尺']);
});

test('each step earns points just once and school records do not finish either story',()=>{
  let s;
  const gained=[];
  for(const l of [4,1,1,2,3,4]){
    s=complete(s,l,100,false);
    gained.push(Island.schoolXP({423:s}));
  }
  assert.ok(s.taught);
  assert.deepEqual(gained,[2,4,4,6,10,10]);
  const after=complete(s,1,101,false,true);
  assert.equal(after.mask,15);
  assert.equal(Island.schoolXP({423:after,524:progress(null),715:s}),10);
  assert.equal(Island.schoolXP({111:{mask:16},112:{mask:'7'},113:null}),0);
  const lessons=Island.courses(()=>({}));
  lessons.school=Island.schoolXP({423:s,323:s});
  const stats=Island.stats({stars:[],dressed:false,nest:false},lessons);
  assert.deepEqual([stats.xp,stats.level,stats.english,stats.math],[20,1,0,0]);
});

test('missed activities take priority, keep the missed review example and clear separately',()=>{
  const old=complete(null,1,99,false);
  const v=exampleIndex(old,1,true);
  assert.notEqual(v,0);
  let s=complete(attempt(old,1,v),1,100,true,true);
  assert.equal(exampleIndex(s,1,true),v);
  s=attempt(s,2);
  assert.equal(s.need,3);
  assert.equal(pending(math,{111:old,423:s},101)[0].topic.id,'423');
  s=complete(s,2,101,false);
  assert.equal(s.need,1);
  assert.equal(s.streak,0);
  assert.equal(pending(math,{423:s},101)[0].lesson,1);
  s=complete(s,1,101,false,true);
  assert.equal(s.need,0);
  assert.equal(s.mask,3);
  assert.equal(pending(math,{423:s},101).length,0);
});

test('reviews use 1, 3, 7 and 14 days and cannot skip ahead on the same day',()=>{
  let s=complete(null,3,100,false);
  for(const [day,due] of [[100,101],[101,104],[104,111],[111,125]]){
    s=complete(s,3,day,false,true);
    assert.equal(s.due,due);
    assert.equal(s.mask,4);
    assert.equal(pending(english,{112:s},due-1).length,0);
    assert.equal(pending(english,{112:s},due)[0].lesson,3);
  }
  s=complete(attempt(s,3),3,112,true,true);
  assert.equal(s.due,113);
  assert.equal(s.streak,0);
});
