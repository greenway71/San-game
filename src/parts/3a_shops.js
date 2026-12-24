/* ===== 3a. SHOPS WITH REAL ROOMS =====
   Close to you, the window of a shop photo is cut open and a furnished room stands behind it: counter, shelves, stock, lamps, stools, and space
   for the people in 4k0_staff.js. Far away the flat photo comes back, so the whole city stays quick. There are 16 kinds of shop, one for each photo.
   Inside a room: x runs left to right (0 to 4.7 m), y up, z from the pavement (0) to the back wall (-D). */
const SW=4.7,SH=4.7,FL=.16,SHOPR=PHONE?[34,44,40,52]:[62,78,74,92];           // photo starts to return, photo is back, room starts to fade, room is gone
/* hole: the part of the photo that is cut out (left, top, right). kind: bar = open counter to the street, store = walk in, pub = tables, spa.
   back: part of the photo used on the back wall and how high it hangs. wear: what the staff have on (see WEAR) */
const SHOPS=[
 {n:'surf',kind:'store',hole:[.03,.295,.965],D:4.1,wall:'#d9cbb2',floor:'#a98a62',trim:'#1d5e80',riser:'#1f5a7c',door:0,back:[.50,.31,.955,.80,.55,3.0],lamp:'#ffe2b8',wear:'polo-teal'},
 {n:'cafe',kind:'bar',hole:[.06,.285,.94],D:2.9,wall:'#e8dcc6',floor:'#8d6f4e',trim:'#8a5f38',riser:'#2f6249',top:'#b98a55',stools:3,stool:'#e8e8e4',back:[.19,.295,.82,.55,1.25,3.0],lamp:'#ffd9a0',wear:'apron-green'},
 {n:'gelato',kind:'bar',hole:[.04,.29,.955],D:2.9,wall:'#efb3b4',floor:'#e6d9cf',trim:'#c9ccd0',riser:'#e79aa2',top:'#f4f1ea',glass:1,stock:'gelato',back:[.09,.30,.93,.64,1.15,3.05],lamp:'#fff0dc',wear:'apron-pink'},
 {n:'gifts',kind:'store',hole:[.035,.295,.97],D:4.1,wall:'#e2d2b0',floor:'#b59468',trim:'#d8dadb',riser:'#f0b820',door:2,back:[.35,.31,.98,.84,.4,3.05],lamp:'#ffe6bf',wear:'polo-yellow'},
 {n:'fish',kind:'bar',hole:[.05,.30,.94],D:3.0,wall:'#dfe4e4',floor:'#9aa3a6',trim:'#c9d2d6',riser:'#1c4f9a',top:'#e6eaec',glass:1,stock:'fish',back:[.38,.31,.93,.56,1.1,2.95],lamp:'#f2f6ff',wear:'apron-white-hat'},
 {n:'bar',kind:'bar',hole:[.09,.30,.78],D:2.8,wall:'#4b3020',floor:'#5b3d27',trim:'#5a3a22',riser:'#6a4328',top:'#8d5c34',stools:2,stool:'#1f1d1c',tv:1,back:[.14,.36,.78,.63,1.05,2.95],lamp:'#ffb765',wear:'apron-black',stock:'bottle'},
 {n:'quickstop',kind:'store',hole:[.06,.30,.935],D:4.2,wall:'#e8ecee',floor:'#cfd3d2',trim:'#d6dade',riser:'#1f49a8',door:1,back:[.32,.375,.69,.80,.16,2.45],lamp:'#eef5ff',tv:1,wear:'polo-red'},
 {n:'clothes',kind:'store',hole:[.045,.29,.95],D:4.1,wall:'#e9dfcf',floor:'#b8976c',trim:'#c9b48f',riser:'#8fc2ba',door:2,back:[.05,.31,.62,.66,1.0,3.0],lamp:'#ffe9c8',wear:'polo-cream'},
 {n:'shades',kind:'store',hole:[.025,.295,.965],D:4.0,wall:'#efe9df',floor:'#c9b291',trim:'#17191c',riser:'#17191c',door:1,back:[.02,.44,.30,.80,.75,2.9],lamp:'#fff2de',wear:'polo-black'},
 {n:'noodle',kind:'bar',hole:[.045,.30,.93],D:3.0,wall:'#33291f',floor:'#4f3b29',trim:'#17191c',riser:'#8b5a33',top:'#b0784a',stools:3,stool:'#b0201c',back:[.05,.325,.92,.60,1.15,3.05],lamp:'#ffc27a',wear:'apron-white-hat',stock:'pots'},
 {n:'spa',kind:'spa',hole:[.025,.30,.965],D:3.9,wall:'#e8dccb',floor:'#c7ab86',trim:'#17191c',riser:'#17191c',door:1,back:[.56,.31,.96,.74,.9,2.9],lamp:'#ffe2ba',wear:'coat-sage'},
 {n:'pizza',kind:'bar',hole:[.035,.30,.98],D:3.0,wall:'#e6ddcf',floor:'#6b4c34',trim:'#17191c',riser:'#22211f',top:'#2f2d2b',glass:1,stock:'pizza',back:[.04,.33,.97,.64,1.1,3.05],lamp:'#ffcf96',wear:'apron-red-hat'},
 {n:'chemist',kind:'store',hole:[.03,.32,.965],D:4.2,wall:'#f3f5f5',floor:'#dfe2e0',trim:'#17191c',riser:'#17191c',door:2,back:[.42,.42,.96,.86,.5,2.7],lamp:'#f6f9ff',wear:'coat-white'},
 {n:'pub',kind:'pub',hole:[.14,.32,.86],D:4.2,wall:'#3d281a',floor:'#5d412b',trim:'#2a1c13',riser:'#4d3320',door:1,back:[.14,.35,.60,.60,1.1,2.8],lamp:'#ffb765',tv:1,wear:'apron-black',stock:'bottle'},
 {n:'opal',kind:'store',hole:[.03,.32,.96],D:4.0,wall:'#ece4d6',floor:'#cdb692',trim:'#17191c',riser:'#17191c',door:1,back:[.43,.34,.94,.64,1.0,2.7],lamp:'#fff0d6',wear:'polo-black'},
 {n:'tours',kind:'store',hole:[.04,.32,.97],D:3.9,wall:'#efe9dc',floor:'#c2a67c',trim:'#17191c',riser:'#9b7a50',door:0,back:[.10,.345,.91,.66,1.05,2.9],lamp:'#ffedd0',wear:'polo-blue'}];
const HOLES=()=>SHOPS.map(s=>new T.Vector4(s.hole[0],1-s.hole[1],s.hole[2],0));
/* what stands where people can be: filled in by shopRoom. staff work at these places, guests sit or browse there */
const PLAN=[];                                                                  // one for each kind, made at the end of 3a_shops2
const PACKS=['#e8eef2','#3c7fc0','#d9413a','#f0c23a','#4aa36a','#ffffff','#8a5fb0','#f08a3a','#2c4f86','#e9a6b8'],CLOTH=['#f2efe6','#2f6f8f','#d9693f','#e2bd4b','#48896b','#26394f','#c94f63','#9fc3cf','#8a6f52','#f3cfc0'];

function shopRoom(t){
  const S=SHOPS[t],D=S.dm||S.D,M=new M3,G=new M3,P=PLAN[t],R0=i=>rand(t*37.7+i*5.13+2),x0=S.hole[0]*SW,x1=S.hole[2]*SW,top=(1-S.hole[1])*SH,H=top+.05,L=.004,Q=SW-.004,B=-D,RB=-S.D;   // B: back of the furniture, RB: the back wall. They differ in shops with a counter to stand at (see BOFF)
  const box=(x,y,z,w,h,d,c,r=.7)=>M.add(new T.BoxGeometry(w,h,d).translate(x,y+h/2,z),c,r),cyl=(x,y,z,a,b,h,c,r=.6,n=10)=>M.add(new T.CylinderGeometry(a,b,h,n).translate(x,y+h/2,z),c,r),
    ball=(x,y,z,a,b,c0,c,r=.5,rz=0,rx=0)=>M.add(new T.SphereGeometry(1,9,6).scale(a,b,c0).rotateX(rx).rotateZ(rz).translate(x,y,z),c,r),
    lampAt=[],glow=(g,c)=>M.add(g,c,20.5),W2=C('#ffffff');
  /* a wall made of small squares, so the light on it can fall off softly */
  const plane=(o,u,v,N,c,nx,ny,z=.85,crop)=>{for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const q=(a,b)=>[o[0]+u[0]*a+v[0]*b,o[1]+u[1]*a+v[1]*b,o[2]+u[2]*a+v[2]*b],s=[[i/nx,j/ny],[(i+1)/nx,j/ny],[(i+1)/nx,(j+1)/ny],[i/nx,(j+1)/ny]];
    M.quad(s.map(a=>q(...a)),N,crop?W2:C(c),s.map(([a,b])=>crop?[lerp(crop[0],crop[2],a),lerp(crop[3],crop[1],b),2.5+(S.src??t)]:[0,0,z]))}};
  plane([L,FL,0],[Q-L,0,0],[0,0,RB],[0,1,0],S.floor,6,5,.45);plane([L,H,RB],[Q-L,0,0],[0,0,-RB],[0,-1,0],'#efece4',5,4);
  plane([L,FL,RB],[Q-L,0,0],[0,H-FL,0],[0,0,1],S.wall,6,4);plane([L,FL,0],[0,0,RB],[0,H-FL,0],[1,0,0],S.wall,5,4);plane([Q,FL,RB],[0,0,-RB],[0,H-FL,0],[-1,0,0],S.wall,5,4);
  for(const[a,b]of[[L,x0+.01],[x1-.01,Q]])plane([b,FL,-.012],[a-b,0,0],[0,H-FL,0],[0,0,-1],S.wall,2,4);plane([x1,top-.02,-.012],[x0-x1,0,0],[0,H-top+.02,0],[0,0,-1],S.wall,4,1);   // the front wall seen from inside
  if(S.back){const b=S.back,asp=(b[2]-b[0])/(b[3]-b[1]),h=b[5]-b[4],w=Math.min(Q-L-.3,h*asp*1.15),cx=SW/2+(S.kind=='store'&&w<2.6?-.5:0);plane([cx-w/2,b[4],RB+.03],[w,0,0],[0,h,0],[0,0,1],'',6,3,0,b);if(w<3.9)for(const s of[-1,1])box(cx+s*(w/2+.03),b[4]-.03,RB+.05,.05,h+.06,.07,S.trim)}
  box(SW/2,FL,RB+.03,Q-L,.10,.05,S.trim);                                             // skirting board
  /* ---- pieces of furniture ---- */
  const pack=(x,y,z,w,h,d,c)=>{const k=C(c),a=x-w/2,b=x+w/2,f=z+d/2,g=z-d/2,s=1.4;M.quad([[a,y,f],[b,y,f],[b,y+h,f],[a,y+h,f]],[0,0,1],k,[[0,0,s],[1,0,s],[1,1,s],[0,1,s]]);for(const[P,N]of[[[[a,y+h,f],[b,y+h,f],[b,y+h,g],[a,y+h,g]],[0,1,0]],[[[a,y,g],[a,y,f],[a,y+h,f],[a,y+h,g]],[-1,0,0]],[[[b,y,f],[b,y,g],[b,y+h,g],[b,y+h,f]],[1,0,0]]])M.quad(P,N,k,[[0,0,.45],[0,0,.45],[0,0,.45],[0,0,.45]])};
  const stock=(x,y,z,w,d,kind,n)=>{for(let i=0;i<n;i++){const q=R0(x*31+y*17+z*13+i*3.7),e=R0(x*7+y*5+i*9.1+z),X=x-w/2+(i+.5)*w/n,s=w/n*.86;
      if(kind=='bottle')cyl(X,y,z,.022,.036,.20+q*.10,['#3f6b3a','#7a4a22','#c9d6cf','#a8642a','#25382b','#d9b36a'][e*6|0],.12,6);
      else if(kind=='shirt')box(X,y,z,s,.05+q*.12,d*.8,CLOTH[e*10|0],.95);
      else if(kind=='shades'){box(X,y+.05,z,s*.8,.035,.02,['#121212','#3a2417','#7a1f1f','#1f3a5a'][e*4|0],.08)}
      else if(kind=='bag')pack(X,y,z,s,.16+q*.07,d*.55,PACKS[e*10|0]);
      else pack(X,y,z,s*(.7+.3*q),.09+q*.15,d*.7,kind=='med'?(e<.55?'#f4f6f7':PACKS[e*10|0]):PACKS[e*10|0])}},
    shelf=(x,z,w,rows,kind,face=0,y0=.12,hgt=2.1)=>{   /* against a wall. face: 0 to the street, 1 looks right (left wall), -1 looks left (right wall) */
      const m=M.p.length,wood=S.kind=='store'&&/chemist|quickstop|shades|opal/.test(S.n)?'#f1f2f1':'#9c7a52',dp=.34;box(0,FL,-dp/2+.01,w,hgt,.03,wood);for(const s of[-1,1])box(s*w/2,FL,0,.03,hgt,dp,wood);
      for(let r=0;r<rows;r++){const y=FL+y0+r*(hgt-y0-.05)/rows;box(0,y-.025,0,w,.025,dp,wood);stock(0,y,.03,w-.08,dp*.8,kind,Math.max(3,Math.round(w/(kind=='bag'?.21:kind=='shirt'?.30:.15))))}
      spin(m,face*Math.PI/2,x,z)},
    spin=(m,a,x,z)=>{const c=Math.cos(a),s=Math.sin(a);for(let i=m;i<M.p.length;i+=3){for(const[A,ox,oz]of[[M.p,x,z],[M.n,0,0]]){const X=A[i],Z=A[i+2];A[i]=X*c+Z*s+ox;A[i+2]=-X*s+Z*c+oz}}},
    rail=(x,z,w,a)=>{const m=M.p.length;for(const s of[-1,1])cyl(s*w/2,FL,0,.014,.014,1.5,'#b9bdc0',.3,6);M.add(new T.CylinderGeometry(.014,.014,w,6).rotateZ(Math.PI/2).translate(0,FL+1.5,0),'#b9bdc0',.3);
      for(let i=0,n=Math.round(w/.075);i<n;i++){const X=-w/2+.05+i*.075,q=R0(x*9+z*3+i),h=.62+q*.28;M.add(new T.CylinderGeometry(.21,.25,h,7,1).scale(.13,1,1).rotateX(0).translate(X,FL+1.45-h/2,0),CLOTH[R0(i*3+x+z)*10|0],.95)}spin(m,a,x,z)},
    seat=(x,z,h,c)=>{cyl(x,FL+h-.05,z,.17,.17,.05,'#a87443',.5,12);for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]])M.add(new T.CylinderGeometry(.013,.016,h-.04,5).rotateX(-b*.10).rotateZ(a*.10).translate(x+a*.13,FL+(h-.04)/2,z+b*.13),c,.35);M.add(new T.TorusGeometry(.165,.011,5,12).rotateX(Math.PI/2).translate(x,FL+.26,z),c,.35)},
    chair=(x,z,a)=>{const m=M.p.length;box(0,FL+.43,0,.40,.04,.40,'#7d5230',.6);box(0,FL+.62,-.19,.40,.28,.03,'#7d5230',.6);for(const s of[-1,1]){box(s*.17,FL,.17,.03,.43,.03,'#221a14');box(s*.17,FL,-.18,.03,.92,.03,'#221a14')}spin(m,a,x,z)},
    table=(x,z,r=.36)=>{cyl(x,FL+.70,z,r,r,.04,'#8d5c34',.45,18);cyl(x,FL,z,.03,.03,.70,'#1d1b1a',.5,8);cyl(x,FL,z,.20,.22,.03,'#1d1b1a',.5,12)},
    till=(x,z,y,a=0)=>{const m=M.p.length;box(0,y,0,.30,.09,.28,'#24272a',.4);M.add(new T.BoxGeometry(.30,.22,.03).rotateX(-.35).translate(0,y+.22,.02),'#24272a',.4);M.add(new T.PlaneGeometry(.26,.18).rotateX(.35).rotateY(Math.PI).translate(0,y+.22,-.005),'#bfe4ff',20.4);spin(m,a,x,z)},
    pend=(x,z,c,y=2.35)=>{cyl(x,y+.18,z,.006,.006,H-y-.18,'#1b1b1b',.6,4);cyl(x,y,z,.05,.17,.17,c,.4,14);glow(new T.SphereGeometry(.055,8,6).translate(x,y+.02,z),S.lamp);lampAt.push([x,y-.06,z,1.1])},
    spotL=(x,z)=>{glow(new T.CylinderGeometry(.07,.07,.02,12).translate(x,H-.015,z),S.lamp);lampAt.push([x,H-.12,z,1.35])},
    plant=(x,z,h)=>{cyl(x,FL,z,.15,.11,.30,'#d8d4cb',.7,12);for(let i=0;i<16;i++){const a=i*2.4,l=h*(.55+.45*R0(i+x*3)),b=.25+.6*R0(i*2+z*5);M.add(new T.PlaneGeometry(.07,l,1,3).translate(0,l/2,0).rotateX(b).rotateY(a).translate(x,FL+.28,z),i%3?'#3f7a3c':'#5d9a49',.6);M.add(new T.PlaneGeometry(.07,l,1,3).rotateY(Math.PI).translate(0,l/2,0).rotateX(b).rotateY(a).translate(x,FL+.28,z),i%3?'#3f7a3c':'#5d9a49',.6)}},
    tv=(x,y,z)=>{box(x,y,z,.96,.56,.05,'#101113',.3);M.quad([[x-.45,y+.03,z+.031],[x+.45,y+.03,z+.031],[x+.45,y+.53,z+.031],[x-.45,y+.53,z+.031]],[0,0,1],W2,[[0,0,22.5],[1,0,22.5],[1,1,22.5],[0,1,22.5]])},
    tiles=(a,b,y,z,h,c)=>{const n=Math.max(1,Math.round((b-a)/.115)),m=Math.max(1,Math.round(h/.115)),k=new T.Color(c);box((a+b)/2,y,z-.03,b-a,h,.05,'#e9e5dc',.6);for(let i=0;i<n;i++)for(let j=0;j<m;j++){const w=(b-a)/n,q=h/m,X=a+w*(i+.5),Y=y+q*(j+.5),d=k.clone().multiplyScalar(.82+.3*R0(i*3.1+j*7.7));M.quad([[X-w*.46,Y-q*.46,z],[X+w*.46,Y-q*.46,z],[X+w*.46,Y+q*.46,z],[X-w*.46,Y+q*.46,z]],[0,0,1],d,[[0,0,.22],[0,0,.22],[0,0,.22],[0,0,.22]])}},
    pane=(a,b,y0,y1,z=-.07)=>G.quad([[a,y0,z],[b,y0,z],[b,y1,z],[a,y1,z]],[0,0,1],W2),bar=(x,y,w,h,z=-.07)=>box(x,y,z,w,h,.07,S.trim,.4);
  /* ---- the front: frame, glass, door ---- */
  box(x0+.03,0,-.07,.06,top,.14,S.trim,.4);box(x1-.03,0,-.07,.06,top,.14,S.trim,.4);box((x0+x1)/2,top-.06,-.07,x1-x0,.06,.14,S.trim,.4);
  const bx=S.kind=='bar',w=x1-x0;let dA,dB;
  if(!bx){const dw=1.02;dA=S.door==0?x0+.08:S.door==1?(x0+x1)/2-dw/2:x1-dw-.08;dB=dA+dw;P.door=(dA+dB)/2;P.gap=[dA+.05,dB-.05];box((dA+dB)/2,0,-.10,dw,FL+.004,.24,'#b9b6ae',.6);
    for(const[a,b]of[[x0+.06,dA],[dB,x1-.06]])if(b-a>.25){tiles(a,b,0,-.02,.44,S.riser);box((a+b)/2,.44,-.07,b-a,.05,.16,S.trim,.4);pane(a,b,.49,top-.06);if(b-a>1.9)bar((a+b)/2,.49,.05,top-.55)}
    bar(dA,0,.06,top-.06);bar(dB,0,.06,top-.06);bar((dA+dB)/2,2.34,dw,.06);pane(dA,dB,2.40,top-.06);
    {const m=M.p.length,g=G.p.length;box(.47,FL+.02,0,.94,.07,.045,S.trim,.4);box(.47,2.24,0,.94,.07,.045,S.trim,.4);for(const s of[.03,.91])box(s,FL+.02,0,.06,2.12,.045,S.trim,.4);box(.80,1.0,.05,.03,.42,.03,'#d5d8da',.2);spin(m,1.45,dA+.03,-.12);const c=Math.cos(1.45),s=Math.sin(1.45);G.quad([[.06,FL+.09,0],[.88,FL+.09,0],[.88,2.24,0],[.06,2.24,0]].map(p=>[p[0]*c+dA+.03,p[1],-p[0]*s-.12]),[s,0,c],W2)}   // the door stands open
  }
  const CH=1.06;let cz=-.42,m0=0,g0=0,l0=0;
  /* food and drink: an open front you walk in through, a ledge with stools beside it, a table, and the counter further back */
  if(bx){const n=S.stools||0,dw=n?1.25:1.9;dA=n?x1-.06-dw:(x0+x1-dw)/2;dB=dA+dw;P.door=(dA+dB)/2;P.gap=[dA+.05,dB-.05];P.aisle=-1.02;box(P.door,0,-.10,dw,FL+.004,.24,'#b9b6ae',.6);
    for(const[a,b]of[[x0+.06,dA],[dB,x1-.06]])if(b-a>.2){const h=n?CH-.04:.62;tiles(a,b,0,-.02,h,S.riser);box((a+b)/2,FL,-.10,b-a,h-FL,.10,S.riser,.6);box((a+b)/2,h,n?-.15:-.07,b-a,.05,n?.44:.20,n?S.top:S.trim,.35)}for(const x of[dA,dB])if(x<x1-.1)box(x,0,-.07,.07,n?CH+.01:.67,.14,S.trim,.4);
    const k=(dA-x0)/Math.max(1,n);for(let i=0;i<n;i++){const X=x0+k*(i+.5);seat(X,.40,.74,S.stool);P.seats.push({x:X,y:.29,z:.40,h:Math.PI,out:1,eat:S.n=='bar'?'drink':S.n=='cafe'?'cup':'noodle'})}
    {const X=.62,Z=-1.0,e=S.n=='bar'?['drink','drink']:/cafe|bakery/.test(S.n)?['cup','eat']:/noodle|sushi/.test(S.n)?['noodle','noodle']:['eat','drink'];table(X,Z,.27);chair(X,Z+.50,Math.PI);chair(X,Z-.50,0);P.seats.push({x:X,y:0,z:Z+.48,h:Math.PI,eat:e[0]},{x:X,y:0,z:Z-.48,h:0,eat:e[1]});cyl(X+.10,FL+.74,Z+.10,.035,.028,.10,'#f4f1ea',.4,8);cyl(X-.08,FL+.74,Z-.08,.10,.08,.015,'#f1eee6',.4,14)}
    for(const x of[1.2,3.5])spotL(x,-.85);m0=M.p.length;g0=G.p.length;l0=lampAt.length}
  if(bx){tiles(x0+.06,x1-.06,0,-.03,CH-.04,S.riser);box(SW/2-(SW-x0-x1)/2,FL,cz,w-.12,CH-FL-.04,.66,S.riser,.6);box((x0+x1)/2,CH-.04,-.33,w-.10,.05,.86,S.top,.35);P.front=CH;
    if(S.glass){const a=x0+.25,b=x0+w*.68,z=-.40;G.quad([[a,CH+.01,-.06],[b,CH+.01,-.06],[b,CH+.36,-.14],[a,CH+.36,-.14]],[0,.2,.98],W2);box((a+b)/2,CH+.36,-.34,b-a,.02,.42,'#dfe5e8',.2);for(const e of[a,b])box(e,CH+.01,-.34,.02,.36,.44,'#cfd6da',.3);
      if(S.stock=='gelato')for(let i=0;i<9;i++)for(let j=0;j<2;j++){const X=a+(i+.5)*(b-a)/9,c=['#f6ecd2','#f3a6b6','#8a5a3a','#bfe0b2','#ffd36a','#e7e2f0','#f08a4a','#a8d8e8','#d9486a'][(i*2+j*5)%9];box(X,CH+.01,z+.16-j*.24,.19,.05,.21,'#d9dee1',.25);ball(X,CH+.07,z+.16-j*.24,.085,.05,.095,c,.75)}
      if(S.stock=='pizza')for(let i=0;i<4;i++){const X=a+(i+.5)*(b-a)/4;cyl(X,CH+.02,z+.05,.19,.19,.02,'#c9a26a',.7,18);cyl(X,CH+.035,z+.05,.165,.165,.012,i%2?'#d8502a':'#e8b04a',.5,18);for(let k=0;k<8;k++)ball(X+Math.cos(k*2.4)*.03*Math.sqrt(k)*1.8,CH+.05,z+.05+Math.sin(k*2.4)*.03*Math.sqrt(k)*1.8,.022,.008,.022,k%3?'#a3261b':'#3c7a35',.5)}
      if(S.stock=='fish')for(let i=0;i<7;i++){const X=a+(i+.5)*(b-a)/7;box(X,CH+.01,z+.05,.24,.03,.36,'#e4e9ec',.25);for(let k=0;k<4;k++)ball(X+(R0(i*4+k)-.5)*.13,CH+.06+k*.012,z-.05+k*.06,.065,.028,.032,i%3==2?'#f0ddd0':i%3?'#d99a3c':'#e0aa52',.7,0,0)}}
    P.staffZ=-1.10;const bz=B+.33;box(SW/2,FL,bz,SW-.1,.88,.60,S.n=='bar'||S.n=='noodle'?'#5a3a22':'#d9dcdc',.4);box(SW/2,FL+.88,bz,SW-.1,.04,.64,S.n=='bar'?'#7a4f2c':'#c3c8ca',.25);const by=FL+.92;
    if(S.n=='cafe'){box(1.7,by,bz,.86,.40,.46,'#c9ced1',.18);box(1.7,by+.40,bz,.80,.03,.40,'#8f979b',.2);for(let i=0;i<8;i++)cyl(1.4+i*.085,by+.43,bz,.035,.028,.07,'#f4f1ea',.4,8);for(const s of[-.2,.2])box(1.7+s,by+.12,bz+.26,.05,.04,.12,'#1c1c1c',.3);cyl(2.45,by,bz,.09,.07,.20,'#24272a',.4,10);cyl(2.45,by+.20,bz,.10,.05,.18,'#8a6a4a',.2,10);cyl(2.72,by,bz,.09,.07,.20,'#24272a',.4,10);cyl(2.72,by+.20,bz,.10,.05,.18,'#5a3a22',.2,10);for(let i=0;i<5;i++)cyl(x0+.5+i*.14,CH+.01,-.2,.045,.045,.16,'#d9b36a',.15,8);for(let i=0;i<3;i++)ball(3.5+i*.16,CH+.06,-.24,.07,.05,.05,'#c98a45',.7)}
    if(S.n=='noodle'||S.n=='fish'){for(let i=0;i<3;i++){const X=1.1+i*.95;box(X,by,bz,.62,.10,.5,'#2b2e30',.35);cyl(X,by+.10,bz,.21,.18,i==1?.24:.10,i==1?'#c7ccce':'#26282a',.25,14);if(i==0)glow(new T.CylinderGeometry(.16,.16,.02,12).translate(X,by+.09,bz),'#ff7a2a')}box(SW/2,2.25,B+.35,SW*.7,.34,.62,'#b4babd',.25)}
    if(S.n=='pizza'){box(1.35,by,bz,1.3,.62,.58,'#b9bec1',.22);box(1.35,by+.18,bz+.295,1.0,.20,.02,'#151515',.3);glow(new T.PlaneGeometry(.92,.13).translate(1.35,by+.28,bz+.31),'#ff8a3a');for(let i=0;i<7;i++)box(2.7,by+i*.045,bz,.42,.04,.42,i%2?'#e9dcc4':'#dccba9',.9);for(let i=0;i<5;i++)box(3.4,by+i*.045,bz,.42,.04,.42,'#e9dcc4',.9)}
    if(S.n=='gelato'){for(let i=0;i<6;i++)cyl(1.0+i*.16,by,bz,.05,.035,.2+.05*(i%3),['#f3a6b6','#ffe2a0','#bfe0b2'][i%3],.4,8);for(let i=0;i<4;i++)M.add(new T.ConeGeometry(.05,.34,8).rotateX(Math.PI).translate(x1-.75+i*.12,CH+.2,-.28),'#d9a860',.8)}
    if(S.stock=='bottle'){for(let r=0;r<2;r++){box(SW/2,by+.32+r*.42,B+.16,SW*.72,.025,.24,'#6a4328');stock(SW/2,by+.345+r*.42,B+.16,SW*.70,.2,'bottle',24)}for(let i=0;i<4;i++){cyl(x0+.9+i*.17,CH+.01,-.52,.022,.022,.30,'#c9a24a',.2,8);cyl(x0+.9+i*.17,CH+.29,-.52,.03,.02,.13,['#1f1f1f','#7a1f1f','#e8e4d8','#1f4a3a'][i],.4,8)}for(let i=0;i<6;i++)cyl(x1-1.1+i*.1,CH+.01,-.60,.035,.028,.13,'#dfe9ea',.08,8)}
    till(x1-.42,-.62,CH+.01);for(let i=0;i<3;i++)pend(x0+w*(i+.5)/3,-.75,S.n=='cafe'?'#1f5a3f':S.n=='pizza'?'#b3231c':S.n=='gelato'?'#f6e3b0':'#1c1c1c',2.42);for(const x of[1.2,3.5])spotL(x,B+.9);
    /* staff: one mostly takes orders, one makes things at the back */
    const tx=x1-.42;P.till={x:tx,z:P.staffZ,h:0};P.order={x:tx-.1,z:.82,h:Math.PI};
    P.staff.push([{x:tx,z:-1.14,h:0,j:'till'},{x:x0+w*.52,z:-1.14,h:0,j:S.stock=='bottle'?'shake':'wipe'},{x:x0+w*.30,z:-1.14,h:0,j:'serve'},{x:tx-.7,z:bz+.62,h:Math.PI,j:S.stock=='bottle'?'reach':'make'}]);
    P.staff.push([{x:S.n=='cafe'?1.7:1.15,z:bz+.62,h:Math.PI,j:S.n=='noodle'||S.n=='fish'?'pan':'make'},{x:2.35,z:bz+.62,h:Math.PI,j:S.n=='pizza'||S.n=='noodle'||S.n=='fish'?'chop':'make'},{x:x0+w*.2,z:-1.14,h:0,j:S.n=='pizza'?'knead':'make'}])}
  else if(S.kind=='store'){const left=S.door!=0,right=S.door!=2,kind={chemist:'med',quickstop:'bag',surf:'shirt',gifts:'pack',clothes:'shirt',shades:'shades',opal:'shades',tours:'pack'}[S.n]||S.stk,rows=kind=='shades'?6:5;
    /* the counter stands at the back, on the side away from the door */
    const cx=S.door==2?1.45:3.25,c0=cx-.95,c1=cx+.95,kz=B+1.28;box(cx,FL,kz,1.9,.92,.52,S.n=='chemist'?'#2b6fb0':S.n=='quickstop'?'#d0342c':S.n=='opal'||S.n=='shades'?'#f3efe8':'#a37b50',.5);box(cx,FL+.92,kz,1.98,.04,.60,S.n=='chemist'?'#ffffff':'#d8c3a0',.3);till(cx+.55,kz,FL+.96);
    stock(cx-.35,FL+.96,kz+.12,.8,.2,S.n=='tours'?'pack':kind=='shirt'?'pack':kind,5);
    if(S.n=='chemist'){glow(new T.BoxGeometry(.42,.13,.04).translate(cx,2.72,B+.08),'#38d06a');glow(new T.BoxGeometry(.13,.42,.04).translate(cx,2.72,B+.085),'#38d06a')}
    const wl=D-1.9;if(S.n=='surf'){for(let i=0;i<6;i++)M.add(new T.SphereGeometry(1,12,10).scale(.25,1.06+.08*(i%3),.035).rotateX(-.10).rotateY(-Math.PI/2+.25).translate(SW-.30-(i%2)*.10,FL+1.12,-.65-i*.36),['#f4efe2','#e9a23a','#4aa8a0','#e8d9b8','#d9603a','#7fb7d8'][i],.18);rail(.95,-2.5,1.5,Math.PI/2);rail(2.35,-1.5,1.1,.0);box(2.55,FL,-.62,1.0,.45,.5,'#b98f5c');stock(2.55,FL+.45,-.62,.95,.4,'shirt',3)}
    else if(S.n=='clothes'){rail(.42,-1.7,1.7,Math.PI/2);rail(4.25,-2.2,1.7,Math.PI/2);for(const[x,c,c2]of[[.95,'#f4f2ec','#f4f2ec'],[2.15,'#3f79ad','#d9c49a']]){cyl(x,FL,-.62,.16,.18,.03,'#d5d1c8',.4,14);cyl(x,FL,-.62,.012,.012,1.2,'#b9bdc0',.3,6);M.add(new T.CylinderGeometry(.19,.15,.62,12).scale(1,1,.62).translate(x,FL+1.12,-.62),c,.95);M.add(new T.CylinderGeometry(.16,.25,.46,12).scale(1,1,.7).translate(x,FL+.62,-.62),c2,.95);cyl(x,FL+1.43,-.62,.05,.06,.10,'#e6d5c0',.6,8);ball(x,FL+1.60,-.62,.085,.12,.10,'#e6d5c0',.6)}plant(3.1,-.5,.8);table(2.4,-1.5,.42);stock(2.4,FL+.74,-1.5,.6,.4,'shirt',2)}
    else{if(left)shelf(.20,-1.55,wl,rows,kind,1);if(right)shelf(SW-.20,-1.55,wl,rows,kind,-1);if(!left)shelf(.20,-2.0,1.5,rows,kind,1);if(!right)shelf(SW-.20,-2.0,1.5,rows,kind,-1);
      if(/chemist|quickstop|gifts/.test(S.n)){const X=S.door==1?1.25:S.door==2?1.75:3.0;for(const s of[1,-1]){const m=M.p.length;shelf(0,0,1.5,3,kind,0,.10,1.25);spin(m,s*Math.PI/2,X+s*.18,-1.35)}}
      if(S.n=='gifts'){for(let i=0;i<7;i++){cyl(3.0,FL+.5+i*.18,-.55,.17,.17,.02,'#e6cf9a',.9,14);ball(3.0,FL+.53+i*.18,-.55,.10,.06,.10,['#e6cf9a','#f2e6c4','#c99a5a'][i%3],.9)}cyl(3.0,FL,-.55,.012,.012,1.8,'#aab0b3',.3,6)}
      if(S.n=='opal'){for(const X of[.95,3.75]){box(X,FL,-.62,.95,.85,.5,'#f3efe8',.5);G.quad([[X-.47,FL+.86,-.37],[X+.47,FL+.86,-.37],[X+.47,FL+1.10,-.37],[X-.47,FL+1.10,-.37]],[0,0,1],W2);for(let i=0;i<5;i++){cyl(X-.36+i*.18,FL+.85,-.6,.035,.05,.10,'#1f2a44',.8,8);ball(X-.36+i*.18,FL+.97,-.6,.022,.03,.022,['#2ad0d8','#3a6af0','#8af0b0'][i%3],.05)}}}
      if(S.n=='shades'){box(.95,FL,-.62,.9,.8,.42,'#f3efe8',.5);stock(.95,FL+.8,-.62,.8,.2,'shades',5);plant(3.95,-.55,.95)}
      if(S.n=='tours'){box(3.55,FL,-.60,.9,.95,.35,'#a37b50');stock(3.55,FL+.95,-.6,.8,.3,'pack',6);plant(1.75,-.5,.7)}}
    if(S.tv)tv(cx,2.35,B+.14);for(const x of[.95,2.35,3.75])for(const z of[-.8,-2.3])spotL(x,z-(D-4)*.3);
    P.till={x:cx+.45,z:B+.62,h:0};const mid=P.door;P.order={x:cx+.2,z:kz+.72,h:Math.PI};P.staff.push([{x:cx+.5,z:B+.62,h:0,j:'till'},{x:cx-.4,z:B+.62,h:0,j:S.n=='chemist'?'pack':'talk'},{x:cx,z:B+.58,h:Math.PI,j:'reach'},{x:cx-.5,z:B+.62,h:0,j:'wipe'}]);
    const sL={x:.78,z:-1.75,h:-Math.PI/2,j:'reach'},sR={x:SW-.78,z:-1.6,h:Math.PI/2,j:'reach'},sp=S.n=='surf'?{x:3.7,z:-1.5,h:Math.PI/2,j:'look'}:S.n=='clothes'?{x:1.05,z:-2.1,h:-Math.PI/2,j:'reach'}:left?sL:sR,s2=S.n=='surf'?{x:1.7,z:-2.3,h:-Math.PI/2,j:'reach'}:S.n=='clothes'?{x:3.6,z:-1.8,h:Math.PI/2,j:'reach'}:right?sR:sL;P.staff.push([sp,{...sp,z:sp.z-.45,j:'tidy'},s2,{...s2,z:s2.z-.5,j:'tidy'}]);P.spots.push({...s2,z:s2.z+.15,j:'browse'},{...sp,z:sp.z+.5,j:'browse'})}
  else if(S.kind=='pub'){const kz=B+1.15;box(SW/2-.2,FL,kz,3.0,.98,.5,'#5a3a22',.5);box(SW/2-.2,FL+.98,kz,3.1,.05,.62,'#8d5c34',.3);for(let i=0;i<5;i++){cyl(1.4+i*.16,FL+1.03,kz,.02,.02,.28,'#c9a24a',.2,8);cyl(1.4+i*.16,FL+1.3,kz,.03,.02,.12,['#1f1f1f','#7a1f1f','#e8e4d8','#1f4a3a','#c9a24a'][i],.4,8)}for(let r=0;r<2;r++){box(3.2,1.45+r*.42,B+.16,1.9,.025,.24,'#6a4328');stock(3.2,1.475+r*.42,B+.16,1.85,.2,'bottle',13)}till(3.3,kz,FL+1.03);
    for(const[x,z]of[[1.25,-1.15],[3.55,-1.25]]){table(x,z,.40);for(const s of[-1,1]){chair(x+s*.62,z,-s*Math.PI/2);P.seats.push({x:x+s*.60,y:0,z,h:-s*Math.PI/2,eat:s>0?'drink':'eat'})}cyl(x-.13,FL+.74,z+.1,.035,.028,.14,'#d9a23a',.1,8);cyl(x+.15,FL+.74,z-.08,.13,.10,.02,'#f1eee6',.4,14);ball(x+.15,FL+.78,z-.08,.07,.03,.06,'#c98a45',.7)}
    tv(3.95,2.3,B+.12);for(const[x,z]of[[1.25,-1.15],[3.55,-1.25],[2.4,B+1.2]])pend(x,z,'#22201e',2.2);P.till={x:3.2,z:B+.62,h:0};P.order={x:2.9,z:kz+.72,h:Math.PI};
    P.staff.push([{x:1.7,z:B+.62,h:0,j:'serve'},{x:3.2,z:B+.62,h:0,j:'till'},{x:3.0,z:B+.62,h:Math.PI,j:'reach'},{x:2.4,z:B+.62,h:0,j:'wipe'}]);P.staff.push([{x:2.35,z:-2.25,h:Math.PI,j:'talk',tray:1},{x:1.75,z:-1.75,h:-.65,j:'serve',tray:1},{x:2.35,z:-2.25,h:Math.PI,j:'talk',tray:1},{x:2.95,z:-1.85,h:.65,j:'serve',tray:1}])}
  else if(S.kind=='spa'){const c=x=>{box(x,FL,-1.75,.62,.42,.62,'#efe8dc',.8);box(x,FL+.42,-2.04,.62,.52,.12,'#efe8dc',.8);for(const s of[-1,1])box(x+s*.33,FL,-1.75,.08,.60,.62,'#e2d8c6',.8)};for(const x of[1.1,3.6]){c(x);P.seats.push({x,y:.0,z:-1.75,h:0,eat:'rest'})}box(3.05,FL,-1.5,.36,.62,.36,'#b58d5e');for(let i=0;i<5;i++)cyl(2.94+i*.055,FL+.62,-1.5,.018,.02,.09,['#c93a5a','#f0a0b0','#7a3a6a','#e9d9c8','#4a8aa0'][i],.15,8);box(3.3,FL,B+.75,1.6,.95,.5,'#d9c4a2',.5);box(3.3,FL+.95,B+.75,1.68,.04,.58,'#f3efe6',.3);till(3.7,B+.75,FL+.99);plant(.45,-.55,1.0);plant(4.3,-.5,.8);plant(2.35,B+.4,1.1);for(const x of[.95,2.35,3.75])for(const z of[-.9,-2.7])spotL(x,z);
    P.till={x:3.6,z:B+.32,h:0};P.order={x:3.1,z:B+1.5,h:Math.PI};P.staff.push([{x:1.1,z:-2.38,h:0,j:'rub'}]);P.staff.push([{x:3.6,z:-1.02,h:Math.PI,j:'nails'}])}
  /* tools for the rooms in 3a_shops2: a picture on a wall, a flat shiny pane, a screen, a lit menu board, a neon tube */
  const face=(x,y,z,w,h,c,r,N=[0,0,1])=>M.quad([[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z]],N,C(c),[[0,0,r],[0,0,r],[0,0,r],[0,0,r]]),
    poster=(x,y,z,w,h,a,c,c2)=>{const m=M.p.length;box(0,y,0,w+.05,h+.05,.03,'#1d1b1a',.5);face(0,y+.025,.017,w,h,c,.6);face(0,y+.025+h*.42,.019,w*.62,h*.40,c2,.6);face(0,y+.025+h*.22,.019,w*.74,h*.07,c2,.6);face(0,y+.025+h*.10,.019,w*.5,h*.05,c2,.6);spin(m,a,x,z)},
    scr=(x,y,z,w,h)=>M.quad([[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z]],[0,0,1],W2,[[0,0,22.5],[1,0,22.5],[1,1,22.5],[0,1,22.5]]),
    menu=(x,y,z,w,h,c)=>{box(x,y,z,w,h,.04,'#17181a',.4);face(x,y+.03,z+.022,w-.06,h-.06,c,.5);face(x,y+h-.15,z+.024,w*.5,.05,'#ffffff',.5);const n=Math.floor((h-.24)/.075);for(let i=0;i<n;i++){const q=R0(x*7+i*3+y);face(x-w*.10-(1-q)*w*.08,y+.06+i*.075,z+.024,w*(.36+.18*q),.022,'#efe9d9',.6);face(x+w*.36,y+.06+i*.075,z+.024,w*.10,.022,'#ffd98a',.6)}},
    neonBar=(x,y,z,w,c)=>glow(new T.BoxGeometry(w,.03,.03).translate(x,y,z),c);
  const kit={S,M,G,P,B,D,H,W2,R0,x0,x1,w,CH,top,lampAt,box,cyl,ball,glow,stock,shelf,rail,seat,chair,table,till,pend,spotL,plant,tv,tiles,spin,face,poster,pane2:face,scr,menu,neonBar};
  kit.fz=z=>bx?(z+BOFF)/BZ:z;S.fit?.(kit);shopTrim(kit);
  /* everything behind the counter is built as if it stood at the front, then moved back to make room for customers */
  if(bx){const f=z=>z*BZ-BOFF;for(let i=m0+2;i<M.p.length;i+=3)M.p[i]=f(M.p[i]);for(let i=g0+2;i<G.p.length;i+=3)G.p[i]=f(G.p[i]);for(let i=l0;i<lampAt.length;i++)lampAt[i][2]=f(lampAt[i][2]);for(const r of P.staff)for(const s of r)s.z=f(s.z);P.till.z=f(P.till.z);P.order.z=f(P.order.z)}
  /* bake the lamp light, and darker corners, into the colours */
  const lc=C(S.lamp),dark=/^(bar|pub|noodle|tattoo|arcade)$/.test(S.n),amb=dark?.17:.27,pw=dark?1.15:.72;for(let i=0;i<M.p.length;i+=3){if(M.a[i+2]>=20)continue;const x=M.p[i],y=M.p[i+1],z=M.p[i+2],n=[M.n[i],M.n[i+1],M.n[i+2]];let l=0;for(const[a,b,c,p]of lampAt){const X=a-x,Y=b-y,Z=c-z,d2=X*X+Y*Y+Z*Z+.05,d=Math.sqrt(d2);l+=p*Math.max(.12,(X*n[0]+Y*n[1]+Z*n[2])/d)/(.55+d2)}
    const ed=Math.min(x-L,Q-x,z-RB,y-FL+.1),ao=.48+.52*Math.pow(clamp(ed/.8,0,1),.7),sky=z>-1?.35*(1+z)*(1-amb):0;for(let k=0;k<3;k++){const q=[lc.r,lc.g,lc.b][k];M.c[i+k]*=((amb+l*pw)*ao*q+(z>-.03?.35:0)+sky)}}
  const g=M.geo(),gg=G.p.length?G.geo():null;g.computeBoundingSphere();return{g,gg}}

/* which walls can have rooms: the room must fit inside its own building and not run into the room next to it */
const inPoly=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if(a[1]>z!=b[1]>z&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
function shopFits(p,U,L,DS=[1,.86,.74],within=(x,z)=>inPoly(p,x,z)){for(const D of DS){const d=SHOPS[U.t].D*D,q=(u,v)=>[U.x+U.ux*(u-.5)*U.w-U.nx*v,U.z+U.uz*(u-.5)*U.w-U.nz*v];let ok=true;for(const u of[.03,.27,.5,.73,.97])for(const v of[.12,d*.35,d*.7,d+.1])if(ok){const k=q(u,v);ok=within(k[0],k[1])}if(!ok)continue;
    const me=[q(.02,.1),q(.98,.1),q(.98,d),q(.02,d)];for(const o of L)if(Math.abs(o.x-U.x)+Math.abs(o.z-U.z)<16&&meet(me,o.box)){ok=false;break}if(ok){U.D=D;U.box=me;return true}}return false}
function meet(A,B){for(const P of[A,B])for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4],nx=b[1]-a[1],nz=a[0]-b[0],f=Q=>{let l=1e9,h=-1e9;for(const p of Q){const v=p[0]*nx+p[1]*nz;l=Math.min(l,v);h=Math.max(h,v)}return[l,h]},[a0,a1]=f(A),[b0,b1]=f(B);if(a1<=b0+.02||b1<=a0+.02)return false}return true}
/* called for every shop wall while the city is built */
function shopWall(M,wall,p,a,d,l,N,n,o,hs,k,top,L){const ux=(d[0]-a[0])/l,uz=(d[1]-a[1])/l,w=l/n;for(let i=0;i<n;i++){const A=[a[0]+ux*w*i,a[1]+uz*w*i],Z=[a[0]+ux*w*(i+1),a[1]+uz*w*(i+1)],U={id:-1,t:undefined,x:(A[0]+Z[0])/2,z:(A[1]+Z[1])/2,ux,uz,nx:N[0],nz:N[2],w,sx:w/SW,sy:top/SH,D:1,h:Math.atan2(N[0],N[2])};
    L.push({U,M,o:M.p.length/3,p,ok:w>3.1&&w<7.2&&top>4.15});wall(M,A,Z,0,top,N,WHITE,[[0,0,3+hs],[0,0,3+hs],[0,0,3+hs],[0,0,3+hs]])}}   // which shop it is comes later, from nameShops
const shopAtW=(U,x,z)=>{const a=(x-SW/2)*U.sx,b=z*(z<0?U.D:1);return[U.x+U.ux*a+U.nx*b,U.z+U.uz*a+U.nz*b]};
/* rooms close to the camera are drawn from one ready-made room per kind of shop */
let shopG=null;
function shopMeshes(group,L){shopG||=SHOPS.map((_,t)=>shopRoom(t));if(!PHONE)bakeFronts();const g0=new T.InstancedBufferAttribute(new Float32Array([0,SHOPR[3]]),2,false,1e6),CAPN=14,mk=(geo,mat,ro)=>{const g=new T.BufferGeometry();for(const q in geo.attributes)g.setAttribute(q,geo.attributes[q]);g.setIndex(geo.index);g.setAttribute('rng',g0);const o=new T.InstancedMesh(g,mat,CAPN);o.count=0;o.frustumCulled=false;o.castShadow=false;o.receiveShadow=true;o.renderOrder=ro;group.add(o);return o};
  const grid=new Map();for(const U of L){const q=shopAtW(U,SW/2,1.2);U.wx=q[0];U.wz=q[1];put(grid,hash(U.wx,U.wz),U);const P=PLAN[U.t];if(P.door!==null)U.dr=shopAtW(U,P.door,.9)}
  for(const U of L.all){U.wg=U.wM?.g;U.wM=null}
  return{L,grid,signs:shopSigns(group,L.all),rooms:shopG.map(q=>mk(q.g,MAT.shop,0)),glass:shopG.map(q=>q.gg&&mk(q.gg,MAT.shopGlass,5)),near:[],n:0}}
/* food shops: how far the counter stands back, and how much the space behind it is squeezed */
const sM=new T.Matrix4,sX=new T.Vector3,sY=new T.Vector3,sZ=new T.Vector3;
function drawShops(S){if(!S)return;const X=cam.position.x,Z=cam.position.z,ch=cam.rotation.y,fx=-Math.sin(ch),fz=-Math.cos(ch),n=S.rooms.map(()=>0),near=S.near;near.length=0;
  for(const U of S.L){if(U.shut)continue;const dx=U.x-X,dz=U.z-Z,d=Math.hypot(dx,dz);if(d>SHOPR[3]||cam.position.y>60)continue;U.d=d;near.push(U)}near.sort((a,b)=>a.d-b.d);S.n=0;
  for(const U of near){const dx=U.x-X,dz=U.z-Z;U.seen=(dx*fx+dz*fz>-6||U.d<8)&&dx*U.nx+dz*U.nz<.5||U==S.inn;if(!U.seen)continue;const k=n[U.t];if(k>=S.rooms[U.t].instanceMatrix.count)continue;n[U.t]++;S.n++;
    sM.makeBasis(sX.set(U.ux*U.sx,0,U.uz*U.sx),sY.set(0,U.sy,0),sZ.set(U.nx*U.D,0,U.nz*U.D));const q=shopAtW(U,0,0);sM.setPosition(q[0],0,q[1]);S.rooms[U.t].setMatrixAt(k,sM);S.glass[U.t]?.setMatrixAt(k,sM)}
  for(let t=0;t<SHOPS.length;t++)for(const o of[S.rooms[t],S.glass[t]])if(o){o.count=n[t];if(n[t])o.instanceMatrix.needsUpdate=true}}
