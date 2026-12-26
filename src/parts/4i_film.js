/* ===== 4i. CINEMATIC SCENES, VOICES AND CAR RADIO =====
   A film is a list of shots played inside the real city. Each shot: s seconds (longer if people are still talking), cam() gives the
   camera path, begin() puts people in place, say what they say, card a big title. Space, Enter or a tap skips the whole film. */
const FILM={cars:[],
  /* can the camera see from a to b? no walls, no poles in the way */
  clear(ax,az,bx,bz,y=1.5){const L=Math.hypot(bx-ax,bz-az),n=Math.ceil(L/.4);for(let i=0;i<=n;i++){const k=i/n,x=lerp(ax,bx,k),z=lerp(az,bz,k);if(W.hitB(x,z)>y-.3||y<4&&W.inside(x,z))return false;if(y<4&&i<n)for(const o of W.solid.get(hash(x,z))||[])if(Math.hypot(o[0]-x,o[1]-z)<.5)return false}return true},
  pick(x,z,a,d,y,who){let best=a,low=1e9;for(let i=0;i<24;i++){const q=(i%2?1:-1)*Math.ceil(i/2)*.26,X=x+Math.sin(a+q)*d,Z=z+Math.cos(a+q)*d,c=Math.abs(q)*(who?1:.4)+(this.clear(X,Z,x,z,y)?0:6)+this.crowd(X,Z,x,z,y,who)*2.5;if(c<low){low=c;best=a+q}}return best},
  /* how many people and cars stand between the camera and x,z */
  crowd(ax,az,bx,bz,y,who){const L=Math.hypot(bx-ax,bz-az)||1,ux=(bx-ax)/L,uz=(bz-az)/L;let n=0;const near=(o,r,end)=>{const t=(o.x-ax)*ux+(o.z-az)*uz;if(t<-.7||t>L-end)return;if(Math.abs((o.x-ax)*uz-(o.z-az)*ux)<r)n++};
    for(const f of[...life.heroes,...life.guests])if(f!=who&&!f.hide&&(who||Math.hypot(f.x-bx,f.z-bz)>1.6))near(f,.62,.3);if(y<2.6)for(const v of[...this.cars,...life.heroes.map(h=>h.ride)])if(Math.hypot(v.x-bx,v.z-bz)>.5)near(v,1.5,who?1.1:1.6);return n},
  car(o,p){const v=newCar({keep:true,lock:true,hero:true,...o});this.cars.push(v);if(p)park(v,p);return v}};
const setAt=(f,x,z,tx,tz)=>{f.x=x;f.z=z;f.y=ground(x,z);f.h=Math.atan2(tx-x,tz-z);f.hide=false;f.act='stand';f.go=0;f.down=0;f.car=null},HH=n=>life.heroes[n],VIN=()=>life.guests[1],RIC=()=>life.guests[2];
/* friends in a small circle on the footpath */
function circle(p,ids){const s=Math.sin(p.h),c=Math.cos(p.h),in_=W.inside(p.px+c*1.6,p.pz-s*1.6)?-.8:.8,at=[[-.8,0],[.8,0],[0,in_*1.2]],cx=p.px+c*in_*.35,cz=p.pz-s*in_*.35;ids.forEach((n,i)=>{const f=typeof n=='number'?HH(n):n,[a,b]=at[i];setAt(f,p.px+s*a+c*b,p.pz+c*a-s*b,cx,cz)});return{x:cx,z:cz}}
/* someone standing next to a parked car */
function beside(f,v,d=1.75){const s=Math.sin(v.h),c=Math.cos(v.h),k=W.inside(v.x+c*d,v.z-s*d)?-1:1;setAt(f,v.x+c*d*k+s*.6,v.z-s*d*k+c*.6,v.x+c*d*k*3,v.z-s*d*k*3)}
/* camera moves */
const CAM={
  face:(who,o={})=>()=>{const f=who(),d=o.d||1.9,y=f.y+(f.act=='sit'?1.2:1.60)*(f.sz||1),a=FILM.pick(f.x,f.z,f.h+(o.a??.42),d+.25,1.6,f);return k=>{const q=a+(k-.5)*.10,D=d+.25-k*.35;return[f.x+Math.sin(q)*D,y+.02,f.z+Math.cos(q)*D,f.x-Math.cos(a)*.12,y-.10,f.z+Math.sin(a)*.12,o.fov||34]}},
  orbit:(at,o={})=>()=>{const p=at(),r=o.r||4.2,y=o.y||1.7,a=FILM.pick(p.x,p.z,(p.h||0)+(o.a??2.4),r,y);return k=>{const q=a+(k-.5)*(o.turn??.5),R=r*(1.08-k*.16),P=o.live?at():p;return[P.x+Math.sin(q)*R,y+(o.up||0)*k,P.z+Math.cos(q)*R,P.x,o.look||1.2,P.z,o.fov||42]}},
  /* flies in from the side with the fewest towers in the way */
  drone:(at,o={})=>()=>{const p=at(),r=o.r||150,y=o.y||85,L=o.look||12,go=(a,k)=>{const q=a+k*(o.turn??.35),R=r*lerp(1.25,o.end||.75,k);return[p.x+Math.sin(q)*R,lerp(y*1.2,y*(o.low||.8),k),p.z+Math.cos(q)*R]};let A=0,low=1e9;for(let n=0;n<20;n++){const a=n*.314;let c=0;for(let k=0;k<=1.4;k+=.1){const v=go(a,k);for(let t=0;t<.97;t+=.04)if(W.hitB(lerp(v[0],p.x,t),lerp(v[2],p.z,t))>lerp(v[1],L,t)-2)c+=t<.3?6:1}if(c<low){low=c;A=a}}return k=>[...go(A,k),p.x,L,p.z,o.fov||50]},
  sea:()=>()=>{const z=W.home.z,x=W.shoreAt(z);return k=>[x+lerp(420,90,k),lerp(38,16,k),z+lerp(260,90,k),x-200,lerp(70,34,k),z-120,52]},
  low:(car,o={})=>()=>{const v=car(),at=(m,f,r)=>{const s=Math.sin(v.h),c=Math.cos(v.h);return[v.x+s*f+c*r*m,v.z+c*f-s*r*m]},m=FILM.clear(...at(1,4.6,2.4),...at(1,2.6,1))||!FILM.clear(...at(-1,4.6,2.4),...at(-1,2.6,1))?1:-1;return k=>{const s=Math.sin(v.h),c=Math.cos(v.h),f=lerp(o.f0??4.6,o.f1??3.6,k),r=m*lerp(o.r0??2.4,o.r1??1.6,k);return[v.x+s*f+c*r,.75,v.z+c*f-s*r,v.x,.85,v.z,o.fov||46]}}};
const mid=(p,h=0)=>({x:p.px??p.x,z:p.pz??p.z,h});

/* the scenes themselves; each takes the places of its chapter */
const SCENES={
  bag(){const H=W.spots,A=spotNear(H[2].x,H[2].z,340,720,11);let C,V;return[
    {s:3,card:['Vince Harlow','Small man, loud car'],begin(){V=FILM.car({kind:0,col:'#c9962c'},A);beside(VIN(),V)},at:()=>V,cam:CAM.low(()=>V)},
    {s:3,at:()=>V,cam:CAM.face(()=>VIN(),{d:2.1}),say:[['Vince','Forty thousand dollars for the surf club? Please. That is a new set of wheels.',4.6]]},
    {s:3,card:['The Bag','Chapter 1. Nine days left'],begin(){C=circle(H[2],[2,1,0])},at:()=>C,cam:CAM.orbit(()=>({...C,h:H[2].h}),{r:4.4}),say:[['Marco','He took it from the kids at the surf club.',2.6]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(1)),say:[['Jess','So we take it back.',1.8]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(0),{a:-.4}),say:[['Kai','When do we start?',1.6]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(2),{d:1.7}),say:[['Marco','Now.',1.2]]}]},
  bag_end(){const A=J.pts.A,F=J.pts.F;let V,C;return[
    {s:4,begin(){C=circle(F,[1,0,2]);bagAt(C.x,C.z,ground(C.x,C.z))},at:()=>C,cam:CAM.orbit(()=>({...C,h:F.h}),{r:4.6,look:1}),say:[['Marco','The surf club gets its money back. And a bit for us.',3.4]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(0)),say:[['Kai','Open it. I have never seen forty thousand dollars.',2.8]]},
    {s:2.6,at:()=>C,cam:CAM.face(()=>HH(2),{d:1.8}),say:[['Marco','You still have not.',1.8],['Marco','Two thousand on top. The rest is newspaper.',3]]},
    {s:2.4,at:()=>C,cam:CAM.face(()=>HH(1),{a:-.4}),say:[['Jess','Then somebody else has the money.',2.4]]},
    {s:3,begin(){V=FILM.car({kind:0,col:'#c9962c'},A);beside(VIN(),V)},at:()=>V,cam:CAM.face(()=>VIN(),{d:2.2}),say:[['Vince','Find out who they are. Nobody robs Vince Harlow.',3.4]]}]},
  rico(){const p=W.spots[1];let C;return[
    {s:4.5,card:['Bad Company','Chapter 2. Eight days left'],begin(){C=circle(p,[1,0,2])},at:()=>C,cam:CAM.drone(()=>C,{r:110,y:60,end:.4,low:.45,look:3})},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(0)),say:[['Kai','Eight days. And all we have is a bag of old newspaper.',3]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(1)),say:[['Jess','His driver Rico talks when he loses. So let us make him lose.',3.4]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(2),{a:-.4}),say:[['Marco','And if you lose?',1.6]]},
    {s:2.4,at:()=>C,cam:CAM.face(()=>HH(1),{d:1.6}),say:[['Jess','I do not know that word.',2]]}]},
  rico_mid(c){let V;const car=()=>me().car||me().ride;return[
    {s:3,begin(){V=FILM.car({kind:0,col:'#6d28d9'},c.S);const m=car();if(Math.hypot(m.x-V.x,m.z-V.z)<6){V.x+=Math.sin(V.h)*7;V.z+=Math.cos(V.h)*7}beside(RIC(),V)},card:['Rico','Drives for Vince'],at:()=>V,cam:CAM.low(()=>V)},
    {s:2,at:()=>V,cam:CAM.face(()=>RIC(),{d:2}),say:[['Rico','You are the one who took the bag? Cute car.',2.8]]},
    {s:2,at:()=>V,cam:CAM.low(car,{fov:40}),say:[['Jess','I win, you talk.',1.8]]},
    {s:2,at:()=>V,cam:CAM.face(()=>RIC(),{a:-.4}),say:[['Rico','You win, I tell you where Vince keeps his books.',3]]}]},
  rico_win(){const car=()=>me().car||me().ride;return[
    {s:2.6,begin(){beside(RIC(),car())},at:car,cam:CAM.orbit(car,{r:6,y:1.3,look:.9}),say:[['Rico','You killed my engine! And somebody called the police!',3]]},
    {s:1.8,at:car,cam:CAM.low(car,{fov:40}),say:[['Jess','Then get in. And start talking.',2]]}]},
  rico_end(){const car=()=>me().car||me().ride;return[
    {s:2.6,begin(){beside(RIC(),car())},at:car,cam:CAM.orbit(car,{r:6,y:1.3,look:.9})},
    {s:2,at:car,cam:CAM.face(()=>RIC(),{d:2}),say:[['Rico','Okay, okay. He writes everything down. A black ledger.',3.2]]},
    {s:2,at:car,cam:CAM.low(car),say:[['Jess','And I know just who can grab it.',2.4]]},
    {s:2,at:car,cam:CAM.face(()=>RIC(),{a:-.4,d:1.8}),say:[['Rico','I never forget a driver. We have met before.',2.8]]},
    {s:2.8,at:car,cam:CAM.low(car,{fov:34}),say:[['Jess','No. We have not.',1.6]]}]},
  paper(){const p=W.spots[0];let C;return[
    {s:4.5,card:['Paper Trail','Chapter 3. Seven days left'],begin(){C=circle(p,[0,1,2])},at:()=>C,cam:CAM.drone(()=>C,{r:120,y:55,end:.4,low:.4,look:3})},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(1)),say:[['Jess','The ledger is in one of Vince\'s shops. Behind the counter.',3]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(2),{a:-.4}),say:[['Marco','Make three copies. Newspaper, lawyer, police.',3]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(0)),say:[['Kai','And Vince?',1.2]]},
    {s:2,at:()=>C,cam:CAM.orbit(()=>({...C,h:p.h}),{r:4.2,a:-2.4}),say:[['Marco','Vince finds out in about ten minutes. So ride fast.',3]]},
    {s:1.6,at:()=>C,cam:CAM.face(()=>HH(0),{d:1.6}),say:[['Kai','On my way.',1.4]]}]},
  paper_end(){const p=W.spots[0],A=spotNear(W.spots[2].x,W.spots[2].z,340,720,11);let V,C;return[
    {s:3,begin(){C=circle(p,[0,1,2])},at:()=>C,cam:CAM.orbit(()=>({...C,h:p.h}),{r:4.4}),say:[['Kai','Three copies out. He cannot bury this one.',3]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(2)),say:[['Marco','One page is missing. The night of the robbery.',2.8]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(0),{a:-.4}),say:[['Kai','It was all there when I gave it to Jess.',2.4]]},
    {s:2.8,at:()=>C,cam:CAM.face(()=>HH(1),{d:1.1,a:.3}),say:[['Jess','Then Vince tore it out.',1.8]]},
    {s:2,at:()=>C,cam:CAM.orbit(()=>({...C,h:p.h}),{r:3.9,a:-2.4}),say:[['Kai','Every Friday he pays the same man. Only one letter. C.',3],['Kai','Who is C?',1.2]]},
    {s:2.8,at:()=>C,cam:CAM.face(()=>HH(2),{d:1.1,a:.3}),say:[['Marco','No idea.',1.2]]},
    {s:2.6,begin(){V=FILM.car({kind:0,col:'#c9962c'},A);beside(VIN(),V)},at:()=>V,cam:CAM.orbit(()=>VIN(),{r:4.4}),say:[['Vince','My name. My name, on the front page!',2.8]]},
    {s:2.4,at:()=>V,cam:CAM.face(()=>VIN(),{d:1.7}),say:[['Vince','Find those three. All of them.',2.4]]}]},
  shadow(){const p=W.spots[2];let C;return[
    {s:4.5,card:['Long Shadow','Chapter 4. Six days left'],begin(){C=circle(p,[2,1])},at:()=>C,cam:CAM.drone(()=>C,{r:120,y:60,end:.4,low:.4,look:3})},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(2)),say:[['Marco','Vince read the paper this morning. He is nervous.',2.8],['Marco','Nervous people check their hiding place.',2.6]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(1),{a:-.4}),say:[['Jess','Do not let him see you.',1.8]]},
    {s:2.4,at:()=>C,cam:CAM.face(()=>HH(2),{d:1.65}),say:[['Marco','I drive a ute. Nobody sees a ute.',2.6]]}]},
  shadow_mid(c){let V;return[
    {s:3,begin(){V=FILM.car({kind:0,col:'#c9962c'},c.A);beside(VIN(),V)},at:()=>V,cam:CAM.orbit(()=>VIN(),{r:5,y:1.4})},
    {s:2.2,at:()=>V,cam:CAM.face(()=>VIN(),{d:1.8}),say:[['Vince','Nobody follows me. Nobody.',2.2]]}]},
  shadow_meet(c){const p=c.B,at=()=>({x:p.px,z:p.pz,h:p.h+Math.PI/2});return[
    {s:3.4,begin(){FILM.car({kind:1,col:'#17191d'},{...p,x:p.x+Math.sin(p.h)*6,z:p.z+Math.cos(p.h)*6});meeting(c)},at,cam:CAM.orbit(at,{r:6.5,y:1.9,turn:.6}),say:[['Marco','He did not come to check his money.',2.4]]},
    {s:2.6,at,cam:CAM.face(()=>BOSS(),{d:2,a:.5}),say:[['Marco','He came to meet somebody.',2]]}]},
  shadow_seen(c){const p=c.B,at=()=>({x:p.px,z:p.pz,h:p.h+Math.PI/2});return[
    {s:2.4,begin(){for(const t of[0,.16,.8,.96])setTimeout(()=>beep(1180),t*1000)},at:()=>me(),cam:CAM.face(()=>me(),{d:1.8}),say:[['Jess','Marco? Hello? Did you find him?',2.2]]},
    {s:2,begin(){meeting(c)},at,cam:CAM.face(()=>BOSS(),{d:2.2}),say:[['Crane','We are not alone.',1.6]]}]},
  shadow_end(c){const p=W.spots[2];let V,C;return[
    {s:3,begin(){V=FILM.car({kind:1,col:'#17191d'},c.A);beside(VIN(),V)},at:()=>V,cam:CAM.low(()=>V),say:[['Vince','Load everything. We leave tonight.',2.4]]},
    {s:2.6,begin(){C=circle(p,[2,1,0])},at:()=>C,cam:CAM.orbit(()=>({...C,h:p.h}),{r:4.2}),say:[['Marco','He is leaving town. Jess, it has to be now!',2.8]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(0)),say:[['Kai','And the other man? Who was he?',2]]},
    {s:3.2,at:()=>C,cam:CAM.face(()=>HH(2),{d:1.1,a:.3}),say:[['Marco','Too far away. I did not see his face.',2.6]]},
    {s:3,begin(){meeting(c);VIN().hide=true},at:()=>({x:c.B.px,z:c.B.pz}),cam:CAM.face(()=>BOSS(),{d:1.9,a:.5}),say:[['Crane','An old blue ute. I know that ute.',2.8]]}]},
  last(){const p=W.spots[1];let C;return[
    {s:4.5,card:['Last Ride','Chapter 5. The same night'],begin(){C=circle(p,[1,0,2])},at:()=>C,cam:CAM.drone(()=>C,{r:130,y:70,end:.4,low:.4,look:3})},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(1)),say:[['Jess','Black car, heading for the highway. Not today, Vince.',3]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(0),{a:-.4}),say:[['Kai','What is the plan?',1.4]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(1),{d:1.7}),say:[['Jess','I hit him until he stops.',1.8]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(2)),say:[['Marco','That is not a plan.',1.6]]},
    {s:2,at:()=>C,cam:CAM.orbit(()=>({...C,h:p.h}),{r:4}),say:[['Jess','It is a great plan.',1.6]]}]},
  last_mid(c){let V;return[
    {s:2.8,begin(){V=FILM.car({kind:1,col:'#17191d'},c.A);beside(VIN(),V)},at:()=>V,cam:CAM.low(()=>V)},
    {s:2.4,at:()=>V,cam:CAM.face(()=>VIN(),{d:1.9}),say:[['Vince','Ten minutes and I am gone. New name, new beach.',3.2]]}]},
  last_wreck(c){const v=c.wreck,car=()=>me().car||me().ride;return[
    {s:3.4,begin(){beside(VIN(),v,2)},at:()=>v,cam:CAM.orbit(()=>v,{r:6.5,y:1.2,turn:1,look:.8}),say:[['Vince','My car. My beautiful car.',2.4]]},
    {s:2,at:()=>v,cam:CAM.low(car,{fov:40}),say:[['Jess','Where is the forty thousand?',2]]},
    {s:2,at:()=>v,cam:CAM.face(()=>VIN(),{d:1.9}),say:[['Vince','Not here. I only carried the bag.',2.4],['Vince','Wait. I know you.',1.8]]},
    {s:1.8,at:()=>v,cam:CAM.low(car,{fov:34}),say:[['Jess','Get in the car.',1.4]]}]},
  last_end(c){const F=c.F;let C;const all=()=>({...C,h:F.h});return[
    {s:3.4,begin(){C=circle(F,[1,0,2]);const m=HH(2);setAt(VIN(),C.x-(m.x-C.x)*1.55,C.z-(m.z-C.z)*1.55,C.x,C.z)},at:()=>C,cam:CAM.orbit(all,{r:4.8}),say:[['Marco','Where is the money, Vince?',2]]},
    {s:2,at:()=>C,cam:CAM.face(()=>VIN()),say:[['Vince','Dominic Crane has it. He owns every block on this beach.',3.4],['Vince','All but one.',1.4]]},
    {s:2,at:()=>C,cam:CAM.face(()=>HH(0),{a:-.4}),say:[['Kai','The surf club.',1.6]]},
    {s:2,at:()=>C,cam:CAM.face(()=>VIN(),{a:-.4}),say:[['Vince','He does not want the rent. He wants it late.',3]]},
    {s:2.4,at:()=>C,cam:CAM.orbit(all,{r:4.2,a:-2.4}),say:[['Marco','You did not do it alone. Somebody drove the car.',2.8]]},
    {s:2.6,at:()=>C,cam:CAM.face(()=>VIN(),{d:1.5}),say:[['Vince','You really do not know?',1.8],['Vince','Ask her who was driving.',2.2]]},
    {s:3.6,begin(){HH(1).h+=Math.PI*.85},at:()=>C,cam:CAM.face(()=>HH(1),{d:1.1,a:.2})},
    {s:2.2,at:()=>C,cam:CAM.face(()=>HH(0),{d:1,a:-.3}),say:[['Kai','Jess?',1.2]]},
    {s:6.5,card:['Small Money','End of act one. Five days left'],at:()=>C,cam:()=>k=>{const e=k*k*(3-2*k);return[C.x+lerp(5,190,e),lerp(2.2,110,e),C.z+lerp(6,150,e),C.x,lerp(1.4,20,e),C.z,46]}}]}};

Object.assign(story,{film:null,
  roll(shots,done){const s=street;if(s.swap)s.swap=null;this.cut();const p=me();if(p.car)p.car.vx=p.car.vz=p.car.w=0;s.stars=0;this.lines=[];this.line=0;stopVoice();this.obj('',null);this.meter=null;this.film={shots,i:-1,t:0,all:0,fov:42,done};this.freeze=1;document.body.classList.add('film');theme(true);this.nextShot()},
  nextShot(){const F=this.film,S=F.shots[++F.i];if(!S){this.endFilm();return}F.t=0;S.begin?.();const a=S.at?.()||bike,o=F.at;for(const f of life.folk)if(!f.hide&&Math.hypot(f.x-a.x,f.z-a.z)<5.5&&f.act!='sit'){f.hide=true;(F.away||=[]).push(f)}F.at=a;F.fn=S.cam();for(const l of S.say||[])this.say(...l);if(!o||Math.hypot(o.x-a.x,o.z-a.z)>60)life.first=true;nearAt.x=wideAt.x=undefined;fresh=true;
    const c=$('#card');c.classList.remove('on');if(S.card){c.firstChild.textContent=S.card[0];c.lastChild.textContent=S.card[1];void c.offsetWidth;c.classList.add('on')}},
  filmTick(dt){const F=this.film,S=F.shots[F.i],p=me();F.t+=dt;F.all+=dt;this.freeze=1;p.hp=100;street.bust=0;if(F.t>=S.s&&!this.lines.length&&!(this.line>0))this.nextShot()},
  /* take the scene apart; the game underneath is put in place by whoever asked for the film */
  cut(){if(!this.film)return;for(const f of this.film.away||[])f.hide=false;this.film=null;document.body.classList.remove('film');$('#card').classList.remove('on');for(const v of FILM.cars){v.gone=true;v.driver=null;v.keep=v.lock=false}FILM.cars=[];for(const f of life.guests){f.hide=true;f.x=f.z=9e5}for(const f of life.heroes)if(f.idle0){f.idle=f.idle0;f.idle0=0}this.lines=[];this.line=0;$('#talk').textContent='';stopVoice();theme(false);fresh=true;nearAt.x=wideAt.x=undefined;{const b=life.gang&&BOSS();if(b){b.hide=true;b.x=b.z=9e5}}},
  endFilm(){const d=this.film?.done;this.cut();this.freeze=0;d?.()},
  skipFilm(){if(this.film&&this.film.all>.7)this.endFilm()}});
function filmCam(){const F=story.film,S=F.shots[F.i],r=clamp(F.t/(S.s+.6),0,1.6),k=r<1?r:1+(1-Math.exp(1-r))*.5,q=F.fn(k);F.fov=q[6]*(cam.aspect<1?1.5:1);cam.position.set(q[0],Math.max(.35,q[1]),q[2]);cam.lookAt(q[3],q[4],q[5])}
/* the person talking uses their hands */
/* mouths follow the loudness of the voice */
let talkF=null,voxT=0;
function mouth(){const n=voxNow;if(!n?.buffer||!ac)return 0;const d=n.buffer.getChannelData(0),i=Math.floor((n.at+ac.currentTime-voxT)*n.buffer.sampleRate),w=n.buffer.sampleRate*.035|0;let s=0;for(let k=Math.max(0,i-w);k<Math.min(d.length,i+w);k+=4)s+=d[k]*d[k];return clamp(Math.sqrt(s/(w/2))*7.5-.08,0,1.15)}
function talker(who){for(const f of[...life.heroes,...life.guests]){if(f.idle0){f.idle=f.idle0;f.idle0=0}}const n=CREW.findIndex(c=>c.name==who),f=n>=0?life.heroes[n]:who=='Vince'?VIN():who=='Rico'?RIC():who=='Crane'?BOSS():who=='Danny'?DAN():null;talkF=f;if(f&&story.film){f.idle0=f.idle;f.idle=8}}
addEventListener('keydown',e=>{if(!story.film||menu.on||askF||e.repeat||!/^(Space|Enter)$/.test(e.code))return;e.preventDefault();e.stopImmediatePropagation();story.skipFilm()},true);
$('#skip').onclick=()=>{OPEN.on?OPEN.skip():story.skipFilm();$('#skip').blur()};

/* ---- voices: one sound file for each person, cut into lines by VOX ---- */
const voxBuf={},voxRaw={};let voxNow=null,voxAsked=false;
const voxGet=n=>voxRaw[n]||=fetch('audio/'+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()});
/* the first line of the opening comes one second after Play, so those three files are fetched while the start screen is still there */
const VOX0=['kai2','jess2','marco3'];function earlyVoices(){for(const n of VOX0)voxGet(n).catch(()=>{})}
/* Sounds are unpacked one after the other, and long ones are worked on in slices of a few milliseconds between two pictures.
   Unpacking all of them at once made the picture stand still several times right after Play. */
const nap=()=>new Promise(r=>document.hidden?setTimeout(r,30):requestAnimationFrame(()=>setTimeout(r,0)));
async function slices(n,f){const step=16384;let t=performance.now();for(let i=0;i<n;i+=step){f(i,Math.min(n,i+step));if(performance.now()-t>2.5){await nap();t=performance.now()}}}
async function unzipS(b){for(let i=0;!ac&&i<20;i++)await new Promise(r=>setTimeout(r,500));return ac.decodeAudioData(b)}
async function loadVoices(){if(voxAsked)return;voxAsked=true;const L=[...new Set([...VOX0,...Object.values(VOX).map(v=>v[0])])];for(const n of L)voxGet(n).catch(()=>{});for(const n of L){try{voxBuf[n]=await unzipS(await voxGet(n))}catch{}await nap()}}
function stopVoice(){try{voxNow?.stop()}catch{}voxNow=null;radio.duck=false}
/* returns how long the line takes, or 0 when there is no sound and the reading time counts */
function voice(who,text){talker(who);stopVoice();const v=VOX[who+'|'+text],b=v&&voxBuf[v[0]];if(!b||!ac||ac.state!='running')return 0;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=1.25;s.connect(g).connect(ac.destination);s.onended=()=>{s.disconnect();g.disconnect();if(voxNow==s){voxNow=null;radio.duck=false}};s.start(0,v[1],v[2]);s.at=v[1];voxT=ac.currentTime;voxNow=s;radio.duck=true;return v[2]+.22}

/* ---- the car radio: plain sound players, so a radio problem can never stop the game's own sounds ---- */
const STATIONS=[
  {name:'Coast FM',kind:'beach house',list:['h0','coast1','h1','coast2']},
  {name:'Block 95',kind:'hip hop',list:['h2','block1','h3','block2']},
  {name:'Rip Rock',kind:'surf rock',list:['h4','rip1','h5','rip2']}];
const radio={n:[0,1,2,3].includes(store('radio'))?store('radio'):0,duck:false,vol:0,el:null,on:false,state:[]},themeEl=new Audio();themeEl.loop=true;themeEl.preload='none';let themeOn=false;
function theme(on){const was=themeOn&&!themeEl.paused;themeOn=on;if(on&&!was){if(!themeEl.src)themeEl.src='audio/theme.mp3';themeEl.muted=!SET.music;themeEl.currentTime=0;themeEl.volume=.0;themeEl.play().catch(()=>{})}}
function playItem(){const r=radio,S=STATIONS[r.n],st=r.state[r.n]||={i:Math.random()*2|0?1:0,t:0,at:0};if(!r.el){r.el=new Audio();r.el.muted=!SET.music;r.el.onended=()=>{const q=r.state[r.n];if(q){q.i=(q.i+1)%4;q.t=0;playItem()}};r.el.onloadedmetadata=()=>{const q=r.state[r.n];if(q&&!r.cut&&q.t>1&&q.t<r.el.duration-3)r.el.currentTime=q.t}}
  const id=S.list[st.i],h=/^h/.test(id)&&VOX['radio|'+id[1]];r.cut=h?h[1]+h[2]:0;r.el.src=(h?'audio/host.mp3#t='+h[1].toFixed(2)+','+r.cut.toFixed(2):'audio/'+id+'.mp3');r.el.volume=0;r.vol=0;r.el.play().catch(()=>{})}
function radioStep(dt){const r=radio,v=street.on&&mode=='ride'?me()?.car:null,want=!!v&&!KINDS[v.kind].moto&&r.n<STATIONS.length&&!story.film&&!OPEN.on&&!street.swap&&!document.hidden;
  if(want&&!r.on){r.on=true;playItem()}else if(!want&&r.on&&(!v||r.vol<.02)){r.on=false;const q=r.state[r.n];if(q&&r.el){q.t=r.cut?0:r.el.currentTime;r.el.pause()}}
  if(r.on&&r.el){r.vol=lerp(r.vol,want?(r.duck?.10:.42):0,Math.min(1,dt*(r.duck?7:2.5)));r.el.volume=clamp(r.vol*SET.music,0,1);if(r.cut&&r.el.currentTime>=r.cut-.05&&!r.el.paused)r.el.onended()}
  if(themeEl.src){const w=themeOn?(voxNow?.18:.42)*SET.music:0;themeEl.volume=clamp(lerp(themeEl.volume,w,Math.min(1,dt*2.2)),0,1);if(!themeOn&&themeEl.volume<.02&&!themeEl.paused)themeEl.pause()}
  const b=$('#radio'),on=!!v&&!KINDS[v.kind].moto&&!story.film&&!OPEN.on&&!street.swap;if(b.on!==on||b.n!==r.n){b.on=on;b.n=r.n;b.style.display=on?'block':'none';b.textContent=r.n<STATIONS.length?`♪ ${STATIONS[r.n].name}`:'♪ Radio off'}}
function tune(){const r=radio,v=me()?.car;if(!v||KINDS[v.kind].moto||story.film)return;if(r.on){const q=r.state[r.n];if(q)q.t=r.cut?0:r.el.currentTime;r.el.pause();r.on=false}r.n=(r.n+1)%(STATIONS.length+1);store('radio',r.n);const S=STATIONS[r.n];S?toast(S.name,S.kind):toast('Radio off','');beep(520)}
$('#radio').onclick=()=>{tune();$('#radio').blur()};
