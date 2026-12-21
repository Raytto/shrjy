// SHRJY_FIXTURE=tests/park-slides-online.mjs node tests/online-game.mjs custom
// A new, local test account spawns at the foot of the old Guixi tower.
// Only start positions are supplied by this fixture. The rider uses W and
// releases it on the chute. A second WebView watches from across the lawn.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';

export default async function({srv,origin,work,auth,launch,wait,snap,until,faults,exit,key}){
 assert.equal(new URL(origin).hostname,'127.0.0.1');
 const ctx=srv.r.ctx,motor=ctx.modules.motor;
 const {join:enter,tick}=motor;
 const x=-1076.632,z=-2565.744;
 const samples=[],pose=8256;
 let visitor,other,first,second,previous='';
 const state=p=>({cash:p.cash,hp:p.hp,ledger:p.ledger.length,ride:p.ride?.id||0});
 motor.join=p=>{
   enter(p);p.nextSpawn=ctx.clock()+115000;
   if(p.name==='街坊2'){
     other=p;second=state(p);
     assert.ok(ctx.teleport(p,x+4,.075,z-5.7,Math.PI));
   }else{
     visitor=p;first=state(p);
     assert.ok(ctx.teleport(p,x-5.81,.075,z,Math.PI/2))
   }
 };
 motor.tick=(dt,t)=>{
   tick(dt,t);
   if(visitor?.started){
     const p=visitor,next=[p.x,p.y,p.z,p.stance||0,p.hp,p.ride?.id||0];
     if(previous!==next.join()){samples.push([Date.now(),...next]);previous=next.join()}
   }
 };
 const login=i=>auth(i).filter(s=>!s.startsWith(':grab '));
 const peer=i=>until('document.querySelector("#onNames").textContent.includes("街坊'+i+'")');
 const stamp='window.moments.push(Date.now())';
 const journey=[...login(1),peer(2),'window.moments=[]',wait(1600),stamp,snap('guixi-foot'),key('W'),
   wait(2800),stamp,snap('guixi-climb'),wait(1660),key('W').replace('keydown','keyup'),stamp,snap('guixi-top'),
   wait(871),stamp,snap('guixi-seat'),wait(1960),stamp,snap('guixi-stand'),wait(5390),stamp,
   '({marks:window.moments})',faults,...exit];
 const observer=[...login(2),peer(1),'window.moments=[]',wait(1000)];
 for(let i=0;i<14;i++)observer.push(wait(543),stamp,snap('guixi-bystander-'+i));
 observer.push('({marks:window.moments})',faults,...exit);
 let marks,summary;
 try{
   const outputs=await Promise.allSettled([launch('guest',journey,1366,768),launch('bystander',observer,1344,756)]);
   for(const p of outputs)if(p.status==='rejected')throw p.reason;
   marks=outputs.map(p=>JSON.parse(p.value.split(/\r?\n/).find(v=>v.includes('"marks":'))).marks);
   const seated=samples.filter(v=>v[4]===pose),last=samples.at(-1),start=seated[0];
   const finish=samples.find(v=>v[0]>start?.[0]&&v[4]!==pose);
   summary={start,finish,last,seen:seated.length,poses:samples.length,
     duration:finish&&finish[0]-start[0],viewer:state(other),rider:state(visitor)};
   console.log('SLIDE',JSON.stringify(summary));
   assert.ok(start&&finish&&start[2]>1.52&&start[2]<2);
   assert.ok(finish[2]<.22&&finish[1]>x+8.9);
   assert.ok(summary.duration>1900&&summary.duration<5100);
   assert.ok(last[4]!==pose&&Math.abs(last[1]-x-9.42)<.45&&Math.abs(last[2])<.15);
   assert.ok(samples.every(v=>!v[6]&&Math.abs(v[3]-z)<.4));
   assert.deepEqual(state(visitor),first);assert.deepEqual(state(other),second);
   assert.equal(srv.r.players.size,0)
 }finally{
   motor.join=enter;motor.tick=tick;
   writeFileSync(join(work,'guixi-slide.json'),JSON.stringify({summary,marks,samples},null,2))
 }
}
