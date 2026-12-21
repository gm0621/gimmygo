import test from 'node:test';
import assert from 'node:assert/strict';
import {previewFor} from '../supabase/functions/weekly-mail/preview.mjs';
import {createHandler} from '../supabase/functions/weekly-mail/service.mjs';
import {sampleWeek,sampleFollowUp} from '../family/sample-week.mjs';
import {iso,report} from '../family/week.mjs';
import {guides} from '../family/coach.mjs';

const sample=sampleWeek(Date.parse('2026-12-28T00:00:00+08:00'));
const previous=report(sample.events,sample.now);
const start=iso(previous.range.start+7);
const [shape,height,fraction]=guides(previous);
const levels=['mastered','support','retry'];
const context={unit:shape.key,start,events:[],now:sample.now};

test('current preview and the final weekly planner give identical tasks for unchanged evidence',()=>{
  for(const card of [shape,height,fraction])for(const level of levels)for(const scenario of ['solo','help','none']){
    const feedback=[{unit:card.key,updated:sample.now,level,week:iso(previous.range.start)}];
    const {events,now}=sampleFollowUp({...sample,feedback},new Map([[card.key,scenario]]));
    const expected=guides(report(events,now,'','all',feedback)).find(g=>g.key===card.key);
    const preview=previewFor({unit:card.key,start,events,now:now-1},level);
    assert.equal(preview.mode,expected.change.mode);
    assert.equal(preview.cutoff,'1/3');
    for(const key of ['ask','aim','hint','answer','again','check','voice','againVoice']){
      assert.equal(preview[key],expected[key]);
    }
    assert.ok(!preview.scenario);
  }
});

test('early clicks and unrelated practice cannot lead to a false promotion',()=>{
  const beforeMonday=previewFor(context,'mastered');
  assert.equal(beforeMonday.mode,'check');
  const first=Date.parse(start+'T00:00:00+08:00');
  const entry={...sample.events.find(r=>r.unit==='m95'),time:first+1,helped:false};
  const actual={...context,events:[entry],now:first+1};
  assert.equal(previewFor({...actual,now:first},'mastered').mode,'check');
  assert.equal(previewFor(actual,'mastered').mode,'stretch');
  assert.equal(previewFor({...actual,events:[{...entry,publisher:'nani'}]},'mastered').mode,'check');
  assert.equal(previewFor({...actual,events:[{...entry,helped:true}]},'mastered').mode,'clue');
});

test('the fictional samples show distinct previews, with an explicit example scenario',()=>{
  for(const card of [shape,height,fraction]){
    const plans=levels.map(l=>previewFor({...context,unit:card.key},l,true));
    assert.equal(new Set(plans.map(p=>p.ask)).size,3);
    for(const p of plans)assert.match(p.scenario,/模擬/);
  }
});

test('the public reply includes only catalog material, no family context, raw work or link metadata',async()=>{
  const key=crypto.randomUUID();
  const data={...context,events:sample.events.map(r=>({...r,title:'PRIVATE',id:'PRIVATE-'+r.id})),internal:'PRIVATE'};
  const handler=createHandler({env:()=> 'fake',fetcher:async(url,opts)=>{
    const body=JSON.parse(opts.body);
    assert.deepEqual(body,{action:'save_and_preview',payload:{key,level:'mastered'}});
    return Response.json({saved:true,sample:false,name:'PRIVATE',context:data});
  }});
  const response=await handler(new Request('https://example.org/weekly-mail',{method:'POST',
    headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'feedback',key,unit:height.key,level:'mastered',sample:true})}));
  const result=await response.json();
  assert.equal(result.saved,true);
  assert.equal(result.sample,false);
  assert.equal(result.preview.title,shape.title);
  assert.equal(response.headers.get('Cache-Control'),'no-store');
  assert.doesNotMatch(JSON.stringify(result),/PRIVATE|events|wrong|attempts|score|math\.4|learner|evidence/);
  for(const entry of data.events)for(const m of entry.mistakes||[]){
    assert.ok(!JSON.stringify(result).includes(m.prompt));
  }
  assert.ok(!JSON.stringify(result).includes(key));
});
