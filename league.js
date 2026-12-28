// Ranks > Leagues: a race on points. You earn points by finishing workouts; every rival gains a random amount each day, whether you train or not.
// Days are settled once, the first time the app is opened on them, and stored in S.league, so reopening never rerolls anything.
(()=>{
// name, start (your points + this, for a 4-day plan), pace (share of what your own plan earns), color
const RIVALS=[['Orsted',5200,.62,'#2fe0b0'],['Rudeus',2200,.58,'#5cc8ff'],['Ruijerd',950,.55,'#2fe0b0'],['Ghislaine',720,.6,'#cfe0f5'],['Eris',520,.75,'#ff3b4e'],['Roxy',340,.55,'#5cc8ff'],['Sylphie',170,.6,'#2fe0b0'],['Paul',-70,.6,'#cfe0f5'],['Zenith',-190,.45,'#ffc83d'],['Cliff',-300,.5,'#ffc83d'],['Norn',-420,.65,'#9a6bff'],['Zanoba',-540,.5,'#ff8f3a']];
const COL=Object.fromEntries(RIVALS.map(r=>[r[0],r[3]])),BOSS=['Rudeus','Orsted'],AWAY=14;
const rnd=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h+=0x6D2B79F5;h=Math.imul(h^h>>>15,h|1);h^=h+Math.imul(h^h>>>7,h|61);return ((h^h>>>14)>>>0)/4294967296};
const worth=s=>s.xp||40+(s.items||[]).reduce((n,i)=>n+(i.sets?.length||0),0)*6;
const mine=(t=Infinity)=>S.sessions.reduce((n,s)=>n+(s.t>=S.league.from&&s.t<t?worth(s):0),0);
// one rival's day: mostly small, sometimes big, and now and then a breakthrough of up to 1,000
const roll=(L,name,pace,day)=>{const k=L.seed+name+dkey(day),u=rnd(k+'a');return rnd(k+'b')<.012?Math.round(400+600*u):Math.min(400,Math.max(10,Math.round(L.per*pace*(.2+.72*-Math.log(1-u*.995)))))};
const order=(L,me)=>[...RIVALS.map(([n])=>({n,p:L.pts[n],d:L.gain[n]||0})),{n:S.name||'You',p:me,me:1}].sort((a,b)=>b.p-a.p||(a.me?-1:b.me?1:0));
// a planned training day with nothing logged; a workout you moved with Skip is not a miss
const missed=day=>S.days.includes(new Date(day).getDay())&&!S.skipped?.[dkey(day)]&&!wDays().includes(day);
function settle(){
  const today=sod(Date.now());let L=S.league;const first=!L;
  if(first){const k=(S.days.length||4)/4;L=S.league={seed:String(Math.random()).slice(2),from:addDays(today,-14),start:today,day:addDays(today,-1),per:(S.days.length||4)*190/7,pts:{},gain:{},beat:{},news:null};
    const me=mine();for(const [n,o] of RIVALS)L.pts[n]=Math.max(0,Math.round(me+o*k*(.9+.2*rnd(L.seed+n))))}
  if(L.day>=today)return L;
  const before=order(L,mine(addDays(L.day,1))),was=before.findIndex(r=>r.me),behind=new Set(before.slice(was+1).map(r=>r.n)),miss=[];
  L.gain={};
  // gone for longer than two weeks: the rest of the time does not count against you
  let d=addDays(L.day,1);if(Math.round((today-d)/DAYMS)>=AWAY)d=addDays(today,1-AWAY);
  for(;d<=today;d=addDays(d,1)){const me=mine(d),y=addDays(d,-1),ahead=new Set(RIVALS.filter(([n])=>L.pts[n]>me).map(r=>r[0]));
    for(const [n,,pace] of RIVALS){const g=roll(L,n,pace,d);L.pts[n]+=g;L.gain[n]=(L.gain[n]||0)+g}
    if(y>=L.start&&missed(y)){miss.push(y);
      // miss a training day and at least one rival gets past you
      if(!RIVALS.some(([n])=>!ahead.has(n)&&L.pts[n]>me)){const next=RIVALS.map(r=>r[0]).filter(n=>!ahead.has(n)).sort((a,b)=>L.pts[b]-L.pts[a])[0];
        if(next){const g=me-L.pts[next]+5+Math.floor(40*rnd(L.seed+next+dkey(d)+'c'));L.pts[next]+=g;L.gain[next]+=g}}}}
  L.day=today;
  const now=order(L,mine()),at=now.findIndex(r=>r.me);
  L.news=first?null:{by:now.slice(0,at).filter(r=>behind.has(r.n)).map(r=>r.n),miss};
  save();return L}
const list=a=>a.length>3?a.slice(0,2).join(', ')+` and ${a.length-2} others`:a.length>1?a.slice(0,-1).join(', ')+' and '+a.at(-1):a[0];
const th=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th'),f=n=>n.toLocaleString();
function table(){const L=settle(),me=mine(),rows=order(L,me),i=rows.findIndex(r=>r.me);
  let fresh=false;for(const b of BOSS)if(!L.beat[b]&&me>L.pts[b]){L.beat[b]=Date.now();fresh=true}if(fresh)save();
  const trained=mine(addDays(L.day,1))-mine(L.day);
  return {L,me,rows,i,place:i+1,next:rows[i-1],trained}}
const chase=({next,me})=>next?`${f(next.p-me+1)} points to pass ${next.n}`:'You passed everyone. Now hold it.';
function news(L){const n=L.news;if(!n)return '';const me=mine(),by=n.by.filter(x=>L.pts[x]>me);   // drop the ones you have passed back
 const m=n.miss.length,day=m===1?WD_LONG[new Date(n.miss[0]).getDay()]:'';
  const a=m?`You missed ${m===1?day:m+' training days'}`:'';
  return by.length?`${a?a+', and ':''}${list(by)} passed you.`:a?a+'.':''}
const WD_LONG=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const face=r=>r.me?`<span class="avatar">${esc((S.name||'Y')[0].toUpperCase())}</span>`:r.n==='Rudeus'?`<img class="avatar" src="${COACH_IMG}" alt="">`:r.n==='Orsted'?`<span class="avatar" style="color:${COL.Orsted}">${emblem('dragon',24,'currentColor')}</span>`:`<span class="avatar" style="color:${COL[r.n]}">${r.n[0]}</span>`;
function view(){const T=table(),{L,me,rows,trained}=T,nw=news(L);
  return `<div class="card lg-top"><div class="between"><div><div class="muted" style="font-size:13px">Your place</div><div class="lg-n">${th(T.place)}<span> of ${rows.length}</span></div></div><div style="text-align:right"><div class="muted" style="font-size:13px">Your points</div><div class="lg-p num">${f(me)}</div></div></div>
     <b>${chase(T)}</b>${nw?`<p class="muted">${nw}</p>`:''}</div>
   <div class="lg-goals">${['Rudeus','Orsted'].map(b=>{const gap=L.pts[b]-me,p=Math.max(2,Math.min(100,me/Math.max(1,L.pts[b])*100));return `<div class="card" style="--c:${COL[b]}">${face({n:b})}<div><b>${b}</b><span class="muted num">${gap>=0?f(gap+1)+' to pass':'Passed'}</span></div><div class="bar"><i style="width:${gap>=0?p:100}%"></i></div></div>`}).join('')}</div>
   <div class="between" style="margin:20px 0 2px"><div class="h3">Standings</div><span class="muted" style="font-size:13px">Gained ${L.news?.miss?.length>1?'since last time':'today'}</span></div>
   ${rows.map((r,i)=>{const d=r.me?trained:r.d;return `<div class="lb ${r.me?'me':''}"><span class="lg-i">${i+1}</span>${face(r)}<span class="lg-w">${esc(r.n)}${r.me?' <small>You</small>':''}</span><span class="lg-d num ${d>=300?'big':''}">${d?'+'+f(d):''}</span><b class="num">${f(r.p)}</b></div>`}).join('')}
   <p class="muted" style="font-size:13px;margin:14px 0 0">Finish workouts to earn points: more sets, rank-ups and personal records earn more. Rivals gain a random amount every day, and if you miss a training day at least one of them passes you.</p>`}
function home(){const T=table(),nw=news(T.L);
  return `<button class="card lg-home" onclick="S.tab='ranks';S._sub='leagues';render()"><span class="lg-n">${th(T.place)}</span><span style="flex:1"><b>${chase(T)}</b><span class="muted">${nw||'League'}</span></span>${I('right',16)}</button>`}
// who you passed with the workout you just finished (call with your place from before it)
function passed(old){const T=table(),by=T.rows.slice(T.place,old).filter(r=>!r.me).map(r=>r.n);return by.length?`You passed ${list(by)}. You're now ${th(T.place)}.`:''}
window.League={view,home,passed,place:()=>table().place,beat:n=>!!S.league?.beat?.[n]};
})();
