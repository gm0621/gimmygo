import {taiwanDay} from '../school/retention.mjs?v=34';
import {compareGames} from './game-progress.mjs?v=94';

const day=86400000,week=7*day,shift=8*3600000;

export function weeklyOrigin({weeklyFrom:from,time,answeredAt}){
  return Number.isSafeInteger(from)&&(from+shift)%day===0&&(taiwanDay(from)+3)%7===0&&
    time>=from&&time<from+week&&answeredAt>=from-week&&answeredAt<from+week;
}

// Called only for this child's validated games since notification consent.
// Use posted time to locate the source report, actual time to order ties.
// A late Sunday game counts towards Monday, even before the date changes.
export function weeklyEvidence(){
  const history=new Map(),selected=new WeakMap();
  function observe(note,event,name,solo,include){
    const {time,answeredAt,weeklyFrom:from,practice}=event;
    const key=JSON.stringify([note.unit,practice.coach.topic]);
    if(!history.has(key))history.set(key,[]);
    const rows=history.get(key);
    const row={time,at:answeredAt,name,solo};
    if(include&&weeklyOrigin(event)){
      const prior=rows.findLast(r=>r.time>=from-week&&r.time<from&&r.at<=answeredAt);
      selected.set(event,{from,before:prior?.solo??null,row});
    }
    rows.push(row);
  }
  function result(rounds){
    const groups=new Map();
    for(const event of rounds){
      const evidence=selected.get(event);
      if(!evidence)continue;
      const {from,before,row}=evidence;
      if(!groups.has(from))groups.set(from,{from,before,rows:[]});
      groups.get(from).rows.push(row);
    }
    return [...groups.values()].map(({from,before,rows})=>{
      const latest=rows.at(-1),{games}=compareGames(rows);
      return {from,before,after:latest.solo,count:rows.length,
        games:games.map(({name,rounds})=>({name,rounds}))};
    });
  }
  return {observe,result};
}

function short(ms){
  const d=new Date(ms+shift);
  return (d.getUTCMonth()+1)+'/'+d.getUTCDate();
}
export function weeklyResultPanel(set,prefix,text,escape){
  return set.weekly.map(({from,before,after,count,games})=>{
    const names=games.map(g=>g.name+' × '+g.rounds+' 回').join('、');
    const title=prefix+'週報推薦遊戲　'+names;
    const dates=short(from-week)+' – '+short(from-day);
    const source='上週最後一回（'+dates+'）';
    const latest=count>1?'這次最後一回':'這次';
    const known=Number.isInteger(before)&&Number.isInteger(after);
    const diff=after-before;
    const change=!known?'沒有足夠的逐題紀錄，這次先不比較。':diff===0?'和上週一樣，獨立答對 '+after+' 題。':
      '比上週獨立'+(diff>0?'多':'少')+'答對 '+Math.abs(diff)+' 題';
    const score=n=>Number.isInteger(n)?n+'/3 題':'紀錄不足';
    const scores=source+'　'+score(before)+' → '+latest+'　'+score(after);
    text.push(title,change,scores);
    const bars=[[source,before,'#6686a0'],[latest,after,'#007d6d']].map(([label,n,ink])=>
      '<tr><td style="padding:6px 0;font-size:14px">'+label+'</td><td align="right" style="font-weight:bold">'+score(n)+'</td></tr>'+
      (Number.isInteger(n)?'<tr><td colspan="2" style="background:#e4edf3;border-radius:5px"><div style="border-radius:5px;height:8px;width:'+Math.round(n*100/3)+'%;background:'+ink+'"></div></td></tr>':'')
    ).join('');
    return '<div class="weeklyResult" style="margin:12px 0;padding:14px;background:white;border-radius:14px;color:#193851">'+
      '<b style="font-size:15px">'+escape(title)+'</b><div style="font-size:19px;font-weight:bold;color:#13556a">'+change+'</div>'+
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="color:#193851">'+bars+'</table></div>';
  }).join('');
}
