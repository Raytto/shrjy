// SHRJY_FIXTURE=tests/motor-overturn.mjs node tests/online-game.mjs custom [roof]
// Local seeded street object only. The real WebView2 controls, server,
// vehicle simulation and street leases handle both trips and recovery.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';

export default async function({srv,origin,work,auth,launch,wait,snap,until,at,click,key,faults,exit}){
 assert.equal(new URL(origin).hostname,'127.0.0.1');
 const {ctx}=srv.r,{motor,zone}=ctx.modules;
 const {join:enter,handle,tick}=motor;
 const roof=process.argv[3]==='roof',id='c.fixture-ocean',style=0;
 // The covered, level part of 海洋公园下穿隧道 in the northbound lanes.
 const x=-661.8,y=-8.2,z=-3320,a=-.018,roll=roof?3.142:-1.571;
 const events=[],snapshots=[];
 let placed=false,player;
 motor.join=p=>{
   enter(p);player=p;p.nextSpawn=ctx.clock()+155000;
   assert(!placed);placed=true;
   assert(zone.park([id,x,y,z,a,style,0xffad40,100,83,0,0,0,roll,0,0,0,0,0,0]));
   assert(ctx.teleport(p,x+3.35,y,z,a-Math.PI*.5))
 };
 motor.handle=(p,m)=>{
   const before=p.driveRoll,ride=p.ride?.id;
   const result=handle(p,m);
   if(['motor.claim','motor.board','motor.exit'].includes(m.t))
     events.push({t:m.t,id:m.id||m.street,before,ride,after:p.driveRoll,seat:p.ride?.seat??null,x:p.x,y:p.y,z:p.z});
   return result
 };
 motor.tick=(dt,t)=>{
   tick(dt,t);
   if(!placed||!player?.started)return;
   const c=zone.get(id);
   if(c&&c[17]===0){
     const stamp=events.length;
     if(!snapshots.length||snapshots.at(-1).stamp!==stamp||snapshots.at(-1).t+200<t)
       snapshots.push({stamp,t,x:c[1],y:c[2],z:c[3],hp:c[7],fuel:c[8],roll:c[12]})
   }
 };
 const tap=k=>[key(k),'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key'+k+'",key:"'+k.toLowerCase()+'",bubbles:true,cancelable:true}))'];
 const offered=at('#lapOps.rescue:not([hidden]) #lapBack');
 const standing=until('!'+offered);
 const tipped=[until('!!'+offered+'&&'+offered+'.innerText.includes("原地扶正")'),offered+'.innerText',wait(350)];
 const view=[...auth(4).filter(q=>!q.startsWith(':grab ')),wait(1250),snap('ocean-before'),
   ...tap('F'),...tipped,snap('ocean-on-side'),
   ...tap('F'),standing,wait(1750),snap('ocean-parked'),
   ...tap('F'),...tipped,snap('ocean-reboard'),
   click('#lapBack'),standing,wait(740),snap('ocean-recovered'),
   ...tap('F'),wait(1700),snap('ocean-upright'),faults,...exit];
 try{
   const log=await launch('motor-overturn',view,1180,700);
   assert(log.includes('原地扶正'));
   assert.deepEqual(events.map(q=>q.t),['motor.claim','motor.exit','motor.claim','motor.exit']);
   assert(events.every(q=>q.id===id&&Math.abs(q.y-y)<.6&&Math.hypot(q.x-x,q.z-z)<.7));
   assert(events[0].seat===0&&events[2].seat===0&&events[1].seat===null&&events[3].seat===null);
   const angle=roof?Math.PI:Math.PI*.5;
   const matches=r=>Math.abs(Math.abs(r)-angle)<.08&&(roof||r<0);
   assert(matches(events[0].after)&&matches(events[1].before)&&matches(events[2].after));
   assert(Math.abs(events[3].before)<.15);
   const returned=snapshots.filter(s=>s.stamp===2),fixed=snapshots.filter(s=>s.stamp===4);
   assert(returned.length>=2&&returned.every(s=>matches(s.roll)));
   assert(fixed.length>=2&&fixed.every(s=>Math.abs(s.roll)<.15));
   assert([...returned,...fixed].every(s=>Math.abs(s.y-y)<.6&&Math.hypot(s.x-x,s.z-z)<.7));
   console.log('Ocean tunnel parked, reboarded and recovered',JSON.stringify(events))
 }finally{
   Object.assign(motor,{join:enter,handle,tick});
   writeFileSync(join(work,'motor-overturn.json'),JSON.stringify({events,snapshots},null,2))
 }
}
