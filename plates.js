// Plate calculator: which plates go on each side, using only the plates and bars your gym has (S.plates, S.bars).
(()=>{
const ALL=[55,45,35,25,15,10,5,2.5,1.25],BARS=[['bb','Barbell'],['ez','EZ-bar'],['tb','Trap bar'],['sm','Smith machine bar']];
const LOADED=/plate-loaded|t-bar|leg press|hack squat|pendulum|belt squat|v-squat/i;   // machines you load with plates
// how an exercise is loaded: bar weight and how many ends take plates; null = nothing to load
function loadOf(e){
  if(['bb','ez','tb','sm'].includes(e.eq))return {bar:+(S.bars?.[e.eq]??45),ends:2};
  if(e.eq==='wb')return {bar:0,ends:1,body:true,at:/push-up/i.test(e.n)?'on your back':/sit-up|extension/i.test(e.n)?'held on your chest':'on the belt'};   // added weight
  if(e.eq==='pl')return {bar:0,ends:1,at:'in your hands'};
  if(e.type==='reps')return {bar:0,ends:1,body:true,at:'added'};                              // bodyweight move with extra weight
  if(e.eq==='lm'||(e.eq==='mc'&&/t-bar/i.test(e.n)&&isLoaded(e)))return {bar:0,ends:1};       // one end of the bar; the bar itself isn't counted
  if(e.eq==='mc'&&isLoaded(e))return perSide(e)?{bar:0,ends:1,each:true}:{bar:0,ends:2};
  return null}
function isLoaded(e){return S.plateMachines?.[e.id]??LOADED.test(e.n)}
// fewest plates that add up to exactly `side`, biggest first; null if these plates can't make it
function pick(side,plates){const T=Math.round(side*4),P=[...plates].sort((a,b)=>b-a).map(p=>[p,Math.round(p*4)]);if(T<0||T>8000||Math.abs(T-side*4)>1e-6)return null;
  const n=new Int16Array(T+1).fill(-1),from=new Int8Array(T+1);n[0]=0;
  for(let t=1;t<=T;t++)P.forEach(([,u],i)=>{if(u<=t&&n[t-u]>=0&&(n[t]<0||n[t-u]+1<n[t])){n[t]=n[t-u]+1;from[t]=i}});
  if(n[T]<0)return null;const out=[];for(let t=T;t>0;t-=P[from[t]][1])out.push(P[from[t]][0]);return out.sort((a,b)=>b-a)}
function solve(e,w){const L=loadOf(e);if(!L)return null;if(!(w>0))return L.body&&w===0?{...L,w,side:[]}:null;const plates=S.plates||[],r={...L,w};
  if(w<L.bar)return {...r,under:true};
  r.side=pick((w-L.bar)/L.ends,plates);
  if(!r.side){const near=d=>{for(let i=1;i<=400;i++){const x=Math.round((w+d*i*.25)*100)/100;if(x<Math.max(L.bar,.25))return null;if(pick((x-L.bar)/L.ends,plates))return x}return null};r.near=[near(-1),near(1)].filter(x=>x!=null)}
  return r}
const words=a=>{const c=new Map();a.forEach(p=>c.set(p,(c.get(p)||0)+1));return [...c].map(([p,n])=>n>1?`${n} × ${p}`:p).join(' + ')};
// one line of text, optionally with the loaded end drawn; `set` = name of the function the "closest" buttons call with a weight
window.platesHtml=function(e,w,{draw=false,set=''}={}){const r=solve(e,+w);if(!r)return '';
  if(r.under)return `<span class="plt-t">Lighter than the ${r.bar} lb bar</span>`;
  if(!r.side)return `<span class="plt-t">Your plates can't make ${r.w} lb.${r.near.length&&set?` Use ${r.near.map(x=>`<button class="plt-b num" onclick="${set.replace('$',x)}">${x} lb</button>`).join(' or ')}`:r.near.length?` Closest: ${r.near.join(' or ')} lb`:''}</span>`;
  if(!r.side.length)return r.body?`<span class="plt-t"><b>Just your bodyweight</b>, no plates</span>`:`<span class="plt-t"><b>Just the bar</b>, ${r.bar} lb</span>`;
  const pic=draw?`<span class="plt" aria-hidden="true">${r.at?'':'<i class="plt-bar"></i>'}${r.side.map(p=>`<i class="plt-p num" style="height:${Math.round(20+Math.sqrt(p/55)*34)}px;width:${p>=25?19:p>=10?17:15}px">${p}</i>`).join('')}${r.at?'':'<i class="plt-end"></i>'}</span>`:'';
  return `${pic}<span class="plt-t num"><b>${words(r.side)}</b> ${r.at||(r.ends===2||r.each?'each side':'on the end')}${r.bar?`<span class="dim"> · ${r.bar} lb bar</span>`:''}</span>`};
window.usesPlates=e=>e.type==='w'&&!!loadOf(e);
window.isPlateMachine=e=>e.eq==='mc'?isLoaded(e):null;
// some plate machines have two separate arms: the weight you type is for one side (S.perSide remembers your choice)
const SIDES=/^plate-loaded (?!preacher)/i;
window.perSide=e=>e.eq==='mc'&&isLoaded(e)&&!/t-bar/i.test(e.n)&&(S.perSide?.[e.id]??SIDES.test(e.n));
window.setPerSide=(id,on)=>{(S.perSide||={})[id]=on;reRate([id]);save()};
window.setPlateMachine=(id,on)=>{(S.plateMachines||={})[id]=on;reRate([id]);save()};
window.togglePlate=p=>{const a=S.plates||(S.plates=[]),i=a.indexOf(p);if(i>=0){if(a.length<2){toast('Keep at least one plate');return}a.splice(i,1)}else a.push(p);a.sort((x,y)=>y-x);save();render()};
window.setBar=(k,v)=>{v=parseFloat(v);if(v>=0&&v<=150){(S.bars||={})[k]=v;save()}else render()};
window.platesCard=()=>`<div class="eyebrow" style="margin:18px 0 4px">Gym plates</div><p class="dim" style="font-size:13px;margin-bottom:10px">Tick the plates your gym has, in lb. Workouts then show what to put on each side.</p>
  <div class="plt-pick">${ALL.map(p=>`<button class="chip num ${(S.plates||[]).includes(p)?'on':''}" aria-pressed="${(S.plates||[]).includes(p)}" onclick="togglePlate(${p})">${p}</button>`).join('')}</div>
  ${BARS.map(([k,l])=>`<div class="field"><label>${l}</label><input type="number" inputmode="decimal" value="${S.bars?.[k]??45}" onchange="setBar('${k}',this.value)"><span class="muted">lb</span></div>`).join('')}`;
window.PLATES={pick,solve};
})();
