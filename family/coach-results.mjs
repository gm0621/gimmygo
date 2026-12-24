import {methods} from '../tutor/memory.mjs?v=78';

// A hint on an incorrect answer must not also subtract a correct answer.
// Old rounds may have only aggregate counts. Never invent a per-item match.
export function independent({right,hints,prompts,hinted,mistakes}){
  if(!hints||!right)return right;
  if(right===3)return 3-hints;
  if(hints===3)return 0;
  if(!Array.isArray(prompts)||!Array.isArray(hinted)||prompts.length!==3||hinted.length!==3||
    !hinted.every(v=>typeof v==='boolean')||hinted.filter(Boolean).length!==hints||
    new Set(prompts).size!==3||!Array.isArray(mistakes))return null;
  const missed=new Set(mistakes.map(m=>m.prompt));
  if(missed.size!==3-right||[...missed].some(prompt=>!prompts.includes(prompt)))return null;
  return prompts.filter((p,i)=>!hinted[i]&&!missed.has(p)).length;
}

// Compare completed, same-concept sets since consent, within the latest
// 30 days. No cross-subject averages and no conclusions from one attempt.
export function methodReport(rows){
  const groups=new Map();
  for(const {method,solo} of rows){
    if(!Object.hasOwn(methods,method)||!Number.isInteger(solo)||solo<0||solo>3)continue;
    const stat=groups.get(method)||{label:methods[method],rounds:0,solo:0};
    stat.rounds++;
    stat.solo+=solo;
    groups.set(method,stat);
  }
  const results=[...groups.values()].sort((a,b)=>b.solo*a.rounds-a.solo*b.rounds||b.rounds-a.rounds);
  const [first,second]=results;
  const tied=second&&first.solo*second.rounds===second.solo*first.rounds;
  const sparse=results.some(t=>t.rounds<2);
  const leader=second&&!tied&&!sparse?first.label:null;
  const suggestion={
    [methods.v]:'下次先畫圖或排出關鍵字卡，讓孩子指出線索。',
    [methods.s]:'下次一次只問一小步，等孩子說出理由再往下。',
    [methods.e]:'下次先示範一題，再讓孩子獨立試另一題。'
  };
  const advice=!first?'缺少逐題提示紀錄，暫時無法比較。':
    !second?'只試過「'+first.label+'」，多試另一種教法後再比較。':
    sparse?'有教法只試過一回，先多練幾次再比較。':
    tied?'目前有幾種教法的獨立答對率相同，讓孩子選喜歡的方式。':
    '用「'+leader+'」後，獨立答對率最高。'+suggestion[leader];
  return {results,leader,advice};
}

export function changeInSolo({first,last,comparable}){
  if(!Number.isInteger(last.solo))return '缺少逐題提示紀錄，這回只列答對和提示題數。';
  const end='這回獨立答對 '+last.solo+'/3 題。';
  if(!first)return end+'同一組還沒有可比較的前次紀錄。';
  if(!Number.isInteger(first.solo))return end+'上回的提示紀錄不完整，暫時無法比較。';
  const diff=last.solo-first.solo;
  const delta=diff?'自己'+(diff>0?'多':'少')+'答對 '+Math.abs(diff)+' 題':'獨立答對的題數相同';
  return '獨立答對　'+comparable+' '+first.solo+'/3 → '+(comparable==='上次'?'這回':'最後一回')+' '+last.solo+'/3，'+delta+'。';
}

export function methodCard(report,text,escape){
  const heading='哪種教法最有幫助？';
  const caption='只看同一觀念近 30 天的練習，從開啟通知後開始計算。每回 3 題，答對且沒用提示才計入。';
  text.push(heading,report.advice,caption);
  const bars=report.results.map(({label,rounds,solo})=>{
    const pct=Math.round(solo*100/(rounds*3));
    const line=label+' · '+rounds+' 回';
    const score=solo+'/'+rounds*3+' 題（'+pct+'%）';
    text.push(line+'　獨立答對 '+score);
    return `<div style="margin-top:12px;font-size:15px"><b>${label}</b> · ${rounds} 回　${score}</div>
      <div style="background:#e2ecec;border-radius:8px;overflow:hidden;height:8px;margin-top:3px">
        <div style="background:${label===report.leader?'#007867':'#5a809f'};height:8px;width:${pct}%"></div></div>`;
  }).join('');
  return `<div style="background:#fff;border-radius:14px;margin:12px 0;padding:14px">
    <b style="color:#006257">${heading}</b><br>${escape(report.advice)}${bars}
    <p style="font-size:13px;color:#516773;margin:12px 0 0">${caption}</p></div>`;
}
