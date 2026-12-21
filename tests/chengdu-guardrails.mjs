// node tests/chengdu-guardrails.mjs
// Check exposed fall edges independently of the clipper. chengdu-width.mjs
// covers the converse: no barriers in a drivable lane, on every road.
import assert from 'node:assert/strict';
import {onlineRoads,report} from './chengdu-fixture.mjs';
const R=await onlineRoads();
const {Batch,road,strip,fine,cell,edgeSpans}=R.qa;
const {min,max,abs,hypot}=Math;
const bridges=R.segments.filter(s=>s.k>=0&&s.r.kind!=='pedestrian'&&!s.r.traced&&
 !(s.r.id===15196&&s.a[1]>=-4037)&&max(s.y,s.y+s.dy)>.07);
const totals={bridges:bridges.length,forks:0,wallChecks:0,laneChecks:0,rendered:0,open:0,spans:0,returns:0};
const visible=new Map();
function walls(s,lod=3){
 const id=s.netIndex*4+lod;
 if(visible.has(id))return visible.get(id);
 const mesh=new Batch(),lines=[];
 road(mesh,s,lod);
 for(let i=0;i<mesh.index.length;i+=3){
  const a=mesh.index[i],b=mesh.index[i+1],c=mesh.index[i+2];
  if(mesh.attr[a*4+2]!==0xbab9b2||b!==a+1||c!==a+2)continue;
  const [x,h,z,X,H,Z]=mesh.xyz.slice(3*a,3*a+6);
  lines.push([x,h,z,X-x,H-h,Z-z])
 }
 visible.set(id,lines);totals.rendered+=lines.length;
 return lines
}
function nearWall(s,x,y,z,r,lod=3){
 for(const [a,h,b,dx,dy,dz] of walls(s,lod)){
  const t=min(1,max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
  if(abs(y-h-t*dy)<.25&&hypot(x-a-dx*t,z-b-dz*t)<r)return true
 }
 return false
}
// These six holes and four controls include a sloping merge above a
// lower road (Renmin South) and a level split beneath a flyover (Shulong).
for(const [i,side,t] of [[95460,1,-4],[95461,1,1.15],[95462,1,2],[95483,1,1.2],
 [95483,1,-2.9],[95484,1,2.75],[121643,-1,-7.8],[121643,-1,-2.6],[121644,-1,2.4],[121644,-1,7.5]]){
 const s=R.segments[i],u=t<0?s.len+t:t;
 const [x,h,z]=strip(s,u,s.half*side,s.y+s.dy*u/s.len+.04);
 for(const radius of [.34,.94])assert.ok(R.blocked(x,h,z,radius,1.81,.34),'missing contact '+i);
 for(const lod of [2,3])assert.ok(nearWall(s,x,h,z,.25,lod),'missing wall '+i+' LOD '+lod);
 assert.ok(!R.blocked(x,h-6,z,.34,1.81,.34),'rail leaked to lower floor '+i)
}
const nodes=new Map();
const start=performance.now();
for(const s of bridges){
 for(const side of [-1,1]){
  const spans=edgeSpans(s,side);
  assert.equal(spans,edgeSpans(s,side),'unstable tile cache');
  totals.spans+=spans.length;
  for(const [a,b] of spans)assert.ok(Number.isFinite(a+b)&&b>a);
  for(let j=0;j<4;j++){
   const t=(j+.5)*s.len/4;
   const [x,h,z]=strip(s,t,side*max(0,s.half-1.46),s.y+s.dy*t/s.len+.04);
   assert.ok(!R.blocked(x,h,z,.94,1.81,.34),'blocked lane '+s.netIndex);totals.laneChecks++
  }
 }
 totals.returns+=s.returns?.length||0;
 if(min(s.y,s.y+s.dy)<=2)continue;
 for(const end of [0,1])if(end?s.j1:s.j0){
  const key=(end?s.b:s.a).slice(0,3).map(v=>v.toFixed(1)).join();
  if(!nodes.has(key))nodes.set(key,[]);
  nodes.get(key).push({s,end})
 }
}
totals.scanMs=Math.round(performance.now()-start);
const holes=[];
for(const [node,legs] of nodes){
 if(legs.length!==3||legs.filter(o=>o.s.r.link).length!==1||
    legs.some(({s})=>s.taper||s.butterfly||s.half<=2.1))continue;
 totals.forks++;
 for(const {s,end} of legs)if(!s.r.link)for(const side of [-1,1]){
  const spans=edgeSpans(s,side);
  for(let d=.5;d<min(7.5,s.len-.6);d+=.25){
   const t=end?s.len-d:d,y=s.y+s.dy*t/s.len;
   if(y<3)continue;
   const [x,h,z]=strip(s,t,side*s.half,y+.04);
   const solid=R.blocked(x,h,z,.94,1.81,.34);
   if(spans.some(([a,b])=>t>=a+.25&&t<=b-.25)){
    assert.ok(solid&&nearWall(s,x,h,z,.35),'mismatched collision or mesh '+s.netIndex);
    totals.wallChecks++
   }
   if(solid||spans.some(([a,b])=>t>=a-.25&&t<=b+.25))continue;
   const inward=R.support(x+side*s.si*1.5,z-side*s.co*1.5,y,.75,true);
   if(inward==null||abs(inward-y)>.35)continue;
   let fall=true;
   for(let r=.5;r<=3;r+=.5){
    const X=x-side*s.si*r,Z=z+side*s.co*r;
    const low=R.deck(X,Z,y+1.34)??R.ground(X,Z,y+1.34);
    if(low==null||y-low<2||R.support(X,Z,y,1.34,true)!=null){fall=false;break}
   }
   if(!fall)continue;
   let stop=false;
   for(let r=-1.5;r<=1.5;r+=.25)if(R.blocked(x-side*s.si*r,h,z+side*s.co*r,.94,1.81,.34)){stop=true;break}
   if(stop)continue;
   if(fine.get(cell(x,z)).ways.some(b=>max(b.y,b.y+b.dy)>=y-1&&nearWall(b,x,h,z,1.05)))continue;
   holes.push([node,s.netIndex,side,t]);totals.open++
  }
 }
}
report('guardrails',{totals,holes});
console.log(totals);
assert.ok(totals.bridges>=39000&&totals.forks>=420&&totals.wallChecks>=40000&&totals.returns>0);
assert.equal(holes.length,0,'unprotected drop '+JSON.stringify(holes.slice(0,4)));
