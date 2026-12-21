// SHRJY_FIXTURE=tests/activity-peer-check.mjs node tests/online-game.mjs custom kart
// Exercise the real two-driver fixture and retain its WebView and wallet checks.
import assert from 'node:assert/strict';
import run from './activity-client.mjs';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
export default async function racePeers(args){
 const {srv,work,launch}=args,ctx=srv.r.ctx,mod=ctx.modules.activity;
 const {send}=ctx,{handle}=mod,uploads=new Map(),results=new Set(),paths=[];
 mod.handle=(p,m)=>{
   if(m.t==='activity.drive'){
     if(!uploads.has(p.slot))uploads.set(p.slot,[]);
     uploads.get(p.slot).push({seq:m.seq,ms:m.ms,peer:m.peer,gates:m.gates?.length})
   }
   return handle(p,m)
 };
 ctx.send=(p,m,...tail)=>{
   if(m.t==='activity.field'&&m.verified)m.verified.forEach((ok,i)=>{if(ok)results.add(i)});
   return send(p,m,...tail)
 };
 const evidence={paths,drivers:[],confirmed:0};
 try{
   await run({...args,async launch(name,actions,...size){
     const point=actions.findIndex(s=>s.startsWith(':grab ')&&s.includes('kart-'));
     assert.ok(point>=0);
     const read='(()=>{const m=window.parkOnline.mesh.report();return {raceLinks:m.paths.map(p=>p.mode),sent:m.sent}})()';
     actions.splice(point,0,read);
     const log=await launch(name,actions,...size);
     const row=log.split(/\r?\n/).find(s=>s.startsWith('{"raceLinks"'));
     assert.ok(row);paths.push(JSON.parse(row));return log
   }});
   assert.equal(uploads.size,2);assert.equal(paths.length,2);
   for(const p of paths)assert.ok(p.sent>0&&p.raceLinks.some(v=>v==='direct'||v==='relay'));
   for(const rows of uploads.values()){
     const sparse=[];
     for(let i=1;i<rows.length;i++){
       const a=rows[i-1],b=rows[i],gap=b.ms-a.ms;
       if(a.peer&&b.peer&&gap>=4500)sparse.push({gap,interval:Math.round(gap/(b.seq-a.seq))})
     }
     evidence.drivers.push({uploads:rows.length,sparse});
     assert.ok(sparse.length>=2&&sparse.every(row=>row.interval>=55&&row.interval<125),JSON.stringify(rows))
   }
   assert.equal(results.size,2)
 }finally{
   ctx.send=send;mod.handle=handle;evidence.confirmed=results.size;
   console.log('RACE PEERS',JSON.stringify(evidence));
   writeFileSync(join(work,'race-peer.json'),JSON.stringify(evidence))
 }
}
