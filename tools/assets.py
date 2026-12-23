"""Turn the raw pictures in art/ into the game textures in src/assets/. Needs: pip install opencv-python numpy"""
import cv2,numpy as np,glob,json
import os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')   # run from anywhere
def L(k): return cv2.imread('art/%s.jpg'%k)
S=['asphalt', 'towerA', 'towerB', 'towerC', 'shops', 'houses', 'leaves', 'plants', 'ground', 'tram', 'suv', 'hatch', 'sky', 'cockpit', 'towerD', 'towerE', 'towerF', 'towerG', 'shops2', 'street', 'plants2']
I={k:L(k) for k in S}
O='src/assets/'
def flat(im,s,keep=.35):
    f=im.astype(np.float32);b=cv2.GaussianBlur(f,(0,0),s,borderType=cv2.BORDER_REFLECT);m=f.reshape(-1,3).mean(0);return np.clip(f-b+m+(b-m)*keep,0,255)
def seamless(im,w=.18):
    im=im.astype(np.float32);h,W=im.shape[:2]
    for ax,n in((1,W),(0,h)):
        k=int(n*w);a=np.take(im,range(n-k),ax).copy();t=np.linspace(0,1,k);t=t*t*(3-2*t);t=t.reshape((1,-1,1) if ax else (-1,1,1))
        head=np.take(im,range(k),ax);tail=np.take(im,range(n-k,n),ax);r=head*t+tail*(1-t)
        if ax:a[:,:k]=r
        else:a[:k]=r
        im=a
    return im
rs=lambda im,w,h=None:cv2.resize(np.clip(im,0,255).astype(np.uint8),(w,h or w),interpolation=cv2.INTER_LANCZOS4)
G=I['ground'];q=lambda y,x:G[y+5:y+507,x+5:x+507]
lay=[rs(seamless(flat(I['asphalt'][:, 220:796],40,.25)),512),rs(seamless(flat(q(0,0),50,.2)),512),rs(seamless(flat(q(0,512),45,.35)),512),rs(seamless(flat(q(512,0),40,.2)),512),rs(flat(G[599:945,568:916],60,.5),512)]
st=I['street'];sq=lambda y,x:st[y+4:y+508,x+4:x+508]
lay+=[rs(seamless(flat(st[2:480,2:510],60,.5),.06),512),rs(seamless(flat(sq(0,512),45,.3)),512),rs(st[514:1022,2:510],512),rs(seamless(flat(sq(512,512),60,.4)),512)]
cv2.imwrite(O+'ground.jpg',np.vstack(lay),[1,88])
def cells(im,xs,ys):return [rs(im[max(0,ys[r]):ys[r+1],xs[c]:xs[c+1]],256) for r in range(4) for c in range(4)]
C=cells(I['towerA'],[4,257,511,766,1020],[0,242,493,744,995])+cells(I['towerB'],[3,257,511,765,1018],[0,249,503,757,1010])+cells(I['towerC'],[4,258,513,767,1020],[12,258,512,767,1018])
C+=cells(I['towerD'],[6,258,513,768,1018],[5,247,489,734,978])+cells(I['towerE'],[6,256,509,768,1018],[6,254,506,755,1002])+cells(I['towerF'],[9,253,511,770,1015],[16,271,526,781,1010])+cells(I['towerG'],[12,264,516,768,1013],[5,263,521,777,1018])
cv2.imwrite(O+'bays.jpg',np.vstack([np.hstack(C[i:i+8]) for i in range(0,112,8)]),[1,88])
sh=I['shops'];B=[]
for y0,y1,xs in((41,440,[2,257,515,766,1022]),(515,929,[0,256,510,775,1022])):
    B+=[rs(sh[y0:y1,xs[c]:xs[c+1]],512) for c in range(4)]
s2=I['shops2'];B+=[rs(s2[y0:y1,xs[c]:xs[c+1]],512) for y0,y1 in((5,449),(513,939)) for xs in([2,258,515,770,1022],) for c in range(4)]
h=I['houses'];B+=[rs(h[y:y+500,x:x+504],512) for y,x in((8,4),(8,516),(518,4),(518,516))]
cv2.imwrite(O+'fronts.jpg',np.vstack([np.hstack(B[i:i+4]) for i in(0,4,8,12,16)]),[1,88])
cv2.imwrite(O+'tram.jpg',rs(I['tram'][28:330],1024,256),[1,88]);cv2.imwrite(O+'sky.jpg',I['sky'],[1,92])
def key(im,K,lo=30,hi=190):
    f=im.astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2]
    m=(np.minimum(r,b)-g) if K=='m' else (g-np.maximum(r,b))
    a=1-np.clip((m-lo)/(hi-lo),0,1);k=np.array([255,0,255] if K=='m' else [0,255,0],np.float32)
    c=np.clip((f-(1-a[...,None])*k)/np.maximum(a[...,None],.12),0,255)
    # spill
    if K=='m':
        s=np.clip(np.minimum(c[...,0],c[...,2])-c[...,1],0,None)*np.clip((m-0)/40,0,1);c[...,0]-=s;c[...,2]-=s
    else:
        ed=cv2.GaussianBlur(cv2.dilate((a<.97).astype(np.float32),np.ones((9,9))),(0,0),2);lim=np.minimum(c[...,1],np.maximum(c[...,0],c[...,2])*1.0);lim2=np.minimum(c[...,1],np.maximum(c[...,0]*.98,c[...,2]*.72));c[...,1]=lim*(1-ed)+lim2*ed
    a=np.clip((a-.08)/.84,0,1)
    # bleed colour outwards so mip-maps have no halo
    M=(a>.6).astype(np.float32);cc=c*M[...,None];col=c*M[...,None]
    for s in(1.5,4,12,40):
        w=cv2.GaussianBlur(M,(0,0),s);x=cv2.GaussianBlur(cc,(0,0),s)/np.maximum(w,1e-4)[...,None];n=(col.sum(2)==0)&(w>1e-3);col[n]=x[n]
    e=(a>0)&(a<=.6);
    return np.dstack([col,a*255]).clip(0,255).astype(np.uint8)
def degreen(a,skip=None):
    f=a[...,:3].astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2];m=(b>.8*g)&(r>.95*g)
    if skip:m[skip[1]:skip[3],skip[0]:skip[2]]=False
    r[m]=g[m]*1.08;b[m]=g[m]*.72;a[...,:3]=np.dstack([b,g,r]).clip(0,255);return a
W=lambda n,im,q=88:cv2.imwrite(O+n+'.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q])
def keyb(im):
    f=im.astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2];m=b-np.maximum(r,g);a=1-np.clip((m-25)/150,0,1);c=np.clip((f-(1-a[...,None])*np.array([255,0,0],np.float32))/np.maximum(a[...,None],.12),0,255);c[...,0]=np.minimum(c[...,0],np.maximum(c[...,1]*.8,c[...,2]*.8));a=np.clip((a-.1)/.8,0,1)
    M=(a>.6).astype(np.float32);cc=c*M[...,None];col=cc.copy()
    for s_ in(1.5,4,12,40):
        w=cv2.GaussianBlur(M,(0,0),s_);x=cv2.GaussianBlur(cc,(0,0),s_)/np.maximum(w,1e-4)[...,None];n=(col.sum(2)==0)&(w>1e-3);col[n]=x[n]
    return np.dstack([col,a*255]).clip(0,255).astype(np.uint8)
W('plants2',keyb(I['plants2']),86);W('leaves',degreen(key(I['leaves'],'m')),86);W('plants',degreen(key(I['plants'],'m'),(345,90,690,505)),86)
ck=key(I['cockpit'],'g',25,170);ck[...,3]=(np.clip((ck[...,3]/255.-.42)/.5,0,1)*255).astype(np.uint8);ck=cv2.resize(ck[396:],None,fx=1.5,fy=1.5,interpolation=cv2.INTER_CUBIC);sp=cv2.GaussianBlur(ck[...,:3],(0,0),1.6);ck[...,:3]=cv2.addWeighted(ck[...,:3],1.45,sp,-.45,0);W('cockpit',ck,92)
# cars
cars={}
for n in():   # the old photo cars: the game now draws its own (3b_vehicles.js)
    im=I[n];a=key(im,'m')
    fg=(a[...,3]>128).astype(np.uint8);fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((3,3)))
    k,lab,st,_=cv2.connectedComponentsWithStats(fg);bs=sorted([tuple(int(v) for v in st[i][:4]) for i in range(1,k) if st[i][4]>8000],key=lambda b:(b[1]//200,b[0]))
    print(n,bs)
    side,top,fr,re=bs
    # solid interiors
    cn,_=cv2.findContours(fg,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);solid=np.zeros_like(fg);cv2.drawContours(solid,cn,-1,1,-1)
    er=cv2.erode(solid,np.ones((3,3)));f=im.astype(np.float32);sp=np.clip(np.minimum(f[...,0],f[...,2])-f[...,1],0,None);f[...,0]-=sp*.9;f[...,2]-=sp*.9
    a[er>0]=np.dstack([f,np.full(fg.shape,255)])[er>0]
    x,y,w,H=side;N=33;xs=np.linspace(0.004,.996,N);mk=solid[y:y+H,x:x+w]
    topy=np.array([np.argmax(mk[:,int(u*(w-1))]>0)/H for u in xs])
    tx,ty,tw,th=top;tm=solid[ty:ty+th,tx:tx+tw];hw=np.array([tm[:,int(u*(tw-1))].sum() for u in xs],float)
    body=np.median(hw[8:26]);hw=np.minimum(hw,body*1.0);cy=ty+np.median([np.mean(np.nonzero(tm[:,int(u*(tw-1))])[0]) for u in xs[18:28]])
    cars[n]=dict(side=side,top=[tx,int(cy-body/2),tw,int(body)],front=fr,rear=re,roof=[round(float(1-v),4) for v in topy],wide=[round(float(v/body),4) for v in hw],aspect=round(w/H,3),bodyw=round(body/tw,3))
    W(n,a,90)
json.dump(cars,open('src/data/cars.json','w'));print(json.dumps(cars)[:900])
