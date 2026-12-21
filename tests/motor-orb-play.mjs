// Local-only loopback, two real WebView2 clients. Set ORB_STYLE=18,19,25,15...
// to repeat with a garage aircraft, a street limousine or a two-wheeler.
// Spawn one ordinary object in the room. Only the success roll is fixed.
import {rideSteps} from './side-parking-online.mjs';
import {inspectedRoom} from './homes-hosted.mjs';
import orbs from '../hosting/online/orbs.mjs';
import {join} from 'node:path';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
function inspect(){
 let style,input;
 const objects=()=>[...cars,...parkedRigs,...(vehicle?.rig?[vehicle]:[])].filter(c=>!c.dead&&c.style===style&&
   (c.streetId==='cp.orb-fixture'||c.motorId==='cp.orb-fixture'||c.motorOwner===Online.me?.id||c.motorOwner));
 function state(tag){
   const all=objects(),c=all[0],it=OrbTeam.slots.find(o=>o?.group==='vehicle');
   return {tag,style,online:Online.active,peers:Online.peers.size,x:player.x,y:player.y,z:player.z,
    count:all.length,body:c&&[c.x,c.y,c.z,c.motorId,c.streetId,c.motorOwner,c.color],
    held:OrbTeam.held(),roller:OrbTeam.roll?.t,ball:OrbTeam.count,selected:OrbTeam.selection,item:it?.style??null,
    input,equipped:Pack.selected(guard),holdingVehicle:!!it&&OrbTeam.selected()===it,
    canTake:!!(c?.motorId&&MotorNet.orbDescribe(c)),ride:vehicle?.style??null,
    raceGarage:MotorNet.raceGarage([style]).length,kit:it?.mods,paint:it?.color,hp:it?.hp,fuel:it?.fuel,
    gl:renderer.getContext().getError(),faults:window.faults}
 }
 function start(i,delivery){
   style=i;modeCam=0;BasinRain.choose(2);
   // Deliver only once the normal entry phone is closed. A motor.ok
   // receipt deliberately dismisses any open phone as part of delivery.
   if(delivery)Online.send(delivery);
   return state('start')
 }
 function aim(out=false){
   const c=objects()[0];
   input=equipTestOrb(out?'orb-'+OrbTeam.slots.findIndex(o=>o?.group==='vehicle'):'orb-empty');
   const dx=out?0:c.x-player.x,dz=out?-9:c.z-player.z;
   player.a=atan2(dx,-dz);player.p=out?-.22:atan2(c.y+Math.min(c.def.h*.52,1.16)-player.y-1.727,hypot(dx,dz));
   aiming=true;aimBlend=1;display(.016);return state(out?'release-aim':'aim')
 }
 function cast(){useAt(W*.5,H*.5);return state('cast')}
 window.parkMotorOrb={state,start,aim,cast}
}
const orbUI=readFileSync(new URL('./scenarios/orb-input.js',import.meta.url),'utf8');
await inspectedRoom(import.meta.url,'()=>{'+orbUI+'\n('+inspect+')()}');
export default async function({srv,work,auth,launch,wait,snap,until,key,faults,exit}){
 const style=Number(process.env.ORB_STYLE||25),fly=style===18||style===19,mine=fly||!!process.env.ORB_PRIVATE;
 const ctx=srv.r.ctx,{motor,zone}=ctx.modules,enter=motor.join,tick=motor.tick,actions=motor.handle;
 const messages=[],stamp=ctx.clock,actors=[],journey=[];
 const service=orbs(ctx,()=>.121),cast=service.handle;
 Object.assign(ctx.modules.orbs,service);
 ctx.modules.orbs.handle=(p,m)=>{messages.push({at:stamp(),name:p.name,...m});return cast(p,m)};
 const id='cp.orb-fixture',x=-906.78,z=-3060,y=.037,a=0;
 let pilot;
 motor.join=p=>{
   if(p.name==='街坊1'&&mine){
     p.data.motor={garage:{[style]:{hp:83.5,fuel:52.75,...(!fly?{mods:{paint:4,engine:2},revision:4}:{})}}};
     ctx.earn(p,8500,'本机车辆收放验证')
   }
   enter(p);p.nextSpawn=stamp()+170000;
   if(p.name==='街坊1'){
     pilot=p;
     if(!mine)assert(zone.park([id,x,y,z,a,style,0x225de0,86.5,49.35,0,0,0,0,0,0,0,0,0,0]))
   }
   assert(ctx.teleport(p,x+(p===pilot?0:7.4),y,z+9,p===pilot?0:-.71))
 };
 motor.tick=(dt,t)=>{
   tick(dt,t);
   if(pilot?.ride)journey.push([pilot.x,pilot.y,pilot.z,pilot.ride.id])
 };
 motor.handle=(p,m)=>{
   const r=actions(p,m);
   if(m.t==='motor.deliver')motor.resume(p);
   if(!['motor.wear','motor.clearance'].includes(m.t))actors.push([m.t,m.id,m.street,p.ride]);return r
 };
 const q='parkMotorOrb.',probe=q+'state("probe")',read=s=>q+'state("'+s+'")',hit=q+'cast()';
 const delivery={t:'motor.deliver',seq:1,style,x,y:y+(style===18?.64:style===19?.38:0),z,a};
 const login=n=>[...auth(n).filter(s=>!s.startsWith(':grab ')),
   q+'start('+style+','+JSON.stringify(n===1&&mine?delivery:null)+')',until(probe+'.peers>0&&'+probe+'.count===1')];
 const up=k=>key(k).replace('keydown','keyup'),advance=fly?660:560;
 const script=[...login(1),wait(540),q+'aim()',wait(470),snap('vehicle-before'),hit,wait(770),read('spinning'),snap('vehicle-spin'),
   wait(1850),read('caught'),snap('vehicle-caught'),until(probe+'.item==='+style),wait(650),q+'aim(true)',wait(440),hit,
   wait(1200),read('released'),snap('vehicle-release'),until(probe+'.count===1&&'+probe+'.item===null'),
   key('W'),wait(advance),up('W'),wait(220),...rideSteps(until,fly?'登机':style===15?'骑车':'驾驶'),wait(800),read('board'),snap('vehicle-board'),
   key('W'),wait(1300),up('W'),wait(470),read('driving'),snap('vehicle-drive'),
   // Mesh clients send a much later durable position than the one their
   // neighbour already sees. Keep driving long enough for that checkpoint.
   wait(5050),read('saved'),faults,...exit];
 const witness=[...login(2),read('peer-before'),until(probe+'.count===0'),read('peer-hidden'),snap('vehicle-gone'),
   until(probe+'.count===1'),read('peer-after'),snap('vehicle-peer'),wait(4760),read('peer-last'),faults,...exit];
 let rows=[];
 try{
   const logs=await Promise.all([launch('orb-driver',script,1360,776),launch('orb-viewer',witness,852,393)]);
   rows=logs.flatMap(log=>log.trim().split(/\r?\n/).filter(line=>line.startsWith('{')).map(JSON.parse));
   const at=tag=>rows.find(a=>a.tag===tag);
   assert(rows.every(r=>!r.gl&&!r.faults?.length));assert.equal(at('spinning').count,1);
   assert.equal(at('aim').equipped,'orb-empty');assert.equal(at('aim').input.id,'orb-empty');
   assert(at('caught').holdingVehicle,'captured vehicle automatically in hand');
   assert(at('release-aim').input.key>1&&at('release-aim').input.key<10,'vehicle orb has a real hotkey');
   assert.equal(at('caught').item,style);assert.equal(at('caught').ball,9);assert.equal(at('caught').count,0);
   assert.equal(at('peer-hidden').count,0);assert.equal(at('peer-before').canTake,false);
   assert.equal(at('peer-after').count,1);assert.equal(at('released').item,null);assert.equal(at('released').count,1);
   if(mine){
     assert.equal(at('aim').canTake,true);assert.equal(at('peer-after').canTake,false);
     assert.equal(at('caught').hp,83.5);
     if(!fly){
       assert.equal(at('caught').fuel,52.75);
       assert.deepEqual(at('caught').kit,{paint:4,engine:2});
       assert.equal(at('caught').paint,0xab2828);
       assert.equal(at('released').body[6],0xab2828);
       assert.deepEqual(['aim','caught','released'].map(s=>at(s).raceGarage),[1,0,1])
     }
   }
   assert.equal(at('board').ride,style);assert.equal(at('driving').ride,style);assert.equal(at('peer-last').canTake,false);
   const firstAt=at('peer-after').body,latest=at('peer-last').body;
   assert(Math.hypot(...firstAt.slice(0,3).map((v,i)=>latest[i]-v))>.3);
   assert.equal(messages.filter(m=>m.t==='orbs.capture').length,1);assert.equal(messages.filter(m=>m.t==='orbs.release').length,1);
   assert(journey.length>=4);const first=journey[0],last=journey.at(-1);
   const d=Math.hypot(first[0]-last[0],first[1]-last[1],first[2]-last[2]);assert(d>.3);
   console.log('PASS vehicle orb',style,'private',mine,'peer count 1→0→1','distance',d.toFixed(2),'samples',journey.length)
 }finally{
   writeFileSync(join(work,'motor-orb.json'),JSON.stringify({messages,actors,rows,journey}));
   console.log('actions',JSON.stringify({messages,actors,last:journey.at(-1)}))
 }
}
