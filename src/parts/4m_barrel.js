/* ===== 4m. BARREL RUN: the surfing game on the big wave =====
   The surfer lives on the wave's own surface: p is metres along the wave, u is metres up the face from the trough. Gravity pulls down the face,
   the water streams up it, and the board grips sideways and slides along its length. Speed, trim, stalling and tubes all come from that. */
const SIZES={S:1.7,M:2.6,L:3.4,XL:4.6},SURFJOB={id:'surf',name:'Barrel Run',pay:2000,line:'Surf the big wave',hint:'Barrel Run. Surf the big wave, win up to $2,000'},RIVALS=['Nina Vale','Coby Marsh'];
const SF={on:false,st:'',T:0,set:null,r:null,bot:false,paused:false,fov:60,line:0,home:null,edge:{},trail:[],rec:[],news:'',newsT:0,tip:'',call:0,camOff:new T.Vector3,camV:new T.Vector3,camAt:new T.Vector3,cut:true};
const wrap=a=>{a=(a+Math.PI)%TAU;return a<0?a+Math.PI:a-Math.PI},vA=new T.Vector3,vB=new T.Vector3,vC=new T.Vector3,vD=new T.Vector3,vF=new T.Vector3,vN=new T.Vector3,vL=new T.Vector3,vU=new T.Vector3,vX=new T.Vector3,vZ=new T.Vector3,mB=new T.Matrix4,qB=new T.Quaternion,qP=new T.Quaternion,X1=new T.Vector3(1,0,0);
const surfAt=(p,u,o)=>{const i=iAtQ(u/wv.H,bAt(p));wpos(i,p,o);return i};
const topOf=b=>tb(lerp(I5,I9,clamp((b+.6)/.4,0,1)),b,2)*wv.H,roofOf=b=>tb(iOf(11.7),b,2)*wv.H;
const ease=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},limOf=b=>lerp(topOf(Math.min(b,.42))*.985,tb(iOf(12.15),Math.max(b,.42),2)*wv.H,ease(-.12,.5,b));
/* metres of air round a point inside the slice of the wave; below zero it is in the water */
function airAt(s,y,b){const j=Math.round(bCol(b))*WI*4,A=TB.A;let c=false,m=9,x0=-9,y0=-9;for(let i=0;i<=WI+1;i+=1){const x=i<WI?A[j+i*4]:i==WI?8:-9,q=i<WI?A[j+i*4+1]:-9;if((y0>y)!=(q>y)&&s<(x-x0)*(y-y0)/(q-y0)+x0)c=!c;if(i<WI)m=Math.min(m,Math.hypot(x-s,q-y));x0=x;y0=q}return(c?-m:m)*wv.H}
/* the outer surface under a point: used to land after a jump */
function landAt(s,p){const b=bAt(p),q=(s-bend(p))/wv.H;let i=I5;if(q<tb(I5,b,0))return{i:I5,y:yAt(s,p),b};while(i<WI-1&&tb(i,b,0)<q)i++;return{i,y:SEA0+tb(i,b,1)*wv.H,b}}
const surfHere=()=>{if(!street.on||SF.on||story.on||street.out||street.swap||mode!='ride')return null;const p=me();if(!p||p.car||p.act=='down')return null;const d=W.shoreAt(bike.z)-bike.x;return d>-6&&d<75&&(d<14||W.sand(bike.x,bike.z))&&surfable(bike.z)?{job:SURFJOB,P:{x:bike.x,z:bike.z,h:bike.h},x:bike.x,z:bike.z}:null};

/* ---- the board and the white line it leaves ---- */
let sBoard=null,sTrail=null;const TRN=80;
function makeBoard(){
  if(sBoard)return;const M=new M3,L=1.86,NZ=26,NA=14;const wd=t=>.255*Math.pow(Math.sin(Math.PI*Math.pow(clamp(t,.0,1),.80)),.62)*(t<.10?.72+2.8*t:1)+.002;
  for(let j=0;j<=NZ;j++){const t=j/NZ,z=(t-.5)*L,w=j==0?.105:wd(t),ro=.13*Math.pow(Math.max(0,t-.45)/.55,2.4)+.035*Math.pow(Math.max(0,.3-t)/.3,2),th=.030*Math.pow(Math.sin(Math.PI*clamp(t*.94+.03,0,1)),.5)+.004;
    for(let a=0;a<=NA;a++){const q=a/NA*TAU,x=Math.cos(q)*w,y=Math.sin(q)*th*(Math.sin(q)>0?1:.75)+ro,st=Math.abs(x)<.006,ban=t>.63&&t<.69||t>.71&&t<.725;const o=M.v(x,y,z,Math.cos(q)*.5,Math.sin(q),0,WHITE,ban?1:0,Math.sin(q)>0&&t<.27&&t>.05?1:0,Math.abs(x));if(j&&a){const k=NA+1;M.i.push(o-k-1,o-1,o,o-k-1,o,o-k)}}}
  for(const[x,z]of[[-.12,-.62],[.12,-.62],[0,-.78]])for(const s of[1,-1]){const a=M.v(x+.004*s,.03,z+.06,s,0,0,WHITE,2,0,1),b=M.v(x+.004*s,.03,z-.05,s,0,0,WHITE,2,0,1),c=M.v(x+.002*s,-.085,z-.075,s,0,0,WHITE,2,0,1);s>0?M.i.push(a,b,c):M.i.push(a,c,b)}
  const g=M.geo();g.computeVertexNormals();const u={bc:{value:new T.Color('#2ec4b6')}};
  sBoard=new T.Mesh(g,patch(std({side:T.DoubleSide}),{mover:'.16',uniforms:u,pars:'uniform vec3 bc;',color:'vec3 a=vec3(.90,.90,.87);a=mix(a,bc,step(.5,vI.x)*step(vI.x,1.5));a=mix(a,vec3(.05),step(1.5,vI.x));a=mix(a,vec3(.16,.17,.18)*(.8+.5*step(.5,fract(vI.z*60.))),step(.6,vI.y));a*=1.-.45*smoothstep(.006,.002,vI.z);diffuseColor=vec4(a,1.);R0=mix(.13,.8,step(.6,vI.y));'}));
  sBoard.userData.bc=u.bc;sBoard.frustumCulled=false;sBoard.visible=false;scene.add(sBoard);
  const n=TRN*2,G=new T.BufferGeometry(),I=[];G.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage));G.setAttribute('k',new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage));for(let j=1;j<TRN;j++){const o=j*2;I.push(o-2,o-1,o,o-1,o+1,o)}G.setIndex(I);
  sTrail=new T.Mesh(G,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-12,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:wu,
    vertexShader:'attribute vec3 k;varying vec3 vK;void main(){vK=k;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D fo;uniform vec3 Lc,haze;varying vec3 vK;void main(){float e=1.-vK.x*vK.x,a=texture2D(fo,vec2(vK.y*.34,vK.x*.16+.3)).b,b=texture2D(fo,vec2(vK.y*.55,vK.x*.30+.6)).r,w=a*.75+b*.55,q=vK.z*pow(max(e,0.),.9);q=smoothstep(1.06-q*.55,1.52-q*.55,w+q*.10);if(q<.01)discard;gl_FragColor=vec4(vec3(.80,.90,.92)*(Lc*.20+haze*.66),q*min(1.,vK.z*2.5)*.85);}'}));
  sTrail.frustumCulled=false;sTrail.visible=false;sTrail.renderOrder=3;scene.add(sTrail)}
const flowAt=y=>Math.sqrt(Math.max(wv.c*wv.c-19.6*Math.max(0,y),(.35*wv.c)**2));
function trailStep(dt,r){const L=SF.trail;for(const q of L){q.a+=dt;q.u+=q.f*dt}while(L.length&&(L[0].a>2.6||L.length>TRN-1))L.shift();
  if(r&&(SF.trT=(SF.trT||0)+dt)>.032){SF.trT=0;L.push({p:r.p-Math.cos(r.th)*.75,u:r.u-Math.sin(r.th)*.75,a:0,f:flowAt(r.y-SEA0),w:.10+Math.min(.30,Math.abs(r.turn)*.26),k:.55+Math.min(.45,Math.abs(r.turn)*.6),n:SF.trN=(SF.trN||0)+1})}
  const P=sTrail.geometry.attributes.position,K=sTrail.geometry.attributes.k;let n=0;for(let j=0;j<L.length;j++){const q=L[j],b=L[Math.min(L.length-1,j+1)],a=L[Math.max(0,j-1)],dp=b.p-a.p,du=b.u-a.u,l=Math.hypot(dp,du)||1,w=q.w+q.a*.34,al=q.k*(1-q.a/2.6)*clamp((limOf(bAt(q.p))-q.u)/(.12*wv.H),0,1)*clamp((2.6-bAt(q.p))*2,0,1);
    for(const s of[-1,1]){surfAt(q.p-du/l*w*s,q.u+dp/l*w*s,vA);P.setXYZ(n,vA.x,vA.y+.035,vA.z);K.setXYZ(n++,s,q.n*.3,al)}}
  sTrail.geometry.setDrawRange(0,Math.max(0,(L.length-1)*6));P.needsUpdate=K.needsUpdate=true;sTrail.visible=L.length>2}

/* ---- waves come in, stand up over the reef and break ---- */
function newWave(first){const S=SF.set,H=SIZES[S.size]*(.93+Math.random()*.14);wv.H=H;wv.c=1.06*Math.sqrt(19.6*H);wv.dir=S.dir;wv.Vp=wv.c*(S.mode=='learn'?.72:.82);wv.Lb=1.75*H;SF.line=W.shoreAt(SF.home.z)+150+wv.c*30;wv.z0=clamp(SF.home.z-wv.dir*110,-W.hz+40,W.hz-40);wv.X=SF.line+(first?46:62);wv.P=-(2.4*H+wv.Vp*1.45);wv.cap=-4;
  SF.r={p:0,x:SF.line,u:0,s:0,y:SEA0,th:-1,vp:0,vu:0,V:0,turn:0,pad:0,bal:1,top:0,dist:0,barrel:0,tube:0,raw:0,seen:{},log:[],k:0,charge:0,spin:0,jump:9,low:0,far:0,lastTrick:-9,peak:0,up:false,ts:0,fl:0,back:false,ph:0,crouch:.4,b0:-2,body:'sit'};
  SF.st='wait';SF.stT=0;SF.rec=[];SF.trail=[];SF.cut=true;SF.end=null}
function waveStep(dt){wv.t+=dt;wv.X-=wv.c*dt;const r=SF.r,H=wv.H;if(SF.st=='wait'&&r){const s=wv.X-r.x,t=Math.max(0,s-4.4*H)/wv.c+Math.max(0,Math.min(s,4.4*H)-.95*H)/(wv.c-3);wv.P=-1.28*wv.Lb-wv.Vp*t;wv.cap=Math.max(lerp(-4,-.4,clamp((48-s)/38,0,1)),-.4+.75*clamp((3.2*H-s)/(2.2*H),0,1)-(s>3.2*H?9:0));return}const d=wv.X-SF.line;if(wv.cap<-.4)wv.cap=Math.max(wv.cap,lerp(-4,-.4,clamp((48-d)/38,0,1)));else wv.cap=Math.min(8,wv.cap+wv.Vp/wv.Lb*dt);if(wv.cap>0)wv.P+=wv.Vp*dt}

/* ---- what the player asks for ---- */
const sTouch={x:0,up:0,down:0,sp:0};
function surfInput(){const k=keys,E=SF.edge;if(SF.bot)return botInput();const v=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0)||sTouch.x,I={st:v,up:k.KeyW||k.ArrowUp||sTouch.up?1:0,down:k.KeyS||k.ArrowDown||sTouch.down?1:0,sp:k.Space||sTouch.sp?1:0,out:E.out};return I}
/* a simple rider that plays by itself: behind the menu and in the tests */
function botInput(){const r=SF.r,I={st:0,up:0,down:0,sp:0};if(SF.st=='wait')I.up=wv.X-r.x<wv.H*4?1:0;else if(SF.st=='catch'){I.up=1;I.sp=SF.stT>.45?1:0}
  else if(SF.st=='ride'){const t=SF.stT%13,q=r.u/topOf(bAt(r.p)),up=wv.dir<0?1:-1;if(SF.stT<1)I.st=0;else if(SF.set.help==2&&!SF.demo){const V=Math.max(3,r.V),b=bAt(r.p),aim=Math.asin(clamp(((.42-q)*3-flowAt(r.y-SEA0))/V,-1,.8));I.st=clamp(wrap(aim-r.th)*2,-1,1)*up;I.down=b<-.9&&t>5?1:0}else if(t<8){if(r.botUp){I.st=.8*up;if(q>(t>5.5?.93:.80))r.botUp=false;if(t>5.5&&SF.botAir)I.sp=q<.93?1:0}else{I.st=-.9*up;if(q<.24)r.botUp=true}}else if(t<11.4)I.down=1;I.up=Math.sin(SF.T*8)>.6&&!I.down?1:0}return I}

/* ---- tricks and points ---- */
const PTS={'Bottom turn':.35,'Carve':.8,'Snap':1.3,'Off the lip':1.7,'Layback snap':1.9,'Cutback':1.5,'Roundhouse cutback':2.2,'Floater':1.3,'Air':2.6,'Air reverse':3.6,'Alley-oop':4.2,'Full rotation':4.8,'Head dip':.7,'Late drop':.9,'Clean exit':.4};
function trick(n,x=1,quiet){const r=SF.r,k=n.split(' +')[0],c=r.seen[k]=(r.seen[k]||0)+1,near=1+.35*clamp(1+bAt(r.p),0,1),pt=(PTS[k]??1)*x*Math.pow(.62,c-1)*near;r.raw+=pt;r.lastTrick=SF.T;if(k!='Bottom turn')r.log.push(n);if(!quiet){callOut(n,pt>.12?'+'+(pt*1.05).toFixed(1):'');if(!SF.bot&&k!='Bottom turn')beep(620+Math.min(500,pt*110))}}
const scoreOf=raw=>10*(1-Math.exp(-raw/17)),ENDS_={lip:['Closed out','The lip closed on you'],foam:['Caught behind','The white water knocked you down'],angle:['Bad landing','You landed at the wrong angle'],pitch:['Over the falls','The lip threw you'],fall:['Lost balance','You slipped off the board'],bog:['Sunk','The board slowed until it sank'],flat:['Too far ahead','You slid out onto flat water'],shore:['All the way','You rode it right to the shallows'],out:['Clean exit','You left over the back of the wave']};
function wipe(why){const r=SF.r;if(SF.st=='wipe'||SF.st=='out')return;const good=why=='shore'||why=='out';if(r.tube>.6)trick('Barrel '+r.tube.toFixed(1)+' s',0,true),r.raw+=.5*(.8+1.4*r.tube);r.tube=0;SF.st=good?'out':'wipe';SF.stT=0;SF.end=why;if(good){r.x2=r.wx;if(why=='out')trick('Clean exit');return}
  r.body='flail';r.vx=-wv.c*.7;r.vy=1.5;if(!SF.bot){sfx('crash',4);sfx('swoosh')}for(let i=0;i<(PHONE?14:34);i++)puff(0,r.wx+rn(.7),r.y+rn(.4),r.wz+rn(.7),-wv.c*.6+rn(3),1.5+Math.random()*4,rn(3),.8+Math.random()*.7,.25,1.2+Math.random(),[.90,.94,.96],.55,-7,1)}

/* ---- riding ---- */
function rideStep(dt,I){
  const r=SF.r,H=wv.H,h=SF.set.mode=='learn'?0:SF.set.help,b=bAt(r.p),top=topOf(b),i=surfAt(r.p,r.u,vA);surfAt(r.p,r.u+.3,vB);surfAt(r.p,r.u-.3,vC);r.y=vA.y;r.s=wv.X-vA.x;r.b=b;
  const l=vB.distanceTo(vC)||1,slope=clamp((vB.y-vC.y)/l,-.4,1),w=flowAt(vA.y-SEA0),q=r.u/top,want=I.st*(wv.dir<0?1:-1),tube=b>.42&&b<2.75&&r.u<roofOf(b)*1.04&&r.u>-.55*H;r.q=q;
  r.turn+=(want-r.turn)*Math.min(1,dt*(Math.abs(want)>.1?7:5));
  /* turning, with a helping hand */
  const V=Math.max(2,r.V),rate=2.9*clamp(.5+V/17,.6,1.2)*(I.down?1.25:1);r.th+=r.turn*rate*dt;const free=Math.abs(want)<.12;
  if(free){const ut=(tube?.36:.46)*top,aim=Math.asin(clamp(((ut-r.u)*1.5-w)/V,-1,.8));r.th+=wrap(aim-r.th)*Math.min(1,dt*[3.6,1.7,.7][h])}
  if(h==0&&!I.sp&&q>.80&&r.vu>0&&b<.3)r.th+=wrap(-.9-r.th)*Math.min(1,dt*5.5);
  if(h<2&&q<.02&&r.vu<0)r.th+=wrap(.5-r.th)*Math.min(1,dt*(h?1.5:3));if(h==0&&b>-.1&&Math.cos(r.th)<.25)r.th+=wrap(-.4-r.th)*Math.min(1,dt*6);if(h==0&&b>1.35)I={...I,down:0};r.th=wrap(r.th);
  /* forces */
  const c=Math.cos(r.th),s=Math.sin(r.th),rp=r.vp,ru=r.vu-w,al=rp*c+ru*s,sp=rp-c*al,su=ru-s*al,grip=7.5;let ap=-sp*grip-c*al*Math.abs(al)*.030*(I.down?1.5:1),au=-su*grip-s*al*Math.abs(al)*.030*(I.down?1.5:1)-9.8*slope*.88;
  if(I.down)ap-=3.2;const gap=r.p-wv.P,k=[1,.42,0][h]*(free?1:.45),wg=I.down?-.95*wv.Lb:tube?wv.Lb*.9:wv.Lb*.72;ap+=clamp((wg-gap)*(I.down?1.25:.85)-(r.vp-wv.Vp)*(I.down?1.1:.8),I.down?-9:-7,7)*k;
  if(I.up&&!r.pumped){const g=SF.T-(r.pumpT??-9);if(g>.22){const f=g>.38&&g<1.1?1:.35;r.vp+=c*1.25*f+.25;r.vu+=s*.9*f;r.pumpT=SF.T;r.k=1}}r.pumped=I.up;
  r.vp+=ap*dt;r.vu+=au*dt;r.V=Math.hypot(r.vp,r.vu-w);const cap=19;if(r.V>cap){r.vp*=cap/r.V}r.p+=r.vp*dt;r.u+=r.vu*dt;r.top=Math.max(r.top,r.V);r.dist+=r.V*dt;r.k=Math.max(0,r.k-dt*3);
  /* jump: hold, then let go at the lip */
  if(I.sp)r.charge=Math.min(1,r.charge+dt*1.5);else if(r.charge>0){if(r.sp)r.jump=0;r.jump+=dt;if(r.jump>.28)r.charge=Math.max(0,r.charge-dt*3)}r.sp=I.sp;
  if(!I.sp&&r.charge>.05&&r.jump<.28&&q>.72&&r.vu>.4&&b<.6){launch(r);return}
  if(I.out)return wipe('out');
  /* the top of the wave */
  const lim=limOf(b);if(b>.42){if(r.u>lim){if(h==2&&r.vu>2.2)return wipe('pitch');r.u=lim;r.vu=Math.min(0,r.vu);r.th=wrap(r.th+wrap(-.6-r.th)*Math.min(1,dt*8))}r.fl=0}
  else if(r.u>lim){if(h==2&&want>.3&&b<-.3&&r.vu>1)return wipe('out');r.u=lim;r.vu=Math.min(r.vu,0);r.th=wrap(r.th+wrap(-1.0-r.th)*Math.min(1,dt*7));if(b>-.45&&r.vp>2){r.fl+=dt}}
  else if(r.fl>0&&q<.9){if(r.fl>.45)trick('Floater');r.fl=0}
  /* naming what just happened */
  r.peak=Math.max(r.peak*(1-dt*.6),q);r.hard=Math.max((r.hard||0)*(1-dt*1.6),Math.abs(r.turn));if(I.down)r.lay=SF.T;
  if(r.vu>.9&&!r.up){r.up=true;r.peak=q;if(r.b0q<.34&&r.hard>.45&&SF.stT>.8)trick('Bottom turn',1,true);r.b0q=1}
  if(r.vu<-.7&&r.up){r.up=false;if(r.hard>.4&&SF.T-r.lastTrick>.55){const z=r.peak;if(z>.80)trick(SF.T-(r.lay??-9)<.4?'Layback snap':b>-.45?'Off the lip':'Snap',clamp(r.V/11,.6,1.4));else if(z>.45)trick('Carve',clamp(r.V/11,.6,1.4));if(z>.6)fan(r,26)}}r.b0q=Math.min(r.b0q??1,q);
  if(c<-.30&&!r.back&&SF.stT>1){r.back=true;r.backT=SF.T;trick('Cutback',clamp(r.V/10,.6,1.3));fan(r,22)}if(r.back&&c>.35){r.back=false;if(b>-.55&&SF.T-r.backT<3&&SF.T-r.backT>.35)trick('Roundhouse cutback')}
  /* inside the tube */
  if(tube&&!r.in){r.in=true;r.tube=0}if(r.in){if(tube){r.tube+=dt;r.barrel+=dt;if(r.tube>.6)SF.tubeOn=true}else if(b<.30||b>=2.75){r.in=false;if(r.tube>.6){callOut('Barrel',r.tube.toFixed(1)+' seconds');r.log.push('Barrel '+r.tube.toFixed(1)+' s');r.raw+=.8+1.45*r.tube;r.lastTrick=SF.T;if(!SF.bot){beep(700);setTimeout(()=>beep(940),110)}for(let k=0;k<14;k++)puff(0,r.wx+rn(.8),r.y+.8+rn(.5),r.wz-wv.dir*1.5+rn(.6),rn(1),rn(.8),wv.dir*(7+Math.random()*5),.7,.3,1.4,[.9,.94,.96],.28,-1,1.5)}else if(r.tube>.18)trick('Head dip');r.tube=0;SF.tubeOn=false}}
  if(h==0&&b>1.5){r.vp=Math.max(r.vp,wv.Vp+(b-1.4)*4)}else if(h==1&&b>2.1)r.vp+=(b-2.1)*12*dt;
  /* what can go wrong */
  let bal=.22;if(Math.abs(r.turn)>.6&&r.V<6)bal-=.35;if(b>2)bal-=.5*(b-1.8);if(r.V>15.5)bal-=.25;r.bal=clamp(r.bal+bal*dt,h==0?.12:-1,1);
  const S1=(r.s-bend(r.p))/H;if(b>2.75)return wipe('foam');if(b>.72&&b<=2.75&&S1>.93){if(h==0&&b<1.2){r.u+=1.6*dt;r.vp+=9*dt}else return wipe('lip')}if(r.bal<=0)return wipe('fall');
  r.low=r.V<3.4?r.low+dt:Math.max(0,r.low-dt*2);if(r.low>1.3)return wipe('bog');r.far=b<-2.35?r.far+dt:0;if(r.far>1.6)return wipe('flat');
  if(wv.X-W.shoreAt(wv.z0+wv.dir*r.p)<142)return wipe('shore')}
function launch(r){const b=bAt(r.p);surfAt(r.p,r.u+.2,vB);surfAt(r.p,r.u-.2,vC);const l=vB.distanceTo(vC)||1,uy=(vB.y-vC.y)/l,us=-(vB.x-vC.x)/l,q=r.charge;SF.st='air';SF.stT=0;r.ay=r.y+.08;r.as=r.s;r.vy=Math.max(2.2,r.vu*Math.max(uy,.55)*.62+1.5+2.4*q);r.vs=Math.max(.55,r.vu*us*.35+.75);r.avp=r.vp*.72+wv.Vp*.26;r.spin=0;r.th0=r.th;r.auto=0;r.charge=0;r.grab='';r.jump=9;if(!SF.bot)sfx('swoosh');fan(r,24)}
function airStep(dt,I){const r=SF.r,h=SF.set.mode=='learn'?0:SF.set.help,up=wv.dir<0?1:-1,G=8.2;r.vy-=G*dt;r.ay+=r.vy*dt;r.as+=r.vs*dt;if(h<2&&bAt(r.p)>.05)r.avp=Math.max(r.avp,wv.Vp+1+(bAt(r.p)-.05)*9);r.p+=r.avp*dt;r.y=r.ay;r.s=r.as;r.b=bAt(r.p);r.turn=lerp(r.turn,0,dt*3);const st=I.st*up;r.spin+=st*6.4*dt;if(I.down)r.grab=I.st*wv.dir>0||(!I.st&&SF.set.foot)?'slob grab':'indy grab';r.grabbing=I.down;
  const now=r.th0+r.auto+r.spin,goal=-.75;if(Math.abs(st)<.1){const e=wrap(goal-now),e2=wrap(goal+Math.PI-now),m=Math.abs(r.spin)>2.1&&Math.abs(e2)<Math.abs(e)?e2:e;r.auto+=m*Math.min(1,dt*[6,3,1.6][h])}r.th=wrap(r.th0+r.auto+r.spin);
  const L=landAt(r.s,r.p);if(r.vy<0&&r.y<=L.y+.04){const e=Math.min(Math.abs(wrap(goal-r.th)),Math.abs(wrap(goal+Math.PI-r.th)));if(L.b>.55&&L.i<I9+2&&h)return wipe('pitch');if(e>[3,1.0,.62][h])return wipe('angle');
    const a=Math.abs(r.spin),n=a>5?'Full rotation':a>2.4?r.spin>0?'Alley-oop':'Air reverse':'Air';SF.st='ride';SF.stT=2;r.u=clamp(tb(Math.max(L.i,I9),L.b,2)*wv.H,-.4*wv.H,limOf(L.b)*.97);r.th=goal;r.vp=Math.max(r.avp,wv.Vp*.8);r.vu=-2.5;r.up=false;r.peak=0;r.bal=Math.max(h?0:.2,r.bal-.12-e*.45);trick(n+(r.grab?' + '+r.grab:''),1+(r.grab?.2:0));r.lastTrick=SF.T;fan(r,20);if(!SF.bot)sfx('thud')}}
/* a fan of water thrown up by a hard turn */
function fan(r,n){const u=wv.dir;for(let i=0;i<(PHONE?n>>1:n);i++){const a=Math.random();puff(0,r.wx+rn(.3),r.y+.1,r.wz-u*.6+rn(.3),-wv.c*.35+rn(1.4),1.8+a*3.6,-u*(1+a*3)+rn(1),.5+Math.random()*.5,.07,.45+Math.random()*.5,[.88,.93,.95],.55,-8.5,.9)}for(let i=0;i<(PHONE?6:16);i++)puff(2,r.wx+rn(.4),r.y+.2,r.wz-u*.5,-wv.c*.3+rn(2.2),2.4+Math.random()*4,-u*2+rn(2),.8,.035,.03,[.92,.96,.98],.9,-9.5,.3);if(!SF.bot)sfx('swoosh')}

/* ---- one step of the whole thing ---- */
function surfStep(dt){
  if(!SF.on||SF.paused)return;if(SF.st=='replay')return replayStep(dt);SF.T+=dt;SF.stT+=dt;const n=Math.max(1,Math.ceil(dt/.017));for(let i=0;i<n;i++)surfTick(dt/n);SF.edge={};
  const r=SF.r;if(!r)return;putRider(r,dt);trailStep(dt,SF.st=='ride'?r:null);if(SF.st=='ride')spill(r,dt);if(/ride|air|wipe|out/.test(SF.st)&&SF.rec.length<4200)SF.rec.push(snap(r));
  bike.x=r.wx;bike.z=r.wz;bike.v=0;const f=me();f.x=r.wx;f.z=r.wz;f.y=0;heatStep(dt);surfSound();coach();if((SF.hudT=(SF.hudT||0)-dt)<0){SF.hudT=.08;surfHud()}waveSync()}
function surfTick(dt){const r=SF.r,I=surfInput(),H=wv.H;SF.I=I;
  if(SF.st=='result'){wv.t+=dt;wv.X-=wv.c*dt;wv.P+=wv.Vp*dt;floatUp(r,dt);return}
  waveStep(dt);r.b=bAt(r.p);
  if(SF.st=='wait'){r.pad+=((I.up?3.4:0)-r.pad)*Math.min(1,dt*2.2);r.x-=r.pad*dt*(r.s>H*4.4?.06:1);r.s=wv.X-r.x;r.y=yAt(r.s,r.p);r.body=r.pad>.5?'prone':'sit';
    if(r.s<H*1.0&&r.s>H*.55&&r.pad>1.7){SF.st='catch';SF.stT=0;r.u=.16*H;r.th=-1.35;r.body='prone';SF.t0=0}
    if(r.s<-9){SF.st='missed';SF.stT=0;if(!SF.bot)callOut('Wave missed','Hold '+(PHONE?'Paddle':'W')+' earlier next time')}}
  else if(SF.st=='missed'){r.pad*=1-dt;r.x-=r.pad*dt;r.s=wv.X-r.x;r.y=yAt(r.s,r.p);r.body='sit';if(SF.stT>1.7)fadeTo(newWave)}
  else if(SF.st=='catch'){const top=topOf(r.b);r.u+=(.13+SF.stT*.20)*H*dt*1.6;surfAt(r.p,r.u,vA);r.y=vA.y;r.s=wv.X-vA.x;r.x=vA.x;r.vp=1.5;r.p+=1.5*dt;
    if(I.sp){const late=r.b>-.22||r.u>.80*top;SF.st='ride';SF.stT=0;r.ph=0;r.V=wv.c+1.2;r.vp=3.6;r.vu=-2.2;r.th=-.95;r.sp=1;r.charge=0;r.body='stand';if(late)trick('Late drop');if(!SF.bot)sfx('swoosh');fan(r,8)}
    else if(r.u>.97*top){if(r.b>-.1)return wipe('pitch');SF.st='missed';SF.stT=0;if(!SF.bot)callOut('Too late','Press '+(PHONE?'Stand up':'Space')+' as the board starts to slide')}}
  else if(SF.st=='ride')rideStep(dt,I);
  else if(SF.st=='air')airStep(dt,I);
  else if(SF.st=='wipe'&&SF.stT>1.35){floatUp(r,dt);if(SF.stT>2.6)showResult()}
  else if(SF.st=='wipe'){r.vy-=9*dt;r.wx+=r.vx*dt;r.vx*=1-dt*.7;r.y+=r.vy*dt;const s=wv.X-r.wx,y=landAt(s,r.p).y;if(r.y<y-.7){r.y=y-.7;r.vy*=.5;r.under=true}r.s=s}
  else if(SF.st=='out'){r.x=r.x2??=r.wx;r.x2-=(SF.end=='shore'?wv.c*Math.max(0,1-SF.stT*.6):wv.c*.25*Math.max(0,1-SF.stT))*dt;r.s=wv.X-r.x2;const y=yAt(r.s,r.p);r.y=lerp(r.y,y,Math.min(1,dt*7));r.V*=1-dt*1.2;r.body=SF.stT>1.3?'sit':'stand';if(SF.stT>2.6)showResult()}}
function floatUp(r,dt){if(r.x2==null){r.x2=r.wx;r.y=r.y-.5}r.under=false;r.body='sit';r.s=wv.X-r.x2;r.b=bAt(r.p);const y=yAt(r.s,r.p)+(r.b>2&&Math.abs(r.s)<3*wv.H?.12*wv.H:0);r.y=lerp(r.y,y,Math.min(1,dt*5))}
/* small spray along the rail while riding, more when leaning hard */
function spill(r,dt){const q=Math.abs(r.turn);r.spT=(r.spT||0)+dt*(8+q*r.V*6)*(PHONE?.5:1);while(r.spT>1){r.spT--;const a=Math.random();puff(0,r.wx-vF.x*.8+rn(.12),r.y+.05,r.wz-vF.z*.8+rn(.12),-vF.x*(1+a*2)+rn(.8)-wv.c*.3,.7+q*2.6*a+rn(.3),-vF.z*(1+a*2)+rn(.8),.3+Math.random()*.35,.05,.22+q*.45*a,[.88,.93,.95],.30+.3*q,-6,1.2)}}

/* ---- placing the body and the board ---- */
function putRider(r,dt){const f=me(),g=SF.set.foot?-1:1,st=SF.st;let px,py,pz;
  if(st=='ride'||st=='catch'){const c=Math.cos(r.th)*.72,s=Math.sin(r.th)*.72;surfAt(r.p,r.u,vA);surfAt(r.p+c,r.u+s,vB);surfAt(r.p-c,r.u-s,vC);surfAt(r.p+s*.35,r.u-c*.35,vD);surfAt(r.p-s*.35,r.u+c*.35,vL);vF.subVectors(vB,vC).normalize();vL.sub(vD).normalize();vN.crossVectors(vF,vL).multiplyScalar(wv.dir);if(vN.lengthSq()<.01)vN.copy(UP);vN.normalize();vB.add(vC).multiplyScalar(.5);vX.subVectors(vB,vA);vA.lerp(vB,vX.dot(vN)<0?0:.8);px=vA.x;py=vA.y;pz=vA.z}
  else if(st=='air'){px=wv.X-r.s;py=r.y;pz=wv.z0+wv.dir*r.p;const c=Math.cos(r.th),s=Math.sin(r.th);vF.set(s*.8,clamp(r.vy*.12,-.5,.6),wv.dir*c).normalize();vL.set(c,0,-wv.dir*s);vN.crossVectors(vF,vL).multiplyScalar(wv.dir).normalize();if(vN.y<0)vN.negate();vN.addScaledVector(vL,-.35).normalize()}
  else if(st=='wipe'&&r.x2==null){px=r.wx;py=r.y;pz=r.wz;const a=SF.stT*7;vF.set(Math.sin(a),Math.cos(a*.7),Math.cos(a)).normalize();vL.set(0,1,0);vN.crossVectors(vF,vL).normalize()}
  else{px=r.x2??r.x;py=r.y;pz=wv.z0+wv.dir*r.p;const s=wv.X-px,y1=yAt(s+.7,r.p),y0=yAt(s-.7,r.p),tw=st=='wait'&&r.pad<.5?0:1;const fx=-1;vF.set(fx,clamp((y1-y0)/1.4,-.7,.7),st=='out'?wv.dir*Math.max(0,1.2-SF.stT):0).normalize();vN.set(0,1,0);vL.crossVectors(vN,vF)}
  const tum=st=='wipe'&&r.x2==null;r.wx=px;r.wz=pz;if(!tum){vL.crossVectors(vN,vF).normalize().multiplyScalar(wv.dir)}   // vL points up the wave
  const roll=st=='ride'?r.turn*.45:0;vZ.copy(vF);vU.copy(vN).addScaledVector(vL,roll);vU.addScaledVector(vZ,-vU.dot(vZ)).normalize();vX.crossVectors(vU,vZ);mB.makeBasis(vX,vU,vZ);qB.setFromRotationMatrix(mB);
  if(!sBoard)return;sBoard.visible=!(tum&&SF.stT>1.1);sBoard.position.set(px,py,pz).addScaledVector(vU,.045);if(tum){sBoard.position.y+=.6*Math.sin(Math.min(1,SF.stT)*3.1);sBoard.position.x-=.6}sBoard.quaternion.copy(qB);if(r.k&&st=='ride')sBoard.position.y-=.03*r.k;glue(r.gb||={},sBoard.position,sBoard.quaternion,dt);
  const w=f.wv||={p:new T.Vector3,q:new T.Quaternion,look:0};vA.set(px,py,pz);vB.copy(vN);r.ph=Math.min(1,(r.ph||0)+dt*2.4);const body=r.body;
  if(body=='stand'||body=='flail'){vU.copy(vN).multiplyScalar(r.in?.9:.55).addScaledVector(UP,.62).addScaledVector(vL,r.turn*.62);if(st=='air')vU.copy(vN).addScaledVector(UP,.3);if(body=='flail')vU.set(Math.sin(SF.stT*5),Math.cos(SF.stT*5),.3);vX.copy(vF).multiplyScalar(g);vU.normalize();vU.addScaledVector(vX,-vU.dot(vX)).normalize();if(body=='stand')duck(r,px,py,pz,dt);vZ.crossVectors(vX,vU);mB.makeBasis(vX,vU,vZ);qP.setFromRotationMatrix(mB);vD.set(px,py,pz).addScaledVector(vN,.085);
    w.q.copy(qP);w.p.copy(vD)}
  else{mB.makeBasis(vX.crossVectors(vN,vF).normalize(),vU.crossVectors(vF,vX).normalize(),vF);qP.setFromRotationMatrix(mB);if(body=='prone'){qP.multiply(qB.setFromAxisAngle(X1,Math.PI/2));w.p.set(px,py,pz).addScaledVector(vF,-.95).addScaledVector(vN,.19)}else w.p.set(px,py-.42,pz).addScaledVector(vF,-.12);w.q.copy(qP)}glue(r.gw||={},w.p,w.q,dt);
  const deep=r.lean>.15||r.in||r.tight?1:st=='air'?.95:.38+Math.abs(r.turn)*.38+r.charge*.5-r.k*.25+(1-r.ph)*.5;r.crouch=lerp(r.crouch,clamp(deep,.15,1),Math.min(1,dt*7));Object.assign(w,{body,c:r.crouch,g,turn:r.turn,grab:st=='air'&&r.grabbing?1:0,t:SF.T,stall:st=='ride'&&SF.I?.down?1:0,look:body=='stand'?g*.85:0,air:st=='air'?1:0});f.hide=tum&&r.under&&SF.stT>.5;f.act='stand';f.go=0;f.mix=0;f.down=0;
  wu.rp.value.set(px,py+.75,pz);wu.ron.value=/ride|air|catch/.test(st)?1:0}
/* no snapping: when a place or a turn changes in one step, the step is spread over the next moments */
const Q1=new T.Quaternion,Q2=new T.Quaternion,Q0=new T.Quaternion,vE=new T.Vector3;
function glue(g,p,q,dt){if(!g.p){g.p=p.clone();g.q=q.clone();g.v=new T.Vector3;g.o=new T.Vector3;g.r=new T.Quaternion;return}
  vE.copy(g.p).addScaledVector(g.v,dt).sub(p);if(vE.length()>.03+dt*1.2&&!(g.j&&p.distanceTo(g.p)<dt*22)){g.o.add(vE);g.j=1}else{g.v.subVectors(p,g.p).divideScalar(Math.max(dt,.001));g.j=0}const a=g.q.angleTo(q);if(a>.03+dt*7){Q1.copy(g.r).multiply(g.q);g.r.copy(Q1).multiply(Q2.copy(q).invert())}
  g.p.copy(p);g.q.copy(q);const k=Math.exp(-dt*8);g.o.multiplyScalar(k);const big=g.r.angleTo(Q0);if(big>1e-4)g.r.slerp(Q0,Math.min(1-k,dt*6.5/big));p.add(g.o);q.premultiply(g.r)}
/* under the lip the surfer leans to the middle of the tube, just enough to keep the head dry. Uses and changes vU, the way the body points. */
function duck(r,px,py,pz,dt){const b=bAt(r.p),H=wv.H,bn=bend(r.p),hh=1.70-.62*r.crouch;let need=0;/* would the head of somebody standing up touch the roof? then stay low */r.tight=b>-.3&&b<3&&[1.1,1.45,1.8].some(h=>airAt((wv.X-px-vU.x*h-bn)/H,(py+vU.y*h-SEA0)/H,b)<.2);if(b>-.7&&b<3){vE.set(wv.X-bn-.44*H-px,SEA0+.42*H-py,0).normalize();vE.addScaledVector(vX,-vE.dot(vX)).normalize();for(;need<1;need+=.125){vC.copy(vU).lerp(vE,need).normalize();if(airAt((wv.X-px-vC.x*hh-bn)/H,(py+vC.y*hh-SEA0)/H,b)>.26)break}}
  const k=r.lean||0;r.lean=need>k?Math.min(need,k+dt*9):Math.max(need,k-dt*2.2);if(r.lean>.01)vU.lerp(vE,r.lean).normalize()}
const setQ=(A,k,x,y,z)=>{EU.set(x,y,z,'YXZ');QT.setFromEuler(EU);A[k*4]=QT.x;A[k*4+1]=QT.y;A[k*4+2]=QT.z;A[k*4+3]=QT.w},EU=new T.Euler,QT=new T.Quaternion;
/* poses melt into each other instead of switching */
function ridePose(w,A){poseOf(w,A);const L=w.A,k=1-Math.exp(-Math.max(0,Math.min(.1,w.t-w.at))*11);w.at=w.t;if(!L){w.A=Float32Array.from(A.subarray(0,PF));return}
  for(let j=0;j<PQ;j++){const o=j*4,s=L[o]*A[o]+L[o+1]*A[o+1]+L[o+2]*A[o+2]+L[o+3]*A[o+3]<0?-1:1;let n=0;for(let i=o;i<o+4;i++){L[i]+=(A[i]*s-L[i])*k;n+=L[i]*L[i]}n=Math.sqrt(n)||1;for(let i=o;i<o+4;i++)A[i]=L[i]/=n}
  for(let j=0;j<PD;j++){const o=PQ*4+j*3;let n=0;for(let i=o;i<o+3;i++){L[i]+=(A[i]-L[i])*k;n+=L[i]*L[i]}n=Math.sqrt(n)||1;for(let i=o;i<o+3;i++)A[i]=L[i]/=n}for(let i=PF-3;i<PF;i++)A[i]=L[i]+=(A[i]-L[i])*k}
function poseOf(w,A){
  for(let k=0;k<11;k++)setQ(A,k,0,0,0);A[PF-3]=A[PF-2]=A[PF-1]=0;
  if(w.body=='sit'){setD(A,4,.50,-.28,.82);setD(A,5,.10,-1,.05);setD(A,6,-.50,-.28,.82);setD(A,7,-.10,-1,.05);setD(A,0,.22,-.92,.36);setD(A,1,-.05,-.70,.70);setD(A,2,-.22,-.92,.36);setD(A,3,.05,-.70,.70);setQ(A,2,.12,0,0);return}
  if(w.body=='prone'){const a=w.t*6.5;for(const[k,s]of[[0,0],[2,Math.PI]]){const q=a+s,e=k?-1:1;setD(A,k,e*.42,Math.cos(q),Math.sin(q)*.8+.12);setD(A,k+1,e*.10,Math.cos(q+.45),Math.sin(q+.45)*.9+.2)}setQ(A,1,-.12,0,0);setQ(A,2,-.18,0,0);setQ(A,3,-.45,0,0);setQ(A,4,-.6,0,0);setD(A,4,.10,-1,0);setD(A,5,.02,-1,-.05);setD(A,6,-.10,-1,0);setD(A,7,-.02,-1,-.05);return}
  if(w.body=='flail'){const a=w.t*11;for(const[k,e]of[[0,1],[2,-1]]){setD(A,k,e*.7,Math.sin(a+k),Math.cos(a*.8+k));setD(A,k+1,e*.4,Math.sin(a*1.2+k+1),Math.cos(a+k))}setD(A,4,.5,-.6,.5*Math.sin(a));setD(A,5,.1,-.8,-.6);setD(A,6,-.5,-.5,-.5*Math.sin(a));setD(A,7,-.1,-.8,-.5);setQ(A,1,.3,0,.2);setQ(A,2,.5,0,.3);return}
  /* standing sideways, knees bent, chest turned to where the board goes, arms out for balance */
  const c=w.c,g=w.g,m=Math.sin(w.t*2.3)*.05,q=w.turn*g,L=(k,x,y,z)=>setD(A,g>0?k:k^2,x*g,y,z),K=(k,x,y,z)=>setD(A,g>0?k:k==4?6:k==5?7:k==6?4:5,x*g,y,z),tw=g*(.42+.35*c*.5);
  setQ(A,0,.10+.22*c,tw*.25,0);setQ(A,1,.20+.42*c,tw*.55,-q*.12);setQ(A,2,.24+.50*c-w.stall*.25,tw,-q*.18);setQ(A,3,.05+.25*c,tw,0);setQ(A,4,-.05+.10*c,tw*1.1,0);setQ(A,5,.2*c,tw*.8,0);setQ(A,6,.2*c,tw*.8,0);
  for(const e of[7,8,9,10])setQ(A,e,0,g*(e<9==g>0?.35:.05),0);
  K(4,.66,-lerp(.95,.34,c),.22+.50*c);K(5,.14,-1,-.26-.52*c);K(6,-.60,-lerp(.95,.40,c),.26+.46*c);K(7,-.26+.34*c,-1,-.22-.46*c);
  L(0,.86,-.30+m+.25*w.turn,.42);L(1,.82,.10-m+.3*w.turn,.55);L(2,-.88,-.12-m-.25*w.turn,.30+.15*c);L(3,-.58,.30+m,.72);
  if(w.stall){L(2,-.80,-.35,-.45);L(3,-.55,-.70,-.35)}if(w.grab){L(2,-.12,-.95,.40);L(3,.05,-.98,.12)}}

/* ---- cameras: behind, photographer in the water, drone, rider's eyes ---- */
const CAMS=['Behind','Photographer','Drone','Rider view'];
function surfCam(dt){const r=SF.r;if(!r)return;const H=wv.H,w=me().wv,st=SF.st,rep=st=='replay',n=rep?(SF.repT%9<5?1:SF.repT%9<7?2:0):SF.demo?1:SF.set.cam,B=bAt(r.p),s0=r.s-bend(r.p);let pc,sc,yc,ta=1.0,lp=0,fov=60,fx=null;
  if(st=='wait'||st=='missed'||st=='catch'){const k=clamp((r.s-2*H)/26,0,1);pc=r.p-(4.0+2*k);sc=r.s+lerp(5.6,6.5,k);yc=SEA0+1.25+.35*H*(1-k)+.4;ta=.75+(1-k)*.4;lp=.8;fov=58}
  else if(st=='wipe'||st=='out'||st=='result'){fx=true;ta=.5}
  /* behind: outside the wave on the open face, and the same path runs on into the middle of the tube, so there is never a cut */
  else if(n==0){pc=Math.max(r.p-4.3,Math.min(r.p-2.4,wv.P-1.6*wv.Lb));const k=ease(.0,.55,bAt(pc));const hi=ease(.55,.9,r.q||0)*ease(-.4,.0,B)*(1-ease(.4,.6,B));pc=lerp(pc,r.p-1.9,hi);const fall=ease(1.2,2.3,bAt(pc));sc=lerp(r.s+3.1,bend(pc)+lerp(.46,.62,fall)*H,k);yc=lerp(SEA0+1.35+.26*H,SEA0+lerp(.44,.20,fall)*H,k);ta=lerp(.95,.72,k);lp=lerp(1.4,2.4,k);fov=lerp(62,72,k)}
  /* from the water in front: for the tube it swims into the mouth of the wave and looks in */
  else if(n==1){const k=ease(-.25,.35,B),q=Math.sin(SF.T*.31)*.5+.5,d=r.p+4.6+q*1.6;pc=lerp(d,Math.max(r.p+3.4,wv.P+.10*wv.Lb),k);sc=lerp(bend(d)+Math.max(s0+1.6,.95*H)+1.1+q,bend(pc)+.62*H,k);yc=lerp(SEA0+.62+.12*H+chop(wv.X-sc,wv.z0+wv.dir*pc),SEA0+.40*H,k);ta=lerp(.95,.7,k);fov=lerp(56,58,k)}
  else if(n==2){const k=ease(-.25,.35,B);pc=lerp(r.p-1.5,Math.max(r.p+5,wv.P+.55*wv.Lb),k);sc=lerp(r.s+8.5,bend(pc)+.95*H,k);yc=lerp(SEA0+5+H*1.2,SEA0+.72*H,k);ta=.6;fov=58}
  else{pc=r.p;sc=r.s;yc=0;fov=82}
  if(n==3&&/ride|air/.test(st)){vA.set(0,1.42-.45*r.crouch,.02).applyQuaternion(w.q).add(w.p);eye.position.copy(vA);vF.set(0,0,1).applyQuaternion(sBoard.quaternion);const a=Math.atan2(-vF.x*.55,-(vF.z*.55+wv.dir*.75)),pi=clamp(vF.y*.45-.24,-.8,.35);if(SF.camK!='eyes'||SF.ya!==SF.ya)SF.cut=true;const k=SF.cut?1:Math.min(1,dt*6);SF.ya=SF.cut?a:SF.ya+wrap(a-SF.ya)*k;SF.pi=SF.cut?pi:lerp(SF.pi??pi,pi,k);eye.rotation.set(SF.pi,SF.ya,0);SF.cut=false;SF.camK='eyes';SF.fov=lerp(SF.fov,fov,.2);w.head=true;me().hide=true;return}
  const F=w.p;let cx,cz;if(fx){cx=F.x-6.5;cz=F.z+wv.dir*(n==1?4:-3.5);pc=(cz-wv.z0)*wv.dir;sc=wv.X-cx;yc=SEA0+Math.max(2.4+H*.3,1.15*H+.7)}else{cx=wv.X-sc;cz=wv.z0+wv.dir*pc}
  yc=Math.max(yc,yAt(sc,pc)+.42);vA.set(cx-F.x,yc-F.y,cz-F.z);const camK=(rep?'r':'')+n;if(SF.cut||camK!=SF.camK){SF.camOff.copy(vA);SF.camV.set(0,0,0);SF.lift=0;SF.cut=false;SF.camK=camK;SF.camAt.set(0,ta,wv.dir*lp)}else for(let i=0,h=dt/2,q=fx?3.5:7.5;i<2;i++){vC.subVectors(vA,SF.camOff).multiplyScalar(q*q).addScaledVector(SF.camV,-2*q);SF.camV.addScaledVector(vC,h);SF.camOff.addScaledVector(SF.camV,h)}   // a soft spring: it never starts or stops with a jolt
  SF.camAt.lerp(vB.set(0,ta,st=='result'&&!SF.demo&&innerWidth>innerHeight?3.2:wv.dir*lp),1-Math.exp(-dt*5));
  eye.position.copy(F).add(SF.camOff);const sh=st=='wipe'?Math.max(0,.5-SF.stT)*.12:0;eye.position.y+=rn(sh);
  /* last word: the eye is never inside the water */
  {const e=eye.position,p=(e.z-wv.z0)*wv.dir,b=bAt(p),s=(wv.X-e.x-bend(p))/H;const y0=e.y;if(s>-8.9&&s<7.9)for(let i=0;i<24&&airAt(s,(e.y-SEA0)/H,b)<.22;i++){const mid=b>.1&&s<1.3&&s>-.2&&e.y<SEA0+.8*H;if(mid)e.y+=(SEA0+lerp(.44,.20,ease(1.2,2.3,b))*H-e.y)*.2;else e.y+=.12}SF.lift=lerp(SF.lift||0,e.y-y0,1-Math.exp(-dt*9));e.y=y0+SF.lift}
  const dx=F.x+SF.camAt.x-eye.position.x,dy=F.y+SF.camAt.y-eye.position.y,dz=F.z+SF.camAt.z-eye.position.z;eye.rotation.set(Math.atan2(dy,Math.hypot(dx,dz)),Math.atan2(-dx,-dz),0);SF.fov=lerp(SF.fov,innerWidth<innerHeight?fov+14:fov,Math.min(1,dt*3))}

/* ---- watching a wave again ---- */
const snap=r=>{const w=me().wv,b=sBoard;return{X:wv.X,P:wv.P,cap:wv.cap,t:wv.t,r:[r.p,r.u,r.s,r.y,r.wx,r.wz,r.th,r.turn,r.V,r.crouch,r.tube],in:r.in,st:SF.st,hide:me().hide&&SF.set.cam!=3,bp:b.position.toArray(),bq:b.quaternion.toArray(),bv:b.visible,p:w.p.toArray(),q:w.q.toArray(),w:{body:w.body,c:w.c,g:w.g,turn:w.turn,grab:w.grab,t:w.t,stall:w.stall,look:w.look,air:w.air}}};
function replayStep(dt){SF.repT+=dt;SF.T+=dt;const i=Math.floor(SF.repT*SF.recHz),q=SF.rec[i];if(!q){SF.st='result';SF.cut=true;$('#sfEnd').style.display='grid';return}const r=SF.r,w=me().wv;[r.p,r.u,r.s,r.y,r.wx,r.wz,r.th,r.turn,r.V,r.crouch,r.tube]=q.r;r.in=q.in;for(const k of['X','P','cap','t'])wv[k]=q[k];sBoard.position.fromArray(q.bp);sBoard.quaternion.fromArray(q.bq);sBoard.visible=q.bv;w.p.fromArray(q.p);w.q.fromArray(q.q);Object.assign(w,q.w);me().hide=q.hide;bike.x=r.wx;bike.z=r.wz;me().x=r.wx;me().z=r.wz;wu.rp.value.set(r.wx,r.y+.75,r.wz);vF.set(0,0,1).applyQuaternion(sBoard.quaternion);trailStep(dt,q.st=='ride'?r:null);if(q.st=='ride')spill(r,dt);surfSound();waveSync()}

/* ---- the sea in your ears ---- */
let sHiss=null;
function surfSound(){if(!ac||ac.state!='running'||!nb)return;if(!sHiss||sHiss.ac!=ac){const mk=(f,q,ty)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;s.loop=true;b.type=ty;b.frequency.value=f;b.Q.value=q;g.gain.value=0;s.connect(b).connect(g).connect(ac.destination);s.start(0,Math.random());return{b,g}};sHiss={ac,h:mk(2400,.5,'bandpass'),r:mk(260,.4,'lowpass')}}
  if(ac.currentTime-(SF.sT||0)<.08&&ac.currentTime>=(SF.sT||0))return;SF.sT=ac.currentTime;const r=SF.r,on=SF.on&&!SF.paused&&r,m=SF.demo?.4:1,rd=SF.st=='ride'||SF.st=='replay',near=r?clamp(1+(r.b??-3)/3,0,1.3):0;glide(sHiss.h.g.gain,on&&rd?m*(.012+Math.min(.075,r.V*.0038)+Math.abs(r.turn)*.05):0,.09);glide(sHiss.h.b.frequency,r?.in?1300:1700+(r?.V||0)*90,.15);glide(sHiss.r.g.gain,on?m*(.03+near*.20+(r.in?.16:0)):0,.25);glide(sHiss.r.b.frequency,r?.in?190:300+near*260,.3)}
