/* ===== 4a. PEOPLE: real 3D bodies with a skeleton. Walking comes from recorded human motion (CMU motion capture), bodies and faces from Microsoft Rocketbox (MIT). ===== */
const PPL=/*PEOPLE*/{},NBONE=23,RB=NBONE*3,ROW=RB+3,NC=11,PQ=11,PD=8,PF=PQ*4+PD*3+3;   // each motion frame: 11 joint turns, 8 limb directions, hip position
const TOPS=['#f4f4f0','#1f2933','#2f4b6e','#b23a33','#dfe3e2','#5f7f6a','#e5b64a','#7a93ad','#6f9a8f','#3c3c40','#9a5b7c','#efe3cf','#3f8f95','#d8573f'],PANTS=['#2b3240','#22242a','#5b6b80','#a89a80','#e4ded0','#4c5a48','#7b7f86','#39506e'],BOARD=['#f6f4ec','#f3d9a2','#bfe0e4','#f6f4ec','#e9725a','#f2f2f2'];
let PB=null;
/* read the bodies straight out of the page: no network request, so previews that block requests still work */
async function unpack(n){const a=asset(n);if(!a.startsWith('data:'))return(await fetch(a)).arrayBuffer();const b=atob(a.slice(a.indexOf(',')+1)),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}
async function loadPeople(){
  const low=innerWidth<700||R.capabilities.maxTextureSize<8192,s=low?512:1024,sl=low?1024:2048,LN=['kai','jess','marco'],[bin,mask,...im]=await Promise.all([unpack('people.bin'),img('p_mask.png'),...[...PPL.t,'jess_o'].map(n=>img('p_'+n+'.webp')),...LN.flatMap(n=>['','_h','_n','_m'].map(k=>img('p_'+n+k+'.webp')))]);
  const all=(L,s,srgb)=>{const d=new Uint8Array(s*s*4*L.length);L.forEach((a,i)=>{const p=pix(a,s,s);if(srgb){let r=0,g=0,b=0,n=0;for(let k=0;k<p.length;k+=52)if(p[k+3]>120&&p[k+3]<254){r+=p[k];g+=p[k+1];b+=p[k+2];n++}if(n)for(let k=0;k<p.length;k+=4)if(p[k+3]<40){p[k]=r/n;p[k+1]=g/n;p[k+2]=b/n}}   /* see-through edges of hair take the hair's colour */
    d.set(p,i*s*s*4)});const t=arr(d,s,L.length,srgb);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t},ld=im.slice(NC+1);
  TEX.ppl=all(im.slice(0,NC+1),s,true);TEX.lead=all(ld.filter((_,i)=>i%4<2),sl,true);TEX.leadN=all(ld.filter((_,i)=>i%4>1),low?512:1024,false);TEX.pplM=arr(pix(mask),256,NC,false);TEX.pplM.wrapS=TEX.pplM.wrapT=T.ClampToEdgeWrapping;
  const V=(j,a,b)=>[j[b][0]-j[a][0],j[b][1]-j[a][1],j[b][2]-j[a][2]],len=a=>Math.hypot(...a),SEG=[['lsh','lel'],['lel','lwr'],['rsh','rel'],['rel','rwr'],['lhip','lkn'],['lkn','lan'],['rhip','rkn'],['rkn','ran']];
  const bodies=PPL.c.map(c=>({n:c.n,j:c.j,r:c.r,f:!!c.f,wide:{kai:.115,marco:.13,jess:.07,afro:.09,police:.11,swimmer:.09}[c.n]||(c.f?.06:.08),leg:len(V(c.j,'lhip','lkn'))+len(V(c.j,'lkn','lan')),seg:SEG.map(([a,b])=>{const v=V(c.j,a,b),l=len(v);return v.map(x=>x/l)}),low:{},
    lods:c.l.map(([nv,ni,p,nm,u,b,w,ix,bl,jw])=>{const g=new T.InstancedBufferGeometry(),f=(k,A,o,q,z)=>g.setAttribute(k,new T.BufferAttribute(new A(bin,o,nv*q),q,z));f('position',Int16Array,p,3,false);f('normal',Int8Array,nm,3,true);f('puv',Uint16Array,u,2,true);f('bi',Uint8Array,b,4,false);f('bw',Uint8Array,w,4,true);if(bl!==undefined){f('mBl',Int8Array,bl,3,true);f('mJw',Int8Array,jw,3,true)}g.setIndex(new T.BufferAttribute(new Uint16Array(bin,ix,ni),1));return g})}));
  const clips=PPL.m.map(m=>{const b=atob(m.d),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return{n:m.n,T:m.T,s:m.s,d:Float32Array.from(new Int16Array(u.buffer),v=>v/32767)}});
  PB={bodies,clips}}
const SKIN=`attribute float rig;attribute vec4 bi,bw;attribute vec2 puv;attribute vec3 mBl,mJw;uniform highp sampler2D uBones;varying vec2 vPU;varying vec4 vTA;varying vec3 vTB,vSuit;
  mat4x3 bone(int r){mat4x3 m=mat4x3(0.);int y=int(rig+.5);for(int k=0;k<4;k++){float w=bw[k];if(w<.004)continue;int b=int(bi[k]+.5)*3;vec4 a=texelFetch(uBones,ivec2(b,y),0),c=texelFetch(uBones,ivec2(b+1,y),0),d=texelFetch(uBones,ivec2(b+2,y),0);m+=w*mat4x3(a.x,c.x,d.x,a.y,c.y,d.y,a.z,c.z,d.z,a.w,c.w,d.w);}return m;}`;
function makePeople(){
  const u={uBones:{value:null},uPpl:{value:TEX.ppl},uLead:{value:TEX.lead},uLeadN:{value:TEX.leadN},uMsk:{value:TEX.pplM}},V=`{mat4x3 m=bone(0);vec2 fc=vec2(texelFetch(uBones,ivec2(${RB+1},int(rig+.5)),0).a,texelFetch(uBones,ivec2(${RB+2},int(rig+.5)),0).r)*.03;float sw=texelFetch(uBones,ivec2(${RB+2},int(rig+.5)),0).g,hand=0.;for(int k=0;k<4;k++){float b=floor(bi[k]+.5);if(b==8.||b==12.||b>20.)hand+=bw[k];}sw*=1.-smoothstep(.35,.6,hand);vSuit=vec3(sw,position.xy*1e-4);transformed=m*vec4(position*1e-4+mBl*fc.x+mJw*fc.y-normal*.010*sw*step(puv.x,.25),1.);objectNormal=normalize(mat3(m)*normal);int y=int(rig+.5);vTA=texelFetch(uBones,ivec2(${RB},y),0);vTB=texelFetch(uBones,ivec2(${RB+1},y),0).rgb;vPU=puv;}`;
  MAT.folk=patch(new T.MeshStandardMaterial({roughness:.8}),{mover:'.16',uniforms:u,vpars:SKIN,vert:V,pars:'uniform mediump sampler2DArray uPpl,uMsk,uLead,uLeadN;varying vec2 vPU;varying vec4 vTA;varying vec3 vTB,vSuit;',color:`
    float L=floor(vTA.a+.5);WN=normalize(vWN);if(!gl_FrontFacing)WN=-WN;vec4 c;float eye=0.,face=0.,suit=0.;
    if(L>10.5){   /* the three leads: big sheets for body, head and hair, with the folds of the cloth and the shape of the face as bumps */
      float sh=floor(vPU.x*4.);vec2 u=vec2(vPU.x*4.-sh,vPU.y);float q=(L-11.)*2.+min(sh,1.);
      if(sh>1.5)c=texture(uPpl,vec3(u,11.),-.7);else{c=texture(uLead,vec3(u,q),-.6);c.a=1.;
        suit=sh<.5?smoothstep(.4,.6,vSuit.x):0.;vec3 n=texture(uLeadN,vec3(u,q),-.5).xyz*2.-1.;n.xy*=1.-.55*suit;vec3 dx=dFdx(vP),dy=dFdy(vP),a=cross(dy,WN),b=cross(WN,dx);vec2 ux=dFdx(u),uy=dFdy(u);vec3 tx=a*ux.x+b*uy.x,ty=a*ux.y+b*uy.y;float m=inversesqrt(max(max(dot(tx,tx),dot(ty,ty)),1e-18));
        WN=normalize(tx*m*n.x*1.15-ty*m*n.y*1.15+WN*max(n.z,.2));}
      if(suit>0.){float y=vSuit.z,x=abs(vSuit.y),pn=smoothstep(.012,.0,abs(y-1.30+x*.55)-.035)*step(x,.30);vec3 w=vec3(.013,.015,.018)*(.75+.8*lum(c.rgb));w=mix(w,vTB,pn*step(0.,vTB.x));w=mix(w,vec3(.05,.055,.06),smoothstep(.006,.0,abs(x-.115-.05*(y-1.))-.002)*step(y,1.36));c.rgb=mix(c.rgb,w,suit);}if(sh==1.){face=1.;eye=1.-smoothstep(.045,.06,distance(u,L==13.?vec2(.185,.715):vec2(.262,.932)));}
    }else{c=texture(uPpl,vec3(vPU,L),-.7);vec2 k=smoothstep(.35,.75,texture(uMsk,vec3(vPU,L)).rg);float l=lum(c.rgb);if(vTA.x>=0.)c.rgb=mix(c.rgb,vTA.rgb*l,k.x);if(vTB.x>=0.)c.rgb=mix(c.rgb,vTB*l,k.y);}
    if(c.a<.42)discard;float sk=smoothstep(.05,.16,c.r-c.b)*smoothstep(.10,.22,c.r)*(1.-smoothstep(.4,.6,vSuit.x));
    diffuseColor.rgb=min(c.rgb,vec3(.92));R0=mix(.86,.52,sk*max(face,.6));if(eye>.5)R0=.12;`});MAT.folk.userData.u=u;
  MAT.folkDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});MAT.folkDepth.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=SKIN+'\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=bone(0)*vec4(position*1e-4,1.);')};
}
/* small quaternion kit working on flat arrays, so hundreds of people stay cheap */
const qm=(o,a,i,b,j)=>{const x=a[i],y=a[i+1],z=a[i+2],w=a[i+3],X=b[j],Y=b[j+1],Z=b[j+2],Wq=b[j+3];o[0]=w*X+x*Wq+y*Z-z*Y;o[1]=w*Y-x*Z+y*Wq+z*X;o[2]=w*Z+x*Y-y*X+z*Wq;o[3]=w*Wq-x*X-y*Y-z*Z;return o};
const qv=(o,q,v)=>{const x=q[0],y=q[1],z=q[2],w=q[3],a=2*(y*v[2]-z*v[1]),b=2*(z*v[0]-x*v[2]),c=2*(x*v[1]-y*v[0]);o[0]=v[0]+w*a+y*c-z*b;o[1]=v[1]+w*b+z*a-x*c;o[2]=v[2]+w*c+x*b-y*a;return o};
const PA=new Float32Array(PF),PZ=new Float32Array(PF),BQ=Array.from({length:NBONE},()=>new Float64Array(4)),BP=Array.from({length:NBONE},()=>[0,0,0]),tq=new Float64Array(4),yq=new Float64Array(4),tv=[0,0,0],hv=[0,0,0];
function motion(o,c,t){const f=((t%1)+1)%1*c.n,i=Math.floor(f)%c.n,k=f-Math.floor(f),a=i*PF,b=((i+1)%c.n)*PF,D=c.d;for(let q=0;q<PQ*4;q+=4){const s=D[a+q]*D[b+q]+D[a+q+1]*D[b+q+1]+D[a+q+2]*D[b+q+2]+D[a+q+3]*D[b+q+3]<0?-1:1;for(let e=0;e<4;e++)o[q+e]=D[a+q+e]*(1-k)+D[b+q+e]*k*s}for(let q=PQ*4;q<PF;q++)o[q]=D[a+q]*(1-k)+D[b+q]*k;return o}
function mixMotion(a,b,k){for(let q=0;q<PQ*4;q+=4){const s=a[q]*b[q]+a[q+1]*b[q+1]+a[q+2]*b[q+2]+a[q+3]*b[q+3]<0?-1:1;for(let e=0;e<4;e++)a[q+e]=a[q+e]*(1-k)+b[q+e]*k*s}for(let q=PQ*4;q<PF;q++)a[q]=a[q]*(1-k)+b[q]*k}
const LD=i=>PQ*4+i*3,setD=(o,i,x,y,z)=>{const l=Math.hypot(x,y,z);o[LD(i)]=x/l;o[LD(i)+1]=y/l;o[LD(i)+2]=z/l};
/* turn one motion frame into bone positions for this body, feet kept on the ground */
const TREE=[[1,0,'spine','hips',1],[2,1,'chest','spine',2],[3,2,'neck','chest',3],[4,3,'head','neck',4],[5,2,'lclav','chest',5],[9,2,'rclav','chest',6]],LIMB=[[6,5,'lsh','lclav',0],[7,6,'lel','lsh',1],[10,9,'rsh','rclav',2],[11,10,'rel','rsh',3],[13,0,'lhip','hips',4],[14,13,'lkn','lhip',5],[17,0,'rhip','hips',6],[18,17,'rkn','rhip',7]],ENDS=[[8,7,'lwr','lel',-1],[12,11,'rwr','rel',-1],[15,14,'lan','lkn',7],[16,15,'lba','lan',8],[19,18,'ran','rkn',9],[20,19,'rba','ran',10],[21,8,'lkn2','lwr',-2],[22,12,'rkn2','rwr',-2]],HEAD={21:'lkn2',22:'rkn2',0:'hips',1:'spine',2:'chest',3:'neck',4:'head',5:'lclav',6:'lsh',7:'lel',8:'lwr',9:'rclav',10:'rsh',11:'rel',12:'rwr',13:'lhip',14:'lkn',15:'lan',16:'lba',17:'rhip',18:'rkn',19:'ran',20:'rba'};
function pose(B,o,out,at,look=0,fly=null,grip=.15){
  const J=B.j,nrm=q=>{const l=Math.hypot(q[0],q[1],q[2],q[3])||1;q[0]/=l;q[1]/=l;q[2]/=l;q[3]/=l},from=(b,p,a,c)=>{const u=J[a],v=J[c];tv[0]=u[0]-v[0];tv[1]=u[1]-v[1];tv[2]=u[2]-v[2];qv(hv,BQ[p],tv);const P=BP[p],X=BP[b];X[0]=P[0]+hv[0];X[1]=P[1]+hv[1];X[2]=P[2]+hv[2]};
  const rot=(b,k)=>{const q=BQ[b];for(let e=0;e<4;e++)q[e]=o[k*4+e];nrm(q)};rot(0,0);const h=BP[0];h[0]=J.hips[0]+o[PF-3]*B.leg;h[1]=J.hips[1]+o[PF-2]*B.leg;h[2]=J.hips[2]+o[PF-1]*B.leg;
  for(const[b,p,a,c,k]of TREE){from(b,p,a,c);rot(b,k);if(look&&(b==3||b==4)){const y=look*(b==3?.4:1)/2;yq[0]=0;yq[1]=Math.sin(y);yq[2]=0;yq[3]=Math.cos(y);qm(tq,yq,0,BQ[b],0);BQ[b].set(tq)}}
  for(const[b,p,a,c,k]of LIMB){from(b,p,a,c);const d=LD(k);qv(tv,BQ[p],B.seg[k]);let x=o[d],y=o[d+1],z=o[d+2];if(k<4)x+=(k<2?1:-1)*B.wide*(k%2?.55:1);const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;tq[0]=tv[1]*z-tv[2]*y;tq[1]=tv[2]*x-tv[0]*z;tq[2]=tv[0]*y-tv[1]*x;tq[3]=1+tv[0]*x+tv[1]*y+tv[2]*z;nrm(tq);qm(BQ[b],tq,0,BQ[p],0)}
  for(const[b,p,a,c,k]of ENDS){from(b,p,a,c);if(k==-2){const a=J[b==21?'lax':'rax'],s=Math.sin(grip/2);yq[0]=a[0]*s;yq[1]=a[1]*s;yq[2]=a[2]*s;yq[3]=Math.cos(grip/2);qm(tq,BQ[p],0,yq,0);BQ[b].set(tq)}else if(k<0){const w=b==8?-.19:.19;yq[0]=yq[1]=0;yq[2]=Math.sin(w);yq[3]=Math.cos(w);qm(tq,BQ[p],0,yq,0);BQ[b].set(tq)}else rot(b,k)}
  let lo=1e9;for(const[f,t,an,ba,te]of[[15,16,'lan','lba','lte'],[19,20,'ran','rba','rte']])for(const[b,j,y,z]of[[f,an,0,-.055],[t,ba,0,0],[t,ba,0,Math.max(.03,J[te][2]-J[ba][2])]]){tv[0]=0;tv[1]=-J[j][1];tv[2]=z;qv(hv,BQ[b],tv);lo=Math.min(lo,BP[b][1]+hv[1])}
  const up=fly===null?-lo:fly;if(!out)return lo;
  for(let b=0;b<NBONE;b++){const[x,y,z,w]=BQ[b],j=J[HEAD[b]],p=BP[b],k=at+b*12,r00=1-2*(y*y+z*z),r01=2*(x*y-z*w),r02=2*(x*z+y*w),r10=2*(x*y+z*w),r11=1-2*(x*x+z*z),r12=2*(y*z-x*w),r20=2*(x*z-y*w),r21=2*(y*z+x*w),r22=1-2*(x*x+y*y);
    out[k]=r00;out[k+1]=r01;out[k+2]=r02;out[k+3]=p[0]-(r00*j[0]+r01*j[1]+r02*j[2]);out[k+4]=r10;out[k+5]=r11;out[k+6]=r12;out[k+7]=p[1]+up-(r10*j[0]+r11*j[1]+r12*j[2]);out[k+8]=r20;out[k+9]=r21;out[k+10]=r22;out[k+11]=p[2]-(r20*j[0]+r21*j[1]+r22*j[2])}
  return up}
const flyBase=(B,ci)=>{if(B.low[ci]===undefined){let m=1e9;const c=PB.clips[ci];for(let i=0;i<24;i++)m=Math.min(m,pose(B,motion(PA,c,i/24),null,0));B.low[ci]=-m}return B.low[ci]};
function makeFolkMeshes(NP){
  const data=new Float32Array(ROW*4*NP),tex=new T.DataTexture(data,ROW,NP,T.RGBAFormat,T.FloatType);tex.needsUpdate=true;MAT.folk.userData.u.uBones.value=tex;
  const CAP=[26,80,170],sets=PB.bodies.map(B=>B.lods.map((g0,l)=>{const g=new T.InstancedBufferGeometry();for(const k in g0.attributes)g.setAttribute(k,g0.attributes[k]);g.setIndex(g0.index);const rig=new T.InstancedBufferAttribute(new Float32Array(CAP[l]),1);rig.setUsage(T.DynamicDrawUsage);g.setAttribute('rig',rig);
    const o=new T.InstancedMesh(g,MAT.folk,CAP[l]);o.userData.mover=true;o.customDepthMaterial=MAT.folkDepth;o.frustumCulled=false;o.castShadow=l<2;o.receiveShadow=true;o.count=0;o.instanceMatrix.setUsage(T.DynamicDrawUsage);W.group.add(o);return o}));
  const prop=(g,m,n)=>{const o=new T.InstancedMesh(g,m,n);o.userData.mover=true;o.frustumCulled=false;o.castShadow=true;o.count=0;W.group.add(o);return o};
  const bd=new T.SphereGeometry(1,14,10).scale(.27,.035,.98).toNonIndexed();{const P=bd.attributes.position;for(let i=0;i<P.count;i++){const z=P.getZ(i);P.setX(i,P.getX(i)*(1-.22*z));P.setY(i,P.getY(i)+.05*z*z)}bd.computeVertexNormals()}
  const hg=new T.SphereGeometry(.150,56,40).scale(.90,1.04,1.10);{   /* a full-face helmet: shell with a chin bar, dark visor set into it, a stripe over the top and a rubber edge */
    const P=hg.attributes.position,co=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);const fr=clamp(z/.12,0,1),ch=clamp((-y-.02)/.06,0,1)*fr;z+=ch*.030;y=Math.max(y,-.118);if(z<-.09)z-=Math.max(0,y)*.10;const ex=Math.abs(x)/.135,vis=z>.02&&y<.062-ex*ex*.012&&y>-.050+ex*.018&&ex<.93;if(vis){const q=.965;x*=q;z*=q}P.setXYZ(i,x,y,z);
      const c=vis?.012:y<-.108?.02:Math.abs(x)<.016&&!vis||z<-.02&&y>-.07&&y<-.045?.16:1;co.fill(c,i*3,i*3+3)}hg.setAttribute('color',new T.BufferAttribute(co,3));hg.computeVertexNormals()}
  return{data,tex,sets,CAP,helmet:prop(hg,new T.MeshStandardMaterial({vertexColors:true,roughness:.18}),14),phone:prop(new T.BoxGeometry(.075,.15,.011),new T.MeshStandardMaterial({color:'#16181b',roughness:.25}),40),board:prop(bd,new T.MeshStandardMaterial({roughness:.3}),40),towel:prop(new T.PlaneGeometry(.95,2).rotateX(-Math.PI/2),new T.MeshStandardMaterial({roughness:1}),60)}}
/* who is this? pick a body, clothes colours and a way of moving */
function dress(f,P){
  const B=PB.bodies,r=Math.random,sand=f.kind==2,one=L=>L[r()*L.length|0],pick=()=>f.guard?0:sand||f.act=='lie'?one([2,2,5,0,5,3]):f.jog?one([3,0,7,8,2]):one([0,1,3,4,5,6,7,8,9,0,1,6,8,7,r()<.3?10:4]);   /* 2 is dressed for the water, 10 is a police officer on the beat */
  f.who=pick();if(!f.guard)for(let k=0;k<9&&life?.folk.some(q=>q!=f&&!q.hide&&q.who==f.who&&Math.hypot(q.x-f.x,q.z-f.z)<(k<5?14:6));k++)f.who=pick();
  const b=B[f.who],c=new T.Color,o=f.i*ROW*4+RB*4,put=(k,L,ref)=>{if(!ref||!f.guard&&r()<.25||!L){P.data[k]=-1;return}c.set(L[r()*L.length|0]);P.data[k]=c.r/ref;P.data[k+1]=c.g/ref;P.data[k+2]=c.b/ref};put(o,f.guard?['#f2c81e']:TOPS,b.r[0]);P.data[o+3]=f.who;put(o+4,f.guard?['#c4281f']:PANTS,b.r[1]);
  f.sz=.95+r()*.10;f.idle=5+([0,1,0,1,2,5,5][r()*7|0]);f.it=r();f.ph=r();f.look=0;f.mix=f.kind==0?1:0;f.phone=f.act=='stand'&&!f.pal&&!f.guard&&r()<(f.kind==0?f.jog?0:.12:.4);f.boardOn=f.who==2&&f.act!='lie'&&f.act!='sit'&&r()<.75;f.bc=BOARD[r()*BOARD.length|0];
  f.clip=f.jog?4:f.v<1.1?2:f.v<1.35?1:f.v<1.6?0:3}
const DM=new T.Object3D,HM=new T.Matrix4,cc=new T.Color;DM.rotation.order='YXZ';
function drawFolk(P,folk,ps,dt,cx,cz){
  const n=PB.bodies.map(()=>[0,0,0]);let np=0,nb=0,nt=0,ns=0,nh=0;const ch=cam.rotation.y,fx=-Math.sin(ch),fz=-Math.cos(ch),X=cam.position.x,Z=cam.position.z,tick=life.tick;
  for(const f of folk){if(f.hide)continue;const B=PB.bodies[f.who],dx=f.x-X,dz=f.z-Z,D=Math.hypot(dx,dz),seen=(dx*fx+dz*fz)/(D||1)>.25||D<4,moving=f.go>.05;
    f.mix=clamp(f.mix+(moving?dt:-dt)*3.2,0,1);const c=PB.clips[f.clip];if(f.go>0)f.ph+=f.go*(f.go>3.2?Math.pow(3.2/f.go,.45):1)*dt/(c.s*B.leg*f.sz);f.it+=dt/PB.clips[f.idle].T;
    if(!seen&&D>45||street.on&&!f.hero&&!f.rider&&D<1.5)continue;
    const every=f.hero?1:!seen?4:D>85?2:1;if(!f.posed||(tick+f.i)%every==0){f.posed=true;
      let A;if(f.mix>0){A=motion(PA,c,f.ph);if(f.mix<1){motion(PZ,PB.clips[f.idle],f.it);mixMotion(A,PZ,1-f.mix)}}else A=motion(PA,PB.clips[f.idle],f.it);
      if(f.act=='sit'){setD(A,4,.13,-.10,1);setD(A,5,.02,-1,.06);setD(A,6,-.16,-.10,1);setD(A,7,.0,-1,-.10);for(const k of[7,8,9,10])A[k*4]=A[k*4+1]=A[k*4+2]=0,A[k*4+3]=1;setD(A,0,.10,-.9,.30);setD(A,1,-.25,-.45,.9);setD(A,2,-.10,-.9,.30);setD(A,3,.25,-.45,.9)}
      if(f.act=='moto')rideMoto(A,B);if(f.surfer)surfPose(f,A);if(f.wv)ridePose(f.wv,A);if(f.punch>0)swing(A,B,f.punch);
      if(f.act=='lie'||f.act=='down'){setD(A,0,.35,-1,0);setD(A,1,.2,-1,.05);setD(A,2,-.35,-1,0);setD(A,3,-.2,-1,.05);if(f.who%2){setD(A,6,-.06,-.78,.62);setD(A,7,0,-.70,-.71)}}
      if(f.phone){setD(A,2,-.05,-.95,.22);setD(A,3,.28,.42,.86);for(const[k,a]of[[3,.10],[4,.24]]){yq[0]=Math.sin(a);yq[1]=yq[2]=0;yq[3]=Math.cos(a);qm(tq,yq,0,A,k*4);A.set(tq,k*4)}}
      if(f.boardOn){setD(A,2,-.42,-.9,.02);setD(A,3,-.02,-.98,.18)}
      let lk=0;if(D<9&&!f.phone&&f.act!='lie'&&f.act!='down'&&f.act!='moto'&&!f.hero&&!f.surfer){let a=(Math.atan2(X-f.x,Z-f.z)-f.h)%TAU;if(a>Math.PI)a-=TAU;if(a<-Math.PI)a+=TAU;if(Math.abs(a)<1.5)lk=clamp(a,-.95,.95)*(f.i%3?.85:.0)}else if(f.act=='surf')lk=.9;else if(f.wv)lk=f.wv.look;else if(f.pal&&f.act=='stand')lk=Math.sin(f.it*5+f.i)*.18;f.look+=(lk-f.look)*Math.min(1,dt*4*every);
      pose(B,A,P.data,f.i*ROW*4,f.look,f.act=='moto'?0:f.clip==4&&f.mix>.5?flyBase(B,4)+A[PF-2]*0:null,f.act=='moto'?1.15:f.punch>0?1.4:f.phone?.9:f.boardOn?.7:f.mix>.5&&f.go>3?.75:.15);P.dirty=true;
      if(f.phone){const p=BP[12];f.hand=[p[0]+.02,p[1]+B.leg*0+P.data[f.i*ROW*4+7]*0,p[2]+.10]}}
    if(D<14){const o=f.i*ROW*4+RB*4,t=(U.t.value*(.9+f.i%7*.05)+f.i*1.73)%(3.1+f.i%5*.6);P.data[o+7]=f.act=='down'?1:t<.17?Math.sin(t/.17*Math.PI):0;P.data[o+8]=f==talkF?mouth():0;P.dirty=true}
    const L=D<(f.hero?18:8)?0:D<30?1:2,o=P.sets[f.who][L],k=n[f.who][L];if(k>=P.CAP[L])continue;n[f.who][L]++;
    DM.position.set(f.x,f.y,f.surfer?f.dz:f.z);DM.rotation.set(f.act=='paddle'?Math.PI/2:0,f.h,0);if(f.act=='moto')DM.rotation.set(f.rx||0,f.h,f.rz||0);DM.scale.setScalar(f.sz);if(f.wv){DM.position.copy(f.wv.p);DM.quaternion.copy(f.wv.q)}if(f.act=='lie'||f.act=='down'){DM.rotation.x=-Math.PI/2;DM.position.y=f.y+.13}DM.updateMatrix();o.setMatrixAt(k,DM.matrix);o.geometry.attributes.rig.array[k]=f.i;
    if(f.act=='lie'){if(nt<60){M4.compose(V3.set(f.x-Math.sin(f.h)*.86,f.y+.012,f.z-Math.cos(f.h)*.86),Q4.setFromAxisAngle(UP,f.h),S3.set(1,1,1));P.towel.setMatrixAt(nt,M4);P.towel.setColorAt(nt++,cc.set(TOPS[f.i%14]))}continue}
    if(f.act!='sit'&&f.act!='moto'&&!f.surfer&&!f.wv)setM(ps,ns++,f.x,f.y+.03,f.z,0,.8,1,.65);
    if(D<70){const a=f.i*ROW*4,d=P.data,at=(b,x,y,z)=>V3.set(d[a+b*12]*x+d[a+b*12+1]*y+d[a+b*12+2]*z+d[a+b*12+3],d[a+b*12+4]*x+d[a+b*12+5]*y+d[a+b*12+6]*z+d[a+b*12+7],d[a+b*12+8]*x+d[a+b*12+9]*y+d[a+b*12+10]*z+d[a+b*12+11]);
      if(f.act=='moto'&&nh<14){const j=B.j.head;at(4,j[0],j[1]+.105,j[2]+.012);HM.identity();for(let r=0;r<3;r++)for(let c=0;c<3;c++)HM.elements[c*4+r]=d[a+48+r*4+c];HM.setPosition(V3);M4.multiplyMatrices(DM.matrix,HM);P.helmet.setMatrixAt(nh,M4);P.helmet.setColorAt(nh++,cc.set(f.hero?CREW[f.n].ui:['#f2f2f0','#1c1f24','#b3231c','#2b61a8'][f.i%4]))}
      if(f.phone&&np<40){const j=B.j.rtip,w=B.j.rwr;at(12,lerp(w[0],j[0],.55),lerp(w[1],j[1],.55),lerp(w[2],j[2],.55)+.035);HM.makeRotationX(-.75);HM.setPosition(V3);M4.multiplyMatrices(DM.matrix,HM);P.phone.setMatrixAt(np++,M4)}
      if(f.boardOn&&nb<40){const w=B.j.rhip;at(0,w[0]-.235,w[1]+.12,w[2]+.05);HM.makeRotationZ(Math.PI/2+.12);HM.setPosition(V3);M4.multiplyMatrices(DM.matrix,HM);P.board.setMatrixAt(nb,M4);P.board.setColorAt(nb++,cc.set(f.bc))}}}
  P.sets.forEach((q,i)=>q.forEach((o,l)=>{o.count=n[i][l];if(o.count){o.instanceMatrix.needsUpdate=true;o.geometry.attributes.rig.needsUpdate=true}}));
  for(const[o,k]of[[P.helmet,nh],[P.phone,np],[P.board,nb],[P.towel,nt]]){o.count=k;o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}ps.count=ns;ps.instanceMatrix.needsUpdate=true;if(P.dirty){P.tex.needsUpdate=true;P.dirty=false}}
