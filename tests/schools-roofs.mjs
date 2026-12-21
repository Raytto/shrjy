// Scan the shipped triangle buffers, independently of roofShape's capture
// order. A visually plausible but flat or rectangular collision sheet fails.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';
const root=new URL('../',import.meta.url),{read}=sourceReader(new URL('src/',root));
const T=runInNewContext(readFileSync(new URL('vendor/three.min.js',root),'utf8')+';T',{AbortController,console});
const document={createElement:()=>({getContext:()=>({
 translate(){},save(){},restore(){},scale(){},fillText(){},measureText(t){return {width:t.length*45}}
})})};
const CDData=runInNewContext(read('cddata.js')+';CDData',{Blob,Response,atob,DecompressionStream,TextDecoder});
const V=(...a)=>new T.Vector3(...a);
const P=runInNewContext(read('cdplaces.js')+';CDPlaces',{
 T,scene:new T.Scene(),document,CDData,uniforms:{},windowClock:'',terrainSolid:{},sampleShadow:'',V
});
P.init();
const site=P.sites.find(s=>s.avenue===69),roofs=site.hit.filter(o=>o.roof&&!o.roof.ramp);
const slopes=site.hit.filter(o=>o.roof?.ramp);
assert.equal(slopes.length,1);
assert.equal(slopes[0].parcel.key,'a6901');
const at=(u,v,y)=>V(site.x+site.c*u-site.t*v,y,site.z+site.t*u+site.c*v);
for(let i=0;i<=96;i++){
  const v=(i+.5)/97,y=.99-v*.931;
  for(const u of [-2.32,0,2.32]){
    const q=at(41.3+u,93+4.22*v,2.4),ray=P.ray(q,V(0,-1,0),2.5);
    if(ray?.o?.parcel?.key==='a6901'&&ray.p.y>1&&i<11)continue; // the two foreground columns
    assert(ray&&Math.abs(ray.p.y-y)<1e-5,'gate gradient '+[q.x,q.z,ray?.p.y,y]);
    if(i>=10)assert(Math.abs(P.floor(q.x,y+.1,q.z,0)-y)<1e-5);
  }
}
const {attributes:{position,ink},index}=site.base.geometry;
// Check the finished geometry in the air over the platform, including
// any overlay on either side. Each plain cloth is eight unprinted quads.
const cloth=new Map([[0xca2520,0],[0xe7af31,0],[0x198065,0]]);
for(let i=0;i<ink.count;i++){
  const y=position.getY(i);if(y<9.9||y>13.42)continue;
  const dx=position.getX(i)-site.x,dz=position.getZ(i)-site.z;
  const x=dx*site.c+dz*site.t,z=dz*site.c-dx*site.t;
  if(x<40.23||x>41.42||z<2.4||z>8.6)continue;
  const rgb=ink.getX(i)*65536+ink.getY(i)*256+ink.getZ(i);
  if(cloth.has(rgb)){
    assert.equal(ink.getW(i),0,'plain cloth');
    cloth.set(rgb,cloth.get(rgb)+1)
  }else assert([0xb6bec3,0xeebc53].includes(rgb),'unexpected flag detail '+rgb.toString(16))
}
assert.deepEqual([...cloth.values()],[32,32,32],'red, yellow and green plain flags');
// Replay the real label rule with the assembled campus. Leave the
// parent road index out of this test to make street fallbacks explicit.
const guide=readFileSync(new URL('src/chengdu-map/guide.js',root),'utf8');
const where=runInNewContext(guide.slice(guide.indexOf('function inWenmiao('),guide.indexOf('function* destinations()'))+';where',{
  ready:true,CDTerrain:{metro:()=>true},places:()=>P,hypot:Math.hypot,
  inTube:(x,y)=>y<-2.5,driverRoad:()=>'on road',water:()=>false,nearest:()=>null
});
const nameAt=(u,v,h=0,heading)=>{const p=at(u,v,h);return where(p.x,p.z,p.y,heading)};
const name='石室中学（四中）';
for(const point of [[-11.89,-15.34,14.74],[-45.42,-45.74],[-117.61,-111.9],[97.3,49.9],[88.45,-2.38]]){
  assert.equal(nameAt(...point),name,'campus HUD '+point)
}
for(const point of [[-76.8,-21.7],[-112,-53],[-22,-119],[-11.89,-15.34,-3.6],[-117.61,-111.9,57]]){
  assert.notEqual(nameAt(...point),name,'campus label escaped '+point)
}
assert.equal(nameAt(-11.89,-15.34,0,.54),'on road');
const counts=new Map(roofs.map(q=>[q,0]));
let dz=0,oblique=0,exposed=0,bearing=0,wall=0;
for(const [key,x,z,w] of [['a6905',31.22,-14.48,11.37],['a6906',27.48,29.57,11.61]]){
  const dist=y=>{
    const q=at(37.52,z,y),ray=P.ray(q,V(-site.c,0,-site.t),12);
    assert.equal(ray?.o.parcel?.key,key);
    const r=37.52-ray.p.distanceTo(q)-x;
    assert(Math.abs(r-w*.5*(1-.15*y/15.84))<.066,'taper '+[key,r,y]);
    return r
  };
  assert(dist(2)>dist(13)+.5);
}
assert.equal(roofs.length,13);
const gallery=roofs.filter(o=>o.parcel.key==='a6909');
assert.equal(gallery.length,3);
const middle=gallery.find(o=>Math.abs(o.z-7.51)<.1);
assert(middle&&middle.roof.height(middle.x,middle.z)<7);
for(const b of [-1,1]){
  const wing=gallery.find(o=>(o.z-7.51)*b>10);
  assert(wing&&wing.roof.height(wing.x,wing.z)>15);
  const cast=v=>P.ray(at(29.39,v,30),V(0,-1,0),32);
  const top=cast(wing.z),centre=cast(7.51);
  assert.equal(top.o.parcel.key,'a6909');assert.equal(centre.o.parcel.key,'a6909');
  assert(top.p.y-centre.p.y>3,'recessed upper gallery');
  // Every tread must provide a physical surface at the visible level.
  // The back of the rostrum descends to the path through the gallery.
  const surface=(x,z,y)=>{
    const p=at(x,z,y+.01);
    assert(Math.abs(P.floor(p.x,p.y,p.z,0)-y)<.001,'tread support '+[x,z,y]);
    assert(!P.blocked(p.x,p.y,p.z,0,1.72,.31),'tread headroom '+[x,z,y]);
    assert(P.blocked(p.x,y-.1,p.z,0,1.72,.03),'tread solid '+[x,z,y])
  };
  for(let i=0;i<8;i++){
    surface(43.45-i*.421,6.33+b*10.58,.1+.18*(i+1));
    surface(37.78+i*.24,6.33+b*5.19,.1+.18*(i+1))
  }
  for(let i=0;i<3;i++)surface(32.11+b*(2.02+i*.421),6.22,.46-.13*i)
}
for(let i=0;i<index.count;i+=3){
  if(ink.getW(index.getX(i))!==6)continue;
  const xyz=[0,1,2].map(j=>V().fromBufferAttribute(position,index.getX(i+j)));
  const n=V().subVectors(xyz[1],xyz[0]).cross(V().subVectors(xyz[2],xyz[0])).normalize();
  if(Math.abs(n.y)<.02||Math.abs(n.y)>.999999)continue;
  const q=xyz[0].add(xyz[1]).add(xyz[2]).multiplyScalar(1/3),a=q.x-site.x,b=q.z-site.z;
  const x=a*site.c+b*site.t,z=b*site.c-a*site.t;
  const slab=roofs.find(s=>{
    const dx=x-s.x,dy=z-s.z;
    return Math.abs(dx*s.c+dy*s.t)<s.w&&Math.abs(dy*s.c-dx*s.t)<s.d&&
      Math.abs(s.roof.height(x,z)-q.y)<.004
  });
  assert(slab,'unmatched tile '+[i,x,q.y,z,n.y]);
  const y=slab.roof.height(x,z),id=slab.parcel.key;
  counts.set(slab,counts.get(slab)+1);
  dz=Math.max(dz,Math.abs(y-q.y));
  // An oblique ray constructed from the rendered tile centroid, down to
  // the exact face and not the upper extent of a broad collision box.
  const hit=slab.roof.ray(x-.004,y+.1,z+.005,.04,-1,-.05,0,.2);
  assert(hit&&Math.abs(hit[0]-.1)<1e-5,'missed pitch '+[id,x,y,z,hit]);
  const norm=V(hit[1]*site.c-hit[3]*site.t,hit[2],hit[1]*site.t+hit[3]*site.c);
  assert(Math.abs(norm.dot(n))>.999,'normal '+[id,x,y,z,Math.abs(norm.dot(n))]);
  oblique++;
  // The lower tier is covered by the upper one in the middle. Test the
  // integrated player and projectile queries on the exposed field only.
  const p=at(x,z,40),dir=V(0,-1,0),ray=P.ray(p,dir,45);
  assert(ray&&ray.p.y>y-.003,'hole '+[id,x,y,z,ray?.p.y]);
  if(Math.abs(ray.p.y-y)>.003)continue;
  assert.equal(ray.o.parcel,slab.parcel,id);
  assert(Math.abs(P.floor(p.x,39,p.z,0)-y)<.003,'support '+[id,x,y,z]);
  assert(P.blocked(p.x,y-.76,p.z,0,1.72,.31),'blocking '+[id,x,y,z]);
  assert(!P.blocked(p.x,y+.046,p.z,0,1.72,.31),'walkable '+[id,x,y,z]);
  assert(Math.abs(n.dot(ray.n))>.999,'entry '+[id,x,y,z]);
  assert(!P.ray(p,dir,40-y-.03),id+' beyond range');
  exposed++;
}
for(const [slab,n] of counts){
  assert.equal(n,240,slab.parcel.key+' tile count');
  // Destruction and repair remove cover and footing with the same piece.
  const u=slab.w*.24,v=slab.d*.88;
  const q=at(slab.x+u*slab.c-v*slab.t,slab.z+v*slab.c+u*slab.t,40);
  const shot=()=>P.ray(q,V(0,-1,0),45);
  const s=shot();assert.equal(s?.o.parcel?.key,slab.parcel.key);
  assert(Math.abs(P.floor(q.x,39,q.z,.29)-s.p.y)<.02,'foot radius '+slab.parcel.key);
  slab.parcel.down=true;
  assert.notEqual(shot()?.o.parcel?.key,slab.parcel.key);
  assert(P.floor(q.x,39,q.z,.29)<s.p.y-1);
  slab.parcel.down=false;
  assert.equal(shot()?.p.y,s.p.y);
  bearing++
}
for(const s of P.sites.filter(s=>s.school))for(const t of s.plots){
  const b=t.lots[0];
  if(+b.key.slice(-2)<40)continue;
  assert(b.skins.length>=8&&b.limit===7,b.key);
  for(const o of b.bounds.filter(q=>!q.base)){
    const x=s.x+s.c*o.x-s.t*o.z,z=s.z+s.t*o.x+s.c*o.z;
    assert(P.blocked(x,.06,z,.3));
    b.down=true;assert(!P.blocked(x,.06,z,.3),b.key+' ghost');
    b.down=false;assert(P.blocked(x,.06,z,.3),b.key+' repair')
  }
  wall++
}
assert.equal(wall,44);assert(exposed>1600);
console.log('PASS',{oblique,exposed,bearing,wall,maxDelta:dz});
