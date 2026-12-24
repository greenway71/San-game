/* ===== 2c. THE DAY GOES BY =====
   Time of day and weather change on their own. A whole day takes about 22 minutes. The look at any hour is a blend of the two nearest
   looks in DAYKEYS, so the sun climbs, turns gold, sinks, and windows and street lamps come on one after another. Showers roll in and pass. */
const L0=LIGHTS,DAYKEYS=[
  [0,{...L0.night,dir:[.42,.60,-.55]}],[4.7,{...L0.night,dir:[.10,.55,-.75]}],
  [5.3,{dir:[-.10,.50,-.80],sun:'#8ea6dc',power:0,haze:'#6d6678',env:1.15,ex:1.25,gold:.45,night:.62}],
  [5.32,{dir:[.95,.20,-.26],sun:'#ff9a60',power:0,haze:'#6f6777',env:1.15,ex:1.25,gold:.47,night:.60}],
  [6.2,{...L0.sunrise,night:0}],[7.6,{...L0.day,night:0}],[12,{...L0.day,dir:[.12,.86,-.42],sun:'#fff0da',power:4.4,night:0}],[16,{...L0.day,dir:[-.66,.58,-.42],night:0}],
  [17.6,{dir:[-.86,.34,-.36],sun:'#ffb070',power:4.7,haze:'#e6bb98',env:.86,ex:1.08,gold:1,night:0}],
  [18.6,{dir:[-.94,.19,-.30],sun:'#ff8450',power:0,haze:'#75667a',env:1.1,ex:1.22,gold:.55,night:.58}],
  [18.62,{dir:[.80,.40,-.42],sun:'#8ea6dc',power:0,haze:'#74657a',env:1.12,ex:1.24,gold:.53,night:.60}],
  [19.5,{...L0.night,dir:[.62,.52,-.58]}],[24,{...L0.night,dir:[.42,.60,-.55]}]];
const HOUR={day:9,sunrise:6.2,night:21.5},LNOW={ex:1},DAY={h:9,wet:0,next:200,bake:0,near:0,wide:0,was:null,save:0},dA=new T.Color,dB=new T.Color,dV=new T.Vector3,dW=new T.Vector3;
/* put one moment of the day on screen: sun, haze, sky, lamps and how wet it is */
function skyAt(h,wet,snap){
  h=((h%24)+24)%24;let i=1;while(DAYKEYS[i][0]<h)i++;const[t0,a]=DAYKEYS[i-1],[t1,b]=DAYKEYS[i],k=clamp((h-t0)/(t1-t0),0,1),m=n=>lerp(a[n]||0,b[n]||0,k),nt=m('night'),gold=m('gold');
  LNOW.ex=m('ex')*(1+.12*wet*(1-nt));light=nt>.5?'night':gold>.5?'sunrise':'day';
  const move=dV.set(...a.dir).normalize().lerp(dW.set(...b.dir).normalize(),k).normalize();
  if(snap||DAY.near<=0){SUN.copy(move);LX.set(0,1,0).cross(SUN).normalize();LY.copy(SUN).cross(LX).normalize()}
  dA.set(a.sun).lerp(dB.set(b.sun),k).lerp(dB.set('#dfe6ee'),wet*(1-nt));for(const s of[sun,sun2,sun3]){s.color.copy(dA);s.intensity=m('power')*lerp(1,lerp(.13,.35,nt),wet)}
  HAZE.set(a.haze).lerp(dB.set(b.haze),k).lerp(dB.set('#8b949b').lerp(dA.set('#292b31'),nt),wet);scene.fog.color.copy(HAZE);scene.fog.density=lerp(lerp(.0003,.0006,nt),.0014,wet);
  NU.uNt.value=nt<.002?0:nt;NU.uWet.value=wet<.002?0:wet;U.gd.value=gold*(1-wet);if(MAT.signM)MAT.signM.emissiveIntensity=lerp(.35,1.9,nt);
  scene.environmentIntensity=m('env')*lerp(1,.86,wet*(1-nt))}
/* the light the sky throws on everything is worked out again only when it has changed enough */
function skyBake(){const q=[NU.uNt.value,NU.uWet.value,U.gd.value,SUN.x,SUN.y];if(DAY.was&&q.every((v,i)=>Math.abs(v-DAY.was[i])<(i>2?.05:.035)))return;DAY.was=q;bakeSky?.()}
function setLight(n){DAY.h=HOUR[n]??9;DAY.wet=raining?1:0;skyAt(DAY.h,DAY.wet,true);light=LIGHTS[n]?n:'day';DAY.was=null;skyBake()}
function dayLoad(){const s=store('sky');if(Number.isFinite(s?.h)){DAY.h=s.h;raining=!!s.wet;DAY.next=clamp(+s.next||120,20,400)}else{DAY.h=8.4;raining=false;DAY.next=260}DAY.wet=raining?1:0;skyAt(DAY.h,DAY.wet,true);DAY.was=null;skyBake()}
function dayReset(){DAY.h=8.4;raining=false;DAY.wet=0;DAY.next=260;DAY.was=null;skyAt(DAY.h,0,true);skyBake();dayKeep()}
function dayKeep(){if(OPEN.on)return;store('sky',{h:+DAY.h.toFixed(2),wet:raining,next:Math.round(DAY.next)})}
function dayStep(dt){
  if(SF.on){if(DAY.sf!==light){DAY.sf=light;setLight(light)}return}DAY.sf=null;      // surfing has its own choice of light
  if(mode=='intro')dt*=.25;const nt=NU.uNt.value;DAY.h=(DAY.h+dt/60*(nt>.9?1.45:DAY.h>4.6&&DAY.h<7||DAY.h>17&&DAY.h<19.6?.8:1))%24;
  if((DAY.next-=dt)<0){raining=!raining;DAY.next=raining?70+Math.random()*110:240+Math.random()*320}
  DAY.wet=clamp(DAY.wet+(raining?dt/20:-dt/45),0,1);
  DAY.near-=dt;DAY.wide-=dt;const go=DAY.near<=0;skyAt(DAY.h,DAY.wet,false);
  if(go){DAY.near=1;nearAt.x=undefined;if(DAY.wide<=0){DAY.wide=3;wideAt.x=undefined}}else if((DAY.bake-=dt)<0){DAY.bake=2.1;skyBake()}
  if((DAY.save-=dt)<0){DAY.save=8;dayKeep()}}
