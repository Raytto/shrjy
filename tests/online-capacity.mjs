// Run only on an isolated test host. No traffic goes to a public endpoint.
// A child process owns the room, routing, persistence and ws. A second process
// supplies player movement and representative client-authored AI snapshots.
// The parent supplies movement and actions over loopback, outside CPU samples.
import {fork} from 'node:child_process';
import {once} from 'node:events';
import {mkdtempSync,rmSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {monitorEventLoopDelay} from 'node:perf_hooks';
import {setTimeout as delay} from 'node:timers/promises';
import {strict as assert} from 'node:assert';
import {WebSocket,WebSocketServer} from '../hosting/online/node_modules/ws/wrapper.mjs';
import {openAccounts} from '../hosting/online/accounts.mjs';
import zone,{zoneKey} from '../hosting/online/zone.mjs';
import {motionCodec} from '../hosting/online/motion.mjs';
import transit from '../hosting/online/transit.mjs';
import field from '../hosting/online/field.mjs';
import motor from '../hosting/online/motor.mjs';
import activity from '../hosting/online/activity.mjs';
import rubble from '../hosting/online/rubble.mjs';

// --sixty: also exercise slot 59. --breakdown: 30 players in one district with and without direct links,
// repeated under demolition load. --legacy omits the v2 capability only.
const breakdown=process.argv.includes('--breakdown');
const thin=motionCodec(),short=!breakdown&&process.argv.includes('--short'),soak=!breakdown&&process.argv.includes('--soak');
const demolition=type=>type==='demolition'||type==='demolition-mesh';
// The direct-path study assumes confirmed routes. It measures the work left
// on the central service. Real DataChannels are covered by online-paths and
// online-wire instead of charging the central CPU for virtual browsers.
const locations=(i,type)=>type==='far'?[-3200-(i%6)*1280,-2176-Math.floor(i/6)*1280]:[-170+6*(i%6),192+Math.floor(i/6)*7];
if(process.argv[2]==='measure')await measure(+process.argv[3],process.argv[4]);
else{
 for(const count of process.argv.includes('--sixty')?[60]:breakdown||soak?[30]:short?[10]:process.argv.includes('--stress')?[10,30]:[10,20,30]){
   for(const type of breakdown?['near','mesh','demolition','demolition-mesh']:soak?['mesh']:process.argv.includes('--stress')?['idle','demolition']:['far','near','mesh'])await exercise(count,type);
 }
}

// Optional server-side counters use exactly the same window as bytesRead /
// bytesWritten. Count UTF-8 or binary payload only, excluding WS headers.
function trafficMeter(){
 const up=new Map(),down=new Map();
 let active=false;
 function add(table,data,binary){
   if(!active)return;
   const bytes=typeof data==='string'?Buffer.byteLength(data):data.byteLength;
   const type=binary?({145:'zone.push',146:'zone.rows',147:'zone.rows',148:'frame',149:'motor.frame'}[data[0]]||'binary'):
     (typeof data==='string'?data.slice(0,80):data.subarray(0,80).toString()).match(/"t"\s*:\s*"([^"]+)"/)?.[1]||JSON.parse(data).t;
   if(!table.has(type))table.set(type,{messages:0,bytes:0,binaryBytes:0});
   const row=table.get(type);row.messages++;row.bytes+=bytes;
   if(binary)row.binaryBytes+=bytes
 }
 function attach(ws){
   ws.on('message',(data,binary)=>add(up,data,binary));
   const send=ws.send;
   ws.send=function(data,...args){
     add(down,data,typeof data!=='string');
     return send.call(this,data,...args)
   }
 }
 function report(ms){
   active=false;
   const mbps=n=>Math.round(n*8/ms)/1000;
   function direction(table){
     const entries=[...table].sort((a,b)=>b[1].bytes-a[1].bytes);
     const bytes=entries.reduce((n,[,v])=>n+v.bytes,0);
     const byType=Object.fromEntries(entries.map(([type,v])=>[type,{...v,mbps:mbps(v.bytes)}]));
     return {bytes,mbps:mbps(bytes),byType}
   }
   return {up:direction(up),down:direction(down)}
 }
 return {attach,start(){active=true},report}
}

async function getRoom(count){
 // Every sample uses the unmodified release room, including the 60th seat.
 const {cap,room}=await import('../hosting/online/room.mjs');
 assert.ok([10,20,30,60].includes(count)&&count<=cap);
 return room
}
async function measure(count,type){
 const root=mkdtempSync(join(tmpdir(),'room-sample-'));
 const accounts=openAccounts(root,{send:async()=>{},verify:async()=>true});
 const start=await getRoom(count);
 const r=start(accounts,{field,motor,activity,rubble,zone,transit},{requireZones:true});
 const tickets=[];
 for(let i=0;i<count;i++){
   const ip='bench'+i,phone='1391111'+String(i).padStart(4,'0');
   await accounts.auth('send',{phone},ip);
   const identity=await accounts.auth('verify',{phone,code:'121212'},ip);
   tickets.push((await accounts.auth('register',{name:'负载样本'+i,avatar:i%8,proof:identity.proof},ip)).ticket)
 }
 const host=new WebSocketServer({host:'127.0.0.1',port:0,maxPayload:32768,perMessageDeflate:false});
 const meter=breakdown?trafficMeter():null;
 host.on('connection',w=>{meter?.attach(w);r.socket(w)});
 const frame=setInterval(r.tick,50);
 let closed=false;
 const cleanup=()=>{
   if(closed)return;closed=true;clearInterval(frame);r.close();host.close();
   rmSync(root,{recursive:true,force:true,maxRetries:4})
 };
 const fail=setTimeout(()=>{cleanup();process.exit(2)},soak?205000:60000);
 process.once('disconnect',()=>{cleanup();process.exit()});
 await once(host,'listening');
 process.send({type:'listen',port:host.address().port,tickets});
 const lag=monitorEventLoopDelay({resolution:10});
 const bytes=key=>[...r.clients].reduce((n,w)=>n+w._socket[key],0);
 let up,down,peak,cpu,at,monsters=0,vehicles=0;
 const sample=()=>{
   peak=Math.max(peak||0,process.memoryUsage.rss());
   monsters=Math.max(monsters,r.ctx.modules.field.creatures.size);
   vehicles=Math.max(vehicles,[...r.players.values()].filter(p=>p.ride).length)
 };
 let timer;
 process.on('message',event=>{
   if(event==='stand'){
     let i=0;
     for(const p of r.players.values()){
       const [x,z]=locations(i,type);
       r.ctx.teleport(p,x,.08,z,0);
       if(demolition(type))p.data.field.ammo.pulse=100;
       i++
     }
     process.send({type:'placed'});return
   }
   if(event==='sample'){
     assert.equal(r.players.size,count);
     up=bytes('bytesRead');down=bytes('bytesWritten');sample();timer=setInterval(sample,200);
     lag.enable();at=performance.now();cpu=process.cpuUsage();meter?.start();
     process.send({type:'started'})
   }else if(event==='report'){
     const ms=performance.now()-at,delta=process.cpuUsage(cpu);
     lag.disable();sample();clearInterval(timer);
     const f=n=>Math.round(n*1000)/1000;
     const record={type,count,connected:r.players.size,seconds:f(ms/1000),corePercent:f((delta.user+delta.system)/ms/10),peakMiB:f(peak/1048576),rxMbps:f((bytes('bytesRead')-up)*8/ms/1000),txMbps:f((bytes('bytesWritten')-down)*8/ms/1000),loopP99ms:f(lag.percentile(99)/1e6),monsters,vehicles,zone:r.ctx.modules.zone.stats(),...r.ctx.modules.rubble.stats()};
     if(meter)record.traffic=meter.report(ms);
     cleanup();clearTimeout(fail);process.send(record,()=>process.disconnect());
   }
 });
}
async function exercise(count,type){
 const worker=fork(fileURLToPath(import.meta.url),['measure',count,type,...(soak?['--soak']:[]),...(breakdown?['--breakdown']:[])],{silent:false,windowsHide:true});
 const end=once(worker,'exit');
 const readers=[];let tick;
 try{
   const [{port,tickets}]=await once(worker,'message');
   const url='ws://127.0.0.1:'+port;
   let receive=0,binaryUp=0,binaryDown=0,zoneBinaryDown=0;
   const wire=!process.argv.includes('--json');
   const rowsVersion=wire&&!process.argv.includes('--legacy')?thin.rowsVersion:undefined;
   const busy=type!=='idle',direct=type==='mesh'||type==='demolition-mesh',far=type==='far';
   const samples=new Map();
   const send=(r,m)=>{
     if(r.ws.readyState!==1)return;
     const packet=wire&&m.t==='zone.push'&&thin.packet(m);
     if(packet)binaryUp++;
     r.ws.send(packet||JSON.stringify(m))
   };
   await Promise.all(tickets.map((ticket,i)=>new Promise((resolve,reject)=>{
     const ws=new WebSocket(url),r={ws,i,at:0,walk:0,fired:0,seq:0,leases:new Map(),guide:0};
     readers.push(r);
     ws.on('error',reject);
     ws.on('open',()=>ws.send(JSON.stringify({t:'join',ticket,ver:1,zones:1,motion:1,wire:+wire,mesh:direct?1:0})));
     ws.on('message',(v,binary)=>{
       if(binary)binaryDown++;
       const m=binary?thin.readPacket(v):JSON.parse(v);
       assert.ok(m);
       if(binary&&m.t==='zone.rows')zoneBinaryDown++;
       if(m.t==='welcome'){
         assert.equal(m.wire,+wire);
         const o={...m.me};Object.assign(r,{x:o.x,z:o.z,shift:m.shift,slot:o.slot});resolve()
       }
       if(m.t==='frame')receive++;
       if(m.t==='zone.links'){
         assert.ok(m.list.length<=6);
         r.mask=m.list.reduce((bits,[slot,,,watch])=>watch&&slot<30?bits|(1<<slot):bits,0);
         r.hi=m.list.reduce((bits,[slot,,,watch])=>watch&&slot>=30?bits|(1<<(slot-30)):bits,0)
       }
       if(m.t==='zone.sync')send(r,{t:'zone.ready',keys:m.keys,head:m.head,rowsVersion});
       if(m.t==='zone.map')r.leases=new Map(m.list.filter(a=>a[2]===r.slot).map(a=>[a[0],a[1]]));
       if(m.t==='rubble.review'&&r.leases.get(m.key)===m.e)
          send(r,{t:'rubble.reviewed',n:m.n,e:m.e,ok:+!!m.d?.length,power:1});
       if(m.t==='field.find')send(r,{t:'field.place',id:m.id,e:m.e,
          choices:m.patch?[[m.x,.05,m.z],[m.x+4,.05,m.z],[m.x-4,.05,m.z]]:[[m.x+19,.05,m.z],[m.x-18,.05,m.z],[m.x,.05,m.z-16],[m.x,.05,m.z+19]]});
       if(m.t==='field.s'){
         const list=m.units.filter(a=>a[8]===r.slot).map(a=>[a[0],a[9],a[2]+Math.sin(r.guide*.11)*.33,a[3],a[4],1,-1]);
         if(list.length)send(r,{t:'field.move',list,seq:++r.guide})
       }
       if(m.t==='warp')Object.assign(r,{x:m.x,z:m.z,shift:m.shift})
     })
   })));
   // Move the fixture to separated/nearby district positions once via the
   // local test process. Production movement rules remain in force thereafter.
   const start=performance.now();
   const mask=r=>direct?r.mask||0:0,high=r=>direct?r.hi||0:0;
   function streetFrame(n,t){
     if(!busy)return;
     for(const zone of samples.values()){
       const {x,z,k,index}=zone;
       const author=readers.find(r=>r.leases.has(k));
       if(!author)continue;
       const e=author.leases.get(k),key='area'+index+'.',list=[],first=!zone.sent;
       if(!first&&n%5!==0&&n%5!==1&&n%5!==2&&n%5!==3)continue;
       // Each active district has 22 moving cars, 30 parked, 18 walking
       // and 20 less active people. Actors at D4 averaged 92–104 in the
       // paired WebView2 trace. Far visits do not activate overlapping cells.
       const checkpoint=n%5===0,critical=n%15===0||n%15===7;
       const compact=!first&&!critical;
       const put=row=>{
          const a=[k,e,row];list.push(compact?thin.pack(a):a)
       };
       const q=v=>Math.round(v*100)/100;
       for(let j=0;j<52;j++){
         const move=j<22;
         // In a dense crowd many subscribers are outside the six-peer set.
         // Keep their normal full upstream cadence, as in ZoneNet.flush.
         if(!first&&(!move||far&&!checkpoint&&(j+n)%7))continue;
         const a=j*.19+t*.25,dx=move?Math.sin(a)*36:(j%6)*9,dz=move?Math.cos(a)*36:Math.floor(j/6)*9;
         put(['c'+key+j,q(x+dx),.02,q(z+dz),q(a),5,0x986d20,100,65,move?9:0,move?1:0,0,0,0,0,0,0,move?1:0,1028,q(t),1,10,0])
       }
       for(let j=0;j<38;j++){
         const move=j<18;
         if(!first&&(!move||!checkpoint&&(n%2||(far&&(n+j)%7))))continue;
         const a=j*.16+t*.23;
         put(['n'+key+j,q(x+21+j%8),.02,q(z+Math.cos(a)*8),q(a),1,1.4,q(a),0,0,0,0,0,64,0x88bbaa,0xdba37a,0x362854,0x4c6d82,0xdedede,2,0,0,x,z,x+30,z])
       }
       if(first){
         for(const candidate of readers.filter(c=>c.i%3===0&&zoneKey(c.x,c.z)===k))
           put(['csample'+candidate.i,candidate.x,.08,candidate.z,1,0,0x489aea,100,76,0,0,0,0,0,0,0,0,0,0])
       }
       for(let j=0;j<list.length;j+=35)send(author,{t:'zone.push',seq:++author.seq,d:list.slice(j,j+35),packed:+compact,
         fast:first||critical?0:mask(author),fastHi:first||critical?0:high(author)});
       zone.sent=true
     }
   }
   for(const r of readers)send(r,{t:'presence',input:true,playing:true,hidden:false});
   const moved=once(worker,'message');worker.send('stand');await moved;
   await delay(650);
   readers.forEach(r=>{
     const k=zoneKey(r.x,r.z);
     if(!samples.has(k))samples.set(k,{k,x:Math.floor(r.x/256)*256+128,z:Math.floor(r.z/256)*256+128,index:r.i})
   });
   streetFrame(0,0);await delay(180);
   readers.forEach(r=>{
      if(busy&&r.i%3===0)send(r,{t:'motor.claim',street:'csample'+r.i,style:0,color:0x489aea,hp:100,x:r.x,z:r.z,y:.08,a:1,seq:1})
   });
   let n=0;
   tick=setInterval(()=>{
     const t=(performance.now()-start)/1000;n++;streetFrame(n,t);
     for(const r of readers){
       if(n%12===0)send(r,{t:'zone.beat'});
       if(type==='idle'&&n%12!==0)continue;
       const a=r.i*.627+t*.42,speed=r.i%3===0?7:3;
       if(type!=='idle'){r.x+=Math.sin(a)*speed*.08;r.z-=Math.cos(a)*speed*.08;}
       send(r,{t:'pos',n,fast:mask(r),fastHi:high(r),shift:r.shift,x:+r.x.toFixed(2),y:.08,z:+r.z.toFixed(2),a:type==='idle'?0:+a.toFixed(3),pose:type==='idle'?1009:undefined});
       if(n%48===0)send(r,{t:'presence',input:true,playing:true,ping:Date.now()});
       if(demolition(type)&&n%5===r.i%5){
         // Simulate a complete burst of correlated impacts on each action.
         // Extra test ammo is available in the isolated worker only.
         const j=Math.floor(r.fired/5)%6;
         const x=-174+12*(r.i%5),z=222+12*(j+Math.floor(r.i/5)*6);
         const start=(r.fired%5)*24;
         send(r,{t:'field.shot',seq:++r.fired,gun:'pulse',x,y:2,z});
         const e=r.leases.get(zoneKey(x,z));
         send(r,{t:'rubble.break',rid:r.fired,e,x,z,k:'s'+Math.floor(x/12)+'.'+Math.floor(z/12),d:Array.from({length:24},(_,i)=>start+i+120*Math.floor(r.fired/31))})
       }else if(!demolition(type)&&type!=='idle'&&n%16===r.i%16&&r.i%3!==0&&r.fired<20)send(r,{t:'field.shot',seq:++r.fired,gun:'pulse',x:r.x+12,y:2,z:r.z+7})
     }
   },80);
   await delay(short?800:6500);
   const ready=once(worker,'message');worker.send('sample');await ready;
   await delay(soak?150000:short?2400:16000);
   clearInterval(tick);
   const result=once(worker,'message');worker.send('report');
   const [record]=await result;
   const livePairs=readers.reduce((sum,r)=>sum+mask(r).toString(2).split('1').length+high(r).toString(2).split('1').length-2,0)/2;
   Object.assign(record,{wire,rowsVersion:rowsVersion??+wire,binaryUp,binaryDown,zoneBinaryDown,livePairs});
   if(direct)assert.ok(livePairs>0&&livePairs<=count*3);
   assert.equal(record.connected,count);assert.ok(receive>0);
   assert.ok(record.zone.simulated>0,JSON.stringify(record));
   if(demolition(type))assert.ok(record.pieces>10000,JSON.stringify(record));
   if(breakdown){
     const {up,down}=record.traffic;
     assert.ok(up.bytes>0&&down.bytes>0&&up.mbps<=record.rxMbps&&down.mbps<=record.txMbps);
     assert.ok(up.byType.pos.messages>0&&down.byType.frame.messages>0);
     for(const name of ['frame','motor.frame'])assert.equal(down.byType[name].binaryBytes>0,rowsVersion===2);
     if(demolition(type))assert.ok(down.byType['rubble.break'].bytes>0)
   }
   if(busy){
     if(wire){
       assert.ok(binaryUp>0,JSON.stringify(record));
       if(!far&&!direct)assert.ok(binaryDown>0&&zoneBinaryDown>0,JSON.stringify(record))
     }else assert.equal(binaryUp+binaryDown,0);
     assert.ok(record.zone.objects>=(far?count:1)*88);
     assert.equal(record.vehicles,Math.ceil(count/3));
   }
   console.log(JSON.stringify(record));
   const [code]=await end;assert.equal(code,0)
 }finally{
   clearInterval(tick);
   for(const o of readers)o.ws.terminate();
   if(worker.connected)worker.kill()
 }
}
