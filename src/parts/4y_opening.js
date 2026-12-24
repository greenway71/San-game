/* ===== 4y. THE OPENING OF A NEW GAME =====
   Press Play and the car is already moving: night, storm, police behind. Half a minute later it cuts to a short clip of Marco on the
   beach, the title, and "Nine days earlier". It plays only for a new game, can be skipped at any point, cannot be lost and is never saved. */
const OPEN={on:false,st:'',t:0,n:0,hands:9,mine:0,B:null,P:null,keep:null,el:$('#open'),vid:$('#open video'),img:$('#open img'),
  due:()=>!J.saved&&!oldGame()&&!store('straight'),
  LINES:[[1.2,'Kai','They are right behind us!',2],[3.6,'Jess','I can see them, Kai. Hold on.',2.4],[9,'Kai','They knew we were coming. Somebody talked.',3],[12.4,'Jess','Not now!',1.4],
    [18,'phone'],[19,'Kai','It is Marco. He is still on the beach.',2.8],[22.2,'Marco','They have seen me. Keep driving.',2.6],[25.2,'Jess','No. I am turning around.',2.2]],LAST:28.4,back:false,
  /* a long, wide road with few corners */
  road(){const H=W.home;let best=null,top=-1e9;for(let k=0;k<12;k++){const A=spotNear(H.x,H.z,0,900,31+k*7),B=A&&spotNear(A.x,A.z,600,1300,53+k*5),P=B&&route(A.x,A.z,B.x,B.z);if(!P||P.length<60)continue;let c=0,w=0;for(let i=3;i<P.length-3;i+=3){const a=Math.atan2(P[i][0]-P[i-3][0],P[i][1]-P[i-3][1]),b=Math.atan2(P[i+3][0]-P[i][0],P[i+3][1]-P[i][1]);c+=Math.abs(turn(a,b,1)-a);w+=P[i][2]*3}const q=Math.min(P.length,190)*.05-c*.9+Math.min(9,w/P.length)*.5;if(q>top){top=q;best={P,B}}}return best},
  start(){const s=street,H=life.heroes,R=this.road();if(!R){this.on=false;return}
    Object.assign(this,{st:'drive',t:0,n:0,hands:9,mine:0,B:R.B,P:R.P,keep:H.map(f=>({f,x:f.x,z:f.z,h:f.h,r:[f.ride.x,f.ride.z,f.ride.h]}))});
    document.body.classList.add('opening');$('#quit').textContent='Skip the opening';
    raining=true;Object.assign(DAY,{h:21.6,wet:1,next:1e6,was:null});skyAt(DAY.h,1,true);skyBake();boltT=2.4;
    const at=i=>{const a=R.P[i],b=R.P[i+2];return{x:a[0],z:a[1],h:Math.atan2(b[0]-a[0],b[1]-a[1])}},go=(v,i,sp)=>{const q=at(i);clearLot(q.x,q.z,7);for(const c of life.cars)if(c.r&&Math.hypot(c.x-q.x,c.z-q.z)<16)c.r=null;Object.assign(v,q,{vx:Math.sin(q.h)*sp,vz:Math.cos(q.h)*sp,v:sp,w:0,rx:0,rz:0,steer:0,hp:100,told:0,y:ground(q.x,q.z)});return v},j=H[1],v=j.ride;
    v.gone=false;if(!life.extraCars.includes(v))life.extraCars.push(v);go(v,9,17);j.car=v;v.driver='me';v.hero=true;v.boost=CREW[1].car;Object.assign(j,{x:v.x,z:v.z,h:v.h,hide:true});for(const n of[0,2]){H[n].hide=true;H[n].x=H[n].z=9e5}
    s.i=1;s.stars=3;s.met=true;s.hid=0;s.next=6;s.cops=[5,2].map(i=>go(newCar({kind:5,col:'#f3f4f4',driver:'cop',siren:1,boost:1.09}),i,17));s.bot=this.bot;
    Object.assign(story,{on:true,over:false,job:null,s:null,step:2,phase:9,quiet:true,rider:true,freeze:0,lines:[],line:0,wait:[]});story.obj('Get away from the police',null);
    this.show('black');this.vid.preload='auto';this.img.src='video/storm.jpg';this.vid.src='video/storm.mp4';this.vid.load();focus(true);s.pit=.13},
  /* one police car comes up beside you now and then, the other stays right behind; returns how fast it should go */
  tail(c,sp,d){const v=me().car,k=street.cops.indexOf(c);if(!v||d>60)return Math.max(8,sp+9);const S=Math.sin(v.h),C=Math.cos(v.h),t=this.t,near=sp<7?false:k==0?t>5&&t<10||t>15.5&&t<20:k==1&&t>23,f=(c.x-v.x)*S+(c.z-v.z)*C,l=(c.x-v.x)*C-(c.z-v.z)*S,sd=(c.sd||=k%2?1:-1)*(near?3.1:.9),w=near?1.6:sp<4?-15-k*6:-9.5-k*4;
    c.tp=f>-24&&[[c.x,c.z,4],[lerp(c.x,v.x+S*16+C*sd,.5),lerp(c.z,v.z+C*16-S*sd,.5),4],[v.x+S*(16+sp*.5)+C*sd,v.z+C*(16+sp*.5)-S*sd,4]];if(c.tp)c.pi=0;return Math.max(5,sp+clamp((w-f)*.55,-7,8))},
  /* against a wall for three seconds: back on the road, already moving */
  free(v){this.stuck=0;const n=W.near(v.x,v.z,r=>r.k>=2);if(!n)return;const q=W.at(n.r,clamp(n.s,12,n.r.L-12)),B=this.B,h=(B.x-q.x)*Math.sin(q.h)+(B.z-q.z)*Math.cos(q.h)>=0?q.h:q.h+Math.PI;clearLot(q.x,q.z,7);Object.assign(v,{x:q.x,z:q.z,h,vx:Math.sin(h)*12,vz:Math.cos(h)*12,v:12,w:0,rx:0,rz:0,steer:0,back:0,jam:0,tries:0,y:ground(q.x,q.z)});this.P=null;for(const c of street.cops)if(Math.hypot(c.x-q.x,c.z-q.z)<9)c.gone=c.dead=true;street.yaw=h;fresh=true;me().x=v.x;me().z=v.z},
  show(c){this.el.className=c},
  /* the car drives itself until you touch something, and again when you let go for a while: nobody gets stuck here */
  bot(v,dt){const o=OPEN,pedal=['KeyW','KeyS','ArrowUp','ArrowDown','Space'].some(press)||stick.gas||stick.brake,sd=(press('KeyA')||press('ArrowLeft'))-(press('KeyD')||press('ArrowRight'))-stick.x;
    if(pedal||Math.abs(sd)>.08){o.hands=0;o.mine=1;o.P=null;return pedal?null:{on:1,t:v.v<23?.85:0,b:0,s:clamp(sd,-1,1)}}
    if((o.hands+=dt)<1.8)return{on:1,t:v.v<20?.6:0,b:0,s:0};
    if(!o.P||(v.pi||0)>o.P.length-12){if(o.P)o.B=spotNear(v.x,v.z,500,1200,60+o.n)||o.B;o.P=route(v.x,v.z,o.B.x,o.B.z,v.h);v.pi=0}
    return pilot(v,o.P,25,dt,.12)},
  tick(dt){const s=street,p=me();this.t+=dt;
    if(this.st=='drive'){
      const v=p.car;Object.assign(s,{stars:3,hid:0,bust:0,slow:0});p.hp=100;if(v){v.hp=100;v.told=0;this.stuck=spd2(v)<2.2?(this.stuck||0)+dt:0;if(this.stuck>3)this.free(v)}
      if(this.el.className&&this.t>.25)this.show('');
      const b=this.t<2.3&&!this.mine;if(b!=this.back){this.back=b;fresh=true}
      if(this.t>2.6&&this.t-dt<=2.6)toast('You are driving',PHONE?'Hold Gas, drag on the left to steer':'W gas, A and D steer, Space handbrake');
      if(this.t>14&&this.t-dt<=14&&!this.mine)toast('Take the wheel',PHONE?'Hold Gas, drag on the left to steer':'W gas, A and D steer');
      for(let l;(l=this.LINES[this.n])&&this.t>=l[0];this.n++)l[1]=='phone'?[0,160,520,680].forEach(m=>setTimeout(()=>beep(1180),m)):story.say(l[1],l[2],l[3]);
      if(this.t>=this.LAST)this.clip();return}
    if(this.st=='clip'){if(this.t>.35&&this.t-dt<=.35)this.words('Marco',"Don't come back for me.");if(this.t>2.9&&this.t-dt<=2.9)this.words('Marco','');if(this.t>4.95)this.title();return}
    if(this.st=='title'&&this.t>4.4)this.morning()},
  words(who,t){const p=$('#open p'),b=document.createElement('b');b.textContent=who+' ';b.style.color=CREW.find(c=>c.name==who).ui;p.replaceChildren(...t?[b,t]:[]);if(t)voice(who,t)},
  /* the chase is over: no more police, everybody back at home */
  calm(){const s=street;for(const c of s.cops)c.gone=c.dead=true;lawOff();Object.assign(s,{stars:0,hid:0,bust:0,cops:[],bot:null,shake:0});
    for(const k of this.keep||[]){const f=k.f,v=f.ride;if(f.car){f.car.driver=null;f.car=null}Object.assign(f,{x:k.x,z:k.z,h:k.h,hide:false,act:'stand',go:0,down:0,hp:100});Object.assign(v,{x:k.r[0],z:k.r[1],h:k.r[2],vx:0,vz:0,v:0,w:0,rx:0,rz:0,steer:0,hp:100,boost:1,driver:null,hero:true,siren:0,y:ground(k.r[0],k.r[1])})}this.keep=null;story.rider=false;s.i=CHAPTERS[0].who},
  /* the clip; a picture that slowly comes closer if the clip has not arrived */
  clip(){this.st='clip';this.t=0;this.back=false;story.freeze=1;story.lines=[];story.line=0;$('#talk').textContent='';story.obj('',null);const v=me().car;if(v)v.vx=v.vz=v.w=0;for(const c of street.cops)c.gone=c.dead=true;street.cops=[];street.stars=0;street.bot=null;this.words('Marco','');
    const ok=this.vid.readyState>2&&!this.vid.error;this.show('clip'+(ok?' film1':''));if(ok){this.vid.currentTime=0;this.vid.play().catch(()=>this.show('clip'))}fxShot('thunder',.8)},
  title(){this.back=false;this.st='title';this.t=0;story.freeze=1;story.lines=[];story.line=0;$('#talk').textContent='';story.obj('',null);this.words('Marco','');this.show('title');this.vid.pause();this.calm();dayReset();theme(true);life.first=true;focus(true)},
  morning(){this.st='film';this.show('');story.roll(SCENES.morning(),()=>this.finish())},
  /* what the Skip button, J, Space and Enter do */
  skip(){if(this.st=='drive'){if(this.t>.7)this.title()}else if(this.st=='clip')this.title();else if(this.st=='title'&&this.t>.5)this.morning();else if(story.film)story.skipFilm()},
  off(){this.on=this.back=false;this.st='';this.show('');this.vid.pause();this.vid.removeAttribute('src');this.vid.load();document.body.classList.remove('opening');$('#quit').textContent='Stop mission';street.bot=null;for(const f of this.gone||[])f.hide=false;this.gone=null;Object.assign(story,{on:false,quiet:false,freeze:0,phase:0,rider:false})},
  finish(){this.off();J.crewHome();street.i=CHAPTERS[story.ch].who;story.idle();focus(true);const k=$('#keys');k.innerHTML=PHONE?'':KEYS0;k.style.opacity=1;clearTimeout(keyT);keyT=setTimeout(()=>k.style.opacity=0,15000);toast(CREW[street.i].name,CREW[street.i].job);streetHud();saveGame()},
  /* leaving in the middle: as if it never happened, and it starts again with the next new game */
  close(){if(!this.on)return;if(story.film)story.cut();if(this.keep)this.calm();theme(false);this.off();dayReset()}};
$('#open').onclick=()=>OPEN.skip();
addEventListener('keydown',e=>{if(!OPEN.on||!/^(clip|title)$/.test(OPEN.st)||menu.on||askF||e.repeat||!/^(Space|Enter)$/.test(e.code))return;e.preventDefault();e.stopImmediatePropagation();OPEN.skip()},true);

/* breakfast: two of them at a café table, Marco standing with his phone */
function breakfast(){const H=life.heroes,S=W.seats,h=W.spots[2];let best=null,bd=1e9;for(let i=0;i<S.length;i++){const a=S[i],d=Math.hypot(a[0]-h.x,a[1]-h.z);if(d>bd)continue;for(let j=0;j<S.length;j++){const b=S[j],l=Math.hypot(a[0]-b[0],a[1]-b[1]);if(j==i||Math.abs(l-1.56)>.12||Math.cos(a[2]-b[2])>-.9)continue;const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,s=Math.sin(a[2]),c=Math.cos(a[2]);let m=0;for(const q of[1,-1]){const X=x+c*q*1.15,Z=z-s*q*1.15;if(!W.inside(X,Z)&&!W.inside(x+c*q*3.6,z-s*q*3.6)&&(W.near(X,Z,r=>r.k>=2)?.edge??9)>.6){m=q;break}}if(m){bd=d;best={a,b,x,z,m,s,c}}}}
  if(!best){const p=W.spots[2],C=circle(p,[2,1,0]);return{...C,h:p.h}}
  OPEN.gone=life.folk.filter(f=>!f.hide&&Math.hypot(f.x-best.x,f.z-best.z)<3.2);for(const f of OPEN.gone)f.hide=true;
  [[H[0],best.a],[H[1],best.b]].forEach(([f,q])=>{const l=Math.hypot(q[0]-best.x,q[1]-best.z)||1;setAt(f,q[0]+(q[0]-best.x)/l*.08,q[1]+(q[1]-best.z)/l*.08,best.x,best.z);f.h=q[2];f.act='sit';f.y=f.gy=q[3]||0});setAt(H[2],best.x+best.c*best.m*1.15,best.z-best.s*best.m*1.15,best.x,best.z);
  return{x:best.x,z:best.z,h:Math.atan2(best.c*best.m,-best.s*best.m)}}
SCENES.morning=()=>{let C;const at=()=>C;return[
  {s:5,card:['Nine days earlier',PLACES[cur].name+', Queensland'],cam:CAM.sea(),at:()=>({x:W.shoreAt(W.home.z)-60,z:W.home.z}),say:[['Marco','The Gold Coast. Sun, surf, and a lot of people pretending to be rich.',4]]},
  {s:3.3,card:['Kai','Surfer'],at:()=>HH(0),cam:CAM.face(()=>HH(0)),say:[['Kai','I came here for the waves. I stayed because I am broke.',3.4]]},
  {s:3.3,card:['Jess','Driver'],at:()=>HH(1),cam:CAM.face(()=>HH(1),{a:-.42}),say:[['Jess','I drive. Fast, mostly. Do not ask about the speeding fines.',3.6]]},
  {s:3.3,card:['Marco','Mechanic'],at:()=>HH(2),cam:CAM.face(()=>HH(2)),say:[['Marco','I fix cars. And sometimes, other people\'s problems.',3.2]]},
  {s:2,begin(){C=breakfast()},at,cam:CAM.orbit(at,{r:3.7,a:2.75,y:1.55,look:1.05}),say:[['Jess','Your turn to pay for breakfast, Marco.',2.2],['Marco','My wallet is in the ute.',1.9]]},
  {s:1.8,at,cam:CAM.face(()=>HH(0),{a:.3}),say:[['Kai','It is always in the ute.',1.9]]},
  {s:3,at,cam:CAM.face(()=>HH(2),{d:1.8,a:.25}),say:[['Marco','That was the surf club. Somebody took their rent. Forty thousand dollars.',4]]},
  {s:2,at,cam:CAM.face(()=>HH(1),{a:-.3}),say:[['Jess','When is it due?',1.5]]},
  {s:3,at,cam:CAM.orbit(at,{r:3.4,a:-2.6,y:1.45,look:1.05}),say:[['Marco','In nine days. Then they lose the building.',2.8]]}]};
