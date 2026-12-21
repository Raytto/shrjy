// SHRJY_FIXTURE=tests/motor-flight.mjs node tests/online-game.mjs custom
// The real client submits every order and movement. Only the local balance is seeded.
import {rideSteps} from './side-parking-online.mjs';
import assert from 'node:assert/strict';
import {byStyle} from '../hosting/online/motor-market.mjs';
export default async function({srv,auth,launch,wait,snap,until,at,click,key,faults,exit}){
 const {ctx}=srv.r,motor=ctx.modules.motor;
 const {join,handle,tick}=motor,trips=[],orders=[];
 const list=[18,19,34],fund=list.reduce((sum,k)=>sum+byStyle.get(k).price+byStyle.get(k).delivery,0);
 let driver;
 motor.join=p=>{join(p);if(!p.data.motor.garage[18])ctx.earn(p,fund,'飞行测试');driver=p};
 motor.handle=(p,m)=>{
   const before=p.cash,ride=p.ride;
   const result=handle(p,m);
   if(m.t==='motor.buy'||m.t==='motor.deliver')orders.push([m.t,m.style,before-p.cash]);
   if(!ride&&p.ride)trips.push({style:p.ride.style,x:p.x,y:p.y,z:p.z,dy:0,walk:0});
   if(ride&&!p.ride)trips.at(-1).out=true;
   return result
 };
 motor.tick=(dt,now)=>{
   tick(dt,now);
   const a=trips.at(-1),p=driver;
   if(a&&p?.ride){
     a.dy=Math.max(a.dy,p.y-a.y);
     a.walk=Math.max(a.walk,Math.hypot(p.x-a.x,p.z-a.z));
     a.end=[p.x,p.y,p.z]
   }
 };
 const event=(down,code,k)=>'document.body.dispatchEvent(new KeyboardEvent("key'+(down?'down':'up')+'",{code:"'+code+'",key:"'+k+'",bubbles:true,cancelable:true}))';
 const press=k=>[key(k),event(false,'Key'+k,k.toLowerCase())];
 const garage=[...press('P'),until(at('[data-app="garage"]')),click('[data-app="garage"]')];
 const panel=at('#onContent'),hud=at('#mn-dash');
 const approach=[until('!'+hud+'.hidden&&/走近|[EFRTG] (登机|骑乘)/.test('+hud+'.innerText)'),
   hud+'.innerText.includes("走近")&&'+key('W'),
   until('/[EFRTG] (登机|骑乘)/.test('+hud+'.innerText)'),event(false,'KeyW','w')];
 const bought=style=>[click('[data-mn="inspect"][data-ref="'+style+'"]'),wait(180),snap('inspect'+style),click('[data-mn="order"]'),wait(740),faults];
 const script=[...auth(5)];
 for(const style of list){
   script.push(...garage,click('[data-mn="shop"]'),click('[data-mn="pick"][data-ref="5"]'),wait(240),
     snap('purchase'+style),...bought(style),snap('ready'+style),
     'document.querySelector(".mn-issue")?.innerText||"ordered"',...approach,...rideSteps(until,style===34?'骑乘':'登机'),
     until('!'+hud+'.hidden&&'+hud+'.innerText.includes("升降")'),
     event(true,'Space',' '),wait(1750),event(false,'Space',' '),
     key('W'),wait(style===34?170:290),event(false,'KeyW','w'),wait(230),snap('flying'+style),
     ...rideSteps(until,style===34?'落地':'降落'),wait(2850),snap('descending'+style),hud+'.innerText',
     until(hud+'.hidden||(!'+hud+'.innerText.includes("升降")&&!'+hud+'.innerText.includes("自动降落"))'),
     wait(430),snap('landed'+style),faults)
 }
 script.push(...garage,wait(240),snap('owned'),panel+'.innerText.slice(0,320)');
 for(const style of list)script.push(...bought(style),snap('called'+style),...garage);
 script.push(...press('P'),wait(420),faults,...exit);
 try{
   await launch('motor-flight',script,1440,900);
   assert.deepEqual(orders,[...list.map(k=>['motor.buy',k,byStyle.get(k).price]),
     ...list.map(k=>['motor.deliver',k,byStyle.get(k).delivery])]);
   assert.equal(driver.cash,50);
   assert.deepEqual(trips.map(a=>a.style),list);
   for(const a of trips)assert.ok(a.dy>3&&a.walk>.2&&a.out,'controlled flight and landing for style '+a.style);
   assert.deepEqual(Object.keys(driver.data.motor.garage).map(Number),list)
 }finally{
   console.log('Flight orders',JSON.stringify(orders));
   console.log('Flight motion',JSON.stringify(trips))
 }
}
