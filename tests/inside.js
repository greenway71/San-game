/* Every shop door, then every kind of shop: walk in, go to the counter, buy each thing. Run: node ask.mjs surfers inside.js */
/* walk into a shop like a player, along the free floor to the counter */
const p=()=>g.me(),stk=g.stick;
function visit(U,cap=9){const q=p();g.story.goal=null;s.stars=0;q.sit=null;q.car=null;q.top=null;const m=(g.PLAN[U.t].gap[0]+g.PLAN[U.t].gap[1])/2,out=g.shopAtW(U,m,1.0);q.x=out[0];q.z=out[1];q.v=q.go=0;s.yaw=U.h+Math.PI;g.W4&&0;
 for(let i=0;i<12;i++)g.step(1/30);
 /* path on the floor plan */
 const P=g.PLAN[U.t],st=.08*U.sx,sq=.08,K=(i,k)=>i+','+k,T=g.shopAtW(U,P.order.x,P.order.z),[ta,tb]=g.inShop(U,...T),[a0]=g.inShop(U,...out),from=new Map,Q=[[Math.round(a0/st),Math.round(.7/sq)]];from.set(K(...Q[0]),null);let best=null,bd=9;
 for(let i=0;i<Q.length&&i<8000;i++){const[a,b]=Q[i],A=a*st,B=b*sq,d=Math.hypot(A-ta,B-tb);if(d<bd){bd=d;best=[a,b]}if(d<.1)break;for(const[e,f]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=[a+e,b+f],NA=n[0]*st,NB=n[1]*sq;if(NB>.75||from.has(K(...n)))continue;const[l,r]=[(P.gap[0]-2.35)*U.sx,(P.gap[1]-2.35)*U.sx];if(NB>-.3&&(NA<l+.2||NA>r-.2))continue;const wx=U.x+U.ux*NA+U.nx*NB,wz=U.z+U.uz*NA+U.nz*NB;if(NB<=0){const c=g.roomPush(U,wx,wz,.24);if(c&&Math.hypot(...c)>.03)continue}from.set(K(...n),[a,b]);Q.push(n)}}
 const path=[];for(let n=best;n;n=from.get(K(...n)))path.unshift([U.x+U.ux*n[0]*st+U.nx*n[1]*sq,U.z+U.uz*n[0]*st+U.nz*n[1]*sq]);
 let i=0,t=0;for(;t<cap;t+=1/30){while(i<path.length-1&&Math.hypot(path[i][0]-q.x,path[i][1]-q.z)<.16)i++;const e=path[i],dx=e[0]-q.x,dz=e[1]-q.z;if(i==path.length-1&&Math.hypot(dx,dz)<.25)break;s.yaw=Math.atan2(dx,dz);stk.y=-.7;stk.x=0;g.step(1/30)}stk.y=0;for(let k=0;k<6;k++)g.step(1/30);
 const h=g.shopHere();return{t:+t.toFixed(1),in:g.IN.u==U,here:h&&h.job.id=='shop',plan:+bd.toFixed(2),off:+Math.hypot(T[0]-q.x,T[1]-q.z).toFixed(2),fall:+q.y.toFixed(2)}}
/* the camera inside */
const camIn=U=>{const[a,b]=g.inShop(U,g.eye.position.x,g.eye.position.z);return[a.toFixed(2),b.toFixed(2),(g.eye.position.y).toFixed(2)].join(' ')};

const out=[],L=W.shopL.L,B=()=>[...document.querySelectorAll('#dList button[data-buy]')];
{let shut=0,edge=0;for(const U of L){const alt=U.shut;if(alt){U.shut=false;for(const R of U.hit)R.shut=true}const G=g.PLAN[U.t].gap,m=((G[0]+G[1])/2-2.35)*U.sx,at=b=>[U.x+U.ux*m+U.nx*b,U.z+U.uz*m+U.nz*b];let[x,z]=at(1.6);const T=at(-.7);
  for(let i=0;i<70;i++){const dx=T[0]-x,dz=T[1]-z,d=Math.hypot(dx,dz);if(d<.1)break;x+=dx/d*.08;z+=dz/d*.08;for(let q=0;q<2;q++)g.wallsP(x,z,.32,(nx,nz,k)=>{x+=nx*k;z+=nz*k})}
  if(g.inShop(U,x,z)[1]>-.5)Math.abs(U.dr[0])>W.hx-17||Math.abs(U.dr[1])>W.hz-17?edge++:shut++;if(alt){U.shut=true;for(const R of U.hit)R.shut=false}}out.push(`${shut>1?'FAIL':'pass'} doors ${L.length}, blocked ${shut}, past the edge of the map ${edge}`)}
for(let t=0;t<34;t++){const c=L.filter(U=>U.t==t&&!U.alt);const U=c[c.length>>1];if(!U){out.push(t+' none');continue}const r=visit(U);if(!r.in||!r.here)out.push('FAIL walk '+g.KC[t]+' '+JSON.stringify(r));
 s.cash=2e5;s.stars=0;p().hp=20;let line=g.KC[t]+' '+U.name+': ';if(!g.IN.u){continue}g.openShop(U);if(!g.DEAL.on){out.push('FAIL panel '+g.KC[t]);continue}
 const ids=B().map(b=>b.dataset.buy).filter(x=>x!='rob');for(const id of ids){const b=B().find(b=>b.dataset.buy==id);if(!g.DEAL.on)g.openShop(U);if(!b||b.disabled){line+=id+' off('+(b?.textContent||'gone')+') ';continue}const c0=s.cash,h0=p().hp;let e='';try{g.shopBuy(id)}catch(x){e='ERROR '+x.message}g.step(1/30);line+=`${id} -${c0-s.cash}${e} ${p().treat?.it?'item ':''}${p().hp>h0+.5?'hp ':''}${s.nap>0?'sleep ':''}| `;s.nap=0;document.body.classList.remove('fade')}
 g.closeDeal();run(2.5);line+=' hp '+Math.round(p().hp);p().treat=null;p().item=null;p().job='';out.push(line.slice(0,330))}
out.push('perks '+JSON.stringify(g.perkSave()));
return out.join('\n')
