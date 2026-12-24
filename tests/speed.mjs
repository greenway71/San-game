/* Real speed on this computer's own graphics card. Opens a browser window, rides three streets and reports how even the frames are.
   options: page file or web address, name, quality (auto, 0, 1 or 2), "stand-in" to skip the real map */
import {fileURLToPath,pathToFileURL} from 'url';import {mkdirSync,writeFileSync,existsSync,readFileSync} from 'fs';import {createServer} from 'http';import {chromium} from 'playwright-core';
const ROOT=fileURLToPath(new URL('..',import.meta.url)),arg=process.argv[2],PLACE=process.env.PLACE,web=arg?null:createServer((q,r)=>{const f=ROOT+'play'+(q.url=='/'?'/index.html':q.url);if(q.url.includes('..')||!existsSync(f))return r.writeHead(404).end();r.writeHead(200,{'content-type':f.endsWith('json')?'application/json':'text/html; charset=utf-8'}).end(readFileSync(f))}).listen(0,'127.0.0.1'),PAGE=!arg?await new Promise(k=>web.on('listening',()=>k('http://127.0.0.1:'+web.address().port+'/'))):/^https?:/.test(arg)?arg:pathToFileURL(arg).href,tag=process.argv[3]||'now',Q=process.argv[4]||'auto',FAKE=process.argv[5]=='stand-in',SECS=+(process.env.SECS||6);
mkdirSync(ROOT+'tests/pictures',{recursive:true});
const EXE=[process.env.CHROME,'/usr/bin/google-chrome','C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(f=>f&&existsSync(f));
const b=await chromium.launch({executablePath:EXE,headless:false,args:['--start-maximized','--ignore-gpu-blocklist','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding']});
const c=await b.newContext({viewport:null}),p=await c.newPage();p.on('pageerror',e=>console.log('PAGE ERROR',e.message));p.on('console',m=>/error/i.test(m.type())&&console.log('console:',m.text().slice(0,300)));
if(FAKE)await p.route(/interpreter|\/maps\//,r=>r.abort());
let t=Date.now();await p.addInitScript(()=>{try{localStorage.setItem('ride-straight','1')}catch{}});await p.goto(PAGE);await p.waitForFunction(()=>window.game?.world&&!document.querySelector('#go').disabled&&/Play/.test(document.querySelector('#go').textContent),null,{timeout:300000});
if(PLACE){await p.click(`#places button[data-id=${PLACE}]`);await p.waitForTimeout(300);await p.waitForFunction(()=>!document.querySelector('#go').disabled,null,{timeout:200000})}
console.log(tag,'| ready in',((Date.now()-t)/1000).toFixed(1),'s |',await p.evaluate(()=>document.querySelector('#src').textContent));
console.log(await p.evaluate(()=>{const g=game.R.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');return JSON.stringify({gpu:x&&g.getParameter(x.UNMASKED_RENDERER_WEBGL),win:[innerWidth,innerHeight],dpr:devicePixelRatio,roads:game.world.roads.length})}));
if(process.env.SAVEMAP){const m=await p.evaluate(async()=>{const r=await new Promise((ok,no)=>{const o=indexedDB.open('goldcoast-ride',1);o.onsuccess=()=>{const q=o.result.transaction('maps').objectStore('maps').get('surfers-2');q.onsuccess=()=>ok(q.result);q.onerror=no};o.onerror=no});return r?JSON.stringify(r):null});if(m){writeFileSync(process.env.SAVEMAP,m);console.log('map saved',(m.length/1e6).toFixed(1),'MB')}else console.log('no real map to save')}
await p.evaluate(()=>game.pause(true));await p.click('#go');await p.evaluate(()=>game.cycle());if(Q!='auto')await p.evaluate(q=>{game.quality=+q},Q);
if(process.env.LIGHT)await p.evaluate(l=>game.setLight(l),process.env.LIGHT);
const res=await p.evaluate(async([SECS,auto])=>{const g=game,W=g.world,B=g.bike,gl=g.R.getContext(),own=g.stats().gpu!==undefined,ext=own?null:gl.getExtension('EXT_disjoint_timer_query_webgl2');g.frame(.01);for(let i=0;i<8;i++)g.frame(1);
  const raf=()=>new Promise(r=>requestAnimationFrame(r)),out={};
  const long=re=>W.roads.filter(r=>re(r)&&r.L>60).sort((a,b)=>b.L-a.L)[0];
  const S=[['esplanade',long(r=>/esplanade/i.test(r.t.name||'')&&r.k>1)],['boulevard',long(r=>/surfers paradise b/i.test(r.t.name||''))],['mall',long(r=>r.mall)||long(r=>/cavill/i.test(r.t.name||''))]].concat(W.roads.some(r=>/surfers paradise b/i.test(r.t.name||''))?[]:[['longest',long(r=>r.k>1)]]);
  S.unshift(['race',{race:1,L:1}]);const steer=()=>{const r=g.race,P=r.run.pts,K=g.keys,q=P[Math.min(P.length-1,r.i+3+Math.round(B.v*.35))];let e=(Math.atan2(q.x-B.x,q.z-B.z)-B.h)%6.28318;if(e>Math.PI)e-=6.28318;if(e<-Math.PI)e+=6.28318;K.KeyA=e>.05?Math.min(1,e*3):0;K.KeyD=e<-.05?Math.min(1,-e*3):0;K.KeyW=1;K.ShiftLeft=Math.abs(e)<.25?1:0};   // a real sprint along the timed ride first
  for(const[n,r]of S){if(!r){out[n]='no such street';continue}
    let s=r.L*.1,prev=await raf(),F=[],qs=[],start=prev;
    while(prev-start<SECS*1000*(r.race?2.5:1)){const t=await raf(),ms=t-prev;prev=t;if(r.race){if(!g.race)g.startRace();steer()}else{for(const k in g.keys)g.keys[k]=0;s=(s+7*Math.min(ms,50)/1000)%(r.L*.95);const q=W.at(r,s);B.x=q.x+1.5*Math.cos(q.h);B.z=q.z-1.5*Math.sin(q.h);B.h=q.h;B.v=0}
      let qy=null;if(ext){qy=gl.createQuery();gl.beginQuery(ext.TIME_ELAPSED_EXT,qy)}
      const a=performance.now();g.frame(Math.min(ms,50)/1000);const cpu=performance.now()-a;if(qy)gl.endQuery(ext.TIME_ELAPSED_EXT);if(auto)g.pace(ms);
      const f={ms,cpu,gpu:own?g.stats().gpu:null,at:t-start,scale:g.stats().scale,q:g.stats().quality,tris:g.R.info.render.triangles,calls:g.R.info.render.calls};F.push(f);if(qy)qs.push([qy,f]);
      while(qs.length&&gl.getQueryParameter(qs[0][0],gl.QUERY_RESULT_AVAILABLE)){const[y,f]=qs.shift();f.gpu=gl.getQueryParameter(y,gl.QUERY_RESULT)/1e6;gl.deleteQuery(y)}}
    await new Promise(r=>setTimeout(r,300));for(const[y]of qs)gl.deleteQuery(y);
    const L=F.filter(f=>f.at>2000),st=k=>{const v=L.map(f=>f[k]).filter(v=>v!=null).sort((a,b)=>a-b),at=x=>+(v[Math.min(v.length-1,Math.floor(v.length*x))]??-1).toFixed(1);return{mid:at(.5),p95:at(.95),p99:at(.99),max:at(1)}};
    out[n]={fps:+(L.length*1000/L.reduce((a,f)=>a+f.ms,0)).toFixed(1),frame:st('ms'),cpu:st('cpu'),gpu:st('gpu'),late:L.filter(f=>f.ms>25).length+'/'+L.length,scale:[F[0].scale,F.at(-1).scale].map(v=>+v.toFixed(2)),quality:F.at(-1).q,trisM:+(L.reduce((a,f)=>a+f.tris,0)/L.length/1e6).toFixed(2),calls:Math.round(L.reduce((a,f)=>a+f.calls,0)/L.length)}}
  return out},[SECS,Q=='auto']);
for(const k in res)console.log(k,JSON.stringify(res[k]));
await p.screenshot({path:ROOT+'tests/pictures/S_'+tag+'.png'}).catch(()=>{});await b.close();web?.close();
