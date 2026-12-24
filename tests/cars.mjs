/* Close-up pictures of every vehicle: node cars.mjs [kind number]. Saved in tests/pictures as V_*.png */
import {createServer} from 'http';import {readFileSync,existsSync,mkdirSync} from 'fs';import {fileURLToPath} from 'url';import {chromium} from 'playwright-core';
const ROOT=fileURLToPath(new URL('..',import.meta.url));mkdirSync(ROOT+'tests/pictures',{recursive:true});
const web=createServer((q,r)=>{const f=ROOT+'play'+(q.url=='/'?'/index.html':q.url);if(!existsSync(f))return r.writeHead(404).end();r.writeHead(200,{'content-type':f.endsWith('json')?'application/json':'text/html; charset=utf-8'}).end(readFileSync(f))}).listen(0,'127.0.0.1');await new Promise(k=>web.on('listening',k));
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--ignore-gpu-blocklist',...(process.platform=='win32'?['--use-angle=d3d11']:[])]}),p=await b.newPage({viewport:{width:1280,height:720}});
let n=0;p.on('console',m=>/error|warn/.test(m.type())&&!/404/.test(m.text())&&n++<4&&console.log(m.text().slice(0,1500)));p.on('pageerror',e=>console.log('PAGE ERROR',e.stack.slice(0,500)));
await p.addInitScript(()=>{try{localStorage.setItem('ride-straight','1')}catch{}});await p.goto('http://127.0.0.1:'+web.address().port+'/');await p.waitForFunction(()=>window.game?.world&&!document.querySelector('#go').disabled,null,{timeout:100000});
await p.evaluate(()=>{game.pause(true);document.querySelector('#intro').style.display='none'});
const one=process.argv[2],cols=['#b3231c','#e9ebea','#0f4c81','#5f676d','#16283f','#f2f3f3','#c2410c'];
const spot=await p.evaluate(cols=>{const g=game,W=g.world,x=W.shoreAt(0)-22,z=0;g.X=x;g.Z=z;g.life.cars.forEach(c=>{c.x=c.z=1e6;c.r=null});g.life.extraCars=g.KINDS.map((k,i)=>({kind:i,col:cols[i],x:x-(i%4)*0,z:z+(i-3)*3.1,h:Math.PI/2,y:0,lamps:.2,siren:1,hero:true,steer:.25}));return[x,z]},cols);
const shot=async(name,a)=>{await p.evaluate(a=>game.shot(...a),a);await p.screenshot({path:`${ROOT}tests/pictures/V_${name}.png`})};
const[x,z]=spot;
if(one===undefined){await shot('row',[x+9,3.2,z+9,x,.6,z]);await shot('rear',[x-9,3.0,z-9,x,.6,z])}
for(let i=0;i<7;i++)if(one===undefined||+one==i){await p.evaluate(([i])=>game.life.extraCars.forEach((c,k)=>c.gone=k!=i),[i]);const Z=z+(i-3)*3.1,m=i==6?.5:1;await shot(i+'f',[x+4.6*m,1.45*(m<1?.85:1),Z+3.1*m,x+.2,.65,Z]);await shot(i+'r',[x-4.6*m,1.7*(m<1?.8:1),Z+3.3*m,x-.2,.65,Z]);await shot(i+'s',[x,1.0,Z+5.6*m,x,.68,Z])}
await b.close();web.close();
