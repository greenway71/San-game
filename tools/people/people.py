"""Step 2: fit a body and skeleton to each person picture. Needs: pip install numpy scipy opencv-python meshoptimizer"""
import numpy as np,cv2,json,glob,base64,sys
from scipy.ndimage import gaussian_filter1d
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
D='../../art/'
CH=[('teal', 'person_teal', 'm'), ('active', 'person_active', 'f'), ('surfer', 'person_surfer', 'm'), ('linen', 'person_linen', 'f'), ('hat', 'person_hat', 'M'), ('yellow', 'person_yellow', 'f'), ('polo', 'person_polo', 'm'), ('coral', 'person_coral', 'F'), ('cap', 'person_cap', 'm'), ('guard', 'person_guard', 'f')]
TRI=(4200,1300,380)
V0=[];F=[];grp='';
for l in open('source/base.obj'):
    if l.startswith('v '):V0.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '):grp=l.split()[1]
    elif l.startswith('f ') and grp=='body':
        q=[int(x.split('/')[0])-1 for x in l.split()[1:]]
        F+= [[q[0],q[1],q[2]]]+([[q[0],q[2],q[3]]] if len(q)==4 else [])
V0=np.array(V0);F=np.array(F)
T='source/'
def tgt(V,n,w=1):
    for l in open(T+n+'.target'):
        if l[0]=='#' or not l.strip():continue
        p=l.split();V[int(p[0])]+=w*np.array([float(x) for x in p[1:4]])
def body(kind):
    V=V0.copy()
    if kind in'mM':
        tgt(V,'caucasian-male-young');tgt(V,'universal-male-young-averagemuscle-'+('maxweight' if kind=='M' else 'averageweight'),.6 if kind=='M' else 1)
        if kind=='M':tgt(V,'universal-male-young-averagemuscle-averageweight',.4)
    else:
        tgt(V,'caucasian-female-young');tgt(V,'universal-female-young-averagemuscle-averageweight',.7 if kind=='F' else 1)
        if kind=='F':tgt(V,'universal-female-young-averagemuscle-maxweight',.3)
    return V
sk=json.load(open('source/default.mhskel'));W=json.load(open('source/default_weights.mhw'))['weights']
B=['hips','spine','chest','neck','head','lclav','luarm','llarm','lhand','rclav','ruarm','rlarm','rhand','lthigh','lshin','lfoot','ltoe','rthigh','rshin','rfoot','rtoe'];bi={b:i for i,b in enumerate(B)}
def mapb(n):
    s=None
    if n.endswith('.L'):s='l'
    if n.endswith('.R'):s='r'
    m=n.split('.')[0]
    if m in('root','pelvis'):return'hips'
    if m in('spine05','spine04'):return'spine'
    if m.startswith('spine') or m=='breast':return'chest'
    if m.startswith('neck'):return'neck'
    if m in('clavicle','shoulder01'):return s+'clav'
    if m.startswith('upperarm'):return s+'uarm'
    if m.startswith('lowerarm'):return s+'larm'
    if m.startswith(('wrist','metacarpal','finger')):return s+'hand'
    if m.startswith('upperleg'):return s+'thigh'
    if m.startswith('lowerleg'):return s+'shin'
    if m=='foot':return s+'foot'
    if m.startswith('toe'):return s+'toe'
    return'head'
SW=np.zeros((len(V0),len(B)))
for n,l in W.items():
    b=bi[mapb(n)]
    for i,w in l:SW[i,b]+=w
SW/=np.maximum(SW.sum(1,keepdims=True),1e-6)
def J(V,k):return V[sk['joints'][k]].mean(0)
def joints(V):
    h=lambda b:J(V,sk['bones'][b]['head']);t=lambda b:J(V,sk['bones'][b]['tail'])
    r=dict(hips=h('spine05'),spine=h('spine04'),chest=h('spine02'),neck=h('neck01'),head=h('head'),top=np.array([0,V[:13380,1].max(),0]))
    for s,S in(('l','.L'),('r','.R')):
        r.update({s+'clav':h('clavicle'+S),s+'sh':h('upperarm01'+S),s+'el':h('lowerarm01'+S),s+'wr':h('wrist'+S),s+'tip':t('finger3-3'+S),s+'hip':h('upperleg01'+S),s+'kn':h('lowerleg01'+S),s+'an':h('foot'+S),s+'ba':h('toe2-1'+S),s+'te':t('toe2-3'+S)})
    return r
SEG={'hips':('hips','spine'),'spine':('spine','chest'),'chest':('chest','neck'),'neck':('neck','head'),'head':('head','top')}
for s in'lr':SEG.update({s+'clav':(s+'clav',s+'sh'),s+'uarm':(s+'sh',s+'el'),s+'larm':(s+'el',s+'wr'),s+'hand':(s+'wr',s+'tip'),s+'thigh':(s+'hip',s+'kn'),s+'shin':(s+'kn',s+'an'),s+'foot':(s+'an',s+'ba'),s+'toe':(s+'ba',s+'te')})
def runs(row):
    d=np.diff(np.r_[0,row.astype(np.int8),0]);return list(zip(np.nonzero(d==1)[0],np.nonzero(d==-1)[0]))
def analyse(fg):
    """silhouette -> rows of [torso, left leg, right leg] intervals and arm outlines; fg is one 512x1024 half"""
    ys=np.nonzero(fg.any(1))[0];top,bot=ys[0],ys[-1];H=bot-top;hd=runs(fg[top+int(.06*H)])[0];cx=(hd[0]+hd[1])/2
    tr=[max(runs(fg[y]),key=lambda r:(r[0]<=cx<=r[1])*1000+r[1]-r[0]) for y in range(top+int(.3*H),top+int(.45*H))];cx=np.mean([(a+b)/2 for a,b in tr])
    cr=next(y for y in range(top+int(.42*H),bot) if not fg[y,int(cx)-1:int(cx)+2].any())
    arm=next(y for y in range(top+int(.18*H),bot) if len([r for r in runs(fg[y]) if r[1]-r[0]>6])>=3)
    core=np.full((1024,2),np.nan);legs=[np.full((1024,2),np.nan) for _ in range(2)]
    neckw=min(range(top+int(.10*H),top+int(.19*H)),key=lambda y:sum(b-a for a,b in runs(fg[y])[:1]))
    for y in range(top,bot+1):
        R=[r for r in runs(fg[y]) if r[1]-r[0]>2]
        if y<cr:
            c=[r for r in R if r[0]<=cx<=r[1]]
            if c and (y<=neckw+int(.012*H) or y>=arm+2):core[y]=c[0]
        else:
            # viewer's right = person's left
            L=[r for r in R if r[0]>cx and r[0]<cx+.2*H and r[0]-cx<.17*H];Q=[r for r in R if r[1]<cx and cx-r[1]<.17*H]
            hy=top+.60*H
            if L:legs[0][y]=[min(r[0] for r in L if r[0]<cx+.15*H) if y>hy else L[0][0],max(r[1] for r in L) if y>hy else L[0][1]]
            if Q:legs[1][y]=[min(r[0] for r in Q) if y>hy else Q[-1][0],max(r[1] for r in Q) if y>hy else Q[-1][1]]
    arms=np.zeros((2,)+fg.shape,bool)
    for y in range(arm,min(cr+60,bot)):
        R=[r for r in runs(fg[y]) if r[1]-r[0]>1];c=[r for r in R if r[0]<=cx<=r[1]] if y<cr else None
        lo,hi=(c[0] if c else (legs[1][y][0],legs[0][y][1]))
        for a,b in R:
            if b-a>.1*H and y>top+.4*H:continue
            if a>=hi:arms[0][y,a:b]=1
            if b<=lo:arms[1][y,a:b]=1
    return dict(top=top,bot=bot,H=H,cx=cx,cr=cr,arm=arm,neck=neckw,core=core,legs=legs,arms=arms)
def fill(a):
    y=np.arange(len(a));o=a.copy()
    for k in(0,1):
        g=~np.isnan(a[:,k]);o[:,k]=np.interp(y,y[g],a[g,k])
    return o
lerp_=lambda a,b,t:a+(b-a)*t
def swa(dst,Fw,pos,att,aw,target):
    import ctypes as C
    from meshoptimizer.simplifier import lib
    f=lib.meshopt_simplifyWithAttributes;P=C.c_void_p;Z=C.c_size_t;f.argtypes=[P,P,Z,P,Z,Z,P,Z,P,Z,P,Z,C.c_float,C.c_uint,P];f.restype=Z
    ix=Fw.astype(np.uint32).ravel().copy();err=C.c_float(0)
    return f(dst.ctypes.data,ix.ctypes.data,ix.size,pos.ctypes.data,len(pos),12,att.ctypes.data,att.shape[1]*4,aw.ctypes.data,len(aw),None,target,1.0,8,C.byref(err))
FACE={'teal':(81,104,116,146),'active':(82,104,119,143),'surfer':(82,103,117,146),'linen':(80,102,116,142),'hat':(90,114,130,160),'yellow':(86,109,125,147),'polo':(85,108,121,156),'coral':(86,109,125,151),'cap':(91,111,128,155),'guard':(84,106,121,147)}
LOOSE={'active':.12,'surfer':.18,'yellow':.45,'guard':.5}
from scipy.sparse import coo_matrix
def close_holes(F):
    e={}
    for t in F:
        for a,b in((t[0],t[1]),(t[1],t[2]),(t[2],t[0])):e[(a,b)]=1
    nx={b:a for a,b in e if (b,a) not in e};out=[];n=0
    while nx:
        s=next(iter(nx));L=[s];c=nx.pop(s)
        while c!=s and c in nx:L.append(c);c=nx.pop(c)
        n+=1
        # zig-zag fill keeps the triangles small
        i,k=0,len(L)-1;f=True
        while k-i>1:
            if f:out.append([L[i],L[i+1],L[k]]);i+=1
            else:out.append([L[i],L[k-1],L[k]]);k-=1
            f=not f
    print('closed',n,'holes');return np.vstack([F,out]) if out else F
F=close_holes(F)
_e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);_e=_e[(_e<13380).all(1)];_e=np.vstack([_e,_e[:,::-1]]);ADJ=coo_matrix((np.ones(len(_e)),(_e[:,0],_e[:,1])),shape=(13380,13380)).tocsr();ADJ.data[:]=1;DEG=np.maximum(np.asarray(ADJ.sum(1)).ravel(),1)
def run(name,fid,kind):
    im=cv2.imread(D+fid+'.jpg');f=im.astype(np.float32);m=np.minimum(f[...,0],f[...,2])-f[...,1];fgA=(m<95).astype(np.uint8)
    fgA=cv2.morphologyEx(fgA,cv2.MORPH_OPEN,np.ones((3,3)));k,lab,st,_=cv2.connectedComponentsWithStats(fgA);keep=np.zeros_like(fgA)
    for i in range(1,k):
        if st[i][4]>20000:keep[lab==i]=1
    # split at the gap between the two views
    col=keep.sum(0);mid=460+int(np.argmin(col[460:565]));fr=np.zeros((1024,600),np.uint8);bk=fr.copy();fr[:,:mid]=keep[:,:mid];bk[:,:1024-mid]=keep[:,mid:]
    A=analyse(fr>0);Bk=analyse(bk>0)
    V=body(kind);j=joints(V);top,bot,H,cx=A['top'],A['bot'],A['H'],A['cx'];s=H/(V[:13380,1].max()-V[:13380,1].min())
    P={};yy=lambda f:top+f*H
    P['lhip'],P['rhip']=None,None
    leg=[fill(l) for l in A['legs']];lc=lambda k,y:(leg[k][int(y)].mean())
    an=yy(.945);hipy=A['cr']-.035*H;kn=hipy+.515*(an-hipy)
    arms={}
    for k,sd in((0,'l'),(1,'r')):
        a=A['arms'][k];ys=np.nonzero(a.any(1))[0];ty=ys[-1];xs=np.nonzero(a[ty])[0].mean()
        rowc=lambda y:np.nonzero(a[int(y)])[0].mean();shx=(1 if k==0 else -1)
        sh=np.array([cx+shx*(abs(fill(A['core'])[A['arm']+6][1-k]-cx)*.80),yy(.195)])
        tip=np.array([xs,ty]);L=np.linalg.norm(tip-sh);
        e=sh+(tip-sh)*.445;w=sh+(tip-sh)*.775
        e[0]=rowc(e[1]) if a[int(e[1])].any() else e[0];w[0]=rowc(w[1])
        P[sd+'sh'],P[sd+'el'],P[sd+'wr'],P[sd+'tip']=sh,e,w,tip
        P[sd+'clav']=np.array([cx+shx*.02*H,yy(.185)])
        hx=cx+shx*.052*H;P[sd+'hip']=np.array([hx,hipy]);P[sd+'kn']=np.array([lc(k,kn),kn]);P[sd+'an']=np.array([lc(k,yy(.90)),an]);
        P[sd+'ba']=np.array([lc(k,yy(.985)),yy(.985)]);P[sd+'te']=np.array([lc(k,yy(.99)),yy(.995)])
    P['hips']=np.array([cx,hipy-.01*H]);P['neck']=np.array([cx,yy(.168)]);P['head']=np.array([cx,yy(.125)]);P['top']=np.array([cx,top]);
    P['spine']=P['hips']*.72+P['neck']*.28;P['chest']=P['hips']*.42+P['neck']*.58
    zoff=j['hips'][2];tj={k:np.array([p[0]-cx,bot-p[1],(j[k][2]-zoff)*s]) for k,p in P.items()}
    tj['top'][2]=tj['head'][2]
    # deform the body onto the photo pose
    Bv=V[:13380];O=np.zeros_like(Bv);SWb=SW[:13380]
    for b,(h,t) in SEG.items():
        i=bi[b];d0=j[t]-j[h];d1=tj[t]-tj[h];l0,l1=np.linalg.norm(d0),np.linalg.norm(d1)
        if b.endswith(('foot','toe')):
            R=np.eye(3);X=(Bv-j[h])*s@R.T+tj[h]
        else:
            u0,u1=d0/l0,d1/l1;v=np.cross(u0,u1);c=u0@u1;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);R=np.eye(3)+K+K@K/(1+c)
            r=Bv-j[h];al=(r@u0)[:,None];pe=r-al*u0;X=(pe*s+al*u0*(l1/l0))@R.T+tj[h]
        O+=SWb[:,[i]]*X
    # line the face up with the photo, then soften anatomy that clothes would hide
    hw_=SWb[:,bi['head']];near=lambda jn:int(np.argmin(np.linalg.norm(Bv-J(V,sk['bones'][jn]['head']),axis=1)+(hw_<.5)*99))
    ey=O[near('eye.L'),1];hd=np.nonzero(hw_>.9)[0];mid_=hd[np.abs(O[hd,0])<6];front=mid_[O[mid_,1]<ey-4];nt=front[np.argmax(O[front,2])];ny=O[nt,1];mo_=O[near('oris05'),1];lowr=mid_[O[mid_,1]<mo_-5];ch=O[lowr,2];chy=np.min(O[lowr[ch>ch.max()-14],1]);Ty=O[:,1].max()
    fe,fn_,fm,fc=[bot-q for q in FACE[name]];ly=[chy-60,chy,mo_,ny,ey,Ty];ty_=[chy-60+(fc-chy)*.2,fc,fm,fn_,fe,bot-top]
    print(name,'chin/mouth/nose/eye/top mesh',[int(q) for q in ly[1:]],'photo',[int(q) for q in ty_[1:]])
    O[:,1]+=hw_*(np.interp(O[:,1],ly,ty_)-O[:,1])
    lo_=LOOSE.get(name,.62);nk=SWb[:,bi['neck']]+hw_;tors=SWb[:,[bi[b] for b in('hips','spine','chest')]].sum(1)+.6*(SWb[:,bi['lclav']]+SWb[:,bi['rclav']]);thg=SWb[:,bi['lthigh']]+SWb[:,bi['rthigh']]
    lam=np.clip(tors+thg*.8,0,1)*lo_*(1-np.clip(nk,0,1));lam=lam+hw_*.35;shod=False;shoes=name not in('surfer','guard','hat','linen');ftw=SWb[:,[bi[b] for b in('lfoot','ltoe','rfoot','rtoe')]].sum(1);lam=lam+ftw*(.62 if shod else .1)
    for it in range(34):
        A_=ADJ@O/DEG[:,None];l_=lam if it<9 else lam*(hw_<.3);O=O+l_[:,None]*(A_-O)
    ch_=np.clip(SWb[:,bi['chest']]*1.3,0,1)*(1-np.clip(nk*1.5,0,1))*(.25 if name=='surfer' else .4 if name=='active' else .7)
    for it in range(45):O=O+ch_[:,None]*(ADJ@O/DEG[:,None]-O)
    if shod:
        ya=tj['lan'][1];q=(ftw>.3)&(O[:,1]<ya);m0=O[q,1].min();O[q,1]=(O[q,1]-m0)/(ya-m0)*ya
    # squeeze each part to the outline, keeping its place between the two edges for the back view
    part=np.stack([SWb[:,[bi[b] for b in g]].sum(1) for g in(['hips','spine','chest','neck','head','lclav','rclav'],['luarm','llarm','lhand'],['ruarm','rlarm','rhand'],['lthigh','lshin','lfoot','ltoe'],['rthigh','rshin','rfoot','rtoe'])],1)
    U=np.zeros((13380,2));Ub=np.zeros((13380,2));N=np.zeros_like(O);sy=bot-O[:,1]
    # the crotch line decides torso or leg
    leggy=np.clip((sy-(A['cr']-.02*H))/(.03*H),0,1);tl=part[:,0]+part[:,3]+part[:,4];sidel=(O[:,0]>0)
    pc=np.zeros((13380,5));pc[:,1:3]=part[:,1:3];pc[:,0]=tl*(1-leggy);pc[:,3]=tl*leggy*sidel;pc[:,4]=tl*leggy*~sidel
    def fit(mask,ax,off,iv,ivb,foot=False):
        """ax: coordinate along part (pixels), off: sideways pixel position; iv(row)->edges"""
        idx=np.nonzero(mask>.02)[0];strong=np.nonzero(mask>.55)[0];r=np.clip(ax[strong],0,1023).astype(int);lo=np.full(1024,np.nan);hi=lo.copy()
        for y in range(1024):
            q=strong[np.abs(r-y)<=4]
            if len(q)>3:lo[y],hi[y]=off[q].min(),off[q].max()
        g=~np.isnan(lo);yv=np.arange(1024);lo=gaussian_filter1d(np.interp(yv,yv[g],lo[g]),3);hi=gaussian_filter1d(np.interp(yv,yv[g],hi[g]),3)
        if foot:
            yf_=int(bot-.030*H);lo[yf_:]=lo[yf_:int(bot)-2].min();hi[yf_:]=hi[yf_:int(bot)-2].max();iv=iv.copy();ivb=ivb.copy()
            for z_ in(iv,ivb):z_[yf_:]=[z_[yf_:int(bot)-6,0].min(),z_[yf_:int(bot)-6,1].max()]
        y=np.clip(ax[idx],0,1023).astype(int);t=np.clip((off[idx]-lo[y])/np.maximum(hi[y]-lo[y],1),-.03,1.03);a=iv[y];b=ivb[y];nx=a[:,0]+t*(a[:,1]-a[:,0]);sc=np.clip((a[:,1]-a[:,0])/np.maximum(hi[y]-lo[y],1),.55,2.4)
        t2=np.clip(t,.035,.965);return idx,nx,sc,a[:,0]+t2*(a[:,1]-a[:,0]),b[:,0]+(1-t2)*(b[:,1]-b[:,0])
    sm=lambda a:np.stack([gaussian_filter1d(fill(a)[:,k],2.0) for k in(0,1)],1)
    core,coreb=sm(A['core']),sm(Bk['core']);by=lambda yb:yb
    # rows of the back photo may sit a little higher or lower
    def rowmap(a,b):
        ya=np.array([A['top'],A['neck'],A['arm'],A['cr'],A['bot']]);yb=np.array([Bk['top'],Bk['neck'],Bk['arm'],Bk['cr'],Bk['bot']]);return np.interp(np.arange(1024),ya,yb)
    rm=rowmap(A,Bk);rmi=np.clip(rm,0,1023).astype(int)
    nx=np.zeros((13380,3));acc=np.zeros(13380);px=O[:,0]+cx;hw=np.zeros(13380)
    zc=np.zeros(13380)
    ww0=pc[:,0]
    for w,iv,ivb in((ww0,core,coreb[rmi]),(pc[:,3],sm(A['legs'][0]),sm(Bk['legs'][1])[rmi]),(pc[:,4],sm(A['legs'][1]),sm(Bk['legs'][0])[rmi])):
        idx,x,sc,uf,ub=fit(w,sy,px,iv,ivb,w is not ww0);wi=w[idx]
        nx[idx,0]+=wi*(x-cx);nx[idx,1]+=wi*O[idx,1];nx[idx,2]+=wi*O[idx,2]*np.where(sc>1,sc**(.2 if w is ww0 else .6),sc**.5);U[idx]+=wi[:,None]*np.stack([uf,sy[idx]],1);Ub[idx]+=wi[:,None]*np.stack([ub,rm[np.clip(sy[idx],0,1023).astype(int)]],1);acc[idx]+=wi
    for k,sd in((0,'l'),(1,'r')):
        a0,a1=P[sd+'sh'],P[sd+'tip'];u=(a1-a0)/np.linalg.norm(a1-a0);n=np.array([-u[1],u[0]])*(1 if k==0 else 1);LL=np.linalg.norm(a1-a0)
        def edges(an,P0,u,n,L):
            e=np.full((1024,2),np.nan)
            for t in range(0,1000):
                q=P0+u*(t-120+0);s_=np.arange(-70,71);X=(q[0]+n[0]*s_).round().astype(int);Y=(q[1]+n[1]*s_).round().astype(int);ok=(X>=0)&(X<600)&(Y>=0)&(Y<1024);v=np.zeros(141,bool);v[ok]=an['arms'][0 if P0[0]>an['cx'] else 1][Y[ok],X[ok]]
                if v.sum()>3:e[t]=[s_[v][0],s_[v][-1]+1]
            g=np.nonzero(~np.isnan(e[:,0]))[0];e[:g[0]+14]=np.nan;return e
        ef=edges(A,a0,u,n,LL)
        # matching arm on the back photo: mirrored side
        kb=1-k;ab=Bk['arms'][kb];yb=np.nonzero(ab.any(1))[0][-1];tb=np.array([np.nonzero(ab[yb])[0].mean(),yb]);b0=np.array([Bk['cx']-(a0[0]-A['cx']),rm[int(a0[1])]]);ubv=(tb-b0)/np.linalg.norm(tb-b0);nb=np.array([-ubv[1],ubv[0]])*(1 if k==0 else -1);eb=edges(Bk,b0,ubv,nb,LL)
        ef,eb=fill(ef),fill(eb);sL=np.linalg.norm(tb-b0)/LL
        pxy=np.stack([px,sy],1)-a0;al=pxy@u+120;of=pxy@n
        idx,x,sc,uf,ub=fit(pc[:,1+k],al,of,np.stack([gaussian_filter1d(ef[:,q],2) for q in(0,1)],1),np.stack([gaussian_filter1d(eb[:,q],2) for q in(0,1)],1));wi=pc[idx,1+k]
        base=a0+u*(al[idx,None]-120);
        wr_=np.clip((al[idx]-(120+LL*.775))/(LL*.05),0,1);x=x*(1-.13*wr_);kn_=120+LL*.865;R_=LL*.12/1.15;th=np.clip((al[idx]-kn_)/R_,0,1.5);sf=np.where(th>0,1.,0.)   # relaxed, slightly curled fingers
        al2=al[idx]-np.maximum(0,al[idx]-(120+LL*.775))*.08;al2=al2*(1-sf)+sf*(kn_+R_*np.sin(th));x=x+sf*R_*(1-np.cos(th))-sf*x*(np.cos(th)<2)*0;pos=a0+u*(al2[:,None]-120)+n*x[:,None];nx[idx,0]+=wi*(pos[:,0]-cx);nx[idx,1]+=wi*(bot-pos[:,1]);zm=tj[sd+'el'][2];nx[idx,2]+=wi*(zm+(O[idx,2]-zm)*np.where(sc>1,sc**.7,sc**.5))
        pf=base+n*uf[:,None];bb=b0+ubv*((al[idx,None]-120)*sL)+nb*(ub[:,None]);U[idx]+=wi[:,None]*pf;Ub[idx]+=wi[:,None]*bb;acc[idx]+=wi
    nx/=np.maximum(acc,1e-3)[:,None];U/=np.maximum(acc,1e-3)[:,None];Ub/=np.maximum(acc,1e-3)[:,None]
    if shod:                                                             # shoe hull: a rounded shoe instead of bare toes
        for b1,b2,ks in(('lfoot','ltoe',0),('rfoot','rtoe',1)):
            fw=SWb[:,bi[b1]]+SWb[:,bi[b2]];q=np.nonzero(fw>.35)[0];f=np.clip((fw[q]-.35)/.4,0,1);X=O[q].copy();low=X[:,1]<ya*.8;xc=np.median(X[low,0]);zz=X[low,2];z0,z1=np.percentile(zz,1),np.percentile(zz,99);L_=z1-z0;z1=z0+L_*.94;fx=leg[ks][int(bot-.02*H)];wd=(fx[1]-fx[0])/2*.96;cxf=(fx[0]+fx[1])/2-cx;xx=X[low,0]-xc;hw0=np.percentile(np.abs(xx),97);X[:,0]=(X[:,0]-xc)*(wd/hw0)
            zc=z0+L_*.62;fr=X[:,2]>zc;rx,rz=wd,z1-zc;e=np.hypot(X[:,0]/rx,(X[:,2]-zc)/rz)+1e-6;k_=np.where(fr&(e>.55),1/e,1);k_=np.where(fr,k_,1);X[:,0]*=k_;X[:,2]=np.where(fr,zc+(X[:,2]-zc)*k_,X[:,2]);bk_=~fr;lim=wd*np.clip(.80+.20*np.sin(np.clip((X[:,2]-z0)/(zc-z0),0,1)*np.pi/2),.6,1);X[:,0]=np.where(bk_,np.clip(X[:,0],-lim,lim),X[:,0])
            t_=np.clip((X[:,2]-z0)/(z1-z0),0,1);tp=ya*np.interp(t_,[0,.35,.62,.85,1],[1.15,1.15,.80,.58,.34]);up_=X[:,1]>tp*.45;X[:,1]=np.where((t_>.5)&up_,tp,np.where((t_>.5),np.minimum(X[:,1],tp*.45)*.35,X[:,1]))
            X[:,0]+=cxf;nx[q]=nx[q]*(1-f)[:,None]+X*f[:,None]
        fz=np.clip((ftw-.25)*2,0,1)
        hz=np.clip((SWb[:,bi['lhand']]+SWb[:,bi['rhand']]-.4)*2.5,0,1)
        for it in range(6):nx+=(hz*.42)[:,None]*(ADJ@nx/DEG[:,None]-nx)
        for it in range(26):nx+=(fz*.5)[:,None]*(ADJ@nx/DEG[:,None]-nx)
        q=(ftw>.5)&(nx[:,1]<ya*.3);nx[q,1]=np.maximum(0,nx[q,1]-np.percentile(nx[q,1],10))
    hz=np.clip((SWb[:,bi['lhand']]+SWb[:,bi['rhand']]-.4)*2.5,0,1)
    for it in range(5):nx+=(hz*.40)[:,None]*(ADJ@nx/DEG[:,None]-nx)
    U[:,1]=np.clip(U[:,1],top+3,bot-7);Ub[:,1]=np.clip(Ub[:,1],Bk['top']+3,Bk['bot']-7);FX=F;SWx=SW
    if shoes:                                                            # made-to-measure shoes replace the bare feet
        FX=F[~(ftw[F]>.62).all(1)];av,aU,aB,aw_,af=[],[],[],[],[];n0=13380
        for b1,b2,ks,sd in(('lfoot','ltoe',0,'l'),('rfoot','rtoe',1,'r')):
            q=(SWb[:,bi[b1]]+SWb[:,bi[b2]]>.6)&(O[:,1]<tj['lan'][1]);z0,z1=O[q,2].min()-3,O[q,2].max()+2;ya=tj[sd+'an'][1];fx=leg[ks][int(bot-.02*H)];fb=fill(Bk['legs'][1-ks])[int(Bk['bot']-.02*H)];wd=(fx[1]-fx[0])/2*.93;xc=(fx[0]+fx[1])/2-cx;xa=np.median(nx[q&(O[:,1]>ya*.75),0]);zb=tj[sd+'ba'][2]
            RN,K=13,14;base=n0+len(av)
            for i in range(RN):
                t=.5-.5*np.cos(np.pi*(i/(RN-1)));z=z0+t*(z1-z0);w=wd*np.interp(t,[0,.04,.15,.35,.68,.85,.95,1],[.30,.58,.80,.82,1,.88,.58,.22]);h_=ya*np.interp(t,[0,.05,.18,.36,.5,.7,.88,.97,1],[.75,1.22,1.34,1.22,.95,.68,.52,.40,.20]);lift=ya*np.interp(t,[0,.06,.75,1],[.10,0,0,.12]);xm=lerp_(xa,xc,min(1,t*1.8))
                for k_ in range(K):
                    a_=2*np.pi*k_/K;c_,s_=np.cos(a_),np.sin(a_);px_=np.sign(c_)*abs(c_)**.62*w;py_=(lift if s_<-.2 else lift+(h_-lift)*max(0,(s_+.2)/1.2)**.72)
                    av.append([xm+px_,py_,z]);vv=np.clip(py_/ya*.42+(1-t)*.30,0,.9)*.062*H;aU.append([(fx[0]+fx[1])/2+px_/wd*(fx[1]-fx[0])*.40,bot-7-vv]);vb=np.clip(py_/ya*.62,0,.9)*.062*H;aB.append([(fb[0]+fb[1])/2-px_/wd*(fb[1]-fb[0])*.36,Bk['bot']-7-vb]);r=np.zeros(len(B));tw=np.clip((z-zb+6)/12,0,1);r[bi[b1]]=1-tw;r[bi[b2]]=tw;aw_.append(r)
            for i in range(RN-1):
                for k_ in range(K):a_,b_=base+i*K+k_,base+i*K+(k_+1)%K;af+=[[a_,b_,a_+K],[b_,b_+K,a_+K]]
            for i,fl in((0,0),(RN-1,1)):
                for k_ in range(1,K-1):af.append([base+i*K,base+i*K+k_+fl,base+i*K+k_+1-fl])
        av=np.array(av);af=np.array(af);tr=av[af-n0];vol=np.sum(np.cross(tr[:,0],tr[:,1])*tr[:,2]);af=af[:,::-1] if vol<0 else af
        nx=np.vstack([nx,av]);U=np.vstack([U,aU]);Ub=np.vstack([Ub,aB]);SWx=np.vstack([SWb,np.array(aw_)]);FX=np.vstack([FX,af])

    # texture: bleed colours outward so nothing pink shows
    S=1024;atlas=np.zeros((1024,1024,3),np.float32);src=im.astype(np.float32);k2=cv2.erode(keep,np.ones((5,5)));
    sp=np.clip(np.minimum(src[...,0],src[...,2])-src[...,1],0,None)*(cv2.dilate(1-keep,np.ones((9,9)))>0);src[...,0]-=sp*.8;src[...,2]-=sp*.8
    tx=src*k2[...,None]
    dist,labl=cv2.distanceTransformWithLabels((1-k2).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);lut=np.zeros((labl.max()+1,3),np.float32);lut[labl[k2>0]]=src[k2>0];tx=lut[labl]
    blur=cv2.GaussianBlur(tx,(0,0),2);far=np.clip(dist/6,0,1)[...,None];tx=tx*(1-far)+blur*far
    cv2.imwrite('out_%s.webp'%name,np.clip(tx,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86])
    # back photo coordinates live in the right part of the sheet
    Ub[:,0]+=mid
    h={'m':1.79,'M':1.75,'f':1.68,'F':1.64}[kind]*(1);k=h/H;out=dict(name=name,lods=[]);pts=nx.copy()
    used=np.unique(FX);re=-np.ones(len(V0),int);re[used]=np.arange(len(used));Pv=pts[used];Fv=re[FX]
    jt={a:(b*k).round(4).tolist() for a,b in tj.items()};out['j']=jt
    import meshoptimizer as mo
    # weld the front and back picture seams into the shape itself: cost of moving uv and bone weights is counted
    un,inv=np.unique(Pv.round(3),axis=0,return_inverse=True);inv=inv.ravel();fst=np.zeros(len(un),int);fst[inv]=np.arange(len(Pv));Pw=Pv[fst];Fw=inv[Fv];Fw=Fw[(Fw[:,0]!=Fw[:,1])&(Fw[:,1]!=Fw[:,2])&(Fw[:,0]!=Fw[:,2])];uw=used[fst]
    att=np.ascontiguousarray(np.concatenate([U[uw]/1024,SWx[uw]],1).astype(np.float32));aw=np.array([.6,.6]+[.05]*len(B),np.float32)
    pos32=np.ascontiguousarray((Pw*k).astype(np.float32))
    for tri in TRI:
        dst=np.zeros(Fw.size,np.uint32);nn=swa(dst,Fw,pos32,att,aw,tri*3)
        if nn>tri*3*1.25:
            d2=np.zeros(Fw.size,np.uint32);nn=mo.simplify_sloppy(d2,dst[:nn].copy(),pos32,target_index_count=tri*3,target_error=1.0);dst=d2
        g0=dst[:nn].reshape(-1,3).astype(int);uq,gi=np.unique(g0,return_inverse=True);g=gi.reshape(-1,3);q=Pw[uq];uf=U[uw[uq]];ub=Ub[uw[uq]];sw=SWx[uw[uq]]
        n=np.zeros_like(q,dtype=np.float64);fn=np.cross(q[g[:,1]]-q[g[:,0]],q[g[:,2]]-q[g[:,0]]);
        for c in range(3):np.add.at(n,g[:,c],fn)
        ln=np.linalg.norm(n,axis=1,keepdims=True);n=np.where(ln>1e-6,n/np.maximum(ln,1e-9),np.array([0,0,1.]))
        if np.sum((q-q.mean(0))*n)<0:print('inverted')
        back=(n[g].mean(1)[:,2]<0);vm={};idx=[];pv=[];uv=[];nv=[];bw=[]
        for t,bk_ in zip(g,back):
            for v in t:
                key=(v,bk_)
                if key not in vm:
                    vm[key]=len(pv);pv.append(q[v]);nv.append(n[v]);uv.append(ub[v] if bk_ else uf[v]);o=np.argsort(-sw[v])[:4];w4=sw[v][o]/sw[v][o].sum();bw.append((o,w4))
                idx.append(vm[key])
        out['lods'].append(dict(p=np.array(pv)*k,n=np.array(nv),u=np.array(uv)/1024,b=np.array([b[0] for b in bw]),w=np.array([b[1] for b in bw]),i=np.array(idx)))
    return out,A,im
if __name__=='__main__':
    import pickle
    R=[];dbg=[]
    for c in CH:
        o,A,im=run(*c);R.append(o);l=o['lods'][0];print(c[0],[len(x['p']) for x in o['lods']],[len(x['i'])//3 for x in o['lods']],'crotch',A['cr'],'arm',A['arm'],'neck',A['neck'],'depth %.2f'%(np.ptp(l['p'][:,2])))
        d=im.copy()
        for a,b in((l['u']*1024).astype(int)):cv2.circle(d,(a,b),1,(0,255,0),-1)
        k=1024/ (1024);dbg.append(cv2.resize(d,(512,512),interpolation=3))
    pickle.dump(R,open('people.pkl','wb'))
    while len(dbg)%4:dbg.append(np.zeros_like(dbg[0]))
    cv2.imwrite('dbg.jpg',np.vstack([np.hstack(dbg[i:i+4]) for i in range(0,len(dbg),4)]))
