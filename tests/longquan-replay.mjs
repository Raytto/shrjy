// node tests/longquan-replay.mjs <path to drives.json from longquan-record.mjs>
// Reuse the actual client crossing/ack code against a local HTTP/WAL/WS
// server. The clock follows the recorded driving samples, not wall time.
// No packet, station, timing proof or prize is synthesized by this test.
import assert from 'node:assert/strict';
import {randomInt} from 'node:crypto';
import {mkdtempSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {once,on} from 'node:events';
import {WebSocket} from '../hosting/online/node_modules/ws/wrapper.mjs';
import {createSite} from '../hosting/online/server.mjs';
import motor from '../hosting/online/motor.mjs';
import field from '../hosting/online/field.mjs';
import activity from '../hosting/online/activity.mjs';
import rubble from '../hosting/online/rubble.mjs';
import transit from '../hosting/online/transit.mjs';
import tracks from '../hosting/online/race-tracks.mjs';
import {racePace} from '../hosting/online/activity-pace.mjs';

const {summary,curves}=JSON.parse(readFileSync(process.argv[2],'utf8'));
const source=readFileSync(new URL('../src/online/activity-nodes.js',import.meta.url),'utf8');
// The client compares nearby traffic visibility against world time in seconds.
// Keep the replay clock on the same timeline as the recorded car positions.
const load=new Function('Online','RaceWard','racePace','send',
  'const {round,max,min,floor,hypot,abs}=Math,gate="",window={},raceChime=()=>{};let sim=0;\n'
  +source+'\nreturn {...HeatNodes,setClock(ms){sim=ms/1000}};');
const root=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'longquan-wal-'));
const code=String(randomInt(100000,1000000));
const sms={async send(){},async verify(_,digit){return digit===code}};
const origin='https://street.invalid',phone='13900000001';
const signal=AbortSignal.timeout(60000),results=[],receipts=[];
let site,base,ws,stream,now=1800000000000,ack=0,id=0,shift=0,moveN=0,node,r,last,warp,messages=0;
const pos=a=>[a.x,a.y,a.z];
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const send=(t,params={})=>ws.send(JSON.stringify({t,...params}));
async function init(){
 site=createSite({root,sms,origin,factories:{field,motor,activity,rubble,transit},options:{clock:()=>now,requireZones:true}});
 site.http.listen(0,'127.0.0.1');await once(site.http,'listening',{signal});
 base='http://127.0.0.1:'+site.http.address().port+'/online/'
}
async function auth(path,data){
 const reply=await fetch(base+path,{method:'POST',signal,headers:{origin,'content-type':'application/json'},
   body:JSON.stringify({...data,remember:false})});
 assert.equal(reply.status,200,'local '+path);
 return reply.json()
}
async function barrier(){
 const ping=++ack;
 send('presence',{input:true,playing:true,ping});
 const batch={};
 for(;;){
   const {value,done}=await stream.next();
   assert.ok(!done,'unexpected close');
   const m=JSON.parse(value[0].toString());messages++;
   assert.ok(!m.t.endsWith('.error'),'protocol '+m.t);
   if(m.t==='warp'){
     assert.ok(!m.correct,'motion correction');shift=m.shift;warp=pos(m)
   }
   if(m.t==='receipt'&&m.item.kind==='race')receipts.push(m.item);
   if(m.t==='activity.field'&&r?.netId===m.room){
     assert.equal(m.city,1);
     if(last)assert.ok(m.rows[0][8]>=last.rows[0][8],'gate rollback');
     node.sync(r,m);node.keep(r,r.me,m,0,now);last=m
   }
   batch[m.t]=m;
   if(m.t==='pong'&&m.ping===ping)return batch
 }
}
async function login(){
 await auth('send',{phone});
 let next=await auth('verify',{phone,code});
 if(next.proof)next=await auth('register',{proof:next.proof,name:'试车员',avatar:1});
 assert.ok(next.ticket);
 ws=new WebSocket(base.replace('http:','ws:')+'ws',{origin});
 await once(ws,'open',{signal});
 stream=on(ws,'message',{signal});
 send('join',{ticket:next.ticket,ver:1,zones:1,city:1});
 const {welcome}=await barrier();
 assert.equal(welcome.city,1);
 shift=welcome.shift;moveN=welcome.moveN;
 id=welcome.me.id;
 return welcome
}
async function shutdown(){
 if(stream){await stream.return();stream=null}
 if(ws?.readyState===1){const closed=once(ws,'close',{signal});ws.close();await closed}
 site.close();assert.equal(site.r.players.size,0);site=null
}
async function run(track,index){
 now+=1200;
 const q=tracks[track],trace=curves[track],actor=site.r.players.get(id);
 actor.nextSpawn=now+650000;
 const start=pos(actor),wallet=actor.cash;
 send('activity.create',{kind:'race',track,solo:true,style:2,rental:100,laps:1,current:false,garage:false});
 const batch=await barrier(),m=batch['activity.race'];
 assert.ok(m&&m.solo&&m.city===1&&m.members.length===5,'missing city race '+Object.keys(batch));
 assert.equal(m.track,track);assert.equal(m.members[0].id,id);
 assert.equal(m.stations,q.stations.length);
 assert.equal(m.fee,120);assert.equal(actor.cash,wallet-m.fee);
 assert.ok(distance(warp,q.grid[0])<.1&&distance(warp,start)>1000);
 const base=now-m.elapsed;
 const riders=m.members.map((u,i)=>({id:u.id,me:u.id===id,ai:u.ai,car:{},bib:i+1,rank:i+1,marker:0,progress:0,
   next:0,gain:0,speed:0,finish:null}));
 r={riders,course:q,laps:m.laps,limit:m.limit,stations:m.stations,netId:m.room,netStart:base,seq:0,
   revision:0,me:riders[0],car:riders[0].car,started:true,online:true};
 let reports=0,accepted=0,posted=false,acks=0;
 const unique=new Set();
 const online={cityLink:true,peers:new Map(),position(){
   const {x,y,z,a}=r.car;
   send('pos',{x,y,z,a,n:++moveN,shift})
 }};
 node=load(online,{line:track=>track.line},racePace,(op,msg)=>{
   assert.equal(op,'drive');assert.equal(msg.revision,0);
   for(const [gate] of msg.gates)unique.add(gate);
   reports++;posted=true;send('activity.drive',msg);return true
 });
 node.configure(r,m);assert.ok(r.node);
 last=null;
 for(const [ms,x,y,z,a,sp,pitch,roll,brake] of trace){
   now=base+ms;
   node.setClock(ms);
   Object.assign(r.car,{x,y,z,a,sp,pitch,roll,brake});
   node.step(r,now);
   if(posted){
     posted=false;
     await barrier();
     site.r.tick();
     await barrier();
     if(last){
       accepted=last.rows[0][8];acks=Math.max(acks,last.ack[0]);
       assert.ok(r.me.marker-accepted<6,'missing acknowledgements '+[track,ms,r.me.marker,accepted,acks])
     }
   }
 }
 const row=last?.rows[0],item=receipts[index];
 assert.ok(last?.over&&last.verified[0],'finish unverified '+[track,reports,r.me.marker,accepted,last?.over,acks]);
 assert.equal(unique.size,q.stations.length);
 assert.equal(accepted,q.stations.length);
 assert.equal(acks,r.seq);
 assert.equal(row[11],trace.at(-1)[0]);
 assert.equal(row[12],m.prizes[row[10]-1]||0);
 assert.ok(item&&item.elapsed===row[11]&&item.amount===row[12]&&item.fee===m.fee);
 assert.equal(actor.cash,wallet-m.fee+item.amount);
 assert.ok(Math.abs(item.elapsed-summary[index].seconds*1000)<=6);
 const result={track,samples:trace.length,reports,ack:acks,stations:accepted,ms:row[11],place:row[10],wallet,fee:m.fee,award:row[12],balance:actor.cash};
 send('activity.leave',{room:m.room});
 await barrier();
 assert.equal(actor.activity,null);
 assert.ok(distance(start,warp)<.1);assert.equal(actor.cash,result.balance);
 result.returned=true;results.push(result);console.log(result);
 r=null
}
try{
 await init();const welcome=await login();
 const p=site.r.players.get(id);
 assert.ok(site.r.ctx.earn(p,500,'本地试车'));
 assert.equal(p.cash,welcome.me.cash+500);
 for(const [i,track] of ['up','down'].entries())await run(track,i);
 assert.equal(receipts.length,2);
 await shutdown();
 now+=65000;await init();
 const again=await login();
 assert.equal(again.me.cash,results.at(-1).balance);
 assert.deepEqual(again.receipts.filter(v=>v.kind==='race'),receipts);
 await shutdown();
 console.log('PASS accelerated WebSocket replay, both verified finishes, WAL restart and receipt readback',messages,'packets')
}finally{
 if(ws)ws.terminate();
 site?.close()
}
