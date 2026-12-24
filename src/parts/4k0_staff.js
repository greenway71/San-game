/* ===== 4k0. PEOPLE IN THE SHOPS =====
   Every shop near you is staffed. Baristas make coffee, cooks work the pans, the chemist wears a white coat, waiters carry trays, shop
   assistants tidy shelves. Guests eat and drink at the counters and tables, and people from the street walk in, order, and come out again.
   A small group of people is shared between all shops: they are placed in the ones closest to the camera. */
const NK=PHONE?12:34,STAFFR=PHONE?26:44,WEAR={black:0,white:1,green:2,blue:3,red:4,teal:5,pink:6,cream:7,yellow:8,sage:9},STAFFWHO=[4,6,7,8,1,9,0,5],GUESTWHO=[0,1,3,4,5,6,7,8,9];
const GOODS={till:null,talk:null,wipe:{b:1,s:[.17,.025,.13],c:'#e8edf0'},make:{s:[.075,.10,.075],c:'#f4f1ea'},serve:{s:[.24,.022,.24],c:'#f6f4ee'},shake:{s:[.085,.21,.085],c:'#c9d0d4'},pan:{s:[.27,.045,.27],c:'#1f2123',o:[0,-.02,.16]},chop:{b:1,s:[.012,.035,.24],c:'#d5dade',o:[0,-.02,.10]},
  knead:{s:[.24,.05,.24],c:'#ecd9b0',o:[.12,-.06,.08]},reach:{b:1,s:[.12,.16,.07],c:'#5a9bd0'},tidy:{b:1,s:[.13,.13,.08],c:'#e2a84a'},pack:{b:1,s:[.15,.20,.09],c:'#ffffff'},browse:{b:1,s:[.10,.14,.06],c:'#d9584a'},drink:{s:[.07,.14,.07],c:'#d9a23a'},cup:{s:[.075,.10,.075],c:'#f4f1ea'},eat:{b:1,s:[.03,.03,.10],c:'#c98a45'},noodle:{b:1,s:[.012,.012,.22],c:'#caa06a'}};
function makeStaff(i0,n){for(const U of W.shopL.L){if(U.alt)continue;const P=PLAN[U.t];for(const s of P.seats)if(s.out){const q=shopAtW(U,s.x,s.z);put(W.solid,hash(q[0],q[1]),[q[0],q[1],.22])}}clearDoors();
  return{t:0,L:Array.from({length:n},(_,k)=>({i:i0+k,crew:true,kind:1,x:9e5,y:0,z:9e5,h:0,v:1,act:'stand',hide:true,go:0,mix:0,ph:0,it:Math.random(),idle:5,clip:2,look:0,who:0,sz:1,key:-1,jt:0}))}}
/* give a person clothes and a place. slots 0 and 1 are staff, the rest are guests on seats */
function hire(f,U,slot){const S=SHOPS[U.t],P=PLAN[U.t],r=k=>rand(U.id*3.71+slot*17.3+k*5.9+1),d=life.pm.data,o=f.i*ROW*4+RB*4,c=new T.Color,B=PB.bodies,crew=slot<2;f.key=U.id*16+slot;f.U=U;f.up=0;f.scared=0;f.hide=false;f.posed=false;f.arm=null;f.jw=0;f.mix=0;f.go=0;f.look=0;f.it=r(1);f.ph=r(2);f.jt=r(3)*20;f.sz=.95+r(4)*.09;f.idle=5+(r(5)*3|0);
  const hat=/hat/.test(S.wear)&&crew;f.hat=hat;f.who=crew?STAFFWHO[r(6)*(hat?5:8)|0]:GUESTWHO[r(6)*9|0];const b=B[f.who],put4=(q,L,ref,k)=>{if(!ref||r(k)<.2){d[q]=-1;return}c.set(L[r(k+1)*L.length|0]);d[q]=c.r/ref;d[q+1]=c.g/ref;d[q+2]=c.b/ref};put4(o,TOPS,b.r[0],7);put4(o+4,crew?['#22242a','#2b3240']:PANTS,b.r[1],9);d[o+3]=f.who;
  const[w,col]=S.wear.split('-');d[o+10]=crew?({apron:1,coat:2,polo:3}[w]*16+WEAR[col]):0;d[o+11]=1;f.item=null;f.tray=false;
  if(crew){f.act='stand';f.route=P.staff[slot];f.at=r(11)*f.route.length|0;const s=f.route[f.at],q=shopAtW(U,s.x,s.z);f.x=q[0];f.z=q[1];f.h=U.h+s.h;f.wait=2+r(12)*7;f.path=null;f.job=s.j;f.tray=!!s.tray}
  else{const s=P.seats[slot-2],q=shopAtW(U,s.x,s.z);f.act='sit';f.x=q[0];f.z=q[1];f.h=U.h+s.h;f.job=s.eat;f.route=null;d[o+11]=s.out?0:1}
  f.y=(crew?FL*U.sy:s2y(P.seats[slot-2],U));life.pm.dirty=true}
const s2y=(s,U)=>s.out?.15+s.y:(FL+s.y)*U.sy;
const U0=()=>street.on?U.t.value:0;
function staffStep(dt){const S=life.staff,L=S.L,near=W.shopL.near;if(!S)return;
  if((S.t-=dt)<=0){S.t=.25;const want=[];if(!SF.on)for(const U of near){if(U.d>STAFFR||cam.position.y>30)continue;const n=PLAN[U.t].seats.length,k=U.d*(U.seen?1:2.2);for(let s=0;s<2+n;s++){const q=rand(U.id*9.1+s*3.3);if(s==1&&q>.66||s>1&&q>.62||s>1&&U.sat==s)continue;want.push([k+(s==1?13:s>1?7:0),U,s])}}
    want.sort((a,b)=>a[0]-b[0]);want.length=Math.min(want.length,L.length);const keys=new Map(want.map(w=>[w[1].id*16+w[2],w]));for(const f of L)if(f.key>=0){if(keys.has(f.key))keys.delete(f.key);else{f.key=-1;f.hide=true;f.x=f.z=9e5}}
    let i=0;for(const w of keys.values()){while(i<L.length&&L[i].key>=0)i++;if(i>=L.length)break;hire(L[i],w[1],w[2])}}
  for(const f of L){if(f.hide)continue;f.jt+=dt;if(!f.route)continue;if(f.scared>U0()){f.path=null;f.go=0;f.job='';f.jw=0;f.item=null;f.up=1;f.wait=1;continue}if(f.up&&f.scared){f.up=0;f.scared=0}const U=f.U,g=U.vip?U.vip:U.guest?.shop?.U==U&&U.guest.shop.there?U.guest:null;
    /* somebody is waiting to order: go and serve them */
    if(g&&f.key%16==0&&f.at!=0&&!f.path&&f.wait>.6)f.wait=.6,f.to=0;
    if(f.path){const p=f.path[0],dx=p[0]-f.x,dz=p[1]-f.z,d=Math.hypot(dx,dz),v=1.05*dt;f.go=lerp(f.go,1.05,Math.min(1,dt*8));if(d>.02)f.h=turn(f.h,Math.atan2(dx,dz),Math.min(1,dt*9));if(d<=v){f.x=p[0];f.z=p[1];f.path.shift();if(!f.path.length){f.path=null;const s=f.route[f.at];f.job=s.j;f.wait=g&&f.at==0?8:4+Math.random()*8;f.jt=0}}else{f.x+=dx/d*v;f.z+=dz/d*v}}
    else{f.go=lerp(f.go,0,Math.min(1,dt*10));if(f.go<.03)f.go=0;const s=f.route[f.at];f.h=turn(f.h,U.h+s.h,Math.min(1,dt*7));if(g&&f.at==0){f.job=f.jt%7<3?'talk':f.jt%7<5.2?'till':'serve';f.wait=Math.max(f.wait,1)}
      if((f.wait-=dt)<0&&f.route.length>1){const n=f.to??(f.at+1+(Math.random()*(f.route.length-1)|0))%f.route.length;f.to=undefined;const a=s,b=f.route[n];f.at=n;f.tray=!!b.tray;const pt=(x,z)=>shopAtW(U,x,z);f.path=SHOPS[U.t].kind=='store'&&f.key%16==1&&Math.abs(a.x-b.x)>1.2?[pt(a.x,-2.36),pt(b.x,-2.36),pt(b.x,b.z)]:[pt(b.x,b.z)]}}}}
/* people from the street go in */
function lure(f,now){if(f.shop||f.jog||f.cool>now||f.phone||SF.on)return;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const U of W.shopL.grid.get(hash(f.x+i*20,f.z+j*20))||[]){if(U.shut||U==IN.u)continue;const P=PLAN[U.t],o=U.dr||[U.wx,U.wz];if(Math.hypot(o[0]-f.x,o[1]-f.z)>6.5||U.guest?.shop?.U==U||Math.random()>.35)continue;
    const pt=(x,z)=>shopAtW(U,x,z),D=P.door;let way,s=P.order;if(D===null)way=[pt(s.x,s.z)];else{if(P.spots.length&&Math.random()<.45)s=P.spots[Math.random()*P.spots.length|0];const A=P.aisle||-2.3;way=[U.dr,pt(D,-.5),pt(D,A)];if(Math.abs(s.x-D)>.3)way.push(pt(s.x,s==P.order?s.z:A));if(s!=P.order)way.push(pt(s.x,s.z))}
    f.shop={U,way,i:0,s,there:false,wait:s==P.order?9+Math.random()*5:8+Math.random()*9,back:false};f.arm=null;f.jw=0;f.jt=0;U.guest=f;f.cool=now+70;return}}
function visit(f,dt){const v=f.shop,U=v.U,o=f.i*ROW*4+RB*4;f.jt+=dt;v.t=(v.t||0)+dt;if(v.t>40&&!v.there&&!v.back){v.back=true;v.way=v.way.slice(0,v.i+1).reverse();v.i=1}const lz=(f.x-U.x)*U.nx+(f.z-U.z)*U.nz;f.y=lerp(f.y,lz<.05?FL*U.sy:W.floor(f.x,f.z),Math.min(1,dt*12));const g=clamp(.5-lz*1.4,0,1);if(life.pm.data[o+11]!=g){life.pm.data[o+11]=g;life.pm.dirty=true}
  if(v.there){f.go=lerp(f.go,0,Math.min(1,dt*10));if(f.go<.03)f.go=0;f.h=turn(f.h,U.h+v.s.h,Math.min(1,dt*6));f.job=v.s.j||(f.jt%6<3.4?'talk':'');if((v.wait-=dt)<0){v.there=false;v.back=true;v.way.reverse();v.i=1;f.job='';if(v.s==PLAN[U.t].order&&SHOPS[U.t].kind!='spa'){const bar=SHOPS[U.t].kind=='bar';f.item=bar?U.t==2?{s:[.07,.13,.07],c:'#f3b6c2'}:GOODS.cup:{b:1,s:[.22,.28,.10],c:['#f2efe8','#d9e9ee','#e9d6b0'][f.i%3],o:[0,-.20,0]};f.keep=bar?'hold':'bag';f.job=f.keep;f.drop=life.tick+1500}if(v.i>=v.way.length){f.shop=null}}return}
  const p=v.way[v.i];if(!p){f.shop=null;return}const dx=p[0]-f.x,dz=p[1]-f.z,d=Math.hypot(dx,dz),s=1.15*dt;f.go=lerp(f.go,1.15,Math.min(1,dt*8));f.h=turn(f.h,Math.atan2(dx,dz),Math.min(1,dt*8));if(d<=s){v.i++;if(v.i>=v.way.length){if(v.back){f.shop=null;life.pm.data[o+11]=0}else{v.there=true;f.jt=0}}}else{f.x+=dx/d*s;f.z+=dz/d*s}}
/* what the hands do. Numbers: left upper arm, left forearm, right upper arm, right forearm (x to the left of the body, y up, z forward), then how far the head looks down */
const wT=new Float32Array(13);
function workPose(f,A,dt){const t=f.jt,s=Math.sin,j=f.tray?'tray':f.job,T=(...a)=>{for(let i=0;i<13;i++)wT[i]=a[i]},moving=f.go>.05&&j!='tray'&&j!='hold'&&j!='bag',beat=(p,w)=>{const q=t%p/p;return q<w?s(q/w*Math.PI):0};
  if(j=='till')T(.12,-.95,.22,-.12,-.12+.10*Math.max(0,s(t*9)),1,-.12,-.95,.25,.10+.10*s(t*2.3),-.12+.10*Math.max(0,-s(t*8)),1,.30);
  else if(j=='wipe')T(.10,-1,.12,-.05,-.55,.85,-.20,-.85,.45,.15+.45*s(t*2.6),-.45,.9+.25*Math.cos(t*2.6),.34);
  else if(j=='make')T(.10,-.9,.35,-.30,-.02+.12*s(t*3.1),1,-.10,-.9,.35,.30,.02+.14*s(t*2.2+1),1,.32);
  else if(j=='pan'){const k=beat(2.4,.3);T(.12,-.95,.25,-.25,-.15,1,-.12,-.85+.15*k,.45,.08+.08*s(t*5),-.10+.45*k,1,.28)}
  else if(j=='chop')T(.12,-.9,.35,-.35,-.30,.95,-.10,-.9,.32,.18,-.28+.22*Math.abs(s(t*8.5)),1,.40);
  else if(j=='knead')T(.10,-.8,.5,-.22,-.35+.16*s(t*3.4),1,-.10,-.8,.5,.22,-.35-.16*s(t*3.4),1,.36);
  else if(j=='shake')T(.25,-.55,.55,-.75,.75+.22*s(t*17),.55,-.30,-.50,.55,.45,.80+.22*s(t*17),.50,-.02);
  else if(j=='reach'||j=='browse'){const k=.5+.5*s(t*.9);T(.10,-.95,.20,-.15,-.10,1,-.18,lerp(-.75,.35,k),.75,.10,lerp(.10,.85,k),.8,-.05+.15*(1-k))}
  else if(j=='tidy'){const k=.5+.5*s(t*1.3);T(.12,lerp(-.8,-.2,k),.65,-.1,.15,1,-.12,lerp(-.2,-.8,k),.65,.1,.15,1,.18)}
  else if(j=='look')T(.30,-.9,-.05,-.85,-.35,.35,-.20,-.8,.35,.35,.75,.65,-.05);
  else if(j=='pack'){const k=beat(3.2,.6);T(.15,-.9,.30,-.45,.05+.1*k,1,-.15,-.9,.30,.45,.05+.25*k,1,.35)}
  else if(j=='serve'){const k=beat(3.6,.55);T(.10,-.97,.12,-.10,-.45,.8,-.08,lerp(-.95,-.45,k),lerp(.30,.85,k),.05,lerp(.05,.10,k),1,.14)}
  else if(j=='tray')T(.08,-1,.05,.02,-1,.14,-.32,-.72,.35,-.05,.35,.95,.0);
  else if(j=='hold'){const k=beat(9,.24);T(.08,-1,.05,.02,-1,.15,-.12,-.95,.22,lerp(.05,.35,k),lerp(.12,1.1,k),lerp(.95,.55,k),-.10*k)}
  else if(j=='bag')T(.08,-1,.05,.02,-1,.10,-.10,-1,.02,-.03,-1,.06,0);
  else if(j=='rub')T(.05,-.65,.75,-.18+.06*s(t*3),-.12+.10*s(t*3),1,-.05,-.65,.75,.18+.06*s(t*3),-.12-.10*s(t*3),1,.35);
  else if(j=='nails')T(.08,-.8,.5,-.20,-.35,1,-.08,-.8,.5,.18+.10*s(t*4),-.32+.05*s(t*7),1,.42);
  else if(j=='drink'||j=='cup'){const k=beat(7+f.i%4,.34);T(.10,-.90,.35,-.45,-.15,.9,-.12,lerp(-.85,-.55,k),.45,lerp(.15,.42,k),lerp(-.02,1.05,k),lerp(1,.55,k),-.12*k+.05)}
  else if(j=='eat'||j=='noodle'){const k=Math.pow(.5+.5*s(t*1.9),2);T(.10,-.88,.40,-.30,-.10,1,-.12,-.72,.55,lerp(.12,.40,k),lerp(-.08,.95,k),lerp(1,.60,k),.30-.12*k)}
  else if(j=='rest')T(.40,-.80,.40,-.05,-.12,1,-.40,-.80,.40,.05,-.12,1,-.10);
  else if(j=='talk'){T(.12,-.95,.15,-.25,-.10+.18*s(t*2.1),.9,-.14,-.95,.15,.20+.25*s(t*1.7),.10+.22*s(t*2.7+1),.9,.04+.04*s(t*1.3))}
  else{f.jw=Math.max(0,f.jw-dt*4);if(f.jw<=0)return;wT[12]=0}
  if(!f.arm){f.arm=Float32Array.from(wT);f.jw=f.act=='sit'?1:0}const k=Math.min(1,dt*9);for(let i=0;i<13;i++)f.arm[i]+=(wT[i]-f.arm[i])*k;if(j)f.jw=clamp(f.jw+(moving?-dt:dt)*4,0,1);if(f.jw<=0)return;
  const w=f.jw,q=f.arm;for(let i=0;i<4;i++){const o=LD(i),b=i*3,l=Math.hypot(q[b],q[b+1],q[b+2])||1;setD(A,i,lerp(A[o],q[b]/l,w),lerp(A[o+1],q[b+1]/l,w),lerp(A[o+2],q[b+2]/l,w)+1e-4)}
  const p=q[12]*w/2;if(Math.abs(p)>.004)for(const[k2,m]of[[3,.4],[4,.8]]){yq[0]=Math.sin(p*m);yq[1]=yq[2]=0;yq[3]=Math.cos(p*m);qm(tq,yq,0,A,k2*4);A.set(tq,k2*4)}}
