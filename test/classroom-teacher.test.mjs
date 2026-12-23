import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {project,signal} from '../world/repairs.mjs';

const root=new URL('../',import.meta.url);
const read=relative=>readFileSync(new URL(relative,root),'utf8');
test('each lesson recording has a matching envelope and each teacher line has an MP3',()=>{
  const window={};
  for(const file of ['lines','mouth-tracks'])runInNewContext(read('classroom/'+file+'.js'),{window});
  const ids=Object.keys(window.GimmyLines).sort();
  const recordings=dir=>readdirSync(new URL(dir,root)).filter(name=>name.endsWith('.mp3')).sort();
  assert.deepEqual(recordings('classroom/voice'),ids.map(id=>id+'.mp3').sort());
  for(const id of ids)assert.ok(window.GimmyLines[id].trim(),id);
  const expected=['classroom/voice','classroom/audio','school/audio','school/listen',
    'fair/audio','fair/voices','fruit/voice','campus/audio','campus/clips']
    .flatMap(dir=>recordings(dir).map(name=>dir+'/'+name)).sort();
  assert.deepEqual(Object.keys(window.GimmyTracks).sort(),expected);
  for(const [name,track] of Object.entries(window.GimmyTracks)){
    assert.match(track,/^[0-7]+$/,name);
    assert.match(track,/[4-7]/,name);
  }
});

test('every island and grade has a corresponding English listening clue',()=>{
  const window={};
  runInNewContext(read('classroom/lines.js'),{window});
  const clips=new Set(Object.entries(window.GimmyLines).filter(([id])=>id.startsWith('signal-')).map(([,s])=>s));
  for(let s=1;s<=11;s++)for(let day=1;day<=28;day++)for(let grade=1;grade<=6;grade++){
    const {line}=signal(project(s+'-'+day),grade);
    assert.ok(clips.has(line),line);
  }
});

// Drive the same media events used by the lesson players without a sound device.
function stage(){
  let frame;
  const classes={add(){},remove(){},contains(){return true}};
  const node={style:{},setAttribute(){}};
  const svg={classList:classes,dataset:{},isConnected:true,querySelector:()=>node,
    removeAttribute(name){if(name==='data-talking')delete this.dataset.talking}};
  const host={classList:classes,isConnected:true,closest:()=>({querySelector:()=>svg})};
  const reduce={matches:false};
  const window={GimmyTracks:{'school/audio/sample.mp3':'073005'}};
  const document={body:{dataset:{},removeAttribute(){}},baseURI:'https://school.test/game/school/'};
  runInNewContext(read('classroom/teacher.js'),{
    window,document,URL,matchMedia:()=>reduce,performance:{now:()=>0},
    requestAnimationFrame(fn){frame=fn;return 1},cancelAnimationFrame(){frame=null}
  });
  const teacher=window.GimmyTeacher;
  teacher.pose(host,'ask');
  return {teacher,host,face:svg.dataset,reduce,tick:(t=0)=>frame?.(t)};
}
const play=()=>Object.assign(new EventTarget(),{src:'audio/sample.mp3',currentTime:0});
test('mouth follows media time and closes on silence, buffering and interruption',()=>{
  const {teacher,host,face,tick}=stage(),audio=play();
  teacher.watch(audio,host);
  assert.equal(face.talking,undefined);
  audio.dispatchEvent(new Event('playing'));
  audio.currentTime=.042;
  tick();
  assert.equal(face.jaw,'7');
  audio.currentTime=.15;
  tick();
  assert.equal(face.jaw,'0');
  audio.currentTime=.205;
  tick();
  assert.equal(face.jaw,'5');
  audio.dispatchEvent(new Event('waiting'));
  assert.equal(face.jaw,'0');
  audio.dispatchEvent(new Event('playing'));
  tick();
  assert.equal(face.jaw,'5');
  teacher.stop();
  audio.dispatchEvent(new Event('playing'));
  tick();
  assert.equal(face.jaw,'0');
  assert.equal(face.talking,undefined);
});
test('late events cannot replace the current reaction and reduced motion keeps the expression',()=>{
  const {teacher,host,face,tick,reduce}=stage(),old=play(),speech=new EventTarget();
  teacher.watch(old,host);
  teacher.pose(host,'retry');
  teacher.watch(speech,host);
  speech.dispatchEvent(new Event('start'));
  old.dispatchEvent(new Event('ended'));
  tick(75);
  assert.ok(Number(face.jaw)>0);
  speech.dispatchEvent(new Event('pause'));
  assert.equal(face.jaw,'0');
  speech.dispatchEvent(new Event('resume'));
  tick(70);
  assert.ok(Number(face.jaw)>0);
  speech.dispatchEvent(new Event('end'));
  assert.equal(face.jaw,'0');
  reduce.matches=true;
  teacher.pose(host,'proud');
  teacher.watch(old,host);
  old.currentTime=.05;
  old.dispatchEvent(new Event('playing'));
  tick();
  assert.equal(face.jaw,'0');
  assert.equal(face.feeling,'proud');
  old.dispatchEvent(new Event('ended'));
  assert.equal(face.talking,undefined);
});
