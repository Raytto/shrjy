// Deterministic WebRTC channel boundaries, real mesh selection and delivery.
// No actual sockets, third-party endpoints, credentials or saved payloads.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {setImmediate as dispatch} from 'node:timers/promises';
import {webcrypto,randomBytes} from 'node:crypto';
import {motionCodec} from '../hosting/online/motion.mjs';

const source=readFileSync(new URL('../hosting/mesh.js',import.meta.url),'utf8');
const pair=(a,b)=>Math.min(a,b)+'/'+Math.max(a,b);
function town(slots){
 let time=50000,queue=[];
 const ids=new Map(slots.map(i=>[i,'guest-'+i])),keys=new Map();
 const net=[],channels=[],data=[],events=[],frames=[],wait=new Set();
 const drop=new Set(),latency=new Map(),bytes=[],control={};
 const subtle=Object.fromEntries(['importKey','encrypt','decrypt'].map(name=>[name,(...args)=>{
   const job=webcrypto.subtle[name](...args);wait.add(job);
   const done=()=>wait.delete(job);job.then(done,done);return job
 }]));
 const create=runInNewContext(source+';createParkMesh',{
   Uint8Array,TextEncoder,TextDecoder,btoa,atob,window:{isSecureContext:true},document:{hidden:false},crypto:{subtle}
 });
 for(const id of slots){
   bytes[id]=0;
   net[id]=create({RTC:true,motion:motionCodec(),clock:()=>time,wireFactory({opened,closed,receive}){
     const local=channels[id]={seen:new Map(),receive};
     function stop(o){if(o.pipe){o.pipe=null;closed(o)}}
     return {signal(){},stop,tick(o){
       local.seen.set(o.slot,o);
       if(drop.has(pair(id,o.slot)))return stop(o);
       if(!o.pipe){o.pipe={readyState:'open',bufferedAmount:0};opened(o)}
     },send(o,raw){
       const key=pair(id,o.slot);
       if(!o.pipe||drop.has(key))return false;
       bytes[id]+=raw.length;
       const v=typeof raw==='string'?JSON.parse(raw):null;
       if(v&&v[0]>=2)frames.push({from:id,to:o.slot,type:v[0],probe:v[4]===1});
       if(control.omit?.(id,o.slot,v))return true;
       if(v?.[0]===1&&control.silent===id){v[2]=null;raw=JSON.stringify(v)}
       queue.push({from:id,to:o.slot,at:time+(latency.get(key)||20),raw});return true
     }}
   }});
   net[id].start(id,m=>{events.push({id,kind:m.t});return true},(from,v)=>data.push({from,to:id,v}))
 }
 function grant(watch=()=>false,city=true){
   for(const id of slots){
     const list=[];
     for(const [other,tag] of ids){
       if(id===other||!ids.has(id))continue;
       const k=pair(id,other);
       if(!keys.has(k))keys.set(k,randomBytes(32).toString('base64'));
       list.push([other,tag,keys.get(k),watch(id,other)?1:0,1])
     }
     net[id].handle({t:'zone.links',self:ids.get(id)||'away',list,...(city?{city:1}:{})})
   }
 }
 function inject(a,b,raw){const host=channels[b],p=host.seen.get(a);if(p)host.receive(p,raw)}
 async function advance(ms){
   const end=time+ms;
   while(time<end){
     for(const id of slots)net[id].tick(time);
     const pending=queue;queue=[];
     for(const m of pending){
       if(m.at>time)queue.push(m);
       else if(!drop.has(pair(m.from,m.to)))inject(m.from,m.to,m.raw)
     }
     // A decrypt callback can enqueue an encrypted reply in another VM
     // microtask. Drain the whole event turn before moving virtual time.
     do{if(wait.size)await Promise.allSettled([...wait]);await dispatch()}while(wait.size);
     time+=20
   }
 }
 return {net,channels,bytes,data,frames,events,control,grant,inject,advance,jump:ms=>{time+=ms},
   cut:(a,b)=>drop.add(pair(a,b)),restore:(a,b)=>drop.delete(pair(a,b)),
   lag:(a,b,ms)=>latency.set(pair(a,b),ms),
   leave(id){ids.delete(id);for(const j of slots)keys.delete(pair(id,j))},
   rejoin(id){ids.set(id,'returned-'+id)},close(){for(const i of slots)net[i].stop()}
 }
}
const primary=(a,b)=>a+b===1;
test('Six city links exchange bounded measurements without any implicit game replica or relay',async()=>{
 const ids=[0,1,2,3,30,31,59],l=town(ids);
 l.grant();await l.advance(5400);
 for(const i of ids){
   const mesh=l.net[i],r=mesh.report();
   assert.equal(r.links.length,6);assert.equal(r.paths.length,0);
   for(const p of r.links){
     assert.equal(p.watch,false);assert.equal(p.open,true);
     assert.ok(p.reachable&&p.mode==='direct'&&p.rtt>0);
     assert.equal(p.neighbors.length,5);assert.ok(p.neighbors.every(n=>n.rtt>0&&n.slot!==i));
     assert.equal(mesh.status(p.slot).mode,'server');
     assert.equal(mesh.send(p.slot,[1,2]),false)
   }
   assert.ok(l.bytes[i]/5.4<2000,'Excess metadata bytes/s: '+l.bytes[i]/5.4)
 }
 assert.equal(l.frames.length,0);assert.equal(l.events.length,0);
 const before=l.channels[0].seen.get(1);
 l.inject(1,0,JSON.stringify([2,1,[1,22]]));
 const bytes=motionCodec().packet({t:'zone.push',seq:1,fast:1,packed:1,d:[[1,1,'c1',1,2,3]]});
 l.inject(1,0,bytes);assert.equal(l.net[0].report().packedReceived,0);
 assert.equal(l.data.length,0);
 l.grant(primary);assert.equal(l.net[0].status(1).mode,'direct');
 assert.equal(l.net[0].send(1,[1,20]),true);await l.advance(100);
 assert.equal(l.data.length,1);assert.equal(l.data[0].v[1],20);
 assert.equal(l.net[0].send(1,[1,21]),true);l.grant();await l.advance(100);
 assert.equal(l.data.length,1);assert.equal(l.channels[0].seen.get(1),before);
 assert.equal(l.net[0].reach(1).mode,'direct');assert.equal(l.net[0].status(1).mode,'server');
 l.close();assert.equal(l.net[0].reach(1),null);assert.equal(l.net[0].report().links.length,0)
});
test('A metadata-only edge tests its relay without taking a circuit. Watch changes gate queued packets',async()=>{
 const l=town([0,1,2]);l.cut(0,1);l.grant();await l.advance(4800);
 const a=l.net[0],b=l.net[1],mid=l.net[2];
 assert.equal(a.reach(1).mode,'relay');assert.equal(a.reach(1).via,2);
 assert.ok(a.reach(1).rtt>=80);assert.equal(a.status(1).mode,'server');
 assert.equal(a.send(1,[1,9]),false);assert.equal(mid.report().circuits,0);
 assert.ok(l.frames.length&&l.frames.every(f=>f.probe));
 assert.equal(l.data.length,0);assert.equal(l.events.length,0);
 l.grant(primary);assert.equal(a.status(1).mode,'relay');assert.equal(b.status(0).mode,'relay');
 assert.equal(a.send(1,[1,10]),true);l.grant();l.grant(primary);await l.advance(220);
 assert.equal(l.data.length,0);assert.equal(mid.report().circuits,0);
 assert.equal(a.send(1,[1,11]),true);await l.advance(260);
 assert.equal(l.data.length,1);assert.equal(l.data[0].v[1],11);
 assert.equal(mid.report().circuits,1);assert.equal(mid.report().paths.length,0);
 l.leave(1);l.grant(primary);assert.equal(mid.report().circuits,0);assert.equal(a.reach(1),null);
 assert.equal(a.send(1,[1,12]),false);
 l.rejoin(1);l.grant(primary);assert.equal(a.status(1).mode,'server');
 await l.advance(4200);assert.equal(a.status(1).mode,'relay');
 assert.ok(a.send(1,[1,13]));await l.advance(200);assert.equal(l.data.length,2);l.close()
});
test('Two fast-looking but unresponsive intermediaries cannot starve a working third choice',async()=>{
 const l=town([0,1,2,3,4]);l.grant(primary);l.cut(0,1);
 l.lag(0,4,40);l.lag(1,4,60);
 l.control.omit=(a,b,v)=>v?.[0]===3&&(b===2||b===3);
 await l.advance(5600);
 const a=l.net[0];assert.equal(a.status(1).mode,'relay');assert.equal(a.status(1).via,4);
 assert.ok(a.send(1,[1,129]));await l.advance(400);assert.equal(l.data[0].v[1],129);
 const changes=a.report().paths[0].switches;await l.advance(12500);
 assert.equal(a.report().paths[0].switches,changes);l.close()
});
test('When a proven spare exists, switch on loss without waiting for a cold server probe',async()=>{
 const l=town([0,1,2,3]);l.grant(primary);l.cut(0,1);l.lag(0,3,40);l.lag(1,3,40);
 await l.advance(6200);const a=l.net[0];
 assert.equal(a.status(1).via,2);
 l.cut(0,2);await l.advance(140);assert.equal(a.status(1).via,3);
 assert.ok(a.send(1,[1,555]));await l.advance(220);assert.equal(l.data[0].v[1],555);
 l.cut(0,3);await l.advance(180);assert.equal(a.status(1).mode,'server');
 assert.equal(a.send(1,[1,556]),false);l.restore(0,1);await l.advance(2600);
 assert.equal(a.status(1).mode,'direct');l.close()
});
test('Stale adjacency is not usable even on a healthy relay hop. Stalled timers expire all routes',async()=>{
 const l=town([0,1,2]);l.cut(0,1);l.grant(primary);await l.advance(4800);
 const a=l.net[0];assert.equal(a.status(1).via,2);
 l.control.silent=2;await l.advance(3100);
 assert.ok(a.reach(2).reachable);assert.equal(a.reach(2).neighbors.length,0);
 assert.equal(a.status(1).mode,'server');assert.equal(a.send(1,[1,1]),false);
 l.control.silent=null;await l.advance(4200);assert.equal(a.status(1).via,2);
 l.jump(5000);assert.equal(a.reach(2).reachable,false);assert.equal(a.status(1).mode,'server');
 assert.equal(a.send(1,[1,4]),false);await l.advance(5200);assert.equal(a.status(1).via,2);
 l.close()
});
test('No helper in the room means no assist stream. Legacy helper-only links send no new envelopes',async()=>{
 const l=town([0,1]);l.cut(0,1);l.grant(primary);await l.advance(15000);
 assert.equal(l.net[0].status(1).mode,'server');assert.equal(l.events.length,0);l.close();
 const old=town([0,1,2]);old.cut(0,1);old.grant(()=>false,false);await old.advance(4500);
 assert.equal(old.net[0].reach(1).mode,'server');assert.equal(old.frames.length,0);
 old.grant(primary,false);await old.advance(4300);assert.equal(old.net[0].status(1).via,2);
 assert.ok(old.frames.length&&old.frames.every(f=>!f.probe));old.close()
});
