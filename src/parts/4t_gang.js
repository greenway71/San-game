/* ===== 4t. THE UNDERTOW: an invented gang with a street corner and a yacht =====
   They warn you once, then they chase and shoot. When everybody is down their cash is yours. After five minutes a new crew stands there. */
const NG=PHONE?7:11,GANGCOL='#d7263d',CREWS=[{id:'den',name:'Undertow corner',pay:2500,say:['This is our corner. Keep walking.','You lost? Move along.']},{id:'yacht',name:'Undertow yacht',pay:7000,say:['Private boat. Get off!','Wrong yacht, friend.']}];
const GLOOK=[[4,'#17181c','#1b1d22'],[6,'#4b2470','#1b1d22'],[3,'#17181c','#2a2d33'],[0,'#4b2470','#17181c'],[6,'#202228','#17181c'],[4,'#4b2470','#22252b']];
function makeGang(i0,pm){const c=new T.Color,n0=PHONE?4:6,L=[...Array(NG)].map((_,k)=>{const[who,top,legs]=GLOOK[k%GLOOK.length],f={i:i0+k,gang:true,crew:k<n0?'den':'yacht',kind:1,x:9e5,y:0,z:9e5,h:0,v:1,act:'stand',hide:true,go:0,mix:0,ph:0,it:Math.random(),idle:5+k%2*4,clip:1,look:0,who,sz:1+(k*29%10)*.006,down:0,hp:100,arm:k%3==1?2:1},o=f.i*ROW*4+RB*4,B=PB.bodies[who],put=(q,col,ref)=>{if(!ref){pm.data[q]=-1;return}c.set(col);pm.data[q]=c.r/ref;pm.data[q+1]=c.g/ref;pm.data[q+2]=c.b/ref};put(o,top,B.r[0]);pm.data[o+3]=who;put(o+4,legs,B.r[1]);return f});return{L}}
const crewL=id=>life.gang.L.filter(f=>f.crew==id),upright=f=>f.hp>0;
function gangPlaces(){const H=W.home;
  if(!W.gangs){W.gangs=[];const used=[...W.spots,...(W.sides||[]),...(W.deals||[])],clear=p=>{let n=0;for(const[a,o]of[[-1.6,1.3],[.6,1],[1.4,2.5],[-.6,2.9],[3.4,1.5],[-4.4,1.4],[.2,2.2]]){const[x,z]=at4(p,a,o);if(W.inside(x,z)||W.wet(x,z))n+=3;else walls(x,z,.35,()=>n+=.6)}return n};
    const P=spotNear(H.x,H.z,190,640,517,q=>{const f=Math.min(...used.map(u=>Math.hypot(u.x-q.x,u.z-q.z)));return(f<100?-9:Math.min(.9,f/350))-clear({...q,half:q.half??0})}),CM=new M3;put3(CM,brick(0,.15,0,.46,.30,.13),'#1c1e22',7,.35);for(const s of[-1,1])put3(CM,brick(s*.15,.17,.068,.05,.05,.012),'#d9b84a',7,.25);put3(CM,pipe([[-.09,.30,0],[-.07,.36,0],[.07,.36,0],[.09,.30,0]],.012,10),'#0d0e10',7,.5);const cg=CM.geo(),mt=craftParts().plain;
    if(P){const G=new M3;put3(G,brick(0,.36,0,.9,.72,.7),'#6e5238',7,.85);for(const y of[.12,.60])put3(G,brick(0,y,0,.92,.05,.72),'#4d3823',7,.85);const[x,z]=at4(P,.2,2.2),o=craftMesh(G.geo(),mt);M4.makeRotationY(P.h);M4.setPosition(x,ground(x,z),z);o.setMatrixAt(0,M4);o.instanceMatrix.needsUpdate=true;put(W.solid,hash(x,z),[x,z,.62]);
      /* a barrel with a fire in it */
      const D=new M3,[bx,bz]=at4(P,2.6,2.7);put3(D,new T.CylinderGeometry(.29,.29,.86,18,1,true).translate(0,.43,0),'#5a3a2a',7,.8);for(const y of[.03,.3,.56,.85])put3(D,new T.TorusGeometry(.295,.014,6,20).rotateX(Math.PI/2).translate(0,y,0),'#3b261c',7,.7);put3(D,new T.CircleGeometry(.28,16).rotateX(-Math.PI/2).translate(0,.72,0),'#ff7a22',9);const b=craftMesh(D.geo(),mt);b.setMatrixAt(0,M4.makeTranslation(bx,ground(bx,bz),bz));b.instanceMatrix.needsUpdate=true;b.geometry.attributes.st.setY(0,.5);put(W.solid,hash(bx,bz),[bx,bz,.4]);
      W.gangs.push({...CREWS[0],P,x,z,cy:ground(x,z)+.72,fire:[bx,ground(bx,bz)+.8,bz],m:craftMesh(cg,mt),posts:[[-1.7,1.3,.4],[.7,1.0,-1.2],[1.5,2.6,-2.4],[-.7,3.0,1.6],[3.5,1.5,-.6],[-4.4,1.4,.2]]})}
    if(W.yacht)W.gangs.push({...CREWS[1],x:0,z:0,cy:3.02,m:craftMesh(cg,mt),posts:[[1.4,-14.8,2.8],[-2.6,-22.7,3.1],[1.2,10.2,.2],[-3.75,-2,-1.5],[-1.5,18,.3]]})}
  for(const c of W.gangs)crewReset(c)}
/* back to their posts, a new cash case on the table */
function crewReset(c){Object.assign(c,{mad:0,warn:0,said:0,done:false,taken:false,back:0,chase:null,see:0});const L=crewL(c.id);if(c.cars)for(const v of c.cars)if(v.driver!='me'){v.gone=true;v.keep=false;v.driver=null}
  if(c.id=='den'){const P=c.P,mk=(kind,col,a)=>{const v=newCar({kind,col,keep:true,hero:true,gang:true});park(v,{...P,x:P.x+Math.sin(P.h)*a,z:P.z+Math.cos(P.h)*a});return v};c.cars=[mk(1,'#121317',-3.2),mk(4,'#3a1c58',4.6)]}
  L.forEach((f,k)=>{Object.assign(f,{hp:100,down:0,act:'stand',go:0,gun:0,aimK:0,mad:0,felt:0,loot:false,ride:null,post:c.posts[k%c.posts.length],cool:1+Math.random(),near:false,see:false,seeT:Math.random()*.3,dodge:0,stuck:0});toPost(c,f)})}
function postOf(c,f){const[a,b,h]=f.post;if(c.id=='den'){const[x,z]=at4(c.P,a,b);return[x,z,c.P.h-Math.PI/2+h]}const y=W.yacht,[x,z]=spotOn(y,a,b);return[x,z,y.h+h]}
function toPost(c,f){[f.x,f.z,f.h]=postOf(c,f);f.y=f.gy=ground(f.x,f.z)}
const gangOff=()=>{if(!life?.gang||!W.gangs)return;for(const c of W.gangs){c.mad=0;c.warn=0;if(c.chase){c.chase.v.driver=c.chase.v.driver=='gang'?null:c.chase.v.driver;c.chase=null}for(const f of crewL(c.id)){f.ride=null;f.mad=0;f.gun=0;f.aimK=0;if(f.hp>0&&!c.done){f.down=0;f.act='stand';f.hide=false;toPost(c,f)}}}};
function gangMad(id){const c=W.gangs?.find(c=>c.id==id);if(!c||c.done||street.out)return;if(!(c.mad>U.t.value)&&!(c.told>U.t.value)){c.told=U.t.value+40;toast('The Undertow are after you',id=='yacht'?'Fight them, or get off the yacht':'Fight them, or get away')}c.mad=U.t.value+16}
function gangHit(f,n,d){if(f.hp<=0)return;gangMad(f.crew);f.hp-=n;f.flinch=U.t.value+.3;if(f.hp<=0)gangDown(f,d)}
function gangDown(f,d){f.hp=0;f.gun=0;f.aimK=0;f.ride=null;f.loot=true;f.down=0;flatten(f,d.x*2,d.z*2,9e8);f.felt=1;const c=W.gangs.find(c=>c.id==f.crew);if(!c.done&&crewL(c.id).every(q=>q.hp<=0)){c.done=true;c.mad=0;c.back=U.t.value+300;c.chase=null;sfx('cash');toast(c.id=='den'?'The corner is clear':'The yacht is yours',c.taken?'Nice work':c.id=='den'?'Take the cash case from the crate':'Take the cash case from the table at the back');street.arrowT=U.t.value+60}}
/* out of their car, on their feet again */
function gangOutCar(c){const h=c.chase;if(!h)return;h.v.driver=h.v.driver=='gang'?null:h.v.driver;h.L.forEach((f,k)=>{if(f.hp<=0)return;let[x,z]=byDoor(h.v,k?1:-1);if(W.inside(x,z)||deep(x,z))[x,z]=byDoor(h.v,k?-1:1,.9);Object.assign(f,{x,z,h:h.v.h,hide:false,ride:null,posed:false,cool:.7+k*.4});f.y=f.gy=ground(x,z)});c.chase=null;c.again=U.t.value+7;sfx('door')}
/* on the yacht nobody walks through walls: a few points on the deck, and always the shortest free way over them */
const YWAY=[[0,-23],...[-1,1].flatMap(s=>[[s*3.08,-22.4],[s*3.08,-19.05],[s*3.68,-18.6],[s*3.66,-15.7],[s*1.55,-15.7],[s*1.55,-17.6],[s*3.62,-11.4],[s*3.72,-2],[s*3.62,9.3]]),[0,-13],[0,11.5],[0,18]];let yWay=null;
function yFree(p,q){const L=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.ceil(L/.25));let h=yachtDeck(p[0],p[1]);for(let i=0;i<=n;i++){const a=lerp(p[0],q[0],i/n),b=lerp(p[1],q[1],i/n),y=yachtDeck(a,b);if(y===null||h!==null&&Math.abs(y-h)>.6)return false;h=y;if(i>1)for(const[a0,a1,b0,b1]of YSOLID)if(a>a0-.29&&a<a1+.29&&b>b0-.29&&b<b1+.29)return false}return true}
function onBoard(f,X,Z){const y=W.yacht,A=near2D(y,f.x,f.z),t=near2D(y,X,Z);if(!A||!t)return[X,Z];const N=YWAY.length,D=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
  if(!yWay){yWay=YWAY.map((p,i)=>YWAY.map((q,j)=>i==j?0:yFree(p,q)?D(p,q):1e6));for(let k=0;k<N;k++)for(let i=0;i<N;i++)for(let j=0;j<N;j++)yWay[i][j]=Math.min(yWay[i][j],yWay[i][k]+yWay[k][j])}
  const now=U.t.value;if(!f.way||f.wayT<now||D(A,f.way)<.22){f.wayT=now+.3;const B=[clamp(t[0],-hwY(clamp(t[1],-21,19))+.75,hwY(clamp(t[1],-21,19))-.75),clamp(t[1],-24,19.4)];if(yFree(A,B))f.way=B;else{let to=0,m=1e9,b=1e9;YWAY.forEach((p,i)=>{const d=D(p,B)+(yFree(p,B)?0:4);if(d<m){m=d;to=i}});f.way=B;YWAY.forEach((p,i)=>{const d=D(A,p);if(d+yWay[i][to]<b&&(d<.25?false:yFree(A,p))){b=d+yWay[i][to];f.way=p}})}}
  return spotOn(y,f.way[0],f.way[1])}
function gangBail(v){const c=W.gangs?.find(c=>c.chase?.v==v);if(c)gangOutCar(c)}
const GGUN=[null,GUNS[1],GUNS[2]];
function gangShot(f){const g=GGUN[f.arm];copShot(f,g,f.arm==2?2.6:4.6,story.on?.6:.72);if(f.arm==2){f.burst=(f.burst||0)+1;if(f.burst<4){f.cool=.09;return}f.burst=0}f.cool=(1+Math.random()*1.3)*(PHONE?1.35:1)}
function gangStep(dt){if(!W.gangs||!life.gang)return;const s=street,p=me(),v=p.car,now=U.t.value,X=v?v.x:p.x,Z=v?v.z:p.z,sp=v?spd2(v):p.go,quiet=s.out||s.arrest||s.swap||story.film;
  for(const c of W.gangs){if(c.id=='yacht'){const[x,z]=spotOn(W.yacht,0,-16.9);c.x=x;c.z=z}const L=crewL(c.id),d=Math.hypot(c.x-X,c.z-Z),mad=c.mad>now&&!quiet,show=d<(c.id=='yacht'?420:200),py=v?v.y:p.y;
    /* the cash case */
    c.m.visible=!c.taken&&d<230;if(c.m.visible){M4.makeRotationY((c.id=='yacht'?W.yacht.h:c.P.h+Math.PI/2)+.25);M4.setPosition(c.x,c.cy+(c.id=='yacht'?W.yacht.y:0),c.z);c.m.setMatrixAt(0,M4);c.m.instanceMatrix.needsUpdate=true}
    if(!c.taken&&!v&&d<1.75&&!quiet&&!(p.down>0)){c.taken=true;s.cash+=c.pay;sfx('cash');toast(c.name+'  +'+money(c.pay),c.done?'The cash case is yours':'Now run!');if(!c.done)gangMad(c.id)}
    if(c.fire&&d<90&&Math.random()<dt*22)puff(1,c.fire[0]+rn(.14),c.fire[1],c.fire[2]+rn(.14),rn(.15),1+Math.random()*.8,rn(.15),.35+Math.random()*.25,.15,.04,[1,.50,.12],.9,.6,.6);
    if(c.back&&now>c.back&&d>170&&!L.some(f=>inView(f.x,f.z,X,Z)&&Math.hypot(f.x-X,f.z-Z)<200)){crewReset(c);continue}
    /* a warning first, then trouble */
    if(!c.done&&!mad&&!quiet&&!(story.on&&!story.over)&&!s.stars){const on=c.id=='yacht'?deckAt(X,Z)!==null&&!!near2D(W.yacht,X,Z)&&py<9:d<9&&sp<9,point=p.gun&&s.aim&&d<20;if(on||point){c.warn+=dt*(point?3:1);if(!(c.said>now)){c.said=now+14;const b=document.createElement('b');b.textContent='Undertow ';b.style.color='#c58bff';$('#talk').replaceChildren(b,c.say[Math.random()*c.say.length|0]);c.sayT=now+3.4}if(c.warn>(c.id=='yacht'?4.2:5.5))gangMad(c.id)}else c.warn=Math.max(0,c.warn-dt*.7)}
    if(c.sayT&&now>c.sayT){c.sayT=0;if($('#talk').textContent.startsWith('Undertow'))$('#talk').textContent=''}
    if(!c.done&&s.shotAt>now-.25&&(d<34||L.some(f=>f.hp>0&&!f.hide&&Math.hypot(f.x-X,f.z-Z)<22)))gangMad(c.id);
    let sees=false;const cars=c.cars||[];
    /* you drive off: two of them follow in a car */
    if(mad&&c.id=='den'&&!c.chase&&v&&!v.craft&&sp>6&&d>18&&!(c.again>now)){const q=cars.find(u=>u.hp>20&&!u.driver&&!u.gone&&Math.hypot(u.x-X,u.z-Z)<150),two=q&&L.filter(f=>f.hp>0&&!(f.down>0)&&!f.ride).map(f=>[Math.hypot(f.x-q.x,f.z-q.z),f]).sort((a,b)=>a[0]-b[0]).filter(a=>a[0]<45).slice(0,2).map(a=>a[1]);if(two?.length){c.chase={v:q,L:two,t:0,in:false};two.forEach((f,k)=>{f.ride=q;f.side=k?1:-1})}}
    const h=c.chase;if(h){h.t+=dt;const u=h.v,D=Math.hypot(u.x-X,u.z-Z);h.L=h.L.filter(f=>f.hp>0);if(!h.L.length||u.hp<=0||u.gone||u.driver&&u.driver!='gang'){gangOutCar(c)}
      else if(!h.in){if(h.L.every(f=>f.hide)||h.t>5){for(const f of h.L)f.hide=true;h.in=true;u.driver='gang';u.boost=1.05;u.plan=0;u.tries=u.jam=u.back=0;sfx('door')}}
      else{const los=D<80&&visible(u.x,u.z,X,Z),mv=v||p,off=u.craft||v?.craft;c.mad=now+(D<230&&h.t<100&&!off?8:0);if(D<150)sees=true;if(c.mad<=now||quiet){h.quit=true}
        u.plan=(u.plan||0)-dt;if(D<34&&los)u.path=[[u.x,u.z,4],[lerp(u.x,X,.5),lerp(u.z,Z,.5),4],[X+(mv.vx||0)*.4,Z+(mv.vz||0)*.4,4]],u.pi=0;else if(u.plan<=0||u.direct){u.plan=1.4+Math.random()*.5;u.path=route(u.x,u.z,X+(mv.vx||0)*1.1,Z+(mv.vz||0)*1.1,u.h);u.pi=0}u.direct=D<34&&los;u.prey=v;
        const stop=h.quit||D<13&&sp<4;if(stop){drive(u,{on:1,t:0,b:Math.abs(u.v)>.3?1:0,s:0},dt);move(u,dt,false);if(Math.abs(u.v)<1.5)gangOutCar(c)}else computerDrive(u,u.path,u.direct?Math.min(34,Math.max(9,sp+5)):26,dt,.12);
        if(c.chase){h.L.forEach((f,k)=>{f.x=u.x;f.z=u.z;f.y=(u.y||0)-.35;f.h=Math.atan2(X-u.x,Z-u.z);if(los&&D<36&&!h.quit&&(f.cool-=dt)<0)gangShot(f)});if((u.tries||0)>4&&!inView(u.x,u.z,X,Z)||D>320){gangOutCar(c);c.mad=0}}}}
    /* everybody on foot */
    for(const f of L){f.mad=mad||!!c.chase;f.kick=Math.max(0,(f.kick||0)-dt*8);if(f.ride&&c.chase?.in)continue;const far=Math.hypot(f.x-X,f.z-Z);
      if(f.down>0){f.go=0;const q=Math.exp(-3*dt),x=f.x+(f.fx||0)*dt,z=f.z+(f.fz||0)*dt;f.fx*=q;f.fz*=q;if(!W.inside(x,z)&&!deep(x,z)){f.x=x;f.z=z}f.y=f.gy=ground(f.x,f.z);if(!f.felt){f.felt=1;gangMad(c.id);if(sp>5&&v){f.hp-=70;if(f.hp<=0){gangDown(f,{x:0,z:0});continue}}}
        if(f.hp<=0){if(f.loot&&!v&&far<1.5&&!quiet){f.loot=false;const g=f.arm,n=g==2?20:12,$c=40+(f.i%5)*25;s.cash+=$c;if(GUN.own.includes(g))GUN.res[g]=Math.min(GUNS[g].mag*12,GUN.res[g]+n);clicks([[0,1500,.3]]);toast(`+${money($c)}`,GUN.own.includes(g)?`and ${n} bullets for the ${GUNS[g].name}`:'Picked up')}f.hide=far>260}
        else{f.down-=dt;if(f.down<=0){f.act='stand';f.felt=0;f.down=0}}continue}
      f.felt=0;f.hide=!show&&far>160;if(f.hide){if(!mad)toPost(c,f);continue}
      if(mad){if((f.seeT-=dt)<0){f.seeT=.35;f.see=far<75&&visible(f.x,f.z,X,Z)&&!(c.id=='yacht'&&py<1.2&&f.y>1.4&&deckAt(X,Z)!==null)}if(f.see)sees=true;
        if(f.ride){const[x,z]=byDoor(f.ride,f.side,.45);f.aimK=lerp(f.aimK||0,0,Math.min(1,dt*8));if(walkTo(f,x,z,5.8,dt,.35)<.8)f.hide=true;continue}
        f.gun=f.arm;const lo=(c.id=='yacht'?20:9)+(f.i%4)*2.4,home=Math.hypot(f.x-c.x,f.z-c.z);f.aimP=clamp(((v?v.y+.9:p.y+1.15)-f.y-1.42)/Math.max(far,1),-.9,.9);
        if(f.see&&far<(f.near?34:lo+6)&&!(f.dodge>0)){f.near=true;f.go=lerp(f.go,0,Math.min(1,dt*9));if(f.go<.05)f.go=0;f.h=turn(f.h,Math.atan2(X-f.x,Z-f.z),Math.min(1,dt*9));f.aimK=lerp(f.aimK||0,1,Math.min(1,dt*7));f.y=f.gy=ground(f.x,f.z);if((f.cool-=dt)<0&&f.aimK>.9&&!(f.flinch>now)&&Math.hypot(far,py-f.y)<60)gangShot(f)}
        else{f.near=false;f.aimK=lerp(f.aimK||0,0,Math.min(1,dt*8));if(c.id=='yacht'){if(deckAt(X,Z)!==null&&near2D(W.yacht,X,Z)){const[x,z]=onBoard(f,X,Z);walkTo(f,x,z,3.4,dt,.2)}else walkTo(f,X,Z,0,dt)}else if(home<85||far<home)walkTo(f,X,Z,5.2,dt,3);else walkTo(f,X,Z,0,dt)}}
      else{f.aimK=lerp(f.aimK||0,0,Math.min(1,dt*6));if(f.aimK<.05)f.gun=0;const[x,z,h]=postOf(c,f),q=Math.hypot(f.x-x,f.z-z);if(q>.7){if(q>150&&far>90)toPost(c,f);else if(c.id=='yacht'){const[u,w]=onBoard(f,x,z);walkTo(f,u,w,2,dt,.2)}else walkTo(f,x,z,2,dt,.4)}else{f.go=lerp(f.go,0,Math.min(1,dt*8));if(f.go<.05)f.go=0;f.clip=1;f.y=f.gy=ground(f.x,f.z);f.h=turn(f.h,far<11&&!quiet?Math.atan2(X-f.x,Z-f.z):h,Math.min(1,dt*4))}}}
    if(mad&&sees&&d<240)c.mad=Math.max(c.mad,now+9);if(c.was&&!(c.mad>now)&&!c.done&&!quiet)toast('You lost the Undertow','They went back to their '+(c.id=='den'?'corner':'yacht'));c.was=c.mad>now&&!c.done;
    for(const u of cars)if(u.driver=='me'){u.gang=u.keep=false}}}
