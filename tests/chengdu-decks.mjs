// Audit the roadway envelope across elevated decks and descending ramps.
// Counts intersection samples, not unique locations. Include edges of a
// ramp with a lower receiving lane, even when the actual centre is clear.
import assert from 'node:assert/strict';
import {onlineRoads,report} from './chengdu-fixture.mjs';
const R=await onlineRoads();
const {fine,cell,height,widthAt,strip,along,across}=R.qa;
const {abs,ceil,round,max,min}=Math;
const count={elevated:0,probes:0,hits:0,deep:0,severe:0,central:0};
const val=x=>round(x*100)/100;
const crossings=new Map();
for(const s of R.segments){
 if(s.k<0||s.r.kind==='pedestrian'||max(s.y,s.y+s.dy)<.28)continue;
 count.elevated++;
 const n=ceil(s.len/1.25);
 for(const side of [-1,0,1])for(let i=0;i<n;i++){
  const f=(i+.5)/n,h=s.y+s.dy*f;
  if(h<.28)continue;
  count.probes++;
  const [x,,z]=strip(s,f*s.len,s.half*side,h);
  const q=fine.get(cell(x,z));
  if(!q)continue;
  for(const b of q.ways){
   if(s===b||b.r.kind==='pedestrian'||s.r===b.r)continue;
   const u=along(b,x,z),depth=widthAt(b,u)-abs(across(b,x,z));
   if(u<=0||u>=b.len||depth<=.53)continue;
   const H=height(b,x,z),gap=h-H;
   if(gap<.38||gap>3.89)continue;
   count.hits++;if(side===0)count.central++;
   if(depth>1.25)count.deep++;
   if(gap>1&&depth>1.25)count.severe++;
   const key=s.r.id+':'+b.r.id;
   let row=crossings.get(key);
   if(!row)crossings.set(key,row={key,upper:s.r.name,lower:b.r.name,n:0,inner:0,highest:0,deep:0,lowest:10,alignment:1,point:null});
   row.n++;row.highest=max(row.highest,val(gap));row.lowest=min(row.lowest,val(gap));
   row.alignment=min(row.alignment,val(abs(s.co*b.co+s.si*b.si)));
   if(!side)row.inner++;
   if(row.deep<depth){row.deep=val(depth);row.point=[x,h,z,H].map(val)}
  }
 }
}
const rows=[...crossings.values()].sort((a,b)=>b.n-a.n);
console.log(count,'pairs',rows.length);
report('decks',{count,rows});
if(rows.length)console.log('Largest',rows.slice(0,3));
assert.ok(count.probes>1.7e6&&count.elevated>3e4);
for(const k of ['central','severe','deep','hits'])assert.equal(count[k],0,k);
