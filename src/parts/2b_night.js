/* ===== 2b. NIGHT AND RAIN =====
   Hundreds of street lamps would be far too slow as real lights. Instead the light they throw on the ground is painted once onto a
   map of the suburb (lampMap), and every surface looks up how much lamp light reaches it. Headlights of the closest cars are added on top. */
const NL=PHONE?3:6,NU={uNt:{value:0},uWet:{value:0},uPool:{value:null},uLb:{value:new T.Vector4(0,0,1,1)},uHp:{value:Array.from({length:NL},()=>new T.Vector4)},uHd:{value:Array.from({length:NL},()=>new T.Vector2(0,1))},uSl:{value:new T.Vector4(0,0,0,0)},uSp:{value:new T.Vector3(0,50,0)},uYb:{value:new T.Vector4(0,0,1,0)},uYk:{value:0}};
const NIGHT=`uniform float uNt,uWet;uniform sampler2D uPool;uniform vec4 uLb,uHp[${NL}];uniform vec2 uHd[${NL}];uniform vec4 uSl;uniform vec3 uSp;uniform vec4 uYb;uniform float uYk;vec3 EMI=vec3(0.);
  vec3 lampLight(vec3 N){vec3 L=texture2D(uPool,(vP.xz-uLb.xy)/uLb.zw).rgb;L*=L*2.3*(1.-smoothstep(6.,15.,vP.y))*(.55+.45*max(N.y,0.));
    for(int i=0;i<${NL};i++){if(uHp[i].w<=0.)continue;vec3 d=vP-uHp[i].xyz;float f=dot(d.xz,uHd[i]);if(f<.15||f>55.)continue;float s=dot(d.xz,vec2(uHd[i].y,-uHd[i].x)),w=.75+f*.30;
      float k=exp(-s*s/(w*w))*smoothstep(.1,3.2,f)/(1.+f*f*.006)*(1.-smoothstep(.1+f*.02,.5+f*.10,d.y))*(1.-smoothstep(40.,55.,f));L+=vec3(1.,.93,.80)*k*uHp[i].w*(.10+.55*max(N.y,0.)+0.30*max(-dot(N.xz,uHd[i]),0.));}
    if(uYk>0.){vec2 d=vP.xz-uYb.xy,q=vec2(d.x*uYb.z-d.y*uYb.w,d.x*uYb.w+d.y*uYb.z);float w=smoothstep(3.02,2.90,abs(q.x))*smoothstep(-10.42,-10.30,q.y)*step(q.y,4.92),o=smoothstep(3.6,2.6,abs(q.x))*smoothstep(-14.6,-10.6,q.y)*step(q.y,-10.42)*.45;L+=vec3(1.,.80,.56)*uYk*max(w,o)*step(2.2,vP.y)*step(vP.y,4.86)*(.34+.66*max(N.y,0.)+.18*abs(N.x)+.18*abs(N.z));}
    if(uSl.w>0.){vec3 a=vP-uSp,x=normalize(uSl.xyz-uSp);float f=max(dot(a,x),.1),s=length(a-x*f)/(f*.105);L+=vec3(.88,.95,1.)*uSl.w*(1.-smoothstep(.72,1.02,s))*(.8+.2*smoothstep(.9,.0,s))*(.22+.78*max(-dot(N,x),0.));}
    return L/(1.+.28*max(L.r,max(L.g,L.b)));}
  vec2 ring(vec2 p){vec2 c=floor(p),f=fract(p)-.5;float t=fract(uT*1.5+h1(c));f-=(vec2(h1(c+7.),h1(c+13.))-.5)*.5;float l=length(f),r=t*.42;return f/max(l,.001)*sin((l-r)*55.)*smoothstep(.07,0.,abs(l-r))*(1.-t);}
`,PUDDLE='smoothstep(.50,.68,ns(P.xz*.27+11.)*.72+ns(P.xz*1.1)*.28)';
/* wet ground: darker, smoother, with puddles and rings from the drops */
const WETCODE=`if(uWet>0.&&vWN.y>.6&&R0<1.&&(R0<0.||R0>.2)){vec3 P=vP;if(R0>.935)diffuseColor.rgb*=mix(1.,.62,uWet);else{float pd=${PUDDLE}*step(P.y,.45),d0=distance(P,uCam);diffuseColor.rgb*=mix(1.,mix(.60,.42,pd),uWet);
    R0=mix(R0<0.?.85:R0,mix(.36,.06,pd),uWet);if(dot(WN,WN)<.01)WN=normalize(vWN);WN=normalize(mix(WN,vec3(0.,1.,0.),pd*.92*uWet));if(d0<28.){vec2 q=(ring(P.xz*2.3)+ring(P.zx*3.1+5.))*(.10+.22*pd)*uWet*(1.-d0/28.);WN=normalize(WN+vec3(q.x,0.,q.y));}}}`;
/* paint the lamp map: a soft pool under every lamp, and coloured light spilling out of the shops */
function lampMap(w,groups,shops){const k=PHONE?.5:1,c=document.createElement('canvas');c.width=Math.round(w.CW*k);c.height=Math.round(w.CH*k);const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='lighter';
  const S=2*w.hx/c.width,dot={},pool=(x,z,r,col,a)=>{const s=dot[col]||=(()=>{const q=document.createElement('canvas');q.width=q.height=64;const h=q.getContext('2d'),d=h.createRadialGradient(32,32,0,32,32,32),R=parseInt(col.slice(1,3),16),G=parseInt(col.slice(3,5),16),B=parseInt(col.slice(5),16);for(let i=0;i<=10;i++){const t=i/10;d.addColorStop(t,`rgba(${R},${G},${B},${Math.pow(1-t,1.5)*(1-.25*t)})`)}h.fillStyle=d;h.fillRect(0,0,64,64);return q})(),R=r/S;g.globalAlpha=a;g.drawImage(s,(x+w.hx)/S-R,(z+w.hz)/S-R,R*2,R*2)};
  for(const[L,col,r,a,out]of groups)for(const p of L)for(const o of out)pool(p[0]+Math.sin(p[2]||0)*o,p[1]+Math.cos(p[2]||0)*o,r,col,a);
  const NE=['#ff4fa3','#36d6ff','#ffb14a','#fff0d8','#a26bff','#fff0d8','#ff6a4a','#ffd9a0'];shops.forEach(([x,z],i)=>{pool(x,z,9,NE[Math.floor(rand(x*.31+z*.17)*8)],.55)});
  NU.uPool.value?.dispose();const t=new T.CanvasTexture(c);t.flipY=false;t.generateMipmaps=false;t.minFilter=T.LinearFilter;NU.uPool.value=t;NU.uLb.value.set(-w.hx,-w.hz,2*w.hx,2*w.hz)}
/* the closest cars with lights on, the player's own first */
const HL=[];function headlights(){const P=NU.uHp.value,D=NU.uHd.value;if(!NU.uNt.value||!life)return;HL.length=0;for(const L of[life.cars,life.extraCars])for(const v of L){if(v.gone||!(v.r||v.driver)||v.hp<=0)continue;const d=v.driver=='me'?-1:Math.hypot(v.x-cam.position.x,v.z-cam.position.z);if(d<120)HL.push([d,v])}
  HL.sort((a,b)=>a[0]-b[0]);for(let i=0;i<NL;i++){const q=HL[i];if(!q){P[i].w=0;continue}const v=q[1],k=KINDS[v.kind],s=Math.sin(v.h),c=Math.cos(v.h);P[i].set(v.x+s*k.L/2,(v.y||0)+.7,v.z+c*k.L/2,4.6*clamp((120-q[0])/35,0,1));D[i].set(s,c)}}
const dim=()=>NU.uNt.value>.4||NU.uWet.value>.4;

/* ---- weather ---- */
let raining=false,flash=0,boltT=14;
function weather(on){raining=on;DAY.wet=on?1:0;DAY.next=on?120:300;skyAt(DAY.h,DAY.wet,true);skyBake();lightKeep()}
/* lightning: a soft glow in the clouds now and then, with the thunder a little later */
function storm(dt){flash=Math.max(0,flash-dt*2.2);if(!raining||DAY.wet<.7||mode!='ride')return;if((boltT-=dt)<0){boltT=22+Math.random()*34;flash=1;const far=.8+Math.random()*2.6;setTimeout(()=>{if(raining)fxShot('thunder',.5/(.6+far*.4))},far*1000)}}

/* falling drops: thin streaks in a box that moves with the camera, drawn on the finished picture so the smoothing does not wipe them out */
const rainS=new T.Scene,rainM=new T.ShaderMaterial({transparent:true,premultipliedAlpha:true,depthWrite:false,depthTest:false,side:T.DoubleSide,toneMapped:false,uniforms:{t:U.t,c:U.cam,d:{value:null},px:{value:new T.Vector2},a:{value:new T.Color},nt:NU.uNt,lm:NU.uPool,lb:NU.uLb,vel:{value:new T.Vector3(-1.6,-13,.9)}},
  vertexShader:`attribute vec4 o;uniform float t,nt;uniform vec3 c,vel;uniform sampler2D lm;uniform vec4 lb;varying float k;varying vec3 L;void main(){vec3 B=vec3(26.,15.,26.),v=vel*(.85+.3*o.w),p=mod(o.xyz*B+v*t-c,B)-B*.5,w=p+c,dir=normalize(v),s=normalize(cross(dir,p));float D=length(p);
    w+=dir*position.y*(.32+.3*o.w)+s*position.x*(.0035+D*.00055);k=smoothstep(.7,2.,D)*(1.-smoothstep(9.,13.,D))*step(.05,w.y);vec3 l=texture2D(lm,(w.xz-lb.xy)/lb.zw).rgb;L=l*l*nt;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:'uniform sampler2D d;uniform vec2 px;uniform vec3 a;varying float k;varying vec3 L;void main(){if(k<.01||texture2D(d,gl_FragCoord.xy*px).r<gl_FragCoord.z)discard;float q=k*(.20+.25*min(1.,L.g));gl_FragColor=vec4((a+L*.75)*q,q*step(.7,a.r));}'});
let rainN;{const n=PHONE?1300:3800,g=rainN=new T.InstancedBufferGeometry(),r=new Float32Array(n*4);for(let i=0;i<r.length;i++)r[i]=Math.random();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('o',new T.InstancedBufferAttribute(r,4));g.instanceCount=n;const o=new T.Mesh(g,rainM);o.frustumCulled=false;rainS.add(o)}
function drawRain(depth){if(DAY.wet<.12||street.on&&(IN.u||IN.cam&&roomAt(cam.position.x,cam.position.z)))return;rainN.instanceCount=Math.round((PHONE?1300:3800)*clamp(DAY.wet*1.2-.14,.03,1));const u=rainM.uniforms;u.d.value=depth;const q=R.getDrawingBufferSize(V2);u.px.value.set(1/q.x,1/q.y);u.a.value.setScalar(NU.uNt.value>.5?.45:.80);const a=R.autoClear;R.autoClear=false;R.setRenderTarget(null);R.render(rainS,cam);R.autoClear=a}
const V2=new T.Vector2;
