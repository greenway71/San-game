/* ===== 2. MATERIALS ===== */
const canvas=$('#view'),R=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NoToneMapping;R.info.autoReset=false;
const scene=new T.Scene(),HAZE=new T.Color('#a9c6dc');scene.fog=new T.FogExp2(HAZE,.00030);
const cam=new T.PerspectiveCamera(66,1,.25,9000);cam.rotation.order='YXZ';
const SUN=new T.Vector3(.70,.60,-.38).normalize(),SMAP=4096,SR=95;     // morning sun over the sea
const sun=new T.DirectionalLight('#ffe6c4',4.3);sun.castShadow=true;sun.shadow.mapSize.set(SMAP,SMAP);
Object.assign(sun.shadow.camera,{left:-SR,right:SR,top:SR,bottom:-SR,near:10,far:1300});sun.shadow.bias=-.0007;sun.shadow.normalBias=.13;sun.shadow.radius=2.5;
scene.add(sun,sun.target);
const U={t:{value:0},cam:{value:new T.Vector3},sun:{value:SUN}};
const img=n=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>no(new Error('missing '+n));i.src=asset(n)});
const pix=(i,w=i.width,h=i.height)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0,w,h);return g.getImageData(0,0,w,h).data};
const TEX={};
function arr(data,s,n,srgb){const t=new T.DataArrayTexture(data,s,s,n);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true;return t}
function slice(i,s,cols,rows){const c=pix(i),W=i.width,o=new Uint8Array(s*s*4*cols*rows);for(let r=0;r<rows;r++)for(let q=0;q<cols;q++)for(let y=0;y<s;y++){const a=((r*s+y)*W+q*s)*4;o.set(c.subarray(a,a+s*4),((r*cols+q)*s*s+y*s)*4)}return o}
function bumps(d,s,n){const o=new Uint8Array(d.length),H=(l,x,y)=>{const i=(l*s*s+((y+s)%s)*s+(x+s)%s)*4;return d[i]*.3+d[i+1]*.59+d[i+2]*.11};
  for(let l=0;l<n;l++)for(let y=0;y<s;y++)for(let x=0;x<s;x++){const i=(l*s*s+y*s+x)*4;o[i]=clamp(128+(H(l,x-1,y)-H(l,x+1,y))*1.1,0,255);o[i+1]=clamp(128+(H(l,x,y-1)-H(l,x,y+1))*1.1,0,255);o[i+2]=H(l,x,y);o[i+3]=255}return o}
async function loadTextures(){
  const[g,b,f,sk,tr,w,pe,le,pl,su,ha]=await Promise.all(['ground.jpg','bays.jpg','fronts.jpg','sky.jpg','tram.jpg','water.jpg','people.webp','leaves.webp','plants.webp','suv.webp','hatch.webp'].map(img));
  const gd=slice(g,512,1,5);TEX.ground=arr(gd,512,5,true);TEX.groundN=arr(bumps(gd,512,5),512,5);TEX.bays=arr(slice(b,256,8,6),256,48,true);TEX.fronts=arr(slice(f,512,4,3),512,12,true);
  const t2=(i,srgb=true)=>{const t=new T.Texture(i);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t};
  TEX.sky=t2(sk);TEX.sky.wrapS=T.MirroredRepeatWrapping;TEX.sky.generateMipmaps=false;TEX.sky.minFilter=T.LinearFilter;
  TEX.water=t2(w,false);TEX.water.wrapS=TEX.water.wrapT=T.RepeatWrapping;
  TEX.tram=t2(tr);TEX.people=t2(pe);TEX.leaves=t2(le);TEX.plants=t2(pl);TEX.suv=t2(su);TEX.hatch=t2(ha);
}
const NOISE=`float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
`;
/* patch(): one place to add our own surface code to a standard lit material */
function patch(mat,{pars='',color='',normal='',vert='',vpars='',uniforms={}}){
  mat.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:U.t,uCam:U.cam,uG:{value:TEX.ground},uGN:{value:TEX.groundN}},uniforms);
    s.vertexShader='attribute vec3 info;varying vec3 vI;varying vec3 vP;varying vec3 vWN;uniform vec3 uCam;\n'+vpars+'\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      ${vert}
      vI=info;vec4 wp0=vec4(transformed,1.);vec3 wn0=objectNormal;
      #ifdef USE_INSTANCING
      wp0=instanceMatrix*wp0;wn0=mat3(instanceMatrix)*wn0;
      #endif
      vP=(modelMatrix*wp0).xyz;vWN=normalize(mat3(modelMatrix)*wn0);`);
    s.fragmentShader='varying vec3 vI;varying vec3 vP;varying vec3 vWN;uniform float uT;uniform vec3 uCam;uniform mediump sampler2DArray uG,uGN;float R0=-1.;vec3 WN=vec3(0.);float GLOW=0.;\n'+NOISE+`
      vec3 bN=vec3(0.);float bA=0.;
      vec3 surf(vec2 p,float l,float s){vec2 q=p/s;float k=smoothstep(.3,.7,ns(p*.21/s*2.));mat2 m=mat2(.8,-.6,.6,.8);
        vec3 a=texture(uG,vec3(q,l)).rgb,b=texture(uG,vec3(m*q*.77+.37,l)).rgb;vec3 n=mix(texture(uGN,vec3(q,l)).xyz,texture(uGN,vec3(m*q*.77+.37,l)).xyz,k)*2.-1.;bN=n;return mix(a,b,k);}
      `+pars+'\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{'+color+'}')
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(R0>=0.)roughnessFactor=R0;')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(normal||'if(dot(WN,WN)>0.)normal=normalize((viewMatrix*vec4(WN,0.)).xyz);'))
      .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nif(R0>=1.){material.specularColor=vec3(0.);material.specularF90=0.;}   // photo cut-outs must not shine')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*GLOW;')};
  const k=color+normal+vert;mat.customProgramCacheKey=()=>k;return mat}
const std=o=>new T.MeshStandardMaterial({vertexColors:true,roughness:.9,envMapIntensity:1,...o});
const FLAT='WN=normalize(vec3(-bN.x*bA,1.,-bN.y*bA));';                // turns the photo's own grain into bumps
const MAT={};
function makeMaterials(){
  MAT.road=o=>patch(std({polygonOffset:true,polygonOffsetFactor:-o,polygonOffsetUnits:-o*4,depthWrite:false}),{color:`
    vec3 a=surf(vP.xz,0.,2.6);float g=lum(a),lane=vI.x*vI.z,f=fract(lane),wide=vI.z;
    a*=vColor;float tr=exp(-pow((abs(f-.5)-.24)*9.,2.));a*=1.-.10*tr*step(.9,wide)+.09*(ns(vP.xz*.5)-.5)+.12*(ns(vP.xz*.07)-.5);
    a*=mix(1.,.86,exp(-pow((f-.5)*8.,2.))*step(.9,wide)*ns(vP.xz*vec2(.6)));             // oil line between the wheel tracks
    float seam=smoothstep(.035,.0,abs(fract(vP.x*.031+ns(vP.xz*.05)*.25)-.5))*.25;a*=1.-seam*.4;
    float paint=0.;if(wide>1.5){float k=floor(lane+.5),e=abs(lane-k),aa=fwidth(lane);
      if(k>.5&&k<wide-.5)paint=(1.-smoothstep(.018,.026+aa,e))*step(.5,fract(vI.y/9.));}
    if(wide<-.5)paint=1.;
    float wear=smoothstep(.12,.42,g+ns(vP.xz*3.)*.28);a=mix(a,vec3(.80,.80,.77)*(.72+g*.9),paint*mix(.35,.93,wear));
    diffuseColor.rgb=a;bA=.55*(1.-paint*.6);R0=mix(.93,.62,tr*.4)-paint*.2;${FLAT}`});
  MAT.walk=patch(std({}),{color:`
    bool pv=vI.z>.5;vec3 a=pv?surf(vP.xz,4.,1.2):surf(vWN.y>.6?vP.xz:vec2(dot(vP.xz,vec2(.8,.77)),vP.y*2.),1.,2.4);if(pv){a=texture(uG,vec3(vP.xz/.85,4.)).rgb;bN=texture(uGN,vec3(vP.xz/.85,4.)).xyz*2.-1.;}
    a*=vColor*(1.+.16*(ns(vP.xz*.3)-.5));
    if(!pv&&vI.x>=0.){float j=abs(fract(vI.y/1.5)-.5);a*=mix(1.,.6,smoothstep(.492,.497,j));float ed=smoothstep(.0,.02,abs(vI.x-.16));a*=mix(.72,1.,ed);}
    float gum=step(.985,h1(floor(vP.xz*7.)))*smoothstep(.3,.1,length(fract(vP.xz*7.)-.5));a*=1.-gum*.45;
    diffuseColor.rgb=a;R0=.82;if(vWN.y>.6){bA=pv?.8:.35;${FLAT}}`});
  MAT.ground=(col,m1)=>patch(std({map:col}),{uniforms:{uM:{value:m1},uW:{value:TEX.water}},pars:'uniform sampler2D uM,uW;',color:`
    vec4 k=texture2D(uM,vMapUv);float wet=smoothstep(.4,.6,k.r),off=k.g*255.-128.,sandy=smoothstep(.35,.65,k.b);
    vec3 base=texture2D(map,vMapUv).rgb;float gr=smoothstep(.02,.07,base.g-max(base.r,base.b));
    float d=distance(vP,uCam);
    vec3 A;if(sandy>.5){A=surf(vP.xz,2.,2.8)*vec3(1.22,1.2,1.18);bA=.75;float damp=smoothstep(-15.,-3.,off+3.*sin(vP.z*.06+uT*.35)+ns(vP.xz*.15)*4.);A*=mix(vec3(1.),vec3(.52,.50,.48),damp);R0=mix(.95,.16,damp);bA*=1.-damp*.85;}
    else if(gr>.5){A=surf(vP.xz,3.,1.9)*(.8+.5*ns(vP.xz*.11));A=mix(A,A*vec3(1.25,1.12,.7),.5*ns(vP.xz*.04+9.));bA=.9;R0=.95;}
    else{A=surf(vP.xz,1.,3.1)*vec3(.80,.785,.76)*(.8+.35*ns(vP.xz*.09));float j=max(abs(fract(vP.x/3.)-.5),abs(fract(vP.z/3.)-.5));A*=mix(1.,.72,smoothstep(.494,.498,j));bA=.4;R0=.85;}
    float far=smoothstep(180.,700.,d);A=mix(A,A*.9+base*.1,far);
    ${FLAT}
    if(wet>.01){vec2 p=vP.xz;float sea=step(.02,k.g)*step(.5,k.r);float o=max(off,0.);
      vec3 n1=texture2D(uW,p*.05+vec2(uT*.018,uT*.011)).xyz*2.-1.,n2=texture2D(uW,p*.013-vec2(uT*.006,uT*.009)).xyz*2.-1.,n3=texture2D(uW,p*.21+vec2(-uT*.05,uT*.03)).xyz*2.-1.;
      vec2 n=(n1.xy*.6+n2.xy*.7+n3.xy*.35)*mix(1.,.35,smoothstep(100.,1200.,d));
      float open=step(100.,off+128.)*sea;
      float wob=ns(vec2(p.y*.018,uT*.05))*26.+ns(vec2(p.y*.09,uT*.1+3.))*6.,ph=(o+wob)*.11+uT*.55,cr=sin(ph),zone=smoothstep(112.,55.,o)*smoothstep(0.,8.,o);
      float brk=smoothstep(.55,.98,cr)*zone*smoothstep(.25,.6,ns(vec2(p.y*.012+floor(ph/6.283)*7.3,2.)));
      float lace=ns(p*.9+vec2(uT*.3,0.))*.6+ns(p*2.7-vec2(uT*.2,0.))*.4;
      float foam=brk*smoothstep(.18,.62,lace+brk*.35)+smoothstep(.0,.9,sin(ph-1.1))*zone*smoothstep(.52,.72,lace)*.7;
      foam=max(foam,smoothstep(9.+4.*sin(uT*.5+p.y*.02),1.,o)*smoothstep(.42,.6,lace));foam*=step(0.,off)*open;
      vec3 deep=mix(vec3(.16,.48,.46),vec3(.018,.17,.27),smoothstep(5.,122.,o));deep=mix(vec3(.045,.10,.085),deep,open);deep+=vec3(.05,.13,.11)*zone*max(cr,0.);
      vec3 sc=mix(deep,vec3(.93,.96,.97),clamp(foam,0.,1.));
      A=mix(A,sc,wet);R0=mix(R0,mix(.09,.8,foam),wet);n.x+=cos(ph)*zone*.7;WN=normalize(mix(WN,vec3(n.x*.42,1.,n.y*.42),wet));}
    diffuseColor=vec4(A,1.);`});
  MAT.build=patch(std({}),{uniforms:{uB:{value:TEX.bays},uF:{value:TEX.fronts}},pars:'uniform mediump sampler2DArray uB,uF;',color:`
    float code=floor(vI.z+.002),hs=floor(fract(vI.z+.002)*97.+.3)/97.;
    if(code<8.){vec2 q=vI.xy,id=floor(q),f=fract(q),dx=dFdx(q),dy=dFdy(q);f.y=1.-f.y;dx.y=-dx.y;dy.y=-dy.y;vec3 c;
      if(code<2.5){float l=code*16.+floor(h1(id+hs*57.)*16.);bool mir=h1(id+hs*91.+4.)>.5&&code!=2.;if(mir){f.x=1.-f.x;dx.x=-dx.x;dy.x=-dy.x;}c=textureGrad(uB,vec3(clamp(f,.006,.994),l),dx,dy).rgb;}
      else{float l=code<3.5?mod(id.x*3.+floor(hs*8.),8.):code+4.;c=textureGrad(uF,vec3(clamp(f,.004,.996),l),dx,dy).rgb;}
      float g=lum(c),fa=clamp(max(length(dx),length(dy))*1.5,0.,1.);
      float gl=smoothstep(.36,.12,g)*step(c.r,c.b*1.25);if(code==2.)gl=max(gl,step(.05,f.x)*step(f.x,.96)*step(.05,f.y)*step(f.y,.8));
      if(code<1.5)gl=max(gl,.55*step(.08,f.x)*step(f.x,.92)*step(.14,f.y)*step(f.y,.6)*smoothstep(.0,.05,c.b-c.r));
      c=mix(c,c*vColor,1.-gl*.8);diffuseColor.rgb=c*(1.-.35*gl);R0=mix(.82,.07,gl);
      vec3 N=normalize(vWN);vec3 tg=normalize(cross(vec3(0.,1.,0.),N));float w=(h1(id*1.7+hs)-.5)*.05,w2=(h1(id*2.3+hs+5.)-.5)*.05;WN=normalize(N+gl*(tg*w+vec3(0.,w2,0.)));
      if(code>2.5&&code<3.5)GLOW=.22*smoothstep(.25,.7,g);
      float dirt=1.-.14*ns(vec2(vI.x*3.,vI.y*.6)+hs*9.)*step(code,7.);diffuseColor.rgb*=dirt;}
    else if(code<9.){float r=sin(vI.x*31.4);diffuseColor.rgb*=.93+.1*r*(1.-smoothstep(25.,70.,distance(vP,uCam)))+.1*(ns(vP.xz*.8)-.5);R0=.5;}
    else if(code<10.){vec3 c=mix(vec3(.62),surf(vWN.y>.6||vWN.y<-.6?vP.xz:vec2(dot(vP.xz,vec2(.8,.77)),vP.y),1.,3.4),.6);diffuseColor.rgb*=c/.62;bA=.25;R0=.88;if(vWN.y>.6){${FLAT}}else{float st=ns(vec2(dot(vP.xz,vec2(1.3)),vP.y*.12));diffuseColor.rgb*=1.-.13*smoothstep(.55,.9,st);}}
    else{R0=fract(vI.z);}`});
  MAT.glass=std({transparent:true,opacity:.2,roughness:.05,color:'#bfe0e2',depthWrite:false,envMapIntensity:1.6});
  MAT.plain=patch(std({side:T.DoubleSide}),{color:'R0=fract(vI.z);'});
  const cut=(m,extra={})=>std({map:m,alphaTest:.42,alphaToCoverage:true,side:T.DoubleSide,roughness:.75,...extra});
  MAT.leaf=patch(cut(TEX.leaves),{color:'diffuseColor.rgb=mix(vec3(lum(diffuseColor.rgb)),diffuseColor.rgb,.84)*mix(vec3(.98,1.04,.95),vec3(.62,.74,.46),smoothstep(-.02,.12,diffuseColor.r-diffuseColor.g*.85))*1.25;R0=1.;',normal:`{vec3 n=normalize(vWN);if(n.y<0.)n=-n;normal=normalize((viewMatrix*vec4(normalize(n+vec3(.25,.5,-.1)),0.)).xyz);}`});
  MAT.plant=patch(cut(TEX.plants),{color:'diffuseColor.rgb*=1.1*mix(.62,1.,smoothstep(0.,.5,vI.y))*1.15;R0=1.;',normal:'normal=normalize((viewMatrix*vec4(normalize(vec3(.3,.9,-.15)+normalize(uCam-vP)*.4),0.)).xyz);'});
  /* people: photo cut-outs that turn to face the rider */
  const GAIT='{float w=max(0.,1.-position.y/.95),q=uT*gait.x*3.6+gait.y*6.28,s=position.x<0.?0.:3.1416;float k=smoothstep(.0,.06,abs(position.x));transformed.y+=max(0.,sin(q+s))*.08*w*k*step(.01,gait.x);}',PV='attribute vec3 cell;attribute vec2 gait;uniform float uT;',PB='{vec3 o=instanceMatrix[3].xyz;vec2 d=normalize(uCam.xz-o.xz+.001);transformed=vec3(d.y,0.,-d.x)*position.x*cell.z+vec3(0.,position.y,0.);}'+GAIT;
  MAT.people=patch(cut(TEX.people,{alphaTest:.45}),{vpars:PV,vert:PB,color:`vec3 c=texture2D(map,vMapUv).rgb;float l=lum(c),skin=smoothstep(1.02,1.16,c.r/max(c.g,.01))*smoothstep(1.0,1.18,c.g/max(c.b,.01));   // recolour the clothes, leave skin and hair alone
    vec3 cl=vColor*l/max(lum(vColor),.05);diffuseColor.rgb=mix(c,mix(cl,c*mix(vec3(1.),vColor*1.5,.5),.25),(1.-skin)*.8*smoothstep(.17,.26,vI.y))*.95;R0=1.;`,normal:'normal=normalize((viewMatrix*vec4(normalize(vec3(.35,.8,-.2)+normalize(uCam-vP)*.5),0.)).xyz);'});
  const uvCell=m=>{const f=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{f(s,r);s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=vec2((cell.x+uv.x)*.25,1.-(cell.y+1.-uv.y)*.25);')};return m};uvCell(MAT.people);
  MAT.peopleDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:TEX.people,alphaTest:.5});
  MAT.peopleDepth.onBeforeCompile=s=>{s.uniforms.uCam=U.cam;s.vertexShader='attribute vec3 cell;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=vec2((cell.x+uv.x)*.25,1.-(cell.y+1.-uv.y)*.25);').replace('#include <begin_vertex>','#include <begin_vertex>\n{vec2 d=normalize(vec2(.88,-.48));transformed=vec3(d.y,0.,-d.x)*position.x*cell.z+vec3(0.,position.y,0.);}')};
  MAT.car=(m,pf,pr)=>patch(std({map:m,alphaTest:.5,roughness:.4}),{uniforms:{uPF:{value:new T.Vector4(...pf)},uPR:{value:new T.Vector4(...pr)}},pars:'uniform vec4 uPF,uPR;float inr(vec2 p,vec4 r){return step(r.x,p.x)*step(p.x,r.z)*step(r.y,p.y)*step(p.y,r.w);}',color:`if(vI.x>.5&&vI.y<.172)discard;vec4 tx=texture2D(map,vMapUv);if(vI.y>.32&&tx.a<.9){tx=vec4(mix(vec3(.82),tx.rgb,smoothstep(.5,.9,tx.a)),1.);diffuseColor.a=1.;}float g=lum(tx.rgb),pt=smoothstep(.3,.55,g)*(1.-smoothstep(.1,.25,abs(tx.r-tx.b)));vec2 ip=vec2(vMapUv.x,1.-vMapUv.y)*1024.;float plate=max(inr(ip,uPF),inr(ip,uPR));pt*=1.-plate;
    diffuseColor.rgb=tx.rgb*mix(vec3(1.),vColor*.95,pt);float dk=smoothstep(.16,.04,g)*step(.42,vI.y);float trim=(1.-plate)*(1.-pt)*step(.5,vI.y)*(1.-smoothstep(.05,.12,abs(tx.r-tx.b)))*step(vI.x,.5);diffuseColor.rgb=mix(diffuseColor.rgb,min(diffuseColor.rgb,max(vColor*.8,vec3(.02))),trim);R0=mix(mix(.55,.17,pt),.05,dk);diffuseColor.rgb*=1.-.4*dk;`,normal:''});
  MAT.tram=patch(std({map:TEX.tram,roughness:.4}),{color:'if(vI.z>.5){diffuseColor.rgb=vColor;R0=vI.z-1.;}else{float g=lum(diffuseColor.rgb);R0=mix(.35,.06,smoothstep(.2,.08,g));}'});
  sky.material=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{m:{value:TEX.sky},s:U.sun,h:{value:HAZE},env:{value:0},t:U.t},
    vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;uniform vec3 s,h;uniform sampler2D m;uniform float env,t;void main(){vec3 v=normalize(d);float e=asin(clamp(v.y,-1.,1.))/1.5708,az=atan(v.x,-v.z)/3.14159;
      vec3 c=textureLod(m,vec2(az*1.0+.2+t*.0004,clamp(e*1.05+.015,.0,.985)),0.).rgb;c=mix(c,vec3(.02,.13,.48),smoothstep(.72,.96,e));c*=1.55;c=mix(c,vec3(dot(c,vec3(.33))),.10);
      c=mix(h*1.12,c,smoothstep(-.005,.13,v.y));float a=max(dot(v,s),0.);c+=vec3(1.,.82,.58)*(pow(a,900.)*18.*(1.-env*.6)+pow(a,24.)*.32+pow(a,5.)*.10);
      if(env>.5){float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,.42)*vec3(1.05,1.,.95);}if(env>.5&&v.y<0.)c=mix(vec3(.30,.29,.27),h*.7,smoothstep(-.25,0.,v.y));gl_FragColor=vec4(c,1.);}`});
  const es=new T.Scene,dome=new T.Mesh(sky.geometry,sky.material);es.add(dome);sky.material.uniforms.env.value=1;
  const pm=new T.PMREMGenerator(R);scene.environment=pm.fromScene(es,.01,1,20000).texture;scene.environmentIntensity=.95;sky.material.uniforms.env.value=0;
}
const sky=new T.Mesh(new T.SphereGeometry(8000,48,24));sky.renderOrder=-20;sky.frustumCulled=false;scene.add(sky);
class M3{                                                              // collects triangles into one mesh
  constructor(){this.p=[];this.n=[];this.c=[];this.a=[];this.i=[];this.t=[]}
  v(x,y,z,nx,ny,nz,c,a=0,b=0,s=0,u,w){this.p.push(x,y,z);this.n.push(nx,ny,nz);this.c.push(c.r,c.g,c.b);this.a.push(a,b,s);if(u!==undefined)this.t.push(u,w);return this.p.length/3-1}
  quad(P,N,c,A){const o=this.p.length/3;P.forEach((p,i)=>this.v(p[0],p[1],p[2],N[0],N[1],N[2],c,A?.[i]?.[0],A?.[i]?.[1],A?.[i]?.[2]));this.i.push(o,o+1,o+2,o,o+2,o+3)}
  add(g,c,s=0,uv){g=g.index?g.toNonIndexed():g;const P=g.attributes.position,N=g.attributes.normal,V=g.attributes.uv,k=new T.Color(c);for(let i=0;i<P.count;i++){const q=[P.getX(i),P.getY(i),P.getZ(i)];this.i.push(uv?this.v(...q,N.getX(i),N.getY(i),N.getZ(i),k,0,q[1],s,V.getX(i),V.getY(i)):this.v(...q,N.getX(i),N.getY(i),N.getZ(i),k,0,q[1],s))}return this}
  geo(){const g=new T.BufferGeometry(),f=(n,a,k)=>g.setAttribute(n,new T.Float32BufferAttribute(a,k));f('position',this.p,3);f('normal',this.n,3);f('color',this.c,3);f('info',this.a,3);if(this.t.length)f('uv',this.t,2);g.setIndex(this.i);return g}
  mesh(mat,cast=true){const o=new T.Mesh(this.geo(),mat);o.castShadow=cast;o.receiveShadow=true;return o}
}
