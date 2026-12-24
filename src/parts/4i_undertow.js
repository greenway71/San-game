/* ===== 4i. ACT TWO: UNDERTOW =====
   Three chapters at sea, on the yacht and in the air. The courier never speaks and never takes off his helmet, until the end of chapter 8. Same rules as 4h_jobs: every step has begin and tick, and a step can be started again.
   craft: what you may board during that step. air: police helicopter and boats may come. quiet: shooting brings no police.
   The men in boats and on the roof are borrowed from the street corner crew and go back there afterwards. */
const HOTTUB=()=>life.craft.find(v=>v.kind==BOAT),BIRD=()=>life.craft.find(v=>v.kind==HELI),BOSS=()=>life.gang.L.find(f=>f.crew=='boss'),YCREW=()=>W.gangs.find(c=>c.id=='yacht'),foes=()=>(life?.gang?.L||[]).filter(f=>f.crew=='job'),alive=()=>foes().filter(f=>f.hp>0);
/* the beach where the speedboat waits: every trip ends there */
const landing=()=>{const a=HOTTUB().at,x=a.x-10;return{x,z:a.z,px:x,pz:a.z,h:Math.PI}};
/* a flat roof with room for the helicopter, and places to stand on it */
function towerFor(h){if(W.tower)return W.tower;let best=null;const free=(b,x,z,r,n)=>{for(let i=0;i<n;i++)if(Math.abs(W.hitB0(x+Math.sin(i/n*TAU)*r,z+Math.cos(i/n*TAU)*r)-b.h)>.1)return false;return true};
  for(const b of W.list){const w=b.bb[1]-b.bb[0],l=b.bb[3]-b.bb[2],d=Math.hypot((b.bb[0]+b.bb[1])/2-h.x,(b.bb[2]+b.bb[3])/2-h.z);if(b.h<15||b.h>108||w<13||l<13||d<120||d>1200)continue;let at=null,area=0;
    for(let x=b.bb[0]+4;x<b.bb[1]-4;x+=2)for(let z=b.bb[2]+4;z<b.bb[3]-4;z+=2){if(Math.abs(W.hitB0(x,z)-b.h)>.1)continue;area+=4;if(flatRoof(x,z)!=b)continue;let r=1;while(r<9&&free(b,x,z,r+1,14))r++;if(r>=5&&(!at||r>at.r))at={x,z,r}}
    if(!at||area<150)continue;const q=at.r*12+Math.min(area,700)/7+Math.min(b.h,75)-d*.03;if(!best||q>best.q)best={q,b,y:b.h,x:at.x,z:at.z}}
  if(!best)return null;const{b}=best,P=[];for(let x=b.bb[0]+1;x<b.bb[1];x+=1.5)for(let z=b.bb[2]+1;z<b.bb[3];z+=1.5){const d=Math.hypot(x-best.x,z-best.z);if(d>6.8&&d<24&&Math.abs(W.hitB0(x,z)-b.h)<.1&&free(b,x,z,1.1,8)&&clear3(x,b.h+1.4,z,best.x,b.h+1.4,best.z))P.push({x,z,d})}
  if(!P.length)return null;P.sort((p,q)=>q.d-p.d);best.kai=P[0];best.posts=[];for(let n=0;n<7;n++){let t=null,m=-1;for(const p of P){const e=Math.min(far2(p,best.kai)*1.1,...best.posts.map(q=>far2(p,q)));if(e>m){m=e;t=p}}if(!t||m<1.4)break;best.posts.push(t)}
  best.h=Math.atan2(best.x-best.kai.x,best.z-best.kai.z);return W.tower=best}
const onRoof=(f,x,z,y,h)=>Object.assign(f,{x,z,y,gy:y,top:y,h,hide:false,act:'stand',go:0,down:0,air:0,vy:0,fly:false,car:null});
/* the player in the seat of a helicopter or boat, wherever the step needs it */
function intoCraft(v,x,z,h,y=0){const p=JP(),o=p.car;if(o&&o!=v){o.driver=null;if(!o.craft)park(o,p.home)}craftHome(v);Object.assign(v,{x,z,h,y,driver:'me',idleT:0});if(v.kind==HELI){v.rp=1;v.f0=0}Object.assign(p,{car:v,top:null,fly:false,air:0,vy:0,go:0,down:0,act:'stand',gun:0,aimK:0,hide:v.kind==HELI,x,z,h,y});focus(true)}
/* on foot on the swimming deck at the back of the yacht */
function atStern(){const p=JP(),o=p.car;if(o){o.driver=null;p.car=null;if(!o.craft)park(o,p.home)}const y=W.yacht,[x,z]=spotOn(y,1.2,-22.7);Object.assign(p,{x,z,h:y.h,top:null,fly:false,air:0,vy:0,go:0,act:'stand',hide:false});p.y=p.gy=ground(x,z);focus(true)}
function boatNear(){const b=HOTTUB(),y=W.yacht;if(b==JP().car)return b;if(b.hp<30||b.burnt||far2(b,y)>42){craftHome(b);[b.x,b.z]=spotOn(y,-1,-27.6);b.h=y.h+Math.PI/2}return b}

/* nobody starts a fight in a mission with empty pockets, or gets stuck without bullets */
function gear(){if(!GUN.own.includes(1))GUN.own.push(1);GUN.res[1]=Math.max(GUN.res[1]||0,60);GUN.kits=Math.max(GUN.kits||0,1);const p=JP();if(!(p.sel>0)&&canGun())pickGun(1);fightHud()}
function bullets(){if(GUN.own.every(i=>!((GUN.mag[i]||0)+(GUN.res[i]||0)))){GUN.res[1]=24;toast('24 bullets','The last ones from your pocket')}}

/* ---- their boats ---- */
function borrow(n){const L=life.gang.L.filter(f=>(f.crew=='den'||f.crew=='job')&&!f.tub&&!f.busy).slice(0,n);for(const f of L)Object.assign(f,{crew:'job',busy:true,hp:100,down:0,act:'stand',go:0,mix:0,gun:0,aimK:0,duck:0,lowK:0,cov:null,ride:null,posed:false,hide:false,mad:true,see:false,seeT:Math.random()*.3,cool:1.2+Math.random(),flinch:0,loot:false,felt:0,kick:0,near:false});return L}
function foesOff(){{const D=life?.guests?.[3];if(D)Object.assign(D,{hide:true,x:9e5,z:9e5,tub:null,lid:null,act:'stand'})}const c=W.gangs?.find(c=>c.id=='den'),L=foes();if(life?.air?.F)for(const v of life.air.F)Object.assign(v,{gone:true,x:9e5,z:9e5,men:[],driver:null});for(const f of L)Object.assign(f,{crew:'den',busy:false,tub:null,hide:true,x:9e5,z:9e5});if(L.length&&c)crewReset(c);const b=life?.gang&&BOSS();if(b)Object.assign(b,{hide:true,x:9e5,z:9e5});if(bagM)bagM.visible=false}
function foeBoat(i,x,z,h,crew){const v=life.air.F[i];for(const f of v.men||[])f.tub=null,f.busy=false,f.hide=true;Object.assign(v,{gone:false,x,z,y:0,h,vx:0,vz:0,v:0,w:0,rx:0,rz:0,hp:100,burnt:false,driver:'foe',told:1,lamps:1,color:new T.Color(v.col),men:crew||borrow(2)});v.men.forEach((f,k)=>{f.tub=v;f.seat=k;f.act=k?'stand':'sit'});seatMen(v);return v}
function seatMen(v){for(const f of v.men){if(f.tub!=v)continue;const[x,z]=f.seat?spotOn(v,-.42,-1.75):spotOn(v,.45,-.30);f.x=x;f.z=z;f.y=f.gy=v.y+(f.seat?BOATFLOOR:BOATSEAT);if(!f.seat||!f.gun)f.h=v.h}}
/* steer for a point, round land and the yacht. No speed wanted means stop */
function foeSail(v,tx,tz,want,dt){if(v.gone)return;const men=v.men.filter(f=>f.tub==v),p=JP(),c=p.car,X=bike.x,Z=bike.z,d=Math.hypot(v.x-X,v.z-Z);
  for(const f of men)if(f.down>0||f.hp<=0){f.tub=null;Object.assign(f,{hp:0,hide:true,x:9e5,z:9e5,down:0});for(let i=0;i<9;i++)puff(0,v.x+rn(1),.3,v.z+rn(1),rn(1.4),2+Math.random()*2,rn(1.4),.8,.25,1.4,SPRAY,.4,-6,.9)}
  if(v.burnt){v.y-=dt*.35;if(v.y<-2.4)v.gone=true;for(const f of men){f.tub=null;Object.assign(f,{hp:0,hide:true,x:9e5,z:9e5})}return}
  const go=men.length&&want>0&&v.hp>0,e=Math.hypot(tx-v.x,tz-v.z),a0=Math.atan2(tx-v.x,tz-v.z);let I={t:0,b:want>0?0:.5,s:0};
  if(go){let a=a0,bq=-1;for(const o of TRY){const q=Math.min(wetWay(v.x,v.z,a0+o,32),Math.max(e,8)+2);if(q>bq+3){bq=q;a=a0+o}if(q>=Math.min(32,e))break}const err=wrapA(a-v.h),sp=spd2(v);I={t:sp<want?(Math.abs(err)<1.4?1.25:.45):0,b:sp>want+2.5?1:0,s:clamp(err*2.2,-1,1)}}
  if(v.hp<45&&Math.random()<dt*14)puff(0,v.x,v.y+1,v.z,rn(.4),1.3,rn(.4),1.8,.3,2,v.hp<20?SOOT:GREY,.4,.4,.8);
  craftHurt(v,boatRide(v,I,dt)*.3,false);seatMen(v);
  for(const f of men){if(!f.seat||!f.tub)continue;if((f.seeT-=dt)<0){f.seeT=.35;f.see=d<100&&visible(f.x,f.z,X,Z)}f.kick=Math.max(0,(f.kick||0)-dt*8);f.gun=d<80&&!story.freeze?f.arm:0;f.h=turn(f.h,f.gun?Math.atan2(X-f.x,Z-f.z):v.h,Math.min(1,dt*8));f.aimK=lerp(f.aimK||0,f.gun?1:0,Math.min(1,dt*7));f.aimP=clamp(((c?c.y+.9:p.y+1.15)-f.y-1.42)/Math.max(d,1),-.6,.6);if(f.gun&&f.see&&f.aimK>.9&&(f.cool-=dt)<0)gangShot(f)}}
/* the courier: Kai's brother under a black helmet. Nobody can shoot him */
const DAN=()=>life.guests[3],LID='#6a717d',courierMan=()=>Object.assign(DAN(),{hide:false,lid:LID,hp:100,down:0,go:0,mix:0,posed:false});
function makeDanny(i,pm){const who=PB.bodies.findIndex(b=>b.n=='kai'),f={i,guest:true,x:9e5,y:0,z:9e5,h:0,kind:1,v:1,act:'stand',hide:true,go:0,mix:0,ph:0,it:.3,idle:5,clip:4,look:0,who,sz:1.03,hp:100,down:0,phone:false,boardOn:false},c=new T.Color,o=i*ROW*4+RB*4,put=(q,col)=>{c.set(col);pm.data[q]=c.r;pm.data[q+1]=c.g;pm.data[q+2]=c.b};put(o,'#2a2d34');pm.data[o+3]=who+.25;/* the quarter means: hair bleached by the sun */put(o+4,'#2b3038');return f}
/* a loop along the open beach: out on the near side, back further out. It never goes round a headland */
function laps(b){const up=b.z<0?1:-1,lane=(z,k,out)=>[W.shoreAt(z)+out+45*Math.sin(k*1.1),z],run=d=>{const Z=[];for(let z=b.z+d*95,q=W.shoreAt(b.z+d*20);Math.abs(z)<W.hz-150;z+=d*85){const n=W.shoreAt(z);if(Math.abs(n-q)>75)break;q=n;Z.push(z)}return Z},U=run(up),D=run(-up),P=[];let k=0;
  for(const z of U)P.push(lane(z,k++,125));for(const z of[...U].reverse())P.push(lane(z,k++,300));for(const z of D)P.push(lane(z,k++,300));for(const z of[...D].reverse())P.push(lane(z,k++,125));return{up,path:P.filter(q=>q[0]<W.hx+490&&openSea(q[0],q[1],8))}}
/* the courier's boat pulled up on the sand, and he stands next to it and looks at the sea */
function ashore(c){const F=c.F,v=foeBoat(0,F.x+10,F.z+17,HOTTUB().at.h,[]),D=courierMan();v.driver=null;v.lamps=0;setAt(D,F.x+5.5,F.z+9,F.x+60,F.z+12);D.tub=null;D.gy=D.y;D.top=null;return D}
/* the bag that floats where the courier stopped */
let bagM=null;
function bagAt(x,z,dry){if(!bagM||bagM.parent!=W.group){const M=new M3;put3(M,brick(0,.16,0,.86,.36,.44),'#ff6a1f',7,.6);put3(M,brick(0,.20,0,.90,.10,.48),'#1c1e22',7,.6);for(const s of[-1,1])put3(M,pipe([[s*.18,.34,-.12],[s*.18,.47,-.06],[s*.18,.47,.06],[s*.18,.34,.12]],.02,8),'#1c1e22',7,.6);bagM=craftMesh(M.geo(),craftParts().plain)}bagM.visible=true;const t=U.t.value;M4.makeRotationFromEuler(VE.set(Math.sin(t*1.7)*.12,t*.15,Math.cos(t*1.3)*.12));if(dry!==undefined)M4.makeRotationY(.6);M4.setPosition(x,dry??seaUp(x,z,t)+.02,z);bagM.setMatrixAt(0,M4);bagM.instanceMatrix.needsUpdate=true}

/* ---- the roof crew: they stand, shift about and shoot. Nobody walks off the edge ---- */
function roofMen(T0,dt,fight){const p=JP(),v=p.car,X=bike.x,Z=bike.z,py=v?v.y:p.y;for(const f of foes()){if(f.tub)continue;f.kick=Math.max(0,(f.kick||0)-dt*8);f.y=f.gy=T0.y;if(f.hp<=0){f.go=0;if(f.loot&&!v&&Math.abs(py-T0.y)<1.5&&Math.hypot(f.x-X,f.z-Z)<1.5){f.loot=false;const g=f.arm,n=g==2?20:12;if(GUN.own.includes(g)){GUN.res[g]=Math.min(GUNS[g].mag*12,GUN.res[g]+n);toast('Bullets',`${n} more for the ${GUNS[g].name}`)}else if(GUN.kits<3){GUN.kits++;fightHud();toast('First aid kit','Picked up')}clicks([[0,1500,.3]])}continue}
    const d=Math.hypot(f.x-X,f.z-Z);if(!fight||py<T0.y-3){f.aimK=lerp(f.aimK||0,0,Math.min(1,dt*6));if(f.aimK<.05)f.gun=0;f.go=0;f.h=turn(f.h,Math.atan2(T0.x-f.x,T0.z-f.z),Math.min(1,dt*4));continue}
    if((f.seeT-=dt)<0){f.seeT=.3;f.see=d<70&&clear3(f.x,f.y+1.4,f.z,X,py+1.25,Z)}f.mad=true;f.gun=f.arm;f.aimP=clamp((py+1.15-f.y-1.42)/Math.max(d,1),-.9,.9);
    if((f.shift=(f.shift??2+Math.random()*4)-dt)<0){const free=T0.posts.filter(q=>!foes().some(o=>o!=f&&o.hp>0&&Math.hypot((o.to||o).x-q.x,(o.to||o).z-q.z)<1.6)&&Math.hypot(q.x-X,q.z-Z)>3),q=free[Math.random()*free.length|0];f.shift=4+Math.random()*4;f.to=null;if(q){let ok=true;const n=Math.ceil(far2(q,f));for(let i=1;i<n;i++)if(Math.abs(W.hitB0(lerp(f.x,q.x,i/n),lerp(f.z,q.z,i/n))-T0.y)>.1)ok=false;const l=near2D({x:T0.x,z:T0.z,h:0,R:99},(f.x+q.x)/2,(f.z+q.z)/2);if(ok&&Math.hypot(l[0],l[1])>3.4)f.to=q}}
    if(f.to&&!(f.flinch>U.t.value)){const e=far2(f.to,f),a=Math.atan2(f.to.x-f.x,f.to.z-f.z);f.go=lerp(f.go,3.2,Math.min(1,dt*7));f.clip=4;f.h=turn(f.h,a,Math.min(1,dt*9));f.aimK=lerp(f.aimK||0,0,Math.min(1,dt*8));f.x+=Math.sin(a)*Math.min(e,f.go*dt);f.z+=Math.cos(a)*Math.min(e,f.go*dt);if(e<.15)f.to=null;continue}
    f.go=lerp(f.go,0,Math.min(1,dt*9));if(f.go<.05)f.go=0;f.clip=1;f.h=turn(f.h,Math.atan2(X-f.x,Z-f.z),Math.min(1,dt*9));f.aimK=lerp(f.aimK||0,f.see?1:.4,Math.min(1,dt*7));if(f.see&&f.aimK>.9&&!(f.flinch>U.t.value)&&(f.cool-=dt)<0)gangShot(f)}}
function roofFill(c,n){foesOff();const L=borrow(n);L.forEach((f,k)=>{const q=c.T.posts[k%c.T.posts.length];Object.assign(f,{tub:null,to:null,shift:3+k*1.3});onRoof(f,q.x,q.z,c.T.y,Math.atan2(c.T.x-q.x,c.T.z-q.z))});onRoof(HH(0),c.T.kai.x,c.T.kai.z,c.T.y,c.T.h)}

/* ---- the steps ---- */
Object.assign(STEP,{
  /* walk or drive to a boat or helicopter and get in */
  board:(kind,v0,text,o={})=>({type:'board',craft:[kind],air:o.air,quiet:o.quiet,begin(s){const v=s.v=v0(s.job.c);if(!o.keep&&JP().car!=v)craftHome(v);o.begin?.(s);J.obj(text,v,3);if(o.y)J.goal.y=o.y(s.job.c);J.arrow=true;speak(o.say)},
    tick(s,dt){const v=s.v,p=JP();J.goal.x=v.x;J.goal.z=v.z;o.each?.(s,dt);if(v.hp<=0&&p.car!=v){o.again?o.again(s):craftHome(v)}if(p.car==v){J.arrow=false;o.done?.(s);return true}}}),
  /* run down the courier's boat */
  courier:(o={})=>({type:'courier',film:o.film,quiet:true,craft:['boat'],begin(s){foesOff();const b=HOTTUB(),a=b.at,m=J.mark;if(s.retry)intoCraft(b,a.x+16,a.z,Math.PI/2);else b.hp=100;const{up,path}=laps(b);s.t=0;s.path=path;s.k=0;
      const q=s.path[0];s.v=foeBoat(0,q?lerp(b.x,q[0],.75):b.x+80,q?lerp(b.z,q[1],.35):b.z,up>0?0:Math.PI,[courierMan(),...borrow(1)]);s.lost=0;s.gap=0;s.wait=2.2;J.obj('Ram the black boat or shoot at it',s.v,8);J.arrow=true;speak(o.say);
      J.bump=(u,hit)=>{if(u!=s.v||s.gap>0)return;s.gap=.5;u.hp-=9+Math.min(14,(hit-3)*2.4);street.shake=Math.min(1,street.shake+.3);}},
    tick(s,dt){const v=s.v,d=far2(v,bike),q=s.path[s.k%s.path.length]||[v.x,v.z];s.gap-=dt;s.t+=dt;chatter(s,o.talk);
      /* half way he makes his own man put the gun away */
      if(!s.told&&v.hp<55&&!story.lines.length){s.told=1;speak(o.half)}if(s.told)for(const f of v.men)f.cool=9;if((s.wait-=dt)>0){foeSail(v,q[0],q[1],0,dt);return}if(Math.hypot(q[0]-v.x,q[1]-v.z)<22)s.k++;
      if(v.hp<=12){const D=DAN();for(let i=0;i<16;i++)puff(0,D.x+rn(1),.3,D.z+rn(1),rn(1.6),2.5+Math.random()*2.5,rn(1.6),.9,.3,1.5,SPRAY,.4,-6,.9);v.men=v.men.filter(f=>f!=D);Object.assign(D,{tub:null,hide:true,x:9e5,z:9e5});J.bump=null;J.arrow=false;J.meter=null;{const a=Math.atan2(v.x-bike.x,v.z-bike.z);let b=null;for(const o of TRY){const x=v.x+Math.sin(a+o)*17,z=v.z+Math.cos(a+o)*17;if(openSea(x,z,6)&&!(yachtTop(x,z)>0)){b={x,z};break}}s.job.c.bag=b||{x:v.x,z:v.z}}s.job.c.dead=v;sfx('crash',9);return true}
      foeSail(v,q[0],q[1],(d<16?19-Math.min(6,s.t*.07):d<45?16-Math.min(4,s.t*.04):d>150?8:12.5)*(.62+.38*clamp(v.hp/100,0,1)),dt);v.boost=1.2;if(v.hp<55&&Math.random()<dt*(v.hp<34?26:12))puff(0,v.x-Math.sin(v.h)*2.6+rn(.3),.9,v.z-Math.cos(v.h)*2.6+rn(.3),rn(.5),1.6+Math.random(),rn(.5),1.5,.4,1.6,[.16,.16,.17],.5,.5,.6);J.goal.x=v.x;J.goal.z=v.z;$('#obj').textContent=craftOf(JP().car)=='boat'?'Ram the black boat or shoot at it':'Get back in the speedboat';J.meter={f:1-Math.max(0,v.hp-12)/88,text:'Damage to the black boat'};s.lost=d>330?s.lost+dt:0;if(s.lost>10){J.fail('The courier got away');return}}}),
  /* pick up what floats */
  fish:(o={})=>({type:'fish',quiet:true,craft:['boat'],begin(s){const b=s.job.c.bag;if(s.retry)intoCraft(HOTTUB(),b.x-20,b.z,Math.PI/2);J.obj('Pick up the orange bag',b,4);speak(o.say)},tick(s,dt){const b=s.job.c.bag,v=s.job.c.dead;if(v&&!v.gone)foeSail(v,v.x,v.z,0,dt);bagAt(b.x,b.z);$('#obj').textContent=craftOf(JP().car)=='boat'?'Pick up the orange bag':'Get back in the speedboat';if(far2(b,bike)<5.4){bagM.visible=false;sfx('cash');return true}}}),
  /* back to the sand with somebody behind you */
  home:(text,o={})=>({type:'home',quiet:!o.stars,air:!!o.stars,craft:['boat'],begin(s){s.t=0;const c=s.job.c,b=HOTTUB();if(s.retry){const m=o.from(c);intoCraft(b,m.x,m.z,Math.atan2(c.F.x-m.x,c.F.z-m.z))}else b.hp=Math.max(b.hp,75);s.L=[];if(!o.stars){foesOff();for(let i=0;i<(PHONE?1:2);i++){let at=null;for(let k=0;k<24&&!at;k++){const a=(i?-1:1)*(.5+k*.13)+Math.PI/2,x=bike.x+Math.sin(a)*115,z=bike.z+Math.cos(a)*115;if(openSea(x,z,7)&&wetWay(x,z,a+Math.PI,90)>88)at=[x,z,a+Math.PI]}if(at)s.L.push(foeBoat(i,...at))}}
      else{Object.assign(street,{stars:o.stars,hid:0,met:false,next:1});Object.assign(life.air,{wait:3,sea:.5})}J.obj(text,c.F,5);speak(o.say)},
    tick(s,dt){s.t+=dt;chatter(s,o.talk);const p=JP(),c=p.car,F=s.job.c.F,d=far2(F,bike);if(o.stars){street.stars=Math.max(o.stars,street.stars);street.hid=0}
      s.L.forEach((v,i)=>{const sd=i?-1:1,e=far2(v,bike),q=e>45?1.2:.5,off=e<60?4.6:0,h=c?.h??0,ps=c?spd2(c):0,near=d<48;foeSail(v,near?v.x+60:bike.x+(c?.vx||0)*q+Math.cos(h)*off*sd,near?v.z+sd*40:bike.z+(c?.vz||0)*q-Math.sin(h)*off*sd,near?7:Math.max(ps+clamp((e-6)*.6,-3,11),e>14?8:0),dt);v.boost=e>90?1.4:e>35?1.2:1.05});
      $('#obj').textContent=c?d<60?'Stop at the sand and get out':text:d<30?text:'Get back in the speedboat';if(!c&&d<34&&deckAt(p.x,p.z)===null)return true}}),
  /* out to the yacht, and on board */
  sail:(o={})=>({type:'sail',quiet:true,craft:['boat'],begin(s){if(s.retry){const a=HOTTUB().at;intoCraft(HOTTUB(),a.x+16,a.z,Math.PI/2)}crewReset(YCREW());const[x,z]=spotOn(W.yacht,0,-27);J.obj('Take the boat to the back of the yacht',{x,z},6);speak(o.say)},
    tick(s){const p=JP();$('#obj').textContent=p.car?far2(J.goal,bike)<16?'Stop here and climb on board':'Take the boat to the back of the yacht':'Get back in the speedboat';if(!p.car&&deckAt(p.x,p.z)!==null&&near2D(W.yacht,p.x,p.z))return true}}),
  /* on board without being seen. Seen or not, the story goes on; unseen there are fewer guards to fight */
  creep:(o={})=>({type:'creep',quiet:true,craft:['boat'],begin(s){const c=YCREW();if(s.retry){boatNear();atStern()}crewReset(c);c.sly=true;const P=[[2.0,-12.4,1.57],[-3.2,-16.6,-1.57],[.3,-3.0,0],[-3.75,-2,-1.5],[.3,1.6,.3]];crewL('yacht').forEach((f,k)=>{f.post=P[k%P.length];toPost(c,f)});gear();s.hot=0;s.t=0;s.job.c.have=false;J.obj('Take the case from the cabin',{x:c.x,z:c.z},1.7);J.goal.y=DECKY;toast('Nobody knows you are here',kb('Press C to stay low. The guards look left and right','Tap Cover to stay low. The guards look left and right'));speak(o.say)},
    tick(s,dt){const c=YCREW(),p=JP(),L=crewL('yacht').filter(upright),now=U.t.value;s.t+=dt;J.goal.x=c.x;J.goal.z=c.z;const on=!p.car&&!!near2D(W.yacht,p.x,p.z);let seen=false;
      if(on)for(const g of L){const e=far2(g,p),a=Math.abs(wrapA(Math.atan2(p.x-g.x,p.z-g.z)-g.h));if(e<(p.low?4.2:12)&&a<.8&&visible(g.x,g.z,p.x,p.z)||e<1.4)seen=true}
      s.hot=clamp(s.hot+(seen?dt/(p.low?1.7:.9):-dt/2.5),0,1);$('#obj').textContent=on?p.low?'Take the case from the cabin':kb('Press C to stay low','Tap Cover to stay low'):'Get back on the yacht';J.meter=s.hot>.02?{f:s.hot,text:'A guard is looking at you!',bad:true}:null;
      const loud=c.mad>now||street.shotAt>now-.25||crewL('yacht').some(f=>f.hp<100);if(c.taken){s.job.c.have=true;J.meter=null;return true}if(s.hot>=1||loud){c.mad=0;J.meter=null;return true}}}),
  /* everybody on the yacht down */
  raid:(o={})=>({type:'raid',film:o.film,quiet:true,craft:['boat'],begin(s){const c=YCREW();if(s.retry){boatNear();atStern()}crewReset(c);gear();c.told=U.t.value+999;if(s.job.c.have){c.taken=true;for(const f of crewL('yacht').slice(0,PHONE?1:2))Object.assign(f,{hp:0,hide:true});toast('You have the case','Nobody saw you: two guards fewer')}s.n=crewL('yacht').filter(upright).length;J.obj('Take out the guards',null);speak(o.say)},
    tick(s){const c=YCREW(),L=crewL('yacht').filter(upright),p=JP();if(!L.length){J.meter=null;return true}c.mad=U.t.value+9;bullets();J.meter={f:1-L.length/s.n,text:`${L.length} ${L.length==1?'guard':'guards'} left`};$('#obj').textContent=!p.car&&near2D(W.yacht,p.x,p.z)?'Take out the guards':'Get back on the yacht'}}),
  loot:(o={})=>({type:'loot',quiet:true,craft:['boat'],begin(s){const c=YCREW();if(s.retry){boatNear();atStern();for(const f of crewL('yacht'))Object.assign(f,{hp:0,hide:true})}c.taken=!!s.job.c.have;if(c.taken)return;J.obj('Take the case from the low table in the cabin',{x:c.x,z:c.z},1.7);J.goal.y=DECKY;speak(o.say)},tick(s){const c=YCREW();if(!c.taken){J.goal.x=c.x;J.goal.z=c.z}return c.taken}}),
  /* land on the roof */
  roof:(o={})=>({type:'roof',quiet:true,craft:['heli'],begin(s){const c=s.job.c;if(s.retry){const a=homeOf(BIRD());intoCraft(BIRD(),a.x,a.z,a.h,ground(a.x,a.z)+4)}roofFill(c,PHONE?3:5);J.obj('Land on the roof with the yellow light',c.T,7);J.goal.y=c.T.y;speak(o.say)},
    tick(s,dt){const c=s.job.c,v=BIRD(),p=JP();roofMen(c.T,dt,false);$('#obj').textContent=p.car!=v?'Get back in the helicopter':far2(c.T,v)<22?'Come down slowly on the roof':'Land on the roof with the yellow light';if(p.car==v&&Math.abs(v.y-c.T.y)<.4&&far2(c.T,v)<22&&spd2(v)<3&&v.hp>0)return true}}),
  storm:(o={})=>({type:'storm',film:o.film,quiet:true,craft:['heli'],begin(s){const c=s.job.c,v=BIRD(),p=JP();if(s.retry||p.car!=v)intoCraft(v,c.T.x,c.T.z,c.T.h+Math.PI,c.T.y);v.hp=100;v.y=c.T.y;v.vy=v.vx=v.vz=0;heliFly(v,{f:0,s:0,u:0},.01);roofFill(c,PHONE?3:5);v.x=c.T.x;v.z=c.T.z;v.h=c.T.h+Math.PI;v.w=0;getOut();v.driver=null;{const u=Math.cos(v.h),w=-Math.sin(v.h),fine=k=>[0,-2.5,-4,1.5].every(b=>Math.abs(W.hitB0(v.x+u*k+Math.sin(v.h)*b,v.z+w*k+Math.cos(v.h)*b)-c.T.y)<.1),k=[3.4,-3.4,2.9,-2.9,2.4].find(fine)??2.4;onRoof(p,v.x+u*k,v.z+w*k,c.T.y,v.h)}focus(true);gear();s.n=alive().length;J.obj('Take out the guards',null);speak(o.say)},
    tick(s,dt){const c=s.job.c,v=BIRD(),p=JP(),L=alive();roofMen(c.T,dt,true);bullets();if(!L.length){J.meter=null;return true}J.meter={f:1-L.length/s.n,text:`${L.length} ${L.length==1?'guard':'guards'} left`};const up=p.y>c.T.y-1.5;if(!up&&!p.car&&(v.y>c.T.y-3||v.hp<=0)&&p.top==null)craftHome(v);if(!up&&!J.goal)J.obj('',v,4);else if(up&&J.goal)J.goal=street.way=null;$('#obj').textContent=up?'Take out the guards':p.car==v?'Fly back up to the roof':'Get to the helicopter'}}),
  friend:(o={})=>({type:'friend',quiet:true,craft:['heli'],begin(s){const T0=s.job.c.T;if(s.retry){STEP.storm().begin(s);for(const f of foes())Object.assign(f,{hp:0,hide:true})}J.obj('Get Kai',T0.kai,2);J.goal.y=T0.y;speak(o.say)},tick(s,dt){const p=JP(),k=HH(0),v=BIRD();roofMen(s.job.c.T,dt,false);if(p.top==null&&!p.car&&v.y>s.job.c.T.y-3)craftHome(v);$('#obj').textContent=p.y>s.job.c.T.y-1.5?'Get Kai':p.car?'Fly back up to the roof':'Get to the helicopter';if(!p.car&&Math.hypot(p.x-k.x,p.y-k.y,p.z-k.z)<2.2)return true}}),
  /* the police helicopter behind you */
  dodge:(o={})=>({type:'dodge',air:true,craft:['heli'],begin(s){const T0=s.job.c.T;if(s.retry)intoCraft(BIRD(),T0.x,T0.z,T0.h,T0.y+14);else BIRD().hp=Math.max(BIRD().hp,80);HH(0).hide=true;HH(0).x=HH(0).z=9e5;HH(0).top=null;Object.assign(street,{stars:3,hid:0,met:false,next:3});life.air.wait=2.5;s.t=0;J.obj('Lose the police helicopter',null);speak(o.say)},
    tick(s,dt){s.t+=dt;const H=life.air.H;if(!street.met&&s.t<22)street.hid=0;if(s.t>95&&street.stars){street.stars=0;toast('They are low on fuel','The police helicopter turns back')}$('#obj').textContent=JP().car?'Put a tower between you and the police':'Get back in the helicopter';if(!H.gone&&H.hp<=0&&street.stars)street.stars=0;return!street.stars}}),
  /* stay above the courier until he gives up and runs for the beach */
  hunt:(o={})=>({type:'hunt',film:o.film,quiet:true,craft:['heli'],begin(s){const c=s.job.c,T0=c.T,b=HOTTUB(),k=HH(0);foesOff();if(s.retry)intoCraft(BIRD(),T0.x,T0.z,T0.h,T0.y+14);else BIRD().hp=Math.max(BIRD().hp,85);Object.assign(k,{hide:true,x:9e5,z:9e5,top:null});const{up,path}=laps(b),q=path[0]||[b.x+110,b.z];
      Object.assign(s,{t:0,on:0,lost:0,k:1,end:0,path});s.v=foeBoat(0,q[0],q[1],up>0?0:Math.PI,[courierMan()]);if(!PHONE){const g=foeBoat(1,q[0]+22,q[1]-up*16,up>0?0:Math.PI);s.g=g}J.obj('Follow the black boat',s.v,8);J.arrow=true;speak(o.say)},
    tick(s,dt){const v=s.v,p=JP(),h=BIRD(),F=s.job.c.F,inn=p.car==h,d=far2(v,bike),near=inn&&d<95;v.hp=100;if(near)s.on+=dt;s.t+=near?dt:0;chatter(s,o.talk);const q=s.end?[F.x+20,F.z+17]:s.path[s.k%s.path.length]||[v.x,v.z];if(!s.end&&Math.hypot(q[0]-v.x,q[1]-v.z)<24)s.k++;
      foeSail(v,q[0],q[1],s.end?17:d>230?7:12.5,dt);v.boost=1.2;if(s.g){const g=s.g,a=v.h;foeSail(g,v.x+Math.cos(a)*15-Math.sin(a)*9,v.z-Math.sin(a)*15-Math.cos(a)*9,s.end?0:Math.min(18,5+far2(g,v)*.5),dt);g.boost=1.25}
      J.goal.x=v.x;J.goal.z=v.z;$('#obj').textContent=!inn?'Get back in the helicopter':s.end?'He is going for the beach!':near?'Stay above the black boat':'Follow the black boat';J.meter=s.end?null:{f:s.on/o.secs,text:near?'You have him':'Get closer to the black boat',bad:!near&&s.on>0};
      s.lost=s.on>0&&d>300?s.lost+dt:0;if(s.lost>14){J.fail('The courier got away');return}
      if(!s.end&&s.on>=o.secs){s.end=.01;speak(o.last)}if(s.end){s.end+=dt;if(Math.hypot(v.x-F.x-20,v.z-F.z-17)<16||s.end>32){J.arrow=false;J.meter=null;return true}}}}),
  touch:(text,o={})=>({type:'touch',quiet:true,craft:['heli'],begin(s){const c=s.job.c;foesOff();ashore(c);if(s.retry)intoCraft(BIRD(),c.T.x,c.T.z,c.T.h,c.T.y+14);J.obj(text,c.F,7);speak(o.say)},tick(s){const p=JP(),v=BIRD(),F=s.job.c.F,d=far2(F,bike);$('#obj').textContent=p.car||d<30?d<26?'Come down slowly on the sand':text:'Get back in the helicopter';if(d<28&&(!p.car||p.car==v&&v.y<(v.f0??0)+.4&&spd2(v)<3&&!W.wet(v.x,v.z)))return true}})});
/* Kai runs along behind Jess until they are both at the helicopter */
function kaiRuns(s,dt){const k=HH(0),p=JP(),v=s.v,T0=s.job.c.T;roofMen(T0,dt,false);const dx=p.x-k.x,dz=p.z-k.z,d=Math.hypot(dx,dz);k.top=T0.y;if(d>1.9){const st=Math.min(d,5.2*dt),X=k.x+dx/d*st,Z=k.z+dz/d*st;if(Math.abs(W.hitB0(X,Z)-T0.y)<.2){k.x=X;k.z=Z}k.h=turn(k.h,Math.atan2(dx,dz),Math.min(1,dt*9));k.go=4.4;k.clip=4}else k.go=0}

CHAPTERS.push(
  {id:'deep',name:'Deep Water',who:0,pay:5000,hour:6.7,left:'Four',out:true,line:'Catch the courier and take his bag.',make:()=>({F:landing()}),
    steps:[STEP.board('boat',HOTTUB,'Get to the speedboat on the beach',{say:[['Jess','Kai, take your phone. Please.',2],['Kai','Do not call me.',1.4]]}),
      STEP.courier({film:'deep_mid',say:[['Kai','Catch him, hit him, take the bag. Easy.',2.6]],talk:[[13,'Kai','He reads the waves. He is good.',2.4]],half:[['Kai','He stopped his own man from shooting. Why?',2.8]]}),
      STEP.fish({say:[['Kai','He jumped in! Nobody jumps in out here.',2.8]]}),
      STEP.home('Bring the bag to the beach',{from:c=>c.bag,say:[['Jess','Kai, two boats behind you!',2],['Kai','I told you not to call.',1.8]],talk:[[7,'Jess','Be angry on the beach. Turn, now!',2.4]]})]},
  {id:'low',name:'Low Tide',who:2,pay:6000,hour:19.6,left:'Three',out:true,line:'Get on board the yacht and take the case. Try not to be seen.',make:()=>({F:landing()}),
    steps:[STEP.board('boat',HOTTUB,'Get to the speedboat on the beach'),
      STEP.sail({say:[['Marco','Slowly now. Go round to the back of the yacht.',2.8]]}),
      STEP.creep({say:[['Marco','Same boat. Same tired guards.',2.2]]}),
      STEP.raid({film:'low_mid',say:[['Marco','So much for being quiet.',2]]}),
      STEP.loot({say:[['Marco','Quiet at last. Now, the case.',2.2]]}),
      STEP.board('boat',()=>boatNear(),'Get back to the speedboat',{keep:true,again:()=>boatNear(),begin(s){if(s.retry)atStern()},say:[['Marco','Sirens, out here? Time to go.',2.4]]}),
      STEP.home('Get away from the police, back to the beach',{stars:3,from:()=>{const[x,z]=spotOn(W.yacht,-1,-33);return{x,z}},say:[['Jess','Marco, police boats and a helicopter! Do not stop!',3]],talk:[[10,'Jess','I heard a voice. Somebody said your name.',2.6],[13.5,'Marco','It was the wind.',1.6]]})]},
  {id:'high',name:'High Ground',who:1,pay:7000,hour:16.9,left:'Three',out:true,line:'Kai is held on a roof. Fly there and bring him home.',make(h){return{T:towerFor(W.home),F:landing()}},
    steps:[STEP.board('heli',BIRD,'Get to the helicopter',{begin(s){roofFill(s.job.c,PHONE?3:5)},say:[['Marco','The helicopter stands near the park. Hurry, Jess.',2.8]]}),
      STEP.roof({say:[['Jess','Up is Space. Down is... not yet.',2.4]]}),
      STEP.storm({film:'high_mid',say:[['Jess','Kai, get down!',1.6]]}),
      STEP.friend({say:[['Kai','Jess? Over here!',1.8]]}),
      STEP.board('heli',BIRD,'Get back to the helicopter',{keep:true,quiet:true,y:c=>c.T.y,each:kaiRuns,again:()=>{craftHome(BIRD());const c=J.job.c,v=BIRD();Object.assign(v,{x:c.T.x,z:c.T.z,y:c.T.y})},begin(s){if(s.retry){STEP.storm().begin(s);for(const f of foes())Object.assign(f,{hp:0,hide:true})}},say:[['Kai','You came.',1.2],['Jess','Run now, talk later.',1.8]]}),
      STEP.hunt({film:'high_run',secs:44,say:[['Kai','There! Get above him!',1.8]],talk:[[7,'Jess','That night, Kai. I should have told you.',2.6],[11.5,'Kai','You should. But you came for me.',2.6],[20,'Kai','Look at him turn. He rides that boat like a board.',3],[29,'Jess','You sound like you know him.',2.2],[32.5,'Kai','That is not possible.',2]],last:[['Jess','He is going for the beach!',2]]}),
      STEP.touch('Land on the beach, next to the boat',{say:[['Kai','He is just standing there. Put us down.',2.6]]})]});

/* ---- the film scenes ---- */
/* a camera that slides from a to b beside something: metres to the side, metres ahead, height above its floor */
CAM.rail=(at,a,b,look,fov=44)=>()=>{const f=at(),s=Math.sin(f.h),c=Math.cos(f.h),y=f.y||0,P=q=>[f.x+c*q[0]+s*q[1],y+q[2],f.z-s*q[0]+c*q[1]],l=P(look);return k=>{const e=Math.min(1,k),p=P([0,1,2].map(i=>lerp(a[i],b[i],e)));return[...p,...l,fov]}};
const YF=()=>({x:W.yacht.x,z:W.yacht.z,h:W.yacht.h,y:0}),yachtMan=(f,a,b,h)=>{const[x,z]=spotOn(W.yacht,a,b);setAt(f,x,z,x+Math.sin(W.yacht.h+h),z+Math.cos(W.yacht.h+h));f.gy=f.y;f.top=null},crane=(a,b,h)=>()=>yachtMan(BOSS(),a,b,h);
const byBoss=(o={})=>CAM.rail(()=>({...BOSS(),y:BOSS().y}),[o.a??.6,2.45,1.66],[o.a1??.4,2.0,1.64],[0,0,1.58],34);
const roofBoss=c=>{const T0=c.T,k=T0.kai,s=Math.sin(T0.h),q=Math.cos(T0.h);onRoof(HH(0),k.x,k.z,T0.y,T0.h);let x=k.x+q*1.25,z=k.z-s*1.25;if(Math.abs(W.hitB0(x,z)-T0.y)>.1){x=k.x-q*1.25;z=k.z+s*1.25}if(Math.abs(W.hitB0(x,z)-T0.y)>.1){x=k.x+s*1.3;z=k.z+q*1.3}onRoof(BOSS(),x,z,T0.y,T0.h)},RF=c=>()=>({x:c.T.kai.x,z:c.T.kai.z,h:c.T.h,y:c.T.y});

/* a boat with the courier in it, seen from the side */
const boatShot=v=>CAM.rail(v,[5.5,6.5,1.7],[3.2,3.8,1.5],[.3,-.2,1.25],40);
Object.assign(SCENES,{
  deep(){const p=W.spots[0];let C;const all=()=>({...C,h:p.h});return[
    {s:4.5,card:['Deep Water','Chapter 6. Five days left'],begin(){C=circle(p,[0,1,2])},at:()=>C,cam:CAM.drone(()=>C,{r:120,y:60,end:.4,low:.4,look:3})},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(0),{d:1.4}),say:[['Kai','Who was driving, Jess?',1.8]]},
    {s:2.2,at:()=>C,cam:CAM.face(()=>HH(1),{d:1.3}),say:[['Jess','I was.',1.2],['Jess','One car, one night. They told me it was a delivery.',3]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(0),{a:-.4}),say:[['Kai','You had breakfast with us the next day.',2.4]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(1),{d:1.2,a:-.35}),say:[['Jess','I know.',1.2]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(2)),say:[['Marco','Vince told me how the money leaves. By boat, every morning. One courier.',3.8]]},
    {s:2,at:()=>C,cam:CAM.orbit(all,{r:4.2}),say:[['Jess','Then we go together.',1.6],['Kai','No. I go alone.',1.8]]}]},
  deep_mid(){let v;const my=()=>JP().car||HOTTUB();return[
    {s:3.6,card:['The courier','Never late, never speaks'],begin(){foesOff();const b=my();v=foeBoat(0,b.x+95,b.z+18,b.z<0?0:Math.PI,[courierMan(),...borrow(1)])},at:()=>v,cam:boatShot(()=>v)},
    {s:2.2,at:()=>v,cam:CAM.rail(()=>v,[1.1,2.4,2.0],[.8,1.5,1.95],[.45,-.3,1.62],34)},
    {s:2.4,at:my,cam:CAM.rail(my,[3.6,5.2,1.5],[2.8,4.2,1.3],[.3,0,1.1],40),say:[['Kai','Who wears a helmet on a boat?',2]]}]},
  deep_end(c){let C;const all=()=>({...C,h:c.F.h});return[
    {s:3,begin(){foesOff();C=circle(c.F,[0,1,2]);bagAt(C.x,C.z,ground(C.x,C.z))},at:()=>C,cam:CAM.orbit(all,{r:4.6}),say:[['Marco','No money. Keys, a phone and a tide table.',2.8]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(1),{a:-.4}),say:[['Jess','One night has a red circle. The biggest tide in years.',3.2]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(2)),say:[['Marco','That is the night the rent is due.',2.2]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(0),{d:1.5}),say:[['Kai','There is something else in here.',2]]},
    {s:2,at:()=>C,cam:CAM.orbit(all,{r:3.9,a:-2.4}),say:[['Marco','A shark tooth?',1.4]]},
    {s:3,at:()=>C,cam:CAM.face(()=>HH(0),{d:1.05,a:.3}),say:[['Kai','It is my brother\'s. He wore it the day the sea took him.',3.4]]},
    {s:3,begin(){yachtMan(BOSS(),0,-12.6,Math.PI);yachtMan(courierMan(),-1.15,-14.3,.35)},at:()=>W.yacht,cam:CAM.rail(YF,[-9,-33,5],[-4,-25,4],[0,-11,3.2],44)},
    {s:2.4,at:()=>W.yacht,cam:byBoss({a:-.5,a1:-.3}),say:[['Crane','You lost my bag. You never lose anything.',2.8]]},
    {s:3,at:()=>W.yacht,cam:CAM.rail(()=>DAN(),[-.5,1.9,1.66],[-.35,1.35,1.64],[0,0,1.6],34),say:[['Crane','Who was on that boat?',1.8]]}]},
  low(){const p=W.spots[2];let C;return[
    {s:4.5,card:['Low Tide','Chapter 7. Four days left'],begin(){C=circle(p,[2,1,0])},at:()=>C,cam:CAM.drone(()=>C,{r:120,y:60,end:.4,low:.4,look:3})},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(0)),say:[['Kai','The courier had Danny\'s tooth. I want to know why.',2.8]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(1),{a:-.4}),say:[['Jess','The phone only ever called one number. The big yacht.',3]]},
    {s:2.4,at:()=>C,cam:CAM.face(()=>HH(2),{d:1.3}),say:[['Marco','Crane keeps a case on board. I will get it.',2.6]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(0),{a:-.4}),say:[['Kai','How do you know that?',1.6]]},
    {s:2.6,at:()=>C,cam:CAM.face(()=>HH(2),{d:1.1,a:.3}),say:[['Marco','People talk.',1.4]]}]},
  low_mid(){return[
    {s:3.4,begin(){yachtMan(BOSS(),-.2,-.4,Math.PI)},at:()=>W.yacht,cam:CAM.rail(YF,[22,-40,10],[13,-30,7],[0,-8,3],46)},
    {s:2.4,at:()=>W.yacht,cam:byBoss(),say:[['Crane','Marco. Six years, and you still use the back door.',3.2]]},
    {s:2.2,at:()=>me(),cam:CAM.rail(()=>me(),[.5,1.9,1.66],[.35,1.4,1.64],[0,0,1.58],34),say:[['Marco','I never liked the front.',1.8]]},
    {s:2.2,at:()=>W.yacht,cam:byBoss({a:-.5,a1:-.3}),say:[['Crane','Best mechanic I ever had. Do your friends know that?',3]]},
    {s:2.2,at:()=>me(),cam:CAM.rail(()=>me(),[-.4,1.5,1.66],[-.25,1.05,1.64],[0,0,1.6],32)},
    {s:2,at:()=>W.yacht,cam:byBoss(),say:[['Crane','I see. Show him out.',1.8]]}]},
  low_end(c){const T0=towerFor(W.home),L=[];let C;L.push(
    {s:3,begin(){airOff();setHour(5.75);C=circle(c.F,[2,1]);const k=HH(0);k.x=k.z=9e5;k.hide=true},at:()=>C,cam:CAM.orbit(()=>({...C,h:c.F.h}),{r:4.4}),card:['The next morning','Three days left'],say:[['Marco','Plans for a tower. Right on top of the surf club.',2.8]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(1),{a:-.4}),say:[['Jess','And the courier?',1.4]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(2)),say:[['Marco','No name. Only a letter. D.',2.2]]},
    {s:2.4,at:()=>C,cam:CAM.face(()=>HH(2),{a:-.4,d:1.5}),say:[['Marco','Where is Kai?',1.4]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(1),{d:1.4}),say:[['Jess','Somebody sent him a message. It said: come alone, about Danny.',3.6]]});
    if(T0)L.push({s:3.4,begin(){roofBoss({T:T0})},at:()=>T0,cam:CAM.rail(RF({T:T0}),[5.5,9,4.2],[3,6,2.4],[.5,0,1.3],46),say:[['Kai','Where is my brother?',1.8]]},{s:3,at:()=>T0,cam:byBoss(),say:[['Crane','Nobody is lost at sea, Kai. Some people do not want to be found.',4]]});
    L.push({s:2,begin(){C=circle(c.F,[2,1])},at:()=>C,cam:CAM.face(()=>HH(2)),say:[['Marco','Jess. Can you fly a helicopter?',2.2]]},{s:2.4,at:()=>C,cam:CAM.face(()=>HH(1),{a:-.4,d:1.65}),say:[['Jess','I can start one.',1.6]]});return L},
  high(c){const p=W.spots[1];let C;return[
    {s:4.5,card:['High Ground','Chapter 8. Three days left'],begin(){C=circle(p,[1,2]);roofFill(c,PHONE?3:5)},at:()=>C,cam:CAM.drone(()=>C,{r:130,y:70,end:.4,low:.4,look:3})},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(2)),say:[['Marco','He is on a roof. The lift is locked and the stairs are full of guards.',3.6]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(1)),say:[['Jess','Good. I hate stairs.',1.8]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(2),{a:-.4}),say:[['Marco','Crane says he lets Kai go for the case. He is lying. I know him.',3.6]]},
    {s:2.2,at:()=>C,cam:CAM.face(()=>HH(1),{d:1.4}),say:[['Jess','You know him?',1.4]]},
    {s:2.2,at:()=>C,cam:CAM.face(()=>HH(2),{d:1.15,a:.3}),say:[['Marco','I know men like him. Go!',2]]}]},
  high_mid(c){return[
    {s:3.4,begin(){roofBoss(c)},at:()=>c.T,cam:CAM.rail(RF(c),[7,11,5],[3.4,7,2.6],[.5,0,1.3],46),say:[['Crane','She came by helicopter. I like her.',2.6]]},
    {s:2,at:()=>c.T,cam:CAM.rail(RF(c),[-.55,2,1.62],[-.35,1.6,1.6],[0,0,1.5],34),say:[['Kai','Jess, it is a trap!',1.6]]},
    {s:2.2,at:()=>c.T,cam:byBoss(),say:[['Crane','Of course it is a trap. Good evening.',2.6]]}]},
  high_run(){let v;const b=HOTTUB();return[
    {s:3,begin(){foesOff();const q=laps(b).path[0]||[b.x+110,b.z];v=foeBoat(0,q[0],q[1],b.z<0?0:Math.PI,[courierMan()])},at:()=>v,cam:boatShot(()=>v),say:[['Kai','The courier! Crane gave him the rent. All of it.',3]]},
    {s:2,at:()=>v,cam:CAM.rail(()=>v,[1.1,2.4,2.0],[.8,1.5,1.95],[.45,-.3,1.62],34),say:[['Jess','Then we get it back.',1.6]]}]},
  high_end(c){const F=c.F,P={x:F.x+5.5,z:F.z+9};let D;const at=()=>({...P,h:Math.PI/2});return[
    {s:3.4,begin(){airOff();D=ashore(c);const h=BIRD();Object.assign(h,{x:F.x-16,z:F.z-12,vx:0,vy:0,vz:0,v:0,driver:null});h.y=ground(h.x,h.z);setAt(HH(0),P.x-3.4,P.z-.7,P.x,P.z);setAt(HH(1),P.x-3.9,P.z-2.2,P.x,P.z);HH(0).top=HH(1).top=null;HH(2).hide=true},at,cam:CAM.orbit(at,{r:6.5,y:1.7,a:-2.2}),say:[['Kai','It is over. Where is the money?',2.2]]},
    {s:2.6,at,cam:CAM.face(()=>D,{d:1.8})},
    {s:2,at,cam:CAM.face(()=>HH(1)),say:[['Jess','Who are you?',1.4]]},
    {s:2,at,cam:CAM.face(()=>HH(0),{d:1.35}),say:[['Kai','Take it off.',1.4]]},
    {s:2.8,begin(){D.h=Math.atan2(HH(0).x-D.x,HH(0).z-D.z)},at,cam:CAM.face(()=>D,{d:1.2,a:.3})},
    {s:2.6,begin(){D.lid=null;sfx('door')},at,cam:CAM.face(()=>HH(0),{d:1.05,a:-.3}),say:[['Kai','Danny?',1.4]]},
    {s:3,at,cam:CAM.face(()=>D,{d:1.1,a:.3}),say:[['Danny','Hello, little brother.',2]]},
    {s:2.2,at,cam:CAM.face(()=>HH(0),{d:1.05,a:-.3}),say:[['Kai','We buried you.',1.6]]},
    {s:3,at,cam:CAM.face(()=>D,{d:1.05,a:.3}),say:[['Danny','I know. I was watching.',2]]},
    {s:6.5,card:['Undertow','End of act two. Three days left'],at,cam:()=>k=>{const e=k*k*(3-2*k);return[P.x+lerp(-6,-150,e),lerp(2.2,95,e),P.z+lerp(5,130,e),P.x,lerp(1.4,12,e),P.z,46]}}]}});
J.ch=J.next();
