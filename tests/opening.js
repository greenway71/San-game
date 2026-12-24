/* the opening of a new game: run by opening.mjs in the page */
const O=g.OPEN,S=g.story,H=g.life.heroes,L=[];let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;L.push((v?'ok    ':'FAULT ')+n+(x!==''?' ('+x+')':''))},go=n=>{for(let i=0;i<n*30;i++)g.step(1/30)},key=(c,v)=>g.keys[c]=v,wait=ms=>new Promise(r=>setTimeout(r,ms)),see=async k=>{g.settle(8);await snap(k)},J=S,$=q=>document.querySelector(q);
ok('a new game starts in the storm',O.on&&O.st=='drive'&&g.day.DAY.wet==1&&g.day.DAY.h>20);ok('nothing is saved yet',!g.readSave()&&localStorage.getItem('ride-cash')===null);
const v=H[1].ride,v0=[v.x,v.z];go(3);ok('the car drives by itself',v.v>15,Math.round(v.v*3.6)+' km/h');ok('police are behind',s.cops.filter(c=>Math.hypot(c.x-v.x,c.z-v.z)<60).length>=2);await see('a');
/* your own hands; the clock stands still so the chase does not end meanwhile */
const tk=O.tick;O.tick=function(dt){tk.call(this,dt);if(this.st=='drive')this.t=Math.min(this.t,8)};
key('KeyS',1);go(2);ok('the brake works',v.v<9,Math.round(v.v*3.6));key('KeyS',0);key('KeyW',1);key('KeyA',1);const h0=v.h;go(1.2);ok('steering works',Math.abs(v.h-h0)>.15,(v.h-h0).toFixed(2));key('KeyA',0);go(4);key('KeyW',0);let far0=0;for(let i=0;i<16;i++){const a=[v.x,v.z];go(.5);far0+=Math.hypot(v.x-a[0],v.z-a[1])}ok('it takes over again when you let go',far0>45,Math.round(far0)+' m');
{const a=[v.x,v.z];key('KeyW',1);key('KeyD',1);let far=0;for(let i=0;i<8;i++){go(1);far=Math.max(far,Math.hypot(v.x-a[0],v.z-a[1]))}key('KeyW',0);key('KeyD',0);ok('never stuck for long',far>12,Math.round(far)+' m')}
ok('nobody can lose',H[1].hp>0&&!s.out&&!s.arrest&&s.stars==3);g.streetKey('KeyF');go(.2);ok('no getting out',H[1].car==v);g.streetKey('Digit1');go(.1);ok('no switching',s.i==1);ok('no save while it runs',g.saveGame()===false&&!g.readSave());
O.tick=tk;
/* leaving in the middle, then playing again */
g.goHome();ok('back at the start: still a new game',$('#go').textContent=='Play'&&!g.readSave()&&!O.on&&!document.body.classList.contains('opening'),$('#go').textContent);ok('the weather is fine again',g.day.DAY.wet==0&&g.day.DAY.h<9);ok('everybody is home',H.every(f=>!f.hide&&!f.car&&Math.abs(f.x)<1e4));
$('#go').onclick();go(1);ok('Play starts it again',O.on&&O.st=='drive');
/* the menu: another mission instead */
g.openMenu(1);g.playChapter(1);go(1);ok('a chapter from the menu ends it',!O.on&&S.on&&S.job.id!='bag'&&g.day.DAY.wet<.1&&$('#open').className=='',S.job.name);S.drop();g.goHome();const c1=$('#go').textContent;ok('then there is a save',c1=='Continue',c1);$('#go').onclick();go(.5);ok('a saved game goes on without the opening',!O.on);
g.freshStart();go(1);ok('New game plays it again',O.on&&O.st=='drive');
/* to the end */
go(28);ok('then the clip',O.st=='clip'&&/clip/.test($('#open').className),$('#open').className);go(1);ok('Marco speaks',/Don't come back/.test($('#open p').textContent));go(4.4);ok('then the title',O.st=='title'&&$('#open').className=='title');ok('the storm is over',g.day.DAY.wet==0&&!s.cops.length&&s.stars==0);go(4.6);ok('then nine days earlier',!!S.film&&$('#card b').textContent=='Nine days earlier',$('#card b').textContent);
let t=0;while(S.film&&t<60){g.step(1/30);t+=1/30}ok('the morning is short',t<40,t.toFixed(0)+' s');go(.3);ok('now you play Marco',!O.on&&s.i==2&&!H[2].car&&s.cash==100&&!s.bot&&!S.on);ok('chapter 1 waits',/^Chapter 1/.test($('#obj').textContent));ok('saved',!!g.readSave());ok('nobody stays hidden',H.every(f=>!f.hide&&f.act=='stand')&&!document.body.classList.contains('film'));ok('the Stop button is back',$('#quit').textContent=='Stop mission');await see('b');
/* skipping everything */
g.freshStart();go(1);O.skip();ok('skip the chase',O.st=='title');go(.7);O.skip();ok('skip the title',O.st=='film');go(1);O.skip();ok('skip the morning',!O.on&&s.i==2);go(1);
/* a missing clip shows the picture */
g.freshStart();O.vid.removeAttribute('src');O.vid.load();go(28.6);ok('no clip: the picture instead',$('#open').className=='clip'&&O.img.naturalWidth>0,O.img.naturalWidth);O.skip();go(1);O.skip();go(1);O.skip();
/* chapter 1 begins as before */
const p=H[2],d=S.goal;p.x=d.x;p.z=d.z;go(.5);ok('walking into the light starts chapter 1',S.on&&!!S.film,S.job?.name);S.skipFilm();go(1);if(S.film){go(1);S.skipFilm()}go(.5);ok('and it can be played',S.on&&/ute/.test($('#obj').textContent),$('#obj').textContent);
return L.join('\n')+'\n'+(bad?bad+' FAULTS':'all good, '+L.length+' checks');
