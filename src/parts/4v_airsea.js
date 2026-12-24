/* ===== 4v. POLICE IN THE AIR AND AT SEA =====
   From three stars a police helicopter follows you with a searchlight. From two stars police boats come after you on the water. */
const PBOATS=PHONE?1:2,CHK=(a,b,q)=>`mix(vec3(.88),vec3(.015,.06,.36),mod(floor(${a}/${q})+floor(${b}/${q}),2.))`;
const lawCrafts=()=>life?.air?[life.air.H,...life.air.B].filter(v=>!v.gone):[];
function lawCraft(){if(life.air)return;const P=craftParts(),mh=craftParts.ph||=MAT.vehicle({moto:1,L:1,paint:HELIPAINT.replace('vec3(.86,.085,.03)',CHK('P.z','P.y','.17'))},true),mb=craftParts.pb||=MAT.vehicle({moto:1,L:1,paint:BOATPAINT.replace('vec3(.9,.10,.03)',CHK('P.z','y','.09')).replace('cv(abs(y-.42)-.035)','cv(abs(y-.46)-.09)')},true);
  const mk=(kind,geo,mat,col)=>({kind,cop:true,craft:true,keep:true,col,color:new T.Color(col),x:9e5,y:0,z:9e5,h:0,vx:0,vy:0,vz:0,v:0,w:0,rx:0,rz:0,rp:0,ra:0,steer:0,hp:100,driver:'cop',lamps:1,gone:true,m:craftMesh(geo,mat,col)});
  const lamp=(col,r)=>{const o=new T.Mesh(new T.SphereGeometry(r,10,8),new T.MeshBasicMaterial({color:col,toneMapped:false}));o.visible=false;W.group.add(o);return o};
  const H=mk(HELI,P.heli,mh,'#f2f4f6');H.r1=craftMesh(P.rotor,P.plain);H.r2=craftMesh(P.tail,P.plain);H.d1=new T.Mesh(new T.PlaneGeometry(10.3,10.3).rotateX(-Math.PI/2),P.disc.clone());H.d1.renderOrder=6;W.group.add(H.d1);H.red=lamp('#ff2a1c',.10);H.blue=lamp('#2f6bff',.10);H.eye=lamp('#ffffff',.17);
  const B=Array.from({length:PBOATS},()=>{const v=mk(BOAT,P.boat,mb,'#f2f4f6');v.red=lamp('#ff2a1c',.085);v.blue=lamp('#2f6bff',.085);return v});
  /* the beam in the air; the light on the ground is in the night shader */
  const g=new T.CylinderGeometry(.03,1,1,PHONE?20:36,1,true).translate(0,-.5,0),beam=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false,uniforms:{k:{value:0}},vertexShader:'varying vec3 n,e;varying float h;void main(){h=-position.y;vec4 p=modelViewMatrix*vec4(position,1.);e=-p.xyz;n=mat3(modelViewMatrix)*vec3(position.x,0.,position.z);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n,e;varying float h;uniform float k;void main(){vec3 N=normalize(n);float a=pow(abs(dot(N,normalize(e))),2.2)*mix(1.,.16,sqrt(h))*(1.-smoothstep(.86,1.,h));gl_FragColor=vec4(vec3(.80,.90,1.)*a*k,1.);}'}));beam.frustumCulled=false;beam.renderOrder=7;beam.visible=false;W.group.add(beam);
  life.air={H,B,all:[H,...B],beam,wait:6,sea:3,last:null,lost:0,lx:0,ly:0,lz:0,side:1,see:false,seeT:0,cool:2,burst:4}}
function airOff(){const A=life?.air;if(!A)return;for(const v of[A.H,...A.B])Object.assign(v,{gone:true,x:9e5,z:9e5,burnt:false,crew:null});A.wait=6;A.sea=3;A.last=null;A.see=false;for(const f of life.law.L)f.boat=null}
/* is the straight line free of buildings? */
const clear3=(ax,ay,az,bx,by,bz)=>{const L=Math.hypot(bx-ax,by-ay,bz-az),n=Math.ceil(L/3);for(let i=1;i<n-.5;i++){const k=i/n;if(W.hitB(lerp(ax,bx,k),lerp(az,bz,k))>lerp(ay,by,k))return false}return true};
const wrapA=a=>{a=(a+Math.PI)%TAU;return(a<0?a+TAU:a)-Math.PI},TRY=[0,.35,-.35,.75,-.75,1.2,-1.2,1.8,-1.8,2.5,-2.5];

/* ---- the helicopter ---- */
function airCop(dt){const s=street,A=life.air,v=A.H,p=me(),c=p.car,X=bike.x,Z=bike.z,Y=c?c.y:p.y,now=U.t.value,fly=craftOf(c)=='heli'&&Y>6,want=s.stars>=3&&!s.out&&!s.arrest&&(!story.on||story.air);A.see=heliSees(A,v,X,Y,Z,dt);
  if(v.gone){A.wait-=want?dt:-dt*.2;A.wait=Math.min(A.wait,60);if(!want||A.wait>0)return;for(let i=0;i<9;i++){const a=Math.random()*TAU,r=235+Math.random()*60,x=X+Math.sin(a)*r,z=Z+Math.cos(a)*r,y=Math.max(70,Y+20);if(W.hitB(x,z)>y-12||i<6&&inView(x,z,cam.position.x,cam.position.z))continue;const h=a+Math.PI;Object.assign(v,{gone:false,x,z,y,h,vx:Math.sin(h)*30,vz:Math.cos(h)*30,vy:0,w:0,rx:0,rz:0,rp:1,hp:100,burnt:false,told:1,f0:0,driver:'cop',idleT:0});A.last={x:X,y:Y,z:Z};A.lost=0;A.side=Math.random()<.5?1:-1;A.lx=X;A.lz=Z;A.ly=Y;if(!A.told){A.told=1;toast('Police helicopter','Keep a building between you and it, or bring it down')}break}return}
  const d=Math.hypot(v.x-X,v.z-Z);
  if(v.hp<=0){v.driver=null;craftHurt(v,heliFly(v,{f:0,s:0,u:0},dt),false);if(!v.fell){v.fell=1;toast('Police helicopter down','They will send another one');heat(1)}A.gone=(A.gone||0)+dt;if(v.burnt&&d<150&&Math.random()<dt*9)puff(0,v.x+rn(.6),v.y+1,v.z+rn(.6),rn(.3),1.4,rn(.3),2.4,.4,2.6,SOOT,.45,.5,.8);if(A.gone>22&&(d>90&&!inView(v.x,v.z,cam.position.x,cam.position.z)||A.gone>70)){v.gone=true;v.x=9e5;A.gone=0;v.fell=0;A.wait=45}return}
  if(v.hp<40&&Math.random()<dt*12)puff(0,v.x,v.y+2.5,v.z,rn(.4),1.2,rn(.4),1.8,.3,1.9,GREY,.35,.4,.8);
  if(A.see){A.last={x:X,y:Y,z:Z};A.lost=0;s.copSees=true}else{A.lost+=dt;if(fly&&d<450)A.last={x:X+(c.vx||0)*1.5,y:Y,z:Z+(c.vz||0)*1.5}}
  const L=A.last||{x:X,y:Y,z:Z},mv=c||p,ps=c?spd2(c):p.go,vx=c?c.vx:0,vz=c?c.vz:0;let tx,tz,sp;
  if(!want){const a=Math.atan2(v.x-X,v.z-Z);tx=v.x+Math.sin(a)*90;tz=v.z+Math.cos(a)*90;sp=42;if(d>330){v.gone=true;v.x=9e5;A.wait=Math.max(A.wait,8);return}}
  else if(ps>9&&A.see){const u=vx/ps,w=vz/ps,back=fly?30:20;tx=X+vx*1.1-u*back+w*12*A.side;tz=Z+vz*1.1-w*back-u*12*A.side;const e=Math.hypot(tx-v.x,tz-v.z);sp=ps*.9+clamp(e*.5-4,-12,26)}
  else{const R0=A.see?31:24+Math.min(60,A.lost*4),a=Math.atan2(v.x-L.x,v.z-L.z)+.6*A.side;tx=L.x+Math.sin(a)*R0;tz=L.z+Math.cos(a)*R0;const e=Math.hypot(v.x-L.x,v.z-L.z);sp=e>R0+45?(fly?52:44):e>R0+14?22:12}
  const a0=Math.atan2(tx-v.x,tz-v.z),look=16+Math.abs(v.v)*1.5;let a=a0,top=0;for(const k of TRY){let hi=0;for(let q=6;q<look;q+=6)for(const o of[-.16,0,.16])hi=Math.max(hi,W.hitB(v.x+Math.sin(a0+k+o)*q,v.z+Math.cos(a0+k+o)*q));if(k==0||hi<top){top=hi;a=a0+k}if(hi<Math.max(48,v.y-5))break}
  const err=wrapA(a-v.h),wy=Math.max(ground(v.x,v.z)+(want?25:70),Math.min(top,240)+8,fly?Y+3:0,Math.min(48,W.hitB(L.x,L.z))+12),low=v.y<top+4;if(low)sp=Math.min(sp,7);
  const I={f:clamp((sp-v.v)*.12+sp/52,-1,1)*(Math.abs(err)<1.3?1:.15),s:clamp(err*1.7,-1,1),u:clamp((wy-v.y)*.16,-1,1)};if(Math.abs(I.u)<.08)I.u=0;craftHurt(v,heliFly(v,I,dt)*.25,false);
  if(fly){const D=Math.hypot(v.x-X,v.y-Y,v.z-Z);if(D<7.5){const q=(7.5-D)*.5/Math.max(D,.1);for(const[o,k]of[[v,1],[c,-1]]){o.x+=(v.x-X)*q*k;o.z+=(v.z-Z)*q*k}if(!(A.bang>now)){A.bang=now+1;craftHurt(v,9,false);craftHurt(c,7,true)}}}
  /* a marksman in the door, once it is serious */
  const D=Math.hypot(d,v.y-Y);if(A.see&&want&&D<95&&(s.hot>now||s.stars>=4||fly)&&(A.cool-=dt)<0){const u=(X-v.x)/Math.max(d,1),w=(Z-v.z)/Math.max(d,1),mz=[v.x+u*1.6,v.y+1.1,v.z+w*1.6];A.burst--;A.cool=A.burst>0?.22:1.7+Math.random()*1.2;if(A.burst<=0)A.burst=3+(Math.random()*3|0);copShot({i:0,x:mz[0],y:mz[1]-1.4,z:mz[2],h:0,mz,mzT:now},GUNS[4],4.5,D>45?1.7:1.15)}}
const heliSees=(A,v,X,Y,Z,dt)=>{if(v.gone||v.hp<=0||street.out)return false;if((A.seeT-=dt)<0){A.seeT=.25;A.eye=Math.hypot(v.x-X,v.z-Z)<150&&!(roofAt(X,Z)>Y+1.5)&&clear3(v.x,v.y+.4,v.z,X,Y+1.3,Z)}return A.eye};

/* ---- the boats ---- */
const wetWay=(x,z,a,n)=>{for(let q=5;q<=n;q+=5)if(dry(x+Math.sin(a)*q,z+Math.cos(a)*q)||yachtTop(x+Math.sin(a)*q,z+Math.cos(a)*q)>0)return q;return n+9};
function boatCops(dt){const s=street,A=life.air,p=me(),c=p.car,X=bike.x,Z=bike.z,now=U.t.value,k=craftOf(c),sea=(k=='boat'||k=='yacht')&&W.wet(X,Z)&&aground(c,X,Z,false)<2||!c&&W.wet(X,Z)&&deckAt(X,Z)!==null,want=sea&&s.stars>=2&&!s.out&&(!story.on||story.air)?Math.min(PBOATS,Math.floor(s.stars)-1):0,ps=c?spd2(c):p.go;A.sea-=want?dt:0;
  if(want>A.B.filter(v=>!v.gone).length&&A.sea<0){const v=A.B.find(v=>v.gone),men=life.law.L.filter(f=>f.hide);A.sea=2;if(men.length>1)for(let i=0;i<14;i++){const a=Math.random()*TAU,r=120+Math.random()*70,x=X+Math.sin(a)*r,z=Z+Math.cos(a)*r;if(!openSea(x,z,7)||dry(x,z)||i<9&&inView(x,z,cam.position.x,cam.position.z)||wetWay(x,z,a+Math.PI,r-12)<r-14||Math.abs(x)>W.hx+400||Math.abs(z)>W.hz-20)continue;const h=a+Math.PI;Object.assign(v,{gone:false,x,z,y:0,h,vx:Math.sin(h)*14,vz:Math.cos(h)*14,v:14,w:0,rx:0,rz:0,hp:100,burnt:false,driver:'cop',told:1,goneT:0,cool:1.5,crew:men.slice(0,2)});for(const[j,f]of v.crew.entries())Object.assign(f,{hide:false,posed:false,boat:v,seat:j,car:null,hp:100,down:0,act:j?'stand':'sit',go:0,mix:0,gun:0,aimK:0,grab:0,duck:0,lowK:0,cov:null,x:v.x,z:v.z,see:false,seeT:0,cool:1.2,flinch:0,car:null});if(!A.told2){A.told2=1;toast('Police boats','Do not stop, or they will board you')}break}}
  for(const v of A.B){if(v.gone)continue;const d=Math.hypot(v.x-X,v.z-Z),seen=inView(v.x,v.z,cam.position.x,cam.position.z)&&d<260;
    for(const f of v.crew||[])if(f.boat==v&&(f.down>0||f.hp<=0)){f.boat=null;Object.assign(f,{hide:true,x:9e5,z:9e5,down:0});for(let i=0;i<9;i++)puff(0,v.x+rn(1),.3,v.z+rn(1),rn(1.4),2+Math.random()*2,rn(1.4),.8,.25,1.4,SPRAY,.4,-6,.9)}
    const men=(v.crew||[]).filter(f=>f.boat==v);if(v.hp<=0||!men.length){v.driver=null;v.goneT+=dt}if(v.hp<=0)for(const f of men){f.boat=null;Object.assign(f,{hide:true,x:9e5,z:9e5})}
    const go=v.hp>0&&men.length;let I={t:0,b:go?0:.3,s:0};
    if(go){let tx,tz;const on=want>0,vx=c?.vx||0,vz=c?.vz||0;if(on){const sd=v==A.B[0]?1:-1,q=d>45?1.2:.5,ch=c?.h??0,off=d<60?(k=='boat'?4.6:9):0;tx=X+vx*q+Math.cos(ch)*off*sd;tz=Z+vz*q-Math.sin(ch)*off*sd}else{const a=Math.atan2(v.x-X,v.z-Z);tx=v.x+Math.sin(a)*60;tz=v.z+Math.cos(a)*60}
      const e=Math.hypot(tx-v.x,tz-v.z),a0=Math.atan2(tx-v.x,tz-v.z);let a=a0,bq=-1;for(const o of TRY){const q=Math.min(wetWay(v.x,v.z,a0+o,32),Math.max(e,8)+2);if(q>bq+3){bq=q;a=a0+o}if(q>=Math.min(32,e))break}const err=wrapA(a-v.h),sp=spd2(v),wantV=on?Math.max(ps+clamp((e-4)*.8,-3,14),e>12?9:0):20;v.boost=d>90?1.5:d>35?1.3:1.12;I={t:sp<wantV?(Math.abs(err)<1.4?1.25:.45):0,b:sp>wantV+2.5?1:0,s:clamp(err*2.2,-1,1)};
      if(on&&d<9&&ps<3.5){I.t=0;I.b=sp>1?1:0;s.reach=men[0];A.grab=now+.2}}
    craftHurt(v,boatRide(v,I,dt)*(v.driver?.3:1),false);
    for(const f of men){if(f.boat!=v)continue;const[x,z]=f.seat?spotOn(v,-.42,-1.75):spotOn(v,.45,-.30);f.x=x;f.z=z;f.y=f.gy=v.y+(f.seat?BOATFLOOR:BOATSEAT);f.kick=Math.max(0,(f.kick||0)-dt*8);f.flinch=0;if(!f.seat){f.h=v.h;continue}
      if((f.seeT-=dt)<0){f.seeT=.35;f.see=d<110&&visible(f.x,f.z,X,Z)}if(f.see&&s.stars){s.copSees=true}const hot=want>0&&(s.hot>now||s.stars>=3||A.grab>now);f.gun=hot&&d<75?1:0;f.h=turn(f.h,f.gun?Math.atan2(X-f.x,Z-f.z):v.h,Math.min(1,dt*8));f.aimK=lerp(f.aimK||0,f.gun,Math.min(1,dt*7));f.aimP=clamp(((c?c.y+.9:p.y+1.15)-f.y-1.42)/Math.max(d,1),-.6,.6);if(f.gun&&f.see&&f.aimK>.9&&!(A.grab>now)&&(s.hot>now||s.stars>=3)&&(f.cool-=dt)<0){f.cool=(.7+Math.random()*.8)*(PHONE?1.35:1);copShot(f)}}
    if((!want||v.goneT>14||d>420)&&(!seen||d>300||v.goneT>40)&&(d>120||v.goneT>14)){v.gone=true;for(const f of men)Object.assign(f,{hide:true,boat:null,x:9e5,z:9e5});v.x=9e5;A.sea=5}}}
const BOATFLOOR=.26;
function airSea(dt){if(!life?.air||!street.on||race)return;airCop(dt);boatCops(dt)}
/* lamps, beam and the light it throws */
const BV=new T.Vector3,DOWNV=new T.Vector3(0,-1,0);
function drawAir(){const A=life?.air;if(!A)return;const t=U.t.value,on=(t*2.6%1)<.5,v=A.H,set=(o,v,a,b,c,s)=>{if(!o)return;o.visible=s&&!v.gone&&v.hp>0;if(o.visible)o.position.set(a,b,c).applyMatrix4(VM)};
  for(const b of A.B){VE.set(b.rx,b.h,b.rz);VM.compose(V3.set(b.x,b.y,b.z),VQ.setFromEuler(VE),ONE);set(b.red,b,.42,1.42,.75,on);set(b.blue,b,-.42,1.42,.75,!on)}
  VE.set(v.rx,v.h,v.rz);VM.compose(V3.set(v.x,v.y,v.z),VQ.setFromEuler(VE),ONE);set(v.red,v,.62,.62,-.4,on);set(v.blue,v,-.62,.62,-.4,!on);set(v.eye,v,0,.55,2.0,true);
  const lit=!v.gone&&v.hp>0&&street.stars>0&&A.last;A.beam.visible=!!lit;NU.uSl.value.w=0;if(!lit)return;const k=1-Math.exp(-lastDt*3.2),L=A.last,sw=A.see?0:Math.min(9,A.lost*2);A.lx=lerp(A.lx,L.x+Math.sin(t*.9)*sw,k);A.lz=lerp(A.lz,L.z+Math.cos(t*1.27)*sw,k);A.ly=lerp(A.ly,L.y,k);
  const e=v.eye.position,D=BV.set(A.lx-e.x,A.ly-e.y,A.lz-e.z),l=D.length(),r=l*SPREAD;A.beam.position.copy(e);A.beam.quaternion.setFromUnitVectors(DOWNV,D.normalize());A.beam.scale.set(r,l*1.04,r);A.beam.material.uniforms.k.value=lerp(.05,.34,NU.uNt.value);NU.uSp.value.copy(e);NU.uSl.value.set(A.lx,A.ly,A.lz,clamp(4.6-l*.012,1.2,4.2))}
const SPREAD=.105;
