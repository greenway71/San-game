/* ===== 3b. VEHICLES: every car and motorbike is a real 3D model, shaped by a few curves. Front is +z, sizes in metres. ===== */
/* a smooth curve through points that never overshoots */
function curve(P){const n=P.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0]));for(let i=0;i<n;i++)m.push(i==0?d[0]:i==n-1?d[n-2]:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));
  return x=>{x=clamp(x,P[0][0],P[n-1][0]);let i=0;while(i<n-2&&x>P[i+1][0])i++;const h=P[i+1][0]-P[i][0],t=(x-P[i][0])/h,u=t*t,w=u*t;return(2*w-3*u+1)*P[i][1]+(w-2*u+t)*h*m[i]+(3*u-2*w)*P[i+1][1]+(w-u)*h*m[i+1]}}
/* top = line over the middle of the car, belt = line under the windows; both run from nose (0) to tail (1) */
const KINDS=[
  {name:'Coupe',L:4.46,W:1.93,wr:.345,axle:[1.36,-1.27],roof:.60,power:13,top:66,grip:9.5,ws:[.30,.465],rs:[.64,.875],side:[.335,.80],door:[.345,.625],pil:.63,lamp:[.60,.69,.52],tail:[.74,.81,.30],low:.15,
    topL:[[0,.55],[.03,.64],[.10,.72],[.30,.87],[.465,1.205],[.55,1.25],[.64,1.215],[.875,.98],[.95,.95],[1,.87]],belt:[[0,.53],[.04,.62],[.12,.70],[.30,.83],[.6,.87],[.80,.93],[.95,.91],[1,.84]]},
  {name:'SUV',L:4.72,W:1.94,wr:.385,axle:[1.42,-1.38],roof:.70,power:8,top:50,grip:7.2,ws:[.235,.375],rs:[.905,.972],side:[.27,.90],door:[.285,.50,.715],pil:.50,lamp:[.84,.95,.50],tail:[.95,1.12,.62],low:.24,
    topL:[[0,.82],[.025,.98],[.08,1.05],[.235,1.13],[.375,1.63],[.48,1.71],[.75,1.70],[.905,1.62],[.972,1.13],[1,1.0]],belt:[[0,.80],[.035,.96],[.24,1.08],[.6,1.10],[.95,1.12],[1,.98]]},
  {name:'Hatch',L:4.22,W:1.79,wr:.325,axle:[1.30,-1.28],roof:.70,power:7.5,top:46,grip:7.6,ws:[.215,.40],rs:[.86,.957],side:[.25,.86],door:[.275,.50,.715],pil:.50,lamp:[.68,.80,.46],tail:[.84,1.0,.55],low:.19,
    topL:[[0,.66],[.025,.80],[.08,.88],[.215,.99],[.40,1.42],[.50,1.48],[.72,1.46],[.86,1.36],[.957,1.0],[1,.86]],belt:[[0,.64],[.04,.78],[.24,.93],[.6,.97],[.94,.99],[1,.84]]},
  {name:'Ute',L:5.32,W:1.92,wr:.395,axle:[1.66,-1.56],roof:.71,power:7.5,top:46,grip:6.8,ws:[.225,.34],rs:[.572,.612],side:[.255,.57],door:[.265,.42,.575],pil:.42,lamp:[.88,1.0,.50],tail:[.86,1.10,.72],low:.29,
    topL:[[0,.87],[.025,1.03],[.08,1.11],[.225,1.19],[.34,1.71],[.42,1.79],[.572,1.76],[.612,1.19],[.64,1.16],[.985,1.16],[1,1.10]],belt:[[0,.85],[.035,1.01],[.23,1.13],[.6,1.14],[.985,1.14],[1,1.08]]},
  {name:'Sedan',L:4.86,W:1.87,wr:.345,axle:[1.46,-1.42],roof:.67,power:9,top:54,grip:8,ws:[.265,.42],rs:[.665,.825],side:[.30,.80],door:[.315,.51,.70],pil:.51,lamp:[.66,.76,.48],tail:[.82,.95,.42],low:.18,
    topL:[[0,.62],[.025,.75],[.09,.84],[.265,.97],[.42,1.39],[.52,1.46],[.665,1.42],[.825,1.09],[.93,1.07],[.98,1.03],[1,.92]],belt:[[0,.60],[.04,.74],[.265,.91],[.6,.96],[.82,1.02],[.96,1.0],[1,.89]]}];
KINDS.push({...KINDS[4],name:'Police',police:true,power:12,top:60,grip:9});
KINDS.push({name:'Motorbike',moto:true,L:2.08,W:.72,wr:.315,axle:[.71,-.71],power:15,top:62,grip:8.6});
const MOTO=6;
const put3=(M,g,c,part,a=0)=>{g=g.index?g.toNonIndexed():g;const P=g.attributes.position,N=g.attributes.normal,k=C(c);for(let i=0;i<P.count;i++)M.i.push(M.v(P.getX(i),P.getY(i),P.getZ(i),N.getX(i),N.getY(i),N.getZ(i),k,part,0,a));return M};
const rod=(a,b,r,r2=r,s=10)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),g=new T.CylinderGeometry(r2,r,d.length(),s);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));const m=A.add(B).multiplyScalar(.5);return g.translate(m.x,m.y,m.z)};
const egg=(x,y,z,a,b,c,s=18)=>new T.SphereGeometry(1,s,Math.round(s*.7)).scale(a,b,c).translate(x,y,z),brick=(x,y,z,a,b,c)=>new T.BoxGeometry(a,b,c).translate(x,y,z);
const pipe=(P,r,n=24)=>new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p))),n,r,10,false);
/* parts: 0 body, 1 nose, 2 tail, 5 black rubber, 7 plain (third number = roughness), 8 painted, 9 white light, 10 red light, 11/12 police lights */
function carBody(k,hi){
  const M=new M3,H=k.L/2,top=curve(k.topL),belt=curve(k.belt),ra=k.wr*1.14,cuts=new Set;
  const add=u=>{u=clamp(u,0,1);cuts.add(+u.toFixed(4))},Z=u=>H-u*k.L,Uof=z=>(H-z)/k.L;
  for(let i=0;i<=(hi?46:20);i++)add(i/(hi?46:20));if(hi)for(const e of[.004,.01,.018,.028,.982,.990,.996])add(e);for(const a of k.axle)for(let i=0;i<=(hi?14:6);i++)add(Uof(a+ra*Math.cos(i/(hi?14:6)*Math.PI)));for(const u of[...k.ws,...k.rs])add(u);
  const us=[...cuts].sort((a,b)=>a-b).filter((u,i,a)=>!i||u-a[i-1]>.0018),plan=u=>1-.235*Math.pow(clamp((.115-u)/.115,0,1),2.3)-.13*Math.pow(clamp((u-.915)/.085,0,1),2.2);
  const sec=u=>{const z=Z(u),ym=belt(u),yr=Math.max(top(u),ym+.012),hw=k.W/2*plan(u);let yb=k.low+.10*Math.pow(clamp((.05-u)/.05,0,1),2)+.21*Math.pow(clamp((u-.885)/.115,0,1),1.25),fl=0;
    for(const a of k.axle){const d=Math.abs(z-a);if(d<ra){yb=Math.max(yb,k.wr+Math.sqrt(ra*ra-d*d));}fl=Math.max(fl,1-clamp((d-ra*.7)/(ra*.75),0,1))}
    const cab=clamp((yr-ym-.05)/.42,0,1),xr=lerp(hw*.80,k.W/2*k.roof,Math.pow(cab,.8)),ye=yr-lerp(.028,.055,cab),f=1+.012*fl,m=(ym-.035);yb=Math.min(yb,m-.08);
    const mid=t=>lerp(yb,m,t),s=[[hw*.80,yb+.012],[hw*.965*f,yb],[hw*.992*f,mid(.16)],[hw*f,mid(.42)],[hw*.986*f,mid(.62)],[hw*.992*f,mid(.84)],[hw*.972*f,m+.012],[hw*.93,ym+.012]];
    for(const t of[.05,.35,.68,.95]){const c=Math.sin(t*Math.PI)*.018*cab;s.push([lerp(hw*.925,xr,t)+c,lerp(ym+.016,ye,t)])}
    s.push([xr*.965,ye+.018]);for(const t of[.80,.56,.28,0])s.push([xr*t,lerp(yr,ye+.02,t*t*t)]);return{s,z,cab,yb,yr,hw}};
  const S=us.map(sec),n=S[0].s.length,g0=M.p.length/3,rows=[-1,0,1,2,3,3.5,4.4,5,5.2,6.4,7.6,8.8,9.2,9.7,10.5,11.2,12];
  for(const side of[1,-1]){const base=M.p.length/3;for(let i=0;i<S.length;i++)for(let r=0;r<n;r++){const[x,y]=S[i].s[r],pt=(a,b)=>{a=clamp(a,0,S.length-1);const q=S[a].s;b<0&&(b=0);if(b>=n)return[-q[2*n-2-b][0],q[2*n-2-b][1],S[a].z];return[q[b][0],q[b][1],S[a].z]};
      const A=pt(i-1,r),B=pt(i+1,r),D=pt(i,r-1),E=pt(i,r+1),du=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],dv=[E[0]-D[0],E[1]-D[1],E[2]-D[2]];let nx=dv[1]*du[2]-dv[2]*du[1],ny=dv[2]*du[0]-dv[0]*du[2],nz=dv[0]*du[1]-dv[1]*du[0];const l=Math.hypot(nx,ny,nz)||1,q=(nx*x+ny*(y-.45)>=0)?1:-1;
      M.v(x*side,y,S[i].z,nx/l*q*side,ny/l*q,nz/l*q,WHITE,0,rows[r],S[i].cab)}
    for(let i=0;i<S.length-1;i++)for(let r=0;r<n-1;r++){const a=base+i*n+r,b=a+n;side>0?M.i.push(a,b,a+1,a+1,b,b+1):M.i.push(a,a+1,b,a+1,b+1,b)}}
  /* nose and tail faces, gently bowed */
  for(const[i,s]of[[0,1],[S.length-1,-1]]){const q=S[i],nx=hi?14:6,ny=hi?8:4,b=M.p.length/3,yT=q.s[7][1],w=y=>{const s=q.s;if(y<=s[1][1])return s[1][0];for(let j=2;j<9;j++)if(y<=s[j][1])return lerp(s[j-1][0],s[j][0],(y-s[j-1][1])/((s[j][1]-s[j-1][1])||1));return s[8][0]};
    for(let a=0;a<=ny;a++)for(let c=0;c<=nx;c++){const t=a/ny,e=c/nx*2-1,y=lerp(q.yb,yT+(q.yr-yT)*(1-e*e),t),bow=(1-Math.pow(Math.abs(e),2.6))*.055*(1-Math.pow(Math.abs(t*2-1),3));M.v(e*w(y),y,q.z+s*bow,e*Math.abs(e)*.45,(t-.45)*.35,s,WHITE,s>0?1:2,t,e)}
    for(let a=0;a<ny;a++)for(let c=0;c<nx;c++){const o=b+a*(nx+1)+c,p=o+nx+1;s>0?M.i.push(o,o+1,p,o+1,p+1,p):M.i.push(o,p,o+1,o+1,p,p+1)}}
  const inner=k.W/2-.30,yF=k.belt[0][1]-.05;put3(M,brick(0,(k.low+yF)/2+.02,0,inner*2,yF-k.low,k.L*.82),'#08090a',7,.95);
  const zm=Z(k.side[0]+.012),ym=belt(k.side[0])+.075;for(const s of[-1,1]){if(hi)put3(M,egg(s*(k.W/2+.07),ym+.03,zm-.02,.115,.075,.062,12),'#ffffff',8,.2);put3(M,brick(s*(k.W/2-.02),ym-.02,zm-.02,.14,.03,.05),'#0c0d0e',7,.5)}
  if(hi){put3(M,brick(0,k.low+.44,-H-.058,.40,.115,.02),'#f1f1ec',13,k.low+.44);put3(M,brick(0,k.low+.17,H+.058,.40,.115,.02),'#f1f1ec',13,k.low+.17);
    if(k.name!='Coupe')for(const s of k.name=='Ute'?[1]:[-1,1]){put3(M,rod([s*.55,k.low+.17,-H-.03],[s*.55,k.low+.17,-H+.16],.036,.036,14),'#8d9499',7,.2);put3(M,rod([s*.55,k.low+.17,-H-.033],[s*.55,k.low+.17,-H-.030],.028,.028,14),'#050506',7,.9)}
    /* wipers and an aerial */
    {const zw=Z(k.ws[0])-.02,yw=belt(k.ws[0])+.05;for(const x of[-.5,.12])put3(M,rod([x,yw+.012,zw],[x+.5,yw+.055,zw-.07],.007,.006,6),'#0a0b0c',7,.6);const ua=(k.rs[0]+k.ws[1]*.35)/1.35;put3(M,egg(0,top(ua)+.03,Z(ua),.03,.05,.09,10),'#0f1113',7,.3)}}
  if(k.name=='Coupe'&&hi){for(const s of[-1,1]){put3(M,brick(s*.62,1.03,-H+.26,.05,.14,.16),'#0b0c0d',7,.35);for(const o of[0,.105]){put3(M,rod([s*(.50+o),.345,-H-.012],[s*(.50+o),.345,-H+.12],.040,.040,14),'#4a4e52',7,.25);put3(M,rod([s*(.50+o),.345,-H-.016],[s*(.50+o),.345,-H-.013],.031,.031,14),'#050506',7,.9)};put3(M,brick(s*(k.W/2-.03),.17,0,.07,.05,1.75),'#0b0c0d',7,.4)}put3(M,brick(0,1.115,-H+.22,1.62,.028,.26),'#0b0c0d',7,.3);put3(M,brick(0,.255,H-.02,1.36,.035,.17),'#0b0c0d',7,.4);put3(M,brick(0,.245,-H+.17,1.52,.15,.22),'#0b0c0d',7,.6);}
  if(/SUV|Ute/.test(k.name)&&hi)for(const s of[-1,1]){put3(M,brick(s*k.W/2*k.roof*.93,k.topL[5][1]-(k.name=='SUV'?.030:.045),k.name=='SUV'?-.62:.55,.035,.045,k.name=='SUV'?2.1:.7),'#101214',7,.4);put3(M,brick(s*(k.W/2-.02),k.low+.03,0,.12,.05,1.6),'#101214',7,.6)}
  if(k.name=='Ute'&&hi){put3(M,brick(0,1.185,-1.70,1.52,.03,1.72),'#111315',7,.85);for(const s of[-1,1])put3(M,rod([s*.72,1.18,-.76],[s*.66,1.62,-.62],.032),'#0c0d0e',7,.35);put3(M,rod([-.66,1.62,-.62],[.66,1.62,-.62],.032),'#0c0d0e',7,.35);put3(M,brick(0,.42,H-.01,1.3,.06,.16),'#15171a',7,.5)}
  if(k.police){put3(M,brick(0,1.485,-.05,1.12,.03,.25),'#0b0c0e',7,.4);put3(M,brick(-.33,1.53,-.05,.46,.075,.21),'#ff2a1c',11,.2);put3(M,brick(.33,1.53,-.05,.46,.075,.21),'#1c4dff',12,.2)}
  if(!hi)for(const z of k.axle)for(const s of[-1,1]){put3(M,new T.CylinderGeometry(k.wr,k.wr,.22,14).rotateZ(Math.PI/2).translate(s*(k.W/2-.13),k.wr,z),'#101112',7,.9);put3(M,new T.CylinderGeometry(k.wr*.66,k.wr*.66,.225,12).rotateZ(Math.PI/2).translate(s*(k.W/2-.128),k.wr,z),'#8b9196',7,.35)}
  return M.geo()}
/* one wheel, axle along x, outer face towards +x, radius 1 */
function wheelGeo(style){const M=new M3,w=style==2?.17:.31;if(style==2){put3(M,new T.TorusGeometry(.80,.205,12,36).rotateY(Math.PI/2),'#0e0f10',5,.92);put3(M,new T.TorusGeometry(.60,.045,8,30).rotateY(Math.PI/2),'#15171a',7,.3)}
  else{const pr=[[.70,-w],[.93,-w],[.985,-w*.86],[1,-w*.5],[1,w*.5],[.985,w*.86],[.93,w],[.70,w*.97]].map(([r,x])=>new T.Vector2(r,x));put3(M,new T.LatheGeometry(pr,36).rotateZ(-Math.PI/2),'#0e0f10',5,.92);put3(M,new T.CylinderGeometry(.72,.70,w*1.75,30,1,true).rotateZ(-Math.PI/2),'#33373b',7,.35).geo;const rim=new T.TorusGeometry(.70,.030,8,36).rotateY(Math.PI/2).translate(w*.95,0,0);put3(M,rim,'#cfd4d8',7,.18)}
  const ns=style==2?6:style==1?5:10,cl=style==2?'#1b1d20':style==1?'#c9ced2':'#9ca3a9',xo=style==2?0:w*.80;
  for(let i=0;i<ns;i++){const a=i/ns*TAU,t=style==1?.115:style==2?.05:.052;for(const o of style==1?[-.075,.075]:[0]){const g=new T.BoxGeometry(style==2?.09:.09,.62,t).translate(0,.39,0);const P=g.attributes.position;for(let q=0;q<P.count;q++){const y=P.getY(q);P.setX(q,P.getX(q)-(y<.2?.07:0));P.setZ(q,P.getZ(q)*(y>.4?1.25:.8))}g.computeVertexNormals();put3(M,g.rotateX(a+o*1.6).translate(xo,0,0),cl,7,.22)}}
  put3(M,new T.CylinderGeometry(.13,.15,.10,16).rotateZ(-Math.PI/2).translate(xo+.02,0,0),style==2?'#33373b':'#74797e',7,.3);
  put3(M,new T.CylinderGeometry(.50,.50,.05,28).rotateZ(Math.PI/2).translate(style==2?.10:-.05,0,0),'#6f7478',7,.4);if(style!=2)put3(M,new T.CircleGeometry(.72,28).rotateY(-Math.PI/2).translate(-w*.55,0,0),'#141517',7,.9);if(style!=2)put3(M,brick(-.03,.34,.22,.14,.36,.22),'#c4241c',7,.4);return M.geo()}
function motoBody(){const M=new M3,dk='#121416',al='#8f969b',st='#c4c9cd';
  put3(M,egg(0,.875,.13,.155,.135,.29),'#fff',8);put3(M,egg(0,.80,.02,.12,.12,.24),'#fff',8);put3(M,brick(0,1.0,.16,.05,.02,.13),al,7,.25);
  {const g=egg(0,.845,-.33,.135,.055,.27);put3(M,g,'#17181a',7,.75)}put3(M,egg(0,.90,-.60,.095,.065,.24),'#fff',8);put3(M,egg(0,.945,-.52,.09,.045,.13),'#17181a',7,.75);put3(M,brick(0,.905,-.835,.12,.03,.02),'#ff2a1c',10);
  put3(M,brick(0,.50,.03,.27,.26,.36),'#24272a',7,.45);put3(M,rod([-.17,.45,-.05],[.17,.45,-.05],.115,.115,20),'#3a3e42',7,.35);put3(M,rod([-.175,.45,.12],[.175,.45,.12],.075,.075,18),'#4a4f54',7,.35);
  for(let i=0;i<5;i++)put3(M,brick(0,.60+i*.026,.14,.22,.012,.19).rotateX(-.0),'#55595d',7,.4);put3(M,brick(0,.60,.33,.26,.24,.045),'#0d0e0f',7,.6);
  for(const s of[-1,1]){put3(M,rod([s*.095,.315,.715],[s*.095,.72,.555],.028,.028,12),'#d0a13a',7,.25);put3(M,rod([s*.095,.66,.58],[s*.095,1.0,.445],.036,.036,12),st,7,.2);put3(M,rod([s*.09,.40,-.14],[s*.085,.315,-.71],.034,.026,8),al,7,.35);
    put3(M,rod([s*.10,.94,.42],[s*.13,.46,-.14],.026,.030,8),al,7,.35);put3(M,rod([s*.17,1.035,.42],[s*.35,1.03,.33],.012),dk,7,.4);put3(M,rod([s*.25,1.033,.38],[s*.37,1.028,.32],.019),'#0c0c0d',7,.85);put3(M,rod([s*.13,.36,-.16],[s*.25,.36,-.17],.013),al,7,.4);put3(M,rod([s*.22,1.04,.40],[s*.25,1.17,.42],.006),dk,7,.4);put3(M,egg(s*.27,1.19,.42,.052,.034,.014,10),dk,7,.3);
    {const g=new T.SphereGeometry(1,16,10).scale(.03,.075,.19).rotateX(-.6).translate(s*.135,.76,.27);put3(M,g,'#fff',8)}{const g=egg(s*.095,.44,.12,.03,.09,.28);put3(M,g,'#fff',8)}}
  put3(M,rod([-.13,1.0,.445],[.13,1.0,.445],.030),dk,7,.4);put3(M,rod([-.17,1.035,.42],[.17,1.035,.42],.014),dk,7,.4);put3(M,brick(0,1.07,.47,.16,.09,.02).rotateX(0),'#0a0b0c',7,.15);
  put3(M,egg(0,.90,.60,.115,.125,.12),'#fff',8);put3(M,egg(0,.89,.655,.082,.066,.076,14),'#f4f8ff',9);{const g=new T.SphereGeometry(1,14,8,0,TAU,0,1.2).scale(.10,.17,.05).rotateX(-.55).translate(0,.97,.60);put3(M,g,'#0b0e11',7,.05)}
  {const g=new T.TorusGeometry(.345,.052,8,20,1.75).rotateY(-Math.PI/2),P=g.attributes.position;g.rotateX(-.95).translate(0,.315,.71);put3(M,g,'#fff',8)}
  put3(M,pipe([[.05,.56,.32],[.08,.38,.36],[.10,.27,.18],[.13,.27,-.10],[.17,.36,-.30],[.18,.42,-.40]],.024),st,7,.2);put3(M,rod([.18,.41,-.36],[.20,.56,-.76],.052,.058,16),'#2a2d30',7,.3);put3(M,rod([.20,.555,-.745],[.202,.572,-.79],.044,.040,14),st,7,.2);put3(M,rod([0,.62,-.20],[0,.42,-.36],.034),'#d8b21e',7,.35);
  put3(M,brick(0,.70,-.80,.15,.10,.012),'#f1f1ec',7,.5);put3(M,brick(0,.30,.06,.20,.05,.34),dk,7,.6);return M.geo()}
/* paint, glass, lamps and door lines are drawn on the shape by the material, so they stay sharp up close */
const v2=(a,b)=>({value:new T.Vector2(a,b)}),v3=(a,b,c)=>({value:new T.Vector3(a,b,c)});
MAT.vehicle=(k,mover)=>{const Z=u=>k.L/2-u*k.L,m=k.moto||k.wheel;return patch(std({roughness:.4}),{mover:mover&&!k.still,uniforms:m?{}:{uWs:v2(Z(k.ws[0]),Z(k.ws[1])),uRs:v2(Z(k.rs[0]),Z(k.rs[1])),uSd:v2(Z(k.side[0]),Z(k.side[1])),uDr:v3(Z(k.door[0]),Z(k.door[1]),Z(k.door[2]??2)),uLm:v3(...k.lamp),uTl:v3(...k.tail),uHL:v3(k.L/2,Z(k.pil),k.police?1:0),uBx:v3(k.wr,k.axle[0],k.axle[1]),uLw:{value:k.low},uDz:{value:k.L/2}},
  vpars:'attribute vec4 st;varying vec3 vO,vBC;varying vec4 vS;'+(m?'':'uniform float uDz;'),vert:'vO=transformed;vBC=color;vS=st;'+(m?'':'if(st.w>.04){vec3 q=position;float e=max(0.,sin(q.z*4.3+q.y*6.1)*sin(q.x*5.7+q.z*2.9+1.3)+.25)*smoothstep(.25,.5,q.y+.1),en=smoothstep(uDz*.55,uDz,abs(q.z));transformed.x-=sign(q.x)*e*st.w*.11;transformed.z-=sign(q.z)*en*st.w*(.06+e*.26);transformed.y-=en*e*st.w*.07;}'),
  pars:'varying vec3 vO,vBC;varying vec4 vS;'+(m?'':'uniform vec2 uWs,uRs,uSd;uniform vec3 uDr,uLm,uTl,uHL,uBx;uniform float uLw;')+`
    float bx(vec2 p,vec2 c,vec2 h,float r){vec2 d=abs(p-c)-h+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
    float cv(float d){float w=max(fwidth(d),1e-5);return clamp(.5-d/w,0.,1.);}
    const int DG[10]=int[10](31599,11415,29671,29647,23497,31183,31215,29257,31727,31695);
    float ln(float d,float w){float f=max(fwidth(d),1e-5);return clamp((w-abs(d))/f+.5,0.,1.)*min(1.,w*2./f);}`+(m?'':`
    void dh(inout vec3 c,vec3 k,float z){float h=bx(vO.zy,vec2(z+.15,mix(uLm.y,uTl.y,.62)+.02),vec2(.095,.016),.015);c=mix(c,vec3(.012),cv(h-.014)*.85);c=mix(c,k*.45+vec3(.34),cv(h+.002));}`),
  color:`float part=vI.x;vec3 c=vColor;R0=.11;SPC=.11;GLOW=0.;
    if(part>4.5){SPC=part>6.5&&part<7.5&&vI.z<.45?.45*lum(vBC):0.;c=vBC;R0=part<5.5?.92:clamp(vI.z,.04,.97);if(part>7.5&&part<8.5){c=vColor;R0=.12;SPC=.11;}if(part>8.5&&part<9.5){R0=.1;GLOW=.35+vS.y*3.5;EMI+=vec3(1.,.94,.82)*vS.y*9.;}if(part>9.5&&part<10.5){R0=.2;GLOW=.25+vS.x*4.;}
      if(part>12.5){float u=sign(vO.z)*vO.x+.171,v=(.034-(vO.y-vI.z))/.068;R0=.5;SPC=.02;c=vec3(.86,.86,.83);if(u>0.&&u<.342&&v>0.&&v<1.){float q=u/.057,n=floor(q),f=fract(q);int d=int(h1(vec2(n*3.7+vBC.x,lum(vColor)*91.+vColor.r*37.+vColor.b*13.))*9.99),bit=14-(int(v*5.)*3+int(f/.70*3.));if(f<.70)c=mix(c,vec3(.24,.012,.03),float((DG[d]>>bit)&1)*clamp(1.6-fwidth(u)*70.,0.,1.));}c=mix(c,vec3(.24,.012,.03),cv(-(bx(vec2(vO.x,vO.y-vI.z),vec2(0.),vec2(.200,.056),.01)+.004)));}
      else if(part>10.5){float a=step(.5,fract(uT*2.6+(part>11.5?.5:0.)))*step(.35,fract(uT*10.4));R0=.15;GLOW=vS.z*a*9.;c*=.35+.65*vS.z*a;}}`+(m?'':`
    else{vec3 P=vO;float ax=abs(P.x),row=vI.y,ink=.012;
      if(part<.5){
        float win=0.,trim=0.;
        if(vI.z>.12&&row>5.05&&row<9.05){float ins=min(P.z-uSd.y,uSd.x-P.z);trim=cv(-ins-.02);float g=min(ins-.012,(min(row-5.32,8.72-row))*.12);win=trim*cv(-g)*(1.-ln(P.z-uHL.y,.034));}
        if(row>9.0){float a=min(uWs.x-P.z-.015,P.z-uWs.y),b=min(uRs.x-P.z,P.z-uRs.y-.015),q=max(a,b);trim=max(trim,cv(-q)*step(9.0,row));win=max(win,cv(-(q-.028))*cv(-((row-9.55)*.10)));}
        c=mix(c,vec3(.012),trim);R0=mix(R0,.16,trim);c=mix(c,vec3(.018,.024,.027),win);R0=mix(R0,.04,win);SPC=mix(SPC,.16,win);
        float rug=step(.23,uLw),low=1.-smoothstep(uLw+.055+rug*.07,uLw+.062+rug*.07,P.y);float arch=min(abs(length(vec2(P.z-uBx.y,P.y-uBx.x))-uBx.x*1.15),abs(length(vec2(P.z-uBx.z,P.y-uBx.x))-uBx.x*1.15));
        float ar=cv(arch-.014-rug*.030)*step(.55,ax)*step(row,4.6);low=max(low,ar);c=mix(c,vec3(.02),low);R0=mix(R0,.7,low);
        if(row>.6&&row<4.9&&ax>.5){float a=smoothstep(3.3,3.75,row)-smoothstep(3.75,4.4,row),b=smoothstep(1.,2.2,row)-smoothstep(2.2,3.3,row);WN=normalize(normalize(vWN)+vec3(0.,.22*a-.16*b,0.)*(1.-low));}
        if(row>4.98&&row<5.22&&vI.z>.1&&P.z<uSd.x&&P.z>uSd.y){c=vec3(.62);R0=.16;SPC=.4;}if(row<.02){c=vec3(.01);R0=.9;}
        if(row>.6&&row<5.1&&ax>.5){float s=max(max(ln(P.z-uDr.x,.0055),ln(P.z-uDr.y,.0055)),ln(P.z-uDr.z,.0055)),hi=max(max(ln(P.z-uDr.x+.012,.005),ln(P.z-uDr.y+.012,.005)),ln(P.z-uDr.z+.012,.005))*step(uLw+.12,P.y);s*=step(uLw+.12,P.y);c*=1.+hi*.35;
          {float q=bx(P.zy,vec2(uBx.z-.02,uTl.x-.06),vec2(.075,.075),.03)+step(P.x,0.)*9.;s=max(s,ln(q,.004));}
          s=max(s,ln(P.y-uLw-.12-rug*.02,.005)*step(min(uDr.y,uDr.z>-90.?uDr.z:uDr.y),P.z)*step(P.z,uDr.x));c=mix(c,vec3(.01),s*.85);
          dh(c,vColor,uDr.y);if(uDr.z>-uHL.x+.3)dh(c,vColor,uDr.z);}
        if(row>9.&&P.z>uWs.x){float s=max(ln(ax-(uHL.x-P.z)*.10-.52,.004)*step(P.z,uHL.x-.10),ln(P.z-uWs.x-.03,.02));c=mix(c,vec3(.01),s*.8);float rib=abs(ax-.36);c*=1.-.05*smoothstep(.03,.0,rib);}
        if(row>9.&&P.z<uRs.y){c=mix(c,vec3(.01),ln(P.z-uRs.y+.035,.004)*.8);}}
      /* lamps wrap round the corners */
      if(P.z>uHL.x-.44&&row<8.){float u=(ax-uLm.z)/.42+(uHL.x-P.z)*1.1,h=bx(vec2(ax+(uHL.x-P.z)*.9,P.y),vec2(uLm.z+.40,(uLm.x+uLm.y)*.5+(ax-uLm.z)*.05),vec2(.38,(uLm.y-uLm.x)*.5),.03),k=cv(h);
        float drl=cv(abs(h+.018)-.007),pr=cv(length(vec2(mod(ax+(uHL.x-P.z)*.9-uLm.z-.02,.115)-.0575,P.y-(uLm.x+uLm.y)*.5))-.028);vec3 l=mix(vec3(.05),vec3(.75,.82,.9),pr);l=mix(l,vec3(1.),drl);c=mix(c,l,k);R0=mix(R0,.07,k);GLOW=k*(drl*1.6+pr*(.15+vS.y*5.));EMI+=vec3(1.,.94,.82)*k*vS.y*9.*(.4+pr+drl*.5);}
      if(P.z<-uHL.x+.34&&row<8.){float bar=bx(vec2(ax+(uHL.x+P.z)*.9,P.y),vec2(uTl.z+.42,(uTl.x+uTl.y)*.5),vec2(.42,(uTl.y-uTl.x)*.5),.03),k=cv(bar),in1=cv(abs(bar+.02)-.010);vec3 l=mix(vec3(.16,.004,.006),vec3(1.,.03,.02),in1);c=mix(c,l,k);R0=mix(R0,.10,k);GLOW=k*(in1*1.3+vS.x*4.5);EMI+=vec3(1.,.03,.02)*k*vS.y*(1.1+in1*2.);}
      if(part>.5&&part<1.5){float gw=mix(.62,.34,step(.5,uHL.z)),gy=uLm.x-.02;float g=bx(P.xy,vec2(0.,gy-.03),vec2(.50,.075),.04),lo=bx(P.xy,vec2(0.,uLw+.19),vec2(.68,.065),.03),k=max(cv(g),cv(lo));float sl=.5+.5*sin(P.y*260.);c=mix(c,vec3(.012)+.05*sl*cv(g),k);R0=mix(R0,.45,k);float bd=ln(g,.007);c=mix(c,vec3(.6),bd*.8);float fg=length(vec2(ax-.59,P.y-uLw-.19)),fk=cv(fg-.036);c=mix(c,mix(vec3(.5),vec3(.85,.9,.95),cv(fg-.02)),fk);R0=mix(R0,.08,fk);float em=cv(length((P.xy-vec2(0.,gy-.02))*vec2(1.,1.25))-.045);c=mix(c,vec3(.75),em);R0=mix(R0,.15,max(em,bd));}
      if(part>1.5){float d=1.-smoothstep(uLw+.335,uLw+.341,P.y);c=mix(c,vec3(.018),d);R0=mix(R0,.6,d);float s=ln(bx(P.xy,vec2(0.,(uTl.x+uTl.y)*.5),vec2(.60,.22),.05),.005);s=max(s,ln(P.y-uLw-.53,.005)*step(uLw+.53,uTl.x+.02));c=mix(c,vec3(.01),s*.85);
        float rf=cv(bx(vec2(ax,P.y),vec2(.66,uLw+.40),vec2(.11,.016),.012));c=mix(c,vec3(.42,.008,.008),rf);GLOW=max(GLOW,rf*.12);float em=cv(length((P.xy-vec2(0.,(uTl.x+uTl.y)*.5+.03))*vec2(1.,1.3))-.042);c=mix(c,vec3(.72),em);}
      if(uHL.z>.5&&part<.5&&row<5.1&&ax>.5){float y0=.60,y1=.78;if(P.y>y0&&P.y<y1&&P.z<uHL.x-.5&&P.z>-uHL.x+.5){vec2 q=floor(vec2(P.z,P.y-y0)/.09);float k=mod(q.x+q.y,2.);c=mix(vec3(.92),vec3(.02,.08,.45),k);}else if(P.y>=y1&&P.y<y1+.02)c=vec3(.02,.08,.45);}
      }
    `)+(k.paint?`else{vec3 P=vO;float ax=abs(P.x);${k.paint}}`:'')+(m?'':'if(vS.w>.04){float gl=step(R0,.06),pt=smoothstep(1.02-vS.w*.55,1.16-vS.w*.55,ns(vec2(vO.z*2.3+vO.x*1.9,vO.y*3.1)+7.)+ns(vO.zy*7.+vO.x*5.)*.45),z=(1.-gl)*pt*max(smoothstep(.62,.80,ns(vec2(vO.z*9.+vO.x*7.,vO.y*48.+vO.z*11.))*.7+ns(vec2(vO.z*31.+vO.x*23.,vO.y*37.))*.4),.35*smoothstep(.5,.9,pt));c=mix(c,mix(vec3(.24,.24,.25),c*.45,.45),z*.75);R0=mix(R0,.75,z);c*=1.-vS.w*.22;vec3 fn=normalize(cross(dFdx(vP),dFdy(vP)));if(dot(fn,vWN)<0.)fn=-fn;WN=normalize(mix(normalize(vWN),fn,min(.32,vS.w*.4)*(1.-gl)));}')+'\n    diffuseColor.rgb=c;'})};
let fleet=null;
/* everything on wheels is collected here every frame and drawn in a few big batches */
function makeFleet(group){
  const caps=[[14,90],[26,190],[26,190],[16,110],[24,170],[8,10],[16,24]],mesh=(g0,mat,n)=>{const g=new T.InstancedBufferGeometry();for(const a in g0.attributes)g.setAttribute(a,g0.attributes[a]);g.setIndex(g0.index);const s=new T.InstancedBufferAttribute(new Float32Array(n*4),4);s.setUsage(T.DynamicDrawUsage);g.setAttribute('st',s);
    const o=new T.InstancedMesh(g,mat,n);o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.instanceColor.setUsage(T.DynamicDrawUsage);o.userData.mover=true;o.frustumCulled=false;o.castShadow=o.receiveShadow=true;o.count=0;group.add(o);return o};
  const G=makeFleet.geo||=LAND().map(k=>k.moto?[motoBody()]:[carBody(k,true),carBody(k,false)]),Wh=makeFleet.wheel||=[0,1,2].map(wheelGeo),Mt=makeFleet.mat||=LAND().map(k=>[MAT.vehicle(k,true),MAT.vehicle(k,false)]),Wm=makeFleet.wm||=[true,false].map(m=>MAT.vehicle({wheel:1,L:1},m));
  fleet={sets:LAND().map((k,i)=>[0,1].map(m=>G[i].map((g,l)=>mesh(g,Mt[i][m],Math.max(6,m?caps[i][l]:Math.ceil(caps[i][l]*.7)))))),wheels:[0,1,2].map(i=>[0,1].map(m=>mesh(Wh[i],Wm[m],i==2?40:120)))};fleet.all=[...fleet.sets.flat(2),...fleet.wheels.flat()];const b=fleet.blob=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),shade,260);b.userData.mover=true;b.frustumCulled=false;b.renderOrder=-2;b.count=0;group.add(b);return fleet}
const VM=new T.Matrix4,WM=new T.Matrix4,XM=new T.Matrix4,VE=new T.Euler(0,0,0,'YXZ'),VQ=new T.Quaternion,VC=new T.Color,ONE=new T.Vector3(1,1,1),WS=new T.Vector3;
function drawFleet(lists){
  for(const o of fleet.all)o.count=0;let nbl=0;const lit=dim();const h=cam.rotation.y,fx=-Math.sin(h),fz=-Math.cos(h),X=cam.position.x,Z=cam.position.z,flat=cam.position.y<40&&Math.abs(cam.rotation.z)<1.2,far=cam.position.y>40;
  const put=(o,m,c,v)=>{const i=o.count;if(i>=o.instanceMatrix.count)return;o.count++;o.setMatrixAt(i,m);o.instanceColor.setXYZ(i,c.r,c.g,c.b);o.geometry.attributes.st.setXYZW(i,v.brake||0,Math.max(v.lamps||0,lit&&(v.r||v.driver)?.55:0),v.siren||0,v.hp===undefined?0:clamp(1-v.hp/100,0,1))};
  for(const L of lists)for(const v of L){if(v.gone||v.x>9e5)continue;const dx=v.x-X,dz=v.z-Z,D=Math.hypot(dx,dz);if(D>(far?900:330)||street.on&&D<2.7&&!far&&v.driver!='me')continue;if(flat&&D>42&&(dx*fx+dz*fz)/D<.30)continue;const k=KINDS[v.kind],near=D<(v.hero?300:PHONE?26:44)&&!far,m=v.parked?1:0;
    VE.set((v.rx||0)+(v.tx||0),v.h,(v.rz||0)+(v.tz||0));VM.compose(V3.set(v.x,(v.y||0)+.0,v.z),VQ.setFromEuler(VE),ONE);if(D<150&&nbl<260&&!far){M4.compose(V3.set(v.x,(v.y||0)+.035,v.z),Q4.setFromAxisAngle(UP,v.h),S3.set(k.W*1.32,1,k.L*1.12));fleet.blob.setMatrixAt(nbl++,M4)}const c=v.color||=new T.Color(v.col);put(fleet.sets[v.kind][m][k.moto||near?0:1],VM,c,v);
    if(near||k.moto){const st=k.moto?2:k.name=='Coupe'?1:0;for(let a=0;a<2;a++)for(const s of k.moto?[1]:[1,-1]){VE.set((v.spin||0)*(s>0||k.moto?1:-1),0,0);WM.makeRotationFromEuler(VE);if(s<0){XM.makeRotationY(Math.PI);WM.premultiply(XM)}if(a==0){XM.makeRotationY(v.steer||0);WM.premultiply(XM)}WM.scale(WS.set(k.wr,k.wr,k.wr));WM.setPosition(k.moto?0:s*(k.W/2-.135),k.wr+(v.hop||0),k.axle[a]);WM.premultiply(VM);put(fleet.wheels[st][m],WM,WHITE,v)}}}
  drawCraft();fleet.blob.count=nbl;fleet.blob.instanceMatrix.needsUpdate=true;
  for(const o of fleet.all)if(o.count){o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true;o.geometry.attributes.st.needsUpdate=true}}
