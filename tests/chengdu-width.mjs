// node tests/chengdu-width.mjs
// Probe every rendered lane, not only the undivided axis. Independently inspect
// the actual vertical faces emitted for route edges at the highest detail level.
import assert from 'node:assert/strict';
import {onlineRoads,report} from './chengdu-fixture.mjs';
const R=await onlineRoads();
const {fine,cell,road,Batch,height,widthAt,along,across,nearCurve}=R.qa;
const {min,max,abs,hypot,ceil,round}=Math;
const motor=s=>s.k>=0&&s.r.kind!=='pedestrian';
const unit=n=>round(n*100)/100;
const issues=new Map(),count={roads:0,profiles:0,lanes:0,axes:0,edges:0,blocked:0,unsupported:0,deviation:0,water:0,barriers:0,faceSamples:0,intrusions:0,deep:0};
function record(kind,s,u,v,x,y,z,other){
 const key=kind+':'+s.r.id+':'+(other?.r.id??'');
 let issue=issues.get(key);
 if(!issue){
  issue={kind,road:s.r.id,name:s.r.name,link:s.r.link,at:[unit(s.off+u),unit(v)],pos:[unit(x),unit(y),unit(z)],other:other?.r.id,n:0};
  issues.set(key,issue)
 }
 issue.n++;
}
const inspected=new Set();
function sample(s,u,v,mode){
 count[mode]++;
 const x=s.a[0]+s.co*u-s.si*v,z=s.a[1]+s.si*u+s.co*v,y=s.y+s.dy*u/s.len;
 const h=R.support(x,z,y,.75);
 if(h===null){
  count.unsupported++;record(mode+'-air',s,u,v,x,y,z)
 }else if(abs(h-y)>.43){
  count.deviation++;record(mode+'-grade',s,u,v,x,y,z)
 }
 if(R.blocked(x,y+.04,z,.94,1.81,.34)){
  count.blocked++;record(mode+'-solid',s,u,v,x,y,z)
 }
 if(y<.05&&!R.inTube(x,y,z)&&R.water(x,z)){
  count.water++;record(mode+'-water',s,u,v,x,y,z)
 }
}
function rails(s){
 const g=new Batch();
 road(g,s,3);
 for(let i=0;i<g.index.length;i+=3){
  const a=g.index[i],b=g.index[i+1],c=g.index[i+2],kind=g.attr[a*4+2];
  if((kind!==0xbab9b2&&kind!==0xaeb6ad&&kind!==0x4e7936)||b!==a+1||c!==a+2)continue;
  const p=g.xyz;
  const u=a*3,v=b*3;
  const x0=p[u],x1=p[v],z0=p[u+2],z1=p[v+2],y0=p[u+1],y1=p[v+1];
  if(u+10>=p.length||Math.abs(p[u+9]-x0)>.001||Math.abs(p[u+11]-z0)>.001)continue;
  count.barriers++;
  const n=ceil(hypot(x1-x0,z1-z0)/.76);
  for(let j=0;j<n;j++){
   const f=(j+.5)/n,x=x0+(x1-x0)*f,z=z0+(z1-z0)*f,y=y0+(y1-y0)*f,top=p[u+10]*(1-f)+p[u+7]*f;
   const q=fine.get(cell(x,z));if(!q)continue;
   count.faceSamples++;
   let hit,depth=.87;
   for(const b of q.ways){
    if(s===b||!motor(b)||!nearCurve(b,x,z,-depth))continue;
    const alongB=along(b,x,z);if(alongB<0||alongB>b.len)continue;
    const h=height(b,x,z);
    if(h>top-.12||h+1.87<y)continue;
    const d=widthAt(b,alongB)-abs(across(b,x,z));
    if(d>depth){hit=b;depth=d}
   }
   if(hit){
    count.intrusions++;if(depth>1.5)count.deep++;
    record((kind===0xaeb6ad?'tunnel':kind===0x4e7936?'hedge':'rail')+(depth>1.5?'-deep':'-edge'),
     s,along(s,x,z),depth,x,y,z,hit)
   }
  }
 }
}
for(const s of R.segments){
 if(!motor(s))continue;
 count.profiles++;inspected.add(s.r.id);
 const n=max(1,ceil(s.len/3)),lanes=max(1,min(s.r.lanes,13));
 for(let j=0;j<n;j++){
  const u=(j+.5)*s.len/n,half=widthAt(s,u),width=(half*2-.68)/lanes,edge=half-1.18;
  sample(s,u,0,'axes');
  for(let i=0;i<lanes;i++)if(2*i+1!==lanes)sample(s,u,width*(i+.5-lanes/2),'lanes');
  if((s.r.link||s.y||s.dy)&&edge>.1){sample(s,u,-edge,'edges');sample(s,u,edge,'edges')}
 }
 if(s.y||s.dy)rails(s)
}
count.roads=inspected.size;
const summary={},rows=[...issues.values()].sort((a,b)=>b.n-a.n);
for(const q of rows)summary[q.kind]=(summary[q.kind]||0)+q.n;
console.log({count,summary});
report('width',{count,summary,rows});
if(count.blocked||count.deviation||count.water||count.intrusions)console.log('Largest',rows.filter(r=>!r.kind.endsWith('-air')).slice(0,4));
assert.ok(count.roads>=20000&&count.profiles>=130000&&count.lanes>4e6&&count.axes>2.5e6&&count.faceSamples>2e6);
for(const tag of ['blocked','deviation','water','intrusions','deep'])assert.equal(count[tag],0,tag);
// The local road index ends where the old park takes over. Verify the
// complete collision/ground fallback separately with the 'seams' probe.
for(const r of rows)if(r.kind.endsWith('-air'))assert.ok(Math.min(abs(r.pos[2]+4880),abs(r.pos[0]+2120),abs(r.pos[0]-1080),
  r.road>=40000&&r.pos[2]<1880&&r.pos[1]===0?1880-r.pos[2]:Infinity)<3,
  'Missing carriageway support outside a park seam at '+r.pos);
