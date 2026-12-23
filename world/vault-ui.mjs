import {team,bond,pairKey,crew} from './partners.mjs?v=66';
import {duets} from './duets.mjs?v=66';
import {stories,runes,enter,correct,advance,stageOf} from './vaults.mjs?v=66';
import {face,token,vista,look,guardian} from './vault-art.mjs?v=66';
import {fuse} from './aid.mjs?v=66';

const $=id=>document.getElementById(id);
const button=(cmd,label,cls='')=>`<button class="${cls}" data-vault="${cmd}">${label}</button>`;
const main=(cmd,label)=>button(cmd,label,'vaultMain');
const teamName=key=>duets.get(key).ids.map(n=>team[n].name).join(' × ');
const head=(title,tag)=>`<div class="syncHeading"><h2 tabindex="-1">${title}</h2><strong>${tag}</strong></div>`;
const steps=['尋找符文','交換領隊','星力護盾','記憶封印'];
const chime=()=>window.dispatchEvent(new Event('gimmy-chime'));
const prizes=v=>`<div class="vaultSpoils">
  <div>${look(v)}<div><small>限定造型</small><b>${v.look}</b></div></div>
  <div>${WorldArt.furniture(v.item)}<div><small>小屋家具</small><b>${v.gift}</b></div></div>
</div>`;

export function makeVault({getLog,getGrade,show,openDuo,openKeeper,back,update,change,issue,sheet}){
  let key,v,story,run,pick,power,sequence,relay,filter='all',page;
  const chosen=()=>pairKey(crew(getLog()))===key;
  const display=(id,html)=>{page=id;show('vault',`<div id="vaultPage" data-scene="${id}">${html}</div>`)};
  const identify=code=>{
    key=stories.has(code)?code:pairKey(crew(getLog()))||'1-2';
    v=Island.vaults[key];story=stories.get(key);
  };
  function open(code,album=false){
    identify(code);filter='all';run=null;
    if(album)book();else intro();
  }
  function intro(){
    run=null;
    const log=getLog(),step=stageOf(log,key),stats=bond(log,key),active=chosen();
    const grade=['','一','二','三','四','五','六'][getGrade()];
    const locked=step===-1;
    const links=`<div class="syncTools">${button('bond','搭檔默契')}${button('book','副本圖鑑 ›')}</div>`;
    const play=step===4?main('treasure','重溫結局與獎勵 ›'):locked?main('try','試玩完整副本 ›'):
      !active?main('pair','換這兩位同行 ›'):main('play',step?'接著玩 · '+steps[step]+' ›':'進入副本 ›');
    display('intro',`${head(story.title,'雙人副本')}
      ${vista(v,-1)}
      <div class="vaultTeam"><b>${teamName(key)}</b><strong>默契 Lv.${stats?.level||1}</strong></div>
      <p class="vaultText">${story.intro}</p>
      <div class="vaultTrail">${steps.map((s,i)=>`<div class="${step>i?'lit':''}"><i>${step>i?'✓':i+1}</i>${s}</div>`).join('')}</div>
      ${prizes(v)}
      <p class="vaultNote">${locked?'試玩不存檔。滿 10 點再組隊通關，就能領獎。':step===4?'已通關！造型和家具都可以重複使用。':active?'小'+grade+'挑戰 · 過關自動存檔，可以隨時接著玩。':'這組已滿級，組隊後就能繼續。'}</p>
      ${play}${links}`);
  }
  function book(){
    const log=getLog(),rows=[...stories.keys()].map(code=>({code,n:stageOf(log,code)}));
    const total=rows.filter(r=>r.n===4).length;
    const visible=rows.filter(({code,n})=>filter==='all'||(filter==='got'?n===4:filter==='next'?n>=0&&n<4:duets.get(code).ids.includes(+filter)));
    display('book',`${head('雙星副本圖鑑','通關 '+total+' / 55')}
      <div class="syncFilter">${button('home','回同行搭檔','vaultLink')}
        <select id="vaultFilter" aria-label="篩選雙人副本"><option value="all">全部搭檔</option><option value="got">已通關</option><option value="next">滿級待挑戰</option>
        ${team.slice(1).map(p=>`<option value="${p.n}">${p.name}</option>`).join('')}</select>
      </div>
      <div class="vaultList">${visible.map(({code,n})=>{
        const realm=Island.vaults[code],done=n===4;
        return `<button data-route-key="${code}" class="${done?'cleared':''}">
          <span>${done?guardian(realm,true):look(realm)}</span>
          <b>${stories.get(code).title}</b><small>${teamName(code)}</small>
          <em>${done?'領取與換裝':n<0?'試玩 ›':n?'第 '+(n+1)+' 關 ›':'可挑戰 ›'}</em></button>`;
      }).join('')}</div>
      ${visible.length?'':'<p>還沒有符合的副本。切回「全部搭檔」選一組試玩吧！</p>'}`);
    $('vaultFilter').value=filter;
    $('vaultFilter').onchange=e=>{filter=e.target.value;book();$('vaultFilter').focus()};
  }
  function begin(trial){
    run=enter(getLog(),key,getGrade(),trial);
    if(!run)return intro();
    chime();round();
  }
  function round(previous){
    pick=null;power=0;sequence=[];
    const {q,stage:n,trial,replay}=run,t=duets.get(key),[a,b]=t.ids;
    const leader=n%2?b:a,other=n%2?a:b;
    const title=n<2?steps[n]:n===2?'隱藏 Boss 現身！':'最後一層封印';
    const question=q.prompts[n];
    const instruction=[
      team[leader].name+'找圖案，交給'+team[other].name+'打開第一道鎖。',
      '第一道鎖開了！換'+team[leader].name+'傳第二枚符文。',
      v.boss+'被封印困住了。調整星力，擊破護盾！',
      '護盾破了！依英文順序點三枚符文，救出'+v.boss+'。'
    ][n];
    const controls=n===2?`<div class="vaultCounter">${button('minus5','−5')}${button('minus','−1')}<output id="vaultPower" aria-live="polite">0</output>${button('plus','＋1')}${button('plus5','＋5')}</div>
      <div id="vaultStars" aria-hidden="true"></div>`:
      `${n===3?'<div class="vaultSequence"><span id="vaultSeq"></span>'+button('undo','退一格')+'</div>':''}
      <div class="vaultTiles">${q.tiles.map(id=>`<button data-rune="${id}" aria-pressed="false">${token(id)}<b>${runes[id][1]}</b></button>`).join('')}</div>`;
    display('challenge',`${head(title,(trial?'試玩':replay?'重玩':'進度')+' · '+(n+1)+'/4')}
      ${vista(v,n,q.path.slice(0,Math.min(n,2)))}
      <div class="vaultDuo">${face(leader)}<span><b>${t.skill}</b><small>${team[leader].name} → ${team[other].name}</small></span>${face(other)}</div>
      <p class="vaultDirection">${instruction}</p>
      <div class="vaultPrompt"><strong>${question}</strong>${n!==2&&window.speechSynthesis&&window.SpeechSynthesisUtterance?button('read','▶ 聽英文'):''}</div>
      ${controls}<div role="status" id="vaultFeedback"></div>
      ${main('submit',n<2?'✦ 合體互傳給'+team[other].name:n===2?'✦ 發射雙星能量':'✦ 合體解除封印')}
      <details id="vaultSkills"><summary>✦ ${t.skill} · 滿級合體工具</summary><div id="vaultAid"></div></details>
      <div class="syncTools">${button('hint','給我提示')}${button('intro','回副本入口')}</div>`);
    relay=fuse($('vaultAid'),t,question,4);
    if(previous!==undefined)relay.pass(1-n%2,previous);
    if($('vaultAid').querySelector('.swapLead').getAttribute('aria-pressed')!==String(!!(n%2))){
      $('vaultAid').querySelector('.swapLead').click();
    }
    repaint();
  }
  function repaint(){
    const n=run.stage;
    if(n===2){
      $('vaultPower').textContent=power;
      $('vaultStars').innerHTML=Array.from({length:power},(_,i)=>`<i class="${i%10>=5?'sky':''}">★</i>`).join('');
      for(const [cmd,delta] of Object.entries(deltas))$('vaultPage').querySelector('[data-vault="'+cmd+'"]').disabled=power+delta<0||power+delta>30;
    }else{
      for(const b of $('vaultPage').querySelectorAll('[data-rune]')){
        const id=+b.dataset.rune;
        b.setAttribute('aria-pressed',String(n===3?sequence.includes(id):pick===id));
        b.disabled=n===3&&(sequence.length===3||sequence.includes(id));
      }
      if(n===3){
        $('vaultSeq').innerHTML=[0,1,2].map((i)=>`<span aria-label="${runes[sequence[i]]?.[1]||'空格'}">${tokenOrSlot(sequence[i],i)}</span>`).join('');
        $('vaultPage').querySelector('[data-vault=undo]').disabled=!sequence.length;
      }
    }
    $('vaultPage').querySelector('[data-vault=submit]').disabled=n===2?!power:n===3?sequence.length!==3:pick===null;
  }
  const tokenOrSlot=(id,i)=>id===undefined?String(i+1):token(id);
  const deltas={minus5:-5,minus:-1,plus:1,plus5:5};
  function hint(wrong=false){
    const {q,stage:n}=run;
    const clue=n===2?q.hint:n===3?'由左到右依序放入'+q.order.map(id=>runes[id][1]).join('、')+'。':
      '找找看「'+runes[q.path[n]][0]+'」，它是'+runes[q.path[n]][1]+'。';
    $('vaultFeedback').textContent=(wrong?'再試試！':'')+clue;
  }
  function submit(){
    const {q,stage:n,trial,replay}=run;
    const value=n===2?power:n===3?sequence:pick;
    const sent=relay.pass(n%2,n===3?sequence.map(id=>runes[id][0]).join(' → '):n<2?runes[pick][0]:String(power));
    if(!correct(q,n,value)){
      if(n===3){sequence=[];repaint()}
      hint(true);
      if(n<2)$('vaultFeedback').textContent=team[duets.get(key).ids[1-n]].name+'收到「'+sent+'」。'+$('vaultFeedback').textContent;
      return;
    }
    if(!trial&&!replay&&!update(data=>advance(data,run,value)))return issue();
    chime();
    run.stage++;
    if(run.stage===4)return ending(trial);
    round(sent);
  }
  function ending(trial=false){
    const wearing=getLog().suit==='vault-'+key;
    display('end',`${head(trial?'試玩成功！':'星門重新亮起！',trial?'不存檔':'已通關')}
      ${vista(v,4)}
      <p class="vaultText">${story.end}</p>${prizes(v)}
      ${trial?'<p class="vaultNote">這次是試玩。兩位三心好友一起累積 10 點默契後，正式通關就能帶走兩份禮物。</p>'+main('bond','查看默契與組隊 ›'):
        `<div class="vaultClaims">${button('wear',wearing?'換回日常穿搭':'穿上限定造型')}${button('place','布置小屋')}</div><div id="vaultOutfit" role="status"></div>`}
      ${button('keeper',trial?'試玩守護者技能 ›':getLog().keepers?.[v.zone+1]?'查看守護者成長 ›':'♥ 邀請'+v.boss+'成為夥伴 ›','vaultBanner')}
      <div class="syncTools">${button(trial?'try':'play','再玩一次')}${button('book','副本圖鑑')}${button('intro','回入口')}</div>`);
  }
  function click(b){
    const d=b.dataset,cmd=d.vault;
    if(d.routeKey){identify(d.routeKey);intro();return}
    if(cmd==='intro')return intro();
    if(cmd==='book')return book();
    if(cmd==='home'){identify();intro();return}
    if(cmd==='bond')return back(key);
    if(cmd==='pair')return openDuo(key);
    if(cmd==='play'||cmd==='try')return begin(cmd==='try');
    if(cmd==='keeper')return openKeeper(v.zone+1,key);
    if(cmd==='treasure'&&stageOf(getLog(),key)===4)return ending();
    if((cmd==='wear'||cmd==='place')&&page==='end'&&!run?.trial){
      if(stageOf(getLog(),key)!==4)return issue();
      if(cmd==='wear'){
        const suit='vault-'+key;
        const wearing=getLog().suit===suit;
        if(!change(wearing?'':suit))return issue();
        b.textContent=wearing?'穿上限定造型':'換回日常穿搭';
        $('vaultOutfit').textContent=wearing?'已換回日常穿搭。':'已穿上「'+v.look+'」！可以去小屋布置囉。';
        return;
      }
      sheet.close();
      window.dispatchEvent(new CustomEvent('gimmy-collectible',{detail:'f'+v.item}));
      return;
    }
    if(page!=='challenge')return;
    if(cmd==='hint')return hint();
    if(cmd==='submit')return submit();
    if(cmd==='read'){
      const words=new SpeechSynthesisUtterance(run.q.prompts[run.stage].replaceAll('→',', '));
      words.lang='en-US';words.rate=.78;
      speechSynthesis.cancel();speechSynthesis.speak(words);return;
    }
    if(d.rune!==undefined){
      const id=+d.rune;
      if(run.stage===3)sequence.push(id);
      else pick=id;
    }else if(cmd==='undo')sequence.pop();
    else if(Object.hasOwn(deltas,cmd))power+=deltas[cmd];
    else return;
    $('vaultFeedback').textContent='';
    repaint();
  }
  return {open,click};
}
