// The correction summary and the wider skill history use the same metric.
export function compareGames(rows){
  const totals=new Map();
  for(const {name,solo} of rows){
    const stat=totals.get(name)||{name,rounds:0,solo:0};
    stat.rounds++;
    if(!Number.isInteger(solo)||solo<0||solo>3)stat.solo=null;
    else if(stat.solo!==null)stat.solo+=solo;
    totals.set(name,stat);
  }
  const games=[...totals.values()];
  if(games.length<2)return {games,reason:'single',leader:null};
  const sparse=games.some(g=>g.rounds<2);
  const incomplete=games.some(g=>g.solo===null);
  // Compare exact fractions, not displayed percentages or raw totals.
  const rate=(a,b)=>b.solo*a.rounds-a.solo*b.rounds;
  const [top,second]=[...games].sort(rate);
  const reason=incomplete?'missing':sparse?'sparse':rate(top,second)===0?'tied':'leading';
  return {games,reason,leader:reason==='leading'?top.name:null};
}

// Only show the current correction cycle through the last reported round.
export function gameProgress(rows){
  const last=rows.findLastIndex(row=>row.selected);
  if(last<1)return;
  const current=rows.slice(0,last+1);
  const stats=compareGames(current);
  if(stats.games.length>1)return {rounds:last+1,added:current.filter(r=>r.selected).length,
    first:rows[0].solo,last:rows[last].solo,...stats};
}

export function progressPanel(progress,prefix,text,escape){
  const {first,last,games,rounds,added,leader,reason}=progress;
  const period=prefix+'近 30 天共練 '+rounds+' 回，這次新增 '+added+' 回';
  const known=Number.isInteger(first)&&Number.isInteger(last);
  const diff=last-first;
  const trend=known?'第 1 回 '+first+'/3 → 最近一回 '+last+'/3':'首回或最近一回缺少逐題紀錄';
  const change=!known?'暫時無法計算進步幅度':diff===0?'獨立答對題數持平':
    '獨立'+(diff>0?'多':'少')+'答對 '+Math.abs(diff)+' 題';
  const advice={
    missing:'有些題目缺少提示紀錄，暫時無法比較。',
    sparse:'每款至少玩 2 回再比較，先陪孩子說說解題方法。',
    tied:'目前的獨立答對率並列，先用新例子確認孩子能不能自己解題。',
    leading:'玩完「'+leader+'」後，孩子的獨立答對率最高。'
  }[reason];
  text.push(period,trend+'，'+change+'。','哪款遊戲最有幫助？',advice);
  const bars=games.map(g=>{
    const eligible=Number.isInteger(g.solo);
    const total=3*g.rounds;
    const percent=eligible?Math.round(100*g.solo/total):0;
    const detail=eligible?'獨立答對 '+g.solo+' / '+total+' 題（'+percent+'%）':'逐題紀錄不足';
    const name=g.name+' · '+g.rounds+' 回';
    text.push(name+'　'+detail);
    return `<div style="margin-top:12px">
      <b style="color:${leader===g.name?'#006354':'#203f5b'}">${escape(name)}</b>
      <div style="font-size:14px">${detail}</div>
      ${eligible?'<div style="background:#dfebf2;border-radius:6px;margin-top:4px;height:9px"><div style="height:9px;width:'+percent+'%;border-radius:6px;background:'+(leader===g.name?'#008576':'#5682ae')+'"></div></div>':''}
    </div>`;
  }).join('');
  return `<div style="background:#fff;border-radius:15px;padding:14px;margin:12px 0;font-size:15px">
    <b style="font-size:14px;color:#42647a">${escape(period)}</b>
    <div style="font-size:19px;font-weight:bold;color:#124760">${change}</div>
    <div>${trend}</div>
    <div style="border-top:1px solid #dce9ef;margin-top:12px;padding-top:10px">
      <b style="font-size:17px;color:#124760">哪款遊戲最有幫助？</b><br>${escape(advice)}
      ${bars}
    </div>
  </div>`;
}
