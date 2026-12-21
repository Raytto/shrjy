// Offsets move existing control points, not shared network segment IDs.
import {onlineRoads,report} from './chengdu-fixture.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const raw=await onlineRoads(s=>s.replace('walkOffsets[r.id]','false').replace('deckOffsets[r.id]','false'));
const R=await onlineRoads();
// The citywide surface, water and walkway identifiers are carried in
// traffic handoffs. New junctions are appended after these 162600 slots.
const base=await onlineRoads(s=>s.replace('completeCorridors();',''));
assert.equal(base.segments.length,162600);
for(let i=0;i<base.segments.length;i++){
 const a=base.segments[i],b=R.segments[i];
 assert.ok(a.netIndex===b.netIndex&&a.r.id===b.r.id&&a.k===b.k&&a.off===b.off,'shifted network id '+i)
}
assert.ok(R.segments.slice(base.segments.length).every(s=>s.r.id>=30001));
const {abs,hypot,max,round}=Math;
// Both digests come from the frozen 3.1.0 site. The 2.5.0-era expected
// digest no longer matched that release even before this extension.
// Coordinates are in millimetres to avoid platform FP noise.
const baseline=createHash('sha256'),prior310=createHash('sha256');
const mm=p=>p.slice(0,3).map(v=>round(v*1000));
for(const s of R.segments.slice(0,202129)){
 // Tombstones preserve the exact previous class and shape in the original
 // slot, without leaving a driveable motorway over the new mountain.
 const wire=JSON.stringify([s.netIndex,s.r.id,s.r.legacyName??s.r.name,mm(s.a),mm(s.b),s.retired??s.k,s.half,s.r.oneway,s.r.link]);
 prior310.update(wire);
 if(s.netIndex<164982)baseline.update(wire)
}
assert.equal(baseline.digest('hex'),'6f81eae0730766cbdb26c0768cb726f0676916c47036cb9909fefd7d90de564b');
assert.equal(prior310.digest('hex'),'6d30a6600415562b845f4dba6b7ba8686faa3364cc750379101d6161b3cc8be2');
assert.ok(R.segments.length>=202000&&R.segments.slice(164982).every(s=>s.r.id>=40000));
const count={segments:R.segments.length,expected:raw.segments.length,changedKeys:0,disconnected:0,moved:0,excessGrade:0,maxGrade:0,maxShift:0,maxRise:0};
const rows=[];
const key=p=>p.map(v=>round(v*1000)).join(',');
const origins=new Map();
for(let i=0;i<R.segments.length;i++){
 const s=R.segments[i],a=raw.segments[i];
 if(!a||s.netIndex!==i||a.r.id!==s.r.id||a.k!==s.k||a.r.kind!==s.r.kind){
   count.changedKeys++;
   if(rows.length<400)rows.push(['key',i,a?.r.id,s.r.id,s.netIndex]);
   continue
 }
 if(s.k<0||s.r.kind==='pedestrian')continue;
 const grade=abs(s.dy/s.len);
 count.maxGrade=max(count.maxGrade,grade);
 if(grade>max(.119,abs(a.dy/a.len)+.002)){
   count.excessGrade++;rows.push(['grade',i,a.r.id,s.r.name,s.a,s.b,grade,abs(a.dy/a.len)])
 }
 let moved=false;
 for(const end of ['a','b']){
   const p=a[end],q=s[end],k=key(p),v=key(q);
   if(!origins.has(k))origins.set(k,v);
   else if(origins.get(k)!==v){
     count.disconnected++;rows.push(['joint',i,s.r.id,s.r.name,k,origins.get(k),v])
   }
   const r=hypot(q[0]-p[0],q[1]-p[1]),h=abs(q[2]-p[2]);
   count.maxShift=max(count.maxShift,r);count.maxRise=max(count.maxRise,h);
   if(r>.001||h>.0001)moved=true
 }
 if(moved)count.moved++
}
console.log(count);
report('continuity',{count,rows});
if(rows.length)console.log(rows.slice(0,4));
assert.equal(count.segments,count.expected);
assert.equal(count.changedKeys,0);
assert.equal(count.disconnected,0);
assert.equal(count.excessGrade,0);
assert.ok(count.maxRise<1.94&&count.maxShift<4.25&&count.maxGrade<.11);
