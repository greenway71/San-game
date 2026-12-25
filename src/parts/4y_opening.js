/* ===== 4y. THE OPENING OF A NEW GAME =====
   Press Play: the title, then a sunny morning with the three friends. It plays only for a new game, can be skipped at any point and is
   never saved before it ends. */
const OPEN={on:false,st:'',t:0,el:$('#open'),
  due:()=>!J.saved&&!oldGame()&&!store('straight'),
  start(){document.body.classList.add('opening');$('#quit').textContent='Skip the opening';street.i=CHAPTERS[0].who;
    Object.assign(story,{on:true,over:false,job:null,s:null,step:2,phase:9,quiet:true,rider:false,freeze:1,lines:[],line:0,wait:[]});$('#talk').textContent='';story.obj('',null);
    this.st='title';this.t=0;this.show('title');dayReset();theme(true);life.first=true;focus(true)},
  show(c){this.el.className=c},
  tick(dt){this.t+=dt;if(this.st=='title'&&this.t>4.4)this.morning()},
  morning(){this.st='film';this.show('');story.roll(SCENES.morning(),()=>this.finish())},
  /* what the Skip button, J, Space and Enter do */
  skip(){if(this.st=='title'){if(this.t>.5)this.morning()}else if(story.film)story.skipFilm()},
  off(){this.on=false;this.st='';this.show('');document.body.classList.remove('opening');$('#quit').textContent='Stop mission';for(const f of this.gone||[])f.hide=false;this.gone=null;Object.assign(story,{on:false,quiet:false,freeze:0,phase:0,rider:false})},
  finish(){this.off();J.crewHome();street.i=CHAPTERS[story.ch].who;story.idle();focus(true);const k=$('#keys');k.innerHTML=PHONE?'':KEYS0;k.style.opacity=1;clearTimeout(keyT);keyT=setTimeout(()=>k.style.opacity=0,15000);toast(CREW[street.i].name,CREW[street.i].job);streetHud();saveGame()},
  /* leaving in the middle: as if it never happened, and it starts again with the next new game */
  close(){if(!this.on)return;if(story.film)story.cut();theme(false);this.off();dayReset()}};
$('#open').onclick=()=>OPEN.skip();
addEventListener('keydown',e=>{if(OPEN.st!='title'||menu.on||askF||e.repeat||!/^(Space|Enter)$/.test(e.code))return;e.preventDefault();e.stopImmediatePropagation();OPEN.skip()},true);

/* breakfast: two of them at a café table, Marco standing with his phone */
function breakfast(){const H=life.heroes,S=W.seats,h=W.spots[2];let best=null,bd=1e9;for(let i=0;i<S.length;i++){const a=S[i],d=Math.hypot(a[0]-h.x,a[1]-h.z);if(d>bd)continue;for(let j=0;j<S.length;j++){const b=S[j],l=Math.hypot(a[0]-b[0],a[1]-b[1]);if(j==i||Math.abs(l-1.56)>.12||Math.cos(a[2]-b[2])>-.9)continue;const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,s=Math.sin(a[2]),c=Math.cos(a[2]);let m=0;for(const q of[1,-1]){const X=x+c*q*1.15,Z=z-s*q*1.15;if(!W.inside(X,Z)&&!W.inside(x+c*q*3.6,z-s*q*3.6)&&(W.near(X,Z,r=>r.k>=2)?.edge??9)>.6){m=q;break}}if(m){bd=d;best={a,b,x,z,m,s,c}}}}
  if(!best){const p=W.spots[2],C=circle(p,[2,1,0]);return{...C,h:p.h}}
  OPEN.gone=life.folk.filter(f=>!f.hide&&Math.hypot(f.x-best.x,f.z-best.z)<3.2);for(const f of OPEN.gone)f.hide=true;
  [[H[0],best.a],[H[1],best.b]].forEach(([f,q])=>{const l=Math.hypot(q[0]-best.x,q[1]-best.z)||1;setAt(f,q[0]+(q[0]-best.x)/l*.08,q[1]+(q[1]-best.z)/l*.08,best.x,best.z);f.h=q[2];f.act='sit';f.y=f.gy=q[3]||0});setAt(H[2],best.x+best.c*best.m*1.15,best.z-best.s*best.m*1.15,best.x,best.z);
  return{x:best.x,z:best.z,h:Math.atan2(best.c*best.m,-best.s*best.m)}}
SCENES.morning=()=>{let C;const at=()=>C;return[
  {s:5,card:[PLACES[cur].name,'Gold Coast, Queensland'],cam:CAM.sea(),at:()=>({x:W.shoreAt(W.home.z)-60,z:W.home.z}),say:[['Marco','The Gold Coast. Sun, surf, and a lot of people pretending to be rich.',4]]},
  {s:3.3,card:['Kai','Surfer'],at:()=>HH(0),cam:CAM.face(()=>HH(0)),say:[['Kai','I came here for the waves. I stayed because I am broke.',3.4]]},
  {s:3.3,card:['Jess','Driver'],at:()=>HH(1),cam:CAM.face(()=>HH(1),{a:-.42}),say:[['Jess','I drive. Fast, mostly. Do not ask about the speeding fines.',3.6]]},
  {s:3.3,card:['Marco','Mechanic'],at:()=>HH(2),cam:CAM.face(()=>HH(2)),say:[['Marco','I fix cars. And sometimes, other people\'s problems.',3.2]]},
  {s:2,begin(){C=breakfast()},at,cam:CAM.orbit(at,{r:3.7,a:2.75,y:1.55,look:1.05}),say:[['Jess','Your turn to pay for breakfast, Marco.',2.2],['Marco','My wallet is in the ute.',1.9]]},
  {s:1.8,at,cam:CAM.face(()=>HH(0),{a:.3}),say:[['Kai','It is always in the ute.',1.9]]},
  {s:3,at,cam:CAM.face(()=>HH(2),{d:1.8,a:.25}),say:[['Marco','That was the surf club. Somebody took their rent. Forty thousand dollars.',4]]},
  {s:2,at,cam:CAM.face(()=>HH(1),{a:-.3}),say:[['Jess','When is it due?',1.5]]},
  {s:3,at,cam:CAM.orbit(at,{r:3.4,a:-2.6,y:1.45,look:1.05}),say:[['Marco','In nine days. Then they lose the building.',2.8]]}]};
