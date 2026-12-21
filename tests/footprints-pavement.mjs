// Check the clipped triangles of the new pavement against neighbouring
// surfaces, including their mitres, at the elevation rendered in game.
import assert from 'node:assert/strict';
import {onlineRoads,report} from './chengdu-fixture.mjs';

const R=await onlineRoads(src=>src.replace('qa:{fine,cell,',
  'qa:{groundWalk,roadNeighbours,pavement,intersectRoad,footStrips,turnXZ,fine,cell,'));
const {Batch,roadNeighbours,groundWalk,pavement,intersectRoad,footStrips,turnXZ}=R.qa;
const result={segments:0,triangles:0,tests:0,roadHits:0,walkHits:0,overlapM2:0,largestM2:0,errors:[]};
for(const s of R.segments){
  if(!s.laneWalk)continue;
  const g=new Batch();
  groundWalk(g,s);
  result.segments++;
  const points=[];
  for(let j=0;j<g.xyz.length;j+=3)points.push([g.xyz[j],g.xyz[j+1],g.xyz[j+2],0,0]);
  result.triangles+=g.index.length/3;
  function test(b,faces,walk){
    for(const face of faces)for(let i=0;i<g.index.length;i+=3){
      const p=g.index.slice(i,i+3).map(j=>points[j]);
      const poly=intersectRoad(p,face,!walk&&b.dy,null,.118);
      result.tests++;
      if(!poly)continue;
      let area=0;
      for(let j=2;j<poly.length;j++)area+=turnXZ(poly[0],poly[j-1],poly[j]);
      area=Math.abs(area*.5);
      if(area<.000002)continue;
      if(walk)result.walkHits++;else result.roadHits++;
      result.overlapM2+=area;
      result.largestM2=Math.max(result.largestM2,area);
      if(result.errors.length<5)result.errors.push({id:s.r.id,road:b.r.name,other:b.r.id,area,walk})
    }
  }
  test(s,pavement(s),false);
  roadNeighbours(s,b=>{
    if(Math.min(b.y,b.y+b.dy)>.095||Math.max(b.y,b.y+b.dy)<-.15)return;
    const path=b.r.kind==='pedestrian';
    if(!path)test(b,pavement(b),false);
    if(path?Math.abs(b.y)+Math.abs(b.dy)<.07:
      b.k<=4&&!b.r.link&&Math.min(b.y,b.y+b.dy)>=-.01&&Math.max(b.y,b.y+b.dy)<=.07)test(b,footStrips(b),true)
  },true)
}
console.log(result);
report('footprints-pavement',result);
assert(result.segments>1500&&result.triangles>5000);
assert.equal(result.roadHits,0);
assert.equal(result.walkHits,0);
