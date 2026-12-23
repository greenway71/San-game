/* ===== 4g. BUMPS: nobody walks through anybody =====
   People, the three characters and cars all take up room. Walk into someone and you both give way; run into them and they stagger or fall.
   A slow car nudges people aside, a fast one throws them. This covers cars nobody drives, traffic, police and the characters you are not playing. */
const BODY=.29,bcell=(x,z)=>Math.floor(x/2)*4096+Math.floor(z/2);
const heavy=p=>p.n==2?1.5:p.n==0?1.15:.9;
function jostle(dt,cx,cz){
  const hero=street.on?me():null,H=life.heroes.filter(h=>street.on&&!h.hide&&!h.car),L=[],G=new Map;
  for(const f of life.folk)if(!f.hide&&f.act!='lie'&&f.act!='down'&&Math.abs(f.x-cx)<150&&Math.abs(f.z-cz)<150)L.push(f);
  const shift=(p,x,z)=>{if(W.inside(p.x+x,p.z+z)||deep(p.x+x,p.z+z))return false;p.x+=x;p.z+=z;return true};
  /* people against people */
  for(const f of L){const k=bcell(f.x,f.z);let q=G.get(k);if(!q)G.set(k,q=[]);q.push(f)}
  for(const f of L){if(f.act=='sit')continue;const a=Math.floor(f.x/2),b=Math.floor(f.z/2);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const q of G.get((a+i)*4096+b+j)||[]){if(q==f||q.act!='sit'&&q.i<f.i)continue;let x=f.x-q.x,z=f.z-q.z,d=Math.hypot(x,z);const R0=BODY*2;if(d>=R0)continue;if(d<.01){x=Math.cos(f.i);z=Math.sin(f.i);d=1}
      const fm=f.kind==0||f.act=='walk',qm=q.act!='sit'&&(q.kind==0||q.act=='walk'),wf=q.act=='sit'?1:fm==qm?.5:fm?.85:.15,m=Math.min(R0-d,(d<.42?5:2.2)*dt);x/=d;z/=d;
      /* two walkers meeting head on slip past each other's side */
      let tx=0,tz=0;if(fm){tx=-z*.8;tz=x*.8}const went=shift(f,(x+tx)*m*wf,(z+tz)*m*wf);if(q.act!='sit'&&!shift(q,-(x+tx*(qm?1:0))*m*(1-wf),-(z+tz*(qm?1:0))*m*(1-wf))&&went)shift(f,x*m*(1-wf),z*m*(1-wf))}}
  /* the characters against people and each other */
  for(const h of H){if(h.down>0||h.air>1.1)continue;const mine=h==hero;
    for(const f of[...L,...H]){if(f==h||f.hero&&(f==hero||f.down>0))continue;let x=f.x-h.x,z=f.z-h.z,d=Math.hypot(x,z);const R0=BODY+.33+(f.act=='sit'?.05:0);if(d>=R0)continue;if(d<.01){x=Math.sin(h.h);z=Math.cos(h.h);d=1}x/=d;z/=d;
      const over=R0-d,vn=(h.go||0)*(Math.sin(h.h)*x+Math.cos(h.h)*z),still=f.act=='sit'||f.hero;
      if(mine&&!still&&!(f.trip>0)&&vn>4.6&&vn*heavy(h)>5.6){flatten(f,x*vn*.62,z*vn*.62,2.2);h.go*=.45;sfx('thud');street.shake=Math.min(1,street.shake+.18);if(!(street.oops>U.t.value)){street.oops=U.t.value+4;if(++street.rude>2){street.rude=0;heat(1)}}continue}
      const a=still?0:clamp(.55*heavy(h),.3,.85);if(!still&&!shift(f,x*over*a,z*over*a)){h.x-=x*over;h.z-=z*over}else{h.x-=x*over*(1-a);h.z-=z*over*(1-a)}
      if(mine){if(vn>1){h.go*=Math.exp(-(still?14:5)*dt);if(!still){if(!(f.trip>0)&&vn>2.6){sfx('thud',2);f.phone=false}f.trip=.7;f.h=turn(f.h,Math.atan2(-x,-z),Math.min(1,dt*5))}}}}}
  /* cars against people. The car you drive has its own rules in mow(), but slow pushing is the same for all */
  const mineCar=hero?.car,C=[];for(const v of life.extraCars)C.push([v,v.vx||0,v.vz||0,v==mineCar]);for(const k of life.cars)if(k.r)C.push([k,Math.sin(k.h)*k.v,Math.cos(k.h)*k.v,false]);
  for(const v of life.lot)if(Math.abs(v.x-cx)<150&&Math.abs(v.z-cz)<150)C.push([v,0,0,false]);
  const P=[...L,...H.filter(h=>h!=hero)];
  for(const[v,vx,vz,my]of C){if(v.gone||Math.abs(v.x-cx)>150||Math.abs(v.z-cz)>150)continue;const k=KINDS[v.kind],s=Math.sin(v.h),c=Math.cos(v.h),sp=Math.hypot(vx,vz),l=k.L/2-.08,w=k.W/2-.06,top=Math.max(l,w)+BODY;
    for(const f of P){const X=f.x-v.x,Z=f.z-v.z;if(Math.abs(X)>top||Math.abs(Z)>top||f.down>0)continue;const F=X*s+Z*c,S=X*c-Z*s,qf=clamp(F,-l,l),qs=clamp(S,-w,w);let a=F-qf,b=S-qs,d=Math.hypot(a,b),o;if(d>=BODY)continue;
      if(d>1e-4){a/=d;b/=d;o=BODY-d}else{const ef=l-Math.abs(F),es=w-Math.abs(S);if(es<ef){a=0;b=S<0?-1:1;o=es+BODY}else{a=F<0?-1:1;b=0;o=ef+BODY}}
      const nx=a*s+b*c,nz=a*c-b*s,vn=vx*nx+vz*nz;
      if(vn>3.2&&sp>3.2){flatten(f,vx*.55+nx*1.2,vz*.55+nz*1.2);if(Math.hypot(f.x-cx,f.z-cz)<60)sfx('thud');if(v.vx!==undefined){v.vx*=.93;v.vz*=.93}else v.v*=.5;if(my&&!f.hero&&!(street.oops>U.t.value)){street.oops=U.t.value+3;heat(1)}continue}
      const m=Math.min(o,Math.max(5*dt,vn*dt*1.3));if(f.act=='sit'){f.act='stand';f.y=ground(f.x,f.z)}let free=shift(f,nx*m,nz*m);
      /* pinned against a wall: slide out along the car, whichever end is open */
      if(!free){const e=f.slip||(f.slip=F>=0?1:-1),q=3*dt;free=shift(f,s*e*q,c*e*q);if(!free){f.slip=-e;free=shift(f,-s*e*q,-c*e*q)}if(!free&&d<.02)free=shift(f,-nx*q,-nz*q)}else f.slip=0;
      if(!free&&vn>.3){if(v.vx!==undefined){v.vx*=.8;v.vz*=.8}else v.v=0}if(vn>.4&&!f.hero){f.trip=.8;f.phone=false;f.h=turn(f.h,Math.atan2(nx,nz),Math.min(1,dt*6))}}}}
