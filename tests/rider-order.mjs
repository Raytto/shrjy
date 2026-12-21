// A fresh Online account, real UI and default street spawn. No money, pose or vehicle fixtures.
import {rideSteps} from './side-parking-online.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
export default async function({srv,work,auth,launch,wait,snap,until,at,click,key,faults}){
 const m=srv.r.ctx.modules.motor,records=[],proc=m.tick;
 let user,before;
 m.tick=(dt,t)=>{
   proc(dt,t);
   const p=[...srv.r.players.values()][0];if(!p?.started)return;
   if(!user){user=p;before=p.cash}
   const c=m.scooterOut(p);
   if(c)records.push([t,c.id,p.x,p.z,p.ride?.style||0,c.x,c.z,c.fuel,p.data.field.job?.id??-1,p.data.field.kit.wear.body,p.cash])
 };
 const lift=k=>'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key'+k+'",key:"'+k.toLowerCase()+'",bubbles:true,cancelable:true}))';
 const tap=k=>[key(k),wait(100),lift(k)];
 const food=[...tap('P'),until(at('[data-app="work"]')),click('[data-app="work"]'),click('[data-app="takeout"]'),wait(320)];
 try{
   const log=await launch('rider',[...auth(4),...food,until(at('[data-field="job-15"]')),at('#onContent')+'.innerText.slice(0,140)',snap('free-offer'),click('[data-field="job-15"]'),
    wait(1640),snap('scooter-arrival'),key('W'),wait(3640),lift('W'),wait(500),snap('scooter-near'),...rideSteps(until,'驾驶'),wait(940),snap('rider-first'),
    ...tap('X'),wait(800),snap('rider-yellow'),
    key('W'),wait(1540),snap('rider-road'),lift('W'),wait(1800),...rideSteps(until,'下车'),wait(600),snap('rider-parked'),
    ...food,until(at('[data-field="cancel"]')),snap('active-job'),click('[data-field="cancel"]'),wait(550),click('.ios-homebar'),wait(820),
    snap('after-order'),'document.querySelector("#sheet").hidden||document.querySelector(".ios-homebar")?.click()||true',wait(530),...tap('P'),until(at('[data-app="garage"]')),click('[data-app="garage"]'),wait(430),at('#sheet')+'.innerText.slice(0,240)',snap('own-scooter'),faults],1440,865);
   assert(log.includes('骑手黄外套')&&log.includes('桔风'));
   const run=records.filter(v=>v[4]===16),start=run[0];
   assert(start&&user.data.motor.garage[16]&&!user.data.field.job&&!user.ride);
   assert(records.every(v=>v[9]==='rider'&&v[10]===before&&v[1]===start[1]));
   const metres=Math.max(...run.map(v=>Math.hypot(v[2]-start[2],v[3]-start[3])));
   assert(metres>1&&run.some(v=>v[7]<100));
   console.log('PASS free scooter, yellow jacket, no duplicate, keeps vehicle after cancellation',metres.toFixed(2),run.length,before);
 }finally{m.tick=proc;writeFileSync(join(work,'drive.json'),JSON.stringify(records))}
}
