/* Ride the Gold Coast. Parts: 1 map, 2 materials, 3 world, 4 life (cars, people, tram), 5 bike, camera and screen. */
import * as T from 'three';
const $=s=>document.querySelector(s),asset=n=>window.ASSETS?.[n]||'assets/'+n;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const PHONE=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<900;   // phones get smaller shadows and fewer people
const rand=s=>{s=Math.sin(s*127.1+311.7)*43758.5453;return s-Math.floor(s)};

/* ===== 1. MAP. Add a suburb by adding a box: south, west, north, east. ===== */
const PLACES={
  surfers:{name:'Surfers Paradise',box:[-28.0160,153.4160,-27.9880,153.4360],start:[-28.0030,153.4305]},
  broadbeach:{name:'Broadbeach',box:[-28.0420,153.4200,-28.0140,153.4400],start:[-28.0290,153.4335]},
  burleigh:{name:'Burleigh Heads',box:[-28.1040,153.4380,-28.0760,153.4600],start:[-28.0880,153.4540]}
};
const OVERPASS=['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter','https://overpass.private.coffee/api/interpreter'];
const WIDTH={motorway:14,trunk:13,primary:13,secondary:12,tertiary:10,residential:9.4,unclassified:9,living_street:7,service:4.5,pedestrian:12.5,footway:2.4,path:2.2,cycleway:3,steps:2.4,track:3};
const PATHS=/footway|path|cycleway|steps|track|pedestrian/;
const idb=(mode,fn)=>new Promise((ok,no)=>{try{const r=indexedDB.open('goldcoast-ride',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('maps');r.onerror=()=>no(r.error);
  r.onsuccess=()=>{const q=fn(r.result.transaction('maps',mode).objectStore('maps'));q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}}catch(e){no(e)}});
const query=b=>`[out:json][timeout:60][bbox:${b}];(way[highway];way[building];relation[building];way[natural~"^(water|beach|sand|coastline)$"];relation[natural~"^(water|beach)$"];way[leisure~"^(park|garden|pitch|golf_course|playground)$"];way[landuse~"^(grass|recreation_ground)$"];way[railway~"^(light_rail|tram)$"];node[natural=tree];node[highway=traffic_signals];);out geom;`;
async function loadMap(id){
  try{const c=await idb('readonly',s=>s.get(id+'-2'));if(c)return{map:c,from:'Real map, saved in this browser.'}}catch{}
  if(location.protocol.startsWith('http'))try{const r=await fetch(`maps/${id}.json`);if(r.ok){const m=await r.json();if(m.elements)return{map:m,from:'Real map.'}}}catch{}
  for(const url of OVERPASS)try{
    const r=await fetch(url,{method:'POST',body:new URLSearchParams({data:query(PLACES[id].box.join())}),signal:AbortSignal.timeout(70000)});
    if(!r.ok)continue;const map=await r.json();if(!(map.elements?.length>50))continue;
    idb('readwrite',s=>s.put(map,id+'-2')).catch(()=>{});return{map,from:'Real map, straight from OpenStreetMap.'};
  }catch{}
  return{map:sketch(),sketch:true,from:'Stand-in map of Surfers Paradise: the real one could not be reached from here. Download the game file and open it in Chrome or Edge to load the real streets.'};
}
/* Stand-in map in the same format as the real data. Street names are real, building shapes are not. */
function sketch(){
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const la=-28.002,lo=153.4285,E=[],g=p=>p.map(([x,z])=>({lat:+(la-z/110850).toFixed(7),lon:+(lo+x/98290).toFixed(7)}));
  const way=(p,tags)=>E.push({type:'way',tags,geometry:g(p)}),at=(x,z)=>x+z*.012;
  const smooth=p=>new T.CatmullRomCurve3(p.map(([x,z])=>new T.Vector3(x,0,z)),true).getPoints(120).map(v=>[v.x,v.z]);
  const rows=[[-330,'Staghorn Avenue'],[-190,'Elkhorn Avenue'],[-20,'Cavill Avenue'],[100,'Hanlan Street'],[190,'Trickett Street'],[290,'Clifford Street'],[420,'Hamilton Avenue']];
  for(let z=-1450;z<-400;z+=125)rows.push([z]);for(let z=560;z<1500;z+=125)rows.push([z]);rows.sort((a,b)=>a[0]-b[0]);
  const ns=x=>[[at(x,-1540),-1540],...rows.map(([z])=>[at(x,z),z]),[at(x,1540),1540]],shore=[];for(let z=-1700;z<=1700;z+=40)shore.push([at(300,z)+Math.sin(z*.011)*4,z]);
  way(shore.slice().reverse(),{natural:'coastline'});
  way([...shore,...shore.slice().reverse().map(([x,z])=>[at(240,z),z]),shore[0]],{natural:'beach'});
  way(ns(224),{highway:'tertiary',name:'The Esplanade',lanes:'2'});way(ns(236),{highway:'cycleway',name:'Oceanway'});
  way(ns(-232),{highway:'residential'});way(ns(30),{highway:'secondary',name:'Surfers Paradise Boulevard',lanes:'2'});way(ns(-130),{highway:'primary',name:'Ferny Avenue',lanes:'4'});
  way(ns(38.6),{railway:'light_rail'});way(ns(42),{railway:'light_rail'});
  way(smooth([[-560,-1700],[-400,-1500],[-330,-1000],[-420,-560],[-268,-150],[-300,300],[-420,700],[-330,1200],[-360,1700],[-560,1700],[-520,1150],[-610,700],[-470,320],[-440,-130],[-590,-560],[-500,-1000]]),{natural:'water'});
  way([[-245,-130],[-150,-130],[-150,60],[-235,60],[-245,-130]],{leisure:'park'});
  for(const[z,name]of rows){way([[at(-130,z),z],[at(-50,z),z],[at(30,z),z]],{highway:'residential',...(name&&{name})});way([[at(30,z),z],[at(130,z),z],[at(224,z),z]],{highway:name=='Cavill Avenue'?'pedestrian':'residential',...(name&&{name})});
    way([[at(-130,z),z],[at(-232,z),z]],{highway:'residential'})}
  for(const[z,name]of rows)if(name&&!/Trickett|Elkhorn/.test(name))for(const x of[30,-130])E.push({type:'node',...g([[at(x,z),z]])[0],tags:{highway:'traffic_signals'}});
  const box=(x,z,w,d,lv,tags={})=>way([[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2],[x-w/2,z-d/2]],{building:'yes','building:levels':String(lv),...tags});
  /* towers come in many outlines here: rounded, stepped, notched, saw-toothed */
  const shape=(x,z,w,d,lv,tags={})=>{const k=rnd()*6|0,a=w/2,b=d/2,c=Math.min(a,b)*.34;let P;if(k==0)P=[...Array(20)].map((_,i)=>[Math.cos(i/20*6.2832)*a,Math.sin(i/20*6.2832)*b]);else if(k==1)P=[[-a,-b+c],[-a+c,-b+c],[-a+c,-b],[a-c,-b],[a-c,-b+c],[a,-b+c],[a,b-c],[a-c,b-c],[a-c,b],[-a+c,b],[-a+c,b-c],[-a,b-c]];else if(k==2)P=[[-a,-b],[a*.1,-b],[a*.1,-b*.35],[a,-b*.35],[a,b],[-a*.1,b],[-a*.1,b*.35],[-a,b*.35]];else if(k==3)P=[[-a,-b],[a,-b],[a,b*.2],...[...Array(7)].map((_,i)=>[a*Math.cos(i/6*3.1416),b*.2+b*.8*Math.sin(i/6*3.1416)]).slice(1,-1),[-a,b*.2]];else if(k==4)P=[[-a+c,-b],[a-c,-b],[a,-b+c],[a,b-c],[a-c,b],[-a+c,b],[-a,b-c],[-a,-b+c]];else P=[[-a,-b],[a,-b],[a,b],[-a,b]];
    P=P.map(([u,v])=>[x+u,z+v]);way([...P,P[0]],{building:'yes','building:levels':String(lv),...tags})};
  const named=[[118,470,40,34,78,'Q1'],[176,-70,38,34,77,'Soul'],[-62,-72,40,36,68,'Circle on Cavill'],[96,-110,34,34,57,'Hilton Surfers Paradise'],[92,-262,40,36,40,'Chevron Renaissance'],[126,48,34,34,28,'Novotel Surfers Paradise']];
  for(const[x,z,w,d,l,name]of named)if(/Q1|Circle/.test(name)){const P=[...Array(22)].map((_,i)=>[x+Math.cos(i/22*6.2832)*w/2,z+Math.sin(i/22*6.2832)*d/2]);way([...P,P[0]],{building:'yes','building:levels':String(l),name})}else box(x,z,w,d,l,{name});
  const clear=(x,z,w,d)=>!named.some(n=>Math.abs(n[0]-x)<(n[2]+w)/2+1&&Math.abs(n[1]-z)<(n[3]+d)/2+1);
  for(let i=0;i<rows.length-1;i++){const a=rows[i][0]+(rows[i][1]=='Cavill Avenue'?9:9.5),b=rows[i+1][0]-9.5,D=b-a,busy=rows[i][0]>-420&&rows[i][0]<440;
    for(const[l,r]of[[-118.5,16.5],[50.5,213.5]]){
      const lot=(x,z,w,d)=>{if(!clear(at(x,z),z,w,d))return;const t=rnd(),lv=busy?1+(t>.35)+(t>.75):t>.5?2:3;box(at(x,z),z,w-.6,d-.6,lv,{building:'retail'});
        if(w>17&&d>17&&rnd()>(busy?.35:.5))shape(at(x,z),z,Math.min(w-3,25),Math.min(d-3,25),(rnd()>.45?14+rnd()*rnd()*50:5+rnd()*8)|0)};
      for(let z=a;z<b-9;){const d=Math.min(b-z,17+rnd()*13);if(b-z-d<10){lot(l+13,(z+b)/2,26,b-z);lot(r-13,(z+b)/2,26,b-z);break}lot(l+13,z+d/2,26,d);lot(r-13,z+d/2,26,d);z+=d}
      for(let x=l+27;x<r-36;){const w=17+rnd()*11;if(D>58){lot(x+w/2,a+11,w,22);lot(x+w/2,b-11,w,22)}x+=w}
      if(D>95)for(let x=l+48;x<r-40;x+=38)if(rnd()>.25&&clear(x,(a+b)/2,24,24))shape(at(x,(a+b)/2),(a+b)/2,26,23,16+rnd()*40|0)}
    for(let z=a+9;z<b-6;z+=21)for(const x of[-152,-181,-210,...(z<-380||z>480?[-254]:[]),...(z>-860&&z<-430||z>560&&z<1000?[-282,-312]:[])])if(x<-240||z<-150||z>80)box(at(x,z),z,14+rnd()*3,12+rnd()*3,1+rnd()*2|0,{building:'house'})}
  return{elements:E};
}
const key=p=>p[0].toFixed(1)+','+p[1].toFixed(1),hash=(x,z)=>Math.floor(x/40)+','+Math.floor(z/40),put=(m,k,v)=>{const a=m.get(k);a?a.push(v):m.set(k,[v])};
function join(ways){                                                   // glue map pieces that share end points
  const out=[],pool=ways.filter(w=>w?.length>1).map(w=>w.slice()),k=p=>p.lat.toFixed(7)+p.lon.toFixed(7);
  while(pool.length){let r=pool.pop(),hit=true;
    while(hit&&k(r[0])!=k(r.at(-1))){hit=false;for(let i=0;i<pool.length;i++){const w=pool[i];
      if(k(w[0])==k(r.at(-1)))r=r.concat(w.slice(1));else if(k(w.at(-1))==k(r.at(-1)))r=r.concat(w.slice(0,-1).reverse());
      else if(k(w.at(-1))==k(r[0]))r=w.concat(r.slice(1));else if(k(w[0])==k(r[0]))r=w.slice().reverse().concat(r.slice(1));else continue;
      pool.splice(i,1);hit=true;break}}
    out.push(r)}
  return out;
}
