// Compare the actual indexed triangles sent to the GPU, including a Float32
// round-trip. Positive-area overlaps at the same height compete for depth.
// Adjacent triangles sharing an edge or a vertex are not counted.
import assert from 'node:assert/strict';
import {onlineRoads,report} from './chengdu-fixture.mjs';
const R=await onlineRoads();
const walks=process.argv.includes('--walks');
const {road,Batch}=R.qa;
const {abs,min,max,floor,round,fround}=Math;
// The Tianfu U-turn stub used to paint its end cap across both lanes of
// South Third Ring Section 3. A non-overlap count alone would not catch
// the wrong road winning the cut. Check ownership and the open kerb bit
// at every detail level, including the transition between mesh tiles.
function verifyTianfu(lod){
 const profile=(id,off)=>{
  const segment=R.segments.find(s=>s.r.id===id&&round(s.off)===off);
  assert.ok(segment,'Tianfu road '+id);
  const g=new Batch(),strip=[];
  road(g,segment,lod);
  for(let i=0;i<g.attr.length;i+=4){
   const style=g.attr[i+3];
   if(style>0)strip.push({u:g.attr[i+1],opening:floor(style/8192)})
  }
  return strip
 };
 const branch=profile(15671,0),main=profile(15706,668);
 assert.ok(branch.length&&min(...branch.map(v=>v.u))>3,'clip U-turn before the through lanes');
 const left=main.filter(v=>v.opening===1);
 assert.ok(left.some(v=>v.u<670)&&left.some(v=>v.u>680),'open the mouth across its full width');
 assert.ok(main.every(v=>v.opening<2),'retain the opposite edge stripe')
}
if(!walks)for(const lod of [1,2,3])verifyTianfu(lod);
const count={segments:0,triangles:0,unmarked:0,pairs:0,conflicts:0,near:0,m2:0,sloped:0,flat:0,site:0,siteM2:0};
const summary=new Map();
const grid=new Map();
const flatten=n=>round(n*1000)/1000;
const area=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function clip(pts,a,b,turn){
 const out=[];
 let u=pts.at(-1),h=turn*area(a,b,u);
 for(const v of pts){
  const k=turn*area(a,b,v);
  if(h*k<0){const f=h/(h-k);out.push([u[0]+f*(v[0]-u[0]),u[1]+f*(v[1]-u[1])])}
  if(k>=0)out.push(v);
  u=v;h=k;
 }
 return out
}
function plane(t,p){
 const {points:[a,b,c],det}=t;
 return a[2]+(area(a,p,c)*(b[2]-a[2])+area(a,b,p)*(c[2]-a[2]))/det
}
function check(s,t){
 if(s.maxX<=t.minX||s.minX>=t.maxX||s.maxZ<=t.minZ||s.minZ>=t.maxZ||s.high<t.low-.015||t.high<s.low-.015)return;
 count.pairs++;
 let pts=s.points;
 const u=t.points,turn=t.det>0?1:-1;
 for(let k=0;k<3;k++){
  pts=clip(pts,u[k],u[(k+1)%3],turn);
  if(pts.length<3)return
 }
 let n=0;for(let i=2;i<pts.length;i++)n+=area(pts[0],pts[i-1],pts[i]);
 n=.5*abs(n);
 if(n<.001)return;
 let gap=0;
 for(const p of pts)gap=max(gap,abs(plane(t,p)-plane(s,p)));
 if(gap>.015)return;
 if(gap>.0001){count.near++;return}
 count.conflicts++;count.m2+=n;
 const flat=s.low===s.high&&t.low===t.high;
 if(flat)count.flat++;else count.sloped++;
 const [x,z]=pts[0];
 const site=x>-1432&&x< -1390&&z> -12968&&z< -12934;
 if(site){count.site++;count.siteM2+=n}
 const key=[s.id,t.id].sort((a,b)=>a-b).join(':');
 let r=summary.get(key);
 if(!r){r={key,n:0,m2:0,site,flat,x:flatten(x),z:flatten(z),h:flatten(s.low)};summary.set(key,r)}
 r.n++;r.m2+=n;
}
function add(t){
 if(!t.det)return;
 count.triangles++;
 for(let i=floor(t.minX/48),e=floor(t.maxX/48);i<=e;i++)for(let j=floor(t.minZ/48),f=floor(t.maxZ/48);j<=f;j++){
  const key=i*4096+j;
  let set=grid.get(key);if(!set)grid.set(key,set=[]);
  for(const u of set){
   if(u.compared===count.triangles)continue;
   u.compared=count.triangles;check(u,t)
  }
  set.push(t)
 }
}
for(const s of R.segments){
 if(s.k<0||!walks&&s.r.kind==='pedestrian')continue;
 count.segments++;
 const g=new Batch();
 road(g,s,3);
 const {position,sub}=g.coordinates();
 const coord=(p,v)=>p+v/(abs(p)<16384?260096:130048);
 const point=k=>[coord(position[k*3],sub[k*2]),coord(position[k*3+2],sub[k*2+1]),position[k*3+1]];
 for(let i=0;i<g.index.length;i+=3){
  const material=g.attr[g.index[i]*4+3];
  if(walks?material!==0||![0xb9b2a4,0x73766b,0xc3ad91].includes(g.attr[g.index[i]*4+2]):material<=0)continue;
  if(material%8192>=2048)count.unmarked++;
  const a=point(g.index[i]),b=point(g.index[i+1]),c=point(g.index[i+2]);
  add({id:s.r.id,points:[a,b,c],det:area(a,b,c),compared:0,
   minX:min(a[0],b[0],c[0]),maxX:max(a[0],b[0],c[0]),
   minZ:min(a[1],b[1],c[1]),maxZ:max(a[1],b[1],c[1]),
   low:min(a[2],b[2],c[2]),high:max(a[2],b[2],c[2])})
 }
}
count.siteM2=flatten(count.siteM2);count.m2=flatten(count.m2);
const rows=[...summary.values()].sort((a,b)=>b.m2-a.m2);for(const r of rows)r.m2=flatten(r.m2);
console.log(count);
report(walks?'sidewalks':'surfaces',{count,rows});
if(rows.length)console.log('Example',rows[0]);
if(walks)assert.ok(count.segments>=155000&&count.triangles>=150000);
else assert.ok(count.segments>=130000&&count.triangles>=400000&&count.unmarked>95000);
for(const k of ['site','near','conflicts'])assert.equal(count[k],0,k);
