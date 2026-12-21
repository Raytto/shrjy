// Resolve shoulder conflicts after the centreline import. Do not insert,
// remove or reorder nodes: lane identity is shared by traffic peers.
// The few controls around an affected split move as connected knots.
// Usage: node tools/chengdu/deck-offsets.mjs [--south] --write
import {writeFileSync,readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {onlineRoads} from '../../tests/chengdu-fixture.mjs';
const south=process.argv.includes('--south');
const R=await onlineRoads(code=>(south?
 code.replace('Object.assign(deckOffsets,southernOffsets);',''):
 code.replace('supplement();','').replace('deckOffsets[r.id]','false'))
 .replace('qa:{fine','qa:{warp,fine'));
const {fine,cell,warp}=R.qa;
const {hypot,round,max,min,abs,ceil,sign}=Math;
const graph=new Map(),lines=new Map(),active=[],owners=new Map();
const key=p=>p.map(v=>round(v*1000)).join(',');
function vertex(p,allow=false){
 let n=graph.get(key(p));if(n)return n;
 graph.set(key(p),n={x:p[0],z:p[1],y:p[2],valid:allow,cap:6,mobility:1.32,dx:0,dz:0,fx:0,fz:0,f:0,near:[]});
 return n
}
for(const s of R.segments)if(s.k>=0&&s.r.kind!=='pedestrian'){
 if(!owners.has(s.r.id))owners.set(s.r.id,s.r.pts.map(p=>vertex(warp(p,s.r),true)));
 const a=vertex(s.a),b=vertex(s.b);
 const edge={a,b,limit:max(.012,min(4.25,s.len*.129)),w:s.half,s,steps:ceil(s.len/3.7)};
 a.near.push(edge);b.near.push(edge);
 lines.set(s,edge);
 for(const p of [a,b]){
   // Preserve the park boundary, clipping planes, legacy network seam
   // and all long edges that could change the number of generated tiles.
   // The independent southern pass sees legacy bridges, including their
   // already fitted approaches, as immovable constraints.
   if(south)p.cap=s.r.id<40000?0:min(p.cap,4.21);
   if(!p.valid||p.y<-.05||abs(p.z+4880)<85||p.z> -4930&&(abs(p.x+2120)<85||abs(p.x-1080)<85)||
       s.inside||s.len>204)p.cap=0;
   if(!s.r.link){
     p.cap=min(p.cap,s.k<2?2.86:3.34);
     p.mobility=min(p.mobility,s.k<2?.53:.78)
   }
   if(!p.y){p.cap=min(p.cap,1.8);p.mobility=min(p.mobility,.36)}
 }
 if(max(a.y,b.y)>.24&&(!south||s.z> -4810))active.push(edge)
}
const points=[...graph.values()];
function urge(p,x,z,w){
 if(p.cap<=0)return;
 p.fx+=x*w;p.fz+=z*w;p.f+=w
}
function cap(p){
 const d=hypot(p.dx,p.dz);
 if(d>p.cap){p.dx*=p.cap/d;p.dz*=p.cap/d}
}
const near=new Set();
function relax(){
 let peak=0,count=0;
 for(const {s,a,b,steps,w} of active){
   const x0=a.x+a.dx,z0=a.z+a.dz,x1=b.x+b.dx,z1=b.z+b.dz,len=hypot(x1-x0,z1-z0);
   if(len<.08)continue;
   const co=(x1-x0)/len,si=(z1-z0)/len;
   for(let i=0;i<=steps;i++){
     const t=i/steps,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,y=a.y+(b.y-a.y)*t;
     if(y<.24)continue;
     const q=fine.get(cell(x,z));if(!q)continue;
     for(const m of q.ways){
       if(m===s||m.r===s.r||m.r.kind==='pedestrian')continue;
       if(abs(m.co*co+m.si*si)<.55||min(m.y,m.y+m.dy)>y-.24||max(m.y,m.y+m.dy)<y-4.2)continue;
       if(abs(x-m.x)+abs(z-m.z)>m.len*.79+2*(w+m.half+10))continue;
       const other=lines.get(m);if(!other)continue;
       const c=other.a,d=other.b,bx=c.x+c.dx,bz=c.z+c.dz;
       const vx=d.x+d.dx-bx,vz=d.z+d.dz-bz,n=hypot(vx,vz);
       if(n<.08)continue;
       const U=vx/n,V=vz/n,u=(x-bx)*U+(z-bz)*V;
       if(u<0||u>n)continue;
       const k=u/n,dy=y-c.y-(d.y-c.y)*k;
       if(dy<=.29||dy>=4.16)continue;
       const v=(z-bz)*U-(x-bx)*V,ang=abs(U*co+V*si);
       const target=m.half+w*ang+.19;
       const gap=target-abs(v);
       if(gap<.012)continue;
       // Avoid moving two halves of a shared endpoint apart. The gap
       // opens progressively on either bank of the split.
       const strength=min(1,(dy-.29)/.38,(4.16-dy)/.52);
       const side=sign(v||1),force=min(gap,2)*side*strength;
       const f0=(1-t)**2,f1=t*t,g0=(1-k)**2,g1=k*k;
       const left=(a.cap?a.mobility*f0:0)+(b.cap?b.mobility*f1:0);
       const right=(c.cap?c.mobility*g0:0)+(d.cap?d.mobility*g1:0);
       const f=force*left/max(.01,left+right),g=force-f;
       urge(a,-V*f,U*f,f0);urge(b,-V*f,U*f,f1);
       urge(c,V*g,-U*g,g0);urge(d,V*g,-U*g,g1);
       count++
     }
   }
 }
 for(const p of points){
   if(!p.f)continue;
   const rate=.85/max(p.f,.1),dx=p.fx*rate,dz=p.fz*rate;
   peak=max(peak,hypot(dx,dz));
   p.dx+=dx;p.dz+=dz;cap(p);p.fx=p.fz=p.f=0;
   for(const e of p.near)near.add(e)
 }
 smooth();
 return {peak,count}
}
function smooth(){
 for(let j=0;j<14;j++)for(const {a,b,limit} of near){
   const x=a.dx-b.dx,z=a.dz-b.dz,d=hypot(x,z);
   if(d<=limit+.0002)continue;
   const t=(d-limit)/d,r=a.cap?b.cap?a.mobility/(a.mobility+b.mobility):1:0;
   a.dx-=t*x*r;a.dz-=t*z*r;b.dx+=t*x*(1-r);b.dz+=t*z*(1-r);
   cap(a);cap(b);
   for(const edge of a.near)near.add(edge);
   for(const edge of b.near)near.add(edge)
 }
}
let stats;
for(let n=0;n<18;n++){
 stats=relax();
 if(n===0)console.log('initial',stats);
 if(stats.peak<.002)break
}
for(let n=0;n<4;n++)smooth();
// At the throat of a Y-junction the two full-width decks physically
// coincide for a short distance. Fit the local vertical curves together
// until the two sets of wheels can be supported independently. Constrain
// both the grade and movement of linked nodes; never lift ground streets.
for(const p of points){
 p.dh=0;p.hcap=p.y>.13&&p.cap?min(1.93,p.y-.031,p.cap*.59):0
}
const joins=[];
for(const {s,a,b,steps,w} of active){
 const x0=a.x+a.dx,z0=a.z+a.dz,x1=b.x+b.dx,z1=b.z+b.dz;
 const n=ceil(s.len/1.05),co=(x1-x0)/s.len,si=(z1-z0)/s.len;
 for(let i=0;i<=n;i++){
   const t=i/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,y=a.y+(b.y-a.y)*t;
   if(y<.11)continue;
   const q=fine.get(cell(x,z));if(!q)continue;
   for(const m of q.ways){
     if(m.r===s.r||m.r.kind==='pedestrian'||min(m.y,m.y+m.dy)>y+.01||max(m.y,m.y+m.dy)<y-6.2)continue;
     const {a:c,b:d}=lines.get(m),vx=d.x+d.dx-c.x-c.dx,vz=d.z+d.dz-c.z-c.dz;
     const len=hypot(vx,vz),u=((x-c.x-c.dx)*vx+(z-c.z-c.dz)*vz)/len;
     if(u<0||u>len)continue;
     const k=u/len,diff=y-(c.y*(1-k)+d.y*k);
     if(diff<-.005||diff>6.2)continue;
     const v=abs((z-c.z-c.dz)*vx-(x-c.x-c.dx)*vz)/len;
     const gap=m.half+w*min(1,abs((co*vx+si*vz)/len))-v;
     if(gap<.27)continue;
     const coeff=new Map();
     for(const [p,f] of [[a,1-t],[b,t],[c,k-1],[d,-k]])if(p.hcap)
       coeff.set(p,(coeff.get(p)||0)+f);
     const terms=[...coeff].filter(([,f])=>abs(f)>.01);
     const weight=terms.reduce((v,[p,f])=>v+f*f*p.mobility,0);
     if(weight<.001)continue;
     // Existing shared decks remain paired. Do not lower a flyover
     // into another road while matching a nearby ramp.
     const separate=diff>2.24;
     joins.push({terms,weight,diff,separate,limit:separate?4.52:gap>.6?.205:.295});
     for(const [p] of terms)for(const e of p.near)near.add(e)
   }
 }
}
const clamp=(p,v)=>max(-p.hcap,min(p.hcap,v));
function smoothHeight(){
 for(const {a,b,s} of near){
   const x=a.x+a.dx-b.x-b.dx,z=a.z+a.dz-b.z-b.dz,d=hypot(x,z);
   const maxStep=max(abs(a.y-b.y),(south?.106:.109)*d);
   const h=a.y+a.dh-b.y-b.dh,miss=abs(h)-maxStep;
   if(miss<.0001)continue;
   const r=a.hcap?b.hcap?a.mobility/(a.mobility+b.mobility):1:0;
   const delta=sign(h)*miss;
   a.dh=clamp(a,a.dh-delta*r);b.dh=clamp(b,b.dh+delta*(1-r));
   for(const edge of a.near)near.add(edge);for(const edge of b.near)near.add(edge)
 }
}
for(let n=0;n<28;n++){
 for(const {terms,weight,diff,limit,separate} of joins){
   const h=terms.reduce((v,[p,f])=>v+p.dh*f,diff);
   const error=separate?limit-h:abs(h)-limit;
   if(error<=0)continue;
   const adjust=(separate?-1:sign(h))*error/weight*.54;
   for(const [p,f] of terms)p.dh=clamp(p,p.dh-adjust*f*p.mobility)
 }
 for(let k=0;k<9;k++)smoothHeight()
}
// The centre constraint alone misses the mitred edge on the inside
// of a bend, and the wide side of a skew crossing. Measure those ends
// against the fitted positions, then solve the remaining local seams.
function axis(e){
 if(e.axis)return e.axis;
 const {a,b}=e,x=a.x+a.dx,z=a.z+a.dz,X=b.x+b.dx-x,Z=b.z+b.dz-z;
 const length=max(.001,hypot(X,Z));
 return e.axis={x,z,length,co:X/length,si:Z/length}
}
function normal(e,other){
 const a=axis(e),b=other&&lines.get(other);
 if(!b)return [-a.si,a.co];
 const v=axis(b),k=max(.73,1+a.co*v.co+a.si*v.si);
 return [-(a.si+v.si)/k,(a.co+v.co)/k]
}
const shoulders=[];
for(const e of active){
 const {a,b,w,s}=e,{x:x0,z:z0,co,si,length}=axis(e);
 const [u0,v0]=normal(e,s.prev),[u1,v1]=normal(e,s.next);
 const n=ceil(length/.65);
 for(const side of [-w,w,0])for(let i=0;i<=n;i++){
   const t=i/n,y=(a.y+a.dh)*(1-t)+(b.y+b.dh)*t;
   if(y<.09)continue;
   const x=x0+t*length*co+side*(u0+(u1-u0)*t),z=z0+t*length*si+side*(v0+(v1-v0)*t);
   const q=fine.get(cell(x,z));if(!q)continue;
   for(const m of q.ways){
     if(m.r===s.r||m.r.kind==='pedestrian'||min(m.y,m.y+m.dy)>y+1.7||max(m.y,m.y+m.dy)<y-6.2)continue;
     const l=lines.get(m),axisB=axis(l),dx=x-axisB.x,dz=z-axisB.z;
     const k=(dx*axisB.co+dz*axisB.si)/axisB.length;
     if(k<-.001||k>1.001)continue;
     const depth=l.w-abs(dz*axisB.co-dx*axisB.si);
     if(depth<.36)continue;
     const c=l.a,d=l.b,h=y-(c.y+c.dh)*(1-k)-(d.y+d.dh)*k;
     if(h<-.32||h>4.43)continue;
     const coeff=new Map();
     for(const [p,f] of [[a,1-t],[b,t],[c,k-1],[d,-k]])if(p.hcap)
       coeff.set(p,(coeff.get(p)||0)+f);
     const terms=[...coeff].filter(([,f])=>abs(f)>.005);
     const weight=terms.reduce((v,[p,f])=>v+f*f*p.mobility,0);
     if(weight<.001)continue;
     const diff=a.y*(1-t)+b.y*t-c.y*(1-k)-d.y*k,separate=h>2.1;
     shoulders.push({terms,weight,diff,separate,limit:separate?4.18:depth>.77?.184:.24});
     for(const [p] of terms)for(const edge of p.near)near.add(edge)
   }
 }
}
for(let n=0;n<16;n++){
 for(const {terms,weight,diff,limit,separate} of shoulders){
   const h=terms.reduce((v,[p,f])=>v+p.dh*f,diff);
   const error=separate?limit-h:abs(h)-limit;
   if(error<=.0001)continue;
   const adjust=(separate?-1:sign(h))*error/weight*.48;
   for(const [p,f] of terms)p.dh=clamp(p,p.dh-adjust*f*p.mobility)
 }
 for(let k=0;k<6;k++)smoothHeight()
}
console.log('fitted shoulders',shoulders.length);
for(let k=0;k<95;k++)smoothHeight();
console.log('height fits',joins.length,points.filter(p=>abs(p.dh)>.001).length);
const result={};
let maximum=0,moved=0;
for(const [id,nodes] of owners){
 if(south&&id<40000)continue;
 const fix=[];
 for(let i=0;i<nodes.length;i++){
   const p=nodes[i],x=round(p.dx*100),z=round(p.dz*100);
   const dh=round(p.dh*1000);
   if(x||z||dh){fix.push(i,x,z,dh);moved++;maximum=max(maximum,hypot(x,z)*.01)}
 }
 if(fix.length)result[id]=fix
}
const out=new URL('../../src/chengdu-map/'+(south?'south':'deck')+'-offsets.js',import.meta.url);
const data=' // Generated by tools/chengdu/deck-offsets.mjs. Point index, east/south in cm, height in mm.\n const '+(south?'southernOffsets':'deckOffsets')+'={\n'+Object.entries(result).map(([key,row])=>'   '+key+':['+row.join(',')+']').join(',\n')+'\n };\n';
console.log({stats,moved,maximum,ways:Object.keys(result).length,bytes:data.length});
if(process.argv.includes('--write'))writeFileSync(out,data);
else assert.equal(readFileSync(out,'utf8').replaceAll('\r','')===data,true,'Run with --write to refresh the generated deck offsets')
