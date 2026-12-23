"""Step 4: sculpt the three characters. Takes finished bodies from src/assets/people.bin, reshapes shoulders, chest, arms, waist and legs,
retouches their pictures and adds them as three extra bodies. Safe to run again. Needs: pip install numpy opencv-python"""
import numpy as np,cv2,json,os
os.chdir(os.path.dirname(os.path.abspath(__file__)));A='../../src/assets/';D='../../src/data/people.json'
B=['hips','spine','chest','neck','head','lclav','luarm','llarm','lhand','rclav','ruarm','rlarm','rhand','lthigh','lshin','lfoot','ltoe','rthigh','rshin','rfoot','rtoe'];bi={b:i for i,b in enumerate(B)}
raw=open(A+'people.bin','rb').read();js=json.load(open(D));base=[c for c in js['c'] if c['n'] not in('kai','jess','marco')]
end=max(o[7]+o[1]*2 for c in base for o in c['l']);buf=bytearray(raw[:end])
def rd(l):
    n,k,p,nm,u,b,w,i=l;f=lambda t,o,c,q:np.frombuffer(raw,t,c*q,o).reshape(c,q)
    return dict(p=f('<i2',p,n,3)/1e4,n=f('i1',nm,n,3)/127.,u=f('<u2',u,n,2)/65535.,b=f('u1',b,n,4).astype(int),w=f('u1',w,n,4)/255.,i=np.frombuffer(raw,'<u2',k,i).reshape(-1,3).astype(int))
def put(a):
    while len(buf)%4:buf.append(0)
    o=len(buf);buf.extend(a.tobytes());return o
g=lambda x,c,s:np.exp(-((x-c)/s)**2)
def sm(a,b,x):x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
def dense(l):
    W=np.zeros((len(l['p']),21))
    for k in range(4):np.add.at(W,(np.arange(len(W)),l['b'][:,k]),l['w'][:,k])
    return W/np.maximum(W.sum(1,keepdims=True),1e-6)
def weld(p):
    _,ix,inv=np.unique(np.round(p*5000).astype(int),axis=0,return_index=True,return_inverse=True);return ix,inv.ravel()
def normals(p,F,inv):
    n=np.zeros((inv.max()+1,3));a,b,c=p[F[:,0]],p[F[:,1]],p[F[:,2]];f=np.cross(b-a,c-a)
    for k in range(3):np.add.at(n,inv[F[:,k]],f)
    return (n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12))[inv]
def smooth(p,F,inv,ix,m,it):
    q=p[ix].copy();E=np.unique(np.sort(np.vstack([inv[F[:,[0,1]]],inv[F[:,[1,2]]],inv[F[:,[2,0]]]]),1),axis=0);E=E[E[:,0]!=E[:,1]];M=m[ix][:,None]
    for _ in range(it):
        s=np.zeros_like(q);c=np.zeros((len(q),1))
        for a,b in((0,1),(1,0)):np.add.at(s,E[:,a],q[E[:,b]]);np.add.at(c,E[:,a],1)
        q+=(s/np.maximum(c,1)-q)*.5*M
    return q[inv]
def sculpt(l,J,S):
    """S: wide shoulders (m), chest, arm, fore, lat, waist, trap, neck, thigh, calf, glute, flat (smooth the old chest)"""
    p=l['p'].copy();W=dense(l);w=lambda *n:sum(W[:,bi[b]] for b in n);J={k:np.array(v,float) for k,v in J.items()};ix,inv=weld(p);n=normals(p,l['i'],inv);o=p.copy()
    ys,yc,yh=J['lsh'][1],J['chest'][1],J['hips'][1];torso=w('chest','spine','lclav','rclav','hips');up=w('chest','lclav','rclav');ax=np.abs(p[:,0]);sx=np.sign(p[:,0]);front=sm(-.1,.45,n[:,2]);back=sm(-.1,.45,-n[:,2])
    if S['flat']:p[:,2]=smooth(p,l['i'],inv,ix,up*front*sm(ys+.02,ys-.04,p[:,1])*sm(yc-.12,yc-.04,p[:,1])*S['flat'],30)[:,2]
    d=np.zeros_like(p);y=p[:,1]
    # waist in, belly flat
    k=torso*g(y,(yh+yc)/2+.03,.13);d[:,0]-=p[:,0]*S['waist']*k;d[:,2]-=np.maximum(p[:,2]-.02,0)*S['waist']*1.6*k*front
    # broad back
    d[:,0]+=sx*S['lat']*torso*g(y,ys-.15,.10)*sm(.06,.13,ax);d[:,2]-=S['lat']*.45*torso*back*g(y,ys-.12,.10)*g(ax,.09,.06)
    # chest: two flat plates with a clear lower edge
    cy=ys-.085;v=np.where(y<cy,g(y,cy,.052),g(y,cy,.085));h=np.exp(-(np.abs(ax-.078)/.070)**3);d[:,2]+=S['chest']*up*front*v*h;d[:,1]-=S['chest']*.12*up*front*v*h
    # neck and the slope down to the shoulders
    c=(J['neck']+J['head'])/2;k=(w('neck')+.35*up*sm(ys,ys+.06,y))*sm(J['head'][1]+.05,J['head'][1]-.03,y);d[:,0]+=(p[:,0])*S['neck']*k;d[:,2]+=(p[:,2]-c[2]+.01)*S['neck']*k
    k=(up+w('neck')*.5)*g(ax,.085,.045)*sm(ys-.04,ys+.05,y);d[:,1]+=S['trap']*k;d[:,2]-=S['trap']*.3*k*back
    # shoulders wider: the arms move out with them
    arm=w('luarm','llarm','lhand','ruarm','rlarm','rhand');cl=w('lclav','rclav');d[:,0]+=sx*S['wide']*np.clip(arm+cl*sm(.02,.14,ax)+w('chest')*sm(.05,.17,ax)*sm(yc,ys-.02,y),0,1)
    # hips and seat
    d[:,2]-=S['glute']*w('hips','lthigh','rthigh')*back*g(y,J['lhip'][1]-.03,.075)*g(ax,.085,.06)
    for s in'lr':
        e=1 if s=='l' else -1
        def limb(a,b,bone,prof):
            u=J[b]-J[a];L=np.linalg.norm(u);u/=L;q=p-J[a];t=q@u/L;r=q-np.outer(q@u,u);return t,r,W[:,bi[bone]]
        t,r,k=limb(s+'sh',s+'el',s+'uarm',0);R=np.linalg.norm(r,axis=1,keepdims=True)+1e-6;q=r/R;fr=sm(-.2,.8,q[:,2]);bk=sm(-.2,.8,-q[:,2]);outw=sm(-.1,.8,q[:,0]*e)
        d+=q*(S['arm']*k*(.010+.020*fr*g(t,.60,.24)+.020*bk*g(t,.42,.26)+.012*g(t,.5,.32)))[:,None]
        near=np.clip(k+W[:,bi[s+'clav']]*.8,0,1);d+=q*(S['arm']*near*.026*g(t,.16,.20)*(.35+.65*np.maximum(outw,.75*np.maximum(fr,bk))))[:,None]
        t,r,k=limb(s+'el',s+'wr',s+'larm',0);q=r/(np.linalg.norm(r,axis=1,keepdims=True)+1e-6);d+=q*(S['fore']*k*.016*g(t,.24,.26))[:,None]
        t,r,k=limb(s+'hip',s+'kn',s+'thigh',0);q=r/(np.linalg.norm(r,axis=1,keepdims=True)+1e-6);d+=q*(S['thigh']*k*(.014*g(t,.45,.32)+.010*sm(-.1,.8,q[:,2])*g(t,.62,.25)))[:,None]
        t,r,k=limb(s+'kn',s+'an',s+'shin',0);q=r/(np.linalg.norm(r,axis=1,keepdims=True)+1e-6);d+=q*(S['calf']*k*(.004+.018*sm(-.2,.8,-q[:,2]))*g(t,.27,.20))[:,None]
    d+=p-o;d=smooth(d,l['i'],inv,ix,np.ones(len(d)),3);p=o+d   # smooth the change, not the body, so seams and hems stay straight
    # close the folded slits at the eyes and lips, which caught the light
    H=J['head'][1];T=J['top'][1]-H;f=w('head')*sm(.0,.5,n[:,2]);x=np.abs(p[:,0]);k=f*np.maximum(np.exp(-((x-.032)/.022)**4-((y-H-T*.50)/.022)**4),np.exp(-(x/.034)**4-((y-H-T*.13)/.026)**4));q=smooth(p,l['i'],inv,ix,k,90);p[:,2]=q[:,2]
    nn=normals(p,l['i'],inv);ns=smooth(nn,l['i'],inv,ix,np.clip(k*2,0,1),90);nn=ns/np.maximum(np.linalg.norm(ns,axis=1,keepdims=True),1e-9)
    # lay the face picture flat across the lids and lips: a smooth fit of picture against position, taken from the rest of the face
    a=(f>.3)&(y>H-T*.05)&(y<H+T*.8)&(x<.062);X=lambda q:np.stack([q[:,0]**i*(q[:,1]-H)**j*20**(i+j) for i in range(4) for j in range(4-i)],1);e=a&(k<.15)
    for _ in range(3):
        c=np.linalg.lstsq(X(o[e]),l['u'][e],rcond=None)[0];z=np.linalg.norm(X(o)@c-l['u'],axis=1);e=a&(z<max(np.percentile(z[e],88),.002))
    m=(np.clip(k*1.6,0,1)*a)[:,None];l['u']=l['u']*(1-m)+(X(o)@c)*m
    return p,nn,p-o,n
def carry(l,l0,dp,n0):
    """the simpler far-away versions follow the detailed one"""
    out=np.zeros_like(l['p'])
    for i,(p,n) in enumerate(zip(l['p'],l['n'])):
        q=((l0['p']-p)**2).sum(1)+.002*(1-(n0*n).sum(1));k=np.argpartition(q,4)[:4];v=1/(q[k]+1e-6);out[i]=(dp[k]*v[:,None]).sum(0)/v.sum()
    p=l['p']+out;_,inv=weld(l['p']);return p,normals(p,l['i'],inv)
def texels(l,N=1024):
    """where on the body each picture point sits"""
    M=np.full((N,N,3),9.,np.float32);U=l['u']*N
    for t in l['i']:
        a,b,c=U[t];x0,y0=np.floor(np.minimum(np.minimum(a,b),c)).astype(int)-1;x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int)+1;x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,N),min(y1,N)
        if x1<=x0 or y1<=y0 or x1-x0>N*.4:continue
        X,Y=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5);z=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(z)<1e-9:continue
        v=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/z;w=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/z;o=(v>-.12)&(w>-.12)&(v+w<1.12);P=l['p'][t];M[y0:y1,x0:x1][o]=(P[0]+v[...,None]*(P[1]-P[0])+w[...,None]*(P[2]-P[0]))[o]
    return M
def paint(im,M,J,k):
    """soft shadows under and between the muscles. k: chest, abs, back, arm strengths"""
    x,y=np.abs(M[...,0]),M[...,1];ok=M[...,0]<8;f=np.zeros_like(ok);f[:,:512]=1;ys,yh=J['lsh'][1],J['hips'][1];cy=ys-.085;s=np.zeros(x.shape,np.float32);h=np.zeros_like(s);F=f&ok;Bk=ok&~f
    low=cy-.052+.030*np.clip((x-.05)/.09,0,1)**2+.012*np.clip((.03-x)/.03,0,1)
    s+=F*k['chest']*(1.0*np.where(y<low,g(y,low,.026),g(y,low,.010))*sm(.150,.118,x)*sm(.004,.022,x)+.55*g(x,0,.010)*sm(cy-.06,cy-.03,y)*sm(ys-.005,ys-.04,y));h+=F*k['chest']*.45*np.exp(-((x-.072)/.045)**2-((y-cy-.012)/.036)**2)
    top,nav=cy-.075,yh+.075;b=sm(top+.012,top-.012,y)*sm(nav-.05,nav-.01,y);s+=F*k['abs']*b*(.9*g(x,0,.007)*sm(nav,nav+.02,y)+.8*g(x,.066,.012));rows=[top-.055,top-.112,top-.165]
    for r in rows:s+=F*k['abs']*.7*g(y,r+.05*x,.0065)*sm(.068,.05,x)*sm(.002,.012,x)*(r>nav-.01)
    for r in[top-.028]+[q-.028 for q in rows]:h+=F*k['abs']*.35*np.exp(-((x-.034)/.022)**2-((y-r)/.020)**2)*(r>nav-.01)
    s+=F*k['abs']*.7*g(y-(yh+.02)-(x-.03)*.95,0,.010)*sm(.02,.05,x)*sm(.13,.10,x)
    s+=Bk*k['back']*(.9*g(x,0,.011)*sm(yh+.03,yh+.10,y)*sm(ys+.03,ys-.03,y)+.55*g(x-.085-.25*(ys-.10-y),0,.014)*sm(ys-.20,ys-.15,y)*sm(ys-.03,ys-.06,y));h+=Bk*k['back']*.4*(np.exp(-((x-.045)/.028)**2-((y-(yh+.16))/.10)**2)+np.exp(-((x-.06)/.035)**2-((y-(ys-.03))/.05)**2))
    L=J['lel'],J['lsh'];u=np.array(L[0])-L[1];n=np.linalg.norm(u[:2]);u2=u[:2]/n;qx,qy=x-J['lsh'][0],y-J['lsh'][1];t=(qx*u2[0]+qy*u2[1])/n;r=qx*-u2[1]+qy*u2[0];a=ok*(t>-.2)*(t<1.1)*sm(.09,.07,np.abs(r))*sm(J['lsh'][0]-.02,J['lsh'][0]+.01,x)
    s+=a*k['arm']*(.75*g(t,.36+.9*np.abs(r),.030)*sm(.075,.05,np.abs(r))+.35*g(r,-.012,.010)*g(t,.62,.16));h+=a*k['arm']*.40*(np.exp(-((t-.14)/.13)**2-((r-.01)/.032)**2)+np.exp(-((t-.62)/.15)**2-((r-.014)/.022)**2))
    s,h=(cv2.GaussianBlur(v.astype(np.float32),(0,0),1.6)[...,None] for v in(s,h));tint=np.array([1.15,1.05,.9]);q=im.astype(np.float32);return np.clip(q*(1-np.clip(s,0,.75)*tint)+(255-q)*h*.28*(q/255)**.5*1.4,0,255)
def sharpen(im,a,r):return np.clip(im+(im-cv2.GaussianBlur(im,(0,0),r))*a,0,255)
def recolour(im,mask,to,keep=1.):
    m=cv2.GaussianBlur(mask.astype(np.float32),(0,0),1.2)[...,None];l=(im@np.array([.114,.587,.299]))[...,None];ref=np.percentile(l[mask>0],60) if (mask>0).any() else 1;return im*(1-m)+np.clip(np.array(to[::-1],float)*(l/ref)**keep,0,255)*m
def kai(im,M,J):
    y=M[...,1];hsv=cv2.cvtColor(im.astype(np.uint8),cv2.COLOR_BGR2HSV);ok=M[...,0]<8;sh=ok&(y>J['lkn'][1]-.02)&(y<J['hips'][1]+.24)&(np.abs(M[...,0])<.26)&((hsv[...,0]>85)&(hsv[...,0]<135)&(hsv[...,1]>45)|(hsv[...,1]<50)&(hsv[...,2]>120))
    sh=cv2.morphologyEx(sh.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((15,15)));sh=cv2.dilate(sh,np.ones((3,3)));l=(im@np.array([.114,.587,.299]));band=sh.astype(bool)&(cv2.GaussianBlur(l.astype(np.float32),(0,0),3)>165)
    im=recolour(im,sh,(26,32,42),.55);im=recolour(im,band.astype(np.uint8),(38,176,164),.5)
    # sun-bleached brown hair: darker, cooler
    top=J['head'][1];hair=ok&(y>top-.02);front=np.zeros_like(ok);front[:,:512]=1;b=im.astype(np.float32);l=b@np.array([.114,.587,.299]);skin=(np.hypot((M[...,0])/.062,(y-(top+.075))/.092)<1)&front;h=cv2.GaussianBlur((hair&~skin).astype(np.float32),(0,0),2.5)[...,None]
    dark=np.stack([l*.34,l*.42,l*.56],-1);return b*(1-h)+dark*h
def marco(im,M,J):
    # shirt colour that had crept up the neck and behind the ears becomes skin again
    b=im.astype(np.uint8);lab=cv2.cvtColor(b,cv2.COLOR_BGR2LAB).astype(int);red=(M[...,0]<8)&(M[...,1]>J['neck'][1]+.035)&(lab[...,1]-128>lab[...,2]-128+4)&(lab[...,1]>140)&~((np.hypot(M[...,0]/.066,(M[...,1]-J['head'][1]-.07)/.13)<1)&(np.arange(1024)<512)[None]);red=cv2.dilate(red.astype(np.uint8),np.ones((5,5)))
    return cv2.inpaint(b,red,7,cv2.INPAINT_TELEA).astype(np.float32)
def jess(im,M,J):
    l=im@np.array([.114,.587,.299]);y=M[...,1];top=(M[...,0]<8)&(y>J['chest'][1]-.10)&(y<J['neck'][1]+.06)&(np.abs(M[...,0])<.21)&(l<92);top=cv2.morphologyEx(top.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)))
    return recolour(im,cv2.morphologyEx(top,cv2.MORPH_CLOSE,np.ones((7,7))),(222,74,48),.45)
#           from     look  shoulders ...
CAST=[('kai','surfer',kai,dict(wide=.026,chest=.026,arm=1.0,fore=1.0,lat=.020,waist=.07,trap=.016,neck=.10,thigh=.8,calf=1.,glute=.006,flat=1.),dict(chest=.22,abs=.26,back=.24,arm=.24),1.03),
      ('jess','active',jess,dict(wide=.010,chest=.002,arm=.36,fore=.35,lat=.005,waist=.08,trap=.003,neck=.0,thigh=.6,calf=.45,glute=.016,flat=1.),dict(chest=0,abs=.17,back=.15,arm=.15),1.0),
      ('marco','polo',marco,dict(wide=.040,chest=.036,arm=1.55,fore=1.5,lat=.032,waist=.06,trap=.026,neck=.16,thigh=1.1,calf=.6,glute=.008,flat=1.),dict(chest=.26,abs=.07,back=.20,arm=.20),1.04)]
masks=cv2.imread(A+'p_mask.png');masks=masks[:256*len(base)];new=[]
for name,src,look,S,K,size in CAST:
    c=next(q for q in base if q['n']==src);l=[rd(q) for q in c['l']];J=c['j'];p,n,dp,n0=sculpt(l[0],J,S);J2={k:list(v) for k,v in J.items()}
    for s,e in(('l',1),('r',-1)):
        for k in('sh','el','wr','tip'):J2[s+k][0]+=e*S['wide']
    L=[]
    for i,q in enumerate(l):
        P,Nm=(p,n) if i==0 else carry(q,l[0],dp,n0);w=np.round(q['w']*255).astype(int);w[:,0]+=255-w.sum(1)
        L.append([len(P),q['i'].size,put(np.clip(P*1e4,-32767,32767).round().astype('<i2')),put(np.clip(Nm*127,-127,127).round().astype('i1')),put((q['u']*65535).round().astype('<u2')),put(q['b'].astype('u1')),put(w.astype('u1')),put(q['i'].ravel().astype('<u2'))])
    im=cv2.imread(A+'p_%s.webp'%src).astype(np.float32);M=texels(l[0]);im=look(im,M,J);im=paint(im,M,J,K);f=sm(J['neck'][1]+.02,J['neck'][1]-.03,np.where(M[...,1]>8,0,M[...,1]))[...,None].astype(np.float32);im=im.astype(np.float32);im=im*(1-f)+sharpen(im,.5,1.3)*f;cv2.imwrite(A+'p_%s.webp'%name,im.astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90])
    k=[q['n'] for q in base].index(src);mk=masks[256*k:256*k+256].copy();mk[cv2.resize(((M[...,0]<8)&(M[...,1]>J['neck'][1]+.045)).astype(np.uint8),(256,256),interpolation=cv2.INTER_AREA)>0]=0;masks=np.vstack([masks,mk]);new.append(dict(n=name,j=J2,l=L,r=c['r']));print(name,'from',src,'moved up to %.1f cm'%(np.linalg.norm(dp,axis=1).max()*100))
cv2.imwrite(A+'p_mask.png',masks);open(A+'people.bin','wb').write(buf);js['c']=base+new;json.dump(js,open(D,'w'),separators=(',',':'));print(len(buf)//1024,'KB bodies')
