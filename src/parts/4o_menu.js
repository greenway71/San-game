/* ===== 4o. SAVED GAME, PAUSE MENU AND THE WAY BACK TO THE START =====
   One save, kept in this browser. It is written while you play, after missions, when the tab is hidden and from the menu.
   Everything read from it is checked first, so a damaged or old save can never stop the game from starting. */
const SAVE_V=1,fin=(v,a,b,d)=>typeof v=='number'&&Number.isFinite(v)?clamp(v,a,b):d,money=n=>'$'+n.toLocaleString('en-AU'),whole=(v,a,b,d)=>Math.round(fin(v,a,b,d));
const SET={sound:fin(store('sound'),0,1,1),music:fin(store('music'),0,1,1),zoom:[.75,1,1.45].includes(store('zoom'))?store('zoom'):1,quality:[0,1,2].includes(store('quality'))?store('quality'):null};
const RIDE_OPEN=false;   // the timed bike ride is hidden for now: true puts it back in the menu
const STAT0={walk:0,drive:0,ride:0,time:0,caught:0},stat={...STAT0};
const placeKey=()=>cur+(W.isSketch?'-s':''),sidesDone=()=>SIDES.filter(q=>store('side-'+q.id)).map(q=>q.id);
function spotOf(o){return o&&Math.abs(fin(o.x,-1e4,1e4,1e9))<1e4&&Math.abs(fin(o.z,-1e4,1e4,1e9))<1e4?{x:o.x,z:o.z,h:fin(o.h,-1e4,1e4,0)}:null}
/* returns the save with every part checked, or null */
function readSave(){
  const q=store('save');J.badSave=false;let there=false;try{there=localStorage.getItem('ride-save')!==null}catch{}
  if(!q||typeof q!='object'||Array.isArray(q)||q.v!==SAVE_V||!PLACES[q.map]){J.badSave=there;return null}
  const places={},P=q.places&&typeof q.places=='object'?q.places:{};for(const id in PLACES)for(const k of[id,id+'-s']){const p=P[k];if(!p||typeof p!='object')continue;const three=L=>[0,1,2].map(n=>spotOf(Array.isArray(L)?L[n]:null));places[k]={who:whole(p.who,0,2,2),men:three(p.men),rides:three(p.rides),finds:Array.isArray(p.finds)?p.finds.filter(n=>typeof n=='string').slice(0,99):[],cars:garageRead(p.cars)}}
  const st={...STAT0};for(const k in st)st[k]=fin(q.stats?.[k],0,1e9,0);
  return{v:SAVE_V,at:fin(q.at,0,9e15,0),map:q.map,cash:whole(q.cash,0,1e12,0),story:whole(q.story,0,CHAPTERS.length,0),sides:SIDES.map(s=>s.id).filter(id=>Array.isArray(q.sides)&&q.sides.includes(id)),radio:whole(q.radio,0,STATIONS.length,0),quality:[0,1,2].includes(q.quality)?q.quality:null,busy:typeof q.busy=='string'?q.busy.slice(0,60):'',guns:q.guns&&typeof q.guns=='object'?q.guns:null,shop:q.shop&&typeof q.shop=='object'?q.shop:null,places,stats:st}}
const oldGame=()=>!!(store('cash')||store('story')||sidesDone().length);   // progress kept by versions before this one
let savedT=0,signT;
function saveSign(t){const s=$('#saving');s.lastChild.textContent=t;s.classList.add('on');clearTimeout(signT);signT=setTimeout(()=>s.classList.remove('on'),t=='Saving'?1500:4000)}
/* write everything down; true if the browser really kept it */
function saveGame(){
  if(!life||!W?.spots||mode=='intro'||OPEN.on)return false;savedT=0;const old=J.saved,s=street,k=placeKey(),places={...old?.places},r1=v=>Math.round(v*10)/10,put=(o,home)=>{const q=Math.abs(o.x)<1e4&&Number.isFinite(o.x+o.z)?o:home;return{x:r1(q.x),z:r1(q.z),h:+(fin(q.h,-1e4,1e4,0)%TAU).toFixed(2)}};
  const finds=W.finds.filter(f=>f.got).map(f=>f.name);if(s.on)places[k]={who:s.swap&&!s.swap.done?s.swap.to:s.i,men:life.heroes.map(f=>put(f==me()&&SF.on?SF.home:f.car||f,{x:f.home.px,z:f.home.pz,h:f.home.h})),rides:life.heroes.map(f=>life.extraCars.includes(f.ride)&&f.ride.hp>0&&!f.ride.gone?put(f.ride,f.home):null),finds,cars:garageSave()};else if(places[k])places[k].finds=finds;
  J.saved={v:SAVE_V,at:Date.now(),map:cur,cash:s.on?s.cash:old?.cash??cashNow(),story:J.done(),sides:sidesDone(),radio:radio.n,quality:SET.quality,busy:s.on&&J.on&&!J.over&&J.job?J.job.name:'',guns:s.on?gunsSave():old?.guns||null,shop:s.on?perkSave():old?.shop||null,places,stats:{...stat}};
  store('save',J.saved);store('cash',J.saved.cash);const ok=store.ok;saveSign(ok?'Saving':'This browser cannot keep a save');if(!ok)J.noSave=true;return ok}
const POCKET=100,cashNow=()=>Math.max(0,Math.round(+(J.saved?.cash??store('cash')??POCKET))||0);   // a new game starts with some money for the shops
/* called every frame of real play: counts distance, and saves by itself */
let lastAt=null,wasOut=false,quietFail=0;
function saveStep(dt){
  if(!playing()||!life)return;stat.time+=dt;savedT+=dt;const s=street,at=[bike.x,bike.z];if(lastAt&&mode=='ride'&&!SF.on&&!story.film&&!s.swap){const d=Math.hypot(at[0]-lastAt[0],at[1]-lastAt[1]);if(d<4)stat[!s.on?'ride':me().car?'drive':'walk']+=d}lastAt=at;
  if(!!s.out!=wasOut){wasOut=!!s.out;if(wasOut)stat.caught++}
  if(mode!='ride'||J.noSave&&savedT<300)return;if(savedT>30||savedT>4&&s.on&&s.cash!==J.saved?.cash&&!s.out)saveGame()}
/* wipe the progress; best times and settings stay */
function wipeSave(){for(const k of['save','cash','story',...SIDES.map(s=>'side-'+s.id)])forget(k);J.saved=null;J.badSave=false;J.ch=0;Object.assign(stat,STAT0);street.cash=POCKET;gunsLoad(null);perkLoad(null);if(W)for(const f of W.finds)f.got=false}

/* ---- putting people back where they were ---- */
/* the closest place to stand: not inside a building, in the sea, on the road, or against a wall or a car */
function standable(x,z){if(Math.abs(x)>W.hx-24||Math.abs(z)>W.hz-24||W.inside(x,z)||W.wet(x,z)||W.shoreAt(z)-x<3)return false;const r=W.near(x,z,q=>q.k>=2);if(r&&r.edge<.3)return false;let ok=true;walls(x,z,.45,()=>ok=false);if(ok)carsNear(x,z,6,u=>{if(!u.gone)for(const[o,R0]of circles(u))if(Math.hypot(u.x+Math.sin(u.h)*o-x,u.z+Math.cos(u.h)*o-z)<R0+.45)ok=false});return ok}
function safeSpot(x,z){if(standable(x,z))return{x,z};for(let d=1.2;d<260;d+=d<20?1.2:4){const n=Math.min(40,8+Math.round(d*1.5));for(let i=0;i<n;i++){const a=i/n*TAU,X=x+Math.sin(a)*d,Z=z+Math.cos(a)*d;if(standable(X,Z)&&(W.sand(X,Z)||(W.near(X,Z,r=>r.k>=2||r.mall)?.edge??99)<9))return{x:X,z:Z}}}return null}
function putBack(p){
  life.heroes.forEach((f,n)=>{const r=p.rides[n],v=f.ride;if(r&&Math.abs(r.x)<W.hx-24&&Math.abs(r.z)<W.hz-24&&!W.inside(r.x,r.z)&&!W.wet(r.x,r.z)){clearLot(r.x,r.z,5.5);Object.assign(v,{x:r.x,z:r.z,h:r.h,vx:0,vz:0,v:0,w:0,rx:0,rz:0,steer:0,y:ground(r.x,r.z)})}});
  life.heroes.forEach((f,n)=>{const m=p.men[n],q=m&&safeSpot(m.x,m.z);if(q){f.x=q.x;f.z=q.z;f.h=m.h;f.car=null;f.hide=false;f.act='stand';f.go=0;f.y=f.gy=ground(q.x,q.z)}});street.i=p.who}

/* ---- sound off while the game stands still ---- */
let hush=false;
function quiet(){const q=menu.on||document.hidden||mode=='intro';if(ac)try{(q?ac.suspend?.():ac.resume?.())?.catch?.(()=>{})}catch{}
  if(q!==hush){hush=q;for(const e of[radio.el,themeEl])if(e?.src){if(q){e.held=!e.paused;e.pause()}else if(e.held){e.held=false;e.play().catch(()=>{})}}}}
/* engines, sirens and city sounds down to nothing, so none of them is still running at the next start */
function silence(){if(!ac)return;const L=[surf,wind,town,eng?.g,eng?.sg,eng?.kg,sHiss?.h.g,sHiss?.r.g,...Object.values(bed||{}).map(p=>p?.g)];for(const g of L)if(g?.gain)try{g.gain.cancelScheduledValues(0);g.gain.value=0;g.gain.was=0}catch{}for(const e of[radio.el,themeEl])if(e){e.pause();e.held=false}radio.on=false;themeOn=false;stopVoice()}
const loudness=()=>{if(ac?.master)ac.master.gain.value=SET.sound;for(const e of[radio.el,themeEl])if(e)e.muted=!SET.music};

/* ---- back to the start, and starting things from the menu ---- */
const playing=()=>mode=='ride'||mode=='land';
function letGo(){for(const k in keys)keys[k]=0;Object.assign(stick,{x:0,y:0,gas:0,brake:0,run:0});pad.fast=0;drag=null;touch={x:0,y:0};fingers.clear();$('#nub').style.display='none'}
/* the browser gives the mouse back when Esc is pressed and does not tell the game about the key: losing the mouse opens the menu, unless the game itself let go */
let meant=false;function freeMouse(){if(document.pointerLockElement){meant=true;document.exitPointerLock()}}
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement){meant=false;return}if(meant){meant=false;return}if(street.on&&!SF.on&&$('#big').style.display!='grid')openMenu(0,true)});
function goHome(save=true){
  if(save)saveGame();if(menu.on)closeMenu();if(SF.on)surfClose();if($('#big').style.display=='grid')toggleMap();clearRace();leaveStreet();letGo();if(life)life.extraCars=life.extraCars.filter(v=>v.own);
  mode='intro';Object.assign(bike,{v:0,flip:0,steer:0,lean:0});look=pitch=0;$('#hud').style.display='none';rigEl.style.display='none';$('#toast').style.opacity=0;$('#intro').style.display='';$('#intro').scrollTop=0;document.body.classList.remove('playing');lastAt=null;silence();quiet();fresh=true;nearAt.x=wideAt.x=undefined;if(life)life.first=true;startRow()}
/* make sure we are on the street, whatever was going on before */
function toStreet(){closeMenu(true);if(!street.on){clearRace();enterStreet();arrive()}else if(mode=='land')arrive();J.drop()}
function playChapter(i){toStreet();J.ch=i;J.play(CHAPTERS[i])}
function placeAt(o){const p=me();if(p.car){p.car.driver=null;p.car=null}p.hide=false;p.act='stand';p.down=0;p.hp=100;if(o.job.id=='beach'||o.job.id=='surf'){const q=safeSpot(o.x,o.z)||o;p.x=q.x;p.z=q.z;p.go=0;p.y=p.gy=ground(q.x,q.z)}else seat(o.P);focus(true)}
function playSide(o){toStreet();placeAt(o);J.play(o.job,o)}
function playSurf(){toStreet();const L=surfSpots();if(!L.length)return;const o=L.reduce((a,b)=>far2(b,bike)<far2(a,bike)?b:a);placeAt({job:SURFJOB,x:o.x-3,z:o.z});surfOpen()}
function playRide(){closeMenu();if(street.on)saveGame();leaveStreet();silence();if(!startRace())return;ac?.resume?.();arrive()}
function again_(){if(race)return playRide();const j=J.job;if(!J.on||!j)return;const o=W.sides.find(q=>q.job==j);o?playSide(o):playChapter(CHAPTERS.indexOf(j))}
async function loadLast(){const s=readSave();if(!s)return;goHome(false);J.saved=s;Object.assign(stat,s.stats);setRadio(s.radio);setQuality(s.quality);if(s.map!=cur){await choose(s.map);if(cur!=s.map||$('#go').disabled)return}$('#go').onclick()}
function freshStart(){if(mode!='intro')goHome(false);wipeSave();if(typeof dayReset=='function')dayReset();startRow();$('#go').onclick()}
const askNew=()=>ask('Start a new game?','Your cash, chapters, side jobs and places go back to the beginning. Best times and settings stay.','Start again',freshStart);
/* the buttons on the start screen */
const whenText=t=>{const d=new Date(t),n=new Date(),day=d.toDateString()==n.toDateString()?'today':d.toLocaleDateString('en-AU',{day:'numeric',month:'long'});return day+' at '+d.toLocaleTimeString('en-AU',{hour:'numeric',minute:'2-digit'})};
function startRow(){
  J.saved=readSave();const s=J.saved,has=!!s||oldGame(),p=s?.places[s.map];if(s)Object.assign(stat,s.stats);J.ch=J.next();$('#go').textContent=has?s&&s.map!=cur?'Continue in '+PLACES[cur].name:'Continue':'Play';$('#newGame').style.display=has?'':'none';document.body.classList.toggle('hasSave',has);
  $('#saveT').textContent=s?`${p?CREW[p.who].name+' in ':''}${PLACES[s.map].name}, ${money(s.cash)}, ${J.done()} of ${CHAPTERS.length} chapters done. Saved ${whenText(s.at)}.${s.busy?` You were playing ${s.busy}: start it again when you like.`:''}`:J.badSave?'The last save could not be read. '+(has?'Your cash and chapters are still here.':'You can start a new game.'):has?`${money(cashNow())}, ${J.done()} of ${CHAPTERS.length} chapters done.`:''}
$('#newGame').onclick=askNew;

/* ---- one question, yes or no ---- */
let askF=null,askFrom=null;
function ask(t,why,yes,fn){askFrom=document.activeElement;askF=fn;$('#ask h2').textContent=t;$('#ask p').textContent=why;$('#askYes').textContent=yes;$('#ask').style.display='grid';$('#askNo').focus()}
function answer(v){const f=askF;askF=null;$('#ask').style.display='none';if(v)f?.();else askFrom?.focus?.()}
$('#askYes').onclick=()=>answer(true);$('#askNo').onclick=()=>answer(false);

/* ---- the menu ---- */
function goals(){const L=[];for(const v of life?.craft||[]){if(v==me().car)continue;if(v.kind==HELI)L.push({name:'Helicopter',line:'Fly over the towers. It can land on open ground, on water and on the yacht.',x:v.x,z:v.z});else if(v.kind==BOAT)L.push({name:v.at==W.craftAt.sea?'Speedboat at the beach':'Speedboat on the river',line:v.at==W.craftAt.sea?'Lies on the sand at the water. Ride out to the yacht.':'Tied up at a small jetty.',x:v.x,z:v.z})}for(const c of W.gangs||[])L.push({name:c.name,line:c.done?'Clear for now. They come back later.':`${c.id=='den'?'A gang on a street corner':'Gang guards on a yacht off the beach. Come by boat or helicopter'}. Their cash case holds ${money(c.pay)}.`,x:c.x,z:c.z,tip:c.id=='yacht'?'Take a speedboat or the helicopter':''});return L}
const menu={on:false,tab:0,redraw:0,lock:false,at:0,map:null},mEl=$('#menu'),mBody=$('#mBody');
const row=(id,name,line,o={})=>`<button class="mRow" data-do="${id}"${o.off?' disabled':''}><b>${name}</b><span>${line}</span>${o.tag?`<i>${o.tag}</i>`:''}</button>`,pick=(id,t,L,v)=>`<div class="opt" role="group" aria-label="${t}"><span>${t}</span><div>${L.map(([x,n])=>`<button data-set="${id}" data-v="${x}" aria-pressed="${x===v}">${n}</button>`).join('')}</div></div>`;
const facts=(t,L)=>`<section><h3>${t}</h3><dl>${L.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>`,kmText=m=>m<1000?Math.round(m)+' m':(m/1000).toFixed(1)+' km',spanText=s=>s<3600?Math.floor(s/60)+' min':Math.floor(s/3600)+' h '+Math.floor(s%3600/60)+' min';
const jobTime=id=>{const t=store('job-'+cur+(id=='bag'?'':'-'+id));return Number.isFinite(t)?clockText(t):'Not yet'};
const HELP=[['On foot',[['W A S D','walk'],['Mouse','look around (click the picture first)'],['Shift','run'],['Space','jump'],['X or click','shove'],['Tab or wheel','take out a gun, next gun'],['Click','shoot, with a gun in your hand'],['Right click','hold to aim'],['R','reload'],['C','take cover or stand up'],['Z','use a first aid kit'],['F','get in a car, boat or helicopter, or on a motorbike'],['1 2 3','change to Kai, Jess or Marco'],['G','start the job or open the shop you are standing at']]],['In a car',[['W and S','gas and brake'],['A and D','steer'],['Space','handbrake'],['F','get out'],['V','camera distance'],['C','look back'],['H','horn'],['R','next radio station']]],['Flying and boats',[['Space','helicopter up'],['Shift','helicopter down'],['W and S','fly forward and back, or gas and brake'],['A and D','turn'],['F','get out: land first, or stop at a beach, a jetty or the yacht']]],['Anywhere',[['P or Esc','this menu'],['M','map'],['J','stop a mission'],['Space','skip a film scene'],['Q','picture quality']]],['Bike ride',[['W A S D','pedal, steer and brake'],['Shift','sprint'],['R','turn around'],['T','start the ride again'],['B','bell']]]];
const HELPT=[['Your thumbs',[['Left side','drag to walk or steer'],['Right side','drag to look around'],['Run, Jump','on foot'],['Gas, Brake','in a car'],['Get in, Get out','cars, motorbikes, boats and the helicopter'],['Up, Down','in the helicopter. Drag left to fly'],['Hands','take out a gun, next gun'],['Fire','hold to shoot. It turns to the nearest target']]],['On the screen',[['Menu','top right corner'],['Round map','tap to open the big map'],['Kai, Jess, Marco','tap to change person'],['Blue message','tap to start that job'],['Radio name','tap for the next station'],['Stop mission','leave a mission'],['Skip','leave a film scene']]],['Bike ride',[['Drag','steer (it pedals by itself)'],['Stop, Turn','brake, turn around'],['Hold to sprint','go faster']]]];
const TABS=[
  ['Map',()=>{mBody.innerHTML=`<div id="mMap"><canvas></canvas><div><p id="mapSay">${street.on?story.on?'The yellow line shows where the mission goes.':'Pick a spot to set a route.':race&&!race.done?'The green line is your route.':'Pick a spot to jump there.'}</p><ul>${(street.on?[['#141a22','You'],['#ffc400',story.on?'Mission':'Next chapter'],...story.on?[]:[['#1f8fff','Side job'],['#19d3c5','Surfing'],['#ff7a1a','Gun dealer'],['#2fbf5b','Car dealer'],['#f4f5f2','Helicopter'],['#7fd4ff','Speedboat'],[GANGCOL,'Gang'],['#8b5cf6','Landmark'],['#0fa39c','Landmark found']],...street.pin?[['#e83e8c','Your route']]:[]]:[['#141a22','You'],['#ff5a36',race&&!race.done?'Arch':'Tower']]).map(([c,n])=>`<li style="--c:${c}">${n}</li>`).join('')}</ul>${street.pin?'<button data-do="unpin">Clear the route</button>':''}</div></div>`;menuMap()}],
  ['Missions',()=>{const d=J.done(),at=J.on&&!J.over?J.job:null,best=id=>{const t=jobTime(id);return t=='Not yet'?'':'Best '+t};
    mBody.innerHTML=(at||race?`<section><h3>Now</h3>${row('restart',at?at.name:'Timed bike ride',at?'Start it again from the beginning.':'Start again from the first arch.',{tag:'Restart'})}${at?row('stop','Stop '+at.name,'Go back to walking around.',{tag:'Stop'}):''}</section>`:'')
      +`<section><h3>Story</h3>${CHAPTERS.slice(0,d+1).map((c,i)=>row('ch'+i,`${i+1}. ${c.name}`,`${c.line} You play ${CREW[c.who].name}. ${best(c.id)}`,{tag:i<d?'Done':'Start'})).join('')}${d+1<CHAPTERS.length?'<p>The next chapter opens when you finish this one.</p>':''}</section><section><h3>Side jobs</h3>${(W.sides||[]).map((o,i)=>row('side'+i,o.job.name,`${o.job.line} ${money(o.job.pay)}. ${best(o.job.id)}`,{tag:store('side-'+o.job.id)?'Done':'Start'})).join('')}</section><section><h3>Dealers</h3>${(W.deals||[]).map((o,i)=>row('deal'+i,o.d.name,o.i?'Buy a car or a motorbike, or sell the one you drive there.':'Guns and bullets, from the back of a ute.',{tag:'Set route',off:!street.on||!!at})).join('')}</section><section><h3>Air, water and the Undertow</h3>${goals().map((o,i)=>row('goal'+i,o.name,o.line,{tag:'Set route',off:!street.on||!!at})).join('')}</section><section><h3>Sport</h3>${row('surf','Barrel Run',surfSpots().length?'Surf the big wave. Win up to $2,000.':'No surf in this suburb.',{off:!surfSpots().length,tag:'Start'})}${!RIDE_OPEN?'':row('ride','Timed bike ride',findRun()?`Eight arches, one clock. ${bestRide()?'Best '+clockText(bestRide().t):''}`:'No ride in this suburb.',{off:!findRun(),tag:'Start'})}</section>`}],
  ['Stats',()=>{const b=bestRide(),top=store('surfTop'),got=W.finds.filter(f=>f.got).length,cash=street.on?street.cash:cashNow();mBody.innerHTML='<div class="cols">'+facts('Progress',[['Cash',money(cash)],['Chapters',`${J.done()} of ${CHAPTERS.length}`],['Side jobs',`${sidesDone().length} of ${SIDES.length}`],['Landmarks here',`${got} of ${W.finds.length}`],['Time played',spanText(stat.time)]])+facts('Distance',[['On foot',kmText(stat.walk)],['Driving',kmText(stat.drive)],...RIDE_OPEN?[['Cycling',kmText(stat.ride)]]:[],['Knocked out or caught',stat.caught]])+facts(`Best in ${PLACES[cur].name}`,[...RIDE_OPEN?[['Timed bike ride',b?clockText(b.t):'Not yet']]:[],...CHAPTERS.slice(0,J.done()+1).map(c=>[c.name,jobTime(c.id)]),...SIDES.map(c=>[c.name,jobTime(c.id)])])+facts('Surfing',[['Best wave',Number.isFinite(top)&&top?top.toFixed(2)+' of 10':'Not yet']])+'</div>'}],
  ['Settings',()=>{mBody.innerHTML=`<section class="mSet">${pick('sound','Game sound',[[0,'Off'],[.4,'Low'],[1,'Full']],SET.sound)}${pick('music','Music',[[0,'Off'],[.4,'Low'],[1,'Full']],SET.music)}${pick('radio','Car radio',[...STATIONS.map((s,i)=>[i,s.name]),[STATIONS.length,'Off']],radio.n)}${pick('zoom','Camera',[[.75,'Close'],[1,'Normal'],[1.45,'Far']],SET.zoom)}${pick('quality','Picture',[['auto','Automatic'],[0,'Low'],[1,'Standard'],[2,'High']],SET.quality??'auto')}<p>These are kept for next time.</p></section>`}],
  ['Controls',()=>{mBody.innerHTML='<div class="cols">'+(isTouch()?HELPT:HELP).filter(([t])=>t!='Bike ride'||race).map(([t,L])=>`<section><h3>${t}</h3><dl class="keys">${L.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>`).join('')+'</div>'}],
  ['Game',()=>{const s=J.saved,at=J.on&&!J.over?J.job:null;mBody.innerHTML=`<section>${row('resume','Back to the game','Carry on where you stopped.')}${row('save','Save game',s?`Last saved ${whenText(s.at)}. The game also saves by itself.`:'Kept in this browser, on this device.')}${row('load','Load last save',s?`Go back to ${whenText(s.at)}.`:'There is no save yet.',{off:!s})}${at||race?row('restart',`Restart ${at?at.name:'the bike ride'}`,'Start it again from the beginning.'):''}${row('new','New game','Start from the beginning. It asks you first.')}${row('home','Back to the start screen',at?'Your game is saved. The mission stops.':'Your game is saved. You can choose another suburb there.')}</section>`}]];
$('#mTabs').append(...TABS.map(([n],i)=>{const b=document.createElement('button');b.textContent=n;b.dataset.tab=n;b.setAttribute('role','tab');b.onclick=e=>{const same=menu.tab==i;showTab(i);if(e.detail==0&&same)mItems()[0]?.focus()};return b}));
function menuMap(){const C=$('#mMap canvas');if(!C)return;const side=$('#mMap>div').getBoundingClientRect(),B=mBody.getBoundingClientRect(),wide=B.width>640,pad2=parseFloat(getComputedStyle(mBody).paddingLeft)*2;if(street.on){street.gpsT=0;gps(0)}menu.map=drawBig(C,Math.max(160,B.width-pad2-(wide?210:0)),Math.max(150,B.height-(wide?20:side.height+30)));
  C.onclick=e=>{const t=mapPick(menu.map,C,e);if(t=='jump')return closeMenu(true);if(!t)return;showTab(0);$('#mapSay').textContent=t}}
function showTab(i){menu.tab=(i+TABS.length)%TABS.length;[...$('#mTabs').children].forEach((b,k)=>b.setAttribute('aria-selected',k==menu.tab));TABS[menu.tab][1]();mBody.scrollTop=0;mBody.dataset.tab=TABS[menu.tab][0];say('')}
const say=t=>$('#mSay').textContent=t;
function openMenu(tab=0,lost=false){
  if(DEAL.on){closeDeal();return}if(menu.on||!playing()||SF.on)return;if($('#big').style.display=='grid')toggleMap();menu.lock=lost||!!document.pointerLockElement;menu.on=true;menu.at=lost?performance.now():0;freeMouse();letGo();document.body.classList.add('menu');
  const p=street.on?CREW[street.i].name:'Bike ride';$('#mWho').textContent=`${p}, ${PLACES[cur].name}`;$('#mCash').textContent=money(street.on?street.cash:cashNow());quiet();showTab(tab);$('#mTabs').children[menu.tab].focus()}
function closeMenu(mouse){if(!menu.on)return;menu.on=false;letGo();document.body.classList.remove('menu');mBody.replaceChildren();document.activeElement?.blur?.();fresh=true;quiet();if(mouse===true&&menu.lock&&street.on&&!PHONE)try{canvas.requestPointerLock?.()?.catch?.(()=>{})}catch{}}
$('#menuB').onclick=()=>{$('#menuB').blur();openMenu()};$('#mBack').onclick=()=>closeMenu(true);
const setRadio=n=>{const r=radio;if(r.on&&r.el){const q=r.state[r.n];if(q)q.t=r.cut?0:r.el.currentTime;r.el.pause();r.el.held=false;r.on=false}r.n=n;store('radio',n)};
function setQuality(v){SET.quality=v;store('quality',v);auto=v===null;const q=v===null?Math.max(1,quality):v;if(q!=quality){quality=q;size()}}
mBody.onclick=e=>{const b=e.target.closest('button');if(!b)return;const{do:d,set,v}=b.dataset;
  if(set){const n=v=='auto'?null:/^[\d.]+$/.test(v)?+v:v;if(set=='sound'||set=='music'){SET[set]=n;store(set,n);loudness()}else if(set=='radio')setRadio(n);else if(set=='light')lightTo(n);else if(set=='rain')weather(!!n);else if(set=='zoom'){SET.zoom=street.zoom=n;store('zoom',n)}else if(set=='quality')setQuality(n);menu.redraw=10;for(const o of b.parentElement.children)o.setAttribute('aria-pressed',o==b);return}
  const n=+d?.replace(/\D/g,''),home=()=>goHome();
  if(d=='resume')closeMenu(true);else if(d=='save'){const ok=saveGame();showTab(menu.tab);say(ok?'Saved. You can close the game now.':'This browser does not let the game keep a save. A private window or blocked storage does that.');mBody.querySelector('[data-do=save]')?.focus()}
  else if(d=='load')ask('Load the last save?',`You go back to ${whenText(J.saved.at)}. Anything after that is lost.`,'Load it',loadLast);else if(d=='new')askNew();
  else if(d=='home')J.on&&!J.over||race&&!race.done?ask('Back to the start screen?',race?'This ride stops. Your best time stays.':'The mission stops. You can start it again any time.','Go back',home):home();
  else if(d=='restart')again_();else if(d=='stop'){closeMenu(true);J.drop();toast('Mission stopped','Start it again any time from its light')}else if(d=='unpin'){street.pin=null;street.way=story.goal;showTab(0)}
  else if(/^deal\d/.test(d)){const o=W.deals[n];street.pin={x:o.x,z:o.z};street.way=street.pin;street.gpsT=0;closeMenu(true);toast(o.d.name,'Follow the yellow line on the map')}else if(/^goal\d/.test(d)){const o=goals()[n];street.pin={x:o.x,z:o.z};street.way=street.pin;street.gpsT=0;closeMenu(true);toast(o.name,o.tip||'Follow the yellow line on the map')}else if(d=='surf')playSurf();else if(d=='ride')playRide();else if(/^ch\d/.test(d))playChapter(n);else if(/^side\d/.test(d))playSide(W.sides[n])};

/* arrow keys: move to the closest button that way */
const mItems=(all=askF?$('#ask'):mBody)=>[...all.querySelectorAll('button:not(:disabled)')].filter(b=>b.getClientRects().length);
function nudge(dx,dy){const a=document.activeElement,tab=$('#mTabs').children[menu.tab],L=mItems(),to=b=>{b.focus();b.scrollIntoView({block:'nearest'})};
  if(!askF&&(!mBody.contains(a)||!L.includes(a))){if(dx){showTab(menu.tab+dx);$('#mTabs').children[menu.tab].focus()}else if(dy>0)L.length?to(L[0]):mBody.scrollBy(0,90);else if(mBody.scrollTop>0)mBody.scrollBy(0,-90);else tab.focus();return}
  const r=a.getBoundingClientRect(),cx=(r.left+r.right)/2,cy=(r.top+r.bottom)/2;let best=null,bs=1e9;for(const b of L){if(b==a)continue;const q=b.getBoundingClientRect(),x=(q.left+q.right)/2-cx,y=(q.top+q.bottom)/2-cy;if(dx){if(x*dx<4||Math.abs(y)>r.height*.7)continue}else if(y*dy<r.height*.4)continue;const s=dx?Math.abs(x)+Math.abs(y)*3:Math.abs(y)*3+Math.max(0,q.left-cx,cx-q.right);if(s<bs){bs=s;best=b}}
  if(best)to(best);else if(!askF&&dy<0){mBody.scrollTop=0;tab.focus()}}
addEventListener('keydown',e=>{const c=e.code;if(e.ctrlKey||e.metaKey||e.altKey)return;if(!menu.on&&!askF){
    if((c=='Escape'||c=='KeyP')&&!e.repeat&&playing()&&!SF.on&&!(c=='Escape'&&$('#big').style.display=='grid')){e.preventDefault();e.stopImmediatePropagation();openMenu()}return}
  const go={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]}[c];e.stopImmediatePropagation();
  if(go){e.preventDefault();nudge(...go)}else if(e.repeat){if(c=='Enter')e.preventDefault()}else if(c=='Escape'||c=='KeyP'){e.preventDefault();if(askF)answer(false);else if(performance.now()-menu.at>250)closeMenu(true)}else if(!askF&&(c=='KeyQ'||c=='KeyE')){showTab(menu.tab+(c=='KeyE'?1:-1));$('#mTabs').children[menu.tab].focus()}},true);
addEventListener('resize',()=>{if(menu.on){menu.redraw=8;if(menu.tab==0)requestAnimationFrame(menuMap)}});
/* leaving the page or switching to another app: save, stop the clock, be quiet */
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing()){saveGame();if(SF.on)pauseSurf(true);else openMenu()}quiet()});
addEventListener('pagehide',()=>{if(playing())saveGame()});
