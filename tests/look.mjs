import {fileURLToPath,pathToFileURL} from 'url';import {mkdirSync} from 'fs';
const ROOT=fileURLToPath(new URL('..',import.meta.url)),PAGE=pathToFileURL(ROOT+'play/index.html').href;mkdirSync(ROOT+'tests/pictures',{recursive:true});
import {chromium} from 'playwright-core';
const live=process.argv[2]=='live',want=process.argv[3].split(',');
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:900,height:540}});p.on('console',m=>/error|warn/.test(m.type())&&!/ReadPixels|ERR_FAILED|GPU stall/.test(m.text())&&console.log(m.type(),m.text().slice(0,900)));p.on('pageerror',e=>console.log('PAGEERR',e.stack.slice(0,500)));
await p.route('**/*',r=>{const u=r.request().url();if(/^(file|data|blob):/.test(u))return r.continue();const m=u.match(/three@[\d.]+\/(.*)/);if(m)return r.fulfill({path:ROOT+'tests/node_modules/three/'+m[1],contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}});if(/interpreter/.test(u)&&live)return r.fulfill({path:ROOT+'tests/fixture.json',contentType:'application/json',headers:{'access-control-allow-origin':'*'}});return r.abort()});
await p.goto(PAGE);await p.waitForFunction(()=>window.game?.world,null,{timeout:120000});await p.evaluate(()=>{game.pause(true);game.quality=1});await p.click('#go');await p.evaluate(()=>game.cycle());
const ss=async(n,raw)=>{if(!raw)await p.evaluate(()=>game.settle?.(10));return p.screenshot({path:`${ROOT}tests/pictures/L_${n}.png`,timeout:120000})};
if(want.includes('land')){await p.evaluate(()=>{game.frame(.01);game.frame(2.6)});await ss('land')}
await p.evaluate(()=>{game.frame(.01);game.frame(6);game.frame(.01);game.frame(.01)});
const at=async(n,js,q)=>{if(!want.includes(n))return;await p.evaluate(`(()=>{const g=game,W=g.world,B=g.bike;${js};B.v=0;B.steer=0;B.lean=0;g.life.first=true;for(let i=0;i<40;i++)g.live(.05,B.x,B.z);${q||''};g.frame(.02);g.frame(.3)})()`);await ss(n)};
const PC='const a=W.parked.filter(q=>q[2]>-1&&W.shoreAt(q[1])-q[0]>120)[40];B.x=a[0]-Math.cos(a[2])*3.4-Math.sin(a[2])*3;B.z=a[1]+Math.sin(a[2])*3.4-Math.cos(a[2])*3;B.h=a[2]+.7;';
await at('car',PC);await at('carNoAO',PC,'g.quality=0');if(want.includes('carNoAO'))await p.evaluate(()=>game.quality=1);await at('carNoSh',PC,'g.R.shadowMap.enabled=false;W.group.parent.traverse(o=>{if(o.isDirectionalLight)o.castShadow=false})');
await at('tram','const t=g.life.tram.cars[1].position;const n=W.near(t.x,t.z,r=>r.k>=2);B.x=n.x-7*Math.cos(n.h)+Math.sin(n.h)*-14;B.z=n.z+7*Math.sin(n.h)-Math.cos(n.h)*14;B.h=n.h+.35','const q=g.life.tram.cars[1].position,m=W.near(q.x,q.z,r=>r.k>=2);B.x=m.x-Math.sin(m.h)*14;B.z=m.z-Math.cos(m.h)*14;B.h=m.h+.3');
await at('sea','B.z=60;B.x=W.shoreAt(60)-8;B.h=Math.PI/2+.5');await at('sea2','B.z=-200;B.x=W.shoreAt(-200)-20;B.h=Math.PI*.98');
await at('river','let x=-W.hx+30;for(let i=0;i<4000;i++){const X=-W.hx+i*.5;if(W.wet(X,150)&&!W.wet(X+3,150)&&X>-500)x=X+9}B.x=x;B.z=150;B.h=-Math.PI/2-.3');
await at('edge','const r=W.roads.filter(r=>/esplanade/i.test(r.t.name||""))[0];B.z=-W.hz+24;const n=W.near(0,0)||{};let k=null;for(let x=-W.hx;x<W.hx;x+=10){const q=W.near(x,B.z,r=>r.k>=3);if(q)k=q}B.x=k.x;B.h=Math.PI');
await at('sign','const c=W.roads.filter(r=>/^cavill/i.test(r.t.name||"")).at(-1);const p=c.pts.at(-1);B.x=p[0]-38;B.z=p[1];B.h=Math.PI/2');
await at('q1','const f=W.finds.find(f=>f.name=="Q1");B.x=f.sx;B.z=f.sz;B.h=Math.atan2(f.x-f.sx,f.z-f.sz)+.4;B.y=0');
if(want.includes('map')){await p.click('#mini');await ss('map');await p.keyboard.press('Escape')}
;

/* people close-ups: a line-up seen from the bike, and one walker frame by frame */
const PPLS=async(n,act,cam,step)=>{if(!want.includes(n))return;await p.evaluate(`(()=>{const g=game,W=g.world,B=g.bike,L=g.life;B.z=-196;B.x=W.shoreAt(-196)-27;B.h=0;B.v=0;B.steer=B.lean=0;for(let i=0;i<4;i++)g.live(.05,B.x,B.z);document.querySelector('#bike').style.visibility='hidden';
  let k=0;for(const f of L.folk){if(k<${step?8:10}&&f.kind==0){${act};L.pm.data[f.i*65*4+63*4+3]=f.who;if(!window.__t){L.pm.data[f.i*65*4+63*4]=-1;L.pm.data[f.i*65*4+64*4]=-1}L.pm.dirty=true;f.set=true;f.hide=false;f.posed=false;k++}else{f.hide=true;f.again=1e9;f.x=f.z=1e6}}
  L.cars.forEach(c=>{});window.__r=g.life;})()`);
  for(let s=0;s<(step||1);s++){await p.evaluate(`(()=>{const g=game,L=g.life;for(const f of L.folk)if(!f.hide&&f.__v){f.go=f.__v;}${cam};g.demo(${step?.07:.01});})()`);await ss(n+(step?s:''),1)}};
await PPLS('ppl',"f.who=k;f.act='stand';f.phone=false;f.boardOn=false;f.idle=5+k%6;f.mix=0;f.go=0;f.__v=0;f.h=Math.PI+(k%2?.5:-.3);f.x=B.x-3.6+k*.8;f.z=B.z+4.2;f.y=0;f.look=0",'');
await PPLS('feet',"f.who=k;f.act='stand';f.phone=f.boardOn=false;f.idle=5+k%6;f.mix=0;f.go=0;f.__v=0;f.h=Math.PI+(k%2?.6:-.6);f.x=B.x-1.8+k*.4;f.z=B.z+2.1;f.y=.9;f.look=0",'');
await PPLS('pback',"f.who=k;f.act='stand';f.phone=k%3==0;f.boardOn=k==2;f.idle=5+k%6;f.mix=0;f.go=0;f.__v=0;f.h=(k%2?1.2:-.3);f.x=B.x-3.6+k*.8;f.z=B.z+4.2;f.y=0;f.look=0",'');
await PPLS('walk',"f.who=[0,1,3,4,5,6,7,8][k];f.act='stand';f.phone=f.boardOn=false;f.mix=1;f.clip=k==1||k==7?4:k%4;f.__v=f.clip==4?2.8:1.3;f.ph=k*.13;f.h=k%2?Math.PI/2:Math.PI-.5;f.x=B.x-3.6+k*1.05;f.z=B.z+5;f.y=0;f.look=0",'',6);
const V=(n,js,q)=>at(n,js,(q||'')+";document.querySelector('#bike').style.visibility='visible'");
await V('mall',"const r=W.roads.filter(r=>r.mall).sort((a,b)=>b.L-a.L)[0],p=W.at(r,r.L*.3);B.x=p.x;B.z=p.z;B.h=p.h");
await V('mall2',"const r=W.roads.filter(r=>r.mall).sort((a,b)=>b.L-a.L)[0],p=W.at(r,r.L*.75);B.x=p.x;B.z=p.z;B.h=p.h+.5");
await V('esp',"const r=W.roads.find(r=>/esplanade/i.test(r.t.name||'')&&r.k>1),p=W.at(r,r.L*.52);B.x=p.x+3;B.z=p.z;B.h=p.h+.25");
await V('esp2',"const r=W.roads.find(r=>/esplanade/i.test(r.t.name||'')&&r.k>1),p=W.at(r,r.L*.47);B.x=p.x;B.z=p.z;B.h=p.h+Math.PI-.55");
await V('blvd',"const r=W.roads.find(r=>/boulevard/i.test(r.t.name||'')),p=W.at(r,r.L*.55);B.x=p.x-3;B.z=p.z;B.h=p.h+Math.PI");
await V('back',"const r=W.roads.filter(r=>r.k==2&&r.L>90)[14],p=W.at(r,r.L*.3);B.x=p.x;B.z=p.z;B.h=p.h");
await V('up',"const r=W.roads.find(r=>/esplanade/i.test(r.t.name||'')&&r.k>1),p=W.at(r,r.L*.56);B.x=p.x+30;B.z=p.z;B.h=p.h+Math.PI-.9");
const hide=";document.querySelector('#bike').style.visibility='hidden'";
const NEAR=(k,d)=>`let f=null,bd=1e9;for(const q of g.life.folk){if(q.hide||!(${k}))continue;const e=Math.hypot(q.x-B.x,q.z-B.z);if(e<bd){bd=e;f=q}}if(f){B.x=f.x+Math.sin(f.h+.5)*${d};B.z=f.z+Math.cos(f.h+.5)*${d};B.h=f.h+.5+Math.PI}`;
const MALL="const r=W.roads.filter(r=>r.mall).sort((a,b)=>b.L-a.L)[0],p=W.at(r,r.L*.4);B.x=p.x;B.z=p.z;B.h=p.h",BEACH="B.z=-180;B.x=W.shoreAt(-180)-40;B.h=0";
await at('cafe',MALL,NEAR("q.act=='sit'",3)+hide);await at('talk',MALL,NEAR("q.pal",3.2)+hide);await at('lie',BEACH,NEAR("q.act=='lie'",3)+hide);await at('guard',BEACH,NEAR("q.guard",5)+hide);await at('walker',MALL,NEAR("q.kind==0&&q.go>.8",3)+hide);
await at('towers',"B.z=430;B.x=W.shoreAt(430)-30;B.h=0",hide+";B.h=-2.2;game.look=0");
for(const[n,nm,D]of[['q1','Q1',150],['soul','Soul',130],['novo','Novotel',90],['circle','Circle',130]])if(want.includes(n)){await p.evaluate(([nm,D])=>{const f=game.world.list.find(b=>(b.t.name||'').startsWith(nm));game.shot(f.cx+D,f.h*.55,f.cz+D*.6,f.cx,f.h*.55,f.cz)},[nm,D]);await ss(n,1)}
if(want.includes('perf'))console.log(await p.evaluate(()=>{const g=game,W=g.world,B=g.bike,o=[];let q=0;W.group.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh)q+=(m.geometry.index?.count||0)/3});o.push('static tris '+(q/1e6).toFixed(2)+'M');for(const[n,f]of[['mall',()=>{const r=W.roads.filter(r=>r.mall).sort((a,b)=>b.L-a.L)[0],p=W.at(r,r.L*.3);B.x=p.x;B.z=p.z;B.h=p.h}],['esp',()=>{const r=W.roads.find(r=>/esplanade/i.test(r.t.name||'')&&r.k>1),p=W.at(r,r.L*.5);B.x=p.x;B.z=p.z;B.h=p.h}]]){f();g.life.first=true;g.live(.05,B.x,B.z);const t=performance.now();for(let i=0;i<60;i++)g.live(.016,B.x,B.z);const ms=(performance.now()-t)/60;g.frame(.016);o.push(n+' tris '+(g.R.info.render.triangles/1e6).toFixed(2)+'M calls '+g.R.info.render.calls+' life '+ms.toFixed(2)+'ms')}return o.join('\n')}));
if(want.includes('backNS'))await p.evaluate(()=>game.world.group.parent.traverse(o=>{if(o.isDirectionalLight)o.shadow.normalBias=.0}));await V('backNS',"const r=W.roads.filter(r=>r.k==2&&r.L>90)[14],p=W.at(r,r.L*.3);B.x=p.x;B.z=p.z;B.h=p.h","g.R.shadowMap.enabled=false;W.group.parent.traverse(o=>{if(o.isDirectionalLight)o.castShadow=false})");
if(want.includes('strips'))console.log(await p.evaluate(()=>{const g=game,W=g.world,B=g.bike,o=[];W.group.traverse(m=>{if(!m.isInstancedMesh||!m.visible||!m.count)return;m.geometry.computeBoundingBox();const bb=m.geometry.boundingBox,M=m.instanceMatrix.array;for(let i=0;i<m.count;i++){const x=M[i*16+12]-B.x,y=M[i*16+13],z=M[i*16+14]-B.z;if(Math.hypot(x,z)<14)o.push([m.geometry.attributes.position.count,x.toFixed(1),y.toFixed(2),z.toFixed(1),bb.min.y.toFixed(2),bb.max.y.toFixed(2)].join(' '))}});return o.join('\n')}));
await b.close();
