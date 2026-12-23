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
  const hitB=(x,z)=>{let m=0;for(const o of bgrid.get(hash(x,z))||[])if(x>=o.bb[0]&&x<=o.bb[1]&&z>=o.bb[2]&&z<=o.bb[3]&&o.h>m&&pip(o.p,x,z))m=o.h;return m},inside=(x,z)=>hitB(x,z)>0;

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
  const walk=new M3,cw=C('#e4dfd6'),kc=C('#c9c4ba'),mallC=C('#f1e6d8'),KH=.15,foot=[];
  const other=(x,z,r,m=0)=>{for(const o of segs.get(hash(x,z))||[]){if(o.r==r||o.r.k<1)continue;const dx=o.b[0]-o.a[0],dz=o.b[1]-o.a[1],t=clamp(((x-o.a[0])*dx+(z-o.a[1])*dz)/(o.L*o.L||1),0,1);if(Math.hypot(x-o.a[0]-dx*t,z-o.a[1]-dz*t)<o.r.half+m)return true}return false};
  for(const r of roads){if(r.k==1)continue;
    if(r.k==0){const c=r.mall?mallC:cw,H=r.half,y=r.mall?.05:.04;let pr;for(let i=0;i<r.pts.length;i++){const a=r.pts[Math.max(0,i-1)],b=r.pts[Math.min(r.pts.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*H,nz=(b[0]-a[0])/l*H,p=r.pts[i],o=walk.v(p[0]+nx,y,p[1]+nz,0,1,0,c,r.mall?0:-1,r.cum[i],r.mall?1:0);walk.v(p[0]-nx,y,p[1]-nz,0,1,0,c,r.mall?1:-1,r.cum[i],r.mall?1:0);if(i)walk.i.push(pr,o,pr+1,pr+1,o,o+1);pr=o}continue}
    const wd=r.k==3?4.2:3.4,st=1.5,N=Math.ceil(r.L/st);
    for(const sd of[-1,1]){let a=null;for(let i=0;i<=N;i++){const d=Math.min(i*st,r.L),p=at(r,d);let nx=-Math.cos(p.h)*sd,nz=Math.sin(p.h)*sd;
        const ix=p.x+nx*r.half,iz=p.z+nz*r.half,ox=p.x+nx*(r.half+wd),oz=p.z+nz*(r.half+wd),ok=!other(ix,iz,r,.1)&&!other(p.x+nx*(r.half+1.5),p.z+nz*(r.half+1.5),r,.1)&&!(wet(ox,oz)),b=ok?{ix,iz,ox,oz,nx,nz,d}:null;
        if(a&&b){const Y=KH,f=sd>0?q=>q:q=>q.reverse(),I=[[0,a.d,0],[1,a.d,0],[1,b.d,0],[0,b.d,0]];
          walk.quad(f([[a.ix,Y,a.iz],[a.ox,Y,a.oz],[b.ox,Y,b.oz],[b.ix,Y,b.iz]]),[0,1,0],cw,f(I));
          walk.quad(f([[a.ix,0,a.iz],[a.ix,Y,a.iz],[b.ix,Y,b.iz],[b.ix,0,b.iz]]),[-a.nx,0,-a.nz],kc,f([[-1,a.d,0],[-1,a.d,0],[-1,b.d,0],[-1,b.d,0]]));
          walk.quad(f([[a.ox,Y,a.oz],[a.ox,0,a.oz],[b.ox,0,b.oz],[b.ox,Y,b.oz]]),[a.nx,0,a.nz],kc,f([[-1,0,0],[-1,0,0],[-1,0,0],[-1,0,0]]))}
        a=b}}}
  lay.forEach((M,i)=>{if(!M.i.length)return;const o=M.mesh(MAT.road(i+1),false);o.renderOrder=-9+i;group.add(o)});const wm=walk.mesh(MAT.walk);wm.renderOrder=-4;group.add(wm);
  /* tram track */
  const track=join(rails).map(r=>r.map(X)).map(p=>({p,L:p.reduce((s,a,i)=>i?s+Math.hypot(a[0]-p[i-1][0],a[1]-p[i-1][1]):0,0)})).sort((a,b)=>b.L-a.L);
  const TM=new M3,steel=C('#9aa0a6'),bed=C('#c9c6c0'),off=(p,o)=>p.map((a,i)=>{const b=p[i+1]||a,c=p[i+1]?a:p[i-1],dx=b[0]-c[0],dz=b[1]-c[1],l=Math.hypot(dx,dz)||1;return[a[0]-dz/l*o,a[1]+dx/l*o]}),BD=new M3;
  for(const{p}of track){ribbon(BD,p,1.45,.028,bed,1,false);for(const o of[-.72,.72])ribbon(TM,off(p,o),.045,.045,steel,10.25,false)}
  if(TM.i.length){const b=BD.mesh(MAT.road(5),false);b.renderOrder=-5;group.add(b);const t=TM.mesh(patchPlainSteel(),false);t.renderOrder=-3;group.add(t)}

  /* buildings */
  const cells=new Map(),glassM=new M3,WALLS=[['#ffffff','#f4efe6','#fbfaf7','#e9eef0'],['#ffffff','#f3e2c8','#efe9dc','#f0d9cf'],['#ffffff','#e6eef2','#f2f2ee','#dfe7ea']].map(a=>a.map(C)),SLAB=[C('#eceae4'),C('#d8ceb8'),C('#c3cad2')],ROOF=['#8f4a37','#6f7376','#54595e','#a9a79f','#7a5a48','#c9c9c4'].map(C),flatR=C('#a8a49b'),AWN=['#f4f3ef','#1f5a73','#d9553b','#2d2f33','#e8b23a','#3d7a63'].map(C);
  const offs=(p,d)=>p.map((a,i)=>{const b=p[(i+p.length-1)%p.length],c=p[(i+1)%p.length];let ax=a[0]-b[0],az=a[1]-b[1],bx=c[0]-a[0],bz=c[1]-a[1],l1=Math.hypot(ax,az)||1,l2=Math.hypot(bx,bz)||1;ax/=l1;az/=l1;bx/=l2;bz/=l2;let nx=-(az+bz),nz=ax+bx,l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;const m=Math.min(2,1/Math.max(.35,nx*-az+nz*ax));return[a[0]+nx*d*m,a[1]+nz*d*m]});
  const lid=(M,p,y,c,code)=>{const o=M.p.length/3,v=p.map(a=>new T.Vector2(a[0],a[1]));p.forEach(a=>M.v(a[0],y,a[1],0,1,0,c,0,0,code));for(const f of T.ShapeUtils.triangulateShape(v,[])){const[a,b,c2]=f.map(i=>v[i]),up=(b.x-a.x)*(c2.y-a.y)-(b.y-a.y)*(c2.x-a.x)<0;M.i.push(o+f[0],o+f[up?1:2],o+f[up?2:1])}};
  const wall=(M,a,b,y0,y1,N,c,A)=>M.quad([[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],N,c,A);
  const hedges=[],shops=[];let nB=0;
  for(const b of list){const{p,h,sd,house,low}=b,k=Math.floor(b.cx/300)+','+Math.floor(b.cz/300);if(!cells.has(k))cells.set(k,new M3);const M=cells.get(k),tall=h>14,set=tall?(b.q1?2:sd<.46?0:sd<.8?1:2):1;nB++;
    const wc=WALLS[set][sd*97%4|0],hs=(Math.floor((sd*7.31)%1*95)+.5)/97,GF=4.7,simp=p.filter((a,i)=>{const q=p[(i+p.length-1)%p.length];return Math.hypot(a[0]-q[0],a[1]-q[1])>.8}),hf=house||(!tall&&sd>.62);
    const shopH=!house&&low<2&&h>=4.2;let anyShop=false;
    p.forEach((a,i)=>{const d=p[(i+1)%p.length],l=Math.hypot(d[0]-a[0],d[1]-a[1]);if(l<.1)return;const nx=-(d[1]-a[1])/l,nz=(d[0]-a[0])/l,N=[nx,0,nz],mx=(a[0]+d[0])/2,mz=(a[1]+d[1])/2;
      let y=low,shop=false;
      if(shopH&&l>3.5){const s=near(mx+nx*3,mz+nz*3,r=>car(r)||r.mall);shop=s&&s.edge<8.5&&!inside(mx+nx*2,mz+nz*2)}
      if(shop){anyShop=true;const n=Math.max(1,Math.round(l/4.7)),o=Math.floor(rand(mx+mz)*50),top=Math.min(GF,h);wall(M,a,d,0,top,N,WHITE,[[o,0,3+hs],[o+n,0,3+hs],[o+n,1,3+hs],[o,1,3+hs]]);y=top;shops.push([mx+nx*2,mz+nz*2]);
        if(h>4.4&&rand(mx+mz*3)>.18){const ac=AWN[rand(mx*3.1+mz)*6|0],D=2.7,Y=Math.min(4.66,h-.3),t=.3,A=[a[0]+nx*D,a[1]+nz*D],B=[d[0]+nx*D,d[1]+nz*D],z=[[0,0,9.5],[0,0,9.5],[0,0,9.5],[0,0,9.5]];
          M.quad([[A[0],Y+t,A[1]],[B[0],Y+t,B[1]],[d[0],Y+t,d[1]],[a[0],Y+t,a[1]]],[0,1,0],flatR,z);M.quad([[a[0],Y,a[1]],[d[0],Y,d[1]],[B[0],Y,B[1]],[A[0],Y,A[1]]],[0,-1,0],SLAB[0],z);wall(M,A,B,Y,Y+t,N,ac,[[0,0,10.5],[0,0,10.5],[0,0,10.5],[0,0,10.5]]);
          const ux=(d[0]-a[0])/l,uz=(d[1]-a[1])/l;wall(M,a,A,Y,Y+t,[-ux,0,-uz],ac,[[0,0,10.5],[0,0,10.5],[0,0,10.5],[0,0,10.5]]);wall(M,B,d,Y,Y+t,[ux,0,uz],ac,[[0,0,10.5],[0,0,10.5],[0,0,10.5],[0,0,10.5]])}}
      if(h-y>.4){if(hf){const n=Math.max(1,Math.round(l/7.4)),v=(h-y)/(h-y>4.4?6.2:3.1)*.5*(h-y>4.4?2:1),code=4+(sd*13%4|0)+hs;const v1=h-y>4.4?Math.max(1,Math.round((h-y)/6.2)):.49;wall(M,a,d,y,h,N,WHITE,[[0,0,code],[n,0,code],[n,v1,code],[0,v1,code]])}
        else{const n=Math.max(1,Math.round(l/4)),F=Math.max(1,Math.round((h-y)/3.1)),o=i*7;wall(M,a,d,y,h,N,wc,[[o,0,set+hs],[o+n,0,set+hs],[o+n,F,set+hs],[o,F,set+hs]])}}
      if(!house){wall(M,a,d,h,h+.9,N,SLAB[set],[[0,0,9.5],[0,0,9.5],[0,0,9.5],[0,0,9.5]]);wall(M,d,a,h,h+.9,[-nx,0,-nz],SLAB[set],[[0,0,9.5],[0,0,9.5],[0,0,9.5],[0,0,9.5]])}
      if(!shop&&!tall&&l>7||house&&l>6)for(let q=1.6;q<l-1;q+=1.9){const x=a[0]+(d[0]-a[0])*q/l+nx*1.1,z=a[1]+(d[1]-a[1])*q/l+nz*1.1;if(rand(x+z*3)>.42)hedges.push([x,z,rand(x*2+z)])}});
    /* real balconies: slabs and side walls stand out from the photo behind them */
    if(tall&&h>16&&low<6&&h-GF>6){const y0=anyShop?GF:low,F=Math.max(1,Math.round((h-y0)/3.1)),fh=(h-y0)/F,D=set==0?1.25:set==1?.95:.16,po=offs(simp,D),sc=SLAB[set],z9=[[0,0,9.5],[0,0,9.5],[0,0,9.5],[0,0,9.5]];
      simp.forEach((a,i)=>{const j=(i+1)%simp.length,d=simp[j],A=po[i],B=po[j],l=Math.hypot(d[0]-a[0],d[1]-a[1]);if(l<1.2)return;const nx=-(d[1]-a[1])/l,nz=(d[0]-a[0])/l,N=[nx,0,nz],ux=(d[0]-a[0])/l,uz=(d[1]-a[1])/l,n=Math.max(1,Math.round(l/4));
        if(set<2)for(let f=0;f<=F;f++){const y=y0+f*fh,t=.24;M.quad([[A[0],y+.02,A[1]],[B[0],y+.02,B[1]],[d[0],y+.02,d[1]],[a[0],y+.02,a[1]]],[0,1,0],sc,z9);if(f){M.quad([[a[0],y-t,a[1]],[d[0],y-t,d[1]],[B[0],y-t,B[1]],[A[0],y-t,A[1]]],[0,-1,0],sc,z9)}wall(M,A,B,y-t,y+.02,N,sc,z9);
          if(set==0&&f<F)wall(glassM,A,B,y+.08,y+1.05,N,WHITE)}
        for(let q=0;q<=n;q++){const x=a[0]+ux*l*q/n,z=a[1]+uz*l*q/n,w=set==2?.05:.09,e=[x+nx*D*.97,z+nz*D*.97];wall(M,[e[0]-ux*w,e[1]-uz*w],[e[0]+ux*w,e[1]+uz*w],y0,h,N,sc,z9);wall(M,[x-ux*w,z-uz*w],[e[0]-ux*w,e[1]-uz*w],y0,h,[-ux,0,-uz],sc,z9);wall(M,[e[0]+ux*w,e[1]+uz*w],[x+ux*w,z+uz*w],y0,h,[ux,0,uz],sc,z9)}})}
    /* roofs */
    if(house&&p.length<14){const ei=p.map((a,i)=>[a,p[(i+1)%p.length]]).sort((a,b)=>Math.hypot(b[1][0]-b[0][0],b[1][1]-b[0][1])-Math.hypot(a[1][0]-a[0][0],a[1][1]-a[0][1]))[0],L=Math.hypot(ei[1][0]-ei[0][0],ei[1][1]-ei[0][1]),ax=(ei[1][0]-ei[0][0])/L,az=(ei[1][1]-ei[0][1])/L;
      let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const a of p){const u=(a[0]-b.cx)*ax+(a[1]-b.cz)*az,v=-(a[0]-b.cx)*az+(a[1]-b.cz)*ax;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
      if(v1-v0>u1-u0){/* keep the long side as the ridge */}const wv=(v1-v0)/2,vm=(v0+v1)/2,r0=Math.min(u0+wv,(u0+u1)/2),r1=Math.max(u1-wv,(u0+u1)/2),H=h+Math.min(3.4,wv*.44),eo=offs(p,.55),rc=ROOF[sd*53%6|0],rp=a=>{const u=clamp((a[0]-b.cx)*ax+(a[1]-b.cz)*az,r0,r1);return[b.cx+u*ax-vm*az,H,b.cz+u*az+vm*ax]};
      eo.forEach((a,i)=>{const d=eo[(i+1)%eo.length],ra=rp(a),rb=rp(d),l=Math.hypot(d[0]-a[0],d[1]-a[1]);if(l<.1)return;const e1=new T.Vector3(d[0]-a[0],0,d[1]-a[1]),e2=new T.Vector3(ra[0]-a[0],H-h,ra[2]-a[1]),N=e1.cross(e2).normalize();if(N.y<0)N.negate();const y=h-.1,cd=8.5;
        M.quad([[a[0],y,a[1]],[d[0],y,d[1]],rb,ra],[N.x,N.y,N.z],rc,[[0,0,cd],[l,0,cd],[l*.7,3,cd],[l*.3,3,cd]]);const nx=-(d[1]-a[1])/l,nz=(d[0]-a[0])/l;wall(M,a,d,y-.22,y,[nx,0,nz],WHITE,[[0,0,10.5],[0,0,10.5],[0,0,10.5],[0,0,10.5]])});lid(M,eo.slice().reverse(),h-.32,SLAB[0],10.8)}
    else{lid(M,p,h,flatR,9.5);if(b.A>150){const sh=p.map(a=>[b.cx+(a[0]-b.cx)*.42,b.cz+(a[1]-b.cz)*.42]),hh=h+(tall?3.6:2.1);if(pip(p,b.cx,b.cz)){sh.forEach((a,i)=>{const d=sh[(i+1)%sh.length],l=Math.hypot(d[0]-a[0],d[1]-a[1])||1;wall(M,a,d,h,hh,[-(d[1]-a[1])/l,0,(d[0]-a[0])/l],SLAB[set],[[0,0,9.5],[0,0,9.5],[0,0,9.5],[0,0,9.5]])});lid(M,sh,hh,flatR,9.5)}}}
    if(b.q1){const S=new M3,r=Math.sqrt(b.A)/2,wt=C('#eef3f5');S.add(new T.CylinderGeometry(.35,2.6,62,10).translate(b.cx,322.5-31,b.cz),'#e9eef1',.3);S.add(new T.CylinderGeometry(r*.62,r*1.02,9,24).translate(b.cx,h+4.5,b.cz),'#8fb0c4',.08).add(new T.CylinderGeometry(r*.3,r*.6,8,24).translate(b.cx,h+13,b.cz),'#a9c3d2',.08);for(const[k,y]of[[1.06,.4],[.66,9],[.34,17]])S.add(new T.CylinderGeometry(r*k,r*k,.9,24).translate(b.cx,h+y,b.cz),'#eef3f5',.35);group.add(S.mesh(MAT.plain))}}
  for(const M of cells.values())group.add(M.mesh(MAT.build));if(glassM.i.length){const o=glassM.mesh(MAT.glass,false);o.renderOrder=5;group.add(o)}

  /* planting */
  const farList=[];   // things are grouped into 220 m blocks, and blocks out of sight or far away are not drawn
  const inst=(geo,mat,L,fn,cast=true,far=0,from=0)=>{if(!L.length)return null;
    if(far){const B=new Map();L.forEach((a,i)=>put(B,Math.floor(a[0]/220)+','+Math.floor(a[1]/220),[a,i]));for(const[k,l]of B){const o=inst(geo,mat,l.map(q=>q[0]),(d,a,i)=>fn?.(d,a,l[i][1]),cast);o.computeBoundingSphere();o.frustumCulled=true;const[x,z]=k.split(',');farList.push([o,x*220+110,z*220+110,far+155,from?from+155:0])}return null}
    const o=new T.InstancedMesh(geo,mat,L.length),d=new T.Object3D,c=new T.Color;L.forEach((a,i)=>{d.position.set(a[0],0,a[1]);d.rotation.set(0,0,0);d.scale.setScalar(1);const k=fn?.(d,a,i);d.updateMatrix();o.setMatrixAt(i,d.matrix);if(k)o.setColorAt(i,c.set(k))});o.castShadow=cast;o.receiveShadow=true;o.frustumCulled=false;group.add(o);return o};
  const palms=[],pines=[],cars=[],lamps=[],bins=[],free=(x,z,g=1)=>!inside(x,z)&&!wet(x,z)&&(near(x,z,r=>r.k>0)?.edge??9)>g;
  for(const[x,z]of trees)if(Math.abs(x)<hx&&Math.abs(z)<hz&&free(x,z,.2))(shoreAt(z)-x<120?pines:palms).push([x,z]);
  for(const r of roads){if(r.k<2)continue;const beachy=/esplanade/i.test(r.t.name||'');for(const sd of[-1,1]){
      for(let d=6;d<r.L-4;d+=beachy&&sd>0?9.5:11){const p=at(r,d),nx=-Math.cos(p.h)*sd,nz=Math.sin(p.h)*sd,x=p.x+nx*(r.half+.95),z=p.z+nz*(r.half+.95),q=rand(x*1.3+z*2.1);if(!free(x,z,.6))continue;const sea=nx>.3&&shoreAt(z)-x<95;
        if(q<(sea?.8:.5))(sea&&q<.45?pines:palms).push([x+(sea?1.6:0),z]);else if(q>.93)bins.push([x,z,p.h])}
      for(let d=14+(sd>0?16:0);d<r.L-6;d+=34){const p=at(r,d),nx=-Math.cos(p.h)*sd,nz=Math.sin(p.h)*sd,x=p.x+nx*(r.half+.5),z=p.z+nz*(r.half+.5);if(free(x,z,.3))lamps.push([x,z,Math.atan2(-nx,-nz)])}
      if(r.k==2&&r.half>=4)for(let d=13;d<r.L-13;d+=6.1){const p=at(r,d),nx=-Math.cos(p.h)*sd,nz=Math.sin(p.h)*sd,x=p.x+nx*(r.half-1.08),z=p.z+nz*(r.half-1.08);if(rand(x*3+z)>.42&&!other(x,z,r,7))cars.push([x,z,p.h+(sd>0?Math.PI:0)])}}}
  if(place.lawnTrees!==false)for(let i=0;i<2600;i++){const x=(rand(i*1.7)-.5)*2*hx,z=(rand(i*2.9+5)-.5)*2*hz;if(lawn(x,z)&&free(x,z,3)){const q=rand(i*4.1);q<.3?palms.push([x,z]):q<.42?pines.push([x,z]):hedges.push([x,z,.62+rand(i*6.3)*.38])}}
  let SEG=7;const strip=(M,len,wid,u0,u1,arc,droop,yaw,y0,pitch)=>{const n=SEG,cy=Math.cos(yaw),sy=Math.sin(yaw),um=(u0+u1)/2;for(const sd of[-1,1]){let pr;for(let i=0;i<=n;i++){const t=i/n,a=pitch-arc*t*t,r=len*t*(1-.16*t*arc),y=y0+Math.sin(pitch)*len*t-droop*len*t*t,wdt=wid/2,c=(o,dy)=>[cy*o+sy*r,y+dy,-sy*o+cy*r];
        const P0=c(0,0),P1=c(sd*wdt*.93,-wdt*.42),k=M.v(...P0,sy*-.3,1,cy*-.3,WHITE,0,0,0,um,.008+t*.985);M.v(...P1,cy*sd*.5,.8,-sy*sd*.5,WHITE,0,0,0,sd<0?u0:u1,.008+t*.985);if(i)M.i.push(pr,pr+1,k,pr+1,k+1,k);pr=k}}};
  const PL=new M3,PF=new M3;for(const[M,N,n]of[[PL,17,7],[PF,9,3]])for(let i=0;i<N;i++){SEG=n;const o=i%3;strip(M,3.3+rand(i)*.7,1.75,.015,.488,.9,[.55,.95,.22][o],i*2.399,8.35-[0,.16,-.1][o],[.55,.12,1.0][o])}
  const PT=new M3;for(let i=0;i<26;i++){const y=i*.33;PT.add(new T.CylinderGeometry(.125+.05*(1-i/26)+(i<2?.08-.04*i:0),.13+.05*(1-i/26)+(i<2?.1-.04*i:0),.34,9,1,true).translate(Math.sin(y*.18)*.28-.0,y+.16,0),i%2?'#928878':'#968c7b',.9)}PT.add(new T.SphereGeometry(.3,8,6).scale(1,1.5,1).translate(.27,8.4,0),'#7d8a4e',.8);
  const NP=new M3,NF=new M3;for(const[M,q,J,n]of[[NP,1,6,4],[NF,2,4,1]])for(let i=0;i<22;i+=q){SEG=n;const y=2.1+i*.68,L=3.4*(1-i/25);for(let j=0;j<J;j++)strip(M,L,L*.62,.515,.985,.1,.10,j/J*TAU+i*.5,y,.12+i*.011)}const NT=new M3().add(new T.CylinderGeometry(.06,.34,17.5,9).translate(0,8.75,0),'#75685a',.95);
  const pl=(d,a,i)=>{const q=rand(a[0]+a[1]);d.rotation.set((q-.5)*.07,q*40,(rand(i)-.5)*.08);d.scale.setScalar(.78+q*.5)};
  inst(PL.geo(),MAT.leaf,palms,pl,true,60);inst(PF.geo(),MAT.leaf,palms,pl,true,620,60);inst(PT.geo(),MAT.plain,palms,pl,true,620);const pn=(d,a,i)=>{const q=rand(a[0]*2+a[1]);d.rotation.y=q*9;d.scale.setScalar(.72+q*.5)};inst(NP.geo(),MAT.leaf,pines,pn,true,60);inst(NF.geo(),MAT.leaf,pines,pn,true,700,60);inst(NT.geo(),MAT.plain,pines,pn,true,700);
  const plant=([x0,y0,x1,y1],w,h)=>{const M=new M3,u=[x0/1024,x1/1024],v=[1-y1/1024,1-y0/1024];for(let i=0;i<3;i++){const a=i/3*Math.PI,c=Math.cos(a)*w/2,s=Math.sin(a)*w/2,o=M.v(-c,0,-s,0,1,0,WHITE,0,0,0,u[0],v[0]);M.v(c,0,s,0,1,0,WHITE,0,0,0,u[1],v[0]);M.v(c,h,s,0,1,0,WHITE,0,h,0,u[1],v[1]);M.v(-c,h,-s,0,1,0,WHITE,0,h,0,u[0],v[1]);M.i.push(o,o+1,o+2,o,o+2,o+3)}return M.geo()};
  const dune=[],pand=[];for(let z=-hz+20;z<hz-20;z+=1.7){const sx=shoreAt(z);if(sx>hx)continue;let x=sx-14;while(x>sx-140&&sand(x,z))x-=1;if(x<sx-138||x>sx-20)continue;for(let j=0;j<2;j++){const q=rand(z*3.3+j),X2=x+1+q*7;if(rand(z+j*7)>.3&&!inside(X2,z)&&(near(X2,z)?.edge??9)>.5)(q>.965?pand:dune).push([X2,z+q*2])}}
  const sc=(lo,hi)=>(d,a,i)=>{const q=rand(a[0]*3+a[1]*7);d.rotation.y=q*20;d.scale.setScalar(lo+(hi-lo)*q)},safe=hedges.filter(a=>free(a[0],a[1],.4));
  inst(plant([695,180,1008,500],1.9,1.35),MAT.plant,safe.filter(a=>a[2]<.62),sc(.8,1.15),true,240);inst(plant([8,550,340,982],1.6,1.9),MAT.plant,safe.filter(a=>a[2]>=.62&&a[2]<.76),sc(.7,1.1),true,240);inst(plant([318,640,700,982],1.5,1.2),MAT.plant,safe.filter(a=>a[2]>=.76&&a[2]<.88),sc(.6,1.1),true,240);inst(plant([340,105,680,500],2.1,2.3),MAT.plant,safe.filter(a=>a[2]>=.88),sc(.8,1.3),true,240);
  inst(plant([685,618,1015,982],1.5,1.35),MAT.plant,dune,sc(.6,1.25),true,230);inst(plant([8,15,345,500],3.6,4.8),MAT.plant,pand,sc(.8,1.2),true,400);

  /* street furniture */
  const lamp=new M3().add(new T.CylinderGeometry(.055,.1,8.4,8).translate(0,4.2,0),'#b9bfc3',.4).add(new T.CylinderGeometry(.035,.045,2.2,6).rotateX(Math.PI/2-.12).translate(0,8.45,1),'#b9bfc3',.4).add(new T.BoxGeometry(.26,.09,.7).translate(0,8.56,2.2),'#8f969b',.4).add(new T.CylinderGeometry(.16,.18,.25,8).translate(0,.12,0),'#8f969b',.6);
  inst(lamp.geo(),MAT.plain,lamps,(d,a)=>{d.rotation.y=a[2]},true,420);
  const bin=new M3().add(new T.BoxGeometry(.62,1.05,.62).translate(0,.68,0),'#3f5a4d',.6).add(new T.BoxGeometry(.7,.1,.7).translate(0,1.26,0),'#c7ccce',.4).add(new T.BoxGeometry(.4,.16,.64).translate(0,1.05,0),'#121414',.9);inst(bin.geo(),MAT.plain,bins,(d,a)=>{d.rotation.y=a[2]},true,200);
  const blk='#17191b',pole=new M3().add(new T.CylinderGeometry(.055,.065,3.9,8).translate(0,1.95,0),'#6d7478',.5).add(new T.BoxGeometry(.52,1.2,.05).translate(0,3.35,.02),blk,.7);for(let i=0;i<3;i++)pole.add(new T.CylinderGeometry(.13,.13,.2,14,1,true,-1.7,3.4).rotateX(Math.PI/2).translate(0,3.72-i*.36,.14),blk,.6);pole.add(new T.BoxGeometry(.24,.34,.2).translate(.32,1.25,0),'#e8c21c',.6);
  const poles=[],signals=new Map();
  for(const J of juncs){if(!J.big)continue;for(const a of J.arms){const dx=Math.sin(a.h),dz=Math.cos(a.h),cx=Math.cos(a.h),cz=-Math.sin(a.h),ns=Math.abs(dz)>.7?1:0;put(signals,a.r,{s:a.r.cum[a.i]+a.d*(a.D+2.2),d:-a.d,ns});
      for(const[sd,D]of[[-1,a.D+1],[1,-a.D-1]]){const x=J.x+cx*sd*(a.r.half+.7)+dx*D,z=J.z+cz*sd*(a.r.half+.7)+dz*D;if(!inside(x,z)&&!other(x,z,null,.1))poles.push([x,z,a.h,ns])}}}
  inst(pole.geo(),MAT.plain,poles,(d,a)=>{d.rotation.y=a[2]});
  const lens=[];for(const ns of[0,1])for(let c=0;c<3;c++){const L=poles.filter(p=>p[3]==ns),mt=new T.MeshBasicMaterial({color:'#000'});inst(new T.CircleGeometry(.115,16).translate(0,3.72-c*.36,.06),mt,L,(d,a)=>{d.rotation.y=a[2]},false);lens.push({ns,c,mt})}
  /* tram wires */
  if(track[0]){const wp=[],WR=new M3,tk=track[0],T2={pts:tk.p,cum:[0]};tk.p.forEach((p,i)=>i&&T2.cum.push(T2.cum[i-1]+Math.hypot(p[0]-tk.p[i-1][0],p[1]-tk.p[i-1][1])));for(let d=18;d<tk.L;d+=36){const p=at(T2,d);wp.push([p.x-Math.cos(p.h)*2.3,p.z+Math.sin(p.h)*2.3,p.h])}
    inst(new M3().add(new T.CylinderGeometry(.08,.11,7,8).translate(0,3.5,0),'#5f676c',.5).add(new T.CylinderGeometry(.035,.035,5.6,6).rotateZ(Math.PI/2).translate(2.6,6.4,0),'#5f676c',.5).geo(),MAT.plain,wp.filter(p=>!other(p[0],p[1],null,.3)&&!inside(p[0],p[1])),(d,a)=>{d.rotation.y=a[2]});
    for(const{p}of track.slice(0,4)){p.forEach((a,i)=>{const b=p[i+1];if(!b)return;const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/l*.018,(b[0]-a[0])/l*.018],k=C('#22272b');for(const y of[5.7])WR.quad([[a[0]-n[0],y,a[1]-n[1]],[b[0]-n[0],y,b[1]-n[1]],[b[0]+n[0],y,b[1]+n[1]],[a[0]+n[0],y,a[1]+n[1]]],[0,1,0],k,[[0,0,.8],[0,0,.8],[0,0,.8],[0,0,.8]]);WR.quad([[a[0],5.68,a[1]],[b[0],5.68,b[1]],[b[0],5.73,b[1]],[a[0],5.73,a[1]]],[n[0]*50,0,n[1]*50],k,[[0,0,.8],[0,0,.8],[0,0,.8],[0,0,.8]])})}group.add(WR.mesh(MAT.plain,false))}
  /* things the bike can bump into */
  const solid=new Map(),hard=(L,r)=>{for(const a of L)put(solid,hash(a[0],a[1]),[a[0],a[1],r])};hard(palms,.32);hard(pines,.42);hard(lamps,.22);hard(poles,.22);hard(bins,.5);for(const a of cars)put(solid,hash(a[0],a[1]),[a[0],a[1],0,a[2]]);
  /* beach: umbrellas, towels, lifeguard towers, flags */
  const bro=[],tow=[],flg=[],beach=[],mats=[];
  for(let z=-hz+40;z<hz-40;z+=4.5){const sx=shoreAt(z);if(sx>hx)continue;const q=rand(z*7.7),x=sx-13-q*30;if(!sand(x,z))continue;if(q>.72)bro.push([x,z]);if(rand(z)>.4)mats.push([x+1.6,z+1.2]);if(rand(z*1.9)>.25)beach.push([sx-4-rand(z*5)*42,z+rand(z*3)*4])}
  for(let z=-hz+150;z<hz-100;z+=380){const x=shoreAt(z)-34;if(sand(x,z)){tow.push([x,z]);flg.push([x+22,z-24],[x+22,z+24])}}
  const um=new M3().add(new T.CylinderGeometry(.025,.025,2.3,6).translate(0,1.15,0),'#f1f1ee',.4);for(let i=0;i<8;i++)um.add(new T.ConeGeometry(1.3,.5,3,1,true,i/8*TAU,TAU/8).translate(0,2.25,0),i%2?'#ffffff':'#ffffff',.8);inst(um.geo(),MAT.plain,bro,(d,a,i)=>{d.rotation.set(.1,i*1.7,.06);return['#e8503f','#1f8fa0','#f2b632','#f6f4ee','#2f5fa8'][i%5]},true,600);
  inst(new M3().add(new T.BoxGeometry(.9,.03,1.9).translate(0,.03,0),'#ffffff',.95).geo(),MAT.plain,mats,(d,a,i)=>{d.rotation.y=1.2+rand(i)*.9;return['#d9553b','#2a7f95','#f0c565','#e9e6dd','#8db8c9','#c66a8a'][i%6]},false,250);
  const twr=new M3();for(const x of[-1.1,1.1])for(const z of[-1.1,1.1])twr.add(new T.BoxGeometry(.13,2.1,.13).translate(x,1.05,z),'#e6e6e2',.6);twr.add(new T.BoxGeometry(2.9,.14,2.9).translate(0,2.1,0),'#cfd2d2',.7).add(new T.BoxGeometry(2.5,.9,2.5).translate(0,2.6,0),'#f3c81f',.55).add(new T.BoxGeometry(2.44,1,2.44).translate(0,3.5,0),'#20343f',.08).add(new T.BoxGeometry(3.2,.16,3.2).translate(0,4.08,0),'#d63a2c',.5);inst(twr.geo(),MAT.plain,tow);
  inst(new M3().add(new T.CylinderGeometry(.025,.03,2.7,6).translate(0,1.35,0),'#eeeeee',.5).add(new T.BoxGeometry(.015,.42,1).translate(0,2.45,.52),'#d7332f',.9).add(new T.BoxGeometry(.015,.42,1).translate(0,2.03,.52),'#f7d23c',.9).geo(),MAT.plain,flg);
  /* the welcome sign where Cavill meets the beach */
  {const es=roads.find(r=>/esplanade/i.test(r.t.name||'')&&r.k>1),cv=roads.filter(r=>/^cavill/i.test(r.t.name||''));let bp=null;for(const r of cv)for(const p of[r.pts[0],r.pts.at(-1)])if(!bp||p[0]>bp[0])bp=p;
   if(es&&bp){const c=document.createElement('canvas');c.width=1024;c.height=160;const g2=c.getContext('2d');g2.fillStyle='#e8452c';g2.font='800 118px Figtree,Arial,sans-serif';g2.textAlign='center';g2.textBaseline='middle';g2.fillText('SURFERS PARADISE',512,86,1000);{const D=g2.getImageData(0,0,1024,160);for(let i=0;i<D.data.length;i+=4){D.data[i]=232;D.data[i+1]=69;D.data[i+2]=44;D.data[i+3]=Math.max(D.data[i+3],1)}g2.putImageData(D,0,0)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.premultiplyAlpha=false;
    const S=new T.Group(),mat=new T.MeshStandardMaterial({map:t,alphaTest:.4,side:T.DoubleSide,roughness:.4,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.35});for(let i=0;i<5;i++){const o=new T.Mesh(new T.PlaneGeometry(13,2.03),mat);o.position.set(i*.035,5.6,0);o.rotation.y=-Math.PI/2;o.castShadow=i==2;S.add(o)}
    const po=new M3();for(const z of[-6.8,6.8])po.add(new T.CylinderGeometry(.16,.2,7.2,12).translate(.08,3.6,z),'#d9dfe2',.35);for(const y of[4.5,6.7])po.add(new T.CylinderGeometry(.07,.07,13.6,8).rotateX(Math.PI/2).translate(.12,y,0),'#d9dfe2',.35);const pm=po.mesh(MAT.plain);S.add(pm);S.position.set(bp[0]-es.half-2.6,0,bp[1]);group.add(S)}}
  /* hinterland ridge */
  {const hill=new M3;for(const[X0,X1,hh,cc,sd]of[[-3000,-3900,150,'#5b7a62',1],[-4400,-5600,330,'#5f7f86',2.3]]){let pv;const n1=x=>{const f=Math.floor(x),t=x-f,k=t*t*(3-2*t);return lerp(rand(f+sd*17),rand(f+1+sd*17),k)};for(let i=0;i<=420;i++){const z=-7500+i*36,y=hh*(.3+n1(z*.0011)*.8+n1(z*.0031)*.36+n1(z*.009)*.13+n1(z*.027)*.045),c=C(cc),o=hill.v(X0,-20,z,.7,.7,0,c,0,0,.95);hill.v(X1,Math.max(60,y),z,.6,.8,.1,c,0,0,.95);if(i)hill.i.push(pv,pv+1,o,pv+1,o+1,o);pv=o}}const o=hill.mesh(MAT.plain,false);o.receiveShadow=false;group.add(o)}

  const mids=new Map();for(const[id,a]of nodes){const c=a.filter(m=>car(m.r));if(c.length<2)continue;for(const{r,i}of c)if(i>0&&i<r.pts.length-1)put(mids,r,{id,p:r.pts[i],s:r.cum[i],half:Math.max(...c.filter(m=>m.r!=r).map(m=>m.r.half),3)})}
  W={mids,group,hx,hz,near,inside,hitB,wet,sand,shoreAt,col,px,pz,CW,CH,roads,nodes,at,car,other,isSketch,nB,signals,lens,parked:cars,beach,track,inst,farList,solid,finds:[],juncs,bgrid,list,shopAt:new Set(shops.flatMap(([x,z])=>[hash(x,z),hash(x+18,z),hash(x-18,z),hash(x,z+18),hash(x,z-18)]))};
  /* things to find: the tallest named buildings, each marked at the closest street */
  const seen=new Set;for(const b of named.sort((a,b)=>b.tip-a.tip)){if(W.finds.length>=8)break;if(seen.has(b.name)||Math.abs(b.x)>hx-40||Math.abs(b.z)>hz-40)continue;
    let s=null;for(let r=0;r<=80&&!s;r+=20)for(let k=0;k<8;k++){const c=near(b.x+Math.cos(k*.785)*r,b.z+Math.sin(k*.785)*r,r=>r.k!=1);if(c&&!inside(c.x,c.z)&&(!s||Math.hypot(c.x-b.x,c.z-b.z)<Math.hypot(s.x-b.x,s.z-b.z)))s=c}
    if(s){seen.add(b.name);W.finds.push({...b,sx:s.x,sz:s.z})}}
  /* overview map */
  const mc=mk(),c=mc.getContext('2d');c.drawImage(col,0,0);c.fillStyle='#8d8981';for(const b of list){c.beginPath();b.p.forEach((p,i)=>c[i?'lineTo':'moveTo'](px(p[0]),pz(p[1])));c.fill()}
  c.lineCap=c.lineJoin='round';for(const r of roads){c.strokeStyle=r.k==0?'#fff8':'#fff';c.lineWidth=Math.max(2,r.half*2/step);c.beginPath();r.pts.forEach((p,i)=>c[i?'lineTo':'moveTo'](px(p[0]),pz(p[1])));c.stroke()}
  W.map=mc;scene.add(group);populate();
  /* start on the closest proper street, heading for the beach side */
  const[sx,sz]=X({lat:place.start[0],lon:place.start[1]});let best=null;
  for(const ok of[r=>/esplanade/i.test(r.t.name||'')&&r.k>1,car,()=>true]){for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){const a=near(sx+i*35,sz+j*35,ok);if(a&&!inside(a.x,a.z)&&(!best||Math.hypot(a.x-sx,a.z-sz)<Math.hypot(best.x-sx,best.z-sz)))best=a}if(best)break}
  best||={x:0,z:0,h:Math.PI,r:{half:4}};bike.h=Math.cos(best.h)>0?best.h+Math.PI:best.h;bike.v=0;bike.x=best.x+Math.cos(bike.h)*best.r.half*.45;bike.z=best.z-Math.sin(bike.h)*best.r.half*.45;
}
function patchPlainSteel(){return MAT.steel||=patch(std({polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-32}),{color:'R0=.25;'})}
