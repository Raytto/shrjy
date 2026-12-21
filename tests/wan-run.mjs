// Run against a controlled second host with one-time SSH stdio signalling.
// The service and its scripts must already be installed. No customer account,
// HTTP listener on a public interface, or real room is used for this drill.
import {endpoint} from './wan-endpoint.mjs';
import {exchange} from '../hosting/online/exchange.mjs';
import {bindIceSource,roomStun} from '../hosting/online/ice-policy.mjs';
import {firstPartyMapping} from './online-stun.mjs';
import {lookup} from 'node:dns/promises';
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
const [host,folder,test]=process.argv.slice(2);
assert.ok(/^[\w.-]+$/.test(host)&&!host.startsWith('-'));
assert.ok(/^\/[\w/-]+$/.test(folder));
assert.ok(/^check-[a-z0-9-]+$/.test(test));
const address=(await lookup(new URL('https://'+roomStun.slice(5)).hostname,{family:4})).address;
const egress=await firstPartyMapping();
assert.ok(egress&&address!==egress,'need two different public networks');
const players=new Map(),nodes=[],states=[],measurements=[],history=[],log={time:new Date().toISOString(),measurements,history};
const clock=Date.now,origin=clock(),now=()=>clock()-origin;
const stat=Array.from({length:3},()=>({up:0,down:0,signalUp:0,signalDown:0,rawMapped:0,safeMapped:0,dropped:0}));
const send=(i,m)=>nodes[i]?.send(m);
let stop=false,block=false,error='',timer,phase='bootstrap';
const book=exchange({clock,players,send:(p,m)=>{
 const s=stat[p.slot];
 s.down+=Buffer.byteLength(JSON.stringify(m));
 if(m.sdp){s.signalDown++;s.safeMapped+=(m.sdp.match(/ typ srflx /g)||[]).length}
 send(p.slot,m)
}});
function fail(i,reason){
 if(!stop&&!error)error='endpoint '+i+' '+(/^(?:browser-exit-\d+|launch-error|socket-closed|ssh-\d+)$/.test(reason)?reason:'closed')
}
function receive(i,m){
 if(stop||!m||typeof m.t!=='string')return;
 if(m.t==='qa.exit')return fail(i,m.reason);
 if(m.t==='qa.ready'&&!players.has(i)&&m.slot===i){
   const p={slot:i,ws:{},mesh:true,zones:true,meshCity:true,started:1,x:i*2,z:0,hp:80,zReady:new Set()};
   bindIceSource(p.ws,i===1?address:egress);players.set(i,p);book.fresh(p);
   console.log('READY',i,now());return
 }
 const p=players.get(i);if(!p)return;
 const s=stat[i];
 if(m.t==='qa.state'&&m.slot===i){
   if(m.errors.length||m.bad||m.duplicates)error='invalid frames, duplicate or error on endpoint '+i;
   // Never log messages, key material, SDP, candidates or addresses.
   const prev=states[i];
   const v=states[i]={...m,at:now(),stat:{...s}};
   if(!prev||v.mode!==prev.mode||v.selected!==prev.selected||v.phase!==prev.phase)console.log('PATH',i,v.at,v.phase,v.mode,v.via,v.selected,'rtt',v.rtt);
   history.push(v);return
 }
 if(m.t==='qa.fallback'&&i!==2&&m.to===1-i){
   send(m.to,{t:'qa.fallback',from:i,n:m.n,v:m.v});return
 }
 if(!['zone.mesh','zone.assist','zone.signal'].includes(m.t))return;
 s.up+=Buffer.byteLength(JSON.stringify(m));
 if(m.t==='zone.signal'&&m.sdp){
   s.signalUp++;
   s.rawMapped+=(m.sdp.match(/ typ srflx /g)||[]).length
 }
 if(block&&m.t==='zone.signal'&&i!==2&&m.to===1-i&&m.kind!=='consent'){s.dropped++;return}
 book.handle(p,m)
}
function remote(){
 const cmd='cd '+folder+' && exec systemd-run --quiet --wait --pipe --collect -p RuntimeMaxSec=145s -p DynamicUser=yes -p PrivateTmp=yes -p NoNewPrivileges=yes -p ProtectSystem=strict -p WorkingDirectory=$PWD -p TasksMax=512 -p MemoryMax=1260M -p CPUQuota=145% /usr/bin/node network/'+test+'/wan-endpoint.mjs --firefox';
 const child=spawn('ssh',['-T','-o','BatchMode=yes','-o','ConnectTimeout=10','-o','ServerAliveInterval=8','-o','ServerAliveCountMax=2',host,cmd],
   {windowsHide:true,timeout:150000,stdio:['pipe','pipe','pipe']});
 child.stderr.resume();
 child.stdin.on('error',()=>fail(1,'stdin'));child.on('error',()=>fail(1,'connect'));
 child.on('close',e=>fail(1,'ssh-'+e));
 createInterface({input:child.stdout,terminal:false}).on('line',line=>{
   if(line.length>32768)return;
   let m;try{m=JSON.parse(line)}catch{return}
   receive(1,m)
 });
 return {send:m=>child.stdin.write(JSON.stringify(m)+'\n'),stop:()=>child.stdin.end('{"t":"qa.end"}\n')}
}
const both=fn=>states[0]&&states[1]&&fn(states[0])&&fn(states[1]);
async function until(name,fn,limit=18500){
 phase=name;const t=now();
 while(!fn()){
   if(error||now()-t>limit||now()>128000)throw Error(error||'timeout '+name);
   await wait(90)
 }
}
const request=(i,m)=>send(i,{t:'qa.'+m});
const all=m=>nodes.forEach((_,i)=>request(i,m));
async function snapshot(){
 const rev=states.map(v=>v.rev);
 all('status');await until('snapshot',()=>states.length===3&&states.every((v,i)=>v.rev>rev[i]),3200);
 return states.slice()
}
async function measure(name,mode,interval=4100){
 const first=await snapshot();
 await wait(interval);
 const last=await snapshot();
 const out=last.map((v,i)=>{
   const b=first[i],ms=v.ms-b.ms,rate=n=>Math.round(n*10000/ms)/10;
   const dif=k=>v[k]-b[k];
   return {i,ms,mode:v.mode,via:v.via,selected:v.selected,rtt:v.rtt,loss:v.loss,ice:v.ice,
    rx:dif('received'),tx:dif('sent'),direct:dif('direct'),relay:dif('relay'),wsIn:dif('wsReceived'),wsOut:dif('wsSent'),
    peerTxBps:rate(dif('wireBytes')),peerPayloadBps:rate(dif('sentBytes')),hopBps:rate(dif('forwarded')),
    serverUpBps:rate(dif('wsSentBytes')),serverDownBps:rate(dif('wsReceivedBytes')),
    signalBps:rate(v.stat.down+v.stat.up-b.stat.down-b.stat.up)}
 });
 measurements.push({name,out});
 console.log('MEASURE',name,JSON.stringify(out));
 for(const v of out.slice(0,2)){
   assert.equal(v.mode,mode);
   if(mode==='server')assert.ok(v.wsOut>=3&&v.wsIn>=3&&v.direct+v.relay===0,'socket fallback delivery');
   else assert.ok(v[mode]>=10&&v.rx>=10&&!v.wsIn&&!v.wsOut,'RTC delivery');
   if(mode==='relay')assert.equal(v.via,2)
 }
 if(mode==='relay')assert.ok(out[2].hopBps>0,'active relay');
 if(mode==='direct')assert.equal(out[2].hopBps,0)
}
try{
 nodes[1]=remote();
 for(const i of [0,2])nodes[i]=await endpoint(i,m=>receive(i,m),reason=>fail(i,reason));
 timer=setInterval(()=>book.tick(clock()),240);
 await until('browsers',()=>players.size===3&&[0,1,2].every(i=>states[i]),24000);
 all('begin');
 const path=mode=>both(v=>v.mode===mode&&v.phase==='run'&&(mode==='server'||v.age>=0&&v.age<900));
 await until('cross-direct',()=>path('direct'),27000);
 await measure('direct','direct');
 assert.ok(states[0].remoteReflexive||states[1].remoteReflexive,'public candidate admitted');
 block=true;request(0,'pause');
 await until('link lost',()=>states[0].phase==='paused'&&both(v=>v.mode==='server'));
 await wait(1500);request(0,'resume');
 await until('one hop',()=>path('relay'),23500);
 await measure('peer-forward','relay');
 request(2,'pause');
 await until('no relay',()=>states[2].phase==='paused'&&path('server'));
 await wait(600);await measure('socket-fallback','server');
 block=false;
 await until('recovery',()=>path('direct'),33000);
 await measure('back-to-direct','direct');
 assert.ok(stat[0].dropped+stat[1].dropped>0);
 assert.ok(!error&&!states.some(s=>s.bad||s.duplicates));
 log.passed=true;console.log('PASS two networks, three real browsers, direct / one hop / socket / direct')
}catch(e){
 log.passed=false;log.failedAt=phase;
 console.log('FAILED',phase,error||String(e.message).slice(0,150),JSON.stringify(stat),
   JSON.stringify(states.map(v=>[v.slot,v.mode,v.errors,v.links.map(z=>[z.slot,z.open,z.ice,z.selected,z.localReflexive,z.remoteReflexive])])));
 process.exitCode=1
}finally{
 clearInterval(timer);stop=true;
 log.stat=stat;log.elapsed=now();
 const dest=join(process.env.CWW_JOB_RUNTIME,'wan-'+test+'-'+origin+'.json');
 writeFileSync(dest,JSON.stringify(log));console.log('RESULT',dest);
 all('stop');await wait(160);nodes.forEach(n=>n.stop())
}
