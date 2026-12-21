// Two independent hosted builds. The local room drives two deterministic
// craters through the normal owner and observes only committed geometry.
// Check on-disk client copies against the server receipt without exposing
// the worksite payload, phone, SQL identity or session cookies.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

export default async function({srv,auth,launch,until,snap,exit}){
 const {r}=srv,ctx=r.ctx,{zone:z,rubble:w}=ctx.modules;
 const handle=z.handle,site=w.handle,send=ctx.send;
 let ready=0,first=0,committed=0,disabled=0,second=0;
 const received=[],pulled=[],loaded=[],digests=[];
 const k='p-48.-5';
 w.handle=(p,m)=>{
   if(m.t==='rubble.pull')pulled.push([p.slot,m.g]);
   if(m.t==='rubble.heap')received.push([p.slot,m.g,m.data.length]);
   return site(p,m)
 };
 ctx.send=(p,m,...args)=>{
   if(m.t==='rubble.heap'&&m.data)loaded.push([p.slot,m.g,m.data.length]);
   return send(p,m,...args)
 };
 function hit(c,ids,now){
   const p=c.owner;
   p.firedAt=now;p.firedGun='pulse';
   site(p,{t:'rubble.break',e:c.epoch,k,x:-573,z:-59,d:ids});
 }
 const monitor=setInterval(()=>{
   const people=[...r.players.values()],t=Date.now();
   if(people.length!==2||!people.every(p=>p.started))return;
   if(!ready){
     ready=t;
     for(const p of people){
       p.nextSpawn=t+60000;
       ctx.teleport(p,-574+2*p.slot,.08,-53,0)
     }
   }
   const c=z.authority(-570,-54);
   if(!c?.owner||!c.backup)return;
   if(!first&&t-ready>4300){first=t;hit(c,[1,2],t)}
   // Simulate a device losing RTC after both replicas have had time to
   // persist the direct transfer. The second version must use a room pull.
   if(!disabled&&committed&&t-committed>2200){
     disabled=t;handle(people[0],{t:'zone.mesh',on:false})
   }
   if(!second&&disabled&&t-disabled>1600){second=t;hit(c,[3],t)}
   if(w.sharedStats().heaps===1&&digests.length<(second?2:1)){
     const a=ctx.loadWorld('rubble').rows.find(v=>v.k===k);
     if(a?.mesh&&a.g===digests.length+1){
       digests.push([a.g,a.mesh.length,createHash('sha256').update(JSON.stringify(a.mesh)).digest('hex')]);
       if(!committed)committed=t
     }
   }
 },75);
 const path='window.parkOnline.mesh.report()';
 function confirm(n){
   return ['(()=>{window.proof=null;const i=setInterval(async()=>{const a=window.parkOnline.archive,row=(await a.read("rubble"))?.list?.find(v=>v[0]==="'+k+'"&&v[3]==='+n+');if(row){clearInterval(i);window.proof={stamp:row[3],bytes:row[4].length,id:await a.digest(row[4])}}},150);return true})()',
     until('window.proof'), 'window.proof']
 }
 async function player(i){
   return launch('surface'+i,[...auth(i),until(path+'.paths.some(p=>p.mode==="direct")'),
      ...confirm(1),snap('park-cut'+i),until('!'+path+'.paths.some(p=>p.mode==="direct")'),
      ...confirm(2),snap('park-cut-more'+i),...exit],960,540)
 }
 try{
   const logs=await Promise.all([player(1),player(2)]);
   const copies=logs.map(s=>s.split(/\r?\n/).filter(v=>v.startsWith('{')&&v.includes('"stamp"')).map(v=>{
     const a=JSON.parse(v);return [a.stamp,a.bytes,a.id]
   }));
   console.log('HEAP',JSON.stringify({received,pulled,loaded,digests,copies}));
   assert.equal(digests.length,2);
   assert.deepEqual(copies,[digests,digests]);
   assert.equal(received.length,2);
   assert.equal(pulled.length,1);
   assert.equal(pulled[0][1],2);
   assert.deepEqual(loaded,[[pulled[0][0],2,digests[1][1]]]);
 }finally{clearInterval(monitor)}
}

