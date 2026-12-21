// Two real clients, same bay. Only placement uses the test server.
import {rideSteps} from './side-parking-online.mjs';
import {strict as assert} from 'node:assert';
import {join} from 'node:path';
import {writeFileSync} from 'node:fs';
export default async function({srv,work,auth,launch,wait,key,until,at,snap,exit}){
 const {ctx,players}=srv.r,{zone,motor}=ctx.modules,turn=motor.handle;
 const records=[],ids=['cb.p0.1','cb.p0.3'],seen=new Set();
 let ready=false,users=[],distance=0,paired=false,initial;
 const log=(...args)=>{records.push([Date.now(),...args]);console.log('BIKES',...args)};
 motor.handle=(p,m)=>{
   const ok=turn(p,m);
   if(m.t!=='motor.wear')log(p.name,m.t,m.street,p.ride?.id||null);
   if(p.ride?.id)seen.add(p.ride.id);return ok
 };
 const timer=setInterval(()=>{
   if(!ready){
     users=[1,2].map(n=>[...players.values()].find(p=>p.name==='街坊'+n));
     if(users.some(p=>!p?.started))return;
     users.forEach(p=>p.nextSpawn=Date.now()+60000);
     initial=ids.map(id=>zone.get(id));
     if(initial.some(m=>!m))return;
     if(initial.some(m=>Math.abs(m[1]+196.18)>.12||Math.abs(m[3]-179.8)>2.2))return;
     ready=true;
     users.forEach((p,i)=>{const row=initial[i];ctx.teleport(p,row[1]+1.56,row[2]+.09,row[3],-Math.PI/2);ctx.notice(p,'单车已就位')});
     log('parked',initial)
   }
   if(users.every((p,i)=>p.ride?.id===ids[i]))paired=true;
   if(users[0]?.ride?.id===ids[0])distance=Math.max(distance,Math.abs(users[0].x-initial[0][1]))
 },55);
 const up=k=>'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key'+k+'",key:"'+k.toLowerCase()+'",bubbles:true,cancelable:true}))';
 function cycle(i){return launch('rider'+i,[...auth(i),until('document.body.innerText.includes("单车已就位")'),wait(590),snap('stand'+i),...rideSteps(until,'骑车'),wait(930),at('#mn-dash')+'.innerText',snap('mount'+i),key('W'),wait(1670),up('W'),wait(400),...rideSteps(until,'下车'),wait(3200),snap('return'+i),...exit],900,540)}
 try{
   await Promise.all([cycle(1),cycle(2)]);
   const end=ids.map(id=>zone.get(id));log('final',paired,[...seen],distance,end);
   assert.ok(paired&&distance>.8);assert.deepEqual([...seen].sort(),ids);
   for(const [i,m] of end.entries()){assert.equal(m?.[0],ids[i]);assert.equal(m[5],15);assert.equal(m[6],initial[i][6]);assert.equal(users[i].cash,50)}
 }finally{clearInterval(timer);writeFileSync(join(work,'bikes.json'),JSON.stringify(records))}
}
