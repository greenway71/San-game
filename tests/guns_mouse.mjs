/* Guns with a real mouse and keyboard: Tab, wheel, right button to aim, left button to shoot, R, and the shop with keys only. */
import {createServer} from 'http';import {readFileSync,existsSync,mkdirSync} from 'fs';import {fileURLToPath} from 'url';import {chromium} from 'playwright-core';
const ROOT=fileURLToPath(new URL('..',import.meta.url));mkdirSync(ROOT+'tests/pictures',{recursive:true});
const web=createServer((q,r)=>{const f=ROOT+'play'+(q.url=='/'?'/index.html':q.url);if(!existsSync(f))return r.writeHead(404).end();r.writeHead(200,{'content-type':f.endsWith('json')?'application/json':'text/html; charset=utf-8'}).end(readFileSync(f))}).listen(0,'127.0.0.1');await new Promise(k=>web.on('listening',k));
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--ignore-gpu-blocklist','--use-angle=d3d11']}),p=await b.newPage({viewport:{width:1280,height:720}});
let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'pass':'FAIL',n,typeof x=='string'?x:JSON.stringify(x))};p.on('pageerror',e=>{bad++;console.log('PAGE ERROR',e.stack.slice(0,500))});
await p.addInitScript(()=>{try{localStorage.setItem('ride-straight','1')}catch{}});await p.goto('http://127.0.0.1:'+web.address().port+'/');await p.waitForFunction(()=>window.game?.world&&!document.querySelector('#go').disabled,null,{timeout:90000});await p.click('#go');await p.waitForFunction(()=>game.mode=='ride',null,{timeout:30000});await p.evaluate(()=>{game.story.goal=null});
const st=()=>p.evaluate(()=>{const m=game.me(),G=game.GUN;return{sel:m.sel,mag:G.mag[1],res:G.res[1],ads:G.ads,z:+G.z.toFixed(2),aim:+(m.aimK||0).toFixed(2),lock:!!document.pointerLockElement,menu:game.menu.on,noLock:G.noLock}}),w=ms=>p.waitForTimeout(ms);
await p.mouse.move(640,360);await p.mouse.down();await p.mouse.up();await w(500);let a=await st();ok('first click takes the mouse, no shot',(a.lock||a.noLock)&&a.mag==12,a);
await p.keyboard.press('Tab');await w(400);a=await st();ok('Tab takes out the pistol',a.sel==1,a);
await p.mouse.down();await w(60);await p.mouse.up();await w(500);a=await st();ok('one click, one shot',a.mag==11,a);
await p.mouse.down({button:'right'});await w(600);a=await st();ok('right button aims',a.ads&&a.z>.9&&a.aim>.9,a);
await p.keyboard.down('KeyW');await p.keyboard.down('KeyA');await w(500);await p.screenshot({path:ROOT+'tests/pictures/K_strafe.png'});await p.keyboard.up('KeyW');await p.keyboard.up('KeyA');
for(let i=0;i<3;i++){await p.mouse.down();await w(50);await p.mouse.up();await w(300)}a=await st();ok('three more shots while aiming',a.mag==8,a);await p.mouse.up({button:'right'});await w(500);a=await st();ok('letting go lowers it',!a.ads&&a.z<.1,a);
await p.keyboard.press('KeyR');await w(1700);a=await st();ok('R reloads',a.mag==12&&a.res==32,a);
await p.mouse.wheel(0,120);await w(400);a=await st();ok('wheel puts it away',a.sel==0,a);
/* the shop, keys only */
await p.evaluate(()=>{const g=game,m=g.me(),o=g.world.deals[0];g.street.stars=0;for(const c of g.street.cops)c.gone=c.dead=true;g.street.cops=[];g.street.cash=9999;m.x=o.x;m.z=o.z});await w(700);await p.keyboard.press('KeyG');await w(500);a=await p.evaluate(()=>[!!game.DEAL.on,document.activeElement?.dataset?.buy,game.menu.on]);ok('G opens the shop',a[0]&&a[1]=='ammo1'&&!a[2],a);
await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await w(200);a=await p.evaluate(()=>[game.GUN.own,game.street.cash]);ok('Enter buys the second one',a[0].includes(2)&&a[1]==7599,a);await p.keyboard.press('Escape');await w(400);a=await p.evaluate(()=>[!!game.DEAL.on,game.menu.on]);ok('Esc closes only the shop',!a[0]&&!a[1],a);
await p.keyboard.press('KeyP');await w(400);await p.evaluate(()=>game.showTab(1));a=await p.evaluate(()=>[game.menu.on,document.querySelector('#mBody').textContent.includes('Gun dealer')]);ok('the menu lists the dealers',a[0]&&a[1],a);await p.screenshot({path:ROOT+'tests/pictures/K_menu.png'});await p.click('[data-do=deal1]');await w(500);a=await p.evaluate(()=>[game.menu.on,!!game.street.pin,!!game.street.gps]);ok('and sets a route',!a[0]&&a[1],a);
/* shooting out of a car */
await p.evaluate(()=>{const g=game,m=g.me(),v=m.ride;m.x=v.x+Math.cos(v.h)*1.9;m.z=v.z-Math.sin(v.h)*1.9;m.sel=1;g.getIn()});await w(500);const m0=(await st()).mag;await p.mouse.move(700,360);await p.mouse.down();await w(60);await p.mouse.up();await w(400);a=await st();ok('shoots from a car',a.mag==m0-1,a);await p.screenshot({path:ROOT+'tests/pictures/K_carshot.png'});
/* everything is still there after a new start */
await p.evaluate(()=>game.saveGame());await p.reload();await p.waitForFunction(()=>window.game?.world&&!document.querySelector('#go').disabled,null,{timeout:90000});await p.click('#go');await p.waitForFunction(()=>game.mode=='ride',null,{timeout:30000});a=await p.evaluate(()=>[game.GUN.own,game.GUN.mag[1]]);ok('guns are saved',a[0].includes(2)&&a[1]==11,a);
console.log('faults',bad);await b.close();web.close();
