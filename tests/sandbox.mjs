/* same limits as the chat preview: sandboxed frame, no network requests allowed except the 3D library script */
import {fileURLToPath,pathToFileURL} from 'url';import {mkdirSync} from 'fs';
const ROOT=fileURLToPath(new URL('..',import.meta.url)),PAGE=pathToFileURL(ROOT+'play/index.html').href;mkdirSync(ROOT+'tests/pictures',{recursive:true});
import {chromium} from 'playwright-core';import fs from 'fs';
const file=process.argv[2]||ROOT+'play/index.html',html=fs.readFileSync(file,'utf8');
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1100,height:700}});p.on('console',m=>/error/.test(m.type())&&console.log('  console:',m.text().slice(0,220)));p.on('pageerror',e=>console.log('  PAGEERR',e.message));
await p.route('**/*',r=>{const u=r.request().url();if(/^(data|blob):/.test(u))return r.continue();const m=u.match(/three@[\d.]+\/(.*)/);if(m)return r.fulfill({path:ROOT+'tests/node_modules/three/'+m[1],contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}});
 if(u=='https://host.test/')return r.fulfill({contentType:'text/html',body:'<body style="margin:0"><iframe sandbox="allow-scripts" src="https://frame.test/" style="border:0;width:100vw;height:100vh"></iframe>'});
 if(u=='https://frame.test/')return r.fulfill({contentType:'text/html',headers:{'content-security-policy':"default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob: data: https://cdn.jsdelivr.net https://cdnjs.cloudflare.com; style-src 'unsafe-inline' https:; img-src data: blob:; font-src data: https:; connect-src 'none'"},body:html});return r.abort()});
await p.addInitScript(()=>{try{localStorage.setItem('ride-straight','1')}catch{}});await p.goto('https://host.test/');const f=p.frames().find(f=>/frame/.test(f.url()));
await f.waitForFunction(()=>window.game?.world||/Could not/.test(document.querySelector('#go')?.textContent),null,{timeout:150000});
console.log('button:',await f.textContent('#go'),'| note:',(await f.textContent('#src')).slice(0,120));
if(await f.evaluate(()=>!!window.game?.world)){await f.evaluate(()=>game.pause(true));await f.click('#go');await f.evaluate(()=>game.cycle());console.log('mode:',await f.evaluate(()=>{game.frame(.01);for(let i=0;i<8;i++)game.frame(1);const r=game.world.roads.filter(r=>r.mall).sort((a,b)=>b.L-a.L)[0],q=game.world.at(r,r.L*.3);game.bike.x=q.x;game.bike.z=q.z;game.bike.h=q.h;game.life.first=true;for(let i=0;i<30;i++)game.live(.05,q.x,q.z);game.frame(.02);return game.mode}));await p.screenshot({path:ROOT+'tests/pictures/L_sandbox.png',timeout:120000})}
await b.close();
