/* ===== 4b. THE TIMED RIDE: a route through real streets, arches to ride through, best times kept in this browser ===== */
let race=null;const gateG=new T.Group;scene.add(gateG);
/* kept in this browser; if the browser refuses (a private window), kept until the page closes */
const memo={},store=(k,v)=>{if(v!==undefined){memo[k]=v;try{localStorage.setItem('ride-'+k,JSON.stringify(v));store.ok=true}catch{store.ok=false}return}try{const t=localStorage.getItem('ride-'+k);if(t!==null)return JSON.parse(t)}catch{}return memo[k]??null},forget=k=>{delete memo[k];try{localStorage.removeItem('ride-'+k)}catch{}};
const bestRide=()=>{const b=store('best-'+cur+(W.isSketch?'-s':''));return Number.isFinite(b?.t)?{t:b.t,s:Array.isArray(b.s)?b.s:[]}:null};
const clockText=t=>{const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(1)};
/* pick the route once per suburb: always the same one, so times can be compared */
function findRun(){
  if(W.run!==undefined)return W.run;W.run=null;const N=new Map,B=(p,m)=>Math.abs(p[0])<W.hx-m&&Math.abs(p[1])<W.hz-m,nd=p=>{const k=key(p);let n=N.get(k);if(!n)N.set(k,n={p,e:[],c:1e9,L:0,from:null,r:null});return n};
  for(const r of W.roads){if(r.k<2)continue;const w=(r.k==3?1.35:1)*(/esplanade|parade|garfield/i.test(r.t.name||'')?.65:1);for(let i=1;i<r.pts.length;i++){const a=r.pts[i-1],b=r.pts[i];if(!B(a,70)||!B(b,70))continue;const A=nd(a),C=nd(b),l=r.cum[i]-r.cum[i-1];A.e.push([C,l,l*w,r]);C.e.push([A,l,l*w,r])}}
  let S=null,sd=1e9;for(const n of N.values()){const d=Math.hypot(n.p[0]-W.home.x,n.p[1]-W.home.z);if(d<sd){sd=d;S=n}}if(!S)return null;
  S.c=0;const heap=[S],up=n=>{let i=heap.push(n)-1;while(i){const q=(i-1)>>1;if(heap[q].c<=heap[i].c)break;[heap[q],heap[i]]=[heap[i],heap[q]];i=q}},pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;for(let i=0;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1].c<heap[c].c)c++;if(heap[c].c>=heap[i].c)break;[heap[c],heap[i]]=[heap[i],heap[c]];i=c}}return t};
  while(heap.length){const n=pop();if(n.done)continue;n.done=true;if(n.L>1900)continue;for(const[m,l,c,r]of n.e)if(!m.done&&n.c+c<m.c){m.c=n.c+c;m.L=n.L+l;m.from=n;m.r=r;up(m)}}
  const all=[...N.values()].filter(n=>n.done&&n.from),want=all.filter(n=>n.L>1250&&n.L<1750),pool=want.length?want:all.sort((a,b)=>b.L-a.L).slice(0,20);let best=null,bs=-1e9;
  for(const n of pool){const P=[];for(let q=n;q;q=q.from)P.push(q);let turns=0,near=0;for(let i=1;i<P.length-1;i++){const a=P[i-1].p,b=P[i].p,c=P[i+1].p;turns+=Math.abs(turn(0,Math.atan2(c[0]-b[0],c[1]-b[1])-Math.atan2(b[0]-a[0],b[1]-a[1]),1))}for(const f of W.finds)if(P.some(q=>Math.hypot(q.p[0]-f.sx,q.p[1]-f.sz)<60))near++;const s=near*130-turns*55+Math.hypot(n.p[0]-S.p[0],n.p[1]-S.p[1])*.35;if(s>bs){bs=s;best=P}}
  if(!best||best[0].L<400)return null;best.reverse();
  /* a point every 4 metres, with the road's width, then rounded so the arrows flow through corners */
  const raw=[];for(let i=1;i<best.length;i++){const a=best[i-1].p,b=best[i].p,l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/4));for(let k=0;k<n;k++)raw.push([lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n),best[i].r.half])}
  const sm=(i,q,w)=>{let s=0,n=0;for(let k=-w;k<=w;k++){const v=raw[i+k];if(v){s+=v[q];n++}}return s/n},pts=raw.map((p,i)=>{const w=Math.min(2,i,raw.length-1-i),a=raw[Math.max(0,i-2)],b=raw[Math.min(raw.length-1,i+2)],h=Math.atan2(b[0]-a[0],b[1]-a[1]),x=sm(i,0,w),z=sm(i,1,w),half=sm(i,2,3),o=half*.36;return{x:x+Math.cos(h)*o,z:z-Math.sin(h)*o,cx:x,cz:z,h,half}});
  const n=8,gates=[];for(let k=1;k<=n;k++){let i=Math.min(pts.length-4,Math.round(k*(pts.length-4)/n));if(k<n){let bi=i,bd=9;for(let q=-9;q<=9;q++){const a=pts[i+q-3],b=pts[i+q+3];if(!a||!b)continue;const d=Math.abs(turn(0,b.h-a.h,1))+Math.abs(q)*.01;if(d<bd){bd=d;bi=i+q}}i=bi}gates.push(i)}   // arches stand on straight bits
  const L=pts.length*4;return W.run={pts,gates,L,gold:L/11.6,silver:L/10,bronze:L/8}}
const ARCH=(()=>{const c=new T.CatmullRomCurve3([[-1,0],[-1,.35],[-.97,.68],[-.80,.92],[-.45,1],[0,1.01],[.45,1],[.80,.92],[.97,.68],[1,.35],[1,0]].map(([x,y])=>new T.Vector3(x,y,0)));return(w,h)=>{const g=new T.TubeGeometry(c,44,1,12,false),p=g.attributes.position,q=c.getSpacedPoints?.(44);for(let i=0;i<p.count;i++){const k=Math.floor(i/13),o=c.getPointAt(k/44),R=.34;p.setXYZ(i,o.x*w+(p.getX(i)-o.x)*R,o.y*h+(p.getY(i)-o.y)*R,(p.getZ(i)-o.z)*R)}g.computeVertexNormals();return g}})();
function sign(t,bg){const c=document.createElement('canvas');c.width=512;c.height=112;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,112);g.fillStyle='#fff';g.font='800 74px Figtree,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,256,60);const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=8;return x}
const chevM=new T.MeshBasicMaterial({color:new T.Color(.06,1.7,1.45),transparent:true,opacity:.88,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-10,polygonOffsetUnits:-40}),chevs=(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,.9, .85,0,-.05, .85,0,-.65, 0,0,.3, -.85,0,-.65, -.85,0,-.05],3));g.setIndex([0,1,2,0,2,3,0,3,4,0,4,5]);const o=new T.InstancedMesh(g,chevM,14);chevM.side=T.DoubleSide;o.frustumCulled=false;o.renderOrder=3;return o})();
const beamM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:'varying float y,e;void main(){y=uv.y;e=abs(normalize(normalMatrix*normal).z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float y,e;void main(){gl_FragColor=vec4(1.6,.42,.12,pow(1.-y,2.2)*.5*pow(e,2.));}'}),beam=new T.Mesh(new T.CylinderGeometry(1.1,1.1,70,24,1,true).translate(0,35,0),beamM);beam.renderOrder=4;
function clearRace(){race=null;gateG.traverse(o=>{if(o.isMesh&&o!=chevs&&o!=beam){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}});gateG.clear();document.body.classList.remove('racing');$('#done').style.display='none'}
function startRace(){
  const run=findRun();clearRace();if(!run){toast('No timed ride here','This map is too small for one');return false}
  race={run,g:0,i:0,t:0,hold:3.6,n:4,splits:[],best:bestRide(),lost:0,arch:[]};
  run.gates.forEach((gi,k)=>{const p=run.pts[gi],last=k==run.gates.length-1,G=new T.Group,w=p.half+.75,m=new T.MeshStandardMaterial({color:last?'#0fb9ae':'#ff5a36',roughness:.45}),a=new T.Mesh(ARCH(w,5.1),m);a.castShadow=a.receiveShadow=true;a.userData.mover=true;G.add(a);
    const s=new T.MeshStandardMaterial({map:sign(last?'FINISH':`${k+1} / ${run.gates.length}`,last?'#0b7f78':'#141a22'),roughness:.6});for(const f of[0,Math.PI]){const b=new T.Mesh(new T.PlaneGeometry(4.4,.96),s);b.position.set(0,4.35,f?-.06:.06);b.rotation.y=f;G.add(b)}
    G.position.set(p.cx,.05,p.cz);G.rotation.y=p.h;gateG.add(G);race.arch.push([G,m])});
  gateG.add(chevs,beam);const s=run.pts[0];Object.assign(bike,{x:s.x,z:s.z,h:s.h,v:0,steer:0,lean:0,flip:0,fuel:1});look=pitch=0;nearAt.x=wideAt.x=undefined;life.first=true;document.body.classList.add('racing');raceHud();return true}
const medal=(t,r)=>t<=r.gold?'Gold':t<=r.silver?'Silver':t<=r.bronze?'Bronze':'';
function raceHud(){if(!race)return;const r=race.run;$('#time').textContent=clockText(race.t);$('#gate').textContent=`Arch ${Math.min(race.g+1,r.gates.length)} of ${r.gates.length}`+(race.best?`  ·  best ${clockText(race.best.t)}`:`  ·  gold ${clockText(r.gold)}`)}
function raceStep(dt){
  if(!race||mode!='ride')return;const{run}=race,P=run.pts;
  if(race.hold>0){race.hold-=dt;const n=Math.ceil(race.hold);if(n!=race.n&&n<4){race.n=n;if(n>0){toast(String(n),'Follow the arrows through every arch');beep(520)}else{toast('Go!','');beep(1040)}}}
  else if(!race.done){race.t+=dt;let bi=race.i,bd=1e9;for(let i=Math.max(0,race.i-12);i<Math.min(P.length,race.i+40);i++){const d=Math.hypot(P[i].cx-bike.x,P[i].cz-bike.z);if(d<bd){bd=d;bi=i}}race.i=Math.min(bi,run.gates[race.g]);
    race.lost=bd>32?race.lost+dt:0;if(race.lost>3){race.lost=-6;toast('Off the route','Press M for the map, or T to start again')}
    const g=P[run.gates[race.g]];if(Math.hypot(g.cx-bike.x,g.cz-bike.z)<g.half+2.2){race.splits.push(race.t);race.arch[race.g][1].color.set('#0fa39c');const b=race.best?.s?.[race.g],df=b!==undefined?race.t-b:null;race.g++;ring();
      if(race.g>=run.gates.length)finish();else toast(df===null?`${race.g} of ${run.gates.length}`:`${df<=0?'−':'+'}${Math.abs(df).toFixed(1)} s`,df===null?clockText(race.t):df<=0?'Ahead of your best':'Behind your best')}}
  const tgt=race.done?null:run.gates[race.g];beam.visible=tgt!==null;if(tgt!==null){beam.position.set(P[tgt].cx,0,P[tgt].cz);
    const flow=(U.t.value*1.1)%1;for(let k=0;k<14;k++){const f=race.i+1.6+(k+flow)*2,i=Math.floor(f),a=P[Math.min(i,P.length-1)],b=P[Math.min(i+1,P.length-1)],u=f-i,on=i<P.length-2?Math.min(1,k+flow,(14-k-flow)*.5):0;setM(chevs,k,lerp(a.x,b.x,u),.075,lerp(a.z,b.z,u),turn(a.h,b.h,u),on*1.25,1,on*3.2)}chevs.instanceMatrix.needsUpdate=true}
  chevs.visible=tgt!==null}
function finish(){
  const r=race,t=r.t,m=medal(t,r.run),old=r.best?.t,isBest=!(old<=t);r.done=true;if(isBest)store('best-'+cur+(W.isSketch?'-s':''),{t,s:r.splits});for(const[i,f]of[523,659,784,1047].entries())setTimeout(()=>beep(f),i*130);
  $('#done h2').textContent=clockText(t);$('#medal').textContent=m?m+' medal':'Finished';$('#medal').className=m.toLowerCase();
  const nx=m=='Gold'?'':m=='Silver'?`Gold is ${clockText(r.run.gold)}.`:m=='Bronze'?`Silver is ${clockText(r.run.silver)}.`:`Bronze is ${clockText(r.run.bronze)}.`;
  $('#note').textContent=(old===undefined?'Your first time here.':isBest?`New best, ${(old-t).toFixed(1)} seconds faster.`:`Your best is ${clockText(old)}.`)+' '+nx;$('#share').textContent='Share my time';
  setTimeout(()=>{if(race==r)$('#done').style.display='grid'},1100)}
async function share(){const where=PLACES[cur].name,text=`I rode ${where} in ${clockText(race.t)}. Can you beat me?`,url=/^http/.test(location.protocol)?location.origin+location.pathname:'';try{if(navigator.share&&PHONE){await navigator.share({title:'Ride the Gold Coast',text,url});return}await navigator.clipboard.writeText(text+(url?' '+url:''));$('#share').textContent='Copied. Paste it to a friend'}catch(e){if(e.name!='AbortError')$('#share').textContent='Could not copy'}}
/* short sounds: at most 20 at once, and each is unplugged as soon as it has finished */
let voices=0;const room=()=>ac&&ac.state=='running'&&voices<20,once=(s,...rest)=>{const mine=ac;voices++;s.onended=()=>{if(mine==ac)voices--;s.disconnect();for(const r of rest)r.disconnect()}};
function beep(f){if(!room())return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.12,n);g.gain.exponentialRampToValueAtTime(.0001,n+.35);o.connect(g).connect(ac.destination);once(o,g);o.start(n);o.stop(n+.4)}
