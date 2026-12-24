/* ===== 3c. HELICOPTER, SPEEDBOAT AND YACHT: the shapes. Front is +z, left is +x, sizes in metres, water or ground is y = 0 ===== */
const HELI=KINDS.length,BOAT=HELI+1,YACHT=HELI+2,LAND=()=>KINDS.filter(k=>!k.craft);
KINDS.push({name:'helicopter',craft:'heli',L:9,W:2.6,top:52/.7,power:9,balls:[[1.3,1.05],[-.5,1.1],[-3.2,.35],[-5.6,.35]],H:3},
  {name:'speedboat',craft:'boat',L:6.8,W:2.3,top:25/.7,power:8,balls:[[2.1,.85],[0,1.08],[-2.1,1.08]],H:1.4},
  {name:'yacht',craft:'yacht',L:46,W:9.2,top:12/.7,power:1.6,balls:[],H:7});
/* four corners with a normal each; the winding is put right by itself */
const qd=(M,P,N,col,part,zone=0,a=0)=>{const n=i=>N[i]||N[0],k=typeof col=='string'?C(col):col,o=P.map((p,i)=>M.v(p[0],p[1],p[2],n(i)[0],n(i)[1],n(i)[2],k,part,zone,a)),[A,B,D,E]=P,u=[D[0]-A[0],D[1]-A[1],D[2]-A[2]],v=[E[0]-B[0],E[1]-B[1],E[2]-B[2]],q=(u[1]*v[2]-u[2]*v[1])*n(0)[0]+(u[2]*v[0]-u[0]*v[2])*n(0)[1]+(u[0]*v[1]-u[1]*v[0])*n(0)[2];q>=0?M.i.push(o[0],o[1],o[2],o[0],o[2],o[3]):M.i.push(o[0],o[2],o[1],o[0],o[3],o[2])};
/* a grid of points becomes a smooth skin; out(x,y,z) says which way is outside */
function skin(M,G,out,col,part,zone=0,a=0,ring=false){const R=G.length,S=G[0].length,at=(i,j)=>G[clamp(i,0,R-1)][ring?(j+S)%S:clamp(j,0,S-1)],nrm=(i,j)=>{const p=at(i-1,j),q=at(i+1,j),r=at(i,j-1),s=at(i,j+1),u=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],v=[s[0]-r[0],s[1]-r[1],s[2]-r[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1,o=out(...at(i,j)),e=n[0]*o[0]+n[1]*o[1]+n[2]*o[2]>=0?1:-1;return n.map(x=>x/l*e)},NN=G.map((g,i)=>g.map((_,j)=>nrm(i,j)));
  for(let i=0;i<R-1;i++)for(let j=0;j<(ring?S:S-1);j++){const k=(j+1)%S;qd(M,[G[i][j],G[i][k],G[i+1][k],G[i+1][j]],[NN[i][j],NN[i][k],NN[i+1][k],NN[i+1][j]],col,part,zone,a)}}
/* a round body along z: [z, half width, bottom, top, squareness] */
function hullZ(M,rows,n,seg,col,part,zone,a){const f=[1,2,3,4].map(k=>curve(rows.map(r=>[r[0],r[k]]))),z0=rows[0][0],z1=rows.at(-1)[0],G=[];for(let i=0;i<=n;i++){const t=i/n,z=lerp(z0,z1,t),w=f[0](z),b=f[1](z),h=f[2](z),e=2/f[3](z),R0=[];for(let j=0;j<seg;j++){const q=j/seg*TAU,c=Math.cos(q),s=Math.sin(q);R0.push([Math.sign(c)*Math.pow(Math.abs(c),e)*w,(b+h)/2+Math.sign(s)*Math.pow(Math.abs(s),e)*(h-b)/2,z])}G.push(R0)}skin(M,G,(x,y,z)=>[x,y-(f[1](z)+f[2](z))/2,0],col,part,zone,a,true)}
/* walls round an outline of [x,z] points, with a flat top */
function room3(M,lo,hi,y0,y1,col,part,zone,a,cap=true,open=false){const n=lo.length,e=(P,i)=>{const p=P[(i+n)%n],q=P[(i+1)%n],x=q[1]-p[1],z=p[0]-q[0],l=Math.hypot(x,z)||1;return[x/l,z/l]},cx=lo.reduce((s,p)=>s+p[0],0)/n,cz=lo.reduce((s,p)=>s+p[1],0)/n;
  for(let i=0;i<n-(open?1:0);i++){const j=(i+1)%n,m=e(lo,i),sg=(m[0]*((lo[i][0]+lo[j][0])/2-cx)+m[1]*((lo[i][1]+lo[j][1])/2-cz))>=0?1:-1,mix=o=>{const q=e(lo,o),d=q[0]*m[0]+q[1]*m[1],s=d>.72?[m[0]+q[0],m[1]+q[1]]:m,l=Math.hypot(...s);return[s[0]/l*sg,.12,s[1]/l*sg]},A=mix(i-1),B=mix(i+1);qd(M,[[lo[i][0],y0,lo[i][1]],[lo[j][0],y0,lo[j][1]],[hi[j][0],y1,hi[j][1]],[hi[i][0],y1,hi[i][1]]],[A,B,B,A],col,part,zone,a)}
  if(cap){const c=hi.reduce((s,p)=>[s[0]+p[0]/n,s[1]+p[1]/n],[0,0]);for(let i=0;i<n;i++){const j=(i+1)%n;qd(M,[[c[0],y1,c[1]],[hi[i][0],y1,hi[i][1]],[hi[j][0],y1,hi[j][1]],[c[0],y1,c[1]]],[[0,1,0]],col,part,zone,a)}}}
const noseBox=(w,z0,z1,r,n=9)=>{const L=[[-w,z0]];for(let i=0;i<=n*2;i++){const q=Math.PI-i/(n*2)*Math.PI,c=Math.cos(q),s=Math.sin(q);L.push([Math.sign(c)*Math.pow(Math.abs(c),.7)*w,z1-r+Math.pow(s,.8)*r])}L.push([w,z0]);return L};

/* ---- helicopter: a light tour machine on floats, so it can come down on water too ---- */
function heliBody(){const M=new M3,W1=C('#ffffff'),dk='#15181b',gr='#b9c0c5';
  hullZ(M,[[-6.95,.10,1.72,1.94,2],[-5,.15,1.62,1.95,2],[-3.3,.20,1.52,1.96,2],[-2.4,.32,1.36,2.02,2.1],[-1.8,.52,1.10,2.12,2.3],[-1.2,.76,.86,2.24,2.5],[-.4,.89,.74,2.32,2.7],[.4,.91,.71,2.32,2.7],[1.1,.89,.72,2.24,2.6],[1.7,.81,.76,2.06,2.4],[2.2,.65,.84,1.84,2.2],[2.55,.42,.98,1.60,2],[2.72,.20,1.12,1.42,2],[2.76,.02,1.24,1.30,2]],54,40,W1,0,1);
  put3(M,egg(0,2.36,-.55,.44,.27,1.15),'#fff',8);put3(M,egg(0,2.40,.18,.26,.15,.30),dk,7,.5);for(const s of[-1,1])put3(M,rod([s*.30,2.34,-1.30],[s*.42,2.40,-1.78],.085,.095,14),'#54595d',7,.3);
  put3(M,rod([0,2.5,-.1],[0,2.98,-.1],.055,.045,12),gr,7,.3);put3(M,egg(0,2.62,-.1,.15,.10,.2),dk,7,.5);
  /* tail */
  {const f=(y0,y1,z0,z1,z2,z3,t)=>{const P=s=>[[s*t,y0,z0],[s*t,y0,z1],[s*t*.6,y1,z3],[s*t*.6,y1,z2]];qd(M,P(1),[[1,0,0]],W1,8);qd(M,P(-1),[[-1,0,0]],W1,8);for(const[a,b,n]of[[0,3,[0,0,-1]],[1,2,[0,.3,1]],[2,3,[0,1,0]]]){const p=P(1),q=P(-1);qd(M,[p[a],p[b],q[b],q[a]],[n],W1,8)}};f(1.85,3.0,-6.98,-6.25,-7.35,-7.0,.05);f(1.75,1.12,-6.95,-6.45,-7.15,-6.85,.045)}
  put3(M,brick(0,1.86,-5.25,2.3,.045,.52),'#fff',8);for(const s of[-1,1])put3(M,brick(s*1.16,1.92,-5.28,.035,.46,.6),'#fff',8);put3(M,rod([-.10,1.98,-6.85],[-.30,1.98,-6.85],.045,.04,10),gr,7,.3);
  /* floats and the struts that hold them */
  for(const s of[-1,1]){hullZ(M,[[-2.55,.05,.20,.34,2],[-2.35,.17,.09,.45,2],[-1.6,.27,.0,.55,2],[1.6,.28,.0,.56,2],[2.35,.22,.10,.56,2],[2.75,.10,.28,.52,2],[2.85,.02,.38,.44,2]].map(r=>r),22,16,C('#e9c22b'),7,2,.6);
    for(let i=M.p.length/3-22*16*4;i<M.p.length/3;i++)M.p[i*3]+=s*1.18;for(const z of[1.15,-.95]){put3(M,rod([s*1.18,.50,z],[s*.62,.84,z*.88],.038,.038,10),dk,7,.4);put3(M,brick(s*1.18,.545,z,.13,.05,.34),dk,7,.5)}put3(M,rod([s*1.18,.58,1.25],[s*1.18,.58,-1.15],.03,.03,8),gr,7,.35)}
  put3(M,egg(0,.72,1.55,.10,.10,.12,12),'#f4f8ff',9);put3(M,egg(0,3.02,-7.16,.045,.05,.06,10),'#ff2a1c',10);put3(M,rod([.2,.72,-.6],[.2,.52,-.9],.012),dk,7,.5);put3(M,rod([-.75,2.08,.9],[-.85,2.42,.65],.010),dk,7,.5);
  /* wipers, air speed tube, aerials, engine grilles, a step and door handles */
  for(const s of[-1,1]){put3(M,rod([s*.07,1.30,2.70],[s*.30,1.72,2.36],.010,.008,6),dk,7,.6);put3(M,rod([s*.62,1.02,2.18],[s*.66,1.00,2.52],.012,.010,6),gr,7,.3);for(let i=0;i<5;i++)put3(M,brick(s*.43,2.30+i*.045,-.62,.05,.016,.52),dk,7,.6);put3(M,rod([s*.90,.86,.75],[s*1.10,.66,.75],.018,.018,8),dk,7,.5);put3(M,rod([s*.90,.86,.30],[s*1.10,.66,.30],.018,.018,8),dk,7,.5);put3(M,brick(s*1.12,.65,.52,.16,.025,.62),dk,7,.6);put3(M,egg(s*.885,1.22,-.24,.03,.02,.085,10),gr,7,.25)}
  put3(M,egg(0,2.02,-3.0,.02,.13,.09,10),dk,7,.5);put3(M,rod([0,1.55,-4.1],[0,1.18,-4.35],.010),dk,7,.5);put3(M,rod([0,.70,-.2],[0,.50,-.35],.012),dk,7,.5);for(const z of[.0,-.45])put3(M,egg(0,2.66,z,.07,.03,.07,10),gr,7,.3);
  return M.geo()}
function rotorGeo(tail){const M=new M3,n=tail?2:3,L=tail?.86:4.95,w=tail?.13:.25;for(let i=0;i<n;i++){const a=i/n*TAU,g=new T.BoxGeometry(L-(tail?.06:.35),tail?.02:.028,w).translate((L+(tail?.06:.35))/2,0,-w*.12),t=new T.BoxGeometry(tail?.12:.34,.032,w*1.01).translate(L-(tail?.06:.17),0,-w*.12);if(tail)for(const q of[g,t])q.rotateX(.18);put3(M,g.rotateY(a),'#24282b',7,.6);put3(M,t.rotateY(a),'#e8b92a',7,.6);if(!tail)put3(M,rod([0,0,0],[Math.cos(a)*.6,0,-Math.sin(a)*.6],.035,.03,8),'#8d959a',7,.3)}put3(M,new T.CylinderGeometry(tail?.05:.14,tail?.05:.17,tail?.10:.16,14),'#4a5055',7,.35);return M.geo()}
const HELIPAINT=`float ink=0.,win=0.;
  float yl=1.30+.10*smoothstep(-.6,1.,P.z)-.32*smoothstep(1.3,2.5,P.z);
  c=mix(c,vec3(.86,.085,.03),cv(P.y-yl+.17+.10*smoothstep(-1.,-6.,P.z)*-3.2));c=mix(c,vec3(.03,.05,.08),ln(P.y-yl+.14+.10*smoothstep(-1.,-6.,P.z)*-3.2,.022));
  if(P.z>.86){float up=cv(yl+.02-P.y),lo=cv(P.z*-1.+.93);win=up*lo*cv(P.y-2.14+.05*ax)*cv(.028-ax);float chin=cv(bx(vec2(ax,P.z),vec2(.36,2.08),vec2(.20,.30),.09))*cv(P.y-1.12);win=max(win,chin);}
  if(ax>.42){float d1=bx(P.zy,vec2(.24,1.72),vec2(.54,.35),.13),d2=bx(P.zy,vec2(-.80,1.76),vec2(.36,.30),.13);win=max(win,max(cv(d1),cv(d2)));
    ink=max(ink,ln(bx(P.zy,vec2(.24,1.52),vec2(.62,.62),.16),.004));ink=max(ink,ln(bx(P.zy,vec2(-.80,1.55),vec2(.42,.58),.14),.004)*step(P.z,-.38));float hd=bx(P.zy,vec2(-.22,1.25),vec2(.09,.016),.014);ink=max(ink,cv(hd));}
  {float rg=min(min(abs(P.z+2.35),abs(P.z+3.65)),abs(P.z+4.95)),pl=ln(rg,.004)+ln(P.z+1.42,.004)*step(P.y,2.05);ink=max(ink,pl*.8);float an=atan(P.y-1.75,P.x)*.35,rv=min(length(vec2(rg-.035,mod(an,.06)-.03)),length(vec2(abs(P.z+1.42)-.035,mod(P.y,.07)-.035)));if(P.z<-1.2)ink=max(ink,cv(rv-.007)*.55*clamp(1.5-fwidth(P.y)*90.,0.,1.));
    float gl=cv(bx(P.zy,vec2(-1.62,1.42),vec2(.13,.10),.02))*step(.3,ax);c=mix(c,vec3(.02)+.05*step(.5,fract(P.y*34.)),gl);R0=mix(R0,.6,gl);float wk=cv(bx(P.zy,vec2(-.30,.97),vec2(.75,.045),.01))*step(.4,ax);c=mix(c,vec3(.03),wk*.8);}
  c=mix(c,vec3(.01),ink*.85);c=mix(c,vec3(.016,.026,.032),win);R0=mix(R0,.035,win);SPC=mix(SPC,.2,win);EMI+=vec3(.30,.55,.62)*win*vS.y*.10;`;

/* ---- speedboat ---- */
const hwB=z=>1.13*(z<-.6?lerp(.92,1,(z+3.4)/2.8):Math.pow(Math.max(0,1-Math.pow((z+.6)/4.1,2.3)),.72)),shB=z=>.70+.30*Math.pow(clamp((z+1)/4.5,0,1),1.8);
function boatBody(){const M=new M3,W1=C('#ffffff'),dk='#14171a',cr='#efe7d8',zs=[],N=30;for(let i=0;i<=N;i++)zs.push(-3.4+6.88*i/N);const bow=z=>clamp((z-.6)/2.9,0,1);
  for(const s of[1,-1]){skin(M,zs.map(z=>{const w=hwB(z),b=bow(z),ch=lerp(.10,.62,b*b),kl=lerp(-.38,.70,Math.pow(b,2.6)),y=shB(z);return[[0,kl,z],[s*w*.42,lerp(kl,ch,.52),z],[s*w*.84,ch,z]]}),x=>[s*.2,-1,0],W1,8);
    skin(M,zs.map(z=>{const w=hwB(z),b=bow(z),ch=lerp(.10,.62,b*b),y=shB(z);return[[s*w*.84,ch,z],[s*w*.93,lerp(ch,y,.35),z],[s*w*.985,lerp(ch,y,.7),z],[s*w,y,z]]}),()=>[s,0,0],W1,0,1);
    /* side deck and the inside wall of the cockpit */
    const zc=zs.filter(z=>z<=.95),inn=z=>hwB(z)-.17;for(let i=1;i<zc.length;i++){const a=zc[i-1],b=zc[i];qd(M,[[s*hwB(a),shB(a),a],[s*inn(a),shB(a)+.02,a],[s*inn(b),shB(b)+.02,b],[s*hwB(b),shB(b),b]],[[0,1,0]],W1,8);qd(M,[[s*inn(a),shB(a)+.02,a],[s*inn(a),.26,a],[s*inn(b),.26,b],[s*inn(b),shB(b)+.02,b]],[[-s,0,0]],cr,7,0,.8);qd(M,[[0,.27,a],[s*inn(a),.27,a],[s*inn(b),.27,b],[0,.27,b]],[[0,1,0]],'#a9835a',7,0,.7)}
    put3(M,pipe(zs.filter((_,i)=>i%3==0).map(z=>[s*(hwB(z)+.012),shB(z)-.03,z]),.028,30),dk,7,.6)}
  /* front deck, slightly rounded */
  const zf=zs.filter(z=>z>=.75);skin(M,zf.map(z=>[-1,-.6,-.2,.2,.6,1].map(t=>[t*hwB(z),shB(z)+.09*(1-t*t)*Math.min(1,hwB(z)),z])),()=>[0,1,0],W1,0,2);
  qd(M,[[-hwB(zf[0])+.17,.26,zf[0]],[hwB(zf[0])-.17,.26,zf[0]],[hwB(zf[0])-.17,shB(zf[0])+.06,zf[0]],[-hwB(zf[0])+.17,shB(zf[0])+.06,zf[0]]],[[0,0,-1]],dk,7,0,.7);
  {const z=-3.4,w=hwB(z);qd(M,[[-w,shB(z),z],[w,shB(z),z],[w*.84,.10,z],[-w*.84,.10,z]],[[0,0,-1]],W1,8);qd(M,[[-w*.84,.10,z],[w*.84,.10,z],[.02,-.38,z],[-.02,-.38,z]],[[0,0,-1]],W1,8);qd(M,[[-w+.17,.26,-3.18],[w-.17,.26,-3.18],[w-.17,shB(z)+.02,-3.18],[-w+.17,shB(z)+.02,-3.18]],[[0,0,1]],cr,7,0,.8);qd(M,[[-w,shB(z)+.01,z],[w,shB(z)+.01,z],[w-.1,shB(z)+.02,-3.18],[-w+.1,shB(z)+.02,-3.18]],[[0,1,0]],W1,8)}
  /* windscreen, wheel, seats */
  {const P=[[-.92,.55],[-.80,.98],[-.40,1.22],[0,1.28],[.40,1.22],[.80,.98],[.92,.55]];for(let i=1;i<P.length;i++){const[a,b]=[P[i-1],P[i]],y=.86,t=1.28,k=.86,n=[(b[1]-a[1])*-1,.4,b[0]-a[0]],l=Math.hypot(...n);for(const e of[1,-1])qd(M,[[a[0],y,a[1]+e*.004],[b[0],y,b[1]+e*.004],[b[0]*k,t,b[1]-.26+e*.004],[a[0]*k,t,a[1]-.26+e*.004]],[n.map(v=>v/l*e)],'#0c1a20',7,0,.05)}put3(M,pipe(P.map(p=>[p[0]*.86,1.285,p[1]-.26]),.016,24),'#c9cfd3',7,.25)}
  put3(M,brick(.45,.80,.62,.70,.30,.30),dk,7,.55);put3(M,new T.TorusGeometry(.17,.016,8,20).rotateX(-.5).translate(.45,.98,.38),dk,7,.6);put3(M,rod([.45,.93,.55],[.45,.98,.38],.02),dk,7,.5);
  for(const s of[-1,1]){put3(M,brick(s*.45,.46,-.22,.54,.36,.52),cr,7,.75);put3(M,brick(s*.45,.86,-.46,.54,.62,.13).translate(0,0,0),cr,7,.75);put3(M,brick(s*.45,.90,-.385,.40,.44,.03),'#c5493a',7,.75)}
  put3(M,brick(0,.46,-2.78,1.66,.36,.56),cr,7,.75);put3(M,brick(0,.80,-3.05,1.66,.42,.12),cr,7,.75);put3(M,brick(0,.655,-2.75,1.5,.03,.46),'#c5493a',7,.75);
  /* outboard engine */
  put3(M,egg(0,1.02,-3.72,.24,.30,.36),dk,7,.25);put3(M,brick(0,.84,-3.70,.40,.10,.58),'#b9c0c4',7,.3);put3(M,brick(0,.36,-3.74,.17,.86,.26),dk,7,.4);put3(M,rod([0,-.12,-3.95],[0,-.12,-3.5],.07,.04,10),dk,7,.4);put3(M,brick(0,.62,-3.5,.34,.24,.22),'#777f84',7,.4);
  for(const s of[-1,1])put3(M,pipe([[s*.60,shB(1.6)+.06,1.55],[s*.62,shB(2)+.24,2.0],[s*.34,shB(3)+.24,2.85],[s*.12,shB(3.3)+.06,3.28]],.016,20),'#d5dade',7,.2);
  put3(M,egg(.16,1.03,3.28,.035,.035,.05,8),'#36ff6a',7,.2);put3(M,egg(-.16,1.03,3.28,.035,.035,.05,8),'#ff2a1c',10);put3(M,rod([.75,.74,-3.25],[.75,1.55,-3.25],.012),'#d5dade',7,.3);put3(M,egg(.75,1.58,-3.25,.04,.05,.04,8),'#ffffff',9);
  return M.geo()}
const BOATPAINT=`if(vI.y<1.5){float y=P.y-.055*smoothstep(.6,3.4,P.z);c=mix(c,vec3(.02,.035,.05),cv(y-.33));c=mix(c,vec3(.9,.10,.03),cv(abs(y-.42)-.035));}else{c=mix(c,vec3(.86,.80,.70),cv(bx(P.xz,vec2(0.,1.95),vec2(.40,.62),.18)));c=mix(c,vec3(.03),ln(bx(P.xz,vec2(0.,1.95),vec2(.40,.62),.18),.006)*.7);}`;

/* ---- yacht ---- */
/* the saloon: you look out through the windows because the outside skin only shows from outside */
const CABIN=[2.92,-10.32,4.9];
function yachtRoom(M){const Y=DECKY,[A,B0,B1]=CABIN,L=B1-B0,mz=(B0+B1)/2,oak='#8a5f3c',wal='#4a3020',cr='#ece5d6',lea='#cfc3ae',st='#cfd5d9',dk='#15181b',gold='#c9a45a',b=(x,y,z,w,h,d,c,r=.6)=>put3(M,brick(x,Y+y,z,w,h,d),c,7,r),lamp=(x,y,z,w,h,d,c='#fff0d2')=>put3(M,brick(x,Y+y,z,w,h,d),c,9);
  /* back wall with the open doorway, glass doors pushed aside */
  for(const s of[-1,1]){b(s*1.96,1.27,-10.42,2.28,2.55,.18,'#f0efe9',.35);b(s*.80,1.05,-10.42,.07,2.10,.22,wal,.4);put3(M,brick(s*1.42,Y+1.03,-10.28,1.15,2.0,.03),'#1a2a30',7,.05);b(s*.90,1.0,-10.25,.03,.5,.05,st,.2)}b(0,2.32,-10.42,1.66,.45,.18,'#f0efe9',.35);b(0,.015,-10.42,1.6,.03,.3,st,.3);lamp(0,2.06,-10.36,1.2,.03,.05);
  /* floor and rug */
  b(0,.012,mz,A*2,.024,L,'#6b4a30',.32);for(let i=0;i<17;i++)b(-A+.17+i*.345,.0255,mz,.008,.002,L,'#3a2618',.6);b(-1.15,.034,-7.3,2.6,.02,4.4,'#3a2354',.95);b(-1.15,.036,-7.3,2.36,.02,4.16,'#6a4a8c',.95);b(-1.15,.038,-7.3,2.2,.02,4.0,'#3a2354',.95);
  for(const s of[-1,1]){/* side walls: panels below, open windows, a shelf of light above, posts and curtains */
    b(s*(A+.05),.38,mz,.10,.76,L,cr,.6);b(s*(A-.01),.77,mz,.16,.045,L,oak,.35);b(s*(A+.03),2.33,mz,.14,.38,L,cr,.6);lamp(s*(A-.08),2.13,mz,.05,.03,L-.4);for(let z=B0+.6;z<B1;z+=1.2)b(s*(A-.002),.38,z,.012,.62,.02,'#cfc6b4',.7);
    for(let k=0;k<7;k++){const z=-9.13+k*2.35;if(z>B1-.2)break;b(s*(A+.04),1.45,z,.09,1.36,.09,cr,.5);for(let i=-3;i<4;i++)put3(M,rod([s*(A-.06),Y+.80,z+i*.055],[s*(A-.06),Y+2.12,z+i*.045],.034,.030,7),i%2?'#d9d2c2':'#e6dfcf',7,.9)}}
  /* ceiling beams and round lamps */
  for(let z=-9.1;z<4.5;z+=2.35){b(0,2.46,z,A*2,.07,.12,oak,.4)}for(let z=-8;z<4.6;z+=2.35)for(const s of[-1.5,0,1.5])put3(M,egg(s,Y+2.49,z,.085,.015,.085,14),'#fff0d2',9);
  /* front wall: panels, two pictures, a door */
  b(0,1.25,B1+.05,A*2+.2,2.5,.10,oak,.4);for(let i=-3;i<4;i++)b(i*.83,1.25,B1-.003,.012,2.5,.012,wal,.6);b(-2.05,1.10,B1-.02,.86,2.12,.05,wal,.35);b(-1.72,1.05,B1-.06,.05,.16,.05,gold,.2);b(2.05,1.55,B1-.02,1.1,.78,.05,gold,.3);b(2.05,1.55,B1-.05,1.0,.68,.02,'#1e6f86',.5);b(2.05,1.38,B1-.063,1.0,.20,.01,'#e8d9ae',.6);b(2.05,1.52,B1-.063,1.0,.05,.01,'#f4f8f6',.6);put3(M,egg(2.3,Y+1.74,B1-.063,.08,.08,.008,16),'#ffd27a',7,.5);
  /* lounge: long sofa, low table, armchair, screen on a cabinet */
  b(-2.42,.22,-7.3,.96,.36,4.3,lea,.8);b(-2.80,.58,-7.3,.20,.52,4.3,lea,.8);for(const z of[-9.36,-5.24])b(-2.42,.40,z,.96,.40,.18,lea,.8);for(let i=0;i<4;i++)b(-2.34,.45,-8.79+i*.995,.80,.14,.95,'#dcd1bd',.85);[['#6a3c9a',-9.0],['#1d1f24',-8.55],['#c9a45a',-6.1],['#6a3c9a',-5.65]].forEach(([c,z],i)=>put3(M,new T.BoxGeometry(.13,.40,.42).rotateZ(.30).translate(-2.60,Y+.70,z),c,7,.9));
  b(-1.10,.43,-7.3,.80,.05,1.7,'#101316',.06);for(const x of[-1.42,-.78])for(const z of[-8.0,-6.6])b(x,.22,z,.05,.40,.05,gold,.25);b(-1.1,.14,-7.3,.66,.03,1.5,oak,.4);b(-1.18,.475,-7.92,.26,.03,.34,'#e6e2d8',.7);b(-1.16,.50,-7.90,.22,.025,.30,'#7b3fa0',.6);
  b(2.66,.28,-7.3,.46,.52,2.7,wal,.35);for(let i=0;i<3;i++)b(2.42,.28,-8.2+i*.9,.015,.44,.86,oak,.4);b(2.70,1.22,-7.3,.05,.98,1.72,'#08090b',.12);b(2.672,1.22,-7.3,.01,.90,1.62,'#10324a',.10);lamp(2.664,1.02,-7.3,.006,.05,1.1,'#8fd0ff');b(2.60,.57,-8.35,.18,.05,.26,dk,.4);
  /* a palm in a pot in the corner */
  put3(M,rod([2.5,Y+.02,-9.75],[2.5,Y+.42,-9.75],.17,.23,16),'#e9e6de',7,.5);for(let i=0;i<11;i++){const a=i*2.4,r=.32+i%3*.1;put3(M,pipe([[2.5,Y+.42,-9.75],[2.5+Math.sin(a)*r*.4,Y+1.0+i%4*.1,-9.75+Math.cos(a)*r*.4],[2.5+Math.sin(a)*r,Y+1.02+i%4*.14,-9.75+Math.cos(a)*r]],.022,8),i%2?'#2f6b35':'#3f8443',7,.7)}
  /* bar */
  b(1.62,.52,-2.7,.44,1.0,3.0,wal,.35);b(1.56,1.05,-2.7,.66,.06,3.16,'#e9e6e0',.12);b(1.36,.20,-2.7,.05,.05,2.9,gold,.2);for(let i=0;i<9;i++)b(1.392,.56,-4.02+i*.33,.012,.86,.02,gold,.3);b(2.80,.50,-2.7,.24,.98,3.0,wal,.35);for(const y of[1.02,1.40])b(2.76,y,-2.7,.30,.03,2.9,oak,.35);
  {const c=['#1c4a34','#7a3a14','#d8b25a','#23314f','#8a1f2a','#cfe0e0'];for(let r=0;r<2;r++)for(let i=0;i<13;i++){const z=-4.0+i*.216,y=Y+[1.035,1.415][r],h=.19+(i*7%4)*.02,k=c[(i*5+r*2)%6];put3(M,rod([2.76,y,z],[2.76,y+h,z],.036,.036,9),k,7,.08);put3(M,rod([2.76,y+h,z],[2.76,y+h+.09,z],.030,.013,8),k,7,.08)}for(const[z,h]of[[-3.6,.13],[-3.45,.13],[-1.8,.13]])put3(M,rod([1.5,Y+1.08,z],[1.5,Y+1.08+h,z],.03,.04,10),'#d5e6ea',7,.05)}
  for(const z of[-3.75,-2.7,-1.65]){put3(M,rod([1.02,Y+.02,z],[1.02,Y+.05,z],.20,.19,18),st,7,.2);put3(M,rod([1.02,Y+.05,z],[1.02,Y+.68,z],.028,.028,10),st,7,.2);put3(M,rod([1.02,Y+.68,z],[1.02,Y+.78,z],.19,.20,18),'#4b2470',7,.75)}
  /* dining table for six */
  b(-2.0,.74,-2.0,1.0,.06,2.5,oak,.25);for(const z of[-2.8,-1.2])b(-2.0,.36,z,.55,.70,.10,wal,.4);for(const z of[-2.85,-2.0,-1.15])for(const s of[-1,1]){const x=-2.0+s*.66;b(x,.44,z,.40,.07,.44,lea,.8);b(x+s*.19,.74,z,.05,.60,.44,lea,.8);for(const q of[-.17,.17])for(const e of[-.18,.18])b(x+q,.20,z+e,.03,.42,.03,wal,.5);put3(M,rod([-2.0+s*.30,Y+.772,z],[-2.0+s*.30,Y+.782,z],.115,.125,20),'#f2f0ea',7,.2)}put3(M,rod([-2.0,Y+.77,-2.0],[-2.0,Y+.95,-2.0],.05,.09,14),'#2e6c83',7,.12);for(let i=0;i<7;i++){const a=i*.9;put3(M,egg(-2.0+Math.sin(a)*.10,Y+1.06+i%3*.05,-2.0+Math.cos(a)*.10,.05,.045,.05,8),i%2?'#f0f0ea':'#d7567b',7,.8)}
  /* books, a day bed */
  b(-2.72,1.05,2.2,.36,2.08,2.2,wal,.4);for(let r=0;r<4;r++){b(-2.535,.36+r*.46,2.2,.02,.42,2.08,'#241710',.8);for(let i=0;i<22;i++){const h=.24+(i*13%7)*.02;if((i+r*5)%9==0)continue;b(-2.60,.16+r*.46+h/2,1.26+i*.088,.20,h,.06,['#7a2e2e','#2f4a6b','#c7b48a','#3f5f45','#4b2470','#d8d4c8'][(i*3+r)%6],.8)}}
  b(2.46,.22,2.0,.86,.38,2.3,wal,.4);b(2.46,.46,2.0,.84,.14,2.26,'#dcd1bd',.85);put3(M,new T.BoxGeometry(.62,.13,.36).rotateX(-.35).translate(2.46,Y+.62,2.95),'#6a3c9a',7,.9);
  /* the wheel stand: sloping panel, three screens, throttles, wheel */
  b(0,.48,4.5,2.3,.94,.66,wal,.35);put3(M,new T.BoxGeometry(2.36,.05,.72).rotateX(-.30).translate(0,Y+1.02,4.46),'#15181b',7,.4);for(const x of[-.74,0,.74]){put3(M,new T.BoxGeometry(.62,.36,.04).rotateX(.18).translate(x,Y+1.34,4.62),'#0b0d0f',7,.2);put3(M,new T.BoxGeometry(.56,.30,.01).rotateX(.18).translate(x,Y+1.338,4.594),x?'#0f3b46':'#0d2f52',7,.12);put3(M,new T.BoxGeometry(.40,.012,.006).rotateX(.18).translate(x,Y+1.30+x*.06,4.584),x?'#7dffb0':'#7fd0ff',9);put3(M,new T.BoxGeometry(.012,.20,.006).rotateX(.18).translate(x+.08,Y+1.34,4.584),x?'#7dffb0':'#7fd0ff',9)}
  put3(M,new T.TorusGeometry(.27,.024,10,32).rotateX(-.45).translate(0,Y+1.14,4.06),wal,7,.3);for(let i=0;i<6;i++){const a=i/6*TAU,x=Math.cos(a),y=Math.sin(a),c=Math.cos(.45),s=Math.sin(.45);put3(M,rod([0,Y+1.14,4.06],[x*.35,Y+1.14+y*.35*c,4.06-y*.35*s],.013,.013,7),st,7,.2)}put3(M,rod([0,Y+1.14,4.06],[0,Y+1.02,4.30],.03,.04,10),st,7,.2);for(const x of[.42,.52]){put3(M,rod([x,Y+1.06,4.28],[x,Y+1.22,4.22],.010,.010,6),st,7,.2);put3(M,egg(x,Y+1.23,4.21,.026,.026,.026,10),'#c4241c',7,.4)}}

const DECKY=2.3,hwY=z=>z>5?4.6*Math.pow(Math.max(0,1-Math.pow((z-5)/18.2,2.5)),.8):lerp(4.25,4.6,clamp((z+21.2)/12,0,1)),topY=z=>3.12+.95*Math.pow(clamp((z-2)/21,0,1),1.7);
function yachtBody(){const M=new M3,W1=C('#ffffff'),wh='#f3f3ef',st='#cfd5d9',zs=[];for(let i=0;i<=56;i++)zs.push(-21.2+44.3*i/56);const rk=(y,z)=>(y-DECKY)*.62*Math.pow(clamp((z-8)/15,0,1),2);
  for(const s of[1,-1]){skin(M,zs.map(z=>{const w=hwY(z),b=Math.pow(clamp((z-3)/20,0,1),1.5),t=topY(z);return[[-.7,.80-.35*b],[.2,.92-.30*b],[1.2,.985-.16*b],[DECKY,1],[t,1.015+.05*b]].map(([y,k])=>[s*w*k,y,z+rk(y,z)])}),()=>[s,0,0],W1,0,1);
    /* inside of the rail, its top, and the wooden deck */
    const zi=zs.filter(z=>z>-19.7);for(let i=1;i<zi.length;i++){const a=zi[i-1],b=zi[i],A=Math.max(0,hwY(a)*1.015-.16),B=Math.max(0,hwY(b)*1.015-.16),ta=topY(a),tb=topY(b),ra=rk(ta,a),rb=rk(tb,b);qd(M,[[s*A,DECKY,a],[s*A,ta,a+ra],[s*B,tb,b+rb],[s*B,DECKY,b]],[[-s,0,0]],wh,7,0,.35);qd(M,[[s*A,ta,a+ra],[s*(A+.17),ta,a+ra],[s*(B+.17),tb,b+rb],[s*B,tb,b+rb]],[[0,1,0]],'#7a5230',7,0,.45);qd(M,[[0,DECKY,a],[s*A,DECKY,a],[s*B,DECKY,b],[0,DECKY,b]],[[0,1,0]],W1,0,4)}
    /* steps down to the swim platform */
    for(let i=0;i<7;i++){const y=lerp(.5,DECKY,(i+1)/7),z=-21.2+1.6*(i+.5)/7;put3(M,brick(s*3.12,y-.13,z,1.75,.26,1.6/7+.02),i%1?wh:'#b98d5e',7,.65)}put3(M,brick(s*4.10,1.7,-20.4,.20,2.6,1.6),wh,7,.35)}
  put3(M,brick(0,1.4,-20.45,4.4,2.62,1.5),wh,7,.35);put3(M,brick(0,2.85,-20.45,4.4,.10,1.5),'#7a5230',7,.45);put3(M,brick(0,.22,-22.9,7.1,.50,3.5),'#191d22',7,.3);qd(M,[[-3.5,.485,-24.6],[3.5,.485,-24.6],[3.5,.485,-21.2],[-3.5,.485,-21.2]],[[0,1,0]],W1,0,4);
  /* cabin, upper deck, wheelhouse, roof */
  room3(M,noseBox(3.1,-10.5,9,4.2),noseBox(3.0,-10.5,7.6,4),DECKY,4.85,W1,0,2,0,false,true);{const U=noseBox(3.55,-14.2,8.4,4.2);room3(M,U,U,4.80,5.06,wh,7,0,.35);for(let i=0;i<U.length-1;i++)qd(M,[[0,4.80,-3],[U[i][0],4.80,U[i][1]],[U[i+1][0],4.80,U[i+1][1]],[0,4.80,-3]],[[0,-1,0]],'#e9e4d8',7,0,.6);qd(M,[[0,4.80,-3],[-3.55,4.80,-14.2],[3.55,4.80,-14.2],[0,4.80,-3]],[[0,-1,0]],'#e9e4d8',7,0,.6);const D=noseBox(3.3,-14,8.0,4);const c=D.length;for(let i=0;i<c;i++){const j=(i+1)%c;qd(M,[[0,5.075,-3],[D[i][0],5.075,D[i][1]],[D[j][0],5.075,D[j][1]],[0,5.075,-3]],[[0,1,0]],W1,0,4)}
    for(let i=0;i<c-1;i++){const a=D[i],b=D[i+1];for(const y of[5.45,5.80])put3(M,rod([a[0],y,a[1]],[b[0],y,b[1]],.018,.018,6),st,7,.2);put3(M,rod([a[0],5.06,a[1]],[a[0],5.82,a[1]],.018,.018,6),st,7,.2)}for(let k=1;k<8;k++)for(const s of[-1,1]){const z=lerp(-14,4,k/8);put3(M,rod([s*3.3,5.06,z],[s*3.3,5.82,z],.018,.018,6),st,7,.2)}}
  room3(M,noseBox(2.25,-3.4,5.4,2.6),noseBox(2.05,-3.2,3.6,2.4),5.06,7.05,W1,0,3,0,false);{const U=noseBox(2.75,-7.6,4.3,2.6);room3(M,U,U,7.0,7.2,wh,7,0,.35);for(const i of[0,1])qd(M,[[-2.7,7.0,i?-7.6:-3.4],[2.7,7.0,i?-7.6:-3.4],[2.7,7.0,i?-3.4:2],[-2.7,7.0,i?-3.4:2]],[[0,-1,0]],wh,7,0,.6)}for(const s of[-1,1])for(const z of[-7.2])put3(M,rod([s*2.4,5.06,z],[s*2.4,7.0,z],.05,.05,10),st,7,.25);
  for(const s of[-1,1])put3(M,rod([s*3.2,DECKY,-13.7],[s*3.2,4.82,-13.7],.06,.06,10),st,7,.25);
  put3(M,rod([-.7,7.2,-3.4],[0,9.3,-4.1],.09,.07,10),wh,7,.35);put3(M,rod([.7,7.2,-3.4],[0,9.3,-4.1],.09,.07,10),wh,7,.35);put3(M,egg(0,8.35,-3.2,.42,.42,.42,16),wh,7,.35);put3(M,brick(0,9.0,-3.6,1.7,.12,.16),wh,7,.35);put3(M,rod([0,9.3,-4.1],[0,11.2,-4.3],.018),st,7,.3);put3(M,egg(0,11.2,-4.3,.06,.06,.06,8),'#ff2a1c',10);
  /* back deck: sofa, table, loungers; front: anchor gear */
  put3(M,brick(0,2.62,-18.9,4.4,.42,.9),'#e8e2d4',7,.85);put3(M,brick(0,3.0,-19.45,4.4,.75,.22),'#e8e2d4',7,.85);for(const s of[-1,1]){put3(M,brick(s*2.6,2.62,-17.5,.85,.42,1.9),'#e8e2d4',7,.85);put3(M,brick(s*1.2,2.95,-18.6,.5,.4,.16).rotateY(0),s>0?'#7b3fa0':'#23262b',7,.9)}
  put3(M,brick(0,2.98,-16.9,1.9,.07,1.0),'#6b4527',7,.35);for(const s of[-1,1])put3(M,rod([s*.7,DECKY,-16.9],[s*.7,2.96,-16.9],.06),st,7,.25);put3(M,brick(0,2.6,20.4,.7,.5,.9),st,7,.3);
  for(const z of[-9,-5,-1,3])for(const s of[-1,1])put3(M,brick(s*3.45,4.785,z,.09,.02,.9),'#fff3dc',9);for(const s of[-1,1])for(const z of[-12.6,-11.4])put3(M,egg(s*1.6,4.79,z,.09,.02,.09,10),'#fff3dc',9);for(let k=0;k<5;k++)put3(M,brick(lerp(-2.6,2.6,k/4),.40,-24.66,.5,.07,.02),'#9fe8ff',9);
  yachtRoom(M);
  /* out on deck: cleats, a life ring, an anchor, plates for the ropes, lamps, seats upstairs, domes and a horn on the roof */
  for(const s of[-1,1]){for(const z of[-19.2,-6,6,16]){const x=s*(hwY(z)*1.015-.02),y=topY(z)+(z>8?.0:.0);put3(M,rod([x,y+.10,z-.20+rk(y,z)],[x,y+.10,z+.20+rk(y,z)],.028,.028,10),st,7,.2);for(const k of[-.08,.08])put3(M,rod([x,y,z+k+rk(y,z)],[x,y+.10,z+k+rk(y,z)],.02,.02,8),st,7,.2)}
    put3(M,pipe(zs.filter((z,i)=>i%2==0&&z>-19&&z<21).map(z=>[s*(hwY(z)*1.015+.03),1.62+.75*Math.pow(clamp((z-2)/21,0,1),1.7),z+rk(1.8,z)]),.035,60),st,7,.22);
    put3(M,egg(s*2.42,.95,20.3,.10,.42,.30,12),'#767d82',7,.35);put3(M,brick(s*2.55,5.30,-5.2,.8,.42,2.4),'#e8e2d4',7,.85);put3(M,brick(s*2.92,5.62,-5.2,.16,.5,2.4),'#e8e2d4',7,.85);put3(M,brick(s*1.25,3.25,-10.60,.10,.26,.07),'#fff3dc',9);
    put3(M,egg(s*1.55,7.45,-1.2,.36,.40,.36,18),wh,7,.3);put3(M,rod([s*1.55,7.18,-1.2],[s*1.55,7.30,-1.2],.22,.20,14),'#c9ced2',7,.4);put3(M,egg(s*2.2,7.27,2.2,.07,.09,.10,10),s>0?'#ff2a1c':'#1fd05a',9)}
  put3(M,new T.TorusGeometry(.30,.075,10,26).translate(2.2,3.55,-10.62),'#ff6a2a',7,.7);for(let i=0;i<4;i++){const q=i*Math.PI/2+.4;put3(M,brick(2.2+Math.cos(q)*.30,3.55+Math.sin(q)*.30,-10.62,.13,.13,.18),'#f4f4ef',7,.7)}
  put3(M,rod([-.5,7.30,1.9],[-.5,7.30,2.5],.05,.11,12),st,7,.2);put3(M,rod([.5,7.20,2.1],[.5,7.42,2.1],.03,.03,8),st,7,.25);put3(M,egg(.5,7.52,2.15,.14,.14,.17,14),'#24282c',7,.35);put3(M,egg(.5,7.52,2.25,.10,.10,.10,12),'#f4f8ff',9);
  /* glasses and a bottle on the back table, towels on the sofa, a rope coil */
  for(const[x,z]of[[-.55,-16.7],[.2,-17.1],[.6,-16.7]])put3(M,rod([x,3.02,z],[x,3.16,z],.035,.045,10),'#cfe6ea',7,.05);put3(M,rod([-.1,3.02,-16.75],[-.1,3.24,-16.75],.045,.045,12),'#1c4a34',7,.08);put3(M,rod([-.1,3.24,-16.75],[-.1,3.36,-16.75],.04,.016,10),'#1c4a34',7,.08);for(let i=0;i<3;i++)put3(M,new T.TorusGeometry(.26-i*.03,.028,8,24).rotateX(Math.PI/2).translate(1.2,2.34+i*.05,19.4),'#d8cba8',7,.9);
  return M.geo()}
const YACHTPAINT=`float win=0.,warm=0.;
  if(vI.y<1.5){c=vec3(.012,.016,.024);R0=.09;SPC=.14;c=mix(c,vec3(.36,.07,.52),cv(abs(P.y-.36)-.07));c=mix(c,vec3(.75),cv(abs(P.y-2.42)-.025));float d=bx(vec2(mod(P.z+3.,2.6)-1.3,P.y),vec2(0.,1.55),vec2(.92,.22),.2);float in1=step(-9.4,P.z)*step(P.z,11.6);win=cv(d)*in1;c=mix(c,vec3(.6),ln(d-.03,.02)*in1);warm=win*step(.45,h1(floor((P.zz+3.)/2.6)+7.));}
  else if(vI.y<2.5){float d=min(P.y-3.05,4.45-P.y);win=cv(-d)*(1.-ln(mod(P.z+20.,2.35)-1.17,.05)*step(P.z,5.5))*step(-10.2,P.z);if(P.z<-10.4)win=0.;warm=win*(.5+.5*h1(floor(vec2(P.z/2.35,1.))));c=vec3(.86,.86,.84);float sm=max(ln(mod(P.z+20.,2.35)-1.17,.005)*step(P.z,5.),ln(P.y-2.62,.005));c=mix(c,vec3(.30),sm*.55);c=mix(c,vec3(.30,.09,.42),cv(abs(P.y-2.50)-.028));float vt=cv(bx(vec2(mod(P.z+20.,4.7)-2.35,P.y),vec2(0.,2.84),vec2(.42,.07),.02))*step(P.z,4.);c=mix(c,vec3(.05)+.10*step(.5,fract(P.y*36.)),vt);float fr=ln(d+.012,.014)*step(-10.2,P.z)*(1.-win);c=mix(c,vec3(.55),fr);}
  else if(vI.y<3.5){float d=min(P.y-5.85,6.80-P.y);win=cv(-d)*(1.-ln(mod(ax+.6,1.2)-.6,.035)*step(2.,P.z));if(P.z<-3.1)win=0.;c=mix(c,vec3(.86,.86,.84),1.);warm=win*.35;}
  else{float pl=mod(P.x,.14);c=vec3(.52,.33,.17)*(.86+.22*ns(vec2(P.x*7.,P.z*.5)))*(.94+.12*h1(vec2(floor(P.x/.14),3.)));c=mix(c,vec3(.06,.045,.035),cv(abs(pl-.07)-.066)*0.+ln(pl-.07,.006));R0=.62;SPC=.03;
    if(P.z>10.&&P.y<3.){float r=length(P.xz-vec2(0.,14.4));c=mix(c,vec3(.10,.115,.13),cv(r-3.62));c=mix(c,vec3(.86,.72,.10),ln(r-3.25,.09));float hh=min(bx(vec2(abs(P.x),P.z-14.4),vec2(.62,0.),vec2(.15,1.15),.01),bx(vec2(P.x,P.z-14.4),vec2(0.),vec2(.62,.15),.01));c=mix(c,vec3(.88),cv(hh));}}
  c=mix(c,vec3(.014,.022,.028),win);R0=mix(R0,.035,win);SPC=mix(SPC,.2,win);EMI+=vec3(1.,.62,.28)*warm*vS.y*1.5;`;
