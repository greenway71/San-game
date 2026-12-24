/* ===== 4e. SMASH: chairs, tables, umbrellas, bins, seats, signs and poles that vehicles can knock over =====
   Everything stands in the big still groups made in 3_world. When a vehicle hits something, that one item is taken out of its group
   and drawn by a small "moving" group instead: tall things topple from the base, the rest tumbles along the ground. */
const BREAK={cafe:[1.2,.965],um:[1,.98],flag:[1,.98],sign:[1.5,.97],wheel:[2,.95],post:[3.5,.90],bin:[4,.86],board:[.8,.985],pot:[2.5,.95],rack:[1.2,.97],crate:[2.5,.93],bucket:[1.2,.97],ice:[5,.82,1],tyre:[2.5,.94],surf:[1.5,.96],bench:[5.5,.78,1],lamp:[6,.76,1],pole:[6,.76,1]};   // speed needed (m/s), speed kept, too heavy for a motorbike
const SM={M:new T.Matrix4,A:new T.Matrix4,q:new T.Quaternion,a:new T.Vector3,b:new T.Vector3,c:new T.Color,Z:new T.Matrix4().makeScale(0,0,0)};
function moverPlain(){return MAT.plainM||=(()=>{const m=MAT.plain,f=m.onBeforeCompile,n=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide});n.onBeforeCompile=(s,r)=>{f(s,r);s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.a=.16;')};const k=m.customProgramCacheKey()+'fallen';n.customProgramCacheKey=()=>k;return n})()}
const poolKey=o=>o.geometry.attributes.position;
/* one moving group for each kind of thing, ready before the ride so nothing has to load on the first crash */
function smashReady(){const w=W;w.pools=new Map();w.fallen=[];const add=o=>{const k=poolKey(o);if(w.pools.has(k))return;const g=new T.BufferGeometry();for(const n in o.geometry.attributes)if(n!='rng')g.setAttribute(n,o.geometry.attributes[n]);g.setIndex(o.geometry.index);g.computeBoundingBox();
    const N=PHONE?16:36,m=new T.InstancedMesh(g,o.material==MAT.plain?moverPlain():o.material,N);m.userData.mover=true;m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);if(o.instanceColor)m.setColorAt(0,SM.c.set('#fff'));m.count=0;w.group.add(m);w.pools.set(k,{m,N,n:0,own:[]})};
  for(const L of w.solid.values())for(const o of L)if(o[4])for(const[m]of o[4].a.brk)add(m)}
function smash(o,v){
  const{a,kind}=o[4],B=BREAK[kind],sp=spd2(v),moto=KINDS[v.kind].moto;if(a.gone)return true;if(sp<B[0]||moto&&B[2])return false;a.gone=true;
  const L=W.solid.get(hash(o[0],o[1])),j=L?L.indexOf(o):-1;if(j>=0)L.splice(j,1);
  const ux=v.vx/sp,uz=v.vz/sp,sx=o[0]-v.x,sz=o[1]-v.z,side=sx*uz-sz*ux>=0?1:-1,bodies=new Map();
  const body=(com,tall)=>{const k=com.join()+tall;let b=bodies.get(k);if(!b){let dx=ux+uz*side*(tall?.75:.35)+(Math.random()-.5)*.5,dz=uz-ux*side*(tall?.75:.35)+(Math.random()-.5)*.5;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
      b={parts:[],com:new T.Vector3(...com),P:new T.Vector3(...com),q:new T.Quaternion,cs:[],tall,dx,dz,th:0,H:tall||1,om:.5+sp*.06,s:sp*(tall?.22:1),vx:dx*sp*(.7+Math.random()*.4),vz:dz*sp*(.7+Math.random()*.4),vy:1.2+Math.min(4,sp*.16)*(.6+Math.random()*.6),w:new T.Vector3(dz*sp*.5+Math.random()*2-1,(Math.random()-.5)*5,-dx*sp*.5+Math.random()*2-1),t:0,on:true,g:ground(o[0],o[1])};bodies.set(k,b)}return b};
  const corners=(b,box,m)=>{for(let i=0;i<8;i++)b.cs.push(new T.Vector3(i&1?box.max.x:box.min.x,i&2?box.max.y:box.min.y,i&4?box.max.z:box.min.z).applyMatrix4(m).sub(b.com))};
  for(const[m,i]of a.brk){const p=W.pools.get(poolKey(m)),u=m.geometry.userData,m0=new T.Matrix4;m.getMatrixAt(i,m0);m.setMatrixAt(i,SM.Z);m.instanceMatrix.needsUpdate=true;
    const c=u.com?SM.a.set(...u.com).applyMatrix4(m0).toArray():[o[0],u.tall?0:.5,o[1]],b=body(c,u.tall||(kind=='lamp'?8:kind=='pole'?4:kind=='post'?1:0)),n=p.n++%p.N;if(p.own[n])p.own[n].dead=true;p.m.count=Math.min(p.n,p.N);if(m.instanceColor){m.getColorAt(i,SM.c);p.m.setColorAt(n,SM.c);p.m.instanceColor.needsUpdate=true}
    const part={m0,set(M){p.m.setMatrixAt(n,M);p.m.instanceMatrix.needsUpdate=true}};p.own[n]=part;b.parts.push(part);if(u.pts){for(const q of u.pts)b.cs.push(new T.Vector3(...q).applyMatrix4(m0).sub(b.com));b.ax=[{e:new T.Vector3(...u.rest).transformDirection(m0),l:1,up:true}]}else corners(b,p.m.geometry.boundingBox,m0)}
  if(a.sg){const b=body([o[0],0,o[1]],2.4);for(const[m,i0,i1]of a.sg){if(i1<=i0)continue;const g=new T.BufferGeometry(),G=m.geometry;for(const k in G.attributes){const t=G.attributes[k];g.setAttribute(k,new T.BufferAttribute(t.array.slice(i0*t.itemSize,i1*t.itemSize),t.itemSize))}g.setIndex(Array.from(G.index.array).filter(q=>q>=i0&&q<i1).map(q=>q-i0));G.attributes.position.array.fill(0,i0*3,i1*3);G.attributes.position.needsUpdate=true;
      const q=new T.Mesh(g,m.material);q.castShadow=q.receiveShadow=true;q.userData.mover=true;q.matrixAutoUpdate=false;q.frustumCulled=false;W.group.add(q);b.parts.push({m0:new T.Matrix4,set(M){q.matrix.copy(M);q.matrixWorldNeedsUpdate=true}})}}
  for(const b of bodies.values()){W.fallen.push(b);settleAt(b)}
  if(W.fallen.length>150)W.fallen.splice(0,W.fallen.length-150);
  /* anyone sitting there is knocked off, and nobody sits there again */
  if(kind=='cafe'||kind=='bench'){W.seats=W.seats.filter(q=>Math.hypot(q[0]-o[0],q[1]-o[1])>1.4);for(const f of life.folk)if(!f.hide&&f.act=='sit'&&Math.hypot(f.x-o[0],f.z-o[1])<1.5){f.act='stand';flatten(f,v.vx*.35,v.vz*.35);if(v.driver=='me')heat(1)}}
  v.vx*=B[1];v.vz*=B[1];if(B[1]<.92)v.hp-=Math.min(9,sp*.32);if(Math.hypot(o[0]-bike.x,o[1]-bike.z)<60){sfx(B[1]<.92?'crash':'clatter',Math.min(11,sp*.7));if(v.driver=='me')street.shake=Math.min(1,street.shake+(1-B[1])*1.8)}
  /* its still shadow has to go: the close layer soon, the far layer a little later, never both in one frame */
  const d=Math.hypot(o[0]-bike.x,o[1]-bike.z);if(d<110)W.nearDue??=U.t.value+.10;if(d<430)W.wideDue??=U.t.value+.8;return true}
function settleAt(b){SM.M.compose(b.P,b.q,S3.set(1,1,1)).multiply(SM.A.makeTranslation(-b.com.x,-b.com.y,-b.com.z));for(const p of b.parts)if(!p.dead)p.set(SM.A.multiplyMatrices(SM.M,p.m0))}
function smashStep(dt){
  const F=W.fallen;if(!F||!F.length||!dt)return;dt=Math.min(dt,.05);
  for(const b of F){
    if(!b.on&&!b.tall)for(const v of life.extraCars){const sp=spd2(v);if(sp<2.5||Math.abs(v.x-b.P.x)>3||Math.abs(v.z-b.P.z)>3)continue;const x=b.P.x-v.x,z=b.P.z-v.z,sh=Math.sin(v.h),ch=Math.cos(v.h);if(Math.abs(x*sh+z*ch)<KINDS[v.kind].L/2+.3&&Math.abs(x*ch-z*sh)<KINDS[v.kind].W/2+.2){b.on=true;b.t=0;const s=x*ch-z*sh>0?1:-1;b.vx=v.vx*.9+ch*s*2;b.vz=v.vz*.9-sh*s*2;b.vy=1.4+Math.random()*1.5;b.w.set(Math.random()*8-4,Math.random()*6-3,Math.random()*8-4);if(v.driver=='me')sfx('clatter',4)}}
    if(!b.on)continue;b.t+=dt;
    if(b.tall){const E=Math.PI/2-.015;b.om+=14.7/b.H*Math.sin(b.th+.04)*dt;b.th+=b.om*dt;if(b.th>E){b.th=E;if(b.om>.25&&Math.hypot(b.P.x-bike.x,b.P.z-bike.z)<60&&!b.hit){b.hit=true;sfx('thud')}b.om*=-.2;if(Math.abs(b.om)<.12&&b.s<.15)b.on=false}
      const x=b.P.x+b.dx*b.s*dt,z=b.P.z+b.dz*b.s*dt;if(W.inside(x,z))b.s=0;else{b.P.x=x;b.P.z=z}b.s*=Math.exp(-2.6*dt);b.P.y=b.com.y+Math.min(.12,b.th*.1);b.q.setFromAxisAngle(SM.a.set(b.dz,0,-b.dx),b.th)}
    else{b.vy-=9.8*dt;const x=b.P.x+b.vx*dt,z=b.P.z+b.vz*dt;if(W.inside(x,z)){b.vx*=-.35;b.vz*=-.35}else{b.P.x=x;b.P.z=z}b.P.y+=b.vy*dt;const w=b.w.length();if(w>.01)b.q.premultiply(SM.q.setFromAxisAngle(SM.a.copy(b.w).divideScalar(w),Math.min(w,14)*dt)).normalize();
      let lo=1e9;const low=()=>{lo=1e9;for(const c of b.cs)lo=Math.min(lo,SM.a.copy(c).applyQuaternion(b.q).y)};low();
      if(b.P.y+lo<b.g){b.P.y=b.g-lo;if(b.vy<0)b.vy*=b.vy<-1.5?-.28:0;const k=Math.exp(-4.5*dt);b.vx*=k;b.vz*=k;b.w.multiplyScalar(Math.exp(-5*dt));
        /* come to rest on the closest flat side */
        if(b.w.length()<2.5){b.ax||=[1,2,4].map(i=>{const e=b.cs[i].clone().sub(b.cs[0]),l=e.length();return{e:e.normalize(),l}});let bd=0,bw=0,ax=null;for(const{e,l,up}of b.ax){const y=SM.a.copy(e).applyQuaternion(b.q).y,w=up?1:Math.abs(y)/(l+.05);if(w>bw){bw=w;bd=y;ax=e}}SM.a.copy(ax).applyQuaternion(b.q).multiplyScalar(b.ax[0].up?1:Math.sign(bd));SM.q.setFromUnitVectors(SM.a,SM.b.set(0,1,0));const r=new T.Quaternion().slerp(SM.q,Math.min(1,dt*7));b.q.premultiply(r).normalize();low();b.P.y=b.g-lo;
          if(Math.abs(bd)>.9995&&Math.hypot(b.vx,b.vz)<.2||b.t>7)b.on=false}}}
    settleAt(b)}}
