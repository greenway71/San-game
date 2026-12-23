"""Step 4: Kai, Jess and Marco. Full-detail bodies with a real face, eyes, hair, clothes and shoes as separate layers.
  python leads.py shape   builds the bodies and draws plain grey views into art/leads (what the painted pictures are made from)
  python leads.py paint   lays the painted pictures in art/leads onto the bodies and writes src/assets and src/data
Needs: pip install numpy opencv-python"""
import numpy as np,cv2,json,os,sys,pickle
os.chdir(os.path.dirname(os.path.abspath(__file__)));A='../../src/assets/';D='../../src/data/people.json';ART='../../art/leads/';os.makedirs(ART,exist_ok=True)
B=['hips','spine','chest','neck','head','lclav','luarm','llarm','lhand','rclav','ruarm','rlarm','rhand','lthigh','lshin','lfoot','ltoe','rthigh','rshin','rfoot','rtoe'];bi={b:i for i,b in enumerate(B)}
g=lambda x,c,s:np.exp(-((x-c)/s)**2)
def sm(a,b,x):x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)

# ---------- the free MakeHuman body ----------
def load():
    V=[];T=[];F={};n=''
    for l in open('source/base.obj'):
        s=l.split()
        if not s:continue
        if s[0]=='v':V.append([float(x) for x in s[1:4]])
        elif s[0]=='vt':T.append([float(x) for x in s[1:3]])
        elif s[0]=='g':n=s[1]
        elif s[0]=='f' and n in('body','helper-l-eye','helper-r-eye'):
            q=[[int(y)-1 for y in x.split('/')[:2]] for x in s[1:]];F.setdefault(n,[]).extend([[q[0],q[1],q[2]]]+([[q[0],q[2],q[3]]] if len(q)==4 else []))
    return np.array(V),np.array(T),{k:np.array(v) for k,v in F.items()}
V0,VT,F0=load();sk=json.load(open('source/default.mhskel'));MW=json.load(open('source/default_weights.mhw'))['weights']
def tgt(V,n,w=1):
    for l in open('source/'+n+'.target'):
        if l[0]!='#' and l.strip():p=l.split();V[int(p[0])]+=w*np.array([float(x) for x in p[1:4]])
def mapb(n):
    s='l' if n.endswith('.L') else 'r' if n.endswith('.R') else None;m=n.split('.')[0]
    for k,v in(('root','hips'),('pelvis','hips'),('spine05','spine'),('spine04','spine'),('spine','chest'),('breast','chest'),('neck','neck'),('clavicle','*clav'),('shoulder01','*clav'),('upperarm','*uarm'),('lowerarm','*larm'),('wrist','*hand'),('metacarpal','*hand'),('finger','*hand'),('upperleg','*thigh'),('lowerleg','*shin'),('foot','*foot'),('toe','*toe')):
        if m.startswith(k):return v.replace('*',s or '')
    return'head'
SW=np.zeros((len(V0),21))
for n,l in MW.items():
    l=np.array(l);np.add.at(SW,(l[:,0].astype(int),bi[mapb(n)]),l[:,1])
for a,b in((14598,14742),):SW[a:b]=0;SW[a:b,bi['head']]=1
SW/=np.maximum(SW.sum(1,keepdims=True),1e-6)
jt=lambda V,k:V[sk['joints'][k]].mean(0)
def rot(ax,a):ax=ax/np.linalg.norm(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def posed(V,turns):
    """bend the source skeleton: turns = {bone: 3x3}, joints follow because their marker points are weighted like the skin near them"""
    M={}
    def mat(b):
        if b in M:return M[b]
        p=sk['bones'][b].get('parent');P=mat(p) if p else np.eye(4);h=jt(V,sk['bones'][b]['head']);L=np.eye(4)
        if b in turns:L[:3,:3]=turns[b];L[:3,3]=h-turns[b]@h
        M[b]=P@L;return M[b]
    O=np.zeros_like(V);S=np.zeros(len(V))
    for b,l in MW.items():
        l=np.array(l);i=l[:,0].astype(int);m=mat(b);np.add.at(O,i,l[:,1:2]*(V[i]@m[:3,:3].T+m[:3,3]));np.add.at(S,i,l[:,1])
    q=S>1e-6;O[q]/=S[q][:,None];O[~q]=V[~q];jp={}
    for b in sk['bones']:
        m=mat(b)
        for e in('head','tail'):
            k=sk['bones'][b][e]
            if k not in jp or e=='head':jp[k]=m[:3,:3]@jt(V,k)+m[:3,3]
    return O,jp

# ---------- small mesh kit: p points, v = same place id, t = picture place, f faces, w weights, part ----------
def weld(p):
    _,ix,inv=np.unique(np.round(p*20000).astype(int),axis=0,return_index=True,return_inverse=True);return ix,inv.ravel()
def normals(p,F,inv=None):
    inv=weld(p)[1] if inv is None else inv;n=np.zeros((inv.max()+1,3));a,b,c=p[F[:,0]],p[F[:,1]],p[F[:,2]];f=np.cross(b-a,c-a)
    for k in range(3):
        for e in range(3):n[:,e]+=np.bincount(inv[F[:,k]],f[:,e],len(n))
    return unit(n)[inv]
def edges(F):E=np.unique(np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0);return E[E[:,0]!=E[:,1]]
def relax(q,F,m,it,k=.5):
    """soften q over the net F; m = how much, per point"""
    E=edges(F);n=len(q);q=q.astype(float).copy();c=np.maximum(np.bincount(E.ravel(),minlength=n),1)[:,None];m=np.broadcast_to(m,(n,))[:,None]*k
    for _ in range(it):
        s=np.stack([np.bincount(E[:,0],q[E[:,1],e],n)+np.bincount(E[:,1],q[E[:,0],e],n) for e in range(q.shape[1])],1);q+=(s/c-q)*m
    return q

exec(open('muscle.py').read())   # sculpt(): the muscle shapes

CAST={
 'kai':dict(kind='m',h=1.83,arm=23,S=dict(wide=.020,chest=.017,arm=1.15,fore=1.1,lat=.022,waist=.10,trap=.010,neck=.10,thigh=.9,calf=.9,glute=.006,flat=0),face=dict(jaw=.05,chin=.004,cheek=.0015,brow=.0025,nose=.0,lip=.0)),
 'jess':dict(kind='f',h=1.71,arm=23,S=dict(wide=.002,chest=0,arm=.32,fore=.3,lat=.004,waist=.05,trap=.0,neck=0,thigh=.45,calf=.5,glute=.012,flat=0),face=dict(jaw=-.03,chin=-.001,cheek=.002,brow=0,nose=-.0015,lip=.002)),
 'marco':dict(kind='m',h=1.86,arm=25,S=dict(wide=.028,chest=.022,arm=1.5,fore=1.5,lat=.026,waist=.0,trap=.016,neck=.18,thigh=1.2,calf=1.1,glute=.010,flat=0),face=dict(jaw=.09,chin=.005,cheek=0,brow=.004,nose=.002,lip=0))}
SKINNY=[]
def build(name):
    C=CAST[name];V=V0.copy();m=C['kind']=='m'
    tgt(V,'caucasian-'+('male' if m else 'female')+'-young')
    # stand naturally: arms lower, fingers relaxed
    T={}
    for s,e in(('.L',1),('.R',-1)):
        sh,el=jt(V,sk['bones']['upperarm01'+s]['head']),jt(V,sk['bones']['lowerarm01'+s]['head']);a=np.degrees(np.arctan2(abs(el[0]-sh[0]),sh[1]-el[1]));T['upperarm01'+s]=rot(np.array([0,0,1.]),np.radians(-(a-C['arm'])*e))
        i1,p1=jt(V,sk['bones']['finger2-1'+s]['head']),jt(V,sk['bones']['finger5-1'+s]['head'])
        for f in range(1,6):
            for q,ang in((1,14+f*3),(2,22+f*3),(3,14)) if f>1 else((2,10),(3,18)):
                b=f'finger{f}-{q}{s}';h_,t_=jt(V,sk['bones'][b]['head']),jt(V,sk['bones'][b]['tail']);ax=p1-i1 if f>1 else np.cross(t_-h_,p1-h_);pal=np.cross(p1-i1,t_-h_)
                T[b]=rot(ax,np.radians(ang)*(1 if f>1 else .6)*C.get('curl',1))
    V,jp=posed(V,T);y0=V[:13380,1].min();k=C['h']/(V[:13380,1].max()-y0);hz=jp[sk['bones']['spine05']['head']][2];fix=lambda p:(p-np.array([0,y0,hz]))*k;V=fix(V)
    h=lambda b:fix(jp[sk['bones'][b]['head']]);t=lambda b:fix(jp[sk['bones'][b]['tail']]);J=dict(hips=h('spine05'),spine=h('spine04'),chest=h('spine02'),neck=h('neck01'),head=h('head'));J['top']=np.array([0,V[:13380,1].max(),J['head'][2]])
    for s,S in(('l','.L'),('r','.R')):J.update({s+'clav':h('clavicle'+S),s+'sh':h('upperarm01'+S),s+'el':h('lowerarm01'+S),s+'wr':h('wrist'+S),s+'tip':t('finger3-3'+S),s+'hip':h('upperleg01'+S),s+'kn':h('lowerleg01'+S),s+'an':h('foot'+S),s+'ba':h('toe2-1'+S),s+'te':t('toe2-3'+S)})
    b=V[:13380];Fb=F0['body'][...,0];W=SW[:13380];base=b.copy();b=sculpt(b,W,Fb,J,C['S']);d=b-base
    move=lambda v,w:v+0
    for s,e in(('l',1),('r',-1)):   # the arms were moved outwards, so their joints move too
        for q in('sh','el','wr','tip'):J[s+q]=J[s+q]+np.array([e*C['S']['wide'],0,0])
        J[s+'clav']=J[s+'clav']+np.array([e*C['S']['wide']*.15,0,0])
    # face
    f=C['face'];hw=W[:,bi['head']];H=J['head'][1];Tt=J['top'][1]-H;eye=V[14598:14670].mean(0);x,y,z=b.T;n=normals(b,Fb,np.arange(len(b)));ax=np.abs(x);ey=eye[1]
    b[:,0]+=x*f['jaw']*hw*g(y,ey-.095,.035);b[:,2]+=hw*f['chin']*g(y,ey-.108,.018)*g(ax,0,.028)*(z>eye[2]);b[:,0]+=np.sign(x)*f['cheek']*hw*g(y,ey-.03,.02)*g(ax,.058,.02);b[:,2]+=hw*f['brow']*g(y,ey+.021,.010)*g(ax,.03,.03)*(z>eye[2]);b[:,2]+=hw*f['nose']*g(y,ey-.04,.016)*g(ax,0,.013)*(z>eye[2]);b[:,2]+=hw*f['lip']*g(y,ey-.073,.009)*g(ax,0,.02)*(z>eye[2])
    J={a:np.array(v) for a,v in J.items()};J['eye']=eye;V=V.copy();V[:13380]=b
    return V,W,J
# ---------- layers ----------
def island():
    """which piece of the picture sheet a face belongs to: 0 skin, 1 head, -1 hidden insides"""
    F=F0['body'][...,1];g_=np.arange(len(VT))   # pieces that hang together on the sheet
    while 1:
        m=g_[F].min(1);n_=g_.copy();np.minimum.at(n_,F.ravel(),np.repeat(m,3));n_=n_[n_]
        if (n_==g_).all():break
        g_=n_
    c=VT[F].mean(1);k=g_[F[:,0]];r=np.zeros(len(c),int)
    for q in np.unique(k):
        o=k==q;m=c[o].mean(0)
        if m[0]>.70 and m[1]>.3 and o.sum()>800:r[o]=1
    hd=SW[F0['body'][...,0]][...,4].mean(1)>.6;r[(c[:,0]>.75)&(c[:,1]<.145)]=-1;r[(c[:,0]<.156)&(c[:,1]>.54)&(c[:,1]<.64)&hd]=-1;return r
ISL=island();EAR=np.array([[.845,1-.375],[.845,1-.657]])
VUV=np.zeros((13380,2));VUV[F0['body'][...,0].ravel()]=VT[F0['body'][...,1].ravel()];HEADV=np.zeros(13380,bool);HEADV[F0['body'][ISL==1][...,0].ravel()]=True
def head_uv(t):return np.stack([(t[...,0]-.638)/.360,(t[...,1]-.146)/.675],-1)*np.array([1,.985])   # the head gets a sheet of its own
def loops(F):
    e={(a,b) for t in F for a,b in((t[0],t[1]),(t[1],t[2]),(t[2],t[0]))};nx={a:b for a,b in e if (b,a) not in e};out=[]
    while nx:
        s=next(iter(nx));L=[s];c=nx.pop(s)
        while c!=s and c in nx:L.append(c);c=nx.pop(c)
        out.append(L)
    return out
def outside(p,b,n,o,m):
    """push points that sank under the skin back out"""
    p=p.copy();I=np.nonzero(m)[0]
    for _ in range(3):
        for c in np.array_split(I,max(1,len(I)//400)):
            q=np.argpartition(((p[c][:,None]-b[None])**2).sum(2),6,axis=1)[:,:6];nn=n[q];h=((p[c][:,None]-b[q])*nn).sum(2);k=h.argmin(1);a=np.arange(len(c));p[c]+=nn[a,k]*np.maximum(0,o[c]-h[a,k])[:,None]
    return p
def layer(P,V,W,keep,off,soft,part,rim=.010,extra=None,level=1,collar=0):
    """a piece of clothing or hair: a copy of the skin where keep is true, softened and pushed out"""
    Fb=F0['body'];q=keep[Fb[...,0]].all(1)&(ISL>=0);F=Fb[q][...,0];used=np.unique(F);b=V[:13380];n=normals(b,Fb[...,0],np.arange(13380));re=-np.ones(13380,int);re[used]=np.arange(len(used));f=re[F];p=b[used].copy()
    o=off(b)[used] if callable(off) else np.full(len(used),off);s=soft(b)[used] if callable(soft) else np.full(len(used),float(soft));q0=p.copy();near=np.zeros(len(p));near[[i for L in loops(f) for i in L]]=1
    for _ in range(2):near=np.maximum(near,np.bincount(f.ravel(),np.repeat(near[f].max(1),3),len(p)).clip(0,1))
    if level==2:o=o*(1-.55*near)
    ps=relax(p,f,np.clip(s,0,1)*(1-near*(.9 if level==2 else .5)),30);ns=normals(ps,f,np.arange(len(p)));d=((ps-q0)*ns).sum(1);LP=[L for L in loops(f) if len(L)>7];rg=np.zeros(len(p));rg[[i for L in LP for i in L]]=1
    for _ in range(3):rg=np.maximum(rg,np.array([0.])+np.bincount(f.ravel(),np.repeat(rg[f].max(1),3),len(p)).clip(0,1))
    p=ps+ns*(o+np.maximum(0,-d)*.95*rg)[:,None]   # never sink into the skin that still shows near an edge
    if level:   # straight, even edges
        for L in LP:
            e=p[L].copy()
            for _ in range(26 if level==1 else 3):e+=((np.roll(e,1,0)+np.roll(e,-1,0))/2-e)*np.array([.05,1,.05] if level==1 else [.6,.6,.6])*.8
            p[L]=e
        ed=np.zeros(len(p),bool);ed[[i for L in LP for i in L]]=True;p=np.where(ed[:,None],p,relax(p,f,(rg>0)*.8*~ed,8 if level==1 else 2))
    if level!=2:
        for k in range(3):p=outside(p,b,n,np.maximum(.004,o*.85),np.ones(len(p),bool));p=relax(p,f,.8*~ed,4) if k<2 else p
    else:p=outside(p,b,n,np.maximum(.003,o*.5),np.ones(len(p),bool))
    if extra is not None:p=extra(p,used,ns,f)
    w=W[used];B0=len(P['p']);R=[]
    # rolled-in edge, so the cloth looks thick
    P['p']=np.vstack([P['p'],p]);P['w']=np.vstack([P['w'],w]);P['src']=np.r_[P['src'],used];P['part']=np.r_[P['part'],np.full(len(p),part)];ff=(f+B0).tolist();tt=Fb[q][...,1].tolist();tv={}
    for a,t in zip(f.ravel(),Fb[q][...,1].ravel()):tv.setdefault(a,t)
    if rim:
        for L in LP:
            i0=len(P['p']);c=p[L].mean(0);r=p[L]-ns[L]*rim*.9 if level!=2 else b[used[L]]-n[used[L]]*.003;P['p']=np.vstack([P['p'],r]);P['w']=np.vstack([P['w'],w[L]]);P['src']=np.r_[P['src'],used[L]];P['part']=np.r_[P['part'],np.full(len(L),part)];m=len(L)
            for i in range(m):
                a,b_=L[i],L[(i+1)%m];ff+=[[b_+B0,a+B0,i0+i],[b_+B0,i0+i,i0+(i+1)%m]];tt+=[[tv[b_],tv[a],tv[a]],[tv[b_],tv[a],tv[b_]]]
    P['f']=np.vstack([P['f'],np.array(ff)]);P['t']=np.vstack([P['t'],np.array(tt)]);P['isl']=np.r_[P['isl'],np.where(ISL[q]==1,1,0),np.zeros(len(ff)-q.sum(),int)+(1 if part==4 else 0)]
    if collar:
        L=max(LP,key=lambda L:p[L][:,1].mean());c=p[L].mean(0);m=len(L);out=unit((p[L]-c)*np.array([1,0,1]));fz=sm(.0,.9,out[:,2])[:,None];rows=[p[L],p[L]+np.array([0,.030,0])-out*.012,p[L]+np.array([0,.033,0])-out*.007,p[L]+out*.016+np.array([0,.0,0])-fz*np.array([0,.012,0])+fz*out*.004];tq=np.r_[0,np.cumsum(np.linalg.norm(np.roll(p[L],-1,0)-p[L],axis=1))];tq/=tq[-1];P.setdefault('more',[])
        P['more'].append((np.array(rows),w[L],tq,part))
    return p,used,f
def shrink(keep,it):
    """keep, minus a border: skin under this part is never seen and is dropped"""
    F=F0['body'][...,0];k=keep.copy()
    for _ in range(it):bad=F[~k[F].all(1)].ravel();k=k.copy();k[bad]=False
    return k
def dress(name):
    V,W,J=build(name);b=V[:13380]
    if name!='kai':   # a plain rounded chest under clothes
        T=F0['body'][...,0];E=np.concatenate([T[:,[i,(i+1)%T.shape[1]]] for i in range(T.shape[1])]);E=np.concatenate([E,E[:,::-1]])
        for c in([.325,.697],[.4355,.697]):
            r_=np.linalg.norm(VUV-c,axis=1);I=np.nonzero((r_<.036)&~HEADV)[0];O=np.nonzero((r_>=.036)&(r_<.075)&~HEADV)[0]
            U=lambda q:np.linalg.norm(q[:,None]-VUV[O][None],axis=2)
            h=lambda r:r**3
            A=np.block([[h(U(VUV[O]))+np.eye(len(O))*1e-7,np.c_[np.ones(len(O)),VUV[O]]],[np.c_[np.ones(len(O)),VUV[O]].T,np.zeros((3,3))]])
            k=np.linalg.lstsq(A,np.r_[b[O],np.zeros((3,3))],rcond=None)[0];b[I]=np.c_[h(U(VUV[I])),np.ones(len(I)),VUV[I]]@k
    w=lambda *n:sum(W[:,bi[a]] for a in n);x,y,z=b.T;ax=np.abs(x);yh,yc,yn=J['hips'][1],J['chest'][1],J['neck'][1];hide=np.zeros(13380,bool)
    P=dict(p=np.zeros((0,3)),w=np.zeros((0,21)),src=np.zeros(0,int),part=np.zeros(0,int),f=np.zeros((0,3),int),t=np.zeros((0,3),int),isl=np.zeros(0,int));nohand=w('lhand','rhand','llarm','rlarm')<.4;armw=w('luarm','ruarm','llarm','rlarm','lhand','rhand')
    leg=lambda ya,yb:(y<ya)&(y>yb)&(armw<.35)
    def along(s):a,e=J[s+'sh'],J[s+'el'];u=e-a;L=np.linalg.norm(u);return((b-a)@(u/L))/L
    tl,tr=along('l'),along('r')
    if name=='kai':
        top,bot=yh+.075,J['lkn'][1]+.085;K=leg(top,bot);hem=lambda b:.010+.026*sm(yh-.03,bot,b[:,1]);layer(P,V,W,K,hem,.95,2);hide|=shrink(K,3)
    if name in('jess','marco'):
        top,bot=yh+(.095 if name=='jess' else .085),J['lan'][1]-(.0 if name=='jess' else .045);kn=J['lkn'][1]
        if name=='jess':K=leg(top,bot);layer(P,V,W,K,lambda b:.003+.002*g(b[:,1],bot+.04,.05),lambda b:.35+.5*sm(yh-.05,yh+.02,b[:,1]),2)
        else:K=leg(top,bot);layer(P,V,W,K,lambda b:.006+.007*sm(yh-.05,kn-.1,b[:,1])+.008*sm(kn-.1,bot,b[:,1]),.85,2)
        hide|=shrink(K,3)
        if name=='jess':
            K=(y>yh+.0)&(w('head','neck')<.45)&(armw<.45)&~((y>yn-.105)&(ax<.054)&(z>-.01))&~((y>yn-.05)&(ax<.050))&~((ax>.136)&(y>J['lsh'][1]-.06))&(ax<.175);layer(P,V,W,K,lambda b:.004+.008*sm(yc-.10,yh+.02,b[:,1]),lambda b:.3+.7*g(b[:,1],J['lsh'][1]-.13,.075)*(b[:,2]>0),1,rim=.006)
        else:
            K=(y>yh-.09)&(w('head')<.12)&(w('neck')<.8)&((y<yn+.0)|(ax>.066)&(y<yn+.045)|(z<-.01)&(y<yn+.03))&np.where(armw>.02,np.where(x>0,tl,tr)<.58,True)&nohand&((armw>.2)|(ax<.26));layer(P,V,W,K,lambda b:.007+.010*sm(yc,yh-.02,b[:,1])+.010*sm(.15,.58,np.where(b[:,0]>0,tl,tr))*(armw>.3),.9,1,collar=1)
        hide|=shrink(K,3)
        # shoes: made to measure around each foot
        F_=w('lfoot','ltoe','rfoot','rtoe')>.35;hide|=shrink(F_&(y<J['lan'][1]-.005),0);RN,KN=18,20
        for s_,e in(('l',1),('r',-1)):
            q=F_&(x*e>0)&(y<J['lan'][1]);an,te=J[s_+'an'],J[s_+'te'];z0,z1=z[q].min()-.008,z[q].max()+.012;ya=J['lan'][1]+.012;cx=lambda zz:np.interp(zz,[z0,z1],[an[0]-(te[0]-an[0])*.35,te[0]*1.0-e*.004]);wd=.050 if name=='marco' else .042;R=[];ww=[]
            for i in range(RN):
                t=.5-.5*np.cos(np.pi*i/(RN-1));zz=z0+t*(z1-z0);W_=wd*np.interp(t,[0,.03,.12,.35,.68,.85,.95,1],[.28,.58,.80,.84,1.02,.92,.64,.25]);hh=ya*np.interp(t,[0,.04,.16,.34,.46,.62,.82,.94,1],[.72,.92,.98,.97,.90,.74,.57,.46,.25])
                for k_ in range(KN):
                    a_=2*np.pi*k_/KN;c_,q_=np.cos(a_),np.sin(a_);R.append([cx(zz)+np.sign(c_)*abs(c_)**.6*W_*(1.04 if q_<-.05 else 1),0 if q_<-.35 else .020 if q_<-.05 else .020+(hh-.020)*max(0,q_)**.75,zz]);w1=np.zeros(21);tw=np.clip((zz-J[s_+'ba'][2]+.012)/.03,0,1);w1[bi[s_+'foot']]=1-tw;w1[bi[s_+'toe']]=tw;ww.append(w1)
            P.setdefault('more',[]).append((np.array(R).reshape(RN,KN,3),np.array(ww).reshape(RN,KN,21),None,3))
    # hair
    H=J['head'][1];T=J['top'][1]-H;ey=J['eye'];ear=np.minimum(np.linalg.norm(VUV-EAR[0],axis=1),np.linalg.norm(VUV-EAR[1],axis=1));ec=b[HEADV&(ear<.018)];ez=ec[:,2].mean();eyy=ec[:,1].mean();earm=(np.hypot((y-eyy)/.036,(z-ez)/.024)<1)&(ax>.055);front=sm(ez-.012,ez+.050,z);line=ey[1]+np.interp(z-ez,[-.030,-.012,.004,.030,.046,.075],[-.078,-.060,.004,.004,.046,.058+{'kai':.006,'jess':.010,'marco':.012}[name]])-.008*g(ax,.052,.02)*front;line=np.where((z>ez+.010)&(z<ez+.026)&(ax>.055),ey[1]-(.030 if name!='jess' else .012),line);K=HEADV&(y>line)&~earm&(w('head')>.6);thick={'kai':.027,'jess':.013,'marco':.009}[name];hn=np.random.RandomState(4)
    def volume(b):
        a=np.arctan2(b[:,0],b[:,2]-ez);u=sm(0,.05,b[:,1]-line);o=thick*(.25+.75*u)
        if name=='kai':o=o*(1+.35*np.sin(a*9+b[:,1]*60)*.5+.25*np.sin(a*17-b[:,1]*85)*.5)+.006*sm(H+T*.8,H+T,b[:,1])
        if name=='marco':o=o+.006*sm(H+T*.75,H+T,b[:,1])*sm(ez-.03,ez+.06,b[:,2])
        return o
    layer(P,V,W,K,volume,.55,4,rim=.006,level=2);hide|=shrink(K,2)
    # skin that can be seen
    Fb=F0['body'];q=~hide[Fb[...,0]].all(1)&(ISL>=0);B0=len(P['p']);P['p']=np.vstack([P['p'],b]);P['w']=np.vstack([P['w'],W]);P['src']=np.r_[P['src'],np.arange(13380)];P['part']=np.r_[P['part'],np.zeros(13380,int)];P['f']=np.vstack([P['f'],Fb[q][...,0]+B0]);P['t']=np.vstack([P['t'],Fb[q][...,1]]);P['isl']=np.r_[P['isl'],ISL[q]]
    # one uv per corner, then join corners that agree
    uv=VT[P['t']];uv=np.where(P['isl'][:,None,None]==1,head_uv(uv),uv);P['uv']=uv
    # eyes: flat picture from the front, on a free corner of the head sheet
    for n,cx,s in(('helper-l-eye',.90,1),('helper-r-eye',.90,-1)):
        F=F0[n][...,0];u=np.unique(F);c=V[u].mean(0);R=np.ptp(V[u][:,0])/2;re=-np.ones(len(V),int);re[u]=np.arange(len(u))+len(P['p']);e=V[u];cy=.93 if s>0 else .07;t=np.stack([cx+(V[:,0]-c[0])/R*.055,cy+(V[:,1]-c[1])/R*.055],1);P['p']=np.vstack([P['p'],e-np.array([0,0,.0006])]);ww=np.zeros((len(u),21));ww[:,4]=1;P['w']=np.vstack([P['w'],ww]);P['src']=np.r_[P['src'],np.full(len(u),-1)];P['part']=np.r_[P['part'],np.full(len(u),5)];P['f']=np.vstack([P['f'],re[F]]);P['isl']=np.r_[P['isl'],np.ones(len(F),int)];P['uv']=np.concatenate([P['uv'],t[F]])
    if name=='jess':   # ponytail
        yq=H+T*.72;c=np.array([0,yq,b[HEADV&(np.abs(y-yq)<.02)][:,2].min()+.022]);path=[(0,0,.012,.013),(0,.012,-.016,.019),(0,.004,-.046,.026),(0,-.030,-.066,.029),(0,-.080,-.074,.027),(0,-.135,-.070,.022),(0,-.180,-.060,.014),(0,-.205,-.054,.003)];K_=12;base=len(P['p']);pts=[];ff=[];uu=[];ww=[]
        hs=head_uv(VUV[np.argmin(np.linalg.norm(b-(c+np.array([0,.02,.0])),axis=1)+99*~HEADV)][None])[0]
        for i,(px,py,pz,r) in enumerate(path):
            for k in range(K_):a=2*np.pi*k/K_;pts.append(c+np.array([px+np.cos(a)*r,py+np.sin(a)*r*(.9 if i<3 else .35),pz+(0 if i<3 else np.sin(a)*r*.9)]));w1=np.zeros(21);f1=sm(1.5,6,i);w1[4]=1-f1*.35;w1[3]=f1*.35;ww.append(w1)
        for i in range(len(path)-1):
            for k in range(K_):a,b2=base+i*K_+k,base+i*K_+(k+1)%K_;ff+=[[a,b2,a+K_],[b2,b2+K_,a+K_]]
        tail=lambda j:(.93+.05*np.cos(2*np.pi*(j%K_)/K_),.40+.20*(j//K_)/(len(path)-1))
        P['p']=np.vstack([P['p'],pts]);P['w']=np.vstack([P['w'],ww]);P['src']=np.r_[P['src'],np.full(len(pts),-2)];P['part']=np.r_[P['part'],np.full(len(pts),6)];ff=np.array(ff);P['f']=np.vstack([P['f'],ff]);P['isl']=np.r_[P['isl'],np.ones(len(ff),int)];P['uv']=np.concatenate([P['uv'],np.array([[tail(j-base) for j in t] for t in ff])])
    for num,(R,ww,tq,part) in enumerate(P.get('more',[])):   # collar and shoes: simple grids with their own place on the sheet
        n_,m=R.shape[:2];base=len(P['p']);w3=np.broadcast_to(ww,(n_,m,21)) if ww.ndim==2 else ww;ff=[];uu=[];y0_=.66 if part==1 else .06+.27*(num%2)
        for i in range(n_-1):
            for k in range(m):
                a,b2=base+i*m+k,base+i*m+(k+1)%m;t=[(.66+.32*((i+di)/(n_-1)),y0_+.24*((k+dk)/m)) if part==3 else (.66+.32*((k+dk)/m),y0_+.10*((i+di)/(n_-1))) for di,dk in((0,0),(0,1),(1,0),(1,1))]
                A1,A2=([a,b2,a+m],[b2,b2+m,a+m]),([t[0],t[1],t[2]],[t[1],t[3],t[2]])
                for q1,q2 in zip(*A1 and (A1,A2)):ff.append(q1);uu.append(q2)
        if part==3:
            for i,fl in((0,1),(n_-1,0)):
                for k in range(1,m-1):ff.append([base+i*m,base+i*m+k+fl,base+i*m+k+1-fl]);uu.append([(.66+.32*i/(n_-1),y0_+.24*j/m) for j in(0,k+fl,k+1-fl)])
        ff=np.array(ff);pp=R.reshape(-1,3);tr=pp[ff-base];cen=pp.mean(0);vol=(np.cross(tr[:,1]-tr[:,0],tr[:,2]-tr[:,0])*(tr.mean(1)-cen)).sum()
        if part==3 and vol<0:ff=ff[:,::-1];uu=[q[::-1] for q in uu]
        P['p']=np.vstack([P['p'],pp]);P['w']=np.vstack([P['w'],w3.reshape(-1,21)]);P['src']=np.r_[P['src'],np.full(len(pp),-3)];P['part']=np.r_[P['part'],np.full(len(pp),part)];P['f']=np.vstack([P['f'],ff]);P['isl']=np.r_[P['isl'],np.zeros(len(ff),int)];P['uv']=np.concatenate([P['uv'],np.array(uu,float)])
    P.pop('more',None);P.pop('t');u,ix=np.unique(P['f'],return_inverse=True);P['p'],P['w'],P['src'],P['part'],P['f']=P['p'][u],P['w'][u],P['src'][u],P['part'][u],ix.reshape(-1,3)
    P['fpart']=P['part'][P['f'][:,0]];P['n']=normals(P['p'],P['f'],np.arange(len(P['p'])));P['J']=J;return P
# ---------- drawing ----------
VIEW={'front':(lambda p:(p[...,0],p[...,2])),'back':(lambda p:(-p[...,0],-p[...,2])),'side':(lambda p:(-p[...,2],p[...,0])),'top':(lambda p:(p[...,0],p[...,1]))}
DIR={'front':(0,0,1),'back':(0,0,-1),'side':(1,0,0),'top':(0,1,0)}
def raster(U,F,wd,ht,Z=None):
    """nearest face and its corner shares for every pixel"""
    tri=np.full((ht,wd),-1,int);zb=np.full((ht,wd),-9.,np.float32);bc=np.zeros((ht,wd,3),np.float32)
    P=U[F] if U.ndim==2 else U;lo=np.floor(P.min(1)-.5).astype(int);hi=np.ceil(P.max(1)+.5).astype(int);den=(P[:,1,0]-P[:,0,0])*(P[:,2,1]-P[:,0,1])-(P[:,2,0]-P[:,0,0])*(P[:,1,1]-P[:,0,1])
    for i in np.nonzero(np.abs(den)>1e-9)[0]:
        x0,y0=max(lo[i,0],0),max(lo[i,1],0);x1,y1=min(hi[i,0],wd),min(hi[i,1],ht)
        if x1<=x0 or y1<=y0:continue
        a,b,c=P[i];X=np.arange(x0,x1)+.5-a[0];Y=(np.arange(y0,y1)+.5-a[1])[:,None];v=(X*(c[1]-a[1])-(c[0]-a[0])*Y)/den[i];w=((b[0]-a[0])*Y-X*(b[1]-a[1]))/den[i];e=1e-4 if Z is not None else .35/max(1,np.sqrt(abs(den[i])));o=(v>=-e)&(w>=-e)&(v+w<=1+e)
        if not o.any():continue
        z=Z[F[i]]@np.array([1,0,0]) +v*(Z[F[i,1]]-Z[F[i,0]])+w*(Z[F[i,2]]-Z[F[i,0]]) if Z is not None else np.where((v>=0)&(w>=0)&(v+w<=1),1.,0.)
        s=zb[y0:y1,x0:x1];o&=z>s;s[o]=z[o] if np.ndim(z) else z;tri[y0:y1,x0:x1][o]=i;bc[y0:y1,x0:x1][o]=np.stack([1-v-w,v+0*w,w+0*v],-1)[o]
    return tri,bc,zb
def sheets(P):
    """where each view sits: name -> (picture, view, centre across, centre up, x0, y0, width, height, pixels per metre)"""
    J=P['J'];ey=J['eye'][1];s=1536/1.98;zm=(P['p'][:,2].min()+P['p'][:,2].max())/2;hp=P['p'][P['w'][:,4]>.7];hz=-(hp[:,2].min()+hp[:,2].max())/2;S=1024/.37
    return {'bf':('body','front',0,.955,0,0,800,1536,s),'bs':('body','side',-zm-.02,.955,800,0,448,1536,s),'bb':('body','back',0,.955,1248,0,800,1536,s),
            'hf':('head','front',0,ey-.012,0,0,1024,1024,S),'hs':('head','side',hz,ey-.012,1024,0,1024,1024,S),'hb':('head','back',0,ey-.012,0,1024,1024,1024,S),'ht':('head','top',0,-hz,1024,1024,1024,1024,S)}
def project(p,q):
    _,v,cx,cy,x0,y0,wd,ht,s=q;a,z=VIEW[v](p)
    up=p[...,1] if v!='top' else -p[...,2]
    return np.stack([wd/2+(a-cx)*s,ht/2-(up-(cy if v!='top' else -cy))*s],-1),z
COL={0:(150,170,205),1:(80,95,235),2:(120,95,70),3:(235,235,235),4:(45,60,85),5:(250,250,250),6:(45,60,85)}
def clay(P,name):
    Q=sheets(P);im={'body':np.full((1536,2048,3),215,np.uint8),'head':np.full((2048,2048,3),215,np.uint8)};nn=P['n'];col=np.array([COL[i] for i in range(7)],float)
    if name=='kai':col[2]=(60,50,45)
    if name=='marco':col[1]=(60,170,225);col[4]=col[6]=(30,30,35)
    if name=='jess':col[2]=(45,42,42);col[4]=col[6]=(95,150,190)
    for k,q in Q.items():
        U,z=project(P['p'],q);wd,ht=q[6],q[7];d=np.array(DIR[q[1]],float);pf=P['p'][P['f']];FR=np.nonzero(np.cross(pf[:,1]-pf[:,0],pf[:,2]-pf[:,0])@d>-1e-7)[0];tri,bc,zb=raster(U,P['f'][FR],wd,ht,z);tri=np.where(tri>=0,FR[tri],-1);o=tri>=0;f=tri[o];n=unit((nn[P['f'][f]]*bc[o][...,None]).sum(1));l=.42+.40*np.clip(n@unit(np.array([.35,.55,0])+d),0,1)+.22*np.clip(n@d,0,1);px=im[q[0]][q[5]:q[5]+ht,q[4]:q[4]+wd];c=col[P['fpart'][f]]*l[:,None]
        e=P['fpart'][f]==5
        if e.any() and q[1]=='front':
            pp=(P['p'][P['f'][f]]*bc[o][...,None]).sum(1);r=np.hypot(np.abs(pp[:,0])-abs(P['J']['eye'][0]),pp[:,1]-P['J']['eye'][1]);c[e&(r<.0062)]=(60,75,95);c[e&(r<.0026)]=(15,15,15)
        px[o]=np.clip(c,0,255)
    for k,v in im.items():cv2.imwrite(f'{ART}{name}_{k}_clay.png',v)
if __name__=='__main__' and sys.argv[1]=='shape':
    for n in sys.argv[2:] or CAST:
        P=dress(n);pickle.dump(P,open(os.environ.get('TEMP','/tmp')+f'/lead_{n}.pkl','wb'));print(n,len(P['p']),'points',len(P['f']),'faces');clay(P,n)

# ---------- painting: the pictures go onto the body ----------
def fgmask(im):
    bg=np.median(np.concatenate([im[:30].reshape(-1,3),im[-6:].reshape(-1,3)]),0);return cv2.morphologyEx((np.abs(im.astype(int)-bg).max(2)>20).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)))
def fill(c,w):
    """spread the known colours into the gaps, coarse to fine"""
    if min(w.shape)<4:return c/np.maximum(w,1e-6)[...,None]
    h=cv2.resize(c,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA);hw=cv2.resize(w,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA);g_=cv2.resize(fill(h,hw),(w.shape[1],w.shape[0]),interpolation=cv2.INTER_LINEAR);k=np.clip(w,0,1)[...,None];return np.where(w[...,None]>1e-4,c/np.maximum(w,1e-6)[...,None],0)*k+g_*(1-k)
def sheet(P,name):return np.where((P['fpart']==2)&(name!='kai'),0,np.where(np.isin(P['fpart'],[1,2,3]),2,np.where(np.isin(P['fpart'],[4,6]),3,P['isl'].clip(0,1))))
def bake(P,name,N=1024):
    Q=sheets(P);PIC={k:cv2.imread(f'{ART}{name}_{k}.png') for k in('body','head')};CL={k:cv2.imread(f'{ART}{name}_{k}_clay.png') for k in('body','head')};V={}
    for k,q in Q.items():   # what each view can see, and a small correction so the picture sits exactly on the shape
        x0,y0,wd,ht=q[4:8];pic=PIC[q[0]][y0:y0+ht,x0:x0+wd];U,z=project(P['p'],q);d=np.array(DIR[q[1]],float);pf=P['p'][P['f']];FR=np.nonzero(np.cross(pf[:,1]-pf[:,0],pf[:,2]-pf[:,0])@d>-1e-7)[0];tri,_,zb=raster(U,P['f'][FR],wd,ht,z)
        a=(tri>=0).astype(np.uint8);b=fgmask(PIC[q[0]])[y0:y0+ht,x0:x0+wd]|((tri>=0)&(P['fpart'][FR][tri]==3)).astype(np.uint8);M=np.float32([[1,0,0],[0,1,0]])
        if k!='ht':
            try:_,M=cv2.findTransformECC(cv2.GaussianBlur(a*255,(0,0),5),cv2.GaussianBlur(b*255,(0,0),5),M,cv2.MOTION_AFFINE,(3,60,1e-5),None,5)
            except cv2.error:print(name,k,'no fit')
        pic=cv2.warpAffine(pic,M,(wd,ht),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE);b=cv2.warpAffine(b,M,(wd,ht),flags=cv2.INTER_NEAREST|cv2.WARP_INVERSE_MAP);R=5 if q[0]=='body' else 9;print(name,k,'fit',round(float((a&b).sum()/(a|b).sum()),3),'shift',M[:,2].round(1).tolist())
        V[k]=(pic.astype(np.float32),cv2.erode(a&b,np.ones((R,R)),borderValue=1).astype(np.float32),np.where(tri>=0,zb,-9).astype(np.float32),cv2.dilate(np.where(tri>=0,zb,-9).astype(np.float32),np.ones((5,5))))
    out=[];neck=P['J']['neck'][1];SH=sheet(P,name)
    for sh in range(4):   # skin of the body, skin of the head, clothes, hair
        I=np.nonzero(SH==sh)[0];I=I[np.argsort(P['fpart'][I]==0,kind='stable')];uv=P['uv'][I].copy();uv[...,1]=1-uv[...,1];tri,bc,_=raster(uv*N,P['f'][I],N,N);o=tri>=0;f=I[tri[o]];F=P['f'][f];B_=bc[o][...,None];p=(P['p'][F]*B_).sum(1);n=unit((P['n'][F]*B_).sum(1));part=P['fpart'][f];C=np.zeros((len(p),3),np.float32);S=np.zeros(len(p),np.float32)
        for k,q in Q.items():
            pic,ok,_,zm=V[k];d=np.array(DIR[q[1]],float)
            for mir in((1,-1) if q[1]=='side' else (1,)):
                pp=p*np.array([mir,1,1]);nn_=n*np.array([mir,1,1]);u,z=project(pp,q);mx,my=(u[:,0]-.5).astype(np.float32)[None],(u[:,1]-.5).astype(np.float32)[None];sm_=lambda im,fl=cv2.INTER_LINEAR:cv2.remap(im,mx[:, :30000],my[:, :30000],fl,borderMode=cv2.BORDER_CONSTANT) if mx.shape[1]<=30000 else np.concatenate([cv2.remap(im,mx[:,i:i+30000],my[:,i:i+30000],fl,borderMode=cv2.BORDER_CONSTANT) for i in range(0,mx.shape[1],30000)],1)
                face=nn_@d;see=(z>sm_(zm)[0]-.012-.02*(1-np.clip(face,0,1)))*sm_(ok)[0];w=np.clip(face-.12,0,1)**(4 if q[1]!='top' else 7)*see
                if q[0]=='head':w=w*sm(neck-.01,neck+.035,p[:,1])*40
                if q[0]=='head' and q[1]=='front':w=w*(1+3*(part==0))   # the face comes from the front picture
                if q[1]=='top':w=w*(part==4)*.6
                w=np.where(np.isin(part,[3]) & (q[1]=='side'),w*2,w)
                cc=sm_(pic,cv2.INTER_CUBIC)[0];b_,g_,r_=cc.T.astype(float);top=(r_>g_+55) if name=='jess' else (r_>b_+75)&(g_>b_+45)&(g_>r_*.62)   # shirt colours only on the shirt
                if name!='kai':w=np.where((part==1)&~top|(part==2)&(top if name=='jess' else (r_>b_+75)&(r_>130)),0,w)
                C+=cc*w[:,None].astype(np.float32);S+=w.astype(np.float32)
        img=np.zeros((N,N,3),np.float32)
        lab=np.full((N,N),-1);lab[o]=part;CC=np.zeros((N,N,3),np.float32);SS=np.zeros((N,N),np.float32);k_=np.clip(S/.004,0,1);CC[o]=C/np.maximum(S,1e-6)[:,None]*k_[:,None];SS[o]=k_
        done=np.zeros((N,N),np.float32)
        for t in np.unique(part):   # gaps are filled from the same material only
            m=lab==t;r=fill(CC*m[...,None],SS*m);e=(cv2.dilate(m.astype(np.uint8),np.ones((9,9)))>0)&((lab<0)|m);img[e&((done==0)|m)]=r[e&((done==0)|m)];done[e]=1
        q0=fill(img*(done>0)[...,None],(done>0).astype(np.float32));img=np.where((done>0)[...,None],img,q0)
        if sh==1:   # eyeballs
            col=EYES[name];yy,xx=np.mgrid[0:N,0:N]+.5
            for cy in(.93,.07):
                dx,dy=(xx/N-.90)/.055,((1-yy/N)-cy)/.055-.035;r=np.hypot(dx,dy);a=np.arctan2(dy,dx);w0=np.array([172,184,196.])-np.array([40,52,30.])*np.clip(r-.45,0,1)[...,None];w0=w0*(1-.32*sm(.05,.6,dy))[...,None];ir=np.array(col,float)*(.75+.35*np.sin(a*23)[...,None]*.25+.45*g(r,.24,.10)[...,None]);ir=ir*(1-.6*sm(.38,.50,r))[...,None]*(1-.25*sm(.0,.4,dy))[...,None]
                e=w0*sm(.46,.53,r)[...,None]+ir*(1-sm(.46,.53,r))[...,None];e*=(sm(.18,.23,r)*.93+.07)[...,None];e+=np.array([215,215,215.])*(np.exp(-((dx+.14)**2+(dy-.17)**2)/.0045))[...,None];b_=r<1.12;img[b_]=e[b_]
        out.append(np.clip(img,0,255).astype(np.uint8))
    return out
EYES={'kai':(52,82,92),'jess':(112,108,78),'marco':(30,46,70)}
def cluster(p,uv,n,w,isl,part,F,cell):
    """a lighter copy for further away"""
    key=np.c_[np.floor(p/cell).astype(int),np.floor(uv*np.array([4,1])*(9 if cell<.04 else 5)).astype(int),isl,part];_,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();m=len(ix);c=np.bincount(inv,minlength=m)[:,None];cen=np.stack([np.bincount(inv,p[:,i],m) for i in range(3)],1)/c;d=((p-cen[inv])**2).sum(1);o=np.lexsort((d,inv));pick=o[np.r_[True,inv[o][1:]!=inv[o][:-1]]];f=inv[F];f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])];_,u=np.unique(np.sort(f,1),axis=0,return_index=True);f=f[u];q,r=np.unique(f,return_inverse=True);pick=pick[q];nn=np.stack([np.bincount(inv,n[:,i],m) for i in range(3)],1)[q];return p[pick],uv[pick],unit(nn),w[pick],r.reshape(-1,3)
if __name__=='__main__' and sys.argv[1]=='paint':   # one at a time: python leads.py paint kai
    for n in sys.argv[2:]:
        P=pickle.load(open(os.environ.get('TEMP','/tmp')+f'/lead_{n}.pkl','rb'))
        for im,e in zip(bake(P,n),('','_h','_c','_t')):cv2.imwrite(A+f'p_{n}{e}.webp',im,[cv2.IMWRITE_WEBP_QUALITY,90])
if __name__=='__main__' and sys.argv[1]=='pack':   # after all three are painted
    js=json.load(open(D));raw=open(A+'people.bin','rb').read();base=[c for c in js['c'] if c['n'] not in CAST];buf=bytearray(raw[:max(o[7]+o[1]*2 for c in base for o in c['l'])]);new=[]
    def put(a):
        while len(buf)%4:buf.append(0)
        o=len(buf);buf.extend(a.tobytes());return o
    for n in CAST:
        P=pickle.load(open(os.environ.get('TEMP','/tmp')+f'/lead_{n}.pkl','rb'));c=P['f'].ravel();uv=P['uv'].reshape(-1,2).copy();uv[:,1]=1-uv[:,1];s=np.repeat(sheet(P,n),3);uv[:,0]=(np.clip(uv[:,0],.002,.998)+s)/4;_,ix,inv=np.unique(np.c_[c,np.round(uv*16384).astype(int)],axis=0,return_index=True,return_inverse=True);v=c[ix];p,nn,w,t,part=P['p'][v],P['n'][v],P['w'][v],uv[ix],P['part'][v];F=inv.reshape(-1,3);L=[]
        for q in((p,t,nn,w,F),cluster(p,t,nn,w,s[ix],part,F,.022),cluster(p,t,nn,w,s[ix],part,F,.05)):
            p_,t_,n_,w_,f_=q;k=np.argsort(-w_,1)[:,:4];ww=np.take_along_axis(w_,k,1);ww=np.round(ww/ww.sum(1,keepdims=True)*255).astype(int);ww[:,0]+=255-ww.sum(1)
            L.append([len(p_),f_.size,put(np.clip(p_*1e4,-32767,32767).round().astype('<i2')),put(np.clip(n_*127,-127,127).round().astype('i1')),put((np.clip(t_,0,1)*65535).round().astype('<u2')),put(k.astype('u1')),put(ww.astype('u1')),put(f_.ravel().astype('<u2'))])
        J={a:[round(float(x),4) for x in b] for a,b in P['J'].items() if a!='eye'};new.append(dict(n=n,j=J,l=L,r=[0,0]));print(n,[(l[0],l[1]//3) for l in L])
    js['c']=base+new;js['t']=[c['n'] for c in base]+[x for n in CAST for x in(n,n+'_h',n+'_c',n+'_t')];open(A+'people.bin','wb').write(buf);json.dump(js,open(D,'w'),separators=(',',':'));print(len(buf)//1024,'KB bodies')
