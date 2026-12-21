// WebRTC data channels only. This file stays on the room host. No request
// logs, member records, or mesh reports contain SDP, ICE credentials or IPs.
import {isIPv4,isIPv6} from 'node:net';
export const roomStun='stun:tfgta.com:3478';
const oldRoomStun='stun:shrjy.pangruitao.com:3478';
const legacy=new WeakSet();
// Older pages pin their original discovery endpoint. Select a known value
// per client, even when both domains take part in one exchange.
export const stunFor=ws=>legacy.has(ws)?oldRoomStun:roomStun;
const sources=new WeakMap();
function local4(ip){
 const [a,b]=ip.split('.').map(Number);
 return a===10||a===172&&b>=16&&b<=31||a===192&&b===168||a===100&&b>=64&&b<128
}
function public4(ip){
 if(!isIPv4(ip)||local4(ip))return false;
 const [a,b,c]=ip.split('.').map(Number);
 return a>0&&a<224&&a!==127&&!(a===169&&b===254)&&
  !(a===192&&(b===0&&(c===0||c===2)||b===88&&c===99))&&
  !(a===198&&(b===18||b===19||b===51&&c===100))&&!(a===203&&b===0&&c===113)
}
const native=s=>typeof s==='string'?s.replace(/^::ffff:/i,''):'';
// Proxy input is supplied only by the production site, behind the nginx
// location which replaces X-Real-IP. Never treat loopback as a WAN proof.
export function bindIceSource(ws,remote,forwarded,origin){
 if(origin==='https://shrjy.pangruitao.com')legacy.add(ws);
 const peer=native(remote);
 const ip=peer==='127.0.0.1'||peer==='::1'?native(forwarded):peer;
 if(!public4(ip))return;
 sources.set(ws,ip);ws.once?.('close',()=>sources.delete(ws))
}
// Keep admission separate so a second egress can later use a short-lived
// attestation by the STUN service. A user-supplied address is never proof.
function mapped(ws,ip,port){
 return port>=1024&&sources.get(ws)===ip
}
function hostAddress(ip){
 if(isIPv4(ip))return local4(ip);
 if(isIPv6(ip))return /^(?:fc|fd|fe[89ab])/i.test(ip);
 return /^(?=.{1,78}$)[a-z0-9][a-z0-9_-]*\.local\.?$/i.test(ip)
}
const decimal=(s,max)=>/^\d{1,10}$/.test(s)&&Number(s)<=max;
// false = malformed description, '' = omit a disallowed route but keep
// any viable LAN path. Strip ICE related addresses and network identifiers.
function candidate(line,ws,approved){
 const [foundation,component,transport,priority,ip,port,typ,kind,...rest]=line.slice(12).trim().split(/ +/);
 const proto=transport?.toLowerCase();
 if(!/^[a-z0-9+\/_.-]{1,64}$/i.test(foundation)||component!=='1'||!['udp','tcp'].includes(proto)||
    !decimal(priority,0xffffffff)||+priority<1||!decimal(port,65535)||+port<1||typ!=='typ'||
    !['host','srflx'].includes(kind)||rest.length%2||rest.length>24)return false;
 let tcp='';
 for(let i=0;i<rest.length;i+=2){
  const key=rest[i],val=rest[i+1];
  if(key==='tcptype'){
   if(tcp||proto!=='tcp'||!['active','passive','so'].includes(val))return false;
   tcp=' tcptype '+val
  }else if(key==='raddr'){
   if(!isIPv4(val)&&!isIPv6(val)&&!hostAddress(val))return false
  }else if(key==='rport'){
   if(!decimal(val,65535))return false
  }else if(key==='ufrag'){
   if(!/^[a-zA-Z0-9+\/_-]{1,256}$/.test(val))return false
  }else if(!['generation','network-id','network-cost'].includes(key)||!decimal(val,0xffffffff))return false
 }
 if(proto==='tcp'&&!tcp)return false;
 if(kind==='srflx'){
  if(proto!=='udp')return false;
  if(!approved||!mapped(ws,ip,+port))return ''
 }else if(!hostAddress(ip)&&!(approved&&mapped(ws,ip,+port)))return '';
 if(+port<1024&&!(+port===9&&tcp===' tcptype active'))return '';
 return 'a=candidate:'+foundation+' 1 '+proto+' '+priority+' '+ip+' '+port+' typ '+kind+
  (kind==='srflx'?' raddr 0.0.0.0 rport 0':tcp)
}
export function dataSignal(sdp,kind,ws,approved){
 if(typeof sdp!=='string'||sdp.length>7600||!sdp.startsWith('v=0')||/[^\x20-\x7e\r\n]/.test(sdp))return;
 const out=[],seen=new Set(),paths=new Set();
 let count=0,srflx=0,media=false;
 for(const raw of sdp.split(/\r?\n/)){
  if(!raw)continue;
  if(raw.length>768||raw.includes('\r')||out.length>72)return;
  let line=raw.trimEnd(),key=line.split(/[:=]/,1)[0];
  if(line.startsWith('a=candidate:')){
   if(!media||++count>24)return;
   const safe=candidate(line,ws,approved);
   if(safe===false)return;
   if(!safe||paths.has(safe))continue;
   if(safe.includes(' typ srflx ')&&++srflx>4)continue;
   if(paths.size>=16)continue;
   paths.add(safe);out.push(safe);continue
  }
  if(line.startsWith('m=')){
   if(media||!/^m=application \d{1,5} (?:UDP\/)?DTLS\/SCTP (?:webrtc-datachannel|\d{1,5})$/i.test(line))return;
   media=true;line=line.replace(/^m=application \d+/,'m=application 9')
  }else if(line.startsWith('a=')){
   const value=line.slice(2);key=value.split(':',1)[0];
   if(key==='ice-ufrag'||key==='ice-pwd'){
    const txt=value.slice(key.length+1);
    if(!/^[A-Za-z0-9+\/_-]{4,256}$/.test(txt)||key==='ice-pwd'&&txt.length<22)return
   }else if(key==='fingerprint'){
    const f=/^fingerprint:sha-(256|384|512) ((?:[0-9A-F]{2}:){31,63}[0-9A-F]{2})$/i.exec(value);
    if(!f||f[2].length!==Number(f[1])*3/8-1)return
   }else if(key==='setup'){
    if(kind==='offer'?value!=='setup:actpass':!/^setup:(?:active|passive)$/.test(value))return
   }else if(key==='mid'||key==='group'){
    if(!/^(?:mid:|group:BUNDLE )[a-zA-Z0-9_.-]{1,48}$/.test(value))return
   }else if(key==='sctp-port'||key==='sctpmap'){
    if(!media||!(/^(?:sctp-port:\d{1,5}|sctpmap:\d{1,5} webrtc-datachannel(?: \d{1,6})?)$/i.test(value)))return;
    key='sctp'
   }else if(key==='ice-options'){
    if(!/^ice-options:(?:trickle|renomination)(?: (?:trickle|renomination))?$/.test(value))continue
   }else if(key==='max-message-size'){
    if(!/^max-message-size:\d{1,10}$/.test(value))return
   }else if(key==='msid-semantic'){line='a=msid-semantic: WMS'}
   else if(value==='sendrecv'||value==='extmap-allow-mixed'){
    // Gecko emits these defaults at both the session and media levels.
    // Do not extend this rule to credentials, fingerprints or candidates.
    if(media)key='data:'+key
   }else if(value!=='end-of-candidates')continue
  }else if(/^o=\S{1,80} \d{1,24} \d{1,24} IN IP[46] \S+$/.test(line)){
   line=line.replace(/ IN IP[46] \S+$/,' IN IP4 127.0.0.1')
  }else if(/^c=IN IP[46] \S+$/.test(line)){line='c=IN IP4 0.0.0.0'}
  else if(line!=='v=0'&&line!=='s=-'&&line!=='t=0 0')return;
  if(seen.has(key))return;
  seen.add(key);out.push(line)
 }
 if(!paths.size||!['v','o','s','t','m','c','ice-ufrag','ice-pwd','fingerprint','setup','sctp'].every(k=>seen.has(k)))return;
 return out.join('\r\n')+'\r\n'
}
