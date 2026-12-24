import {fileURLToPath,pathToFileURL} from 'url';import {mkdirSync} from 'fs';
const ROOT=fileURLToPath(new URL('..',import.meta.url)),PAGE=pathToFileURL(ROOT+'play/index.html').href;mkdirSync(ROOT+'tests/pictures',{recursive:true});
import {chromium} from 'playwright-core';
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:390,height:760},hasTouch:true,isMobile:true});p.on('console',m=>/error/.test(m.type())&&!/ERR_FAILED/.test(m.text())&&console.log(m.text().slice(0,300)));p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.route('**/*',r=>{const u=r.request().url();if(/^(file|data|blob):/.test(u))return r.continue();const m=u.match(/three@[\d.]+\/(.*)/);if(m)return r.fulfill({path:ROOT+'tests/node_modules/three/'+m[1],contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}});return r.abort()});
await p.addInitScript(()=>{try{localStorage.setItem('ride-straight','1')}catch{}});await p.goto(PAGE);await p.waitForFunction(()=>window.game?.world,null,{timeout:120000});await p.evaluate(()=>game.pause(true));await p.click('#go');await p.evaluate(()=>game.cycle());await p.evaluate(()=>{game.frame(.01);for(let i=0;i<8;i++)game.frame(1);game.frame(.01)});await p.screenshot({path:ROOT+'tests/pictures/L_phone.png',timeout:120000});
/* restart on the same place: does a rebuild work? */
console.log('mode',await p.evaluate(()=>game.mode));await b.close();
