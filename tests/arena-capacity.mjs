// Isolated real sockets, protocol and WAL. Clients run in a separate process.
// In-game time skips the wait / flight. The sampling interval uses real time.
// Everyone is placed in the same 30 m area and moving. No player-relay or
// direct-delivery mask is claimed, so packets are all forwarded by the room.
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
import {arenaPool} from '../hosting/online/arena-pool.mjs';
import {motionCodec} from '../hosting/online/motion.mjs';
import {makeItem} from '../hosting/online/arena-kit.mjs';
const codec=motionCodec(),short=process.argv.includes('--short');
const point=i=>[-153+5*(i%6),180+5*Math.floor(i/6)];
if(process.argv[2]==='room')await server(+process.argv[3]);
else for(const [humans,legacy] of [[30,true],[30,false],[10,false],[2,false]])await run(humans,legacy);
async function server(count){
 const root=mkdtempSync(join(tmpdir(),'arena-sample-'));
 let offset=0;
 const clock=()=>Date.now()+offset;
 const accounts=openAccounts(root,{send:async()=>{},verify:async()=>true},clock);
 const pool=arenaPool(accounts,{clock});
 const tickets=[];
 for(let i=0;i<count;i++){
   const ip='local-'+i,phone='1391114'+String(i).padStart(4,'0');
   await accounts.auth('send',{phone},ip);
   const {proof}=await accounts.auth('verify',{phone,code:'121212'},ip);
   tickets.push((await accounts.auth('register',{name:'压力样本'+i,avatar:i%8,proof},ip)).ticket)
 }
 const host=new WebSocketServer({host:'127.0.0.1',port:0,maxPayload:32768,perMessageDeflate:false});
 host.on('connection',w=>pool.socket(w));await once(host,'listening');
 let closed=false,r,timer,peak=0,cpu,at,stamp;
 const task=setInterval(pool.tick,50);
 const limit=setTimeout(()=>{close();process.exit(2)},50000);
 const lag=monitorEventLoopDelay({resolution:10});
 function close(){
   if(closed)return;closed=true;
   clearTimeout(limit);clearInterval(task);clearInterval(timer);
   pool.close();accounts.close();host.close();
   rmSync(root,{recursive:true,force:true,maxRetries:4})
 }
 process.once('disconnect',close);
 const bytes=()=>[...r.clients].reduce(([a,b],w)=>[a+w._socket.bytesRead,b+w._socket.bytesWritten],[0,0]);
 const sample=()=>{peak=Math.max(peak,process.memoryUsage.rss())};
 process.on('message',m=>{
   if(m==='gather'){
     assert.equal(pool.rooms.size,1);r=[...pool.rooms][0];
     const g=r.ctx.modules.arena;
     if(!g.sealed){offset+=120100;g.tick(.05,clock())}
     offset+=80000;g.tick(.05,clock());
     assert.equal(g.stats.phase,'playing');assert.equal(r.players.size,30);
     for(const p of r.players.values()){
       assert.ok(!p.arenaPlane);
       if(p.ws){
         p.ws.live=p.lastSeen=p.lastInput=clock();
         p.kit.slots[0]=makeItem('pulse');
         p.nextSpawn=Infinity
       }
       const [x,z]=point(p.slot);
       r.ctx.teleport(p,x,.08,z,0)
     }
     process.send('gathered')
   }else if(m==='start'){
     assert.equal(r.clients.size,count);
     stamp=bytes();sample();timer=setInterval(sample,160);
     lag.enable();at=performance.now();cpu=process.cpuUsage();process.send('started')
   }else if(m==='report'){
     const elapsed=performance.now()-at,used=process.cpuUsage(cpu),[rx,tx]=bytes();
     sample();lag.disable();
     const team=[...r.players.values()];
     assert.equal(pool.players.size,count);assert.equal(r.clients.size,count);
     const bots=team.filter(p=>p.bot&&p.botSeq>0).length;
     assert.equal(bots,30-count);
     const f=n=>Math.round(n*1000)/1000;
     const record={type:'arena',count,actors:r.players.size,bots,seconds:f(elapsed/1000),
        corePercent:f((used.user+used.system)/elapsed/10),peakMiB:f(peak/1048576),
        rxMbps:f((rx-stamp[0])*8/elapsed/1000),txMbps:f((tx-stamp[1])*8/elapsed/1000),
        loopP99ms:f(lag.percentile(99)/1e6),shots:team.reduce((n,p)=>n+(p.firedSeq||0),0)};
     close();process.send(record,()=>process.disconnect())
   }
 });
 process.send({port:host.address().port,tickets})
}
async function run(count,legacy){
 const worker=fork(fileURLToPath(import.meta.url),['room',count],{silent:false,windowsHide:true});
 const end=once(worker,'exit'),tabs=[];
 const ask=async m=>{const back=once(worker,'message');worker.send(m);return (await back)[0]};
 let timer,binary=0,frames=0;
 try{
   const [{port,tickets}]=await once(worker,'message');
   const connect=async ticket=>{
     const w=new WebSocket('ws://127.0.0.1:'+port);await once(w,'open');
     const tab={w,seq:0,fired:0,bots:[],send:o=>{if(w.readyState===1)w.send(JSON.stringify(o))}};
     tabs.push(tab);
     await new Promise((resolve,reject)=>{
       const send=tab.send;
       w.on('error',reject);
       w.on('message',(buf,bin)=>{
         const m=bin?codec.readPacket(buf):JSON.parse(buf);
         assert.ok(m);
         if(m.t==='frame'){frames++;if(bin)binary++}
         if(m.t==='queue'&&m.ready)send({t:'join',ticket,ver:1,zones:1,motion:1,wire:1});
         if(m.t==='arena.profile')send({t:'arena.match',motion:1,wire:1});
         if(m.t==='welcome'){
           tab.slot=m.me.slot;tab.shift=m.shift;
           send({t:'presence',input:true,playing:true});resolve()
         }
         if(m.t==='zone.sync')send({t:'zone.ready',keys:m.keys,head:m.head,rowsVersion:legacy?1:2});
         if(m.t==='warp')tab.shift=m.shift;
         if(m.t==='arena.bots')tab.bots=m.list
       });
       send({t:'queue'})
     })
   };
   await Promise.all(tickets.map(connect));await ask('gather');await delay(230);
   let n=0;
   timer=setInterval(()=>{
     n++;
     for(const u of tabs){
       const [x,z]=point(u.slot),a=(n*.15+u.slot)%6.28;
       u.send({t:'pos',n,x:x+1.65*Math.sin(a),y:.08,z:z+1.65*Math.cos(a),a,shift:u.shift,pose:1});
       if(n%2===0&&u.bots.length)u.send({t:'arena.bots',n,list:u.bots.map(([slot,e,bx,y,bz])=>[slot,e,bx+.29*Math.sin(a),y,bz+.29*Math.cos(a),a,-1,null])});
       if(n%12===0)u.send({t:'zone.beat'});
       if(n%21===u.slot%21&&u.fired<12)u.send({t:'arena.shot',seq:++u.fired,gun:'pulse',x,y:8,z:z-15})
     }
   },80);
   await delay(short?550:2300);await ask('start');
   await delay(short?1620:12500);clearInterval(timer);
   const result=await ask('report');
   console.log(JSON.stringify({...result,legacy,frames,binary}));
   assert.equal(result.actors,30);assert.ok(result.shots>=count);
   assert.ok(frames>0);assert.equal(binary>0,!legacy);
   const [code]=await end;assert.equal(code,0)
 }finally{
   clearInterval(timer);for(const u of tabs)u.w.terminate();
   if(worker.connected)worker.kill()
 }
}
