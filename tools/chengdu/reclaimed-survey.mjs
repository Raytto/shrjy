// Extra inputs for the three recovered parcels. See tools/chengdu/footprints.md.
import {join} from 'node:path';
import {writeFileSync} from 'node:fs';
import {tiles,survey} from './footprints_extract.mjs';
import {onlineRoads} from '../../tests/chengdu-fixture.mjs';

const out=process.argv[2];
if(!out)throw Error('Expected a staging folder');
const districts=[[-1205,1880,10,2930],[169,1880,1725,2890],[4310,-1815,6153,3512]];
const nearby=(x,z,w,d)=>districts.some(([a,b,c,e])=>a<=x+w&&x-w<=c&&b<=z+d&&z-d<=e);
const existing=[],streets=[];
for(const row of tiles){
  if(!nearby((row[0]+.5)*448,(row[1]+.5)*448,730,730))continue;
  survey.decode(row,b=>{
    if(nearby(b.x,b.z,265+Math.hypot(b.w,b.d),265+Math.hypot(b.w,b.d)))
      existing.push([b.key,b.outline()])
  },true)
}
const R=await onlineRoads();
for(const s of R.segments){
  if(s.k<0||Math.max(s.y,s.y+s.dy)<-5.7||!nearby(s.x,s.z,s.len+95,s.len+95))continue;
  const half=s.taper?Math.max(s.half,...s.taper):s.half;
  const lane=s.k===5&&s.r.name&&!s.r.link&&s.r.kind!=='pedestrian'&&!s.taper&&
    !s.inside&&s.len>=20&&s.y===0&&s.dy===0;
  streets.push([s.a[0],s.a[1],s.b[0],s.b[1],half,lane?1:0])
}
writeFileSync(join(out,'neighbours.json'),JSON.stringify({districts,existing,streets}));
console.log('Nearby parcels',existing.length,'and road segments',streets.length)
