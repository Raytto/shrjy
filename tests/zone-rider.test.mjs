// Passenger sight uses the car even though the passenger does not upload
// a position. Exercise both ends of the real client and the WSS codec.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {motionCodec} from '../hosting/online/motion.mjs';
import zone,{zoneKey} from '../hosting/online/zone.mjs';
import {reporting} from './city-motion.mjs';
const source=readFileSync(new URL('../src/zoneNet.js',import.meta.url),'utf8');
const car=(x,id='c1')=>[id,x,0,50,0,5,0xfe5100,100,73,0,0,0,0,0,0,0,0,0,0];
const slotMask=2**30-1,first=2*512;
function world(slot){
 const real=new Map(),wire=[],paths=[],motion=motionCodec(),working=new Set();
 const mesh={active:true,send(to,data){paths.push([to,data]);return working.has(to)}};
 const me={slot,hp:80,x:3,z:50,ride:null};
 const Online={me,connected:true,bySlot:new Map(),send(m){wire.push(m);return true}};
 const state={Online,abs:Math.abs,floor:Math.floor,max:Math.max,performance:{now:()=>10000},
   window:{parkOnline:{motion,mesh}},MotorNet:{carFor:id=>real.get(id)},vehicle:null};
 const z=runInNewContext(source+';ZoneNet',state);
 const lease=(id=30,epoch=5)=>z.receive({t:'zone.map',list:[0,first,first+512].map(k=>[k,epoch,id,59,slotMask,slotMask]),head:1});
 z.receive({t:'zone.hello',instance:'city',head:1,sight:{n:144,c:248,edge:12}});
 z.receive({t:'zone.view',gone:[],added:[0,first,first+512]});
 lease();
 return {me,real,wire,lease,paths,motion,working,Online,state,z}
}
test('slot 59 follows the current passenger car across two cells without moving the account',()=>{
 const {me,real,state,z,lease,motion}=world(59);
 me.ride={id:41,seat:1};
 state.vehicle={motorId:41,x:545,z:50};
 z.receive({t:'zone.rows',initial:true,head:2,gone:[],d:[[0,5,car(4,'c0')],[first,5,car(543)],[first+512,5,car(900,'c2')]]});
 const move=(n,x,id='c1',writer=30,epoch=5)=>z.fast(writer,n,[motion.pack([z.key(x,50),epoch,car(x,id)])]);
 move(2,544);move(2,5,'c0');
 assert.equal(z.get('c1')[1],544);assert.equal(z.get('c0')[1],4);
 assert.equal(me.x,3);assert.equal(z.lease(545,50).members.length,60);
 // Changing seats may precede removal of the old car on the render thread.
 me.ride={id:85,seat:2};real.set(85,{motorId:85,x:915,z:50});
 move(3,901,'c2');move(3,545);
 assert.equal(z.get('c2')[1],901);assert.equal(z.get('c1')[1],544);
 lease(58,6);
 move(4,902,'c2');assert.equal(z.get('c2')[1],901,'old lease revoked');
 move(1,903,'c2',58,6);assert.equal(z.get('c2')[1],903);
 // Driver and pedestrian coordinates become authoritative again on exit.
 me.ride={id:85,seat:0};move(2,904,'c2',58,6);
 assert.equal(z.get('c2')[1],903);
 me.ride=null;move(3,6,'c0',58,6);move(4,905,'c2',58,6);
 assert.equal(z.get('c0')[1],6);assert.equal(z.get('c2')[1],903)
});
test('60 members, slot 30 writer uses live car for passenger interest and WSS for missed slots',()=>{
 const {Online,real,z,wire,paths,working,motion}=world(30);
 for(let slot=0;slot<60;slot++)Online.bySlot.set(slot,{slot,hp:80,x:540,z:50});
 const rider=Online.bySlot.get(59);rider.x=3;rider.ride={id:17,seat:2};
 const c={motorId:17,x:540,z:50};real.set(17,c);
 working.add(0);working.add(29);working.add(31);working.add(59);
 function sample(x){assert.ok(z.put(car(x)));z.flush(false);return wire.at(-1)}
 sample(543);const first=sample(544);
 assert.equal(paths.length,59);assert.ok(paths.some(([slot])=>slot===59));
 assert.equal(first.fast,1+(1<<29));assert.equal(first.fastHi,2+(1<<29));
 const high=motion.readPacket(motion.packet(first));
 assert.equal(high.fastHi,first.fastHi);assert.equal(high.fast,first.fast);
 working.delete(59);paths.length=0;
 assert.equal(sample(545).fastHi,2,'slot 59 no longer suppresses its reliable copy');
 assert.equal(paths.length,59);
 c.x=1330;paths.length=0;working.add(59);
 assert.equal(sample(546).fastHi,2);
 assert.equal(paths.length,58);assert.ok(!paths.some(([slot])=>slot===59));
 rider.ride=null;rider.x=549;assert.equal(sample(547).fastHi,2+(1<<29));
 const crossing=sample(823);
 assert.ok(!crossing.fast&&!crossing.fastHi&&!crossing.packed,'cell handoff uses reliable baseline')
});

function crew(){
 let now=123456;
 const make=(slot,id,seat,meshCity=true)=>({slot,id:'p'+slot,ride:{id,seat},x:3,z:32,y:0,a:0,
   hp:80,stamp:now,shift:1,cash:500,driveTravel:1,started:true,ws:{},zones:true,mesh:false,meshCity});
 const rider=make(59,34,1),legacy=make(29,34,2,false),driver=make(30,34,0),other=make(41,'34',0);
 const all=[rider,legacy,other,driver]; // Include riders before their drivers, and both numeric and string car ids.
 const svc=zone({clock:()=>now,players:new Map(all.map(p=>[p.id,p])),send(){},modules:{motor:{}}});
 for(const p of all)svc.join(p);
 svc.tick(0,now);
 function step(ms=240,hints=[]){
   now+=ms;
   for(const [p,x,shift=1] of hints)svc.handle(p,{t:'zone.focus',x,z:0,shift});
   for(const p of all)if(p.ws)svc.handle(p,{t:'zone.ready',keys:[...p.zCells]});
   svc.tick(0,now)
 }
 for(let i=1;i<=8;i++)step(540,[[driver,i],[other,-i-1]]);
 return {rider,legacy,driver,other,step,all}
}
const east=zoneKey(545,32),west=zoneKey(-545,32),home=zoneKey(3,32);
test('server propagates only the right driver focus across grids, transfers and exit, without moving or charging',()=>{
 const {rider,legacy,driver,other,step,all}=crew();
 assert.deepEqual(driver.zView,{x:544,z:32});assert.deepEqual(other.zView,{x:-544,z:32});
 assert.deepEqual(rider.zView,driver.zView);assert.ok(rider.zCells.has(east)&&!rider.zCells.has(west));
 assert.equal(legacy.zView,null);assert.ok(!legacy.zCells.has(east)&&legacy.zCells.has(home));
 step(360,[[rider,10],[driver,11,0]]);
 assert.deepEqual(rider.zView,{x:544,z:32},'neither rider input nor stale shift can override the driver');
 rider.ride={id:'34',seat:1};step();
 assert.deepEqual(rider.zView,other.zView);assert.ok(rider.zCells.has(west)&&!rider.zCells.has(east));
 rider.ride=null;step();
 assert.equal(rider.zView,null);assert.ok(rider.zCells.has(home)&&!rider.zCells.has(west));
 for(const p of all)assert.deepEqual([p.x,p.z,p.cash,p.driveTravel,p.stamp],[3,32,500,1,123456])
});
test('server expires inherited focus when driver hints stop, driver changes seat, or either end is ineligible',()=>{
 const {rider,driver,step}=crew();
 step(5350);assert.ok(rider.zCells.has(east));
 step(300);assert.equal(driver.zView,null);assert.equal(rider.zView,null);assert.ok(!rider.zCells.has(east));
 step(360,[[driver,8]]);assert.ok(rider.zCells.has(east));
 rider.ride={id:80,seat:0};step();
 assert.equal(rider.zView,null,'a passenger cannot become the source of an inherited hint');
 rider.ride={id:34,seat:2};step();assert.ok(rider.zCells.has(east));
 driver.ride={id:56,seat:0};step();
 assert.equal(driver.zView,null);assert.equal(rider.zView,null);
 driver.ride={id:34,seat:0};driver.meshCity=false;step(360,[[driver,8]]);
 assert.equal(driver.zView,null);assert.equal(rider.zView,null);
 driver.meshCity=true;step(360,[[driver,8]]);assert.ok(rider.zCells.has(east));
 rider.hidden=true;step();assert.equal(rider.zView,null);
 rider.hidden=false;step();assert.ok(rider.zCells.has(east));
 driver.ws=null;step();
 assert.equal(rider.zView,null);assert.equal(driver.zView,null);assert.ok(!rider.zCells.has(east))
});

test('a nearby walking sender uses the passenger car for the 70 ms channel and its server fallback',()=>{
 let now=12000,online=true;
 const rtc=[],out=[];
 const env=reporting(()=>now,m=>{out.push(m);return true},(slot,row)=>{rtc.push(slot);return online});
 const car={motorId:90,x:544,z:0};
 env.MotorNet={carFor:id=>id===car.motorId?car:null};
 const passenger={slot:59,x:3,z:0,hp:80,ride:{id:90,seat:1}};
 env.peers.set(59,passenger);
 env.player.x=545;env.position();rtc.length=out.length=0;
 function step(){
   now+=70;env.player.x++;env.position()
 }
 step();
 assert.deepEqual(rtc,[59],'ride is nearby although foot location was far');
 assert.equal(out.length,0,'no immediate server copy on a working channel');
 online=false;step();
 assert.equal(out.length,1);assert.equal(out[0].t,'pos');assert.ok(!out[0].fastHi);
 car.x=1150;passenger.x=544;rtc.length=out.length=0;
 step();step();step();
 assert.deepEqual(rtc,[],'departed car is no longer local');
 assert.equal(out.length,0,'stale foot location must not trigger fallback');
 online=true;passenger.ride=null;step();assert.deepEqual(rtc,[59]);
 passenger.ride={id:90,seat:1};env.me.ride={id:90,seat:0};
 env.vehicle={...env.player,sp:5};now+=70;env.vehicle.x++;env.position();
 assert.deepEqual(rtc,[59,59],'same vehicle retains its channel even during a pose discrepancy')
});
