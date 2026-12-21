// Self-hosted WebRTC discovery. RFC 8489 Binding over UDP/IPv4 only.
// No authentication records, TURN, relay allocation, alternate endpoints,
// address-change requests, IP logs, or dependency on an active game room.
import {createSocket} from 'node:dgram';
import {crc32} from 'node:zlib';
import {isIPv4} from 'node:net';
import {pathToFileURL} from 'node:url';

const magic=0x2112a442,mask=0x5354554e;
function fingerprint(buf,end){
 return (crc32(buf.subarray(0,end))^mask)>>>0
}
export function response(data,address,port){
 if(data.length<20||data.length>512||data.readUInt16BE(0)!==1||
    data.readUInt32BE(4)!==magic||data.readUInt16BE(2)!==data.length-20||
    (data.length&3)||!Number.isInteger(port)||port<1024||port>65535||!isIPv4(address))return;
 let fp=false;
 for(let p=20;p<data.length;){
   const type=data.readUInt16BE(p),n=data.readUInt16BE(p+2),next=p+4+((n+3)&~3);
   if(next>data.length)return;
   if(type===0x8028){
     if(n!==4||next!==data.length||data.readUInt32BE(p+4)!==fingerprint(data,p))return;
     fp=true
   }else if(type<0x8000&&type!==0x0026)return; // Unauthenticated Binding, optional padding
   p=next
 }
 const [a,b,c,d]=address.split('.').map(Number);
 if(!a||a>=224||a===169&&b===254)return;
 const reply=Buffer.alloc(fp?40:32);
 reply.writeUInt16BE(0x0101,0);reply.writeUInt16BE(reply.length-20,2);
 data.copy(reply,4,4,20);
 reply.writeUInt16BE(0x0020,20);reply.writeUInt16BE(8,22);reply[25]=1;
 reply.writeUInt16BE(port^(magic>>>16),26);
 reply.writeUInt32BE(((a<<24|b<<16|c<<8|d)^magic)>>>0,28);
 if(fp){reply.writeUInt16BE(0x8028,32);reply.writeUInt16BE(4,34);reply.writeUInt32BE(fingerprint(reply,32),36)}
 return reply
}
// Limit aggregate responses as well as hot NATs. Track at most one minute of
// senders, never save their addresses. No unbounded datagram backlog.
export function gate(){
 const recent=new Map(),total={t:0,left:320};
 let nextSweep=0;
 function spend(b,t,rate,capacity){
   b.left=Math.min(capacity,b.left+Math.max(0,t-b.t)*rate/1000);
   b.t=t;
   if(b.left<1)return false;
   b.left--;return true
 }
 return (ip,now)=>{
   if(now>=nextSweep){
     nextSweep=now+5000;
     for(const [key,b]of recent)if(now-b.t>=55000)recent.delete(key)
   }
   let b=recent.get(ip);
   if(!b){
     if(recent.size>=2048||!spend(total,now,200,320))return false;
     b={left:64,t:now};recent.set(ip,b);return spend(b,now,24,64)
   }
   return spend(b,now,24,64)&&spend(total,now,200,320)
 }
}
export function listen(port=3478,host='0.0.0.0'){
 const socket=createSocket('udp4'),accept=gate();
 let out=0;
 socket.on('message',(data,peer)=>{
   if(out>=128||data.length<20||data.length>512||data.readUInt16BE(0)!==1)return;
   const ip=peer.address;
   if(!accept(ip,performance.now()))return;
   const message=response(data,ip,peer.port);
   if(!message)return;
   out++;
   socket.send(message,peer.port,ip,()=>{out--})
 });
 socket.bind({port,address:host,exclusive:true});return socket
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const socket=listen();
 socket.on('error',e=>{console.error('STUN socket',e.code);process.exit(1)});
 socket.once('listening',()=>console.info('STUN Binding UDP/3478 ready'));
 process.once('SIGTERM',()=>socket.close())
}
