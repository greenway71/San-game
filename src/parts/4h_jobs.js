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
      J.meter={f:s.dmg,text:'Damage to his car'};s.lost=d>260?s.lost+dt:0;if(s.lost>10){J.fail('Vince got away');return}if(s.dmg>=1){v.driver=null;v.w=2;v.hp=0;J.hit=null;J.arrow=false;J.meter=null;s.job.c.wreck=v;sfx('crash',12);return true}}}),
  lose:(n,text='Lose the police',o={})=>({type:'lose',begin(s){street.stars=Math.max(n,street.stars);street.hid=0;street.met=false;street.next=1;J.obj(text,null);s.t=0;speak(o.say)},tick(s,dt){s.t+=dt;if(!street.met&&s.t<22)street.hid=0;return!street.stars}})   /* no getting away before they have even seen you */,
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
  {id:'bag',name:'The Bag',who:2,pay:25000,line:'Get the surf club money back from Vince.'},
  {id:'rico',name:'Bad Company',who:1,pay:8000,line:'Beat Rico in a race to find out what Vince is hiding.',
    make(h){const S=reachable(h,220,520,31);return{S,track:trackFrom(S,520,950,33)}},
    steps:[STEP.go(c=>c.S,'Drive to the start line',{}),
      STEP.race(2,['Rico','Dutch'],{pace:18.5,film:'rico_mid'})],
    },
  {id:'paper',name:'Paper Trail',who:0,pay:10000,line:'Collect the ledger and deliver three copies before Vince finds out.',
    make(h){const A=reachable(h,260,560,41),D1=reachable(A,220,480,43),D2=reachable(D1,220,480,47),D3=reachable(D2,220,480,53);return{A,L:[D1,D2,D3]}},
    steps:[STEP.go(c=>c.A,'Collect the ledger'),
      STEP.drops(c=>c.L,'Deliver copy','Vince found out',{speed:10.5,say:[['Kai','Names, dates, bribes. Everybody needs to read this.',3]],each:[[['Kai','One for the newspaper.',2]],[['Kai','One for the lawyer. Last stop, a friend in the police.',2.8]]]}),
      STEP.lose(2,'Lose the police',{say:[['Marco','Kai, not every cop is a friend. Get out of there!',2.8]]})],
    },
  {id:'shadow',name:'Long Shadow',who:2,pay:12000,line:'Follow Vince to the place where he hides the rest of the money.',
    make(h){const A=reachable(h,240,560,61),B=reachable(A,520,950,67);return{A,B}},
    steps:[STEP.go(c=>({x:c.A.x-Math.sin(c.A.h)*38,z:c.A.z-Math.cos(c.A.h)*38}),"Drive to Vince's office",{}),
      STEP.tail({film:'shadow_mid',say:[['Marco','There he is. Slow and steady.',2.2]]}),
      STEP.go(c=>({x:c.B.px,z:c.B.pz}),'Walk to the yellow light and look inside',{foot:true,r:2,say:[['Marco','He went inside. Time for a quiet look.',2.6]]})],
    },
  {id:'last',name:'Last Ride',who:1,pay:50000,line:'Stop Vince before he leaves the Gold Coast.',
    make(h){const A=reachable(h,200,460,71),F=reachable(W.home,60,900,17,beachSpot);return{A,F}},
    steps:[STEP.go(c=>({x:c.A.x-Math.sin(c.A.h)*30,z:c.A.z-Math.cos(c.A.h)*30}),'Find Vince before he leaves',{r:12,sec:c=>secs(c.A.len,10,30)}),
      STEP.ram({film:'last_mid',say:[['Vince','Out of my way!',1.6],['Jess','No chance.',1.4]]}),
      STEP.go(c=>c.wreck,'Take the money from the wreck',{r:7,film:'last_wreck',say:[['Jess','Got you. Now open the boot.',2.2]]}),
      STEP.lose(3,'Lose the police',{say:[['Kai','The whole city heard that crash. Drive!',2.4]]}),
      STEP.go(c=>c.F,'Drive to the beach',{r:9})],
    party:true}];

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
function sideHere(){if(J.on||street.out||street.swap||!W.sides)return null;const p=JP(),r=p.car?7.5:2.4;if(p.car&&Math.abs(p.car.v)>3)return null;return W.sides.find(o=>Math.hypot(o.x-bike.x,o.z-bike.z)<r)||surfHere()}
const blueM=lightM.clone();blueM.uniforms={t:U.t};blueM.fragmentShader=lightM.fragmentShader.replace('vec4(1.9,1.25,.12,','vec4(.12,.75,2.2,');
const blueL=Array.from({length:SIDES.length},()=>{const o=new T.Mesh(spotL.geometry,blueM);o.renderOrder=4;o.visible=false;o.scale.set(1.3,1.9,1.3);scene.add(o);return o});
function sideMarks(){const on=street.on&&mode=='ride'&&!street.swap&&!J.on&&W?.sides;blueL.forEach((o,i)=>{const s=on&&W.sides[i];o.visible=!!s&&Math.hypot(s.x-bike.x,s.z-bike.z)<260;if(s)o.position.set(s.x,.05,s.z)})}

Object.assign(J,{chapters:CHAPTERS,sides:SIDES,ch:0,job:null,extra:[],meter:null,arrow:false,quiet:false,hit:null,riding:0,
  done(){return clamp(store('story')|0,0,CHAPTERS.length)},
  /* put everything a job made away again */
  clean(){for(const v of this.extra){if(me()?.car!=v){v.gone=true;v.driver=null}v.keep=v.lock=false}this.extra=[];this.meter=null;this.arrow=this.quiet=false;this.hit=null;this.riding=0;for(const f of life.guests||[]){f.hide=true;f.x=f.z=9e5}},
  crewHome(){for(const f of life.heroes){if(f.car){f.car.driver=null;f.car.hero=!!f.car.own;f.car=null}f.hide=false;f.act='stand';f.hp=100;f.down=0;f.ride.gone=false;f.ride.hp=100;f.ride.told=0;if(!life.extraCars.includes(f.ride))life.extraCars.push(f.ride);park(f.ride,f.home);stand(f,f.home,-.6)}},
  play(job,at){if(job.id=='surf')return surfOpen();this.clean();this.job=job;Object.assign(this,{on:true,goal:null,freeze:0});const go=()=>{if(job.who!==undefined)this.crewHome();if(job.id=='bag'){this.step=0;this.roll(SCENES.bag(),()=>{this.crewHome();this.start()});return}const p=me(),h=job.who!==undefined?p.home:at?.P||this.sideAt||{x:bike.x,z:bike.z,h:bike.h};if(at)this.sideAt=at.P;job.c=job.make(h);Object.assign(this,{step:10,si:0,t:0,fails:0,rider:false,pick:null,phase:0});focus(job.who!==undefined);if(job.who!==undefined)this.roll(SCENES[job.id](job.c),()=>{this.crewHome();focus(true);this.enter(0);toast(job.name,job.line)});else this.roll([{s:3,card:[job.name,job.line],at:()=>me(),cam:CAM.orbit(()=>me().car||me(),{r:p.car?6.5:4,y:1.6,turn:.9})}],()=>{focus(false);this.enter(0)})};
    if(job.who!==undefined&&street.i!=job.who){switchTo(job.who,true);if(street.swap)street.swap.after=go;else go()}else go()},
  enter(i,retry,seen){const p=me();if(!retry&&!seen&&this.job.steps[i].film){this.si=i;this.roll(SCENES[this.job.steps[i].film](this.job.c),()=>{focus(false);this.enter(i,false,true)});return}if(retry){this.clean();street.stars=0;p.hp=100;p.down=0;p.act='stand';const m=this.mark,q=m.car&&spotNear(m.x,m.z,0,90,1,a=>-Math.hypot(a.x-m.x,a.z-m.z)/12),v=p.ride;if(p.car){p.car.driver=null;p.car=null}p.hide=false;v.gone=false;v.hp=100;v.told=0;if(!life.extraCars.includes(v))life.extraCars.push(v);
      if(q)seat(q);else{p.x=m.x;p.z=m.z;p.h=m.h}Object.assign(bike,{x:p.x,z:p.z,h:p.h,v:0});focus(true)}
    else this.mark={x:p.x,z:p.z,h:p.h,car:!!p.car};this.si=i;Object.assign(this,{freeze:0,wait:[],meter:null,arrow:false,hit:null});if(retry){this.lines=[];this.line=0}const d=this.job.steps[i];this.quiet=!!d.quiet;this.s={job:this.job,retry:!!retry};this.type=d.type;if(d.type=='drop')this.riding=1;d.begin(this.s)},
  jobTick(dt){if(!this.s||this.over)return;const d=this.job.steps[this.si];if(d.tick(this.s,dt)!==true||street.out)return;if(this.si+1<this.job.steps.length)this.enter(this.si+1);else this.finish()},
  finish(){const j=this.job,s=street,ch=CHAPTERS.indexOf(j);this.over=true;this.meter=null;this.arrow=false;this.obj('',null);s.stars=0;const bonus=this.s.left>0?Math.round(this.s.left)*10:0,pay=j.pay+bonus;s.cash+=pay;for(const[i,f]of[523,659,784,1047].entries())setTimeout(()=>beep(f),i*140);if(SCENES[j.id+'_end']){if(j.party){const q=me();if(q.car){q.car.vx=q.car.vz=0;getOut(true)}}this.roll(SCENES[j.id+'_end'](j.c),()=>{this.freeze=1;if(j.party)this.party(j.c.F);this.panel(pay,ch)});return}speak(j.end);
    if(j.party)this.party(j.c.F);else this.freeze=1;const left=(j.end||[]).reduce((a,l)=>a+(l[2]||3.6),0);this.later(Math.max(ch<0?1.2:2.4,left+.4),()=>this.panel(pay,ch))},
  party(F){const s=street,H=life.heroes,p=me();this.freeze=1;if(p.car){p.car.vx=p.car.vz=0;getOut(true)}stand(H[1],F,0);stand(H[0],F,1.5);stand(H[2],F,-1.4);H[0].h+=.5;H[2].h-=.5;s.zoom=1.15;s.party=1;focus(false);s.yaw=H[1].h+Math.PI-.4;s.pit=.06},
  panel(pay,ch){const j=this.job,t=this.t,k='job-'+cur+(j.id=='bag'?'':'-'+j.id),old=store(k),best=!(old>0&&old<=t);if(best)store(k,t);if(ch>=0&&ch+1>this.done())store('story',ch+1);else if(ch<0)store('side-'+j.id,1);this.ch=ch>=0?Math.min(ch+1,CHAPTERS.length-1):this.ch;this.last=ch;
    const all=ch==CHAPTERS.length-1,sides=SIDES.filter(q=>store('side-'+q.id)).length;$('#win h2').textContent=all?'The end':ch>=0?`Chapter ${ch+1} done`:'Job done';$('#winCash').textContent='$'+pay.toLocaleString('en-AU');$('#winT').textContent=`${clockText(t)}${best?', your best time':`. Your best is ${clockText(old)}`}. ${this.fails?this.fails+(this.fails==1?' retry.':' retries.'):'No retries.'}`+(ch<0?` ${sides} of ${SIDES.length} side jobs done.`:all?' Thank you for playing. Side jobs are still open.':'');
    $('#winNext').style.display=ch>=0&&!all?'':'none';if(ch>=0&&!all)$('#winNext').textContent=`Next: ${CHAPTERS[ch+1].name}`;$('#winAgain').textContent=ch>=0?'Play this chapter again':'Do it again';$('#win').style.display='grid';freeMouse();saveGame()},
  /* leave a job half way */
  quit(){if(this.film&&this.film.all<.7)return;if(!this.on||street.out||street.swap||this.over||$('#win').style.display=='grid')return;this.drop();toast('Mission stopped','Start it again any time from its light')},
  /* stop whatever is going on, at any moment: film, change of character, arrest or result panel */
  drop(){const p=me(),s=street;if(this.film)this.cut();s.swap=s.out=null;document.body.classList.remove('fade');$('#win').style.display='none';p.down=0;if(p.act=='down')p.act='stand';if(p.hp<=0)p.hp=100;Object.assign(s,{stars:0,hid:0,bust:0,party:0,zoom:SET.zoom});for(const c of s.cops)c.gone=c.dead=true;s.cops=[];if(life.heroes[0].x>1e5){const k=life.heroes[0];stand(k,k.home,-.6)}this.clean();this.idle();focus(false)}});
$('#quit').onclick=()=>{J.quit();$('#quit').blur()};$('#hint').onclick=()=>{const o=sideHere();if(o)J.play(o.job,o)};
/* chapter buttons on the start screen */
function chapterRow(){const d=J.done();J.ch=Math.min(J.saved?J.saved.ch:d,d,CHAPTERS.length-1);$('#chaps').replaceChildren(...CHAPTERS.map((c,i)=>{const b=document.createElement('button');b.textContent=`${i+1}. ${c.name}`;b.disabled=i>d;b.title=i>d?'Finish the chapter before it first':c.line;if(i<d)b.classList.add('ok');b.setAttribute('aria-pressed',i==J.ch);b.onclick=()=>{J.ch=i;J.picked=true;if(document.body.classList.contains('hasSave'))$('#go').textContent=`Play chapter ${i+1}`;[...$('#chaps').children].forEach((o,k)=>o.setAttribute('aria-pressed',k==i));$('#chapT').textContent=c.line};return b}));$('#chapT').textContent=CHAPTERS[J.ch].line}
chapterRow();
