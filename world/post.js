'use strict';
// This ledger is independent from lesson saves and can be reconstructed from
// the postal rewards, daily adventure chests and the receipts for permanent items.
const Post=(()=>{
  const key='gimmygo.post.v1';
  const start=Date.UTC(2026,11,18)/86400000;
  const day=(when=new Date())=>Date.UTC(when.getFullYear(),when.getMonth(),when.getDate())/86400000;
  const date=n=>new Date(n*86400000).toISOString().slice(0,10).replaceAll('-','/');
  const card=n=>((n-start+1)%Letters.length+Letters.length)%Letters.length;
  const grades=['小一','小二','小三','小四','小五','小六'];
  const stock=[
    ...Island.items.flatMap(([label,rule,,price],i)=>rule==='shop'?[{id:'f'+i,label,kind:'家具',i,price}]:[]),
    ...Island.hats.flatMap(([label,rule,price],i)=>rule==='shop'?[{id:'h'+i,label,kind:'頭飾',i,price}]:[])
  ];
  const find=id=>stock.find(p=>p.id===id);
  const count=mask=>Number(!!(mask&1))+Number(!!(mask&2))+Number(!!(mask&4));
  const bonus=30;
  const playBonus=10;
  const playDone=(log,n)=>Object.values(log.arcade?.[n]||{}).some(run=>run.step===3);
  // A child can play at several grades but there is only one prize per Taiwan day.
  function passRound(log,n,grade,step){
    if(!Number.isInteger(n)||n<0||n>999999||!Number.isInteger(grade)||grade<1||grade>6||
      !Number.isInteger(step)||step<1||step>3||step!==(log.arcade[n]?.[grade]?.step||0)+1)return false;
    (log.arcade[n]??={})[grade]={step};
    return true;
  }
  const balance=log=>playBonus*Object.keys(log.arcade||{}).filter(n=>playDone(log,n)).length+bonus*Object.keys(log.chests||{}).length+Object.values(log.days).reduce((sum,m)=>sum+10*count(m),0)-log.owned.reduce((sum,id)=>sum+find(id).price,0);
  function read(raw){
    const log={repairs:{},friends:{},keepers:{},wishkeepers:{},cosmos:{},starPairs:{},starLooks:{},twins:{},auras:{},partner:'',outings:{},duets:{},pennant:'',suit:'',visits:{},arcade:{},days:{},owned:[],grade:1,wall:null,semester:'',chests:{},boss:{},rail:{},railPaths:{},railEndings:{},railReplay:'',sky:{},skyPaths:{},skyEndings:{},skyReplay:'',skyOrigin:'',moon:{},moonPaths:{},moonEndings:{},moonReplay:'',moonOrigin:'',garden:{},gardenPaths:{},gardenEndings:{},gardenReplay:'',gardenOrigin:'',star:{},starPaths:{},starEndings:{},starReplay:'',starOrigin:'',bakery:{},bakeryPaths:{},bakeryEndings:{},bakeryReplay:'',bakeryOrigin:'',clock:{},clockPaths:{},clockEndings:{},clockReplay:'',clockOrigin:'',paper:{},paperPaths:{},paperEndings:{},paperReplay:'',paperOrigin:'',lantern:{},lanternPaths:{},lanternEndings:{},lanternReplay:'',lanternOrigin:'',rain:{},rainPaths:{},rainEndings:{},rainReplay:'',rainOrigin:'',paths:{},endings:{},replay:''};
    if(!raw||typeof raw!=='object')return log;
    // Story repairs are cosmetic. Older saves start with an empty album.
    for(const [id,entry] of Object.entries(raw.repairs||{})){
      if(!/^(?:[1-9]|1[01])-(?:[1-9]|1\d|2[0-8])$/.test(id))continue;
      for(const slot of ['english','math']){
        const {grade,step,stock}=entry?.[slot]||{};
        if(!Number.isInteger(grade)||grade<1||grade>6||![1,2].includes(step))continue;
        const record={grade,step};
        if(slot==='math'&&Number.isInteger(stock)&&stock>=1&&stock<=7)record.stock=stock;
        (log.repairs[id]??={})[slot]=record;
      }
    }
    for(const [n,record] of Object.entries(raw.friends||{})){
      if(/^([1-9]|1[01])$/.test(n)&&[1,2,3].includes(record?.step))log.friends[n]={step:record.step};
    }
    // A single selection (including its start time), and one owner per shared
    // milestone. Merge receipts across devices instead of adding XP counters.
    const ready=n=>friendship(log,+n)===3;
    const validPair=key=>{
      const pair=typeof key==='string'&&/^([1-9]|10)-([2-9]|1[01])$/.exec(key);
      return pair&&+pair[1]<+pair[2]&&ready(pair[1])&&ready(pair[2]);
    };
    const selected=typeof raw.partner==='string'&&/^([1-9]|1[01])(?:\+([1-9]|1[01]))?:[1-9]\d{0,14}$/.exec(raw.partner);
    if(selected&&ready(selected[1])&&(!selected[2]||selected[1]!==selected[2]&&ready(selected[2])))log.partner=raw.partner;
    for(const [key,state] of Object.entries(raw.duets||{})){
      if(!validPair(key)||![1,2].includes(state?.step))continue;
      const story=log.duets[key]={step:state.step};
      // Pair footprints are independent of pre-existing individual stamps.
      for(const [island,visited] of Object.entries(state.islands||{})){
        if(visited===true&&/^([1-9]|1[01])$/.test(island))(story.islands??={})[island]=true;
      }
      if(story.step===2&&state.encore===true)story.encore=true;
    }
    if(validPair(raw.suit)&&log.duets[raw.suit]?.encore)log.suit=raw.suit;
    if(validPair(raw.pennant)&&log.duets[raw.pennant]?.step===2)log.pennant=raw.pennant;
    const taskKey=/^(?:trip-\d{1,6}-(?:english|math|review)|mail-\d{1,6}-[012]|play-\d{1,6}-[123]|boss-\d{1,6}-(?:[1-9]|1[01]))$/;
    for(const [key,owner] of Object.entries(raw.outings||{})){
      const solo=Number.isInteger(owner)&&ready(owner);
      if(!solo&&!validPair(owner))continue;
      if(taskKey.test(key)||
        solo&&key.startsWith('isle-'+owner+'-')&&/^isle-(?:[1-9]|1[01])-(?:[1-9]|1[01])$/.test(key))log.outings[key]=owner;
    }
    // Only restore checkpoints backed by a max-level shared journey.
    const totals={};
    for(const [receipt,owner] of Object.entries(log.outings)){
      if(typeof owner!=='string')continue;
      const gain={boss:6,play:1,trip:2,mail:2}[receipt.split('-')[0]];
      totals[owner]=(totals[owner]||0)+gain;
    }
    for(const [key,story] of Object.entries(log.duets)){
      const step=raw.duets[key].vault?.step;
      if(![1,2,3,4].includes(step)||(totals[key]||0)+Object.keys(story.islands||{}).length<10)continue;
      story.vault={step};
      if(step===4&&raw.suit==='vault-'+key)log.suit=raw.suit;
    }
    // Recruitment is tied to a completed gate, with one crest per species.
    for(const [id,key] of Object.entries(raw.keepers||{})){
      if(/^(?:[1-9]|1[01])$/.test(id)&&validPair(key)&&log.duets[key]?.vault?.step===4&&
        Island.vaults[key]?.zone===+id-1)log.keepers[id]=key;
    }
    const escort=typeof raw.partner==='string'&&/^(?:([1-9]|1[01])\+)?g([1-9]|1[01]):[1-9]\d{0,14}$/.exec(raw.partner);
    if(escort&&log.keepers[escort[2]]&&(!escort[1]||ready(escort[1])))log.partner=raw.partner;
    // Confirm both rescues before accepting a guardian pair or its rewards.
    const paired=typeof raw.partner==='string'&&/^g([1-9]|1[01])\+g([1-9]|1[01]):[1-9]\d{0,14}$/.exec(raw.partner);
    if(paired&&paired[1]!==paired[2]&&log.keepers[paired[1]]&&log.keepers[paired[2]])log.partner=raw.partner;
    const together=(a,b)=>+a<+b&&log.keepers[a]&&log.keepers[b];
    const shared={};
    for(const [key,owner] of Object.entries(raw.outings||{})){
      const duo=typeof owner==='string'&&/^g([1-9]|10)-g([2-9]|1[01])$/.exec(owner);
      if(duo&&together(duo[1],duo[2])&&taskKey.test(key)){
        const pair=duo[1]+'-'+duo[2];
        log.outings[key]=owner;
        shared[pair]=(shared[pair]||0)+{boss:6,play:1,trip:2,mail:2}[key.split('-')[0]];
        continue;
      }
      const g=typeof owner==='string'&&/^(?:([1-9]|1[01])-)?g([1-9]|1[01])$/.exec(owner);
      if(!g||!log.keepers[g[2]]||g[1]&&!ready(g[1]))continue;
      if(taskKey.test(key)||!g[1]&&key.startsWith('isle-'+owner+'-')&&/^isle-g(?:[1-9]|1[01])-(?:[1-9]|1[01])$/.test(key))log.outings[key]=owner;
    }
    for(const [key,story] of Object.entries(raw.twins||{})){
      if(!Object.hasOwn(Island.twins,key)||!together(...key.split('-')))continue;
      const entry={};
      for(const [n,seen] of Object.entries(story?.islands||{})){
        if(seen===true&&/^([1-9]|1[01])$/.test(n)&&key.split('-').every(id=>log.outings['isle-g'+id+'-'+n]))
          (entry.islands??={})[n]=true;
      }
      const total=(shared[key]||0)+Object.keys(entry.islands||{}).length;
      if(story?.step===1&&total>=3||story?.step===2&&total>=8){
        entry.step=story.step;
        if(raw.suit==='twin-'+key)log.suit=raw.suit;
      }
      // The dungeon is a separate branch: max resonance is enough, even
      // when the player hasn't started the two-act wish story.
      const checkpoint=story?.gate?.step;
      if(total>=8&&[1,2,3,4].includes(checkpoint)){
        entry.gate={step:checkpoint};
        if(checkpoint===4){
          for(const n of key.split('-'))if(raw.auras?.[n]===key)log.auras[n]=key;
        }
      }
      if(entry.islands||entry.step||entry.gate)log.twins[key]=entry;
    }
    // Restore wish companions last. Only a validated stage-four clear can
    // grant one, never a trial, a partial checkpoint or an unrelated gate.
    for(const [wish,key] of Object.entries(raw.wishkeepers||{})){
      if(/^(?:[1-9]|1[01])$/.test(wish)&&typeof key==='string'&&log.twins[key]?.gate?.step===4&&
         Island.gates[key]?.zone===+wish-1)log.wishkeepers[wish]=key;
    }
    const wishTeam=typeof raw.partner==='string'&&/^w([1-9]|1[01])(?:\+g([1-9]|1[01]))?:[1-9]\d{0,14}$/.exec(raw.partner);
    if(wishTeam&&log.wishkeepers[wishTeam[1]]&&(!wishTeam[2]||log.keepers[wishTeam[2]]))log.partner=raw.partner;
    for(const [key,owner] of Object.entries(raw.outings||{})){
      const pair=typeof owner==='string'&&/^w([1-9]|10)-w([2-9]|1[01])$/.exec(owner);
      if(pair&&+pair[1]<+pair[2]&&log.wishkeepers[pair[1]]&&log.wishkeepers[pair[2]]&&taskKey.test(key)){
        log.outings[key]=owner;
        shared[owner]=(shared[owner]||0)+{boss:6,play:1,trip:2,mail:2}[key.split('-')[0]];
        continue;
      }
      const w=typeof owner==='string'&&/^w([1-9]|1[01])(?:-g([1-9]|1[01]))?$/.exec(owner);
      if(!w||!log.wishkeepers[w[1]]||w[2]&&!log.keepers[w[2]])continue;
      if(taskKey.test(key)||!w[2]&&key.startsWith('isle-'+owner+'-')&&/^isle-w(?:[1-9]|1[01])-(?:[1-9]|1[01])$/.test(key))log.outings[key]=owner;
    }
    const starTeam=typeof raw.partner==='string'&&/^w([1-9]|1[01])\+w([1-9]|1[01]):[1-9]\d{0,14}$/.exec(raw.partner);
    if(starTeam&&starTeam[1]!==starTeam[2]&&log.wishkeepers[starTeam[1]]&&log.wishkeepers[starTeam[2]])log.partner=raw.partner;
    for(const [key,story] of Object.entries(raw.starPairs||{})){
      if(!Object.hasOwn(Island.starPairs,key))continue;
      const ids=key.split('-');
      if(!ids.every(n=>log.wishkeepers[n]))continue;
      const entry={};
      for(const [n,seen] of Object.entries(story?.islands||{})){
        if(seen===true&&/^([1-9]|1[01])$/.test(n)&&ids.every(id=>log.outings['isle-w'+id+'-'+n]))
          (entry.islands??={})[n]=true;
      }
      const total=(shared['w'+ids.join('-w')]||0)+Object.keys(entry.islands||{}).length;
      if(story?.step===1&&total>=3||story?.step===2&&total>=8){
        entry.step=story.step;
        for(const n of ids)if(raw.starLooks?.[n]===key)log.starLooks[n]=key;
      }
      // The new branch can be cleared before either of the two story acts.
      const floor=story?.galaxy?.step;
      if(total>=8&&[1,2,3,4].includes(floor)){
        entry.galaxy={step:floor};
        if(floor===4)for(const n of ids){
          if(raw.starLooks?.[n]==='nova-'+key)log.starLooks[n]='nova-'+key;
        }
      }
      if(entry.islands||entry.step||entry.galaxy)log.starPairs[key]=entry;
    }
    // Restore only companions tied to an actual four-floor galaxy clear.
    for(const [id,k] of Object.entries(raw.cosmos||{})){
      if(/^(?:[1-9]|1[01])$/.test(id)&&typeof k==='string'&&
         log.starPairs[k]?.galaxy?.step===4&&Island.galaxies[k]?.zone===+id-1)log.cosmos[id]=k;
    }
    const sky=typeof raw.partner==='string'&&/^c([1-9]|1[01])(?:\+w([1-9]|1[01]))?:[1-9]\d{0,14}$/.exec(raw.partner);
    if(sky&&log.cosmos[sky[1]]&&(!sky[2]||log.wishkeepers[sky[2]]))log.partner=raw.partner;
    for(const [key,owner] of Object.entries(raw.outings||{})){
      const c=typeof owner==='string'&&/^c([1-9]|1[01])(?:-w([1-9]|1[01]))?$/.exec(owner);
      if(!c||!log.cosmos[c[1]]||c[2]&&!log.wishkeepers[c[2]])continue;
      if(taskKey.test(key)||!c[2]&&key.startsWith('isle-'+owner+'-')&&/^isle-c(?:[1-9]|1[01])-(?:[1-9]|1[01])$/.test(key))log.outings[key]=owner;
    }
    for(const [n,answer] of Object.entries(raw.visits||{})){
      if(/^([1-9]|1[01])$/.test(n)&&[1,2].includes(answer))log.visits[n]=answer;
    }
    for(const [n,runs] of Object.entries(raw.arcade||{})){
      if(!/^(0|[1-9]\d{0,5})$/.test(n))continue;
      for(const [g,run] of Object.entries(runs||{})){
        if(/^[1-6]$/.test(g)&&[1,2,3].includes(run?.step))(log.arcade[n]??={})[g]={step:run.step};
      }
    }
    if(Number.isInteger(raw.grade)&&raw.grade>=1&&raw.grade<=6)log.grade=raw.grade;
    for(const [n,m] of Object.entries(raw.days||{})){
      if(/^\d{1,6}$/.test(n)&&String(+n)===n&&Number.isInteger(m)&&m>0&&m<8)log.days[n]=m;
    }
    if(typeof raw.semester==='string'&&/^[1-6][12]$/.test(raw.semester))log.semester=raw.semester;
    for(const [n,earned] of Object.entries(raw.chests||{})){
      if(earned===true&&/^\d{1,6}$/.test(n)&&String(+n)===n)log.chests[n]=true;
    }
    for(const [sat,won] of Object.entries(raw.boss||{})){
      if((won===true||typeof won==='string'&&/^g[0-3]$/.test(won))&&saturday(sat))log.boss[sat]=won;
    }
    // A choice and its weekend travel together in the family merge.
    for(let i=0;i<routes.length;i++){
      const value=raw.paths?.[i];
      if(typeof value!=='string'||!/^([01]):[1-9]\d{0,5}$/.test(value)||!saturday(value.slice(2)))break;
      if(i&&+value.slice(2)<=+log.paths[i-1].slice(2))break;
      log.paths[i]=value;
    }
    // Two choices made while catching up can have the same earliest
    // weekend, but never use the same receipt.
    for(const season of Object.keys(seasonBases)){
      const paths=season+'Paths',endings=season+'Endings',bookmark=season+'Replay';
      const guardians=[0,1,2,3].map(i=>'g'+(base(season)+i));
      const source=new RegExp('^[01]{'+base(season)+'}$');
      for(const [sat,won] of Object.entries(raw[season]||{})){
        if(typeof won==='string'&&guardians.includes(won)&&saturday(sat))log[season][sat]=won;
      }
      for(let i=0;i<4;i++){
        const value=raw[paths]?.[i];
        if(typeof value!=='string'||!/^([01]):[1-9]\d{0,5}$/.test(value)||!saturday(value.slice(2)))break;
        if(i&&+value.slice(2)<+log[paths][i-1].slice(2))break;
        log[paths][i]=value;
      }
      for(const [ending,origin] of Object.entries(raw[endings]||{})){
        if(/^[01]{4}$/.test(ending)&&typeof origin==='string'&&source.test(origin))log[endings][ending]=origin;
      }
      const inherited=season+'Origin';
      if(season!=='rail'&&typeof raw[inherited]==='string'&&source.test(raw[inherited]))log[inherited]=raw[inherited];
      const saved=raw[bookmark];
      if(typeof saved==='string'&&source.test(saved.split(':')[0])&&
         /^:[01]{1,4}:[0-3]:[01]{0,4}:([0-9]|1[0-9]|2[0-6]):([01]{4})?$/.test(saved.slice(saved.indexOf(':'))))log[bookmark]=saved;
    }
    for(const [code,earned] of Object.entries(raw.endings||{})){
      if(earned===true&&/^[01]{4}$/.test(code))log.endings[code]=true;
    }
    // Keep the bookmark atomic across devices. The reader validates its
    // source, choices and page against the child's unlocked chapters.
    if(typeof raw.replay==='string'&&/^[01]{1,4}:[0-3]:[01]{0,4}:([0-9]|1[0-9]|2[0-6]):([01]{4})?$/.test(raw.replay))log.replay=raw.replay;
    if(Array.isArray(raw.owned))for(const id of raw.owned)buy(log,id);
    if(Number.isInteger(raw.wall)&&stamps(log)[raw.wall]?.length)log.wall=raw.wall;
    return log;
  }
  // Civil day 0 was a Thursday. Saturday and Sunday share one receipt.
  function weekend(day){
    const sat=day%7===3?day-1:day+(9-day%7)%7;
    return {sat,open:sat<=day,id:((sat-2)/7)%4};
  }
  const routes=[[0,1],[1,2],[2,3],[3,0]];
  const saturday=s=>/^[1-9]\d{0,5}$/.test(s)&&+s%7===2;
  const path=log=>Object.values(log.paths).map(v=>+v[0]);
  function departure(log,day){
    let {sat}=weekend(day);
    const last=Object.values(log.paths).at(-1);
    if(last)sat=Math.max(sat,+last.slice(2)+7);
    while(log.boss[sat])sat+=7;
    return sat;
  }
  function choose(log,day,stage,option){
    if(!Number.isInteger(day)||day<0||!routes[stage]||stage!==path(log).length||![0,1].includes(option))return false;
    log.paths[stage]=option+':'+departure(log,day);
    return true;
  }
  // v42 saved true for a calendar win. New wins record the actual guardian,
  // so changing routes or syncing a second device cannot change past gifts.
  function encounter(log,day){
    const w=weekend(day),receipt=log.boss[w.sat];
    if(receipt)return receipt===true?w:{...w,id:+receipt[1]};
    Object.values(log.paths).forEach((value,stage)=>{
      const start=+value.slice(2);
      if(start<=w.sat){
        w.id=(routes[stage][+value[0]]+(w.sat-start)/7)%4;
        w.stage=stage;
      }
    });
    return w;
  }
  function win(log,day,sat,id=encounter(log,day).id){
    const w=encounter(log,day);
    if(!Number.isInteger(day)||day<0||!w.open||sat!==w.sat||w.id!==id||log.boss[sat])return false;
    log.boss[sat]='g'+id;
    return true;
  }
  const railPath=(log,season='rail')=>Object.values(log[season+'Paths']).map(value=>value[0]).join('');
  const seasonBases={rail:4,sky:8,moon:12,garden:16,star:20,bakery:24,clock:28,paper:32,lantern:36,rain:40};
  const base=season=>seasonBases[season];
  const railBoss=(stage,choice,season='rail')=>base(season)+(stage+Number(choice))%4;
  const canSky=(log,total)=>total>=56&&path(log).length===4&&railPath(log).length===4&&!!log.railEndings[railPath(log)];
  const canMoon=(log,total)=>total>=84&&canSky(log,total)&&railPath(log,'sky').length===4&&!!log.skyEndings[railPath(log,'sky')];
  const canGarden=(log,total)=>total>=112&&canMoon(log,total)&&railPath(log,'moon').length===4&&!!log.moonEndings[railPath(log,'moon')];
  const canStar=(log,total)=>total>=140&&canGarden(log,total)&&railPath(log,'garden').length===4&&!!log.gardenEndings[railPath(log,'garden')];
  const canBakery=(log,total)=>total>=168&&canStar(log,total)&&railPath(log,'star').length===4&&!!log.starEndings[railPath(log,'star')];
  const canClock=(log,total)=>total>=196&&canBakery(log,total)&&railPath(log,'bakery').length===4&&!!log.bakeryEndings[railPath(log,'bakery')];
  const canPaper=(log,total)=>total>=224&&canClock(log,total)&&railPath(log,'clock').length===4&&!!log.clockEndings[railPath(log,'clock')];
  const canLantern=(log,total)=>total>=252&&canPaper(log,total)&&railPath(log,'paper').length===4&&!!log.paperEndings[railPath(log,'paper')];
  const canRain=(log,total)=>total>=280&&canLantern(log,total)&&railPath(log,'lantern').length===4&&!!log.lanternEndings[railPath(log,'lantern')];
  const gates={rail:(log,total)=>total>=28&&path(log).length===4,sky:canSky,moon:canMoon,garden:canGarden,star:canStar,bakery:canBakery,clock:canClock,paper:canPaper,lantern:canLantern,rain:canRain};
  const eligible=(season,log,total)=>gates[season](log,total);
  function chooseRail(log,day,total,stage,choice,season='rail'){
    if(!Number.isInteger(day)||day<0||!Number.isInteger(total)||total<base(season)*7+1+stage*7||
       !eligible(season,log,total)||stage!==railPath(log,season).length||stage>=4||![0,1].includes(choice))return false;
    let {sat}=weekend(day);
    const paths=log[season+'Paths'];
    if(log[season][sat])sat+=7;
    if(stage)sat=Math.max(sat,+paths[stage-1].slice(2));
    paths[stage]=choice+':'+sat;
    return true;
  }
  // Separate weekly receipts for each season. A missed weekend doesn't
  // skip the chosen guardian. Sunday shares Saturday's win.
  function train(log,day,total,season='rail'){
    const {sat,open}=weekend(day),wins=log[season],receipt=wins[sat];
    const past=Object.keys(wins).map(Number).filter(n=>n<sat).sort((a,b)=>a-b);
    const choices=Object.values(log[season+'Paths']);
    let stage=0;
    const due=n=>stage<choices.length&&+choices[stage].slice(2)<=n;
    const expected=()=>railBoss(stage,choices[stage][0],season);
    for(const n of past)if(due(n)&&wins[n]==='g'+expected())stage++;
    const missing=[0,1,2,3].map(i=>base(season)+i).find(id=>!past.some(n=>wins[n]==='g'+id));
    const next=due(sat)?expected():(missing??base(season)+past.length%4);
    const w={sat,id:receipt?+receipt.slice(1):next,won:!!receipt,open:open&&eligible(season,log,total)};
    if(due(sat)&&w.id===next)w.stage=stage;
    return w;
  }
  function ride(log,day,sat,id,total,season='rail'){
    const w=train(log,day,total,season);
    if(!Number.isInteger(day)||day<0||!w.open||sat!==w.sat||id!==w.id||w.won)return false;
    log[season][sat]='g'+id;
    return true;
  }
  // One heart per distinct chapter. Family sync already merges 'step' by max.
  function friendship(log,n){return log.friends?.[n]?.step||0}
  function befriend(log,n,chapter){
    if(!Number.isInteger(n)||!Island.souvenirs[n-1]||![1,2,3].includes(chapter)||chapter!==friendship(log,n)+1)return false;
    log.friends[n]={step:chapter};
    return true;
  }
  function inventory(log){
    const rewards=new Set(log.owned);
    for(const [key,story] of Object.entries(log.starPairs||{})){
      if(story.galaxy?.step===4&&Island.galaxies[key])rewards.add('f'+Island.galaxies[key].item);
      if(story.step===2&&Island.starPairs[key])rewards.add('f'+Island.starPairs[key].item);
    }
    for(const [key,story] of Object.entries(log.twins||{})){
      if(story.gate?.step===4&&Island.gates[key])rewards.add('f'+Island.gates[key].item);
      if(story.step===2&&Island.twins[key])rewards.add('f'+Island.twins[key].item);
    }
    for(const [key,story] of Object.entries(log.duets||{})){
      if(story.vault?.step===4&&Island.vaults[key])rewards.add('f'+Island.vaults[key].item);
    }
    Island.souvenirs.forEach((_,i)=>{
      const hearts=friendship(log,i+1);
      if(hearts>=2)rewards.add('f'+(Island.friendItem+i));
      if(hearts>=3)rewards.add('h'+(Island.friendHat+i));
    });
    for(const sat of Object.keys(log.boss)){
      const {id}=encounter(log,+sat);
      rewards.add('h'+(9+id));
      rewards.add('f'+(20+id));
    }
    for(const season of Object.keys(seasonBases))for(const receipt of Object.values(log[season])){
      const id=+receipt.slice(1);
      rewards.add('h'+(9+id));
      rewards.add('f'+(20+id));
    }
    return [...rewards];
  }
  function claim(log,n,completed){
    if(completed!==3||!Number.isInteger(n)||n<0||n>999999||log.chests[n])return false;
    log.chests[n]=true;
    return true;
  }
  function earn(log,n,task){
    if(![0,1,2].includes(task)||has(log,n,task))return false;
    log.days[n]=(log.days[n]||0)|(1<<task);
    return true;
  }
  const has=(log,n,task)=>!!(log.days[n]&(1<<task));
  function buy(log,id){
    const product=find(id);
    if(!product||log.owned.includes(id)||balance(log)<product.price)return false;
    log.owned.push(id);
    return true;
  }
  function stamps(log){
    const dates=Letters.map(()=>[]);
    for(const [n,mask] of Object.entries(log.days))if(mask===7)dates[card(+n)].push(+n);
    return dates;
  }
  // Deterministic and independent of page reloads or the order of the tasks.
  function mix(values,seed){
    const out=values.slice();
    let x=(seed*2654435761)>>>0;
    for(let i=out.length-1;i;i--){
      x=(Math.imul(1664525,x)+1013904223)>>>0;
      const j=Math.floor((x/4294967296)*(i+1));
      [out[j],out[i]]=[out[i],out[j]];
    }
    return out;
  }
  function english(n,grade){
    const id=card(n),letter=Letters[id],level=Math.floor((grade-1)/2);
    const clip='world/voices/'+id+'-'+level+'.mp3';
    if(!level){
      const other=mix(Letters.map((_,i)=>i).filter(i=>i!==id),n);
      const options=mix([id,other[0],other[1]],n+31);
      return {clip,text:letter.word,ask:'聽一聽，信裡提到哪一張圖？',pictures:true,options,answer:options.indexOf(id),hint:'找找看，哪張圖有「'+letter.label+'」？',why:letter.word+' 是「'+letter.label+'」。'};
    }
    const [text,ask,good,b,c,why]=level===1?letter.mid:letter.high;
    const options=mix([good,b,c],n+grade);
    return {clip,text,ask,options,answer:options.indexOf(good),why,hint:why};
  }
  function math(n,grade){
    const unit=Letters[card(n)].unit;
    const pick=(min,max,salt)=>{
      const x=Math.imul(n+salt*8191,0x9e3779b1);
      return min+(((x^(x>>>16))>>>0)%(max-min+1));
    };
    let ans,ask,why,hint,step=1;
    const a=pick(2,5,3),b=pick(1,4,7),c=pick(2,9,2);
    const alt=(n+Math.floor(n/Letters.length))%2===1;
    if(grade===1){
      hint=alt?'伸出手指比出第一個數，再一個一個往上加。':'先比出原本的數量，送出幾個就收起幾根手指。';
      if(alt){
        ans=a+b;ask='先收到 '+a+' '+unit+'，又收到 '+b+' '+unit+'。一共有多少？';
        why=a+' ＋ '+b+' ＝ '+ans+'。從 '+a+' 往後數 '+b+' 下。';
      }else{
        ans=a;ask='郵差帶來 '+(a+b)+' '+unit+'，送出 '+b+' '+unit+'。還剩多少？';
        why=(a+b)+' － '+b+' ＝ '+a+'。從 '+(a+b)+' 往回數 '+b+' 下。';
      }
    }else if(grade===2){
      hint=alt?'從原本的數量減去寄出的數量。先算個位，再算十位。':'把上午和下午的數量加起來，注意個位有沒有滿十。';
      const total=pick(42,89,2),part=pick(14,36,4);
      ans=alt?total-part:total;
      ask=alt?'準備了 '+total+' '+unit+'，寄出 '+part+' '+unit+'。還剩多少？':
        '上午送出 '+(total-part)+' '+unit+'，下午送出 '+part+' '+unit+'。兩次共送出多少？';
      why=alt?total+' － '+part+' ＝ '+ans+'，個位不夠減時要退位。':(total-part)+' ＋ '+part+' ＝ '+ans+'，個位滿十要進位。';
      step=10;
    }else if(grade===3){
      hint=alt?'每趟一樣多，把每次的數量乘上趟數。':'想想看，船的數量乘上哪個數，剛好是總數？';
      ans=alt?a*c:c;
      ask=alt?'每趟送 '+a+' '+unit+'，跑 '+c+' 趟。總共送了多少？':'把 '+(a*c)+' '+unit+' 平分到 '+a+' 艘船，每艘船分到多少？';
      why=alt?a+' × '+c+' ＝ '+ans+'，每趟的數量一樣多。':(a*c)+' ÷ '+a+' ＝ '+c+'，驗算看看，'+a+' × '+c+' ＝ '+(a*c)+'。';
    }else if(grade===4){
      hint=alt?'先算能裝滿幾箱。剩下的也要有地方放喔！':'總數除以一箱能裝的數量，找出餘數。';
      const k=pick(12,28,1),per=pick(6,9,0),total=k*per+b;
      ans=alt?k+1:b;
      ask='一箱最多能裝 '+per+' '+unit+'，有 '+total+' '+unit+'。'+(alt?'全部裝完至少需要幾箱？':'盡量裝滿，最後還剩多少沒裝滿一箱？');
      why=total+' ÷ '+per+' ＝ '+k+' 餘 '+b+'。'+(alt?'還有 '+b+' '+unit+' 要多用一箱，共 '+ans+' 箱。':'裝滿 '+k+' 箱後剩下 '+b+' '+unit+'。');
    }else if(grade===5){
      hint='先用總數除以分母，找出一份的數量，再乘以分子。';
      const den=pick(3,8,5),num=pick(1,den-1,3),total=den*(a+c);
      ans=(a+c)*num;
      ask='共有 '+total+' '+unit+'，要把其中的 '+num+'/'+den+' 送到學校。學校會收到多少？';
      why='先平分成 '+den+' 份，每份 '+(a+c)+' '+unit+'。取 '+num+' 份就是 '+(a+c)+' × '+num+' ＝ '+ans+'。';
      step=a+c;
    }else{
      hint=alt?'先除以 10，算出 10% 有多少，再想想需要幾份。':'把比的兩個數加起來算總份數，再找出海邊占幾份。';
      const m=pick(2,8,6),k=pick(3,11,10);
      ans=alt?k*m:(10-m)*k;
      ask=alt?'共有 '+(k*10)+' '+unit+'，其中 '+(m*10)+'% 要送上山。要送上山多少？':
        '山上和海邊要分的數量比是 '+m+'：'+(10-m)+'，合計 '+(k*10)+' '+unit+'。海邊分到多少？';
      why=alt?'每 10% 有 '+k+' '+unit+'，所以 '+(m*10)+'% 就有 '+k+' × '+m+' ＝ '+ans+'。':
        '共 10 份，每份 '+k+' '+unit+'，海邊拿 '+(10-m)+' 份，所以是 '+ans+' '+unit+'。';
      step=k;
    }
    const options=mix([ans,ans-step>=0?ans-step:ans+step*2,ans+step],n+11*grade);
    return {ask,options,answer:options.indexOf(ans),why,hint};
  }
  function puzzle(n,grade){
    const cols=grade<=2?2:3,rows=grade<=4?2:3;
    const tiles=mix(Array.from({length:cols*rows},(_,i)=>i),n+52);
    if(tiles.every((v,i)=>i===v))tiles.reverse();
    return {cols,rows,tiles};
  }
  return {key,day,date,weekend,routes,path,choose,departure,encounter,win,canSky,canMoon,canGarden,canStar,canBakery,canClock,canPaper,canLantern,canRain,railPath,railBoss,chooseRail,train,ride,friendship,befriend,inventory,card,grades,stock,find,count,claim,bonus,playBonus,playDone,passRound,balance,read,earn,has,buy,stamps,english,math,puzzle};
})();
