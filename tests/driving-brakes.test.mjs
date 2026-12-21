import {source,rig} from './rollover-rig.mjs';
function brake(run,id,kph,rain,keys=['KeyS'],fps=60,assist=0){
 const c=run.car(id,kph,rain,assist);
 for(const k of keys)run.pressed.add(k);
 let distance=0,steps=0,peakSide=0,peakYaw=0;
 for(;steps<fps*12;){
   steps++;
   const v=run.drive(c,1/fps);
   distance+=v/fps;
   peakSide=Math.max(peakSide,Math.abs(c.slip));
   peakYaw=Math.max(peakYaw,Math.abs(c.a));
   if(v<.07)break
 }
 return {id,kph,rain,distance:+distance.toFixed(2),seconds:+(steps/fps).toFixed(2),peakSide:+peakSide.toFixed(2),peakYaw:+peakYaw.toFixed(2)}
}
function glide(run,id,kph,brake=0,fps=60,grade=0){
 const c=run.car(id,kph);
 c.motorEnergy=0;c.roadAngle=grade;
 run.pressed.add('KeyW');
 if(brake)run.pressed.add('KeyS');
 let distance=0,steps=0,last=c.sp,first;
 for(;steps<12*fps;){
  steps++;
  const v=run.drive(c,1/fps);
  first??=v;distance+=v/fps;
  if(v>last+.1)throw Error('Accelerates when empty '+[id,kph,v,last]);
  if(v<.02)break;
  last=v;
 }
 return {distance:+distance.toFixed(2),seconds:+(steps/fps).toFixed(2),first}
}
import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog} from '../hosting/online/motor-market.mjs';
import {partsFor} from '../hosting/online/motor-tuning.mjs';

test('Workshop split meters one service circuit on every eligible car, before ABS and separate from the cable',()=>{
 const r=rig();
 let checks=0;
 for(const {style} of catalog){
   const options=partsFor(style);
   if(!options?.bias)continue;
   for(const [bias,fraction] of [.65,.55,.60,.70,.75].entries()){
     for(const hz of [30,60,120]){
       let total=0;
       for(const [brakes,gain] of [1,1.079,1.161,1.252].entries()){
         const c=r.car(style,42,0,2);
         r.mount(c,{bias,brakes});
         r.padMode(true,0,.094);
         r.drive(c,1/hz);
         const sum=front=>c.wheels.reduce((a,w)=>a+(w.front===front?w.brake:0),0);
         const b=sum(true)+sum(false);
         assert.ok(b>0&&Math.abs(sum(true)/b-fraction)<1e-10,'front/rear '+[style,bias,hz]);
         if(!brakes)total=b;
         assert.ok(Math.abs(b/total-gain)<1e-9,'caliper gain '+[style,brakes]);
         checks++
       }
       const park=r.car(style,42);
       r.mount(park,{bias,brakes:3});r.pressed.add('Space');
       for(let j=0;j<6;j++)r.drive(park,1/hz);
       assert.ok(park.wheels.every(w=>w.front?w.brake===0:w.clamped))
     }
   }
 }
 assert.equal(checks,900)
});
test('Changing a draft does not remix a live wheel, all original combinations can be restored',()=>{
 const r=rig();
 for(const {style} of catalog){
   const opts=partsFor(style);if(!opts)continue;
   if(style===11){assert.deepEqual(Object.keys(opts).sort(),['brakes','engine','paint']);continue}
   const orig=r.profile[style],c=r.car(style,0);
   for(let rubber=1;rubber<opts.rubber.length;rubber++){
     const seen=new Set();
     for(let rim=0;rim<opts.rim.length;rim++){
       const draft={rubber,rim};r.mount(c,draft);draft.rubber=0;
       assert.equal(c.mods.rubber,rubber);
       assert.notEqual(c.def,orig);
       assert.equal(c.def.r,orig.r);
       assert.equal(c.def.axle,orig.axle);
       assert.ok(c.def.wheelI>0);
       seen.add(c.def.wheelI);
       r.drive(c);assert.equal(c.sp,0)
     }
     assert.equal(seen.size,opts.rim.length)
   }
   r.mount(c,{});assert.equal(c.def,orig)
 }
});

test('street ABS: stopping distance, wet grip, simultaneous keys, turn and reverse',()=>{
 const run=rig();
 // ADAC 225/40 R18 summer tyres, dry 100-0 / wet asphalt 80-0.
 for(const fps of [30,60,120]){
   for(const id of [0,24,27]){
     const dry=brake(run,id,100,0,['KeyS'],fps),wet=brake(run,id,80,1,['KeyS'],fps);
     assert(dry.distance>34.8&&dry.distance<39.5);
     assert(wet.distance>28.4&&wet.distance<45.1);
     assert(wet.distance>brake(run,id,80,0,['KeyS'],fps).distance);
   }
   for(const keys of [['KeyW','KeyS'],['ArrowUp','ArrowDown'],['gas','reverse']]){
     const q=brake(run,24,60,1,keys,fps);
     assert(q.seconds<2.6&&q.peakSide<.01&&q.distance<18.25);
   }
   for(const keys of [['Space'],['KeyW','Space']]){
     const q=brake(run,24,60,1,keys,fps);
     assert(q.seconds>4&&q.seconds<6.2&&q.peakSide<.01&&q.distance>38&&q.distance<50,'rear braking, no front assist')
   }
 }
 const turn=brake(run,24,60,1,['KeyD','KeyS']),drift=brake(run,24,60,1,['KeyD','Space']);
 assert(turn.peakYaw>.2&&turn.peakSide<1.5&&turn.distance<28);
 assert(drift.peakSide>5);
 const c=run.car(24,20);run.pressed.add('KeyW');run.pressed.add('KeyS');
 for(let i=0;i<150;i++)run.drive(c);
 assert.equal(c.sp,0);
 run.pressed.delete('KeyW');
 for(let i=0;i<90;i++)run.drive(c);
 assert(c.sp< -1,'reverse');
 run.pressed.delete('KeyS');run.pressed.add('KeyW');
 for(let i=0;i<180;i++)run.drive(c);
 assert(c.sp>1,'drive after reversing')
});

test('workshop: profiles are per car, tyre trade-offs are real, brake bias and rear load are physical',()=>{
 const run=rig(),base=run.profile[24],power=base.specificPower;
 function sample(mods,wet=0,v=100,keys=['KeyS'],count=180){
   const c=run.car(24,v,wet);
   run.mount(c,mods);
   for(const k of keys)run.pressed.add(k);
   let distance=0,axle=null;
   for(let i=0;i<count;i++){
     const speed=run.drive(c);distance+=speed/60;
     if(i===7)axle=c.wheels.map(w=>w.load);
     if(speed<.08&&keys.includes('KeyS'))break;
   }
   return {c,distance,axle}
 }
 const road=sample({}),slick=sample({rubber:3}),wet=sample({rubber:2},1),rainSlick=sample({rubber:3},1);
 assert(slick.distance+1<road.distance);
 assert(wet.distance+5<rainSlick.distance);
 assert(road.axle[0]+road.axle[1]>base.kg*9.81*base.front);
 const front=sample({bias:4},0,80,['KeyS'],3),back=sample({bias:1},0,80,['KeyS'],3);
 assert(front.c.wheels[0].brake>back.c.wheels[0].brake&&front.c.wheels[2].brake<back.c.wheels[2].brake);
 const stock=sample({},0,50,['KeyW'],90),tuned=sample({engine:3,rim:2,spring:2},0,50,['KeyW'],90);
 assert(tuned.c.sp>stock.c.sp&&tuned.c.def.top>stock.c.def.top&&tuned.c.def.cg<stock.c.def.cg);
 assert(tuned.c.def.wheelI<stock.c.def.wheelI&&base.specificPower===power&&stock.c.def===base);
 const slow=sample({wing:2},0,50,[],1).c,fast=sample({wing:2},0,100,[],1).c;
 assert(Math.abs(fast.dynamics.rearDown/slow.dynamics.rearDown-4)<1e-6);
 assert(fast.dynamics.rearLoad>sample({},0,100,[],1).c.dynamics.rearLoad);
 assert(sample({brakes:3}).distance<road.distance);
 run.mount(tuned.c,{});assert.equal(tuned.c.def,base)
});
test('high vans unload in a sustained hard turn; wing, ground, impact and carried objects have separate effects',()=>{
 const r=rig();
 for(const id of [35,26]){
   for(const fps of [30,60,120]){
     const turn=(kph,rain=0)=>{
       const c=r.car(id,kph,rain);r.pressed.add('KeyD');
       for(let i=0;i<fps*3;i++)r.drive(c,1/fps);
       return Math.abs(c.dynamics.tilt)
     };
     assert.equal(turn(45),0);assert.equal(turn(90,1),0);assert(turn(110)>1.54)
   }
 }
 const c=r.car(35,60);r.trip(c,1,0,true);assert.equal(c.dynamics.tilt,0);
 c.grounded=false;r.trip(c,9,0,true);assert.equal(c.dynamics.tilt,0);
 c.grounded=true;r.trip(c,9,0,true);assert(c.dynamics.tiltRate<0);
 function coast(sail){
   const c=r.car(35,100);c.calendarDrag=sail;
   for(let i=0;i<50;i++)r.drive(c);
   return c.sp
 }
 assert(coast(1)+1<coast(0))
});
test('professional controls still allow independent pedals and rear-wheel handbrake',()=>{
 const run=rig(),c=run.car(29,50,0,2);
 run.padMode(true,.85,.7);run.drive(c);
 assert(c.wheels.some(w=>w.brake>0&&w.drive>0));
 run.padMode(true,0,1);
 for(let i=0;i<22;i++)run.drive(c);
 assert(c.dynamics.lock);
 const assisted=run.car(29,50,0,1);
 run.padMode(true,.85,.7);run.drive(assisted);
 assert(assisted.wheels.every(w=>w.brake>0&&!w.drive));
 assert.equal(assisted.dynamics.lock,false)
});
test('a short S tap trims speed and a held pedal reaches ABS by 0.12 s without locking',()=>{
 const run=rig();
 for(const fps of [30,60,120]){
   for(const key of ['KeyS','ArrowDown']){
     const c=run.car(24,80);
     run.pressed.add(key);
     const tap=Math.round(.05*fps);
     for(let i=0;i<tap;i++)run.drive(c,1/fps);
     const delta=80-c.sp*3.6;
     assert(delta>.15&&delta<1&&!c.dynamics.abs);
     run.pressed.delete(key);run.drive(c,1/fps);
     assert.equal(c.dynamics.press,0);
     assert(c.wheels.every(w=>w.brake===0));
     run.pressed.add(key);
     for(let i=0;i<.12*fps;i++)run.drive(c,1/fps);
     assert(c.dynamics.abs&&!c.dynamics.lock);
     const v=c.sp;
     for(let i=0;i<fps;i++)run.drive(c,1/fps);
     assert(v-c.sp>10.3&&c.wheels.every(w=>w.omega>0));
   }
 }
});
test('Space tensions the cable in 45 ms, then locks only the rear axle on road cars',()=>{
 const run=rig();
 for(const [id,axle] of [[1,'rear'],[13,'rear'],[24,'rear'],[29,'rear'],[23,'rear'],[20,'rear'],[14,'rear'],[26,'rear'],[11,'both']]){
   for(const assist of [1,2]){
     const c=run.car(id,60,0,assist);
     run.pressed.add('Space');run.pressed.add('KeyW');
     run.drive(c);
     assert(c.dynamics.handPressure>0&&c.dynamics.handPressure<1);
     assert(!c.wheels.some(w=>w.clamped));
     run.drive(c);run.drive(c);
     const phases=c.wheels.map(w=>w.phase);
     run.drive(c);
     for(const w of c.wheels){
       const lock=axle==='both'||axle===(w.front?'front':'rear');
       assert.equal(w.omega===0,lock);
       assert.equal(w.phase===phases[c.wheels.indexOf(w)],lock);
       if(!lock)assert.equal(w.brake,0);
       assert.equal(Math.abs(w.drive),0);
       if(lock){
         assert(w.mark&&w.fx<0&&w.brake>0);
         assert(Math.hypot(w.fx,w.fy)<=w.cap+.001);
       }
     }
     run.pressed.clear();
     for(let i=0;i<12;i++)run.drive(c);
     assert(c.wheels.every(w=>w.omega>0&&!w.clamped))
   }
 }
});
test('grip, centre of gravity and steering duration control lift, recovery and rollover',()=>{
 const run=rig();
 for(const fps of [30,60,120]){
   function turn(id,kph,hold,rain=0,key='KeyD',impact=0){
     const c=run.car(id,kph,rain);
     let peak=0,free=false;
     if(impact)run.trip(c,(key==='KeyD'?-1:1)*impact,0,true);
     else run.pressed.add(key);
     for(let i=0;i<6*fps;i++){
       if(i>=hold*fps)run.pressed.clear();
       run.drive(c,1/fps);
       peak=Math.max(peak,Math.abs(c.dynamics.tilt));
       const [left,right]=c.wheels;
       if(right.load===0&&left.load>100&&right.omega>5)free=true;
       if(peak<1.5){
         const total=c.wheels.reduce((s,w)=>s+w.load,0);
         assert(Math.abs(total-c.def.kg*9.81*(1+c.def.aero*(c.sp/60)**2))<c.def.kg*.04)
       }
     }
     return {c,peak,free}
   }
   // TF05 can still trip on a kerb. On a flat pad tyre saturation now
   // precedes sustained lift even with a hard, sustained steering input.
   const lift=turn(4,90,0,0,'KeyD',4);
   assert(lift.peak>.13&&lift.peak<.4&&lift.free&&lift.c.dynamics.tilt===0);
   assert.equal(turn(4,45,2).peak,0);
   assert.equal(turn(4,90,2,1).peak,0);
   assert.equal(turn(29,100,2).peak,0);
   for(const key of ['KeyA','KeyD'])for(const speed of [60,90,120,155]){
     const flat=turn(4,speed,2,0,key);
     assert.equal(flat.peak,0,'TF05 flat corner '+[fps,key,speed]);
     assert(Math.abs(flat.c.a)>.29)
   }
   const roof=turn(4,105,0,0,'KeyD',18).c;
   roof.roll=roof.dynamics.tilt;
   assert.equal(roof.roll,Math.PI);
   assert(Math.abs(run.bodyY(roof)-roof.y-roof.def.h)<.001);
   for(const key of ['KeyA','KeyD']){
     const {c,peak}=turn(4,90,0,0,key,9);
     assert(peak>Math.PI/2&&c.wheels.every(w=>w.load===0));
     c.roll=c.dynamics.tilt;
     assert.equal(c.roll,(key==='KeyD'?1:-1)*Math.PI/2);
     assert(Math.abs(run.bodyY(c)-c.y-c.def.w/2)<.001);
     run.pressed.add('KeyW');run.drive(c,1/fps);
     assert.equal(c.sp,0);
     run.reset(c);run.drive(c,1/fps);
     assert(c.sp>0&&c.dynamics.tilt===0)
   }
 }
});
test('street leases and reboarding keep the same ground layer and resting side at 30/60/120 Hz',()=>{
 const run=rig(),road=source('roadkit');
 const receive=Function('Tyres','drivingProfiles','c',`
  const {abs,sin,cos,PI,hypot,min,max,exp}=Math;
  const clamp=(n,a=0,b=1)=>min(b,max(a,n)),damp=(a,b,k,t)=>a+(b-a)*(1-exp(-k*t));
  const CDTerrain={metro:()=>false},CDRoads={inTube:()=>true},Peak={floorY:-1};
  const contactY=()=>-8.2,Kerbs={wheel:(c,x,z,y)=>y},carWater=()=>false;
  const vehicle=null,sim=0,roadProbes=new Float32Array(4);
  const addCar=()=>c,Takeover={involves:()=>false};
  ${road.slice(road.indexOf('function spansRoadGap('),road.indexOf('/* @include vehicles/kerbs.js'))}
  ${source('fleetNet')}
  return {apply:FleetNet.apply,carBottom};
 `);
 for(const fps of [30,60,120])for(const style of [0,4,28])for(const roll of [-1.571,1.571,-3.142,3.142]){
   const c=run.car(style);c.dynamics=c.wheels=null;
   Object.assign(c,{soak:0,susp:[0,0,0,0],spinSteer:0,wobble:0,tyrePhase:0});
   const q=receive(run,run.profile,c);
   const row=['cp.ocean',4,-8.2,4,0,style,6130,80,74,0,0,0,roll,0,0,0,0,0,0];
   const tilt=Math.sign(roll)*(Math.abs(roll)>2?Math.PI:Math.PI/2);
   q.apply(row,false,true);
   assert.equal(c.parkTilt,tilt);assert.equal(c.roll,tilt);
   q.apply(row,true,false);
   for(let i=0;i<fps;i++)q.carBottom(c,1/fps,false);
   assert.equal(c.roll,tilt);assert(Math.abs(c.y+8.2)<.001);
   const lift=Math.abs(roll)>2?c.def.h:c.def.w*.5;
   assert(Math.abs(run.bodyY(c)-c.y-lift)<.001);
   run.reset(c,true);assert.equal(c.dynamics.tilt,tilt);
   c.y=0;run.pressed.add('KeyW');run.drive(c,1/fps);
   assert.equal(c.sp,0);assert.equal(c.dynamics.tilt,tilt);
   c.roll=0;run.reset(c);run.drive(c,1/fps);
   assert.equal(c.parkTilt,0);assert.equal(c.dynamics.tilt,0);assert(c.sp>0)
 }
 const car=run.car(0);
 assert(run.park(car,1.29,.1));assert.equal(car.parkTilt,Math.PI/2);
 assert(Math.abs(run.bodyY(car)-car.y-car.def.w*.5)<.001);
 assert(!run.park(car,.28));assert(!run.park(car,NaN));assert(!run.park(run.car(15),1.571))
});
test('three actual contact patches, rear drive, a centred steering fork and electric cut-off',()=>{
 const r=rig();
 for(const id of [36,37])for(const fps of [30,60,120]){
    const c=r.car(id);
    assert.equal(c.wheels.length,3);assert(c.def.ev&&!c.def.bike&&c.def.trike);
    const [front,l,h]=c.wheels;
    assert.equal(front.x,0);assert.equal(l.x,-h.x);assert(l.x<0&&l.z===h.z);
    assert.equal(front.power,0);assert.equal(l.power,.5);assert.equal(h.power,.5);
    r.drive(c,1/fps);assert(front.load>0&&l.load>0&&h.load>0);
    assert(Math.abs(front.load-c.dynamics.frontLoad)<.0001);
    assert(Math.abs(l.load+h.load-c.dynamics.rearLoad)<.0001);
    r.pressed.add('KeyW');
    for(let i=0;i<fps*9;i++)r.drive(c,1/fps);
    assert(c.sp>6&&c.sp<c.def.top*1.08);
    r.pressed.add('KeyD');r.drive(c,1/fps);
    assert(front.turn!==0&&l.turn===0&&h.turn===0);
    assert(brake(r,id,28,0,['KeyS'],fps).seconds<5)
 }
});
test('combustion engine stutters, EV derates continuously, no drive or engine channels when depleted',()=>{
 const run=rig();
 for(const id of [24,28]){
   const c=run.car(id,60);
   run.pressed.add('KeyW');
   c.motorEnergy=2;
   const powers=[];
   for(let i=0;i<100;i++){run.drive(c);powers.push(c.motorPower)}
   if(id===24)assert(Math.min(...powers)<.2&&Math.max(...powers)>.7);
   else assert(Math.min(...powers)===Math.max(...powers)&&powers[0]<.65);
   c.motorEnergy=0;
   const speed=run.drive(c),quiet=run.audio(c);
   assert(speed>10&&quiet.tyres>0&&quiet.draft>0);
   assert.equal(quiet.motor+quiet.hum+c.dynamics.rpm+c.engineLoad,0);
   assert(c.wheels.every(w=>!w.drive));
   for(let i=0;i<600;i++)run.drive(c);
   assert.equal(c.sp,0);
   c.motorEnergy=25;
   for(let i=0;i<90;i++)run.drive(c);
   assert(c.sp>1&&run.audio(c).motor>0);
 }
});
test('coast at zero fuel stops on grades and remains steerable and brakeable',()=>{
 const run=rig();
 for(const id of [0,3,8,16,20,24,27,28,29]){
   for(const grade of [-.26,0,.26]){
     const roll=glide(run,id,60,0,60,grade);
     assert(roll.first>15&&roll.seconds<5.5&&roll.distance>11&&roll.distance<31)
   }
   assert(glide(run,id,60,1).distance<17);
   const c=run.car(id,50);c.motorEnergy=0;
   run.pressed.add('KeyD');
   for(let i=0;i<60;i++)run.drive(c);
   assert(Math.abs(c.a)>.1);
 }
 const fast=glide(run,6,407);
 assert(fast.seconds<9&&fast.distance<180)
});
