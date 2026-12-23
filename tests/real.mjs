/* Pictures from the real streets. option: surfers, broadbeach or burleigh */
import {fileURLToPath} from 'url';import {mkdirSync,existsSync,readFileSync} from 'fs';import {createServer} from 'http';import {chromium} from 'playwright-core';
const ROOT=fileURLToPath(new URL('..',import.meta.url)),id=process.argv[2]||'surfers';mkdirSync(ROOT+'tests/pictures',{recursive:true});
const web=createServer((q,r)=>{const f=ROOT+'play'+(q.url=='/'?'/index.html':q.url);if(q.url.includes('..')||!existsSync(f))return r.writeHead(404).end();r.writeHead(200,{'content-type':f.endsWith('json')?'application/json':'text/html; charset=utf-8'}).end(readFileSync(f))}).listen(0,'127.0.0.1');await new Promise(k=>web.on('listening',k));
const EXE=[process.env.CHROME,'/usr/bin/google-chrome','C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(f=>f&&existsSync(f));
const b=await chromium.launch({executablePath:EXE,args:['--ignore-gpu-blocklist','--use-angle='+(process.platform=='win32'?'d3d11':'default')]}),p=await b.newPage({viewport:{width:960,height:560}});
p.on('pageerror',e=>console.log('PAGE ERROR',e.message));p.on('response',r=>r.status()>399&&console.log(r.status(),r.url().replace(/^http:..[^/]+/,'')));
const ready=()=>p.waitForFunction(()=>window.game?.world&&!document.querySelector('#go').disabled,null,{timeout:200000});
await p.goto('http://127.0.0.1:'+web.address().port+'/');await ready();if(id!='surfers'){await p.click(`#places button[data-id=${id}]`);await p.waitForTimeout(300);await ready()}
await p.evaluate(()=>game.pause(true));await p.evaluate(()=>game.settle(10));await p.screenshot({path:ROOT+`tests/pictures/R_${id}_0.png`});await p.click('#go');await p.evaluate(()=>game.cycle());
console.log(id,await p.evaluate(()=>document.querySelector('#src').textContent),await p.evaluate(()=>{const g=game,W=g.world,B=g.bike;g.frame(.01);for(let i=0;i<8;i++)g.frame(1);const k={};for(const r of W.roads)if(r.t.name&&r.k>0)k[r.t.name]=(k[r.t.name]||0)+r.L;
  return JSON.stringify({start:[B.x|0,B.z|0,B.h],half:[W.hx|0,W.hz|0],finds:W.finds.map(f=>f.name||f.n),streets:Object.entries(k).sort((a,b)=>b[1]-a[1]).slice(0,12).map(a=>a[0])})}));
await p.evaluate(()=>game.settle(12));await p.screenshot({path:ROOT+`tests/pictures/R_${id}_1.png`});
const spots={surfers:[[/cavill/i,.5],[/esplanade/i,.5],[/surfers paradise b/i,.5],[/ferny/i,.4],[/orchid/i,.5]],broadbeach:[[/old burleigh/i,.5],[/surf parade/i,.5],[/victoria/i,.5],[/gold coast h/i,.5],[/charles/i,.5]],burleigh:[[/goodwin/i,.5],[/james/i,.5],[/connor/i,.5],[/gold coast h/i,.5],[/west burleigh|park ave/i,.5]]}[id];let n=2;
for(const[re,at]of spots){const nm=await p.evaluate(([s,at])=>{const g=game,W=g.world,B=g.bike,re=new RegExp(s,'i'),r=W.roads.filter(r=>re.test(r.t.name||'')&&r.k>0).sort((a,b)=>b.L-a.L)[0];if(!r)return null;const q=W.at(r,r.L*at);B.x=q.x;B.z=q.z;B.h=q.h;B.v=0;g.life.first=true;for(let i=0;i<40;i++)g.live(.05,B.x,B.z);g.settle(14);return r.t.name},[re.source,at]);console.log(n,nm);if(nm)await p.screenshot({path:ROOT+`tests/pictures/R_${id}_${n}.png`});n++}
await b.close();web.close();
