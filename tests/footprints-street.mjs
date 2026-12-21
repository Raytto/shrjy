// Exhaust all surveyed road strips in owner order, including the cells
// touched by neighbouring overhangs. No frame is rendered or faked here.
import assert from 'node:assert/strict';
import {onlineRoads,report} from './chengdu-fixture.mjs';

const roads=await onlineRoads(src=>src.replace('qa:{fine,cell,',
  'qa:{groundWalk,footprintWalk,lots,freeLots,blocks,ensureLots,ensureOwners,forest,lotHit,laneTrees,fine,cell,'));
const {qa}=roads;
const {fine,blocks,cell,lotHit,ensureLots,ensureOwners,freeLots,lots,Batch,forest}=qa;
const result={segments:0,stations:0,queries:0,roadHits:0,survey:0,streamed:0,masks:0,near:0,mid:0,far:0,treeCandidates:0,trees:0,kerbClearMin:Infinity,wallChecks:0,wallMisses:0,roofMisses:0,sidewalks:0,walkTriangles:0,errors:[]};
const load=[],build=[];
function station(s,u){
  const w=qa.widthAt(s,u);
  const y=s.y+s.dy*u/s.len;
  if(y< -3)return;
  result.stations++;
  for(const k of [-1,0,1]){
    const off=k*Math.max(0,w-.49),x=s.a[0]+s.co*u-s.si*off,z=s.a[1]+s.si*u+s.co*off;
    ensureLots(x,z);
    const q=fine.get(cell(x,z));if(!q)continue;
    result.queries++;
    if(lotHit(q,x,y,z,.45,2.4,.25)){
      result.roadHits++;
      if(result.errors.length>=10)continue;
      const lot=q.lots.find(b=>lotHit({lots:[b]},x,y,z,.45,2.4,.25));
      result.errors.push({road:s.r.id,name:s.r.name,u,x,y,z,lot:lot?.key})
    }
  }
}
for(const t of [...roads.tiles.values()].sort((a,b)=>a.i-b.i||a.j-b.j)){
  if(!t.footprints&&!t.owners&&!t.shade)continue;
  for(const b of blocks)if(Math.abs(b.i-t.i)>1||Math.abs(b.j-t.j)>1)freeLots(b);
  const start=performance.now();
  lots(t);ensureOwners(t);
  load.push(performance.now()-start);
  if(t.shade){
    result.treeCandidates+=atob(t.shade).length/3;
    qa.laneTrees(t,(x,z,h,w,v)=>{
      const q=fine.get(cell(x,z));
      const r=(.216+.062*w)*Math.SQRT1_2;
      assert(roads.streetSpace(x,z,1.6));
      assert(!lotHit(q,x,0,z,1.5+r,2,.4,true));
      result.trees++;
      for(const s of q.ways){
        const gap=Math.sqrt(qa.dist(s,x,z))-qa.widthAt(s,qa.along(s,x,z))-r;
        assert(gap>=1.5);
        result.kerbClearMin=Math.min(result.kerbClearMin,gap)
      }
    })
  }
  if(t.footprints){
    assert.equal(t.lots.length,t.footprints[4]);
    result.streamed++;result.survey+=t.lots.length;
    if(t.replaced===1)result.masks++;
    // The public contacts also pass through the fixed-map terrain gate.
    // Exercise every outer and courtyard wall midpoint and its roof edge.
    for(const b of t.lots)for(const loop of b.outline()){
      for(let j=0;j<loop.length;j++){
        const a=loop[j],p=loop[(j+1)%loop.length];
        const x=(a[0]+p[0])*.5,z=(a[1]+p[1])*.5;
        result.wallChecks++;
        const wall=roads.blocked(x,0,z,.02,1.6,.17);
        const roof=roads.lotFloor(x,b.h+.23,z,.02);
        if(!wall)result.wallMisses++;
        if(roof<b.h-.0001)result.roofMisses++;
        if((!wall||roof<b.h-.0001)&&result.errors.length<6)result.errors.push({key:b.key,wall,roof,x,z,h:b.h})
      }
    }
    const before=performance.now();
    for(const [level,key] of [[3,'near'],[2,'mid'],[1,'far']]){
      const g=new Batch();
      forest(g,t,level);
      result[key]+=g.index.length/3;
      if(level===3)build.push(performance.now()-before);
      assert(g.xyz.length/3===g.attr.length/4);
      if(level===3)assert(g.xyz.every(Number.isFinite)&&g.attr.every(Number.isFinite))
    }
  }
  for(const s of t.lines){
    if(s.k<0||s.len<1e-6)continue;
    result.segments++;
    const n=Math.ceil(s.len/8);
    for(let i=0;i<=n;i++)station(s,i*s.len/n)
  }
}
for(const s of roads.segments){
  if(!s.laneWalk)continue;
  assert(s.k===5&&!s.r.link&&s.r.kind!=='pedestrian'&&s.y===0&&s.dy===0);
  const g=new Batch();
  qa.groundWalk(g,s);
  assert(g.xyz.every(Number.isFinite)&&g.attr.every(Number.isFinite));
  assert(g.xyz.length/3===g.attr.length/4);
  result.walkTriangles+=g.index.length/3;
  result.sidewalks++
}
assert.equal(result.sidewalks,qa.footprintWalk.length);
assert(result.sidewalks>1500&&result.walkTriangles>5000);
for(const b of blocks)freeLots(b);
assert.equal(blocks.size,0);
for(const q of fine.values())assert.equal(q.lots.length,0);
function profile(a){
  a.sort((x,y)=>x-y);
  return [.5,.95,.99,1].map(p=>+a[Math.floor((a.length-1)*p)].toFixed(4))
}
result.lotPreparationMs=profile(load);
result.nearGeometryMs=profile(build);
console.log(JSON.stringify(result));
report('footprints-street',result);
assert(result.survey>200000&&result.queries>800000);
assert(result.trees>16000&&result.kerbClearMin>=1.5);
assert.equal(result.wallMisses,0);
assert.equal(result.roofMisses,0);
assert.equal(result.roadHits,0)
