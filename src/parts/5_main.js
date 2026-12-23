/* ===== 5. BIKE, CAMERA AND SCREEN ===== */
const bike={fuel:1,push:0,x:0,z:0,h:Math.PI,v:0,steer:0,lean:0,y:0,crank:0,lit:1};
let mode='intro',from=null,t0=0,token=0,cur='surfers',raw=null,look=0,pitch=0,drag=null,touch={x:0,y:0};const keys={};
addEventListener('keydown',e=>{if(e.repeat&&/Key[MBRQ]/.test(e.code))return;keys[e.code]=1;if(/Arrow|Space/.test(e.code)&&mode!='intro')e.preventDefault();if(mode!='ride')return;
  if(e.code=='KeyM')toggleMap();if(e.code=='KeyB')ring();if(e.code=='KeyT')again();if(e.code=='KeyL'){lightTo(light=='day'?'sunrise':'day');toast(LIGHTS[light].name+' light','Press L to change')}if(e.code=='Escape'&&$('#big').style.display=='grid')toggleMap();if(e.code=='KeyR'&&!bike.flip){bike.flip=Math.PI;bike.v=0}if(e.code=='KeyQ'){quality=(quality+1)%3;auto=false;size();toast(['Low','Standard','High'][quality]+' picture quality','Press Q to change')}});
addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,l:look,p:pitch,t:e.pointerType!='mouse'};canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(drag.t)touch={x:Math.sign(dx)*Math.pow(clamp((Math.abs(dx)-6)/80,0,1),1.3),y:0};else{look=drag.l-dx*.004;pitch=clamp(drag.p+dy*.003,-.7,1)}};
canvas.onpointerup=canvas.onpointercancel=()=>{drag=null;touch={x:0,y:0}};
function blocked(x,z){if(Math.abs(x)>W.hx-15||Math.abs(z)>W.hz-15)return true;const n=W.near(x,z,r=>r.k>0),on=n&&n.edge<0;
  if(life)for(const k of life.cars){if(!k.r)continue;const a=x-k.x,b=z-k.z,f=a*Math.sin(k.h)+b*Math.cos(k.h),s=a*Math.cos(k.h)-b*Math.sin(k.h);if(Math.abs(f)<2.5&&Math.abs(s)<1.15)return true}
  if(life?.tram)for(const t of life.tram.cars){const a=x-t.position.x,b=z-t.position.z,h=t.rotation.y;if(Math.abs(a*Math.sin(h)+b*Math.cos(h))<6.2&&Math.abs(a*Math.cos(h)-b*Math.sin(h))<1.6)return true}
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const o of W.solid.get(hash(x+i*5,z+j*5))||[]){const a=x-o[0],b=z-o[1];if(o[2]){if(a*a+b*b<o[2]*o[2])return true}else if(Math.abs(a*Math.sin(o[3])+b*Math.cos(o[3]))<2.45&&Math.abs(a*Math.cos(o[3])-b*Math.sin(o[3]))<1.05)return true}
  if(W.inside(x,z))return!on;if(W.wet(x,z)&&!on){const d=W.shoreAt(z)-x;return d<-5||d>3&&!((W.near(x,z)?.edge??9)<.5)}return false}
function ride(dt){
  if(bike.flip>0){const a=Math.min(bike.flip,dt*5);bike.h+=a;bike.flip-=a;bike.v=0;return}
  if((Math.abs(bike.x)>W.hx-22||Math.abs(bike.z)>W.hz-22)&&!(bike.edge>U.t.value)){bike.edge=U.t.value+8;toast('Edge of the map','Press R to turn around')}
  const b=keys.KeyS||keys.ArrowDown||keys.Space||pad.stop?1:0,f=keys.KeyW||keys.ArrowUp||pad.go&&!b?1:0,tn=(keys.KeyA||keys.ArrowLeft?1:0)-(keys.KeyD||keys.ArrowRight?1:0)-touch.x;
  const soft=W.sand(bike.x,bike.z)&&!((W.near(bike.x,bike.z)?.edge??9)<0),fast=f>0&&(keys.ShiftLeft||keys.ShiftRight||pad.fast)&&(bike.push?bike.fuel>0:bike.fuel>.2);bike.push=fast;bike.fuel=clamp(bike.fuel+(fast?-dt/8:dt/(f?11:7)),0,1);const top=(fast?14:9)*(soft?.42:1);   // sprinting uses up energy, easing off brings it back
  if(f&&bike.v<top)bike.v+=f*3.2*dt*(1-Math.max(0,bike.v)/(top*1.15));else bike.v-=Math.sign(bike.v)*Math.min(Math.abs(bike.v),(soft?3:.45)*dt);
  if(b)bike.v=bike.v>.1?Math.max(0,bike.v-9*dt):pad.stop?0:Math.max(-1.5,bike.v-2*dt);
  bike.steer+=(tn-bike.steer)*Math.min(1,dt*6);const rate=bike.steer*Math.min(1.5,3.4/(1+Math.abs(bike.v)*.28))*Math.min(1,Math.abs(bike.v)/1.6)*Math.sign(bike.v||1);bike.h+=rate*dt;
  if(!tn&&bike.v>2){const e=W.near(bike.x,bike.z,r=>r.k>=2);if(e&&e.edge<0){let d=turn(0,e.h-bike.h,1);if(Math.abs(d)>Math.PI/2)d-=Math.sign(d)*Math.PI;if(Math.abs(d)<.4)bike.h+=d*Math.min(1,dt*1.3)}}   // hands off the bars: drift back in line with the street
  bike.lean+=(-rate*bike.v*.05-bike.lean)*Math.min(1,dt*5);
  const dx=Math.sin(bike.h)*bike.v*dt,dz=Math.cos(bike.h)*bike.v*dt,s=Math.sign(bike.v)*.9,nx=Math.sin(bike.h)*s,nz=Math.cos(bike.h)*s;
  if(!(f||b)||Math.hypot(bike.x-(bike.ax??1e9),bike.z-bike.az)>1.5){bike.ax=bike.x;bike.az=bike.z;bike.jam=0}else bike.jam+=dt;   // pedalling for 3 seconds without getting anywhere means wedged: squeeze through
  const free=(bike.jam>3||blocked(bike.x,bike.z))&&!W.inside(bike.x+dx,bike.z+dz)&&Math.abs(bike.x+dx)<W.hx-14&&Math.abs(bike.z+dz)<W.hz-14;   // never trapped: if something is already on top of you, you can ride out of it
  let slid=false;if(!free&&!b&&bike.v>.3&&blocked(bike.x+dx+nx,bike.z+dz+nz)){const s0=tn?Math.sign(tn):bike.side||1;   // something in the way: glide round it instead of stopping dead
    for(const a of[.3,.6,.95,1.3]){for(const s of[s0,-s0]){const h=bike.h+a*s,q=bike.v*dt*Math.cos(a)+.05,X=Math.sin(h),Z=Math.cos(h);if(blocked(bike.x+X*(q+.9),bike.z+Z*(q+.9))||blocked(bike.x+X*(q+1.8),bike.z+Z*(q+1.8)))continue;bike.x+=X*q;bike.z+=Z*q;bike.h+=a*s*Math.min(1,dt*4);bike.v=Math.max(2.2,bike.v*(1-a*1.6*dt));bike.side=s;slid=true;break}if(slid)break}}
  if(slid);else if(free||!blocked(bike.x+dx+nx,bike.z+dz+nz)){bike.x+=dx;bike.z+=dz}else if(!blocked(bike.x+dx+nx,bike.z)){bike.x+=dx*.6;bike.v*=1-2*dt}else if(!blocked(bike.x,bike.z+dz+nz)){bike.z+=dz*.6;bike.v*=1-2*dt}else bike.v*=.1;
  if(f)bike.crank+=bike.v*dt*1.5;const e=W.near(bike.x,bike.z,r=>r.k>=2),up=e&&e.edge>0&&e.edge<4?.15:0;bike.y+=(up-bike.y)*Math.min(1,dt*14);
  for(const o of W.finds)if(!o.got&&Math.hypot(o.sx-bike.x,o.sz-bike.z)<9){o.got=true;const c=W.finds.filter(f=>f.got).length;toast(o.name,W.isSketch&&o.tip!=322.5?`Found ${c} of ${W.finds.length}`:`About ${Math.round(o.tip)} m tall. Found ${c} of ${W.finds.length}`);ring()}
}
/* sound */
let ac,surf,wind,town;
function sound(){try{ac=new AudioContext;const b=ac.createBuffer(1,ac.sampleRate*6,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.97+(Math.random()*2-1)*.03;d[i]=l*6}
  const mk=(f,t='lowpass')=>{const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;s.loop=true;s.playbackRate.value=.9+Math.random()*.2;q.type=t;q.frequency.value=f;g.gain.value=0;s.connect(q).connect(g).connect(ac.destination);s.start();return g};surf=mk(700);wind=mk(1800);town=mk(170)}catch{}}
function ring(){if(!ac)return;for(const[f,t]of[[2100,0],[2640,.01],[2100,.16],[2640,.17]]){const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+t;o.frequency.value=f;g.gain.setValueAtTime(.09,n);g.gain.exponentialRampToValueAtTime(.0001,n+.7);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+.8)}}
let tt;function toast(a,b){const t=$('#toast'),s=document.createElement('small');s.textContent=b;t.textContent=a;t.append(s);t.style.opacity=1;clearTimeout(tt);tt=setTimeout(()=>t.style.opacity=0,3500)}
/* maps */
const mini=$('#mini').getContext('2d');
function drawMini(){const s=.72,k=W.CW/(2*W.hx);mini.save();mini.fillStyle='#b8b39f';mini.fillRect(0,0,264,264);mini.translate(132,132);mini.rotate(bike.h+Math.PI);mini.scale(s/k,s/k);mini.translate(-W.px(bike.x),-W.pz(bike.z));mini.drawImage(W.map,0,0);if(race&&!race.done){const P=race.run.pts;mini.strokeStyle='#00a79d';mini.lineWidth=7*k/s;mini.lineJoin='round';mini.beginPath();for(let i=race.i;i<Math.min(P.length,race.i+60);i+=2)mini[i==race.i?'moveTo':'lineTo'](W.px(P[i].cx),W.pz(P[i].cz));mini.stroke();const g=P[race.run.gates[race.g]];mini.fillStyle='#ff5a36';mini.beginPath();mini.arc(W.px(g.cx),W.pz(g.cz),11*k/s,0,7);mini.fill()}
  else mini.fillStyle='#ff5a36';if(!race||race.done)for(const f of W.finds)if(!f.got){mini.beginPath();mini.arc(W.px(f.sx),W.pz(f.sz),8*k/s,0,7);mini.fill()}mini.restore();
  mini.fillStyle='#141a22';mini.beginPath();mini.moveTo(132,114);mini.lineTo(144,146);mini.lineTo(132,139);mini.lineTo(120,146);mini.fill()}
const bigC=$('#big canvas');let bigM=null;
function drawBig(){const w=Math.min(innerWidth-32,1100),h=innerHeight-100,q=Math.min(devicePixelRatio,2),v=Math.min(1500,2*W.hz),k=h/v,cw=Math.min(w,2*W.hx*k);bigC.width=cw*q;bigC.height=h*q;bigC.style.width=cw+'px';bigC.style.height=h+'px';
  const ox=clamp(bike.x-cw/k/2,-W.hx,W.hx-cw/k),oz=clamp(bike.z-v/2,-W.hz,W.hz-v);bigM={ox,oz,k};const c=bigC.getContext('2d');c.setTransform(q,0,0,q,0,0);const s=W.CW/(2*W.hx);c.drawImage(W.map,(ox+W.hx)*s,(oz+W.hz)*s,cw/k*s,v*s,0,0,cw,h);
  const X=x=>(x-ox)*k,Z=z=>(z-oz)*k,dot=(x,z,r,f)=>{c.fillStyle=f;c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.arc(X(x),Z(z),r,0,7);c.fill();c.stroke()},text=(t,x,y,sz=15)=>{c.font=`600 ${sz}px Figtree,sans-serif`;c.lineWidth=4;c.lineJoin='round';c.strokeStyle='#fff';c.strokeText(t,x,y);c.fillStyle='#141a22';c.fillText(t,x,y)};
  if(race&&!race.done){const P=race.run.pts;c.strokeStyle='#00a79d';c.lineWidth=6;c.lineJoin='round';c.beginPath();P.forEach((p,i)=>c[i?'lineTo':'moveTo'](X(p.cx),Z(p.cz)));c.stroke();race.run.gates.forEach((g,i)=>{if(i>=race.g)dot(P[g].cx,P[g].cz,6,'#ff5a36')})}
  const used=[],room=(x,y,w)=>!used.some(u=>Math.abs(u[0]-x)<(u[2]+w)/2+6&&Math.abs(u[1]-y)<19),seen=new Set;
  for(const f of W.finds){const x=X(f.sx),y=Z(f.sz);if(x<0||y<0||x>cw||y>h)continue;dot(f.sx,f.sz,7,f.got?'#0fa39c':'#ff5a36');c.font='600 15px Figtree,sans-serif';const w=c.measureText(f.name).width;let ty=y+5,tx=x+12+w>cw-4?x-w-12:x+12;for(let n=0;n<9&&!room(tx+w/2,ty,w);n++)ty+=(n%2?1:-1)*(n+1)*10;used.push([tx+w/2,ty,w]);text(f.name,tx,ty)}
  for(const r of W.roads){const n=r.t.name;if(!n||seen.has(n)||r.k<2&&!r.mall||r.L<60)continue;const p=W.at(r,r.L/2),x=X(p.x),y=Z(p.z);c.font='600 12px Figtree,sans-serif';const w=c.measureText(n).width;if(x<w/2+6||y<14||x>cw-w/2-6||y>h-8||!room(x,y,w))continue;seen.add(n);used.push([x,y,w]);text(n,x-w/2,y+4,12)}
  c.save();c.translate(X(bike.x),Z(bike.z));c.rotate(Math.PI-bike.h);c.fillStyle='#141a22';c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(0,-14);c.lineTo(10,11);c.lineTo(0,5);c.lineTo(-10,11);c.closePath();c.stroke();c.fill();c.restore()}
function toggleMap(){const on=$('#big').style.display!='grid';$('#big').style.display=on?'grid':'none';if(on)drawBig()}
bigC.onclick=e=>{if(race&&!race.done){toggleMap();toast('No jumping during a timed ride','Finish it, or press Just ride');return}const r=bigC.getBoundingClientRect(),x=bigM.ox+(e.clientX-r.left)/bigM.k,z=bigM.oz+(e.clientY-r.top)/bigM.k;let n=null;for(let d=0;d<=400&&!n;d+=25)for(let k=0;k<12;k++){const c=W.near(x+Math.cos(k*.524)*d,z+Math.sin(k*.524)*d,r=>r.k!=1);if(c&&Math.abs(c.x)<W.hx-20&&Math.abs(c.z)<W.hz-20&&!W.inside(c.x,c.z)&&(!n||Math.hypot(c.x-x,c.z-z)<Math.hypot(n.x-x,n.z-z)))n=c}
  if(n){bike.h=n.h;const o=n.r.k>=2?n.r.half*.35:0;bike.x=n.x+Math.cos(n.h)*o;bike.z=n.z-Math.sin(n.h)*o;bike.v=0;bike.flip=0;life.first=true;toggleMap()}};
$('#mini').onclick=toggleMap;$('#big').onclick=e=>{if(e.target!=bigC)toggleMap()};
$('#keys').innerHTML='<b>W</b> pedal &nbsp;<b>A</b> <b>D</b> steer &nbsp;<b>S</b> brake<br><b>Shift</b> sprint &nbsp;<b>R</b> turn around &nbsp;drag to look<br><b>M</b> map &nbsp;<b>B</b> bell &nbsp;<b>T</b> timed ride &nbsp;<b>L</b> light &nbsp;<b>Q</b> quality';
async function choose(id){const me=++token;cur=id;mode='intro';clearRace();$('#race').disabled=true;document.querySelectorAll('#places button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id==id));
  $('#go').disabled=true;$('#go').textContent='Loading the city';$('#src').textContent='Fetching streets and buildings. The first load can take up to a minute.';
  const r=await loadMap(id);if(me!=token)return;await new Promise(r=>setTimeout(r,30));if(r.sketch)cur='surfers';
  build(r.map,r.sketch?{...PLACES.surfers,start:[-28.0036,153.4308]}:PLACES[id],r.sketch);W.home={x:bike.x,z:bike.z};raw=r.sketch?null:r.map;
  if(r.sketch)document.querySelectorAll('#places button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id=='surfers'));
  $('#src').textContent=r.from+' ';if(raw){const b=document.createElement('button');b.textContent='Save map file';b.onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(raw)],{type:'application/json'}));a.download=cur+'.json';a.click()};$('#src').append(b)}
  $('#go').textContent='Getting ready';await new Promise(r=>setTimeout(r,30));wideAt.x=nearAt.x=undefined;await warm();if(me!=token)return;$('#go').disabled=false;$('#go').textContent='Get on the bike';const run=findRun(),b=store('best-'+cur+(W.isSketch?'-s':''));$('#race').disabled=!run;$('#goal').textContent=run?`Timed ride: ${(run.L/1000).toFixed(1)} km, 8 arches. `+(b?`Your best is ${clockText(b.t)}. `:'')+`Gold is ${clockText(run.gold)}.`:''}
for(const[id,p]of Object.entries(PLACES)){const b=document.createElement('button');b.textContent=p.name;b.dataset.id=id;b.onclick=()=>choose(id);$('#places').append(b)}
for(const[id,l]of Object.entries(LIGHTS)){const b=document.createElement('button');b.textContent=l.name;b.dataset.light=id;b.onclick=()=>lightTo(id);$('#lights').append(b)}
function lightTo(n){setLight(n);store('light',light);wideAt.x=nearAt.x=undefined;fresh=true;document.querySelectorAll('#lights button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.light==light))}
/* phones: the bike pedals by itself, drag to steer, two buttons */
const pad={go:PHONE,stop:0,fast:0};if(PHONE)document.body.classList.add('touch');
$('#stop').onclick=()=>{pad.go=!pad.go;pad.stop=!pad.go;$('#stop').textContent=pad.go?'Stop':'Go'};
$('#uturn').onclick=()=>{if(mode=='ride'&&!bike.flip){bike.flip=Math.PI;bike.v=0}};
{const b=$('#fast');b.onpointerdown=e=>{pad.fast=1;b.setPointerCapture(e.pointerId)};b.onpointerup=b.onpointercancel=()=>pad.fast=0;b.oncontextmenu=e=>e.preventDefault()}
const again=()=>{if(mode=='ride')startRace()};
$('#race').onclick=()=>{if(!W||!startRace())return;depart()};$('#again').onclick=()=>{again();$('#again').blur()};$('#free').onclick=()=>{clearRace();$('#free').blur()};$('#share').onclick=share;
$('#go').onclick=()=>{if(!W)return;clearRace();$('#go').blur();depart()};
function depart(){ac||sound();ac?.resume?.();from={p:cam.position.clone(),q:cam.quaternion.clone()};t0=U.t.value;mode='land';life.first=true;$('#intro').style.display='none'}

/* finishing: contact shadows, glow and film colour, done on the finished picture */
let baseFov=64,rush=0,quality=1,auto=true,scale=1,RT,AO,AOB,BL,BL2,H0,H1,fresh=true,fno=0;const fsq=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))),fcam=new T.OrthographicCamera(-1,1,1,-1,0,1);fsq.frustumCulled=false;
const VS='varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',pass=(u,f)=>new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'varying vec2 v;\n'+f,depthTest:false,depthWrite:false,toneMapped:false});
const DEP='uniform sampler2D d;uniform mat4 ip;float dz(vec2 u){return texture2D(d,u).r;}vec3 vp(vec2 u){vec4 p=ip*vec4(vec3(u,dz(u))*2.-1.,1.);return p.xyz/p.w;}';
const PJ={ip:{value:new T.Matrix4}},aoP=pass({fr:U.f,d:{value:null},ip:PJ.ip,px:{value:new T.Vector2},f:{value:1}},DEP+`uniform vec2 px;uniform float f,fr;
  void main(){vec3 p=vp(v);if(-p.z>260.){gl_FragColor=vec4(1.);return;}vec3 r=vp(v+vec2(px.x,0.))-p,l=p-vp(v-vec2(px.x,0.)),u=vp(v+vec2(0.,px.y))-p,b=p-vp(v-vec2(0.,px.y));vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(u.z)<abs(b.z)?u:b));
    vec2 cq=mod(floor(gl_FragCoord.xy),4.);float a=fract((cq.x*4.+cq.y)*.6180+fr*.382+.03)*6.283,o=0.,rad=mix(.9,3.2,smoothstep(12.,90.,-p.z)),s=clamp(rad*f/-p.z,.004,.16);
    for(int i=0;i<10;i++){float t=(float(i)+.6)/10.;a+=2.39996;vec2 q=v+vec2(cos(a)*px.x/px.y,sin(a))*s*t;vec3 w=vp(q)-p;float L=length(w);o+=max(0.,dot(w,n)/(L+.001)-.08)*smoothstep(rad*1.6,rad*.3,L);}
    gl_FragColor=vec4(vec3(clamp(1.-o/10.*2.1*smoothstep(260.,170.,-p.z),0.,1.)),1.);}`);
const abP=pass({m:{value:null},px:{value:new T.Vector2}},'uniform sampler2D m;uniform vec2 px;void main(){float a=0.;for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++)a+=texture2D(m,v+(vec2(float(i),float(j))-.5)*px).r;gl_FragColor=vec4(vec3(a/16.),1.);}');
/* Smoothing over time: every frame looks through a slightly different point of each pixel, and this pass follows each point of the
   city back to where it was in the last picture and averages. Leaves, railings, wires and shadow edges come out clean and steady. */
const SQ='vec3 sq(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}vec3 un(vec3 c){return c/max(1e-3,1.-max(c.r,max(c.g,c.b)));}';
const tP=pass({m:{value:null},ao:{value:null},h:{value:null},d:{value:null},iv:{value:new T.Matrix4},pv:{value:new T.Matrix4},cv:{value:new T.Matrix4},S:{value:new T.Vector2},O:{value:new T.Vector2},j:{value:new T.Vector2},cut:{value:1},on:{value:1}},`uniform highp sampler2D d;uniform sampler2D m,ao,h;uniform mat4 iv,pv,cv;uniform vec2 S,O,j;uniform float cut,on;`+SQ+`
  vec3 hist(vec2 u){vec2 p=u*O,c=floor(p-.5)+.5,f=p-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,q=(c+w2/w)/O,a=(c-1.)/O,b=(c+2.)/O;
    vec4 s=vec4(texture2D(h,vec2(q.x,a.y)).rgb,1.)*w.x*w0.y+vec4(texture2D(h,vec2(a.x,q.y)).rgb,1.)*w0.x*w.y+vec4(texture2D(h,q).rgb,1.)*w.x*w.y+vec4(texture2D(h,vec2(b.x,q.y)).rgb,1.)*w3.x*w.y+vec4(texture2D(h,vec2(q.x,b.y)).rgb,1.)*w.x*w3.y;return max(s.rgb/s.a,0.);}
  void main(){vec2 u=v+j,p=u*S,b=floor(p);vec3 c=vec3(0.),m1=vec3(0.),m2=vec3(0.),lo=vec3(9.),hi=vec3(0.);float W=0.,z=2.,am=1.;vec2 zu=u;
    for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 q=b+vec2(float(x),float(y))+.5,t=q/S;vec4 k4=texture2D(m,t);vec3 k=k4.rgb;am=min(am,k4.a);if(k!=k||k.r>1e5)k=vec3(0.);k=sq(max(k,0.));vec2 e=q-p;float w=exp(-3.4*dot(e,e)),dz=texture2D(d,t).r;c+=k*w;W+=w;m1+=k;m2+=k*k;lo=min(lo,k);hi=max(hi,k);if(dz<z){z=dz;zu=t;}}
    c/=W;m1/=9.;vec3 sd=sqrt(max(m2/9.-m1*m1,0.));
    vec4 g=iv*vec4(vec3(zu,z)*2.-1.,1.);g/=g.w;vec4 A=pv*g,B=cv*g;vec2 mv=(B.xy/B.w-A.xy/A.w)*.5,hv=v-mv;
    if(on>.5){float a=texture2D(ao,u).r;vec3 k=mix(vec3(1.),mix(vec3(.10,.12,.17),vec3(1.),a),.85);c=sq(un(c)*k);m1=sq(un(m1)*k);lo=sq(un(lo)*k);hi=sq(un(hi)*k);}
    float sp=length(mv*O),al=mix(.055,.14,smoothstep(.5,14.,sp));if(cut>.5||hv.x<0.||hv.y<0.||hv.x>1.||hv.y>1.)al=1.;
    vec3 k=hist(hv),e=max(sd*1.35,vec3(.004)),r=k-m1,ts=abs(r/e);float t=max(ts.r,max(ts.g,ts.b));if(t>1.){r/=t;al=max(al,min(.2,.06+.02*t));}float was=texture2D(h,hv).a,mov=am<.07?1.:am<.32?.5:0.;al=max(al,mov>.7?.62:mov>.2?.28:was>.2?.75:0.);   // cars, people, and the ground they just uncovered
   k=clamp(m1+r,lo,hi);if(k!=k)k=c;
    gl_FragColor=vec4(mix(k,c,al),mov);}`);
const brP=pass({m:{value:null},px:{value:new T.Vector2}},'uniform sampler2D m;uniform vec2 px;'+SQ+'void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec3 s=un(min(texture2D(m,v+(vec2(float(i%2),float(i/2))-.5)*px*2.).rgb,.97));c+=min(s,vec3(12.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.3,3.,l),1.);}');
const blP=pass({m:{value:null},dir:{value:new T.Vector2}},'uniform sampler2D m;uniform vec2 dir;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-6;i<=6;i++){float k=exp(-float(i*i)*.07);c+=texture2D(m,v+dir*float(i)).rgb*k;w+=k;}gl_FragColor=vec4(c/w,1.);}');
const fnP=pass({m:{value:null},gl:{value:null},px:{value:new T.Vector2},t:U.t,ex:{value:.98}},`uniform sampler2D m,gl;uniform vec2 px;uniform float t,ex;`+SQ+`
  vec3 aces(vec3 c){c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
  void main(){vec3 c=texture2D(m,v).rgb,n=texture2D(m,v+vec2(0.,px.y)).rgb,s=texture2D(m,v-vec2(0.,px.y)).rgb,e=texture2D(m,v+vec2(px.x,0.)).rgb,w=texture2D(m,v-vec2(px.x,0.)).rgb;
    vec3 lo=min(c,min(min(n,s),min(e,w))),hi=max(c,max(max(n,s),max(e,w))),sp=(hi-lo)*.18;c=un(clamp(c+(c-(n+s+e+w)*.25)*1.25,max(lo-sp,0.),min(hi+sp,.985)));
    c+=texture2D(gl,v).rgb*.13;c=aces(c*ex*1.55);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.06);c=mix(c,c*c*(3.-2.*c),.24);c=mix(c*vec3(.985,1.,1.03),c*vec3(1.02,1.,.97),smoothstep(.1,.8,l));
    c*=1.-.24*pow(length((v-.5)*vec2(1.05,.95))*1.32,2.6);c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy+fract(t)*61.,vec2(12.9898,78.233)))*43758.5)-.5)*.0045;gl_FragColor=vec4(c,1.);}`);
const kill=L=>L.forEach(r=>{r?.depthTexture?.dispose();r?.dispose()});let OW=2,OH=2;
/* the city is drawn at `scale` of the window size and rebuilt to full size by the smoothing pass, so slower computers stay fluid */
function sizeRT(){const X=Math.max(2,Math.round(OW*scale)),Y=Math.max(2,Math.round(OH*scale)),k=quality>1?1:2;kill([RT,AO,AOB]);RT=new T.WebGLRenderTarget(X,Y,{type:T.HalfFloatType,samples:[0,2,4][quality],depthTexture:new T.DepthTexture(X,Y,T.UnsignedIntType)});
  AO=new T.WebGLRenderTarget(X/k|0,Y/k|0,{depthBuffer:false});AOB=AO.clone();aoP.uniforms.px.value.set(1/X,1/Y);abP.uniforms.px.value.set(1/AO.width,1/AO.height);tP.uniforms.S.value.set(X,Y)}
function size(){const w=innerWidth,h=innerHeight,p=[Math.min(devicePixelRatio,1),Math.min(devicePixelRatio,1.5),Math.min(devicePixelRatio,2)][quality];R.setPixelRatio(p);R.setSize(w,h,false);OW=Math.max(2,Math.round(w*p));OH=Math.max(2,Math.round(h*p));scale=quality==1?Math.min(1,1.25/p):quality?1:.7;
  kill([H0,H1,BL,BL2]);const o={type:T.HalfFloatType,depthBuffer:false};H0=new T.WebGLRenderTarget(OW,OH,o);H1=new T.WebGLRenderTarget(OW,OH,o);BL=new T.WebGLRenderTarget(OW>>2,OH>>2,o);BL2=new T.WebGLRenderTarget(OW>>2,OH>>2,o);sizeRT();fresh=true;
  brP.uniforms.px.value.set(1/OW,1/OH);fnP.uniforms.px.value.set(1/OW,1/OH);tP.uniforms.O.value.set(OW,OH);cam.aspect=w/h;cam.fov=baseFov=cam.aspect<1?80:64;cam.updateProjectionMatrix()}
addEventListener('resize',size);
const draw=(mt,to)=>{fsq.material=mt;R.setRenderTarget(to);R.render(fsq,fcam)},halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r},VPM=new T.Matrix4,lastP=new T.Vector3;
function paint(){R.info.reset();clock(true);const on=quality>0,t=tP.uniforms,e=cam.projectionMatrix.elements,jx=(halton(fno%16+1,2)-.5)/RT.width,jy=(halton(fno%16+1,3)-.5)/RT.height;U.f.value=fno%64;sun.shadow.radius=fno%64+(sun.shadow.camera.right>200?.03:.136);sun3.shadow.radius=fno%64+.03;fno++;
  if(cam.position.distanceTo(lastP)>14)fresh=true;lastP.copy(cam.position);cam.matrixWorldInverse.copy(cam.matrixWorld).invert();VPM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);if(fresh)t.cv.value.copy(VPM);t.pv.value.copy(t.cv.value);t.cv.value.copy(VPM);
  e[8]-=jx*2;e[9]-=jy*2;t.j.value.set(jx,jy);PJ.ip.value.copy(cam.projectionMatrix).invert();t.iv.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).invert();
  R.setRenderTarget(RT);R.render(scene,cam);e[8]+=jx*2;e[9]+=jy*2;
  if(on){aoP.uniforms.d.value=RT.depthTexture;aoP.uniforms.f.value=cam.projectionMatrix.elements[5]*.5;draw(aoP,AO);abP.uniforms.m.value=AO.texture;draw(abP,AOB)}
  t.m.value=RT.texture;t.ao.value=AOB.texture;t.d.value=RT.depthTexture;t.h.value=H0.texture;t.on.value=on?1:0;t.cut.value=fresh?1:0;fresh=false;draw(tP,H1);[H0,H1]=[H1,H0];
  brP.uniforms.m.value=H0.texture;draw(brP,BL);blP.uniforms.m.value=BL.texture;blP.uniforms.dir.value.set(1.6/BL.width,0);draw(blP,BL2);blP.uniforms.m.value=BL2.texture;blP.uniforms.dir.value.set(0,1.6/BL.height);draw(blP,BL);
  fnP.uniforms.m.value=H0.texture;fnP.uniforms.gl.value=BL.texture;draw(fnP,null);clock(false)}
/* ask the graphics card how long each picture took (most Chrome and Edge browsers allow it) */
const GL=R.getContext(),TQ=GL.getExtension('EXT_disjoint_timer_query_webgl2'),asked=[];let gpu=0,gpuN=0,gpuLast=0;
function clock(on){if(!TQ)return;if(on){while(asked.length&&GL.getQueryParameter(asked[0],GL.QUERY_RESULT_AVAILABLE)){const q=asked.shift(),v=GL.getQueryParameter(q,GL.QUERY_RESULT)/1e6;GL.deleteQuery(q);if(v>0&&v<200&&!GL.getParameter(TQ.GPU_DISJOINT_EXT)){gpuLast=v;gpu=gpuN++?lerp(gpu,v,.1):v}}
  if(asked.length<8){const q=GL.createQuery();GL.beginQuery(TQ.TIME_ELAPSED_EXT,q);asked.push(q);clock.on=true}}else if(clock.on){GL.endQuery(TQ.TIME_ELAPSED_EXT);clock.on=false}}
/* get everything onto the graphics card before the ride starts, so nothing has to load while you pedal */
async function warm(){const v=[];scene.traverse(o=>{if(o.isMesh&&!o.material.isShaderMaterial){v.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false}});R.setRenderTarget(RT);
  try{await Promise.race([R.compileAsync(scene,cam),new Promise(r=>setTimeout(r,9000))]);const t=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType});sun.shadow.needsUpdate=sun2.shadow.needsUpdate=true;R.setRenderTarget(t);R.render(scene,cam);t.dispose()}finally{for(const[o,a,b]of v){o.visible=a;o.frustumCulled=b}R.setRenderTarget(null)}}

/* ===== the loop ===== */
const wideAt={},nearAt={};const eye=new T.Object3D;eye.rotation.order='YXZ';let hudT=0,litT=0;const rigEl=$('#bike'),spd=$('#bike span'),pitch0=-.10;
function eyeAt(){const bob=Math.sin(bike.crank*2)*.014*Math.min(1,bike.v/3),k=bike.lean;eye.position.set(bike.x-Math.sin(k)*1.3*Math.cos(bike.h),1.66+bike.y+bob,bike.z+Math.sin(k)*1.3*Math.sin(bike.h));eye.rotation.set(pitch0-pitch,bike.h+Math.PI+look,-k*.55)}
function shadeAt(){for(let d=2;d<260;d+=4){const x=bike.x+SUN.x*d,z=bike.z+SUN.z*d;if(W.hitB(x,z)>1.4+SUN.y*d)return .7}return 1}
function frame(dt){U.t.value+=dt;if(!W)return;
  const big=$('#big').style.display=='grid';if(mode=='ride'&&!big){if(!(race&&race.hold>0))ride(dt);raceStep(dt)}
  {rush=mode=='ride'?lerp(rush,clamp((bike.v-7)/7,0,1),Math.min(1,dt*1.8)):0;const v=baseFov+rush*7;if(Math.abs(cam.fov-v)>.01){cam.fov=v;cam.updateProjectionMatrix()}}   // the view opens up a little at speed
  if(!drag){look*=1-Math.min(1,dt*2.5);pitch*=1-Math.min(1,dt*2.5)}eyeAt();
  if(mode=='intro'){const a=U.t.value*.04,sx=W.shoreAt(0);cam.position.set(sx+250+Math.sin(a)*90,150+Math.sin(a*.7)*20,560+Math.cos(a)*140);cam.lookAt(sx-150,62,-90)}
  else{eye.updateMatrixWorld();const k=mode=='land'?Math.min(1,(U.t.value-t0)/5):1,s=k*k*k*(k*(k*6-15)+10);if(k<1){cam.position.lerpVectors(from.p,eye.position,s);cam.position.y+=Math.sin(s*Math.PI)*18;cam.quaternion.slerpQuaternions(from.q,eye.quaternion,s)}else{cam.position.copy(eye.position);cam.quaternion.copy(eye.quaternion);if(mode=='land'){mode='ride';$('#hud').style.display='block';rigEl.style.display='block';setTimeout(()=>$('#keys').style.opacity=.0,16000)}}}
  const c=mode=='intro'?{x:W.shoreAt(0)-90,z:120}:bike;live(dt,c.x,c.z);cam.updateMatrixWorld();U.cam.value.copy(cam.position);
  const intro=mode=='intro',half=intro?430:SR,ahead=intro?0:SR*.55;sun.shadow.normalBias=intro?.35:.08;const nx=c.x-Math.sin(cam.rotation.y)*ahead,nz=c.z-Math.cos(cam.rotation.y)*ahead;let drew=false;sun3.shadow.normalBias=intro?.35:.04;sun.shadow.bias=intro?-.0007:-.00016;aimSun(sun3,nx,nz,half,640);
  if(sun.shadow.camera.right!=half||Math.hypot(nx-(nearAt.x??1e9),nz-nearAt.z)>5){nearAt.x=nx;nearAt.z=nz;aimSun(sun,nx,nz,half,640);sun.shadow.needsUpdate=drew=true}
  const far=intro?1000:430;if(sun2.shadow.camera.right!=far||Math.hypot(c.x-(wideAt.x??1e9),c.z-wideAt.z)>(drew&&wideAt.x!==undefined?45:30)){wideAt.x=c.x;wideAt.z=c.z;aimSun(sun2,c.x,c.z,far,900);sun2.shadow.needsUpdate=true}sun2.shadow.radius=fno%64+(intro?.012:.044);
  sky.position.copy(cam.position);const air=(cam.position.y>40?2:1)*[.6,.85,1.15][quality];U.air.value=air;for(const[o,x,z,to,fr,r]of W.farList){const d=Math.hypot(x-cam.position.x,z-cam.position.z);o.visible=d<(to<150?to:to*air)+r&&d>fr*.8-r}
  if(mode=='ride'){if((litT-=dt)<0){litT=.12;bike.want=shadeAt()}bike.lit=lerp(bike.lit,bike.want??1,Math.min(1,dt*7));const j=Math.min(1,Math.abs(bike.v)/6)*(W.sand(bike.x,bike.z)?2.2:.7);
    rigEl.style.transform=`translate(calc(-50% + ${(bike.steer*14)  .toFixed(2)}px),${(7-pitch*150+look*0+(Math.sin(U.t.value*11)+Math.sin(U.t.value*17.3)*.6)*j*.05+Math.sin(bike.crank*2)*.22).toFixed(2)}%) rotate(${(-bike.steer*7+bike.lean*22).toFixed(2)}deg)`;rigEl.style.opacity=clamp(1.6-Math.abs(look)*1.5,0,1);rigEl.style.filter=`brightness(${(bike.lit*1.02).toFixed(3)}) contrast(1.04)${U.gd.value?' sepia(.18) saturate(1.2)':''}`;
    if(fno&1)drawMini();if((hudT-=dt)<0){hudT=.1;raceHud();$('#fuel i').style.transform=`scaleX(${bike.fuel.toFixed(2)})`;spd.textContent=Math.round(Math.abs(bike.v)*3.6);const n=W.near(bike.x,bike.z,r=>r.t.name),nm=n&&n.edge<7?n.r.t.name:W.shoreAt(bike.z)-bike.x<75?'The beach':'Back street',s=document.createElement('small');s.textContent=`${W.finds.filter(f=>f.got).length} of ${W.finds.length} towers found`;$('#street').textContent=nm;$('#street').append(s);
      if(ac){const d=Math.max(0,W.shoreAt(bike.z)-bike.x);surf.gain.setTargetAtTime(.55/(1+d/45)*(.72+.28*Math.sin(U.t.value*.6)),ac.currentTime,.3);wind.gain.setTargetAtTime(Math.min(.15,bike.v*.012),ac.currentTime,.2);town.gain.setTargetAtTime(.35,ac.currentTime,.5)}}}
  fnP.uniforms.ex.value=LIGHTS[light].ex*(mode=='intro'?1.05:lerp(1.24,.98,clamp((bike.lit-.7)/.3,0,1)));paint()}
let prev=performance.now(),paused=false,slow=16.7,seenF=0,calm=0,cap=1,held=0;
function pace(ms){if(!W||!auto||mode=='intro'||document.hidden||ms>400)return;slow=lerp(slow,Math.min(ms,120),.05);if(++seenF<30)return;const top=quality?1:.8;
  if(TQ&&gpuN>20){const to=gpu>15.6&&scale>.55?Math.max(.55,scale*clamp(Math.sqrt(14.2/gpu),.72,.96)):gpu<13.2&&slow<17.6&&scale<Math.min(top,cap)&&++calm>200?Math.min(top,cap,scale*1.07):0;if(!to&&++held>3600){cap=1;held=0}   // graphics chips slow down to save power, so a middling time is normal
    if(to&&to<scale){cap=Math.max(.6,scale-.03);held=0}
    if(to){scale=to;sizeRT();seenF=gpuN=calm=0;slow=16.7;return}if(gpu>=13.2)calm=0;if(gpu<15.6&&slow<30)return}   // enough room: leave the picture alone
  if(seenF<45)return;
  if(slow>21){if(scale>.56){cap=scale-.04;scale=Math.max(.55,scale*(slow>32?.78:.88));sizeRT()}else if(slow>36&&quality>0){quality--;size()}seenF=0;slow=16.7;calm=0}
  else if(slow<17.6&&scale<(quality?1:.8)){if(++calm>420&&scale*1.1<=cap){scale=Math.min(quality?1:.8,scale*1.1);sizeRT();seenF=calm=0}else if(calm>3600)cap=1}else calm=0}
(async()=>{try{$('#cockpit').src=asset('cockpit.webp');await loadTextures();makeMaterials();lightTo(light);size();
  let step=1/60,owe=0;R.setAnimationLoop(t=>{if(paused)return;const ms=t-prev;prev=t;const real=clamp(ms/1000,0,.05);step=lerp(step,real,.1);owe=clamp(owe+real-step,-.03,.03);const dt=Math.max(0,step+owe*.12);owe-=owe*.12;frame(dt);pace(ms)});   // screens deliver frames a little unevenly; movement should not show it
  await choose('surfers')}catch(e){console.error(e);$('#go').textContent='Could not start';$('#src').textContent='This browser could not start the 3D view. Use a recent Chrome or Edge with graphics acceleration on. ('+e.message+')'}})();
window.game={startRace,raceStep,get race(){return race},setLight:lightTo,shot(x,y,z,a,b,c){cam.position.set(x,y,z);cam.lookAt(a,b,c);cam.updateMatrixWorld();U.cam.value.copy(cam.position);for(const[o]of W.farList)o.visible=true;U.air.value=2;aimSun(sun,a,c,430,640);aimSun(sun3,a,c,430,640);sun.shadow.needsUpdate=true;nearAt.x=wideAt.x=undefined;aimSun(sun2,a,c,1000,900);sun2.shadow.needsUpdate=true;fresh=true;for(let i=0;i<10;i++)paint()},settle(n=12){for(let i=0;i<n;i++)frame(0)},stats:()=>({scale,quality,gpu:gpuLast,w:RT.width,h:RT.height}),pace,setScale(v){scale=v;sizeRT()},demo(dt){U.t.value+=dt;life.tick++;const L=life.folk.map(f=>[f,f.go]);drawFolk(life.pm,life.folk,life.ps,dt,bike.x,bike.z);const l=live;eyeAt();cam.position.copy(eye.position);eye.updateMatrixWorld();cam.quaternion.copy(eye.quaternion);cam.updateMatrixWorld();U.cam.value.copy(cam.position);paint()},bike,keys,frame,ride,live,get life(){return life},get world(){return W},get mode(){return mode},set mode(m){mode=m},pause:v=>paused=v,R,set quality(q){quality=q;auto=false;size()},set auto(v){auto=v}};
