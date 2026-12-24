/* Starts the game the way a visitor gets it: from a web address, with the map service unreachable. */
import {fileURLToPath} from 'url';import http from 'http';import fs from 'fs';import {chromium} from 'playwright-core';
const ROOT=fileURLToPath(new URL('..',import.meta.url));
const srv=http.createServer((q,s)=>{const f=q.url=='/'?'index.html':'404.html';s.writeHead(q.url=='/'?200:404,{'content-type':'text/html'});s.end(fs.readFileSync(ROOT+'play/'+f))}).listen(0);
const at='http://localhost:'+srv.address().port+'/';
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:900,height:540}});p.on('pageerror',e=>console.log('PAGE ERROR',e.message));
await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith(at)||/^(data|blob):/.test(u))return r.continue();const m=u.match(/three@[\d.]+\/(.*)/);return m?r.fulfill({path:ROOT+'tests/node_modules/three/'+m[1],contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}}):r.abort()});
await p.addInitScript(()=>{try{localStorage.setItem('ride-straight','1')}catch{}});await p.goto(at);await p.waitForFunction(()=>window.game?.world,null,{timeout:120000});await p.evaluate(()=>game.pause(true));await p.click('#go');await p.evaluate(()=>game.cycle());
console.log('served from a web address, mode:',await p.evaluate(()=>{game.frame(.01);for(let i=0;i<8;i++)game.frame(1);return game.mode}));await b.close();srv.close();
