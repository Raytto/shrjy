// The server only schedules a slot. The actual hosted game supplies the
// viable footpoints, path, heading and who is in range to be struck.
import {strict as assert} from 'node:assert';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
export default async function({srv,work,auth,launch,wait,key,snap,exit}){
 const {r}=srv,{zone,field}=r.ctx.modules,original=field.handle,trace=[];
 const steps=new Map();let placements=0,accepted=0,pilot,meet=0,apart=0,origin;
 const start=Date.now();
 const timer=setInterval(()=>{
   const p=[...r.players.values()][0];
   if(pilot&&origin&&!meet&&Date.now()>Math.max(start+16000,origin.at+2800)){
     meet=Date.now();
     // The game now waits for the player to approach its habitat.
     const n=field.creatures.get(origin.id);
     if(n)r.ctx.teleport(pilot,n.x-6,n.y+.01,n.z,1.57)
   }
   if(!p?.started||pilot)return;
   pilot=p;p.nextSpawn=Date.now()+500;
 },40);
 field.handle=(p,m)=>{
   if(m.t==='field.place')placements++;
   if(m.t==='field.move'){
     for(const [id,e,x,y,z,a,target] of m.list){
       const n=field.creatures.get(id);
       if(!n)continue;
       const c=zone.authority(n.x,n.z);
       assert.equal(c?.owner,p);assert.equal(c.epoch,e);
       trace.push({id,e,x,y,z,a,target,at:Date.now()-start,slot:p.slot,n:m.seq});
       if(!steps.has(id))steps.set(id,{x:n.x,z:n.z,count:0,d:0});
       const v=steps.get(id);v.count++;v.d=Math.max(v.d,Math.hypot(v.x-x,v.z-z))
     }
   }
   const before=field.creatures.size,r=original(p,m);
   if(m.t==='field.place'&&field.creatures.size>before){
     accepted++;
     const n=field.creatures.get(m.id);
     origin={id:n.id,at:Date.now()};apart=Math.hypot(p.x-n.x,p.z-n.z);
     assert(apart>=(n.kind==='ram'?102:42))
   }
   return r;
 };
 try{
   await launch('walker',[...auth(1),wait(2600),snap('appeared'),wait(12700),snap('protected'),wait(4100),snap('moving'),wait(5100),snap('closing'),...exit]);
   const result={placements,accepted,steps:Object.fromEntries(steps)};
   console.log('PATROL',JSON.stringify(result));
   writeFileSync(join(work,'patrol.json'),JSON.stringify({result,trace}));
   assert.ok(placements>=1&&accepted>=1);
   assert.ok(meet&&apart>=42&&trace.every(row=>row.at>=meet-start-5));
   assert.ok([...steps.values()].some(v=>v.count>=8&&v.d>1.2));
 }finally{clearInterval(timer)}
}
