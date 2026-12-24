/* ===== 2. MATERIALS ===== */
const canvas=$('#view'),R=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NoToneMapping;R.info.autoReset=false;
const scene=new T.Scene(),HAZE=new T.Color('#a9c6dc');scene.fog=new T.FogExp2(HAZE,.00030);
const cam=new T.PerspectiveCamera(66,1,.25,9000);cam.rotation.order='YXZ';
const SUN=new T.Vector3(.70,.60,-.38).normalize(),SMAP=PHONE?2048:4096,SR=95,SR3=PHONE?34:50;     // morning sun over the sea
/* Shadows in two rings: a sharp one around the rider and a wide one out to 430 m. The picture blends from one to the other,
   and edges get softer the further a shadow falls, as in real sunlight. */
T.ShaderChunk.shadowmap_pars_fragment=T.ShaderChunk.shadowmap_pars_fragment.replace(/float getShadow\(/,`
  float shIGN(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  float softSun(sampler2D m,vec2 sz,float bias,float rad,vec4 sc,float part){
    vec3 c=sc.xyz/sc.w,dx=dFdx(c),dy=dFdy(c);float det=dx.x*dy.y-dx.y*dy.x;vec2 g=abs(det)<1e-12?vec2(0.):vec2(dy.y*dx.z-dx.y*dy.z,dx.x*dy.z-dy.x*dx.z)/det;g=clamp(g,vec2(-2.),vec2(2.));
    if(part<=0.||c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;
    float z=c.z+bias,k=fract(rad),a=6.2832*shIGN(gl_FragCoord.xy+5.588238*floor(rad)),tx=1./sz.x,R1=clamp(k*.10,tx*3.,.010),hit=0.,n=0.;
    for(int i=0;i<6;i++){float r=sqrt(float(i)/6.)*R1,t=a+float(i)*2.39996;vec2 o=vec2(cos(t),sin(t))*r;float q=unpackRGBAToDepth(textureLod(m,c.xy+o,0.)),zz=z+dot(o,g);if(q<zz){hit+=zz-q;n+=1.;}}
    if(n<.5)return 1.;
    float R2=clamp(hit/n*k,tx*1.1,.010),s=0.;
    for(int i=0;i<10;i++){float r=sqrt((float(i)+.5)/10.)*R2,t=a+1.7+float(i)*2.39996;vec2 o=vec2(cos(t),sin(t))*r;s+=step(z+dot(o,g),unpackRGBAToDepth(textureLod(m,c.xy+o,0.)));}
    return s*.1;}
  float getShadow(`);
T.ShaderChunk.lights_fragment_begin=T.ShaderChunk.lights_fragment_begin.replace(/#if defined\( USE_SHADOWMAP \) && \( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS \)[\s\S]*?#endif/,`
		#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
		directionalLightShadow = directionalLightShadows[ i ];
		{ vec3 rc = vDirectionalShadowCoord[ 0 ].xyz / vDirectionalShadowCoord[ 0 ].w; vec2 re = smoothstep( vec2( 0. ), vec2( .07 ), min( rc.xy, 1. - rc.xy ) );
		float ring = re.x * re.y * step( rc.z, 1. ), part = UNROLLED_LOOP_INDEX == 0 ? ring : 1. - ring;
		float lit = softSun( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ], receiveShadow ? part : 0. );
		#if UNROLLED_LOOP_INDEX == 0 && NUM_DIR_LIGHT_SHADOWS > 2
		if ( receiveShadow && part > 0. ) lit = min( lit, softSun( directionalShadowMap[ 2 ], directionalLightShadows[ 2 ].shadowMapSize, directionalLightShadows[ 2 ].shadowBias, directionalLightShadows[ 2 ].shadowRadius, vDirectionalShadowCoord[ 2 ], part ) );
		#elif UNROLLED_LOOP_INDEX == 2
		part = 0.;
		#endif
		directLight.color *= part * ( receiveShadow && part > 0. ? lit : 1. ); }
		#else
		directLight.color *= UNROLLED_LOOP_INDEX == 0 ? 1. : 0.;
		#endif
`);
const sun=new T.DirectionalLight('#ffe6c4',4.3);sun.castShadow=true;sun.shadow.mapSize.set(SMAP,SMAP);
Object.assign(sun.shadow.camera,{left:-SR,right:SR,top:SR,bottom:-SR,near:10,far:1300});sun.shadow.bias=-.0007;sun.shadow.normalBias=.13;sun.shadow.radius=2.5;sun.shadow.autoUpdate=false;
const sun2=new T.DirectionalLight('#ffe6c4',4.3);sun2.castShadow=true;sun2.shadow.mapSize.set(2048,2048);Object.assign(sun2.shadow.camera,{near:10,far:1900});sun2.shadow.bias=-.0009;sun2.shadow.normalBias=.45;sun2.shadow.autoUpdate=false;
/* Buildings and trees stand still, so sun and sun2 keep their shadow pictures until the rider has moved a few metres.
   sun3 adds no light: it only draws the shadows of cars, people and the tram, every frame. */
const sun3=new T.DirectionalLight('#ffe6c4',4.3);sun3.castShadow=true;sun3.shadow.mapSize.set(PHONE?1536:3072,PHONE?1536:3072);Object.assign(sun3.shadow.camera,{near:10,far:1300});sun3.shadow.bias=-.0001;sun3.shadow.normalBias=.13;
scene.add(sun,sun.target,sun2,sun2.target,sun3,sun3.target);
let castOf=null,still=[],movers=[],castMode=null;
function casters(m){if(!W)return;if(castOf!==W){castOf=W;castMode=null;still=[];movers=[];W.group.traverse(o=>{if(o.isMesh&&o.castShadow)(o.userData.mover?movers:still).push(o)})}
  if(castMode===m)return;castMode=m;for(const o of still)o.castShadow=!m;for(const o of movers)o.castShadow=m}
for(const[l,m]of[[sun,false],[sun2,false],[sun3,true]]){const f=l.shadow.updateMatrices;l.shadow.updateMatrices=function(...a){casters(m);return f.apply(this,a)}}
/* keep the shadow picture locked to its own pixel grid, otherwise edges crawl while riding */
const LX=new T.Vector3(0,1,0).cross(SUN).normalize(),LY=SUN.clone().cross(LX).normalize();
function aimSun(l,x,z,half,dist){const c=l.shadow.camera;if(c.right!=half){c.left=c.bottom=-half;c.right=c.top=half;c.updateProjectionMatrix()}const t=2*half/l.shadow.mapSize.x,p=l.target.position.set(x,0,z),a=p.dot(LX),b=p.dot(LY);p.addScaledVector(LX,Math.round(a/t)*t-a).addScaledVector(LY,Math.round(b/t)*t-b);l.position.copy(p).addScaledVector(SUN,dist);l.updateMatrixWorld();l.target.updateMatrixWorld()}
const U={f:{value:0},air:{value:1},t:{value:0},cam:{value:new T.Vector3},sun:{value:SUN},gd:{value:0}};
/* two kinds of light: a bright morning, and sunrise low over the sea */
const LIGHTS={day:{name:'Morning',dir:[.70,.60,-.38],sun:'#ffe6c4',power:4.3,haze:'#a9c6dc',env:.95,ex:1,gold:0},sunrise:{name:'Sunrise',dir:[.86,.36,-.36],sun:'#ffb878',power:4.9,haze:'#e8c09c',env:.86,ex:1.08,gold:1},night:{name:'Night',dir:[.42,.60,-.55],sun:'#8ea6dc',power:.75,haze:'#2a2f43',env:1.5,ex:1.4,gold:0,night:1}};let light='day',bakeSky=null;
/* setLight lives in 2c_day.js */
const img=n=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>no(new Error('missing '+n));i.src=asset(n)});
const pix=(i,w=i.width,h=i.height)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0,w,h);return g.getImageData(0,0,w,h).data};
const TEX={};
function arr(data,s,n,srgb){const t=new T.DataArrayTexture(data,s,s,n);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=16;t.needsUpdate=true;return t}
function slice(i,s,cols,rows){const c=pix(i),W=i.width,o=new Uint8Array(s*s*4*cols*rows);for(let r=0;r<rows;r++)for(let q=0;q<cols;q++)for(let y=0;y<s;y++){const a=((r*s+y)*W+q*s)*4;o.set(c.subarray(a,a+s*4),((r*cols+q)*s*s+y*s)*4)}return o}
function bumps(d,s,n){const o=new Uint8Array(d.length),H=(l,x,y)=>{const i=(l*s*s+((y+s)%s)*s+(x+s)%s)*4;return d[i]*.3+d[i+1]*.59+d[i+2]*.11};
  for(let l=0;l<n;l++)for(let y=0;y<s;y++)for(let x=0;x<s;x++){const i=(l*s*s+y*s+x)*4;o[i]=clamp(128+(H(l,x-1,y)-H(l,x+1,y))*1.1,0,255);o[i+1]=clamp(128+(H(l,x,y-1)-H(l,x,y+1))*1.1,0,255);o[i+2]=H(l,x,y);o[i+3]=255}return o}
async function loadTextures(){
  await loadPeople();
  const[g,b,f,sk,tr,w,le,pl,p2,_]=await Promise.all(['ground.jpg','bays.jpg','fronts.jpg','sky.jpg','tram.jpg','water.jpg','leaves.webp','plants.webp','plants2.webp',].map(img));
  const gd=slice(g,512,1,9);TEX.ground=arr(gd,512,9,true);TEX.groundN=arr(bumps(gd,512,9),512,9);TEX.bays=arr(slice(b,256,8,14),256,112,true);{const n=PHONE?20:4+SHOPS.length,d=new Uint8Array(512*512*4*n);d.set(slice(f,512,4,5));TEX.fronts=arr(d,512,n,true)}
  const t2=(i,srgb=true)=>{const t=new T.Texture(i);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;t.needsUpdate=true;return t};
  TEX.sky=t2(sk);TEX.sky.wrapS=T.MirroredRepeatWrapping;TEX.sky.generateMipmaps=false;TEX.sky.minFilter=T.LinearFilter;
  TEX.water=t2(w,false);TEX.water.wrapS=TEX.water.wrapT=T.RepeatWrapping;
  TEX.tram=t2(tr);TEX.leaves=t2(le);TEX.plants=t2(pl);TEX.plants2=t2(p2);
}
const NOISE=`float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
`;
/* patch(): one place to add our own surface code to a standard lit material */
function patch(mat,{mover=false,pars='',color='',normal='',vert='',vpars='',uniforms={}}){
  mat.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:U.t,uCam:U.cam,uFr:U.f,uAir:U.air,uG:{value:TEX.ground},uGN:{value:TEX.groundN}},NU,uniforms);
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',T.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )','texture2D( map, vMapUv, -.7 )'));s.vertexShader='attribute vec2 rng;uniform float uAir;varying vec2 vFd;attribute vec3 info;varying vec3 vI;varying vec3 vP;varying vec3 vWN;uniform vec3 uCam;\n'+vpars+'\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      ${vert}
      vFd=vec2(1.,0.);
      #ifdef USE_INSTANCING
      if(rng.y>0.){float to=rng.y>=150.?rng.y*uAir:rng.y,dc=distance(uCam.xz,instanceMatrix[3].xz);vFd=vec2(rng.x>0.?smoothstep(rng.x*.80,rng.x,dc):1.,smoothstep(to*.80,to,dc));if(vFd.x<=0.||vFd.y>=1.)transformed=vec3(0.);}
      #endif
      vI=info;vec4 wp0=vec4(transformed,1.);vec3 wn0=objectNormal;
      #ifdef USE_INSTANCING
      wp0=instanceMatrix*wp0;wn0=mat3(instanceMatrix)*wn0;
      #endif
      vP=(modelMatrix*wp0).xyz;vWN=normalize(mat3(modelMatrix)*wn0);`);
    s.fragmentShader='varying vec2 vFd;uniform float uFr;varying vec3 vI;varying vec3 vP;varying vec3 vWN;uniform float uT;uniform vec3 uCam;uniform mediump sampler2DArray uG,uGN;float R0=-1.,SPC=0.;vec3 WN=vec3(0.);float GLOW=0.;\n'+NOISE+NIGHT+`
      vec3 bN=vec3(0.);float bA=0.;
      vec3 surf(vec2 p,float l,float s){vec2 q=p/s;float k=smoothstep(.3,.7,ns(p*.21/s*2.));mat2 m=mat2(.8,-.6,.6,.8);
        vec3 a=texture(uG,vec3(q,l),-.7).rgb,b=texture(uG,vec3(m*q*.77+.37,l),-.7).rgb;vec3 n=mix(texture(uGN,vec3(q,l)).xyz,texture(uGN,vec3(m*q*.77+.37,l)).xyz,k)*2.-1.;bN=n;return mix(a,b,k);}
      `+pars+'\n'+s.fragmentShader.replace('#include <color_fragment>','if(vFd.x<1.||vFd.y>0.){float dn=fract(52.9829189*fract(dot(gl_FragCoord.xy+5.588238*uFr,vec2(.06711056,.00583715))));if(dn>=vFd.x||dn<vFd.y)discard;}   // things melt in and out with distance, they never pop\n#include <color_fragment>\n{'+color+'}'+(mover?'':WETCODE))
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(R0>=0.)roughnessFactor=R0;')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(normal||'if(dot(WN,WN)>0.)normal=normalize((viewMatrix*vec4(WN,0.)).xyz);'))
      .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nif(R0>=1.){material.specularColor=vec3(0.);material.specularF90=0.;}if(SPC>0.)material.specularColor=max(material.specularColor,vec3(SPC));   // photo cut-outs must not shine')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*GLOW;if(uNt>0.)totalEmissiveRadiance+=(EMI+diffuseColor.rgb*lampLight(normalize(vWN)))*uNt;')};
  if(mover){const f=mat.onBeforeCompile;mat.onBeforeCompile=(s,r)=>{f(s,r);s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.a='+(mover===true?'0.':mover)+';')}}   // tells the smoothing pass: this moves by itself
  const k=color+normal+vert+mover;mat.customProgramCacheKey=()=>k;return mat}
const std=o=>new T.MeshStandardMaterial({vertexColors:true,roughness:.9,envMapIntensity:1,...o});
const FLAT='WN=normalize(vec3(-bN.x*bA,1.,-bN.y*bA));';                // turns the photo's own grain into bumps
const MAT={};
function makeMaterials(){
  MAT.road=o=>patch(std({polygonOffset:true,polygonOffsetFactor:-o,polygonOffsetUnits:-o*4,depthWrite:false}),{color:`
    vec3 a=surf(vP.xz,0.,2.6);float old=smoothstep(.50,.66,ns(vP.xz*.045+3.7))*step(0.,vI.z)*step(vI.z,2.5);if(old>.01)a=mix(a,surf(vP.xz,6.,5.2)*.92,old*.6);float g=lum(a),lane=vI.x*vI.z,f=fract(lane),wide=vI.z;
    a*=vColor;float tr=exp(-pow((abs(f-.5)-.24)*9.,2.));a*=1.-.10*tr*step(.9,wide)+.09*(ns(vP.xz*.5)-.5)+.12*(ns(vP.xz*.07)-.5);
    a*=mix(1.,.86,exp(-pow((f-.5)*8.,2.))*step(.9,wide)*ns(vP.xz*vec2(.6)));             // oil line between the wheel tracks
    float seam=smoothstep(.035,.0,abs(fract(vP.x*.031+ns(vP.xz*.05)*.25)-.5))*.25;a*=1.-seam*.4;
    float paint=0.;if(wide>1.5){float k=floor(lane+.5),e=abs(lane-k),aa=fwidth(lane);
      if(k>.5&&k<wide-.5)paint=(1.-smoothstep(.018,.026+aa,e))*step(.5,fract(vI.y/9.));}
    if(wide<-.5)paint=1.;
    float wear=smoothstep(.12,.42,g+ns(vP.xz*3.)*.28);a=mix(a,vec3(.80,.80,.77)*(.72+g*.9),paint*mix(.35,.93,wear));
    diffuseColor.rgb=a;bA=.55*(1.-paint*.6);R0=mix(.93,.62,tr*.4)-paint*.2;${FLAT}`});
  MAT.walk=patch(std({}),{color:`
    bool pv=vI.z>.5;vec3 a=pv?surf(vP.xz,4.,1.2):surf(vWN.y>.6?vP.xz:vec2(dot(vP.xz,vec2(.8,.77)),vP.y*2.),1.,2.4);if(pv){a=texture(uG,vec3(vP.xz/2.1,5.),-.7).rgb;bN=texture(uGN,vec3(vP.xz/2.1,5.)).xyz*2.-1.;}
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
  MAT.build=patch(std({}),{uniforms:{uB:{value:TEX.bays},uF:{value:TEX.fronts},uH:{value:HOLES()},uLk:{value:SHOPS.map((s,i)=>i<16?i:PHONE?s.like:i+4)},uSr:{value:new T.Vector2(SHOPR[0],SHOPR[1])}},pars:`uniform mediump sampler2DArray uB,uF;uniform vec4 uH[${SHOPS.length}];uniform float uLk[${SHOPS.length}];uniform vec2 uSr;`,color:`
    float code=floor(vI.z+.002),hs=floor(fract(vI.z+.002)*97.+.3)/97.;
    if(code<8.||code>10.5){vec2 q=vI.xy,id=floor(q),f=fract(q),dx=dFdx(q),dy=dFdy(q);f.y=1.-f.y;dx.y=-dx.y;dy.y=-dy.y;vec3 c;
      if(code<2.5||code>10.5){float l=(code<2.5?code:code-8.)*16.+floor(h1(id+hs*57.)*16.);bool mir=h1(id+hs*91.+4.)>.5&&code!=2.&&code!=13.;if(mir){f.x=1.-f.x;dx.x=-dx.x;dy.x=-dy.x;}c=textureGrad(uB,vec3(clamp(f,.006,.994),l),dx*.6,dy*.6).rgb;}
      else{int sk=int(id.x+.5);float l=code<3.5?uLk[sk]:code+12.;
        if(code<3.5&&id.y>1.5){vec4 H=uH[sk];float v=1.-f.y;if(f.x>H.x&&f.x<H.z&&v<H.y){float dn=fract(52.9829189*fract(dot(gl_FragCoord.xy+5.588238*uFr,vec2(.06711056,.00583715))));if(uCam.y<60.&&dn>=smoothstep(uSr.x,uSr.y,distance(uCam.xz,vP.xz)))discard;}}   // the window is open: a real room stands behind it
        c=textureGrad(uF,vec3(clamp(f,.004,.996),l),dx*.6,dy*.6).rgb;}
      if(code>2.5&&code<3.5&&id.y>.5&&id.y<1.5){float v=1.-f.y,k=hs*3.99,rib=mix(.5+.5*sin(v*230.),.5,smoothstep(.2,.9,fwidth(v*230.)/3.14)),a=step(.09,f.x)*step(f.x,.91)*step(v,.64),fr=step(.07,f.x)*step(f.x,.93)*step(v,.70);c=mix(vec3(.80,.78,.73),vec3(.30,.31,.32),fr);c=mix(c,(k<1.?vec3(.62,.65,.66):k<2.?vec3(.44,.55,.58):k<3.?vec3(.66,.60,.50):vec3(.50,.52,.55))*(.80+.26*rib)*(.86+.14*smoothstep(.0,.12,v)),a);}   // a wall without a shop: a roller shutter
      float g=lum(c),fa=clamp(max(length(dx),length(dy))*1.5,0.,1.);
      float gl=smoothstep(.36,.12,g)*step(c.r,c.b*1.25);if(code==2.)gl=max(gl,step(.05,f.x)*step(f.x,.96)*step(.05,f.y)*step(f.y,.8));
      if(code==13.)gl=step(.04,f.x)*step(f.x,.97)*step(.03,f.y)*step(f.y,.84)*.85;
      if(code<1.5)gl=max(gl,.55*step(.08,f.x)*step(f.x,.92)*step(.14,f.y)*step(f.y,.6)*smoothstep(.0,.05,c.b-c.r));
      float ge=code<1.5?max(smoothstep(.36,.12,g)*step(c.r,c.b*1.25),.55*step(.08,f.x)*step(f.x,.92)*step(.14,f.y)*step(f.y,.6)*smoothstep(.06,.16,c.b-c.r)):code<8.?smoothstep(.26,.05,g)*step(c.r,c.b*1.25):gl;   // which parts are glass that can light up at night
      c=mix(c,c*vColor,1.-gl*.8);diffuseColor.rgb=c*(1.-.35*gl);R0=mix(.82,.07,gl);
      vec3 N=normalize(vWN);vec3 tg=normalize(cross(vec3(0.,1.,0.),N));float w=(h1(id*1.7+hs)-.5)*.05,w2=(h1(id*2.3+hs+5.)-.5)*.05;WN=normalize(N+gl*(tg*w+vec3(0.,w2,0.)));
      if(code>2.5&&code<3.5)GLOW=.22*smoothstep(.25,.7,g)*(id.y>.5&&id.y<1.5?0.:1.);
      if(uNt>0.){if(code>2.5&&code<3.5&&id.y>.5&&id.y<1.5){gl=0.;}else if(code>2.5&&code<3.5){EMI=c*(.35+1.1*smoothstep(.10,.6,g))*vec3(1.05,.95,.80);if(id.y>1.5)EMI*=mix(.30,1.,max(step(f.y,.285),smoothstep(uSr.x,uSr.y,distance(uCam.xz,vP.xz))));}
        else if(ge>.1){float q=h1(id*3.1+hs*41.),hw=code>3.5&&code<8.?1.:0.,on=mix(step(.60,q)*step(h1(id*7.7+hs*3.),uNt*1.02),.34,fa);vec3 w=mix(vec3(1.,.60,.27),vec3(.72,.86,1.),step(.80,h1(id*1.3+hs*7.))*(1.-hw));EMI=w*(1.-.55*hw)*ge*smoothstep(.1,.4,ge)*on*(.18+.75*h1(id*5.3+hs))*(.45+.55*f.y)*(.5+min(g,.55)*2.2);}}
      float dirt=1.-.14*ns(vec2(vI.x*3.,vI.y*.6)+hs*9.)*(step(code,7.)+step(10.5,code));diffuseColor.rgb*=dirt;}
    else if(code<9.){float r=sin(vI.x*31.4);diffuseColor.rgb*=.93+.1*r*(1.-smoothstep(25.,70.,distance(vP,uCam)))+.1*(ns(vP.xz*.8)-.5);R0=.5;}
    else if(code<10.){vec3 c=mix(vec3(.62),surf(vWN.y>.6||vWN.y<-.6?vP.xz:vec2(dot(vP.xz,vec2(.8,.77)),vP.y),1.,3.4),.6);diffuseColor.rgb*=c/.62;bA=.25;R0=.88;if(vWN.y>.6){${FLAT}}else{float st=ns(vec2(dot(vP.xz,vec2(1.3)),vP.y*.12));diffuseColor.rgb*=1.-.13*smoothstep(.55,.9,st);}}
    else{R0=fract(vI.z);}`});
  /* inside a shop. The colours already hold the light of its lamps. 2+: a piece of the shop photo, 20+: lamps, 22+: a TV */
  MAT.shop=patch(std({}),{uniforms:{uF:{value:TEX.fronts}},pars:'uniform mediump sampler2DArray uF;',color:`float z=vI.z;vec3 a=vColor;R0=.7;float glow=mix(1.75,1.55,uNt);
    if(z>=22.){vec2 q=vI.xy;float s=floor(uT*.37),k=fract(uT*.37);vec3 A=vec3(h1(vec2(s,1.)),h1(vec2(s,2.)),h1(vec2(s,3.)));float w=ns(vec2(q.x*3.+s*7.+k*1.5,q.y*3.+s)),b=smoothstep(.45,.55,w);a=mix(mix(vec3(.10,.35,.60),vec3(.12,.45,.16),step(q.y,.45)),A*.9+.1,b*.7);a+=.25*step(.88,q.y)*step(q.x,.3);a*=1.4;R0=.1;glow*=1.2;}
    else if(z>=20.){a=vColor;glow*=mix(4.5,3.2,uNt);}
    else if(z>=2.){a=texture(uF,vec3(vI.xy,floor(z-2.)),-.8).rgb;a*=a*.35+.85;a*=vColor;}
    else if(z>=1.){R0=.35;vec2 q=vI.xy;float r=h1(floor(vP.xz*41.)+floor(vP.y*3.)),lb=step(.12,q.x)*step(q.x,.88)*step(.28,q.y)*step(q.y,.74);a=mix(a,r<.5?vec3(.80)*lum(a+.55):a*.35,lb);float tx=step(.22,q.x)*step(q.x,.78)*step(.5,fract(q.y*11.+r))*lb*step(.35,h1(vec2(floor(q.x*9.),floor(q.y*11.))+r));a*=1.-.55*tx;a*=1.-.35*step(.93,q.y);}
    else R0=z;
    a*=1.+.05*(ns(vP.xz*3.)-.5);diffuseColor.rgb=a*.34;GLOW=glow;`});
  MAT.shopGlass=patch(new T.MeshStandardMaterial({transparent:true,opacity:.13,roughness:.04,color:'#cfe6ea',depthWrite:false,envMapIntensity:1.7,side:T.DoubleSide}),{color:''});
  MAT.glass=std({transparent:true,opacity:.2,roughness:.05,color:'#bfe0e2',depthWrite:false,envMapIntensity:1.6});
  MAT.plain=patch(std({side:T.DoubleSide}),{color:'R0=fract(vI.z);if(vI.z>2.5)EMI=vColor*7.;if(R0>.935&&R0<.96&&abs(vWN.y)<.8){float k=ns(vec2(dot(vP.xz,vec2(17.,13.)),vP.y*4.))*.6+ns(vec2(dot(vP.xz,vec2(41.,-37.)),vP.y*11.))*.4;diffuseColor.rgb*=.55+.8*k;}'});
  const cut=(m,extra={})=>std({map:m,alphaTest:.42,alphaToCoverage:true,side:T.DoubleSide,roughness:.75,...extra});
  MAT.leaf=patch(cut(TEX.leaves),{color:'diffuseColor.rgb=mix(vec3(lum(diffuseColor.rgb)),diffuseColor.rgb,.84)*mix(vec3(.98,1.04,.95),vec3(.62,.74,.46),smoothstep(-.02,.12,diffuseColor.r-diffuseColor.g*.85))*1.25;R0=1.;',normal:`{vec3 n=normalize(vWN);if(n.y<0.)n=-n;normal=normalize((viewMatrix*vec4(normalize(n+vec3(.25,.5,-.1)),0.)).xyz);}`});
  MAT.leaf2=patch(cut(TEX.plants2),{color:'diffuseColor.rgb*=1.25;R0=1.;',normal:`{vec3 n=normalize(vWN);if(n.y<0.)n=-n;normal=normalize((viewMatrix*vec4(normalize(n+vec3(.25,.5,-.1)),0.)).xyz);}`});
  MAT.plant2=patch(cut(TEX.plants2),{color:'diffuseColor.rgb*=1.2*mix(.6,1.,smoothstep(0.,.5,vI.y));R0=1.;',normal:'normal=normalize((viewMatrix*vec4(normalize(vec3(.3,.9,-.15)+normalize(uCam-vP)*.4),0.)).xyz);'});
  MAT.plant=patch(cut(TEX.plants),{color:'diffuseColor.rgb*=1.1*mix(.62,1.,smoothstep(0.,.5,vI.y))*1.15;R0=1.;',normal:'normal=normalize((viewMatrix*vec4(normalize(vec3(.3,.9,-.15)+normalize(uCam-vP)*.4),0.)).xyz);'});
  makePeople();
  MAT.tram=patch(std({map:TEX.tram,roughness:.4}),{mover:true,color:'if(vI.z>.5){diffuseColor.rgb=vColor;R0=vI.z-1.;}else{float g=lum(diffuseColor.rgb);R0=mix(.35,.06,smoothstep(.2,.08,g));}'});
  sky.material=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{m:{value:TEX.sky},s:U.sun,h:{value:HAZE},env:{value:0},t:U.t,gd:U.gd,nt:NU.uNt,wt:NU.uWet},
    vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;uniform vec3 s,h;uniform sampler2D m;uniform float env,t,gd,nt,wt;float hh(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}void main(){vec3 v=normalize(d);float e=asin(clamp(v.y,-1.,1.))/1.5708,az=atan(v.x,-v.z)/3.14159;
      vec3 c=textureLod(m,vec2(az*1.0+.2+t*.0004,clamp(e*1.05+.015,.0,.985)),0.).rgb;c=mix(c,vec3(.02,.13,.48),smoothstep(.72,.96,e));c*=1.55;c=mix(c,vec3(dot(c,vec3(.33))),.10);
      float a=max(dot(v,s),0.);if(gd>0.){float q=dot(c,vec3(.3,.5,.2)),e2=max(v.y,0.);vec3 w=mix(vec3(1.25,.74,.46),vec3(.70,.78,1.02),smoothstep(.04,.55,e2));w=mix(w,vec3(1.45,.80,.42),pow(a,3.)*.7);c=mix(c,q*w*1.12,gd*mix(.92,.5,smoothstep(.1,.8,e2)));c+=gd*vec3(1.,.46,.16)*pow(a,9.)*.35;}
      float cl=dot(c,vec3(.33)),sd=(1.-nt)*(1.-wt);c=mix(c,vec3(.46,.50,.54)*(.62+.42*cl),wt);
      if(nt>0.){float up=max(v.y,0.);vec3 n=mix(vec3(.034,.046,.078),vec3(.008,.012,.030),smoothstep(0.,.55,up))+cl*vec3(.020,.022,.030);n+=vec3(.085,.050,.026)*exp(-up*7.)*(.55-.45*v.x);
        vec3 rn=vec3(.040,.040,.046)*(.6+.8*cl)+vec3(.05,.034,.022)*exp(-up*5.);{vec3 g=v*170.,i=floor(g);float r=hh(i);if(r>.9935&&env<.5){vec3 q=fract(g)-.5;n+=vec3(.9,.95,1.)*smoothstep(.30,.0,length(q))*(.25+1.3*hh(i+9.))*smoothstep(.02,.25,up)*(1.-smoothstep(.35,.75,cl));}
          n+=vec3(1.,.97,.88)*(smoothstep(.99962,.99972,a)*2.2+pow(a,350.)*.10+pow(a,30.)*.02);}c=mix(c,mix(n,rn,wt),nt);}
      c=mix(h*1.12,c,smoothstep(-.005,.13,v.y));c+=vec3(1.,.82,.58)*sd*(pow(a,900.)*18.*(1.-env*.6)+pow(a,24.)*.32+pow(a,5.)*.10);
      if(env>.5){float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,.42)*vec3(1.05,1.,.95);}if(env>.5&&v.y<0.)c=mix(vec3(.30,.29,.27)*mix(1.,.07,nt),h*.7,smoothstep(-.25,0.,v.y));gl_FragColor=vec4(c,1.);}`});
  const es=new T.Scene,dome=new T.Mesh(sky.geometry,sky.material);es.add(dome);sky.material.uniforms.env.value=1;
  const pm=new T.PMREMGenerator(R);let made=null;bakeSky=()=>{sky.material.uniforms.env.value=1;const r=pm.fromScene(es,.01,1,20000);scene.environment=r.texture;made?.dispose();made=r;sky.material.uniforms.env.value=0};dayLoad();
}
const sky=new T.Mesh(new T.SphereGeometry(8000,48,24));sky.renderOrder=-20;sky.frustumCulled=false;scene.add(sky);
class M3{                                                              // collects triangles into one mesh
  constructor(){this.p=[];this.n=[];this.c=[];this.a=[];this.i=[];this.t=[]}
  v(x,y,z,nx,ny,nz,c,a=0,b=0,s=0,u,w){this.p.push(x,y,z);this.n.push(nx,ny,nz);this.c.push(c.r,c.g,c.b);this.a.push(a,b,s);if(u!==undefined)this.t.push(u,w);return this.p.length/3-1}
  quad(P,N,c,A){const o=this.p.length/3;P.forEach((p,i)=>this.v(p[0],p[1],p[2],N[0],N[1],N[2],c,A?.[i]?.[0],A?.[i]?.[1],A?.[i]?.[2]));this.i.push(o,o+1,o+2,o,o+2,o+3)}
  add(g,c,s=0,uv){g=g.index?g.toNonIndexed():g;const P=g.attributes.position,N=g.attributes.normal,V=g.attributes.uv,k=new T.Color(c);for(let i=0;i<P.count;i++){const q=[P.getX(i),P.getY(i),P.getZ(i)];this.i.push(uv?this.v(...q,N.getX(i),N.getY(i),N.getZ(i),k,0,q[1],s,V.getX(i),V.getY(i)):this.v(...q,N.getX(i),N.getY(i),N.getZ(i),k,0,q[1],s))}return this}
  geo(){const g=new T.BufferGeometry(),f=(n,a,k)=>g.setAttribute(n,new T.Float32BufferAttribute(a,k));f('position',this.p,3);f('normal',this.n,3);f('color',this.c,3);f('info',this.a,3);if(this.t.length)f('uv',this.t,2);g.setIndex(this.i);this.g=g;return g}
  mesh(mat,cast=true){const o=new T.Mesh(this.geo(),mat);o.castShadow=cast;o.receiveShadow=true;return o}
}
