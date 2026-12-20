# Builds the game people from the CC0 MakeHuman base mesh: body parts, clothes, shoes, hair, skeleton.
import sys,json,ctypes,numpy as np,pyfqmr
from scipy.spatial import cKDTree
S,OUT=sys.argv[1],sys.argv[2]
L=ctypes.CDLL(sys.argv[0].rsplit('/',1)[0]+'/ao.so');fp=np.ctypeslib.ndpointer(np.float32,flags='C')
L.ao.argtypes=[fp,fp,ctypes.c_int,fp,ctypes.c_int,ctypes.c_int,ctypes.c_float,fp];L.far_hit.argtypes=[fp,fp,ctypes.c_int,fp,ctypes.c_int,fp]
v=[];g={};cur=None
for l in open(S+'/src/base.obj'):
    if l[:2]=='v ': v.append([float(a) for a in l.split()[1:4]])
    elif l[:2]=='g ': cur=l.split()[1]
    elif l[:2]=='f ': g.setdefault(cur,[]).append([int(a.split('/')[0])-1 for a in l.split()[1:]])
V0=np.array(v)
def tri(fs): return np.array([[f[0],f[i],f[i+1]] for f in fs for i in range(1,len(f)-1)])
TG=np.load(S+'/x/makehuman/data/targets.npz')
def tgt(d):
    P=V0.copy()
    for n,w in d.items():
        k='targets/macrodetails/'+n if '/' not in n or n.startswith(('height','prop')) else 'targets/'+n
        i=TG[k+'.index'];P[i]+=TG[k+'.vector']*1e-3*w
    return P
def mac(sx,age,mus,wt,asian=.45,hi=0):
    d={}
    for (m,a) in mus.items():
        for (w,b) in wt.items(): d[f'universal-{sx}-{age}-{m}muscle-{w}weight']=a*b
    d[f'asian-{sx}-{age}']=asian;d[f'caucasian-{sx}-{age}']=1-asian
    if hi: d[f'height/{sx}-{age}-averagemuscle-averageweight-maxheight']=hi
    d[f'proportions/{sx}-{age}-averagemuscle-averageweight-idealproportions']=.55
    return d
VAR=[mac('male','young',{'average':.55,'max':.45},{'average':1},.4,.14),mac('female','young',{'average':1},{'average':.6,'min':.4},.4,.06),
     mac('male','old',{'average':1},{'average':.35,'max':.65},.5,.02),mac('female','old',{'average':1},{'average':.5,'max':.5},.5)]
W=json.load(open(S+'/src/weights.game_engine.json'))['weights'];R=json.load(open(S+'/src/rig.game_engine.json'))
KEEP=['pelvis','spine_01','spine_02','spine_03','neck_01','head','clavicle_l','upperarm_l','lowerarm_l','hand_l','clavicle_r','upperarm_r','lowerarm_r','hand_r','thigh_l','calf_l','foot_l','ball_l','thigh_r','calf_r','foot_r','ball_r','index_01_l','index_02_l','index_01_r','index_02_r','thumb_01_l','thumb_01_r']
def red(b):
    if b in KEEP: return b
    s=b[-2:]
    if b.startswith('thumb'): return 'thumb_01'+s
    if b[:-2] in('middle_01','ring_01','pinky_01'): return 'index_01'+s
    if b[-5:-2] in('_02','_03'): return 'index_02'+s
    return 'pelvis'
WM=np.zeros((len(V0),len(KEEP)))
for b,l in W.items():
    if l: a=np.array(l);np.add.at(WM,(a[:,0].astype(int),KEEP.index(red(b))),a[:,1])
WM/=np.maximum(WM.sum(1,keepdims=True),1e-9)
cube={n[6:]:np.unique(np.concatenate([np.array(a) for a in f])) for n,f in g.items() if n.startswith('joint')}
def J(P,b,e='head'): return P[cube[R[b][e]['cube_name'][6:]]].mean(0)
PAR={'pelvis':None,'spine_01':'pelvis','spine_02':'spine_01','spine_03':'spine_02','neck_01':'spine_03','head':'neck_01'}
for s in 'lr':
    PAR.update({f'clavicle_{s}':'spine_03',f'upperarm_{s}':f'clavicle_{s}',f'lowerarm_{s}':f'upperarm_{s}',f'hand_{s}':f'lowerarm_{s}',f'index_01_{s}':f'hand_{s}',f'index_02_{s}':f'index_01_{s}',f'thumb_01_{s}':f'hand_{s}',f'thigh_{s}':'pelvis',f'calf_{s}':f'thigh_{s}',f'foot_{s}':f'calf_{s}',f'ball_{s}':f'foot_{s}'})
def rot(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);c=a@b;x=np.cross(a,b);K=np.array([[0,-x[2],x[1]],[x[2],0,-x[0]],[-x[1],x[0],0]]);return np.eye(3)+K+K@K/(1+c)
def pose(P):
    j={b:J(P,b) for b in KEEP};
    for s in 'lr': j['middle'+s]=J(P,'middle_01_'+s)
    T={b:(np.eye(3),np.zeros(3)) for b in KEEP}
    def mul(A,M,c): return (M@A[0],M@(A[1]-c)+c)
    def ap(T,p): return T[0]@p+T[1]
    ch=lambda b:[b]+[y for x in KEEP if PAR[x]==b for y in ch(x)]
    def turn(b,e,d):
        o,q=ap(T[b],j[b]),ap(T[b],j[e]);M=rot(q-o,np.array(d,float))
        for x in ch(b): T[x]=mul(T[x],M,o)
    for s,k in(('l',1),('r',-1)):
        dc=j['upperarm_'+s]-j['clavicle_'+s];turn('clavicle_'+s,'upperarm_'+s,[dc[0],dc[1]-.30*np.linalg.norm(dc),dc[2]])
        turn('upperarm_'+s,'lowerarm_'+s,[.10*k,-1,-.03]);turn('lowerarm_'+s,'hand_'+s,[.02*k,-1,.10]);turn('hand_'+s,'middle'+s,[-.02*k,-1,.06])
        turn('thigh_'+s,'calf_'+s,[.035*k,-1,.0]);turn('calf_'+s,'foot_'+s,[.01*k,-1,-.03])
        for f in('foot_','ball_'):
            o=ap(T['calf_'+s],j['foot_'+s]);T[f+s]=(np.eye(3),o-j['foot_'+s])
    Q=np.zeros_like(P)
    for i,b in enumerate(KEEP): Q+=WM[:,i:i+1]*(P@T[b][0].T+T[b][1])
    jj={b:ap(T[b],j[b]) for b in KEEP}
    up=WM[:,[KEEP.index('upperarm_l'),KEEP.index('upperarm_r'),KEEP.index('clavicle_l'),KEEP.index('clavicle_r')]].sum(1);mk=(up>.04)&(WM[:,[KEEP.index('lowerarm_l'),KEEP.index('lowerarm_r')]].sum(1)<.3)
    for T_ in(BT,TT):
        fx=~mk;Z=lap(Q,T_,14 if T_ is BT else 7,.6,fx);ok=np.zeros(len(Q),bool);ok[np.unique(T_)]=1;Q[ok]=Z[ok]
    y=Q[:13380,1].min();Q[:,1]-=y
    for b in jj: jj[b]=jj[b]-[0,y,0]
    return Q,jj
BT=tri(g['body']);TT=tri(g['helper-tights']);HT=tri(g['helper-hair']);ST=tri(g['helper-skirt'])
def lap(P,T,n,l=.5,fix=None):
    e=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);e=np.concatenate([e,e[:,::-1]]);e=np.unique(e,axis=0);d=np.bincount(e[:,0],minlength=len(P))
    for _ in range(n):
        s=np.zeros_like(P)
        for k in range(3): s[:,k]=np.bincount(e[:,0],P[e[:,1],k],minlength=len(P))
        q=P+l*(s/np.maximum(d,1)[:,None]-P);q[d==0]=P[d==0]
        if fix is not None: q[fix]=P[fix]
        P=q
    return P
VS=[pose(tgt(d)) for d in VAR]
print('heights',[round(q[:13380,1].max()/10,3) for q,_ in VS])
def nrm(P,T):
    n=np.zeros_like(P);f=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
    for k in range(3): np.add.at(n,T[:,k],f)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
kb=lambda b:WM[:,KEEP.index(b)]
Q0,j0=VS[0]
def armT(P,j):  # position along the arm: 0 shoulder, 1 elbow, 2 wrist
    t=np.full(len(P),-1.)
    for s,k in(('l',1),('r',-1)):
        a,b,c=j['upperarm_'+s],j['lowerarm_'+s],j['hand_'+s];m=(kb('upperarm_'+s)+kb('lowerarm_'+s)+kb('hand_'+s)+kb('index_01_'+s)+kb('index_02_'+s)+kb('thumb_01_'+s))>.5
        u=((P-a)@(b-a))/((b-a)@(b-a));w=((P-b)@(c-b))/((c-b)@(c-b));t[m]=np.where(u<1,u,1+np.maximum(w,0))[m]
    return t
A0=armT(Q0,j0)
def sel(T,m): return T[m[T].all(1)]
def border(T):
    e=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);k={(a,b) for a,b in e};return [(a,b) for a,b in k if (b,a) not in k]
parts=[]  # name, faces, [positions per variant], weights, uv kind
def add(name,T,Ps,WV,uv='plain',sh=None):
    u,i=np.unique(T,return_inverse=True);parts.append(dict(n=name,t=i.reshape(-1,3),p=[P[u] for P in Ps],w=WV[u],uv=uv,s=None if sh is None else sh[u]))
def hem(T,Ps,Ns,WV,d=.14,up=.10):
    """folds the open edge inwards so cloth looks thick"""
    b=border(T);ids=sorted({x for e in b for x in e});m={x:len(Ps[0])+i for i,x in enumerate(ids)};Z=[]
    for P,N in zip(Ps,Ns):
        c=P[ids]-N[ids]*d
        q=np.zeros((len(ids),3));ix={x:i for i,x in enumerate(ids)}
        inn=np.zeros((len(P),3));cnt=np.zeros(len(P))
        for t in T:
            for x in t:
                if x in ix:
                    for y in t: inn[x]+=P[y];cnt[x]+=1
        dr=inn[ids]/np.maximum(cnt[ids],1)[:,None]-P[ids];dr/=np.maximum(np.linalg.norm(dr,axis=1,keepdims=True),1e-9)
        Z.append(np.concatenate([P,c+dr*up]))
    T2=np.concatenate([T]+[np.array([[a,m[a],b_],[b_,m[a],m[b_]]])[:, [0,1,2]] for a,b_ in b]);return T2,Z,np.concatenate([WV,WV[ids]])
def cloth(name,mask,off,smooth,uv,post=None,base=TT,hemd=.14):
    T=sel(base,mask);Ps=[];Ns=[]
    for (P,j) in VS:
        N=nrm(P,base);Q=P+N*off(P,j)[:,None];Q=lap(Q,T,smooth)
        dd=((Q-P)*N).sum(1);Q=Q+N*np.maximum(.07-dd,0)[:,None]
        if post: Q=post(Q,P,j)
        Ps.append(Q);Ns.append(nrm(Q,T))
    T,Ps,WV=hem(T,Ps,Ns,WM,hemd);add(name,T,Ps,WV,uv)
waist=j0['spine_01'][1];crotch=(j0['thigh_l'][1]-1.15);ank=j0['foot_l'][1];neck=j0['neck_01'][1]
print('waist',waist,'crotch',crotch,'ankle',ank,'neck',neck,'knee',j0['calf_l'][1],{k:np.round(j0[k],2).tolist() for k in('upperarm_l','lowerarm_l','hand_l','head','thigh_l')})
isarm=A0>=0
tors=(Q0[:,1]>waist-1.15)&~isarm
loose=lambda a,b:(lambda P,j:np.where(A0>=0,a,a+(b-a)*np.clip((j['spine_03'][1]+.6-P[:,1])/3.2,0,1)))
cloth('tshirt',(tors&(Q0[:,1]<neck+.18))|(isarm&(A0<.60)),loose(.12,.26),5,'torso')
cloth('long',(tors&(Q0[:,1]<neck+.25))|(isarm&(A0<1.90)),loose(.13,.24),4,'torso')
cloth('jacket',((Q0[:,1]>waist-1.75)&~isarm&(Q0[:,1]<neck+.34))|(isarm&(A0<1.94)),loose(.24,.40),6,'torso',hemd=.2)
def legs(Rk,Rh,cut):
    def f(Q,P,j):
        Q=Q.copy()
        for s,k in(('l',1),('r',-1)):
            a,b,c=j['thigh_'+s],j['calf_'+s],j['foot_'+s];m=(kb('thigh_'+s)+kb('calf_'+s)+kb('foot_'+s)>.5)&(Q[:,1]<a[1]-.9)
            y=Q[:,1];t1=np.clip((a[1]-y)/(a[1]-b[1]),0,1)[:,None];t2=np.clip((b[1]-y)/(b[1]-c[1]),0,1)[:,None];C=np.where(y[:,None]>b[1],a+(b-a)*t1,b+(c-b)*t2)
            d=Q-C;d[:,1]=0;r=np.linalg.norm(d,axis=1);tt=np.clip((a[1]-.9-y)/(a[1]-.9-b[1]),0,1);R=np.where(y>b[1],Rk+.22*(1-tt),Rk+(Rh-Rk)*t2[:,0])
            ww=np.clip((a[1]-.9-y)/.8,0,1);nr=r+(np.maximum(r,R)-r)*ww+.03*np.sin(y*7+np.arctan2(d[:,2],d[:,0])*2)*ww
            Q[m]=(Q+d/np.maximum(r,1e-6)[:,None]*(nr-r)[:,None])[m]
        return Q
    return f
low=(Q0[:,1]<waist+.05)&~isarm
cloth('jeans',low&(Q0[:,1]>ank+.10),lambda P,j:np.full(len(P),.10),3,'cloth',legs(.80,.74,0))
cloth('shorts',low&(Q0[:,1]>j0['calf_l'][1]+.35),lambda P,j:np.full(len(P),.13),3,'cloth',legs(1.02,1.02,0))
def shoe(Q,P,j):
    Q=Q.copy();y=Q[:,1]
    for s in 'lr':
        m=(kb('foot_'+s)+kb('ball_'+s)>.4);c=np.array([Q[m][:,0].mean(),0,Q[m][:,2].mean()]);k=np.clip((.75-y)/.75,0,1)
        Q[m,0]+=((Q[:,0]-c[0])*.10*k)[m];Q[m,2]+=((Q[:,2]-c[2])*.06*k)[m]
    Q[:,1]=np.where(y<.16,0,np.maximum(y,0));return Q
cloth('shoes',(Q0[:,1]<ank+.28)&(kb('foot_l')+kb('foot_r')+kb('ball_l')+kb('ball_r')+kb('calf_l')+kb('calf_r')>.5),lambda P,j:np.full(len(P),.13),3,'shoe',shoe)
sm=Q0[:,1]
add_sk=sel(ST,(sm>j0['calf_l'][1]-.4))
def skirt():
    T=add_sk;Ps=[];Ns=[]
    for(P,j)in VS:
        N=nrm(P,ST);Q=lap(P+N*.14,T,2);Ps.append(Q);Ns.append(nrm(Q,T))
    T,Ps,WV=hem(T,Ps,Ns,WM);add('skirt',T,Ps,WV,'cloth')
skirt()
# ---- skin, decimated on the first body and carried over to the others
def closest(P,Pts,T):
    c=Pts[T].mean(1);k=cKDTree(c);_,ii=k.query(P,k=24);best=np.full(len(P),1e9);bi=np.zeros(len(P),int);bb=np.zeros((len(P),3))
    for n in range(ii.shape[1]):
        t=T[ii[:,n]];a,b,c_=Pts[t[:,0]],Pts[t[:,1]],Pts[t[:,2]];e0,e1,d=b-a,c_-a,P-a
        d00=(e0*e0).sum(1);d01=(e0*e1).sum(1);d11=(e1*e1).sum(1);d20=(d*e0).sum(1);d21=(d*e1).sum(1);den=np.maximum(d00*d11-d01*d01,1e-12)
        y=(d11*d20-d01*d21)/den;z=(d00*d21-d01*d20)/den;x=1-y-z;B=np.clip(np.stack([x,y,z],1),0,None);B/=B.sum(1,keepdims=True)
        q=(Pts[t]*B[:,:,None]).sum(1);r=((q-P)**2).sum(1);m=r<best;best[m]=r[m];bi[m]=ii[m,n];bb[m]=B[m]
    return bi,bb
def skin(name,mask,n,uv):
    T=sel(BT,mask);u,i=np.unique(T,return_inverse=True);T1=i.reshape(-1,3);P=Q0[u]
    s=pyfqmr.Simplify();s.setMesh(P,T1);s.simplify_mesh(target_count=n,aggressiveness=4,preserve_border=True,verbose=False);q,f,_=s.getMesh()
    bi,bb=closest(q,P,T1);t=u[T1[bi]]
    parts.append(dict(n=name,t=f,p=[(X[t]*bb[:,:,None]).sum(1) for X,_ in VS],w=(WM[t]*bb[:,:,None]).sum(1),uv=uv,s=None));print(name,len(T1),'->',len(f))
hd=kb('head')+kb('neck_01')
mouth_in=(Q0[:,2]<(Q0[g['helper-l-eye'][0][0],2]-.15))&(np.abs(Q0[:,0])<.42)&(Q0[:,1]>j0['head'][1]+.12)&(Q0[:,1]<j0['head'][1]+.95)&(Q0[:,2]>j0['head'][2]+.25)
bodyv=np.arange(len(V0))<13380
skin('head',bodyv&((hd>.35)|((Q0[:,1]>neck-.45)&~isarm))&~mouth_in,3400,'face')
for s in 'lr':
    h=(kb('hand_'+s)+kb('index_01_'+s)+kb('index_02_'+s)+kb('thumb_01_'+s)>.2)|((kb('lowerarm_'+s)>.3)&(A0>1.80))
    skin('hand_'+s,bodyv&h,560,'skin')
skin('arms',bodyv&isarm&(A0>.42)&(A0<1.9),460,'skin')
skin('calves',bodyv&(Q0[:,1]<j0['calf_l'][1]+.75)&(Q0[:,1]>ank-.1)&~isarm,420,'skin')
for s in 'lr':
    T=tri(g[f'helper-{s}-eye']);add('eye_'+s,T,[P for P,_ in VS],np.eye(len(KEEP))[np.full(len(V0),KEEP.index('head'))],'eye')
# ---- hair: radial shell around the skull
NA,NE=40,17
def hair(name,th,emin,extra=None):
    Ps=[];az=np.linspace(0,2*np.pi,NA,endpoint=False)
    el=np.linspace(0,1,NE);e0=emin(az)
    for(P,j)in VS:
        eye=(P[14598:14670].mean(0)+P[14670:14742].mean(0))/2;c=np.array([0,eye[1]+.25,eye[2]-1.05])
        E=e0[:,None]+(np.pi/2-e0[:,None])*el[None];D=np.stack([np.sin(az)[:,None]*np.cos(E),np.sin(E),np.cos(az)[:,None]*np.cos(E)],-1).reshape(-1,3).astype(np.float32)
        HB=sel(BT,bodyv&(hd>.6));tr=P[HB].reshape(-1,9).astype(np.float32).copy();o=np.zeros(len(D),np.float32);L.far_hit(c.astype(np.float32),D.copy(),len(D),tr,len(HB),o)
        r=o.reshape(NA,NE).copy()
        for i in range(NA):   # ears stick out: take the skull instead
            a=abs(((az[i]+np.pi)%(2*np.pi))-np.pi)
            if 1.15<a<2.1:
                q=r[i].copy();m=E[i]<.42;r[i,m]=np.minimum(q[m],np.interp(E[i][m],[-.8,.42],[.80,np.interp(.45,E[i],q)/np.interp(.45,E[i],q)*np.interp(.45,E[i],q)]))
        for _ in range(2): r=(np.roll(r,1,0)+np.roll(r,-1,0)+2*r)/4
        t=th(az[:,None],E,el[None]);r=r+t*np.clip(el[None]*6+.12,0,1)
        Ps.append((c+D*r.reshape(-1,1)))
    T=[]
    for i in range(NA):
        for k in range(NE-1):
            a,b,c_,d=i*NE+k,((i+1)%NA)*NE+k,((i+1)%NA)*NE+k+1,i*NE+k+1;T.append([a,b,c_])
            if k<NE-2: T.append([a,c_,d])
    T=np.array(T);w=np.zeros((NA*NE,len(KEEP)));w[:,KEEP.index('head')]=1
    if extra: T,Ps,w=extra(T,Ps,w)
    parts.append(dict(n=name,t=T,p=Ps,w=w,uv='hair',s=None))
def line(f,t,s,b1,b): # hairline height by direction
    def e(az):
        a=np.abs(((az+np.pi)%(2*np.pi))-np.pi);return np.interp(a,[0,.45,.85,1.25,1.65,2.05,2.5,np.pi],[f,f-.02,t,s+.22,s,b1,b,b])
    return e
rs=np.random.default_rng(5);nz=rs.normal(size=(NA,NE))
hair('h_short',lambda a,E,k:.07+.17*np.clip(E,0,1.2)+.015*np.sin(a*9),line(.47,.22,-.02,-.34,-.50))
hair('h_top',lambda a,E,k:.05+.24*np.clip((E-.40)/.8,0,1)+.035*np.sin(a*7+E*5)*np.clip(E,0,1)+.13*np.cos(a)*np.clip(1-np.abs(E-.75)/.45,0,1),line(.48,.26,.02,-.28,-.42))
hair('h_buzz',lambda a,E,k:.035+0*E,line(.50,.26,.0,-.32,-.48))
hair('h_curly',lambda a,E,k:.34+.14*np.sin(a*11+E*9)*np.cos(E*13+a*3)+.12*np.clip(E,0,1),line(.46,.20,-.04,-.36,-.54))
hair('h_bob',lambda a,E,k:.17+.20*np.clip(.6-E,0,1)+.10*np.clip(E,0,1),line(.52,.10,-.66,-.84,-.86))
def bun(T,Ps,w):
    n0=len(Ps[0]);U=[];F=[];m,n=10,7
    for i in range(m):
        for k in range(n):
            a,e=i/m*2*np.pi,-np.pi/2+k/(n-1)*np.pi;U.append([np.cos(a)*np.cos(e),np.sin(e),np.sin(a)*np.cos(e)])
            if k<n-1: p,q,r,s=i*n+k,((i+1)%m)*n+k,((i+1)%m)*n+k+1,i*n+k+1;F+=[[p,r,q],[p,s,r]]
    out=[]
    for(P,(X,j))in zip(Ps,VS):
        eye=(X[14598:14670].mean(0)+X[14670:14742].mean(0))/2;out.append(np.concatenate([P,np.array(U)*.46+[0,eye[1]+.95,eye[2]-2.15]]))
    ww=np.zeros((len(U),len(KEEP)));ww[:,KEEP.index('head')]=1;return np.concatenate([T,np.array(F)+n0]),out,np.concatenate([w,ww])
hair('h_bun',lambda a,E,k:.08+.09*np.clip(E,0,1),line(.48,.20,-.04,-.36,-.54),bun)
def curtain(T,Ps,w):
    """hair falling on the back and shoulders"""
    n0=len(Ps[0]);m,n=22,9;F=[];out=[];W=[]
    ph=np.linspace(1.05,2*np.pi-1.05,m)
    for(P,(X,j))in zip(Ps,VS):
        eye=(X[14598:14670].mean(0)+X[14670:14742].mean(0))/2;top=eye[1]+.75;bot=j['spine_03'][1]+.55;zc=eye[2]-1.02;bk=X[(np.abs(X[:,0])<.9)&(np.abs(X[:,1]-(bot+.7))<.5)&(np.arange(len(X))<13380)][:,2].min()
        U=[]
        for a in ph:
            sd=abs(np.sin(a))
            for q in range(n):
                t=q/(n-1);y=top+(bot-top)*t;rx=.70+.33*min(1,t*3.2)-.08*t+.06*np.sin(t*3.1);x=np.sin(a)*rx*(1+.20*t);zz=zc+np.cos(a)*(.74+.36*min(1,t*3.2))
                zb=zc+(bk-.20-zc)*min(1,t*1.5);back=max(0,-np.cos(a));z=zz*(1-back*min(1,t*1.5))+(zb)*back*min(1,t*1.5)
                if np.cos(a)>0: z=zz+.10*t
                U.append([x+.02*np.sin(a*14+t*5),y+(.10*np.sin(a*9) if q==n-1 else 0),z+.03*np.cos(a*17)])
        U=np.array(U);cc=np.array([0,0,zc]);dv=U-cc;dv[:,1]=0;dv/=np.linalg.norm(dv,axis=1,keepdims=True);out.append(np.concatenate([P,U,U-dv*.10]))
    for i_ in range(m-1):
        for q in range(n-1):
            p_,q_,r_,s_=i_*n+q,(i_+1)*n+q,(i_+1)*n+q+1,i_*n+q+1;F+=[[p_,r_,q_],[p_,s_,r_]];k_=m*n;F+=[[p_+k_,q_+k_,r_+k_],[p_+k_,r_+k_,s_+k_]]
    for i_ in range(m):
        for q in range(n):
            t=q/(n-1);z=np.zeros(len(KEEP));z[KEEP.index('head')]=max(0,1-t*1.3);z[KEEP.index('neck_01')]=min(1-z.sum(),.5*t);z[KEEP.index('spine_03')]=1-z.sum();W.append(z)
    W=W+W
    return np.concatenate([T,np.array(F)+n0]),out,np.concatenate([w,np.array(W)])
hair('h_long',lambda a,E,k:.15+.14*np.clip(.5-E,0,1)+.10*np.clip(E,0,1),line(.50,.10,-.50,-.62,-.66),curtain)
# ---- shading and export
body=np.concatenate([Q0[BT].reshape(-1,9)]).astype(np.float32).copy()
tot=0;meta=[];blob=bytearray()
def push(a):
    o=len(blob);blob.extend(a.tobytes());
    while len(blob)%4: blob.append(0)
    return o
for p in parts:
    P=p['p'][0];T=p['t'];N=nrm(P,T);c=P.mean(0)
    if p['n'].startswith(('h_','hand','skirt')):pass
    dn=0
    # keep faces pointing outwards
    vol=(np.einsum('ij,ij->i',P[T[:,0]],np.cross(P[T[:,1]],P[T[:,2]]))).sum()
    o=np.zeros(len(P),np.float32);occ=body if not p['n'].startswith('h_') else body
    L.ao((P).astype(np.float32).copy(),N.astype(np.float32).copy(),len(P),occ,len(occ),int(__import__('os').environ.get('RAYS','64')),6.,o)
    if p['n'].startswith(('h_','eye','shoes')): o=np.clip(o*.5+.5,0,1)
    k=np.argsort(-p['w'],axis=1)[:,:4];w=np.take_along_axis(p['w'],k,1);w/=w.sum(1,keepdims=True);wi=np.round(w*255).astype(int);wi[:,0]+=255-wi.sum(1)
    m=dict(n=p['n'],v=len(P),t=len(T),uv=p['uv'],i=push(T.astype(np.uint16)),o=push((np.clip(o,0,1)*255).astype(np.uint8)),b=push(k.astype(np.uint8)),w=push(wi.astype(np.uint8)),p=[])
    for X in p['p']: m['p'].append(push(np.round(X*100).astype(np.int16)))   # 1 unit = 1 mm
    meta.append(m);tot+=len(T);print(p['n'],len(P),len(T),'vol',round(vol,1))
bones=[dict(n=b,p=KEEP.index(PAR[b]) if PAR[b] else -1,x=[[round(float(x)/10,4) for x in j[b]] for _,j in VS]) for b in KEEP]
def mouth(P):
    u=TG['targets/mouth/mouth-upperlip-volume-incr.index'];l=TG['targets/mouth/mouth-lowerlip-volume-incr.index']
    f=lambda i:(lambda q:q[q[:,2]>q[:,2].max()-.16])(P[i][np.abs(P[i][:,0])<.06])
    a,b=f(u),f(l);return np.array([0,(a[:,1].min()+b[:,1].max())/2,a[:,2].max()])
eyes=[[ [round(float(x)/10,4) for x in P[14598:14670].mean(0)],[round(float(x)/10,4) for x in mouth(P)] ] for P,_ in VS]
print(eyes)
json.dump(dict(parts=meta,bones=bones,eyes=eyes),open(OUT+'/human.json','w'),separators=(',',':'));open(OUT+'/human.bin','wb').write(blob);print('tris',tot,'bytes',len(blob))
