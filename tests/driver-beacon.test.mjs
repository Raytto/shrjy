// Drive the order presentation without booting a room or WebGL.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const src=readFileSync(new URL('../src/online/driver-beacon.js',import.meta.url),'utf8');
function fixture(a=0){
 const site={x:0,y:2,z:0,a};
 const job={id:'A',stage:'pickup',avatar:2,from:site,to:{...site,x:500}};
 const car={x:0,y:2,z:8,a,def:{w:2},sp:4},data={people:[44,null]};
 let person=null;
 const colours=[];
 const env={
   ...Object.fromEntries(['abs','min','atan2','sin','cos','hypot','exp','PI'].map(k=>[k,Math[k]])),
   sim:0,M:()=>({}),clamp:(n,l,h)=>Math.min(h,Math.max(l,n)),ang:(x,y)=>y-x,
   blip:(p,q)=>Math.hypot(p.x-q.x,p.z-q.z),camera:{position:{...car}},vehicle:car,
   rideInfo:{seat:0},mine:()=>({data}),coats:[1,2,3],tones:[4,5,6],
   contactY:(x,z,y)=>y,obAt:()=>false,drops:{mesh:{count:0},cap:90},dyn:{mesh:{count:0},cap:90},
   trs:(m,...values)=>assert(values.every(Number.isFinite)),
   model:(m,x,y,z,w,h,d,tint,id,a,p,r,batch)=>{
     assert([x,y,z,w,h,d,a,p,r].every(Number.isFinite));
     assert.equal(batch,env.drops);colours.push(tint)
   },
   personMesh:n=>{
     // The body transform includes swim * .59 even when standing.
     assert([n.x,n.y,n.z,n.a,n.tilt,n.step,n.speed,n.swim*.59].every(Number.isFinite));
     person={...n}
   }
 };
 const api=runInNewContext(src+'\nDriverBeacon',env);
 function draw(order=job){
   person=null;colours.length=0;env.sim+=.06;api.draw(order);
   assert(colours.length<=28);
   return person
 }
 return {env,car,data,job,draw,reset:api.reset,colours}
}

test('a right-hand shoulder follows road heading and skips blocked positions',()=>{
 const {env,draw}=fixture(Math.PI/2);
 env.obAt=(x,y,z)=>z<2;
 const guest=draw();
 assert(Math.abs(guest.x)<.001&&guest.z>2);
 assert.equal(guest.wave,1);assert.equal(guest.palette,3);assert.equal(guest.skin,6);
 env.camera.position.z=150;assert.equal(draw(),null)
});
test('only a stopped driver with room triggers steps toward the door',()=>{
 const {car,data,draw,env}=fixture();
 const initial=draw();
 car.sp=1.61;assert.equal(draw().speed,0);
 car.sp=0;data.people[1]=11;assert.equal(draw().speed,0);
 data.people[1]=null;env.rideInfo.seat=1;assert.equal(draw().speed,0);
 env.rideInfo.seat=0;
 const walking=draw();
 assert(walking.z>initial.z&&walking.speed>0&&!walking.wave);
 car.sp=9;
 for(let i=0;i<4;i++)draw();
 assert(Math.abs(draw().z-initial.z)<1e-6)
});
test('a confirmed passenger leaves only a short check, no street duplicate or stale icon',()=>{
 const {draw,env,job,colours,reset}=fixture();
 assert(draw());assert(colours.includes(0xffac24));
 job.stage='ride';assert.equal(draw(),null);
 assert(colours.includes(0x33efad));assert(!colours.includes(0xffac24));
 env.sim+=.66;draw();assert.equal(colours.length,0);
 env.camera.position.x=500;assert.equal(draw(),null);assert(colours.includes(0x33efad));
 draw(null);assert.equal(colours.length,0);
 env.camera.position.x=0;job.stage='pickup';assert(draw());
 reset();job.stage='ride';draw();assert.equal(colours.length,0)
});
test('an exhausted drawing budget or a blocked pavement cannot create a hidden actor',()=>{
 const {draw,env,colours,reset}=fixture();
 env.obAt=()=>true;assert.equal(draw(),null);
 assert(colours.includes(0xffac24));
 reset();env.obAt=()=>false;
 env.dyn.mesh.count=env.dyn.cap;env.drops.mesh.count=env.drops.cap;
 assert.equal(draw(),null);assert.equal(colours.length,0);
 env.dyn.mesh.count=env.drops.mesh.count=0;assert(draw())
});
