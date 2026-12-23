"""Step 3: pack bodies, textures and clothing masks into src/assets and src/data."""
import pickle,numpy as np,cv2,json,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
R=pickle.load(open('people.pkl','rb'));O='../../src/assets/'
buf=bytearray();meta=[]
def put(a):
    while len(buf)%4:buf.append(0)
    o=len(buf);buf.extend(a.tobytes());return o
for c in R:
    m=dict(n=c['name'],j=c['j'],l=[])
    for l in c['lods']:
        w=np.round(l['w']*255).astype(int);w[:,0]+=255-w.sum(1)
        m['l'].append([len(l['p']),len(l['i']),put(np.clip(l['p']*10000,-32767,32767).round().astype('<i2')),put(np.clip(l['n']*127,-127,127).round().astype('i1')),put((np.clip(l['u'],0,1)*65535).round().astype('<u2')),put(l['b'].astype('u1')),put(w.astype('u1')),put(l['i'].astype('<u2'))])
    meta.append(m)
print(len(buf)//1024,'KB bodies')
# where the clothes are, so shirts and shorts can change colour from person to person
seeds={'teal':((130,200),None),'active':None,'surfer':(None,None),'linen':((640-512,200),None),'hat':((100,200),(100,285)),'yellow':((130,170),(130,240)),'polo':((130,170),(100,300)),'coral':((115,200),(150,320)),'cap':((130,170),(100,290)),'guard':None}
M=[];show=[]
REF=[]
for c in R:
    im=cv2.imread('out_%s.webp'%c['name']);cv2.imwrite(O+'p_%s.webp'%c['name'],im,[cv2.IMWRITE_WEBP_QUALITY,84]);lab=cv2.cvtColor(cv2.GaussianBlur(im,(0,0),2),cv2.COLOR_BGR2LAB).astype(np.float32);ms=np.zeros((1024,1024,3),np.uint8);sd=seeds[c['name']]
    if sd:
        for ch,s in enumerate(sd):
            if not s:continue
            for half in(0,1):
                x,y=s[0]*2+half*500,s[1]*2;ref=np.median(lab[y-12:y+12,x-12:x+12].reshape(-1,3),0);d=lab-ref;q=(np.abs(d[...,0])<62)&(np.hypot(d[...,1],d[...,2])<{'linen':9,'coral':14}.get(c['name'],17));q=q.astype(np.uint8)
                q[:,512 if half==0 else 0:1024 if half==0 else 500]=0
                q=cv2.morphologyEx(q,cv2.MORPH_OPEN,np.ones((5,5)));k,lb,st,_=cv2.connectedComponentsWithStats(q);q=(lb==lb[y,x]).astype(np.uint8) if lb[y,x] else q*0;q=cv2.morphologyEx(q,cv2.MORPH_CLOSE,np.ones((21,21)));ms[...,ch]|=q*255
    lin=(im[...,::-1]/255.)**2.2@np.array([.3,.59,.11]);REF.append([round(float(np.percentile(lin[ms[...,h]>0],70)),4) if ms[...,h].any() else 0 for h in(0,1)])
    M.append(cv2.resize(cv2.GaussianBlur(ms,(0,0),1.5),(256,256),interpolation=cv2.INTER_AREA));v=im.copy();v[ms[...,0]>0]=v[ms[...,0]>0]*.4+np.array([0,255,0])*.6;v[ms[...,1]>0]=v[ms[...,1]>0]*.4+np.array([0,0,255])*.6;show.append(cv2.resize(v,(400,400)))
cv2.imwrite(O+'p_mask.png',np.vstack(M)[...,::-1]);cv2.imwrite('mask.jpg',np.vstack([np.hstack(show[:5]),np.hstack(show[5:])]))

for m,r in zip(meta,REF):m['r']=r
open(O+'people.bin','wb').write(buf);json.dump(dict(c=meta,m=json.load(open('motions.json'))),open('../../src/data/people.json','w'),separators=(',',':'))
print(REF)
