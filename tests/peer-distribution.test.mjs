import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter,once} from 'node:events';
import {createHash,webcrypto} from 'node:crypto';
import {readFileSync,mkdtempSync,writeFileSync,rmSync,realpathSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {request} from 'node:http';
import {tmpdir} from 'node:os';
import {runInNewContext} from 'node:vm';
import {gzipSync} from 'node:zlib';
import {packageDigest,packageRendezvous} from '../hosting/online/package-rendezvous.mjs';
import {packageMetrics} from '../hosting/online/package-metrics.mjs';
import {bindIceSource} from '../hosting/online/ice-policy.mjs';
import {createSite} from '../hosting/online/server.mjs';
import {WebSocket} from '../hosting/online/node_modules/ws/wrapper.mjs';
import field from '../hosting/online/field.mjs';

const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const stride=65536,asset=Buffer.alloc(stride*8+1351);
let state=1;
for(let n=0;n<asset.length;n++){state=(Math.imul(state,1664525)+1013904223)>>>0;asset[n]=32+(state>>>26)}
const sha=hash(asset);
const file='/city-'+sha.slice(0,16)+'.js';
const parts=Array.from({length:Math.ceil(asset.length/stride)},(_,i)=>asset.subarray(i*stride,(i+1)*stride));
const hashes=parts.map(hash),gz=parts.map(b=>gzipSync(b)),paths=hashes.map(h=>'/city-'+h.slice(0,16)+'.js');
const prior=Buffer.from(asset);prior[0]=0;
const delta=Buffer.from(JSON.stringify(['!'+String.fromCharCode(asset[0]),[1,asset.length-1]]));
const baseId=hash(prior).slice(0,16),patchId=hash(delta).slice(0,16);
const loader=file=>readFileSync(new URL('../hosting/'+file,import.meta.url),'utf8');
const code=loader('loader.js').replace('/* @include peer-distribution */',()=>loader('peer-distribution.js'))
 .replace('__SIZE__',asset.length).replace('__HASH__',sha).replace('__ASSET__',file.slice(1))
 .replace('__PACKAGE_STRIDE__',stride).replace('__PACKAGE_PARTS__',JSON.stringify(hashes))
 .replace('__EARLIER_GAME__','');

class Socket extends EventEmitter{
 readyState=1;bufferedAmount=0;inbox=[];
 ping(){this.pings=(this.pings||0)+1}
 send(raw){this.inbox.push(JSON.parse(raw))}
 close(){this.terminate()}
 terminate(){this.readyState=3;this.emit('close')}
 write(kind,extra={}){
   this.emit('message',Buffer.from(JSON.stringify({kind,...extra})),false);
   return this
 }
}
function rig(t,clock){
 const hub=packageRendezvous(sha,()=>{},clock);t.after(()=>hub.close());
 function socket(ip='127.0.0.1'){
   const ws=new Socket();
   assert.ok(hub.admit(ip));bindIceSource(ws,ip);hub.socket(ws,ip);
   return ws
 }
 return {hub,socket}
}
function sdp(offer,ip){
 return ['v=0','o=- 301 2 IN IP4 127.0.0.1','s=-','t=0 0','a=group:BUNDLE 0',
   'm=application 9 UDP/DTLS/SCTP webrtc-datachannel','c=IN IP4 10.1.1.1',
   'a=candidate:1 1 udp 1111111 box.local 43000 typ host',
   ...(ip?['a=candidate:2 1 udp 1234567 '+ip+' 43550 typ srflx raddr 10.1.1.1 rport 43210']:[]),
   'a=ice-ufrag:xz51','a=ice-pwd:abcdefghijklmnopqrstuvxyz',
   'a=fingerprint:sha-256 '+Array(32).fill('AA').join(':'),'a=setup:'+(offer?'actpass':'active'),
   'a=mid:0','a=sctp-port:5000',''].join('\r\n')
}
test('only a published package can pair; version mismatches and non-data messages are discarded',t=>{
 const {hub,socket}=rig(t);
 assert.equal(packageDigest(new URL('../src/base.html',import.meta.url)),undefined);
 assert.equal(packageRendezvous('').admit('127.0.0.1'),false);
 assert.equal(socket().write('get',{sha}).inbox[0].kind,'none');
 const seed=socket().write('seed',{sha});
 assert.equal(socket().write('get',{sha:'0'.repeat(64)}).readyState,3);
 assert.equal(socket().write('join',{sha}).readyState,3);
 assert.equal(hub.clients.size,1);
 const get=socket().write('get',{sha});
 assert.equal(get.inbox[0].kind,'start');
 get.write('offer',{slot:0,sdp:sdp(true).replace('m=application','m=audio')});
 assert.equal(hub.clients.size,0);assert.equal(seed.readyState,3)
});
test('a seed gets one requester and no credentials, account or gameplay messages',t=>{
 const {hub,socket}=rig(t);
 const a=socket().write('seed',{sha}),b=socket().write('get',{sha});
 assert.equal(socket().write('get',{sha}).inbox[0].kind,'none');
 b.write('offer',{slot:0,sdp:sdp(true),extra:'private'});
 assert.deepEqual(Object.keys(a.inbox.at(-1)),['kind','slot','sdp']);
 assert.equal(a.inbox.at(-1).kind,'offer');
 assert.ok(a.inbox.at(-1).sdp.includes('box.local'));
 a.write('answer',{slot:0,sdp:sdp(false)});assert.equal(b.inbox.at(-1).kind,'answer');
 assert.equal(hub.clients.size,2);
 b.write('offer',{slot:0,sdp:sdp(true)});assert.equal(hub.clients.size,0);
 assert.equal(a.inbox.length,2)
});
test('public routes require sender-bound mappings; do not forward unrelated LAN candidates',t=>{
 const {hub,socket}=rig(t);
 const one='104.30.10.9',two='104.30.10.10';
 const a=socket(one).write('seed',{sha}),b=socket(two).write('get',{sha});
 b.write('offer',{slot:0,sdp:sdp(true,two)});
 const forward=a.inbox.at(-1).sdp;
 assert.ok(forward.includes(two)&&forward.includes('raddr 0.0.0.0 rport 0'));
 assert.ok(!forward.includes('10.1.1.1')&&!forward.includes('box.local'));
 a.write('answer',{slot:0,sdp:sdp(false,two)});
 assert.equal(hub.clients.size,0);assert.equal(b.inbox.length,1)
});
test('three concurrent suppliers have independent lifetimes, a fourth remains available',t=>{
 const {hub,socket}=rig(t);
 const suppliers=Array.from({length:4},()=>socket().write('seed',{sha}));
 const b=socket().write('get',{sha});
 assert.equal(b.inbox[0].count,3);
 for(let slot=0;slot<3;slot++)b.write('offer',{slot,sdp:sdp(true)});
 suppliers[1].close();
 assert.deepEqual(b.inbox.at(-1),{kind:'lost',slot:1});
 suppliers[2].write('answer',{slot:2,sdp:sdp(false)});
 assert.equal(b.inbox.at(-1).slot,2);
 assert.equal(hub.clients.size,4);
 b.close();assert.equal(hub.clients.size,1);
 assert.equal(socket().write('get',{sha}).inbox[0].count,1)
});
test('available latency samples favour responsive suppliers without waiting for a slow local seed',t=>{
 let now=1000;
 const {socket}=rig(t,()=>now);
 const [stale,slow,fast,middle,same]=['local','a','b','c','local'].map(ip=>socket(ip).write('seed',{sha}));
 now=1010;fast.emit('pong');
 now=1080;middle.emit('pong');
 now=1190;same.emit('pong');
 now=1230;slow.emit('pong');
 now=3000;
 const b=socket('local').write('get',{sha});
 assert.equal(b.inbox[0].count,3);
 for(const seed of [stale,slow,fast,middle,same])assert.equal(seed.pings,1);
 // Different networks need a sender-bound public candidate. Inspect the
 // selected slots independently of any candidate exchange.
 assert.equal(stale.readyState,1);assert.equal(slow.readyState,1);
 b.close();
 assert.equal(same.readyState,3);assert.equal(fast.readyState,3);assert.equal(middle.readyState,3);
 assert.equal(stale.readyState,1);assert.equal(slow.readyState,1)
});
test('a public host must match the source address even without generation attributes',t=>{
 const {hub,socket}=rig(t);
 const one='104.30.10.9',two='104.30.10.10';
 const a=socket(one).write('seed',{sha}),b=socket(two).write('get',{sha});
 b.write('offer',{slot:0,sdp:sdp(true).replace('box.local',two)});
 assert.ok(a.inbox.at(-1).sdp.includes(two+' 43000 typ host\r\n'));
 a.write('answer',{slot:0,sdp:sdp(false).replace('box.local',two)});
 assert.equal(hub.clients.size,0);assert.equal(b.inbox.length,1)
});
test('rendezvous has independent per-address and aggregate bounds',t=>{
 const {socket,hub}=rig(t);
 for(let i=0;i<8;i++)socket();
 assert.equal(hub.admit('127.0.0.1'),false);assert.ok(hub.admit('127.0.0.2'));
 for(let i=0;i<72;i++)socket('synthetic-'+i);
 assert.equal(hub.admit('new'),false);
 hub.close();
 for(let i=0;i<24;i++)assert.ok(hub.admit('test'));
 assert.equal(hub.admit('test'),false)
});
test('package counters are bounded, anonymous, grouped by build and flushed once',t=>{
 const lines=[],m=packageMetrics(sha,s=>lines.push(s));
 t.after(()=>m.close());
 const ip='198.51.100.7',build=sha.slice(0,16);
 const record={build,counts:{ok:1,peerBytes:500,handshake:2}};
 for(const extra of [{token:'private'}, {ms:-2}, {peerBytes:1e20}, {ok:2}, {sid:1}, {extra:{}}]){
   assert.equal(m.accept(ip,{build,counts:{...record.counts,...extra}}),400)
 }
 assert.equal(m.accept(ip,{...record,sdp:'secret'}),400);
 for(let i=0;i<17;i++)assert.equal(m.accept(ip,record),204);
 assert.equal(m.accept(ip,record),429);
 m.count('answer');m.flush();m.flush();
 assert.equal(lines.length,1);assert.ok(!lines[0].includes(ip)&&!lines[0].includes('private'));
 const result=JSON.parse(lines[0]);
 assert.equal(result.signal.answer,1);assert.equal(result.dropped,8);
 assert.deepEqual(result.browser,{ok:17,peerBytes:8500,handshake:34});
 assert.equal(m.accept(ip,record),204)
});
test('a package report cannot add failures and a success to one browser session',t=>{
 const m=packageMetrics(sha,()=>{});t.after(()=>m.close());
 const build=sha.slice(0,16);
 for(const counts of [{ok:1,fail:100},{ok:10,fail:1},{ok:1,fail:1},{ok:1,fail:0}]){
   assert.equal(m.accept('sample',{build,counts}),400)
 }
 assert.equal(m.accept('sample',{build,counts:{fail:1}}),204)
});
test('loopback package upgrades require the allowed origin and stop during maintenance without occupying game slots',async t=>{
 const parent=realpathSync(process.env.CWW_JOB_RUNTIME||tmpdir());
 const root=mkdtempSync(join(parent,'package-socket-'));
 const origin='http://127.0.0.1';
 let now=Date.now();
 const lines=[];
 const srv=createSite({root,origin,sms:{},factories:{field},options:{packageDigest:sha,clock:()=>now,packageLog:s=>lines.push(JSON.parse(s))}});
 t.after(()=>{srv.close();assert.equal(dirname(realpathSync(root)),parent);rmSync(root,{recursive:true,force:true,maxRetries:3})});
 srv.http.listen(0,'127.0.0.1');await once(srv.http,'listening');
 const url='ws://127.0.0.1:'+srv.http.address().port+'/online/ws?package=1';
 async function rejected(from){
   const ws=new WebSocket(url,{origin:from});
   const [e]=await once(ws,'error');assert.match(e.message,/403/)
 }
 await rejected('https://invalid.test');
 const client=new WebSocket(url,{origin});
 await once(client,'open');
 client.send(JSON.stringify({kind:'seed',sha}));
 const [msg]=await once(client,'message');assert.deepEqual(JSON.parse(msg),{kind:'ready'});
 assert.equal(srv.r.clients.size,0);assert.equal(srv.arena.clients.size,0);
 client.close();await once(client,'close');
 const report=(from,counts)=>fetch('http://127.0.0.1:'+srv.http.address().port+'/online/status?package=1',{
    method:'POST',headers:{origin:from,'content-type':'application/json'},body:JSON.stringify({build:sha.slice(0,16),counts})});
 assert.equal((await report('https://invalid.test',{ok:1})).status,403);
 assert.equal((await report(origin,{ok:1,account:'private'})).status,400);
 assert.equal((await report(origin,{ok:1,fullOk:1,fullBytes:550})).status,204);
 assert.equal(lines.length,0);
 t.after(()=>{
   assert.equal(lines.length,1);assert.equal(lines[0].signal.seed,1);
   assert.equal(lines[0].reports,1);assert.equal(lines[0].browser.fullBytes,550);
   assert.ok(!JSON.stringify(lines).includes('private'))
 });
 writeFileSync(join(root,'maintenance.json'),JSON.stringify({startedAt:now}));
 now+=1000;srv.service.check();
 await rejected(origin);
});
test('each release origin pairs only with its own Host, for both anonymous receipts and package upgrades',async t=>{
 const parent=realpathSync(process.env.CWW_JOB_RUNTIME||tmpdir());
 const root=mkdtempSync(join(parent,'package-origin-'));
 const domains=['tfgta.com','shrjy.pangruitao.com'];
 const srv=createSite({root,origin:domains.map(d=>'https://'+d),sms:{},factories:{field},
   options:{packageDigest:sha,packageLog:()=>{}}});
 t.after(()=>{srv.close();assert.equal(dirname(realpathSync(root)),parent);rmSync(root,{recursive:true,force:true,maxRetries:3})});
 srv.http.listen(0,'127.0.0.1');await once(srv.http,'listening');
 const port=srv.http.address().port;
 for(const host of domains)for(const source of [...domains,'test.invalid']){
   const origin='https://'+source,headers={host,origin,'x-real-ip':'198.51.100.55'};
   const code=await new Promise((resolve,reject)=>{
     const r=request({hostname:'127.0.0.1',port,method:'POST',path:'/online/status?package=1',
       headers:{...headers,'content-type':'application/json'},signal:AbortSignal.timeout(3000)},res=>{
       res.resume();resolve(res.statusCode)
     });
     r.on('error',reject);r.end(JSON.stringify({build:sha.slice(0,16),counts:{ok:1}}))
   });
   assert.equal(code,host===source?204:403);
   const ws=new WebSocket('ws://127.0.0.1:'+port+'/online/ws?package=1',{origin,headers,handshakeTimeout:3000});
   if(host!==source){const [e]=await once(ws,'error');assert.match(e.message,/403/);continue}
   await once(ws,'open');
   const reply=once(ws,'message');
   ws.send(JSON.stringify({kind:'seed',sha}));
   assert.equal(JSON.parse((await reply)[0]).kind,'ready');
   const closed=once(ws,'close');ws.close();await closed
 }
});

// Run the shipped boot path with deterministic transports. The two-process
// WebView2 suite exercises native ICE, data channels and the full game.
async function boot(mode,origin='https://test.invalid'){
 const tally={http:0,lookup:0,patch:0,handshakes:0,rtc:0,injected:0,saved:0,repair:[],requests:[[],[],[]]};
 const ready=Promise.withResolvers(),taps={},ids={loadVersion:{textContent:'V3.2.1'},loadRetry:{hidden:true},updating:{},splash:{append(){}}};
 const count=['speed','recover','partial','late-drop'].includes(mode)||mode.startsWith('repair-')?3:1;
 let socket;
 const send=m=>queueMicrotask(()=>socket.onmessage({data:JSON.stringify(m)}));
 class WS{
   constructor(){tally.handshakes++;socket=this;queueMicrotask(()=>this.onopen())}
   send(raw){
     const m=JSON.parse(raw);
     if(m.kind==='get'){
       assert.equal(m.sha,sha);
        if(mode==='silent')return;
        if(mode==='failed')return send({kind:'none'});
       return send({kind:mode==='none'?'none':'start',count})
     }
     if(m.kind==='offer')send({kind:'answer',slot:m.slot,sdp:String(m.slot)})
   }
   close(){}
 }
 class RTC{
   iceGatheringState='complete';signalingState='have-local-offer';
   constructor(config){tally.rtc++;tally.stun=config.iceServers[0]?.urls}
   createDataChannel(){
     return this.pipe={close:()=>{this.dead=true},send:msg=>{
       const i=JSON.parse(msg).part;
       tally.requests[this.slot].push(i);
       const wait=mode==='speed'?[75,35,1][this.slot]:0;
       setTimeout(()=>{if(!this.dead)this.respond(i)},wait)
     }}
   }
   createOffer(){
     if(mode!=='no-candidate')this.onicecandidate({candidate:{candidate:'candidate:1 1 udp 1111111 box.local 43000 typ host generation 0'}});
     return {sdp:'v=0\r\n'}
   }
   setLocalDescription(d){this.localDescription=d}
   async setRemoteDescription({sdp}){this.slot=Number(sdp);this.pipe.onopen()}
   respond(i){
     const p=this.pipe,first=tally.requests[this.slot].length===1;
     if(mode==='cut'||mode==='late-drop'&&i>=7||mode==='recover'&&this.slot===0||
        !first&&(mode==='partial'||mode.startsWith('repair-')))return p.onclose();
     if(mode==='cancel'||mode==='cancel-partial'&&!first){
       return taps.click({target:{closest:()=>true},preventDefault(){},stopImmediatePropagation(){}})
     }
     let pack=gz[i];
     if(mode==='corrupt'||mode==='recover'&&this.slot===1)pack=gzipSync(Buffer.alloc(parts[i].length,0x20));
     if(mode==='bad-gzip')pack=Buffer.from('oops');
     if(mode==='expand')pack=gzipSync(Buffer.alloc(stride*4));
     p.onmessage({data:JSON.stringify({part:mode==='wrong'?i+1:i,bytes:mode==='over'?99999999:pack.length})});
     if(mode==='short')return p.onmessage({data:new ArrayBuffer(1)});
     for(let at=0;at<pack.length;at+=16384)p.onmessage({data:Uint8Array.from(pack.subarray(at,at+16384)).buffer})
   }
   close(){}
 }
 const context={
   isSecureContext:true,RTCPeerConnection:RTC,WebSocket:WS,HTMLDialogElement:class{},WebGL2RenderingContext:class{},
   location:new URL(origin+'/'),navigator:{userAgent:'Browser',connection:{saveData:mode==='metered'}},innerWidth:1000,
   Uint8Array,ArrayBuffer,TextEncoder,TextDecoder,performance,AbortController,crypto:webcrypto,CompressionStream,
   DecompressionStream,URL,ReadableStream,Response,queueMicrotask,setInterval,clearInterval,
   setTimeout:(fn,ms)=>ms===300?0:setTimeout(fn,mode==='silent'?20:ms),clearTimeout,requestAnimationFrame:fn=>fn(),
   addEventListener(){},document:{cookie:'',getElementById:k=>ids[k],createElement:()=>({remove(){}}),querySelectorAll:()=>[],
     addEventListener:(k,f)=>{taps[k]=f},body:{appendChild(tag){
       tally.injected++;tally.valid=tag.textContent===asset.toString();context.siegeBoot(100,'ok');ready.resolve()
     }}},
   localStorage:{getItem:()=>mode==='default'?'0':'1',setItem(){}},
   caches:{match:async()=>mode==='cached'?new Response(asset):null,open:async()=>({put:async()=>{tally.saved++},keys:async()=>[]})},
   siegeFail:()=>ready.reject(Error('startup failed')),siegeBoot(){},
   fetch:async(path,opts)=>{
     if(path===origin+'/online/status?package=1'){
       tally.report=JSON.parse(opts.body);tally.credentials=opts.credentials;
       tally.reports=(tally.reports||0)+1;
       if(mode==='no-report')throw new Error('telemetry unavailable');
       return {ok:true}
     }
     if(opts.cache==='only-if-cached'){
       tally.lookup++;
       return mode.startsWith('patched')&&path==='/city-'+baseId+'.js'?new Response(prior):{ok:false}
     }
     if(path==='/city-'+patchId+'.js'){tally.patch++;return mode==='patched-bad'?{ok:false}:new Response(delta)}
     if(path===file){tally.http++;return mode==='failed'?{ok:false}:new Response(asset)}
     const i=paths.indexOf(path);assert.ok(i>=0);
     tally.repair.push(i);
     if(mode==='repair-unavailable')return {ok:false};
     if(i===3){
       if(mode==='repair-always-down')return {ok:false,status:503};
       if(opts.cache!=='reload'){
         if(mode==='repair-gateway')return {ok:false,status:502};
         if(mode==='repair-reset')throw new TypeError('offline')
       }
     }
     if(mode==='repair-retry'&&i===3&&opts.cache!=='reload')return new Response(Buffer.alloc(stride));
     return new Response(parts[i])
   }
 };
 context.top=context.window=context;
 const updates=mode.startsWith('patched')?[[baseId,patchId,delta.length]]:[];
 runInNewContext(code.replace('__CITY_DELTAS__',JSON.stringify(updates)),context);
 if(mode==='failed'){await assert.rejects(ready.promise,/startup failed/);assert.equal(tally.injected,0);return tally}
 await ready.promise;assert.equal(tally.injected,1);assert.equal(tally.valid,true);
 return tally
}
test('real loader reports one final summary through recovery, patch and terminal failure',async t=>{
 const m=packageMetrics(sha,()=>{});t.after(()=>m.close());
 for(const [mode,expected] of Object.entries({
   good:{handshake:1,host:1,received:parts.length,peerBytes:asset.length,peerOk:1},
   recover:{retried:2,corrupt:1,peerOk:1},none:{none:1,peerFail:1,fullOk:1},
   silent:{signalTimeout:1,fallback:1},patched:{patchOk:1,patchBytes:delta.length},
   'no-candidate':{noCandidate:1,directFail:1,fullOk:1},
   'patched-bad':{patchFail:1,fullOk:1},'repair-retry':{repairRetry:1,gaps:6,repairOk:1},
   'repair-unavailable':{repairFail:1,fallback:1,fullOk:1},
   failed:{fail:1,fullFail:2,retry:1},'no-report':{ok:1}
 })){
   const result=await boot(mode);
   assert.equal(result.reports,1);assert.equal(result.credentials,'omit');
   assert.equal(m.accept('test',result.report),204);
   for(const [field,n] of Object.entries(expected))assert.equal(result.report.counts[field],n,mode+' '+field)
 }
});
test('default and data-saver use the unchanged server path, with no handshakes or probes',async()=>{
 for(const mode of ['default','metered']){
   const r=await boot(mode);
   assert.equal(r.http,1);assert.equal(r.handshakes+r.rtc+r.lookup,0)
 }
});
test('the two HTTPS release origins have pinned STUN, other origins stay local',async()=>{
 for(const [origin,expected] of [
   ['https://tfgta.com','stun:tfgta.com:3478'],
   ['https://shrjy.pangruitao.com','stun:shrjy.pangruitao.com:3478'],
   ['https://tfgta.com.invalid'],['https://tfgta.com:8443'],['http://tfgta.com'],['http://127.0.0.1']
 ]){
   const r=await boot('good',origin);
   assert.equal(r.stun,expected);assert.equal(r.http,0)
 }
});
test('an unused donor can re-list twice within the original interval and closing the switch cancels retries',async()=>{
 const source=loader('peer-distribution.js').replace('__PACKAGE_STRIDE__',stride)
   .replace('__PACKAGE_PARTS__',JSON.stringify(hashes))+'\ncreatePackagePeers(input)';
 for(const mode of ['reconnect','disable','expired']){
   let now=0,n=0;
   const timers=new Map(),sockets=[],taps={};
   class WS{
     constructor(){sockets.push(this);queueMicrotask(()=>this.onopen())}
     send(data){
       assert.equal(JSON.parse(data).kind,'seed');
       this.onmessage({data:'{"kind":"ready"}'})
     }
     close(){}
   }
   const context={
     input:{size:asset.length,sha,src:file,cached:async()=>asset,matches:async()=>true},
     isSecureContext:true,RTCPeerConnection:class{},WebSocket:WS,HTMLDialogElement:class{},
     location:new URL('https://test.invalid/'),navigator:{},crypto:webcrypto,CompressionStream,
     DecompressionStream,performance:{now:()=>now},localStorage:{getItem:()=>'1',setItem(){}},
     setTimeout(fn,ms){timers.set(++n,{fn,at:now+ms});return n},clearTimeout(id){timers.delete(id)},
     addEventListener(){},document:{getElementById:()=>({append(){}}),createElement:()=>({}),querySelectorAll:()=>[],
       addEventListener:(k,fn)=>{taps[k]=fn}}
   };
   context.top=context.window=context;
   const donor=runInNewContext(source,context);
   async function next(){
     assert.equal(timers.size,1);
     const [id,{fn,at}]=timers.entries().next().value;
     now=at;timers.delete(id);fn();await new Promise(done=>setImmediate(done))
   }
   async function lose(){
     sockets.at(-1).onclose();await new Promise(done=>setImmediate(done))
   }
   donor.loaded(asset);donor.ready();await next();
   assert.equal(sockets.length,1);
   if(mode==='expired')await next();
   else{
     await lose();assert.equal(timers.size,1);
     if(mode==='disable')taps.click({target:{closest:()=>true},preventDefault(){},stopImmediatePropagation(){}});
     else{
       for(let i=2;i<=3;i++){
         await next();assert.equal(sockets.length,i);
         assert.equal(timers.values().next().value.at,1200300);
         await lose()
       }
     }
   }
   assert.equal(timers.size,0)
 }
});
test('verified package cache or peer avoids the HTTP body, only verified downloads enter cache',async()=>{
 const cached=await boot('cached');assert.equal(cached.http+cached.handshakes+cached.saved,0);
 const peer=await boot('good');assert.equal(peer.http,0);assert.equal(peer.rtc,1);assert.equal(peer.saved,1)
});
test('a cached older build uses the official patch before any package matchmaking',async()=>{
 const r=await boot('patched');
 assert.equal(r.patch,1);assert.equal(r.http+r.handshakes+r.rtc+r.repair.length,0);
 assert.equal(r.saved,1)
});
test('offline, timeout, cancellation, malformed data, gzip expansion and digest failures use a verified HTTP body',async()=>{
 for(const mode of ['none','silent','cut','cancel','over','short','wrong','bad-gzip','expand','corrupt']){
   const r=await boot(mode);
   assert.equal(r.handshakes,1,mode);assert.equal(r.http,1,mode);assert.equal(r.saved,0,mode)
 }
});
test('work is shared by three peers; the faster supplier earns more requests',async()=>{
 const r=await boot('speed');
 assert.equal(r.rtc,3);assert.equal(r.http+r.repair.length,0);
 assert.ok(r.requests.every(a=>a.length>0));assert.ok(r.requests[2].length>r.requests[0].length);
 assert.deepEqual(r.requests.flat().sort(),parts.map((_,i)=>i))
});
test('one disconnected and one corrupt supplier are replaced by the working peer',async()=>{
 const r=await boot('recover');
 assert.equal(r.http+r.repair.length,0);
 assert.deepEqual(r.requests[2].sort(),parts.map((_,i)=>i))
});
test('only missing segments are repaired; a stale HTTP segment is retried once before fallback',async()=>{
 const r=await boot('partial');
 assert.equal(r.http,0);
 assert.deepEqual(r.repair.sort(),[3,4,5,6,7,8]);
 const late=await boot('late-drop');
 assert.equal(late.http,0);assert.deepEqual(late.repair.sort(),[7,8]);
 const retry=await boot('repair-retry');
 assert.equal(retry.http,0);assert.deepEqual(retry.repair.sort(),[3,3,4,5,6,7,8]);
 const cancel=await boot('cancel-partial');
 assert.equal(cancel.http,0);assert.equal(cancel.saved,0);assert.deepEqual(cancel.repair.sort(),[1,2,3,4,5,6,7,8]);
 const unavailable=await boot('repair-unavailable');
 assert.equal(unavailable.http,1);assert.equal(unavailable.saved,0)
});
test('one transient HTTP repair failure retries only that segment, repeated failures use the main package',async()=>{
 for(const mode of ['repair-gateway','repair-reset']){
   const r=await boot(mode);
   assert.equal(r.http,0);assert.deepEqual(r.repair.sort(),[3,3,4,5,6,7,8]);
   const counts=r.report.counts;
   assert.equal(counts.networkFail,1);assert.equal(counts.repairRetry,1);
   assert.equal(counts.repairOk,1);assert.equal(counts.peerOk,1)
 }
 const bad=await boot('repair-always-down');
 assert.equal(bad.http,1);assert.equal(bad.saved,0);assert.equal(bad.repair.filter(i=>i===3).length,2);
 assert.equal(bad.report.counts.repairFail,1);assert.equal(bad.report.counts.fullOk,1)
});
