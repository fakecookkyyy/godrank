// Godrank to VRTX: when a workout is finished, the iPhone Shortcut "GodRank to VRTX" saves a short summary to your own
// iCloud, and VRTX on the Mac reads it there. Only finish time, workout name, number of exercises and sets.
// The on/off choice is kept outside 'godrank2', so it is not part of a backup.
(()=>{
const KEY='godrank-vrtx',NAME='GodRank to VRTX';
const on=()=>{try{return localStorage.getItem(KEY)==='on'}catch(e){return false}};
// the last 25 sessions go every time, so a missed one fixes itself with the next workout
const rows=()=>S.sessions.slice(-25).map(s=>({t:s.t,n:String(s.type||'Workout').slice(0,60),e:s.items.length,s:s.items.reduce((n,i)=>n+i.sets.length,0)})).filter(r=>r.e&&r.s);
window.vrtxUrl=()=>{const w=rows();return w.length?'shortcuts://run-shortcut?name='+encodeURIComponent(NAME)+'&input=text&text='+encodeURIComponent(JSON.stringify({v:1,w})):''};
window.vrtxOpen=u=>{location.href=u};
// must run straight from the tap, or iOS won't open the Shortcut
window.vrtxSend=()=>{if(!on())return false;const u=vrtxUrl();if(!u)return false;vrtxOpen(u);return true};
window.vrtxSet=v=>{try{v?localStorage.setItem(KEY,'on'):localStorage.removeItem(KEY)}catch(e){}render()};
window.vrtxNow=()=>{if(!S.sessions.length){toast('Finish a workout first');return}if(!vrtxSend())toast('Turn it on first')};
window.vrtxCard=()=>{const v=on();return `<div class="eyebrow" style="margin:18px 0 8px">VRTX</div>
  <div class="field"><label>Send workouts to my Mac</label><button role="switch" aria-checked="${v}" aria-label="Send workouts to my Mac" onclick="vrtxSet(${!v})" style="width:52px;height:30px;border-radius:999px;position:relative;flex:none;background:${v?'linear-gradient(135deg,#9ad3ff,#5b8dff)':'#2a2438'}"><span style="position:absolute;top:3px;${v?'right:3px':'left:3px'};width:24px;height:24px;border-radius:50%;background:#fff"></span></button></div>
  ${v?`<button class="btn ghost" onclick="vrtxNow()">Send now</button><p class="dim" style="font-size:12px;margin-top:8px">Every finished workout goes to VRTX. Your phone opens Shortcuts for a moment to save it.</p>`
  :`<p class="dim" style="font-size:12px;margin-bottom:8px">First get the Shortcut on this phone (one time), then turn this on.</p>`}
  <a class="btn ghost" style="margin-top:10px;text-decoration:none" href="assets/${encodeURIComponent(NAME)}.shortcut" target="_blank" rel="noopener">Get the Shortcut</a>`};
})();
