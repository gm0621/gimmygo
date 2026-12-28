import {gameHeading,gameRule,gameFollowUp,gameTotal,gameScore} from './weekly-games.mjs?v=95';

// Same scores and copy for the family dashboard, HTML email and plain text.
// The compact version keeps the response links reachable in large families.
export function gameWeekPanel(items,escape,{text=[],compact=false,limit=Infinity,launch,notice=''}={}){
  if(!items.length)return '';
  const total=gameTotal(items);
  let linked=false;
  text.push('',gameHeading,total,gameRule);
  const cards=items.map((item,i)=>{
    const {title,rounds,book,comparison,trend,next,games,leader}=item;
    const label=book+' · '+rounds+' 回';
    const scores=games.map(g=>g.name+' · '+g.rounds+' 回　'+gameScore(g));
    text.push('',title+'　'+label,trend,comparison,'獨立答對',...scores,'下週安排　'+next);
    const href=item.replay&&launch?.(item,i);
    let button='';
    if(href){
      linked=true;
      text.push('立即練習　'+href);
      button=compact||i>=limit?'<br><a style="color:#00695f" href="'+escape(href)+'"><b>立即練習 ›</b></a>':
        '<a class="weeklyPlay" style="display:block;margin-top:12px;text-align:center;color:white;background:#00695f;text-decoration:none;font-weight:bold;border-radius:12px;padding:12px" href="'+escape(href)+'">立即練習 ›</a>';
    }
    if(i>=limit)return href?'<p><b>'+escape(title)+'</b> · 下週安排<br>'+escape(next)+button+'</p>':'';
    if(compact)return '<p><b>'+escape(title)+'</b>　'+escape(label)+'<br>'+escape(trend)+'<br>'+
      scores.map(escape).join('<br>')+'<br>'+escape(comparison)+'<br><b>下週安排</b>　'+escape(next)+button+'</p>';
    const math=item.subject==='math',ink=math?'#294f9c':'#00665a',pale=math?'#edf3ff':'#e5f8ef';
    const bars=games.map((g,j)=>{
      const percent=g.solo===null?null:Math.round(100*g.solo/(g.rounds*3));
      const color=leader===g.name?ink:'#7591a5';
      return `<div style="margin:9px 0;font-size:15px">
        <b style="color:${leader===g.name?ink:'#28465b'}">${escape(scores[j])}</b>
        ${percent==null?'':'<div style="height:8px;background:#e5edf2;border-radius:8px;margin-top:4px"><div style="height:8px;border-radius:8px;background:'+color+';width:'+percent+'%"></div></div>'}
      </div>`;
    }).join('');
    return `<div class="gameWeekCard" style="margin-top:13px;padding:16px 5%;border-radius:17px;border:1px solid #cddfe2;border-top:5px solid ${ink};background:white">
      <div style="color:#496378;font-size:14px">${escape(label)}</div>
      <h4 style="font-size:20px;margin:2px 0;color:${ink}">${escape(title)}</h4>
      <div style="margin:7px 0 12px;font-size:16px;font-weight:bold">${escape(trend)}</div>
      <div style="font-size:14px;color:#496378">每款遊戲後的獨立答對題數</div>${bars}
      <div style="font-size:15px">${escape(comparison)}</div>
      <div style="margin-top:12px;border-radius:12px;padding:11px 13px;background:${pale}">
        <b style="color:${ink}">下週安排</b><br>${escape(next)}${button}
      </div>
    </div>`;
  });
  const more=items.length>limit?'信中先列 '+limit+' 個觀念，其他請看家庭中心的完整週報。':'';
  const action=linked?(notice||gameFollowUp):items.some(t=>t.replay)?'請從最新的遊戲成果信繼續練習，或到錯題本練類似題。':'';
  if(action)text.push(action);
  return `<div class="gameWeek" style="margin:20px 0;line-height:1.6">
    <h3 style="margin:0;font-size:21px;color:#143f58">${gameHeading}</h3>
    <b style="color:#00695f">${total}</b>
    <div style="font-size:14px;color:#476072;margin-top:5px">${gameRule}</div>
    <div class="gameWeekGrid">${cards.join('')}</div>
    ${more||action?'<div style="font-size:15px;margin-top:11px;color:#355466">'+escape(more+action)+'</div>':''}
  </div>`;
}
