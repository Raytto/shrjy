import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {EventEmitter} from 'node:events';
import {webcrypto} from 'node:crypto';
import {bindIceSource,dataSignal,roomStun,stunFor} from '../hosting/online/ice-policy.mjs';
import {exchange} from '../hosting/online/exchange.mjs';
const wireSource=readFileSync(new URL('../hosting/peer-wire.js',import.meta.url),'utf8');
const meshSource=readFileSync(new URL('../hosting/mesh.js',import.meta.url),'utf8');
const here='104.30.10.9',there='104.30.10.10';
const host='a=candidate:2875172019 1 udp 2113937151 203a9286-cfbe-4ed5-bf38-2969cf1030d8.local 49190 typ host generation 0 ufrag a37Q network-cost 999';
const srflx=(ip='104.30.10.9',port=42042)=>'a=candidate:cdA2+P/a 1 UDP 1686052607 '+ip+' '+port+' typ srflx raddr 10.0.0.4 rport 49190 generation 0 ufrag a37Q network-cost 10';
function sdp(role='offer',candidates=[host],extra=[]){
 return ['v=0','o=- 216123456654 2 IN IP4 127.0.0.1','s=-','t=0 0','a=group:BUNDLE 0','a=extmap-allow-mixed',
 'a=msid-semantic: WMS','m=application 43656 UDP/DTLS/SCTP webrtc-datachannel','c=IN IP4 10.0.0.4',
 ...candidates,'a=ice-ufrag:a37Q','a=ice-pwd:abcdefghijklmnopqrstuvwxy','a=ice-options:trickle',
 'a=fingerprint:sha-256 '+Array(32).fill('AA').join(':'),'a=setup:'+(role==='offer'?'actpass':'active'),
 'a=mid:0','a=sctp-port:5000','a=max-message-size:262144',...extra].join('\r\n')+'\r\n'
}
test('Gecko session and data defaults are independent, security attributes stay unique',()=>{
 const ws=fakeSock(here);
 for(const role of ['offer','answer']){
   const desc=sdp(role,[host,srflx()],['a=sendrecv','a=extmap-allow-mixed'])
    .replace('a=group:', 'a=sendrecv\r\na=group:');
   const cleaned=dataSignal(desc,role,ws,true);
   assert.ok(cleaned?.includes(' typ srflx '));
   assert.equal(dataSignal(desc+'a=sendrecv\r\n',role,ws,true),undefined);
   assert.equal(dataSignal(desc+'a=ice-ufrag:another\r\n',role,ws,true),undefined);
   assert.equal(dataSignal(desc+'a=extmap-allow-mixed\r\n',role,ws,true),undefined)
 }
});
function fakeSock(remote,proxy){
 const sock=new EventEmitter();bindIceSource(sock,remote,proxy);return sock
}
function room(){
 const left={slot:1,ws:fakeSock('::ffff:127.0.0.1',here)},right={slot:59,ws:fakeSock(there)};
 const players=new Map(),mail=[];let now=20000;
 const book=exchange({clock:()=>now,send:(p,m)=>mail.push([p,m]),players});
 for(const p of [left,right]){
  Object.assign(p,{hp:80,mesh:true,zones:true,started:10,meshCity:true,zReady:new Set()});
  players.set(p.slot,p);book.fresh(p)
 }
 book.tick(now);
 const messages=mail.splice(0).map(v=>v[1]);
 const id=messages[0].icePairs[59];assert.ok(id&&id===messages[1].icePairs[1]);
 const signal=(p,kind,txt,overrides={})=>{
  const q=p===left?right:left;
  book.handle(p,{t:'zone.signal',kind,to:q.slot,id:kind==='consent'?id:'111111111111',sdp:txt,tag:q.meshTag,grant:id,...overrides})
 };
 return {left,right,mail,messages,id,signal,book,clock:()=>now,tick(ms=700){book.tick(now+=ms)}}
}
test('host and mapped candidates survive only the corresponding public source and pair consent',()=>{
 const wan=fakeSock('127.0.0.1','::ffff:'+here),lan=fakeSock('127.0.0.1'),spoof=fakeSock(there,here);
 const input=sdp('offer',[host,srflx()]);
 const direct=dataSignal(input,'offer',wan,true);
 assert.ok(direct.includes(' typ srflx raddr 0.0.0.0 rport 0'));
 assert.ok(direct.includes('.local ')&&direct.includes(' typ host'));
 assert.ok(!direct.includes('10.0.0.4')&&!direct.includes('network-id')&&!direct.includes('network-cost'));
 assert.ok(direct.includes('c=IN IP4 0.0.0.0')&&direct.includes('m=application 9 '));
 for(const [ws,approved] of [[wan,false],[lan,true],[spoof,true],[fakeSock('127.0.0.1','10.1.2.3'),true],
   [fakeSock('::1',here+', 192.168.1.1'),true],[fakeSock('2001:db8::100'),true]]){
  const local=dataSignal(input,'offer',ws,approved);
  assert.ok(local.includes(' typ host')&&!local.includes(' typ srflx'))
 }
 const shifted=dataSignal(sdp('offer',[host,srflx(there),srflx(here)]),'offer',wan,true);
 assert.ok(!shifted.includes(there)&&shifted.includes(here));
 assert.ok(!dataSignal(sdp('offer',[srflx(there)]),'offer',wan,true));
 wan.emit('close');assert.ok(!dataSignal(input,'offer',wan,true).includes(' typ srflx'))
});
test('data-only SDP supports browser aliases, TCP host types and classic SCTP without accepting arbitrary routes',()=>{
 const ws=fakeSock(here);
 const tcp='a=candidate:af57e-eA+_1 1 tcp 1518280447 172.20.1.4 9 typ host tcptype active generation 0';
 const local=dataSignal(sdp('answer',[host,tcp]).replace('a=sctp-port:5000','a=sctpmap:5000 webrtc-datachannel 1024')
  .replace('UDP/DTLS/SCTP webrtc-datachannel','DTLS/SCTP 5000'),'answer',ws,true);
 assert.ok(local.includes('tcptype active')&&local.includes('sctpmap:5000'));
 const malformed=[sdp('offer',[srflx().replace(' UDP ',' TCP ')]),
  sdp('offer',[srflx().replace('srflx','prflx')]),sdp('offer',[srflx().replace('srflx','relay')]),
  sdp('offer',[host.replace('.local','-untrusted.net')]),sdp('offer',[srflx(here,0)]),
  sdp('offer',[srflx(here,99999)]),sdp('offer',[srflx(here,53)]),
  sdp('offer',[host],['m=video 9 UDP/DTLS/SCTP webrtc-datachannel']),
  sdp('offer',[host],['m=audio 9 UDP/TLS/RTP/SAVPF 0']),
  sdp('offer',[host],['m=application 9 UDP/DTLS/SCTP webrtc-datachannel']),
  sdp().replace('setup:actpass','setup:active'),sdp().replace('ice-pwd','x'),
  sdp().replace('fingerprint','z'),sdp().replace('sctp-port','arbitrary'),
  sdp('offer',[host],['a=candidate:bad']),sdp('offer',Array(26).fill(host)),
  sdp()+'x'.repeat(8000),sdp()+'\u0000'];
 for(const [i,bad] of malformed.entries())assert.ok(!dataSignal(bad,'offer',ws,true),'bad SDP #'+i)
});
test('server waits for both consents, prevents forged answers, restart storms and stale slot incarnations',()=>{
 const {left:a,right:b,book,id,signal,mail,tick}=room();
 signal(a,'consent');signal(a,'consent');assert.equal(mail.length,0);
 signal(a,'offer',sdp('offer',[srflx()]));assert.equal(mail.length,0);
 signal(b,'consent','',{id:'000000000000'});assert.equal(mail.length,0);
 signal(b,'consent');assert.equal(mail.length,2);
 for(const [dst,m] of mail.splice(0))assert.ok(m.kind==='grant'&&m.stun===roomStun&&m.from!==dst.slot&&m.id===id);
 signal(b,'consent');signal(a,'consent');assert.equal(mail.length,0);
 signal(b,'offer',sdp());signal(b,'answer',sdp('answer'));assert.equal(mail.length,0);
 const raw=sdp('offer',[host,srflx()]);signal(a,'offer',raw);
 assert.equal(mail.length,1);assert.equal(mail[0][0],b);assert.ok(mail[0][1].sdp.includes('srflx'));
 signal(a,'offer',raw);signal(b,'answer',sdp('answer'),{id:'333333333333'});assert.equal(mail.length,1);
 signal(b,'answer',sdp('answer',[host,srflx(there)]));signal(b,'answer',sdp('answer'));
 assert.equal(mail.length,2);assert.ok(mail.at(-1)[1].sdp.includes('srflx'));mail.length=0;
 for(let i=0;i<30;i++)signal(b,'restart','');
 assert.equal(mail.length,1);mail.length=0;
 b.hidden=true;signal(b,'restart','');tick();b.hidden=false;tick();
 assert.ok(mail.findLast(([,m])=>m.t==='zone.links')?.[1].icePairs[1]!==id);
 mail.length=0;signal(a,'consent');signal(b,'consent');signal(a,'offer',raw);
 assert.equal(mail.length,0);
 book.fresh(a);tick();mail.length=0;signal(b,'answer',sdp('answer'));assert.equal(mail.length,0)
});
test('a pre-STUN peer can still exchange only its local offer and answer',()=>{
 const {left:a,right:b,mail,signal}=room();
 signal(a,'consent');signal(a,'offer',sdp('offer',[host,srflx()]));
 signal(b,'answer',sdp('answer'),{grant:undefined});
 assert.equal(mail.length,2);assert.ok(mail.every(([,m])=>m.sdp.includes(' typ host')&&!m.sdp.includes(' typ srflx')))
});
function fakeClient(slot,source,onpost,clock){
 const records=[];
 class RTC{
  constructor(config){
   this.supplied=config;this.iceGatheringState='complete';this.signalingState='stable';this.connectionState='new';
   this.candidate='';records.push(this)
  }
  createDataChannel(){
   return this.pipe={readyState:'connecting',bufferedAmount:0,send(){}}
  }
  async createOffer(){return {type:'offer',sdp:sdp('offer')}}
  async createAnswer(){return {type:'answer',sdp:sdp('answer')}}
  async setLocalDescription(desc){
   this.localDescription=desc;
   this.signalingState=desc.type==='offer'?'have-local-offer':'stable';
   // WebKit-style delivery through the ICE callback, missing in localDescription.
   if(this.supplied.iceServers.length)this.onicecandidate({candidate:{candidate:srflx(source).slice(2)}})
  }
  async setRemoteDescription(desc){
   this.remoteDescription=desc;
   this.signalingState=desc.type==='offer'?'have-remote-offer':'stable'
  }
  async getStats(){
   return new Map([
    ['trace',{type:'transport',selectedCandidatePairId:'pair'}],
    ['pair',{localCandidateId:'me',remoteCandidateId:'you',availableOutgoingBitrate:900000}],
    ['me',{candidateType:'srflx',address:source,port:42042}],
    ['you',{candidateType:'prflx',address:'203.0.113.1',port:48005}]
   ])
  }
  open(){this.pipe.readyState=this.connectionState='open';this.pipe.onopen()}
  close(){this.connectionState='closed'}
 }
 const environment={window:{isSecureContext:true},document:{hidden:false},crypto:webcrypto,RTC,atob,btoa,TextEncoder,
  TextDecoder,setTimeout,clearTimeout,clock};
 const mesh=runInNewContext(wireSource+'\n'+meshSource+'\ncreateParkMesh({RTC,clock})',environment);
 mesh.start(slot,onpost,()=>{});
 return {mesh,records}
}
const settled=()=>new Promise(resolve=>setImmediate(resolve));
test('mixed-origin peers receive independent pinned discovery grants, including older pages',async()=>{
 const {left,right,clock,tick,messages,signal,mail}=room();
 const legacy='stun:shrjy.pangruitao.com:3478';
 assert.equal(roomStun,'stun:tfgta.com:3478');
 bindIceSource(left.ws,'127.0.0.1',here,'https://shrjy.pangruitao.com');
 bindIceSource(right.ws,'127.0.0.1',there,'https://tfgta.com');
 assert.equal(stunFor(left.ws),legacy);assert.equal(stunFor(right.ws),roomStun);
 const c=fakeClient(left.slot,here,()=>true,clock);
 c.mesh.handle(messages[0]);
 signal(left,'consent');signal(right,'consent');
 assert.equal(mail.length,2);
 for(const [to,grant] of mail){
   assert.equal(grant.stun,to===left?legacy:roomStun);
   if(to===left)c.mesh.handle(grant)
 }
 tick(160);c.mesh.tick();await settled();
 assert.equal(c.records.length,1);assert.equal(c.records[0].supplied.iceServers[0].urls,legacy);
 c.mesh.stop()
});
test('two negotiated endpoint clients gather callback-only mapped candidates once and reveal only path classes',async()=>{
 const {left:a,right:b,clock,mail,messages,book,tick}=room();
 const parties=new Map(),events=[];
 for(const [i,p] of [a,b].entries()){
  const c=fakeClient(p.slot,i?there:here,m=>{
   events.push(m.kind);book.handle(p,m);return true
  },clock);
  parties.set(p,c);c.mesh.handle(messages[i]);c.mesh.handle(messages[i])
 }
 assert.deepEqual(events,['consent','consent']);
 assert.equal(mail.length,2);
 tick(160);
 for(const c of parties.values()){c.mesh.tick();assert.equal(c.records.length,0)}
 for(let i=0;i<6;i++){
  while(mail.length){const [dst,m]=mail.shift();parties.get(dst).mesh.handle(m)}
  tick(135);for(const c of parties.values())c.mesh.tick();await settled()
 }
 assert.deepEqual(events,['consent','consent','offer','answer']);
 for(const [p,c] of parties){
  assert.equal(c.records.length,1);
  const pc=c.records[0];
  assert.equal(pc.supplied.iceServers.length,1);assert.equal(pc.supplied.iceServers[0].urls,roomStun);
  assert.ok(pc.remoteDescription?.sdp.includes(' typ srflx '));pc.open();
  await settled();
  const report=c.mesh.report(),row=report.links[0];
  assert.ok(row.ice&&row.localReflexive&&row.remoteReflexive);
  assert.equal(row.selected,'reflexive');
  const encoded=JSON.stringify(report);
  for(const privateValue of [here,there,'203.0.113.1','42042','48005',roomStun,'candidate:',p.meshTag,messages[0].list[0][2],messages[0].icePairs[59]])
    assert.ok(!encoded.includes(privateValue),'private field present in report');
  c.mesh.stop();assert.equal(pc.connectionState,'closed');assert.equal(c.mesh.report().links.length,0)
 }
});
test('ungranted, mismatched or third-party configurations never cause STUN, LAN-only connection keeps working',async()=>{
 for(const legacy of [false,true]){
  const {left,right,clock,tick,messages,id}=room(),events=[];
  const c=fakeClient(left.slot,here,m=>{events.push(m.kind);return true},clock);
  if(legacy)delete messages[0].ice;
  c.mesh.handle(messages[0]);
  for(const [stamp,url] of [[id,'stun:untrusted.invalid:3478'],['not-a-grant',roomStun]]){
   c.mesh.handle({t:'zone.signal',kind:'grant',id:stamp,stun:url,tag:right.meshTag,from:right.slot})
  }
  tick(780);c.mesh.tick();await settled();
  assert.equal(c.records.length,1);assert.equal(c.records[0].supplied.iceServers.length,0);
  assert.deepEqual(events,legacy?['offer']:['consent','offer']);
  const info=c.mesh.report().links[0];assert.ok(!info.ice&&!info.localReflexive);c.mesh.stop()
 }
});
