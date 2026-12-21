// Deterministic simulated datagram loss and congestion around the real
// routing / crypto code. online-paths.mjs separately uses 4 real WebViews.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto,randomBytes} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {setImmediate as task} from 'node:timers/promises';
import {motionCodec} from '../hosting/online/motion.mjs';
import {exchange} from '../hosting/online/exchange.mjs';
const source=readFileSync(new URL('../hosting/mesh.js',import.meta.url),'utf8');
function lab(count=4,crowd=false){
 let t=100000,tmp=[];
 const routes=[],net=[],wire=[],received=[],frames=[],loops=[],grant=new Map();
 const pair=(a,b)=>Math.min(a,b)+'/'+Math.max(a,b);
 const blocked=new Set(),muted=new Set(),delays=new Map();
 const jobs=new Set();
 const subtle=Object.fromEntries(['importKey','encrypt','decrypt'].map(k=>[k,(...a)=>{
   const job=webcrypto.subtle[k](...a);jobs.add(job);
   const done=()=>jobs.delete(job);job.then(done,done);return job
 }]));
 const env={Uint8Array,window:{isSecureContext:true},crypto:{subtle},document:{hidden:false},TextEncoder,TextDecoder,btoa,atob};
 const make=runInNewContext(source+';createParkMesh',env);
 const events=[];
 const players=new Map(),book=crowd&&exchange({clock:()=>t,players,send:(p,m)=>net[p.slot].handle(m)});
 for(let i=0;i<count;i++){
   const current={routes:[],seen:new Map()};
   wire.push(current);
   net.push(make({motion:motionCodec(),RTC:true,clock:()=>t,wireFactory({self,receive,opened,closed}){
     current.receive=receive;current.closed=closed;
     const stop=o=>{if(!o.pipe)return;closed(o);o.pipe=null};
     return {stop,signal(){},tick(o){
       current.seen.set(o.slot,o);
       if(blocked.has(pair(i,o.slot))){stop(o);return}
       if(!o.pipe){o.pipe={readyState:'open',bufferedAmount:0};opened(o)}
     },send(o,data){
       if(!o?.pipe)return false;
       const k=pair(i,o.slot);
       if(blocked.has(k))return false;
       if(muted.has(k))return true;
       const v=typeof data==='string'?JSON.parse(data):[];
       if(v[0]===3||v[0]===4)frames.push({from:self,to:o.slot,data,v});
       const delay=delays.get(k)||18;
       tmp.push({from:i,to:o.slot,due:t+delay,data});return true
     }}
   }}));
   if(crowd){
     const p={slot:i,x:120,z:120,mesh:true,zones:true,wire:true,started:t,ws:{},zReady:new Set([0])};
     players.set(i,p);book.fresh(p)
   }
   net[i].start(i,m=>{
     events.push({i,type:m.t,t});
     if(crowd)book.handle(players.get(i),m);
     return true
   },(from,payload)=>received.push({from,to:i,payload,t}));
 }
 const links=(defer=-1)=>{
   for(let i=0;i<count;i++){
     const list=[];
     for(let j=0;j<count;j++)if(i!==j){
       const k=pair(i,j);if(!grant.has(k))grant.set(k,randomBytes(32).toString('base64'));
       list.push([j,'incarnation'+j,grant.get(k),i<=1&&j<=1?1:0,1])
     }
     if(i===0&&defer>=0)list.sort((a,b)=>Number(a[0]===defer)-Number(b[0]===defer));
     net[i].handle({t:'zone.links',self:'incarnation'+i,list})
   }
 };
 if(!crowd)links();
 async function advance(ms){
   for(const end=t+ms;t<end;t+=20){
     if(crowd)book.tick(t);
     for(const m of net)m.tick(t);
     const waiting=tmp;tmp=[];
     for(const message of waiting){
       const {from,to,due,data}=message,k=pair(from,to),q=wire[to],o=q.seen.get(from);
       if(due>t){tmp.push(message);continue}
       if(o?.pipe&&!blocked.has(k))q.receive(o,data)
     }
     while(jobs.size)await Promise.allSettled([...jobs]);
     await task();
     const s=net[0].status(1),path=s.mode==='relay'?'via'+s.via:s.mode;
     if(routes.at(-1)?.path!==path)routes.push({t,path});
     if(routes.length>100)loops.push(t)
   }
 }
 return {advance,links,net,wire,received,events,routes,frames,loops,block:(a,b)=>blocked.add(pair(a,b)),
   unmute:(a,b)=>muted.delete(pair(a,b)),mute:(a,b)=>muted.add(pair(a,b)),
   restore:(a,b)=>blocked.delete(pair(a,b)),delay:(a,b,n)=>delays.set(pair(a,b),n),
   now:()=>t}
}
test('confirmed direct → temporary server → one encrypted hop → server handback → next hop → direct',async()=>{
 const l=lab(),{advance,net}=l;
 l.delay(0,3,78);l.delay(3,1,78);await advance(3400);
 assert.equal(net[0].status(1).mode,'direct');
 l.block(0,1);await advance(200);assert.equal(net[0].status(1).mode,'server');
 await advance(4000);assert.equal(net[0].status(1).via,2);
 const sample=[1,71415288,11.3,.02,-33.2,1.5,0,0,0,0];
 assert.ok(net[0].send(1,sample));await advance(630);
 assert.equal(l.received.length,1);assert.deepEqual([...l.received[0].payload],sample);
 const cipher=l.frames.find(f=>f.from===2&&f.to===1&&f.data.length>85);
 assert.ok(cipher&&!cipher.data.includes('71415288'));
 const feed=str=>l.wire[1].receive(l.wire[1].seen.get(2),str);
 feed(cipher.data);feed(cipher.data);
 const forged=cipher.v.slice();forged[2]+=100;feed(JSON.stringify(forged));
 // A forwarded packet is terminal. A different destination cannot turn
 // this into a second relay hop, even if it can itself reach the sender.
 const wrong=cipher.v.slice();wrong[1]=3;feed(JSON.stringify(wrong));
 await advance(630);assert.equal(l.received.length,1);
 l.block(0,2);await advance(220);assert.equal(net[0].status(1).mode,'server');
 await advance(4600);assert.equal(net[0].status(1).via,3);
 const changes=l.routes.length;await advance(10500);
 assert.equal(l.routes.length,changes,JSON.stringify(l.routes));
 assert.ok(l.events.filter(e=>e.i===0&&e.type==='zone.assist').length>=2);
 l.restore(0,1);await advance(2300);assert.equal(net[0].status(1).mode,'direct');
 assert.deepEqual(l.routes.map(r=>r.path),['server','direct','server','via2','server','via3','direct'],JSON.stringify(l.routes));
 for(const c of net)c.stop()
});
test('a saturated intermediary cannot keep sending or cause a forwarding loop',async()=>{
 const l=lab(3);l.block(0,1);
 await l.advance(5500);
 assert.equal(l.net[0].status(1).via,2);
 const data=[0,110,...Array(1650).fill(3371)];
 for(let i=0;i<20;i++)l.net[0].send(1,data);
 await l.advance(700);
 assert.ok(l.net[2].report().forwarded<76000);
 assert.equal(l.net[0].status(1).mode,'server');
 l.block(0,2);l.block(1,2);await l.advance(6600);
 assert.equal(l.net[0].send(1,[1,2]),false);
 assert.equal(l.net[0].status(1).mode,'server');
 assert.equal(l.loops.length,0);
 l.restore(0,1);await l.advance(2300);
 assert.equal(l.net[0].status(1).mode,'direct');
 l.mute(0,1);await l.advance(1770);assert.equal(l.net[0].status(1).mode,'server');
 l.unmute(0,1);await l.advance(2300);assert.equal(l.net[0].status(1).mode,'direct');
 for(const c of l.net)c.stop()
});
test('30 nearby clients share at most 90 links and retain one-hop failover for slot 29',async()=>{
 const l=lab(30,true),{net,advance}=l;
 await advance(3100);
 let links=0;
 for(let i=0;i<net.length;i++){
   const paths=net[i].report().paths;
   assert.equal(paths.length,6);
   for(const path of paths){
     assert.equal(path.mode,'direct');
     assert.equal(net[path.slot].status(i).mode,'direct');
     if(i<path.slot)links++
   }
 }
 assert.equal(links,90);
 assert.equal(net[0].send(14,[1,1]),false);
 assert.equal(net[0].status(14).mode,'server');
 l.block(0,29);await advance(200);
 assert.equal(net[0].status(29).mode,'server');
 await advance(3600);
 assert.equal(net[0].status(29).mode,'relay');
 // Too large once authenticated and base64 encoded. Do not mark it sent.
 assert.equal(net[0].send(29,[3,'a'.repeat(15600)]),false);
 const data=[0,3,[[0,5,'c-test',30,1,2,3,4]]];
 assert.equal(net[0].send(29,data),true);
 await advance(300);
 assert.equal(l.received.length,1);
 assert.equal(l.received[0].to,29);
 assert.equal(l.received[0].from,0);
 assert.equal(JSON.stringify(l.received[0].payload),JSON.stringify(data));
 for(const p of net[0].report().paths)l.block(0,p.slot);
 await advance(7500);
 assert.equal(net[0].send(29,data),false);
 for(const [i,m] of net.entries()){
   assert.ok(m.report().paths.length<=6&&m.report().circuits<=2);
   assert.ok(l.wire[i].seen.size<=6);
   m.stop()
 }
});
test('local assistance never exceeds either endpoint budget or recruits an unrelated district',()=>{
 let t=10000;
 const players=new Map(),mail=new Map();
 const book=exchange({clock:()=>t,players,send:(p,m)=>mail.set(p.slot,m)});
 for(let slot=0;slot<30;slot++){
   const p={slot,mesh:true,zones:true,x:slot,z:0,started:t,ws:{},zReady:new Set([slot<2?1:slot<9?2:3])};
   players.set(slot,p);book.fresh(p)
 }
 const p=players.get(0),q=players.get(1);
 p.zReady.add(2);book.tick(t);
 book.handle(p,{t:'zone.assist',to:q.slot,tag:q.meshTag});book.tick(t+=600);
 assert.ok(q.meshLinks.size>1);
 assert.ok([...q.meshLinks.keys()].every(i=>i<9));
 for(let step=0;step<120;step++){
   for(const peer of players.values()){
     const k=Math.floor((peer.slot+step)/8)%4;
     peer.zReady=new Set(peer.slot%3?[k]:[k,(k+1)%4]);
     peer.x=k*256+((peer.slot*11+step*3)%95);
     peer.hidden=(step+peer.slot)%17===0;
   }
   book.tick(t+=600);
   for(const peer of players.values()){
     assert.ok(peer.meshLinks.size<=6);
     if(peer.hidden)assert.equal(peer.meshLinks.size,0);
     for(const [slot,other] of peer.meshLinks){
       assert.equal(other.meshLinks.get(peer.slot),peer);
       const row=mail.get(peer.slot).list.find(v=>v[0]===slot);
       assert.equal(row[2],mail.get(slot).list.find(v=>v[0]===peer.slot)[2]);
       if(row[3])book.handle(peer,{t:'zone.assist',to:slot,tag:other.meshTag})
     }
   }
 }
});
test('legacy oversized grants pause extra probes without resetting the encrypted sequence',async()=>{
 const l=lab(8);
 l.block(0,1);await l.advance(5000);
 assert.equal(l.net[0].status(1).mode,'relay');
 assert.equal(l.wire[0].seen.size,6);
 const first=l.wire[0].seen.get(1),serial=first.token;
 assert.ok(serial>0);
 l.links(1);await l.advance(400);
 assert.equal(l.net[0].status(1).mode,'server');
 assert.equal(l.net[0].send(1,[1,2]),false);
 assert.equal([...l.wire[0].seen.values()].filter(o=>o.probe).length,6);
 l.links();await l.advance(4200);
 assert.equal(l.net[0].status(1).mode,'relay');
 assert.equal(l.wire[0].seen.get(1),first);
 assert.ok(first.token>serial);
 for(const c of l.net)c.stop()
});
test('deltas are independently recoverable after packet loss and cannot mutate static fields',()=>{
 const m=motionCodec();
 const car=['c01',-375.77,.2,70,1.346,7,0xabcdef,55,15,22.4,7,.03,.08,2,3,4,5,1,141,25,.57,17,.2];
 const npc=['n02',1,2,3,4,1,2,3,4,5,6,7,8,5,0x4568,1,2,3,4,5,6,7,-10,63,114,322];
 for(const source of [car,npc]){
   const rest=source.slice();rest[9]=rest[10]=rest[11]=0;rest[1]+=22;
   assert.ok(m.compatible(source,rest));
   const frame=[-1,88,rest],v=m.pack(frame);
   assert.deepEqual(m.read(v,source),frame);
   assert.ok(JSON.stringify(frame).length>JSON.stringify(v).length);
   assert.equal(m.read(v.slice(0,-1),source),null);
   assert.equal(m.read(v.concat(1),source),null);
   assert.equal(m.read([-1,88,rest[0],1<<5,1],source),null);
   assert.equal(m.read(v,['n3',1,2,3,4]),null);
   rest[5]++;assert.equal(m.compatible(source,rest),false)
 }
});
test('a key belongs only to its two endpoints and rotates after losing interest',()=>{
 let t=10000;const players=new Map(),mail=new Map();
 const book=exchange({clock:()=>t,players,send:(p,m)=>mail.set(p.slot,m)});
 for(let slot=0;slot<3;slot++){
   const p={slot,mesh:true,zones:true,started:t,ws:{},zReady:new Set([31])};
   players.set(slot,p);book.fresh(p)
 }
 book.tick(t);
 const get=(a,b)=>mail.get(a).list.find(row=>row[0]===b)[2];
 const first=get(0,1);assert.equal(first,get(1,0));assert.notEqual(first,get(1,2));
 players.get(1).zReady.clear();book.tick(t+=700);
 assert.equal(mail.get(1).list.length,0);
 players.get(1).zReady.add(31);book.tick(t+=700);
 assert.notEqual(first,get(0,1));
 const tag=players.get(0).meshTag;
 book.fresh(players.get(0));book.tick(t+=700);
 book.handle(players.get(1),{t:'zone.signal',tag,to:0,id:'aaaaaaaaaaaa',kind:'restart'});
 assert.equal(mail.get(0).t,'zone.links');
 assert.equal(mail.get(0).list.length,2)
});

test('negotiated motion packets are lossless, independently decodable and smaller than packed JSON',()=>{
 const codec=motionCodec(),d=[];
 for(let i=0;i<35;i++){
   const row=i%2?['c8-south.'+i,-170.1+i,.06,192.12,2.452,5,0x489aea,55,76,i,5,0,0,2,-1,9,0,1,1028,52.123,-.324,12.75,0]:
    ['n8north_'+i,-3200-i,0,-27400,-2.735,1,2.52,3.457,-7,1,0,2,1,4156059376,0xfefefe,2,978,1,14,1,99,0,25,33,26,33];
   d.push(codec.pack([i>28?18054:-20482,i>28?1:65536,row]))
 }
 for(const msg of [{t:'zone.push',seq:8193,fast:2**30-2,packed:1,d},
    {t:'zone.rows',seq:8193,head:91002343421,source:29,gone:[],initial:false,d}]){
   const raw=codec.packet(msg);
   assert.ok(raw.length<JSON.stringify(msg).length*.7);
   assert.deepEqual(codec.readPacket(Buffer.from(raw)),msg);
   assert.deepEqual(codec.readPacket(raw.buffer),msg);
   // One trailing byte or any truncation is a different, invalid packet.
   assert.equal(codec.readPacket(Uint8Array.of(...raw,0)),null);
   for(let i=0;i<raw.length;i++)assert.equal(codec.readPacket(raw.subarray(0,i)),null)
 }
 const small={t:'zone.push',seq:1,packed:1,fast:0,d:[[-1,1,'c0',2,-.001],[0,14,'n1',0]]};
 const raw=codec.packet(small);
 assert.deepEqual(codec.readPacket(raw),small);
 const last={t:'zone.rows',seq:1,head:1,source:29,d:small.d};
 const high={...last,source:59,initial:false,gone:[]};
 assert.deepEqual(codec.readPacket(codec.packet(high)),high);
 const paired={...small,fast:5,fastHi:(1<<29)|5};
 assert.deepEqual(codec.readPacket(codec.packet(paired)),paired);
 const invalid=codec.packet(last);invalid[3]=60;
 assert.equal(codec.readPacket(invalid),null);
 assert.equal(codec.packet({...last,source:60}),null);
 assert.equal(codec.packet({...small,fast:2**31}),null);
 for(const [k,n] of [[0,1],[1,0],[1,100],[2,0],[4,5],[4,99],[7,0],[9,3]]){
   const broken=raw.slice();broken[k]=n;assert.equal(codec.readPacket(broken),null)
 }
 for(const a of [[],{},'{}',new Uint8Array(16400),Uint8Array.of(145,1,128,128,128,128,128,128,128),null])
   assert.equal(codec.readPacket(a),null);
 for(const row of [[1,1,'c0',2,Math.PI],[1,1,'c0',2,Infinity],[1,1,'n/abc',0],[1,2,['c0',0]]])
   assert.equal(codec.packet({...small,d:[row]}),null);
 for(const arg of [{packed:0},{t:'balance'},{seq:-1},{d:[]},{d:Array(46).fill(small.d[0])}])
   assert.equal(codec.packet({...small,...arg}),null);
});

test('negotiated dense downlink is self-contained, lossless and rejects malformed references',()=>{
 const codec=motionCodec();
 const d=Array.from({length:35},(_,i)=>codec.pack([-512,777,
   ['cstreet-123456.'+i,-168.12+i,.1,192.32,3.141,2,0xffeed1,85,76,13,4,.29,6,14,7,11,.25,5,1028,3.4,-.329,7,0]]));
 const msg={t:'zone.rows',seq:48,source:29,head:123456,initial:false,gone:[],d};
 const legacy=codec.packet(msg),dense=codec.packet(msg,2);
 assert.equal(legacy[0],146);assert.equal(dense[0],147);
 assert.ok(dense.length<legacy.length*.55);
 assert.deepEqual(motionCodec().readPacket(dense),msg);
 assert.deepEqual(codec.readPacket(legacy),msg);
 const next={...msg,seq:50,d:[...d].reverse()};
 assert.deepEqual(motionCodec().readPacket(codec.packet(next,2)),next);
 const up={t:'zone.push',seq:51,packed:1,fast:1<<29,d};
 assert.deepEqual(codec.packet(up,2),codec.packet(up));
 for(let end=0;end<dense.length;end++)assert.equal(codec.readPacket(dense.subarray(0,end)),null);
 const tiny=codec.packet({...msg,seq:1,head:1,d:[[0,1,'c0',2,1],[0,1,'c1',2,1]]},2);
 for(const [offset,value] of [[5,132],[8,1],[14,3],[16,2]]){
   const bad=tiny.slice();bad[offset]=value;
   assert.equal(codec.readPacket(bad),null)
 }
 const full=[-48888,22,'n'+'a'.repeat(39),2**27-2,...Array(26).fill(2.01)];
 const edited=full.slice();edited[29]=-13.201;
 const wide={...msg,d:[full,edited]};
 assert.deepEqual(codec.readPacket(codec.packet(wide,2)),wide);
 const exact=edited.slice();exact[29]=Math.PI;
 assert.equal(codec.packet({...msg,d:[full,exact]},2),null)
});

test('v2 player and vehicle snapshots preserve IDs, seats, poses and every hundredth without earlier frames',()=>{
 const codec=motionCodec();
 const people={t:'frame',n:65537,at:1800000000001,list:Array.from({length:60},(_,slot)=>[
   slot,(slot-16999)/100,.08,-30500,3.14,slot%2?100:0,slot%3===0?[slot%2?'12':12,slot%4,7]:0,
   slot%5===2?'mahjong':0,slot*13,slot%2?8192:34,slot*1048577])};
 const cars={t:'motor.frame',list:Array.from({length:72},(_,i)=>[
   i%2?'cstreet.'+i:i+1,22520,-42.05,-30499.15,-3.14,-12.23,23.48,99.99,2000+i,97013+i])};
 for(const m of [people,cars]){
   assert.equal(codec.packet(m),null);
   const bytes=codec.packet(m,2);
   assert.ok(bytes.length<Buffer.byteLength(JSON.stringify(m))*.65);
   assert.deepEqual(motionCodec().readPacket(bytes),m);
   assert.deepEqual(codec.readPacket(bytes.buffer),m);
   for(let i=0;i<bytes.length;i+=7)assert.equal(codec.readPacket(bytes.subarray(0,i)),null);
   assert.equal(codec.readPacket(bytes.subarray(0,-1)),null);
   assert.equal(codec.readPacket(Uint8Array.of(...bytes,1)),null);
   const longer=bytes.slice();longer[1]++;
   assert.equal(codec.readPacket(longer),null);
   const exact=structuredClone(m);exact.list[0][1]=Math.PI;
   assert.equal(codec.packet(exact,2),null)
 }
 const other=structuredClone(people);other.list[0][7]='排队';
 assert.equal(codec.packet(other,2),null);
 const bad=structuredClone(people);bad.list[1][0]=60;
 assert.equal(codec.packet(bad,2),null)
});

test('live direct and encrypted one-hop samples restore exactly once and never become room commands',async()=>{
 const l=lab(3),{advance,net,received}=l;
 const d=Array.from({length:30},(_,id)=>[-512,3,'csoft.'+id,30,-210.11,.26,220.14,-3.142]);
 for(let n=1;n<=3;n++){
   if(n===2)l.block(0,1);
   if(n===3)l.restore(0,1);
   await advance(n===2?4300:2600);
   assert.equal(net[0].status(1).mode,n===2?'relay':'direct');
   const data=[0,n,d];
   assert.ok(net[0].send(1,data));
   await advance(320);
   assert.equal(net[1].report().packedReceived,n);
   assert.equal(net[0].report().packedSent,n);
   assert.equal(received.length,n);
   assert.equal(JSON.stringify(received.at(-1).payload),JSON.stringify(data));
   assert.equal(net[2].report().packedReceived,0)
 }
 const bad=motionCodec().packet({t:'zone.rows',seq:8,head:8,source:3,d});
 l.wire[1].receive(l.wire[1].seen.get(0),bad);
 assert.equal(received.length,3);
 assert.ok(net[2].report().forwarded>100);
 for(const c of net)c.stop()
});
