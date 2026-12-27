// GodFX: how the seven glass seals (badges.js) wake up.
// Asleep they are only pressed glass. A line of light traces the border, the god's own mechanism runs, and the crest lights up.
// Small badges are one still picture, so lists stay light on the phone.
(()=>{
const TAU=Math.PI*2,SPAN=SEAL_SPAN,PAD=1.3,BIG=88,LV={I:1,II:2,III:3};
const R=(i,s=0)=>{const x=Math.sin(i*127.1+s*311.7+.5)*43758.5453;return x-Math.floor(x)};
const fr=x=>x-Math.floor(x),cl=x=>x<0?0:x>1?1:x,seg=(t,a,b)=>cl((t-a)/(b-a));
const out=x=>1-Math.pow(1-x,3),inn=x=>x*x*x,io3=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const spring=x=>x<=0?0:x>=1?1:1-Math.pow(2,-9*x)*Math.cos(x*TAU*1.4),fade=(d,len)=>d>=0&&d<len?Math.pow(1-d/len,2):0;
const calm=()=>!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ---------- cached pictures ---------- */
const sp={};
function glow(c){if(sp[c])return sp[c];const q=document.createElement('canvas');q.width=q.height=64;const g=q.getContext('2d'),f=g.createRadialGradient(32,32,0,32,32,32);f.addColorStop(0,'#ffffff');f.addColorStop(.12,c);f.addColorStop(.4,c+'44');f.addColorStop(1,c+'00');g.fillStyle=f;g.fillRect(0,0,64,64);return sp[c]=q}
const dot=(g,c,x,y,s,a)=>{if(a<=.01)return;g.globalAlpha=cl(a);g.drawImage(glow(c),x-s/2,y-s/2,s,s)};
// a thin magic circle with runes, only there while a seal wakes
const circ={};
function circle(px){if(circ[px])return circ[px];const c=document.createElement('canvas');c.width=c.height=px;const g=c.getContext('2d');g.setTransform(px/2,0,0,px/2,px/2,px/2);g.strokeStyle='#fff';g.lineCap='round';
  const o=(r,w,a)=>{g.globalAlpha=a;g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()};o(.985,.004,.9);o(.875,.003,.6);
  g.globalAlpha=.8;g.lineWidth=.006;for(let i=0;i<30;i++){g.save();g.rotate(i/30*TAU);g.translate(0,-.93);const P=j=>[(Math.floor(R(i*7+j,3)*3)-1)*.018,(Math.floor(R(i*7+j,8)*3)-1)*.024];g.beginPath();g.moveTo(...P(0));for(let j=1;j<5;j++)g.lineTo(...P(j));g.stroke();g.restore()}
  g.globalAlpha=.4;g.lineWidth=.003;for(let i=0;i<7;i++){const a=i/7*TAU-Math.PI/2,b=(i+3)/7*TAU-Math.PI/2;g.beginPath();g.moveTo(Math.cos(a)*.875,Math.sin(a)*.875);g.lineTo(Math.cos(b)*.875,Math.sin(b)*.875);g.stroke()}return circ[px]=c}
// evenly spaced points on the border, starting at the top center
const ED={};
function edge(r){if(ED[r.id])return ED[r.id];const p=SEAL[r.id].shape,L=[0];p.forEach((a,i)=>{const b=p[(i+1)%p.length];L.push(L[i]+Math.hypot(b[0]-a[0],b[1]-a[1]))});const T=L.at(-1),N=400,o=[];let k=0;
  for(let i=0;i<N;i++){const d=i/N*T;while(L[k+1]<d)k++;const f=(d-L[k])/((L[k+1]-L[k])||1),a=p[k],b=p[(k+1)%p.length];o.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])}
  let s=0;o.forEach((q,i)=>{if(q[1]<o[s][1]-.01||(Math.abs(q[1]-o[s][1])<=.01&&Math.abs(q[0])<Math.abs(o[s][0])))s=i});return ED[r.id]=[...o.slice(s),...o.slice(0,s)]}

/* ---------- drawing tools bound to one seal ---------- */
function tools(m,a,t){const {g,r,lp,lv}=m,A=SEAL[r.id],E=edge(r),S=SPAN;
  const h={g,r,A,a,t,lv,on:A.n[lv-1],
    put(n,al=1,o={}){if(al<=.01)return;g.save();if(o.add)g.globalCompositeOperation='lighter';g.translate(o.x||0,o.y||0);if(o.rot)g.rotate(o.rot);if(o.s!=null||o.sx!=null||o.sy!=null)g.scale(o.sx??o.s??1,o.sy??o.s??1);g.globalAlpha=cl(al);const c=badgeLayer(r,n,lp,false,o.i||0);g.drawImage(c,-S/2,-S/2,S,S);if(al>1){g.globalCompositeOperation='lighter';g.globalAlpha=cl(al-1);g.drawImage(c,-S/2,-S/2,S,S)}g.restore()},
    // a lit part: brighter for a moment when it switches on
    part(i,at,o={}){if(i>=h.on)return;const p=seg(a,at,at+.12);h.put('part',p*(1+.9*fade(a-at,.5)),{i,...o})},
    // light running along the border: from f, len long, fading at its tail
    run(f,len,al,c=r.hex,dir=1){if(al<=.01||len<=0)return;g.save();g.globalCompositeOperation='lighter';g.lineCap='round';const n=E.length,K=28;for(let pass=0;pass<2;pass++)for(let k=0;k<K;k++){const f0=f-dir*len*(k+1)/K,f1=f-dir*len*k/K,q=1-k/K;g.globalAlpha=al*q*q*(pass?1:.35);g.strokeStyle=pass?(k<K*.45?'#ffffff':c):c;g.lineWidth=pass?1.9*q+.3:6*q;const steps=Math.max(1,Math.ceil(len/K*n));g.beginPath();for(let j=0;j<=steps;j++){const [x,y]=E[Math.floor(fr(f0+(f1-f0)*j/steps)*n)%n];j?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
      const [x,y]=E[Math.floor(fr(f)*n)%n];dot(g,c,x,y,20,al);g.restore()},
    lamp(al){h.put('glow',al,{add:1});h.put('edge',al,{add:1})},
    beam(al,sway=0){h.put('cone',al,{add:1,rot:sway})},
    flash(d,len,s,al=1){const q=fade(d,len);if(q){g.save();g.globalCompositeOperation='lighter';dot(g,r.hex,0,0,s,q*al);g.restore()}},
    clip(k=1){g.beginPath();A.shape.forEach(([x,y],i)=>i?g.lineTo(x*k,y*k):g.moveTo(x*k,y*k));g.closePath();g.clip()},
    crest(al,o={}){h.put('crest',al,o)},
  };return h}
const shake=(d,f=85,len=.22)=>d>0&&d<len?Math.sin(d*f)*(1-d/len):0;

/* ---------- seven wake-ups ----------
   hit = the big moment, base = awake at division I; divisions II and III add .22s each and their outer outlines */
const WAKE={
/* North, first to rise: three locks turn and click shut around the crest, then the light catches */
north:{hit:1.5,base:1.75,draw(h){const {g,a,on}=h,at=[.55,.9,1.25];h.put('base',seg(a,0,.35),{y:shake(a-1.5)*1.5});
  for(let i=0;i<on;i++){const p=seg(a,at[i]-.38,at[i]),q=1-out(p);if(p>0&&p<1)h.put('part',p*.5,{i,rot:-q*1.7});h.part(i,at[i],{y:shake(a-at[i])*1})}
  const e=seg(a,.95,1.5);if(e<1){h.run(e*.5,.2*Math.sin(e*3.14)+.02,e*3);h.run(1-e*.5,.2*Math.sin(e*3.14)+.02,e*3,undefined,-1)}
  h.lamp(seg(a,1.46,1.62)*(1+fade(a-1.5,.5)));h.crest(seg(a,1.5,1.62)*(1+fade(a-1.5,.7)));h.beam(seg(a,1.6,2.2))}},

/* Sword: stillness, then the Sword of Light. The glass parts along the cut and closes again */
sword:{hit:.75,base:1.35,draw(h){const {g,a,on}=h,d=a-.75,A=-1.0,nx=Math.cos(A),ny=Math.sin(A),gap=d<0?0:9*(1-io3(seg(a,.98,1.16)))*out(seg(d,0,.05));
  const body=()=>{h.put('base',seg(a,0,.4));const w=seg(a,.77,.95);h.lamp(w*(1+fade(d,.4)));h.beam(seg(a,1.2,1.8));for(let i=0;i<on;i++)h.part(i,[.8,.86,.75][i]);if(d>0){h.crest(seg(d,0,.08)*(1+.9*fade(d,.7)))}};
  if(gap>.05)for(const s of [1,-1]){g.save();g.translate(nx*gap*s,ny*gap*s);g.rotate(A);g.beginPath();g.rect(-200,s>0?0:-200,400,200);g.clip();g.rotate(-A);body();g.restore()}else body();
  if(d>0&&d<.5){const q=1-d/.5,L=175*Math.min(1,d/.04);g.save();g.globalCompositeOperation='lighter';g.rotate(A);for(const [c,w,al] of [[h.r.hex,9,.35],['#ffffff',2.6,1]]){g.globalAlpha=al*q;g.fillStyle=c;g.beginPath();g.moveTo(-L,0);g.quadraticCurveTo(0,-w*q,L,0);g.quadraticCurveTo(0,w*q,-L,0);g.fill()}g.restore()}}},

/* Death: total eclipse. A thin corona grows around a black disc, one bead of light breaks out, the moons slide in */
death:{hit:1.25,base:1.95,draw(h){const {g,a,on}=h,c=io3(seg(a,.15,1.2));h.put('base',seg(a,0,.5));
  if(c<1||a<1.7){const al=1-seg(a,1.25,1.7);h.run(.5+c*.5,c*.5,al);h.run(.5-c*.5,c*.5,al,undefined,-1)}
  const b=fade(a-1.25,.8);if(b){g.save();g.globalCompositeOperation='lighter';dot(g,h.r.hex,0,-106,150*b+30,b);dot(g,'#ffffff',0,-106,34*b,b);g.globalAlpha=b;const w=130*out(seg(a,1.25,1.4));g.translate(0,-106);g.scale(w/32,.05);g.drawImage(glow('#ffffff'),-32,-32,64,64);g.restore()}
  for(let i=0;i<on;i++){const at=1.4+i*.14,p=out(seg(a,at-.3,at+.25));h.put('part',p*(1+.5*fade(a-at,.6)),{i,rot:(1-p)*(i%2?-1.3:1.3)})}
  h.lamp(seg(a,1.35,2));const f=seg(a,1.55,2.1);h.crest(f*(a<2.1&&R(Math.floor(a*24),9)>.72?.45:1),{s:.94+.06*out(f)});h.beam(seg(a,1.9,2.6)*.8)}},

/* Demon: the eye. A slit of light, a twitch, then it opens and finds you */
demon:{hit:1.05,base:1.75,draw(h){const {g,a,t,on}=h;let o=a<.5?.02+.03*seg(a,.1,.35):a<.72?.05+.16*Math.sin(seg(a,.5,.72)*Math.PI):.05+.95*spring(seg(a,.95,1.5));let x=a<1.42?-20*seg(a,1.02,1.12):a<1.56?-20+38*io3(seg(a,1.42,1.54)):18*(1-io3(seg(a,1.66,1.8))),y=0;
  if(a>3){const q=fr((a-3)/7)*7;if(q<.24)o=1-.95*Math.sin(q/.24*Math.PI);if(q>2.6&&q<4.4)x=13*(io3(seg(q,2.6,2.72))-io3(seg(q,4.28,4.4)));if(q>5&&q<6){x=-12*(io3(seg(q,5,5.1))-io3(seg(q,5.9,6)));y=4*(io3(seg(q,5,5.1))-io3(seg(q,5.9,6)))}}
  const v=seg(a,.05,.3),w=seg(a,1,1.15);h.put('base',v,{sy:Math.max(.03,o)});h.put('edge',(.8*(1-w)+w)*v*(1+fade(a-1.05,.5)),{add:1,sy:Math.max(.03,o)});
  g.save();g.save();g.scale(1,Math.max(.02,o));g.beginPath();h.A.shape.forEach(([X,Y],i)=>i?g.lineTo(X,Y):g.moveTo(X,Y));g.restore();g.clip();h.put('glow',w,{add:1});h.beam(seg(a,1.5,2.1)*.8);const z=1.22-.22*out(seg(a,1.05,1.35))+.012*Math.sin(t*2);
  for(let i=0;i<Math.min(on,2);i++)h.put('part',w*(1+.6*fade(a-1.05,.6)),{i,x,y,s:i?1/z*1.0+.0:z,rot:i?a*.12:0});if(on>2)h.put('part',seg(a,1.7,1.9)*(1+fade(a-1.75,.5)),{i:2,sx:.4+.6*out(seg(a,1.7,1.95))});h.crest(w*(1+.8*fade(a-1.05,.7)),{x,y,s:2-z});g.restore()}},

/* Fighting: armor. Each plate slams up from below, the crest is stamped in last */
fighting:{hit:1.35,base:1.6,draw(h){const {a,on}=h,at=[.5,.75,1.0];let y=shake(a-1.35)*4;for(let i=0;i<on;i++)y+=a>at[i]&&a<at[i]+.2?-3*Math.sin((a-at[i])/.2*Math.PI):0;h.g.translate(shake(a-1.35,70)*2,y);h.put('base',seg(a,0,.3));
  for(let i=0;i<on;i++){const p=seg(a,at[i]-.2,at[i]);if(p>0&&p<1)h.put('part',p*.8,{i,y:120*(1-p*p)});h.part(i,at[i])}
  const c=seg(a,1.13,1.35),w=seg(a,1.35,1.45);if(c>0&&c<1)h.crest(c*.7,{s:1.9-.9*inn(c)});h.lamp(w*(1+fade(a-1.35,.5)));h.crest(w*(1+fade(a-1.35,.7)));h.flash(a-1.35,.4,300,.7);const e=seg(a,1.35,1.9);if(e>0&&e<1){h.run(.5+out(e)*.5,.18*(1-e),1-e);h.run(.5-out(e)*.5,.18*(1-e),1-e,undefined,-1)}h.beam(seg(a,1.5,2.1))}},

/* Dragon: two lights chase each other around the border, meet, and the wings fan open */
dragon:{hit:1.3,base:1.8,draw(h){const {g,a,on}=h;h.put('base',seg(a,0,.35));const e=seg(a,.1,1.3),f=e*e*(2.5);if(e<1)for(const [o,c] of [[0,h.r.hex],[.5,'#5b9cff']])h.run(f+o,.06+.26*e,Math.min(1,e*6),c);
  for(let i=0;i<on;i++){const at=1.3+i*.13,p=spring(seg(a,at,at+.5));h.put('part',seg(a,at,at+.08)*(1+.8*fade(a-at,.5)),{i,sx:.05+.95*p,y:14*(1-p)})}
  h.lamp(seg(a,1.28,1.45)*(1+fade(a-1.3,.5)));h.flash(a-1.3,.35,260,.6);const c=io3(seg(a,1.3,1.75));if(c>0){g.save();g.beginPath();g.rect(-150,62-150*c,300,300);g.clip();h.crest(1+.7*(1-c)+.5*fade(a-1.75,.4));g.restore()}h.beam(seg(a,1.7,2.3))}},

/* Technique: the seven powers light up in turn, run into the middle, and become one crest */
technique:{hit:1.75,base:2.0,draw(h){const {g,a,on}=h;h.put('base',seg(a,0,.35));const K=.13;
  for(let i=0;i<7;i++){const at=.35+i*K;if(i<on)h.part(i,at);else h.put('part',.8*fade(a-at,.5),{i});                       // powers you have not reached only flicker
    const p=seg(a,at+.18,1.72);if(p>0&&p<1){const q=inn(p),w=-Math.PI/2+i*TAU/7;g.save();g.globalCompositeOperation='lighter';for(let j=0;j<12;j++){const e=Math.max(0,q-j*.03),rr=82*(1-e),ww=w+e*2.4;dot(g,j?SEATCOL[i]:'#ffffff',Math.cos(ww)*rr,Math.sin(ww)*rr,18-j,(1-j/12)*Math.min(1,p*5))}g.restore()}}
  const run=seg(a,.35,1.3);if(run>0&&run<1)h.run(run,.14,Math.sin(run*3.14));const w=seg(a,1.72,1.85);h.lamp(w*(1+fade(a-1.75,.6)));h.flash(a-1.75,.5,380,1);h.crest(w*(1+fade(a-1.75,.9)),{s:.7+.3*spring(seg(a,1.72,2.2))});h.beam(seg(a,1.9,2.5))}},
};
const doneAt=(r,lv)=>WAKE[r.id].base+(lv-1)*.22;

function drawBig(m,a,t){const {g,px,r,lv}=m,u=px/m.pad/SPAN,done=doneAt(r,lv),W=WAKE[r.id];
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,px,px);g.setTransform(u,0,0,u,px/2,px/2);g.lineCap='round';
  const h=tools(m,a,t);
  // magic circle opens behind the seal and closes once it is awake
  const mc=seg(a,0,.7)*(1-seg(a,done,done+.9));if(mc>.01){const z=300*(.86+.14*out(seg(a,0,.9)));g.save();g.rotate(t*.18-(1-out(seg(a,0,1)))*1.4);g.globalAlpha=mc*.3;g.drawImage(circle(m.cp),-z/2,-z/2,z,z);g.restore()}
  // rank-up screen: the monument. Seven seats, 1st on top, then clockwise; they light up until yours
  if(m.seats)RANKS.forEach(q=>{const w=-Math.PI/2+(q.seat-1)*TAU/7,x=Math.cos(w)*172,y=Math.sin(w)*172,me=q.id===r.id,got=q.seat>r.seat,d=a-(.1+(7-q.seat)*.09),l=me||got?seg(d,0,.18):0,z=(me?.4:.3)*(1+.35*fade(d,.35)*(me||got));
    g.save();g.translate(x,y);g.globalCompositeOperation='lighter';if(me)dot(g,q.hex,0,0,70,l*.55);g.scale(z,z);g.globalAlpha=seg(a,0,.3)*(.13+l*(me?.87:.22+.6*fade(d,.5)));g.fillStyle=me&&l>0?q.hex:'#ffffff';g.fill(crestPath(q.id),'evenodd');g.restore()});
  g.save();W.draw(h);g.restore();
  // divisions II and III: an extra outline snaps on from outside
  for(let i=1;i<lv;i++){const at=done-.12-(lv-1-i)*.2,p=seg(a,at-.3,at);h.put('echo',p*(1+1.2*fade(a-at,.5)),{i:i-1,s:1.18-.18*out(p)})}
  // resting: now and then the light walks the border once
  if(a>done+.8){const q=fr((a-done-.8)/7.5)*7.5;if(q<2.4&&r.id!=='demon'){const p=q/2.4;h.run(io3(p),.16,Math.sin(p*Math.PI)*.75)}}
  g.globalAlpha=1;g.globalCompositeOperation='source-over'}
function drawSmall(m){const {g,px,r}=m;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,px,px);g.drawImage(badgeLayer(r,'all',px,true,m.lv),0,0)}

/* ---------- mounting & loop ---------- */
const live=new Set(),seen={};let raf=0,frozen=false;const t0=performance.now();
function loop(){if(frozen){raf=0;return}const now=performance.now(),t=(now-t0)/1000;
  for(const m of live){if(!m.el.isConnected){live.delete(m);io&&io.unobserve(m.el);continue}if(!m.vis)continue;if(m.start==null)m.start=now;drawBig(m,(now-m.start)/1000*m.speed+m.from,t)}
  raf=live.size?requestAnimationFrame(loop):0}
const io=('IntersectionObserver' in window)?new IntersectionObserver(es=>es.forEach(e=>{const m=e.target._gfx;if(m)m.vis=e.isIntersecting})):null;
window.GodFX={
  hitAt:r=>WAKE[r.id].hit,doneAt:(r,div)=>doneAt(r,LV[div]||3),   // seconds: the big moment, and when the text may appear
  // placeholder HTML; call GodFX.scan() after inserting it. div 'I' | 'II' | 'III' = how much of the seal is lit
  html(r,size,div='III'){return `<span class="gfx" role="img" aria-label="${r.name}" data-r="${r.id}" data-s="${size}" data-v="${LV[div]||3}" style="display:inline-block;width:${size}px;height:${size}px;position:relative;vertical-align:middle;flex:none"></span>`},
  scan(root=document){const still=calm();
    root.querySelectorAll('.gfx:not([data-on])').forEach(el=>{const r=RANKS.find(x=>x.id===el.dataset.r);if(!r)return;el.dataset.on=1;
      const size=+el.dataset.s,lv=+el.dataset.v||3,big=size>=BIG,seats=size>=190&&!!el.closest('.reveal'),pad=seats?1.62:PAD,css=big?size*pad:size,dpr=Math.min(3,Math.max(2,window.devicePixelRatio||1)),px=Math.round(css*(big?Math.min(2.5,dpr):dpr));
      const c=document.createElement('canvas');c.width=c.height=px;c.style.cssText=`position:absolute;left:${-(css-size)/2}px;top:${-(css-size)/2}px;width:${css}px;height:${css}px;pointer-events:none`;el.appendChild(c);
      const m={el,g:c.getContext('2d'),px,r,big,lv,seats,pad,vis:true,start:null,speed:size>=190?1:1.25,from:0,lp:Math.round(px/pad),cp:Math.round(px/pad)};el._gfx=m;
      if(!big){drawSmall(m);return}
      // the rank-up screen always plays it; other places skip it if you just saw it
      const k=r.id+size+lv,now=performance.now();if(!seats&&seen[k]&&now-seen[k]<20000)m.from=3;seen[k]=now;
      if(size>=120){el.style.cursor='pointer';el.onclick=()=>{m.start=null;m.from=0}}   // tap to replay
      if(still){drawBig(m,2.9,0);return}live.add(m);io&&io.observe(el)});
    if(!raf&&live.size)raf=requestAnimationFrame(loop)},
  // freeze everything at one exact moment (a = seconds into the wake-up); used for test pictures
  renderAt(a,t=a){frozen=true;for(const m of live)drawBig(m,a,t)},
};
})();
