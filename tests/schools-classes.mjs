// Cover every floor, doorway, inner aisle, real desk mask and bridge.
// The shipped shader geometry and collision masks share these same objects.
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
const V=(...a)=>new T.Vector3(...a),scene=new T.Scene();
let hour=10;
const code=read('cdplaces.js')
  .replace('return {sections:schoolSteps,','return {classrooms,fitted,schoolChoir,sections:schoolSteps,')
  .replace('return {wing,branches,show}', 'return {wing,branches,show,inside,probe:()=>event}');
const P=runInNewContext(read('schoolSafety.js')+'\n'+code+';CDPlaces',{
 T,scene,document,CDData,uniforms:{},windowClock:'',terrainSolid:{},sampleShadow:'',V,inGameTime:()=>hour
});
P.init();
const site=P.sites.find(s=>s.avenue===69),{classrooms,fitted}=P.schools;
const at=(u,v,y)=>V(site.x+site.c*u-site.t*v,y,site.z+site.t*u+site.c*v);
assert.equal(classrooms.length,50);
let samples=0,bridges=0;
const counts=new Map();
function check(path,y,label){
  for(let j=1;j<path.length;j++){
    const [a,b]=path[j-1],[c,d]=path[j],n=Math.ceil(Math.hypot(a-c,b-d)/.132);
    for(let i=0;i<=n;i++){
      const x=a+(c-a)*i/n,z=b+(d-b)*i/n,p=at(x,z,y);
      const floor=P.floor(p.x,p.y,p.z,.29);
      assert(!P.blocked(p.x,p.y+.01,p.z,.32,1.72,.35),'blocked '+[label,x,y,z]);
      assert(Math.abs(floor-y)<.001,'floor '+[label,x,y,z,floor]);samples++
    }
  }
}
for(const q of classrooms){
  const {l,r,door,front,mid,pos,y,owner}=q,id=owner.parcel.key;
  counts.set(id,(counts.get(id)||0)+1);
  check([[door,front+1.061],[door,mid],[r-1.879,mid],[r-1.879,front+1.061]].map(([u,v])=>pos(u,v)),y,id);
  const u=(l+r)*.5,p=at(...pos(u,mid+1.631),y),o=at(...pos(u,front+1.067),y+1.57);
  assert(P.blocked(p.x,p.y+.01,p.z,.32,1.72,.35),'desk '+id);
  const dest=at(...pos(u,front-.406),y+1.57),ray=P.ray(o,dest.sub(o).normalize(),2);
  assert.equal(ray?.o.parcel?.key,id);
  assert(Math.abs(ray.d-1.113)<.0015,'window '+[id,u,y,ray.d]);
  const up=at(...pos(u,mid),y),cap=P.ray(up,V(0,1,0),4.32);
  assert.equal(cap?.o.parcel?.key,id);
  assert(cap.d>3.05&&cap.d<3.62,'ceiling '+[id,y,cap.d])
}
assert.deepEqual([...counts],[['a6902',20],['a6903',20],['a6904',10]]);
for(let k=1;k<=4;k++){
  const old=samples;
  check([[-20,16.49],[-29.59,16.49],[-29.59,-17.34],[-20,-17.34]],.14+3.65*k,'bridge');
  bridges+=samples-old
}
const q=classrooms.find(q=>q.owner.parcel.key==='a6902'&&q.k===4&&q.l===-14.66);
for(let i=0;i<23;i++){
  const n=fitted.size;
  P.update(q.X,q.Z,q.y);
  assert(fitted.size<=n+1&&fitted.has(q)&&q.mesh.visible,'fitting priority')
}
const draw=q.mesh,meshCount=fitted.size,nearBytes=[...fitted].reduce((total,o)=>{
  const g=o.mesh.geometry;
  return total+g.index.array.byteLength+Object.values(g.attributes).reduce((a,t)=>a+t.array.byteLength,0)
},0);
let disposed=0;
draw.geometry.addEventListener('dispose',()=>disposed++);
const owner=q.owner.parcel;
owner.down=true;
P.update(q.X,q.Z,q.y);
for(const w of fitted)assert.notEqual(w.owner.parcel,owner);
assert.equal(disposed,1);assert(!scene.children.includes(draw));
assert(P.floor(q.X,q.y,q.Z,.29)<q.y-2);
owner.down=false;
P.update(q.X,q.Z,q.y);
assert(fitted.has(q)&&q.mesh.visible);
assert(Math.abs(P.floor(q.X,q.y,q.Z,.29)-q.y)<.001);
P.update(site.x+95,site.z,5);
assert.equal(fitted.size,0);
console.log('Wenmiao classrooms',JSON.stringify({counts:[...counts],samples,bridges,meshCount,nearBytes}));
const choir=P.schools.schoolChoir;
const phase=(s,u=0,v=0)=>{
  hour=11.5+s/15;
  const p=at(u,v,2);
  P.update(p.x,p.z,p.y);
  return choir.probe()
};
assert(!phase(-.01));
assert(!phase(2.6,198));
const e=phase(0);
assert(e);
// Listener coordinates are world-space. The footprint is rotated 0.603
// radians. Cover the three teaching wings and all sides outside the quad.
for(const [u,v,y,expected] of [
  [0,0,1.72,true],[-12,-22,16,true],[5,22,13,true],[-40,5,10,true],
  [24.61,7.51,10,true],[24.61,7.51,13,false],[0,0,19,false],
  [41.3,98,1.72,false],[60,13.7,1.72,false],[0,-27,5,false],
  [-48,5,1.72,false],[0,26,1.72,false],[28,0,1.72,false]
]){
  const p=at(u,v,y);
  assert.equal(choir.inside(site,p.x,p.z,p.y),expected,'audible '+[u,v,y]);
}
for(const room of classrooms)assert(choir.inside(site,room.X,room.Z,room.y+1.5));
const students=e.students.length;
assert(students>278);
assert.equal(e.arm.count,students*2);
assert.equal(e.page.count,students*2);
let bearings=0,tree=0,ground=0;
for(const p of [...e.students,...e.flags]){
  const y=P.floor(p.x,p.y-.434,p.z,.046);
  assert(Math.abs(y-p.y)<.002,'student support '+[p.u,p.v,p.y,y]);
  bearings++
}
for(const s of [1.02,1.55,1.87,3.14,6.73,9.54,15.89,18.67,22.43,24,27.55,34.43]){
  assert.equal(phase(s),e);
  for(const m of e.batches)assert(m.count<=m.instanceMatrix.count&&m.instanceMatrix.array.every(Number.isFinite),'batch '+m.name)
}
assert.equal(e.page.count,students*8);
for(let i=0;i<e.pieces.length;i++){
  const p=e.pieces[i],Y=e.page.instanceMatrix.array[i*16+13];
  if(p.tip){
    assert(Math.abs(Y-p.tip.y-.009)<.001);
    tree++
  }else{
    assert(Math.abs(Y-p.y)<.001);ground++
  }
}
assert(tree>56&&ground>1740);
// Same instant from the point of view of a player who only arrived now.
const late=e.page.instanceMatrix.array.slice();
assert(!phase(34.43,175));
const join=phase(34.43);
assert.deepEqual(join.page.instanceMatrix.array,late);
let released=0;
for(const m of join.batches)m.geometry.addEventListener('dispose',()=>released++);
owner.down=true;
assert(!phase(25.79),'one wing cancels the entire gathering');
assert.equal(released,join.batches.length);
for(const m of join.batches)assert(!m.visible&&!m.count&&!scene.children.includes(m));
owner.down=false;
assert(!phase(25.79),'no replacement students on the same day');
// Simulate a single missing slab and verify the support subscriber, not the
// damage source. Geometry edits and peer replication have their own tests.
const drop=(p,rev)=>{
  const {x,z,y}=p;
  const u=(x-site.x)*site.c+(z-site.z)*site.t,v=(z-site.z)*site.c-(x-site.x)*site.t;
  const tile=site.hit.find(o=>o.parcel===owner&&Math.abs(o.top-y)<.002&&
    Math.abs(o.x-u)<o.w&&Math.abs(o.z-v)<o.d);
  assert(tile);
  tile.unseated=true;
  owner.cutRev=rev;
  for(let k=0;k<18;k++)phase(8.12,-11,-21);
  return tile
};
const actor=join.students.find(p=>p.w.owner.parcel===owner&&p.u<0&&p.v< -16&&p.y>14);
assert(actor);
const rail=drop(actor,1);
assert(!choir.probe());
const desk=q.bins.find(o=>o.i===1),slot=drop({...desk,y:q.y},2);
assert(desk.o.unseated);
assert(!P.blocked(desk.x,q.y+.01,desk.z,.24,1.72,.35));
slot.unseated=rail.unseated=false;owner.cutRev=3;
for(let k=0;k<18;k++)phase(8.12,-11,-21);
assert(!choir.probe()&&!desk.o.unseated);
assert(P.blocked(desk.x,q.y+.01,desk.z,.24,1.72,.35));
assert(!phase(37.499));
assert(!phase(37.5));
assert(!phase((18-11.5)*15));
assert(!phase((23.999-11.5)*15));
assert(!phase(-11.5*15));
assert(!phase(-.001));
assert(phase(0)&&choir.probe()!==join);
// A repaired gallery keeps its cut revision. All 320 seats are available
// immediately on the new day, even if the first frame arrives very late.
assert.equal(choir.probe().arm.count,students*2);
assert.deepEqual(phase(34.43).page.instanceMatrix.array,late);
assert(phase(37.499));
assert(!phase(37.5));
console.log('Courtyard cheer',JSON.stringify({students,tree,ground,bearings,batches:released}));
