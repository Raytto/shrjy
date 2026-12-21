// Run the same interpolation functions as a remote observer at known
// packet and display cadences. The real WebView shared car tests cover
// mounting, connection, ownership, seat claims and departure.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

function rig(taxi=false){
 const text=readFileSync(new URL('../src/online/motor-cars.js',import.meta.url),'utf8');
 const c={x:0,y:0,z:0,a:0,sp:0,turn:0,pitch:0,roll:0,door:0,def:{r:.33}};
 const d={id:17,x:0,y:0,z:0,a:0,hp:100,fuel:74,people:[taxi?null:4,2],cab:taxi?{paid:true}:null};
 const sample={c,data:d,at:0,vx:0,vz:0,vy:0};
 let at=0,n=0;
 const api=Function('performance','vehicle',`
  const {sin,cos,hypot,min,max,abs,exp,atan2,sign,atan,PI}=Math,TAU=2*PI;
  let driveCam=0,modeCam=1;
  const player={a:0},mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>max(a,min(v,b)),
    damp=(a,b,k,t)=>mix(a,b,1-exp(-k*t)),ang=(a,b)=>atan2(sin(b-a),cos(b-a));
  ${text}
  return {fleet,smooth,peerMove,receive,player};
 `)({now:()=>at},c);
 api.fleet.set(17,sample);
 const frame=(t,x,y,z,speed,direct=false,yaw=0,roll=undefined)=>{
   at=t;n++;
   if(direct)assert.equal(api.peerMove({id:4,ride:{id:17}},n,x,y,z,yaw,speed,roll),true);
   else api.receive({t:'motor.frame',list:[[17,x,y,z,yaw,speed,d.fuel,d.hp,0,n,...(roll===undefined?[]:[roll])]]});
 };
 const packet=(time,seq,z,{speed=16,fuel=74,hp=100,direct=false}={})=>{
   at=time;
   if(direct)return api.peerMove({id:4,ride:{id:17}},seq,0,0,z,0,speed);
   api.receive({t:'motor.frame',list:[[17,0,0,z,0,speed,fuel,hp,0,seq]]})
 };
 return {c,d,player:api.player,frame,packet,draw:(t,dt)=>api.smooth(sample,dt,t)}
}

test('uphill passengers and cabs follow the road even after a lost frame',()=>{
 for(const [hz,direct,taxi] of [[30,false,true],[60,false,false],[90,true,false],[120,true,false]]){
   const {c,player,frame,draw}=rig(taxi);
   let offset=0,angle=0,maxStep=0;
   for(let i=1;i<=hz*3;i++){
     const time=i/hz;
     if(i%(hz/10)===0&&time!==1.7&&time!==2.4)frame(time*1000,0,time*2.5,-time*25,25,direct);
     const previous=c.z;
     draw(time*1000,1/hz);
     assert.equal(player.y,c.y);
     if(time>.6){
       offset=Math.max(offset,Math.abs(c.y+.1*c.z));
       angle=Math.max(angle,Math.abs(c.pitch-Math.atan(.1)));
       maxStep=Math.max(maxStep,Math.abs(c.z-previous)*hz)
     }
   }
   assert(offset<.045&&angle<.015&&maxStep<35,JSON.stringify({hz,direct,taxi,offset,angle,maxStep}));
   for(let i=1;i<=hz*2;i++)draw(3000+i*1000/hz,1/hz);
   assert(c.z>=-80&&c.sp<.02&&c.y<8.01,'stale pose must stop extrapolating')
 }
});

test('stationary carrier follows repeated wrap-around turns over direct and server poses without rewinding a belt',()=>{
 for(const direct of [false,true])for(const side of [-1,1]){
  const {c,frame,draw}=rig();
  Object.assign(c,{style:11,def:{track:2.33,r:.464},wheels:[-1,1,-1,1].map(x=>({x}))});
  let left=0;
  for(let k=1;k<=540;k++){
    const time=k/60,yaw=side*time*1.13;
    if(k%6===0)frame(time*1000,0,0,0,0,direct,Math.atan2(Math.sin(yaw),Math.cos(yaw)));
    draw(time*1000,1/60);
    const [l,r]=c.trackTravel;
    assert(Math.abs(l+r)<1e-8&&Math.abs(l-c.a*1.165)<1e-7);
    assert(side*(l-left)>=-1e-8&&Math.abs(l-left)<.08);
    assert.equal(c.wheels[0].phase,c.wheels[2].phase);
    assert.equal(c.wheels[1].phase,c.wheels[3].phase);
    assert(Math.abs(c.wheels[1].phase+c.wheels[0].phase)<1e-8);
    left=l
  }
  assert(left*side>11.5&&c.sp===0)
 }
});

test('old direct and server samples cannot rewind a ride, fuel and damage still reconcile',()=>{
 const {d,packet}=rig();
 assert.equal(packet(300,10,-5,{direct:true}),true);
 packet(830,8,-2,{fuel:65,hp:93});
 assert.deepEqual([d.z,d.fuel,d.hp],[-5,65,93]);
 packet(880,11,-8);
 assert.equal(packet(915,10,-5,{direct:true}),false);assert.equal(d.z,-8);
 packet(1920,3,-11);assert.equal(d.z,-11,'the room can recover from a broken peer counter');
 assert.equal(packet(2000,4,-12,{direct:true}),true);
 packet(2010,3,-11,{speed:0,fuel:0});
 assert.equal(d.z,-11);assert.equal(d.fuel,0);
 assert.equal(packet(2100,5,-13,{direct:true}),false)
});

test('a delayed burst and a short interruption bound passenger steps and preserve ramp height',()=>{
 for(const hz of [30,60,120]){
   const {c,frame,draw}=rig();
   const arrivals=[],lags=[35,155,70,210,65,125];
   let due=0,peak=0,back=0,vertical=0;
   for(let t=100;t<=5000;t+=100){
     const lag=t>=2300&&t<=2600?440:lags[(t/100)%lags.length];
     due=Math.max(due+1,t+lag);
     arrivals.push([due,t*.016])
   }
   for(let i=1;i<=hz*6.5;i++){
     const time=i*1000/hz;
     while(arrivals.length&&arrivals[0][0]<=time){
       const [at,d]=arrivals.shift();frame(at,0,d*.08,-d,16)
     }
     if(i===Math.ceil(5.5*hz))frame(time,0,6.4,-80,0);
     const previous=c.z;
     draw(time,1/hz);
     peak=Math.max(peak,(previous-c.z)*hz);back=Math.max(back,(c.z-previous)*hz);
     vertical=Math.max(vertical,Math.abs(c.y+c.z*.08))
   }
   assert.ok(peak<30&&back<=4.01&&vertical<.04,JSON.stringify({hz,peak,back,vertical}));
   assert.ok(Math.abs(c.z+80)<.05,'position should settle within one second of a stop')
 }
});

test('a delayed render callback cannot spend a previous stall on the next short frame',()=>{
 const {c,frame,draw}=rig();
 frame(100,0,0,-1.6,16);draw(100,1/60);
 frame(400,0,0,-6.4,16);draw(400,1/60);
 const before=c.z;draw(406,.083);
 assert.ok(Math.abs(c.z-before)<.19)
});

test('a final direct brake sample can change position without carrying the car past the stop',()=>{
 const {frame,draw,c}=rig();
 frame(100,0,0,-1.6,16,true);draw(100,1/60);
 frame(145,0,0,-2,0,true);
 for(let i=1;i<=60;i++){
   draw(145+i*1000/60,1/60);
   assert.ok(c.z>=-2.001)
 }
 assert.ok(Math.abs(c.z+2)<.01)
});

test('a remote car stays inverted when angle samples wrap in either direction',()=>{
 for(const direct of [false,true]){
   const {c,d,draw,frame}=rig();
   frame(100,0,0,-1,10,direct,0,3.1);
   for(let i=0;i<24;i++)draw(100+i*10,.01);
   assert.ok(Math.abs(c.roll)>2.9);
   frame(350,0,0,-3,10,direct,0,-3.1);
   draw(350,.02);
   assert.ok(Math.abs(c.roll)>2.9);
   assert.equal(d.roll,-3.1)
 }
});
