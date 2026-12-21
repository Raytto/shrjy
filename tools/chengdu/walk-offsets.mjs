// Local refinement of the CDR1 geometry after legacy-park warping. No
// external source map or API. Run 'node tools/chengdu/walk-offsets.mjs
// --write' after regenerating roads, then run tests/chengdu-walks.mjs.
import {writeFileSync,readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {onlineRoads} from '../../tests/chengdu-fixture.mjs';
const R=await onlineRoads(code=>code.replace('walkOffsets[r.id]','false').replace('qa:{fine','qa:{warp,fine'));
const {fine,cell,warp,across,along}=R.qa;
const {hypot,round,max,min,abs,ceil,sign}=Math;
const lookup=new Map(),edges=[],active=[],owners=new Map();
const key=p=>p.map(v=>round(v*1000)).join(',');
const vertex=p=>{
 let v=lookup.get(key(p));if(v)return v;
 lookup.set(key(p),v={x:p[0],z:p[1],y:p[2],dx:0,dz:0,fx:0,fz:0,f:0});
 return v
};
for(const s of R.segments)if(s.r.kind==='pedestrian'){
 if(!owners.has(s.r.id))owners.set(s.r.id,s.r.pts.map(p=>vertex(warp(p,s.r))));
 const a=vertex(s.a),b=vertex(s.b);
 const edge={a,b,limit:max(.025,s.len*.22),w:s.half,steps:ceil(s.len/1.4)};
 edges.push(edge);
 if(max(a.y,b.y)>.065)active.push(edge)
}
const points=[...lookup.values()];
function urge(p,x,z,w){
 p.fx+=x*w;p.fz+=z*w;p.f+=w
}
function cap(p){
 const d=hypot(p.dx,p.dz);
 if(d>7.2){p.dx*=7.2/d;p.dz*=7.2/d}
}
function smooth(){
 for(let j=0;j<6;j++)for(const {a,b,limit} of edges){
   const x=a.dx-b.dx,z=a.dz-b.dz,d=hypot(x,z);
   if(d<=limit)continue;
   const t=(d-limit)*.5/d;
   a.dx-=t*x;a.dz-=t*z;b.dx+=t*x;b.dz+=t*z
 }
}
function relax(){
 let peak=0,count=0;
 for(const {a,b,steps,w} of active){
   const x0=a.x+a.dx,z0=a.z+a.dz,x1=b.x+b.dx,z1=b.z+b.dz,len=hypot(x1-x0,z1-z0);
   if(len<.08)continue;
   const co=(x1-x0)/len,si=(z1-z0)/len;
   for(let i=0;i<=steps;i++){
     const t=i/steps,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,y=a.y+(b.y-a.y)*t;
     const q=fine.get(cell(x,z));
     if(!q)continue;
     for(const m of q.ways){
       if(m.r.kind==='pedestrian')continue;
       const dot=abs(m.co*co+m.si*si),cross=abs(m.si*co-m.co*si);
       const u=along(m,x,z),extra=w*cross;
       if(u<-extra||u>m.len+extra)continue;
       const y1=m.y+m.dy*max(0,min(1,u/m.len)),dy=y-y1;
       if(dy< -3.35||dy>4.16)continue;
       const v=across(m,x,z),gap=m.half+w*dot+.47-abs(v);
       if(gap<=0)continue;
       // A footpath crossing at street level gets its own flush landing.
       // Never pull a transverse ramp sideways across a complete highway.
       const v0=across(m,x0,z0),v1=across(m,x1,z1);
       if(v0*v1<0&&dot<.89||abs(v)<m.half*.62&&dot<.52)continue;
       const side=sign(v||v0||v1),force=min(gap,3)*side;
       if(!side)continue;
       const fx=-m.si*force,fz=m.co*force;
       urge(a,fx,fz,(1-t)**2);urge(b,fx,fz,t*t);
       count++
     }
   }
 }
 for(const p of points){
   if(!p.f)continue;
   const rate=.86/max(p.f,.08);
   const dx=p.fx*rate,dz=p.fz*rate;peak=max(peak,hypot(dx,dz));
   p.dx+=dx;p.dz+=dz;cap(p);p.fx=p.fz=p.f=0
 }
 smooth();
 return {peak,count}
}
let n=0,stats;
for(;n<22;n++){
 stats=relax();
 if(stats.peak<.002)break
}
// A few map nodes connect at the surveyed road *axis*. In the model the
// stair flights need to turn onto the pavement. Preserve each top landing
// and the shared intersections, folding the bottom flight along the road.
// Two opposing stair pairs use a common level crossing between them.
// These are game-space fits to CDR1, never changes to OSM itself.
function fit(id,index,x,z,y){
 const p=owners.get(id)[index];
 assert(hypot(p.x-x,p.z-z)<19.5,'Source geometry changed at stair '+id+' / '+index);
 p.dx=x-p.x;p.dz=z-p.z;
 if(y!==undefined)p.dy=y-p.y
}
// Jindun Road
fit(21043,2,-1174.9,-12343.6);fit(21043,3,-1183.7,-12346.6);fit(21043,4,-1192.5,-12350.1);
fit(22691,1,-1196.3,-12351.78);fit(22691,2,-1197.35,-12352.3,0);fit(22691,3,-1201.5,-12354.3);
fit(22692,0,-1118.6,-12362.3);fit(22692,1,-1109.1,-12361.8);
fit(22693,0,-1178.55,-12376.7);fit(22693,1,-1186,-12380);
// Renhou Street, Binjiang East, Shuinianhe and Duyuan Street.
fit(22728,0,-1818.3,-13526.4);fit(22728,1,-1825.9,-13529);
fit(22751,0,1386.9,-11060);fit(22751,1,1379.8,-11059.9);fit(22751,2,1377.8,-11044.8,0);fit(22751,3,1369.9,-11040.8);
fit(22752,2,1420.6,-11012.25);fit(22752,3,1405.8,-11014.1);
fit(22774,0,2184.4,-11900.4);fit(22774,1,2178.2,-11903.6);
fit(22754,1,71.21,-12094.89);
// Taisheng bridge street crossing shares the bridge approach. The car
// clearance pass lowered its central node. Carry that change over to the
// footpath so both kerbs remain level instead of leaving a step.
for(const index of [56,57,58]){
 const p=owners.get(22737)[index],x=p.x+p.dx,z=p.z+p.dz;
 const b=fine.get(cell(x,z)).ways.find(s=>s.r.id===17737&&s.b[2]<.41);
 assert(b&&abs(across(b,x,z))<15,'Taisheng approach changed');
 p.dy=b.b[2]-p.y
}
// Huangjinglou entrance alongside the ground collector.
fit(20914,0,3252.8,-5971.9);
// Rennan: the opposite stairways use the central reservation.
for(const [id,index,z] of [[22238,0,-8783.02],[22238,1,-8783.1],[22238,2,-8783.18],[22238,3,-8783.40],[22238,5,-8783.99],[22238,6,-8784.32],
 [22239,0,-8784.28],[22239,1,-8784.54],[22239,3,-8785.09],[22239,4,-8785.42]])fit(id,index,owners.get(id)[index].x,z);
const result={};
let maximum=0,moved=0;
for(const [id,nodes] of owners){
 const fix=[];
 for(let i=0;i<nodes.length;i++){
   const p=nodes[i],x=round(p.dx*100),z=round(p.dz*100);
   const dy=round((p.dy||0)*1000);
   if(x||z||dy){
     fix.push(i,x,z,dy);moved++;
     maximum=max(maximum,hypot(x,z)*.01)
   }
 }
 if(fix.length)result[id]=fix
}
const out=new URL('../../src/chengdu-map/walk-offsets.js',import.meta.url);
const data=' // Generated by tools/chengdu/walk-offsets.mjs. Point index, east/south offsets in cm, height offset in mm.\n const walkOffsets={\n'+Object.entries(result).map(([key,row])=>'   '+key+':['+row.join(',')+']').join(',\n')+'\n };\n';
console.log({n,stats,moved,maximum,ways:Object.keys(result).length,bytes:data.length});
if(process.argv.includes('--write'))writeFileSync(out,data);
else assert.equal(readFileSync(out,'utf8').replaceAll('\r','')===data,true,'Run with --write to refresh the generated footholds')
