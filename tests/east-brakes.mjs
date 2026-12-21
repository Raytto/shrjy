// Reproducible straight, level test pad. The only substitutes are the
// substrate query and the absence of the 3D chassis, weather and traffic.
// Use the production wheel solver, hydraulic/mechanical controls, patches,
// marks and the position integration in stepRoadCar (still water, no hit).
import {source,rig} from './rollover-rig.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {join,basename} from 'node:path';
import assert from 'node:assert/strict';

const read=process.argv[2]?name=>readFileSync(join(process.argv[2],basename(name)+'.js'),'utf8'):source;
const r=rig({read,treads:true});
const longWheelbase=r.profile.findIndex(v=>v?.name==='星幕 · 长轴');
assert.equal(longWheelbase,25);assert.equal(r.profile[longWheelbase].hull,145);
const models=[0,4,24,longWheelbase,26,35,22,23];
const dig=v=>Number(v.toFixed(3));
function measure(surface,kph,rain,mode,id=longWheelbase,hz=60){
 const c=r.car(id,kph,rain,mode==='lock'?2:0,surface);
 const dt=1/hz,stop=!['coast','gas','turn'].includes(mode);
 for(const key of {abs:['KeyS'],lock:['KeyS'],hand:['Space'],coast:[],gas:['KeyW'],turn:['KeyD'],bend:['KeyD','KeyS'],both:['KeyS','Space']}[mode])r.pressed.add(key);
 let sec=0,travel=0,abs=false,lock=false,peak=0,previous=kph/3.6,roll=0,loaded=0;
 const maxTime=stop?30:mode==='turn'?3:1;
 for(let i=0;i<hz*maxTime;i++){
   const v=r.drive(c,dt),si=Math.sin(c.a),co=Math.cos(c.a);
   c.x+=(si*c.sp+co*c.slip)*dt;c.z+=(-co*c.sp+si*c.slip)*dt;
   travel+=v*dt;sec+=dt;
   abs||=c.dynamics.abs;lock||=c.dynamics.lock;
   roll=Math.max(roll,Math.abs(c.dynamics.tilt));
   peak=Math.max(peak,(previous-v)/dt);previous=v;
   loaded=Math.max(loaded,...c.wheels.map(w=>Math.abs(w.fx)/Math.max(1,w.cap)));
   if(stop&&v<.07)break;
 }
 const len=r.roadTreads.reduce((n,q)=>n+q.d,0);
 const ink=r.roadTreads.reduce((n,q)=>n+(q.opacity??1)*q.w*q.d,0);
 return {id,surface,kph,rain,mode,hz,travel:dig(travel),sec:dig(sec),
   g:dig((kph**2/12.96-previous**2)/(19.62*travel)),peak:dig(peak),end:dig(previous*3.6),abs,lock,
   marks:r.roadTreads.length,len:dig(len),ink:dig(ink),roll:dig(roll),yaw:dig(c.a),loaded:dig(loaded)}
}
const rows=[];
for(const surface of ['asphalt','concrete','stone','grass'])for(const rain of [0,1]){
 for(const kph of [40,60,80,100,150])for(const mode of ['abs','lock','hand','both'])rows.push(measure(surface,kph,rain,mode));
 for(const mode of ['coast','gas','bend'])rows.push(measure(surface,40,rain,mode));
}
for(const id of models)for(const surface of ['asphalt','grass','track'])for(const rain of [0,1])for(const hz of [30,60,120]){
  for(const mode of ['abs','lock','turn'])rows.push(measure(surface,mode==='turn'?110:60,rain,mode,id,hz));
}
for(const m of rows){
 assert(Object.values(m).every(v=>typeof v!=='number'||Number.isFinite(v)),JSON.stringify(m));
 if(['abs','hand','lock','both'].includes(m.mode))assert(m.end<.28,JSON.stringify(m));
}
if(process.env.BRAKE_LOG)writeFileSync(process.env.BRAKE_LOG,JSON.stringify(rows));
const pick=(surface,kph,rain,mode,id=longWheelbase,hz=60)=>rows.find(m=>m.id===id&&m.surface===surface&&m.kph===kph&&m.rain===rain&&m.mode===mode&&m.hz===hz);
for(const mat of ['snowRoad','powder'])for(const id of [longWheelbase,4]){
 const c=r.car(id,60,0,0,mat);
 c.x=-150;c.y=80;r.drive(c);
 assert(c.wheels.every(w=>w.kind==='snow'&&w.drag===(mat==='powder'&&id!==4?1.08:0)))
}
if(!process.argv[2]){
 const materials=['asphalt','concrete','stone','grass'];
 for(const mode of ['abs','lock','hand']){
   for(const rain of [0,1])for(const k of [40,60,80,100,150]){
     let prev=0;
     for(const mat of materials){
       const q=pick(mat,k,rain,mode);
       assert(q.travel>prev&&q.loaded<=1.001&&!q.roll,JSON.stringify(q));
       assert(q.abs===(mode==='abs')&&q.lock!==q.abs,JSON.stringify(q));
       if(rain)assert(q.travel>pick(mat,k,0,mode).travel);
       prev=q.travel;
     }
   }
   // Compare the *relative* wet penalty of the two constructed walks.
   let prev=0;
   for(const mat of materials.slice(0,3)){
     const ratio=pick(mat,100,1,mode).travel/pick(mat,100,0,mode).travel;
     assert(ratio>prev);prev=ratio
   }
 }
 for(const rain of [0,1]){
   const d=pick('grass',40,rain,'lock').travel;
   assert(rain?d>24&&d<31:d>15.5&&d<19);
   assert(pick('grass',40,rain,'coast').end<pick('asphalt',40,rain,'coast').end-1);
   assert(pick('asphalt',60,rain,'abs').marks===0,'slow ABS left a stop block');
   const [brake,lock,hand]=['abs','lock','hand'].map(mode=>pick('asphalt',100,rain,mode));
   assert(brake.travel<lock.travel&&lock.travel<hand.travel);
   assert(brake.ink<1&&lock.ink>6&&hand.ink>8);
   assert(brake.g<1.2&&brake.sec>2&&brake.travel>(rain?41:34.8));
 }
 for(const mode of ['abs','lock','hand'])assert(pick('asphalt',100,0,mode).ink>pick('asphalt',100,1,mode).ink);
 for(const id of models)for(const surface of ['asphalt','grass','track'])for(const rain of [0,1]){
   for(const mode of ['abs','lock']){
     const stops=[30,60,120].map(h=>pick(surface,60,rain,mode,id,h).travel);
     assert(Math.max(...stops)-Math.min(...stops)<.31,JSON.stringify({id,surface,mode,stops}))
   }
   for(const hz of [30,60,120]){
     const roll=pick(surface,110,rain,'turn',id,hz).roll;
     if(id===4||id===24||id===longWheelbase)assert.equal(roll,0);
     if(surface==='asphalt'&&[26,35].includes(id))assert(rain?!roll:roll>1.54)
   }
 }
 // Query real contact cells separately. Their surface class must not
 // depend on a resident LOD mesh or a special-purpose test pad.
 const {onlineRoads}=await import('./chengdu-fixture.mjs');
 const C=await onlineRoads();
 for(const [x,z,s] of [[12112.55,-1477.1,'asphalt'],[16201.62,154.30,'concrete'],[7019.11,-7609.55,'stone']]){
   assert.equal(C.wheelSurface(x,z,0),s);
   assert.equal(C.wheelSurface(x,z,12),null)
 }
}
for(const s of ['asphalt','concrete','stone','grass']){
 const k=s==='grass'?40:100;
 for(const rain of [0,1]){
   const v=['abs','lock','hand','both'].map(mode=>pick(s,k,rain,mode));
   console.log(s,k,rain?'wet':'dry',v.map(a=>[a.travel,a.g,a.marks,a.ink].join('/')).join(' '),'coast',pick(s,40,rain,'coast').end)
 }
}
console.log(rows.length,'tests, each cell = distance m / avg g / mark count / ink m²');
