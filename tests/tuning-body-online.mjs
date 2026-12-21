// SHRJY_FIXTURE=tests/tuning-body-online.mjs node tests/online-game.mjs custom
// Two offscreen loopback clients use a temporary street car. Nothing enters
// the player's garage or an external service. Only the setup car and test
// balance are supplied; boarding, preview, payment and exit are game actions.
import {rideSteps} from './side-parking-online.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import sites from '../hosting/online/motor-stops.mjs';
import {approach} from '../hosting/online/workshop-bays.mjs';
import {partsFor,partBill} from '../hosting/online/motor-tuning.mjs';

export default async function({srv,work,origin,auth,launch,wait,snap,until,at,click,key,sheet,faults,exit}){
 assert.equal(new URL(origin).hostname,'127.0.0.1');
 const ctx=srv.r.ctx,{motor,zone}=ctx.modules;
 const original={join:motor.join,handle:motor.handle};
 const style=Number(process.env.SHRJY_CAR||2),id='c.body-kit-'+style,book=partsFor(style,true);
 const station=sites[17],{x,y,z,a}=approach(station);
 const mods={wide:2,front:2,rear:2,...(book.exhaust?{exhaust:3}:{})};
 const bill=partBill(book,{},mods);
 const observed=[],orders=[],sessions=[];
 let owner,peer;
 motor.join=p=>{
   const other=p.name==='街坊2';
   if(other)peer=p;else owner=p;
   const write=p.ws.send.bind(p.ws);
   p.ws.send=(raw,...args)=>{
     if(typeof raw==='string'&&raw.startsWith('{"t":"motor.')){
       const m=JSON.parse(raw);
       if(m.t==='motor.car'&&m.car.id===id){
         assert(!Object.hasOwn(m.car,'sessionKit'));
         observed.push({other,mods:m.car.mods||{},revision:m.car.revision})
       }
       if(m.t==='motor.fitted')orders.push({price:m.price,street:m.street,id:m.id,cash:m.cash,mods:m.mods})
     }
     return write(raw,...args)
   };
   original.join(p);p.nextSpawn=Date.now()+135000;
   if(!other){
     assert(zone.park([id,x,y,z,a,style,0xdf462c,95,83,0,0,0,0,0,0,0,0,0,0]));
     ctx.earn(p,25000-p.cash,'本地车体测试');
     assert(ctx.teleport(p,x-Math.cos(a)*1.89,y,z-Math.sin(a)*1.89,a+Math.PI*.5))
   }else{
     // The observer stands behind the car, clear of the driver's side.
     const heading=a-.81;
     assert(ctx.teleport(p,x-Math.sin(heading)*6.85,y,z+Math.cos(heading)*6.85,heading))
   }
 };
 motor.handle=(p,m)=>{
   const result=original.handle(p,m);
   if(!['motor.clearance','motor.wear'].includes(m.t))sessions.push({other:p===peer,t:m.t,streetId:p.ride?.id,cash:p.cash});
   if(m.t==='motor.workshop'&&peer)ctx.earn(peer,321-peer.cash,'本地展台测试信号');
   if(m.t==='motor.tune'&&orders.length&&peer)ctx.earn(peer,1234-peer.cash,'本地视觉测试信号');
   return result
 };
 const has=s=>until('!!'+at(s)+'?.offsetWidth');
 const go=name=>'[data-bay="'+name+'"]';
 const tap=s=>[has(s),at(s)+'.scrollIntoView({block:"center",behavior:"instant"})',wait(85),
   until('(()=>{const el='+at(s)+';if(!el||el.disabled)return false;const b=el.getBoundingClientRect();return el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))})()'),
   click(s),wait(140)];
 const pick=name=>tap(go(name));
 const press=k=>[key(k),key(k).replace('keydown','keyup')];
 const show=name=>[wait(480),snap(name),at('#bayMessage')+'.innerText',faults];
 const option=(part,num)=>[...pick('part-'+part),...pick('pick-'+num),...show(part+'-'+num)];
 const open=[...press('P'),...tap('[data-app=garage]'),wait(310),sheet,snap('current'),
   ...tap('[data-mn=atShop]'),has('#bayRoom'),...show('stock')];
 const ready=until(at('#onCash')+'.textContent.includes("25,000")');
 const harness=[...auth(1).filter(s=>!s.startsWith(':grab ')),ready,wait(540),snap('street'),
   ...rideSteps(until,style===15?'骑车':'驾驶'),wait(900),...tap('#camToggle'),wait(340),snap('seated'),...open,...pick('tab-5'),
   ...option('wide',1),...option('wide',2),...option('front',1),...option('front',2),
   ...option('rear',1),...option('rear',2),
   ...(book.exhaust?[...pick('tab-1'),...option('exhaust',1),...option('exhaust',2),...option('exhaust',3)]:[]),
   ...pick('pay'),until(at('#bayMessage')+'.textContent.includes("已装临时车")'),...show('fitted'),...pick('exit'),
   wait(390),at('.quickCursor [data-go="resume"]')+'?.click()||true',wait(300),
   at('.quickCursor [data-go="unlocked"]')+'?.click()||true',wait(760),snap('street-fitted'),faults,
   wait(5700),...rideSteps(until,'下车'),wait(740),snap('parked'),...exit,faults];
 const observer=[...auth(2).filter(s=>!s.startsWith(':grab ')),
   until(at('#onCash')+'.textContent.includes("321")'),wait(440),snap('peer-stock'),wait(3300),
   until(at('#onCash')+'.textContent.includes("1,234")'),wait(720),snap('peer-fitted'),faults,...exit,faults];
 try{
   const results=await Promise.allSettled([launch('driver',harness,1352,764),launch('observer',observer,1000,565)]);
   for(const result of results)if(result.status!=='fulfilled')throw result.reason;
   assert.deepEqual(orders,[{price:bill.price,id,cash:25000-bill.price,street:true,mods}]);
   assert.equal(sessions.filter(s=>s.t==='motor.tune').length,1);
   assert.equal(owner.data.motor?.garage?.[style],undefined);
   assert.equal(peer.data.motor?.garage?.[style],undefined);
   for(const other of [true,false]){
      const cars=observed.filter(v=>v.other===other);
      assert(cars.some(v=>!v.revision));
      assert.deepEqual(cars.find(v=>v.revision===1)?.mods,mods)
   }
   assert.equal(srv.r.players.size,0);
   console.log('PASS live body kits',JSON.stringify({style,mods,price:bill.price,observers:1}))
 }finally{
   Object.assign(motor,original);
   writeFileSync(join(work,'body-kit.json'),JSON.stringify({style,orders,observed,sessions},null,2))
 }
}
