// Count directed paths to and from the major loops. A ramp can be
// physically unobstructed but still leave navigation facing a dead end.
// The old hand-drawn district is covered in the browser crossing test.
import assert from 'node:assert/strict';
import {onlineRoads,report} from './chengdu-fixture.mjs';
const R=await onlineRoads();
const ways=R.segments.filter(s=>s.k>=0&&s.r.kind!=='pedestrian');
const vertices=new Map(),summary={};
function vertex([x,z,y]){
 const {round}=Math,key=(round(x*10)*1048576+round(z*10))*128+round(y*2);
 let n=vertices.get(key);
 if(!n)vertices.set(key,n={x,z,y,in:[],out:[]});
 return n
}
function connect(a,b,s){a.out.push([b,s]);b.in.push([a,s])}
const anchors=new Set();
for(const s of ways){
 const a=vertex(s.a),b=vertex(s.b);
 connect(a,b,s);if(!s.r.oneway)connect(b,a,s);
 // Browser tyre and route probes cross the Tianfu and Zizhou seams.
 for(const p of [s.a,s.b])if(p[1]===1880&&p[2]===0&&[-557.3,-540.9,-521.4,-505,529.2,544].includes(p[0]))anchors.add(vertex(p));
 if(s.r.name==='二环高架路'||s.r.name.startsWith('四环路')&&!s.r.link||s.taper&&
     [s.a,s.b].some(([x,z])=>x===-2120||x===1080||z===-4880)){
   anchors.add(a);anchors.add(b)
 }
}
// One end of the new Jinyue link also serves as a node in the original
// survey. The independent WebView "financial" probe drives on through
// that exact joint and requires navigation to find its way out.
const city=R.segments.find(s=>s.r.id===30021&&s.b[1]===-3519.34&&s.b[0]===-327.03);
if(city)anchors.add(vertex(city.b));
const bridge=R.segments.find(s=>s.r.id===30023&&s.a[1]===-4018.9&&s.a[0]===567.2);
// The short, sloping centre of the Jincheng interchange overlaps the
// surveyed deck. Its turning lanes and four through lanes per side
// must also pass the browser probe (both geometry and route planner).
if(bridge)anchors.add(vertex(bridge.a));
for(const key of ['in','out']){
 const q=[...anchors],flag=key==='in'?'back':'go';
 for(const a of q)a[flag]=true;
 for(let i=0;i<q.length;i++)for(const [n] of q[i][key]){
   if(!n[flag]){n[flag]=true;q.push(n)}
 }
 summary[key]=q.length
}
const orphaned=[],ends=[],ids=new Set(),block=new Set();
for(const s of ways){
 const a=vertex(s.a),b=vertex(s.b),r=s.r;
 const into=!!(a.go||!r.oneway&&b.go),away=!!(b.back||!r.oneway&&a.back);
 const ok=into&&away;
 if(r.link){
   ids.add(r.id);
   if(!ok)block.add(r.id)
 }
 if(!ok)orphaned.push({i:s.netIndex,r:r.id,name:r.name,k:r.kind,link:r.link,a:s.a,b:s.b,into,away});
 if(!s.prev&&!a.in.some(([n,t])=>t.r!==r))ends.push({start:true,i:s.netIndex,r:r.id,name:r.name,k:r.kind,link:r.link,p:s.a,into,away});
 if(!s.next&&!b.out.some(([n,t])=>t.r!==r))ends.push({start:false,i:s.netIndex,r:r.id,name:r.name,k:r.kind,link:r.link,p:s.b,into,away})
}
Object.assign(summary,{ways:ways.length,vertices:vertices.size,orphans:orphaned.length,links:ids.size,badLinks:block.size,ends:ends.length,linkEnds:ends.filter(s=>s.link).length});
console.log(summary);report('links',{count:summary,orphaned,ends});
assert.ok(city&&bridge&&ids.size>=2794&&ways.length>134200,'road extraction missing');
assert.deepEqual([...block],[],'directionally disconnected slip road');
const primary=new Set(orphaned.filter(s=>s.k==='motorway'||s.k==='trunk').map(s=>s.r));
assert.deepEqual([...primary],[],'disconnected motorway or trunk');
assert.deepEqual(orphaned.filter(s=>s.r>=40000),[],'unreachable extension edges');

