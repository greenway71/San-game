/* Looks for faults the other tests do not: wanders on foot and by car, counts overlaps and takes pictures along the way.  node hunt.mjs [suburb] [pictures] */
import {createServer} from 'http';import {readFileSync,existsSync,mkdirSync} from 'fs';import {fileURLToPath} from 'url';import {chromium} from 'playwright-core';
const ROOT=fileURLToPath(new URL('..',import.meta.url)),id=process.argv[2]||'surfers',shots=+(process.argv[3]??12);mkdirSync(ROOT+'tests/pictures',{recursive:true});
const web=createServer((q,r)=>{const f=ROOT+'play'+(q.url=='/'?'/index.html':q.url);if(!existsSync(f))return r.writeHead(404).end();r.writeHead(200,{'content-type':f.endsWith('json')?'application/json':'text/html; charset=utf-8'}).end(readFileSync(f))}).listen(0,'127.0.0.1');await new Promise(k=>web.on('listening',k));
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--ignore-gpu-blocklist','--use-angle=d3d11','--mute-audio']}),p=await b.newPage({viewport:{width:960,height:540}});let bad=0;p.on('pageerror',e=>bad++<4&&console.log('PAGE ERROR',e.stack.slice(0,500)));
await p.addInitScript(()=>{try{localStorage.setItem('ride-straight','1')}catch{}});await p.goto('http://127.0.0.1:'+web.address().port+'/');const ready=()=>p.waitForFunction(()=>window.game?.world&&!document.querySelector('#go').disabled,null,{timeout:90000});await ready();
if(id!='surfers'){await p.click(`#places button[data-id=${id}]`);await p.waitForTimeout(300);await ready()}
await p.evaluate(()=>{game.pause(true);game.setLight('day');game.weather(false)});await p.click('#go');await p.evaluate(()=>{for(let i=0;i<8;i++)game.frame(1);game.settle(8);const s=document.createElement('style');s.textContent='body>*:not(canvas){display:none!important}';document.head.append(s)});
/* what stands still: who overlaps whom */
console.log(id,'still',await p.evaluate(()=>{const g=game,W=g.world,K=g.KINDS,L=g.life.lot,o={},add=(k,x,z)=>{(o[k]??=[0,[]])[0]++;if(o[k][1].length<4)o[k][1].push([Math.round(x),Math.round(z)])};
  const ends=c=>{const k=K[c.kind];return[-1,0,1].map(q=>[c.x+Math.sin(c.h)*(k.L/2-k.W/2)*q,c.z+Math.cos(c.h)*(k.L/2-k.W/2)*q,k.W*.45])};
  const posts=[];for(const l of W.solid.values())for(const s of l)if(s[2])posts.push(s);
  const G=new Map,key=(x,z)=>Math.floor(x/8)+','+Math.floor(z/8);L.forEach((c,i)=>{const k=key(c.x,c.z);(G.get(k)||G.set(k,[]).get(k)).push(i)});
  L.forEach((c,i)=>{for(const[x,z]of ends(c))if(W.inside(x,z)){add('parked car in a building',c.x,c.z);break}
    for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const j of G.get((Math.floor(c.x/8)+a)+','+(Math.floor(c.z/8)+b))||[]){if(j<=i)continue;if(ends(c).some(q=>ends(L[j]).some(r=>Math.hypot(q[0]-r[0],q[1]-r[1])<q[2]+r[2]-.1)))add('parked cars in each other',c.x,c.z)}});
  for(const s of posts){const n=W.near(s[0],s[1],r=>r.k>=2);if(W.inside(s[0],s[1]))add('thing in a building '+(s[4]?.kind||'r'+s[2]),s[0],s[1]);if(n&&n.edge<-.4)add('thing on the road '+(s[4]?.kind||'r'+s[2]),s[0],s[1])}
  for(const f of g.life.folk)if(!f.hide&&W.inside(f.x,f.z))add('person in a building '+f.kind+f.act,f.x,f.z);
  o.cars=L.length;o.posts=posts.length;return JSON.stringify(o)}));
const spots=await p.evaluate(n=>{const g=game,W=g.world;let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;const R=W.roads.filter(r=>r.k>=1&&r.L>30);const o=[];for(let i=0;i<n*4&&o.length<n;i++){const q=R[r()*R.length|0],a=W.at(q,r()*q.L);if(Math.abs(a.x)<W.hx-120&&Math.abs(a.z)<W.hz-120)o.push([a.x,a.z,a.h+(r()<.5?0:Math.PI),q.half])}return o},Math.max(shots,24));
/* on foot and by car from many places, with the stick held in changing directions */
const T0=Date.now(),sum={};let done=0;
for(let i=0;i<spots.length&&Date.now()-T0<38000;i++){const s=spots[i],car=i%2;done++;
  const r=await p.evaluate(([s,car,i])=>{const g=game,W=g.world,S=g.street,o={},add=(k,x,z)=>{(o[k]??=[0,[]])[0]++;if(o[k][1].length<2)o[k][1].push([Math.round(x),Math.round(z)])};S.stars=0;S.calm=1e9;S.i=i%3;const m=g.me();if(m.car){m.car.driver=null;m.car=null}m.hide=false;m.down=0;m.act='stand';m.hp=100;
    const cx=Math.cos(s[2]),sx=Math.sin(s[2]);m.x=s[0]-cx*(s[3]+1.8);m.z=s[1]+sx*(s[3]+1.8);if(W.inside(m.x,m.z)){m.x=s[0];m.z=s[1]}m.h=s[2];S.yaw=s[2];g.life.first=true;
    if(car){const v=m.ride;Object.assign(v,{x:s[0]-cx*1.5,z:s[1]+sx*1.5,h:s[2],vx:0,vz:0,hp:100,gone:false,y:0});if(!g.life.extraCars.includes(v))g.life.extraCars.push(v);m.x=v.x+1.4;m.z=v.z;g.getIn(v)}
    let px=m.x,pz=m.z,pv=0,cy=null;const cam=g.cam;
    for(let k=0;k<150;k++){g.keys.KeyW=1;g.keys.KeyA=k%60>35&&k%60<50?1:0;g.keys.KeyD=k%90>70?1:0;g.keys.ShiftLeft=k%100>50?1:0;m.hp=100;if(m.car)m.car.hp=100;const v0=m.car;g.step(1/30);if(k%2==0)g.frame(1e-4);const a=m.car||m,d=Math.hypot(a.x-px,a.z-pz);
      if(d>2.2)add('player jumps '+(m.car?'car':'foot'),a.x,a.z);px=a.x;pz=a.z;if(W.inside(a.x,a.z)&&!(W.near(a.x,a.z,r=>r.k>0)?.edge<0))add('player in a building',a.x,a.z);if(Math.abs((a.y??0))>3)add('player height',a.x,a.z);
      if(k%2==0){const c=cam.position,h=W.hitB(c.x,c.z);if(h>c.y&&!(W.near(c.x,c.z,r=>r.k>0)?.edge<0))add('camera in a building',c.x,c.z);if(c.y<.25)add('camera underground',c.x,c.z);
        for(const u of g.life.extraCars.concat(g.life.lot,g.life.cars.filter(c=>c.r))){if(u==m.car||u.gone||Math.abs(u.x-c.x)>4||Math.abs(u.z-c.z)>4)continue;const K=g.KINDS[u.kind],F=(c.x-u.x)*Math.sin(u.h)+(c.z-u.z)*Math.cos(u.h),Q=(c.x-u.x)*Math.cos(u.h)-(c.z-u.z)*Math.sin(u.h);if(Math.abs(F)<K.L/2&&Math.abs(Q)<K.W/2&&c.y<1.5+(K.moto?-.5:0))add('camera in a car',c.x,c.z)}
        for(const f of g.life.folk)if(!f.hide&&f.act!='lie'&&Math.hypot(f.x-c.x,f.z-c.z)<.32&&c.y<1.9)add('camera in a person',c.x,c.z);
        const cell=W.solid;for(const l of cell.values())if(l.length&&Math.abs(l[0][0]-c.x)<30&&Math.abs(l[0][1]-c.z)<30)for(const q of l)if(q[2]&&!q[4]?.gone&&Math.hypot(q[0]-c.x,q[1]-c.z)<q[2]*.8&&c.y<3)add('camera in a post or trunk',c.x,c.z)}
      if(k%10==0){const C=g.life.cars.filter(c=>c.r&&Math.hypot(c.x-a.x,c.z-a.z)<150),E=[...C,...g.life.extraCars.filter(c=>!c.gone)],pts=c=>{const K=g.KINDS[c.kind];return[-1,0,1].map(q=>[c.x+Math.sin(c.h)*(K.L/2-K.W/2)*q,c.z+Math.cos(c.h)*(K.L/2-K.W/2)*q,K.W*.45])};for(let q=0;q<E.length;q++)for(let r=q+1;r<E.length;r++)if(Math.hypot(E[q].x-E[r].x,E[q].z-E[r].z)<6&&pts(E[q]).some(A=>pts(E[r]).some(B=>Math.hypot(A[0]-B[0],A[1]-B[1])<A[2]+B[2]-.15)))add('moving cars in each other',E[q].x,E[q].z);
        for(const c of C)for(const u of g.life.lot)if(Math.hypot(c.x-u.x,c.z-u.z)<6&&pts(c).some(A=>pts(u).some(B=>Math.hypot(A[0]-B[0],A[1]-B[1])<A[2]+B[2]-.1)))add('traffic through a parked car',c.x,c.z);
        for(const f of g.life.folk)if(!f.hide&&Math.hypot(f.x-a.x,f.z-a.z)<90){if(W.inside(f.x,f.z))add('person in a building',f.x,f.z);const n=W.near(f.x,f.z,r=>r.k>=2);}}}
    for(const k in g.keys)g.keys[k]=0;for(let k=0;k<4;k++)g.frame(.016);return o},[s,car,i]);
  for(const k in r){(sum[k]??=[0,0,[]])[0]+=r[k][0];sum[k][1]++;if(sum[k][2].length<4)sum[k][2].push(...r[k][1])}
  if(i<shots)await p.screenshot({path:`${ROOT}tests/pictures/X_${id}_${i}.jpg`,type:'jpeg',quality:80})}
console.log(id,'places tried',done);for(const k in sum)console.log('  ',k,'| looks',sum[k][0],'| places',sum[k][1],JSON.stringify(sum[k][2]));console.log('faults',bad);await b.close();web.close();
