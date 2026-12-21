// Check raised stairs and footbridges against motor carriageways. Deck
// profiles are tested at the outside face of the stair, not just its axis.
import assert from 'node:assert/strict';
import {onlineRoads,report} from './chengdu-fixture.mjs';
const R=await onlineRoads();
const {fine,cell,height,widthAt,strip,across,along}=R.qa;
const {abs,min,max,ceil,round}=Math;
const count={high:0,critical:0,walks:0,segments:0,raised:0,probes:0,intrusions:0,deep:0,major:0,low:0,stairs:0};
const bad=new Map(),all=new Set();
const val=n=>round(n*100)/100;
for(const s of R.segments){
 if(s.r.kind!=='pedestrian')continue;
 count.segments++;all.add(s.r.id);
 if(max(s.y,s.y+s.dy)<.075)continue;
 count.raised++;
 if(abs(s.dy)>.165*s.len)count.stairs++;
 const n=ceil(s.len/.81);
 for(let i=0;i<n;i++)for(const v of [-s.half,0,s.half]){
  const f=(i+.5)/n,y=s.y+s.dy*f;
  const [x,,z]=strip(s,s.len*f,v,y);
  const q=fine.get(cell(x,z));if(!q)continue;
  count.probes++;
  for(const b of q.ways){
   if(b.r.kind==='pedestrian')continue;
   const u=along(b,x,z),depth=widthAt(b,u)-abs(across(b,x,z)),h=height(b,x,z),delta=y-h;
   if(u<0||u>b.len||depth<.5||delta<-.7||delta>3.23)continue;
   count.intrusions++;
   if(delta>.68)count.high++;
   const blocked=R.blocked(x,h+.04,z,.34,1.63,.39);
   if(blocked)count.critical++;
   if(depth>1.1)count.deep++;
   if(b.k<=3)count.major++;
   if(delta<2.1)count.low++;
   const key=s.r.id+':'+b.r.id;
   let r=bad.get(key);
   if(!r)bad.set(key,r={key,name:b.r.name,k:b.k,v,xyz:[x,y,z].map(val),gap:val(delta),highest:val(delta),depth:val(depth),n:0,critical:0});
   r.n++;r.highest=max(r.highest,val(delta));if(blocked)r.critical++;r.depth=max(r.depth,val(depth));r.gap=min(r.gap,val(delta))
  }
 }
}
count.walks=all.size;
const rows=[...bad.values()].sort((a,b)=>b.n-a.n);
console.log(count,'pairs',rows.length);
report('walkways',{count,rows});
assert.ok(count.walks>2500&&count.raised>9000&&count.probes>300000);
assert.equal(count.high,0,'High footbridge intrusion');
assert.equal(count.critical,0,'Obstruction on the road at pedestrian crossing');
