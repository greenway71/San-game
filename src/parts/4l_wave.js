/* ===== 4l. THE BIG WAVE: a wave that rises, throws its lip and peels along the beach =====
   One slice through the wave is a curve. TB holds that curve at every stage of breaking: stage b=-4 is a smooth swell, 0 the lip starts to throw,
   1 it lands and closes the tube, 2.6 the tube falls in, 8 only white water is left. The graphics card reads the same table as the surfer's
   physics, so the board always sits exactly on the water. s is metres towards the beach, y is up, p is metres along the wave. */
const WK=[   /* 17 points from the flat water behind, over the crest (5) and lip tip (8), under the roof (11), down the face to the trough (14) and out in front */
  [-4,[-9,0,-6,.05,-4,.17,-2.6,.33,-1.3,.46,-.5,.50,0,.49,.2,.48,.4,.465,.6,.445,.85,.41,1.15,.36,1.6,.28,2.2,.18,3,.08,4.6,.01,8,0]],
  [-1.5,[-9,0,-5.4,.06,-3.3,.25,-1.8,.55,-.8,.80,-.25,.865,0,.86,.11,.84,.21,.81,.32,.765,.45,.69,.62,.56,.85,.40,1.2,.22,1.75,.07,3.2,0,8,0]],
  [-.35,[-9,0,-5,.07,-2.9,.30,-1.5,.66,-.6,.92,-.1,1,.05,1.005,.13,.995,.19,.965,.20,.91,.20,.82,.205,.68,.25,.47,.42,.22,.85,.045,2.3,-.02,8,0]],
  [.2,[-9,0,-5,.07,-2.8,.30,-1.4,.66,-.5,.92,0,1.01,.24,1,.42,.95,.53,.86,.45,.875,.25,.885,.06,.78,.0,.52,.15,.22,.58,.02,2,-.03,8,0]],
  [.6,[-9,0,-5,.07,-2.8,.30,-1.4,.66,-.5,.92,0,1.0,.44,.97,.82,.79,1.02,.50,.94,.55,.66,.80,.20,.87,-.11,.55,.03,.20,.47,0,1.8,-.03,8,0]],
  [1,[-9,0,-5,.07,-2.8,.30,-1.4,.65,-.5,.90,0,.98,.52,.94,.98,.66,1.24,.02,1.16,.05,.87,.61,.30,.835,-.16,.54,-.01,.17,.43,-.01,2,0,8,0]],
  [1.8,[-9,0,-5,.07,-2.8,.28,-1.4,.60,-.5,.83,0,.90,.50,.86,.95,.59,1.20,.0,1.12,.02,.83,.52,.32,.72,-.07,.46,.06,.14,.46,0,2,0,8,0]],
  [2.6,[-9,0,-5,.06,-2.8,.22,-1.4,.47,-.5,.66,0,.72,.45,.69,.86,.49,1.12,.02,1.05,.03,.82,.30,.44,.42,.18,.28,.22,.10,.52,0,2,0,8,0]],
  [3.6,[-9,0,-5,.04,-2.8,.14,-1.5,.31,-.6,.45,0,.50,.4,.49,.75,.41,1.05,.27,1.2,.15,1.28,.07,1.31,.04,1.34,.02,1.42,.01,1.7,0,2.6,0,8,0]],
  [8,[-9,0,-5,.02,-2.8,.08,-1.5,.18,-.6,.26,0,.30,.4,.295,.75,.25,1.05,.16,1.2,.09,1.28,.045,1.31,.025,1.34,.012,1.42,.006,1.7,0,2.6,0,8,0]]];
const WI=128,WJ=192,B0=-4,B1=8,bCol=b=>clamp((b-B0)/(B1-B0),0,1)*(WJ-1);
const WT_=(()=>{const o=[];for(const[a,b,n]of[[0,4,14],[4,8,29],[8,9,7],[9,14,50],[14,16,28]])for(let k=0;k<n;k++)o.push(a+(b-a)*k/(b==16?n-1:n));return o})();   // where along the 17 points each of the 128 samples sits
const hermite=(X,Y,x)=>{const n=X.length;let i=0;while(i<n-2&&x>X[i+1])i++;const h=X[i+1]-X[i]||1e-6,m=k=>k<=0||k>=n-1?(k<=0?(Y[1]-Y[0])/(X[1]-X[0]||1e-6):(Y[n-1]-Y[n-2])/(X[n-1]-X[n-2]||1e-6)):((Y[k+1]-Y[k])/(X[k+1]-X[k]||1e-6)*(X[k]-X[k-1])+(Y[k]-Y[k-1])/(X[k]-X[k-1]||1e-6)*(X[k+1]-X[k]))/(X[k+1]-X[k-1]||1e-6),t=(x-X[i])/h,a=t*t,b=a*t;return(2*b-3*a+1)*Y[i]+(b-2*a+t)*h*m(i)+(3*a-2*b)*Y[i+1]+(b-a)*h*m(i+1)};
const TB=(()=>{   /* four numbers each: [s, y, arc length up from the trough, thickness of the water] and [open sky from, open sky to] */
  const A=new Float32Array(WI*WJ*4),B=new Float32Array(WI*WJ*4),KB=WK.map(k=>k[0]);
  for(let j=0;j<WJ;j++){const b=B0+(B1-B0)*j/(WJ-1),C=[];for(let q=0;q<34;q++)C.push(hermite(KB,WK.map(k=>k[1][q]),b));
    const X=[0];for(let k=1;k<17;k++)X.push(X[k-1]+Math.max(.03,Math.sqrt(Math.hypot(C[k*2]-C[k*2-2],C[k*2+1]-C[k*2-1]))));
    const S=[],Y=[];for(const t of WT_){const i=Math.min(15,Math.floor(t)),x=lerp(X[i],X[i+1],t-i);S.push(hermite(X,C.filter((_,q)=>q%2==0),x));Y.push(hermite(X,C.filter((_,q)=>q%2),x))}
    const L=[0];for(let i=1;i<WI;i++)L.push(L[i-1]+Math.hypot(S[i]-S[i-1],Y[i]-Y[i-1]));const i14=WT_.findIndex(t=>t>=14);
    for(let i=0;i<WI;i++){const o=(j*WI+i)*4,inner=WT_[i]>8.4,ds=S[Math.min(WI-1,i+1)]-S[Math.max(0,i-1)],dy=Y[Math.min(WI-1,i+1)]-Y[Math.max(0,i-1)],l=Math.hypot(ds,dy)||1,ns=-dy/l,ny=ds/l;let th=9,lo=-1.57,hi=1.57;
      for(let k=0;k<WI;k++){const a=S[k]-S[i],c=Y[k]-Y[i],d=Math.hypot(a,c);if(inner?WT_[k]<=8:WT_[k]>=9&&WT_[k]<=14)th=Math.min(th,d);if(Math.abs(k-i)<3||d<.02)continue;const g=Math.atan2(a*ny-c*ns,a*ns+c*ny);if(k<i){if(g<1.57)lo=Math.max(lo,g)}else if(g>-1.57)hi=Math.min(hi,g)}
      A.set([S[i],Y[i],L[i14]-L[i],th],o);B.set([lo,Math.max(lo,hi),WT_[i],0],o)}}
  return{A,B}})();
/* read the table: i is a sample number (0 to 127, may be a fraction), k picks one of the numbers */
function tb(i,b,k){const j=bCol(b),j0=Math.min(WJ-2,Math.floor(j)),i0=clamp(Math.floor(i),0,WI-2),u=clamp(i,0,WI-1)-i0,v=j-j0,A=TB.A,o=(j0*WI+i0)*4+k,w=WI*4;return(A[o]*(1-u)+A[o+4]*u)*(1-v)+(A[o+w]*(1-u)+A[o+w+4]*u)*v}
const iOf=t=>{let a=0,b=WI-1;while(b-a>1){const m=(a+b)>>1;WT_[m]<=t?a=m:b=m}return a+(t-WT_[a])/(WT_[b]-WT_[a]||1)};
const I5=iOf(5),I9=iOf(9),I11=iOf(11),I14=iOf(14),I126=iOf(12.6);
/* the sample at a height q metres up the face (wave of 1 m), searched from the flat water up */
function iAtQ(q,b,top=I5){let lo=top,hi=WI-1;for(let n=0;n<16;n++){const m=(lo+hi)/2;tb(m,b,2)>q?lo=m:hi=m}return(lo+hi)/2}

/* the state of the wave; the surfing code moves it */
const wv={H:2.6,c:7.6,Vp:6.5,Lb:4.6,X:0,P:0,cap:-1.6,z0:0,dir:-1,t:0,live:false,env:null,sh:null};
const SEA0=.42;
const bAt=p=>{const d=wv.P-p;return Math.max(B0,Math.min(wv.cap,d>0?d/wv.Lb:d/(wv.Lb*1.7)))};
const bend=p=>{const d=p-wv.P;return-.10*(Math.sqrt(d*d+400)+d-20)*(d<140?1:140/d)};     // the shoulder lags behind, so the wave peels at an angle
const RIP=[[.21,.10,.115,1.55],[-.13,.31,.075,1.9],[.52,-.27,.040,2.5],[.38,.71,.026,3.0]];
const chop=(x,z)=>{let y=0;for(const[a,b,h,w]of RIP)y+=h*Math.sin(x*a+z*b+wv.t*w);return y};
const swell=s=>{let y=0;for(const k of[-2,-1,1])y+=(k<0?.30:.10)*wv.H*Math.exp(-(((s-k*78)/11)**2));return y};
/* where sample i of the wave is, in the world */
function wpos(i,p,o){const b=bAt(p),s=tb(i,b,0)*wv.H+bend(p),x=wv.X-s,z=wv.z0+wv.dir*p;o.x=x;o.z=z;o.y=SEA0+tb(i,b,1)*wv.H+chop(x,z)*.8+swell(s);return o}
/* height of the open water s metres in front of (+) or behind (-) the crest */
function yAt(s,p){const b=bAt(p),q=(s-bend(p))/wv.H,front=q>tb(I14,b,0);let y=0;if(q>-9&&q<8){let lo=front?I14:0,hi=front?WI-1:I5;if(b<-.15){lo=0;hi=WI-1}else if(!front&&q>tb(I126,b,0)){lo=I126;hi=I14}else if(q>tb(I5,b,0)&&!front)lo=hi=I5;for(let n=0;n<14;n++){const m=(lo+hi)/2;tb(m,b,0)<q?lo=m:hi=m}y=tb((lo+hi)/2,b,1)}const x=wv.X-s,z=wv.z0+wv.dir*p;return SEA0+y*wv.H+chop(x,z)*.8+swell(s)}

const wu={tA:{value:null},tB:{value:null},uw:{value:null},fo:{value:null},env:{value:null},sh:{value:null},
  H:{value:1},c:{value:1},Lb:{value:1},X:{value:0},P:{value:0},cap:{value:0},z0:{value:0},dir:{value:-1},t:{value:0},hz:{value:1},
  L:U.sun,Lc:{value:new T.Color},haze:{value:HAZE},fd:{value:.0003},cam:U.cam,rp:{value:new T.Vector3},rc:{value:new T.Color('#20857c')},ron:{value:0},rain:NU.uWet,nt:NU.uNt};
const WAVEGL=`uniform sampler2D tA,tB,sh;uniform float H,c,Lb,X,P,cap,z0,dir,t,hz;
  float bOf(float p){float d=P-p;return clamp(min(cap,d>0.?d/Lb:d/(Lb*1.7)),-4.,8.);}
  float bendOf(float p){float d=p-P;return -.10*(sqrt(d*d+400.)+d-20.)*(d<140.?1.:140./d);}
  float col(float b){return ((b+4.)/12.*191.+.5)/192.;}
  float chop(vec2 q){return .115*sin(q.x*.21+q.y*.10+t*1.55)+.075*sin(-q.x*.13+q.y*.31+t*1.9)+.040*sin(q.x*.52-q.y*.27+t*2.5)+.026*sin(q.x*.38+q.y*.71+t*3.);}
  float swell(float s){float y=0.;for(int k=0;k<3;k++){float n=k==0?-2.:k==1?-1.:1.,e=(s-n*78.)/11.;y+=(n<0.?.30:.10)*H*exp(-e*e);}return y;}
`;
let waveM=null,sprayM=null,sprayO=null,foamT=null;
function foamTex(){   /* R: a web of foam lines, G: fine bubbles, B: soft clouds. It repeats without a seam. */
  const n=512,d=new Uint8Array(n*n*4),cell=(g,sd)=>Array.from({length:g*g},(_,i)=>[rand(i*3.1+sd),rand(i*7.7+sd+5)]),W3=[[9,1],[21,40],[46,90]].map(([g,s])=>[g,cell(g,s)]);
  const lace=(x,y)=>{const a=1-Math.abs(fb(x,y)*2.6-1.3)*3.1,b=1-Math.abs(fb((x*2+.37)%1,(y*2+.61)%1)*2.6-1.3)*2.4;return Math.max(0,Math.max(a,b*.82))},wor=(x,y,[g,C])=>{const X=x*g,Y=y*g,i=Math.floor(X),j=Math.floor(Y);let a=9,b=9;for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){const q=C[((j+v+g)%g)*g+(i+u+g)%g],e=Math.hypot(i+u+q[0]-X,j+v+q[1]-Y);if(e<a){b=a;a=e}else if(e<b)b=e}return b-a};
  const vg=(g,s)=>{const L=Array.from({length:g*g},(_,i)=>rand(i*1.7+s));return(x,y)=>{const X=x*g,Y=y*g,i=Math.floor(X),j=Math.floor(Y),k=q=>q*q*(3-2*q),u=k(X-i),v=k(Y-j),a=(p,q)=>L[((q+g)%g)*g+(p+g)%g];return lerp(lerp(a(i,j),a(i+1,j),u),lerp(a(i,j+1),a(i+1,j+1),u),v)}},N=[4,8,16,32,64].map((g,i)=>vg(g,i*13+3)),fb=(x,y)=>N.reduce((a,f,i)=>a+f(x,y)*[.40,.26,.17,.10,.07][i],0);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n,v=y/n,wx=(u+(N[1](u,v)-.5)*.07+1)%1,wy=(v+(N[1]((u+.37)%1,v)-.5)*.07+1)%1,a=wor(wx,wy,W3[0]),b=wor(wx,wy,W3[1]),e=wor(u,v,W3[2]),o=(y*n+x)*4;
    d[o]=255*clamp(lace(wx,wy)*.86+(1-b*1.6)*.16,0,1);d[o+1]=255*clamp(fb((u*4)%1,(v*4)%1)*.75+(1-e*1.6)*.10+.08,0,1);d[o+2]=255*fb(u,v);d[o+3]=255}
  const T0=new T.DataTexture(d,n,n);T0.wrapS=T0.wrapT=T.RepeatWrapping;T0.generateMipmaps=true;T0.minFilter=T.LinearMipmapLinearFilter;T0.magFilter=T.LinearFilter;T0.anisotropy=8;T0.needsUpdate=true;return T0}
function makeWave(){
  if(waveM)return;const half=a=>{const o=new Uint16Array(a.length);for(let i=0;i<a.length;i++)o[i]=T.DataUtils.toHalfFloat(a[i]);const x=new T.DataTexture(o,WI,WJ,T.RGBAFormat,T.HalfFloatType);x.minFilter=x.magFilter=T.LinearFilter;x.needsUpdate=true;return x};
  wu.tA.value=half(TB.A);wu.tB.value=half(TB.B);wu.uw.value=TEX.water;wu.fo.value=foamT=foamTex();
  const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:wu,toneMapped:false,
    vertexShader:WAVEGL+`uniform vec3 cam;attribute vec3 g;varying vec3 vP,vN,vTq,vTp;varying vec4 vA;varying vec3 vB;varying float vO;
      vec3 at(float i,float p,float e){float b=bOf(p),si=i*128.-.5,lw=smoothstep(14.,43.,si)*(1.-smoothstep(43.,92.,si))*smoothstep(-.1,.35,b)*(1.-smoothstep(1.1,1.7,b));float bl=b-lw*(.30*ns(vec2(p*.55,3.))+.07*ns(vec2(p*1.3,7.)));vec4 a=texture2D(tA,vec2(i,col(bl)));float s=a.x*H+e+bendOf(p),x=X-s,z=z0+dir*p,y=a.y*H;
        float rough=smoothstep(2.1,3.4,b)*smoothstep(-3.2,-.8,a.x)*smoothstep(2.4,1.0,a.x);if(rough>0.){vec2 q=vec2(p*.55,a.z*H*.6-c*t*.55);y+=rough*H*.20*(ns(q*1.3+t*.5)+ns(q*3.1-t*1.1)*.55-.62);s+=0.;x-=rough*H*.22*(ns(q*1.7+9.+t*.8)-.5);}
        return vec3(x,.42+y+chop(vec2(x,z))*.8+swell(s),z);}
      void main(){float i=(g.x+.5)/128.,di=1./128.,p=P+g.y;vec3 w=at(i,p,g.z);float ep=.12+abs(g.y)*.01;bool ext=g.z!=0.;
        vec3 tq=ext?at(i,p,g.z-.5)-at(i,p,g.z+.5):at(max(i-di,.5*di),p,0.)-at(min(i+di,1.-.5*di),p,0.),tp=at(i,p+ep,g.z)-at(i,p-ep,g.z);vTq=normalize(tq);vTp=normalize(tp);vN=normalize(cross(vTp,vTq))*(dir>0.?1.:-1.);if(abs(g.z)>250.||abs(g.y)>350.){vTq=vec3(1.,0.,0.);vTp=vec3(0.,0.,dir);vN=vec3(0.,1.,0.);}   // far out the sea is flat, and the sums above run out of digits
       
        float b=bOf(p);vA=texture2D(tA,vec2(i,col(b)));vec4 e=texture2D(tB,vec2(i,col(b)));vB=vec3(b,e.z,p);vA.z=vA.z*H-g.z;vA.w*=H;vA.xy=e.xy;if(ext)vA.w=9.*H;
        float o=w.x-texture2D(sh,vec2(w.z/hz*.5+.5,.5)).r;vO=o;w.y-=3.*(1.-smoothstep(96.,124.,o));w.y=mix(w.y,cam.y-.5,smoothstep(1200.,6000.,distance(w.xz,cam.xz)));vP=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`.replace('vec3 at(','\n'+NOISE+'\nvec3 at('),
    fragmentShader:NOISE+`uniform sampler2D uw,fo;uniform samplerCube env;uniform float H,c,Lb,P,t,dir,fd,ron,rain,nt;uniform vec3 L,Lc,haze,cam,rp,rc;
      varying vec3 vP,vN,vTq,vTp;varying vec4 vA;varying vec3 vB;varying float vO;
      vec3 sky(vec3 r,float l){r.y=max(r.y,.015);return textureLod(env,r,l).rgb;}
      void main(){if(vO<98.)discard;float b=vB.x,k=vB.y,y=vP.y-.42;vec3 V=cam-vP;float D=length(V);V/=D;vec3 N=normalize(vN);bool under=dot(N,V)<0.;
        vec2 f=vec2(vP.z,vA.z-c*t);                                   // a point of the water keeps the same numbers while the wave lifts it
        float up=smoothstep(.02,.35,1.-abs(N.y)),far=smoothstep(60.,600.,D);
        vec3 n1=texture2D(uw,f*vec2(.105,.052)+vec2(t*.006,0.)).xyz*2.-1.,n2=texture2D(uw,f.yx*vec2(.031,.043)-vec2(0.,t*.008)).xyz*2.-1.,n3=texture2D(uw,f*vec2(.37,.17)+vec2(-t*.02,t*.015)).xyz*2.-1.,n4=texture2D(uw,f*vec2(1.25,.55)+vec2(t*.05,0.)).xyz*2.-1.;
        vec2 nd=n1.xy*.52+n2.yx*.55+n3.xy*.36*(1.-far)+n4.xy*.20*exp(-D*.05);
        float tube=smoothstep(.15,.7,b)*(1.-smoothstep(2.5,3.1,b));
        float inner=smoothstep(8.6,9.4,k)*(1.-smoothstep(14.2,15.,k))*tube;
        nd*=mix(mix(.26,.42,up),.16,far)*mix(1.,.72,inner);nd.y+=(texture2D(fo,f*vec2(.21,.016)).b-.5)*.30*up;                       // long lines drawn up the face
        vec3 n=normalize(N+normalize(vTp)*nd.x+normalize(vTq)*nd.y);if(dot(n,V)<.02)n=normalize(n+V*(.04-dot(n,V)));
        /* how much of the sky and sun this point can see past the wave itself */
        vec2 N2=vec2(-N.x,N.y),L2=vec2(-L.x,L.y);float aL=atan(L2.x*N2.y-L2.y*N2.x,dot(L2,N2)),open=mix(clamp((sin(vA.y)-sin(vA.x))*.5,.04,1.),1.,smoothstep(1.9,2.7,b)*.8),sv=smoothstep(vA.x-.10,vA.x+.16,aL)*smoothstep(vA.y+.10,vA.y-.16,aL);
        if(inner<.01&&b<.1)sv=mix(sv,1.,.0);
        vec3 q=vP-rp;float along=dot(q,-L);if(ron>.5&&along>-.3){vec3 e=q+L*along;e.y*=.72;sv*=1.-.72*smoothstep(.62,.18,length(e))*exp(-along*.10);}
        vec3 sunE=Lc,amb=sky(vec3(0.,1.,0.),7.)*.9+sky(normalize(vec3(-.6,.5,.2)),7.)*.35;
        /* the body of the water */
        float hi=clamp(y/H,0.,1.);
        vec3 ab=vec3(1.25,.24,.27),deep=vec3(.0015,.030,.032),teal=vec3(.010,.180,.158);
        float fw=pow(clamp(dot(-V,L)*.5+.5,0.,1.),3.);
        vec3 body=deep*(amb*1.4+sunE*.25)+teal*(amb*(.26+.55*hi*hi)*mix(.45,1.,open)+sunE*(.05+.10*hi)*(.35+.65*sv));
        vec3 thru=exp(-ab*vA.w*1.15);                                                                                  // light that comes through the wave
        body+=thru*vec3(.34,.80,.72)*(sunE*(.10+.62*fw)+amb*.42)*mix(.55,1.,smoothstep(.2,.8,hi));
        float vein=texture2D(fo,f*vec2(.16,.030)+.3).b*texture2D(fo,f*vec2(.45,.07)).b;body*=.72+1.15*vein;
        body=mix(body,body*.8+vec3(.004,.05,.06)*(amb+sunE*.3),far*.7);
        /* what it mirrors */
        float nv=max(dot(n,V),.0),F=.02+.98*pow(1.-nv,5.);vec3 R=reflect(-V,n);float ro=clamp(D*.012,0.,3.5)+.6;
        vec2 R2=vec2(-R.x,R.y);float aR=atan(R2.x*N2.y-R2.y*N2.x,dot(R2,N2)),see=max(smoothstep(vA.x-.12,vA.x+.22,aR),smoothstep(-1.15,-1.45,vA.x))*max(smoothstep(vA.y+.12,vA.y-.22,aR),smoothstep(1.15,1.45,vA.y))*mix(1.,smoothstep(-.12,.10,R.y+.04),up);
        vec3 inside=teal*(amb*.9+sunE*.16)+vec3(.03,.14,.13)*sunE*.25,rf=mix(inside,sky(R,ro),see);
        if(ron>.5){vec3 w=rp-vP;float h=dot(w,R);vec3 e=w-R*max(h,0.);e.y*=.6;rf=mix(rf,rc*(amb*.6+sunE*.1),.75*smoothstep(.55,.2,length(e))*step(0.,h)*exp(-h*.12));}
        F=mix(F,F*.55,far);vec3 c0=mix(body,rf,F);
        vec3 h=normalize(L+V);float nh=max(dot(n,h),0.),gl=pow(nh,220.)*5.+pow(nh,900.)*22.;c0+=sunE*gl*(.02+.98*pow(1.-max(dot(h,V),0.),5.))*sv*2.2;
        /* foam */
        vec2 ff=vec2(f.x,f.y);float web=texture2D(fo,ff*vec2(.115,.085)).r,web2=texture2D(fo,ff*vec2(.31,.24)+.4).r,bub=texture2D(fo,ff*.62).g,cl=texture2D(fo,ff*vec2(.043,.031)).b,cl2=texture2D(fo,ff*vec2(.23,.05)+.7).b;
        float a=0.;
        a=max(a,(.30+.34*smoothstep(-4.,0.,b))*smoothstep(.50,.72,cl)*smoothstep(4.,12.,k)*(1.-smoothstep(15.3,16.,k)*.6));           // old foam lifted by the face
        a=max(a,.20*smoothstep(.56,.74,cl)*(1.-far));
        float tip=smoothstep(6.3,8.,k)*(1.-smoothstep(8.2,10.4,k))*smoothstep(-.25,.35,b);a=max(a,tip*(.20+.95*smoothstep(.34,.64,cl2)+.45*smoothstep(7.2,8.,k)*(1.-smoothstep(8.3,9.,k))));                    // the thrown edge
        a=max(a,smoothstep(4.4,5.4,k)*(1.-smoothstep(5.8,7.,k))*smoothstep(-1.4,.2,b)*(.28+.5*cl2));                                    // the crest feathers
        float rag=(cl-.5)*1.1,land=smoothstep(13.6,15.,k)*(1.-smoothstep(14.95+rag,15.3+rag,k))*smoothstep(.75,1.15,b);a=max(a,land*(.62+.5*cl));
        a=max(a,smoothstep(1.35,2.5,b)*smoothstep(8.8,10.5,k)*(1.-smoothstep(15.0+rag,15.35+rag,k))*(.45+.65*cl2+.4*smoothstep(1.8,2.6,b)));
        a=max(a,smoothstep(2.0,2.9,b)*smoothstep(1.6,3.8,k)*(1.-smoothstep(14.95+rag,15.35+rag,k))*(1.10-.07*max(b-3.,0.)-.30*smoothstep(.55,.35,cl2)));                     // white water
        a=max(a,smoothstep(1.4,3.2,b)*(1.-smoothstep(2.2,4.4,k))*(.40+.34*(cl-.4)*2.)*(1.-.10*max(b-3.,0.)));       // the marbled water it leaves behind
        a=min(a,mix(1.3,.70,inner*(1.-smoothstep(2.2,2.8,b))));                                                                           // in the tube foam stays lace, never fog
        float w=max(web,web2*.82)*.75+bub*.25,foam=smoothstep(1.02-a,1.32-a*.86,w+a*.36)*step(.01,a);foam=mix(foam,smoothstep(.0,1.1,a*w*1.4),far);
        float milk=clamp(a*.55,0.,1.)*(1.-foam);c0=mix(c0,vec3(.10,.42,.42)*(amb*.55+sunE*.20*(.3+.7*sv)),milk*.5);                       // bubbles under the surface
        vec3 fn=normalize(n+(normalize(vTp)*(texture2D(fo,ff*.33+vec2(.02,0.)).b-texture2D(fo,ff*.33-vec2(.02,0.)).b)+normalize(vTq)*(texture2D(fo,ff*.33+vec2(0.,.02)).b-texture2D(fo,ff*.33-vec2(0.,.02)).b))*4.5*smoothstep(.7,1.1,a));
        float nl=dot(fn,L)*.6+.4;float dim=(1.-open)*(1.-.6*sv);vec3 am=mix(vec3(dot(amb,vec3(.33))),amb,.55);vec3 fc=mix(vec3(.87,.91,.91),vec3(.66,.90,.92),dim)*(sunE*max(nl,0.)*mix(.12,1.,sv)*.85+am*(.42+.58*open)*(.62+.35*smoothstep(-.4,.8,fn.y))+sunE*fw*.20*mix(.25,1.,sv)+vec3(.10,.30,.29)*sunE*.35*inner);{float lu=dot(fc,vec3(.3,.5,.2)),sh=clamp(max(dim,inner*(1.-.5*sv)),0.,1.);fc=mix(fc,lu*mix(vec3(.95,1.75,2.55),vec3(.92,1.46,1.48),smoothstep(.03,.22,dot(sunE+amb,vec3(.33))*.35)),sh*.9);}fc*=(.62+.42*bub+.30*(cl2-.35))*(1.-.35*smoothstep(.62,.30,texture2D(fo,ff*.33).b)*smoothstep(1.4,2.4,b));
        c0=mix(c0,fc,foam*.97);
        float fg=1.-exp(-fd*fd*D*D*2.2);vec3 hz=sky(normalize(vec3(-V.x,.02,-V.z)),3.)*.6+haze*.4;if(c0!=c0||D>2600.)c0=hz;else c0=mix(c0,hz,clamp(max(fg,smoothstep(500.,2600.,D)),0.,1.));gl_FragColor=vec4(c0,.16);}`});
  waveM=mat;
  /* the net: fine near the breaking part, stretching out to the horizon */
  const Us=[],ext=[4,9,16,26,40,60,90,135,200,300,460,700,1100,1800,3000,5200,7800];for(const e of[...ext].reverse())Us.push([0,-e]);const sk=PHONE?2:1;for(let i=0;i<WI;i+=sk)Us.push([Math.min(i,WI-1),0]);if(Us.at(-1)[0]!=WI-1)Us.push([WI-1,0]);for(const e of ext)Us.push([WI-1,e]);
  const Ps=[];{const st=PHONE?.6:.30;for(let p=-34;p<=34;p+=st)Ps.push(p);let d=st,a=34;while(a<7000){d*=1.17;a+=d;Ps.push(a);Ps.unshift(-a)}}
  const a=new Float32Array(Us.length*Ps.length*3),ix=[];Ps.forEach((p,j)=>Us.forEach((u,i)=>{const o=(j*Us.length+i)*3;a[o]=u[0];a[o+1]=p;a[o+2]=u[1];if(i&&j){const q=j*Us.length+i,n=Us.length;ix.push(q-n-1,q-n,q,q-n-1,q,q-1)}}));
  const G=new T.BufferGeometry();G.setAttribute('g',new T.BufferAttribute(a,3));G.setAttribute('position',G.attributes.g);G.setIndex(ix);wv.mesh=new T.Mesh(G,mat);wv.mesh.frustumCulled=false;wv.mesh.visible=false;scene.add(wv.mesh);
  /* spray: every drop works out its own path from the clock, so nothing has to be moved here */
  const n=PHONE?260:900,r=new Float32Array(n*4),kd=new Float32Array(n);for(let i=0;i<n;i++){r.set([Math.random(),Math.random(),Math.random(),Math.random()],i*4);const q=i/n;kd[i]=q<.40?0:q<.66?1:q<.76?2:3}
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('r',new T.InstancedBufferAttribute(r,4));g.setAttribute('kd',new T.InstancedBufferAttribute(kd,1));g.instanceCount=n;
  sprayM=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,toneMapped:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:{...wu,Vp:{value:1},d:fxM.uniforms.d,px:fxM.uniforms.px,amb:fxM.uniforms.amb},
    vertexShader:WAVEGL+`uniform float Vp;attribute vec4 r;attribute float kd;varying vec2 q;varying vec4 m;varying float vz;
      void main(){float T=kd<.5?1.25+r.w*.9:kd<1.5?.55+r.w*.6:kd<2.5?.5+r.w*.4:.9+r.w*.8,u=t/T+r.x*7.,n=floor(u),a=(u-n)*T;vec4 h=fract(vec4(r.y,r.z,r.w,r.x)+n*vec4(.618,.754,.569,.333));
        float b=kd<.5?.88+h.x*h.x*1.9:kd<1.5?-1.3+h.x*2.6:kd<2.5?1.75+h.x*.9:2.3+h.x*5.,Pb=P-Vp*a,p=b>0.?Pb-b*Lb:Pb-b*Lb*1.7,cp=min(cap,b);float ok=step(b,cap+.05);
        float k=kd<.5?8.:kd<1.5?5.2+h.y*2.2:kd<2.5?11.+h.y*3.5:5.+h.y*4.;float i=k<8.?14.+(k-4.)*7.25:43.+(k<9.?(k-8.)*7.:7.+(k-9.)*10.);vec4 s=texture2D(tA,vec2((i+.5)/128.,col(b)));
        float gH=sqrt(9.81*H);vec3 v;float z0s=.2,z1s=.5,al=.5;
        if(kd<.5){v=vec3(c*(.55+.55*h.y)+gH*.25*h.z,gH*(.25+1.05*h.w*h.w+.2*h.z),(h.z-.5)*gH*.7+Vp*.25);z0s=.10*H;z1s=(.20+.30*h.y)*H;al=.55;}
        else if(kd<1.5){v=vec3(c*.45-3.2*h.z,gH*(.12+.32*h.w),Vp*.1);bool fine=h.y>.45;z0s=fine?.012:.05*H;z1s=fine?.018:.20*H;al=fine?.95:.20;}
        else if(kd<2.5){v=vec3(c,gH*(h.w-.3)*.4,Vp*(.9+.6*h.y));z0s=.10*H;z1s=.26*H;al=.24;}
        else{v=vec3(c*(.9+.25*h.y),gH*(.10+.42*h.w*h.w),(h.z-.5)*2.);z0s=.10*H;z1s=(.16+.18*h.y)*H;al=.42*(1.-.10*max(b-3.,0.));}
        float dr=(1.-exp(-1.1*a))/1.1,e=a/T;vec3 w=vec3(X+c*a-(s.x*H+bendOf(p+Vp*a)+(kd<.5?(h.w-.3)*.35*H:0.))-v.x*dr,.42+s.y*H+v.y*dr-4.0*a*a*(kd<1.5&&kd>.5?.6:1.),z0+dir*(p+v.z*dr));
        q=position.xy;m=vec4(al*ok*min(1.,e*9.)*(1.-e)*(1.-e*.3),r.x*9.,z1s<.03?1.:0.,h.y);vec4 cc=viewMatrix*vec4(w,1.);float sz=mix(z0s,z1s,sqrt(e)),an=r.y*6.3+e*(r.z-.5)*2.;vec2 o=mat2(cos(an),sin(an),-sin(an),cos(an))*position.xy;cc.xy+=o*sz;vz=-cc.z;gl_Position=w.y<.1?vec4(2.,2.,2.,1.):projectionMatrix*cc;}`,
    fragmentShader:`uniform sampler2D d,fo;uniform vec2 px;uniform vec3 amb,Lc;uniform mat4 projectionMatrix;varying vec2 q;varying vec4 m;varying float vz;
      void main(){float r=length(q);if(r>1.||m.x<.01)discard;float z=texture2D(d,gl_FragCoord.xy*px).r*2.-1.,sd=projectionMatrix[3][2]/(z+projectionMatrix[2][2]),so=clamp((sd-vz+(m.z>.5?.1:.25))/(m.z>.5?.1:.7),0.,1.)*smoothstep(.35,1.8,vz);if(so<=0.)discard;
        float n=texture2D(fo,q*.11+m.yw).b,n2=texture2D(fo,q*.33+m.wy).g,a=m.z>.5?1.-r*r:smoothstep(1.,.05,r+(n-.45)*1.5)*(.55+.6*n2);a*=m.x*so;vec3 cc=amb*(vec3(.80,.86,.89)+.14*q.y+.12*(n2-.5));gl_FragColor=vec4(cc*a,a);}`});
  sprayO=new T.Mesh(g,sprayM);sprayO.frustumCulled=false;sprayO.visible=false;sprayO.renderOrder=-1;fxS.add(sprayO)}
/* a picture of the sky and the city all round, for the water to mirror */
let envRT=null,envCam=null;
function seaMirror(x,z){envRT||=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});envCam||=new T.CubeCamera(.5,9000,envRT);const v=wv.mesh.visible;wv.mesh.visible=false;envCam.position.set(x,2.2,z);sky.position.copy(envCam.position);const h=life.heroes.map(f=>f.hide);envCam.update(R,scene);wv.mesh.visible=v;wu.env.value=envRT.texture;fresh=true}
function waveSync(){const w=wu;for(const k of['H','c','Lb','X','P','cap','z0','dir','t'])w[k].value=wv[k];w.hz.value=W.hz;const l=LIGHTS[light];w.Lc.value.set(l.sun).multiplyScalar(sun.intensity/Math.PI);w.fd.value=scene.fog.density;sprayM.uniforms.Vp.value=wv.Vp;
  if(wv.shW!==W){wv.shW=W;const n=256,a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=W.shoreAt(((i+.5)/n*2-1)*W.hz);const b=a.map((_,i)=>{let q=0;for(let k=-6;k<=6;k++)q+=a[clamp(i+k,0,n-1)];return q/13});const x=new T.DataTexture(new Uint16Array(b.length),n,1,T.RedFormat,T.HalfFloatType);for(let i=0;i<n;i++)x.image.data[i]=T.DataUtils.toHalfFloat(b[i]);x.minFilter=x.magFilter=T.LinearFilter;x.needsUpdate=true;w.sh.value=x}}
