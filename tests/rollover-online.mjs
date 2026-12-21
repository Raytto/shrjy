// SHRJY_FIXTURE=tests/rollover-online.mjs node tests/online-game.mjs custom [roof]
// Two real game clients in the same local room. Place only the initial
// vehicle and the two avatars. Simulate an absent RTC path to inspect the
// relayed wheel speed, brake and recovery on a stationary street vehicle.
import {rideSteps} from './side-parking-online.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';

export default async function({srv,origin,work,auth,launch,wait,snap,until,at,click,key,faults,exit}){
 assert.equal(new URL(origin).hostname,'127.0.0.1');
 const {ctx}=srv.r,{motor,zone}=ctx.modules,{join:enter,handle}=motor,joinZone=zone.join;
 const roof=process.argv[3]==='roof',roll=roof?3.142:-1.571;
 const id='c.fixture-scout',x=-661.8,y=-8.2,z=-3320,a=-.018;
 const actions=[],frames=[];
 let seeded=false;
 zone.join=p=>{p.mesh=false;joinZone(p)};
 motor.join=p=>{
   enter(p);p.nextSpawn=ctx.clock()+155000;
   if(!seeded){
     assert(zone.park([id,x,y,z,a,4,0x417aa9,100,83,0,0,0,roll,0,0,0,0,0,0]));seeded=true
   }
   if(p.name==='街坊4')assert(ctx.teleport(p,x+3.35,y,z,a-Math.PI*.5));
   else {
     assert(ctx.teleport(p,x-4.6,y,z+2.4,Math.atan2(4.6,2.4)));
     const send=p.ws.send.bind(p.ws);
     p.ws.send=(data,...args)=>{
       if(typeof data==='string'){
         const m=JSON.parse(data);
         if(m.t==='motor.frame')for(const row of m.list)if(row[0]===id){
           const [,X,Y,Z,,speed,fuel,hp,,n,angle=0,rate=0]=row;
           frames.push({time:Date.now(),X,Y,Z,speed,fuel,hp,n,angle,rate,step:actions.length})
         }
       }
       return send(data,...args)
     }
   }
 };
 motor.handle=(p,m)=>{
   const before=p.driveRoll;
   const result=handle(p,m);
   if(['motor.claim','motor.board','motor.exit'].includes(m.t))
     actions.push({time:Date.now(),t:m.t,id:m.id||m.street,seat:p.ride?.seat??null,before,roll:p.driveRoll});
   return result
 };
 const up=k=>'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key'+k+'",key:"'+k.toLowerCase()+'",bubbles:true,cancelable:true}))';
 const tap=k=>[key(k),up(k)],peer=until(at('#onNames span'));
 const offered=at('#lapOps.rescue:not([hidden]) #lapBack');
 const standing=until('!'+offered),tipped=until('!!'+offered+'&&'+offered+'.innerText.includes("原地扶正")');
 const begin=i=>[...auth(i).filter(q=>!q.startsWith(':grab ')),peer,wait(1000)];
 const driver=[...begin(4),...rideSteps(until,'驾驶'),tipped,...tap('X'),wait(1130),snap('idle'),
   key('W'),wait(850),snap('spin-a'),wait(173),snap('spin-b'),wait(1670),
   up('W'),key('S'),wait(580),snap('stopped'),up('S'),wait(470),
   key('W'),wait(850),...rideSteps(until,'下车'),up('W'),standing,wait(1760),snap('parked'),
   ...rideSteps(until,'驾驶'),tipped,wait(660),snap('reboard'),click('#lapBack'),standing,wait(910),snap('upright'),
   ...rideSteps(until,'下车'),wait(1100),faults,...exit];
 const observer=[...begin(5),...Array.from({length:13},(_,j)=>[wait(514),snap('remote-'+j)]).flat(),wait(3850),faults,...exit];
 try{
   await Promise.all([launch('driver',driver,1180,700),launch('observer',observer,1040,624)]);
   assert.deepEqual(actions.map(q=>q.t),['motor.claim','motor.exit','motor.claim','motor.exit']);
   assert(actions.every(q=>q.id===id));
   assert.deepEqual(actions.map(q=>q.seat),[0,null,0,null]);
   const first=frames.filter(f=>f.step===1),second=frames.filter(f=>f.step===3);
   const spinning=first.findIndex(f=>f.rate>16);
   const braking=first.findIndex((f,i)=>i>spinning&&f.rate===0);
   assert(spinning>=0&&braking>spinning&&first.slice(braking+1).some(f=>f.rate>16),'rev, brake, rev');
   assert(first.every(f=>Math.abs(f.angle-roll)<.08&&f.speed===0&&f.fuel===83&&f.hp===100&&
     Math.hypot(f.X-x,f.Y-y,f.Z-z)<.2),'no travel, damage or distance-based fuel charge');
   assert(second.length>=2&&second.every(f=>!f.rate));
   assert(Math.abs(actions[2].roll-roll)<.08&&Math.abs(actions[3].before)<.1);
   assert(second.some(f=>Math.abs(f.angle)<.08));
   assert.equal(srv.r.players.size,0);
   console.log('PASS TF05',JSON.stringify({roof,samples:first.length,peak:Math.max(...first.map(f=>f.rate)),upright:true}))
 }finally{
   zone.join=joinZone;Object.assign(motor,{join:enter,handle});
   writeFileSync(join(work,'rollover.json'),JSON.stringify({actions,frames},null,2))
 }
}
