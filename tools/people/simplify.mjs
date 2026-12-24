/* fewer triangles for people far away: node simplify.mjs <node_modules> job.json  (reads and writes plain number files next to it) */
import {readFileSync,writeFileSync} from 'fs';import {pathToFileURL} from 'url';
const [,,mods,job]=process.argv,{MeshoptSimplifier:S}=await import(pathToFileURL(mods+'/meshoptimizer/index.js').href).catch(()=>import(pathToFileURL(mods+'/meshoptimizer/meshopt_simplifier.js').href));await S.ready;
const J=JSON.parse(readFileSync(job)),f=(n,A)=>{const b=readFileSync(n);return new A(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
const p=f(job+'.p',Float32Array),a=f(job+'.a',Float32Array),ix=f(job+'.i',Uint32Array);
J.targets.forEach((t,k)=>{let[r]=S.simplifyWithAttributes(ix,p,3,a,J.w.length,J.w,null,t*3,1,['Prune']);if(r.length<t*1.5)[r]=S.simplifySloppy(ix,p,3,null,t*3,1);writeFileSync(job+'.o'+k,Buffer.from(r.buffer,r.byteOffset,r.byteLength))});
