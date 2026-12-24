/* ===== 3. WORLD ===== */
let W=null;
const C=c=>new T.Color(c),WHITE=C('#ffffff');
function build(map,place,isSketch){
  if(W){scene.remove(W.group);W.group.traverse(o=>{o.geometry?.dispose();o.dispose?.()})}
  const [s,w,n,e]=place.box,la=(s+n)/2,lo=(w+e)/2,kx=111320*Math.cos(la*Math.PI/180),kz=110850,X=p=>[(p.lon-lo)*kx,(la-p.lat)*kz];
  const hx=(e-w)/2*kx,hz=(n-s)/2*kz,group=new T.Group();
  const ways=[],areas=[],coast=[],bld=[],rails=[],trees=[],sig=[];
  for(const el of map.elements){const t=el.tags||{};
    if(el.type=='node'){if(t.natural=='tree')trees.push(X(el));if(t.highway=='traffic_signals')sig.push(X(el));continue}
    let rings;if(el.type=='way')rings=[el.geometry||[]];
    else rings=[...join((el.members||[]).filter(m=>m.type=='way'&&m.role!='inner').map(m=>m.geometry)),...(t.building?[]:join((el.members||[]).filter(m=>m.role=='inner').map(m=>m.geometry)))];
    rings=rings.map(r=>r.filter(Boolean).map(X)).filter(r=>r.length>1);if(!rings.length)continue;
    if(t.highway){if(!t.tunnel&&!/proposed|construction|corridor|platform|elevator/.test(t.highway))(t.area=='yes'?areas:ways).push({t,rings,pts:rings[0]})}
    else if(t.railway)rails.push(el.geometry);
    else if(t.building){if(!/^(roof|no)$/.test(t.building))for(const r of rings)if(r.length>3)bld.push({t,pts:r})}
    else if(t.natural=='coastline')coast.push(rings[0]);else areas.push({t,rings});
  }
  /* the shoreline: the easternmost coast for every row, so everything beyond it is sea */
  const CW=1536,CH=Math.min(4096,Math.round(CW*hz/hx)),shore=new Float32Array(CH).fill(NaN);
  const px=x=>(x+hx)/(2*hx)*CW,pz=z=>(z+hz)/(2*hz)*CH;
  for(const c of coast)for(let i=1;i<c.length;i++){let[a,b]=[c[i-1],c[i]];if(a[1]>b[1])[a,b]=[b,a];
    for(let r=Math.max(0,Math.ceil(pz(a[1])));r<CH&&r<=pz(b[1]);r++){const z=r/CH*2*hz-hz,x=a[0]+(b[0]-a[0])*((z-a[1])/((b[1]-a[1])||1));if(!(shore[r]>=x))shore[r]=x}}
  let last=shore.find(v=>!isNaN(v))??hx*3;for(let r=0;r<CH;r++)isNaN(shore[r])?shore[r]=last:last=shore[r];
  const shoreAt=z=>shore[clamp(Math.round(pz(z)),0,CH-1)];

  /* streets: lengths, nodes and a fast "which street is closest" lookup */
  const segs=new Map(),nodes=new Map(),rank=t=>PATHS.test(t.highway)?0:t.highway=='service'?1:/residential|living|unclass/.test(t.highway)?2:3;
  for(const r of ways){const t=r.t,type=t.highway.replace('_link','');r.k=rank(t);r.pts=r.pts.filter((a,i)=>!i||Math.hypot(a[0]-r.pts[i-1][0],a[1]-r.pts[i-1][1])>.05);if(r.pts.length<2)continue;
    r.lanes=clamp(parseInt(t.lanes)||(r.k>=2?(t.oneway=='yes'&&r.k==2?1:2):1),1,6);r.one=t.oneway=='yes';
    r.half=(parseFloat(t.width)||Math.max(WIDTH[type]||6,r.k>=2?r.lanes*3.3:0))/2;r.cum=[0];r.mall=type=='pedestrian';
    r.pts.forEach((p,i)=>{if(i)r.cum.push(r.cum[i-1]+Math.hypot(p[0]-r.pts[i-1][0],p[1]-r.pts[i-1][1]));put(nodes,key(p),{r,i})});r.L=r.cum.at(-1);
    for(let i=1;i<r.pts.length;i++){const a=r.pts[i-1],b=r.pts[i],L=r.cum[i]-r.cum[i-1],sg={a,b,r,L,i},seen=new Set;
      for(let d=0;d<=L+14;d+=15)for(const[ox,oz]of[[0,0],[20,0],[-20,0],[0,20],[0,-20]]){const q=Math.min(d,L)/(L||1),k=hash(a[0]+(b[0]-a[0])*q+ox,a[1]+(b[1]-a[1])*q+oz);if(!seen.has(k)){seen.add(k);put(segs,k,sg)}}}}
  const roads=ways.filter(r=>r.cum);
  const near=(x,z,ok)=>{let best=null,bd=1e9;for(const o of segs.get(hash(x,z))||[]){if(ok&&!ok(o.r))continue;const dx=o.b[0]-o.a[0],dz=o.b[1]-o.a[1],t=clamp(((x-o.a[0])*dx+(z-o.a[1])*dz)/(o.L*o.L||1),0,1),d=Math.hypot(x-o.a[0]-dx*t,z-o.a[1]-dz*t);
    if(d-o.r.half<bd){bd=d-o.r.half;best={r:o.r,d,edge:bd,x:o.a[0]+dx*t,z:o.a[1]+dz*t,h:Math.atan2(dx,dz),s:o.r.cum[o.i-1]+o.L*t}}}return best};
  const car=r=>r.k>=2,at=(r,s)=>{let i=1;while(i<r.pts.length-1&&r.cum[i]<s)i++;const a=r.pts[i-1],b=r.pts[i],q=(s-r.cum[i-1])/((r.cum[i]-r.cum[i-1])||1);return{x:lerp(a[0],b[0],q),z:lerp(a[1],b[1],q),h:Math.atan2(b[0]-a[0],b[1]-a[1])}};

  /* buildings: tidy outlines first, because paving and planting depend on them */
  const bgrid=new Map(),list=[],named=[];
  for(const b of bld){let p=b.pts.slice();if(Math.hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])<.05)p.pop();p=p.filter((a,i)=>{const q=p[(i+p.length-1)%p.length];return Math.hypot(a[0]-q[0],a[1]-q[1])>.15});if(p.length<3)continue;
    let A=0,cx=0,cz=0;p.forEach((a,i)=>{const c=p[(i+1)%p.length];A+=a[0]*c[1]-c[0]*a[1];cx+=a[0];cz+=a[1]});if(A>0)p.reverse();A=Math.abs(A/2);cx/=p.length;cz/=p.length;if(A<10||Math.abs(cx)>hx*1.12||Math.abs(cz)>hz*1.12)continue;
    const t=b.t,sd=rand(cx*.37+cz*.73),lv=parseFloat(t['building:levels']),tagH=parseFloat(t.height);
    const house=/house|detached|garage|shed|carport|hut|bungalow|terrace/.test(t.building)||(t.building=='yes'&&A<330&&!(lv>3)&&!(tagH>11)&&!isSketch);
    let h=tagH||(lv?lv*3.1+1.2:0)||(house?3.4+(sd>.45?2.8:0):A<260?6.2+sd*4:8+sd*9);const q1=/^Q1\b/.test(t.name||'');if(q1)h=245;
    const xs=p.map(a=>a[0]),zs=p.map(a=>a[1]),o={p,A,cx,cz,h,sd,house,t,q1,low:parseFloat(t.min_height)||0,bb:[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)]};list.push(o);
    for(let i=Math.floor(o.bb[0]/40);i<=Math.floor(o.bb[1]/40);i++)for(let j=Math.floor(o.bb[2]/40);j<=Math.floor(o.bb[3]/40);j++)put(bgrid,i+','+j,o);
    if(t.name&&o.low<4)named.push({name:t.name,x:cx,z:cz,h,tip:q1?322.5:h})}
  const pip=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!=(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
  const hitB=(x,z)=>{let m=0;for(const o of bgrid.get(hash(x,z))||[])if(x>=o.bb[0]&&x<=o.bb[1]&&z>=o.bb[2]&&z<=o.bb[3]&&(o.H||o.h)>m&&pip(o.p,x,z)){m=Math.max(m,o.h);if(o.core)for(const c of o.core)if(c.h>m&&pip(c.p,x,z))m=c.h}return m},inside=(x,z)=>hitB(x,z)>0;

  /* paint the ground: colour picture, plus a mask (red water, green metres from shore, blue sand) */
  const mk=()=>{const c=document.createElement('canvas');c.width=CW;c.height=CH;return c},col=mk(),g=col.getContext('2d',{willReadFrequently:true}),msk=mk(),m=msk.getContext('2d',{willReadFrequently:true});
  const LAWN='#7fa05a',PAVED='#b5aea3',trace=(c,rings)=>{c.beginPath();for(const r of rings)r.forEach((p,i)=>c[i?'lineTo':'moveTo'](px(p[0]),pz(p[1])));c.fill('evenodd')},step=2*hx/CW;
  g.fillStyle=LAWN;g.fillRect(0,0,CW,CH);m.fillStyle='#000';m.fillRect(0,0,CW,CH);
  g.fillStyle=g.strokeStyle=PAVED;g.lineJoin='round';for(const b of list)if(!b.house){g.lineWidth=(b.h>14?20:26)/step;g.beginPath();b.p.forEach((p,i)=>g[i?'lineTo':'moveTo'](px(p[0]),pz(p[1])));g.closePath();g.stroke();g.fill()}
  const ord=a=>a.t.natural=='water'?2:/beach|sand/.test(a.t.natural)?1:0;areas.sort((a,b)=>ord(a)-ord(b));
  for(const a of areas){const t=a.t,wa=t.natural=='water';g.fillStyle=wa?'#2c5a5e':t.natural?'#dcc79a':t.highway?PAVED:LAWN;trace(g,a.rings);if(t.natural){m.fillStyle=wa?'#f00':'#00f';trace(m,a.rings)}}
  const gi=g.getImageData(0,0,CW,CH),mi=m.getImageData(0,0,CW,CH);
  for(let r=0;r<CH;r++)for(let c=0;c<CW;c++){const o=(r*CW+c)*4,d=c*step-hx-shore[r];if(d>=0){gi.data[o]=30;gi.data[o+1]=98;gi.data[o+2]=122;mi.data[o]=255;mi.data[o+2]=0}else if(d>-9){mi.data[o+2]=255;mi.data[o]=0}mi.data[o+1]=clamp(128+d,0,255)}
  g.putImageData(gi,0,0);m.putImageData(mi,0,0);
  const tex=(c,srgb)=>{const t=new T.CanvasTexture(c);t.flipY=false;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t},px4=(x,z)=>((clamp(pz(z)|0,0,CH-1))*CW+clamp(px(x)|0,0,CW-1))*4;
  const wet=(x,z)=>mi.data[px4(x,z)]>128,sand=(x,z)=>mi.data[px4(x,z)+2]>128,lawn=(x,z)=>{const o=px4(x,z);return gi.data[o+1]>gi.data[o]+15&&gi.data[o+1]>gi.data[o+2]+30};
  const BIG=9000,q=[[-BIG,-BIG],[BIG,-BIG],[BIG,BIG],[-BIG,BIG]],gg=new T.BufferGeometry();
  gg.setAttribute('position',new T.Float32BufferAttribute(q.flatMap(([x,z])=>[x,0,z]),3));gg.setAttribute('normal',new T.Float32BufferAttribute(q.flatMap(()=>[0,1,0]),3));gg.setAttribute('color',new T.Float32BufferAttribute(new Array(12).fill(1),3));gg.setAttribute('info',new T.Float32BufferAttribute(new Array(12).fill(0),3));
  gg.setAttribute('uv',new T.Float32BufferAttribute(q.flatMap(([x,z])=>[(x+hx)/(2*hx),(z+hz)/(2*hz)]),2));gg.setIndex([0,2,1,0,3,2]);
  const ground=new T.Mesh(gg,MAT.ground(tex(col,true),tex(msk)));ground.receiveShadow=true;ground.renderOrder=-10;group.add(ground);

  /* road surfaces */
  const lay=[new M3,new M3,new M3,new M3],tar=C('#d6d6d8'),tar2=C('#f3f0ea');
  const ribbon=(M,p,half,y,c,lanes=1,cap=true)=>{let len=0,prev;p.forEach((a,i)=>{const b=p[i-1]||a,d=p[i+1]||a;let ax=a[0]-b[0],az=a[1]-b[1],bx=d[0]-a[0],bz=d[1]-a[1],l1=Math.hypot(ax,az)||1,l2=Math.hypot(bx,bz)||1;
      if(i)len+=l1;ax/=l1;az/=l1;bx/=l2;bz/=l2;let tx=ax+bx,tz=az+bz,l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;const mi=Math.min(1.8,1/Math.max(.3,Math.abs((i?ax:bx)*tx+(i?az:bz)*tz))),nx=-tz*half*mi,nz=tx*half*mi;
      const L=M.v(a[0]+nx,y,a[1]+nz,0,1,0,c,0,len,lanes);M.v(a[0]-nx,y,a[1]-nz,0,1,0,c,1,len,lanes);if(i)M.i.push(prev,L,prev+1,prev+1,L,L+1);prev=L});
    if(cap)for(const a of[p[0],p.at(-1)])disc(M,a[0],a[1],half,y,c)};
  const disc=(M,x,z,r,y,c)=>{const o=M.v(x,y,z,0,1,0,c,0,0,1);for(let k=0;k<=16;k++){const t=k/16*TAU,j=M.v(x+Math.cos(t)*r,y,z+Math.sin(t)*r,0,1,0,c,0,0,1);if(k)M.i.push(o,j,j-1)}};
  for(const r of roads){if(r.k==0)continue;r.k==1?ribbon(lay[0],r.pts,r.half,.012,tar2,1):ribbon(lay[1],r.pts,r.half,.02,tar,r.lanes,true)}

  /* junctions: clean tar, stop lines, crossings and signals */
  const juncs=[],P=C('#ffffff'),rect=(x,z,h,w,l)=>{const a=Math.sin(h),b=Math.cos(h),c=(u,v)=>[x+b*u+a*v,.03,z-a*u+b*v];lay[3].quad([c(-w/2,-l/2),c(-w/2,l/2),c(w/2,l/2),c(w/2,-l/2)],[0,1,0],P,[[0,0,-1],[0,0,-1],[0,0,-1],[0,0,-1]])};
  for(const[,a]of nodes){const arms=[];for(const{r,i}of a)if(car(r)||r.mall){if(i>0)arms.push({r,i,d:-1});if(i<r.pts.length-1)arms.push({r,i,d:1})}
    const ca=arms.filter(m=>car(m.r));if(arms.length<3||ca.length<2)continue;const p=a[0].r.pts[a[0].i],half=Math.max(...ca.map(m=>m.r.half)),big=ca.length>2&&(sig.length?sig.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<half+14):ca.filter(m=>m.r.k==3).length>1&&rand(p[0]+p[1])>.5);
    disc(lay[2],p[0],p[1],half*1.12,.024,tar);if(juncs.some(j=>Math.hypot(j.x-p[0],j.z-p[1])<24&&j.big))continue;
    const J={x:p[0],z:p[1],half,big,arms:[]};juncs.push(J);
    for(const m of ca){const q=m.r.pts[m.i+m.d],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<half+9)continue;const h=Math.atan2(q[0]-p[0],q[1]-p[1]),dx=Math.sin(h),dz=Math.cos(h),H=m.r.half,D=half+3.4;J.arms.push({r:m.r,i:m.i,d:m.d,h,D});
      const cx=Math.cos(h),cz=-Math.sin(h);                             // to the left when leaving; arriving traffic keeps to the other side
      lay[2].quad([[-H,half*.7],[-H,D+3.6],[H,D+3.6],[H,half*.7]].map(([u,v])=>[p[0]+cx*u+dx*v,.024,p[1]+cz*u+dz*v]),[0,1,0],tar,[[0,0,1],[0,9,1],[1,9,1],[1,0,1]]);
      if(big){rect(p[0]+dx*D,p[1]+dz*D,h,H*2-.5,.13);rect(p[0]+dx*(D-2.6),p[1]+dz*(D-2.6),h,H*2-.5,.13)}
      const inb=!m.r.one||(m.d<0);if(inb){const sd=m.r.one?0:-H/2,ww=(m.r.one?H*2:H)-.5,nl=m.r.one?m.r.lanes:Math.max(1,m.r.lanes/2|0);rect(p[0]+dx*(D+1.1)+cx*sd,p[1]+dz*(D+1.1)+cz*sd,h,ww,big?.35:.25);
        if(big&&L>40)for(let l=0;l<nl;l++){const o=(m.r.one?-H:-H)+(m.r.one?2*H:H)/nl*(l+.5),ax=p[0]+dx*(D+8)+cx*o,az=p[1]+dz*(D+8)+cz*o;rect(ax+dx*1.2,az+dz*1.2,h,.16,3.2);
          const T3=(u,v)=>[ax+cx*u+dx*v,.03,az+cz*u+dz*v];lay[3].quad([T3(-.45,-.2),T3(.45,-.2),T3(0,-1.7),T3(0,-1.7)],[0,1,0],P,[[0,0,-1],[0,0,-1],[0,0,-1],[0,0,-1]])}}}}
  /* footpaths: raised 15 cm with a kerb, cut away wherever another street crosses */
  const walk=new M3,cw0=C('#e4dfd6'),kc=C('#c9c4ba'),mallC=C('#fbf3e8'),KH=.15,foot=[];
  const other=(x,z,r,m=0)=>{for(const o of segs.get(hash(x,z))||[]){if(o.r==r||o.r.k<1)continue;const dx=o.b[0]-o.a[0],dz=o.b[1]-o.a[1],t=clamp(((x-o.a[0])*dx+(z-o.a[1])*dz)/(o.L*o.L||1),0,1);if(Math.hypot(x-o.a[0]-dx*t,z-o.a[1]-dz*t)<o.r.half+m)return true}return false};
  const slabs=new Map(),SL=8,cut=(x,z,x2,z2,ok)=>{let a=0,b=1;for(let i=0;i<7;i++){const t=(a+b)/2;ok(x+(x2-x)*t,z+(z2-z)*t)?a=t:b=t}return[x+(x2-x)*a,z+(z2-z)*a]};   /* cut: walks from a good point towards a bad one and stops at the edge */
  const slab=q=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of q){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}for(let i=Math.floor(x0/SL);i<=Math.floor(x1/SL);i++)for(let j=Math.floor(z0/SL);j<=Math.floor(z1/SL);j++)put(slabs,i+','+j,q)};
  const top=(q,I,c,Y)=>{let A=0;q.forEach((p,i)=>{const n=q[(i+1)%q.length];A+=p[0]*n[1]-n[0]*p[1]});if(Math.abs(A)<.02)return;if(A>0){q=q.slice().reverse();I=I.slice().reverse()}walk.quad(q.map(p=>[p[0],Y,p[1]]),[0,1,0],c,I);if(Y==KH)slab(q)};
  const side=(a,b,nx,nz)=>{if(Math.hypot(a[0]-b[0],a[1]-b[1])<.04)return;const q=[[a[0],0,a[1]],[a[0],KH,a[1]],[b[0],KH,b[1]],[b[0],0,b[1]]],w=(b[0]-a[0])*nz-(b[1]-a[1])*nx>0,I=q.map((_,i)=>[-1,i>1?1:0,0]);walk.quad(w?q.reverse():q,[nx,0,nz],kc,I)};
  const tips=new Map();
  for(const r of roads){if(r.k==1)continue;
    if(r.k==0){const c=r.mall?mallC:cw0,H=r.half,y=r.mall?.05:.04,D=[...r.cum];for(let d=2;d<r.L;d+=2)D.push(d);D.sort((p,q)=>p-q);const ok=(x,z)=>!other(x,z,r,0),pt=d=>{const p=at(r,d),e=at(r,Math.min(r.L,d+.4)),b=at(r,Math.max(0,d-.4)),h=Math.atan2(Math.sin(e.h)+Math.sin(b.h),Math.cos(e.h)+Math.cos(b.h));return{x:p.x,z:p.z,nx:-Math.cos(h)*H,nz:Math.sin(h)*H,d,ok:ok(p.x,p.z)}};
      const seg=(a,b)=>top([[a.x+a.nx,a.z+a.nz],[b.x+b.nx,b.z+b.nz],[b.x-b.nx,b.z-b.nz],[a.x-a.nx,a.z-a.nz]],r.mall?[[0,a.d,1],[0,b.d,1],[1,b.d,1],[1,a.d,1]]:[[-1,0,0],[-1,0,0],[-1,0,0],[-1,0,0]],c,y);let a=null,gone=null;
      const edge=(g,b)=>{let u=0,v=1;for(let i=0;i<7;i++){const t=(u+v)/2,p=at(r,g.d+(b.d-g.d)*t);ok(p.x,p.z)?u=t:v=t}return pt(g.d+(b.d-g.d)*u)};
      for(const d of D){if(a&&d-a.d<.02)continue;const b=pt(d);if(a){if(a.ok&&b.ok)seg(a,b);else if(a.ok){const e=edge(a,b);seg(a,e);gone=e}else if(b.ok){const e=edge(b,a);seg(e,b);
            if(gone&&!r.mall){const l=e.d-gone.d,m=at(r,(e.d+gone.d)/2),n=near(m.x,m.z,q=>q.k>=2);if(l>4&&l<26&&n&&n.edge<0)for(const u of[-1,1])rect(m.x+gone.nx*u,m.z+gone.nz*u,Math.atan2(e.x-gone.x,e.z-gone.z),.14,l-.3)}gone=null}}a=b}continue}
    const wd=r.k==3?4.2:3.4,st=1.5,cw=/esplanade/i.test(r.t.name||'')?C('#e2cdb0'):cw0,N=Math.ceil(r.L/st),ok=(x,z)=>!other(x,z,r,-.03)&&!wet(x,z),K=3;
    for(const sd of[-1,1]){let a=null;for(let i=0;i<=N;i++){const d=Math.min(i*st,r.L),p=at(r,d),nx=-Math.cos(p.h)*sd,nz=Math.sin(p.h)*sd,b={d,nx,nz,q:[]};for(let j=0;j<=K;j++){const o=r.half+wd*j/K,x=p.x+nx*o,z=p.z+nz*o;b.q.push([x,z,ok(x,z)])}
        if((i==0||i==N)&&b.q[0][2]&&b.q[K][2])put(tips,key(r.pts[i?r.pts.length-1:0]),{q:b.q,r,cw});
        if(a){const whole=a.q.every(v=>v[2])&&b.q.every(v=>v[2]),st2=whole?K:1;
          for(let j=0;j<K;j+=st2){const u0=j/K,u1=(j+st2)/K,c=[a.q[j],a.q[j+st2],b.q[j+st2],b.q[j]],I=[[u0,a.d,0],[u1,a.d,0],[u1,b.d,0],[u0,b.d,0]],n=c.filter(v=>v[2]).length;if(!n)continue;
            if(n==4){top(c,I,cw,KH);if(j==0)side(c[0],c[3],-nx,-nz);if(j+st2==K)side(c[1],c[2],nx,nz);continue}
            /* another street cuts through this piece: keep the part outside it */
            const P=[],J=[],E=[];for(let k=0;k<4;k++){const v=c[k],w=c[(k+1)%4],mix=t=>I[k].map((q,h)=>q+(I[(k+1)%4][h]-q)*t);if(v[2]){P.push([v[0],v[1]]);J.push(I[k])}if(v[2]!=w[2]){const e=v[2]?cut(v[0],v[1],w[0],w[1],ok):cut(w[0],w[1],v[0],v[1],ok);P.push(e);J.push(mix(.5));E.push(e)}}
            if(P.length<3)continue;let mx=0,mz=0;for(const q of P){mx+=q[0]/P.length;mz+=q[1]/P.length}
            for(let k=1;k<P.length-1;k+=2){const q=[P[0],P[k],P[k+1],P[k+2]||P[k+1]],h=[J[0],J[k],J[k+1],J[k+2]||J[k+1]];top(q,h,cw,KH)}
            if(E.length==2){let ex=-(E[1][1]-E[0][1]),ez=E[1][0]-E[0][0];const l=Math.hypot(ex,ez)||1;ex/=l;ez/=l;if((mx-E[0][0])*ex+(mz-E[0][1])*ez>0){ex=-ex;ez=-ez}side(E[0],E[1],ex,ez)}
            if(j==0&&(c[0][2]||c[3][2])){const g=c[0][2]?c[0]:cut(c[3][0],c[3][1],c[0][0],c[0][1],ok),h=c[3][2]?c[3]:cut(c[0][0],c[0][1],c[3][0],c[3][1],ok);side(g,h,-nx,-nz)}if(j+st2==K&&(c[1][2]||c[2][2])){const g=c[1][2]?c[1]:cut(c[2][0],c[2][1],c[1][0],c[1][1],ok),h=c[2][2]?c[2]:cut(c[1][0],c[1][1],c[2][0],c[2][1],ok);side(g,h,nx,nz)}}}
        a=b}}}
  /* where a street bends from one piece to the next, fill the gap between the two footpaths */
  for(const L of tips.values())for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const A=L[i],B=L[j];if(A.r==B.r&&A.q==B.q)continue;const g=Math.hypot(A.q[0][0]-B.q[0][0],A.q[0][1]-B.q[0][1]),h=Math.hypot(A.q.at(-1)[0]-B.q.at(-1)[0],A.q.at(-1)[1]-B.q.at(-1)[1]);if(h<g+.05||g>5||h>9)continue;const m=[(A.q[0][0]+B.q[0][0]+A.q.at(-1)[0]+B.q.at(-1)[0])/4,(A.q[0][1]+B.q[0][1]+A.q.at(-1)[1]+B.q.at(-1)[1])/4];if(other(m[0],m[1],null,-.1))continue;const c=[A.q[0],A.q.at(-1),B.q.at(-1),B.q[0]];top(c,c.map(()=>[-1,0,0]),A.cw,KH);const o=[c[1][0]+c[2][0]-c[0][0]-c[3][0],c[1][1]+c[2][1]-c[0][1]-c[3][1]],l=Math.hypot(...o)||1;side(c[1],c[2],o[0]/l,o[1]/l);side(c[0],c[3],-o[0]/l,-o[1]/l)}
  /* the true height of the ground anywhere: everything that stands or rolls uses this */
  const onSlab=(q,x,z)=>{let s=0;for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],c=(b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0]);if(Math.abs(c)<1e-6)continue;if(s&&(c>0)!=(s>0))return false;s=c}return true};
  const floor=(x,z)=>{for(const q of slabs.get(Math.floor(x/SL)+','+Math.floor(z/SL))||[])if(onSlab(q,x,z))return KH;const e=near(x,z);return e&&e.edge<0?e.r.k==0?e.r.mall?.05:.04:.02:0};
  lay.forEach((M,i)=>{if(!M.i.length)return;const o=M.mesh(MAT.road(i+1),false);o.renderOrder=-9+i;group.add(o)});const wm=walk.mesh(MAT.walk);wm.renderOrder=-4;group.add(wm);
  /* tram track */
  const track=join(rails).map(r=>r.map(X)).map(p=>({p,L:p.reduce((s,a,i)=>i?s+Math.hypot(a[0]-p[i-1][0],a[1]-p[i-1][1]):0,0)})).sort((a,b)=>b.L-a.L);
  const TM=new M3,steel=C('#9aa0a6'),bed=C('#c9c6c0'),off=(p,o)=>p.map((a,i)=>{const b=p[i+1]||a,c=p[i+1]?a:p[i-1],dx=b[0]-c[0],dz=b[1]-c[1],l=Math.hypot(dx,dz)||1;return[a[0]-dz/l*o,a[1]+dx/l*o]}),BD=new M3;
  for(const{p}of track){ribbon(BD,p,1.45,.028,bed,1,false);for(const o of[-.72,.72])ribbon(TM,off(p,o),.045,.045,steel,10.25,false)}
  if(TM.i.length){const b=BD.mesh(MAT.road(5),false);b.renderOrder=-5;group.add(b);const t=TM.mesh(patchPlainSteel(),false);t.renderOrder=-3;group.add(t)}

  /* buildings */
  const cells=new Map(),glassM=new M3,WALLS=[['#ffffff','#f4efe6','#fbfaf7','#e9eef0'],['#ffffff','#f3e2c8','#efe9dc','#f0d9cf'],['#ffffff','#e6eef2','#f2f2ee','#dfe7ea'],['#ffffff','#fbf4e8','#f6e9de','#e8eff3'],['#ffffff','#e2c9b8','#cfae9a','#f1ddc8'],['#ffffff','#e3f0f2','#f4f4ee','#cfe3ea'],['#ffffff','#fbe9d2','#f7dccb','#e9eeee']].map(a=>a.map(C)),SLAB=['#eceae4','#d8ceb8','#c3cad2','#f3f1ec','#cfcac0','#e6ebec','#d9d2c2'].map(C),RAIL=['#f6f5f1','#f6f5f1','#efe7d8','#f2dccd','#d5e2ea','#e6e9e8'].map(C),ACC=['#7fa9bf','#d9a58a','#2f4a6b','#b9c7b4','#c96f4a','#e3c06a'].map(C),ROOF=['#8f4a37','#6f7376','#54595e','#a9a79f','#7a5a48','#c9c9c4'].map(C),flatR=C('#a8a49b'),AWN=['#f4f3ef','#1f5a73','#d9553b','#2d2f33','#e8b23a','#3d7a63'].map(C);
  const offs=(p,d)=>p.map((a,i)=>{const b=p[(i+p.length-1)%p.length],c=p[(i+1)%p.length];let ax=a[0]-b[0],az=a[1]-b[1],bx=c[0]-a[0],bz=c[1]-a[1],l1=Math.hypot(ax,az)||1,l2=Math.hypot(bx,bz)||1;ax/=l1;az/=l1;bx/=l2;bz/=l2;let nx=-(az+bz),nz=ax+bx,l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;const m=Math.min(2,1/Math.max(.35,nx*-az+nz*ax));return[a[0]+nx*d*m,a[1]+nz*d*m]});
  const lid=(M,p,y,c,code)=>{const o=M.p.length/3,v=p.map(a=>new T.Vector2(a[0],a[1]));p.forEach(a=>M.v(a[0],y,a[1],0,1,0,c,0,0,code));for(const f of T.ShapeUtils.triangulateShape(v,[])){const[a,b,c2]=f.map(i=>v[i]),up=(b.x-a.x)*(c2.y-a.y)-(b.y-a.y)*(c2.x-a.x)<0;M.i.push(o+f[0],o+f[up?1:2],o+f[up?2:1])}};
  const under=(M,p,y,c)=>{const o=M.p.length/3,v=p.map(a=>new T.Vector2(a[0],a[1]));p.forEach(a=>M.v(a[0],y,a[1],0,-1,0,c,0,0,9.5));for(const f of T.ShapeUtils.triangulateShape(v,[])){const[a,b,c2]=f.map(i=>v[i]),up=(b.x-a.x)*(c2.y-a.y)-(b.y-a.y)*(c2.x-a.x)<0;M.i.push(o+f[0],o+f[up?2:1],o+f[up?1:2])}};
  const wall=(M,a,b,y0,y1,N,c,A)=>M.quad([[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],N,c,A);
  const hedges=[],shops=[],rooms=[];let nB=0;
  for(const b of list){const{p,h,sd,house,low}=b,k=Math.floor(b.cx/300)+','+Math.floor(b.cz/300);if(!cells.has(k))cells.set(k,new M3);const M=cells.get(k),tall=h>14&&!house,nm=b.t.name||'',R1=rand(sd*91.7+3),R2=rand(sd*53.1+8),lm=b.q1?'q1':/\bsoul\b/i.test(nm)?'soul':/circle on cavill/i.test(nm)?'circle':/novotel/i.test(nm)?'novotel':'';nB++;
    /* families seen in Surfers Paradise: 0 white with glass rails, 1 cream eighties, 2 dark office glass, 3 white with solid balcony fronts, 4 orange brick, 5 teal glass, 6 cream hotel */
    let set,rail='',shape='flat',D=1.2;if(tall){if(h<40&&R2>.62){set=4;shape='none'}else if(R1<.15){set=0;rail='glass'}else if(R1<.28){set=0;rail='glass';shape='wave';D=1.7}else if(R1<.42){set=3;rail='solid'}else if(R1<.55){set=3;rail='solid';shape='scallop';D=1.5}else if(R1<.66){set=R2>.4?3:0;rail=R2>.4?'solid':'glass';shape='saw';D=1.6}else if(R1<.76){set=1;D=.95}else if(R1<.85){set=6;shape='none'}else if(R1<.93){set=5;shape='none'}else{set=2;shape='none'}
      if(lm=='q1'){set=5;shape='none'}if(lm=='soul'){set=2;shape='none'}if(lm=='circle'){set=0;rail='glass';shape='wave';D=2}if(lm=='novotel'){set=3;rail='solid';shape='wave';D=1.4}}else set=[1,3,4,6,0,4][R1*6|0];
    const cs=set<3?set:set+8,rc0=RAIL[R2*6|0],acc=lm=='novotel'?C('#1d3f8f'):ACC[R2*37%6|0];
    const wc=lm=='soul'?C('#5f93c4'):WALLS[set][sd*97%4|0],hs=(Math.floor((sd*7.31)%1*95)+.5)/97,GF=4.7,simp=p.filter((a,i)=>{const q=p[(i+p.length-1)%p.length];return Math.hypot(a[0]-q[0],a[1]-q[1])>.8}),hf=house||(!tall&&sd>.62);
    const shopH=!house&&low<2&&h>=4.2,isShop=p.map((a,i)=>{const d=p[(i+1)%p.length],l=Math.hypot(d[0]-a[0],d[1]-a[1]);if(!shopH||l<=3.5)return false;const nx=-(d[1]-a[1])/l,nz=(d[0]-a[0])/l,mx=(a[0]+d[0])/2,mz=(a[1]+d[1])/2,s=near(mx+nx*3,mz+nz*3,r=>car(r)||r.mall);return s&&s.edge<8.5&&!inside(mx+nx*2,mz+nz*2)}),anyShop=isShop.some(Boolean),z9=[[0,0,9.5],[0,0,9.5],[0,0,9.5],[0,0,9.5]],z10=z9.map(()=>[0,0,10.5]),maxL=Math.max(...p.map((a,i)=>{const d=p[(i+1)%p.length];return Math.hypot(d[0]-a[0],d[1]-a[1])})),y00=anyShop?Math.min(GF,h):low,F=Math.max(1,Math.round((h-y00)/3.1)),fh=(h-y00)/F,
      mit=(i,d)=>{const o=offs(p,1)[i];return[o[0]-p[i][0],o[1]-p[i][1]]},ms=tall?offs(p,1).map((o,i)=>[o[0]-p[i][0],o[1]-p[i][1]]):null;let run=0;
    p.forEach((a,i)=>{const d=p[(i+1)%p.length],l=Math.hypot(d[0]-a[0],d[1]-a[1]);if(l<.1)return;const nx=-(d[1]-a[1])/l,nz=(d[0]-a[0])/l,N=[nx,0,nz],mx=(a[0]+d[0])/2,mz=(a[1]+d[1])/2;
      let y=low;const shop=isShop[i];
      if(shop){const n=Math.max(1,Math.round(l/4.7)),o=Math.floor(rand(mx+mz)*50),top=Math.min(GF,h);shopWall(M,wall,p,a,d,l,N,n,o,hs,Math.floor((sd*7.31)%1*95),top,rooms);y=top;shops.push([mx+nx*2,mz+nz*2]);
        if(h>4.4&&rand(mx+mz*3)>.18){const ac=AWN[rand(mx*3.1+mz)*6|0],D=2.7,Y=Math.min(4.66,h-.3),t=.3,A=[a[0]+nx*D,a[1]+nz*D],B=[d[0]+nx*D,d[1]+nz*D],z=[[0,0,9.5],[0,0,9.5],[0,0,9.5],[0,0,9.5]];
          M.quad([[A[0],Y+t,A[1]],[B[0],Y+t,B[1]],[d[0],Y+t,d[1]],[a[0],Y+t,a[1]]],[0,1,0],flatR,z);M.quad([[a[0],Y,a[1]],[d[0],Y,d[1]],[B[0],Y,B[1]],[A[0],Y,A[1]]],[0,-1,0],SLAB[0],z);wall(M,A,B,Y,Y+t,N,ac,[[0,0,10.5],[0,0,10.5],[0,0,10.5],[0,0,10.5]]);
          const ux=(d[0]-a[0])/l,uz=(d[1]-a[1])/l;wall(M,a,A,Y,Y+t,[-ux,0,-uz],ac,[[0,0,10.5],[0,0,10.5],[0,0,10.5],[0,0,10.5]]);wall(M,B,d,Y,Y+t,[ux,0,uz],ac,[[0,0,10.5],[0,0,10.5],[0,0,10.5],[0,0,10.5]])}}
      if(h-y>.4){if(hf){const n=Math.max(1,Math.round(l/7.4)),v=(h-y)/(h-y>4.4?6.2:3.1)*.5*(h-y>4.4?2:1),code=4+(sd*13%4|0)+hs;const v1=h-y>4.4?Math.max(1,Math.round((h-y)/6.2)):.49;wall(M,a,d,y,h,N,WHITE,[[0,0,code],[n,0,code],[n,v1,code],[0,v1,code]])}
        else if(!tall){const n=Math.max(1,Math.round(l/4)),G=Math.max(1,Math.round((h-y)/3.1)),o=i*7;wall(M,a,d,y,h,N,wc,[[o,0,cs+hs],[o+n,0,cs+hs],[o+n,G,cs+hs],[o,G,cs+hs]])}
        else{if(y<y00-.1){const n=Math.max(1,Math.round(l/4));wall(M,a,d,y,y00,N,wc,[[0,0,cs+hs],[n,0,cs+hs],[n,1,cs+hs],[0,1,cs+hs]])}
          /* narrow ends are often plain rendered walls with one strip of windows */
          const at=t=>[lerp(a[0],d[0],t),lerp(a[1],d[1],t)],blank=set!=2&&set!=5&&!lm&&l>9&&l<maxL*.8&&R2<.6||lm=='novotel'&&l>9&&l<maxL*.99,c0=blank?.5-Math.min(.34,4.2/l):0,c1=1-c0,n=Math.max(1,Math.round(l*(c1-c0)/4)),o=i*7+(sd*40|0);
          if(blank){const cc=R1*7%1<.35||lm?acc:wc;for(const[u,v]of[[0,c0],[c1,1]]){wall(M,at(u),at(v),y00,h,N,wc,z9);if((R1*7%1<.35||lm)&&l>12){const m=(u+v)/2,w=.9/l,e=.06,q=t=>{const k=at(t);return[k[0]+nx*e,k[1]+nz*e]};wall(M,q(m-w),q(m+w),y00,h,N,cc,z10)}}}
          wall(M,at(c0),at(c1),y00,h,N,wc,[[o,0,cs+hs],[o+n,0,cs+hs],[o+n,F,cs+hs],[o,F,cs+hs]]);
          if(shape=='none'){if(set==2||set==5)for(let q=0;q<=n;q+=lm=='q1'?2:1){const w=lm=='q1'?.16:.05,k=at(q/n),D=lm=='q1'?.5:.16,ux=(d[0]-a[0])/l,uz=(d[1]-a[1])/l,e=[k[0]+nx*D,k[1]+nz*D],sc=lm=='q1'?RAIL[0]:SLAB[set];wall(M,[e[0]-ux*w,e[1]-uz*w],[e[0]+ux*w,e[1]+uz*w],y00,h,N,sc,z9);wall(M,[k[0]-ux*w,k[1]-uz*w],[e[0]-ux*w,e[1]-uz*w],y00,h,[-ux,0,-uz],sc,z9);wall(M,[e[0]+ux*w,e[1]+uz*w],[k[0]+ux*w,k[1]+uz*w],y00,h,[ux,0,uz],sc,z9)}}
          else if(l>1.2){                                              // balconies: walk along the front edge, then stack it for every floor
            const T=[],per=l*(c1-c0)/n,m0=ms[i],m1=ms[(i+1)%p.length],dep=(t,u)=>shape=='wave'?D*(.72+.34*Math.sin((run+t*l)*.42+sd*9)):shape=='scallop'?D*(.28+.8*Math.sin(Math.PI*u)):shape=='saw'?D*(u<.83?lerp(.28,1.1,u/.83):lerp(1.1,.28,(u-.83)/.17)):D,put2=(t,u)=>{const k=at(t),g=dep(t,u);T.push([k[0]+lerp(m0[0],m1[0],t)*g,k[1]+lerp(m0[1],m1[1],t)*g,k[0],k[1]])};
            const step=shape=='flat'?[0]:shape=='wave'?(l<6?[0,.5]:[0,.34,.67]):shape=='saw'?[0,.83]:[0,.2,.5,.8];for(let q=0;q<n;q++)if(shape!='flat'||!q)for(const u of step)put2(lerp(c0,c1,(q+u)/n),u);put2(c1,1);
            const caps=blank||l<maxL*.2&&0,sc=set==1?SLAB[1]:SLAB[set],solidR=rail=='solid',fc=solidR?rc0:sc;
            for(let f=anyShop?0:1;f<=F;f++){const yy=y00+f*fh,t=.24,top=f<F&&solidR?yy+.98:yy+.03,low3=f<4||f==F;
              for(let q=1;q<T.length;q++){const A=T[q-1],B=T[q],L=Math.hypot(B[0]-A[0],B[1]-A[1])||1,Nn=[-(B[1]-A[1])/L,0,(B[0]-A[0])/L];M.quad([[A[2],yy-t,A[3]],[B[2],yy-t,B[3]],[B[0],yy-t,B[1]],[A[0],yy-t,A[1]]],[0,-1,0],sc,z9);wall(M,A,B,yy-t,top,Nn,fc,z9);
                if(low3)M.quad([[A[0],yy+.02,A[1]],[B[0],yy+.02,B[1]],[B[2],yy+.02,B[3]],[A[2],yy+.02,A[3]]],[0,1,0],sc,z9);if(solidR&&f<4&&f<F)wall(M,B,A,yy,top,[-Nn[0],0,-Nn[2]],fc,z9);if(rail=='glass'&&f<F)wall(glassM,A,B,yy+.05,yy+1.05,Nn,WHITE)}
              if(blank)for(const[A,s2]of[[T[0],-1],[T.at(-1),1]]){const ux=(d[0]-a[0])/l*s2,uz=(d[1]-a[1])/l*s2,P=[A[2],A[3]],Q=[A[0],A[1]];s2<0?wall(M,P,Q,yy-t,top,[ux,0,uz],fc,z9):wall(M,Q,P,yy-t,top,[ux,0,uz],fc,z9)}}
            if(set==1||shape=='flat'&&R2>.45)for(let q=0;q<=n;q+=set==1?1:2){const t=lerp(c0,c1,q/n),k=at(t),w=.09,g=D*.97,e=[k[0]+nx*g,k[1]+nz*g],ux=(d[0]-a[0])/l,uz=(d[1]-a[1])/l;wall(M,[e[0]-ux*w,e[1]-uz*w],[e[0]+ux*w,e[1]+uz*w],y00,h,N,sc,z9);wall(M,[k[0]-ux*w,k[1]-uz*w],[e[0]-ux*w,e[1]-uz*w],y00,h,[-ux,0,-uz],sc,z9);wall(M,[e[0]+ux*w,e[1]+uz*w],[k[0]+ux*w,k[1]+uz*w],y00,h,[ux,0,uz],sc,z9)}}
          run+=l}}
      if(!house){wall(M,a,d,h,h+.9,N,tall&&shape!='none'?rc0:SLAB[set],[[0,0,9.5],[0,0,9.5],[0,0,9.5],[0,0,9.5]]);wall(M,d,a,h,h+.9,[-nx,0,-nz],SLAB[set],[[0,0,9.5],[0,0,9.5],[0,0,9.5],[0,0,9.5]])}
      if(!shop&&!tall&&l>7||house&&l>6)for(let q=1.6;q<l-1;q+=1.9){const x=a[0]+(d[0]-a[0])*q/l+nx*1.1,z=a[1]+(d[1]-a[1])*q/l+nz*1.1;if(rand(x+z*3)>.42)hedges.push([x,z,rand(x*2+z)])}});
    /* roofs */
    if(house&&p.length<14){const ei=p.map((a,i)=>[a,p[(i+1)%p.length]]).sort((a,b)=>Math.hypot(b[1][0]-b[0][0],b[1][1]-b[0][1])-Math.hypot(a[1][0]-a[0][0],a[1][1]-a[0][1]))[0],L=Math.hypot(ei[1][0]-ei[0][0],ei[1][1]-ei[0][1]),ax=(ei[1][0]-ei[0][0])/L,az=(ei[1][1]-ei[0][1])/L;
      let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const a of p){const u=(a[0]-b.cx)*ax+(a[1]-b.cz)*az,v=-(a[0]-b.cx)*az+(a[1]-b.cz)*ax;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
      if(v1-v0>u1-u0){/* keep the long side as the ridge */}const wv=(v1-v0)/2,vm=(v0+v1)/2,r0=Math.min(u0+wv,(u0+u1)/2),r1=Math.max(u1-wv,(u0+u1)/2),H=h+Math.min(3.4,wv*.44),eo=offs(p,.55),rc=ROOF[sd*53%6|0],rp=a=>{const u=clamp((a[0]-b.cx)*ax+(a[1]-b.cz)*az,r0,r1);return[b.cx+u*ax-vm*az,H,b.cz+u*az+vm*ax]};
      eo.forEach((a,i)=>{const d=eo[(i+1)%eo.length],ra=rp(a),rb=rp(d),l=Math.hypot(d[0]-a[0],d[1]-a[1]);if(l<.1)return;const e1=new T.Vector3(d[0]-a[0],0,d[1]-a[1]),e2=new T.Vector3(ra[0]-a[0],H-h,ra[2]-a[1]),N=e1.cross(e2).normalize();if(N.y<0)N.negate();const y=h-.1,cd=8.5;
        M.quad([[a[0],y,a[1]],[d[0],y,d[1]],rb,ra],[N.x,N.y,N.z],rc,[[0,0,cd],[l,0,cd],[l*.7,3,cd],[l*.3,3,cd]]);const nx=-(d[1]-a[1])/l,nz=(d[0]-a[0])/l;wall(M,a,d,y-.22,y,[nx,0,nz],WHITE,[[0,0,10.5],[0,0,10.5],[0,0,10.5],[0,0,10.5]])});lid(M,eo.slice().reverse(),h-.32,SLAB[0],10.8)}
    else{lid(M,p,h,flatR,9.5);const R3=rand(sd*17.3+1),box=(q,y0,y1,c,code,F2=1)=>{q.forEach((a,i)=>{const d=q[(i+1)%q.length],l=Math.hypot(d[0]-a[0],d[1]-a[1]);if(l<.05)return;const n=Math.max(1,Math.round(l/4)),k=code+(code<9||code>11?hs:.5);wall(M,a,d,y0,y1,[-(d[1]-a[1])/l,0,(d[0]-a[0])/l],c,code>=9&&code<11?z9:[[0,0,k],[n,0,k],[n,F2,k],[0,F2,k]])});lid(M,q,y1,flatR,9.5)};
      const inn=d=>{const q=offs(p,-d);return q.every(a=>pip(p,a[0],a[1]))&&q.every((a,i)=>{const e=q[(i+1)%q.length],a0=p[i],e0=p[(i+1)%p.length];return(e[0]-a[0])*(e0[0]-a0[0])+(e[1]-a[1])*(e0[1]-a0[1])>0})?q:null},top2=(q,y)=>{(b.core||=[]).push({p:q,h:y});b.H=Math.max(b.H||b.h,y)},core=(y,k,hh)=>{if(b.A>150&&pip(p,b.cx,b.cz)){const q=p.map(a=>[b.cx+(a[0]-b.cx)*k,b.cz+(a[1]-b.cz)*k]);box(q,y,y+hh,SLAB[set],9);top2(q,y+hh)}};
      if(lm=='q1'){const x0=b.bb[0],w=b.bb[1]-x0,H=a=>h+7+(a[0]-x0)/w*21,o=M.p.length/3;p.forEach((a,i)=>{const d=p[(i+1)%p.length],l=Math.hypot(d[0]-a[0],d[1]-a[1]),n=Math.max(1,Math.round(l/4)),N=[-(d[1]-a[1])/l,0,(d[0]-a[0])/l],k=13+hs;M.quad([[a[0],h,a[1]],[d[0],h,d[1]],[d[0],H(d),d[1]],[a[0],H(a),a[1]]],N,wc,[[0,0,k],[n,0,k],[n,(H(d)-h)/3.1,k],[0,(H(a)-h)/3.1,k]]);const e=.35;M.quad([[a[0]+N[0]*e,H(a)-.5,a[1]+N[2]*e],[d[0]+N[0]*e,H(d)-.5,d[1]+N[2]*e],[d[0]+N[0]*e,H(d)+1.1,d[1]+N[2]*e],[a[0]+N[0]*e,H(a)+1.1,a[1]+N[2]*e]],N,RAIL[0],z9)});
        const v=p.map(a=>new T.Vector2(a[0],a[1])),L0=M.p.length/3;p.forEach(a=>M.v(a[0],H(a),a[1],-.4,.9,0,RAIL[0],0,0,9.5));for(const f of T.ShapeUtils.triangulateShape(v,[])){const[a,q,c]=f.map(i=>v[i]),up=(q.x-a.x)*(c.y-a.y)-(q.y-a.y)*(c.x-a.x)<0;M.i.push(L0+f[0],L0+f[up?1:2],L0+f[up?2:1])}
        const S=new M3;S.add(new T.CylinderGeometry(.3,1.5,322.5-h+30,10).translate(b.bb[1]-1.2,(322.5+h-30)/2,b.cz),'#e9eef1',3.3);group.add(S.mesh(MAT.plain))}
      else if(lm=='soul'){core(h,.5,6);const top=p.map((a,i)=>[i,a]).sort((q,r)=>q[1][0]-r[1][0]),x0=b.bb[0],w=b.bb[1]-x0||1;p.forEach((a,i)=>{const d=p[(i+1)%p.length],l=Math.hypot(d[0]-a[0],d[1]-a[1]);if(l<6)return;const N=[-(d[1]-a[1])/l,0,(d[0]-a[0])/l],Y=q=>h+3+Math.pow((q[0]-x0)/w,1.4)*24,K=9;for(let k=0;k<K;k++){const A=[lerp(a[0],d[0],k/K),lerp(a[1],d[1],k/K)],B=[lerp(a[0],d[0],(k+1)/K),lerp(a[1],d[1],(k+1)/K)];for(const[n,A2,B2]of[[N,A,B],[[-N[0],0,-N[2]],B,A]])M.quad([[A2[0],h,A2[1]],[B2[0],h,B2[1]],[B2[0],Y(B2),B2[1]],[A2[0],Y(A2),A2[1]]],n,RAIL[0],z9)}
          const u=[(d[0]-a[0])/l,(d[1]-a[1])/l];for(const[q,g]of[[a,1],[d,-1]]){const e=[q[0]+N[0]*.45,q[1]+N[2]*.45],f=[e[0]+u[0]*g*1.9,e[1]+u[1]*g*1.9];g>0?wall(M,e,f,low,Y(q),N,RAIL[0],z9):wall(M,f,e,low,Y(q),N,RAIL[0],z9)}})}
      else if(tall&&R3<.34&&inn(2.4)){const q=inn(2.4);top2(q,h+3.75);box(q,h,h+3.4,wc,13,1);const o=offs(q,1.1);under(M,o,h+3.4,SLAB[0]);box(o,h+3.4,h+3.75,RAIL[0],9);core(h+3.7,.4,3)}
      else if(tall&&R3<.52&&p.length<9){core(h,.45,3.6);p.forEach((a,i)=>{const d=p[(i+1)%p.length],l=Math.hypot(d[0]-a[0],d[1]-a[1]);if(l<maxL*.7)return;const N=[-(d[1]-a[1])/l,0,(d[0]-a[0])/l],y1=h+2+R1*3,y2=h+5+R2*5;for(const[n,A,B,ya,yb]of[[N,a,d,y1,y2],[[-N[0],0,-N[2]],d,a,y2,y1]])M.quad([[A[0],h+.8,A[1]],[B[0],h+.8,B[1]],[B[0],yb,B[1]],[A[0],ya,A[1]]],n,rc0,z9)})}
      else if(tall&&R3<.68){core(h,.5,3.8);top2(p,h+5.3);const o=offs(p,.9);under(M,o,h+4.6,SLAB[0]);box(o,h+4.6,h+5.3,rc0,9);p.forEach((a,i)=>{const k=[a[0]+(b.cx-a[0])*.04,a[1]+(b.cz-a[1])*.04],w=.28;box([[k[0]-w,k[1]+w],[k[0]+w,k[1]+w],[k[0]+w,k[1]-w],[k[0]-w,k[1]-w]],h,h+4.6,RAIL[0],9)})}
      else{core(h,.42,tall?3.6:2.1);if(tall&&R3>.9)group.add(new M3().add(new T.CylinderGeometry(.08,.22,14,6).translate(b.cx,h+10,b.cz),'#dfe4e6',.4).mesh(MAT.plain))}}}
  const shopsIn=nameShops(rooms,X,Object.keys(PLACES).find(k=>PLACES[k].name==place.name),isSketch,(x,z)=>hitB(x,z)>4);
  for(const M of cells.values())group.add(M.mesh(MAT.build));if(glassM.i.length){const o=glassM.mesh(MAT.glass,false);o.renderOrder=5;group.add(o)}

  /* planting */
  const farList=[];   // things are grouped into 220 m blocks, and blocks out of sight or far away are not drawn
  const inst=(geo,mat,L,fn,cast=true,far=0,from=0)=>{if(!L.length)return null;
    if(far){const Z=far<150?90:220,r=Z*.72,B=new Map();L.forEach((a,i)=>put(B,Math.floor(a[0]/Z)+','+Math.floor(a[1]/Z),[a,i]));const rg=new T.InstancedBufferAttribute(new Float32Array([from,far]),2,false,1e6);
      for(const[k,l]of B){const g=new T.BufferGeometry();for(const q in geo.attributes)g.setAttribute(q,geo.attributes[q]);g.setIndex(geo.index);g.setAttribute('rng',rg);g.userData=geo.userData;const o=inst(g,mat,l.map(q=>q[0]),(d,a,i)=>fn?.(d,a,l[i][1]),cast);o.computeBoundingSphere();o.frustumCulled=true;const[x,z]=k.split(',');farList.push([o,(+x+.5)*Z,(+z+.5)*Z,far,from,r])}return null}
    const o=new T.InstancedMesh(geo,mat,L.length),d=new T.Object3D,c=new T.Color;L.forEach((a,i)=>{d.position.set(a[0],0,a[1]);d.rotation.set(0,0,0);d.scale.setScalar(1);const k=fn?.(d,a,i);d.updateMatrix();o.setMatrixAt(i,d.matrix);if(k)o.setColorAt(i,c.set(k));a.brk?.push([o,i])});o.castShadow=cast;o.receiveShadow=true;o.frustumCulled=false;group.add(o);return o};
  const canBreak=L=>{for(const a of L)a.brk=[]},wires=[],signs=[];
  const seats=[],palms=[],pines=[],cars=[],lamps=[],bins=[],wheel=[],figs=[],benches=[],boxes=[],cafes=[],posts=[],twin=[],black=[],dates=[],park=[],nosm=[],free=(x,z,g=1)=>!inside(x,z)&&!wet(x,z)&&(near(x,z,r=>r.k>0)?.edge??9)>g;
  const bays=[],solidNear=(x,z,g)=>[palms,pines,figs,lamps,black,wheel,bins,benches].some(L=>{for(let i=L.length-1;i>=Math.max(0,L.length-60);i--)if(Math.hypot(L[i][0]-x,L[i][1]-z)<g)return true;return false});
  /* trees keep their distance from each other: about one every 25 m on a street, a few on the lawns */
  const tg=new Map(),tree=(L,x,z,g=17)=>{const i=Math.floor(x/20),j=Math.floor(z/20);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const q of tg.get((i+a)+','+(j+b))||[])if(Math.hypot(q[0]-x,q[1]-z)<g)return false;put(tg,i+','+j,[x,z]);L.push([x,z]);return true};
  for(const[x,z]of trees)if(Math.abs(x)<hx&&Math.abs(z)<hz&&free(x,z,.2))tree(shoreAt(z)-x<120?pines:palms,x,z);
  for(const r of roads){if(r.k<2)continue;const beachy=/esplanade/i.test(r.t.name||'');for(const sd of[-1,1]){
      for(let d=6;d<r.L-4;d+=beachy&&sd>0?9.5:11){const p=at(r,d),nx=-Math.cos(p.h)*sd,nz=Math.sin(p.h)*sd,x=p.x+nx*(r.half+.95),z=p.z+nz*(r.half+.95),q=rand(x*1.3+z*2.1);if(!free(x,z,.6))continue;const sea=nx>.3&&shoreAt(z)-x<95;
        if(q<(sea?.8:.40))tree(sea?q<.45?pines:palms:(r.k==2?q<.23:q<.12)?figs:palms,x+(sea?1.6:0),z,sea?21:25);else if(q>.94&&!beachy)wheel.push([x-nx*.25,z-nz*.25,Math.atan2(-nx,-nz),q])}
      for(let d=14+(sd>0?16:0);d<r.L-6;d+=34){const p=at(r,d),nx=-Math.cos(p.h)*sd,nz=Math.sin(p.h)*sd,x=p.x+nx*(r.half+.5),z=p.z+nz*(r.half+.5);if(free(x,z,.3))(beachy?black:lamps).push([x,z,Math.atan2(-nx,-nz)])}
      /* bins, seats and signs along the main footpaths */
      if(r.k==3)for(let d=22+(sd>0?9:0),i=0;d<r.L-9;d+=beachy?17:26,i++){const p=at(r,d),nx=-Math.cos(p.h)*sd,nz=Math.sin(p.h)*sd,wd=4.2,pt=(o,e=0)=>[p.x+nx*(r.half+o)+Math.sin(p.h)*e,p.z+nz*(r.half+o)+Math.cos(p.h)*e],out=Math.atan2(nx,nz);
        if(i%2==0){const[x,z]=pt(.85);if(free(x,z,.5)&&!solidNear(x,z,1))bins.push([x,z,out,i])}else if(beachy||i%4==1){const[x,z]=pt(wd-.45);if(free(x,z,1)&&!solidNear(x,z,1.2))benches.push([x,z,beachy&&nx>.3?out:out+Math.PI,floor(x,z)])}
        if(i%5==2&&!beachy){const[x,z]=pt(.4,3);if(free(x,z,.25))nosm.push([x,z,Math.atan2(-nx,-nz)])}}
      if(r.k==2&&r.half>=4)for(let d=13;d<r.L-13;d+=6.1){if(Math.cos(at(r,Math.max(0,d-10)).h-at(r,Math.min(r.L,d+10)).h)<.96)continue;const p=at(r,d),nx=-Math.cos(p.h)*sd,nz=Math.sin(p.h)*sd,x=p.x+nx*(r.half-1.08),z=p.z+nz*(r.half-1.08);if(!other(x,z,r,7)){if(rand(x*3+z)>.82)cars.push([x,z,p.h+(sd>0?Math.PI:0)]);bays.push([x,z,p.h,-nx,-nz]);if((d*10|0)%7==0){const q=[p.x+nx*(r.half+.45),p.z+nz*(r.half+.45)];if(free(q[0],q[1],.3)&&!solidNear(q[0],q[1],.8))park.push([...q,Math.atan2(-nx,-nz)])}}}}}
  /* the mall: date palms, seats, bins, planters, café tables, tall double lights, posts at the ends */
  for(const r of roads){if(!r.mall||r.L<12)continue;const o0=Math.max(1.6,r.half-1.7);let i=Math.floor(rand(r.pts[0][0])*9);
    for(let d=5;d<r.L-4;d+=4.6,i++)for(const sd of[-1,1]){const p=at(r,d+(sd>0?2.3:0)),nx=-Math.cos(p.h)*sd,nz=Math.sin(p.h)*sd,x=p.x+nx*o0,z=p.z+nz*o0,h=Math.atan2(nx,nz),k=(i+(sd>0?3:0))%8;if(inside(x,z)||(near(x,z,q=>q.k>0)?.edge??9)<1.2)continue;
      if(k==0){tree(dates,x,z,14)}else if(k==4){}else if(k==1)benches.push([x,z,h+Math.PI,.05]);else if(k==2)bins.push([x,z,h,i]);else if(k==3)boxes.push([x,z,p.h]);else if(k==5||k==7)cafes.push([x,z,p.h+rand(x+z)*.6]);else if(k==6){if(i%2)tree(figs,x,z,18);else twin.push([x,z,h])}}
    for(const e of[0,1]){let q=1.2;while(q<r.L*.3){const p=at(r,e?r.L-q:q);if((near(p.x,p.z,o=>o.k>=2)?.edge??9)>.5)break;q+=.6}const p=at(r,e?r.L-q:q);if(nodes.get(key(r.pts[e?r.pts.length-1:0]))?.some(m=>m.r.k>=2))for(let u=-r.half+.6;u<=r.half-.5;u+=2.1){const x=p.x+Math.cos(p.h)*u,z=p.z-Math.sin(p.h)*u;if((near(x,z,o=>o.k>=2)?.edge??9)>.15&&!inside(x,z))posts.push([x,z])}}}
  if(place.lawnTrees!==false)for(let i=0;i<2600;i++){const x=(rand(i*1.7)-.5)*2*hx,z=(rand(i*2.9+5)-.5)*2*hz;if(lawn(x,z)&&free(x,z,3)){const q=rand(i*4.1);if(q<.16)tree(palms,x,z,24);else if(q<.22)tree(pines,x,z,24);else if(q>.72)hedges.push([x,z,.62+rand(i*6.3)*.38])}}
  let SEG=7;const strip=(M,len,wid,u0,u1,arc,droop,yaw,y0,pitch)=>{const n=SEG,cy=Math.cos(yaw),sy=Math.sin(yaw),um=(u0+u1)/2;for(const sd of[-1,1]){let pr;for(let i=0;i<=n;i++){const t=i/n,a=pitch-arc*t*t,r=len*t*(1-.16*t*arc),y=y0+Math.sin(pitch)*len*t-droop*len*t*t,wdt=wid/2,c=(o,dy)=>[cy*o+sy*r,y+dy,-sy*o+cy*r];
        const P0=c(0,0),P1=c(sd*wdt*.93,-wdt*.42),k=M.v(...P0,sy*-.3,1,cy*-.3,WHITE,0,0,0,um,.008+t*.985);M.v(...P1,cy*sd*.5,.8,-sy*sd*.5,WHITE,0,0,0,sd<0?u0:u1,.008+t*.985);if(i)M.i.push(pr,pr+1,k,pr+1,k+1,k);pr=k}}};
  const PL=new M3,PF=new M3;for(const[M,N,n]of[[PL,17,7],[PF,9,3]])for(let i=0;i<N;i++){SEG=n;const o=i%3;strip(M,3.3+rand(i)*.7,1.75,.015,.488,.9,[.55,.95,.22][o],i*2.399,8.35-[0,.16,-.1][o],[.55,.12,1.0][o])}
  const PT=new M3;for(let i=0;i<26;i++){const y=i*.33;PT.add(new T.CylinderGeometry(.125+.05*(1-i/26)+(i<2?.08-.04*i:0),.13+.05*(1-i/26)+(i<2?.1-.04*i:0),.34,9,1,true).translate(Math.sin(y*.18)*.28-.0,y+.16,0),i%2?'#928878':'#968c7b',.9)}PT.add(new T.SphereGeometry(.3,8,6).scale(1,1.5,1).translate(.27,8.4,0),'#7d8a4e',.8);
  const NP=new M3,NF=new M3;for(const[M,q,J,n]of[[NP,1,6,4],[NF,2,4,1]])for(let i=0;i<22;i+=q){SEG=n;const y=2.1+i*.68,L=3.4*(1-i/25);for(let j=0;j<J;j++)strip(M,L,L*.62,.515,.985,.1,.10,j/J*TAU+i*.5,y,.12+i*.011)}const NT=new M3().add(new T.CylinderGeometry(.06,.34,17.5,9).translate(0,8.75,0),'#75685a',.95);
  const pl=(d,a,i)=>{const q=rand(a[0]+a[1]);d.rotation.set((q-.5)*.07,q*40,(rand(i)-.5)*.08);d.scale.setScalar(.78+q*.5)};
  inst(PL.geo(),MAT.leaf,palms,pl,true,110);inst(PF.geo(),MAT.leaf,palms,pl,true,620,110);inst(PT.geo(),MAT.plain,palms,pl,true,620);const pn=(d,a,i)=>{const q=rand(a[0]*2+a[1]);d.rotation.y=q*9;d.scale.setScalar(.72+q*.5)};inst(NP.geo(),MAT.leaf,pines,pn,true,110);inst(NF.geo(),MAT.leaf,pines,pn,true,700,110);inst(NT.geo(),MAT.plain,pines,pn,true,700);
  /* date palms for the mall: thick patterned trunk and a dense crown */
  const DP=new M3,DF=new M3;for(const[M,N,n]of[[DP,26,6],[DF,12,3]])for(let i=0;i<N;i++){SEG=n;const o=i%4;strip(M,2.9+rand(i)*.6,.95,.015,.488,1.0,[.62,.30,.95,.08][o],i*2.399,6.0-[0,-.1,.25,-.2][o],[.55,.9,.1,1.25][o])}
  const DT=new M3;for(let i=0;i<20;i++)DT.add(new T.CylinderGeometry(.25+(i>16?(i-16)*.055:0),.22+(i>16?(i-17)*.055:0),.30,10,1,true).translate(0,i*.29+.14,0),i%2?'#a5907a':'#8c7a64',.95);DT.add(new T.SphereGeometry(.42,10,8).translate(0,5.85,0),'#94683c',.9);
  /* spreading fig and tuckeroo trees built from photographed branch ends */
  const crown=(cells,N,rad,cw2,y0,sq)=>{const M=new M3;for(let i=0;i<N;i++){const[x0,yA,x1,yB]=cells[i%cells.length],t=(i+.5)/N,ph=i*2.39996,el=Math.acos(1-1.45*t),r=rad*(.62+.3*rand(i*3.3)),n=new T.Vector3(Math.sin(el)*Math.cos(ph),Math.cos(el),Math.sin(el)*Math.sin(ph)),c=n.clone().multiply(new T.Vector3(r,r*sq,r)).add(new T.Vector3(0,y0,0)),yaw=ph+(rand(i)-.5)*1.2,rx=Math.cos(yaw+Math.PI/2),rz=Math.sin(yaw+Math.PI/2),tl=.25+rand(i*7)*.4,ux=-Math.cos(yaw)*tl,uz=-Math.sin(yaw)*tl,uy=Math.sqrt(1-tl*tl),w=cw2*(.8+rand(i*5)*.4)/2,o=M.p.length/3;
      for(const[a,b2]of[[-1,-1],[1,-1],[1,1],[-1,1]])M.v(c.x+rx*a*w+ux*b2*w,c.y+uy*b2*w,c.z+rz*a*w+uz*b2*w,n.x,n.y+.25,n.z,WHITE,0,0,0,(a<0?x0:x1)/1024,1-(b2<0?yB:yA)/1024);M.i.push(o,o+1,o+2,o,o+2,o+3)}return M},fgC=[[20,15,495,508]],tkC=[[538,20,1002,495]];
  const FT=new M3().add(new T.CylinderGeometry(.13,.24,2.6,9).translate(0,1.3,0),'#a39885',.95);for(let i=0;i<5;i++){const a=i/5*TAU;FT.add(new T.CylinderGeometry(.045,.10,2.3,6).translate(0,1.15,0).rotateZ(.62).rotateY(a).translate(0,2.35,0),'#9a8f7d',.95)}
  const fa=figs.filter(a=>rand(a[0]*7+a[1])<.5),fb=figs.filter(a=>rand(a[0]*7+a[1])>=.5),tr=(d,a,i)=>{const q=rand(a[0]+a[1]*2);d.rotation.y=q*30;d.scale.setScalar(.85+q*.55);return['#ffffff','#e9f0dc','#f4f0e0','#dfe9df'][i%4]};
  for(const[L,c]of[[fa,fgC],[fb,tkC]]){inst(crown(c,46,2.5,1.75,4.3,.72).geo(),MAT.leaf2,L,tr,true,100);inst(crown(c,16,2.2,3.0,4.3,.72).geo(),MAT.leaf2,L,tr,true,560,100)}inst(FT.geo(),MAT.plain,figs,(d,a,i)=>{tr(d,a,i)},true,500);
  const dp=(d,a)=>{const q=rand(a[0]+a[1]);d.rotation.y=q*30;d.scale.setScalar(.95+q*.35);d.position.y=.05};inst(DP.geo(),MAT.leaf,dates,dp,true,95);inst(DF.geo(),MAT.leaf,dates,dp,true,520,95);inst(DT.geo(),MAT.plain,dates,dp,true,520);
  const plant=([x0,y0,x1,y1],w,h)=>{const M=new M3,u=[x0/1024,x1/1024],v=[1-y1/1024,1-y0/1024];for(let i=0;i<3;i++){const a=i/3*Math.PI,c=Math.cos(a)*w/2,s=Math.sin(a)*w/2,o=M.v(-c,0,-s,0,1,0,WHITE,0,0,0,u[0],v[0]);M.v(c,0,s,0,1,0,WHITE,0,0,0,u[1],v[0]);M.v(c,h,s,0,1,0,WHITE,0,h,0,u[1],v[1]);M.v(-c,h,-s,0,1,0,WHITE,0,h,0,u[0],v[1]);M.i.push(o,o+1,o+2,o,o+2,o+3)}return M.geo()};
  const dune=[],pand=[];for(let z=-hz+20;z<hz-20;z+=1.7){const sx=shoreAt(z);if(sx>hx)continue;let x=sx-14;while(x>sx-140&&sand(x,z))x-=1;if(x<sx-138||x>sx-20)continue;for(let j=0;j<2;j++){const q=rand(z*3.3+j),X2=x+1+q*7;if(rand(z+j*7)>.3&&!inside(X2,z)&&(near(X2,z)?.edge??9)>.5)(q>.965?pand:dune).push([X2,z+q*2])}}
  const sc=(lo,hi)=>(d,a,i)=>{const q=rand(a[0]*3+a[1]*7);d.rotation.y=q*20;d.scale.setScalar(lo+(hi-lo)*q)},safe=hedges.filter(a=>free(a[0],a[1],.4));
  inst(plant([695,180,1008,500],1.9,1.35),MAT.plant,safe.filter(a=>a[2]<.62),sc(.8,1.15),true,240);inst(plant([8,550,340,982],1.6,1.9),MAT.plant,safe.filter(a=>a[2]>=.62&&a[2]<.76),sc(.7,1.1),true,240);inst(plant([545,515,1010,990],1.8,1.7),MAT.plant2,safe.filter(a=>a[2]>=.76&&a[2]<.79),sc(.7,1.1),true,240);inst(plant([318,640,700,982],1.5,1.2),MAT.plant,safe.filter(a=>a[2]>=.76&&a[2]<.88),sc(.6,1.1),true,240);inst(plant([340,105,680,500],2.1,2.3),MAT.plant,safe.filter(a=>a[2]>=.88),sc(.8,1.3),true,240);
  inst(plant([685,618,1015,982],1.5,1.35),MAT.plant,dune,sc(.6,1.25),true,230);inst(plant([8,15,345,500],3.6,4.8),MAT.plant,pand,sc(.8,1.2),true,400);

  /* street furniture */
  [lamps,bins,wheel,benches,cafes,posts,twin,black].forEach(canBreak);
  const lamp=new M3().add(new T.CylinderGeometry(.055,.1,8.4,8).translate(0,4.2,0),'#b9bfc3',.4).add(new T.CylinderGeometry(.035,.045,2.2,6).rotateX(Math.PI/2-.12).translate(0,8.45,1),'#b9bfc3',.4).add(new T.BoxGeometry(.26,.09,.7).translate(0,8.56,2.2),'#8f969b',.4).add(new T.BoxGeometry(.2,.03,.52).translate(0,8.505,2.2),'#ffd9a0',3.2).add(new T.CylinderGeometry(.16,.18,.25,8).translate(0,.12,0),'#8f969b',.6);
  inst(lamp.geo(),MAT.plain,lamps,(d,a)=>{d.rotation.y=a[2]},true,420);
  const add=(M,g,x,y,z,c,r=.7)=>M.add(g.translate(x,y,z),c,r),bx=(w,h,d)=>new T.BoxGeometry(w,h,d),cy=(a,b,h,n=10)=>new T.CylinderGeometry(a,b,h,n),turnY=(d,a)=>{d.rotation.y=a[2]},lift=y=>(d,a)=>{d.rotation.y=a[2];d.position.y=y},sitOn=(d,a)=>{d.rotation.y=a[2];d.position.y=floor(a[0],a[1])};
  /* Surfers Paradise bins: red-brown timber slats, steel hood, round opening */
  const bin=new M3;add(bin,bx(.60,1.0,.60),0,.56,0,'#2a2522',.9);for(let i=0;i<6;i++)for(const[x,z,w,d]of[[-.265+i*.106,.31,.085,.03],[-.265+i*.106,-.31,.085,.03],[.31,-.265+i*.106,.03,.085],[-.31,-.265+i*.106,.03,.085]])add(bin,bx(w,.92,d),x,.58,z,['#8b4a2c','#96532f','#7f4227'][i%3],.65);
  add(bin,bx(.72,.07,.72),0,1.09,0,'#c9ced0',.3);add(bin,bx(.72,.05,.72),0,1.31,0,'#d5d9db',.28);for(const x of[-.33,.33])for(const z of[-.33,.33])add(bin,bx(.045,.2,.045),x,1.2,z,'#b9bfc2',.3);add(bin,cy(.19,.19,.04,16),0,1.125,0,'#101112',.9);add(bin,bx(.26,.15,.012),0,.86,.332,'#f2f2ee',.5);add(bin,bx(.22,.05,.014),0,.885,.334,'#2f7d4a',.5);add(bin,bx(.66,.06,.66),0,.05,0,'#9da3a6',.5);
  inst(bin.geo(),MAT.plain,bins,sitOn,true,230);
  /* council wheelie bins put out on the back streets */
  for(const[f,lid]of[[q=>q<.95,'#c9302c'],[q=>q>=.95,'#f0c419']]){const w=new M3;w.add(new T.CylinderGeometry(.41,.33,.92,4,1).rotateY(Math.PI/4).translate(0,.54,0),'#2f5a3c',.6);add(w,bx(.64,.07,.70),0,1.03,.02,lid,.5);add(w,bx(.5,.05,.06),0,.98,-.36,'#26482f',.6);for(const x of[-.24,.24])w.add(new T.CylinderGeometry(.1,.1,.05,12).rotateZ(Math.PI/2).translate(x,.1,-.24),'#16181a',.9);inst(w.geo(),MAT.plain,wheel.filter(a=>f(a[3])),sitOn,true,160)}
  /* seats: hardwood slats on concrete ends */
  const bn=new M3;for(const x of[-.86,.86])add(bn,bx(.16,.42,.52),x,.21,0,'#b9b4aa',.9);for(let i=0;i<5;i++)add(bn,bx(1.95,.05,.085),0,.445,-.2+i*.1,['#a5673c','#9a5d35','#ad7043'][i%3],.6);inst(bn.geo(),MAT.plain,benches,(d,a)=>{d.rotation.y=a[2];d.position.y=a[3]},true,230);
  for(const[x,z,h,y]of benches)for(const u of[-.5,.42])if(rand(x*3+u+z)>.25)seats.push([x+Math.cos(h)*u,z-Math.sin(h)*u,h,y]);
  const pb=new M3;add(pb,bx(2.1,.5,1.05),0,.25,0,'#c6c1b7',.9);add(pb,bx(1.9,.04,.85),0,.5,0,'#4a3b2c',1);inst(pb.geo(),MAT.plain,boxes,(d,a)=>{d.rotation.y=a[2]+Math.PI/2;d.position.y=.05},true,230);
  /* café tables under white umbrellas */
  const turnUp=(d,a)=>{d.rotation.y=a[2];d.position.y=.05},cafe=(M,com,more)=>{const g=M.geo();g.userData={com,...more};inst(g,MAT.plain,cafes,turnUp,true,260)};
  {const tb=new M3;add(tb,cy(.40,.40,.03,20),0,.74,0,'#e9e7e1',.4);add(tb,cy(.045,.045,.72,8),0,.37,0,'#8c9296',.4);add(tb,cy(.26,.28,.05,16),0,.03,0,'#5d6266',.6);cafe(tb,[0,.4,0]);
   const uu=new M3;add(uu,cy(.03,.03,1.75,8),0,1.62,0,'#8c9296',.4);uu.add(new T.ConeGeometry(1.75,.55,4,1).rotateY(Math.PI/4).translate(0,2.68,0),'#f7f5ef',.9);uu.add(new T.CylinderGeometry(1.75,1.75,.16,4,1,true).rotateY(Math.PI/4).translate(0,2.33,0),'#efece4',.9);cafe(uu,[0,2.1,0],{pts:[[0,.75,0],[0,2.95,0],[1.24,2.25,1.24],[-1.24,2.25,1.24],[1.24,2.25,-1.24],[-1.24,2.25,-1.24]],rest:[-.77,.64,0]});
   for(const s of[-1,1]){const ch=new M3;add(ch,bx(.42,.035,.42),0,.45,s*.78,'#3b3f42',.6);add(ch,bx(.42,.36,.03),0,.70,s*.985,'#3b3f42',.6);for(const x of[-.18,.18])for(const z of[-.18,.18])add(ch,bx(.025,.45,.025),x,.225,s*.78+z,'#2b2e30',.5);cafe(ch,[0,.42,s*.82])}}
  for(const[x,z,h]of cafes)for(const s of[-1,1])if(rand(x+z*3+s)>.3)seats.push([x+Math.sin(h)*.78*s,z+Math.cos(h)*.78*s,h+(s>0?Math.PI:0),.05]);
  const outside=shopProps(shopsIn,free,near,floor);Object.entries(outside).forEach(([k,L])=>k!='pole'&&canBreak(L));propShapes(inst,outside,sitOn);
  const po2=new M3;add(po2,cy(.075,.075,.95,12),0,.47,0,'#c3c8ca',.3);add(po2,cy(.079,.079,.07,12),0,.82,0,'#f0c419',.6);inst(po2.geo(),MAT.plain,posts,lift(.03),true,200);
  /* tall lights: grey double arms on the mall, black curved ones with banners by the beach */
  const tw=new M3;add(tw,cy(.07,.12,8.6),0,4.3,0,'#8b9296',.45);for(const s of[-1,1]){tw.add(new T.CylinderGeometry(.04,.05,1.9,6).rotateX(Math.PI/2-.2*s).translate(0,8.35,s*.95),'#8b9296',.45);add(tw,bx(.22,.07,.62),0,8.55,s*1.9,'#6f7579',.4);add(tw,bx(.17,.03,.5),0,8.505,s*1.9,'#fff0dc',3.2)}tw.add(new T.SphereGeometry(.15,10,6,0,TAU,Math.PI/2,Math.PI/2).translate(.24,5.2,0),'#22262a',.2);add(tw,bx(.3,.06,.06),.13,5.22,0,'#d9dcdd',.5);inst(tw.geo(),MAT.plain,twin,lift(.05),true,420);
  const bk=new M3,cu=new T.CatmullRomCurve3([[0,0,0],[0,5,0],[0,7.6,.12],[0,8.9,.9],[0,9.2,2.1]].map(a=>new T.Vector3(...a)));bk.add(new T.TubeGeometry(cu,18,.075,8),'#1d2023',.45);add(bk,bx(.26,.08,.75),0,9.16,2.4,'#1d2023',.4);add(bk,bx(.2,.03,.56),0,9.11,2.4,'#ffdcae',3.2);add(bk,cy(.16,.18,.4),0,.2,0,'#1d2023',.5);inst(bk.geo(),MAT.plain,black,lift(.12),true,460);
  const bf=new M3;for(const y of[5.35,3.65])add(bf,bx(.72,.03,.03),-.42,y,0,'#1d2023',.5);add(bf,bx(.62,1.62,.012),-.44,4.5,0,'#ffffff',.85);inst(bf.geo(),MAT.plain,black.filter((a,i)=>i%2),(d,a,i)=>{lift(.12)(d,a);return['#1f8fa0','#f08a4b','#e8b23a','#2f5fa8'][i%4]},true,260);
  inst(plant([15,665,522,890],2.0,.85),MAT.plant2,boxes,(d,a)=>{d.position.y=.52;d.rotation.y=a[2]+Math.PI/2;d.scale.set(1,1,.45)},true,240);
  const blk='#17191b',pole=new M3().add(new T.CylinderGeometry(.055,.065,3.9,8).translate(0,1.95,0),'#6d7478',.5).add(new T.BoxGeometry(.52,1.2,.05).translate(0,3.35,.02),blk,.7);for(let i=0;i<3;i++)pole.add(new T.CylinderGeometry(.13,.13,.2,14,1,true,-1.7,3.4).rotateX(Math.PI/2).translate(0,3.72-i*.36,.14),blk,.6);pole.add(new T.BoxGeometry(.24,.34,.2).translate(.32,1.25,0),'#e8c21c',.6);
  const poles=[],signals=new Map();
  for(const J of juncs){if(!J.big)continue;for(const a of J.arms){const dx=Math.sin(a.h),dz=Math.cos(a.h),cx=Math.cos(a.h),cz=-Math.sin(a.h),ns=Math.abs(dz)>.7?1:0;put(signals,a.r,{s:a.r.cum[a.i]+a.d*(a.D+2.2),d:-a.d,ns});
      for(const[sd,D]of[[-1,a.D+1],[1,-a.D-1]]){const x=J.x+cx*sd*(a.r.half+.7)+dx*D,z=J.z+cz*sd*(a.r.half+.7)+dz*D;if(!inside(x,z)&&!other(x,z,null,.1))poles.push([x,z,a.h,ns])}}}
  canBreak(poles);inst(pole.geo(),MAT.plain,poles,(d,a)=>{d.rotation.y=a[2]});
  /* painted parking bays */
  {const M=new M3,P=C('#ffffff'),A=[0,0,-1],q=(x,z,h,u,v,w,l)=>{const s=Math.sin(h),c=Math.cos(h),k=(a,b)=>[x+c*(u+a)+s*(v+b),.03,z-s*(u+a)+c*(v+b)];M.quad([k(-w/2,-l/2),k(-w/2,l/2),k(w/2,l/2),k(w/2,-l/2)],[0,1,0],P,[A,A,A,A])};for(const[x,z,h,nx,nz]of bays){const s=Math.cos(h)*nx-Math.sin(h)*nz>0?1:-1;for(const e of[-3.05,3.05]){q(x,z,h,s*1.05,e,.1,.9);q(x,z,h,s*.72,e,.66,.1)}}if(M.i.length){const o=M.mesh(MAT.road(4),false);o.renderOrder=-5.5;group.add(o)}}
  /* street name blades and parking signs, all drawn on one sheet */
  {const names=[...new Set(roads.filter(r=>r.t.name&&(r.k>=2||r.mall)).map(r=>r.t.name))].slice(0,24),c=document.createElement('canvas');c.width=c.height=1024;const g3=c.getContext('2d');g3.fillStyle='#fff';g3.fillRect(0,0,1024,1024);g3.textBaseline='middle';g3.textAlign='center';
   names.forEach((n,i)=>{const x=(i%2)*512,y=(i>>1)*64;g3.fillStyle='#f7f7f4';g3.fillRect(x,y,512,64);g3.strokeStyle='#15366b';g3.lineWidth=4;g3.strokeRect(x+4,y+4,504,56);g3.fillStyle='#15366b';g3.font='700 38px Figtree,Arial,sans-serif';g3.fillText(n.replace('Surfers Paradise Boulevard','Surfers Paradise Blvd').replace(/ Avenue$/,' Ave').replace(/ Street$/,' St').replace(/ Road$/,' Rd'),x+256,y+34,480)});
   const cell=(i,f)=>{g3.save();g3.translate(i*256,768);f();g3.restore()};cell(0,()=>{g3.fillStyle='#1c7a3c';g3.font='800 150px Figtree,Arial';g3.fillText('4P',128,92);g3.font='700 34px Figtree,Arial';g3.fillText('8am - 6pm',128,186);g3.fillText('\u2194',128,226);g3.strokeStyle='#1c7a3c';g3.lineWidth=6;g3.strokeRect(8,8,240,240)});
   cell(1,()=>{g3.strokeStyle='#cf2027';g3.lineWidth=20;g3.beginPath();g3.arc(128,104,78,0,7);g3.moveTo(73,49);g3.lineTo(183,159);g3.stroke();g3.fillStyle='#222';g3.fillRect(78,98,84,16);g3.fillRect(168,98,8,16);g3.font='700 30px Figtree,Arial';g3.fillText('NO SMOKING',128,220)});
   const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;const S=new M3,Pp=new M3,face=(x,z,h,y,w,hh,u0,v0,u1,v1)=>{const s=Math.sin(h),k=Math.cos(h);for(const f of[1,-1]){const o=S.p.length/3,e=.012*f;for(const[a,b]of[[-1,0],[1,0],[1,1],[-1,1]])S.v(x+k*a*w/2*f+s*e,y+b*hh,z-s*a*w/2*f+k*e,s*f,0,k*f,WHITE,0,0,0,(a<0?u0:u1)/1024,1-(b?v0:v1)/1024);S.i.push(o,o+1,o+2,o,o+2,o+3)}},stick=(x,z,H,c='#aeb4b7')=>Pp.add(new T.CylinderGeometry(.03,.03,H,7).translate(x,H/2,z),c,.4);
   const sign=(x,z,f)=>{const a=S.p.length/3,b=Pp.p.length/3;f();signs.push([x,z,a,S.p.length/3,b,Pp.p.length/3])};for(const[x,z,h]of park)sign(x,z,()=>{stick(x,z,2.5);face(x,z,h,2.0,.32,.42,0,768,256,1024)});for(const[x,z,h]of nosm)sign(x,z,()=>{stick(x,z,2.6);face(x,z,h,2.05,.34,.40,256,768,512,1024)});
   const done=new Set;for(const J of juncs){const A=J.arms.filter(a=>names.includes(a.r.t.name)),a=A[0],b=A.find(q=>a&&q.r.t.name!=a.r.t.name&&Math.abs(Math.sin(q.h-a.h))>.6);if(!b)continue;const x=J.x+Math.sin(a.h)*(b.r.half+1.1)+Math.sin(b.h)*(a.r.half+1.1),z=J.z+Math.cos(a.h)*(b.r.half+1.1)+Math.cos(b.h)*(a.r.half+1.1),k=hash(x,z);if(done.has(k)||inside(x,z)||other(x,z,null,.2))continue;done.add(k);sign(x,z,()=>{stick(x,z,3.35);
     [[a,3.12],[b,2.88]].forEach(([q,y])=>{const i=names.indexOf(q.r.t.name),X=(i%2)*512,Y=(i>>1)*64;face(x+Math.sin(q.h)*-.0,z,q.h+Math.PI/2,y,1.5,.19,X,Y,X+512,Y+64)})})}
   if(S.i.length){const o=new T.Mesh(S.geo(),new T.MeshStandardMaterial({map:tx,roughness:.45}));o.castShadow=true;group.add(o);const q=Pp.mesh(MAT.plain);group.add(q);for(const a of signs){a.brk=[];a.sg=[[o,a[2],a[3]],[q,a[4],a[5]]]}}}
  const lens=[];for(const ns of[0,1])for(let c=0;c<3;c++){const L=poles.filter(p=>p[3]==ns),mt=new T.MeshBasicMaterial({color:'#000'});inst(new T.CircleGeometry(.115,16).translate(0,3.72-c*.36,.06),mt,L,(d,a)=>{d.rotation.y=a[2]},false);lens.push({ns,c,mt})}
  /* tram wires */
  if(track[0]){const wp=[],WR=new M3,tk=track[0],T2={pts:tk.p,cum:[0]};tk.p.forEach((p,i)=>i&&T2.cum.push(T2.cum[i-1]+Math.hypot(p[0]-tk.p[i-1][0],p[1]-tk.p[i-1][1])));for(let d=18;d<tk.L;d+=36){const p=at(T2,d);wp.push([p.x-Math.cos(p.h)*2.3,p.z+Math.sin(p.h)*2.3,p.h])}
    wires.push(...wp.filter(p=>!other(p[0],p[1],null,.3)&&!inside(p[0],p[1])));canBreak(wires);inst(new M3().add(new T.CylinderGeometry(.08,.11,7,8).translate(0,3.5,0),'#5f676c',.5).add(new T.CylinderGeometry(.035,.035,5.6,6).rotateZ(Math.PI/2).translate(2.6,6.4,0),'#5f676c',.5).geo(),MAT.plain,wires,(d,a)=>{d.rotation.y=a[2]});
    for(const{p}of track.slice(0,4)){p.forEach((a,i)=>{const b=p[i+1];if(!b)return;const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/l*.018,(b[0]-a[0])/l*.018],k=C('#22272b');for(const y of[5.7])WR.quad([[a[0]-n[0],y,a[1]-n[1]],[b[0]-n[0],y,b[1]-n[1]],[b[0]+n[0],y,b[1]+n[1]],[a[0]+n[0],y,a[1]+n[1]]],[0,1,0],k,[[0,0,.8],[0,0,.8],[0,0,.8],[0,0,.8]]);WR.quad([[a[0],5.68,a[1]],[b[0],5.68,b[1]],[b[0],5.73,b[1]],[a[0],5.73,a[1]]],[n[0]*50,0,n[1]*50],k,[[0,0,.8],[0,0,.8],[0,0,.8],[0,0,.8]])})}group.add(WR.mesh(MAT.plain,false))}
  /* things the bike can bump into */
  const solid=new Map(),hard=(L,r,kind)=>{for(const a of L)put(solid,hash(a[0],a[1]),kind?[a[0],a[1],r,0,{a,kind}]:[a[0],a[1],r])};hard(palms,.32);hard(pines,.42);hard(lamps,.22,'lamp');hard(poles,.22,'pole');hard(bins,.5,'bin');hard(figs,.35);hard(dates,.4);hard(black,.2,'lamp');hard(twin,.2,'lamp');hard(wheel,.42,'wheel');hard(benches,.75,'bench');hard(boxes,.95);hard(cafes,.95,'cafe');hard(posts,.12,'post');for(const[k,r]of[['board',.26],['pot',.24],['rack',.45],['crate',.5],['bucket',.45],['ice',.55],['tyre',.34],['surf',.5]])hard(outside[k],r,k);hard(signs,.08,'sign');hard(wires,.2,'lamp');for(const a of cars)put(solid,hash(a[0],a[1]),[a[0],a[1],0,a[2]]);
  /* beach: umbrellas, towels, lifeguard towers, flags */
  const bro=[],tow=[],flg=[],beach=[],mats=[];
  for(let z=-hz+40;z<hz-40;z+=4.5){const sx=shoreAt(z);if(sx>hx)continue;const q=rand(z*7.7),x=sx-13-q*30;if(!sand(x,z))continue;if(q>.72)bro.push([x,z]);if(rand(z)>.4)mats.push([x+1.6,z+1.2]);if(rand(z*1.9)>.25)beach.push([sx-4-rand(z*5)*42,z+rand(z*3)*4])}
  for(let z=-hz+150;z<hz-100;z+=380){const x=shoreAt(z)-34;if(sand(x,z)){tow.push([x,z]);flg.push([x+22,z-24],[x+22,z+24])}}
  hard(bro,.1,'um');hard(flg,.08,'flag');hard(tow,1.7);canBreak(bro);canBreak(flg);
  const um=new M3().add(new T.CylinderGeometry(.025,.025,2.3,6).translate(0,1.15,0),'#f1f1ee',.4);for(let i=0;i<8;i++)um.add(new T.ConeGeometry(1.3,.5,3,1,true,i/8*TAU,TAU/8).translate(0,2.25,0),i%2?'#ffffff':'#ffffff',.8);const ug=um.geo();ug.userData={com:[0,1.5,0],pts:[[0,0,0],[0,2.5,0],...[0,1,2,3,4,5,6,7].map(i=>[Math.cos(i/4*Math.PI)*1.3,2,Math.sin(i/4*Math.PI)*1.3])],rest:[-.84,.545,0]};inst(ug,MAT.plain,bro,(d,a,i)=>{d.rotation.set(.1,i*1.7,.06);return['#e8503f','#1f8fa0','#f2b632','#f6f4ee','#2f5fa8'][i%5]},true,600);
  inst(new M3().add(new T.BoxGeometry(.9,.03,1.9).translate(0,.03,0),'#ffffff',.95).geo(),MAT.plain,mats,(d,a,i)=>{d.rotation.y=1.2+rand(i)*.9;return['#d9553b','#2a7f95','#f0c565','#e9e6dd','#8db8c9','#c66a8a'][i%6]},false,250);
  const twr=new M3();for(const x of[-1.1,1.1])for(const z of[-1.1,1.1])twr.add(new T.CylinderGeometry(.07,.07,2.1,8).translate(x,1.05,z),'#dfe3e4',.5);twr.add(new T.BoxGeometry(3.3,.12,3.3).translate(0,2.1,0),'#cfd2d2',.7).add(new T.BoxGeometry(2.5,1.0,2.5).translate(0,2.66,0),'#f6c90e',.45).add(new T.BoxGeometry(2.42,.95,2.42).translate(0,3.6,0),'#17303d',.06).add(new T.BoxGeometry(2.5,.16,2.5).translate(0,4.12,0),'#f6c90e',.45);for(let i=0;i<8;i++){const a=-.72+i/7*1.44,R0=2.3;twr.add(new T.BoxGeometry(.52,.09,3.2).rotateZ(-a).translate(Math.sin(a)*R0,2.55+Math.cos(a)*R0-.42,0),'#f6c90e',.4)}for(const z of[-1.6,1.6])twr.add(new T.BoxGeometry(3.3,.05,.05).translate(0,3.05,z),'#e8ebec',.4);for(let i=0;i<8;i++)twr.add(new T.BoxGeometry(.3,.05,.9).translate(-1.75-i*.22,2.0-i*.25,0),'#cfd2d2',.6);twr.add(new T.BoxGeometry(1.6,.34,.03).translate(0,2.7,1.27),'#d63a2c',.5).add(new T.BoxGeometry(1.6,.34,.03).translate(0,2.7,-1.27),'#d63a2c',.5);inst(twr.geo(),MAT.plain,tow);
  inst(new M3().add(new T.CylinderGeometry(.025,.03,2.7,6).translate(0,1.35,0),'#eeeeee',.5).add(new T.BoxGeometry(.015,.42,1).translate(0,2.45,.52),'#d7332f',.9).add(new T.BoxGeometry(.015,.42,1).translate(0,2.03,.52),'#f7d23c',.9).geo(),MAT.plain,flg);
  /* the welcome sign where Cavill meets the beach */
  {const es=roads.find(r=>/esplanade/i.test(r.t.name||'')&&r.k>1),cv=roads.filter(r=>/^cavill/i.test(r.t.name||''));let bp=null;for(const r of cv)for(const p of[r.pts[0],r.pts.at(-1)])if(!bp||p[0]>bp[0])bp=p;
   if(es&&bp){const c=document.createElement('canvas');c.width=1024;c.height=160;const g2=c.getContext('2d');g2.fillStyle='#e8452c';g2.font='800 118px Figtree,Arial,sans-serif';g2.textAlign='center';g2.textBaseline='middle';g2.fillText('SURFERS PARADISE',512,86,1000);{const D=g2.getImageData(0,0,1024,160);for(let i=0;i<D.data.length;i+=4){D.data[i]=232;D.data[i+1]=69;D.data[i+2]=44;D.data[i+3]=Math.max(D.data[i+3],1)}g2.putImageData(D,0,0)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.premultiplyAlpha=false;
    const S=new T.Group(),mat=new T.MeshStandardMaterial({map:t,alphaTest:.4,side:T.DoubleSide,roughness:.4,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:lerp(.35,1.9,NU.uNt.value)});MAT.signM=mat;for(let i=0;i<5;i++){const o=new T.Mesh(new T.PlaneGeometry(13,2.03),mat);o.position.set(i*.035,5.6,0);o.rotation.y=-Math.PI/2;o.castShadow=i==2;S.add(o)}
    const po=new M3();for(const z of[-6.8,6.8])po.add(new T.CylinderGeometry(.16,.2,7.2,12).translate(.08,3.6,z),'#d9dfe2',.35);for(const y of[4.5,6.7])po.add(new T.CylinderGeometry(.07,.07,13.6,8).rotateX(Math.PI/2).translate(.12,y,0),'#d9dfe2',.35);const pm=po.mesh(MAT.plain);S.add(pm);S.position.set(bp[0]-es.half-2.6,0,bp[1]);group.add(S)}}
  /* hinterland ridge */
  {const hill=new M3;for(const[X0,X1,hh,cc,sd]of[[-3000,-3900,150,'#5b7a62',1],[-4400,-5600,330,'#5f7f86',2.3]]){let pv;const n1=x=>{const f=Math.floor(x),t=x-f,k=t*t*(3-2*t);return lerp(rand(f+sd*17),rand(f+1+sd*17),k)};for(let i=0;i<=420;i++){const z=-7500+i*36,y=hh*(.3+n1(z*.0011)*.8+n1(z*.0031)*.36+n1(z*.009)*.13+n1(z*.027)*.045),c=C(cc),o=hill.v(X0,-20,z,.7,.7,0,c,0,0,.95);hill.v(X1,Math.max(60,y),z,.6,.8,.1,c,0,0,.95);if(i)hill.i.push(pv,pv+1,o,pv+1,o+1,o);pv=o}}const o=hill.mesh(MAT.plain,false);o.receiveShadow=false;group.add(o)}

  const mids=new Map();for(const[id,a]of nodes){const c=a.filter(m=>car(m.r));if(c.length<2)continue;for(const{r,i}of c)if(i>0&&i<r.pts.length-1)put(mids,r,{id,p:r.pts[i],s:r.cum[i],half:Math.max(...c.filter(m=>m.r!=r).map(m=>m.r.half),3)})}
  const near2=(x,z,g)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const o of solid.get(hash(x+i*5,z+j*5))||[])if(Math.hypot(x-o[0],z-o[1])<(o[2]||2)+g)return true;return false};
  for(let i=seats.length-1;i>=0;i--)if(inside(seats[i][0],seats[i][1]))seats.splice(i,1);
  W={pip,floor,lawn,near2,seats,guards:tow.map(a=>[a[0]+4.5,a[1]+1.5]),mids,group,hx,hz,near,inside,hitB,wet,sand,shoreAt,col,px,pz,CW,CH,roads,nodes,at,car,other,isSketch,nB,signals,lens,parked:cars,beach,track,inst,farList,shopL:shopMeshes(group,shopsIn),solid,finds:[],juncs,bgrid,list,shopAt:new Set(shops.flatMap(([x,z])=>[hash(x,z),hash(x+18,z),hash(x-18,z),hash(x,z+18),hash(x,z-18)]))};
  /* things to find: the tallest named buildings, each marked at the closest street */
  const seen=new Set;for(const b of named.sort((a,b)=>b.tip-a.tip)){if(W.finds.length>=8)break;if(seen.has(b.name)||Math.abs(b.x)>hx-40||Math.abs(b.z)>hz-40)continue;
    let s=null;for(let r=0;r<=80&&!s;r+=20)for(let k=0;k<8;k++){const c=near(b.x+Math.cos(k*.785)*r,b.z+Math.sin(k*.785)*r,r=>r.k!=1);if(c&&!inside(c.x,c.z)&&(!s||Math.hypot(c.x-b.x,c.z-b.z)<Math.hypot(s.x-b.x,s.z-b.z)))s=c}
    if(s){seen.add(b.name);W.finds.push({...b,sx:s.x,sz:s.z})}}
  /* overview map */
  const mc=mk(),c=mc.getContext('2d');c.drawImage(col,0,0);c.fillStyle='#8d8981';for(const b of list){c.beginPath();b.p.forEach((p,i)=>c[i?'lineTo':'moveTo'](px(p[0]),pz(p[1])));c.fill()}
  c.lineCap=c.lineJoin='round';for(const r of roads){c.strokeStyle=r.k==0?'#fff8':'#fff';c.lineWidth=Math.max(2,r.half*2/step);c.beginPath();r.pts.forEach((p,i)=>c[i?'lineTo':'moveTo'](px(p[0]),pz(p[1])));c.stroke()}
  lampMap(W,[[lamps,'#ffcb8c',17,.85,[2.4]],[black,'#ffd3a0',17,.85,[2.4]],[twin,'#fff0dc',15,.8,[1.9,-1.9]]],shops);
  W.map=mc;scene.add(group);populate();
  /* start on the closest proper street, heading for the beach side */
  const[sx,sz]=X({lat:place.start[0],lon:place.start[1]});let best=null;
  for(const ok of[r=>/esplanade/i.test(r.t.name||'')&&r.k>1,car,()=>true]){for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){const a=near(sx+i*35,sz+j*35,ok);if(a&&!inside(a.x,a.z)&&(!best||Math.hypot(a.x-sx,a.z-sz)<Math.hypot(best.x-sx,best.z-sz)))best=a}if(best)break}
  best||={x:0,z:0,h:Math.PI,r:{half:4}};bike.h=Math.cos(best.h)>0?best.h+Math.PI:best.h;bike.v=0;bike.x=best.x+Math.cos(bike.h)*best.r.half*.45;bike.z=best.z-Math.sin(bike.h)*best.r.half*.45;
}
function patchPlainSteel(){return MAT.steel||=patch(std({polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-32}),{color:'R0=.25;'})}
