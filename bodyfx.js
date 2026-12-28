// BodyFX: the living powers on the bodygraph. Every ranked muscle is painted on the graphics chip with its own god's effect;
// the god most of your muscles are at also fills the air behind you. bodygraph.js keeps the plain painted body underneath
// for phones that can't run this, and while it loads.
(()=>{
const VX=216,VY=8,VW=850,VH=840,HW=VW/2,HH=VH/2;           // the part of the 1296x864 drawing on screen, and the half-size maps
const GODS=['north','sword','death','demon','fighting','dragon','technique'];
const MUS=['chest','shoulders','traps','biceps','triceps','forearms','core','back','glutes','quads','hams','calves'];
// where an eye / spell circle sits on each muscle: muscle, x, y, half width, tilt
const SPOT=[['chest',347,227,38.5,-0.06],['chest',437,227,38.5,-0.06],['shoulders',294,226,14.5,-0.15],['shoulders',490,226,14.5,-0.15],['biceps',299,288,18,-0.15],['biceps',489,288,18,-0.15],['forearms',285,366,16,-0.1],['forearms',506,368,16,-0.1],['core',392,322,30,0],['core',392,402,20,0],['quads',348,484,23,-0.1],['quads',435,484,23,-0.1],['calves',337,658,14,0],['calves',450,658,14,0],['traps',891,215,24,0],['traps',891,275,16,0],['shoulders',802,216,15,-0.15],['shoulders',977,216,15,-0.15],['triceps',793,284,16,-0.1],['triceps',986,284,16,-0.1],['forearms',776,379,15,-0.1],['forearms',1005,379,15,-0.1],['back',852,303,26,-0.2],['back',931,303,26,-0.2],['glutes',855,420,27,-0.1],['glutes',927,420,27,-0.1],['hams',848,530,22,-0.05],['hams',933,530,22,-0.05],['calves',844,651,17,0],['calves',939,651,17,0]];
const COL={technique:['.03,.16,.62','.12,.55,1.','.80,.97,1.'],dragon:['.012,.17,.045','.10,.80,.20','.86,1.,.80'],fighting:['.42,.15,.01','1.,.50,.05','1.,.92,.62'],demon:['.30,.004,.02','1.,.045,.07','1.,.72,.68'],death:['.16,.05,.52','.48,.20,1.','.95,.88,1.'],sword:['.10,.15,.26','.52,.68,.95','.96,.99,1.'],north:['.32,.09,.02','1.,.40,.08','1.,.90,.70']};
const VS='#version 300 es\nout vec2 v;void main(){vec2 a=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);v=a*.5+.5;gl_Position=vec4(a,0,1);}';
const COM=g=>`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform sampler2D B,F,D,K,E,N;uniform float t,px;uniform vec4 SP[${SPOT.length}];in vec2 v;out vec4 o;
const vec2 O0=vec2(${VX}.,${VY}.),SZ=vec2(${VW}.,${VH}.);const float W=1.0471976;const vec3 A=vec3(${COL[g][0]}),M=vec3(${COL[g][1]}),Z=vec3(${COL[g][2]});
float h1(vec2 x){vec3 p=fract(vec3(x.xyx)*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}vec2 h2(vec2 x){return vec2(h1(x),h1(x+71.7));}
float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fbm(vec2 x){float s=0.,w=.5;for(int i=0;i<4;i++){s+=w*n(x);x=mat2(1.6,1.2,-1.2,1.6)*x+3.1;w*=.5;}return s+.031;}
vec3 vor(vec2 x){vec2 i=floor(x),f=fract(x),mg=vec2(0),mr=vec2(0);float md=8.;for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec2 g=vec2(z,y),r=g+h2(i+g)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}float e=8.;for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec2 g=mg+vec2(z,y),r=g+h2(i+g)-f;if(dot(mr-r,mr-r)>1e-4)e=min(e,dot(.5*(mr+r),normalize(r-mr)));}return vec3(e,h1(i+mg),sqrt(md));}
vec2 uvo(vec2 P){return (P-O0)/SZ;}
float hgt(vec2 P){return textureLod(F,uvo(P),0.).a;}
vec3 nrm(vec2 P){float e=2.;return normalize(vec3(hgt(P-vec2(e,0))-hgt(P+vec2(e,0)),hgt(P-vec2(0,e))-hgt(P+vec2(0,e)),2.*e*.62));}
vec3 stars(vec2 P,float z){vec3 r=vec3(0);for(float i=0.;i<3.;i++){vec2 y=P*(.05+.05*i)*z+i*31.;vec2 c=floor(y);float k=h1(c+i);vec2 d=fract(y)-.15-.7*h2(c);float m=smoothstep(.09,.0,length(d))*step(.80,k);r+=mix(vec3(.6,.7,1.),vec3(1.,.82,.7),h1(c+9.))*m*pow(h1(c+3.),3.)*(2.5-.5*i)*(.7+.3*sin(t*2.+k*50.));}return r;}
float dust(vec2 P,vec2 vel,float s){float r=0.;for(float i=0.;i<3.;i++){vec2 y=(P-vel*t*(1.+i*.5))*(.012+.008*i)*s+i*13.;vec2 c=floor(y);vec2 d=fract(y)-.2-.6*h2(c);float z=h1(c+5.);r+=smoothstep(.030+.05*z,.0,length(d))*step(.55,h1(c+2.))*(.25+.5*z);}return r;}
float seg(vec2 p,vec2 a,vec2 b){vec2 e=b-a,w=p-a;return length(w-e*clamp(dot(w,e)/(dot(e,e)+1e-4),0.,1.));}
float gly(vec2 p,float s){float d=9.;vec2 a=floor(h2(vec2(s,1.))*3.)*.36+.14;for(float i=0.;i<4.;i++){vec2 b=floor(h2(vec2(s,i+2.))*3.)*.36+.14;d=min(d,seg(p,a,b));a=b;}return d;}
float rdg(float x){return 1.-abs(2.*x-1.);}mat2 ro(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
float shine(vec2 P,float off){float a=P.x*.88+P.y*.47,sw=mod(a-t*150.+off+3000.,900.);return exp(-pow((sw-200.)/7.,2.))+.7*exp(-pow((sw-228.)/3.,2.))+.06*exp(-pow((sw-200.)/60.,2.));}
`;
// slashes of light in the air; amt = how strong
const CUTS=`vec3 cuts(vec2 P,vec3 col,float bend,float L0,float amt){for(float i=0.;i<9.;i++){float p=fract(t/3.+i/9.+h1(vec2(i,1.))*.06)*3.4;if(p>1.)continue;float sx=mod(i,2.)<.5?-1.:1.;vec2 c=vec2(392.+sx*(118.+34.*h1(vec2(i,3.))),110.+560.*h1(vec2(i,5.)));float a=(h1(vec2(i,7.))-.5)*1.6+sx*.9;vec2 e=ro(a)*(P-c);float L=L0+40.*h1(vec2(i,8.));e.y+=e.x*e.x*bend*sx;float hd=smoothstep(0.,.18,p)*2.-1.,tl=smoothstep(.22,1.,p)*2.-1.,x=e.x/L,bd=smoothstep(tl-.02,tl+.35,x)*step(x,hd)*max(0.,1.-x*x),w=2.6*bd*(1.-p*.6)+.01;col+=(Z*smoothstep(w,w*.3,abs(e.y))*1.6+M*exp(-abs(e.y)/(3.+8.*bd))*.42*bd)*step(.02,bd)*(1.-p*.5)*amt;}return col;}`;
const CIRC=`float aa(float d,float w){float q=max(.75,.8/px);return smoothstep(w+q,w-q*.35,abs(d));}
float circ(vec2 e,float R,float dr,float sd){float r=length(e);if(r>R*1.08)return 0.;bool bg=R>100.;float w=bg?1.2:max(.55,R*.018),B=bg?.085:.20,b0=bg?.80:.715;float f=aa(r-R,w*1.5)+aa(r-R*.93,w*.7)+aa(r-R*(b0-.015),w)+aa(r-R*(b0-.05),w*.5);float N=bg?54.:R>30.?18.:12.;float a=(atan(e.y,e.x)/6.28318+dr*t/18.)*N;vec2 g=vec2((fract(a)-.5)*(6.28318*R*(b0+B*.5)/N)/(R*B)+.5,(r-R*b0)/(R*B));if(g.x>.02&&g.x<.98&&g.y>.02&&g.y<.98){float gd=gly(vec2(g.x,1.-g.y),mod(floor(a),N/3.)+sd*7.)*R*B;f+=smoothstep(w+.8,w-.2,gd)*.95;}
 vec2 h=ro(-dr*t*W/3.)*e;float tr=99.;for(float m=0.;m<3.;m++){float a0=m*2.0944,a1=a0+2.0944;vec2 p0=vec2(cos(a0),sin(a0))*R*(b0-.05),p1=vec2(cos(a1),sin(a1))*R*(b0-.05);tr=min(tr,min(seg(h,p0,p1),seg(h,-p0,-p1)));}f+=smoothstep(w+.8,w-.2,tr)*.95;f+=aa(r-R*.325,w*.8);
 if(R>30.){vec2 q=abs(ro(dr*t*W/2.)*e);f+=smoothstep(1.4,.2,abs(q.x+q.y-R*.19))*.8;f+=smoothstep(R*.055,R*.03,r);}else f+=smoothstep(R*.10,R*.06,r);return min(f,1.25);}`;
const RIBBON=`vec4 ribbon(vec2 P,float y,float R,float ti,float hf,float th,float sd){vec2 q=ro(ti)*(P-vec2(392.,y));if(q.y*hf<0.)return vec4(0);vec2 e=q/vec2(1.,.22);float r=length(e),an=atan(e.y,e.x),x=(r-R)/th,ed=1.-abs(x);if(ed<0.)return vec4(0);vec2 k=vec2(cos(an-t*W+sd),sin(an-t*W+sd));float s=n(vec2(x*4.+sd,0.)+k*2.4)*.55+n(vec2(x*12.,3.+sd)+k*5.)*.45,f=smoothstep(.42,.72,s)*smoothstep(0.,.5,ed)*(.35+.65*smoothstep(-.6,.8,k.x));return vec4(mix(M,Z,pow(f,3.))*f*1.3,f);}`;
const SPARKS=`vec3 sparks(vec2 P,vec3 col,float up){for(float i=0.;i<40.;i++){float p=fract(t/6.*(1.+floor(h1(vec2(i,2.))*1.99))+h1(vec2(i,4.)));vec2 c=vec2(392.+(h1(vec2(i,3.))-.5)*430.+sin(p*7.+i)*16.,825.-p*(420.+330.*h1(vec2(i,5.)))),e=P-c;float s=(.9+1.5*h1(vec2(i,8.)))*(1.-p)*smoothstep(0.,.1,p);float q=dot(e,e);if(q>900.)continue;col+=mix(M,Z,.4)*(exp(-dot(e*vec2(1.,up),e*vec2(1.,up))/(s*s+.05))*2.+exp(-q/(60.*s+1.))*.09)*step(.03,s);}return col;}`;
// the Demon badge itself, as a living eye
const EYES=()=>`
vec4 til(vec2 b,vec2 c,float lod){vec2 u=b/${SEAL_SPAN.toFixed(1)}+.5;if(min(u.x,u.y)<.004||max(u.x,u.y)>.996)return vec4(0.);vec4 q=textureLod(E,(u+c)*.5,lod);return vec4(pow(q.rgb,vec3(1.9)),q.a);}
float sw(float a,float b,float x){return smoothstep(a,b,x);}
vec2 gaze(float T){T=mod(T,6.);return vec2(17.*(sw(1.2,1.36,T)-sw(2.5,2.66,T))-17.*(sw(3.3,3.46,T)-sw(4.5,4.66,T)),5.*(sw(3.3,3.46,T)-sw(4.5,4.66,T)));}`;

// pre: helpers · in: inside a muscle (writes s) · back: in the air behind him · front: in front of him · k: energy along the outline · fog
const FX={
technique:{k:.30,pre:CIRC,in:`float mi=fbm(P*.014+vec2(fbm(P*.012+t*.06)*1.6,-t*.05));s=vec3(.0015,.004,.013)+A*pow(mi,3.)*.95+stars(P0,1.)*.25;if(id>=0){vec4 q=SP[id];vec2 e=P0-q.xy;float R=q.z*(q.z>30.?1.:1.12),k=float(id),f=circ(e,R,mod(k,2.)<.5?1.:-1.,k),pu=.62+.38*sin(t*W+k*1.3),r=length(e);s*=1.-.45*smoothstep(R*1.08,R*.9,r);s+=(M*f*.52+Z*pow(min(f,1.),3.)*.46)*pu;s+=M*exp(-abs(r-R*.8)/(R*.22))*.045*pu*step(r,R*1.5);}`,
 back:`{vec2 e=P-vec2(392.,225.);float f=circ(e,171.,1.,3.);col+=(M*f*.30+Z*f*f*.26);col+=M*exp(-abs(length(e)-143.)/30.)*.030;}`},
dragon:{k:.30,in:`vec2 N=nrm(P0).xy;vec2 q=P+N*4.+(vec2(n(P*.012),n(P*.012+8.))-.5)*12.;q.x=q.x-392.;q=ro(sign(q.x)*-.10)*q;vec2 S=vec2(12.5,17.);float a=q.x/S.x+q.y/S.y,b=q.x/S.x-q.y/S.y;vec2 c=vec2(floor(a),floor(b)),f=vec2(fract(a),fract(b))-.5;float lx=(f.x+f.y),ly=(f.x-f.y);// lx across, ly down, both -1..1
 float ed=.5-max(abs(f.x),abs(f.y));float rd=.5-pow(pow(abs(f.x),3.4)+pow(abs(f.y),3.4),1./3.4);float h=h1(c);vec2 cp=vec2((c.x+c.y+1.)*.5*S.x,(c.x-c.y)*.5*S.y);
 float bl=n(cp*.030+vec2(3.,sign(P.x-392.)*5.))*.65+n(cp*.075+9.)*.35;float dk=smoothstep(.50,.56,bl),rm=smoothstep(.075,.0,abs(bl-.515));
 vec3 g1=vec3(.060,.300,.050),g2=vec3(.010,.050,.018),g3=vec3(.330,.520,.110);vec3 bc=mix(g1,g2,dk);bc=mix(bc,g3,rm*.75);bc*=.70+.60*h;
 float dome=smoothstep(.0,.20,rd),sh=.42+.75*smoothstep(.95,-.75,ly);s=bc*dome*sh*(.55+.6*n(vec2(lx*9.+h*30.,ly*2.)));s*=.80+.35*smoothstep(.0,.10,abs(lx));s+=vec3(.55,.85,.50)*smoothstep(.055,.0,abs(lx))*smoothstep(.75,.1,abs(ly))*.045;
 float li=smoothstep(.36,.66,fbm(P*.011+vec2(t*.11,-t*.09)));float gls=exp(-dot(vec2(lx+.20,(ly+.28)*.72),vec2(lx+.20,(ly+.28)*.72))*16.);s+=vec3(.80,1.,.80)*gls*(.09+.62*li)*dome;s+=vec3(.7,1.,.7)*shine(P,0.)*dome*.35*(.3+gls);s=mix(vec3(.002,.008,.004)+M*.05*li,s,smoothstep(.015,.075,rd));s*=.55+.75*smoothstep(-.2,.9,nrm(P0).z);`,back:`for(float sx=-1.;sx<=1.;sx+=2.){vec2 e=P-vec2(392.+sx*120.,122.);e.x*=sx;e=ro(.30)*e;float R=50.;float op=1.-.985*exp(-pow((mod(t,6.)-4.4)/.12,2.));vec2 z=e/R;float k=max(0.,1.-z.x*z.x);float yu=-.52*op*pow(k,.80),yl=.40*op*pow(k,.95);float in0=smoothstep(-.02,.02,min(z.y-yu,yl-z.y))*step(abs(z.x),1.);float gx=sin(t*W)*.07*sx;vec2 g=z-vec2(gx,-.03);float r=length(g),an=atan(g.y,g.x),RI=.47,rr=r/RI;float fb=n(vec2(an*12.,r*4.))*.5+n(vec2(an*31.,r*9.))*.5;vec3 ir=mix(vec3(.80,.95,.16),vec3(.02,.36,.07),smoothstep(.22,.92,rr+(fb-.5)*.5));ir*=.22+1.35*pow(fb,1.5);ir+=vec3(.75,1.,.3)*smoothstep(.58,.8,fb)*smoothstep(1.,.4,rr)*.35;ir*=smoothstep(1.02,.82,rr);vec3 c=mix(vec3(.010,.035,.012)*(1.-.6*abs(z.x)),ir,smoothstep(1.03,.96,rr));float pu=smoothstep(.02,-.02,abs(g.x)-.070*sqrt(max(0.,1.-pow(g.y/(RI*.9),2.))))*step(abs(g.y),RI*.9);c=mix(c,vec3(.001),pu);c*=.18+.82*smoothstep(0.,.26,z.y-yu);vec2 hh=z-vec2(-.15,-.17);c+=vec3(.9,1.,.92)*(smoothstep(.09,.055,length(hh*vec2(1.,1.4)))+smoothstep(.04,.015,length(hh-vec2(.27,.30)))*.4)*step(.4,op);
 float o0=max(yu-z.y,z.y-yl);vec2 sq=vec2(e.x+e.y,e.x-e.y)/11.;vec2 sf=abs(fract(sq)-.5);float sc=smoothstep(.5,.30,max(sf.x,sf.y));float fd=exp(-max(o0,0.)*3.4)*smoothstep(1.5,.75,abs(z.x));col=mix(col,vec3(.018,.085,.026)*sc*(.4+fd*1.6),fd*.85);col+=vec3(.25,.7,.25)*exp(-pow((o0-.05)/.028,2.))*smoothstep(1.1,.7,abs(z.x))*.22;col=mix(col,c,in0);col+=M*exp(-dot(z,z)*1.6)*.05*op;}`},
fighting:{k:.30,pre:SPARKS,in:`vec2 q=vec2(abs(P.x-392.),P.y);vec2 w=vec2(n(q*.021),n(q*.021+7.))*2.-1.;float u=q.x*.020+w.x*.75,v0=(q.y+q.x*.42)*.088+w.y*1.35;float st0=n(vec2(u*1.1,v0))*.72+n(vec2(u*2.6+4.,v0*1.7))*.28;float m=smoothstep(.47,.515,st0);float hr=n(vec2(P.x*.75+P.y*.30,P.y*.13))*.6+n(vec2(P.x*1.6,P.y*.25))*.4;float fl=fbm(P*.013+vec2(0.,t*.16)+fbm(P*.016-t*.07)*1.5);vec3 g=mix(vec3(.20,.060,.004),vec3(.95,.44,.030),smoothstep(.32,.66,fl))*(.40+.95*hr);g+=Z*pow(smoothstep(.45,.78,fl),3.)*hr*.75;s=mix(vec3(.009,.006,.004)*(.4+1.6*hr),g,m);s+=M*exp(-abs(st0-.492)*62.)*.22;`,back:`col=sparks(P,col,.38);`},
demon:{k:.28,pre:EYES,eyes:1,in:`float sk=fbm(P*.10)*.55+fbm(P*.26)*.45;s=vec3(.012,.0022,.0035)*(.3+1.5*sk);float pulse=.5+.5*sin(t*W*2.);float vv=vor(P*.030+vec2(fbm(P*.022),fbm(P*.022+5.))*1.7).x;s+=vec3(.60,.010,.022)*exp(-vv*36.)*(.12+.20*pulse);
 if(id>=0){vec4 q=SP[id];float R=q.z,k=float(id>>1),sx=P0.x-P.x>1.?sign(q.x-891.5):sign(q.x-392.5);vec2 e=P0-q.xy;e.x*=sx;e=ro(q.w)*e;vec2 b=e*128./R;b.x*=sx;
 float T=mod(t-k*.07,6.),o1=1.-.96*exp(-pow((T-5.25)/.075,2.))-(id<2?0.:.96*exp(-pow((T-.62-k*.12)/.07,2.)));o1=max(o1,.035);vec2 z=gaze(T);
 float lod=max(0.,log2(${(512/SEAL_SPAN*128).toFixed(1)}/(R*px))-.35),lid=73.*(1.-b.x*b.x/16384.),od=(abs(b.y)-lid*o1)*.80,inn=smoothstep(1.5,-1.5,od)*step(abs(b.x),128.);
 float gl=exp(-max(od,0.)/16.)*smoothstep(175.,110.,abs(b.x));s*=1.-.6*gl;for(float j=0.;j<2.;j++)s+=M*smoothstep(2.4,.4,abs(od-13.-j*9.))*smoothstep(128.,70.,abs(b.x))*(.20-.08*j)*(.5+pulse);
 float vis=smoothstep(.10,.40,o1);vec4 y=til(vec2(b.x,b.y/o1),vec2(0.),lod)*vis;s+=mix(M,Z,.4)*(1.-vis)*smoothstep(3.6,.6,abs(b.y))*smoothstep(128.,70.,abs(b.x))*.9;inn*=vis;
 s=s*(1.-y.a)+y.rgb*(.55+1.5*smoothstep(.12,.45,y.r));l*=1.-smoothstep(3.,-1.,od)*step(abs(b.x),128.);
 vec4 w0=til(b-z,vec2(1.,0.),lod),w1=til(ro(t*W/7.)*(b-z*.8),vec2(0.,1.),lod),w2=til(b-z*1.25,vec2(1.,1.),lod);
 s=mix(s,s*(1.-w2.a)+w2.rgb*1.5,inn);s=mix(s,s*(1.-w0.a)+w0.rgb*1.5,inn);s=mix(s,s*(1.-w1.a)+w1.rgb*1.4,inn);
 s+=vec3(1.,.85,.86)*smoothstep(26.,0.,abs(b.x*.8+b.y*.6-46.))*smoothstep(-.1,1.,-b.y/60.+.4)*inn*.055;s+=M*exp(-dot(b,b)/9000.)*.045*o1;}`,back:``},
death:{k:.35,pre:CUTS,in:`s=vec3(.002,.0018,.007)+A*pow(fbm(P*.016+t*.02),4.)*1.3;s+=stars(P0,1.35)*1.6;for(float yy=-1.;yy<=1.;yy++)for(float xx=-1.;xx<=1.;xx++){vec2 c=floor(P/52.)+vec2(xx,yy);float h=h1(c+2.);if(h<.08)continue;vec2 e=P-(c+.5+(h2(c)-.5)*.6)*52.;e=ro(h*20.)*e;e.y*=1.3+1.6*h1(c+5.);float r=length(e),S=.6+.8*h1(c+7.);r/=S;if(r>44.)continue;float an=atan(e.y,e.x);float arm=pow(.5+.5*cos(2.*an-log(r+1.)*4.2+t*W*2.),2.5);float gr=.8+1.1*n(e*.5+c*9.);vec3 tint=mix(M,vec3(1.,.35,.75),h1(c+11.)*.7);s+=(tint*arm*exp(-r/9.)*1.0*gr+Z*exp(-r*r/7.)*1.6+tint*exp(-r/6.)*.35);}`,back:`col+=stars(P0,1.)*.35;col=cuts(P,col,0.,62.,1.);`},
sword:{k:.75,fog:.42,pre:CUTS,in:`float a=P.x*.80+P.y*.60,b=-P.x*.60+P.y*.80;float br=n(vec2(a*.012,b*.85))*.55+n(vec2(a*.03,b*2.1))*.45;float w=fbm(P*.010+t*.04)*2.;float rf=n(vec2(b*.020+w+t*.18,1.))*.6+n(vec2(b*.055+w*1.6-t*.12,6.))*.4;float m=smoothstep(.30,.86,rf+(br-.5)*.26);s=mix(vec3(.003,.005,.013),A*.55,smoothstep(0.,.5,m));s=mix(s,M*.20,smoothstep(.45,.95,m));s+=Z*pow(m,12.)*.42*(.4+.6*br);s+=Z*pow(rdg(rf),60.)*.30;s*=.60+.7*br;float sv=mod(a*.6+b*.25-t*150.+3000.,900.);s+=Z*(exp(-pow((sv-200.)/7.,2.))+exp(-pow((sv-228.)/3.,2.))*.7+exp(-pow((sv-200.)/60.,2.))*.05);vec2 y=P*.055,c=floor(y);vec2 e=fract(y)-.2-.6*h2(c);float tw=pow(.5+.5*sin(t*W*2.+h1(c)*40.),10.);s+=Z*smoothstep(.09,0.,min(abs(e.x)+abs(e.y)*8.,abs(e.y)+abs(e.x)*8.)*.5)*step(.70,h1(c+4.))*tw*2.;`,
 back:`col=cuts(P,col,.0016,82.,1.05);`},
north:{k:.28,pre:RIBBON,in:`vec2 q=P;q.y+=(P.x-392.)*.16;float lat=q.y*.052;float dr=(n(vec2(floor(lat*1.3),3.))-.5);vec2 k=vec2(q.x*.0115+t*.10*(mod(floor(lat*.8),2.)<.5?1.:-1.)*0.+t*.07,q.y*.030);vec2 w=vec2(fbm(k*vec2(1.6,2.)+vec2(t*.05,0.)),fbm(k*vec2(1.6,2.)+7.));w=vec2(fbm(k*2.+w*2.1),fbm(k*2.+w*2.1+4.));
 float stm=0.;vec2 dv=vec2(0.);for(int j=0;j<4;j++){vec2 c=j==0?vec2(322.,232.):j==1?vec2(474.,214.):j==2?vec2(272.,300.):vec2(520.,362.);float R=j==0?25.:j==1?16.:12.;vec2 e=(P-c)/vec2(R*1.5,R);float r=length(e);float g=exp(-r*r*.8);dv+=vec2(-e.y,e.x)*g*3.;stm+=g*(.55+.45*sin(r*9.-atan(e.y,e.x)-t*W*2.));}
 float y=lat+(w.y-.5)*2.7+(w.x-.5)*.8+dv.y*.12;float b=n(vec2(y*1.35,1.))*.62+n(vec2(y*3.6,5.))*.38;float fine=fbm(vec2(q.x*.03,q.y*.16)+w*3.6);vec3 c=mix(vec3(.17,.040,.012),vec3(.62,.21,.045),smoothstep(.22,.48,b));c=mix(c,vec3(.80,.52,.29),smoothstep(.48,.72,b));c=mix(c,vec3(.36,.065,.018),smoothstep(.055,.0,abs(b-.45)));c*=.45+1.05*fine;c=mix(c,vec3(.75,.15,.030)*(.45+.9*fine),clamp(stm,0.,1.)*.9);s=c*.62;s*=.5+.65*max(dot(nrm(P0),normalize(vec3(-.5,-.55,.62))),0.);`,back:`col+=stars(P0,1.)*.35;{vec4 r=ribbon(P,262.,160.,.17,-1.,34.,1.);col+=r.rgb*.40;vec4 r2=ribbon(P,262.,126.,.17,-1.,10.,4.);col+=r2.rgb*.30;}for(float i=0.;i<3.;i++){float a=t*W+i*2.1;vec2 c=vec2(392.+cos(a)*(148.+10.*i),150.+i*20.+sin(a)*26.);if(sin(a)>0.6)continue;vec2 e=P-c;float R=7.+4.*i,x=R-length(e);vec3 N=vec3(e/R,sqrt(max(0.,1.-dot(e,e)/(R*R))));float l=max(dot(N,normalize(vec3(-.6,-.5,.5))),0.);col=mix(col,vec3(.45,.24,.13)*l*(.5+.9*fbm(e*.22+i*7.))+vec3(.006),smoothstep(-.6,.7,x));}`,
 front:`vec4 r=ribbon(P,262.,160.,.17,1.,34.,1.),r2=ribbon(P,262.,126.,.17,1.,10.,4.);float a=min(r.a*1.1,1.),b=min(r2.a,1.)*.8;vec4 c=vec4(r.rgb*a,a);c=vec4(c.rgb*(1.-b)+r2.rgb*b,c.a*(1.-b)+b);o=c;`}};
const HEAD=`vec2 P0=O0+vec2(v.x,1.-v.y)*SZ,P=P0-vec2(P0.x>641.5?499.:0.,0.),u=uvo(P0);`;
const baseSrc=g=>{const f=FX[g],pre=typeof f.pre==='function'?'':(f.pre||'');return COM(g)+pre+`
void main(){${HEAD}vec4 b=texture(B,u),f4=texture(F,u);vec3 a=b.rgb;float l=dot(a,vec3(.3,.59,.11));
 float r0=length((P-vec2(392.,330.))/vec2(215.,400.)),fog=fbm(P0*.006+vec2(t*.04,t*.02)+fbm(P0*.008-t*.04)*1.4);vec3 col=mix(A,M,.18)*${(f.fog||.24).toFixed(2)}*pow(fog,2.8)*exp(-r0*r0*1.3);
 if(b.a<.995){${f.back}
 col+=dust(P0,vec2(3.,-6.),1.)*mix(A,M,.35)*.38;}
 vec3 f=mix(vec3(l)*mix(vec3(.66),normalize(M+.35)*1.05,.25)*.80,a*mix(vec3(.95),normalize(M+.6)*1.55,.25),max(f4.b,smoothstep(138.,128.,P.y)));f=pow(max(f,0.),vec3(2.2))*.66;f+=M*exp(-f4.g/2.2)*.14;
 col=mix(col,f,b.a);
 for(int s=-1;s<=1;s+=2){vec2 e=P0-vec2(394.7+float(s)*24.7,103.5);col+=mix(M,Z,.25)*(exp(-dot(e*vec2(.8,2.2),e*vec2(.8,2.2))/9.)*3.2+exp(-dot(e,e)/200.)*.10);}
 o=vec4(max(col,0.),1.);}`};
const muscleSrc=g=>{const f=FX[g],pre=typeof f.pre==='function'?f.pre():(f.pre||'');return COM(g)+pre+`
void main(){${HEAD}vec4 d=texture(D,u);if(d.r>70.)discard;vec4 b=texture(B,u);float gm=smoothstep(-.9,.9,d.g-d.r)*b.a;vec3 f=vec3(0.),c=vec3(0.);
 if(gm>.003){vec3 a=b.rgb;float l=dot(a,vec3(.3,.59,.11));vec3 s=vec3(0.);int id=int(texelFetch(N,ivec2(u*vec2(textureSize(N,0))),0).r*255.+.5)-1;
  {${f.in}}
  float mx=max(a.r,max(a.g,a.b)),sat=(mx-min(a.r,min(a.g,a.b)))/(mx+.02);float ln=smoothstep(.40,.52,l)*smoothstep(.36,.22,sat);s=mix(s,mix(M,Z,.35)*.36,ln*.72);float br=.45+fbm(P0*.035+vec2(t*.5,-t*.3));s+=(mix(M,Z,.75)*exp(-d.g/.9)*1.1+M*exp(-d.g/3.5)*.14)*br;f=s;}
 if(d.r>.5&&gm<.99){float a0=fbm(P0*.02+vec2(t*.6,-t*.45)),fil=smoothstep(.47,.70,texture(K,u).r+.20*(a0-.45)),dn=exp(-d.r/(9.+16.*a0))*smoothstep(.30,.62,a0+.12)*smoothstep(70.,50.,d.r);c=(mix(A,M,.6)*fil+Z*pow(fil,5.)*.9)*dn*${(f.k*1.25).toFixed(3)}*(1.-gm)*mix(1.,.22,b.a);}
 o=vec4(max(f*gm+c,0.),gm);}`};
const frontSrc=g=>COM(g)+FX[g].pre+`
void main(){${HEAD}${FX[g].front}}`;
// the streaks that hug a muscle never move by themselves, only their light does, so they are drawn once
const BAKE=COM('north')+`void main(){vec2 P=O0+v*SZ,p=P;vec2 u=v;float od=textureLod(D,u,0.).r;if(od>72.||od<.2){o=vec4(0.);return;}float s=0.,wt=0.;for(int k=0;k<22;k++){vec2 q=(p-O0)/SZ;float e=3.;vec2 g=vec2(textureLod(D,q+vec2(e,0)/SZ,0.).r-textureLod(D,q-vec2(e,0)/SZ,0.).r,textureLod(D,q+vec2(0,e)/SZ,0.).r-textureLod(D,q-vec2(0,e)/SZ,0.).r);g/=length(g)+1e-3;p+=vec2(-g.y,g.x)*2.+g*.10;float w=1.-float(k)/24.;s+=w*n(p*.42+3.);wt+=w;}o=vec4(s/wt,0,0,1);}`;
const GLOW=`#version 300 es
precision highp float;uniform sampler2D T;uniform vec2 R;in vec2 v;out vec4 o;
vec3 g(vec2 u,float l){vec2 d=exp2(l)*.7/R;vec3 s=vec3(0);for(int i=0;i<8;i++){float a=float(i)*.7854+l;vec3 c=textureLod(T,u+vec2(cos(a),sin(a))*d*(i%2==0?.8:1.9),l).rgb;s+=c*smoothstep(.10,.9,max(c.r,max(c.g,c.b)));}return s/8.;}
void main(){o=vec4(g(v,1.5)*.13+g(v,2.7)*.13+g(v,3.9)*.12+g(v,5.)*.12+g(v,6.)*.09,1);}`;
const COMP=`#version 300 es
precision highp float;uniform sampler2D T,G,B;in vec2 v;out vec4 o;
void main(){vec3 x=textureLod(T,v,0.).rgb+texture(G,v).rgb;x*=1.25;x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);x=pow(clamp(x,0.,1.),vec3(1./2.2));float f=texture(B,vec2(v.x,1.-v.y)).a;vec2 e=min(v,1.-v);float w=smoothstep(0.,.10,e.x)*smoothstep(0.,.08,e.y);x*=mix(w,1.,f);float a=max(f,max(x.r,max(x.g,x.b)));o=vec4(x,clamp(a,0.,1.));}`;

/* ---------- maps made from the drawing ---------- */
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},cl=x=>x<0?0:x>1?1:x,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const HN=HW*HH;
function dist(f){const D=new Float32Array(HN);for(let i=0;i<HN;i++)D[i]=f(i)?0:1e4;const W=HW,H=HH;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;let d=D[i];if(!d)continue;if(x&&D[i-1]+1<d)d=D[i-1]+1;if(y){if(D[i-W]+1<d)d=D[i-W]+1;if(x&&D[i-W-1]+1.414<d)d=D[i-W-1]+1.414;if(x<W-1&&D[i-W+1]+1.414<d)d=D[i-W+1]+1.414}D[i]=d}
  for(let y=H-1;y>=0;y--)for(let x=W-1;x>=0;x--){const i=y*W+x;let d=D[i];if(!d)continue;if(x<W-1&&D[i+1]+1<d)d=D[i+1]+1;if(y<H-1){if(D[i+W]+1<d)d=D[i+W]+1;if(x<W-1&&D[i+W+1]+1.414<d)d=D[i+W+1]+1.414;if(x&&D[i+W-1]+1.414<d)d=D[i+W-1]+1.414}D[i]=d}return D}
function blur(a,k){const W=HW,H=HH;while(k--){const c=a.slice();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;a[i]=(c[i]*4+(c[i-1]+c[i+1]+c[i-W]+c[i+W])*2+c[i-W-1]+c[i-W+1]+c[i+W-1]+c[i+W+1])/16}}return a}
let Q=null,dead=false,making=null;
const rest=()=>new Promise(r=>setTimeout(r,0));
async function make(src){
  const cv=mk(8,8),x=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:'default'});
  if(!x||!(x.getExtension('EXT_color_buffer_float')||x.getExtension('EXT_color_buffer_half_float')))throw Error('no float canvas');
  const par=x.getExtension('KHR_parallel_shader_compile'),{W:SW,base,lab}=src,o=base.data,full=new Uint8Array(VW*VH*4);
  for(let y=0;y<VH;y++)for(let X=0;X<VW;X++){const i=(y+VY)*SW+X+VX,j=(y*VW+X)*4,r=o[i*4],g=o[i*4+1],b=o[i*4+2],lum=.3*r+.59*g+.11*b;full[j]=r;full[j+1]=g;full[j+2]=b;full[j+3]=!lab[i]&&b>r+7&&lum<44?(lum<26?0:(lum-26)*14):255}
  const mus=new Uint8Array(HN),fig=new Uint8Array(HN),skin=new Float32Array(HN);              // mus: 0 none, 1.. muscle+1, 99 grey line
  for(let y=0;y<HH;y++)for(let X=0;X<HW;X++){const j=y*HW+X,i=(y*2+VY)*SW+X*2+VX,l=lab[i],r=o[i*4],g=o[i*4+1],f=full[(y*2*VW+X*2)*4+3];fig[j]=f>110?1:0;mus[j]=l===255?99:l?((l-1)/6|0)+1:0;skin[j]=fig[j]&&(!l||l===255)?(1-sm(158,184,y*2+VY))*(y*2+VY>160&&r>g*1.9?0:1):0}
  const fo=dist(i=>fig[i]),fi=dist(i=>!fig[i]),mi=dist(i=>!mus[i]||mus[i]!==mus[i+1]||mus[i]!==mus[i+HW]);const hh=new Float32Array(HN);for(let i=0;i<HN;i++)hh[i]=Math.sqrt(Math.min(mi[i],16)*9)*.95+Math.sqrt(Math.min(fi[i],26)*7)*.72;blur(hh,3);blur(skin,2);
  const FD=new Float32Array(HN*4);for(let i=0;i<HN;i++){FD[i*4]=fo[i]*2;FD[i*4+1]=fi[i]*2;FD[i*4+2]=skin[i];FD[i*4+3]=hh[i]}
  await rest();
  const tex=(u,near)=>{const T=x.createTexture();x.activeTexture(x.TEXTURE0+u);x.bindTexture(x.TEXTURE_2D,T);x.texParameteri(x.TEXTURE_2D,x.TEXTURE_WRAP_S,x.CLAMP_TO_EDGE);x.texParameteri(x.TEXTURE_2D,x.TEXTURE_WRAP_T,x.CLAMP_TO_EDGE);const f=near?x.NEAREST:x.LINEAR;x.texParameteri(x.TEXTURE_2D,x.TEXTURE_MIN_FILTER,f);x.texParameteri(x.TEXTURE_2D,x.TEXTURE_MAG_FILTER,f);return T};
  const q={cv,x,par,mus,fig,tex,P:{},god:{},w:0,h:0,q:1,B:tex(0),F:null,sp:new Float32Array(SPOT.flatMap(s=>[s[1],s[2],s[3],s[4]]))};
  x.texImage2D(x.TEXTURE_2D,0,x.RGBA,VW,VH,0,x.RGBA,x.UNSIGNED_BYTE,full);x.generateMipmap(x.TEXTURE_2D);x.texParameteri(x.TEXTURE_2D,x.TEXTURE_MIN_FILTER,x.LINEAR_MIPMAP_LINEAR);
  q.F=tex(1);x.texImage2D(x.TEXTURE_2D,0,x.RGBA16F,HW,HH,0,x.RGBA,x.FLOAT,FD);
  x.bindVertexArray(x.createVertexArray());x.disable(x.DEPTH_TEST);
  cv.className='bgfx';cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0;transition:opacity .5s';
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();cv.remove();Q=null;making=null;document.querySelectorAll('canvas.bgraph').forEach(c=>c.style.opacity=1)});
  return q}
// compile without freezing the page where the browser allows it
async function prog(k,fs){const x=Q.x;if(Q.P[k])return Q.P[k];const sh=(t,s)=>{const z=x.createShader(t);x.shaderSource(z,s);x.compileShader(z);return z},P=x.createProgram(),a=sh(x.VERTEX_SHADER,VS),b=sh(x.FRAGMENT_SHADER,fs);x.attachShader(P,a);x.attachShader(P,b);x.linkProgram(P);
  if(Q.par)while(!x.isContextLost()&&!x.getProgramParameter(P,Q.par.COMPLETION_STATUS_KHR))await new Promise(r=>setTimeout(r,16));else await rest();
  if(!x.getProgramParameter(P,x.LINK_STATUS))throw Error('bodyfx '+k+': '+(x.getShaderInfoLog(b)||x.getProgramInfoLog(P)));
  x.useProgram(P);const U={},N=x.getProgramParameter(P,x.ACTIVE_UNIFORMS);for(let i=0;i<N;i++){const nm=x.getActiveUniform(P,i).name.replace('[0]','');U[nm]=x.getUniformLocation(P,nm)}
  Object.entries({B:0,F:1,D:2,K:3,E:4,N:5,T:6,G:7}).forEach(([n,u])=>U[n]&&x.uniform1i(U[n],u));if(U.SP)x.uniform4fv(U.SP,Q.sp);return Q.P[k]={P,U}}
function atlas(){const x=Q.x,r=RANKS.find(q=>q.id==='demon'),N=512,c=mk(N*2,N*2),g=c.getContext('2d');const L=(n,i,X,Y,add)=>{g.globalCompositeOperation=add?'lighter':'source-over';g.drawImage(badgeLayer(r,n,N,false,i),X*N,Y*N,N,N)};L('base',0,0,0);L('edge',0,0,0,1);L('part',0,1,0);L('part',1,0,1);L('crest',0,1,1);
  Q.E=Q.tex(4);x.pixelStorei(x.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);x.texImage2D(x.TEXTURE_2D,0,x.RGBA,x.RGBA,x.UNSIGNED_BYTE,c);x.pixelStorei(x.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);x.generateMipmap(x.TEXTURE_2D);x.texParameteri(x.TEXTURE_2D,x.TEXTURE_MIN_FILTER,x.LINEAR_MIPMAP_LINEAR)}
function free(){const x=Q.x;Object.values(Q.god).forEach(g=>{x.deleteTexture(g.D);x.deleteTexture(g.K)});if(Q.N)x.deleteTexture(Q.N);Q.god={};Q.N=null}
// new ranks: which muscles belong to which god
async function ranks(gods,k){const x=Q.x,{mus,fig}=Q,at=MUS.map(m=>gods[m]||''),cnt={};MUS.forEach((m,i)=>at[i]&&(cnt[at[i]]=(cnt[at[i]]||0)+1));
  const list=Object.keys(cnt),hero=list.sort((a,b)=>cnt[b]-cnt[a]||GODS.indexOf(b)-GODS.indexOf(a))[0];
  const progs={base:await prog('b-'+hero,baseSrc(hero)),front:FX[hero].front?await prog('f-'+hero,frontSrc(hero)):null,m:{}};for(const g of list)progs.m[g]=await prog('m-'+g,muscleSrc(g));
  const bake=await prog('bake',BAKE);await prog('glow',GLOW);await prog('comp',COMP);if(!Q||Q.want!==k)return false;free();if(cnt.demon&&!Q.E)atlas();
  const fb=x.createFramebuffer(),made={};
  for(const g of list){const own=i=>{const m=mus[i];return m>0&&m<99&&at[m-1]===g},near=dist(own),far=dist(i=>near[i]>2.6),mm=new Uint8Array(HN);let y0=HH,y1=0;
    for(let i=0;i<HN;i++){const m=mus[i];if(own(i)||(far[i]>2.6&&fig[i]&&(m===0||m===99))){mm[i]=1;const y=i/HW|0;if(y<y0)y0=y;if(y>y1)y1=y}}
    const a=blur(dist(i=>mm[i]),1),b=blur(dist(i=>!mm[i]),1),d=new Float32Array(HN*4);for(let i=0;i<HN;i++){d[i*4]=a[i]*2;d[i*4+1]=b[i]*2}
    const D=Q.tex(2);x.texImage2D(x.TEXTURE_2D,0,x.RGBA16F,HW,HH,0,x.RGBA,x.FLOAT,d);const K=Q.tex(3);x.texImage2D(x.TEXTURE_2D,0,x.RGBA,VW,VH,0,x.RGBA,x.UNSIGNED_BYTE,null);x.bindTexture(x.TEXTURE_2D,null);
    x.bindFramebuffer(x.FRAMEBUFFER,fb);x.framebufferTexture2D(x.FRAMEBUFFER,x.COLOR_ATTACHMENT0,x.TEXTURE_2D,K,0);x.viewport(0,0,VW,VH);x.disable(x.BLEND);x.disable(x.SCISSOR_TEST);x.useProgram(bake.P);x.drawArrays(x.TRIANGLES,0,3);
    made[g]={D,K,y0:Math.max(0,y0*2-72)/VH,y1:Math.min(VH,y1*2+72)/VH};await rest();if(!Q||Q.want!==k){Object.values(made).forEach(m=>{x.deleteTexture(m.D);x.deleteTexture(m.K)});return false}}
  x.deleteFramebuffer(fb);
  const nn=new Uint8Array(HN);for(let i=0;i<HN;i++){if(!fig[i])continue;const X=(i%HW)*2+VX,Y=(i/HW|0)*2+VY;let bd=1.7;SPOT.forEach((s,j)=>{const e=Math.hypot(X-s[1],Y-s[2])/s[3];if(e<bd&&at[MUS.indexOf(s[0])]){bd=e;nn[i]=j+1}})}
  Q.N=Q.tex(5,true);x.pixelStorei(x.UNPACK_ALIGNMENT,1);x.texImage2D(x.TEXTURE_2D,0,x.R8,HW,HH,0,x.RED,x.UNSIGNED_BYTE,nn);x.pixelStorei(x.UNPACK_ALIGNMENT,4);
  Q.god=made;Q.use=progs;Q.hero=hero;Q.list=list;Q.ready=k;return true}
function size(){const x=Q.x,r=Q.cv.parentNode.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2.5)*Q.q,w=Math.max(240,Math.min(1100,Math.round(r.width*d))),h=Math.round(w*VH/VW);if(w===Q.w&&h===Q.h)return;
  Q.w=w;Q.h=h;Q.cv.width=w;Q.cv.height=h;[Q.T,Q.G].forEach(t=>t&&x.deleteTexture(t));[Q.fT,Q.fG].forEach(f=>f&&x.deleteFramebuffer(f));
  const to=(T)=>{const f=x.createFramebuffer();x.bindFramebuffer(x.FRAMEBUFFER,f);x.framebufferTexture2D(x.FRAMEBUFFER,x.COLOR_ATTACHMENT0,x.TEXTURE_2D,T,0);return f};
  Q.T=Q.tex(6);x.texStorage2D(x.TEXTURE_2D,Math.min(8,1+Math.floor(Math.log2(Math.max(w,h)))),x.RGBA16F,w,h);x.texParameteri(x.TEXTURE_2D,x.TEXTURE_MIN_FILTER,x.LINEAR_MIPMAP_LINEAR);Q.fT=to(Q.T);
  Q.gw=Math.ceil(w/3);Q.gh=Math.ceil(h/3);Q.G=Q.tex(7);x.texStorage2D(x.TEXTURE_2D,1,x.RGBA16F,Q.gw,Q.gh);Q.fG=to(Q.G)}
function draw(t){size();const x=Q.x,{w,h}=Q,bind=(u,T)=>{x.activeTexture(x.TEXTURE0+u);x.bindTexture(x.TEXTURE_2D,T)};
  const go=p=>{x.useProgram(p.P);if(p.U.t)x.uniform1f(p.U.t,t);if(p.U.px)x.uniform1f(p.U.px,w/VW);x.drawArrays(x.TRIANGLES,0,3)};
  bind(0,Q.B);bind(1,Q.F);bind(4,Q.E||null);bind(5,Q.N);bind(6,null);bind(7,null);
  x.bindFramebuffer(x.FRAMEBUFFER,Q.fT);x.viewport(0,0,w,h);x.disable(x.BLEND);x.disable(x.SCISSOR_TEST);go(Q.use.base);
  x.enable(x.BLEND);x.blendFunc(x.ONE,x.ONE_MINUS_SRC_ALPHA);x.enable(x.SCISSOR_TEST);
  for(const g of Q.list){const m=Q.god[g];bind(2,m.D);bind(3,m.K);x.scissor(0,Math.floor((1-m.y1)*h),w,Math.ceil((m.y1-m.y0)*h)+1);go(Q.use.m[g])}
  x.disable(x.SCISSOR_TEST);if(Q.use.front)go(Q.use.front);x.disable(x.BLEND);
  bind(6,Q.T);x.generateMipmap(x.TEXTURE_2D);x.bindFramebuffer(x.FRAMEBUFFER,Q.fG);x.viewport(0,0,Q.gw,Q.gh);const gp=Q.P.glow;x.useProgram(gp.P);x.uniform2f(gp.U.R,w,h);x.drawArrays(x.TRIANGLES,0,3);
  bind(7,Q.G);x.bindFramebuffer(x.FRAMEBUFFER,null);x.viewport(0,0,w,h);go(Q.P.comp)}

/* ---------- running it ---------- */
const calm=()=>!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
let raf=0,last=0,t0=performance.now(),seen=true,slow=0,fast=0;
const io=window.IntersectionObserver?new IntersectionObserver(es=>{es.forEach(e=>{seen=e.isIntersecting});if(seen)run()},{rootMargin:'40px'}):null;
function tick(now){raf=0;if(!Q||!Q.ready||!Q.cv.isConnected||!seen||document.hidden||window.__bodyfxHold)return;raf=requestAnimationFrame(tick);
  const gap=now-last;if(gap<30)return;                                                    // 30 pictures a second is plenty
  // too heavy for this phone: draw a little smaller until it runs smoothly
  if(gap<400){if(gap>46){if(++slow>14&&Q.q>.5){Q.q=Math.max(.5,Q.q*.82);slow=0}}else if(slow>0)slow-=.5}
  last=now;draw(((now-t0)/1000)%3600+3)}
function run(){if(!raf&&Q&&Q.ready&&!calm()){last=performance.now();raf=requestAnimationFrame(tick)}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)run()});
// box: the element the painted body sits in · gods: muscle -> god id
window.BodyFX={get dead(){return dead},get state(){return Q&&{q:Q.q,w:Q.w,h:Q.h,hero:Q.hero,list:Q.list}},view:[VX,VY,VW,VH],spots:SPOT,
  still(t){if(Q&&Q.ready){draw(t);return Q.cv}},
  async mount(box,gods,src){if(dead||!box||!Object.values(gods).some(Boolean))return;const k=MUS.map(m=>gods[m]||'-').join();
    try{if(!Q){making=making||make(src);const q=await making;Q=Q||q}
      if(!box.isConnected)return;Q.want=k;const cv=Q.cv,show=()=>{if(!box.isConnected||!Q)return;if(cv.parentNode!==box){const under=box.querySelector('canvas.bgraph');under.after(cv);if(io){io.disconnect();io.observe(cv)}}seen=true;draw(calm()?5:((performance.now()-t0)/1000)%3600+3);cv.style.opacity=1;box.classList.add('fxon');run()};
      if(Q.ready===k)return show();cv.style.opacity=0;if(cv.parentNode)cv.parentNode.classList.remove('fxon');if(await ranks(gods,k))show()}
    catch(e){dead=true;console.warn('BodyFX off:',e.message);if(Q)Q.cv.remove();document.querySelectorAll('.fxon').forEach(b=>b.classList.remove('fxon'))}}};
})();
