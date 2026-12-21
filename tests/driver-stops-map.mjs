// node tests/driver-stops-map.mjs <previewHost.exe>
// Offline WebView2 integration check. No live accounts or network orders.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {build,pack,unpack} from '../build.mjs';
import {driverStops} from '../hosting/online/driver-stops.mjs';
import hospitals from '../hosting/online/hospitals.mjs';

function fixture(stops,clinics){
 capturing=true;soundOn=false;
 window.checkDriverStops=()=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);BasinRain.choose(1);
   HospitalNet.set(clinics);
   const visit=({x,y,z,a})=>{
     Object.assign(player,{x,y,z,a,fly:false,ground:true});
     CDRoads.update(x,z,3);CDPlaces.update(x,z,3);
   };
   const land=(x,z)=>!overWater(x,z)&&currentAt(x,z).h<=.1&&abs(contactY(x,z,0,true))<.16;
   const lane=(x,z)=>CDRoads.onRoad(x,z,0)||!RoadReal.clearLane(x,z,0);
   function check(stop){
     visit(stop);
     const {x,z,a}=stop,si=sin(a),co=cos(a),c=buildCar(x,z,a,0x112299,3);
     const nose=c.def.d*.5-c.def.w*.37;
     // A five-metre SUV must be able to roll in and out of the stop.
     for(let t=-5;t<=5;t+=.5){
       const u=x+si*t,v=z-co*t;
       Object.assign(c,{x:u,y:0,z:v});
       if(CDRoads.inTube(u,0,v)||bridgeTop(u,v)>.16||Circuits.surface(u,0,v))return ['grade or race',t];
       for(const side of [-.8,0,.8]){
          const X=u+co*side,Z=v+si*side;
          if(!lane(X,Z)||!land(X,Z))return ['missing flat lane',t,side,X,Z];
       }
       if(chassisContact(c,u,v,si,co,nose,a))return ['static collision',t];
       if(cars.some(b=>!b.dead&&!b.bot&&nearCarBody(c,b,u,v,si,co)))return ['parked car',t];
     }
     // Check where the waiting passenger stands, in the local right vector.
     for(const d of [2.4,2.7,3,3.2]){
       const u=x+co*d,v=z+si*d;
       if(!land(u,v)||obAt(u,0,v,.38,1.95,.08))return ['blocked curb',d];
     }
     return null
   }
   const errors=[];
   for(const s of stops){
     const why=check(s);if(why)errors.push([s.name,...why])
   }
   // Run the introductory ride with the normal engine, collisions and ABS.
   // No steering, teleport or direct overrides of the car's speed.
   const [start,end]=stops;
   visit(start);
   const c=vehicle=addCar(start.x,start.z,start.a,0x112299,0,false,false);
   Tyres.reset(c);
   let steps=0,braking=false;
   for(;steps<1800;steps++){
     const remaining=hypot(end.x-c.x,end.z-c.z);
     if(remaining<c.sp*c.sp/18+1.75)braking=true;
     if(braking||c.sp>12)pressed.delete('KeyW');else pressed.add('KeyW');
     if(braking)pressed.add('KeyS');
     sim+=1/60;now+=1/60;stepRoadCar(c,1/60,true,0);
     if(braking&&abs(c.sp)<.08)break;
   }
   pressed.delete('KeyW');pressed.delete('KeyS');
   return {errors,count:stops.length,steps,distance:hypot(c.x-start.x,c.z-start.z),
     gap:hypot(c.x-end.x,c.z-end.z),speed:c.sp,damage:c.hullMax-c.hull}
 };
}

assert.ok(driverStops.length>=18);
assert.equal(new Set(driverStops.map(s=>s.name)).size,driverStops.length);
for(const {name,x,y,z,a} of driverStops)assert.ok(name&&y===0&&[x,z,a].every(Number.isFinite),name);
const [from,to]=driverStops;
const meters=Math.hypot(from.x-to.x,from.z-to.z);
assert.ok(meters>=120&&meters<=300&&from.a===to.a);
const host=process.argv[2]||join(process.env.CWW_JOB_RUNTIME||tmpdir(),'host','previewHost.exe');
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'driver-stops-'));
const page=join(dir,'scene.html'),script=join(dir,'steps.txt');
try{
 const source=unpack(build()),end='\n})();</script>';
 assert.ok(source.includes(end));
 const inject='\n('+fixture+')('+JSON.stringify(driverStops)+','+JSON.stringify(hospitals)+');';
 writeFileSync(page,pack(source.replace(end,()=>inject+end)));
 writeFileSync(script,'checkDriverStops()');
 const run=spawnSync(host,[page,script,'960','540',join(dir,'profile')],{encoding:'utf8',windowsHide:true,timeout:180000});
 if(run.error)throw run.error;
 assert.equal(run.status,0,run.stderr||run.stdout.slice(-600));
 const lines=run.stdout.trim().split(/\r?\n/);
 assert.equal(lines.at(-1),'Check [[],0]');
 const q=JSON.parse(lines[1]);
 assert.equal(q.count,driverStops.length,lines[1]);
 assert.deepEqual(q.errors,[]);
 assert.ok(q.steps<1800&&q.gap<5&&Math.abs(q.speed)<.08&&!q.damage,lines[1]);
 console.log('PASS driver stops',q);
}finally{
 await rm(dir,{recursive:true,force:true,maxRetries:8,retryDelay:300});
}
