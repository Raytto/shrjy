// Deterministic transport faults around the same verifier used by WebView2.
// The sender can propose bytes only for a site approved on the room socket.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';
import {setImmediate as next} from 'node:timers/promises';
const source=readFileSync(new URL('../src/online/rubble-transfer.js',import.meta.url),'utf8');
const digest=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
function lab(size=27884,mode='direct'){
 const ver='chengdu-south-3',k='a2501',s=7,v=8,g=6,body='BCa7'.repeat(Math.ceil(size/4)).slice(0,size);
 const m={k,s,g,v,via:1,bytes:size,hash:digest([ver,k,s,v,g,body]),ver};
 const lease={slot:0,backup:1,members:[0,1]};
 const frames=[],nodes=[];
 for(let slot=0;slot<2;slot++){
   const j={k,s,v,g,queue:[],shared:true,backlog:slot===1,cached:slot?null:body};
   const mesh={active:true,status:()=>({mode,rtt:28,loss:0}),send:(to,d)=>{
     frames.push({slot,to,d:[...d]});return true
   }};
   const ctx={clock:1,network:true,jobs:new Map([[k,j]]),Shared:{lease:()=>lease},
     Online:{connected:true,me:{slot}},window:{parkOnline:{archive:{digest},mesh}},
     min:Math.min,max:Math.max,ceil:Math.ceil};
   const api=runInNewContext(source+';SiteTransfer',ctx);
   nodes.push({api,j,ctx})
 }
 const [a,b]=nodes;
 const poll=()=>{for(let i=0;i<20;i++){a.ctx.clock+=.05;a.api.tick()}};
 const get=()=>{
   b.api.authorize(b.j,m);
   if(!b.api.request(b.j,lease))return [];
   const f=frames.shift();a.api.handle(f.slot,f.d);poll();return frames.splice(0)
 };
 return {a,b,m,body,lease,frames,get,poll}
}
test('five out-of-order parts, duplicates, delayed and corrupted peers cannot install unapproved surfaces',async()=>{
 const live=lab(),parts=live.get();
 assert.equal(parts.length,5);
 for(const f of parts.reverse()){
   live.b.api.handle(8,f.d);assert.equal(live.b.j.localMesh,undefined);
   live.b.api.handle(0,f.d);live.b.api.handle(0,f.d)
 }
 await next();
 assert.equal(live.b.j.localMesh,live.body);
 assert.equal(live.b.api.stats().received,live.body.length);
 assert.equal(live.a.api.stats().sent,live.body.length);
 for(const kind of ['missing','corrupt','stale','late']){
   const {a,b,m,get,body}=lab();
   const blocks=get();assert.ok(blocks.length>1);
   if(kind==='missing')blocks.splice(1,1);
   if(kind==='corrupt')blocks[0].d[7]='x'+blocks[0].d[7].slice(1);
   for(const f of blocks)b.api.handle(0,f.d);
   if(kind==='stale')b.j.g++;
   if(kind==='late')b.api.fallback(b.j);
   await next();
   assert.equal(b.j.localMesh,undefined);
   assert.equal(b.api.stats().received,0);
   assert.equal(b.api.stats().corrupt,Number(kind==='corrupt'));
   assert.equal(a.j.cached,body)
 }
});
test('no direct recipient, overloaded path, retired site and a verified local copy all avoid redundant transfers',async()=>{
 for(const args of [[74000], [30000,'relay'],[110,'server']]){
   const w=lab(...args);assert.equal(w.get().length,0)
 }
 const {a,b,m,body,frames,lease,poll}=lab(12000,'relay');
 b.j.provisional=body;
 assert.ok(b.api.authorize(b.j,m));
 await next();assert.equal(b.j.localMesh,body);assert.equal(b.api.stats().local,body.length);
 assert.equal(b.api.request(b.j,lease),false);
 const ask=[3,0,m.k,m.s,m.g,m.v];
 a.api.handle(6,ask);poll();assert.equal(frames.length,0);
 a.api.handle(1,ask);
 lease.members.pop();poll();assert.equal(frames.length,0);
 lease.members.push(1);a.api.handle(1,ask);a.ctx.jobs.clear();poll();assert.equal(frames.length,0)
});

