/* ===== 4f. SURF: people paddle out, sit and wait, then ride a wave in =====
   The painted sea already has lines of waves moving in at 5 m/s. The same sums are repeated here, so each raised wave sits exactly on a painted one. */
const fr=x=>x-Math.floor(x),hs1=(x,y)=>{let a=fr(x*.1031),b=fr(y*.1031),c=a;const d=a*(b+33.33)+b*(c+33.33)+c*(a+33.33);return fr((a+b+2*d)*(c+d))},ns1=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=k=>k*k*(3-2*k),u=f(x-i),v=f(y-j);return lerp(lerp(hs1(i,j),hs1(i+1,j),u),lerp(hs1(i,j+1),hs1(i+1,j+1),u),v)};
const wob=(z,t)=>ns1(z*.018,t*.05)*26+ns1(z*.09,t*.1+3)*6,crestAt=(z,k,t)=>(Math.PI/2+TAU*k-.55*t)/.11-wob(z,t),sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* the shape of a wave from back (-) to front (+), one metre high */
const WAVE=[[-8,0],[-6,.10],[-4,.34],[-2.4,.66],[-1.1,.92],[-.3,1],[.25,.97],[.6,.84],[.95,.62],[1.4,.38],[2,.18],[2.8,.06],[4,0]],faceY=s=>{for(let i=1;i<WAVE.length;i++)if(s<=WAVE[i][0]){const a=WAVE[i-1],b=WAVE[i];return lerp(a[1],b[1],(s-a[0])/(b[0]-a[0]))}return 0};
function makeSurf(i0,N,pm){
  const M=new M3,C0=40,sx=j=>-19+36*j/C0;for(let j=0;j<=C0;j++){const x=sx(j),E=sm(17,4,x)*sm(-19,-6,x),br=sm(-1,-4.5,x);WAVE.forEach(([s,h],i)=>{const y=h*E*lerp(1,.62+.25*ns1(x*1.7,s*1.3),br),foam=Math.max(br*sm(-2.6,-.6,s)*sm(4,2.6,s)*E,(1-br)*sm(5,0,x)*sm(-.7,.1,s)*sm(.8,.3,s)*.75);const o=M.v(x,y-(i==0||i==WAVE.length-1?.03:0),s,0,1,0,WHITE,foam,s,y);if(j&&i){const k=WAVE.length;M.i.push(o-k-1,o-k,o,o-k-1,o,o-1)}})}
  const g=M.geo();g.computeVertexNormals();
  MAT.wave=patch(std({side:T.DoubleSide}),{mover:'.16',uniforms:{uW:{value:TEX.water}},pars:'uniform sampler2D uW;',color:`
    vec2 p=vP.xz;float o=vColor.r*128.-vI.y,d=distance(vP,uCam),zone=smoothstep(112.,55.,o)*smoothstep(0.,8.,o);
    vec3 n1=texture2D(uW,p*.05+vec2(uT*.018,uT*.011)).xyz*2.-1.,n2=texture2D(uW,p*.013-vec2(uT*.006,uT*.009)).xyz*2.-1.,n3=texture2D(uW,p*.21+vec2(-uT*.05,uT*.03)).xyz*2.-1.;
    vec2 n=(n1.xy*.6+n2.xy*.7+n3.xy*.35)*mix(1.,.35,smoothstep(100.,1200.,d));n.x+=sin(vI.y*.11)*zone*.7;
    float lace=ns(p*.9+vec2(uT*.3,0.))*.6+ns(p*2.7-vec2(uT*.2,0.))*.4,foam=vI.x*smoothstep(.12,.55,lace+vI.x*.35);
    float wb=ns(vec2(p.y*.018,uT*.05))*26.+ns(vec2(p.y*.09,uT*.1+3.))*6.,ph=(o+wb)*.11+uT*.55,brk=smoothstep(.55,.98,sin(ph))*zone*smoothstep(.25,.6,ns(vec2(p.y*.012+floor(ph/6.283)*7.3,2.)));   // the painted foam runs on over the foot of the wave
    foam=max(foam,(brk*smoothstep(.18,.62,lace+brk*.35)+smoothstep(.0,.9,sin(ph-1.1))*zone*smoothstep(.52,.72,lace)*.7)*(1.-smoothstep(.04,.40,vI.z)));
    vec3 deep=mix(vec3(.16,.48,.46),vec3(.018,.17,.27),smoothstep(5.,122.,o))+vec3(.05,.13,.11)*zone*max(cos(vI.y*.11),0.);
    deep+=vec3(.02,.16,.13)*smoothstep(.2,.95,vI.z)*step(0.,vI.y+1.2);
    diffuseColor=vec4(mix(deep,vec3(.93,.96,.97),clamp(foam,0.,1.)),1.);R0=mix(.09,.8,foam);vec3 m=normalize(vWN);if(m.y<0.)m=-m;WN=normalize(m+vec3(n.x*.42,0.,n.y*.42));`});
  const mk=(g,m,sh)=>{const o=new T.InstancedMesh(g,m,N);o.userData.mover=true;o.frustumCulled=false;o.castShadow=sh;o.receiveShadow=true;o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.setColorAt(0,new T.Color(1,1,1));W.group.add(o);return o};
  const L=[...Array(N)].map((_,n)=>{const f={i:i0+n,kind:2,surfer:true,x:0,y:0,z:0,h:0,v:1,go:0,mix:0,hide:true,act:'stand',down:0,punch:0};dress(f,pm);f.who=[2,1,2,2,1][n%5];const o=f.i*ROW*4+63*4;pm.data[o]=pm.data[o+4]=-1;pm.data[o+3]=f.who;f.phone=f.boardOn=false;f.mix=0;f.idle=5;f.bc=BOARD[(n*5+1)%6];return f});
  return{L,wave:mk(g,MAT.wave,false),board:mk(pm.board.geometry,pm.board.material,true)}}
/* only off a real beach: sand on one side, open water on the other */
function surfable(z){const m=W.surfOK||=new Map(),k=Math.round(z/12);if(m.has(k))return m.get(k);const q=k*12,e=W.shoreAt(q),ok=Math.abs(q)<W.hz-80&&e+112<W.hx&&(W.sand(e-8,q)||W.sand(e-14,q))&&[12,30,50,70,90,108].every(o=>W.wet(e+o,q))&&Math.abs(W.shoreAt(q+24)-W.shoreAt(q-24))<38;m.set(k,ok);return ok}
function surfers(dt,cx,cz,big){
  const S=life.surf;if(!S)return;const w=W,t=U.t.value,edge=z=>{let s=0;for(let i=-2;i<=2;i++)s+=w.shoreAt(z+i*9);return s/5},on=!NU.uNt.value&&Math.abs(edge(clamp(cz,-w.hz,w.hz))-cx)<(PHONE?260:420);let nw=0,nb=0;
  for(const f of S.L){
    if(!on){f.hide=true;continue}
    if(f.hide||big||Math.abs(f.z-cz)>230&&!inView(f.x,f.z,cx,cz)){let ok=false;for(let q=0;q<8&&!ok;q++){const z=cz+(Math.random()-.5)*300;if(!surfable(z)||!surfable(z+24)||!surfable(z-24)||S.L.some(g=>g!=f&&!g.hide&&Math.abs(g.z-z)<9))continue;ok=true;f.z=z}if(!ok){f.hide=true;continue}f.hide=false;f.posed=false;f.st=Math.random()<.35?'out':'wait';f.o=f.st=='out'?18+Math.random()*48:64+Math.random()*16;f.wait=Math.random()*9;f.goal=66+Math.random()*13;f.h=Math.PI/2;f.k=0}
    if(f.st=='wait'){f.wait-=dt;const k=Math.round(((f.o+wob(f.z,t))*.11+.55*t-Math.PI/2)/TAU),c=crestAt(f.z,k,t);
      if(f.wait<0&&Math.abs(c-f.o)<2.5&&!S.L.some(g=>g!=f&&!g.hide&&g.st=='ride'&&Math.abs(g.z-f.z)<44)){f.st='ride';f.n=k;f.dir=Math.random()>.5?1:-1;f.k=0;f.bh=undefined;f.carve=Math.random()*6}}
    if(f.st=='out'){f.o+=1.9*dt;f.go=0;if(f.o>f.goal){f.st='wait';f.wait=2+Math.random()*11}}
    if(f.st=='ride'){f.k=Math.min(1,f.k+dt*1.6);f.carve+=dt*1.5;const nz=f.z+f.dir*4.4*dt;if(surfable(nz))f.z=nz;else f.dir*=-1;f.o=crestAt(f.z,f.n,t);if(f.o<17||f.o>100){f.st='out';f.goal=66+Math.random()*13;f.o=clamp(f.o,16,90)}}
    const e=edge(f.z),bob=Math.sin(t*1.3+f.i*2)*.05;let bx=0,by=.07+bob,bz=0,bh=Math.PI/2,bp=0;f.go=0;
    if(f.st=='ride'){const amp=1.55*sm(84,66,f.o)*sm(16,30,f.o),s=1.0+Math.sin(f.carve)*.35,sl=(edge(f.z+3)+crestAt(f.z+3,f.n,t)-edge(f.z-3)-crestAt(f.z-3,f.n,t))/6,l=Math.hypot(sl,1),a=sl/l,b=1/l,X=e+f.o;
      M4.set(a*f.dir,0,-b,X, 0,Math.max(.02,amp),0,0, b*f.dir,0,a,f.z, 0,0,0,1);S.wave.setMatrixAt(nw,M4);S.wave.setColorAt(nw++,cc.setRGB(f.o/128,amp,1));
      bx=X-b*s;bz=f.z+a*s;by=amp*faceY(s)+.05;const H=Math.atan2(a*f.dir*4.4-b*3.2,b*f.dir*4.4+a*3.2)+Math.cos(f.carve)*.35*f.dir;f.bh=f.bh===undefined?H:turn(f.bh,H,Math.min(1,dt*5));bh=f.bh;bp=.10*amp;f.act='surf';f.x=bx;f.z0=bz;f.h=bh-Math.PI/2;f.y=by+.03;f.rz=0}
    else if(f.st=='wait'){f.act='board';f.x=bx=e+f.o;bz=f.z;f.h=bh;f.y=by-.50;bp=-.10}
    else{f.act='paddle';bx=e+f.o;bz=f.z;f.x=bx-.95;f.h=bh;f.y=by+.13}
    f.dz=f.st=='ride'?bz:f.z;if(f.st=='wait')f.x-=.15;
    DM.position.set(bx,by,bz);DM.rotation.set(bp,bh,0);DM.scale.setScalar(1.08);DM.updateMatrix();S.board.setMatrixAt(nb,DM.matrix);S.board.setColorAt(nb++,cc.set(f.bc))}
  for(const[o,n]of[[S.wave,nw],[S.board,nb]]){o.count=n;o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}}
/* how a surfer holds themself: standing sideways on the board, sitting on it, or lying down and paddling */
function surfPose(f,A){
  for(let k=0;k<11;k++)if(f.act!='board'||k>5)tip(A,k,0);A[PF-3]=A[PF-2]=A[PF-1]=0;
  if(f.act=='surf'){const q=sm(0,1,f.k),c=Math.sin(f.carve*1.3)*.12;tip(A,0,.10);tip(A,1,.22+.35*(1-q));tip(A,2,.18);setD(A,4,.60,-.74,.42+c);setD(A,5,-.02,-1,-.42);setD(A,6,-.60,-.74,.42-c);setD(A,7,.02,-1,-.42);setD(A,0,.95,-.18+c,.30);setD(A,1,.85,.12,.45);setD(A,2,-.90,.05-c,.25);setD(A,3,-.70,.22,.62)}
  else if(f.act=='board'){setD(A,4,.50,-.28,.82);setD(A,5,.10,-1,.05);setD(A,6,-.50,-.28,.82);setD(A,7,-.10,-1,.05);setD(A,0,.18,-.92,.36);setD(A,1,-.05,-.75,.66);setD(A,2,-.18,-.92,.36);setD(A,3,.05,-.75,.66)}
  else{const a=U.t.value*3.4+f.i;for(const[k,s]of[[0,0],[2,Math.PI]]){const q=a+s,e=k?-1:1;setD(A,k,e*.42,Math.cos(q),Math.sin(q)*.8+.12);setD(A,k+1,e*.10,Math.cos(q+.45),Math.sin(q+.45)*.9+.2)}tip(A,1,-.10);tip(A,2,-.12);tip(A,3,-.25);tip(A,4,-.25);setD(A,4,.10,-1,0);setD(A,5,.02,-1,-.05);setD(A,6,-.10,-1,0);setD(A,7,-.02,-1,-.05)}}
