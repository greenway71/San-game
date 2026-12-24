/* Four minutes of street life in front of busy shops: do visitors get in, served and out again, does anybody get stuck or walk through a wall? node shop_life.mjs */
import {createServer} from 'http';import {readFileSync,existsSync,mkdirSync} from 'fs';import {fileURLToPath} from 'url';import {chromium} from 'playwright-core';
const ROOT=fileURLToPath(new URL('..',import.meta.url)),id='surfers',list=(process.argv[2]||[...Array(34).keys()].join(',')).split(',').map(Number),hour=+(process.argv[3]||10),wait=+(process.argv[4]||4),shots=+(process.argv[5]||1),side=+(process.argv[6]||0),near=+(process.argv[7]||5.6);mkdirSync(ROOT+'tests/pictures',{recursive:true});
const web=createServer((q,r)=>{const f=ROOT+'play'+(q.url=='/'?'/index.html':q.url);if(!existsSync(f))return r.writeHead(404).end();r.writeHead(200,{'content-type':f.endsWith('json')?'application/json':'text/html; charset=utf-8'}).end(readFileSync(f))}).listen(0,'127.0.0.1');await new Promise(k=>web.on('listening',k));
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--ignore-gpu-blocklist','--use-angle=d3d11','--mute-audio']}),p=await b.newPage({viewport:{width:1120,height:630}});let bad=0;p.on('console',m=>/error/.test(m.type())&&!/404/.test(m.text())&&bad++<5&&console.log(m.text().slice(0,1500)));p.on('pageerror',e=>{console.log('PAGE ERROR',e.stack.slice(0,600));if(!bad++)setTimeout(()=>process.exit(1),1500)});
await p.addInitScript(()=>{try{localStorage.setItem('ride-straight','1')}catch{}});await p.goto('http://127.0.0.1:'+web.address().port+'/');const ready=()=>p.waitForFunction(()=>window.game?.world&&!document.querySelector('#go').disabled,null,{timeout:80000});await ready();
await p.evaluate(()=>{game.pause(true);game.auto=false});await p.click('#go');await p.evaluate(()=>{for(let i=0;i<8;i++)game.frame(1)});


console.log(await p.evaluate(h=>{const g=game,W=g.world,L=W.shopL.L,c=Array(34).fill(0);g.cycle();g.day.DAY.next=9999;g.weather(false);g.day.DAY.h=h;g.day.skyAt(h,0,true);g.day.DAY.was=null;g.day.skyBake();for(const U of L)c[U.t]++;document.querySelector('#hud').style.visibility=document.querySelector('#bike').style.visibility='hidden';
  const tri=W.shopL.rooms.map(o=>o.geometry.index.count/3);return'rooms '+L.length+' kinds '+c.join(' ')+' triangles '+tri.join(' ')},hour));

console.log(await p.evaluate(()=>{const g=game,W=g.world,B=g.bike,L=W.shopL.L,S=g.life;const best=L.map(U=>[L.filter(o=>Math.hypot(o.x-U.x,o.z-U.z)<30).length,U]).sort((a,b)=>b[0]-a[0])[0];const U=best[1];B.x=U.x+U.nx*7;B.z=U.z+U.nz*7;B.h=U.h+Math.PI;B.v=0;S.first=true;g.frame(.02);
  let inn=0,out=0,served=0,longest=0,jump=0,bad=0,staff=0,guests=0,moves=0;const was=new Map,age=new Map;
  for(let n=0;n<240*20;n++){g.live(.05,B.x,B.z);if(n%4==0&&n<40)g.frame(0);for(const f of S.folk){const w=was.get(f);if(f.shop&&!w?.s){inn++;age.set(f,0)}if(f.shop){age.set(f,(age.get(f)||0)+.05);longest=Math.max(longest,age.get(f))}if(!f.shop&&w?.s){out++;if(f.item)served++}if(w&&(f.shop||w.s)){const d=Math.hypot(f.x-w.x,f.z-w.z);if(d<20)jump=Math.max(jump,d)}if(!Number.isFinite(f.x+f.z+f.y))bad++;was.set(f,{s:f.shop,x:f.x,z:f.z})}
    for(const f of S.staff.L)if(!f.hide){if(!Number.isFinite(f.x+f.z+f.y+f.h))bad++;const w=was.get(f);if(w&&w.k==f.key&&w.x!=f.x)moves++;was.set(f,{k:f.key,x:f.x,z:f.z})}}
  for(const f of S.staff.L)if(!f.hide)f.key%16<2?staff++:guests++;
  return JSON.stringify({shopsWithin30m:best[0],wentIn:inn,cameOut:out,leftWithSomething:served,longestVisitSeconds:+longest.toFixed(0),biggestStepMetres:+jump.toFixed(2),badNumbers:bad,staff,guests,staffSteps:moves})}));
console.log('faults',bad);await b.close();web.close();
