"""Step 1: cut seamless walking, jogging and standing loops from the motion recordings."""
import numpy as np,json,base64,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
from motion import load
from scipy.spatial.transform import Rotation as Ro
Q=['Hips','Spine','Spine1','Neck1','Head','LeftShoulder','RightShoulder','LeftFoot','LeftToeBase','RightFoot','RightToeBase']
S=[('LeftArm','LeftForeArm'),('LeftForeArm','LeftHand'),('RightArm','RightForeArm'),('RightForeArm','RightHand'),('LeftUpLeg','LeftLeg'),('LeftLeg','LeftFoot'),('RightUpLeg','RightLeg'),('RightLeg','RightFoot')]
def clip(fn,rng,tmin,tmax,frames,walk=True):
    p,g,ft=load('source/'+fn+'.bvh');h=p['Hips'];leg=np.mean(np.linalg.norm(p['LeftUpLeg']-p['LeftLeg'],axis=1)+np.linalg.norm(p['LeftLeg']-p['LeftFoot'],axis=1))
    a,b=[int(x/ft) for x in rng];b=min(b,len(h)-1);a=max(a,3)
    D=np.stack([(p[t]-p[s])/np.linalg.norm(p[t]-p[s],axis=1,keepdims=True) for s,t in S],1)
    if walk:hd=h[b]-h[a];yaw=np.arctan2(hd[0],hd[2])
    else:
        f=g['Hips'][a:b,:,2].mean(0);yaw=np.arctan2(f[0],f[2])
    Y=Ro.from_euler('y',-yaw).as_matrix()
    for sd in('Left','Right'):                                        # level the feet: measure them while they stand flat
        an,to=p[sd+'Foot'],p[sd+'ToeBase'];v=np.linalg.norm(np.gradient(an,axis=0),axis=1)+np.linalg.norm(np.gradient(to,axis=0),axis=1);hh=an[:,1]+to[:,1];fl=np.nonzero((v<np.percentile(v,20))&(hh<np.percentile(hh,45)))[0]
        for q in('Foot','ToeBase'):
            f=g[sd+q][fl][:,:,2];pit=np.median(np.arctan2(f[:,1],np.hypot(f[:,0],f[:,2])));g[sd+q]=g[sd+q]@Ro.from_euler('x',pit).as_matrix();print(sd,q,'tilt %.0f'%np.degrees(pit),end=' ')
    D=D@Y.T;feat=np.concatenate([D.reshape(len(D),-1),np.stack([(g[q]@np.eye(3)[2]) for q in('Hips','Spine1','Head')],1).reshape(len(D),-1)@np.eye(9)],1)
    vel=np.gradient(feat,axis=0)*8;best=(1e9,0,0);st=1 if walk else 4
    for f0 in range(a,b,st):
        for T in range(int(tmin/ft),int(tmax/ft),st):
            if f0+T>=b:break
            e=np.sum((feat[f0]-feat[f0+T])**2)+np.sum((vel[f0]-vel[f0+T])**2)
            if not walk:e+=.0*T
            if e<best[0]:best=(e,f0,T)
    e,f0,T=best;t=np.arange(frames)/frames;ix=f0+t*T;i0=ix.astype(int);fr=(ix-i0)
    lin=lambda X:X[i0]*(1-fr).reshape(-1,*([1]*(X.ndim-1)))+X[i0+1]*fr.reshape(-1,*([1]*(X.ndim-1)))
    close=lambda A,X:A-(X[f0+T]-X[f0])*t.reshape(-1,*([1]*(X.ndim-1)))
    d=close(lin(D),D);d/=np.linalg.norm(d,axis=2,keepdims=True);qs=[]
    for q in Q:
        R=Y@g[q];r=Ro.from_matrix(R[[*i0]]);r2=Ro.from_matrix(R[[*(i0+1)]]);rr=r*Ro.from_rotvec((r.inv()*r2).as_rotvec()*fr[:,None])
        dl=(Ro.from_matrix(R[f0])*Ro.from_matrix(R[f0+T]).inv()).as_rotvec();rr=Ro.from_rotvec(dl[None]*t[:,None])*rr;qs.append(rr.as_quat())
    pos=h@Y.T;stride=(pos[f0+T]-pos[f0])[2]/leg;ps=lin(pos)-pos[f0]-(pos[f0+T]-pos[f0])*t[:,None];ps=(ps-ps.mean(0))/leg
    print(fn,'loop error %.4f'%e,'T %.2fs'%(T*ft),'stride/leg %.2f'%stride,'speed %.2f'%(stride*.86/(T*ft)))
    return dict(n=frames,T=T*ft,stride=float(stride),q=np.stack(qs,1),d=d,p=ps)
def still():
    R=[];n=72;t=np.arange(n)/n*2*np.pi;S=np.sin;E=lambda x,y,z:Ro.from_euler('YXZ',np.stack([y+0*t,x+0*t,z+0*t],1),degrees=True).as_quat()
    def one(side,arms,talk=0,ph=0):
        o=side;w=1.6*S(t+ph)+.8*S(2*t+1+ph);br=.7*S(3*t);hy=3*S(t+2+ph)
        q=[E(0,hy+4*o,2.5*o+.6*w),E(1,hy*.8+2*o,-1.5*o-.2*w),E(2+br,hy*.6,-2*o-.4*w),E(3+br*.5,hy+3*S(t+ph),-1*o),E(1+2*S(t+4+ph)+talk*2*S(4*t),12*S(t+ph)+6*S(2*t+ph)+hy,-.5*o+1.5*S(2*t)),E(0,hy*.6,0),E(0,hy*.6,0),E(0,11,0),E(0,11,0),E(0,-11,0),E(0,-11,0)]
        k=np.zeros((n,8,3));c=lambda *v:np.stack([x+0*t for x in v],1)
        s=.012*w
        L=[c(.05+s,-1,.03),c(.015+s,-1,-.02)];Rl=[c(-.05+s,-1,.03),c(-.015+s,-1,-.02)];bent=lambda g:[c(g*.13+s,-1,.17),c(g*.02+s,-1,-.16)]
        if o>0:Rl=bent(-1)
        else:L=bent(1)
        def arm(g,kind,p):
            if kind=='hang':return[c(g*.085+.4*s,-1,.03+.02*S(t+p)),c(-g*.01+.4*s,-1,.20+.03*S(t+p+.6))]
            if kind=='hip':return[c(g*.72,-.72,-.22),c(-g*.80,-.42,.38)]
            if kind=='talk':return[c(g*(.20+.05*S(3*t)),-1,.22+.06*S(2*t)),c(-g*(.30+.22*S(3*t+1)),.10+.32*S(2*t+p)+.12*S(5*t),1)]
            if kind=='pocket':return[c(g*.22,-1,-.12),c(-g*.06,-1,.34)]
        a=arm(1,arms[0],0)+arm(-1,arms[1],1.3)
        for i,x in enumerate(a+L+Rl):k[:,i]=x/np.linalg.norm(x,axis=1,keepdims=True)
        ps=np.stack([.012*w+.03*o,0*t,.004*S(t)],1)
        return dict(n=n,T=9.,stride=0.,q=np.stack(q,1),d=k,p=ps)
    return[one(1,('hang','hang')),one(-1,('hang','hang'),0,2),one(1,('hip','hang'),0,1),one(-1,('talk','hang'),1,0),one(1,('hang','talk'),1,2.5),one(-1,('pocket','pocket'),0,4)]
C=[clip('07_01',(0.1,9),.85,1.3,32),clip('35_01',(0.1,9),.85,1.35,32),clip('16_15',(0.1,9),.9,1.5,32),clip('08_01',(0.1,9),.8,1.3,32),clip('16_35',(0.1,9),.55,.95,24),*still()]
out=[]
for c in C:
    X=np.concatenate([c['q'].reshape(c['n'],-1),c['d'].reshape(c['n'],-1),c['p']],1);assert np.abs(X).max()<=1.01,np.abs(X).max();out.append(dict(n=c['n'],T=round(c['T'],3),s=round(c['stride'],3),d=base64.b64encode((np.clip(X,-1,1)*32767).astype('<i2').tobytes()).decode()))
json.dump(out,open('motions.json','w'));print(sum(len(o['d']) for o in out)//1024,'KB')
