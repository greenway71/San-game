/* ===== 4j. CITY SOUND: recorded-style sounds for the sea, streets, weather, engines and footsteps =====
   Until a sound has loaded (or if it cannot), the older computer-made one keeps playing in its place. */
const LOOPS=['waves','traffic','birds','night','crowd','rain','idle','rev','moto','skid','siren'],HITS=['thunder','steps','sand','crash','door','horn','clatter'],fxB={},fxCut={};let fxAsked=false,bed=null;
async function loadFx(){if(fxAsked)return;fxAsked=true;const L=['steps','sand','idle','rev','moto','skid','door','waves','traffic',...LOOPS,...HITS].filter((n,i,a)=>a.indexOf(n)==i).map(n=>{const g=fetch('audio/fx/'+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()});g.catch(()=>{});return[n,g]});
  for(const[n,g]of L){try{const b=await unzipS(await g);await nap();fxB[n]=await(LOOPS.includes(n)?loopOf(b,b.duration>10?1.2:.35):tidy(n,b))}catch{}await nap()}}
/* bring every sound to the same loudness, so the levels below mean the same thing for all of them */
async function level(b,want){let s=0,top=0,n=0;for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c);await slices(Math.ceil(d.length/3),(i,e)=>{for(i*=3,e=Math.min(d.length,e*3);i<e;i+=3){const v=d[i];s+=v*v;n++;if(v>top)top=v;else if(-v>top)top=-v}})}const k=Math.min(want/(Math.sqrt(s/n)||1),.98/(top||1),12);for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c);await slices(d.length,(i,e)=>{for(;i<e;i++)d[i]*=k})}return b}
/* fold the end over the start, so a loop never clicks or gaps */
async function loopOf(b,x){const sr=b.sampleRate,cut=Math.round(sr*.06),k=Math.round(sr*x),n=b.length-2*cut-k,o=ac.createBuffer(b.numberOfChannels,n,sr);for(let c=0;c<b.numberOfChannels;c++){const s=b.getChannelData(c),d=o.getChannelData(c);await slices(n,(i,e)=>{for(;i<e;i++){const v=s[cut+i];if(i<k){const t=i/k;d[i]=v*Math.sqrt(t)+s[cut+n+i]*Math.sqrt(1-t)}else d[i]=v}})}return level(o,.12)}
/* single sounds: skip the quiet start, and find each footstep in the two walking recordings */
async function tidy(n,b){const d=b.getChannelData(0),w=Math.round(b.sampleRate*.01),E=[];for(let i=0;i+w<d.length;i+=w){let s=0;for(let j=0;j<w;j++)s+=d[i+j]*d[i+j];E.push(Math.sqrt(s/w));if(E.length%400==0)await nap()}const top=Math.max(...E),L=[];
  if(n=='steps'||n=='sand'){for(let i=1;i<E.length-22;i++)if(E[i]>top*.32&&E[i]>E[i-1]*1.3&&(!L.length||i*.01-L.at(-1)>.24))L.push(i*.01);fxCut[n]=L.length?L.map(t=>Math.max(0,t-.015)):[0]}else fxCut[n]=[Math.max(0,E.findIndex(v=>v>top*.12)*.01-.01)];return level(b,n=='thunder'?.16:.14)}
function fxShot(n,vol=1,rate=1,len=0){const b=fxB[n];if(!b||!room())return false;const s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime,L=fxCut[n],at=L[Math.random()*L.length|0];s.buffer=b;s.playbackRate.value=rate*(.95+Math.random()*.1);g.gain.setValueAtTime(vol,t);if(len){g.gain.setValueAtTime(vol,t+len*.6);g.gain.linearRampToValueAtTime(0,t+len)}s.connect(g).connect(ac.destination);once(s,g);s.start(t,at);if(len)s.stop(t+len+.02);return true}
const HITVOL={crash:n=>clamp(n*.075,.12,.9),door:()=>.5,clatter:n=>clamp(.12+n*.05,.12,.65)};
/* one always-running player for each loop, silent until it is needed */
function player(n,pan){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=fxB[n];s.loop=true;g.gain.value=0;let p=null;if(pan&&ac.createStereoPanner){p=ac.createStereoPanner();s.connect(g).connect(p).connect(ac.destination)}else s.connect(g).connect(ac.destination);s.start(0,Math.random()*fxB[n].duration);return{s,g,p,car:null}}
function bedOf(n,key=n,pan){if(!bed||bed.ac!=ac)bed={ac};return bed[key]||(fxB[n]?bed[key]=player(n,pan):null)}
const lvl=(p,v,k=.35)=>p&&glide(p.g.gain,v,k);
/* the city around you, 10 times a second at most */
function cityAt(){
  if(!ac||ac.state!='running')return;const on=mode=='ride',film=!!story.film,x=film?cam.position.x:bike.x,z=film?cam.position.z:bike.z,d=Math.max(0,W.shoreAt(z)-x),nt=NU.uNt.value>.5,car=street.on&&me()?.car,in1=car&&!KINDS[car.kind].moto?.5:1,q=on?in1*(voxNow?.55:1)*(street.on?1-.55*(street.in||0):1):0,t=U.t.value;
  const wv=bedOf('waves');if(wv){lvl(wv,q*.95/(1+Math.pow(d/70,1.4)));glide(surf.gain,0,.3)}
  const tr=bedOf('traffic');if(tr){lvl(tr,q*(nt?.20:.32)*clamp(d/120,.35,1));glide(town.gain,.06,.5)}
  lvl(bedOf('birds'),!nt&&!raining?q*(.15+.12*Math.sin(t*.13)):0,1.2);lvl(bedOf('night'),nt&&!raining?q*.20*clamp(d/90,.3,1):0,1.2);lvl(bedOf('rain'),raining?q*.62:0,.8);
  let n=0;for(const f of life.folk)if(!f.hide&&f.act!='down'){const e=Math.hypot(f.x-x,f.z-z);if(e<38)n+=1-e/38}lvl(bedOf('crowd'),q*Math.min(.42,n*.055)*(raining?.4:1),.8);
  passing(x,z,q)}
/* the three closest cars are heard going by, left or right of you, a little higher coming and lower leaving */
function passing(x,z,q){if(!fxB.idle)return;const h=cam.rotation.y,rx=Math.cos(h),rz=-Math.sin(h),P=[0,1,2].map(i=>bedOf('idle','pass'+i,true)),far=v=>Math.hypot(v.x-x,v.z-z);
  for(const p of P)if(p.car&&(!p.car.r&&!p.car.driver||p.car.driver=='me'||far(p.car)>42))p.car=null;const used=P.map(p=>p.car);
  for(const p of P){if(!p.car){let b=null,bd=34;for(const L of[life.cars,life.extraCars])for(const v of L){if(!(v.r||v.driver)||v.driver=='me'||used.includes(v))continue;const e=far(v);if(e<bd){bd=e;b=v}}if(b){p.car=b;used.push(b)}else{lvl(p,0,.25);continue}}
    const v=p.car,e=far(v),sp=v.v!==undefined&&v.r?Math.abs(v.v):Math.hypot(v.vx||0,v.vz||0),dx=(v.x-x)/(e||1),dz=(v.z-z)/(e||1),to=-(Math.sin(v.h)*dx+Math.cos(v.h)*dz)*sp;lvl(p,q*(.20+Math.min(.35,sp*.028))/(1+Math.pow(e/7,1.7)),.12);glide(p.s.playbackRate,(.95+sp*.055)*(1+clamp(to,-30,30)*.006),.12);if(p.p)glide(p.p.pan,clamp(dx*rx+dz*rz,-1,1)*.75,.12)}}
/* the car or motorbike you drive, tyres and sirens; returns false while the recordings are still loading */
function carSound(){
  if(!fxB.idle||!fxB.rev||!fxB.moto||!fxB.skid||!fxB.siren)return false;const p=me(),v=street.on&&mode=='ride'?p?.car:null,I=bedOf('idle','mine'),V=bedOf('rev'),M=bedOf('moto'),S=bedOf('skid'),N=bedOf('siren');for(const g of[eng.g,eng.kg,eng.sg])glide(g.gain,0,.1);craftSound(I,V,M,S,street.on&&mode=='ride'?1:0);
  if(v?.craft);else if(v&&v.hp>0){const m=KINDS[v.kind].moto,a=Math.abs(v.v),G=[0,9,17,26,36,99],g=clamp(G.findIndex(x=>a<x)-1,0,4),lo=G[g],hi=g==4?48:G[g+1],r=clamp(g?.38+.62*(a-lo)/(hi-lo):a/hi,0,1),gas=(press('KeyW')||press('ArrowUp')||stick.gas)?1:0,w=clamp((r-.12)/.4,0,1);
    lvl(I,m?0:(.34+gas*.10)*(1-w*.85),.09);glide(I.s.playbackRate,.95+r*1.1,.09);lvl(V,m?0:w*(.15+gas*.26),.09);glide(V.s.playbackRate,.50+r*.62,.09);lvl(M,m?.12+r*.10+gas*.20:0,.09);glide(M.s.playbackRate,.36+r*.80,.09);
    const sl=v.slip>2.6&&a>5&&!W.sand(v.x,v.z)?Math.min(.42,v.slip*.055)*(raining?.35:1):0;lvl(S,sl,.07);glide(S.s.playbackRate,.88+Math.min(.25,a*.008),.1)}
  else for(const o of[I,V,M,S])lvl(o,0,.08);
  let d=1e9;for(const c of street.cops)if(c.siren)d=Math.min(d,Math.hypot(c.x-bike.x,c.z-bike.z));if(street.stars)for(const c of life.air?.B||[])if(!c.gone&&c.driver)d=Math.min(d,Math.hypot(c.x-bike.x,c.z-bike.z));lvl(N,street.on&&mode=='ride'&&d<260?.42/(1+d/26):0,.2);return true}
/* a footstep every time a foot comes down */
let trod=0;function footfalls(dt){const p=me();if(!p||p.car||p.down>0||p.air>0||!(p.go>.5)||story.film)return;trod+=p.go*dt;const run=p.go>3.2,len=run?1.28:.74;if(trod<len)return;trod%=len;const s=W.sand(p.x,p.z)&&!((W.near(p.x,p.z)?.edge??9)<0);fxShot(s?'sand':'steps',(s?.30:.26)*(run?1.45:1),run?1.08:1,run?.24:.32)}
