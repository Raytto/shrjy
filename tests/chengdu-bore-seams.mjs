// Tunnel ends hidden by the topography in plan view may expose a band
// of sky from the cab. Compare all single-corridor wall and roof joins
// at the actual grade, even if a footpath shares their map coordinate.
import assert from 'node:assert/strict';
import {onlineRoads,report} from './chengdu-fixture.mjs';
const R=await onlineRoads(),{strip,Batch,road,across}=R.qa;
const knots=new Map(),issues=[],skipped=[];
let count=0,changedWidth=0,opposite=0,worst=0;
for(const s of R.segments){
 if(s.k<0||s.r.kind==='pedestrian')continue;
 for(const first of [true,false]){
   const p=first?s.a:s.b;
   if(p[2]>-.72)continue;
   const k=p.slice(0,2).map(x=>Math.round(x*10)).join(':');
   if(!knots.has(k))knots.set(k,[]);
   knots.get(k).push({s,p,first})
 }
}
for(const group of knots.values())for(const a of group){
 const peers=group.filter(b=>Math.abs(b.p[2]-a.p[2])<1.25);
 if(peers.length!==2||a!==peers[0])continue;
 const b=peers[1],s=a.s,t=b.s;
 if(s.r===t.r)continue;
 const reverse=a.first===b.first?-1:1;
 const alignment=reverse*(s.co*t.co+s.si*t.si);
 const at=(o,side)=>strip(o.s,o.first?0:o.s.len,side*o.s.half,o.p[2]);
 const gap=Math.max(...[-1,1].map(v=>{
   const [x,y,z]=at(a,v),[u,h,w]=at(b,reverse*v);
   return Math.hypot(x-u,y-h,z-w)
 }));
 const record={a:s.r.id,b:t.r.id,first:a.first,last:b.first,x:a.p[0],z:a.p[1],y:a.p[2],alignment,gap};
 if(Math.abs(a.p[2]-b.p[2])>=.24){skipped.push(record);continue}
 count++;worst=Math.max(worst,gap);
 if(s.half!==t.half)changedWidth++;
 if(reverse<0)opposite++;
 if(gap>.065)issues.push(record)
}
// Lines across a widening should stay on their true axis even at
// vertices created by clipping against the road through a junction.
let markers=0,worstShift=0;
for(const s of R.segments)if(s.taper&&s.k>=0&&s.r.kind!=='pedestrian'){
 const g=new Batch();
 road(g,s,3);
 for(let i=0;i<g.attr.length/4;i++)if(g.attr[4*i+3]>0){
   const offset=across(s,g.xyz[i*3],g.xyz[i*3+2]);
   worstShift=Math.max(worstShift,Math.abs(g.attr[i*4]-offset));markers++
 }
}
const summary={count,opposite,changedWidth,worst,open:issues.length,excluded:skipped.length,markers,worstShift};
console.log(summary);
report('bore-seams',{count:summary,issues,skipped});
assert.ok(count>400,'missing tunnel connections');
assert.ok(markers>1000&&worstShift<.005,'lane marking bends in a tapered section');
assert.equal(issues.length,0,'exposed gap in a tunnel wall');
