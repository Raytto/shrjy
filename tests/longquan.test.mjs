// Geometry and deterministic state tests. Real GPU, UI and WebSocket
// coverage live in longquan-web.mjs and longquan-online.mjs.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sourceReader} from '../tools/sources.mjs';
import tracks from '../hosting/online/race-tracks.mjs';
import ward from '../hosting/online/race-ward.mjs';
import {mountain} from './longquan-terrain.mjs';

test('three deterministic crowns stay on each solid trunk without changing the road clearance',()=>{
 const trees=new Map(),turns=new Set();
 const {L,objects}=mountain((o,x,y,z,w,h,d,colour,material,angle)=>{
   if(o.type!=='tree')return;
   if(material===51){
     assert.equal(o.x,x);assert.equal(o.z,z);
     trees.set(o,[]);return
   }
   assert.equal(material,52);
   const H=o.h/.9,reach=Math.hypot(x-o.x,z-o.z),base=o.y-H*.45;
   assert.ok(Math.abs(w-H*.52)<1e-6&&d<=w);
   assert.ok(reach<=H*.22&&y>base&&y<base+H);
   assert.ok(Number.isInteger(colour)&&colour>=0&&colour<=0xffffff);
   turns.add(Math.round(angle*10));trees.get(o).push([y,colour])
 });
 L.reset();L.index();
 assert.equal(trees.size,objects.filter(o=>o.type==='tree').length);
 assert.ok(trees.size>4000&&turns.size>50);
 for(const [tree,crowns] of trees){
   assert.equal(crowns.length,3);assert.ok(!L.roadAt(tree.x,tree.z));
   assert.ok(crowns[0][0]<crowns[1][0]&&crowns[1][0]<crowns[2][0]);
   assert.ok(crowns[2][1]>crowns[1][1])
 }
});

test('full ascent, both race grids, timing data, shoulders and protected rails',()=>{
  const {L,objects,districts,CDTerrain}=mountain();
  L.reset();L.index();L.index();
  const path=L.route(true),start=path[0],end=path.at(-1);
  assert.deepEqual([start.x,start.z,start.y],[CDTerrain.foot,CDTerrain.passZ,0]);
  assert.ok(Math.abs(end.x-23540.99)<.01&&Math.abs(end.z-111.96)<.01&&Math.abs(end.y-304.9)<.01);
  assert.ok(path.length===3809&&L.length>7613&&L.length<7614);
  assert.deepEqual(districts.map(d=>d.venue),['up','down',undefined]);
  assert.ok(districts[2].longquanView&&Math.abs(L.ground(districts[2].a,districts[2].b)-148)<.001);
  let steep=0,gap=0;
  for(const [i,p] of path.entries()){
    if(i)steep=Math.max(steep,Math.abs((p.y-path[i-1].y)/(p.s-path[i-1].s)));
    assert.ok(L.roadAt(p.x,p.z));
    for(const d of [-7.4,0,7.4]){
      const y=L.ground(p.x+Math.cos(p.a)*d,p.z+Math.sin(p.a)*d);
      if(y==null){assert.ok(p.s<8);continue}
      gap=Math.max(gap,Math.abs(y-p.y))
    }
  }
  assert.ok(steep<.081&&gap<.31,`grade ${steep}, contact gap ${gap}`);
  const rails=objects.filter(o=>o.raceRail);
  assert.ok(rails.length>=1835);
  for(const q of [tracks.up,tracks.down]){
    const zone=ward.from(q);
    assert.equal(q.stations.length,111);
    assert.ok(Math.abs(q.length-7529.31)<.03);
    for(const [x,y,z] of [...q.grid,...q.stations]){
      assert.ok(L.roadAt(x,z)&&Math.abs(L.ground(x,z)-y)<.33&&zone.inside(x,y,z),q.id+' deck '+[x,y,z])
    }
    for(const o of rails)assert.ok(zone.inside(o.x,o.y,o.z),q.id+' rail '+[o.x,o.y,o.z])
  }
});


test('the landing query is side-effect free and the pass can commit before the first camera draw',()=>{
 const {L,meshes,random}=mountain(),seed=random();
 L.reset();const p=L.route(true)[1890],x=p.x,z=p.z;
 const count=L.arrival(x,z);assert(count>4);
 assert.equal(L.arrival(x,z,performance.now()-1),count);
 assert.equal(meshes.length,0);assert.equal(L.arrival(0,0),0);
 assert.equal(L.arrival(x,z,performance.now()+3000),0);
 assert.equal(L.arrival(x,z),0);assert(L.stats().fine>0);
 assert.equal(L.stats().coarse,count);
 assert.equal(random(),seed)
});
test('collision before draw, same IDs after deferred cuts, LOD seams and release',()=>{
  const {L,meshes,objects,random,camera}=mountain(),initial=random();
  for(const _ of L.resetSteps())assert.equal(random(),initial);
  assert.equal(random(),initial);
  assert.equal(meshes.length,0);
  const first=objects.slice(),p=L.route(true)[1890],x=p.x,z=p.z;
  const y=L.ground(x,z);
  assert.ok(L.dig({x,y,z},5.6,()=>{})>0&&L.ground(x,z)<y-1);
  assert.equal(meshes.length,0);
  camera.position={x,z};L.prepare(x,z,true);L.draw();
  assert.ok(L.stats().preview>0&&L.stats().coarse<=4);
  const before=L.stats();L.pump(x,z,performance.now()-1);assert.deepEqual(L.stats(),before);
  function inspect(){
    const seams=new Map();
    let checked=0;
    for(const m of meshes){
      const geom=m.geometry;
      assert.ok(!geom.disposed);
      const {position:P,slope:N}=geom.attributes;
      assert.equal(P.count,N.count);
      assert.equal(geom.index.count%3,0);
      for(const k of geom.index.array)assert.ok(k<P.count);
      for(let i=0;i<P.count;i++){
        const a=P.getX(i),b=P.getZ(i),h=P.getY(i);
        assert.ok(Math.abs(L.ground(a,b)-h)<.0001);
        if((a-19744)%480!==0&&(b+2688)%480!==0)continue;
        const id=a*65536+b,q=[h,N.getX(i),N.getY(i)];
        if(seams.has(id)){checked++;assert.deepEqual(seams.get(id),q)}
        else seams.set(id,q)
      }
    }
    assert.ok(checked>8000)
  }
  inspect();
  for(let i=0;i<24;i++)L.pump(x,z,performance.now()+5000);
  L.draw();
  assert.equal(L.stats().preview,0);assert.ok(L.stats().fine>0);inspect();
  for(const _ of L.resetSteps())assert.equal(random(),initial);
  assert.equal(L.ground(x,z),y);
  assert.deepEqual(first,objects.slice(first.length));
  camera.position={x:0,z:0};L.draw();L.pump(0,0,performance.now()+5000);
  assert.equal(L.stats().drawn,0);assert.equal(L.stats().fine,0);
  assert.equal(random(),initial)
});

test('G318 protected rails reject perpendicular speed on straight and angled contacts from either side',()=>{
  const {L,objects}=mountain();L.reset();
  const {read}=sourceReader(new URL('../src/',import.meta.url));
  // Use the exact oriented footprints and car solver. Only sounds, cosmetic
  // effects and broad-phase queries are fixtures. The input positions lie on
  // the middle face of each segment, with a forward or reverse tangent.
  const contact=Function([
    read('core.js').split(/\r?\n/).slice(3,5).join('\n'),
    'const V=(x,y,z)=>({x,y,z}),race=true,hitCar=(c,n)=>c.hull-=n;',
    'const GarageWear={shunt(){}},TownSound={material(){}},sfx=()=>{};let shaking=0;',
    ...['contact-impulse','obstacle-impact'].map(k=>readFileSync(new URL('../src/vehicles/damage/'+k+'.js',import.meta.url),'utf8')),
    'return RoadLoad.contact'
  ].join('\n'))();
  const rails=objects.filter(o=>o.raceRail&&o.via==='longquan');
  assert.ok(rails.length>=1835);
  for(const o of rails){
    o.draw=[{}];
    for(const sign of [-1,1]){
      const nx=sign*o.oc,nz=-sign*o.os;
      for(const tangent of [-21,0,21]){
        const vx=-nx*12+o.os*tangent,vz=-nz*12+o.oc*tangent;
        const speed=Math.hypot(vx,vz),si=vx/speed,co=-vz/speed;
        const c={def:{w:1.92,d:4.565,h:1.331,kg:950},x:o.x+nx*1.15,z:o.z+nz*1.15,
          y:o.y-.48,hull:85,hullMax:85,locked:0,pitch:0,spin:0};
        const q={o,u:o.x+nx*.14,v:o.z+nz*.14,y:c.y,before:{x:o.x+nx*.44,z:o.z+nz*.44}};
        const hit=contact(c,q,si,co,vx,vz);
        assert.ok(hit.stopped&&!o.dead&&hit.jn>0&&hit.nx*nx+hit.nz*nz>.999);
        assert.ok(hit.X*nx+hit.Z*nz>0&&c.hull<85&&c.hull>0);
        if(tangent)assert.ok(c.railRub>0&&(hit.X*o.os+hit.Z*o.oc)*tangent>0)
      }
    }
  }
});
