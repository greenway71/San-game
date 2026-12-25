/* the opening of a new game: run by opening.mjs in the page */
const O=g.OPEN,S=g.story,H=g.life.heroes,L=[];let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;L.push((v?'ok    ':'FAULT ')+n+(x!==''?' ('+x+')':''))},go=n=>{for(let i=0;i<n*30;i++)g.step(1/30)},see=async k=>{g.settle(8);await snap(k)},$=q=>document.querySelector(q),D=g.day.DAY;
const dry=()=>D.wet==0&&D.h>7&&D.h<11&&!s.stars&&!s.cops.length;
ok('a new game starts with the title',O.on&&O.st=='title'&&$('#open').className=='title',O.st);ok('no rain, no night, no police',dry(),`${D.h.toFixed(1)} h, wet ${D.wet}`);ok('nothing is saved yet',!g.readSave()&&localStorage.getItem('ride-cash')===null);ok('no old clip on the page',!$('#open video')&&!$('#open img'));
await new Promise(r=>setTimeout(r,1500));go(1);await see('title');const x0=H[2].x,z0=H[2].z;g.keys.KeyW=1;go(1);g.keys.KeyW=0;ok('nobody walks off behind the title',Math.hypot(H[2].x-x0,H[2].z-z0)<.5);
g.streetKey('KeyF');g.streetKey('Digit1');ok('no switching',s.i==2&&!H[2].car);ok('no save while it runs',g.saveGame()===false&&!g.readSave());
/* leaving in the middle, then playing again */
g.goHome();ok('back at the start: still a new game',$('#go').textContent=='Play'&&!g.readSave()&&!O.on&&!document.body.classList.contains('opening'),$('#go').textContent);ok('everybody is home',H.every(f=>!f.hide&&!f.car&&Math.abs(f.x)<1e4));
$('#go').onclick();go(1);ok('Play starts it again',O.on&&O.st=='title');
/* the menu: another mission instead */
g.openMenu(1);g.playChapter(1);go(1);ok('a chapter from the menu ends it',!O.on&&S.on&&S.job.id!='bag'&&$('#open').className=='',S.job.name);S.drop();g.goHome();const c1=$('#go').textContent;ok('then there is a save',c1=='Continue',c1);$('#go').onclick();go(.5);ok('a saved game goes on without the opening',!O.on);
/* a new game in the middle of a wet night with police behind */
g.weather(true);g.setLight('night');s.stars=3;go(2);g.freshStart();go(1);ok('New game plays it again, dry and bright',O.on&&O.st=='title'&&dry(),`${D.h.toFixed(1)} h, wet ${D.wet}, ${s.stars} stars`);
/* to the end */
go(4);ok('then the morning',!!S.film&&O.st=='film'&&$('#card b').textContent!='Nine days earlier',$('#card b').textContent);go(1);await see('a');
let t=0,wet=0;while(S.film&&t<60){g.step(1/30);t+=1/30;if(!dry())wet++}ok('the morning is short',t<40,t.toFixed(0)+' s');ok('dry all the way',!wet);go(.3);ok('now you play Marco',!O.on&&s.i==2&&!H[2].car&&s.cash==100&&!S.on);ok('chapter 1 waits',/^Chapter 1/.test($('#obj').textContent));ok('saved',!!g.readSave());ok('nobody stays hidden',H.every(f=>!f.hide&&f.act=='stand')&&!document.body.classList.contains('film'));ok('the Stop button is back',$('#quit').textContent=='Stop mission');await see('b');
/* skipping everything */
g.freshStart();go(1);O.skip();ok('skip the title',O.st=='film');go(1);O.skip();ok('skip the morning',!O.on&&s.i==2);go(1);
/* chapter 1 begins as before */
const p=H[2],d=S.goal;p.x=d.x;p.z=d.z;go(.5);ok('walking into the light starts chapter 1',S.on&&!!S.film,S.job?.name);S.skipFilm();go(1);if(S.film){go(1);S.skipFilm()}go(.5);ok('and it can be played',S.on&&/ute/.test($('#obj').textContent),$('#obj').textContent);
return L.join('\n')+'\n'+(bad?bad+' FAULTS':'all good, '+L.length+' checks');
