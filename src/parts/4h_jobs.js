/* ===== 4h. STORY CHAPTERS AND SIDE JOBS =====
   A job is a list of steps. Each step has begin(s) and tick(s,dt); tick returns true when the step is finished. Losing restarts only that step.
   Chapter 1 has its own code in 4d_story. */
const J=story,JP=()=>me(),far2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),ordinal=n=>n+['th','st','nd','rd'][n<4?n:0];
/* a parking place that can be driven to from here */
function reachable(from,lo,hi,seed,want){let best=null;for(let k=0;k<8;k++){const p=spotNear(from.x,from.z,lo,hi,seed+k*7,want);if(!p)break;const r=route(from.x,from.z,p.x,p.z);if(!r||r.length<8)continue;p.len=r.length*5;if(p.len<hi*1.35)return p;if(!best||p.len<best.len)best=p}if(best)return best;const p=spotNear(from.x,from.z,lo,hi,seed,want);if(p)p.len=far2(from,p)*1.4;return p}
/* lights along the waterline, never jumping round a headland */
function beachLights(h){let best=[];for(const d of[1,-1]){const L=[];let z=h.z,x=h.x;for(let k=1;k<=12;k++){z+=d*24;const n=W.shoreAt(z)-16;if(Math.abs(n-x)>26||deep(n,z)||W.inside(n,z))break;x=n;if(k%2==0)L.push({x,z})}if(L.length>best.length)best=L}return best}
const secs=(len,sp=10.5,extra=14)=>Math.round(len/sp+extra);
const stopped=()=>{const p=JP();return!p.car||Math.abs(p.car.v)<4};
/* put the player in the seat of their own ride, parked at q */
function seat(q){const p=JP(),v=p.ride;v.gone=false;v.hp=100;v.told=0;if(!life.extraCars.includes(v))life.extraCars.push(v);park(v,q);p.car=v;v.driver='me';v.hero=true;v.boost=CREW[street.i][KINDS[v.kind].moto?'bike':'car'];p.x=v.x;p.z=v.z;p.h=v.h;p.act='stand';p.hide=!KINDS[v.kind].moto;if(!p.hide)sit(p,v);Object.assign(bike,{x:p.x,z:p.z,h:p.h,v:0})}
/* a clock that counts down; true once the time is up */
function countdown(s,dt,why){s.left-=dt;J.meter={f:Math.max(0,s.left/s.sec),text:Math.ceil(Math.max(0,s.left))+' seconds left',bad:s.left<12};if(s.left<11&&Math.ceil(s.left)!=s.beep&&s.left>0){s.beep=Math.ceil(s.left);beep(660)}if(s.left<=0){J.fail(why);return true}return false}
const speak=L=>{for(const l of L||[])J.say(...l)};
/* every chapter has its own time of day */
const setHour=h=>{raining=false;DAY.wet=0;DAY.next=260;DAY.h=h;skyAt(h,0,true);DAY.was=null;skyBake();DAY.near=0;dayKeep();nearAt.x=wideAt.x=undefined};
/* what a passenger says on the way: [second, who, text, how long] */
const chatter=(s,L)=>{while(L?.[s.n|0]&&s.t>L[s.n|0][0]){J.say(...L[s.n|0].slice(1));s.n=(s.n|0)+1}};
/* a shop to break into: a laundromat if there is one, not too close and not too far */
function shopFor(h,lo,hi){let best=null,low=1e9;for(const U of W.shopL.L){if(U.alt||U.shut)continue;const d=Math.hypot(U.dr[0]-h.x,U.dr[1]-h.z),c=(U.hit?.length?300:0)+Math.abs(d-(lo+hi)/2)*.4+(d<lo||d>hi?900:0)+(W.near(U.dr[0],U.dr[1],r=>r.k>=2)?0:500);if(c<low){low=c;best=U}}return best}
/* the secret meeting in chapter 4: Vince and his boss on the footpath */
function meeting(c){const p=c.B,s=Math.sin(p.h),q=Math.cos(p.h),at=a=>[p.px+s*a,p.pz+q*a],V=VIN(),B=BOSS();setAt(V,...at(-.75),...at(1));if(B){setAt(B,...at(.75),...at(-1));B.gy=B.y;B.top=null;B.hp=100}return{V,B,at}}

const STEP={
  /* drive or walk to one place */
  go:(at,text,o={})=>({type:'go',film:o.film,begin(s){s.P=at(s.job.c);if(o.sec){s.sec=s.left=o.sec(s.job.c)}J.obj(text,s.P,o.r||8);speak(o.say)},tick(s,dt){
      if(o.sec&&countdown(s,dt,'Too slow'))return false;if(o.foot&&JP().car){$('#obj').textContent='Get out and walk to the light'}else $('#obj').textContent=text;
      if(far2(s.P,bike)<(o.foot?3.2:(o.r||8)+5)&&stopped()&&!(o.foot&&JP().car)){o.done?.(s.job.c);sfx('door');return true}}}),
  /* several places against the clock */
  drops:(list,name,why,o={})=>({type:'drops',begin(s){s.L=list(s.job.c);s.k=0;let len=0,a=bike;for(const p of s.L){const r=route(a.x,a.z,p.x,p.z);len+=r?r.length*5:far2(a,p)*1.4;a=p}s.sec=s.left=secs(len,o.speed||9.5,12+s.L.length*5);speak(o.say);s.show=()=>J.obj(`${name} ${s.k+1} of ${s.L.length}`,s.L[s.k],6);s.show()},tick(s,dt){
      if(countdown(s,dt,why))return false;if(far2(s.L[s.k],bike)<11&&stopped()){sfx('cash');s.k++;if(s.k>=s.L.length){J.meter=null;return true}speak(o.each?.[s.k-1]);s.show()}}}),
  /* first to the finish */
  race:(n,names,o={})=>({type:'race',film:o.film,quiet:true,begin(s){const c=s.job.c;s.path=c.track;s.gates=[];for(let i=26;i<s.path.length-14;i+=26)s.gates.push(i);s.gates.push(s.path.length-1);s.g=0;s.hold=3.4;s.n=4;J.freeze=1;s.cars=[];if(!JP().car){const q=spotNear(s.path[0][0],s.path[0][1],0,80,3,a=>-Math.hypot(a.x-s.path[0][0],a.z-s.path[0][1])/12);if(q){seat(q);focus(true)}}
      for(let q=0;q<n;q++){const i=2+q*2,a=s.path[i],b=s.path[i+1],h=Math.atan2(b[0]-a[0],b[1]-a[1]),w=q%2?.3:-.25;const v=newCar({kind:o.kinds?.[q]??[0,4,0][q],col:['#6d28d9','#0f766e','#c2410c'][q],keep:true,lock:true,hero:true,x:a[0]+Math.cos(h)*a[2]*w,z:a[1]-Math.sin(h)*a[2]*w,h,boost:1.08});clearLot(v.x,v.z,5);v.path=s.path;v.pi=i;v.w0=w;v.name=names[q];s.cars.push(v);J.extra.push(v)}
      speak(o.say);s.aim=()=>{const p=s.path[s.gates[s.g]];J.obj('Win the race',{x:p[0],z:p[1]},9)};s.aim()},
    tick(s,dt){if(s.hold>0){s.hold-=dt;const k=Math.ceil(s.hold);if(k!=s.n&&k>0&&k<4){s.n=k;toast(String(k),'');beep(520)}if(s.hold<=0){J.freeze=0;toast('Go!','Follow the yellow line');beep(1040)}for(const v of s.cars){drive(v,{on:1,t:0,b:1,s:0},dt)}return}
      const p=s.path[s.gates[s.g]],d=Math.hypot(p[0]-bike.x,p[1]-bike.z),mine=s.gates[s.g]*5-d;if(d<15){s.g++;if(s.g>=s.gates.length){J.meter=null;for(const v of s.cars){v.driver=null;v.lock=false}return true}beep(880);s.aim()}
      let place=1;for(const v of s.cars){v.driver='rival';const his=(v.pi||0)*5;if(his>mine)place++;if(v.pi>=s.path.length-3){J.fail(v.name+' won the race');return}computerDrive(v,s.path,clamp((o.pace||19)-(his-mine)*(his>mine?.085:.05),10,26),dt,v.w0);v.hp=100;if((v.tries||0)>4&&!inView(v.x,v.z,bike.x,bike.z)){const q=s.path[Math.min(s.path.length-4,v.pi+3)];v.x=q[0];v.z=q[1];v.tries=0}}
      J.meter={f:clamp(mine/(s.path.length*5),0,1),text:`${ordinal(place)} of ${s.cars.length+1}`}}}),
  /* follow somebody without being noticed */
  tail:(o={})=>({type:'tail',film:o.film,quiet:true,begin(s){const c=s.job.c,v=s.v=newCar({kind:0,col:'#c9962c',keep:true,lock:true,hero:true});J.extra.push(v);park(v,c.A);v.path=route(v.x,v.z,c.B.x,c.B.z,v.h);v.pi=0;s.hot=0;s.lost=0;s.wait=2.5;s.t=0;J.arrow=true;if(s.retry&&far2(v,bike)<30){const q=spotNear(v.x,v.z,32,100,5),m=JP().car;if(q&&m){park(m,q);m.driver='me';m.hero=true;Object.assign(bike,{x:m.x,z:m.z,h:m.h});JP().x=m.x;JP().z=m.z;focus(true)}}J.obj('Follow Vince, but keep your distance',v,6);speak(o.say)},
    tick(s,dt){const v=s.v,d=far2(v,bike);if((s.wait-=dt)>0)return;v.driver='vince';v.hp=100;s.t+=dt;computerDrive(v,v.path,d>75?6.5:d<24?14:10.5,dt,.3);J.goal.x=v.x;J.goal.z=v.z;const P=v.path;
      if((v.tries||0)>3){const n=P[Math.min(P.length-1,(v.pi||0)+3)];if(!inView(n[0],n[1],bike.x,bike.z)||(v.tries||0)>6){v.x=n[0];v.z=n[1];v.tries=0}}
      s.hot=clamp(s.hot+(d<15&&v.v>3&&s.t>4?dt/3:-dt/6),0,1);s.lost=d>150?s.lost+dt:0;J.meter=s.hot>.02?{f:s.hot,text:'Too close! He is looking in the mirror',bad:true}:{f:clamp((v.pi||0)/P.length,0,1),text:d>95?'You are losing him':'Good distance'};
      if(s.hot>=1){J.fail('Vince saw you');return}if(s.lost>9){J.fail('Vince got away');return}if((v.pi||0)>=P.length-4){v.driver=null;v.vx*=.2;v.vz*=.2;J.arrow=false;J.meter=null;return true}}}),
  /* hit a fleeing car until it stops */
  ram:(o={})=>({type:'ram',film:o.film,quiet:true,begin(s){const c=s.job.c,v=s.v=newCar({kind:1,col:'#17191d',keep:true,lock:true,hero:true});J.extra.push(v);park(v,c.A);v.pi=0;s.dmg=0;s.lost=0;s.wait=2;s.leg=0;s.gap=0;J.arrow=true;J.obj('Ram the black car until it stops',v,8);speak(o.say);J.hit=(t,hit)=>{if(t!=v||s.gap>0)return;s.gap=.45;s.dmg=Math.min(1,s.dmg+clamp(hit*.028,.07,.3));if(s.dmg<1&&!s.told&&s.dmg>.5){s.told=1;J.say('Vince','You are crazy!',1.8)}}},
    tick(s,dt){const v=s.v,d=far2(v,bike);s.gap-=dt;if((s.wait-=dt)>0)return;v.driver='vince';v.hp=100;if(!v.path||v.pi>v.path.length-9){s.leg++;const q=spotNear(v.x,v.z,350,1100,60+s.leg);v.path=q&&route(v.x,v.z,q.x,q.z,v.h);v.pi=0}
      computerDrive(v,v.path,d<16?15:d>120?7:12,dt,.2);J.goal.x=v.x;J.goal.z=v.z;$('#obj').textContent=JP().car?'Ram the black car until it stops':'Get in a car and catch Vince';if((v.tries||0)>4&&d>40){const n=v.path?.[Math.min(v.path.length-1,(v.pi||0)+3)];if(n&&!inView(n[0],n[1],bike.x,bike.z)){v.x=n[0];v.z=n[1];v.tries=0}}
      J.meter={f:s.dmg,text:'Damage to his car'};s.lost=d>260?s.lost+dt:0;if(s.lost>10){J.fail('Vince got away');return}if(s.dmg>=1){v.driver=null;v.w=2;v.vx*=.3;v.vz*=.3;v.hp=0;J.hit=null;J.arrow=false;J.meter=null;s.job.c.wreck=v;sfx('crash',12);return true}}}),
  lose:(n,text='Lose the police',o={})=>({type:'lose',film:o.film,begin(s){street.stars=Math.max(n,street.stars);street.hid=0;street.met=false;street.next=1;J.obj(text,null);s.t=0;speak(o.say)},tick(s,dt){s.t+=dt;chatter(s,o.talk);if(!street.met&&s.t<22)street.hid=0;return!street.stars}})   /* no getting away before they have even seen you */,
  /* walk into a shop and take something from behind the counter */
  shop:(text,what,o={})=>({type:'shop',film:o.film,quiet:true,begin(s){const U=s.job.c.U,P=PLAN[U.t].order,q=shopAtW(U,P.x,P.z);s.in={x:q[0],z:q[1]};s.out={x:U.dr[0],z:U.dr[1]};s.k=0;J.obj(`${text} ${U.name}`,s.out,2);speak(o.say)},
    tick(s,dt){const U=s.job.c.U,p=JP(),on=IN.u==U,g=on?s.in:s.out,d=far2(s.in,p);if(s.was!==on){s.was=on;J.goal.x=g.x;J.goal.z=g.z;J.goal.y=on?FL*U.sy:0;J.goal.r=on?1.5:2;J.goal.r2=on?.7:1;street.gpsT=0}
      const busy=on&&!p.car&&d<1.5;s.k=clamp(s.k+(busy?dt/3.2:-dt/4),0,1);$('#obj').textContent=on?what:p.car&&far2(s.out,p)<22?'Get out and walk in':`${text} ${U.name}`;J.meter=s.k>0?{f:s.k,text:'Searching behind the counter'}:null;
      if(busy&&!s.told&&s.k>.35){s.told=1;for(const f of life.staff.L)if(!f.hide&&f.U==U&&f.act!='sit')f.scared=UT()+12;speak(o.hey)}if(s.k>=1){J.meter=null;sfx('cash');return true}}}),
  /* black cars hunt you: get out of their sight */
  chase:(n,text,o={})=>({type:'chase',film:o.film,quiet:true,begin(s){foesOff();s.t=0;s.far=s.held=0;s.L=[];for(let i=0;i<n;i++){const q=spotNear(bike.x,bike.z,45+i*25,150,5+i*6);if(!q)continue;const v=newCar({kind:i?0:1,col:i?'#2b1440':'#121317',keep:true,lock:true,hero:true});clearLot(q.x,q.z,5);park(v,q);J.extra.push(v);s.L.push(v)}J.obj(text,null);speak(o.say)},
    tick(s,dt){const p=JP(),c=p.car;if(c||s.t<(o.wait||2.5)+.1)s.t+=dt;chatter(s,o.talk);const m=c||p,X=bike.x,Z=bike.z,sp=c?Math.abs(c.v):p.go,wait=o.wait||2.5;let near=1e9;for(const v of s.L){const D=far2(v,bike);near=Math.min(near,D);if(s.t<wait)continue;v.driver='vince';v.hp=100;const los=D<34&&visible(v.x,v.z,X,Z);v.plan=(v.plan||0)-dt;
        if(los){v.path=[[v.x,v.z,4],[lerp(v.x,X,.5),lerp(v.z,Z,.5),4],[X+(m.vx||0)*.4,Z+(m.vz||0)*.4,4]];v.pi=0}else if(v.plan<=0||v.los){v.plan=1.4+Math.random()*.5;v.path=route(v.x,v.z,X+(m.vx||0),Z+(m.vz||0),v.h);v.pi=0}v.los=los;v.prey=c;
        if(D<8&&sp<4){drive(v,{on:1,t:0,b:Math.abs(v.v)>.3?1:0,s:0},dt);move(v,dt,false)}else computerDrive(v,v.path,los?clamp(sp+3.5,8,24):o.pace||21,dt,.12);
        if((v.tries||0)>4&&!inView(v.x,v.z,X,Z)){const q=spotNear(X,Z,70,170,9+(s.t|0));if(q&&!inView(q.x,q.z,X,Z)){park(v,q);v.path=null}v.tries=0}}
      s.far=near>130&&s.t>wait+4&&c?s.far+dt:0;s.held=near<10&&sp<2.5&&s.t>wait?s.held+dt:Math.max(0,s.held-dt*(c?1:.3));$('#obj').textContent=c?text:IN.u?'Get out of the shop':'Get back to your '+KINDS[p.ride.kind].name.toLowerCase();
      J.meter=s.held>1?{f:s.held/(c?5:8),text:'They have you! Move!',bad:true}:{f:clamp(near/130,0,1),text:near>130?'Almost gone':'Get away from the black '+(s.L.length>1?'cars':'car')};
      if(s.held>(c?5:8)){J.fail(o.why||'They caught you');return}if(s.far>3||s.t>85||!s.L.length){for(const v of s.L){v.driver=null;v.lock=v.keep=false}J.meter=null;return true}}}),
  /* sneak up on two people and hear what they say. Guards look around; low down they see you much later */
  listen:(o={})=>({type:'listen',film:o.film,quiet:true,begin(s){const c=s.job.c,p=c.B,M=meeting(c);Object.assign(s,M,{t:0,h:0,n:0,hot:0});const put=(v,a)=>{const q={...p,x:p.x+Math.sin(p.h)*a,z:p.z+Math.cos(p.h)*a};clearLot(q.x,q.z,4);park(v,q);v.driver=null;return v},mk=(kind,col)=>{const v=newCar({kind,col,keep:true,lock:true,hero:true});J.extra.push(v);return v};
      put(J.extra[0]||mk(0,'#c9962c'),-6);put(mk(1,'#17191d'),6);foesOff();Object.assign(s,meeting(c));s.G=borrow(2);s.G.forEach((f,k)=>{const a=k?7.5:-7.5;setAt(f,...M.at(a),...M.at(a*2));f.gy=f.y;f.top=null;f.mad=false;f.base=f.h;f.clip=1});
      J.arrow=true;J.obj('Get close and listen',M.V,3);toast('Stay out of sight',kb('Press C to stay low. The guards look left and right','Tap Cover to stay low. The guards look left and right'));speak(o.say)},
    tick(s,dt){const p=JP(),V=s.V,d=far2(V,p);s.t+=dt;let seen=d<4.4,q=p.car&&d<24;
      const behind=g=>{if(!p.low)return false;let hid=false;const L=Math.hypot(p.x-g.x,p.z-g.z)||1,ux=(p.x-g.x)/L,uz=(p.z-g.z)/L;carsNear(p.x,p.z,9,v=>{const t=(v.x-g.x)*ux+(v.z-g.z)*uz;if(t>1&&t<L-.4&&Math.abs((v.x-g.x)*uz-(v.z-g.z)*ux)<1.5)hid=true});return hid};
      s.G.forEach((g,k)=>{g.h=g.base+Math.sin(s.t*.6+k*2.1)*1.5;g.go=0;const e=far2(g,p),a=Math.abs(wrapA(Math.atan2(p.x-g.x,p.z-g.z)-g.h));if(e<(p.low?6:17)&&a<.85&&visible(g.x,g.z,p.x,p.z)&&!behind(g)||e<1.8)seen=true});
      s.hot=clamp(s.hot+(seen||q?dt/(d<6?.6:p.low?1.8:1.1):-dt/2.5),0,1);const ok=d<13.5&&!p.car&&visible(V.x,V.z,p.x,p.z);if(ok&&s.hot<.6)s.h+=dt;while(o.lines[s.n]&&s.h>o.lines[s.n][0])J.say(...o.lines[s.n++].slice(1));
      $('#obj').textContent=p.car?d<60?'Stop here and get out':'Get closer':ok?p.low?'Stay low and listen':kb('Press C to stay low','Tap Cover to stay low'):'Get close and listen';J.meter=s.hot>.02?{f:s.hot,text:q?'They hear your engine!':'They are looking at you!',bad:true}:{f:s.h/o.secs,text:ok?'Listening':'Too far away to hear them'};
      if(s.hot>=1){J.fail('They saw you');return}if([V,s.B,...s.G].some(f=>f&&(f.hp<100||f.down>0))){J.fail('Now they know you are here');return}if(s.h>=o.secs){J.meter=null;J.arrow=false;return true}}}),
  /* somebody waits at the kerb and gets in */
  pick:(at,text,o={})=>({type:'pick',begin(s){s.P=at(s.job.c);s.f=life.guests[0];const p=s.P;Object.assign(s.f,{x:p.px,z:p.pz,y:ground(p.px,p.pz),h:p.h-Math.PI/2,hide:false,act:'stand',go:0,down:0});J.obj(text,s.P,6);speak(o.say)},tick(s){const c=JP().car,ok=c&&!KINDS[c.kind].moto;$('#obj').textContent=c&&!ok?'You need a car for this one':text;if(ok&&far2(s.P,bike)<11&&Math.abs(c.v)<2.5){s.f.hide=true;s.f.x=s.f.z=9e5;sfx('door');J.riding=1;return true}}}),
  drop:(at,text,o={})=>({type:'drop',begin(s){s.P=at(s.job.c);const r=route(bike.x,bike.z,s.P.x,s.P.z);s.sec=s.left=secs(r?r.length*5:far2(s.P,bike)*1.4,o.speed||9.5,14);J.obj(text,s.P,6);speak(o.say)},tick(s,dt){if(countdown(s,dt,'Your passenger is late'))return false;$('#obj').textContent=JP().car?text:'Get back in a car';if(JP().car&&far2(s.P,bike)<11&&Math.abs(JP().car.v)<2.5){const f=life.guests[0],p=s.P;Object.assign(f,{x:p.px,z:p.pz,h:p.h+Math.PI/2,hide:false});sfx('cash');J.meter=null;J.riding=0;return true}}}),
  /* one special car */
  take:(kind,col,text,o={})=>({type:'take',begin(s){const c=s.job.c,v=s.job.c.v=newCar({kind,col,keep:true,hero:true});J.extra.push(v);park(v,c.A);v.keep=true;J.arrow=true;J.obj(text,v,3);speak(o.say)},tick(s){const v=s.job.c.v;J.goal.x=v.x;J.goal.z=v.z;if(JP().car==v){J.arrow=false;return true}}}),
  bring:(text,o={})=>({type:'bring',begin(s){const c=s.job.c;s.P=c.B;const v=c.v;if(!life.extraCars.includes(v)){v.gone=false;life.extraCars.push(v)}v.hp=100;v.told=0;v.keep=true;if(s.retry&&JP().car!=v){const own=JP().car;if(own){v.x=own.x;v.z=own.z;v.h=own.h;v.vx=v.vz=0;own.driver=null;park(own,JP().home);JP().car=v;v.driver='me';v.hero=true;v.boost=CREW[street.i].car;JP().hide=true}}street.stars=o.stars||0;street.hid=0;street.met=false;J.obj(text,c.B,7);speak(o.say)},tick(s){const v=s.job.c.v,inIt=JP().car==v;J.meter={f:clamp(v.hp/100,0,1),text:'Condition of the car',bad:v.hp<40};if(v.hp<=0){J.fail('You wrecked the car');return}J.goal.x=inIt?s.P.x:v.x;J.goal.z=inIt?s.P.z:v.z;$('#obj').textContent=!inIt?'Get back in the car':street.stars?'Lose the police first':text;if(inIt&&!street.stars&&far2(s.P,bike)<12&&Math.abs(v.v)<3){J.meter=null;return true}}}),
  /* on foot along the sand */
  run:(list,text)=>({type:'run',begin(s){s.L=list(s.job.c);s.k=0;let len=0,a=bike;for(const p of s.L){len+=far2(a,p);a=p}s.sec=s.left=Math.round(len/4.6+8);s.show=()=>J.obj(`${text} ${s.k+1} of ${s.L.length}`,s.L[s.k],2.5);s.show()},tick(s,dt){if(countdown(s,dt,'Too slow'))return false;$('#obj').textContent=JP().car?'No cars! Get out and run':`${text} ${s.k+1} of ${s.L.length}`;if(!JP().car&&far2(s.L[s.k],bike)<3.4){beep(880);s.k++;if(s.k>=s.L.length){J.meter=null;return true}s.show()}}})};

/* a race track: a drive of about so many metres through real streets */
function trackFrom(S,lo,hi,seed){let best=null;for(let k=0;k<9;k++){const e=spotNear(S.x,S.z,lo,hi,seed+k*5);if(!e)continue;const r=route(S.x,S.z,e.x,e.z,S.h);if(!r)continue;if(r.length*5>950&&r.length*5<1900)return r;if(!best||Math.abs(r.length*5-1300)<Math.abs(best.length*5-1300))best=r}return best}
const beachSpot=p=>clamp(1-(W.shoreAt(p.z)-p.x)/260,0,1)*3;

const CHAPTERS=[
  /* Act one, Small Money. hour: time of day. left: days until the rent is due. out: the chapter ends with a scene somewhere else, then everybody is back home */
  {id:'bag',name:'The Bag',who:2,pay:2000,hour:10,left:'Eight',line:'Get the surf club rent back from Vince.'},
  {id:'rico',name:'Bad Company',who:1,pay:3000,hour:15.5,left:'Seven',line:'Beat Rico in a race and make him talk.',
    make(h){const S=reachable(h,220,520,31);return{S,track:trackFrom(S,520,950,33)}},
    steps:[STEP.go(c=>c.S,'Drive to the start line',{}),
      STEP.race(2,['Rico','Dutch'],{pace:18.5,film:'rico_mid'}),
      STEP.lose(2,'Lose the police with Rico in the car',{film:'rico_win',talk:[[1.5,'Rico','Go, go! I have a record!',2.2],[6,'Jess','Where is the forty thousand?',2],[9,'Rico','Vince only carried the bag. Somebody else wanted it.',3],[13.5,'Jess','Who?',1.2],[15.5,'Rico','I drive. I do not ask.',2.2],[20,'Rico','You take corners like somebody I know.',2.6],[24,'Jess','Look at the road, Rico.',2]]})],
    },
  {id:'paper',name:'Paper Trail',who:0,pay:3000,hour:9,left:'Six',out:true,line:'Take the ledger from Vince\'s shop and send out three copies.',
    make(h){const U=shopFor(h,170,480),a={x:U.dr[0],z:U.dr[1]},D1=reachable(a,300,560,43),D2=reachable(D1,220,480,47),D3=reachable(D2,220,480,53);return{U,L:[D1,D2,D3]}},
    steps:[STEP.shop('Go into','Search behind the counter',{say:[['Jess','Nobody knows it belongs to Vince. Walk in like a customer.',3]],hey:[['Kai','Do not mind me. Just looking.',1.8]]}),
      STEP.chase(1,'Get away from Vince\'s men',{wait:4,why:'They took the ledger back',say:[['Kai','Got it. A black ledger.',1.8],['Kai','And a black car. Of course.',2]]}),
      STEP.drops(c=>c.L,'Deliver copy','Vince found out',{speed:10.5,say:[['Kai','Names, dates, bribes. Everybody needs to read this.',3]],each:[[['Kai','One for the newspaper.',2]],[['Kai','One for the lawyer. Last stop, a friend in the police.',2.8]]]}),
      STEP.lose(2,'Lose the police',{say:[['Marco','Kai, not every cop is a friend. Get out of there!',2.8]]})],
    },
  {id:'shadow',name:'Long Shadow',who:2,pay:4000,hour:16.6,left:'Six',out:true,line:'Follow Vince and find out who he works for.',
    make(h){const A=reachable(h,240,560,61),B=reachable(A,520,950,67);return{A,B}},
    steps:[STEP.go(c=>({x:c.A.x-Math.sin(c.A.h)*38,z:c.A.z-Math.cos(c.A.h)*38}),"Drive to Vince's office",{}),
      STEP.tail({film:'shadow_mid',say:[['Marco','There he is. Slow and steady.',2.2]]}),
      STEP.listen({film:'shadow_meet',secs:26,say:[['Marco','Closer. I need to hear this.',2]],lines:[[.6,'Vince','My name is in the newspaper! My name!',2.4],[3.9,'Crane','And mine is not. Good.',2],[7.4,'Vince','Forty thousand dollars. What do you even want it for?',3],[11.4,'Crane','Nothing. I spend that on lunch.',2.4],[15.8,'Crane','But when the rent is late, the beach is mine.',3],[20.5,'Crane','Six more days. Leave town, Vince. Tonight.',3]]}),
      STEP.chase(2,'Get away from the black cars',{film:'shadow_seen',wait:7,pace:19,why:'They caught you',say:[['Marco','Thank you, Jess. Perfect timing.',2.2]],talk:[[14,'Jess','Who is chasing you?',1.6],[16.5,'Marco','Everybody!',1.4]]})],
    },
  {id:'last',name:'Last Ride',who:1,pay:5000,hour:18.4,left:'Five',out:true,line:'Stop Vince before he leaves the Gold Coast.',
    make(h){const A=reachable(h,200,460,71),F=reachable(W.home,60,900,17,beachSpot);return{A,F}},
    steps:[STEP.go(c=>({x:c.A.x-Math.sin(c.A.h)*30,z:c.A.z-Math.cos(c.A.h)*30}),'Find Vince before he leaves',{r:12,sec:c=>secs(c.A.len,10,30)}),
      STEP.ram({film:'last_mid',say:[['Vince','Out of my way!',1.6],['Jess','No chance.',1.4]]}),
      STEP.go(c=>({x:c.wreck.x,z:c.wreck.z}),'Go to the wreck',{r:7,say:[['Jess','Got you. Now open the boot.',2.2]]}),
      STEP.lose(3,'Lose the police with Vince in the car',{film:'last_wreck',say:[['Kai','The whole city heard that crash. Drive!',2.4]],talk:[[5,'Vince','You drive well. You drove well that night, too.',3],[9.5,'Jess','Be quiet, Vince.',1.6],[13,'Vince','They do not know. Do they?',2.2],[16.5,'Jess','I said be quiet.',1.6],[20,'Vince','Oh, this is going to be fun.',2.2]]}),
      STEP.go(c=>c.F,'Bring Vince to the beach',{r:9,say:[['Jess','Kai, Marco. The beach. I have him.',2.6]]})]}];

const SIDES=[
  {id:'taxi',name:'Taxi ride',pay:900,line:'Pick up a passenger and drive them across town.',make(h){const A=reachable(h,130,330,81),B=reachable(A,380,760,83);return{A,B}},steps:[STEP.pick(c=>c.A,'Pick up the passenger'),STEP.drop(c=>c.B,'Drive the passenger home',{speed:8.5,say:[['Passenger','Hurry please, I am late!',2.2]]})]},
  {id:'parcel',name:'Parcel run',pay:1200,line:'Four parcels, one clock.',make(h){const L=[];let a=h;for(let k=0;k<4;k++)L.push(a=reachable(a,170,380,91+k*4));return{L}},steps:[STEP.drops(c=>c.L,'Deliver parcel','The parcels are late',{speed:9.5})]},
  {id:'street',name:'Street race',pay:2500,line:'Three cars, first to the finish.',make(h){return{track:trackFrom(h,520,950,103)}},steps:[STEP.race(2,['Benny','Sal'],{pace:18.5,kinds:[4,0]})]},
  {id:'borrow',name:'Borrowed car',pay:1800,line:'Take a red coupe back to its owner in one piece.',make(h){const A=reachable(h,160,380,111),B=reachable(A,420,820,113);return{A,B}},steps:[STEP.take(0,'#b3121d','Find the red coupe',{say:[['Marco','A thief left it there. The owner pays well, if it is not scratched.',3.2]]}),STEP.bring('Take the car to its owner',{stars:2,say:[['Marco','The police still think it is stolen. Lose them first.',2.8]]})]},
  {id:'beach',name:'Beach run',pay:700,line:'Run along the sand before the time is up. No cars.',make(h){return{L:beachLights(h)}},steps:[STEP.run(c=>c.L,'Run to light')]}];

/* where the blue lights stand: the same places every time on the same map */
function sidePlaces(){const H=W.home,used=W.spots.map(p=>({x:p.x,z:p.z})),out=[];SIDES.forEach((j,n)=>{let p=null;if(j.id=='beach'){let most=3;for(const q of[60,-90,150,-190,0,260,-300,380,-420,520,-560,680,-720]){const z=H.z+q,x=W.shoreAt(z)-22;if(deep(x,z)||W.inside(x,z))continue;const c={x,z,h:0,px:x,pz:z},n=beachLights(c).length;if(n>most){most=n;p=c;if(n>5)break}}}
    else p=spotNear(H.x,H.z,120,720,121+n*9,q=>{const d=Math.min(...used.map(u=>far2(u,q)));return d<170?-9:Math.min(1,d/600)});if(!p)return;used.push(p);out.push({job:j,x:p.px??p.x,z:p.pz??p.z,P:p})});W.sides=out}
/* the nearest blue light you could start now */
function sideHere(){if(J.on&&J.type=='shop')return null;const shop=shopHere();if(shop)return shop;if(IN.u||J.on||street.out||street.swap||!W.sides)return null;const p=JP(),r=p.car?7.5:2.4;if(p.car?.craft||DEAL.on||street.arrest||p.car&&Math.abs(p.car.v)>3)return null;return W.sides.find(o=>Math.hypot(o.x-bike.x,o.z-bike.z)<r)||dealHere()||surfHere()}
const blueM=lightM.clone();blueM.uniforms={t:U.t};blueM.fragmentShader=lightM.fragmentShader.replace('vec4(1.9,1.25,.12,','vec4(.12,.75,2.2,');
const blueL=Array.from({length:SIDES.length},()=>{const o=new T.Mesh(spotL.geometry,blueM);o.renderOrder=4;o.visible=false;o.scale.set(1.3,1.9,1.3);scene.add(o);return o});
function sideMarks(){const on=street.on&&mode=='ride'&&!street.swap&&!J.on&&W?.sides;blueL.forEach((o,i)=>{const s=on&&W.sides[i];o.visible=!!s&&Math.hypot(s.x-bike.x,s.z-bike.z)<260;if(s)o.position.set(s.x,.05,s.z)})}

Object.assign(J,{chapters:CHAPTERS,sides:SIDES,ch:0,job:null,extra:[],meter:null,arrow:false,quiet:false,hit:null,riding:0,
  done(){return clamp(store('story')|0,0,CHAPTERS.length)},
  /* put everything a job made away again */
  clean(){for(const v of this.extra){if(me()?.car!=v){v.gone=true;v.driver=null}v.keep=v.lock=false}this.extra=[];this.meter=null;this.arrow=this.quiet=false;this.hit=this.bump=null;this.riding=0;this.air=false;foesOff();for(const f of life.guests||[]){f.hide=true;f.x=f.z=9e5}{const k=life.heroes[0];if((k.top!=null||k.hide&&!k.car)&&k!=me()&&!this.film)stand(k,k.home,-.6)}},
  crewHome(){for(const f of life.heroes){if(f.car){f.car.driver=null;f.car.hero=!!f.car.own;f.car=null}f.hide=false;f.act='stand';f.hp=100;f.down=0;f.ride.gone=false;f.ride.hp=100;f.ride.told=0;if(!life.extraCars.includes(f.ride))life.extraCars.push(f.ride);park(f.ride,f.home);stand(f,f.home,-.6)}},
  play(job,at){if(job.shop)return openShop(job.shop);if(job.seat)return sitDown(...job.seat);if(job.id=='surf')return surfOpen();if(job.deal)return openDeal(job.deal);OPEN.close();this.clean();this.job=job;Object.assign(this,{on:true,goal:null,freeze:0});const go=()=>{if(job.hour)setHour(job.hour);if(job.who!==undefined)this.crewHome();if(job.id=='bag'){this.step=0;this.roll(SCENES.bag(),()=>{this.crewHome();this.start()});return}const p=me(),h=job.who!==undefined?p.home:at?.P||this.sideAt||{x:bike.x,z:bike.z,h:bike.h};if(at)this.sideAt=at.P;job.c=job.make(h);Object.assign(this,{step:10,si:0,t:0,fails:0,rider:false,pick:null,phase:0});focus(job.who!==undefined);if(job.who!==undefined)this.roll(SCENES[job.id](job.c),()=>{this.crewHome();focus(true);this.enter(0);toast(job.name,job.line)});else this.roll([{s:3,card:[job.name,job.line],at:()=>me(),cam:CAM.orbit(()=>me().car||me(),{r:p.car?6.5:4,y:1.6,turn:.9})}],()=>{focus(false);this.enter(0)})};
    if(job.who!==undefined&&street.i!=job.who){switchTo(job.who,true);if(street.swap)street.swap.after=go;else go()}else go()},
  enter(i,retry,seen){const p=me();if(!retry&&!seen&&this.job.steps[i].film){this.si=i;this.roll(SCENES[this.job.steps[i].film](this.job.c),()=>{focus(false);this.enter(i,false,true)});return}if(retry){this.clean();street.stars=0;lawOff();p.hp=100;p.down=0;p.act='stand';const m=this.mark,q=m.car&&spotNear(m.x,m.z,0,90,1,a=>-Math.hypot(a.x-m.x,a.z-m.z)/12),v=p.ride;if(p.car){p.car.driver=null;p.car=null}p.hide=false;v.gone=false;v.hp=100;v.told=0;if(!life.extraCars.includes(v))life.extraCars.push(v);
      if(q)seat(q);else{p.x=m.x;p.z=m.z;p.h=m.h}Object.assign(bike,{x:p.x,z:p.z,h:p.h,v:0});focus(true)}
    else this.mark={x:p.x,z:p.z,h:p.h,car:!!p.car};this.si=i;Object.assign(this,{freeze:0,wait:[],meter:null,arrow:false,hit:null});if(retry){this.lines=[];this.line=0}const d=this.job.steps[i];this.quiet=!!d.quiet;this.air=!!d.air;this.bump=null;this.s={job:this.job,retry:!!retry};this.type=d.type;if(d.type=='drop')this.riding=1;d.begin(this.s)},
  jobTick(dt){if(!this.s||this.over)return;const d=this.job.steps[this.si];if(d.tick(this.s,dt)!==true||street.out)return;if(this.si+1<this.job.steps.length)this.enter(this.si+1);else this.finish()},
  finish(){const j=this.job,s=street,ch=CHAPTERS.indexOf(j);this.over=true;this.meter=null;this.arrow=false;this.obj('',null);s.stars=0;const bonus=this.s.left>0?Math.round(this.s.left)*10:0,pay=j.pay+bonus;s.cash+=pay;for(const[i,f]of[523,659,784,1047].entries())setTimeout(()=>beep(f),i*140);if(SCENES[j.id+'_end']){if(j.party||j.out){const q=me();if(q.car){q.car.vx=q.car.vz=0;getOut(true)}}this.roll(SCENES[j.id+'_end'](j.c),()=>{this.freeze=1;if(j.party)this.party(j.c.F);if(j.out){this.clean();this.crewHome();focus(true)}this.panel(pay,ch)});return}speak(j.end);
    if(j.party)this.party(j.c.F);else this.freeze=1;const left=(j.end||[]).reduce((a,l)=>a+(l[2]||3.6),0);this.later(Math.max(ch<0?1.2:2.4,left+.4),()=>this.panel(pay,ch))},
  party(F){const s=street,H=life.heroes,p=me();this.freeze=1;if(p.car){p.car.vx=p.car.vz=0;getOut(true)}stand(H[1],F,0);stand(H[0],F,1.5);stand(H[2],F,-1.4);H[0].h+=.5;H[2].h-=.5;s.zoom=1.15;s.party=1;focus(false);s.yaw=H[1].h+Math.PI-.4;s.pit=.06},
  panel(pay,ch){const j=this.job,t=this.t,k='job-'+cur+(j.id=='bag'?'':'-'+j.id),old=store(k),best=!(old>0&&old<=t);if(best)store(k,t);if(ch>=0&&ch+1>this.done())store('story',ch+1);else if(ch<0)store('side-'+j.id,1);this.ch=this.next();this.last=ch;
    const all=ch==CHAPTERS.length-1,sides=SIDES.filter(q=>store('side-'+q.id)).length;$('#win h2').textContent=all?'End of act two':ch>=0?`Chapter ${ch+1} done`:'Job done';$('#winCash').textContent='$'+pay.toLocaleString('en-AU');$('#winT').textContent=`${clockText(t)}${best?', your best time':`. Your best is ${clockText(old)}`}. ${this.fails?this.fails+(this.fails==1?' retry.':' retries.'):'No retries.'}`+(j.left?` ${j.left} days left.`:'')+(ch<0?` ${sides} of ${SIDES.length} side jobs done.`:all?' Act three is still being made. Side jobs are open.':'');
    const more=ch>=0&&this.done()<CHAPTERS.length;$('#winNext').style.display=more?'':'none';if(more)$('#winNext').textContent=`Next: ${CHAPTERS[this.ch].name}`;$('#winAgain').textContent=ch>=0?'Play this chapter again':'Do it again';$('#win').style.display='grid';freeMouse();saveGame()},
  /* leave a job half way */
  quit(){if(OPEN.on)return OPEN.skip();if(this.film&&this.film.all<.7)return;if(!this.on||street.out||street.swap||this.over||$('#win').style.display=='grid')return;this.drop();toast('Mission stopped','Start it again any time from its light')},
  /* stop whatever is going on, at any moment: film, change of character, arrest or result panel */
  drop(){OPEN.close();const p=me(),s=street;if(this.film)this.cut();s.swap=s.out=null;lawOff();document.body.classList.remove('fade');$('#win').style.display='none';p.down=0;if(p.act=='down')p.act='stand';if(p.hp<=0)p.hp=100;Object.assign(s,{stars:0,hid:0,bust:0,party:0,zoom:SET.zoom});for(const c of s.cops)c.gone=c.dead=true;s.cops=[];if(life.heroes[0].x>1e5){const k=life.heroes[0];stand(k,k.home,-.6)}this.clean();this.ch=this.next();this.idle();focus(false)},
  /* the story always waits at the first chapter that is not finished */
  next(){return Math.min(this.done(),CHAPTERS.length-1)}});
$('#quit').onclick=()=>{J.quit();$('#quit').blur()};$('#hint').onclick=()=>{const o=sideHere();if(o)J.play(o.job,o)};
J.ch=J.next();
