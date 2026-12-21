// SHRJY_FIXTURE=.../tests/online-stun.mjs node tests/online-game.mjs custom [--mapped]
// Two independent local WebView2 profiles. Without --mapped, loopback
// cannot authorize public candidates. With --mapped, independently learn
// the machine's egress from our own STUN socket, never from client SDP.
import assert from 'node:assert/strict';
import {createSocket} from 'node:dgram';
import {randomBytes} from 'node:crypto';
import {bindIceSource,roomStun} from '../hosting/online/ice-policy.mjs';

export async function firstPartyMapping(){
 const m=/^stun:([^:/]+):(\d+)$/.exec(roomStun);
 if(!m)throw Error('invalid first-party STUN endpoint');
 const cookie=0x2112a442,req=Buffer.alloc(20);
 req.writeUInt16BE(1);req.writeUInt32BE(cookie,4);randomBytes(12).copy(req,8);
 const socket=createSocket('udp4');
 return new Promise((resolve,reject)=>{
  let closed=false;
  function finish(ip){
   if(closed)return;
   closed=true;clearTimeout(timer);clearTimeout(retry);
   try{socket.close()}catch{}
   if(ip)resolve(ip);else reject(Error('first-party UDP mapping unavailable'))
  }
  const timer=setTimeout(()=>finish(),4100);
  const retry=setTimeout(()=>{if(!closed&&connected)socket.send(req)},1550);
  let connected=false;
  socket.on('error',()=>finish());
  socket.on('message',msg=>{
   if(msg.length<32||msg.readUInt16BE(0)!==0x0101||msg.length!==msg.readUInt16BE(2)+20||
      !msg.subarray(4,20).equals(req.subarray(4,20)))return;
   for(let i=20;i+4<=msg.length;){
    const kind=msg.readUInt16BE(i),n=msg.readUInt16BE(i+2);
    if(i+4+n>msg.length)return;
    if(kind===0x20&&n===8&&msg[i+5]===1){
     const ip=Buffer.alloc(4);ip.writeUInt32BE((msg.readUInt32BE(i+8)^cookie)>>>0);
     return finish([...ip].join('.'))
    }
    i+=4+((n+3)&~3)
   }
  });
  socket.connect(+m[2],m[1],()=>{if(!closed){connected=true;socket.send(req)}})
 })
}

export default async function check({srv,auth,launch,wait,until,origin,exit}){
 assert.match(origin,/^http:\/\/127\.0\.0\.1:\d+$/);
 assert.equal(srv.http.address().address,'127.0.0.1');
 const mapped=process.argv.includes('--mapped'),egress=mapped?await firstPartyMapping():null;
 const zone=srv.r.ctx.modules.zone,handle=zone.handle,counts={consent:0,offer:0,answer:0,generated:0,delivered:0};
 // Compare endpoint sets in memory for each exact offer/answer. Never put
 // addresses, generation ids or descriptions into a log or assertion.
 const paths=s=>new Set((s||'').split(/\r?\n/).filter(x=>x.startsWith('a=candidate:')&&/ typ srflx(?:\s|$)/i.test(x))
  .map(x=>x.split(/ +/).slice(4,6).join(':')));
 let valid=true;
 zone.handle=(p,m)=>{
  if(m.t==='zone.signal'&&['consent','offer','answer'].includes(m.kind)){
   counts[m.kind]++;
   if(m.kind==='consent'&&mapped&&p.ws?._socket?.remoteAddress==='127.0.0.1')bindIceSource(p.ws,egress);
   if(m.kind!=='consent'){
    const sent=paths(m.sdp),to=p.meshLinks.get(m.to)?.ws,send=to?.send;
    counts.generated+=sent.size;
    if(send){
     to.send=function(raw,...args){
      if(typeof raw==='string'&&raw.includes('"zone.signal"')){
       const out=JSON.parse(raw);
       if(out.from===p.slot&&out.kind===m.kind&&out.id===m.id){
        const got=paths(out.sdp);counts.delivered+=got.size;
        if(mapped?[...got].some(path=>!sent.has(path))||got.size!==sent.size:got.size>0)valid=false
       }
      }
      return send.call(this,raw,...args)
     };
     try{return handle(p,m)}finally{to.send=send}
    }
   }
  }
  return handle(p,m)
 };
 const report='window.parkOnline.mesh.report().links';
 const peer=until(report+'.some(x=>x.ice&&x.mode==="direct")');
 const read='["stunPath",'+report+'.map(({mode,ice,localReflexive,remoteReflexive,selected})=>({mode,ice,localReflexive,remoteReflexive,selected}))]';
 try{
  const logs=await Promise.all([1,2].map(i=>launch('stun'+i,[...auth(i),peer,wait(550),read,wait(2500),...exit],930,535)));
  const facts=logs.map(text=>{
   const line=text.split(/\r?\n/).find(v=>v.startsWith('["stunPath",'));
   return line&&JSON.parse(line)[1][0]
  });
  console.log('First-party ICE',JSON.stringify({mapped,counts,facts}));
  assert.ok(counts.consent>=2&&counts.offer>0&&counts.answer>0);
  // A writable host pair may end gathering at the answerer before the
  // STUN reply. Require every generated mapping to reach exactly its peer.
  for(const [i,f] of facts.entries()){
   assert.equal(f.mode,'direct');assert.equal(f.ice,true);
   assert.equal(f.remoteReflexive,mapped&&facts[1-i].localReflexive)
  }
  assert.ok(valid);
  assert.equal(counts.delivered,mapped?counts.generated:0);
  if(mapped)assert.ok(counts.generated>=1&&facts.some(f=>f.localReflexive))
 }finally{zone.handle=handle}
}
