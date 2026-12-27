// Godrank to VRTX: when you finish a workout, a short summary goes straight to VRTX on your Mac.
// The phone saves it as workouts.json in your own private GitHub repo; scripts/vrtx on the Mac copies it to VRTX every minute.
// Sent: finish time, workout name, number of exercises and sets. Nothing else.
// The key only opens that one repo. It stays on this phone, outside 'godrank2', so it is never part of a backup.
(()=>{
const KEY='godrank-vrtx-key',SENT='godrank-vrtx-sent',API=window.VRTX_API||'https://api.github.com/repos/fakecookkyyy/godrank-vrtx/contents/workouts.json';
const read=k=>{try{return localStorage.getItem(k)}catch(e){return null}},write=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
// the last 25 sessions go every time, so a missed one fixes itself
const rows=()=>S.sessions.slice(-25).filter(s=>s.items&&s.items.length).map(s=>({t:s.t,n:String(s.type||'Workout').slice(0,60),e:s.items.length,s:s.items.reduce((n,i)=>n+i.sets.length,0)})).filter(r=>r.e&&r.s);
const newest=()=>Math.max(0,...rows().map(r=>r.t)),waiting=()=>newest()>(+read(SENT)||0);
const b64=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))),call=(o={})=>fetch(API,{cache:'no-store',...o,headers:{Authorization:'Bearer '+read(KEY),Accept:'application/vnd.github+json'}});
let busy=null;
// 'ok' | 'key' (wrong or expired key) | 'later' (offline or GitHub is having a moment)
async function put(){const w=rows();if(!w.length)return 'ok';
  try{for(let i=0;i<3;i++){const old=await call();if(old.status===401||old.status===403)return 'key';if(!old.ok&&old.status!==404)return 'later';
      const sha=old.ok?(await old.json()).sha:undefined,r=await call({method:'PUT',body:JSON.stringify({message:'workout',content:b64(JSON.stringify({v:1,w})),sha})});
      if(r.ok){write(SENT,Math.max(...w.map(x=>x.t)));return 'ok'}if([401,403,404].includes(r.status))return 'key';if(r.status!==409&&r.status!==422)return 'later'}}catch(e){}
  return 'later'}
const send=()=>busy||=put().finally(()=>{busy=null;const e=$('#vstat');if(e)e.textContent=status()});
const SAY={ok:'Sent to VRTX',key:'VRTX key not accepted. Paste a new one in Settings',later:"VRTX gets it when you're back online"};
window.vrtxSend=async()=>{if(!read(KEY))return false;const r=await send();toast(SAY[r]);return r==='ok'};
// anything that didn't get through goes the next time the app opens or comes back online
const catchUp=()=>{if(read(KEY)&&navigator.onLine&&waiting())send()};
addEventListener('online',catchUp);document.addEventListener('visibilitychange',()=>{if(!document.hidden)catchUp()});setTimeout(catchUp,2000);
window.vrtxPair=async()=>{const c=($('#vcode')?.value||'').trim();if(!/^github_pat_\w{30,}$/.test(c)){toast("That key isn't complete. Copy it again from GitHub");return}
  write(KEY,c);write(SENT,null);const r=rows().length?await send():await call().then(x=>x.ok||x.status===404?'ok':'key').catch(()=>'later');if(r==='key'){write(KEY,null);toast('GitHub didn\'t accept that key');return}render();toast(r==='ok'?'Connected to VRTX':SAY[r])};
window.vrtxOff=()=>{if(confirm('Disconnect VRTX? Workouts already on your Mac stay there.')){write(KEY,null);write(SENT,null);render()}};
window.vrtxNow=()=>{if(!rows().length){toast('Finish a workout first');return}vrtxSend()};
const status=()=>!rows().length?'Connected. Finished workouts go to your Mac by themselves.':waiting()?'Your latest workout is waiting to be sent.':'All your workouts are sent.';
window.vrtxCard=()=>`<div class="eyebrow" style="margin:18px 0 4px">VRTX</div>`+(read(KEY)?`<p style="font-size:14px;margin:6px 0 12px" id="vstat" class="muted">${status()}</p>
  <div class="row" style="gap:8px"><button class="btn ghost" style="flex:1" onclick="vrtxNow()">Send now</button><button class="btn ghost" style="flex:1" onclick="vrtxOff()">Disconnect</button></div>`
  :`<p class="dim" style="font-size:13px;margin:6px 0 4px">Finished workouts can go to VRTX on your Mac by themselves. Paste your key once.</p>
  <div class="field"><input id="vcode" type="password" style="width:100%;text-align:left;font-size:16px;font-weight:500" placeholder="Key (github_pat_…)" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></div><button class="btn ghost" style="margin-top:10px" onclick="vrtxPair()">Connect</button>`);
})();
