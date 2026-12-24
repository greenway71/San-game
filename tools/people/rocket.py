"""Bodies, faces and clothes from the Microsoft Rocketbox avatar library (MIT licence).
  1. download the avatars named in WHO from github.com/microsoft/Microsoft-Rocketbox into FOLDER/rb/<name>/
  2. node fbx.mjs <node_modules> <file.fbx> FOLDER/json/<name>.json hipoly     (once per avatar)
  3. python rocket.py FOLDER     writes src/assets/people.bin, p_*.webp, p_mask.png and src/data/people.json
Needs: pip install numpy opencv-python, and npm install in tests/"""
import numpy as np,cv2,json,os,sys,glob,subprocess
F=sys.argv[1];os.chdir(os.path.dirname(os.path.abspath(__file__)));O='../../src/assets/';D='../../src/data/people.json'
WHO=[('tourist','Male_Adult_01'),('pink','Female_Adult_01'),('swimmer','Sports_Male_01'),('shorts','Female_Adult_12'),('afro','Male_Adult_04'),('party','Female_Party_01'),('denim','Male_Adult_12'),('blond','Male_Adult_16'),('bun','Female_Adult_17'),('purple','Female_Adult_03'),('police','Police_Male_03'),('kai','Sports_Male_04'),('jess','Female_Adult_08'),('marco','Male_Adult_17')]
LEADS=('kai','jess','marco');FEM=('pink','shorts','party','bun','purple','jess')
MUSCLE=dict(kai=dict(arm=1.17,fore=1.10,sh=.010,chest=.012,neck=1.05),marco=dict(arm=1.16,fore=1.10,sh=.014,chest=.016,neck=1.08))
B=['hips','spine','chest','neck','head','lclav','luarm','llarm','lhand','rclav','ruarm','rlarm','rhand','lthigh','lshin','lfoot','ltoe','rthigh','rshin','rfoot','rtoe','lfing','rfing'];bi={b:i for i,b in enumerate(B)}
unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
def sm(a,b,x):x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
def tga(f):
    if os.path.exists(f+'.npy'):return np.load(f+'.npy')
    a=tga_(f);np.save(f+'.npy',a);return a
def tga_(f):
    b=open(f,'rb').read();t=b[2];w=b[12]|b[13]<<8;h=b[14]|b[15]<<8;c=b[16]//8;o=18+b[0]
    if t==2:a=np.frombuffer(b,np.uint8,w*h*c,o)
    else:
        out=bytearray();n=w*h*c
        while len(out)<n:
            k=b[o];o+=1;m=(k&127)+1
            if k&128:out+=b[o:o+c]*m;o+=c
            else:out+=b[o:o+m*c];o+=m*c
        a=np.frombuffer(bytes(out[:n]),np.uint8)
    a=a.reshape(h,w,c);return (a if b[17]&32 else a[::-1]).copy()
def rot(ax,a):ax=ax/np.linalg.norm(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def bone(n):
    n=n.replace('Bip01_','').replace('Bip01','Pelvis');s=n[0].lower() if n[1:2]=='_' else ''
    if 'Finger0' in n or 'Hand' in n:return[(s+'hand',1)]
    if 'Finger' in n:return[(s+'fing',1)]
    for k,v in(('Clavicle','clav'),('UpperArm','uarm'),('Forearm','larm'),('Thigh','thigh'),('Calf','shin'),('Foot','foot'),('Toe','toe')):
        if k in n:return[(s+v,1)]
    return{'Pelvis':[('hips',1)],'Spine':[('spine',.7),('hips',.3)],'Spine1':[('spine',.5),('chest',.5)],'Spine2':[('chest',1)],'Neck':[('neck',1)]}.get(n,[('head',1)])
def simplify(p,att,aw,f,targets):
    q=F+'/w/job.json';json.dump(dict(targets=targets,w=[float(x) for x in aw]),open(q,'w'));p.astype(np.float32).tofile(q+'.p');att.astype(np.float32).tofile(q+'.a');f.astype(np.uint32).tofile(q+'.i')
    subprocess.run(['node','simplify.mjs',os.path.abspath('../../tests/node_modules'),q],check=True);return[np.fromfile(q+f'.o{k}',np.uint32).reshape(-1,3).astype(int) for k in range(len(targets))]
def tidy(M,f):
    u,inv=np.unique(f,return_inverse=True);return{k:v[u] for k,v in M.items()},inv.reshape(-1,3)

def body(key,name):
    d=json.load(open(f'{F}/json/{name}.json'));m=next(m for m in d['meshes'] if 'p' in m);n=m['cnt'];A=lambda k,w:np.array(m[k],float).reshape(n,w)
    p,nr,uv,si,sw=A('p',3)/100,A('nr',3),A('uv',2),A('si',4).astype(int),A('sw',4);uv[:,1]=1-uv[:,1];uv=np.clip(uv,0,1);mat=np.zeros(n,int)
    names=[a[0] for a in m['mats']];kind=[1 if x.endswith('_head') else 2 if x.endswith('_opacity') else 0 if x.endswith('_body') else 9 for x in names]
    for g in m['groups']:mat[g['start']:g['start']+g['count']]=kind[g['materialIndex']]
    bp={b:np.array(v)/100 for b,v in zip(m['sb'],m['bind'])};sb=m['sb']
    # relaxed fingers instead of flat hands
    for s,e in(('L',1),('R',-1)):
        kn=[bp[f'Bip01_{s}_Finger{i}'] for i in(1,2,3,4)];ax=unit(kn[3]-kn[0]);wr=bp[f'Bip01_{s}_Hand'];tipb=bp[f'Bip01_{s}_Finger22'];test=[np.linalg.norm(rot(ax,a)@(tipb-kn[1])+kn[1]-wr) for a in(.5,-.5)];sg=1 if test[0]<test[1] else -1
        for i in(1,2,3,4):
            chain=[f'Bip01_{s}_Finger{i}',f'Bip01_{s}_Finger{i}1',f'Bip01_{s}_Finger{i}2'];Mx=np.eye(4)
            for q,(b,a) in enumerate(zip(chain,(10+i*3,16+i*3,12))):
                R=np.eye(4);R[:3,:3]=rot(ax,np.radians(a)*sg);h=bp[b];R[:3,3]=h-R[:3,:3]@h;Mx=Mx@R;j=sb.index(b);nxt=chain[q+1:]
                m[f'M{j}']=Mx.copy()
        bp['ax'+s]=ax*sg
    if any(k.startswith('M') for k in m):
        T_=np.zeros((n,4,4));
        for k in range(4):
            for j in np.unique(si[:,k]):
                q=si[:,k]==j;T_[q]+=sw[q,k][:,None,None]*m.get(f'M{j}',np.eye(4))
        T_/=np.maximum(sw.sum(1),1e-6)[:,None,None];p=np.einsum('nij,nj->ni',T_[:,:3,:3],p)+T_[:,:3,3];nr=unit(np.einsum('nij,nj->ni',T_[:,:3,:3],nr))
    W=np.zeros((n,len(B)));mp=[bone(b) for b in sb]
    for k in range(4):
        for j in np.unique(si[:,k]):
            q=si[:,k]==j
            for b,w in mp[j]:W[q,bi[b]]+=sw[q,k]*w
    W/=np.maximum(W.sum(1,keepdims=True),1e-6)
    J=lambda b:bp['Bip01_'+b];j=dict(hips=J('Pelvis'),spine=J('Spine'),chest=(J('Spine1')+J('Spine2'))/2,neck=J('Neck'),head=J('Head'),top=np.array([0,p[:,1].max(),J('Head')[2]]),eye=(J('REye')+J('LEye'))/2,jaw=J('MJaw'))
    for s,S in(('l','L_'),('r','R_')):
        fo=W[:,bi[s+'foot']]+W[:,bi[s+'toe']]>.5;te=J(S+'Toe0').copy();te[2]=p[fo][:,2].max()
        j.update({s+'clav':J(S+'Clavicle'),s+'sh':J(S+'UpperArm'),s+'el':J(S+'Forearm'),s+'wr':J(S+'Hand'),s+'tip':J(S+'Finger22'),s+'kn2':sum(J(S+f'Finger{i}') for i in(1,2,3,4))/4,s+'hip':J(S+'Thigh'),s+'kn':J(S+'Calf'),s+'an':J(S+'Foot'),s+'ba':J(S+'Toe0'),s+'te':te,s+'ax':bp['ax'+S[0]]})
    # stronger arms, shoulders and chest for the two men
    mu=MUSCLE.get(key)
    if mu:
        for s in 'lr':
            for a,b,w,k in((s+'sh',s+'el',s+'uarm',mu['arm']),(s+'el',s+'wr',s+'larm',mu['fore'])):
                ax=j[b]-j[a];l=np.linalg.norm(ax);ax=ax/l;r=p-j[a];t=(r@ax)/l;c=r-np.outer(r@ax,ax);amt=W[:,bi[w]]*np.exp(-((t-.42)/.42)**2)*(k-1);p=p+c*amt[:,None]
            sh=np.exp(-(np.linalg.norm(p-j[s+'sh'],axis=1)/.10)**2);p=p+unit(p-j[s+'sh'])*(sh*mu['sh'])[:,None]
        ch=W[:,bi['chest']]*np.exp(-((p[:,1]-j['chest'][1]-.10)/.10)**2)*sm(.02,.09,p[:,2]);p[:,2]+=ch*mu['chest'];c=p-j['neck'];nk=W[:,bi['neck']]*np.exp(-((p[:,1]-j['neck'][1]-.02)/.07)**2)*(mu['neck']-1);p[:,0]+=c[:,0]*nk;p[:,2]+=c[:,2]*nk
    # blinking and talking: real face shapes where the file has them, otherwise from the eyelid and jaw bones
    mo=m.get('mo') or {};g=lambda k:np.array(mo['blendShape1.'+k],float).reshape(n,3)/100
    if mo:blink=g('AK_09_EyeBlinkLeft')+g('AK_10_EyeBlinkRight');jaw=g('AA_VI_10_aa')
    else:
        blink=np.zeros((n,3));jaw=blink.copy();R=rot(np.array([1.,0,0]),np.radians(11));pj=j['jaw'];ew=W[:,bi['head']]
        for k in range(4):
            for q_ in np.unique(si[:,k]):
                b=sb[q_];q=si[:,k]==q_
                if 'EyeBlinkTop' in b:blink[q]+=sw[q,k][:,None]*np.array([0,-.0125,.001])
                if any(x in b for x in('MJaw','BottomLip','MouthBottom','Tongue')):jaw[q]+=sw[q,k][:,None]*((p[q]-pj)@R.T+pj-p[q])
    keep=mat<9;tri=np.arange(n).reshape(-1,3);tri=tri[keep[tri].all(1)]
    row=np.hstack([np.round(p*20000),np.round(uv*20000),np.round(nr*20),mat[:,None]*9]).astype(np.int64);_,ix,inv=np.unique(row,axis=0,return_index=True,return_inverse=True);f=inv.ravel()[tri];f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]
    return dict(p=p[ix],n=nr[ix],uv=uv[ix],W=W[ix],m=mat[ix],bl=blink[ix],jw=jaw[ix]),f,{k:[round(float(x),4) for x in v] for k,v in j.items()}

def skin(im):
    f=im[...,:3].astype(np.float32)/255;b,g,r=f[...,0],f[...,1],f[...,2];return (sm(.10,.20,r-b)*sm(.25,.40,r)*sm(.0,.05,r-g)*(1-sm(.62,.75,(r-b)/np.maximum(r,.01)))).astype(np.float32)
def hue(im,lo,hi,to,sat=1,val=1):
    h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV).astype(np.float32);q=(sm(lo-6,lo,h[...,0])*(1-sm(hi,hi+6,h[...,0]))*sm(60,110,h[...,1]))[...,None];g=h.copy();g[...,0]=to;g[...,1]=np.clip(g[...,1]*sat,0,255);g[...,2]=np.clip(g[...,2]*val,0,255)
    return (im*(1-q)+cv2.cvtColor(g.astype(np.uint8),cv2.COLOR_HSV2BGR)*q).astype(np.uint8)
def grade(im,gain,mask):return np.clip(im*(1+(np.array(gain)-1)*mask[...,None]),0,255).astype(np.uint8)
def bleed(im):
    """paint the colour of the hair outwards, so cut-out edges are not black"""
    a=im[...,3]>90;c=im[...,:3].astype(np.float32)*a[...,None];w=a.astype(np.float32);o=im[...,:3].copy();done=a.copy()
    for s in(3,9,27,81):
        k=cv2.GaussianBlur(c,(0,0),s);q=cv2.GaussianBlur(w,(0,0),s);z=~done&(q>1e-3);o[z]=(k[z]/q[z][:,None]);done|=z
    return np.dstack([o,im[...,3]])
def pieces(M,f,zone,bm):
    """a piece of cloth on the sheet belongs wholly to the shirt or wholly to the trousers"""
    _,uid=np.unique(np.round(M['uv']*4096).astype(int),axis=0,return_inverse=True);par=np.arange(uid.max()+1);t=uid.ravel()[f]
    for _ in range(400):
        m=par[t].min(1);q=par.copy();[np.minimum.at(q,t[:,k],m) for k in range(3)]
        if (q==par).all():break
        par=q
    lab=par[t[:,0]];up=np.isin(zone,[bi[b] for b in('spine','chest','lclav','rclav','luarm','ruarm','llarm','rlarm','neck')]);dn=np.isin(zone,[bi[b] for b in('hips','lthigh','rthigh','lshin','rshin')]);top=np.zeros(len(f),bool);leg=top.copy();P=M['uv'][f];ar=np.abs(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0])) if P.shape[2]==3 else np.abs((P[:,1,0]-P[:,0,0])*(P[:,2,1]-P[:,0,1])-(P[:,1,1]-P[:,0,1])*(P[:,2,0]-P[:,0,0]))
    for l in np.unique(lab[bm]):
        q=(lab==l)&bm;a,b,n=ar[q&up].sum(),ar[q&dn].sum(),ar[q].sum()
        if a+b>n*.6:(top if a>b else leg)[q]=True
    return top,leg
def raster(M,f,sel,size):
    ms=np.zeros((size,size),np.uint8);t=f[sel];P=(M['uv'][t]*size).round().astype(np.int32)
    for q in P:cv2.fillConvexPoly(ms,q,255)
    return cv2.dilate(ms,np.ones((5,5)))
buf=bytearray()
def put(a):
    while len(buf)%4:buf.append(0)
    o=len(buf);buf.extend(a.tobytes());return o
meta=[];layers=[];masks=[];show=[]
for key,name in WHO:
    M,f,j=body(key,name);lead=key in LEADS;t=lambda k:tga(glob.glob(f'{F}/rb/{name}/*_{k}.tga')[0])[...,:4];Tb,Th=t('body_color')[...,:3],t('head_color')[...,:3];op=t('opacity_color') if (M['m']==2).any() else None
    zone=M['W'][f].mean(1).argmax(1);bm=(M['m'][f]==0).all(1);top,leg=pieces(M,f,zone,bm)
    sk=skin(Tb);mt=raster(M,f,top,2048)*(1-sk);ml=raster(M,f,leg,2048)*(1-sk)*(mt<99)
    if key=='kai':Tb=grade(hue(Tb,95,125,91,.92,1.12),(.80,.89,.97),sk);Th=grade(Th,(.80,.89,.97),skin(Th))
    if key=='jess':Tb=np.clip(Tb*(1-(q:=(mt/255.)[...,None]*(np.ptp(Tb.astype(int),axis=2)<26)[...,None]))+Tb.mean(2,keepdims=True)*np.array([.42,.40,1.45])*q,0,255).astype(np.uint8)
    if key=='marco':
        z=Tb[1000:1085,1050:1165];q=cv2.dilate(((np.ptp(z.astype(int),axis=2)<22)&(z.max(2)>70)).astype(np.uint8),np.ones((4,4)))>0;z[q]=(24,25,22)   # no maker's name on the jacket
        Tb=hue(Tb,100,125,19,.88,1.25)
    if lead:
        cv2.imwrite(O+f'p_{key}.webp',Tb,[cv2.IMWRITE_WEBP_QUALITY,77]);cv2.imwrite(O+f'p_{key}_h.webp',Th,[cv2.IMWRITE_WEBP_QUALITY,82])
        for a,b in(('body','n'),('head','m')):cv2.imwrite(O+f'p_{key}_{b}.webp',cv2.resize(t(a+'_normal')[...,:3],(1024,1024),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,78])
        if op is not None:cv2.imwrite(O+f'p_{key}_o.webp',cv2.resize(bleed(op),(1024,1024),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,77])
        u=M['uv'].copy();u[:,0]=(np.clip(u[:,0],.0005,.9995)+M['m'])/4
    else:
        L=np.zeros((1024,1024,4),np.uint8);L[...,3]=255;rs=lambda im,w,h:cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA);L[:576,:,:3]=rs(Tb,1024,576);L[576:,:704,:3]=rs(Th,704,448)
        if op is not None:L[576:,704:]=rs(bleed(op),320,448)
        layers.append(key);cv2.imwrite(O+f'p_{key}.webp',L,[cv2.IMWRITE_WEBP_QUALITY,74]);show.append(cv2.resize(L[...,:3],(400,400)))
        R=[(0,0,1,.5625),(0,.5625,.6875,.4375),(.6875,.5625,.3125,.4375)];u=M['uv'].copy();e=np.array([.0008,.0008]);u=np.clip(u,e,1-e)
        for q,(x,y,w,h) in enumerate(R):s=M['m']==q;u[s]=u[s]*[w,h]+[x,y]
        ms=np.zeros((1024,1024,3),np.uint8);ms[:576,:,0]=rs(mt.astype(np.uint8),1024,576);ms[:576,:,1]=rs(ml.astype(np.uint8),1024,576);v=L[...,:3].copy();v[...,1]=np.maximum(v[...,1],ms[...,0]);v[...,2]=np.maximum(v[...,2],ms[...,1]);show[-1]=np.vstack([show[-1],cv2.resize(v,(400,400))])
        lin=(L[...,2::-1]/255.)**2.2@np.array([.3,.59,.11]);ref=[round(float(np.percentile(lin[ms[...,h]>200],70)),4) if (ms[...,h]>200).sum()>900 else 0 for h in(0,1)];ref=[q if q>.06 else 0 for q in ref];masks.append(cv2.resize(ms,(256,256),interpolation=cv2.INTER_AREA))
    M['u']=u;att=np.hstack([M['n'],u]);aw=np.array([.35,.35,.35,2.2,2.2]);LOD=[]
    hair=(M['m'][f]==2).all(1);solid=f[~hair];hr=f[hair]
    if len(hr)>700:hr=hr[:len(hr)//2] if key=='party' else hr   # one layer of loose hair is enough from a distance
    one,two=simplify(M['p'],att,aw,solid,[2600,750] if lead else [1500,420])
    for l,g in enumerate([f,np.vstack([one,hr]),two]):
        if l<2:g=np.vstack([g,g[(M['m'][g]==2).all(1)][:,::-1]])   # hair is seen from both sides
        Q,g=tidy(M,g);w=np.sort(Q['W'],1)[:,:-5:-1];b=np.argsort(Q['W'],1)[:,:-5:-1];w=np.round(w/w.sum(1,keepdims=True)*255).astype(int);w[:,0]+=255-w.sum(1)
        e=[len(Q['p']),g.size,put((Q['p']*10000).round().astype('<i2')),put(np.clip(Q['n']*127,-127,127).round().astype('i1')),put((Q['u']*65535).round().astype('<u2')),put(b.astype('u1')),put(w.astype('u1')),put(g.astype('<u2'))]
        if l==0:e+=[put(np.clip(Q['bl']/.03*127,-127,127).round().astype('i1')),put(np.clip(Q['jw']/.03*127,-127,127).round().astype('i1'))]
        LOD.append(e)
    meta.append(dict(n=key,j=j,l=LOD,r=[0,0] if lead else ref,f=int(key in FEM)));print(key,[(l[0],l[1]//3) for l in LOD],'height',round(j['top'][1],2),meta[-1]['r'])
cv2.imwrite(O+'p_mask.png',np.vstack(masks)[...,::-1]);cv2.imwrite(F+'/w/masks.jpg',np.vstack([np.hstack(show[:6]),np.hstack(show[6:]+[show[0]*0]*(12-len(show)))]))
old=json.load(open(D));open(O+'people.bin','wb').write(buf);json.dump(dict(c=meta,m=old['m'],t=layers),open(D,'w'),separators=(',',':'));print(len(buf)//1024,'KB bodies')
