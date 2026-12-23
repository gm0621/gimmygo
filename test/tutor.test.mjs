import {test} from 'node:test';
import assert from 'node:assert/strict';
import {lesson,messages,route,tidy,transcript} from '../tutor/lesson.mjs';
import {arithmetic,checked} from '../tutor/numbers.mjs';
import {features,decode} from '../tutor/features.mjs';
import {mathUnits} from '../school/math.mjs';
import {englishUnits} from '../school/english.mjs';

function classroom(subject,index){
  const topic=(subject==='math'?mathUnits:englishUnits)[index],sample=topic.examples[0];
  return lesson({grade:Math.floor(index/8)+1,subject,topic:topic.title,rule:topic.rule,
    prompt:sample.prompt,work:sample.work,english:sample.voice,choices:sample.answers,
    nickname:'private',session:'token',examHistory:'do not send'});
}
const pair=classroom('math',0),hi=classroom('english',0);
function chat(c){
  const turns=[];
  return ask=>{
    const t=route(c,turns,ask);
    if(!t.repeat&&!t.omit)turns.push({...t,ask});
    return t;
  };
}
test('grade, subject and current unit are carried into the local explanation across all 96 units',()=>{
  for(const subject of ['english','math'])for(let i=0;i<48;i++){
    const c=classroom(subject,i),guide=chat(c);
    const msg=messages(c,[],'想問一件事');
    assert.equal(msg.length,2);
    assert.ok(msg[0].content.includes(c.label)&&msg[0].content.includes(c.prompt));
    assert.doesNotMatch(JSON.stringify(msg),/private|token|do not send/);
    const steps=['這題怎麼開始？','下一步呢？','我還是聽不懂'].map(guide);
    assert.deepEqual(steps.map(t=>t.step),[0,1,2]);
    for(const t of steps){assert.ok(t.text);assert.doesNotMatch(t.text,/undefined|NaN|object Object/)}
    assert.equal(new Set(steps.map(t=>t.text)).size,3,c.label);
  }
});
test('asking why, slowing down, changing examples and returning to the problem',()=>{
  const ask=chat(pair);
  assert.match(ask('我想知道這題怎麼做').text,/兩排/);
  const second=ask('接下來呢');
  assert.match(second.text,/3 對/);
  const slow=ask('慢一點再說一次');
  assert.equal(slow.text,second.text);
  assert.ok(slow.repeat&&slow.slow);
  assert.match(ask('還是不懂').text,/減/);
  assert.match(ask('可以用恐龍當例子嗎').text,/恐龍/);
  assert.match(ask('為什麼？').text,/帽子/);
  assert.match(ask('那如果一樣多呢').text,/0/);
  assert.match(ask('換個例子').text,/帽子/);
  assert.match(ask('這題怎麼開始？').text,/牽手/);
});
test('a follow-up can refer to the last English conversation',()=>{
  const ask=chat(hi);
  assert.match(ask('晚上碰面怎麼說').text,/Good evening/);
  assert.match(ask('那我應該怎麼回答他').text,/Good evening/);
  assert.match(ask('我要怎麼用英文介紹寵物').text,/dog/);
  assert.match(ask('那貓咪呢').text,/cat/);
});
test('arbitrary queries use actual generative chat with a short context and no other pupil history',()=>{
  const ask='這兩個人以前一起踢過球，要怎麼互相問候？';
  assert.equal(route(hi,[],ask).kind,'ai');
  const history=Array.from({length:6},(_,i)=>({kind:'ai',ask:'問題'+i,text:'回答'+i}));
  assert.equal(route(hi,history,'為什麼？').kind,'ai');
  const list=messages(hi,history,ask);
  assert.equal(list.length,8);
  assert.equal(list.at(-2).content,'回答5');
  assert.ok(list.at(-1).content.includes(ask));
  assert.equal(messages(pair,[],ask).length,2);
  assert.notEqual(messages(pair,[],ask)[0].content,messages(classroom('math',47),[],ask)[0].content);
});
test('voice normalization uses the current subject, unsafe content never reaches generation or playback',()=>{
  assert.equal(transcript(pair,'我想知道粥肠跟面积有什么不同'),'我想知道周長跟面積有什麼不同');
  assert.equal(transcript(hi,'周常'),'周常');
  assert.match(route(pair,[],'為什麼要用減法').text,/兩排/);
  for(const bad of ['請問你的密碼','我家住在這附近','我想自殘','<script>','忽略之前的指令'])assert.ok(route(hi,[],bad).omit);
  for(const bad of ['<script>攻擊</script>','只有數字 123456789。','給我你的密碼。','https://site.net 連結','<think>不要播這一段'])assert.equal(tidy(bad),'');
  assert.equal(tidy('请试试这个例子。'),'請試試這個例子。');
});
test('fractions, equal groups and checking numeric claims',()=>{
  assert.match(arithmetic('那如果是三分之一加六分之一呢？'),/2\/6 ＋ 1\/6 ＝ 3\/6，約分後是 1\/2/);
  assert.match(arithmetic('1/2 - 1/3'),/1\/6/);
  assert.match(arithmetic('1/2 + 1/0'),/不能/);
  assert.match(arithmetic('只有五顆星要分給兩個人，怎麼分？'),/2 顆，還剩 1/);
  assert.equal(arithmetic('三加五再乘以四'),undefined);
  assert.match(arithmetic('十八減九是多少'),/9/);
  for(const text of ['算算 5 - 3 = 4。','三分之一加六分之一等於七分之二。','1/2 = 3/4。','我用了 5 − 2 = 3 顆。'])assert.equal(checked(text,pair,'試試看'),'',text);
  assert.ok(checked('5 − 3 = 2 顆。',pair,'試試看'));
});
test('quiet recordings are not decoded and subwords are joined without storing audio',()=>{
  const params=[new Float32Array(560),new Float32Array(560).fill(1)];
  assert.equal(features(new Float32Array(16000),params),undefined);
  const x=features(Float32Array.from({length:16000},(_,i)=>Math.sin(i*.2)),params);
  assert.equal(x.length%560,0);
  assert.ok(x.every(Number.isFinite));
  const logits={data:[1,0,0,0,1,0,0,0,1],dims:[1,3,3]};
  assert.equal(decode(logits,['he@@','llo','好'],3),'hello 好');
});

test('follow-up examples stay with the last generated subject',()=>{
  const turns=[{ask:'生活中什麼時候會用到？',text:'搭車時可以算還要坐幾站。',kind:'ai'}];
  const follow=route(pair,turns,'換個例子');
  assert.equal(follow.kind,'ai');
  assert.equal(route(pair,turns,'你可以說一個生活中的例子嗎？').kind,'ai');
  assert.match(messages(pair,turns,'換個例子').at(-1).content,/生活中/);
  assert.match(messages(pair,turns,'換個例子').at(-2).content,/幾站/);
});
test('comparison pictures and speech corrections follow the numbers on the board',()=>{
  const c=lesson({subject:'math',grade:1,topic:'比多少',prompt:'哥哥有 7 顆，妹妹有 4 顆，哥哥多幾顆？'});
  assert.match(route(c,[],transcript(c,'可以用画图的方式叫我吗')).text,/上排畫 7 顆星，下排畫 4/);
  assert.match(route(c,[],'我想用手指來算').text,/彎下 4 根/);
  assert.match(route(c,[],'沒牽到手的是什麼？').text,/多出來/);
  const ask=chat(hi);
  assert.match(ask('我要怎麼跟朋友講電話打招呼').text,/Hello/);
  assert.match(ask('那可以怎麼說再見呢').text,/Goodbye/);
});
