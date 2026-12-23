import numpy as np,json,sys
def load(fn):
    L=open(fn).read().split('\n');names=[];par=[];off=[];chan=[];st=[];i=0;ends={}
    while True:
        l=L[i].split();i+=1
        if not l:continue
        if l[0] in('ROOT','JOINT'):
            names.append(l[1]);par.append(st[-1] if st else -1);st.append(len(names)-1);off.append(None);chan.append([]);e=False
        elif l[0]=='End':e=True;st.append(-9)
        elif l[0]=='OFFSET':
            v=np.array([float(x) for x in l[1:4]])
            if st[-1]==-9:ends[st[-2]]=v
            else:off[st[-1]]=v
        elif l[0]=='CHANNELS':chan[st[-1]]=l[2:]
        elif l[0]=='}':st.pop()
        elif l[0]=='MOTION':break
    n=int(L[i].split()[1]);ft=float(L[i+1].split()[2]);M=np.array([[float(x) for x in l.split()] for l in L[i+2:i+2+n]])
    G={};P={};c=0
    def rot(ax,a):
        a=np.radians(a);co,s=np.cos(a),np.sin(a);R=np.zeros((len(a),3,3));k='XYZ'.index(ax);u,v=(k+1)%3,(k+2)%3;R[:,k,k]=1;R[:,u,u]=co;R[:,v,v]=co;R[:,u,v]=-s;R[:,v,u]=s;return R
    for j,nm in enumerate(names):
        t=np.zeros((n,3));R=np.tile(np.eye(3),(n,1,1))
        for h in chan[j]:
            if 'position' in h:t[:,'XYZ'.index(h[0])]=M[:,c]
            else:R=R@rot(h[0],M[:,c])
            c+=1
        if par[j]<0:G[j]=R;P[j]=t+off[j]*0
        else:G[j]=G[par[j]]@R;P[j]=P[par[j]]+(G[par[j]]@off[j])
    g={nm:G[j] for j,nm in enumerate(names)};p={nm:P[j] for j,nm in enumerate(names)}
    for j,v in ends.items():p[names[j]+'End']=P[j]+G[j]@v
    return p,g,ft
if __name__=='__main__':
    for f in sys.argv[1:]:
        p,g,ft=load(f);h=p['Hips'];leg=np.linalg.norm(p['LeftUpLeg'][5]-p['LeftLeg'][5])+np.linalg.norm(p['LeftLeg'][5]-p['LeftFoot'][5])
        sp=np.linalg.norm(np.diff(h[:,[0,2]],axis=0),axis=1)/ft/leg*.86;w=max(1,int(.5/ft))
        q=[round(float(sp[k:k+w].mean()),2) for k in range(0,len(sp)-w,w)]
        print(f,len(h),'%.1fs'%(len(h)*ft),'speed m/s per half second',q[:60])
