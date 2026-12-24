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
function room3(M,lo,hi,y0,y1,col,part,zone,a,cap=true){const n=lo.length,e=(P,i)=>{const p=P[(i+n)%n],q=P[(i+1)%n],x=q[1]-p[1],z=p[0]-q[0],l=Math.hypot(x,z)||1;return[x/l,z/l]},cx=lo.reduce((s,p)=>s+p[0],0)/n,cz=lo.reduce((s,p)=>s+p[1],0)/n;
  for(let i=0;i<n;i++){const j=(i+1)%n,m=e(lo,i),sg=(m[0]*((lo[i][0]+lo[j][0])/2-cx)+m[1]*((lo[i][1]+lo[j][1])/2-cz))>=0?1:-1,mix=o=>{const q=e(lo,o),d=q[0]*m[0]+q[1]*m[1],s=d>.72?[m[0]+q[0],m[1]+q[1]]:m,l=Math.hypot(...s);return[s[0]/l*sg,.12,s[1]/l*sg]},A=mix(i-1),B=mix(i+1);qd(M,[[lo[i][0],y0,lo[i][1]],[lo[j][0],y0,lo[j][1]],[hi[j][0],y1,hi[j][1]],[hi[i][0],y1,hi[i][1]]],[A,B,B,A],col,part,zone,a)}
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
  return M.geo()}
function rotorGeo(tail){const M=new M3,n=tail?2:3,L=tail?.86:4.95,w=tail?.13:.25;for(let i=0;i<n;i++){const a=i/n*TAU,g=new T.BoxGeometry(L-(tail?.06:.35),tail?.02:.028,w).translate((L+(tail?.06:.35))/2,0,-w*.12),t=new T.BoxGeometry(tail?.12:.34,.032,w*1.01).translate(L-(tail?.06:.17),0,-w*.12);if(tail)for(const q of[g,t])q.rotateX(.18);put3(M,g.rotateY(a),'#24282b',7,.6);put3(M,t.rotateY(a),'#e8b92a',7,.6);if(!tail)put3(M,rod([0,0,0],[Math.cos(a)*.6,0,-Math.sin(a)*.6],.035,.03,8),'#8d959a',7,.3)}put3(M,new T.CylinderGeometry(tail?.05:.14,tail?.05:.17,tail?.10:.16,14),'#4a5055',7,.35);return M.geo()}
const HELIPAINT=`float ink=0.,win=0.;
  float yl=1.30+.10*smoothstep(-.6,1.,P.z)-.32*smoothstep(1.3,2.5,P.z);
  c=mix(c,vec3(.86,.085,.03),cv(P.y-yl+.17+.10*smoothstep(-1.,-6.,P.z)*-3.2));c=mix(c,vec3(.03,.05,.08),ln(P.y-yl+.14+.10*smoothstep(-1.,-6.,P.z)*-3.2,.022));
  if(P.z>.86){float up=cv(yl+.02-P.y),lo=cv(P.z*-1.+.93);win=up*lo*cv(P.y-2.14+.05*ax)*cv(.028-ax);float chin=cv(bx(vec2(ax,P.z),vec2(.36,2.08),vec2(.20,.30),.09))*cv(P.y-1.12);win=max(win,chin);}
  if(ax>.42){float d1=bx(P.zy,vec2(.24,1.72),vec2(.54,.35),.13),d2=bx(P.zy,vec2(-.80,1.76),vec2(.36,.30),.13);win=max(win,max(cv(d1),cv(d2)));
    ink=max(ink,ln(bx(P.zy,vec2(.24,1.52),vec2(.62,.62),.16),.004));ink=max(ink,ln(bx(P.zy,vec2(-.80,1.55),vec2(.42,.58),.14),.004)*step(P.z,-.38));float hd=bx(P.zy,vec2(-.22,1.25),vec2(.09,.016),.014);ink=max(ink,cv(hd));}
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
const DECKY=2.3,hwY=z=>z>5?4.6*Math.pow(Math.max(0,1-Math.pow((z-5)/18.2,2.5)),.8):lerp(4.25,4.6,clamp((z+21.2)/12,0,1)),topY=z=>3.12+.95*Math.pow(clamp((z-2)/21,0,1),1.7);
function yachtBody(){const M=new M3,W1=C('#ffffff'),wh='#f3f3ef',st='#cfd5d9',zs=[];for(let i=0;i<=56;i++)zs.push(-21.2+44.3*i/56);const rk=(y,z)=>(y-DECKY)*.62*Math.pow(clamp((z-8)/15,0,1),2);
  for(const s of[1,-1]){skin(M,zs.map(z=>{const w=hwY(z),b=Math.pow(clamp((z-3)/20,0,1),1.5),t=topY(z);return[[-.7,.80-.35*b],[.2,.92-.30*b],[1.2,.985-.16*b],[DECKY,1],[t,1.015+.05*b]].map(([y,k])=>[s*w*k,y,z+rk(y,z)])}),()=>[s,0,0],W1,0,1);
    /* inside of the rail, its top, and the wooden deck */
    const zi=zs.filter(z=>z>-19.7);for(let i=1;i<zi.length;i++){const a=zi[i-1],b=zi[i],A=Math.max(0,hwY(a)*1.015-.16),B=Math.max(0,hwY(b)*1.015-.16),ta=topY(a),tb=topY(b),ra=rk(ta,a),rb=rk(tb,b);qd(M,[[s*A,DECKY,a],[s*A,ta,a+ra],[s*B,tb,b+rb],[s*B,DECKY,b]],[[-s,0,0]],wh,7,0,.35);qd(M,[[s*A,ta,a+ra],[s*(A+.17),ta,a+ra],[s*(B+.17),tb,b+rb],[s*B,tb,b+rb]],[[0,1,0]],'#7a5230',7,0,.45);qd(M,[[0,DECKY,a],[s*A,DECKY,a],[s*B,DECKY,b],[0,DECKY,b]],[[0,1,0]],W1,0,4)}
    /* steps down to the swim platform */
    for(let i=0;i<7;i++){const y=lerp(.5,DECKY,(i+1)/7),z=-21.2+1.6*(i+.5)/7;put3(M,brick(s*3.12,y-.13,z,1.75,.26,1.6/7+.02),i%1?wh:'#b98d5e',7,.65)}put3(M,brick(s*4.10,1.7,-20.4,.20,2.6,1.6),wh,7,.35)}
  put3(M,brick(0,1.4,-20.45,4.4,2.62,1.5),wh,7,.35);put3(M,brick(0,2.85,-20.45,4.4,.10,1.5),'#7a5230',7,.45);put3(M,brick(0,.22,-22.9,7.1,.50,3.5),'#191d22',7,.3);qd(M,[[-3.5,.485,-24.6],[3.5,.485,-24.6],[3.5,.485,-21.2],[-3.5,.485,-21.2]],[[0,1,0]],W1,0,4);
  /* cabin, upper deck, wheelhouse, roof */
  room3(M,noseBox(3.1,-10.5,9,4.2),noseBox(3.0,-10.5,7.6,4),DECKY,4.85,W1,0,2,0,false);{const U=noseBox(3.55,-14.2,8.4,4.2);room3(M,U,U,4.80,5.06,wh,7,0,.35);const D=noseBox(3.3,-14,8.0,4);const c=D.length;for(let i=0;i<c;i++){const j=(i+1)%c;qd(M,[[0,5.075,-3],[D[i][0],5.075,D[i][1]],[D[j][0],5.075,D[j][1]],[0,5.075,-3]],[[0,1,0]],W1,0,4)}
    for(let i=0;i<c-1;i++){const a=D[i],b=D[i+1];for(const y of[5.45,5.80])put3(M,rod([a[0],y,a[1]],[b[0],y,b[1]],.018,.018,6),st,7,.2);put3(M,rod([a[0],5.06,a[1]],[a[0],5.82,a[1]],.018,.018,6),st,7,.2)}for(let k=1;k<8;k++)for(const s of[-1,1]){const z=lerp(-14,4,k/8);put3(M,rod([s*3.3,5.06,z],[s*3.3,5.82,z],.018,.018,6),st,7,.2)}}
  room3(M,noseBox(2.25,-3.4,5.4,2.6),noseBox(2.05,-3.2,3.6,2.4),5.06,7.05,W1,0,3,0,false);{const U=noseBox(2.75,-7.6,4.3,2.6);room3(M,U,U,7.0,7.2,wh,7,0,.35)}for(const s of[-1,1])for(const z of[-7.2])put3(M,rod([s*2.4,5.06,z],[s*2.4,7.0,z],.05,.05,10),st,7,.25);
  for(const s of[-1,1])put3(M,rod([s*3.2,DECKY,-13.7],[s*3.2,4.82,-13.7],.06,.06,10),st,7,.25);
  put3(M,rod([-.7,7.2,-3.4],[0,9.3,-4.1],.09,.07,10),wh,7,.35);put3(M,rod([.7,7.2,-3.4],[0,9.3,-4.1],.09,.07,10),wh,7,.35);put3(M,egg(0,8.35,-3.2,.42,.42,.42,16),wh,7,.35);put3(M,brick(0,9.0,-3.6,1.7,.12,.16),wh,7,.35);put3(M,rod([0,9.3,-4.1],[0,11.2,-4.3],.018),st,7,.3);put3(M,egg(0,11.2,-4.3,.06,.06,.06,8),'#ff2a1c',10);
  /* back deck: sofa, table, loungers; front: anchor gear */
  put3(M,brick(0,2.62,-18.9,4.4,.42,.9),'#e8e2d4',7,.85);put3(M,brick(0,3.0,-19.45,4.4,.75,.22),'#e8e2d4',7,.85);for(const s of[-1,1]){put3(M,brick(s*2.6,2.62,-17.5,.85,.42,1.9),'#e8e2d4',7,.85);put3(M,brick(s*1.2,2.95,-18.6,.5,.4,.16).rotateY(0),s>0?'#7b3fa0':'#23262b',7,.9)}
  put3(M,brick(0,2.98,-16.9,1.9,.07,1.0),'#6b4527',7,.35);for(const s of[-1,1])put3(M,rod([s*.7,DECKY,-16.9],[s*.7,2.96,-16.9],.06),st,7,.25);put3(M,brick(0,2.6,20.4,.7,.5,.9),st,7,.3);
  for(const z of[-9,-5,-1,3])for(const s of[-1,1])put3(M,brick(s*3.45,4.785,z,.09,.02,.9),'#fff3dc',9);for(const s of[-1,1])for(const z of[-12.6,-11.4])put3(M,egg(s*1.6,4.79,z,.09,.02,.09,10),'#fff3dc',9);for(let k=0;k<5;k++)put3(M,brick(lerp(-2.6,2.6,k/4),.40,-24.66,.5,.07,.02),'#9fe8ff',9);
  put3(M,brick(0,3.45,-10.54,1.7,2.1,.05),'#0b1216',7,.05);put3(M,brick(.62,3.4,-10.58,.05,.5,.05),st,7,.2);return M.geo()}
const YACHTPAINT=`float win=0.,warm=0.;
  if(vI.y<1.5){c=vec3(.012,.016,.024);R0=.09;SPC=.14;c=mix(c,vec3(.36,.07,.52),cv(abs(P.y-.36)-.07));c=mix(c,vec3(.75),cv(abs(P.y-2.42)-.025));float d=bx(vec2(mod(P.z+3.,2.6)-1.3,P.y),vec2(0.,1.55),vec2(.92,.22),.2);float in1=step(-9.4,P.z)*step(P.z,11.6);win=cv(d)*in1;c=mix(c,vec3(.6),ln(d-.03,.02)*in1);warm=win*step(.45,h1(floor((P.zz+3.)/2.6)+7.));}
  else if(vI.y<2.5){float d=min(P.y-3.05,4.45-P.y);win=cv(-d)*(1.-ln(mod(P.z+20.,2.35)-1.17,.05)*step(P.z,5.5))*step(-10.2,P.z);if(P.z<-10.4)win=0.;warm=win*(.5+.5*h1(floor(vec2(P.z/2.35,1.))));c=mix(c,vec3(.86,.86,.84),1.);}
  else if(vI.y<3.5){float d=min(P.y-5.85,6.80-P.y);win=cv(-d)*(1.-ln(mod(ax+.6,1.2)-.6,.035)*step(2.,P.z));if(P.z<-3.1)win=0.;c=mix(c,vec3(.86,.86,.84),1.);warm=win*.35;}
  else{float pl=mod(P.x,.14);c=vec3(.52,.33,.17)*(.86+.22*ns(vec2(P.x*7.,P.z*.5)))*(.94+.12*h1(vec2(floor(P.x/.14),3.)));c=mix(c,vec3(.06,.045,.035),cv(abs(pl-.07)-.066)*0.+ln(pl-.07,.006));R0=.62;SPC=.03;
    if(P.z>10.&&P.y<3.){float r=length(P.xz-vec2(0.,14.4));c=mix(c,vec3(.10,.115,.13),cv(r-3.62));c=mix(c,vec3(.86,.72,.10),ln(r-3.25,.09));float hh=min(bx(vec2(abs(P.x),P.z-14.4),vec2(.62,0.),vec2(.15,1.15),.01),bx(vec2(P.x,P.z-14.4),vec2(0.),vec2(.62,.15),.01));c=mix(c,vec3(.88),cv(hh));}}
  c=mix(c,vec3(.014,.022,.028),win);R0=mix(R0,.035,win);SPC=mix(SPC,.2,win);EMI+=vec3(1.,.62,.28)*warm*vS.y*1.5;`;
