import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rig,source} from './rollover-rig.mjs';

function resting(r,id,angle,mode=0){
 const c=r.car(id,0,0,mode);
 c.roll=angle;r.reset(c,true);
 assert.equal(c.dynamics.tilt,angle);
 return c
}
function advance(r,c,hz,n=hz){
 for(let i=0;i<n;i++)r.drive(c,1/hz)
}

test('TF05 keeps its track, loses lateral grip before overturning and still trips on a curb',t=>{
 const r=rig(),f=r.profile[4];
 assert.equal(f.name,'山雀越野');assert.equal(f.track,1.661);
 assert(f.track/(2*f.cg)>1.2&&f.track/(2*f.cg)<1.24);
 let trials=0,slip=0;
 for(const hz of [30,60,120])for(const wet of [0,1])for(const dirt of [false,true])
 for(const kph of [60,90,120,155])for(const mode of [0,2]){
   const c=r.car(4,kph,wet,mode,dirt);
   let heading=0;
   r.pressed.add('KeyW');r.pressed.add('KeyD');
   for(let j=0;j<3*hz;j++){
     if(j===2*hz){r.pressed.delete('KeyD');r.pressed.add('KeyA')}
     r.drive(c,1/hz);
     heading=Math.max(heading,Math.abs(c.a));
     assert(Math.abs(c.dynamics.tilt)<Math.PI*.5,'unexpected roll '+[hz,kph,mode,dirt,wet]);
     slip=Math.max(slip,Math.abs(c.slip))
   }
   assert(heading>.14,'steering response '+[hz,kph,mode,dirt,wet,heading]);
   trials++
 }
 assert(slip>1);
 for(const hz of [30,60,120]){
   const c=r.car(4,60);r.trip(c,-9,0,true);advance(r,c,hz,hz*5);
   assert.equal(c.dynamics.tilt,Math.PI/2)
 }
 t.diagnostic(JSON.stringify({trials,peakSlip:slip,ssf:f.track/(2*f.cg)}))
});

test('only powered hubs accelerate with zero ground force on either flank and roof',t=>{
 const r=rig();let trials=0;
 for(const hz of [30,60,120])for(const id of [0,1,4,8,9,11,22,23,26,28,35,36,37])
 for(const angle of [-Math.PI/2,Math.PI/2,-Math.PI,Math.PI]){
   const c=resting(r,id,angle);
   advance(r,c,hz,Math.floor(.5*hz));
   const idle=r.audio(c);
   r.pressed.add('KeyW');advance(r,c,hz);
   const tone=r.audio(c);
   assert(c.dynamics.rpm>idle.rev*c.def.limit&&tone.motor>idle.motor&&tone.hz>idle.hz);
   assert(!tone.tyres&&!tone.skid&&!tone.speed&&!c.dynamics.tc&&!c.dynamics.abs);
   assert(c.wheelRate>4&&c.dynamics.rpm<=c.def.limit);
   for(const w of c.wheels){
     assert(w.power?w.omega>4&&w.phase<-2:w.omega===0&&w.phase===0);
     assert(!w.load&&!w.fx&&!w.fy&&!w.mark&&!w.scuff)
   }
   assert.equal(c.sp,0);assert.equal(c.slip,0);assert.equal(c.a,0);
   assert.equal(c.dynamics.tilt,angle);
   r.pressed.clear();const before=c.wheelRate;advance(r,c,hz,hz/3);
   assert(c.wheelRate<before&&c.wheelRate>0);
   advance(r,c,hz,hz*3);assert.equal(c.wheelRate,0);
   trials++
 }
 assert.equal(r.stats.meters,0);assert.equal(r.stats.drift,0);
 t.diagnostic(trials+' powertrain / support face / timestep combinations')
});

test('side throttle respects analogue input, foot and hand brakes, empty tank and recovery',()=>{
 const r=rig();
 for(const mode of [0,1,2])for(const id of [0,1,4,28,36]){
   const c=resting(r,id,-Math.PI/2,mode);
   r.padMode(true,.25,0);advance(r,c,60);
   const half=c.wheelRate;
   r.padMode(true,1,0);advance(r,c,60);
   assert(half>0&&half<c.wheelRate*.7);
   r.padMode(true,1,1);advance(r,c,60,24);
   assert(!c.wheelRate&&c.wheels.every(w=>!w.omega&&w.brake>0));
   r.padMode(false,0,0);r.pressed.add('gas');advance(r,c,60,30);assert(c.wheelRate>0);
   r.pressed.add('Space');advance(r,c,60,8);
   assert(c.wheels.every(w=>w.front?!w.clamped:w.clamped&&!w.omega));
   r.pressed.clear();r.pressed.add('KeyS');advance(r,c,60,36);
   assert(!c.wheelRate&&c.wheels.every(w=>!w.omega));
   c.motorEnergy=0;r.pressed.clear();r.pressed.add('KeyW');advance(r,c,60);
   assert(!c.wheelRate&&!r.audio(c).motor&&!c.dynamics.rpm&&!c.engineLoad);
   c.motorEnergy=90;advance(r,c,60);assert(c.wheelRate>0);
   c.roll=0;r.reset(c);assert(!c.wheelRate&&!c.dynamics.tilt);
   advance(r,c,60);assert(c.sp>0&&c.wheelRate===0)
 }
});

test('direct and relayed wheel rates turn the right replica axles without moving or stale input',()=>{
 const {Tyres,profile}=rig();
 for(const direct of [false,true])for(const id of [0,1,4,28,36]){
   const c={x:0,y:0,z:0,a:0,sp:0,turn:0,pitch:0,roll:1.571,door:0,def:profile[id],tyrePhase:0};
   const d={id:9,x:0,y:0,z:0,a:0,hp:100,fuel:74,people:[4,2]};
   const s={c,data:d,at:0,vx:0,vy:0,vz:0};
   let at=0,n=0;
   const api=Function('Tyres','performance',`
     const {sin,cos,hypot,min,max,abs,exp,atan2,PI}=Math,TAU=2*PI,vehicle=null;
     const mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>max(a,min(v,b)),
       damp=(a,b,k,t)=>mix(a,b,1-exp(-k*t)),ang=(a,b)=>atan2(sin(b-a),cos(b-a));
     ${source('online/motor-cars')}
     return {fleet,smooth,peerMove,receive}
   `)(Tyres,{now:()=>at});
   api.fleet.set(9,s);
   function frame(t,rate,roll=1.571){
     at=t;n++;
     if(direct)assert(api.peerMove({id:4,ride:{id:9}},n,0,0,0,0,0,roll,rate));
     else api.receive({t:'motor.frame',list:[[9,0,0,0,0,0,74,100,0,n,roll,...(rate?[rate]:[])]]});
     api.smooth(s,.025,t)
   }
   frame(100,20);
   assert.equal(Tyres.wheelPhase(c,true,0),c.def.drive>0?-.5:0);
   assert.equal(Tyres.wheelPhase(c,false,0),c.def.drive<1?-.5:0);
   frame(180,20);assert.equal(c.freeWheelPhase,-1);
   api.smooth(s,.025,1700);assert.equal(c.freeWheelPhase,-1);
   frame(1800,0);assert.equal(c.freeWheelPhase,-1);
   frame(1880,0,0);assert.equal(c.freeWheelPhase,null);
   assert.equal(c.x+c.y+c.z+c.sp,0)
 }
});
