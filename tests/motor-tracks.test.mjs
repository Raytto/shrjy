import test from 'node:test';
import assert from 'node:assert/strict';
import {rig} from './rollover-rig.mjs';
const {abs,PI}=Math;
function advance(w,c,seconds,hz=60){
 let peak=0;
 for(let i=0;i<seconds*hz;i++){
   w.drive(c,1/hz);
   peak=Math.max(peak,abs(c.dynamics.transfer));
   assert(Number.isFinite(c.a)&&Number.isFinite(c.sp)&&Number.isFinite(c.slip));
 }
 return peak
}
test('carrier pivot uses two opposite belts at all frame rates and grip levels',t=>{
 const w=rig(),measurements={};let n=0;
 for(const hz of [30,60,120])for(const mode of [0,1,2])for(const grass of [false,true])
 for(const wet of [0,1])for(const side of [-1,1]){
   const c=w.car(11,0,wet,mode,grass);
   w.pressed.add(side>0?'KeyD':'KeyA');
   advance(w,c,4,hz);
   const turn=side*c.a*180/PI;
   const expected=grass?wet?134.27:177.05:wet?226.98:246.61;
   assert(abs(turn-expected)<1.4,'turn '+[hz,mode,grass,wet,side,turn]);
   assert.equal(c.sp,0);assert.equal(c.slip,0);assert.equal(c.dynamics.tilt,0);
   assert(c.dynamics.rpm>400&&c.engineLoad>.2);
   const [l,r]=c.trackTravel;
   assert(side*l>3&&side*r< -3&&abs(l+r)<1e-6);
   for(const i of [0,1]){
     assert.equal(c.wheels[i].omega,c.wheels[i+2].omega);
     assert.equal(c.wheels[i].phase,c.wheels[i+2].phase)
   }
   if(mode===0&&side===1&&hz===60)measurements[(grass?'grass':'asphalt')+(wet?'Wet':'Dry')]=+turn.toFixed(2);
   w.pressed.clear();advance(w,c,2,hz);
   assert(abs(c.dynamics.yaw)<.002&&abs(c.a*side*180/PI-turn)<18);
   const before=c.wheels.map(v=>v.phase);w.reset(c,true);
   assert(c.wheels.every((v,i)=>abs(v.phase-before[i])<1e-7));
   n++
 }
 t.diagnostic(JSON.stringify({n,measurements}))
});
test('carrier Gamepad and touch steering are signed and proportional',()=>{
 const w=rig();
 for(const side of [-1,1])for(const pad of [0,1]){
   const got=[];
   for(const amount of [.25,.5,.75,1]){
     const c=w.car(11);
     if(pad)w.padMode(true,0,0,side*amount);
     else w.pad.x=side*amount;
     advance(w,c,4);got.push(c.a*side);w.pad.x=0
   }
   assert(got[0]>.9&&got[3]<4.7);
   assert(got.slice(1).every((v,i)=>v>got[i]+.8))
 }
});
test('carrier reverse, forward, full-speed steering hold grip without a self-spin',t=>{
 const w=rig();let n=0,maxTransfer=0;
 for(const mode of [0,1,2])for(const wet of [0,1])for(const speed of [-10,8,30,60,78])
 for(const side of [-1,1]){
   const c=w.car(11,speed,wet,mode);
   w.pressed.add(side===1?'KeyD':'KeyA');w.pressed.add(speed<0?'KeyS':'KeyW');
   maxTransfer=Math.max(maxTransfer,advance(w,c,4));
   const [left,right]=c.trackTravel;
   assert(c.a*side>.8&&c.a*side<4.5);
   assert(left*speed>0&&right*speed>0&&side*(left-right)>1.5);
   assert(c.sp*speed>0&&abs(c.slip)<2.5&&abs(c.dynamics.tilt)<.4);
   assert(abs(c.dynamics.yaw*c.sp)<7.5);
   n++
 }
 assert(maxTransfer<.7);t.diagnostic(JSON.stringify({n,maxTransfer}))
});
test('carrier cannot rotate under parking brake, on no fuel, in flight or overturned',()=>{
 const w=rig();
 for(const reason of ['handbrake','foot','fuel','air','side']){
    const c=w.car(11);
    w.pressed.add('KeyD');
    if(reason==='handbrake')w.pressed.add('Space');
    if(reason==='foot'){w.pressed.add('KeyS');w.pressed.add('KeyW')}
    if(reason==='fuel')c.motorEnergy=0;
    if(reason==='air')c.grounded=false;
    if(reason==='side')c.dynamics.tilt=PI;
    advance(w,c,3);
    assert(abs(c.a)<.01&&abs(c.sp)<.01,reason)
 }
});
