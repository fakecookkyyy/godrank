// Godrank shared art: the 7 god-tier ranks, their crests, badges and the ranked bodygraph.
// Ladder runs from the 7th Great Power (North God) up to the 1st (Technique God).
(()=>{
window.RANKS = [
  {id:'north',     name:'North God',     jp:'北神', seat:7, hex:'#ff8f3a', dark:'#6e300a', light:'#ffc98a', lo:1,   hi:143,  tier:1, desc:'The 7th seat. Every ascent starts here. Raw strength, still finding its form.'},
  {id:'sword',     name:'Sword God',     jp:'剣神', seat:6, hex:'#cfe0f5', dark:'#525b6e', light:'#ffffff', lo:144, hi:286,  tier:2, desc:'The 6th seat. Clean, sharp technique on every rep.'},
  {id:'death',     name:'Death God',     jp:'死神', seat:5, hex:'#9a6bff', dark:'#1c0848', light:'#dccbff', lo:287, hi:429,  tier:3, desc:'The 5th seat. Stronger than most people in any gym.'},
  {id:'demon',     name:'Demon God',     jp:'魔神', seat:4, hex:'#ff3b4e', dark:'#4d0710', light:'#ff9fab', lo:430, hi:572,  tier:4, desc:'The 4th seat and the first of the upper ranks. The gap from here up is huge.'},
  {id:'fighting',  name:'Fighting God',  jp:'闘神', seat:3, hex:'#ffc83d', dark:'#7d5000', light:'#fff2ad', lo:573, hi:715,  tier:5, desc:'The 3rd seat. Armor-plated, competition-level strength.'},
  {id:'dragon',    name:'Dragon God',    jp:'龍神', seat:2, hex:'#2fe0b0', dark:'#075a4b', light:'#c9fff3', lo:716, hi:858,  tier:6, desc:'The 2nd seat. Elite strength, measured against the best in the world.'},
  {id:'technique', name:'Technique God', jp:'技神', seat:1, hex:'#5cc8ff', dark:'#164f8f', light:'#efffff', lo:859, hi:1000, tier:7, desc:'The 1st seat. The top of the ladder. Nobody has ever been pushed off it.'},
];

window.rankFor = function(rating){
  const r = RANKS.find(x => rating <= x.hi) || RANKS[6];
  const span = (r.hi - r.lo + 1) / 3;
  const d = Math.max(0, Math.min(2, Math.floor((rating - r.lo) / span)));
  const lp = Math.max(0, Math.min(99, Math.round(((rating - r.lo) - d*span) / span * 100)));
  return {rank:r, div:['I','II','III'][d], lp};
};

/* ---- badge art: black glass seals ----
   Each god has its own shape and mechanism, pressed into near-black glass, with the god's crest from the monument in the middle.
   Everything is asleep (dark, one hairline of light) until godfx.js wakes it. Units are -140..140 around the center. */
const TAU=Math.PI*2,cl=(x,a,b)=>x<a?a:x>b?b:x;
const h2=h=>{const n=parseInt(h.slice(1),16);return [n>>16&255,n>>8&255,n&255]};
const mix=(a,b,t)=>{const x=h2(a),y=h2(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const al=(h,a)=>h+Math.round(cl(a,0,1)*255).toString(16).padStart(2,'0');
const qc=(a,c,b,n=20)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return [u*u*a[0]+2*u*t*c[0]+t*t*b[0],u*u*a[1]+2*u*t*c[1]+t*t*b[1]]});
const gon=(n,R,rot=-Math.PI/2)=>Array.from({length:n},(_,i)=>[Math.cos(rot+i*TAU/n)*R,Math.sin(rot+i*TAU/n)*R]);
const mir=h=>[...h,...h.filter(p=>p[0]!==0).reverse().map(([x,y])=>[-x,y])];
// round every corner, return a dense outline
function soft(p,r){const o=[],n=p.length;p.forEach((c,i)=>{const a=p[(i+n-1)%n],b=p[(i+1)%n],A=[a[0]-c[0],a[1]-c[1]],B=[b[0]-c[0],b[1]-c[1]],la=Math.hypot(...A),lb=Math.hypot(...B),d=Math.min(r,la/2,lb/2);
  o.push(...qc([c[0]+A[0]/la*d,c[1]+A[1]/la*d],c,[c[0]+B[0]/lb*d,c[1]+B[1]/lb*d],12))});return o}
const arc=(r0,r1,a0,a1,n=24)=>{const P=(r,a)=>[Math.cos(a)*r,Math.sin(a)*r];return [...Array.from({length:n+1},(_,i)=>P(r1,a0+(a1-a0)*i/n)),...Array.from({length:n+1},(_,i)=>P(r0,a1+(a0-a1)*i/n))]};
const moon=(R,w)=>{const o=[];for(let i=0;i<=48;i++){const a=-.32+i/48*(Math.PI+.64);o.push([Math.cos(a)*R,Math.sin(a)*R])}for(let i=48;i>=0;i--){const a=-.32+i/48*(Math.PI+.64),q=R-w*Math.pow(Math.sin(i/48*Math.PI),1.5);o.push([Math.cos(a)*q,Math.sin(a)*q])}return o};
const slash=(o,L,w)=>{const a=-1.0,c=Math.cos(a),s=Math.sin(a),P=(d,q)=>[c*d-s*(q+o),s*d+c*(q+o)];return [...qc(P(-L,0),P(0,-w),P(L,0),16),...qc(P(L,0),P(0,w),P(-L,0),16).slice(1,-1)]};
const chev=(w,y,h)=>[[-w,y],[0,y+w*.62],[w,y],[w,y+h],[0,y+w*.62+h],[-w,y+h]];
const feather=(s,x0,y0,x1,y1,w)=>[...qc([x0*s,y0],[(x0+x1)*.62*s,y0+4],[x1*s,y1],12),...qc([x1*s,y1],[(x0+x1)*.42*s,y0-w*.4],[x0*s,y0-w],12).slice(1)];
// shape = outline, parts = the mechanism (lit one after another), n = how many are lit at division I, II, III
const SEAL={
  north:    {shape:soft(gon(6,112),30),z:1.12,y:0,parts:[0,1,2].map(i=>[arc(74,82,Math.PI/2+i*TAU/3-.93,Math.PI/2+i*TAU/3+.93)]),n:[1,2,3]},
  sword:    {shape:soft(mir([[0,-126],[52,-84],[66,0],[52,84],[0,126]]),22),z:1.18,y:0,parts:[[slash(-44,64,2.6)],[slash(44,64,2.6)],[slash(0,122,3)]],n:[1,2,3]},
  death:    {shape:gon(120,106),z:.86,y:-4,parts:[[moon(94,13)],[moon(77,9)],[moon(64,6)]],n:[1,2,3]},
  demon:    {shape:soft([...qc([-128,0],[0,-146],[128,0],30),...qc([128,0],[0,146],[-128,0],30).slice(1,-1)],6),z:.82,y:0,parts:[[arc(53,57,0,TAU-.001,80)],Array.from({length:28},(_,i)=>arc(59.5,64.5,i*TAU/28-.045,i*TAU/28+.045,2)),[[...qc([70,-3],[92,-3],[114,0],8),...qc([114,0],[92,3],[70,3],8)],[...qc([-70,-3],[-92,-3],[-114,0],8),...qc([-114,0],[-92,3],[-70,3],8)]]],n:[1,2,3]},
  fighting: {shape:soft([[-88,-96],[88,-96],[92,-6],[54,66],[0,112],[-54,66],[-92,-6]],34),z:1.12,y:-26,parts:[[chev(54,31,8)],[chev(40,53,8)],[chev(25,75,8)]],n:[1,2,3]},
  dragon:   {shape:soft([[0,-128],[100,0],[0,128],[-100,0]],36),z:.98,y:-14,parts:[[1,-1].map(s=>feather(s,3,72,64,24,11)),[1,-1].map(s=>feather(s,3,88,50,49,10)),[1,-1].map(s=>feather(s,3,103,34,72,9))],n:[1,2,3]},
  technique:{shape:soft(gon(7,114),30),z:1.12,y:0,parts:[...Array(7)].map((_,i)=>[arc(77,87,-Math.PI/2+i*TAU/7-.39,-Math.PI/2+i*TAU/7+.39)]),n:[3,5,7]},
};
const SEATCOL=['technique','dragon','fighting','demon','death','sword','north'].map(id=>RANKS.find(r=>r.id===id).hex);
const trace=(g,p,k=1)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x*k,y*k):g.moveTo(x*k,y*k));g.closePath()};
const lin=(g,x0,y0,x1,y1,...s)=>{const q=g.createLinearGradient(x0,y0,x1,y1);s.forEach(([o,c])=>q.addColorStop(o,c));return q};
const radial=(g,x,y,r,...s)=>{const q=g.createRadialGradient(x,y,0,x,y,r);s.forEach(([o,c])=>q.addColorStop(o,c));return q};
// one clean stroke with a gradient along it; box = bounds of the outline
const box=p=>{const x=p.map(q=>q[0]),y=p.map(q=>q[1]);return [Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]};
function rim(g,p,w,...st){const [x0,y0,x1,y1]=box(p),[dir,...s]=st;g.lineWidth=w;trace(g,p);g.strokeStyle=dir==='down'?lin(g,0,y0,0,y1,...s):lin(g,x1,y0,x0+(x1-x0)*.2,y1,...s);g.stroke()}
const partCol=(r,i)=>r.id==='technique'?SEATCOL[i]:r.hex;
const LAYER={
  // sleeping seal: body, faint edge, everything only pressed in
  base(g,A,r,lod){const S=A.shape,ys=S.map(p=>p[1]),t=Math.min(...ys),b=Math.max(...ys);
    g.save();g.shadowColor='#000000';g.shadowBlur=18*g.k;g.shadowOffsetY=7*g.k;trace(g,S);g.fillStyle='#08080a';g.fill();g.restore();
    trace(g,S);g.fillStyle=lin(g,0,t,0,b,[0,'#1c1d20'],[.45,'#101113'],[1,'#0a0a0c']);g.fill();
    g.save();trace(g,S);g.clip();g.fillStyle=lin(g,-90,t,30,30,[0,'#ffffff16'],[1,'#ffffff00']);g.beginPath();g.moveTo(-150,t);g.lineTo(28,t);g.lineTo(-52,b);g.lineTo(-150,b);g.fill();
    g.fillStyle=lin(g,0,b-34,0,b,[0,'#00000000'],[1,'#00000066']);g.fillRect(-150,b-34,300,34);g.restore();
    if(!lod)A.parts.forEach(q=>q.forEach(p=>{trace(g,p);g.fillStyle='#070708';g.fill();rim(g,p,.7,'down',[0,'#ffffff0c'],[1,'#ffffff30'])}));
    this.press(g,A,r,lod);
    rim(g,S,lod?2.4:1.3,'diag',[0,'#ffffff70'],[.45,'#ffffff20'],[1,'#ffffff24'])},
  press(g,A,r,lod){const c=crestPath(r.id);g.save();g.translate(0,A.y);g.scale(A.z,A.z);g.fillStyle='#050506';g.fill(c,'evenodd');g.strokeStyle=lin(g,-20,-50,30,50,[0,'#ffffff12'],[.6,'#ffffff30'],[1,'#ffffff55']);g.lineWidth=(lod?1.6:.8)/A.z;g.stroke(c);g.restore()},
  // light welling up from the bottom edge
  glow(g,A,r){const b=Math.max(...A.shape.map(p=>p[1]));g.save();trace(g,A.shape);g.clip();g.translate(0,b);g.scale(1,.62);g.fillStyle=radial(g,0,8,150,[0,al(mix(r.hex,'#ffffff',.18),.72)],[.3,al(r.hex,.36)],[.65,al(r.hex,.1)],[1,al(r.hex,0)]);g.fillRect(-160,-240,320,260);g.restore()},
  // lit border: white where the light hits, the god's color underneath
  edge(g,A,r,lod){const c=mix(r.hex,'#ffffff',.3);g.save();g.shadowColor=r.hex;g.shadowBlur=9*g.k;rim(g,A.shape,lod?2.8:1.7,'down',[0,al(c,0)],[.5,al(c,.04)],[.82,al(c,.55)],[1,c]);g.restore();rim(g,A.shape,lod?2:1.25,'diag',[0,'#ffffff'],[.28,'#ffffffa0'],[.55,'#ffffff18'],[1,'#ffffff00'])},
  // a soft beam from the upper right, like a lamp behind the glass
  cone(g,A){const [,y0,x1,y1]=box(A.shape),X=x1+16,Y=y0+(y1-y0)*.3,a=2.72;g.save();trace(g,A.shape);g.clip();g.translate(X,Y);g.rotate(a);
    const q=document.createElement('canvas');q.width=q.height=128;const c=q.getContext('2d'),im=c.createImageData(128,128);   // smooth falloff along and across the beam
    for(let y=0;y<128;y++)for(let x=0;x<128;x++){const d=x/128,w=(y-64)/64/(.14+d*.72),v=Math.max(0,1-w*w),k=(y*128+x)*4;im.data[k]=im.data[k+1]=im.data[k+2]=255;im.data[k+3]=v*v*Math.pow(1-d,2.3)*150}
    c.putImageData(im,0,0);g.drawImage(q,0,-75,190,150);g.restore()},
  crest(g,A,r,lod){const c=crestPath(r.id);g.save();g.translate(0,A.y);g.scale(A.z,A.z);g.shadowColor=r.hex;const f=lin(g,18,-50,-10,50,[0,mix(r.hex,'#ffffff',.82)],[.42,mix(r.hex,'#ffffff',.34)],[1,r.hex]);g.fillStyle=f;for(const b of lod?[7]:[22,9]){g.shadowBlur=b*g.k;g.fill(c,'evenodd')}g.shadowBlur=0;if(lod){g.strokeStyle=f;g.lineWidth=2.2;g.stroke(c)}else{g.strokeStyle=lin(g,24,-50,-14,34,[0,'#ffffffee'],[.5,'#ffffff40'],[1,'#ffffff00']);g.lineWidth=.9/A.z;g.stroke(c)}g.restore()},
  // second and third outline for divisions II and III
  echo(g,A,r,lod,i){const k=1.075+.065*i;const c=mix(r.hex,'#ffffff',.3);rim(g,A.shape.map(([x,y])=>[x*k,y*k]),lod?1.8:1,'down',[0,al(c,.5-.15*i)],[.4,al(c,.1)],[1,al(c,.75-.2*i)])},
};
function part(g,A,r,i){const c=partCol(r,i);g.save();g.shadowColor=c;for(const p of A.parts[i]){trace(g,p);const ys=p.map(q=>q[1]);g.fillStyle=lin(g,20,Math.min(...ys),-10,Math.max(...ys)+1,[0,mix(c,'#ffffff',.6)],[1,c]);g.shadowBlur=11*g.k;g.fill();g.shadowBlur=0;rim(g,p,.8,'down',[0,'#ffffffa0'],[.5,'#ffffff20'],[1,'#ffffff00'])}g.restore()}
const SPAN=280,lcache={};
// one layer as a px x px canvas; 'all' = the whole seal awake at division lv; i = part or echo number
window.badgeLayer=function(r,layer,px,lod=false,i=0){
  const key=[r.id,layer,px,lod,i].join();if(lcache[key])return lcache[key];
  const c=document.createElement('canvas');c.width=c.height=px;const g=c.getContext('2d'),A=SEAL[r.id],k=px/SPAN*(lod?1.08:1);g.k=k;
  g.setTransform(k,0,0,k,px/2,px/2);g.lineJoin='round';
  if(layer==='part')part(g,A,r,i);
  else if(layer==='all'){for(let e=1;e<i;e++)LAYER.echo(g,A,r,lod,e-1);LAYER.base(g,A,r,lod);g.globalCompositeOperation='lighter';LAYER.glow(g,A,r);if(!lod||px>140)LAYER.cone(g,A);LAYER.edge(g,A,r,lod);g.globalCompositeOperation='source-over';for(let p=0;p<A.n[i-1];p++)part(g,A,r,p);LAYER.crest(g,A,r,lod)}
  else LAYER[layer](g,A,r,lod,i);
  return lcache[key]=c;
};
window.SEAL=SEAL;window.SEAL_SPAN=SPAN;window.SEATCOL=SEATCOL;

/* ---- flat one-color crests (Seven Powers monument and seats) ---- */
const PENDANT=`<path d="M30 8 Q50 30 70 8" fill="none" stroke="currentColor" stroke-width="4"/>
  <path d="M50 26 L70 50 L50 94 L30 50Z M50 40 L60 52 L50 76 L40 52Z" fill-rule="evenodd"/><circle cx="50" cy="52" r="5"/>`;
/* ---- the crests of the Seven Great Powers, redrawn after the motifs on the monuments ----
   c = [center x, center y, scale]; one = drawn once, half = right side, mirrored for the left */
const CREST={
  technique:{c:[115,98,.53],one:'M115 48Q124 60 118 72L132 84L115 104L98 84L112 72Q106 60 115 48ZM115 57Q111 64 115 70Q119 64 115 57ZM115 77L106 85L115 96L124 85Z',
    half:'M130 44Q142 52 155 42Q150 52 142 56Q142 69 133 75Q123 73 120 64Q129 66 132 58Q133 50 130 44ZM122 117Q138 113 142 99Q135 82 157 64Q152 80 163 84Q180 62 209 82Q190 82 182 92Q176 105 158 106Q144 119 122 117ZM127 121Q152 110 176 111Q190 104 207 117Q190 114 184 119Q176 116 160 120Q144 126 127 121ZM122 129Q150 124 170 132Q178 145 197 156Q178 153 172 149Q162 151 156 143Q144 133 122 129Z'},
  dragon:{c:[350,103,.62],one:'M304 104Q299 88 308 74Q318 64 340 66Q356 48 384 29Q380 42 386 46Q400 44 412 56Q420 66 429 79Q408 72 392 80Q380 72 366 76L352 88Q344 92 330 90L318 100ZM288 48Q293 66 286 78Q282 90 288 100L298 112Q286 112 280 126Q284 108 274 92Q272 84 282 74Q288 64 288 48ZM306 110Q330 108 344 100L336 96L356 94Q372 82 392 86Q414 100 419 142Q404 114 386 112Q368 122 340 110Q322 118 306 110ZM288 110Q300 122 320 119Q331 122 328 140Q340 135 346 127Q344 144 350 150Q357 154 368 151Q356 163 346 160Q348 170 340 177Q330 160 308 158Q302 150 304 140L312 146Q316 134 304 130Q292 134 288 128Z'},
  fighting:{c:[116,308,.6],one:'M116 280Q122 300 119 340L116 375L113 340Q110 300 116 280Z',
    half:'M116 253Q124 240 142 245Q134 250 134 256Q150 276 199 286Q190 292 187 304Q166 284 142 278Q124 268 116 263ZM123 276Q134 286 148 283Q139 294 140 318Q129 330 125 353Q119 320 123 276ZM161 303Q166 330 147 347Q136 353 128 370Q125 337 144 322Q157 316 161 303ZM149 327Q136 336 134 351Q147 342 149 327ZM152 292Q161 295 167 306Q163 330 168 366L146 370Q158 353 160 336Q162 314 152 292Z'},
  demon:{c:[344,311,.53],one:'M344 219Q357 240 344 261Q331 240 344 219ZM344 349Q355 376 344 404Q333 376 344 349ZM257 296Q256 313 272 309Q286 305 300 291Q320 279 344 279Q368 279 388 291Q402 305 416 309Q432 313 431 296Q428 287 420 291Q423 300 415 298Q392 265 344 265Q296 265 273 298Q265 300 268 291Q260 287 257 296ZM301 313Q326 318 344 331Q362 318 387 313Q366 326 344 346Q322 326 301 313ZM330 317Q320 308 324 296Q330 284 344 284Q358 284 364 296Q368 308 358 317Q361 305 356 299Q351 293 344 293Q337 293 332 299Q327 305 330 317ZM344 300A6 6 0 1 0 344.1 300Z',
    half:'M371 265Q379 247 402 245Q395 265 371 265ZM403 333Q419 335 427 351Q410 351 403 333ZM377 343Q391 353 393 370Q379 363 377 343Z'},
  death:{c:[116,518,.6],one:'M76 478Q76 440 116 440Q156 440 156 478Q154 490 143 495Q148 488 146 476Q144 454 116 454Q88 454 86 476Q84 488 89 495Q78 490 76 478ZM98 484Q96 464 116 464Q136 464 134 484Q132 494 123 497Q128 488 126 482Q124 474 116 474Q108 474 106 482Q104 488 109 497Q100 494 98 484ZM116 524Q121 540 128 546Q121 556 120 572L127 578L116 599L105 578L112 572Q111 556 104 546Q111 540 116 524Z',
    half:'M123 513Q140 498 158 491Q168 500 198 519Q180 514 172 519Q164 505 150 511Q138 515 123 513ZM127 541Q140 515 164 517Q182 521 195 542Q186 552 176 565Q158 567 143 552Q156 556 168 550Q176 542 166 532Q150 526 127 541ZM127 556Q140 572 156 568Q166 576 188 576Q170 582 164 589Q156 581 146 581Q133 578 127 556Z'},
  sword:{c:[352,516,.57],one:'M326 432Q331 470 326 500Q330 530 348 528Q351 518 346 510Q357 524 361 542Q372 550 378 539Q387 545 387 552Q380 566 394 576Q400 578 402 569Q409 588 424 599Q400 597 384 591Q390 582 376 570Q366 564 360 570L354 573Q330 567 308 541Q290 520 290 500Q296 490 302 490Q300 474 308 461Q310 474 314 470Q319 456 326 432ZM321 484Q308 510 330 541Q342 555 354 557Q331 536 326 512Q321 500 321 484Z'},
  north:{c:[235,428,.295],one:'M235 392L246 412Q240 440 241 470Q241 520 246 545L235 589L224 545Q229 520 229 470Q230 440 224 412Z',
    half:'M239 268Q246 300 280 338L264 361L288 361L283 372L305 385L262 378L245 391Q250 372 261 352Q242 322 239 268ZM269 302Q318 318 372 308L351 342L347 357L325 391L310 391L326 330Q296 327 269 302ZM250 453Q249 398 290 395Q325 394 352 404Q300 403 277 419Q259 432 263 450Q257 459 250 453ZM337 412Q319 428 319 440L325 448L315 452L319 472L303 463Q273 457 265 500Q262 530 271 540L256 557Q242 520 246 490Q250 450 285 447Q308 440 316 424Z'},
};
const crestP={};
// the crest as a path in a -50..50 box
window.crestPath=function(id){if(crestP[id])return crestP[id];const {c:[x,y,s],one,half}=CREST[id],p=new Path2D(),m=k=>new DOMMatrix([s*k,0,0,s,-x*s*k,-y*s]);
  if(one)p.addPath(new Path2D(one),m(1));if(half){p.addPath(new Path2D(half),m(1));p.addPath(new Path2D(half),m(-1))}return crestP[id]=p};
window.emblem=function(key,size=40,color='currentColor'){
  const C=CREST[key];let b=PENDANT;
  if(C){const [x,y,s]=C.c,t=k=>`transform="translate(50 50) scale(${s*k} ${s}) translate(${-x} ${-y})"`;b=(C.one?`<path fill-rule="evenodd" d="${C.one}" ${t(1)}/>`:'')+(C.half?`<path fill-rule="evenodd" d="${C.half}" ${t(1)}/><path fill-rule="evenodd" d="${C.half}" ${t(-1)}/>`:'')}
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" fill="${color}" style="color:${color}">${b}</svg>`;
};

/* ---- ranked bodygraph (front + back), Liftoff-style light figure ---- */
// left half on a 200x400 canvas; the right half is mirrored
const SIL='M100 66 L90 68 C80 74 66 75 57 80 C47 85 43 97 43 112 L40 150 C38 166 35 186 33 205 C29 212 25 222 27 233 L36 235 C40 224 42 215 45 208 C49 189 52 171 55 152 L58 124 C60 142 62 162 66 182 C64 193 62 201 62 211 C60 241 61 270 66 292 C64 320 66 345 69 368 L65 384 C65 390 69 393 80 393 L90 393 C93 387 91 378 88 368 C90 345 92 320 93 296 C95 270 97 242 98 218 L100 216Z';
const BODY = {
  front: [
    ['traps','M90 70 C82 75 72 77 62 80 C74 82 84 84 93 87Z'],
    ['shoulders','M58 81 C48 85 44 97 44 113 C48 119 54 121 58 118 C60 104 64 92 70 86Z'],
    ['chest','M71 86 C80 84 92 84 99 86 V118 C90 123 78 123 68 116 C62 108 62 96 71 86Z'],
    ['biceps','M44 115 C42 128 42 140 44 150 C50 154 56 150 58 140 C58 130 58 124 57 120Z'],
    ['forearms','M44 152 C40 170 36 188 34 204 L44 206 C48 188 52 170 56 152Z'],
    ['core','M66 121 C68 140 68 160 70 180 C72 190 76 198 82 205 L84 191 C78 171 76 150 76 124Z'],
    ['core','M80 124 H98 V140 H81Z'],['core','M81 142 H98 V158 H82Z'],['core','M82 160 H98 V176 H83Z'],
    ['core','M83 178 H98 V207 C92 205 86 199 84 193Z'],
    ['quads','M64 214 C60 240 62 268 70 288 L78 290 C76 262 78 236 82 216 C76 210 70 208 64 214Z'],
    ['quads','M83 216 C79 238 79 262 81 290 C86 292 91 290 93 284 C95 262 95 240 92 222Z'],
    ['quads','M93 220 C96 222 97 224 97 228 L96 252 C95 242 94 232 93 224Z'],
    ['calves','M68 300 C66 320 68 345 72 362 L79 362 C79 340 81 318 83 300Z'],
    ['calves','M86 300 C90 320 90 345 87 362 L82 362 C82 340 84 318 86 300Z'],
  ],
  back: [
    ['traps','M100 64 L92 70 C82 75 70 77 62 80 C76 86 88 96 100 128Z'],
    ['shoulders','M58 81 C48 85 44 97 44 113 C48 119 54 121 58 118 C60 104 64 92 70 86Z'],
    ['triceps','M44 115 C42 130 42 142 46 152 C52 154 56 148 58 138 L57 120Z'],
    ['forearms','M44 154 C40 170 36 188 34 204 L44 206 C48 188 52 170 56 154Z'],
    ['back','M70 92 C66 118 68 150 74 172 C84 178 92 182 99 186 V132 C92 118 82 100 70 92Z'],
    ['back','M74 175 C76 187 78 196 80 203 H99 V189 C90 185 82 181 74 175Z'],
    ['glutes','M64 207 C62 223 66 237 78 243 C90 245 98 241 99 233 V205Z'],
    ['hams','M66 245 C64 263 66 281 72 292 L81 292 C81 272 80 258 80 247Z'],
    ['hams','M82 247 C88 263 92 279 92 292 L96 290 C97 270 96 256 96 245Z'],
    ['calves','M68 300 C62 318 66 336 76 347 L83 343 C85 327 85 313 83 300Z'],
    ['calves','M86 300 C92 314 92 330 88 343 L91 347 C96 331 96 313 92 300Z'],
  ],
};
const HEAD = side => side==='front' ? `
  <ellipse cx="100" cy="34" rx="17" ry="21" fill="#dcdced"/>
  <ellipse cx="82" cy="37" rx="3.5" ry="5" fill="#d2d2e4"/><ellipse cx="118" cy="37" rx="3.5" ry="5" fill="#d2d2e4"/>
  <path d="M83 28 C82 12 92 8 100 9 C110 8 119 12 117 28 C114 21 108 18 100 19 C92 18 86 21 83 28Z" fill="#c9c9dc"/>
  <circle cx="93" cy="35" r="2.4" fill="#8b8aa3"/><circle cx="107" cy="35" r="2.4" fill="#8b8aa3"/>
  <path d="M93 44 Q100 50 107 44" stroke="#8b8aa3" stroke-width="2" fill="none" stroke-linecap="round"/>` : `
  <ellipse cx="82" cy="37" rx="3.5" ry="5" fill="#d2d2e4"/><ellipse cx="118" cy="37" rx="3.5" ry="5" fill="#d2d2e4"/>
  <ellipse cx="100" cy="34" rx="17" ry="21" fill="#c9c9dc"/>`;
window.MUSCLE_NAMES={chest:'Chest',shoulders:'Shoulders',traps:'Traps',biceps:'Biceps',triceps:'Triceps',forearms:'Forearms',core:'Core',back:'Back',glutes:'Glutes',quads:'Quads',hams:'Hamstrings',calves:'Calves'};
// colorOf(muscle) -> hex, or null when unranked
window.bodygraph = function(side, colorOf, height=320){
  const half=BODY[side].map(([m,d])=>`<path d="${d}" fill="${colorOf(m)||'#c6c7da'}" stroke="#e9e9f5" stroke-width="1.3" stroke-linejoin="round"/>`).join('');
  const sil=`<path d="${SIL}" fill="#c6c7da"/>`;
  return `<svg viewBox="22 4 156 392" height="${height}" style="display:block;margin:0 auto">
   ${HEAD(side)}<path d="M90 52 H110 L111 72 H89Z" fill="#cfd0e1"/>
   ${sil}<g transform="translate(200 0) scale(-1 1)">${sil}</g>
   <path d="M30 222 C28 228 30 234 36 235 C40 224 42 215 45 208 L34 205 C31 210 29 216 30 222Z" fill="#dcdced"/>
   <path d="M170 222 C172 228 170 234 164 235 C160 224 158 215 155 208 L166 205 C169 210 171 216 170 222Z" fill="#dcdced"/>
   <path d="M66 372 L65 384 C65 390 69 393 80 393 L90 393 C93 387 91 378 88 370Z M134 372 L135 384 C135 390 131 393 120 393 L110 393 C107 387 109 378 112 370Z" fill="#dcdced"/>
   <g>${half}</g><g transform="translate(200 0) scale(-1 1)">${half}</g>
   <path d="M100 ${side==='front'?86:64} V${side==='front'?207:203}" stroke="#e9e9f5" stroke-width="1.3"/></svg>`;
};
})();
