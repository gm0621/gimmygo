import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('../classroom/guide.js',import.meta.url),'utf8');
function room({tts=true,worldMuted=false,blocked=false,lines}={}){
  const spoken=[],clips=[],events={},prefs={},widgets=[];
  let timeout;
  const element=()=>({isConnected:true,classList:{add(){},remove(){}},
    setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},
    querySelector(key){return this[key]??=element()}});
  const document={currentScript:{src:'https://school.test/game/classroom/guide.js?v=test'},body:element(),createElement:element,addEventListener(k,fn){events[k]=fn},
    querySelectorAll(){return widgets.map(w=>w.querySelector('.goAuto'))}};
  const ctx={
    URL,GimmyLines:lines,document,addEventListener(k,fn){events[k]=fn},
    setTimeout(fn){timeout=fn},clearTimeout(){timeout=null},
    localStorage:{
      getItem(k){if(blocked)throw Error('storage');return prefs[k]},
      setItem(k,v){if(blocked)throw Error('storage');prefs[k]=v}
    },
    GimmyStore:{getItem:()=>JSON.stringify({muted:worldMuted})},
    Audio:class{
      constructor(url){this.url=url}
      play(){clips.push(this)}
      pause(){this.paused=true}
    }
  };
  if(tts){
    ctx.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
    ctx.speechSynthesis={getVoices:()=>[{lang:'zh-TW',name:'test'}],cancel(){},speak(u){spoken.push(u)}};
  }
  ctx.window=ctx;
  runInNewContext(source,ctx);
  const mount=()=>{
    const tell=ctx.GimmyGuide.mount({append(w){widgets.push(w)}});
    const widget=widgets.at(-1);
    const click=key=>widget.querySelector(key).onclick({stopPropagation(){}});
    return {tell,widget,replay:()=>click('.goHear'),toggle:()=>click('.goAuto')};
  };
  return {...mount(),spoken,clips,mount,events,prefs,expire:()=>timeout?.()};
}

test('deliver the prompt, original listening clip, then the action, in that order',()=>{
  const {tell,spoken,clips}=room();
  tell('聽聽看。',{english:'Hello!',src:'audio/1-1.mp3',after:'選一個答案。'});
  assert.equal(spoken[0].lang,'zh-TW');
  assert.equal(spoken[0].voice.name,'test');
  assert.equal(clips.length,0);
  spoken[0].onend();
  assert.equal(clips[0].url,'audio/1-1.mp3');
  assert.equal(spoken.length,1);
  clips[0].onended();
  assert.deepEqual(spoken.map(u=>u.text),['聽聽看。','選一個答案。']);
});
test('answer, mute and page changes invalidate earlier speech and pending clips',()=>{
  const {tell,spoken,clips,events,toggle}=room();
  tell('哪一個？',{src:'a.mp3'});
  tell('再試試看。');
  spoken[0].onend();
  assert.equal(clips.length,0);
  tell('',{src:'b.mp3',after:'點選。'});
  const late=clips[0].onended;
  toggle();
  assert.ok(clips[0].paused);
  late();
  assert.equal(spoken.length,2);
  toggle();
  const old=clips[1].onended;
  events.pagehide();
  old();
  assert.equal(spoken.length,2);
});
test('manual replay is independent of automatic speech and learning data',()=>{
  const {tell,toggle,replay,mount,prefs,spoken}=room({worldMuted:true});
  tell('一');replay();tell('二');
  assert.deepEqual(spoken.map(u=>u.text),['一']);
  const modal=mount();
  modal.tell('三');
  modal.toggle();
  assert.equal(spoken[1].text,'三');
  toggle();
  assert.equal(modal.widget.querySelector('.goAuto')['aria-pressed'],'false');
  assert.deepEqual(prefs,{'gimmygo.guide.v1':'off'});
});
test('unavailable voice or blocked storage leaves replay and the transcript usable',()=>{
  const {tell,widget,clips,toggle,replay}=room({tts:false,blocked:true});
  let shown=false;
  tell('找一找。',{english:'Blue',src:'blue.mp3',fallback:()=>shown=true});
  assert.equal(clips.length,1);
  clips[0].onerror();
  assert.ok(shown);
  assert.match(widget.querySelector('small').textContent,/文字/);
  toggle();replay();
  assert.equal(clips.length,2);
});
test('missing recordings fall back to English, stalled speech does not skip the audio',()=>{
  const {tell,spoken,clips,expire}=room();
  tell('聽英文。',{src:'x.mp3',english:'Good morning!',after:'點一點。'});
  expire();
  spoken[0].onend();
  assert.equal(clips.length,1);
  clips[0].onerror();
  assert.equal(spoken[1].lang,'en-US');
  spoken[1].onend();
  assert.equal(spoken[2].text,'點一點。');
});
test('read math symbols and use distinct language cues for bilingual feedback',()=>{
  const {tell,spoken}=room();
  tell('1/2 × 4 ＝ 2。請說 Hello! 再試一次。');
  spoken[0].onend();spoken[1].onend();
  assert.deepEqual(spoken.map(u=>u.lang),['zh-TW','en-US','zh-TW']);
  assert.match(spoken[0].text,/2 分之 1 乘以 4 等於 2/);
  assert.equal(spoken[1].text,'Hello!');
  tell('海面下 −2 公尺。');
  assert.match(spoken.at(-1).text,/負2/);
});

test('recorded cues keep their language, original example and response when replayed',()=>{
  const {tell,replay,clips,spoken}=room({lines:{try:'別急。',clue:'想想看。',yes:'做到了！'}});
  tell('想想看。',{mood:'retry',intro:'try',src:'listen/q.mp3',english:'Hello!'});
  const root='https://school.test/game/classroom/voice/';
  assert.equal(clips[0].url,root+'try.mp3');
  clips[0].onerror();
  assert.equal(spoken[0].lang,'zh-TW');
  assert.equal(spoken[0].text,'別急。');
  spoken[0].onend();
  assert.equal(clips[1].url,root+'clue.mp3');
  clips[1].onended();
  assert.equal(clips[2].url,'listen/q.mp3');
  replay();
  assert.equal(clips[2].paused,true);
  assert.equal(clips[3].url,clips[0].url);
  tell('',{mood:'win',intro:'yes'});
  clips[4].onerror();
  assert.ok(spoken[1].rate>spoken[0].rate&&spoken[1].pitch>spoken[0].pitch);
});

test('island clues use recorded English, then fall back to spoken English if necessary',()=>{
  const {tell,spoken,clips}=room({lines:{'signal-1':'Blue, please!'}});
  tell('',{english:'Blue, please!'});
  assert.match(clips[0].url,/voice\/signal-1\.mp3$/);
  clips[0].onerror();
  assert.equal(spoken[0].lang,'en-US');
  assert.equal(spoken[0].text,'Blue, please!');
  tell('',{english:'Blue, please!',src:'original.mp3'});
  assert.equal(clips.at(-1).url,'original.mp3');
});
