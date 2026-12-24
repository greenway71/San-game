/* ===== 4. LIFE: cars, people and the tram ===== */
const PAINT=['#eef0ef','#e9ebea','#aab1b6','#5f676d','#1b1e22','#16283f','#8c1f1b','#24473c','#b9b2a2','#0f4c81','#c9cdd0','#d8dadb'],MIXK=[1,2,4,6,2,3,4,2,1,0,4,2,3,1];
let life=null;const shade=new T.MeshBasicMaterial({color:'#000',transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-9,polygonOffsetUnits:-36});
const blob=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'#fff');q.addColorStop(.55,'#aaa');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();shade.alphaMap=blob;
function populate(){
  const w=W,flat=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  const PK=w.parked,lot=PK.map((a,i)=>({kind:MIXK[rand(a[0]*3+a[1]*7)*14|0],col:PAINT[rand(a[0]*5+a[1])*12|0],x:a[0],z:a[1],y:.02,h:a[2],parked:true,spot:a}));makeFleet(w.group);
  /* moving traffic */
  const NT=PHONE?36:64,cars=[];for(let i=0;i<NT;i++)cars.push({i,kind:MIXK[(i*5)%14],col:PAINT[(i*7)%12],spin:0,y:.02,v:0,s:0,r:null,d:1,o:0,x:0,z:0,h:0});
  const dyn=(geo,mat,n)=>{const o=new T.InstancedMesh(geo,mat,n);o.userData.mover=true;o.frustumCulled=false;o.castShadow=o.receiveShadow=true;o.instanceMatrix.setUsage(T.DynamicDrawUsage);w.group.add(o);return o};
  const im=fleet.all;
  /* people: walkers follow the footpaths near the rider, others stand, sit or lie on the sand */
  const NW=PHONE?34:54,NS=PHONE?20:30,NB=PHONE?24:40,NP=NW+NS+NB,NR=PHONE?5:11,pm=makeFolkMeshes(NP+13+NR+NK),ps=dyn(flat,shade,NP+13+NR+NK);ps.castShadow=ps.receiveShadow=false;ps.renderOrder=-2;
  const folk=[];for(let i=0;i<NP;i++)folk.push({i,kind:i<NW?0:i<NW+NS?1:2,x:0,z:0,y:0,h:0,s:0,r:null,d:1,o:0,v:1+rand(i)*.7,hide:true,go:0,who:0,sz:1,mix:0});
  let tram=null;if(w.track[0]?.L>150){const G=new M3,L=11.2,Hh=3.25,wd=1.32,sideQ=s=>{const o=G.p.length/3,z=s*L/2;G.v(s*wd,.32,z,s,0,0,WHITE,0,0,0,0,0);G.v(s*wd,.32,-z,s,0,0,WHITE,0,0,0,1,0);G.v(s*wd,.32+Hh,-z,s,0,0,WHITE,0,0,0,1,1);G.v(s*wd,.32+Hh,z,s,0,0,WHITE,0,0,0,0,1);G.i.push(o,o+1,o+2,o,o+2,o+3)};sideQ(1);sideQ(-1);
    const bx=(g,c,r)=>G.add(g,c,1+r,true),end=(g,z)=>{};bx(new T.BoxGeometry(wd*2-.02,.16,L).translate(0,.32+Hh,0),'#dfe3e4',.5);bx(new T.BoxGeometry(wd*1.5,.34,L*.7).translate(0,.5+Hh+.05,0),'#9aa3a8',.6);bx(new T.BoxGeometry(wd*1.9,.3,L*.98).translate(0,.2,0),'#1a1c1e',.8);bx(new T.BoxGeometry(wd*1.86,Hh*.92,L+.7).translate(0,.4+Hh/2,0),'#24282b',.8);
    const NG=new M3,nose=(z,s)=>{const P=[[.32,0],[1.25,.55],[1.5,.6],[3.0,.15],[3.55,-.25]],cl=['#1f4fae','#f4c21a','#11161a','#e9ecec'];for(let i=0;i<4;i++){const[y0,a]=P[i],[y1,b]=P[i+1],q=[[-wd*s,y0,a],[wd*s,y0,a],[wd*s,y1,b],[-wd*s,y1,b]].map(([x,y,d])=>[x,y,z+s*(d+.0)]);const o=NG.p.length/3;const k=C(cl[i]);q.forEach(p=>NG.v(...p,0,.25,s,k,0,0,1+[.3,.3,.06,.4][i],0,0));NG.i.push(o,o+1,o+2,o,o+2,o+3);for(const e of[-1,1]){const j=NG.p.length/3;[[e*wd,y0,z+s*a],[e*wd,y0,z-s*.4],[e*wd,y1,z-s*.4],[e*wd,y1,z+s*b]].forEach(p=>NG.v(...p,e,0,0,k,0,0,1.35,0,0));NG.i.push(j,j+1,j+2,j,j+2,j+3,j,j+2,j+1,j,j+3,j+2)}}};nose(L/2+.05,1);
    const mt=MAT.tram,geo=G.geo(),ng=NG.geo();const mk=(z)=>{const g=new T.Group(),b=new T.Mesh(geo,mt);b.castShadow=b.receiveShadow=true;b.userData.mover=true;g.add(b);if(z){const q=new T.Mesh(ng,mt);q.castShadow=true;q.userData.mover=true;if(z<0)q.rotation.y=Math.PI;g.add(q)}w.group.add(g);return g};
    tram={cars:[mk(-1),mk(0),mk(0),mk(1)],p:w.track[0].p,L:w.track[0].L,s:w.track[0].L*.52,v:10}}
  const cast=makeCast(NP,pm);life={heroes:cast.H,riders:cast.riders,guests:cast.guests,extraCars:[],drawn:[...folk,...cast.H,...cast.riders,...cast.guests],locks:new Map(),cars,lot,im,folk,pm,ps,tram,NW,NS,NB,first:true};life.surf=makeSurf(NP+13,NR,pm);life.staff=makeStaff(NP+13+NR,NK);life.drawn.push(...life.surf.L,...life.staff.L);smashReady();fxWorld();
}
const M4=new T.Matrix4,Q4=new T.Quaternion,V3=new T.Vector3,S3=new T.Vector3,UP=new T.Vector3(0,1,0);
const setM=(m,i,x,y,z,h,sx=1,sy=1,sz=1)=>{M4.compose(V3.set(x,y,z),Q4.setFromAxisAngle(UP,h),S3.set(sx,sy,sz));m.setMatrixAt(i,M4)};
const phase=ns=>{const t=(U.t.value+(ns?0:14))%28;return t<11?2:t<13.5?1:0};         // 2 green, 1 amber, 0 red
function pickSeg(x,z,r0,r1,ok){for(let k=0;k<14;k++){const a=Math.random()*TAU,d=r0+Math.random()*(r1-r0),n=W.near(x+Math.cos(a)*d,z+Math.sin(a)*d,ok);if(n&&n.d<45)return n}return null}
function nextWay(o,ok){                                                 // carry on along a connected street
  const r=o.r,i=o.d>0?r.pts.length-1:0,p=r.pts[i],L=[];for(const m of W.nodes.get(key(p))||[]){if(!ok(m.r))continue;const n=m.r.pts.length-1;for(const d of[1,-1]){if(m.r==r&&m.i==i&&d==-o.d)continue;if(d>0?m.i>=n:m.i<=0)continue;if(o.car&&(d>0?m.r.L-m.r.cum[m.i]:m.r.cum[m.i])<20)continue;if(o.kind!==undefined&&o.car&&m.r.one&&d<0)continue;const q=m.r.pts[m.i+d],h=Math.atan2(q[0]-p[0],q[1]-p[1]),t=Math.cos(h-o.h);L.push({m,d,w:t>.7?4:t>-.4?1:.02})}}
  if(!L.length)return false;let t=Math.random()*L.reduce((s,a)=>s+a.w,0),c=L[0];for(const a of L){t-=a.w;if(t<=0){c=a;break}}o.r=c.m.r;o.d=c.d;o.s=c.m.r.cum[c.m.i];return true}
const turn=(a,b,k)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return a+d*k};
/* a point on a car's route, u metres past the end of its street (negative = still before it) */
const laneOff=(k,r)=>{const H=r.half,n=r.one?r.lanes:Math.max(1,r.lanes/2|0),l=Math.min(n-1,k.lane*n|0);if(r.k==2&&H>=4&&r.one){const F=H-2.05;return F-(l+.5)*2*F/n}return r.k==2&&H>=4&&!r.one?(H-2.05)/2:r.one?H-(l+.5)*2*H/n:H-(l+.5)*H/n};
/* the road's direction is averaged over a few metres, so cars sweep through a bend instead of snapping round it */
const wayAt=(r,s)=>{s=clamp(s,0,r.L);const w=Math.min(5,s,r.L-s);if(w<.5)return W.at(r,s);let x=0,z=0,c=0,n=0;for(let i=-2;i<=2;i++){const p=W.at(r,s+i*w/2);x+=p.x;z+=p.z;c+=Math.cos(p.h);n+=Math.sin(p.h)}return{x:x/5,z:z/5,h:Math.atan2(n,c)}};
const onWay=(k,r,s,d)=>{const p=wayAt(r,s),h=p.h+(d<0?Math.PI:0),o=laneOff(k,r);return{x:p.x+Math.cos(h)*o,z:p.z-Math.sin(h)*o,h}};
const inView=(x,z,cx,cz)=>{const d=Math.hypot(x-cx,z-cz)||1,h=cam.rotation.y;return((x-cx)*-Math.sin(h)+(z-cz)*-Math.cos(h))/d>.35};
const pair=(f,m)=>{const a=Math.random()*TAU,x=m.x+Math.sin(a)*.95,z=m.z+Math.cos(a)*.95,e=W.near(x,z,r=>r.k>=2);if(W.inside(x,z)||W.wet(x,z)||f.kind==1&&e&&e.edge<.4)return;f.x=x;f.z=z;f.y=m.y;f.h=Math.atan2(m.x-x,m.z-z);m.h=Math.atan2(x-m.x,z-m.z);f.pal=m;m.pal=f;f.idle=8+(Math.random()*2|0);m.idle=[5,6,9][Math.random()*3|0];f.phone=m.phone=false};
function plan(k){if(k.nxt!==undefined)return;const o={r:k.r,d:k.d,s:k.s,h:W.at(k.r,k.d>0?k.r.L:0).h+(k.d<0?Math.PI:0),car:true,kind:k.kind};k.nxt=nextWay(o,q=>q.k>=2&&q.L>16)?{r:o.r,d:o.d,s:o.s}:null;
  const e=onWay(k,k.r,k.d>0?k.r.L:0,k.d);if(!k.nxt)k.nxt={r:k.r,d:-k.d,s:k.d>0?k.r.L:0,back:true};const a=onWay(k,k.nxt.r,k.nxt.s,k.nxt.d);k.bend=Math.abs(turn(0,a.h-e.h,1));
  const n1=[Math.cos(e.h),-Math.sin(e.h)],n2=[Math.cos(a.h),-Math.sin(a.h)],dt=n1[0]*n2[0]+n1[1]*n2[1],pt=k.r.pts[k.d>0?k.r.pts.length-1:0],o1=laneOff(k,k.r),o2=laneOff(k,k.nxt.r),m=(o1+o2)/2;
  k.ctl=dt<-.6?[pt[0]+Math.sin(e.h)*3,pt[1]+Math.cos(e.h)*3]:[pt[0]+(n1[0]+n2[0])*m/(1+dt),pt[1]+(n1[1]+n2[1])*m/(1+dt)];k.node=key(pt);k.npt=pt;k.arms=(W.nodes.get(k.node)||[]).filter(m=>m.r.k>=2);k.hold=Math.max(4,...k.arms.map(m=>m.r.half))+4.2}
/* give way: straight-through traffic on the same street may share a junction, anything turning needs it to itself */
function claim(k,now){let l=life.locks.get(k.node);if(!l)life.locks.set(k.node,l=[]);for(let i=l.length-1;i>=0;i--){const h=l[i];if(!h.k.r||h.t<now||Math.hypot(h.k.x-h.p[0],h.k.z-h.p[1])>h.gone&&h.in||(Math.hypot(h.k.x-h.p[0],h.k.z-h.p[1])<5&&(h.in=true),false))l.splice(i,1)}
  const me=l.find(h=>h.k==k);if(me)return true;const ax=Math.abs(Math.cos(k.h))>.7?1:0,tn=k.bend>.45;if(l.length&&!l.every(h=>h.ax==ax&&!h.tn&&!tn))return false;l.push({k,ax,tn,h:k.h,p:k.npt,t:now+9,gone:k.hold-.5,in:false});return true}
function live(dt,cx,cz){
  if(!life)return;const w=W,{cars,im,folk,pm,ps,tram,locks,NW}=life,big=life.first,now=U.t.value+(life.extra=(life.extra||0)+dt);life.first=false;if(big)locks.clear();
  for(const l of w.lens)l.mt.color.set(phase(l.ns)==2-l.c?['#ff2414','#ffa012','#12ffa0'][l.c]:'#0c0c0c').multiplyScalar(phase(l.ns)==2-l.c?2.1:1);
  const park=k=>{k.r=null;k.x=k.z=1e6;k.v=0},J=9;
  for(const k of cars){
    if(!k.r||big||Math.hypot(k.x-cx,k.z-cz)>340){if(!big&&k.again>now)continue;k.again=now+.4;park(k);const n=pickSeg(cx,cz,big?20:130,big?300:320,r=>r.k>=2&&r.L>30);if(!n)continue;
      k.lane=Math.random();const d=n.r.one?1:Math.random()>.5?1:-1,s=clamp(n.s,J+1,n.r.L-J-1),p=onWay(k,n.r,s,d),D=Math.hypot(p.x-cx,p.z-cz);if(D<24||!big&&D<250&&inView(p.x,p.z,cx,cz)||cars.some(q=>q.r&&Math.hypot(q.x-p.x,q.z-p.z)<11))continue;
      Object.assign(k,{r:n.r,s,d,h:p.h,x:p.x,z:p.z,v:6,nxt:undefined,wait:0,from:null,after:0,bend:0,node:null})}
    const r=k.r,left=k.d>0?r.L-k.s:k.s,fx=Math.sin(k.h),fz=Math.cos(k.h);let want=r.k==3?14:r.half<4.4?9:11.5,yieldTo=false;if(left<34)plan(k);
    if(k.bend>.45&&left<20)want=Math.min(want,(k.nxt?.back?2.6:4.6)+Math.max(0,left-9)*.55);if(k.after>0)want=Math.min(want,5);
    const ahead=(x,z)=>{const a=x-k.x,b=z-k.z;return[a*fx+b*fz,Math.abs(a*fz-b*fx)]};
    let gone=false;for(const q of cars){if(q==k||!q.r)continue;if(k.i>q.i&&Math.abs(q.x-k.x)+Math.abs(q.z-k.z)<4.2&&(Math.hypot(k.x-cx,k.z-cz)>45||!inView(k.x,k.z,cx,cz))){gone=true;break}const[f,s]=ahead(q.x,q.z),same=Math.cos(q.h-k.h);if(f<=0||f>32)continue;if(same>.3&&s<1.75){want=Math.min(want,Math.max(0,(f-6.8)*.75));if(f<6)k.v=Math.min(k.v,q.v*.8)}else if(same>-.75&&same<=.3&&f<9&&s<2.6&&(k.i>q.i||q.v<.3)&&k.wait<5){want=Math.min(want,Math.max(0,(f-6)*.8));yieldTo=true}}
    if(gone){park(k);continue}
    /* never drive the nose into another car: stop, and if nobody is looking a jam that lasts is cleared away */
    let nose=false;{const X=k.x+fx*2.5,Z=k.z+fz*2.5;for(const q of cars){if(q==k||!q.r||Math.abs(q.x-X)+Math.abs(q.z-Z)>6)continue;const s=Math.sin(q.h),c=Math.cos(q.h);for(const o of[-1.5,0,1.5])if(Math.hypot(q.x+s*o-X,q.z+c*o-Z)<1.75){nose=true;break}if(nose)break}}
    if(nose){k.nose=(k.nose||0)+dt;if(k.nose>3&&(!inView(k.x,k.z,cx,cz)||Math.hypot(k.x-cx,k.z-cz)>110)){k.nose=0;park(k);k.again=now+2;continue}if(k.nose<11){want=0;k.v=Math.min(k.v,1.2);if(k.v<=1.2)k.v=0}}else k.nose=0;
    for(const q of folk){if(q.hide||q.kind==2||q.act=='sit')continue;const[f,s]=ahead(q.x,q.z);if(f>0&&f<24&&s<1.7)want=Math.min(want,Math.max(0,(f-4.6)*.7))}
    if(mode!='intro'){const[f,s]=ahead(bike.x,bike.z);if(f>0&&f<17&&s<1.7)want=Math.min(want,Math.max(0,(f-4.4)*.8))}
    let jam=false;for(const q of life.extraCars){const[f,s]=ahead(q.x,q.z);if(f>0&&f<24&&s<1.95){const w2=Math.max(0,(f-7)*.75);if(w2<want){want=w2;jam=true}}}k.jam=jam&&k.v<.4?(k.jam||0)+dt:0;if(k.jam>5&&(k.jam>25||!inView(k.x,k.z,cx,cz)||Math.hypot(k.x-cx,k.z-cz)>90)){k.jam=0;park(k);k.again=now+3;continue}
    if(tram)for(const t of tram.cars){const[f,s]=ahead(t.position.x,t.position.z);if(Math.abs(Math.cos(t.rotation.y-k.h))<.8&&f>0&&f<13&&s<10||k.bend>.45&&left<13&&left>5&&Math.hypot(t.position.x-k.npt[0],t.position.z-k.npt[1])<20)want=Math.min(want,Math.max(0,Math.min((f-7)*.7,k.bend>.45?(left-8)*.7:99)))}
    for(const j of w.mids.get(r)||[]){const f=(j.s-k.s)*k.d;if(f<j.half+13&&f>j.half+1.2&&k.wait<12){const sv=[k.node,k.npt,k.hold,k.bend];k.node=j.id;k.npt=j.p;k.hold=j.half+4.2;k.bend=0;const ok=claim(k,now);[k.node,k.npt,k.hold,k.bend]=sv;if(!ok){want=Math.min(want,Math.max(0,(f-j.half-4.2)*.8));yieldTo=true}}}
    let red=false;for(const g of w.signals.get(r)||[]){if(g.d!=k.d)continue;const f=(g.s-k.s)*k.d-2.7;if(f>-1&&f<28&&(phase(g.ns)==0||phase(g.ns)==1&&f>7)){want=Math.min(want,Math.max(0,f*.8));red=true}}
    if(!red&&k.node&&left<k.hold+9&&left>k.hold-3&&k.arms.length>2&&k.wait<12&&!claim(k,now)){want=Math.min(want,Math.max(0,(left-k.hold)*.8));yieldTo=true}
    k.wait=k.v<.5&&yieldTo?k.wait+dt:Math.max(0,k.wait-dt*2);k.v+=clamp(want-k.v,-11*dt,2.8*dt);if(k.v<.02)k.v=0;k.s+=k.v*dt*k.d;if(k.after>0)k.after-=k.v*dt;
    let L=k.d>0?r.L-k.s:k.s,A;
    if(L<=0){plan(k);const n=k.nxt,c=k.ctl;k.from={r:k.r,d:k.d,c};k.s0=n.s;k.r=n.r;k.d=n.d;if(n.back&&Math.hypot(k.x-cx,k.z-cz)>70){park(k);continue}k.s=n.s-L*n.d;k.after=J;k.nxt=undefined;k.bend=0;k.node=null;L=k.d>0?k.r.L-k.s:k.s}
    const done=k.from?(k.s-k.s0)*k.d:1e9;let P0,P1,c,t=null;
    if(k.from&&done<J){t=.5+done/J/2;P0=onWay(k,k.from.r,k.from.d>0?k.from.r.L-J:J,k.from.d);P1=onWay(k,k.r,k.s0+J*k.d,k.d);c=k.from.c}else{if(done>=J)k.from=null;if(L<J&&k.nxt){t=.5-L/J/2;P0=onWay(k,k.r,k.d>0?k.r.L-J:J,k.d);P1=onWay(k,k.nxt.r,k.nxt.s+J*k.nxt.d,k.nxt.d);c=k.ctl}}
    if(t!==null){const u=1-t,X=u*u*P0.x+2*u*t*c[0]+t*t*P1.x,Z=u*u*P0.z+2*u*t*c[1]+t*t*P1.z,dx=u*(c[0]-P0.x)+t*(P1.x-c[0]),dz=u*(c[1]-P0.z)+t*(P1.z-c[1]);A={x:X,z:Z,h:Math.hypot(dx,dz)>.05?Math.atan2(dx,dz):k.h}}else A=onWay(k,k.r,k.s,k.d);
    k.x=A.x;k.z=A.z;k.h=big?A.h:turn(k.h,A.h,Math.min(1,dt*9));{const sp=k.v*dt/KINDS[k.kind].wr;k.spin=(k.spin+sp)%TAU;k.brake=want<k.v-.4||k.v<.3?1:0;k.steer=clamp(turn(0,k.h-(k.h0??k.h),1)/Math.max(dt,.001)*.35/Math.max(1,k.v*.3),-.5,.5)*.3+(k.steer||0)*.7;k.h0=k.h}}
  const walkable=r=>r.k>=2||r.mall,onRoad=(x,z)=>{const e=w.near(x,z,r=>r.k>=1);return e&&e.edge<.2};life.tick=(life.tick||0)+1;
  const rail=(x,z)=>w.track.slice(0,4).some(({p})=>{for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);if(Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<1.9)return true}return false});
  const taken=(x,z,f,g=1.1)=>life.heroes.some(q=>Math.hypot(q.x-x,q.z-z)<g+1.9)||folk.some(q=>q!=f&&!q.hide&&Math.hypot(q.x-x,q.z-z)<g),crowd=(x,z,f,g,n)=>{let c=0;for(const q of folk)if(q!=f&&!q.hide&&Math.hypot(q.x-x,q.z-z)<g&&++c>=n)return true;return false},wrap=(f,o)=>{Object.assign(f,{hide:false,down:0,act:'stand',pal:null,guard:false,jog:false,seat:null,held:0,stop:false,e:undefined,posed:false,go:0,shop:null,item:null,job:'',jw:0,arm:null},o);dress(f,pm);pm.data[f.i*ROW*4+RB*4+11]=0};
  for(const f of folk){const far=Math.hypot(f.x-cx,f.z-cz);
    if(big||f.hide&&!(f.again>now)||!f.hide&&(!f.set||far>(f.kind==2?230:140))){f.set=true;f.hide=true;f.again=now+1+Math.random()*2;const fresh=(x,z,lo)=>{const D=Math.hypot(x-cx,z-cz);return D<(f.kind==2?225:135)&&(big?D>lo:D>85||D>30&&!inView(x,z,cx,cz))};
      if(f.kind==2&&dim()&&f.i%5);else if(f.kind==2){const b=w.beach.length?w.beach[clamp(((cz+w.hz+(Math.random()-.5)*400)/(2*w.hz)*w.beach.length)|0,0,w.beach.length-1)]:null;
        if(b&&fresh(b[0],b[1],4)&&!taken(b[0],b[1],f,5)&&!crowd(b[0],b[1],f,16,3)){const q=Math.random(),act=q<.38?'lie':q<.62?'walk':'stand',x=act=='walk'?w.shoreAt(b[1])-9-Math.random()*16:b[0],mate=act=='stand'&&Math.random()<.6?folk.find(m=>m!=f&&m.kind==2&&!m.hide&&m.act=='stand'&&!m.pal&&!m.guard&&Math.hypot(m.x-cx,m.z-cz)<200&&(big||!inView(m.x,m.z,cx,cz))):null;
          if(!w.wet(x,b[1])||act!='walk'){wrap(f,{x,z:b[1],y:0,act,jog:act=='walk'&&Math.random()<.25,h:act=='lie'?-Math.PI/2+(Math.random()-.5)*.5:Math.random()*TAU,d:Math.random()>.5?1:-1,off:w.shoreAt(b[1])-x});if(mate)pair(f,mate)}}}
      else if(f.kind==1&&w.guards.length&&f.i-NW<3){const g=w.guards.filter(q=>!taken(q[0],q[1],f,2)).sort((a,b)=>Math.hypot(a[0]-cx,a[1]-cz)-Math.hypot(b[0]-cx,b[1]-cz))[0];if(g&&Math.hypot(g[0]-cx,g[1]-cz)<220)wrap(f,{x:g[0],z:g[1],y:0,h:Math.PI/2+(Math.random()-.5)*.8,guard:true})}
      else if(f.kind==1&&w.seats.length&&f.i%5<2){for(let q=0;q<12&&f.hide;q++){const g=w.seats[Math.random()*w.seats.length|0];if(fresh(g[0],g[1],1.5)&&!taken(g[0],g[1],f,.45)&&!crowd(g[0],g[1],f,14,3))wrap(f,{x:g[0],z:g[1],h:g[2],y:g[3]||.15,act:'sit'})}}
      else for(let q=0;q<4&&f.hide;q++){const n=pickSeg(cx,cz,big?3:40,130,walkable);if(!n||n.r.L<8)continue;if(!w.shopAt.has(hash(n.x,n.z))&&Math.random()>(f.kind?.25:.5))continue;
        const r=n.r,sd=Math.random()>.5?1:-1,o=r.mall?(Math.random()-.5)*Math.max(1.4,r.half*2-6):r.half+(f.kind?2.3+Math.random()*.8:1.6+Math.random()*(r.k==3?1.7:1.3)),p=w.at(r,n.s),k=r.mall?1:sd,x=p.x-Math.cos(p.h)*k*o,z=p.z+Math.sin(p.h)*k*o;
        if(onRoad(x,z)||w.inside(x,z)||!fresh(x,z,2.5)||taken(x,z,f,4)||crowd(x,z,f,15,3)||w.near2(x,z,.55)||rail(x,z))continue;
        const jog=f.kind==0&&f.i%6==0&&(/esplanade|oceanway/i.test(r.t.name||'')||r.half<2.2&&w.shoreAt(z)-x<140);wrap(f,{r,s:n.s,sd,o,x,z,jog,h:f.kind?Math.atan2(p.x-x,p.z-z)+(Math.random()-.5)*2.4:p.h,d:Math.random()>.5?1:-1,y:r.mall?.05:.15});f.rv=jog?2.5+Math.random()*.6:f.v;
        if(f.kind==1&&Math.random()<.4){const m=folk.find(g=>g!=f&&g.kind==1&&!g.hide&&g.act=='stand'&&!g.pal&&!g.guard&&Math.hypot(g.x-cx,g.z-cz)<125&&(big||!inView(g.x,g.z,cx,cz)));if(m)pair(f,m)}}}
    if(f.hide){f.x=f.z=1e6;continue}if(f.down>0){f.down-=dt;f.go=0;const q=Math.exp(-3*dt),X=f.x+(f.fx||0)*dt,Z=f.z+(f.fz||0)*dt;f.fx*=q;f.fz*=q;if(!w.inside(X,Z)){f.x=X;f.z=Z}if(f.down<=0)f.act=f.was||'stand';continue}if(f.trip>0)f.trip-=dt;if(f.kind==0){if(f.shop){visit(f,dt);continue}if(f.item&&life.tick>f.drop&&!inView(f.x,f.z,cx,cz)){f.item=null;f.job=''}if(!big&&(life.tick+f.i*7)%45==0)lure(f,now)}const x0=f.x,z0=f.z;
    if(f.kind==0){const p=w.at(f.r,f.s),k=f.r.mall?1:f.sd,X=p.x-Math.cos(p.h)*k*f.o,Z=p.z+Math.sin(p.h)*k*f.o,dx=X-f.x,dz=Z-f.z,lag=Math.hypot(dx,dz),mx=f.rv*1.3*dt;
      if((life.tick+f.i)%8==0&&f.s>12&&f.s<f.r.L-12){const p2=w.at(f.r,f.s+f.d*4),X2=p2.x-Math.cos(p2.h)*k*f.o,Z2=p2.z+Math.sin(p2.h)*k*f.o,n2=w.near(X2,Z2,r=>r.k>=2);if(n2&&n2.edge<-.25){f.d*=-1;if((f.back=(f.back||0)+1)>1&&!inView(f.x,f.z,cx,cz)){f.back=0;f.set=false}}}   // the path ahead runs onto a road: turn back
      let stop=false;const e=(life.tick+f.i)%4==0?w.near(f.x+Math.sin(f.h)*1.1,f.z+Math.cos(f.h)*1.1,r=>r.k>=2):f.e;f.e=e;const here=w.near(f.x,f.z,r=>r.k>=2);
      if(e&&e.edge<0&&(!here||here.edge>0)){for(const c of cars){if(!c.r||c.v<1)continue;const a=f.x-c.x,b=f.z-c.z,q=a*Math.sin(c.h)+b*Math.cos(c.h);if(q>-3&&q<6+c.v*2.4&&Math.abs(a*Math.cos(c.h)-b*Math.sin(c.h))<6){stop=(f.held=(f.held||0)+dt)<7;break}}}else f.held=0;
      if(!stop&&here&&here.edge<1)for(const c of cars){if(!c.r)continue;const a=f.x+Math.sin(f.h)*.9-c.x,b=f.z+Math.cos(f.h)*.9-c.z;if(Math.abs(a*Math.sin(c.h)+b*Math.cos(c.h))<2.7&&Math.abs(a*Math.cos(c.h)-b*Math.sin(c.h))<1.25){stop=(f.held=(f.held||0)+dt)<9;break}}   // wait at the kerb for cars
      if(!stop){if(lag<2.2)f.s+=f.rv*f.d*dt;if(f.s<=0||f.s>=f.r.L){f.s=clamp(f.s,0,f.r.L);const r0=f.r;if(!nextWay(f,q=>walkable(q)&&q.L>8))f.d*=-1;if(f.r!=r0){f.o=f.r.mall?(Math.random()-.5)*Math.max(1.4,f.r.half*2-6):f.r.half+1.6+Math.random()*1.3;const q=w.at(f.r,f.s),lx=-Math.cos(q.h),lz=Math.sin(q.h);f.sd=(f.x-q.x)*lx+(f.z-q.z)*lz>=0?1:-1;if(!f.r.mall){const m=w.at(f.r,f.r.L/2);if(rail(m.x-Math.cos(m.h)*f.sd*f.o,m.z+Math.sin(m.h)*f.sd*f.o))f.sd*=-1}}}
        if(lag>.001){const m=Math.min(1,mx/lag);f.x+=dx*m;f.z+=dz*m;if(lag>.02)f.h=turn(f.h,Math.atan2(dx,dz),Math.min(1,dt*7))}}
      f.stop=stop;f.ty=w.floor(f.x,f.z);f.y=lerp(f.y,f.ty,Math.min(1,dt*10));if(w.inside(f.x,f.z)){f.set=false;f.hide=true;f.again=now;continue}}
    else if(f.act=='walk'){const v=f.jog?2.7:f.v,nz=f.z+f.d*v*dt,nx=lerp(f.x,w.shoreAt(nz)-f.off,Math.min(1,dt));if(Math.abs(nz)>w.hz-30||w.inside(nx,nz)||w.wet(nx,nz))f.d*=-1;else{f.x=nx;f.z=nz}f.h=turn(f.h,f.d>0?0:Math.PI,Math.min(1,dt*3))}
    if(mode=='ride'&&!street.on&&f.act!='sit'&&f.act!='lie'){const dx=f.x-cx,dz=f.z-cz,d=Math.hypot(dx,dz)||1,R0=1.7;if(d<R0){const sx=Math.cos(bike.h),sz=-Math.sin(bike.h),sd=dx*sx+dz*sz>=0?1:-1,k=Math.min(R0-d,3*dt);if(!w.inside(f.x+sx*sd*k,f.z+sz*sd*k)){f.x+=sx*sd*k;f.z+=sz*sd*k}}}
    const g=dt>0?Math.min(4,Math.hypot(f.x-x0,f.z-z0)/dt):0;f.go=big?0:lerp(f.go,g,Math.min(1,dt*12))}
  if(!big&&dt>0)jostle(dt,cx,cz);staffStep(dt);surfers(dt,cx,cz,big);smashStep(dt);riders();drawFleet([cars,life.lot,life.extraCars]);drawFolk(pm,life.drawn,ps,dt,cx,cz);
  if(tram){const e=26,dir=Math.sign(tram.v)||1;tram.dir=dir;let sp=10;const hd=tram.cars[dir>0?3:0].position,h=tram.cars[dir>0?3:0].rotation.y+(dir>0?0:Math.PI),seen=(x,z)=>{const a=x-hd.x,b=z-hd.z,f=a*Math.sin(h)+b*Math.cos(h);if(f>3&&f<26&&Math.abs(a*Math.cos(h)-b*Math.sin(h))<2.4)sp=Math.min(sp,Math.max(.01,(f-9)*.6))};
    if(!big){if(mode!='intro')seen(bike.x,bike.z);for(const k of cars)if(k.r)seen(k.x,k.z);for(const f of folk)if(!f.hide&&f.kind==0)seen(f.x,f.z)}
    const to=Math.min(sp,Math.max(1.2,(dir>0?tram.L-e-tram.s:tram.s-e)*.35));tram.v=dir*Math.max(.01,Math.abs(tram.v)+clamp(to-Math.abs(tram.v),-4*dt,1.2*dt));tram.s+=tram.v*dt;if(tram.s>tram.L-e||tram.s<e){tram.v=-dir*.01;tram.s=clamp(tram.s,e,tram.L-e)}
    tram.cars.forEach((o,i)=>{let d=tram.s+(i-1.5)*11.75;for(let j=1;j<tram.p.length;j++){const a=tram.p[j-1],b=tram.p[j],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<=l||j==tram.p.length-1){o.position.set(lerp(a[0],b[0],d/l),0,lerp(a[1],b[1],d/l));o.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);break}d-=l}})}
}
