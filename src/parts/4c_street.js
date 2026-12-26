/* ===== 4c. ON THE STREET: three characters, walking, driving, crashes, police. The player is seen from behind. ===== */
const CREW=[
  {name:'Kai',who:11,size:1.02,job:'Surfer. Fastest on a motorbike',top:null,legs:null,run:1.12,bike:1.12,car:1,tough:1,ui:'#2ec4b6'},
  {name:'Jess',who:12,size:1.0,job:'Street racer. Best behind the wheel',top:null,legs:null,run:1,bike:1,car:1.14,tough:1,ui:'#ff5a36'},
  {name:'Marco',who:13,size:1.04,job:'Mechanic. Hard to knock down',top:null,legs:null,run:.93,bike:.96,car:1,tough:1.7,ui:'#ffc53d'}];
const street={on:false,i:2,yaw:0,pit:.16,still:0,cash:0,stars:0,hid:0,bust:0,cops:[],out:null,swap:null,way:null,gps:null,gpsT:0,shake:0,rude:0,near:null,zoom:1,cam:null,dist:4,crash:0};
const me=()=>life.heroes[street.i],stick={x:0,y:0,gas:0,brake:0,run:0},spd2=v=>Math.hypot(v.vx||0,v.vz||0);

/* ---- finding the way: one road network for the map line, the police and the mission ---- */
function roadNet(){if(W.net)return W.net;const N=new Map,nd=p=>{const k=key(p);let n=N.get(k);if(!n)N.set(k,n={x:p[0],z:p[1],e:[],id:N.size,ok:false});return n},ok=p=>Math.abs(p[0])<W.hx-30&&Math.abs(p[1])<W.hz-30;
  for(const r of W.roads)if(r.k>=2)for(let i=1;i<r.pts.length;i++){if(!ok(r.pts[i-1])||!ok(r.pts[i]))continue;const a=nd(r.pts[i-1]),b=nd(r.pts[i]),l=r.cum[i]-r.cum[i-1],c=l*(r.k==3?.85:1);a.e.push([b,c,r]);b.e.push([a,c,r])}
  const all=[...N.values()];let best=[];const seen=new Set;for(const n of all){if(seen.has(n))continue;const q=[n];seen.add(n);for(let i=0;i<q.length;i++)for(const[m]of q[i].e)if(!seen.has(m)){seen.add(m);q.push(m)}if(q.length>best.length)best=q}
  best.forEach(n=>n.ok=true);return W.net={all:best,at:N}}
/* the two corners of the piece of road you are on */
function endsOf(x,z){const net=roadNet(),q=W.near(x,z,r=>r.k>=2);if(q&&q.d<40){const r=q.r;let i=1;while(i<r.pts.length-1&&r.cum[i]<q.s)i++;const L=[r.pts[i-1],r.pts[i]].map(p=>net.at.get(key(p))).filter(n=>n?.ok);if(L.length)return L}const n=nodeBy(x,z);return n?[n]:[]}
function nodeBy(x,z){let b=null,d=1e18;for(const n of roadNet().all){const q=(n.x-x)**2+(n.z-z)**2;if(q<d){d=q;b=n}}return b}
let stamp=0;
function route(ax,az,bx,bz,h0){
  const As=endsOf(ax,az),Bs=endsOf(bx,bz);let B=Bs[0];if(!As.length||!B)return null;
  /* already on the same piece of road: go straight there */
  if(As.length==Bs.length&&As.every(n=>Bs.includes(n))&&(As.length>1||Math.hypot(bx-ax,bz-az)<30)){const l=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(l/5)),P=[];for(let k=0;k<=n;k++)P.push([lerp(ax,bx,k/n),lerp(az,bz,k/n),5]);return P}
  stamp++;const H=[],h=n=>Math.hypot(n.x-B.x,n.z-B.z)*.85,push=n=>{let i=H.push(n)-1;while(i){const q=(i-1)>>1;if(H[q].f<=H[i].f)break;[H[q],H[i]]=[H[i],H[q]];i=q}},pop=()=>{const t=H[0],l=H.pop();if(H.length){H[0]=l;for(let i=0;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1].f<H[c].f)c++;if(H[c].f>=H[i].f)break;[H[c],H[i]]=[H[i],H[c]];i=c}}return t};
  for(const A of As){const d=Math.hypot(A.x-ax,A.z-az);A.st=stamp;A.g=d+(h0!==undefined&&d>3&&((A.x-ax)*Math.sin(h0)+(A.z-az)*Math.cos(h0))<0?45:0);A.f=A.g+h(A);A.from=null;A.dn=0;push(A)}
  while(H.length){const n=pop();if(n.dn==stamp)continue;n.dn=stamp;if(Bs.includes(n)){B=n;break}for(const[m,l,r]of n.e){const g=n.g+l;if(m.st==stamp&&m.g<=g)continue;m.st=stamp;m.g=g;m.f=g+h(m);m.from=n;m.via=r;push(m)}}
  if(B.dn!=stamp)return null;const L=[];for(let n=B;n;n=n.from)L.push([n.x,n.z,n.via?.half||5]);L.reverse();
  /* do not drive back to a corner you have already passed */
  while(L.length>1){const[a,b]=L,dx=b[0]-a[0],dz=b[1]-a[1];if((ax-a[0])*dx+(az-a[1])*dz>0&&Math.abs((ax-a[0])*dz-(az-a[1])*dx)/(Math.hypot(dx,dz)||1)<14)L.shift();else break}
  L.unshift([ax,az,L[0][2]]);L.push([bx,bz,L.at(-1)[2]]);const P=[];for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/5));for(let k=0;k<n;k++)P.push([lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n),b[2]])}P.push(L.at(-1));
  return P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)];return[(a[0]+p[0]*2+b[0])/4,(a[1]+p[1]*2+b[1])/4,p[2]]})}
/* a quiet straight piece of road, so far from a point: always the same choice on the same map */
function spotNear(x,z,lo,hi,seed=1,want){const L=[];for(const r of W.roads){if(r.k<2||r.L<44)continue;for(let s=20;s<r.L-18;s+=24){const p=W.at(r,s),d=Math.hypot(p.x-x,p.z-z);if(d<lo||d>hi||Math.abs(p.x)>W.hx-90||Math.abs(p.z)>W.hz-90)continue;const n=nodeBy(p.x,p.z);if(Math.hypot(n.x-p.x,n.z-p.z)>90)continue;
    if(Math.cos(W.at(r,s-9).h-W.at(r,s+9).h)<.985)continue;const h=p.h,o=r.half+1.3,X=p.x+Math.cos(h)*o,Z=p.z-Math.sin(h)*o;if(W.inside(X,Z)||W.wet(X,Z)||W.inside(p.x,p.z))continue;L.push({r,s,x:p.x,z:p.z,h,px:X,pz:Z,half:r.half,q:rand(p.x*.13+p.z*.31+seed)+(want?want({...p,half:r.half}):0)})}}
  L.sort((a,b)=>b.q-a.q);return L[0]||(hi<4000?spotNear(x,z,lo*.5,hi*1.6+40,seed,want):null)}

/* ---- the cast ---- */
function makeCast(NP,pm){const c=new T.Color,H=CREW.map((k,n)=>{const f={hero:true,n,i:NP+n,who:k.who,x:0,y:.15,z:0,h:0,sz:k.size,go:0,mix:0,ph:0,it:Math.random(),idle:[5,6,9][n],clip:4,look:0,act:'stand',hide:false,posed:false,vy:0,air:0,hp:100,hurt:0,car:null,down:0,punch:0},o=f.i*ROW*4+RB*4,B=PB.bodies[k.who];
    const set=(q,col,ref)=>{if(!col||!ref){pm.data[q]=-1;return}c.set(col);pm.data[q]=c.r/ref;pm.data[q+1]=c.g/ref;pm.data[q+2]=c.b/ref};set(o,k.top,B.r[0]);pm.data[o+3]=k.who;set(o+4,k.legs,B.r[1]);return f});
  const riders=[...Array(7)].map((_,n)=>{const f={i:NP+3+n,rider:true,x:0,y:0,z:0,h:0,kind:9,v:1,act:'moto',hide:true};dress(f,pm);f.sz=1;f.phone=f.boardOn=false;f.act='moto';return f});const guests=[0,1,2].map(n=>{const f={i:NP+10+n,guest:true,x:9e5,y:0,z:9e5,h:0,kind:1,v:1,act:'stand',hide:true,go:0,mix:0,ph:0,idle:5,clip:4,look:0};dress(f,pm);f.sz=1;f.phone=f.boardOn=false;if(n){f.who=PB.bodies.findIndex(b=>b.n==(n==1?'blond':'afro'));f.sz=n==1?1.03:1;const o=f.i*ROW*4+RB*4;pm.data[o]=pm.data[o+4]=-1;pm.data[o+3]=f.who}return f});return{H,riders,guests}}
/* bend an arm or leg so that the hand or foot reaches a point */
function reach(A,k,S,to,l1,l2,px,py,pz,wide){let x=to[0]-S[0],y=to[1]-S[1],z=to[2]-S[2],D=Math.hypot(x,y,z)||1e-3;const ux=x/D,uy=y/D,uz=z/D,L=Math.min(D,(l1+l2)*.996),a=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-a*a)),q=px*ux+py*uy+pz*uz;px-=q*ux;py-=q*uy;pz-=q*uz;const pl=Math.hypot(px,py,pz)||1;px/=pl;py/=pl;pz/=pl;
  const ex=ux*a+px*h,ey=uy*a+py*h,ez=uz*a+pz*h,s=k<4?(k<2?1:-1)*wide:0,w=(i,x,y,z,c)=>{const l=Math.hypot(x,y,z)||1,o=LD(i);A[o]=x/l-c;A[o+1]=y/l;A[o+2]=z/l};w(k,ex,ey,ez,s);w(k+1,ux*L-ex,uy*L-ey,uz*L-ez,s*.55)}
const lenOf=(B,a,b)=>Math.hypot(B.j[a][0]-B.j[b][0],B.j[a][1]-B.j[b][1],B.j[a][2]-B.j[b][2]),tip=(A,k,a)=>{A[k*4]=Math.sin(a/2);A[k*4+1]=A[k*4+2]=0;A[k*4+3]=Math.cos(a/2)};
const SEATY=.13,SEATZ=-.27;
function rideMoto(A,B){tip(A,0,.30);tip(A,1,.46);tip(A,2,.60);tip(A,3,.30);tip(A,4,.02);tip(A,5,.55);tip(A,6,.55);for(const k of[7,8,9,10])tip(A,k,0);A[PF-3]=A[PF-2]=A[PF-1]=0;pose(B,A,null,0);
  const a1=lenOf(B,'lsh','lel'),a2=lenOf(B,'lel','lwr'),b1=lenOf(B,'lhip','lkn'),b2=lenOf(B,'lkn','lan'),dy=.857-B.j.hips[1];for(const s of[1,-1]){reach(A,s>0?0:2,BP[s>0?6:10],[s*.335,1.075-SEATY-dy,.27-SEATZ],a1,a2,s*.42,-.85,-.25,B.wide);reach(A,s>0?4:6,BP[s>0?13:17],[s*.215,.445-SEATY-dy,-.19-SEATZ],b1,b2,s*.22,.2,1,0)}}
function swing(A,B,t){pose(B,A,null,0);const k=Math.sin(clamp(t/.42,0,1)*Math.PI),S=BP[10],a1=lenOf(B,'rsh','rel'),a2=lenOf(B,'rel','rwr');reach(A,2,S,[lerp(-.22,-.02,k),lerp(1.12,1.42,k),lerp(.22,.66,k)],a1,a2,-.8,-.5,-.1,B.wide)}

/* place everybody: each character starts beside their own ride */
const ride0=[{kind:MOTO,col:'#c9361f'},{kind:0,col:'#b3231c'},{kind:3,col:'#24405c'}];
function clearLot(x,z,d){for(let i=life.lot.length-1;i>=0;i--){const c=life.lot[i];if(Math.hypot(c.x-x,c.z-z)<d)takeLot(c)}}
function takeLot(c){const i=life.lot.indexOf(c);if(i>=0)life.lot.splice(i,1);const L=W.solid.get(hash(c.x,c.z));if(L){const j=L.findIndex(o=>!o[2]&&Math.abs(o[0]-c.x)<.01&&Math.abs(o[1]-c.z)<.01);if(j>=0)L.splice(j,1)}}
const newCar=o=>{const v={vx:0,vz:0,v:0,y:.02,rx:0,rz:0,w:0,steer:0,spin:0,hp:100,driver:null,...o};life.extraCars.push(v);return v};
function park(v,p,side=1){const o=p.half-(v.kind==MOTO?.7:1.15);clearLot(p.x+Math.cos(p.h)*o,p.z-Math.sin(p.h)*o,6.4);Object.assign(v,{x:p.x+Math.cos(p.h)*o,z:p.z-Math.sin(p.h)*o,h:p.h,vx:0,vz:0,w:0,hp:100,driver:null,rx:0,rz:0,steer:0})}
function stand(f,p,along=0){f.top=null;f.fly=false;f.air=f.vy=0;f.x=p.px+Math.sin(p.h)*along;f.z=p.pz+Math.cos(p.h)*along;f.h=p.h+Math.PI/2+Math.PI;f.car=null;f.hide=false;f.act='stand';f.go=0;f.down=0;f.y=f.gy=ground(f.x,f.z)}
function castPlaces(){const H=W.home,sea=p=>clamp(1-(W.shoreAt(p.z)-p.x)/500,0,1)*.8,a=spotNear(H.x,H.z,0,90,3),b=spotNear(a.x,a.z,260,560,5,sea),c=spotNear(a.x,a.z,260,620,9,p=>Math.hypot(p.x-b.x,p.z-b.z)>240?.7:0);W.spots=[b,c,a];
  life.extraCars=life.extraCars.filter(v=>!v.own);W.spots.forEach((p,n)=>{const f=life.heroes[n];f.home=p;const v=newCar({...ride0[n],own:true,hero:true});park(v,p);f.ride=v;stand(f,p,-.6)});sidePlaces();dealPlaces();craftPlaces();gangPlaces();kitPlaces()}

/* ---- what is solid ---- */
function deep(x,z){if(!W.wet(x,z)||deckAt(x,z)!==null)return false;const n=W.near(x,z,r=>r.k>0);if(n&&n.edge<0)return false;const d=W.shoreAt(z)-x;return d<-4||d>3&&!((W.near(x,z)?.edge??9)<.5)}
const ground=(x,z)=>deckAt(x,z)??W.floor(x,z);
/* each wheel finds its own ground, so the body tips over kerbs and bounces on its springs */
function springs(v,dt){const k=KINDS[v.kind],s=Math.sin(v.h),c=Math.cos(v.h),at=(a,b)=>ground(v.x+c*a+s*b,v.z-s*a+c*b),A=k.axle[0],B=k.axle[1],w=k.moto?0:k.W/2-.14,fl=at(w,A),bl=at(w,B),fr=w?at(-w,A):fl,br=w?at(-w,B):bl,q=Math.min(1,dt*11);dt=Math.min(dt,.04);
  v.tx=lerp(v.tx||0,((bl+br)-(fl+fr))/2/(A-B),q);v.tz=w?lerp(v.tz||0,((fl+bl)-(fr+br))/2/(2*w),q):0;v.hv=(v.hv||0)+((((fl+bl+fr+br)/4)-v.y)*230-(v.hv||0)*19)*dt;v.y+=v.hv*dt;const m=Math.min(fl,bl,fr,br)-.02;if(v.y<m){v.y=m;v.hv=0}}
const circles=v=>{const k=KINDS[v.kind];if(k.balls)return k.balls;if(k.moto)return[[.62,.34],[-.62,.34]];const r=k.W*.49;return[[k.L/2-r,r],[0,r],[-k.L/2+r,r]]};
/* pushes a circle out of walls, posts and the tram; calls hit(nx,nz,depth) for each */
function walls(x,z,r,hit,open){
  const cells=new Set([hash(x-r,z-r),hash(x+r,z-r),hash(x-r,z+r),hash(x+r,z+r)]),seen=new Set;let on=null;
  if(!open)for(const c of cells)for(const b of W.bgrid.get(c)||[]){if(seen.has(b)||b.low>3||x<b.bb[0]-r||x>b.bb[1]+r||z<b.bb[2]-r||z>b.bb[3]+r)continue;seen.add(b);const P=b.p;let bd=1e9,bx=0,bz=0,ins=false;
    for(let i=0,j=P.length-1;i<P.length;j=i++){const A=P[j],B=P[i],dx=B[0]-A[0],dz=B[1]-A[1],t=clamp(((x-A[0])*dx+(z-A[1])*dz)/(dx*dx+dz*dz||1),0,1),qx=A[0]+dx*t-x,qz=A[1]+dz*t-z,d=qx*qx+qz*qz;if(d<bd){bd=d;bx=qx;bz=qz}if((B[1]>z)!=(A[1]>z)&&x<(A[0]-B[0])*(z-B[1])/(A[1]-B[1])+B[0])ins=!ins}
    const d=Math.sqrt(bd);if(!ins&&d>=r)continue;if(on===null){const n=W.near(x,z,q=>q.k>0);on=!!(n&&n.edge<0)}if(on)continue;const l=d||1;ins?hit(bx/l,bz/l,d+r):hit(-bx/l,-bz/l,r-d)}
  for(const c of cells)for(const o of W.solid.get(c)||[]){if(!o[2])continue;const dx=x-o[0],dz=z-o[1],d=Math.hypot(dx,dz),R0=o[2]*.8+r;if(d<R0)hit(d?dx/d:1,d?dz/d:0,R0-d,o)}
  if(life.tram)for(const t of life.tram.cars){const h=t.rotation.y,a=x-t.position.x,b=z-t.position.z,f=a*Math.sin(h)+b*Math.cos(h),s=a*Math.cos(h)-b*Math.sin(h);if(Math.abs(f)<6+r&&Math.abs(s)<1.45+r){const e=s<0?-1:1;hit(Math.cos(h)*e,-Math.sin(h)*e,1.45+r-Math.abs(s))}}
  deckWalls(x,z,r,hit);const lx=W.hx-16,lz=W.hz-16;if(x>lx&&deckAt(x,z)===null)hit(-1,0,x-lx);if(x<-lx)hit(1,0,-lx-x);if(z>lz)hit(0,-1,z-lz);if(z<-lz)hit(0,1,-lz-z)}
function carsNear(x,z,d,fn){for(const v of life.extraCars)if(Math.abs(v.x-x)<d&&Math.abs(v.z-z)<d)fn(v,2);for(const v of life.craft||[])if(v.kind!=YACHT&&Math.abs(v.x-x)<d&&Math.abs(v.z-z)<d&&v.y<3)fn(v,3);if(life.air)for(const v of life.air.all)if(!v.gone&&Math.abs(v.x-x)<d&&Math.abs(v.z-z)<d&&v.y<3)fn(v,3);for(const v of life.cars)if(v.r&&Math.abs(v.x-x)<d&&Math.abs(v.z-z)<d)fn(v,1);for(let i=life.lot.length-1;i>=0;i--){const v=life.lot[i];if(v&&Math.abs(v.x-x)<d&&Math.abs(v.z-z)<d)fn(v,0)}}
/* a parked car or one in traffic that gets a real knock becomes loose and slides */
function loosen(v,kind){if(kind>=2)return v;const o=newCar({kind:v.kind,col:v.col,color:v.color,x:v.x,z:v.z,h:v.h,y:v.y,spin:v.spin||0});if(kind==1){o.vx=Math.sin(v.h)*v.v;o.vz=Math.cos(v.h)*v.v;v.r=null;v.x=v.z=1e6;v.again=U.t.value+2}else takeLot(v);return o}

/* ---- driving ---- */
function drive(v,I,dt){
  const k=KINDS[v.kind],boost=v.boost||1,soft=W.sand(v.x,v.z)&&!((W.near(v.x,v.z)?.edge??9)<0),top=k.top*.70*boost*(soft?k.name=='Ute'||k.name=='SUV'?.75:.5:1),grip=k.grip*(soft?.7:1)*(boost>1?1.06:1)*(NU.uWet.value?.86:1);let sh=Math.sin(v.h),ch=Math.cos(v.h),f=v.vx*sh+v.vz*ch,s=v.vx*ch-v.vz*sh;const f0=f,dead=v.hp<=0;
  if(I.t>0&&!dead)f+=(f<-.5?15:k.power*.66*boost*Math.max(0,1-(f/top)**2))*I.t*dt;else f-=Math.sign(f)*Math.min(Math.abs(f),(I.on?1.4:3.2)*dt);
  if(f>top)f-=(f-top)*1.2*dt;if(I.b>0)f=f>.4?Math.max(0,f-(k.moto?14:16)*I.b*dt):dead?f:Math.max(-8,f-5.5*I.b*dt);f-=f*.035*dt;if(I.hand)f-=Math.sign(f)*Math.min(Math.abs(f),5*dt);
  const a=Math.abs(f),mx=lerp(k.moto?.62:.56,k.moto?.055:.062,Math.pow(clamp(a/36,0,1),.55));v.steer=(v.steer||0)+(I.s*mx-(v.steer||0))*Math.min(1,dt*(k.moto?8:9));
  let yaw=f*Math.tan(v.steer)/(k.axle[0]-k.axle[1]),lim=grip*(I.hand?1.7:1.12)/Math.max(a,3);yaw=clamp(yaw,-lim,lim)*(I.hand&&a>5?1.35:1)+(v.w||0);v.w=(v.w||0)*Math.exp(-4*dt);v.h+=yaw*dt;
  v.vx=sh*f+ch*s;v.vz=ch*f-sh*s;sh=Math.sin(v.h);ch=Math.cos(v.h);f=v.vx*sh+v.vz*ch;s=v.vx*ch-v.vz*sh;const g=grip*(I.hand?.30:1);s-=clamp(s*(1-Math.exp(-7*dt*(I.hand?.25:1))),-g*1.9*dt,g*1.9*dt);v.vx=sh*f+ch*s;v.vz=ch*f-sh*s;
  v.v=f;v.slip=Math.abs(s);v.hand=I.hand?1:0;v.burn=I.t>0&&(I.hand||a<3&&I.t>.9&&k.power>7&&v.driver=='me')?1:0;v.brake=I.b>0||I.hand?1:0;v.spin=((v.spin||0)+f*dt/k.wr)%TAU;const e=Math.min(1,dt*7);v.rz=lerp(v.rz||0,k.moto?clamp(-yaw*f*.075,-.78,.78):clamp(yaw*f*.0065,-.06,.06),e);v.rx=lerp(v.rx||0,clamp(-(f-f0)/Math.max(dt,.001)*(k.moto?.006:.0028),-.05,.05),Math.min(1,dt*5));
  springs(v,dt)}
function move(v,dt,self){
  const n=Math.max(1,Math.ceil(spd2(v)*dt/.4)),C=circles(v),mass=KINDS[v.kind].moto?.3:v.kind==1||v.kind==3?1.25:1,k0=KINDS[v.kind];let worst=0;
  for(let q=0;q<n;q++){const ox=v.x,oz=v.z;v.x+=v.vx*dt/n;v.z+=v.vz*dt/n;if(deep(v.x,v.z)&&!deep(ox,oz)){v.x=ox;v.z=oz;v.vx*=-.2;v.vz*=-.2;continue}
    for(const[o,r]of C){const push=(nx,nz,d,post)=>{if(post?.[4]&&smash(post,v))return;d=Math.min(d,1.2);v.x+=nx*d;v.z+=nz*d;const vn=v.vx*nx+v.vz*nz;if(vn<0){v.hx=v.x+Math.sin(v.h)*o-nx*r;v.hz=v.z+Math.cos(v.h)*o-nz*r;v.vx-=nx*vn*1.18;v.vz-=nz*vn*1.18;v.vx*=.985;v.vz*=.985;v.w=(v.w||0)+clamp(o*(nx*Math.cos(v.h)-nz*Math.sin(v.h))*-vn*.05,-1.4,1.4);worst=Math.max(worst,-vn)}};
      walls(v.x+Math.sin(v.h)*o,v.z+Math.cos(v.h)*o,r,push);
      carsNear(v.x,v.z,6.5,(u,kind)=>{if(u==v||u.gone)return;for(const[p,R0]of circles(u)){const ax=v.x+Math.sin(v.h)*o-u.x-Math.sin(u.h)*p,az=v.z+Math.cos(v.h)*o-u.z-Math.cos(u.h)*p,d=Math.hypot(ax,az)||.01;if(d>=r+R0)continue;const nx=ax/d,nz=az/d,ux=kind==1?Math.sin(u.h)*u.v:u.vx||0,uz=kind==1?Math.cos(u.h)*u.v:u.vz||0,vn=(v.vx-ux)*nx+(v.vz-uz)*nz;
          if(vn<-2.2||kind==2||kind==0&&vn<-.5){const t=loosen(u,kind),m2=KINDS[t.kind].moto?.3:1,a=m2/(mass+m2);v.x+=nx*(r+R0-d)*a;v.z+=nz*(r+R0-d)*a;t.x-=nx*(r+R0-d)*(1-a);t.z-=nz*(r+R0-d)*(1-a);if(vn<0){v.hx=v.x+Math.sin(v.h)*o-nx*r;v.hz=v.z+Math.cos(v.h)*o-nz*r;const j=-vn*1.2;v.vx+=nx*j*a;v.vz+=nz*j*a;t.vx-=nx*j*(1-a);t.vz-=nz*j*(1-a);t.w=(t.w||0)+clamp(p*(nx*Math.cos(t.h)-nz*Math.sin(t.h))*vn*.10,-2.5,2.5);v.w=(v.w||0)+clamp(-o*(nx*Math.cos(v.h)-nz*Math.sin(v.h))*vn*.05,-1.2,1.2);t.hp=(t.hp??100)-Math.max(0,-vn-5)*1.6;worst=Math.max(worst,-vn*.8);if(self&&-vn>3)bumped(t,-vn)}u=t;kind=2}
          else push(nx,nz,r+R0-d);return}})}}
  if(worst>3)v.hp-=Math.max(0,worst-6)*(self?.8:.6);return worst}
/* cars nobody is driving roll to a stop */
function loose(v,dt){const s=spd2(v);if(s<.06&&Math.abs(v.w||0)<.02){v.vx=v.vz=v.w=0;v.v=0;return}const sh=Math.sin(v.h),ch=Math.cos(v.h);let f=v.vx*sh+v.vz*ch,l=v.vx*ch-v.vz*sh;f-=Math.sign(f)*Math.min(Math.abs(f),2.6*dt);l-=Math.sign(l)*Math.min(Math.abs(l),8*dt);v.h+=(v.w||0)*dt;v.w=(v.w||0)*Math.exp(-2.6*dt);v.vx=sh*f+ch*l;v.vz=ch*f-sh*l;v.v=f;v.spin=((v.spin||0)+f*dt/KINDS[v.kind].wr)%TAU;springs(v,dt);v.rz=lerp(v.rz||0,KINDS[v.kind].moto?.16:0,Math.min(1,dt*3));move(v,dt,false)}
/* a computer driver: follows a line of points, slows for corners, swerves round traffic */
function steerAlong(v,P,max,dt,off=.3){
  if(!P||P.length<2)return{t:0,b:1,s:0};let i=v.pi||0,bd=1e9,b=i;for(let q=Math.max(0,i-2);q<Math.min(P.length,i+12);q++){const d=Math.hypot(P[q][0]-v.x,P[q][1]-v.z);if(d<bd){bd=d;b=q}}v.pi=b;
  const a=Math.abs(v.v),pt=m=>{const j=Math.min(P.length-1,b+Math.max(1,Math.round(m/5))),p=P[j],q=P[Math.max(0,j-1)],h=Math.atan2(p[0]-q[0],p[1]-q[1]),o=j>=P.length-2?0:p[2]*off;return[p[0]+Math.cos(h)*o,p[1]-Math.sin(h)*o]},dir=p=>turn(0,Math.atan2(p[0]-v.x,p[1]-v.z)-v.h,1),e=dir(pt(6+a*.55)),far=dir(pt(13+a*1.35)),near2=dir(pt(9+a*.7));let bias=0,cap=max;
  const sh=Math.sin(v.h),ch=Math.cos(v.h);carsNear(v.x,v.z,30,u=>{if(u==v||u==v.prey||u.gone)return;const x=u.x-v.x,z=u.z-v.z,f=x*sh+z*ch,s=x*ch-z*sh;if(f>2&&f<9+a*1.1&&Math.abs(s)<2.3){bias+=(s>0?-1:1)*(1-f/(10+a*1.1))*.55;if(f<5+a*.35)cap=Math.min(cap,Math.max(5,(u.v||0)+5))}});
  const want=Math.min(cap,lerp(max,7,clamp((Math.max(Math.abs(far),Math.abs(near2))-.10)/.85,0,1)));return{on:1,s:clamp((e+clamp(bias,-.5,.5))*2.3,-1,1),t:v.v<want?clamp((want-v.v)*.5,.15,1):0,b:v.v>want+1.5?clamp((v.v-want)*.16,.2,1):0}}
function pilot(v,P,max,dt,off){
  let I=steerAlong(v,P,max,dt,off);if(v.back>0){v.back-=dt;I={on:1,t:0,b:1,s:-I.s||.6};if(v.back<=0)v.jam=0}else if(Math.abs(v.v)<1.2&&I.t>0){v.jam=(v.jam||0)+dt;if(v.jam>1.3){v.back=1.2+Math.min(3,v.tries||0)*.5;v.tries=(v.tries||0)+1}}else{v.jam=0;if(v.v>8)v.tries=0}
  return I}
function computerDrive(v,P,max,dt,off){drive(v,pilot(v,P,max,dt,off),dt);return move(v,dt,false)}

/* ---- trouble ---- */
function heat(n,why){if(street.calm>U.t.value||story.on&&(story.step<2||story.quiet))return;const was=street.stars;street.stars=Math.min(story.on?3:5,Math.max(street.stars,0)+n);street.hid=0;if(was==0&&street.stars>0){street.met=false;toast('The police are after you','Get out of sight to lose them')}}
function bumped(t,v){story.hit?.(t,v);if(t.driver=='cop'&&v>6&&Math.abs(bike.v)>9&&!(t.mad>U.t.value)){t.mad=U.t.value+6;heat(1)}}
const visible=(ax,az,bx,bz)=>{const d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d/4);for(let i=1;i<n;i++)if(W.hitB(lerp(ax,bx,i/n),lerp(az,bz,i/n))>3)return false;return true};
function police(dt){
  const s=street,X=bike.x,Z=bike.z,C=s.cops;officers(dt);airSea(dt);for(let i=C.length-1;i>=0;i--){const c=C[i];if(c.dead||c.driver!='cop'){c.siren=0;C.splice(i,1)}}
  const need=s.stars?Math.min(PHONE||story.on?3:5,1+Math.floor(s.stars)):0;s.next=(s.next||0)-dt;
  if(C.length<need&&s.next<=0&&(s.hid<3||!s.met||!C.length&&s.hid<5)){s.next=1.1;for(let k=0;k<8;k++){const n=pickSeg(X,Z,85,190,r=>r.k>=2&&r.L>30);if(!n)continue;const d=Math.hypot(n.x-X,n.z-Z);if(d<75||inView(n.x,n.z,X,Z)&&d<230&&visible(X,Z,n.x,n.z)||deep(n.x,n.z))continue;let busy=false;carsNear(n.x,n.z,7,()=>busy=true);if(busy)continue;const to=Math.atan2(X-n.x,Z-n.z),h=Math.cos(n.h-to)>0?n.h:n.h+Math.PI;C.push(newCar({kind:5,col:'#f3f4f4',x:n.x,z:n.z,h,driver:'cop',siren:1,vx:Math.sin(h)*9,vz:Math.cos(h)*9,boost:1+s.stars*.03}));break}}
  let seen=s.copSees,close=1e9;const away=outOfReach()&&!(life.air?.grab>U.t.value);const p=me(),mine=p.car||p,sp=p.car?spd2(p.car):p.go,hot=s.hot>U.t.value||s.stars>=4;if(s.arrest||s.out){for(const c of C){drive(c,{on:1,t:0,b:Math.abs(c.v)>.3?1:0,s:0},dt);move(c,dt,false)}return}
  for(const c of C){const d=Math.hypot(c.x-X,c.z-Z);if(!s.stars){c.siren=0;if(!c.crew&&(d>90&&!inView(c.x,c.z,X,Z)||d>200))c.gone=c.dead=true;else{drive(c,{on:1,t:0,b:Math.abs(c.v)>.3?.4:0,s:0},dt);move(c,dt,false)}continue}
    c.siren=1;c.prey=p.car;close=Math.min(close,d);const los=d<95&&visible(c.x,c.z,X,Z);if(los&&Math.hypot(d,away?mine.y||0:0)<(story.on?52:66))seen=true;if(los&&d<19&&Math.abs(c.v)<2)close=Math.min(close,10);c.plan=(c.plan||0)-dt;
    if(d<38&&los)c.path=[[c.x,c.z,4],[lerp(c.x,X,.5),lerp(c.z,Z,.5),4],[X+(mine.vx||0)*.35,Z+(mine.vz||0)*.35,4]],c.pi=0;else if(c.plan<=0||c.direct){c.plan=1.3+Math.random()*.6;c.path=route(c.x,c.z,X+(mine.vx||0)*1.2,Z+(mine.vz||0)*1.2,c.h);c.pi=0}c.direct=d<38&&los;
    /* near enough: stop, and the officers get out */
    const out=!away&&los&&c.hp>0&&(d<(p.car?10:15)&&sp<(p.car?3:5)||hot&&d<30&&sp<9||!p.car&&d<36&&(c.tries||0)>0),stop=c.crew||c.hp<=0||out&&freeCop()||d<(p.car?7:9)&&sp<2.5;if(stop){drive(c,{on:1,t:0,b:Math.abs(c.v)>.3?1:0,s:0},dt);move(c,dt,false);if(out&&!c.crew&&Math.abs(c.v)<1.3)crewOut(c)}else computerDrive(c,c.path,c.direct?Math.min(34,sp<5?Math.max(4,(d-6)*.55):sp+7):(story.on?22:25)+s.stars*1.6,dt,.12);
    if(c.hp<=-40){c.driver=null;c.siren=0}if(!c.crew&&((c.tries||0)>3&&!inView(c.x,c.z,X,Z)||d>330))c.gone=c.dead=true}
  if(s.stars){if(seen)s.met=true;s.hid=seen?0:s.hid+dt*(s.met||story.on?1:.3)*(PERK.scan?1.5:1);   /* they keep coming until somebody has seen you */if(s.hid>(story.on?3:5)+s.stars*1.5){s.stars=0;s.hid=0;s.calm=U.t.value+4;toast('You lost them','The police have given up')}
    s.slow=!away&&!IN.u&&sp<2.4&&close<14?(s.slow||0)+dt:0;const held=!away&&s.reach||s.slow>11&&!hot;s.bust=held&&sp<2.4&&!s.out?s.bust+dt*(s.reach?1.7:1):Math.max(0,s.bust-dt*1.5);if(s.bust>3)arrest(s.reach)}else s.bust=0}
function hurt(n){const p=me();if(OPEN.on||street.out||street.arrest||p.hp<=0)return;n/=CREW[street.i].tough*(PERK.ink[p.n]?1.1:1);if(p.vest>0){const a=Math.min(p.vest,n*.72);p.vest-=a;n-=a;if(p.vest<1)p.vest=0}p.hp-=n;p.hurt=U.t.value;street.shake=Math.min(1,street.shake+n*.02);if(p.hp<=0){p.hp=0;knockedOut('Knocked out')}}
function knockedOut(t){if(street.out)return;street.out={t:0,text:t};document.body.classList.add('fade');$('#over b').textContent=t;$('#over span').textContent=story.on?'Trying that part again':'Back on your feet in a moment';freeMouse();for(const[i,f]of[330,262,196].entries())setTimeout(()=>beep(f),i*170)}
function backUp(){const s=street,p=me();s.out=null;lawOff();if(s.zoom0){s.zoom=SET.zoom;s.zoom0=0}$('#talk').textContent='';document.body.classList.remove('fade');s.stars=0;s.bust=0;s.hid=0;s.cops.forEach(c=>c.gone=c.dead=true);life.extraCars=life.extraCars.filter(c=>c.driver!='cop');s.cops=[];life.heroes.forEach(f=>{f.hp=100;f.down=0});if(story.on)return story.again();s.cash=Math.max(0,s.cash-50);if(p.car){p.car.driver=null;p.car=null}park(p.ride,p.home);if(!life.extraCars.includes(p.ride)){p.ride.gone=false;life.extraCars.push(p.ride)}stand(p,p.home,-.6);focus(true)}
function flatten(f,vx,vz,t=3.5){if(f.down>0)return;f.was='stand';f.down=t+Math.random();f.act='down';f.phone=false;f.pal=null;f.fx=vx;f.fz=vz;if(f.kind==0){f.rv=4.2;f.clip=4;f.jog=true}}

/* ---- getting in and out ---- */
function nearestRide(p){const cr=nearCraft(p);if(cr)return cr;if(p.top>2.8)return null;let b=null,bd=3.1;carsNear(p.x,p.z,6,(v,kind)=>{if(kind==3||v.gone||v.driver=='cop'&&street.stars&&!v.crew||v.driver&&v.driver!='cop'||v.lock||kind==1&&v.v>5||kind==2&&spd2(v)>5||v.hp<=0)return;const c=circles(v);for(const[o,r]of c){const d=Math.hypot(v.x+Math.sin(v.h)*o-p.x,v.z+Math.cos(v.h)*o-p.z)-r;if(d<bd-.9){bd=d+.9;b={v,kind}}}});return b}
function getIn(){const p=me(),n=nearestRide(p);if(!n||p.down>0)return false;let{v,kind}=n;if(kind==3)return boardCraft(v);if(v.gang)gangMad('den');const stolen=kind==1||v.driver=='cop';if(v.crew){for(const f of v.crew)f.car=null;v.crew=null}else if(stolen){runAway(v)}const rider=v.rider;v=loosen(v,kind);if(rider)rider.hide=true;if(v.driver=='cop')street.cops=street.cops.filter(c=>c!=v);v.driver='me';v.siren=0;v.hero=true;v.boost=CREW[street.i][KINDS[v.kind].moto?'bike':'car'];p.car=v;p.go=0;p.air=0;street.still=9;sfx('door');if(stolen)heat(1);if(!street.toldDrive){street.toldDrive=1;toast(KINDS[v.kind].name,PHONE?'Gas and brake are on the right':'W gas, S brake, Space handbrake, F get out')}return true}
function runAway(v){let f=null,d=0;for(const q of life.folk){if(q.kind!=0)continue;const e=q.hide?1e5:Math.hypot(q.x-v.x,q.z-v.z);if(e>d){d=e;f=q}}const n=W.near(v.x,v.z,r=>r.k>=2||r.mall);if(!f||!n||d<40)return;const r=n.r,p=W.at(r,n.s),sd=(v.x-p.x)*-Math.cos(p.h)+(v.z-p.z)*Math.sin(p.h)>=0?1:-1;Object.assign(f,{hide:false,set:true,act:'stand',pal:null,guard:false,jog:true,seat:null,held:0,stop:false,e:undefined,posed:false,go:0,down:0,r,s:n.s,sd,o:r.mall?0:r.half+1.9,d:Math.random()>.5?1:-1,x:v.x-Math.cos(v.h)*sd*1.6,z:v.z+Math.sin(v.h)*sd*1.6,y:.1,h:v.h});dress(f,life.pm);f.phone=f.boardOn=false;f.rv=4.4;f.clip=4}
function getOut(thrown){const p=me(),v=p.car;if(!v)return;if(v.craft)return leaveCraft(thrown);if(!thrown&&spd2(v)>8){toast('Slow down first','Then get out');return}const k=KINDS[v.kind];let spot=null;for(const[a,b]of[[-1,.3],[1,.3],[-1,-1],[1,-1],[0,-1.9],[0,1.9]]){const s=a*(k.W/2+.62),f=b*(k.L/2+(a?0:.4))*(a?.5:.7),x=v.x+Math.cos(v.h)*s+Math.sin(v.h)*f,z=v.z-Math.sin(v.h)*s+Math.cos(v.h)*f;let ok=!deep(x,z);walls(x,z,.3,()=>ok=false);carsNear(x,z,5,u=>{if(u!=v)for(const[o,r]of circles(u))if(Math.hypot(u.x+Math.sin(u.h)*o-x,u.z+Math.cos(u.h)*o-z)<r+.3)ok=false});if(ok){spot=[x,z];break}}
  spot||=[v.x,v.z];v.driver=null;v.boost=1;v.hero=!!v.own;p.car=null;p.x=spot[0];p.z=spot[1];p.h=v.h;p.act='stand';p.hide=false;p.go=0;p.y=ground(p.x,p.z);street.still=9;sfx('door')}

/* ---- one step of the player ---- */
const press=c=>keys[c]?1:0;
function playerStep(dt){
  const s=street,p=me(),c=CREW[s.i];s.still+=dt;s.shake=Math.max(0,s.shake-dt*2.2);
  if(p.hp<100){const q=U.t.value-p.hurt;const k=PERK.watch?2:1;if(q>5&&p.hp<60)p.hp=Math.min(60,p.hp+7*k*dt);else if(q>25)p.hp=Math.min(100,p.hp+3*k*dt)}
  const go=(press('KeyW')||press('ArrowUp'))-(press('KeyS')||press('ArrowDown')),sd=(press('KeyA')||press('ArrowLeft'))-(press('KeyD')||press('ArrowRight')),frozen=s.out||story.freeze||s.arrest||DEAL.on;
  if(p.car&&p.sit)p.sit=null;if(p.sit&&sitStep(p,go,sd,dt))s.near=null;
  else if(p.car?.craft)playerCraft(p.car,dt,go,sd,frozen);
  else if(p.car){const v=p.car;let I=frozen?{on:1,t:0,b:Math.abs(v.v)>.4?1:0,s:0}:{on:1,t:Math.max(go,stick.gas,0),b:Math.max(-go,stick.brake,0),s:clamp(sd-stick.x+(s.tipsy>0?Math.sin(U.t.value*1.3)*.35:0),-1,1),hand:!!keys.Space};if(s.bot&&!frozen)I=s.bot(v,dt)||I;
    drive(v,I,dt);const hit=move(v,dt,true);v.lamps=dim()?.9:light=='day'?.15:1;if(hit>.7&&hit<=3.5&&spd2(v)>7&&Math.random()<.5)crashFx(v,-.6);if(hit>3.5){crashFx(v,hit);s.shake=Math.min(1,hit*.05);sfx('crash',hit);if(hit>7)hurt((hit-7)*(KINDS[v.kind].moto?2.4:1));if(KINDS[v.kind].moto&&hit>9.5&&!s.out){getOut(true);p.down=1.8;p.act='down';p.fx=v.vx*.5;p.fz=v.vz*.5}}
    if(v.hp<=0&&!v.told){v.told=1;toast('This one is wrecked','Find another ride')}
    if(p.car){p.x=v.x;p.z=v.z;p.h=v.h;p.hide=!KINDS[v.kind].moto;if(!p.hide){sit(p,v)}mow(v)}
    s.near=null}
  else{
    p.mh??=p.h;   // somebody who aims before their first step has no walking direction yet
    let mx=0,mz=0,want=0;if(p.down>0){p.down-=dt;p.act='down';if(p.fx||p.fz){const q=Math.exp(-3*dt),X=p.x+p.fx*dt,Z=p.z+p.fz*dt;if(!W.inside(X,Z)&&!deep(X,Z)){p.x=X;p.z=Z}p.fx*=q;p.fz*=q}if(p.down<=0){p.act='stand';p.fx=p.fz=0}}
    else if(!frozen){const f=go-stick.y,l=sd-stick.x,m=Math.min(1,Math.hypot(f,l));if(m>.08){const a=s.yaw+Math.atan2(l,f);mx=Math.sin(a);mz=Math.cos(a);want=(keys.ShiftLeft||keys.ShiftRight||stick.run?6.3:m>.75?3.3:1.7)*c.run*runK();if(s.tipsy>0){const q=Math.sin(U.t.value*1.7)*.32;mx=Math.sin(a+q);mz=Math.cos(a+q)}if(IN.u)want=Math.min(want,2.7)}if(s.bot){const b=s.bot(p,dt);if(b){mx=b[0];mz=b[1];want=b[2]}}if(keys.Space&&p.air<=0&&!p.held){p.vy=4.3;p.air=.001;p.held=1}if(!keys.Space)p.held=0}
    if(p.slip&&!frozen){const a=p.slip.x-p.x,b=p.slip.z-p.z,d=Math.hypot(a,b);if((p.slip.t-=dt)<0||d<.10||want>0)p.slip=null;else{mx=a/d;mz=b/d;want=Math.min(3.4,d*7)}}const aim=s.aim&&!frozen&&!(p.down>0);if(p.low&&!p.slip)want=Math.min(want,1.9);if(aim)want=Math.min(want,GUN.z>.5?1.9:3);p.go=lerp(p.go,want,Math.min(1,dt*(want>p.go?6:9)));if(p.go<.05)p.go=0;if(want){p.mh=Math.atan2(mx,mz);if(!aim)p.h=turn(p.h,p.mh,Math.min(1,dt*11))}if(aim){p.h=turn(p.h,s.yaw,Math.min(1,dt*18));p.strafe=turn(0,(p.mh??p.h)-p.h,1)}else{p.mh=p.h;p.strafe=0}   /* aiming: face where the camera looks and step sideways or backwards */
    const vx=Math.sin(p.mh)*p.go,vz=Math.cos(p.mh)*p.go,ox=p.x,oz=p.z;if(p.top!=null&&!(supAt(p.x,p.z)>0)&&!p.fly)p.top=null;if(p.top!=null)roofStep(p,p.down>0?0:vx,p.down>0?0:vz,dt);else{p.x+=vx*dt;p.z+=vz*dt;for(let q=0;q<2;q++){wallsP(p.x,p.z,.32,(nx,nz,d)=>{d=Math.min(d,.8);p.x+=nx*d;p.z+=nz*d});carsNear(p.x,p.z,5,(u,kind)=>{if(u.gone)return;for(const[o,r]of circles(u)){const ax=p.x-u.x-Math.sin(u.h)*o,az=p.z-u.z-Math.cos(u.h)*o,d=Math.hypot(ax,az)||.01,R0=r+.26;if(d<R0&&p.air<.9){p.x+=ax/d*(R0-d);p.z+=az/d*(R0-d);const cv=kind==1?u.v:spd2(u);if(q==0&&cv>5&&p.down<=0){p.down=1.6+Math.min(1.6,cv*.08);p.act='down';p.go=0;p.fx=Math.sin(u.h)*cv*.55+ax/d*2;p.fz=Math.cos(u.h)*cv*.55+az/d*2;hurt(cv*2.6);sfx('crash',cv*.6)}}}})}if(!isFinite(p.x+p.z)){p.x=ox;p.z=oz;p.mh=p.h=isFinite(p.h)?p.h:0;p.go=0}if(deep(p.x,p.z)){p.x=ox;p.z=oz;p.go*=.5}
    p.gy=lerp(p.gy??0,groundP(p.x,p.z),Math.min(1,dt*13));if(p.air>0||p.vy>0){p.vy-=12.5*dt;p.air+=p.vy*dt;if(p.air<=0){p.air=0;p.vy=0}}p.y=p.gy+p.air}if(p.punch>0)p.punch-=dt;s.near=p.down>0||IN.u?null:nearestRide(p)}
  Object.assign(bike,{x:p.x,z:p.z,h:p.car?p.car.h:p.h,v:p.car?p.car.v:p.go});
  for(const f of life.heroes)if(f!=p&&!f.car){f.go=0;if(f.down>0){f.down-=dt;const q=Math.exp(-3*dt),X=f.x+(f.fx||0)*dt,Z=f.z+(f.fz||0)*dt;f.fx*=q;f.fz*=q;if(!W.inside(X,Z)){f.x=X;f.z=Z}}if(f.act=='down'&&!(f.down>0))f.act='stand';f.gy=f.top!=null&&supAt(f.x,f.z)>0?f.top:groundP(f.x,f.z);f.y=f.gy}
  for(const v of life.extraCars)if(!v.driver)loose(v,dt);const E=life.extraCars;for(let i=E.length-1;i>=0;i--){const v=E[i];if(v.gone||!v.own&&!v.keep&&!v.driver&&Math.hypot(v.x-bike.x,v.z-bike.z)>(E.length>24?60:240)&&!inView(v.x,v.z,bike.x,bike.z)){if(v!=p.car)E.splice(i,1)}}
  police(dt);if(!race&&!OPEN.on){for(const o of W.finds)if(!o.got&&Math.hypot(o.sx-bike.x,o.sz-bike.z)<11){o.got=true;s.cash+=250;const n=W.finds.filter(f=>f.got).length;toast(o.name+'  +$250',`Landmark ${n} of ${W.finds.length}`);ring()}}}
const CC1=v=>v.craft?v.kind==HELI?.22:.17:.15;
const sit=(f,v)=>{f.act='moto';f.rz=v.rz;f.rx=v.rx;f.h=v.h;f.x=v.x+Math.sin(v.h)*SEATZ;f.z=v.z+Math.cos(v.h)*SEATZ;f.y=v.y+SEATY;f.go=0};
/* people jump clear of a moving car; anyone it does reach is knocked over, gets up and runs */
function mow(v){const sp=spd2(v);if(sp<2)return;const k=KINDS[v.kind],ux=v.vx/sp,uz=v.vz/sp;for(const f of life.shoot){if(f.hide||f.down>0)continue;const a=f.x-v.x,b=f.z-v.z;if(Math.abs(a)>26||Math.abs(b)>26)continue;const h=v.h,F=a*Math.sin(h)+b*Math.cos(h),S=a*Math.cos(h)-b*Math.sin(h);
    if(Math.abs(F)<k.L/2+.25&&Math.abs(S)<k.W/2+.22){if(sp>4.5){flatten(f,v.vx*.5,v.vz*.5);v.vx*=.93;v.vz*=.93;sfx('thud');if(!(street.oops>U.t.value)){street.oops=U.t.value+3;heat(1)}}continue}
    const al=a*ux+b*uz,sd=a*uz-b*ux;if(al>0&&al<sp*1.05+2&&Math.abs(sd)<k.W/2+.9&&f.act!='sit'&&f.act!='lie'){const e=sd>=0?1:-1,st=4.6*lastDt,x=f.x+uz*e*st,z=f.z-ux*e*st;if(!W.inside(x,z)){f.x=x;f.z=z;f.h=turn(f.h,Math.atan2(uz*e,-ux*e),.3)}}}}
let lastDt=.016;
function shove(){const p=me();if(p.car||p.down>0||p.punch>0||story.freeze||street.out||street.arrest||DEAL.on)return;p.punch=.42;setTimeout(()=>{for(const f of life.shoot){if(f.hide||f.down>0)continue;const a=f.x-p.x,b=f.z-p.z,d=Math.hypot(a,b);if(d<1.5&&(a*Math.sin(p.h)+b*Math.cos(p.h))/(d||1)>.35){flatten(f,Math.sin(p.h)*2.4,Math.cos(p.h)*2.4);sfx('thud');heat(1);break}}},170)}
/* motorbikes in traffic have riders */
function riders(){const R0=life.riders;let n=0;for(const k of life.cars)if(k.kind==MOTO){const f=R0[n++];if(!f)break;k.rider=f;f.hide=!k.r;if(k.r){const w=clamp(turn(0,k.h-(k.h1??k.h),1)/Math.max(lastDt,.001),-1.5,1.5);k.h1=k.h;k.rz=lerp(k.rz||0,clamp(-w*k.v*.06,-.5,.5),.12);sit(f,k)}}for(;n<R0.length;n++)R0[n].hide=true}

/* ---- the camera behind the character ---- */
const TG=new T.Vector3,CP=new T.Vector3,CE=new T.Euler(0,0,0,'YXZ');
function follow(dt){
  const s=street,p=me(),v=p.car,moto=v&&KINDS[v.kind].moto,sp=v?Math.abs(v.v):0;
  if(v&&s.still>1.1&&!(drag&&!drag.t)){const h=v.v<-1.5?v.h+Math.PI:sp>4?Math.atan2(v.vx,v.vz):v.h;s.yaw=turn(s.yaw,v.v<-1.5?v.h:h,Math.min(1,dt*(1.2+sp*.09)));s.pit=lerp(s.pit,moto?.13:CC1(v),Math.min(1,dt*1.5))}
  const yaw=s.yaw+(v&&keys.KeyC?Math.PI:0),az=v?0:GUN.z,scp=GUNS[p.sel||0]?.scope,CC=v?.craft?craftCam(v):null,far0=CC?(CC[0]+sp*(v.kind==YACHT?.1:.05))*(v.kind==YACHT?Math.sqrt(s.zoom):s.zoom)*(cam.aspect<1?1.2:1):lerp((v?(moto?4.3:5.9+(KINDS[v.kind].L-4.4)*.8)+sp*.035:3.5)*s.zoom*(cam.aspect<1?1.25:1),scp?.8:1.75,az),up=CC?CC[1]:v?(moto?1.35:1.45):lerp(1.52,1.58,az)-(p.lowK||0)*.42-(p.sit?.38:0);
  const hx=v?v.x:p.x,hz=v?v.z:p.z,sx=Math.sin(yaw),cx=Math.cos(yaw),side=v||(IN.cam?camHit(hx-cx*.62,p.y+1.5,hz+sx*.62):W.hitB(hx-cx*.62,hz+sx*.62)>p.y+1)?0:lerp(.42*Math.min(1,s.zoom),cam.aspect<1?.3:.52,az);TG.set(hx-cx*side,(v?v.y:lerp(p.gy??0,p.y,.6))+up,hz+sx*side);
  /* weight: the camera drops back when the car pulls away and leans in when it brakes */
  if(v){const g=clamp((v.v-(s.pv??v.v))/Math.max(dt,.004),-24,16);s.push=lerp(s.push||0,g>0?g*.055:g*.03,Math.min(1,dt*3))}else s.push=lerp(s.push||0,0,Math.min(1,dt*4));s.pv=v?v.v:undefined;const shop=!v&&IN.cam,far=far0*(1-.22*(s.in||0))+s.push;
  const cp=Math.cos(s.pit),py=Math.sin(s.pit);let d=far;for(let q=v?.kind==YACHT?30:CC?3:.4,qs=CC?.9:.3;q<=far+.35;q+=shop?.1:qs){const x=TG.x-sx*cp*q,z=TG.z-cx*cp*q,y=TG.y+py*q;if(shop){if(camHit(x,y,z)){d=Math.max(.5,q-.22);break}}else if(W.hitB(x,z)>y&&!(W.near(x,z,r=>r.k>0)?.edge<0)){d=Math.max(.7,q-.45);break}}
  s.dist=d<s.dist?d:lerp(s.dist,d,Math.min(1,dt*4));CP.set(TG.x-sx*cp*s.dist,Math.max(.32,TG.y+py*s.dist),TG.z-cx*cp*s.dist);
  /* the camera slips round posts and trunks and rises over cars and people instead of going through them */
  if(!s.in||s.in<.5){const lim=lerp(1.3,.3,GUN.z);let ax=0,az=0,up2=0,hard=0;const X=CP.x,Z=CP.z;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const o of W.solid.get(hash(X+i*4,Z+j*4))||[]){if(!o[2]||o[2]>.6&&o[4]?.kind!='cafe'||o[4]?.gone)continue;const a=X-o[0],b=Z-o[1],l=Math.hypot(a,b),R=o[2]+.75;if(l<R){const q=(a*cx-b*sx)>=0?1:-1,m=(R-l)*1.05;if(l<o[2]+.1)hard=1;ax+=cx*q*m;az-=sx*q*m}}
   carsNear(X,Z,4.5,u=>{if(u==v||u.gone)return;for(const[o,r]of circles(u)){const l=Math.hypot(X-u.x-Math.sin(u.h)*o,Z-u.z-Math.cos(u.h)*o);if(l<r+.9)up2=Math.max(up2,(KINDS[u.kind].H||1.5)+.45-CP.y,0)*1}});
   for(const f of life.folk)if(!f.hide&&f.act!='lie'){const l=Math.hypot(X-f.x,Z-f.z);if(l<.8){const q=((X-f.x)*cx-(Z-f.z)*sx)>=0?1:-1;ax+=cx*q*(.85-l);az-=sx*q*(.85-l)}}
   const e=hard?1:Math.min(1,dt*7);s.dx=lerp(s.dx||0,clamp(ax,-lim,lim),e);s.dz=lerp(s.dz||0,clamp(az,-lim,lim),e);s.dy=lerp(s.dy||0,Math.min(2,up2),e);if(shop?!camHit(CP.x+s.dx,CP.y,CP.z+s.dz):W.hitB(CP.x+s.dx,CP.z+s.dz)<CP.y){CP.x+=s.dx;CP.z+=s.dz}CP.y+=s.dy;for(let q=0;q<8&&!shop&&W.hitB(CP.x,CP.z)>CP.y&&!(W.near(CP.x,CP.z,r=>r.k>0)?.edge<0);q++){CP.x=lerp(CP.x,hx,.18);CP.z=lerp(CP.z,hz,.18)}}   // never inside a wall
  const rough=v&&sp>3?(ground(v.x,v.z)==0?.0045*Math.min(1,sp/12):0)+Math.max(0,sp-24)*.00016:0,j=s.shake*s.shake*.10+rough,t=U.t.value,w=v?.0011:.0026+Math.min(1,p.go/5)*.0022;CE.set(-s.pit*.92-(v?.02:0)+(Math.random()-.5)*j+Math.sin(t*1.13)*w*.7+Math.sin(t*2.7+1)*w*.3,yaw+Math.PI+(Math.random()-.5)*j+Math.sin(t*.83+2)*w,(v?-(v.rz||0)*(moto?.10:.25):Math.sin(t*.7)*w*.4)+(s.tipsy>0?Math.sin(t*1.1)*.07*Math.min(1,s.tipsy/8):0));if(!v){const ry=roofAt(CP.x,CP.z);if(ry&&p.y<4.4&&CP.y>4.55)CP.y=4.55}eye.position.copy(CP);eye.rotation.copy(CE)}
/* changing character: up into the sky, across the city and down again */
function switchTo(n,force){const s=street;if(s.swap||s.out||s.arrest||DEAL.on||!force&&(n==s.i||story.on)){if(story.on&&n!=s.i&&!force)toast('Not right now','The mission decides who you play');return false}s.swap={t:0,to:n,p:cam.position.clone(),y:cam.rotation.y,x:cam.rotation.x};const p=me();if(p.car&&!story.on)p.car.vx=p.car.vz=0;sfx('swoosh');return true}
function focus(jump){const p=me();IN.u=IN.last=null;Object.assign(bike,{x:p.x,z:p.z,h:p.h,v:0,flip:0});street.yaw=p.car?p.car.h:p.h;street.pit=.15;street.dist=3.5;street.still=9;if(jump){life.first=true;nearAt.x=wideAt.x=undefined;fresh=true}crewHud()}
function sweep(dt){const s=street,w=s.swap,D=2.9;w.t+=dt;const k=clamp(w.t/D,0,1),E=x=>x*x*x*(x*(x*6-15)+10);
  if(k>=.5&&!w.done){w.done=true;s.i=w.to;focus(true);w.after?.();w.a={x:cam.position.x,z:cam.position.z}}
  if(!w.done){const u=E(k/.5);cam.position.set(w.p.x,lerp(w.p.y,190,u),w.p.z);cam.quaternion.setFromEuler(CE.set(lerp(w.x,-1.5,Math.min(1,u*1.5)),w.y,0))}
  else{follow(dt);eye.updateMatrixWorld();const u=(k-.5)/.5,m=E(clamp(u/.45,0,1)),q=E(clamp((u-.25)/.75,0,1));cam.position.set(lerp(lerp(w.a.x,eye.position.x,m),eye.position.x,q),lerp(190,eye.position.y,q),lerp(lerp(w.a.z,eye.position.z,m),eye.position.z,q));cam.quaternion.setFromEuler(CE.set(lerp(-1.5,eye.rotation.x,Math.max(0,q*1.6-.6)),turn(w.y,eye.rotation.y,m),0))}
  if(k>=1){s.swap=null;const c=CREW[s.i];toast(c.name,c.job)}}
