// Godrank cards (Ranks > Gallery): one collectible card per ranked exercise.
// A tube of glowing glass around a smoked glass frame; inside it the god's crest, lit, in a magic circle whose runes are written from the exercise.
(()=>{
const W=300,H=430,P=16,CX=150,CY=140,Q=.76,CS=.87,AX=21,AY=21,AW=258,AH=342;   // card, room for glow, middle of the circle, seal size, circle size, picture window
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ease=x=>x*x*(3-2*x),TAU=Math.PI*2;
const rgb=h=>{const n=parseInt(h.slice(1),16);return [n>>16&255,n>>8&255,n&255]};
const mix=(a,b,t)=>{const x=rgb(a),y=rgb(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const al=(h,a)=>h+Math.round(cl(a)*255).toString(16).padStart(2,'0');
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const LV={I:1,II:2,III:3},fr=x=>x-Math.floor(x),hash=(i,j)=>fr(Math.sin(i*127.1+j*311.7)*43758.5);
const seedOf=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);return c};
const rr=(g,x,y,w,h,r)=>{g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
// the picture window, with a corner cut out for the seat number
const win=g=>{const x=AX,y=AY,X=AX+AW,Y=AY+AH,r=11,n=46;g.beginPath();g.moveTo(x+n+r,y);g.arcTo(X,y,X,Y,r);g.arcTo(X,Y,x,Y,r);g.arcTo(x,Y,x,y,r);g.arcTo(x,y+n,x+n,y+n,r);g.arcTo(x+n,y+n,x+n,y,r+4);g.arcTo(x+n,y,X,y,r);g.closePath()};
const lin=(g,x0,y0,x1,y1,...s)=>{const l=g.createLinearGradient(x0,y0,x1,y1);s.forEach(([o,c])=>l.addColorStop(o,c));return l};
const rad=(g,x,y,r,...s)=>{const l=g.createRadialGradient(x,y,0,x,y,r);s.forEach(([o,c])=>l.addColorStop(o,c));return l};
const poly=(g,n,step,R,rot=-Math.PI/2)=>{g.beginPath();for(let s=0,seen=new Set();s<n;s++){if(seen.has(s))continue;let i=s,first=true;do{seen.add(i);const a=rot+i*TAU/n;g[first?'moveTo':'lineTo'](Math.cos(a)*R,Math.sin(a)*R);first=false;i=(i+step)%n}while(i!==s);g.closePath()}};

/* ---------- what makes each god's card its own ----------
   star = the figure inside the circle [points, step], etch = lines pressed into the glass, mote(i,t) = its sparks: [x, y, size, light, angle, length] */
const RIM={north:['#ffd257','#ff4d5e'],sword:['#8fb4ff','#d9c4ff'],death:['#ff6ad5','#4f7bff'],demon:['#ff8a3d','#c22bff'],fighting:['#ff7a3d','#fff0a8'],dragon:['#c6ee4a','#2f9dff'],technique:['#b18cff','#5cffd9']};   // lights that run through the rim
const GOD={
  north:{star:[6,2],etch(g){for(let i=0;i<34;i++){const x=(i+.5)*W/34,h=60+hash(i,1)*210;g.moveTo(x,H);g.lineTo(x,H-h)}},                                                   // embers rise
    mote(i,t){const p=fr(t*(.07+.08*hash(i,2))+hash(i,3));return [20+hash(i,4)*260+Math.sin(t*1.3+i)*8,H-20-p*400,.8+1.5*hash(i,5),Math.sin(p*Math.PI),0,0]}},
  sword:{star:[4,1],etch(g){for(let i=-4;i<16;i++){const x=i*30+hash(i+9,1)*14;g.moveTo(x,H);g.lineTo(x+250,0)}},                                                          // cuts
    mote(i,t){const p=fr(t*.16+hash(i,3)),q=ease(cl(p*7)),x=-30+hash(i,4)*300,L=p<.14?90+80*hash(i,6):0;return [x+q*120,H-hash(i,5)*300-q*200,.7,p<.14?Math.sin(p/.14*Math.PI):0,-1.03,L]}},
  death:{star:[9,2],etch(g){for(let i=0;i<9;i++){const r=130+i*24;g.moveTo(CX+Math.cos(.25)*r,CY-20+Math.sin(.25)*r);g.arc(CX,CY-20,r,.25,Math.PI-.25)}},                    // souls drift around
    mote(i,t){const r=60+hash(i,2)*120,a=hash(i,3)*TAU+t*(.12+.16*hash(i,4)),y=Math.sin(a)*r*.8;return [CX+Math.cos(a)*r,CY+30+y,1+1.6*hash(i,5),.35+.5*Math.sin(t+i),a+Math.PI/2,14]}},
  demon:{star:[8,3],etch(g){for(let i=0;i<48;i++){const a=i*TAU/48,r=126+(i&1)*14;g.moveTo(CX+Math.cos(a)*r,CY+Math.sin(a)*r);g.lineTo(CX+Math.cos(a)*400,CY+Math.sin(a)*400)}},    // pressure bursts outward
    mote(i,t){const p=fr(t*.22+hash(i,3)),a=hash(i,4)*TAU,r=70+p*230;return [CX+Math.cos(a)*r,CY+Math.sin(a)*r,.9,(1-p)*cl(p*6),a,8+22*p]}},
  fighting:{star:[8,2],etch(g){for(let i=0;i<13;i++){const y=30+i*34;g.moveTo(0,y);g.lineTo(CX,y+92);g.lineTo(W,y)}},                                                      // armor and sparks
    mote(i,t){const p=fr(t*(.2+.2*hash(i,2))+hash(i,3)),a=-Math.PI/2+(hash(i,4)-.5)*2.6,v=70+130*hash(i,6);return [CX+Math.cos(a)*v*p,CY+90+Math.sin(a)*v*p+190*p*p,1,(1-p)*cl(p*8),a,5]}},
  dragon:{star:[4,1],etch(g){for(let j=0;j<18;j++)for(let i=-1;i<9;i++){const s=38,x=i*s+(j&1)*s/2,y=j*26;g.moveTo(x+s,y);g.arc(x+s/2,y,s/2,0,Math.PI)}},                      // scales, sparks in a stream
    mote(i,t){const p=fr(t*(.05+.03*hash(i,2))+hash(i,3)),a=p*TAU*1.5+hash(i,4);return [CX+Math.sin(a)*(110+20*hash(i,5)),H-10-p*410,.8+1.4*hash(i,6),Math.sin(p*Math.PI),0,0]}},
  technique:{star:[7,3],etch(g){for(let j=0;j<3;j++)for(let i=0;i<7+j*7;i++){const n=7+j*7,a=-Math.PI/2+(i+(j&1)/2)*TAU/n,R=170+j*62,b=TAU/n*.62,q=(r,x)=>[CX+Math.cos(x)*r,CY+Math.sin(x)*r];g.moveTo(...q(126+j*50,a));g.quadraticCurveTo(...q(R-20,a-b),...q(R+16,a));g.quadraticCurveTo(...q(R-20,a+b),...q(126+j*50,a))}},   // lotus, seven lights
    mote(i,t){const s=i%7,a=s*TAU/7+t*.22-(i/7|0)*.05,r=126+6*Math.sin(t*.8+s);return [CX+Math.cos(a)*r,CY+Math.sin(a)*r,2.4-(i/7|0)*.45,1-(i/7|0)*.22,0,0,s]}},
};
/* ---------- the magic circle: three rings that turn on their own ---------- */
// one rune: a few strokes on a 3 x 4 grid, always the same for the same exercise
function rune(g,R,s){const px=i=>(i%3-1)*s*.34,py=i=>((i/3|0)-1.5)*s*.3;let a=R()*12|0;g.moveTo(px(1),py(R()<.5?0:3));g.lineTo(px(1),py(R()<.5?6:9));for(let i=0,n=2+(R()*3|0);i<n;i++){let b=R()*12|0;if(b===a)b=(b+4)%12;g.moveTo(px(a),py(a));if(R()<.3)g.quadraticCurveTo(px(1),py(a),px(b),py(b));else g.lineTo(px(b),py(b));a=b}if(R()<.3){g.moveTo(px(4)+s*.12,py(4));g.arc(px(4),py(4),s*.12,0,TAU)}}
const RS=262;   // ring picture size in card units
function ring(k,hex,draw){const c=mk(RS*k,RS*k),g=c.getContext('2d');g.setTransform(k,0,0,k,c.width/2,c.height/2);g.lineCap=g.lineJoin='round';g.shadowColor=hex;g.shadowBlur=6*k;g.strokeStyle=mix(hex,'#ffffff',.38);g.fillStyle=mix(hex,'#ffffff',.38);draw(g);return c}
function rings(c,k){const R=rng(seedOf(c.id)),h=c.rk.hex,G=GOD[c.rk.id],circ=(g,r,w,a=1)=>{g.globalAlpha=a;g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke();g.globalAlpha=1};
  const n=20+(R()*4|0)*2;
  return [
    // the spell itself
    ring(k,h,g=>{circ(g,123,1.1,.95);circ(g,103,.8,.7);for(let i=0;i<n;i++){g.save();g.rotate(i*TAU/n);g.translate(0,-113);g.globalAlpha=.55+.45*R();g.lineWidth=1.05;g.beginPath();rune(g,R,13);g.stroke();g.restore()}}),
    // the figure inside it, with a small seal on every point
    ring(k,h,g=>{const [p,s]=G.star;g.globalAlpha=.34;g.lineWidth=.8;poly(g,p,s,101);g.stroke();if(p===4){poly(g,4,1,101,-Math.PI/4);g.stroke()}g.globalAlpha=1;for(let i=0;i<p;i++){const a=-Math.PI/2+i*TAU/p,x=Math.cos(a)*103,y=Math.sin(a)*103,q=c.rk.id==='technique'?mix(SEATCOL[i],'#ffffff',.3):null;g.beginPath();g.arc(x,y,4.4,0,TAU);g.save();g.shadowBlur=0;g.fillStyle='#0b0b0d';g.fill();g.restore();if(q){g.strokeStyle=q;g.shadowColor=SEATCOL[i]}g.lineWidth=1;g.stroke();g.beginPath();g.arc(x,y,1.5,0,TAU);g.fillStyle=q||mix(h,'#ffffff',.6);g.fill()}}),
    // division II adds a ring of marks, III a second line of writing
    c.lv>1&&ring(k,h,g=>{for(let i=0;i<72;i++){const a=i*TAU/72,r=i%6?2.5:6;g.globalAlpha=i%6?.45:.9;g.lineWidth=i%6?.8:1.3;g.beginPath();g.moveTo(Math.cos(a)*98,Math.sin(a)*98);g.lineTo(Math.cos(a)*(98-r),Math.sin(a)*(98-r));g.stroke()}}),
    c.lv>2&&ring(k,h,g=>{circ(g,76,.7,.5);circ(g,90,.7,.35);for(let i=0;i<28;i++){g.save();g.rotate(i*TAU/28);g.translate(0,-83);g.globalAlpha=.6;g.lineWidth=.8;g.beginPath();rune(g,R,8);g.stroke();g.restore()}}),
  ]}
/* ---------- the glass ---------- */
const SANS='Geist,system-ui,sans-serif',SERIF='"Noto Serif JP",serif';
function title(g,s,max){for(let z=29;z>=24;z--){g.font=`600 ${z}px ${SANS}`;if(g.measureText(s).width<=max)return [[s],z]}
  for(let z=24;z>=14;z--){g.font=`600 ${z}px ${SANS}`;const w=s.split(' ');let best=null;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' '),m=Math.max(g.measureText(a).width,g.measureText(b).width);if(m<=max&&(!best||m<best[1]))best=[[a,b],m]}if(best)return [best[0],z]}
  return [[s],14]}
const star=(g,x,y,R)=>{g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i&1?R*.46:R;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath()};
function body(g,k,c){const h=c.rk.hex;g.setTransform(k,0,0,k,-AX*k,-AY*k);
  g.save();win(g);g.clip();g.fillStyle=lin(g,0,AY,0,AY+AH,[0,'#141518'],[.45,'#0c0d0f'],[1,'#070709']);g.fillRect(0,0,W,H);
  // the god's lines, pressed into the glass
  const e=mk(W*k,H*k),q=e.getContext('2d');q.setTransform(k,0,0,k,0,0);q.lineWidth=1.1;q.strokeStyle=h;q.beginPath();GOD[c.rk.id].etch(q);q.stroke();q.globalCompositeOperation='destination-in';q.fillStyle=lin(q,0,0,0,H,[0,'#0000001c'],[.45,'#0000003a'],[1,'#00000088']);q.fillRect(0,0,W,H);g.drawImage(e,0,0,W,H);
  // light welling up from below, and behind the crest
  g.globalCompositeOperation='lighter';g.save();g.translate(CX,AY+AH);g.scale(1,.62);g.fillStyle=rad(g,0,10,250,[0,al(mix(h,'#ffffff',.12),.55)],[.3,al(h,.28)],[.65,al(h,.09)],[1,al(h,0)]);g.fillRect(-W,-H*1.6,2*W,H*1.7);g.restore();
  g.fillStyle=rad(g,CX,CY,150,[0,al(h,.42)],[.5,al(h,.15)],[1,al(h,0)]);g.fillRect(0,0,W,H);g.restore()}
function front(g,k,c){const h=c.rk.hex,lt=mix(h,'#ffffff',.35),[r1,r2]=RIM[c.rk.id];g.setTransform(k,0,0,k,P*k,P*k);
  g.save();win(g);g.clip();g.fillStyle=lin(g,0,232,0,300,[0,'#06060800'],[1,'#060608c0']);g.fillRect(0,232,W,H);
  g.fillStyle=lin(g,AX,AY,AX+190,AY+120,[.3,'#ffffff00'],[.31,'#ffffff13'],[.62,'#ffffff05'],[.63,'#ffffff00']);g.fillRect(AX,AY,AW,AH);g.restore();
  // clear tinted glass between the rim and the frame
  g.beginPath();rr(g,3,3,W-6,H-6,27);rr(g,13,13,W-26,H-26,18);g.fillStyle=al(mix(h,'#08080a',.8),.85);g.fill('evenodd');
  // the frame: smoked glass, lit from the top right
  g.fillStyle=lin(g,W,0,40,H,[0,'#3a3b42'],[.3,'#25262b'],[.7,'#1a1b1f'],[1,mix(h,'#17181b',.8)]);
  g.beginPath();rr(g,13,13,W-26,H-26,18);{const x=AX,y=AY,X=AX+AW,Y=AY+AH,r=11,n=46;g.moveTo(x+n+r,y);g.arcTo(X,y,X,Y,r);g.arcTo(X,Y,x,Y,r);g.arcTo(x,Y,x,y,r);g.arcTo(x,y+n,x+n,y+n,r);g.arcTo(x+n,y+n,x+n,y,r+4);g.arcTo(x+n,y,X,y,r);g.closePath()}g.fill('evenodd');
  g.beginPath();rr(g,13.5,13.5,W-27,H-27,17.5);g.lineWidth=1;g.strokeStyle=lin(g,W,0,30,H,[0,'#ffffffb0'],[.35,'#ffffff30'],[1,'#ffffff18']);g.stroke();
  win(g);g.lineWidth=1.1;g.strokeStyle=lin(g,0,AY,0,AY+AH,[0,al(lt,.4)],[.6,al(lt,.3)],[1,al(lt,.9)]);g.stroke();
  // the rim: a tube of glowing colored glass
  g.save();g.shadowColor=h;g.shadowBlur=14*k;g.beginPath();rr(g,4.5,4.5,W-9,H-9,25.5);g.lineWidth=7;g.strokeStyle=lin(g,0,0,W,H,[0,h],[.25,r1],[.5,h],[.75,r2],[1,h]);g.stroke();g.restore();
  g.beginPath();rr(g,1.7,1.7,W-3.4,H-3.4,28);g.lineWidth=1.3;g.strokeStyle=lin(g,0,0,W,H,[0,'#ffffffee'],[.3,'#ffffff30'],[.55,'#ffffff90'],[.8,'#ffffff20'],[1,'#ffffffcc']);g.stroke();
  g.beginPath();rr(g,7.4,7.4,W-14.8,H-14.8,22.6);g.lineWidth=1;g.strokeStyle=lin(g,W,0,0,H,[0,'#ffffffb0'],[.5,'#ffffff18'],[1,'#ffffff70']);g.stroke();
  // seat number in the corner, the god's name in kanji on the other side
  g.textBaseline='alphabetic';g.textAlign='center';g.save();g.shadowColor=h;g.shadowBlur=9*k;g.fillStyle=mix(h,'#ffffff',.6);g.font=`700 29px ${SERIF}`;g.fillText(c.rk.seat,AX+20,AY+31);g.font=`700 20px ${SERIF}`;g.fillStyle=mix(h,'#ffffff',.72);[...c.rk.jp].forEach((x,i)=>g.fillText(x,AX+AW-21,AY+30+i*23));g.restore();
  // stars = division, then the name
  const [ls,z]=title(g,c.name,AW-24),two=ls.length>1,ty=two?321:312;
  for(let i=0;i<3;i++){const x=CX+(i-1)*25,y=two?ty-z*2-9:ty-z-11;star(g,x,y,10);if(i<c.lv){g.save();g.shadowColor=h;g.shadowBlur=10*k;g.fillStyle=lin(g,0,y-10,0,y+10,[0,'#ffffff'],[1,h]);g.fill();g.restore()}else{g.fillStyle='#0a0a0ca0';g.fill();g.lineWidth=1.3;g.strokeStyle='#ffffff55';g.stroke()}}
  g.font=`600 ${z}px ${SANS}`;if('letterSpacing' in g)g.letterSpacing='-.7px';g.fillStyle='#fff';ls.forEach((l,i)=>g.fillText(l,CX,ty+(i-(two?1:0))*(z+1)));if('letterSpacing' in g)g.letterSpacing='0px';
  g.font=`500 19px ${SANS}`;g.fillStyle=lt;g.fillText(`${c.rk.name} ${c.div}`,CX,ty+(two?25:27));
  // the strip
  g.textAlign='left';g.fillStyle='#fff';g.font=`600 21px ${SANS}`;g.fillText(c.best,28,398);g.textAlign='right';g.fillStyle='#ffffffa8';g.font=`450 18px ${SANS}`;g.fillText(c.date,W-28,398)}
/* ---------- the moving picture in the window; frame and lettering lie on top as a still ---------- */
function compose(g,T,c,t){const {k}=T,r=c.rk,G=GOD[r.id],w=g.canvas.width,h=g.canvas.height;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.drawImage(T.body,0,0);
  g.setTransform(k,0,0,k,-AX*k,-AY*k);g.save();g.globalCompositeOperation='lighter';
  const spin=(im,a,o=1)=>{if(!im)return;g.save();g.translate(CX,CY);g.rotate(a);g.globalAlpha=o;g.drawImage(im,-RS*CS/2,-RS*CS/2,RS*CS,RS*CS);g.restore()},[A,B,C,D]=T.rings,br=.5+.5*Math.sin(t*1.5);
  spin(A,t*.09,.82+.18*br);spin(B,-t*.06,.95);spin(C,-t*.13,.9);spin(D,t*.16,.75);
  const col=mix(r.hex,'#ffffff',.45);for(let i=0;i<28;i++){const [x,y,s,a,an,len,seat]=G.mote(i,t+c.seed);if(a<=.02)continue;const q=seat==null?col:mix(SEATCOL[seat],'#ffffff',.35);g.globalAlpha=cl(a)*.9;if(len){g.lineCap='round';g.lineWidth=s*1.1;g.strokeStyle=q;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(an)*len,y+Math.sin(an)*len);g.stroke()}else{g.fillStyle=q;g.beginPath();g.arc(x,y,s,0,TAU);g.fill();g.globalAlpha*=.18;g.beginPath();g.arc(x,y,s*3.2,0,TAU);g.fill()}}
  g.globalCompositeOperation='source-over';g.restore();
  // the seal's mechanism and crest
  const S=SEAL_SPAN*Q,px=Math.round(S*k),y=CY-SEAL[r.id].y*Q*.5;for(let i=0;i<SEAL[r.id].n[c.lv-1];i++){g.globalAlpha=.86+.14*Math.sin(t*1.5-i*.7);g.drawImage(badgeLayer(r,'part',px,false,i),CX-S/2,y-S/2,S,S)}g.globalAlpha=1;g.drawImage(badgeLayer(r,'crest',px),CX-S/2,y-S/2,S,S);}
/* ---------- the gallery ---------- */
let fonts,deck=[],stop=null;
const ready=()=>fonts||=Promise.race([Promise.all(['600 20px Geist','500 13px Geist','700 17px "Noto Serif JP"'].map(f=>document.fonts.load(f,'龍神北剣死魔闘技A').catch(()=>0))),new Promise(r=>setTimeout(r,1500))]);
const cardOf=(id,l,i)=>{const e=EXI[id],k=rankFor(l.rating);return {id,i,name:e.n,rk:k.rank,div:k.div,lv:LV[k.div],seed:seedOf(id)%40,best:l.w?`${l.w} lb × ${l.r}`:`${l.r} ${e.type==='time'?'sec':'reps'}`,date:l.t?new Date(l.t).toLocaleDateString(undefined,{month:'short',day:'numeric'}):''}};
const label=c=>`${c.name}, ${c.rk.name} ${c.div}, ${c.best}`.replace(/"/g,'');
// k = pixels per card unit for the still part; the moving part needs fewer
const layers=(c,k)=>{const ka=Math.min(k,1.15),T={k:ka,body:mk(AW*ka,AH*ka),rings:rings(c,ka)};body(T.body.getContext('2d'),ka,c);return T};
// only the cards on screen exist as pictures; they are drawn one per frame and then keep moving, a few milliseconds of drawing per frame
function mount(root){stop?.();stop=null;const els=[...root.querySelectorAll('.gcard')];if(!els.length)return;
  const still=calm(),on=new Set();let raf=0,at=0,turn=0,dead=false;const t0=performance.now();
  const io=new IntersectionObserver(es=>{es.forEach(x=>{const b=x.target;if(x.isIntersecting)on.add(b);else{on.delete(b);b._T=null;b.firstChild.width=b.lastChild.width=0;b.classList.remove('in')}});kick()},{rootMargin:'120px'});
  const kick=()=>{if(!raf&&!dead)raf=requestAnimationFrame(step)};
  function step(now){raf=0;if(dead||!els[0].isConnected){dead=true;io.disconnect();return}
    const next=[...on].find(b=>!b._T),t=3+(now-t0)/1000;
    if(next){const cv=next.firstChild,fr=next.lastChild,k=fr.clientWidth*Math.min(3,window.devicePixelRatio||2)/(W+2*P),c=deck[+next.dataset.i];next._T=layers(c,k);cv.width=next._T.body.width;cv.height=next._T.body.height;fr.width=Math.round((W+2*P)*k);fr.height=Math.round((H+2*P)*k);front(fr.getContext('2d'),k,c);compose(cv.getContext('2d'),next._T,c,t);next.classList.add('in')}
    else if(!still&&!document.hidden&&now>at&&!document.getElementById('sheet')){const q=[...on],s=performance.now();let n=0;do{const b=q[turn++%q.length];compose(b.firstChild.getContext('2d'),b._T,deck[+b.dataset.i],t);n++}while(n<q.length&&performance.now()-s<3);at=now+Math.max(n<q.length?0:40,(performance.now()-s)*2)}
    if(on.size&&(next||!still))kick()}
  ready().then(()=>{if(!dead)els.forEach(b=>io.observe(b))});
  // hold still while the page scrolls, so scrolling stays smooth
  const hold=()=>{at=performance.now()+140},sc=root.querySelector('.body');sc?.addEventListener('scroll',hold,{passive:true});
  stop=()=>{dead=true;io.disconnect();sc?.removeEventListener('scroll',hold)}}
window.GodCards={
  html(){deck=Object.entries(S.lifts).filter(([id])=>EXI[id]).sort((a,b)=>b[1].rating-a[1].rating).map(([id,l],i)=>cardOf(id,l,i));
    return deck.length?`<div class="gcards">${deck.map(c=>`<button class="gcard" data-i="${c.i}" aria-label="${label(c)}" onclick="exSheet('${c.id}')" style="--k:${c.rk.hex}"><canvas class="art"></canvas><canvas></canvas></button>`).join('')}</div>`:`<div class="card muted">Your god cards appear here as you rank exercises.</div>`},
  mount,
  // one card as a picture, for tests
  async draw(id,l,k=2,t=3){await ready();const c=cardOf(id,l,0),T=layers(c,k),a=mk(T.body.width,T.body.height),f=mk((W+2*P)*k,(H+2*P)*k),o=mk(f.width,f.height),g=o.getContext('2d');compose(a.getContext('2d'),T,c,t);front(f.getContext('2d'),k,c);g.drawImage(a,(AX+P)*k,(AY+P)*k,AW*k,AH*k);g.drawImage(f,0,0);return o}};
})();
