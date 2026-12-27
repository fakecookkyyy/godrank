# Renders the 3D exercise pictures listed by scenes.js. blender -b -P render.py -- scenes.json out px samples [part/parts | i,i,i]
# Two pictures each: NNN.png (figure, muscle asleep) and NNN-m.png (only the trained muscle, white on black = where the app's color goes).
import bpy,bmesh,json,math,sys,os
from mathutils import Vector as V,Matrix
av=sys.argv[sys.argv.index('--')+1:];D=json.load(open(av[0]));OUT=av[1];PX,SPP=int(av[2]),int(av[3]);SEL=av[4] if len(av)>4 else '1/1';pi=math.pi;U=.02
lst=D['scenes']
if '/' in SEL:a,b=map(int,SEL.split('/'));lst=[s for i,s in enumerate(lst) if i%b==a-1]
else:lst=[lst[int(i)] for i in SEL.split(',')]
rad=math.radians
def dr(a,sgn):t,p=rad(a[0]),rad(a[1]);return V((math.sin(t)*math.cos(p),-math.cos(t)*math.cos(p),sgn*math.sin(p)))
TOR,NCK,UA,FA,TH,SH=24.5,10.5,14.5,13.5,21,21.5;SW,HW=9.7,4.4
def joints(p):
    t=rad(p['t']);up=V((math.sin(t),math.cos(t),0));fr=V((math.cos(t),-math.sin(t),0));R={**p,**p.get('R',{})};J={}
    def build(hy):
        H=V((0,hy,0));S=H+up*TOR;J.update(H=H,S=S,up=up,fr=fr)
        for s,sg,q in (('L',1,p),('R',-1,R)):
            J['p'+s]=H+V((0,0,sg*HW));J['s'+s]=S-up*1.2+V((0,0,sg*SW));J['k'+s]=J['p'+s]+dr(q['th'],sg)*TH;J['f'+s]=J['k'+s]+dr(q['sh'],sg)*SH
            if 'hand' in p:
                T=V((p['hand'][0],p['hand'][1]+2.2,sg*p['hand'][2]));d=T-J['s'+s];L=min(d.length,UA+FA-.2);d.normalize();T=J['s'+s]+d*L;x=(UA*UA-FA*FA+L*L)/(2*L);h=math.sqrt(max(0,UA*UA-x*x));e=V((p['el'][0],p['el'][1],sg*p['el'][2]));e=(e-d*e.dot(d)).normalized();J['e'+s]=J['s'+s]+d*x+e*h;J['w'+s]=T
            else:J['e'+s]=J['s'+s]+dr(q['ua'],sg)*UA;J['w'+s]=J['e'+s]+dr(q['fa'],sg)*FA
        J['h']=S+(up*.94+fr*.12).normalized()*NCK
    if 'hy' in p:build(p['hy'])
    else:
        build(0);low=min(J['kL'].y,J['kR'].y)-3.4 if p.get('knee') else (J['f'+p['lead']].y-3 if 'lead' in p else min(J['fL'].y,J['fR'].y)-3);build(-low+(4.5 if p.get('heel') else 0))
    return J
def lin(h):
    h=h.lstrip('#');f=lambda c:(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4);return tuple(f(int(h[i:i+2],16)/255) for i in(0,2,4))+(1,)
def render(sc_):
    p=D['poses'][sc_['pose']];mus=sc_['mus'];gear=sc_['gear'];bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;J=joints(p);B=[]
    s3=lambda v:V(v)*U
    def mat(n,col,rough,metal=0,**k):
        m=bpy.data.materials.new(n);m.use_nodes=True;b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED');b.inputs['Base Color'].default_value=lin(col);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
        for q,v in k.items():b.inputs[q.replace('_',' ')].default_value=v
        return m
    # ---------- body: many soft shapes melted into one ----------
    bm=bmesh.new();up,fr=J['up'],J['fr'];sd=V((0,0,1))
    def ell(c,r,ax=None):
        t=bmesh.new();bmesh.ops.create_icosphere(t,subdivisions=2,radius=1);n=ax.normalized() if ax is not None else V((0,1,0))
        for v in t.verts:
            q=V(v.co)*r[0];q+=n*(V(v.co).dot(n))*(r[1]-r[0]);v.co=(c+q)*U
        me=bpy.data.meshes.new('t');t.to_mesh(me);t.free();bm.from_mesh(me)
    def limb(a_,b_,prof,bul=None,amt=0):
        d_=b_-a_;n=15
        for i in range(n+1):
            t=i/n;j=t*(len(prof)-1);k=min(int(j),len(prof)-2);r=prof[k]+(prof[k+1]-prof[k])*(j-k);c=a_+d_*t+(bul*amt*math.sin(t*pi) if bul is not None else V((0,0,0)));bmesh.ops.create_icosphere(bm,subdivisions=2,radius=r*U,matrix=Matrix.Translation(c*U))
    H,S=J['H'],J['S'];ax=H-S
    for s,o in (('L',1),('R',-1)):
        sh,el,wr,hp,kn,ft=[J[c+s] for c in 'sewpkf'];ud=(el-sh).normalized();fd=(wr-el).normalized();td=(kn-hp).normalized();cd=(ft-kn).normalized()
        limb(sh,el,[4.5,4.4,4.2,3.5,2.9]);limb(el,wr,[2.9,3.3,2.9,2.2,1.8]);ell(wr+fd*2.4,(2.2,3.2),fd);ell(sh,(5.1,5.6),ud)
        tf=fr-td*fr.dot(td);tf=tf.normalized() if tf.length>.15 else up*-1
        limb(hp,kn,[5.4,5.9,5.6,4.6,3.8],tf,1.0);cb_=-(tf-cd*tf.dot(cd));cb_=cb_.normalized() if cb_.length>.1 else -fr;limb(kn,ft,[3.9,4.3,3.9,2.7,2.2],cb_,.9)
        toe=-cb_;hl=ft+cd*1.0
        if p.get('heel'):toe=(toe+cd*.85).normalized()
        if p.get('toes'):toe=(toe-cd*.6).normalized()
        if p.get('prone') and cd.y<-.15:toe=V((.35,-1,0)).normalized()
        ell(hl+toe*3.1,(2.0,5.0),toe);ell(hl-toe*.6,(2.2,2.4),toe)
        ell(S+ax*.2+sd*o*4.7+fr*3.1,(4.7,5.9),sd);ell(S+ax*.32+sd*o*6.1-fr*1.3,(4.3,8.4),ax);ell(H+sd*o*3.4-fr*2.4,(4.6,5.0),ax);limb(S-ax*.03+sd*o*2,sh,[3.6,3.9,4.0])
    for t,w_,dp in ((.0,7.4,4.4),(.15,8.2,5.4),(.3,7.8,5.6),(.45,6.7,5.1),(.6,5.7,4.7),(.75,5.4,4.6),(.9,5.6,4.8),(1.0,5.7,4.8)):
        for q in (-1,-.5,0,.5,1):ell(S+ax*t+sd*q*(w_-dp*.55),(dp,dp*1.05),ax)
    hd=(J['h']-S).normalized();limb(S-ax*.03,J['h'],[4.0,3.1,3.0]);ell(J['h']+hd*2.4,(5.1,6.6),hd);ell(J['h']+hd*.3+fr*1.4,(3.5,4.4),hd)
    me=bpy.data.meshes.new('body');bm.to_mesh(me);bm.free();body=bpy.data.objects.new('body',me);sc.collection.objects.link(body);bpy.context.view_layer.objects.active=body;body.select_set(True)
    md=body.modifiers.new('r','REMESH');md.mode='VOXEL';md.voxel_size=.021;md=body.modifiers.new('s','SMOOTH');md.factor=.6;md.iterations=8
    for m_ in list(body.modifiers):bpy.ops.object.modifier_apply(modifier=m_.name)
    for f in body.data.polygons:f.use_smooth=True
    # ---------- which skin belongs to the trained muscle ----------
    seg=[];T=lambda f,o,w,d:S+ax*f+sd*o*w+fr*d
    for s,o in (('L',1),('R',-1)):
        sh,el,wr,hp,kn,ft=[J[c+s] for c in 'sewpkf'];ud=(el-sh).normalized();fd=(wr-el).normalized();td=(kn-hp).normalized();cd=(ft-kn).normalized()
        # front of the arm = side the elbow bends toward
        bend=fd-ud*fd.dot(ud);af=bend.normalized() if bend.length>.18 else (fr-ud*fr.dot(ud)).normalized() if (fr-ud*fr.dot(ud)).length>.1 else sd*o
        tf=fr-td*fr.dot(td);tf=tf.normalized() if tf.length>.15 else -up;cf=fr-cd*fr.dot(cd);cf=(tf-cd*tf.dot(cd));cf=cf.normalized() if cf.length>.1 else fr
        L=lambda a_,b_,f,g,off,r:seg.append((a_+(b_-a_)*f+off,a_+(b_-a_)*g+off,r))
        if mus=='chest':seg.append((T(.17,o,1.5,6.6),T(.2,o,7.6,5.2),4.8))
        if mus=='shoulders':seg.append((sh-ud*1.5,sh+ud*4.6,5.6))
        if mus=='triceps':L(sh,el,.28,.88,-af*2.2,3.7)
        if mus=='biceps':L(sh,el,.3,.86,af*2.0,3.7)
        if mus=='forearms':L(el,wr,.05,.8,af*0,3.9)
        if mus=='traps':seg.append((T(-.16,o,2.2,-.6),T(.06,o,5.2,-2.2),4.2))
        if mus=='lats':seg.append((T(.18,o,6.4,-3),T(.6,o,3.2,-4),5.3))
        if mus=='upperback':seg.append((T(.06,o,4.2,-4),T(.36,o,3.6,-4.6),5.2))
        if mus in('lowerback','back'):seg.append((T(.52,o,2.0,-4.2),T(.9,o,2.2,-4.2),4.0))
        if mus=='core':seg.append((T(.45,o,1.8,4.6),T(.95,o,1.5,4.6),4.0))
        if mus=='glutes':seg.append((H+sd*o*6.6-fr*1.5-ax*.04,H+sd*o*7.2+ax*.16-fr*.5,4.6));seg.append((H+sd*o*3.9-fr*4,H+sd*o*4.1-fr*3+ax*.12,5.9))
        if mus=='quads':L(hp,kn,.2,.86,tf*2.6,5.6)
        if mus=='hams':L(hp,kn,.24,.88,-tf*2.8,5.0)
        if mus=='calves':L(kn,ft,.1,.6,-cf*2.2,4.4)
    at=body.data.attributes.new('m','FLOAT','POINT')
    for i,v in enumerate(body.data.vertices):
        g=0;c=v.co/U
        for a_,b_,r in seg:e=b_-a_;t=max(0,min(1,(c-a_).dot(e)/max(e.length_squared,1e-6)));g=max(g,max(0,min(1,(1.06-(c-a_-e*t).length/r)/.2)))
        at.data[i].value=g
    skin=mat('skin','#5d5e66',.42,0,Coat_Weight=.25,Coat_Roughness=.25);N=skin.node_tree.nodes;L_=skin.node_tree.links;A=N.new('ShaderNodeAttribute');A.attribute_name='m';mx=N.new('ShaderNodeMix');mx.data_type='RGBA';L_.new(A.outputs['Fac'],mx.inputs[0]);mx.inputs[6].default_value=lin('#5d5e66');mx.inputs[7].default_value=lin('#2a2b2f');L_.new(mx.outputs[2],next(x for x in N if x.type=='BSDF_PRINCIPLED').inputs['Base Color']);body.data.materials.append(skin)
    ir=mat('iron','#2a2b2f',.42,.6);st=mat('steel','#d2d4d9',.24,1);pad=mat('pad','#26272b',.55);fr_=mat('frame','#45464c',.4,.5);rub=mat('rubber','#8b8c94',.5)
    # ---------- equipment kit (positions in body units) ----------
    def cyl(a_,b_,r,m,bev=0,vs=48):
        d_=(b_-a_);
        if d_.length<1e-4:return
        bpy.ops.mesh.primitive_cylinder_add(radius=r*U,depth=d_.length*U,vertices=vs,location=(a_+b_)/2*U);o=bpy.context.object;o.rotation_euler=d_.to_track_quat('Z','Y').to_euler();o.data.materials.append(m)
        if bev:x=o.modifiers.new('b','BEVEL');x.width=bev*U;x.segments=3
        for f in o.data.polygons:f.use_smooth=len(f.vertices)==4
        B.append(o);return o
    def box(c,sz,m,rz=0,bev=1.2):
        bpy.ops.mesh.primitive_cube_add(size=1,location=c*U);o=bpy.context.object;o.scale=V(sz)*U;o.data.materials.append(m);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.rotation_euler=(0,0,rad(rz));x=o.modifiers.new('b','BEVEL');x.width=min(bev,min(sz)*.45)*U;x.segments=4;B.append(o);return o
    def sph(c,r,m):bpy.ops.mesh.primitive_uv_sphere_add(radius=r*U,location=c*U,segments=40,ring_count=20);o=bpy.context.object;o.data.materials.append(m);[setattr(f,'use_smooth',True) for f in o.data.polygons];B.append(o)
    def tube(pts,r,m):
        cu=bpy.data.curves.new('c','CURVE');cu.dimensions='3D';cu.bevel_depth=r*U;cu.bevel_resolution=4;sp=cu.splines.new('NURBS');sp.points.add(len(pts)-1);sp.use_endpoint_u=True;sp.order_u=min(4,len(pts))
        for i,q in enumerate(pts):sp.points[i].co=(*(q*U),1)
        o=bpy.data.objects.new('c',cu);sc.collection.objects.link(o);cu.materials.append(m);B.append(o)
    def disc(c,n,R,t,m=None):n=n.normalized();cyl(c-n*t/2,c+n*t/2,R,m or ir,.6,72);cyl(c-n*(t/2+.12),c+n*(t/2+.12),R*.72,fr_,.2,72);cyl(c-n*(t/2+.25),c+n*(t/2+.25),R*.2,st,.1)
    z=V((0,0,1));mid=lambda a_:(J[a_+'L']+J[a_+'R'])/2;hand=lambda s:J['w'+s]+(J['w'+s]-J['e'+s]).normalized()*2.6;HM=(hand('L')+hand('R'))/2
    def bar(c,half=37,pl=((12.5,3.2),(12.5,2.6)),r=1.0):
        cyl(c-z*half,c+z*half,r,st)
        for s in (-1,1):
            x=half-4
            for R,t in pl:disc(c+z*s*(x-t/2),z,R,t);x-=t+.35
    def dumb(c,a_,sz=1):a_=a_.normalized();cyl(c-a_*4.6*sz,c+a_*4.6*sz,.9,st);[ (disc(c+a_*s*4.9*sz,a_,3.5*sz,2.4*sz),disc(c+a_*s*7*sz,a_,2.9*sz,1.8*sz)) for s in(-1,1)]
    def kb(c):sph(c-V((0,7.2,0)),4.6,ir);tube([c+V((0,-4.4,2.7)),c+V((0,.4,3.2)),c+V((0,1.4,0)),c+V((0,.4,-3.2)),c+V((0,-4.4,-2.7))],.85,ir)
    def bench(px,py,ln,an,wd=13,legs=True):
        a_=rad(an);d_=V((math.cos(a_),math.sin(a_),0));box(V((px,py,0)),(ln,4,wd),pad,an)
        if legs:
            for q in (-.36,.36):c=V((px,py-2,0))+d_*ln*q;cyl(c,V((c.x,1,0)),1.3,fr_);cyl(V((c.x,1,-7)),V((c.x,1,7)),1.2,fr_)
    def tall(o):o['tall']=1;return o
    def post(x,h=112,zz=0,w=6):tall(box(V((x,h/2,zz)),(w,h,9),fr_,0,1))
    def stack(x,zz=0):
        post(x,96,zz,9)
        for i in range(8):box(V((x,8+i*4.1,zz+(5.2 if zz>=0 else -5.2))),(7.6,3.4,2),rub,0,.4)
    MCX=-24 if p['t']<=8 else 40
    for g0 in gear:
        g=g0.split(':');k=g[0];n=[float(q) for q in g[1:] if q.replace('.','',1).replace('-','',1).isdigit()]
        if k in('bar','ez'):bar(HM,37 if k=='bar' else 28,((12.5,3.2),(12.5,2.6)) if k=='bar' else ((9,2.6),(7,2.2)))
        elif k=='barback':bar(S-up*.6-fr*5.6 if sc_['pose']!='lowbar' else S-up*4-fr*6.4)
        elif k=='barfront':bar(S-up*1.0+fr*6.6)
        elif k=='barelbow':bar(mid('e')+V((3.6,1.6,0)))
        elif k=='barhips':bar(H+V((3,8.2,0)),37,((12.5,3.2),(12.5,2.6)))
        elif k=='barroll':bar(HM,30,((9,3),))
        elif k=='trap':
            c=HM;
            for s in(-1,1):cyl(c+V((-15,0,s*15)),c+V((15,0,s*15)),1,st);cyl(c+V((s*15,0,-15)),c+V((s*15,0,15)),1,st)
            for s in(-1,1):cyl(c+z*s*15,c+z*s*33,1,st);disc(c+z*s*23,z,12.5,3.2);disc(c+z*s*26.6,z,12.5,2.6)
        elif k=='rails':
            c=next((V((HM.x,0,0)) for _ in [0] if 'bar' in gear),V(((S-fr*5.6).x,0,0)) if 'barback' in gear else V(((H.x+3),0,0)));[tall(cyl(V((c.x,0,s*29)),V((c.x,112,s*29)),1.3,fr_)) for s in(-1,1)];tall(cyl(V((c.x,111,-29)),V((c.x,111,29)),1.3,fr_))
        elif k in('dbz','dbx','db1z','db1x'):
            for s in 'LR' if k[2]!='1' else 'L':
                a_=z if k[-1]=='z' else V((1,0,0));f=(J['w'+s]-J['e'+s]).normalized()
                if abs(f.dot(a_))>.75:a_=V((0,1,0)) if abs(f.x)>.75 else V((1,0,0))
                dumb(hand(s),a_)
        elif k in('dbm','dbg'):dumb(HM,V((0,1,0)) if abs(up.y)>.3 or k=='dbg' else V((0,1,0)),1.15)
        elif k=='kb':[kb(hand(s)) for s in 'LR']
        elif k=='kb1':kb(hand('L'))
        elif k=='kbm':
            if mid('w').y<60 and fr.x>.5 and (mid('w')-mid('e')).normalized().x>.6:sph(HM+V((6,0,0)),4.8,ir);tube([HM+V((2.5,0,2.6)),HM+V((-.6,0,3)),HM+V((-1.4,0,0)),HM+V((-.6,0,-3)),HM+V((2.5,0,-2.6))],.85,ir)
            else:kb(V((HM.x,max(HM.y,13.5),HM.z)))
        elif k=='plate':disc(HM+V((2 if abs((mid('w')-mid('e')).normalized().x)>.75 else 0,0,0)),V((1,0,0)),9.5,3,rub)
        elif k=='platehands':[disc(hand(s)-V((0,3,0)),z,6.5,2) for s in 'LR']
        elif k=='chestplate':disc(S+ax*.24+fr*9.2,fr,8,2.6,rub)
        elif k=='backplate':disc(S+ax*.3-fr*7.4,fr,9,2.8,rub)
        elif k=='hipplate':dip='dip' in sc_['pose'];c=H+(V((12.5,-15,0)) if dip else V((13,-17,0)));disc(c,V((1,0,0)) if dip else z,9.5,3.2,rub);[tube([H+V((4,1,s*5.6)),H+V((9,-1,s*3)),c+V((0,9.5,0))],.6,st) for s in(-1,1)]
        elif k=='lm':
            piv=V((HM.x+62,2,0)) if HM.y>46 else V((HM.x-56,2,0));d_=(HM-piv).normalized();e_=HM+d_*4;cyl(piv,e_,1,st);disc(e_-d_*(9 if HM.y>46 else -1),d_,10,3);disc(e_-d_*(12.4 if HM.y>46 else 2.4),d_,10,2.6);sph(piv,2.4,fr_)
        elif k=='cable':
            x,y,zz=n[0],n[1],n[2] if len(n)>2 else 0;att=gear[gear.index(g0)+1] if gear.index(g0)+1<len(gear) else 'handle';xp=x+(5 if x>=0 else -5)
            if y>=100:post(xp+(16 if x>0 and x<50 else 0),116,zz,7);tall(box(V((x+8,115,zz)),(28,4,6),fr_))
            else:post(xp if zz==0 else x-0,112,zz+(8 if zz>0 else -8 if zz<0 else 0),7)
            src=V((x,y,zz));tall(cyl(src-z*1.2,src+z*1.2,2.6,rub));tg=hand('L') if att in('handle1',) else J['fL'] if att=='anklecable' else HM
            tall(cyl(src,tg,.38,st));
            if att=='long':cyl(HM-z*27,HM+z*27,1,st)
            elif att=='short':cyl(HM-z*12,HM+z*12,1,st)
            elif att=='rope':[tube([tg,(tg+hand(s))/2,hand(s),hand(s)+(J['w'+s]-J['e'+s]).normalized()*3],.8,rub) for s in 'LR']
            elif att=='handles':[cyl(tg,hand(s),.38,st) for s in 'LR'] if (hand('L')-hand('R')).length>9 else None;cyl(tg-z*4,tg+z*4,.8,rub)
            elif att=='handle1':cyl(tg-z*3,tg+z*3,.9,rub)
            elif att=='anklecable':cyl(tg-(J['fL']-J['kL']).normalized()*1.4,tg+(J['fL']-J['kL']).normalized()*1.4,3.3,rub)
            if y<100 and zz==0:[box(V((xp,8+i*4.1,5.2)),(6,3.4,2),rub,0,.4) for i in range(8)]
        elif k in('cable2','cable2z'):
            x,y=(n[0],n[1]) if k=='cable2' else (0,n[0]);w_=46 if k=='cable2z' or x<30 else 26
            for s,q in(('L',1),('R',-1)):post(x,114,q*(w_+5),7);src=V((x,y,q*w_));tall(cyl(src-V((1.2,0,0)),src+V((1.2,0,0)),2.6,rub));h_=hand(s if x<30 or k=='cable2z' else ('R' if s=='L' else 'L'));tall(cyl(src,h_,.38,st));f=(J['w'+s]-J['e'+s]).normalized();cyl(hand(s)-V((0,3,0)),hand(s)+V((0,3,0)),.9,rub)
            tall(box(V((x,113,0)),(6,4,w_*2+16),fr_))
        elif k=='handles':pass
        elif k=='band':src=V((n[0],n[1],0));[tube([src,(src+hand(s))/2+V((0,-1.5,0)),hand(s)],.75,rub) for s in 'LR'];sph(src,1.8,fr_)
        elif k=='bandhands':tube([hand('L'),(HM+V((2,0,0))),hand('R')],.9,rub)
        elif k=='bandknees':[tube([J['kL']+V((4,0,3)),J['kL']+V((0,0,5.2)),J['kL']+V((-4,0,3)),J['kR']+V((-4,0,-3)),J['kR']+V((0,0,-5.2)),J['kR']+V((4,0,-3)),J['kL']+V((4,0,3))],1.1,rub)]
        elif k=='bench':
            v=g[1] if len(g)>1 else ''
            if v=='inc' or v=='dec' or v=='dec2':
                an=90+p['t'];a_=-fr;c=(H+S)/2-fr*8.6;box(c+up*3,(TOR+16,4,13),pad,math.degrees(math.atan2(up.y,up.x)));lo=H-fr*8.6
                if v=='inc':box(V((4,H.y-8.6,0)),(15,4,13),pad)
                else:box(V((H.x+9,H.y-8.6,0)),(18,4,13),pad,math.degrees(math.atan2(dr(p['th'],0).y,dr(p['th'],0).x)));kn=mid('k');cyl(kn+V((0,-5,-9)),kn+V((0,-5,9)),2.4,pad)
                cyl(c-fr*2,V((c.x,1,0)),1.4,fr_);cyl(V((c.x,1,-8)),V((c.x,1,8)),1.2,fr_);cyl(V((8,H.y-10,0)),V((8,1,0)),1.4,fr_);cyl(V((8,1,-8)),V((8,1,8)),1.2,fr_)
            elif v=='side':bench(-14,H.y-8 if sc_['pose']=='benchDip' and False else 19.5 if sc_['pose']=='benchDip' else 24,46 if sc_['pose']!='benchDip' else 13,0) if sc_['pose']=='benchDip' else bench(HM.x-8,min(J['wR'].y-4.5,30),50,0)
            elif v=='back':bench(S.x-5,S.y-8.4,17,0,34)
            elif v=='high':bench(H.x+(TOR*.45 if sc_['pose']!='revHyper' else 10),H.y-8.6,TOR+(10 if sc_['pose']!='revHyper' else 4),0)
            elif v=='prone2':bench(4,H.y-8.6,72,0)
            elif v=='prone':c=(H+S)/2+fr*8.8;box(c+up*1,(TOR+10,4,13),pad,math.degrees(math.atan2(up.y,up.x)));cyl(c+fr*2,V((c.x,1,0)),1.4,fr_);cyl(V((c.x,1,-8)),V((c.x,1,8)),1.2,fr_);cyl(V((c.x-13,1,0)),V((c.x+13,1,0)),1.2,fr_)
            else:bench(-10,H.y-8.6,62,0)
        elif k=='seat':
            y=H.y-8.4;box(V((3,y,0)),(20,4,15),pad);cyl(V((2,y-2,0)),V((2,1,0)),1.8,fr_);cyl(V((-10,1,0)),V((14,1,0)),1.4,fr_);cyl(V((2,1,-8)),V((2,1,8)),1.2,fr_)
            if len(g)>1 and g[1]=='back':c=(H+S)/2-fr*8.4;box(c+up*2,(TOR+10,4,14),pad,math.degrees(math.atan2(up.y,up.x)));cyl(c-fr*2,V((c.x-3,1,0)),1.5,fr_)
            if len(g)>1 and g[1]=='front':c=S+ax*.4+fr*9.6;box(c,(18,4,13),pad,math.degrees(math.atan2(up.y,up.x)));cyl(c-V((0,8,0)),V((c.x+2,1,0)),1.5,fr_)
        elif k=='stack':stack(MCX if p['t']>8 or sc_['pose'] in('dip','pullup') else -30 if 'seat:back' in gear else 38,0 if 'seat:back' in gear or p['t']>8 else 0) if sc_['pose'] not in('dip','pullup','calfMach','standFly','press','legcurlStand') else stack(-34)
        elif k=='lever':
            for s,q in(('L',1),('R',-1)):
                h_=hand(s);x=-26 if 'seat:back' in gear else 34;x=-34 if sc_['pose']=='press' else x;yy=max(h_.y+0,30);cyl(h_-V((0,3.4,0)),h_+V((0,3.4,0)),1.1,rub) if abs((J['w'+s]-J['e'+s]).normalized().y)<.7 else cyl(h_-z*3.6,h_+z*3.6,1.1,rub);o_=V((h_.x,h_.y,h_.z+q*4.4));cyl(h_,o_,.9,fr_);tube([o_,V(((o_.x+x)/2,max(o_.y,S.y)+7,o_.z+q*2)),V((x,max(o_.y,S.y)+4,q*8))],1.2,fr_)
        elif k=='arms':
            for s,q in(('L',1),('R',-1)):h_=hand(s);cyl(h_-V((0,4,0)),h_+V((0,4,0)),1.2,rub);top=V((S.x-6 if 'seat:front' not in gear else S.x+16,S.y+17,q*5));tube([h_+V((0,4,0)),h_+V((0,12,0)),V((h_.x*.5+top.x*.5,top.y,h_.z*.7)),top],1.1,fr_)
            c=V((S.x-6 if 'seat:front' not in gear else S.x+16,S.y+17,0));box(c,(7,5,16),fr_);cyl(c,V((-30 if 'seat:front' not in gear else 38,c.y,0)),1.6,fr_)
        elif k=='mat':box(V(((H.x+S.x)/2+ (0 if p.get('prone') is None else -10),.6,0)),(96,1.6,36),pad,0,.6)
        elif k=='pullbar':y=HM.y;cyl(V((HM.x,y,-36)),V((HM.x,y,36)),1.2,st);[cyl(V((HM.x,y+2,s*36)),V((HM.x,0,s*36)),1.7,fr_) for s in(-1,1)];[cyl(V((HM.x-12,.8,s*36)),V((HM.x+12,.8,s*36)),1.5,fr_) for s in(-1,1)]
        elif k=='lowbar':y=HM.y;cyl(V((HM.x,y,-34)),V((HM.x,y,34)),1.2,st);[cyl(V((HM.x,y+22,s*34)),V((HM.x,0,s*34)),1.7,fr_) for s in(-1,1)]
        elif k=='dipbars':
            for s in 'LR':h_=hand(s);cyl(V((h_.x-17,h_.y-.6,h_.z)),V((h_.x+17,h_.y-.6,h_.z)),1.3,st);[cyl(V((h_.x+q,h_.y-.6,h_.z)),V((h_.x+q,0,h_.z)),1.4,fr_) for q in(-15,15)]
        elif k=='parallettes':
            for s in 'LR':h_=hand(s);cyl(V((h_.x-9,h_.y-.6,h_.z)),V((h_.x+9,h_.y-.6,h_.z)),1.2,st);[cyl(V((h_.x+q,h_.y-.6,h_.z)),V((h_.x+q,0,h_.z)),1.2,fr_) for q in(-7,7)]
        elif k=='rings':
            for s in 'LR':h_=hand(s);bpy.ops.mesh.primitive_torus_add(major_radius=3.6*U,minor_radius=.6*U,location=(h_+V((0,3.4,0)))*U);o=bpy.context.object;o.data.materials.append(st);B.append(o);tall(cyl(h_+V((0,7,0)),h_+V((0,60,0)),.35,rub))
        elif k=='box':box(V((n[0],n[1]/2-.5,0)),(22,n[1]-1,34),fr_)
        elif k=='wall':tall(box(V((min(n[0],H.x-9.5),55,0)),(3,110,64),pad,0,.4))
        elif k=='kneepad':y=J['kL'].y+6.2;cyl(V((J['kL'].x-5,y,-14)),V((J['kL'].x-5,y,14)),2.6,pad);cyl(V((J['kL'].x-5+7,y,0)),V((J['kL'].x+2,1,0)),1.3,fr_)
        elif k=='kneebar':y=J['kL'].y+6;cyl(V((J['kL'].x-3,y,-13)),V((J['kL'].x-3,y,13)),2.6,pad);disc(V((J['kL'].x+9,y,0)),z,8,3);cyl(V((J['kL'].x-3,y,0)),V((J['kL'].x+14,y,0)),1.2,fr_)
        elif k=='kneepads':[box(J['k'+s]+V((-3,0,q*(5.6 if sc_['pose']=='abduct' else -5.6))),(12,8,3),pad) for s,q in(('L',1),('R',-1))]
        elif k=='foot':box(mid('f')+V((4.6,1,0)),(3,16,30),fr_,-22)
        elif k=='ankle':a_=mid('f');sg=1 if sc_['pose']=='legext' else -1;c=a_+V((3.6*sg*.6,4.2*sg if sg>0 else -4.4,0))-(J['fL']-J['kL']).normalized()*3;cyl(c-z*13,c+z*13,2.8,pad);kn=mid('k');cyl(c+z*13,kn+z*13,1.2,fr_)
        elif k=='anklecurl':
            c=(J['fL']-(J['fL']-J['kL']).normalized()*3)+V((-4.4,1.5,0)) if sc_['pose']=='legcurlStand' else mid('f')-(J['fL']-J['kL']).normalized()*3+V((4.6,1.0,0))*(-1 if sc_['pose']=='legcurl' else 1);c.z=0 if sc_['pose']=='legcurl' else c.z;w_=12 if sc_['pose']=='legcurl' else 5;cyl(c-z*w_,c+z*w_,2.8,pad);kn=mid('k') if sc_['pose']=='legcurl' else J['kL'];cyl(c+z*w_,V((kn.x,kn.y,c.z+w_)),1.2,fr_)
        elif k=='anklehold':a_=mid('f');cyl(a_+V((0,4.6,-13)),a_+V((0,4.6,13)),2.4,pad);[cyl(a_+V((0,4.6,s*13)),V((a_.x,0,s*13)),1.1,fr_) for s in(-1,1)]
        elif k=='ball':a_=mid('f');sph(V((a_.x,11,0)),11,rub)
        elif k=='roman':c=H+fr*8.6-ax*-.02;box(c,(13,4,20),pad,math.degrees(math.atan2(-dr(p['th'],0).y,-dr(p['th'],0).x)));cyl(c-V((0,2,0)),V((c.x+2,1,0)),1.6,fr_);a_=mid('f');cyl(a_+V((-3.6,3.4,-12)),a_+V((-3.6,3.4,12)),2.3,pad);box(a_+V((2,-3.4,0)),(12,2,26),fr_,-40);cyl(V((a_.x-4,1,0)),V((c.x+12,1,0)),1.4,fr_)
        elif k=='sled':
            a_=mid('f');d_=(mid('f')-H).normalized();c=a_+d_*4.6;an=math.degrees(math.atan2(d_.y,d_.x));box(c,(3,30,32),fr_,an);[cyl(c+d_*2+V((-d_.y,d_.x,0))*q+z*16,c+d_*2+V((-d_.y,d_.x,0))*q-z*16,1.1,fr_) for q in(-9,9)];[disc(c+d_*7+z*s*20,z,11,3) or disc(c+d_*7+z*s*23.4,z,11,2.6) for s in(-1,1)];cyl(c+d_*7-z*27,c+d_*7+z*27,1.1,st);[cyl(c+d_*20-V((0,2,0))+z*s*15,H-d_*6+V((0,-9,s*15)),1.2,fr_) for s in(-1,1)]
            b_=(H+S)/2-fr*8.6;box(b_+up*2,(TOR+12,4,16),pad,math.degrees(math.atan2(up.y,up.x)));box(H+V((3,-8.6,0)),(14,4,16),pad,14);cyl(b_-fr*2,V((b_.x,1,0)),1.6,fr_);cyl(V((b_.x-6,1,0)),V((H.x+26,1,0)),1.5,fr_)
        elif k=='sledback':
            b_=(H+S)/2-fr*8.6;an=math.degrees(math.atan2(up.y,up.x));box(b_+up*2,(TOR+12,4,18),pad,an);[box(J['s'+s]+up*5.6,(9,4,6),pad,an) for s in 'LR'];[cyl(b_-fr*5-up*44+z*s*13,b_-fr*5+up*34+z*s*13,1.3,fr_) for s in(-1,1)];c=b_-fr*3+up*10;cyl(c-z*30,c+z*30,1.1,st);[disc(c+z*s*22,z,11,3) or disc(c+z*s*25.6,z,11,2.6) for s in(-1,1)];a_=mid('f');box(V((a_.x+4,a_.y-3.6,0)),(20,2.4,34),fr_,14)
        elif k=='lowlever':cyl(H+V((6,-4,0)),V((H.x+10,8,0)),.6,st);cyl(V((-30,8,0)),V((34,8,0)),1.5,fr_);box(V((2,1,0)),(40,2,44),fr_,0,.6);[disc(V((30,8,s*9)),z,10,3) for s in(-1,1)];cyl(V((30,8,-14)),V((30,8,14)),1,st);cyl(hand('L'),hand('R'),1.1,st);[cyl(hand(s),V((hand(s).x+4,1,hand(s).z)),1.1,fr_) for s in 'LR']
        elif k=='dbhips':dumb(H+V((3,8.6,0)),z,1.25)
        elif k=='block':a_=mid('f');box(V((a_.x+4.5,a_.y-5.6 if a_.y>8 else 1.8,0)),(13,max(3.4,a_.y-3.4),32),fr_)
        elif k=='shoulderpads':[box(J['s'+s]+V((2,6.6,0)),(15,4,7),pad) for s in 'LR'];c=S+V((14,9,0));cyl(c-z*9,c+z*9,1.3,fr_);cyl(c,V((36,c.y,0)),1.5,fr_);stack(38)
        elif k=='jumprope':
            pts=[hand('L')]+[V((HM.x,HM.y,0))+V((26*math.sin(a_)*.55,-0,0))+V((0,-(HM.y-3)*math.sin(a_)*.98,24*math.cos(a_))) for a_ in [i/10*pi for i in range(1,10)]]+[hand('R')];tube(pts,.45,rub);[cyl(hand(s)-V((3,0,0)),hand(s)+V((3,0,0)),.9,ir) for s in 'LR']
        elif k=='captain':[ (box(J['e'+s]+V((6,-4,0)),(20,3,6),pad),cyl(J['e'+s]+V((0,-5,0)),V((J['e'+s].x-3,0,J['e'+s].z)),1.5,fr_),cyl(hand(s)-V((0,3,0)),hand(s)+V((0,3,0)),1,rub)) for s in 'LR'];box((H+S)/2-fr*8.6,(26,4,13),pad,90);cyl((H+S)/2-fr*10,V((H.x-12,0,0)),1.6,fr_)
        elif k=='wheel':disc(HM-V((0,1.5,0)),z,6.5,3);cyl(HM-V((0,1.5,11)),HM+V((0,-1.5,11)),.9,rub)
        elif k=='roller':cyl(HM-z*16,HM+z*16,1.3,rub);cyl(HM,HM-V((0,30,0)),.35,st);disc(HM-V((0,33,0)),V((0,1,0)),7,3)
        elif k=='gripper':h_=hand('L');[tube([h_+V((3,3.5,0)),h_+V((1,1,q*1.6)),h_+V((-2,-5,q*3))],.8,ir) for q in(-1,1)]
        elif k=='preacher':d_=(J['eL']-J['sL']).normalized();c=(mid('s')+mid('e'))/2+V((d_.y*-1*-1,0,0))+V((-d_.y,d_.x,0))*(-5.4 if d_.x>0 else 5.4)+d_*3;box(c,(17,4,28),pad,math.degrees(math.atan2(d_.y,d_.x)));cyl(c,V((c.x+4,1,0)),1.6,fr_)
        elif k=='pad':c=S+ax*.35+fr*8.6;box(c,(22,4,13),pad,math.degrees(math.atan2(up.y,up.x)));cyl(c,V((c.x+6,1,0)),1.6,fr_)
    # ---------- floor, light, camera ----------
    bpy.ops.mesh.primitive_plane_add(size=40,rotation=(-pi/2,0,0),location=(0,0,0));floor=bpy.context.object;fl=mat('fl','#1a1a1d',.8);floor.data.materials.append(fl)
    ca=rad(sc_.get('cam',p['cam']));dv=V((math.sin(ca),.20,math.cos(ca))).normalized();xx=V((0,1,0)).cross(dv).normalized();yy=dv.cross(xx)
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();pts=[]
    for w_,o in [(1,body)]+[(0,o) for o in B if not o.get('tall')]:
        ev=o.evaluated_get(dg)
        for c in ev.bound_box:pts.append((w_,ev.matrix_world@V(c)))
    bp=[q for w_,q in pts if w_];lo=[min(q.dot(a_) for q in bp) for a_ in(xx,yy)];hi=[max(q.dot(a_) for q in bp) for a_ in(xx,yy)]
    # frame the body; let equipment in as long as it doesn't push the body too small
    gl=[min([q.dot(a_) for w_,q in pts]) for a_ in(xx,yy)];gh=[max([q.dot(a_) for w_,q in pts]) for a_ in(xx,yy)];sz=max(hi[0]-lo[0],hi[1]-lo[1]);tl=any(o.get('tall') for o in B);room=max(sz*(1.24 if tl else 1.12),min(sz*1.5,max(gh[0]-gl[0],gh[1]-gl[1])*1.04,2.55));cx=[]
    for i in(0,1):
        mb=(lo[i]+hi[i])/2;mg=(gl[i]+gh[i])/2;c=mg;c=max(hi[i]+.05-room/2,min(lo[i]-.05+room/2,c)) if hi[i]-lo[i]+.1<room else mb;cx.append(c)
    ctr=xx*cx[0]+yy*cx[1]+dv*(sum(((q.dot(dv)) for q in bp))/len(bp))
    c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);sc.collection.objects.link(co);sc.camera=co;c.lens=85;dist=room*1.04*85/36;co.location=ctr+dv*dist;co.rotation_euler=Matrix((xx,yy,dv)).transposed().to_euler()
    def area(o_,size,pw,col,sy=None):l=bpy.data.lights.new('l','AREA');l.energy=pw;l.color=col;l.shape='RECTANGLE';l.size=size;l.size_y=sy or size;o=bpy.data.objects.new('l',l);sc.collection.objects.link(o);o.location=ctr+xx*o_[0]+yy*o_[1]+dv*o_[2];o.rotation_euler=(ctr-o.location).to_track_quat('-Z','Y').to_euler();o.visible_camera=False;return l
    LS=[area((-2.4,2.6,2.4),1.8,150,(1,1,1)),area((2.8,1.4,-1.8),.8,130,(.88,.94,1),2.6),area((-2.6,1.0,-2.0),.7,90,(1,1,1),2.4),area((.6,.6,4),3,46,(1,1,1))]
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND');bg.inputs[0].default_value=(.012,.012,.014,1);wt=w.node_tree;lp=wt.nodes.new('ShaderNodeLightPath');sb_=wt.nodes.new('ShaderNodeMath');sb_.operation='SUBTRACT';sb_.inputs[0].default_value=1;wt.links.new(lp.outputs['Is Camera Ray'],sb_.inputs[1]);wt.links.new(sb_.outputs[0],bg.inputs[1])
    sc.render.engine='CYCLES';pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='METAL';pr.get_devices()
    for x in pr.devices:x.use=x.type=='METAL'
    sc.cycles.device='GPU';sc.cycles.samples=SPP;sc.cycles.use_denoising=True;sc.cycles.max_bounces=6;sc.render.resolution_x=sc.render.resolution_y=PX;sc.render.film_transparent=False;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
    # floor fades into the app's black
    N=fl.node_tree.nodes;L_=fl.node_tree.links;ge=N.new('ShaderNodeNewGeometry');vm=N.new('ShaderNodeVectorMath');vm.operation='DISTANCE';vm.inputs[1].default_value=(ctr.x,0,ctr.z);L_.new(ge.outputs['Position'],vm.inputs[0]);mr=N.new('ShaderNodeMapRange');mr.inputs[1].default_value=room*.25;mr.inputs[2].default_value=room*1.0;L_.new(vm.outputs['Value'],mr.inputs[0]);bs=next(x for x in N if x.type=='BSDF_PRINCIPLED');em=N.new('ShaderNodeEmission');em.inputs[0].default_value=(0,0,0,1);ms=N.new('ShaderNodeMixShader');L_.new(mr.outputs[0],ms.inputs[0]);L_.new(bs.outputs[0],ms.inputs[1]);L_.new(em.outputs[0],ms.inputs[2]);L_.new(ms.outputs[0],next(x for x in N if x.type=='OUTPUT_MATERIAL').inputs[0]);bs.inputs['Specular IOR Level'].default_value=.15
    f=f"{OUT}/{sc_['i']:03d}";sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGB';sc.render.filepath=f+'.png';bpy.ops.render.render(write_still=True)
    # mask pass: muscle white with a little shading, all else black
    for o in B:o.data.materials.clear();
    blk=bpy.data.materials.new('blk');blk.use_nodes=True;t=blk.node_tree;[t.nodes.remove(x) for x in list(t.nodes)];e_=t.nodes.new('ShaderNodeEmission');e_.inputs[0].default_value=(0,0,0,1);u_=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(e_.outputs[0],u_.inputs[0])
    for o in B+[floor]:o.data.materials.clear();o.data.materials.append(blk)
    mm=bpy.data.materials.new('mm');mm.use_nodes=True;t=mm.node_tree;[t.nodes.remove(x) for x in list(t.nodes)];A=t.nodes.new('ShaderNodeAttribute');A.attribute_name='m';lw=t.nodes.new('ShaderNodeLayerWeight');lw.inputs[0].default_value=.35;sb=t.nodes.new('ShaderNodeMath');sb.operation='MULTIPLY_ADD';sb.inputs[1].default_value=-.45;sb.inputs[2].default_value=1.0;t.links.new(lw.outputs['Facing'],sb.inputs[0]);mu=t.nodes.new('ShaderNodeMath');mu.operation='MULTIPLY';t.links.new(A.outputs['Fac'],mu.inputs[0]);t.links.new(sb.outputs[0],mu.inputs[1]);e_=t.nodes.new('ShaderNodeEmission');t.links.new(mu.outputs[0],e_.inputs[0]);u_=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(e_.outputs[0],u_.inputs[0]);body.data.materials.clear();body.data.materials.append(mm);sc.view_settings.view_transform='Raw';sc.view_settings.look='None';sc.cycles.samples=12;sc.cycles.use_denoising=False;sc.render.filepath=f+'-m.png';bpy.ops.render.render(write_still=True)
for s_ in lst:
    try:render(s_)
    except Exception as ex:
        import traceback;print('FAIL',s_['i'],s_['pose'],s_['gear'],repr(ex));traceback.print_exc()
