/* ===== 4q. POLICE ON FOOT =====
   Officers get out of a stopped car, run to you and arrest you by hand. They only shoot when you have been shooting, or at four stars. */
const NO=PHONE?4:8;
function makeLaw(i0,pm){const one=(k,o)=>({i:i0+k,kind:1,x:9e5,y:0,z:9e5,h:0,v:1,act:'stand',hide:true,go:0,mix:0,ph:0,it:Math.random(),idle:5,clip:1,look:0,who:10,sz:1,down:0,hp:100,...o}),c=new T.Color;
  const wear=(f,top,legs)=>{const o=f.i*ROW*4+RB*4,B=PB.bodies[f.who],put=(q,col,ref)=>{if(!col||!ref){pm.data[q]=-1;return}c.set(col);pm.data[q]=c.r/ref;pm.data[q+1]=c.g/ref;pm.data[q+2]=c.b/ref};put(o,top,B.r[0]);pm.data[o+3]=f.who;put(o+4,legs,B.r[1])};
  const L=[...Array(NO)].map((_,k)=>{const f=one(k,{officer:true,sz:.98+(k*37%10)*.008,idle:5+k%2});wear(f);return f}),D=DEALS.map((d,k)=>{const f=one(NO+k,{deal:d,who:d.who,idle:d.idle,sz:1.01});wear(f,d.top,d.legs);return f});return{L,D}}
const lawOff=()=>{if(!life?.law)return;gangOff();airOff();for(const f of life.law.L)Object.assign(f,{hide:true,x:9e5,z:9e5,car:null,gun:0,aimK:0,grab:0,down:0,act:'stand',go:0});for(const f of life.heroes)f.up=0;Object.assign(street,{arrest:null,reach:false,slow:0,hot:0});for(const c of street.cops)c.crew=null};
/* one place beside a door of a vehicle: side -1 is the driver's side here */
const byDoor=(v,side,gap=.55)=>{const k=KINDS[v.kind],s=side*(k.W/2+gap);return[v.x+Math.cos(v.h)*s+Math.sin(v.h)*.25,v.z-Math.sin(v.h)*s+Math.cos(v.h)*.25]};
/* somebody who is free, or else the one who has been lying down longest, out of sight first */
function nextCop(){const L=life.law.L,a=L.find(f=>f.hide);if(a)return a;const now=U.t.value,C=cam.position;let b=null,bq=1e9;for(const f of L)if(f.hp<=0&&f.down>0&&now>f.gone-17){const q=f.gone+(inView(f.x,f.z,C.x,C.z)&&Math.hypot(f.x-C.x,f.z-C.z)<90?1000:0);if(q<bq){bq=q;b=f}}if(b)Object.assign(b,{hide:true,down:0,x:9e5,z:9e5});return b}
const freeCop=()=>life.law.L.some(f=>f.hide||f.hp<=0&&f.down>0&&U.t.value>f.gone-17);
/* two officers step out. bail: their car is burning, so nobody goes back to it */
function crewOut(c,bail){if(c.crew?.length)return true;const L=[];for(const side of[-1,1]){const f=nextCop();if(!f)break;let[x,z]=byDoor(c,side);if(W.inside(x,z)||deep(x,z))[x,z]=byDoor(c,-side,.9);Object.assign(f,{hide:false,posed:false,x,z,h:c.h,y:ground(x,z),gy:ground(x,z),car:bail?null:c,side,hp:100,down:0,act:'stand',go:0,mix:0,gun:0,aimK:0,grab:0,wait:.35+(side>0?.25:0),cool:1+Math.random(),stuck:0,dodge:0,see:false,seeT:0,home:0,duck:0});L.push(f)}if(!L.length)return false;c.crew=bail?null:L;sfx('door');return true}
/* walk or run towards a point, round walls, cars and people */
function walkTo(f,x,z,sp,dt,stop=.5){const via=viaDoor(f,x,z);let far=Math.hypot(x-f.x,z-f.z);if(via){[x,z]=via;stop=.1;far=Math.max(far,3)}const dx=x-f.x,dz=z-f.z,d=Math.hypot(dx,dz),go=d>stop?sp:0;f.go=lerp(f.go,go,Math.min(1,dt*7));if(f.go<.05)f.go=0;f.clip=f.go>2.3?4:1;const X0=f.x,Z0=f.z;
  if(go){let a=Math.atan2(dx,dz);if(f.dodge>0){f.dodge-=dt;a+=f.turnS*1.3}f.h=turn(f.h,a,Math.min(1,dt*10));f.x+=Math.sin(f.h)*f.go*dt;f.z+=Math.cos(f.h)*f.go*dt}
  wallsP(f.x,f.z,.30,(nx,nz,q)=>{q=Math.min(q,.6);f.x+=nx*q;f.z+=nz*q});carsNear(f.x,f.z,5,u=>{if(!u.gone)for(const[o,r]of circles(u)){const a=f.x-u.x-Math.sin(u.h)*o,b=f.z-u.z-Math.cos(u.h)*o,q=Math.hypot(a,b)||.01;if(q<r+.24){f.x+=a/q*(r+.24-q);f.z+=b/q*(r+.24-q)}}});
  for(const q of[...life.law.L,...life.gang.L,me()])if(q!=f&&!q.hide&&!q.car?.driver&&q.act!='down'){const a=f.x-q.x,b=f.z-q.z,e=Math.hypot(a,b)||.01;if(e<.5){f.x+=a/e*(.5-e);f.z+=b/e*(.5-e)}}
  if(deep(f.x,f.z)){f.x=X0;f.z=Z0}if(go){const m=Math.hypot(f.x-X0,f.z-Z0);f.stuck=m<go*dt*.4?(f.stuck||0)+dt:Math.max(0,(f.stuck||0)-dt*2);if(f.stuck>.4){f.stuck=0;f.dodge=.8;f.turnS=-(f.turnS||(f.i%2?1:-1))}}
  f.gy=lerp(f.gy??0,groundP(f.x,f.z),Math.min(1,dt*12));f.y=f.gy;return via?far:d}
function copDown(f,d){f.hp=0;f.gun=0;f.aimK=0;f.grab=0;flatten(f,d.x*2,d.z*2,9e8);f.gone=U.t.value+24;f.loot=true;const c=f.car;if(c?.crew){c.crew=c.crew.filter(q=>q!=f);if(!c.crew.length){c.crew=null;c.driver=null;c.siren=0}}f.car=null}
const copGun=GUNS[1];
function copShot(f,gun=copGun,dmg=5.5,aim=1){const p=me(),v=p.car,X=v?v.x:p.x,Z=v?v.z:p.z,d=Math.hypot(X-f.x,Z-f.z),sp=v?spd2(v):p.go,y=(v?v.y+.9:p.y+1.2);let hit=Math.random()<aim*(p.lowK>.5?.6:1)*clamp(.66-Math.hypot(d,y-f.y)*.012-sp*.045,.06,.6);const m=f.mz&&U.t.value-f.mzT<.3?f.mz:[f.x+Math.sin(f.h)*.6,f.y+1.4,f.z+Math.cos(f.h)*.6],w=hit?.12:1.1,b={x:X+rn(w),y:y+rn(w*.5),z:Z+rn(w)},D={x:(b.x-m[0])/d,y:0,z:(b.z-m[2])/d};
  if(!v)b.y=p.y+(p.lowK>.5?.25+Math.random()*.55:.35+Math.random()*1.2);const c=coverAt(m[0],m[1],m[2],b.x,b.y,b.z,v);if(c){hit=false;b.x=c.x;b.y=c.y;b.z=c.z;dent({k:c.k,...b},D);if(c.k=='car')carHit(c.o,c.kind,dmg*2.2,D,false)}else if(!hit){b.x+=D.x*6;b.z+=D.z*6}tracer(m,b);flashAt(m,D);f.kick=1;gunSound(gun,f.x,f.z);if(!hit)return;if(v){if(!v.keep||v.kind==HELI||v.kind==BOAT)v.hp=Math.max(6,v.hp-2.5);dent({k:'car',...b},D);hurt((KINDS[v.kind].moto||v.kind==BOAT?4.5:2)*dmg/5.5)}else{dent({k:'man',...b},D);hurt(dmg)}}
function officers(dt){const s=street,p=me(),v=p.car,now=U.t.value,X=v?v.x:p.x,Z=v?v.z:p.z,sp=v?spd2(v):p.go,hot=s.stars>0&&(s.hot>now||s.stars>=4);s.reach=false;s.copSees=false;
  for(const f of life.law.L){if(f.hide||f.boat)continue;const c=f.car,far=Math.hypot(f.x-X,f.z-Z),seen=inView(f.x,f.z,cam.position.x,cam.position.z)&&Math.hypot(f.x-cam.position.x,f.z-cam.position.z)<90;f.kick=Math.max(0,(f.kick||0)-dt*8);
    if(c&&(c.gone||c.dead)){Object.assign(f,{hide:true,x:9e5,z:9e5,car:null});c.crew=null;continue}
    if(f.down>0){if(f.hp<=0){f.go=0;const q=Math.exp(-3*dt),x=f.x+(f.fx||0)*dt,z=f.z+(f.fz||0)*dt;f.fx*=q;f.fz*=q;if(!W.inside(x,z)){f.x=x;f.z=z}if(f.loot&&!v&&far<1.5){f.loot=false;GUN.res[1]=Math.min(GUNS[1].mag*12,GUN.res[1]+12);toast('12 pistol bullets','Picked up');clicks([[0,1500,.3]])}if(now>f.gone&&(!seen||far>70))Object.assign(f,{hide:true,x:9e5,z:9e5,down:0})}
      else{f.down-=dt;f.go=0;const q=Math.exp(-3*dt),x=f.x+(f.fx||0)*dt,z=f.z+(f.fz||0)*dt;f.fx*=q;f.fz*=q;if(!W.inside(x,z)){f.x=x;f.z=z}if(f.down<=0){f.act='stand';f.hp=Math.max(f.hp,50)}}continue}
    if(s.arrest||s.out){if(s.arrest?.f!=f){f.go=lerp(f.go,0,Math.min(1,dt*8));if(f.go<.05)f.go=0;f.h=turn(f.h,Math.atan2(X-f.x,Z-f.z),Math.min(1,dt*6));if(far<2.1&&far>.01){const q=1.3*dt/far,x=f.x+(f.x-X)*q,z=f.z+(f.z-Z)*q;if(standable(x,z)){f.x=x;f.z=z}}f.gun=far<16?1:0;f.aimK=lerp(f.aimK||0,f.gun?1:0,Math.min(1,dt*8));f.aimP=-.05}continue}
    f.grab=0;if((f.seeT-=dt)<0){f.seeT=.35;f.see=far<70&&(IN.u?roomAt(f.x,f.z)==IN.u||far<9:visible(f.x,f.z,X,Z));lineOf(f,X,Z,v?v.y:p.y,v)}if(f.see&&s.stars&&Math.hypot(far,v?.y||0)<60)s.copSees=true;
    /* back to the car: it is over, or you are driving away */
    const back=!s.stars||c&&v&&sp>6.5&&far>13||c&&far>(v?40:62);f.home=back?(f.home||0)+dt:0;
    if(f.wait>0){f.wait-=dt;continue}
    if(back){f.aimK=lerp(f.aimK||0,0,Math.min(1,dt*8));if(f.aimK<.05)f.gun=0;if(!c){walkTo(f,f.x+Math.sin(f.h)*4,f.z+Math.cos(f.h)*4,1.3,dt);if(!seen&&far>25||far>120)Object.assign(f,{hide:true,x:9e5,z:9e5});continue}
      const[x,z]=byDoor(c,f.side,.45),d=walkTo(f,x,z,s.stars?5.6:2.1,dt,.35);if(d<.75||f.home>1&&!seen||f.home>9){Object.assign(f,{hide:true,x:9e5,z:9e5,car:null,gun:0});c.crew=c.crew?.filter(q=>q!=f);if(!c.crew?.length){c.crew=null;c.tries=0;c.jam=0;c.plan=0;sfx('door')}}continue}
    if(hot){f.gun=1;const lo=8+(f.i%4)*2.2;f.aimP=clamp(((v?v.y+.9:p.y+1.15)-f.y-1.42)/Math.max(far,1),-.6,.6);if(coverFight(f,dt,X,Z,v?v.y:p.y,far,f=>{f.cool=(.62+Math.random()*.75)*(PHONE?1.35:1)*(story.on?1.3:1);copShot(f)}))continue;
      if(f.see&&!(f.blk>4.5&&f.i%3)&&far<(f.near?30:lo+7)&&!(f.dodge>0)){f.near=true;f.go=lerp(f.go,0,Math.min(1,dt*9));if(f.go<.05)f.go=0;f.h=turn(f.h,Math.atan2(X-f.x,Z-f.z),Math.min(1,dt*9));f.aimK=lerp(f.aimK||0,1,Math.min(1,dt*7));f.gy=lerp(f.gy??0,ground(f.x,f.z),Math.min(1,dt*12));f.y=f.gy;if((f.cool-=dt)<0&&f.aimK>.9&&!(f.flinch>now)){f.cool=(.62+Math.random()*.75)*(PHONE?1.35:1)*(story.on?1.3:1);copShot(f)}}
      else{f.near=false;f.aimK=lerp(f.aimK||0,0,Math.min(1,dt*8));walkTo(f,X,Z,5.4,dt,3)}if(far<1.9&&sp<2.4&&!s.aim&&p.top==null)s.reach=f;continue}
    /* a normal arrest: run to you, or to the door of your car */
    f.aimK=lerp(f.aimK||0,0,Math.min(1,dt*8));if(f.aimK<.05)f.gun=0;const[x,z]=v?byDoor(v,f.side||1,.5):[X,Z],d=walkTo(f,x,z,d5(f,x,z),dt,v?.3:.95);if(v?d<1.25||far<1.9:d<1.55){f.h=turn(f.h,Math.atan2(X-f.x,Z-f.z),Math.min(1,dt*9));if(sp<2.6&&p.top==null){f.grab=1;s.reach=f}}}}
const d5=(f,x,z)=>Math.hypot(f.x-x,f.z-z)<3?3.4:5.5;
/* the arrest you can see: out of the car, hands up, hands behind the back */
function arrest(f){const s=street,p=me();if(s.arrest||s.out)return;if(f?.boat||craftOf(p.car)){if(p.car)p.car.vx=p.car.vz=0;speakCop();return knockedOut('Busted')}s.arrest={t:0,f:f||null};s.bust=0;if(p.car){p.car.vx=p.car.vz=0;getOut(true)}Object.assign(p,{go:0,down:0,act:'stand',up:1,gun:0,aimK:0,punch:0});GUN.fire=GUN.tap=GUN.ads=false;if(f)p.h=Math.atan2(p.x-f.x,p.z-f.z);
  s.zoom0=s.zoom;s.yaw=p.h+Math.PI-.75;s.pit=.10;s.still=0;speakCop()}
const COPLINES=['Hands where I can see them!','Do not move!','You are under arrest!'];
function speakCop(){const b=document.createElement('b');b.textContent='Police ';b.style.color='#8ab8ff';$('#talk').replaceChildren(b,COPLINES[Math.random()*COPLINES.length|0])}
function arrestStep(dt){const s=street,a=s.arrest;if(!a)return;const p=me(),f=a.f,was=a.t;a.t+=dt;s.still=0;s.yaw+=dt*.10;p.go=0;if(a.t>1.15){p.up=2;if(was<=1.15)clicks([[0,2400,.30],[.10,3000,.26],[.34,2400,.30],[.43,3000,.26]])}
  if(f&&!f.hide&&!(f.down>0)){const x=p.x-Math.sin(p.h)*.60,z=p.z-Math.cos(p.h)*.60,k=Math.min(1,dt*7);f.go=0;f.gun=0;f.aimK=0;f.x=lerp(f.x,x,k);f.z=lerp(f.z,z,k);f.h=turn(f.h,p.h,k);f.y=f.gy=groundP(f.x,f.z);f.grab=1}
  if(a.t>2.9){s.arrest=null;knockedOut('Busted')}}

/* red and blue light from the roof bars: a glow on each lamp and colour that sweeps over the road around the car */
const copGlowT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.12,'#aaa');g.addColorStop(.4,'#2c2c2c');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})(),
  copAdd={map:copGlowT,transparent:true,depthWrite:false,fog:false,toneMapped:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor},
  copL=Array.from({length:5},()=>{const a=[0,1].map(()=>new T.Sprite(new T.SpriteMaterial(copAdd))),p=[0,1].map(()=>new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial(copAdd)));for(const o of[...a,...p]){o.visible=false;o.renderOrder=5;o.frustumCulled=true;scene.add(o)}return{a,p}});
function copLights(){const C=street.on?street.cops:[],n=NU.uNt.value,t=U.t.value;copL.forEach((L,i)=>{const c=C[i],on=c&&c.siren&&!c.gone&&c.hp>0&&Math.hypot(c.x-cam.position.x,c.z-cam.position.z)<170;for(const o of[...L.a,...L.p])o.visible=!!on;if(!on)return;const s=Math.sin(c.h),k=Math.cos(c.h),q=(t*2.6+i*.37)%1;
  [0,1].forEach(j=>{const m=j?1:-1,f=((q+j*.5)%1),e=f<.34?(f<.12||f>.2?1:.25):.03,g=e*lerp(.5,1.5,n),col=j?[.10,.28,1]:[1,.08,.05],X=c.x+k*m*.42-s*.15,Z=c.z-s*m*.42-k*.15;L.a[j].position.set(X,(c.y||0)+1.62,Z);L.a[j].scale.setScalar(lerp(.9,2.3,n));L.a[j].material.color.setRGB(...col.map(v=>v*g*2.6));
    L.p[j].position.set(c.x+k*m*2.2+s*1.5,(c.y||0)+.07,c.z-s*m*2.2+k*1.5);L.p[j].scale.set(15,1,15);L.p[j].material.color.setRGB(...col.map(v=>v*e*n*.55))})})}
