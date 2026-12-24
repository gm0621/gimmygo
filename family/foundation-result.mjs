import {gameName} from './reteach.mjs?v=91';
import {lessonLabel} from './foundations.mjs?v=89';
import {independent} from './coach-results.mjs?v=89';
import {recoveryLesson} from './recall-coach.mjs?v=91';
import {similarPool} from '../school/similar.mjs?v=39';

// Keep the names of completed games separate from the *next* suggestion.
// Group repeats by activity and skill, keeping the latest check last. This
// stays bounded even if many attempts arrive in the same delivery window.
function includeGame(previous,name,label,p,before,guide){
  const games=previous?.games||[];
  if(!name)return games;
  const prior=games.find(g=>g.name===name&&g.label===label);
  return [...games.filter(g=>g!==prior),{name,label,count:(prior?.count||0)+1,
    before,after:independent(p),right:p.right,hints:p.hints,guide}];
}

// Snapshot the point immediately BEFORE the intervention, even if earlier
// ordinary rounds are in this same email. The vote window is consent-bound.
// note.practice is still the last attempt for this exact notebook item.
export function teachingResult(note,p,prior,coaching,existing,lastEligible){
  const label=lessonLabel(p.coach);
  if(!label)return;
  const prev=note.practice;
  const game=gameName(p.coach);
  if(p.coach.game!=null&&!game)return;
  const comparable=prev&&prev.coach?.topic===p.coach.topic&&!prev.success&&
    (game?prev===lastEligible:prior?.includes(prev)&&prev.right<3);
  const source=!game&&comparable&&recoveryLesson(note,prev,prior,similarPool(note.unit,note.item));
  const match=source&&source.path===p.coach.path&&source.step===p.coach.basic;
  const before=comparable?independent(prev):null;
  const names=game?['第一顆星','第二顆星','回到原題']:match?[...source.steps.map(t=>t.name),'回到原題']:['第一個小任務','第二個小任務','回到原題'];
  const retries=p.guideRetries;
  const index=retries.indexOf(Math.max(...retries));
  const guide=retries[index]?'「'+names[index]+'」重試了 '+retries[index]+' 次，最後完成 3 步。':
    '3 步引導都一次答對。';
  const first=existing||{
    before,
    label,
    original:game&&comparable?(prev.right<3?'上回還有 '+(3-prev.right)+' 題答錯，這次換個方法練。':
      '上回有 '+prev.hints+' 題用過提示，這次換個玩法試試。'):match&&source.identified?source.observed:
      match?'先前沒有固定出錯的步驟，這次從基礎確認。':'先前的步驟紀錄不足，這次先看實際作答。',
    identified:!!(match&&source.identified)
  };
  const games=includeGame(existing,game,label,p,before,guide);
  return {...first,rounds:(existing?.rounds||0)+1,guide,...(games.length?{games}:{}),
    lesson:game?'玩「'+game+'」拆解「'+label+'」，再挑戰 3 道類似題。':match?'「'+names[0]+'」→「'+names[1]+'」→ 回到原題。':'先練「'+label+'」，再回到原題。',
    home:match?{ask:source.ask,help:source.help,check:source.check}:{ask:coaching.ask,check:coaching.check}};
}

// Treat synced strings only as selectors. Descriptions come from the
// original public bank, never from a child's free text or stored answer.
function englishClue(note,p){
  if(!note.unit.endsWith('.height')||!Array.isArray(p.prompts)||p.prompts.length!==3||
    !Array.isArray(p.hinted)||p.hinted.length!==3||p.hinted.some(x=>typeof x!=='boolean')||
    p.hinted.filter(Boolean).length!==p.hints||new Set(p.prompts).size!==3)return;
  const pool=similarPool(note.unit,note.item),bad=new Set(p.mistakes.map(m=>m.prompt));
  if(bad.size!==3-p.right||[...bad].some(x=>!p.prompts.includes(x)))return;
  const words={strong:'強壯的',thin:'瘦瘦的',short:'矮個子',tall:'高個子'};
  const rows=p.prompts.map((text,i)=>{
    const q=pool.find(t=>t.prompt===text),v=q?.voice;
    const word=v?.match(/(?:Lily is |He's |I'm )(strong|thin|tall|short)\.$/)?.[1];
    if(!word||words[word]!==q.choices[q.correct])return;
    return {word,pair:v.includes('Lily is '),miss:bad.has(text),hint:p.hinted[i]};
  });
  const focus=rows.find(r=>r?.miss)||rows.find(r=>r?.hint);
  if(!focus?.pair)return;
  const single=rows.filter(r=>r&&!r.pair&&!r.miss&&!r.hint).map(r=>r.word);
  if(!single.length)return;
  const other=focus.word==='strong'?'thin':'strong';
  return {
    strength:'只描述一個人時，孩子能自己認出 '+[...new Set(single)].join('、')+'。',
    target:'同時出現 Ben 和 Lily 時，'+(focus.miss?'還沒選對 Lily 的特徵。':'用了提示才選對 Lily 的特徵。')+'下一步練習把人名和形容詞配在一起。',
    home:{ask:'念「Ben is '+other+'. Lily is '+focus.word+'.」問「現在要找 Lily，哪個字是在說她？」',
      help:'先遮住 Ben 那一句，讓孩子用手指從 Lily 讀到 '+focus.word+'，再把兩句放回來。',
      check:'孩子能回答 '+focus.word+'（'+words[focus.word]+'）。改念「Lily is '+other+'. Ben is '+focus.word+'.」能改答 '+other+'，就抓到人名了。'}
  };
}

export function finishResult(result,note,p,support){
  const solo=independent(p),clue=englishClue(note,p);
  const after=Number.isInteger(solo)?solo:null;
  const passed=p.right===3&&p.hints===0;
  const successText=note.unit.endsWith('.m96')?'把紙帶分成更小格後，孩子能自己選出等值分數。這回 3 題都答對了。':
    '這回換了 3 題，孩子都能自己答對。隔幾天再確認是否記得。';
  const strength=passed?successText:
    clue?.strength||(after?'這回有 '+after+' 題能自己答對，其他題還需要練習。':
      '孩子已跟著引導完成任務，還要再確認能否獨立運用。');
  const target=passed?'':clue?.target||(p.right===3?'每題都答對了，其中 '+p.hints+' 題用過提示。下一回先不看提示，讓孩子自己說出解法。':
    '這回還有 '+(3-p.right)+' 題答錯。'+(support?.focus||'下一次先請孩子說出解題的第一步。'));
  const next=support?.basic&&support.upcoming?support:result.home;
  const home=clue?.home||{ask:next.ask,check:next.check,...(next.help?{help:next.help}:{})};
  const last=result.games?.at(-1);
  const gameCheck=last&&last.name===gameName(p.coach)&&last.label===lessonLabel(p.coach);
  return {...result,after,right:p.right,hints:p.hints,passed,strength,target,home,...(gameCheck?{gameCheck:true}:{})};
}

function gamePanel(result,prefix,text,escape){
  const {games,passed,strength,target,home,gameCheck}=result;
  const blocks=games.map((g,i)=>{
    const heading=(i===0?prefix:'')+g.name+(g.count>1?' · '+g.count+' 回，列最後一回':'');
    const task='這回補練「'+g.label+'」';
    const known=Number.isInteger(g.after);
    const score=known?(Number.isInteger(g.before)?'上回 '+g.before+'/3 → ':'')+'遊戲後 '+g.after+'/3':'逐題紀錄不足，無法計算獨立答對題數';
    const evidence='答對 '+g.right+'/3 題，'+(g.hints?'有 '+g.hints+' 題用過提示。':'沒有用提示。');
    const progress=Number.isInteger(g.before)&&known&&g.after!==g.before?
      '比上回自己'+(g.after>g.before?'多':'少')+'答對 '+Math.abs(g.after-g.before)+' 題。':'';
    text.push(heading,task,g.guide,'獨立答對　'+score,evidence+progress);
    return `<div style="margin-bottom:10px">
      <b style="font-size:18px;color:#164963">${escape(heading)}</b><br>${escape(task)}
      <div style="font-size:14px;color:#4f6a7d">${escape(g.guide)}</div>
      <div style="margin-top:9px;border-radius:12px;background:#edf5fd;padding:10px 12px;color:#164963">
        <b>獨立答對</b><br><b style="font-size:17px">${escape(score)}</b>
        <div style="font-size:14px">${escape(evidence+progress)}</div>
      </div></div>`;
  }).join('');
  const tips=gameCheck?[
    [passed?'這次能自己完成':'已經做得到',strength],
    ...(target?[['還要加強',target]]:[]),
    ['在家問一句',home.ask],
    ...(!passed&&home.help?[['卡住時',home.help]]:[]),
    ['換題確認',home.check]
  ]:[];
  for(const [title,body] of tips)text.push(title+'　'+body);
  return '<div style="background:#fff;margin:10px 0;border-radius:15px;padding:14px;font-size:15px">'+blocks+
    tips.map(([title,body])=>'<div style="margin-top:10px"><b style="color:'+(title==='還要加強'?'#89450a':'#00695f')+'">'+title+'</b><br>'+escape(body)+'</div>').join('')+'</div>';
}

export function resultPanel(result,prefix,text,escape){
  const games=result.games?.length?gamePanel(result,prefix,text,escape):'';
  if(result.gameCheck)return games;
  const {label,identified,original,before,after,right,hints,rounds,lesson,guide,strength,target,home,passed}=result;
  const comparable=Number.isInteger(before)&&Number.isInteger(after);
  const delta=comparable?after-before:null;
  const gain=!comparable?'逐題紀錄不足，這次先不比較進步幅度。':delta===0?'獨立答對題數持平。':
    '自己'+(delta>0?'多':'少')+'答對 '+Math.abs(delta)+' 題。';
  const score=comparable?'引導前 '+before+'/3 → 引導後 '+after+'/3':
    Number.isInteger(after)?'引導後 '+after+'/3':'引導後獨立答對題數不明';
  const details='這回答對 '+right+'/3 題，'+(hints?'有 '+hints+' 題用過提示。':'沒有用提示。');
  const heading=(identified?'原本卡在':'這次補練')+'「'+label+'」';
  const trend=(rounds>1?'這次共完成 '+rounds+' 回基礎引導。最後一回的步驟是':'')+lesson+guide;
  const tips=[
    ['這次怎麼學',trend],
    [passed?'本次已理解':'已經做得到',strength],
    ...(target?[['還要加強',target]]:[]),
    ['在家陪練 · 先問一句',home.ask],
    ...(!passed&&home.help?[['如果答不出來',home.help]]:[]),
    ['換個例子確認',home.check]
  ];
  text.push(prefix+heading,original,'獨立答對　'+score,gain,details);
  for(const [title,body] of tips)text.push(title+'　'+body);
  return games+`<div style="background:#fff;margin:12px 0;border-radius:15px;padding:14px;font-size:15px">
    <b style="color:#164963;font-size:17px">${escape(prefix+heading)}</b>
    <div style="margin-top:4px">${escape(original)}</div>
    <div style="padding:12px 10px;background:#eff6fb;border-radius:12px;margin-top:12px;text-align:center;color:#164963">
      <b>獨立答對</b><br><b style="font-size:16px">${comparable?
        '<span style="white-space:nowrap">引導前 '+before+'/3 →</span> <span style="white-space:nowrap">引導後 '+after+'/3</span>':score}</b>
      <div style="font-weight:bold;color:${delta>0?'#00695f':'#164963'}">${gain}</div>
      <div style="font-size:14px">${details}</div>
    </div>
    ${tips.map(([title,body])=>'<div style="margin-top:12px"><b style="color:'+(title==='還要加強'?'#89450a':'#00695f')+'">'+title+'</b><br>'+escape(body)+'</div>').join('')}
  </div>`;
}
