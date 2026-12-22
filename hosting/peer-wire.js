// Data only. A room-assigned pair can negotiate the first-party STUN
// endpoint; an older room or peer keeps the LAN-only configuration.
function parkPeerWire({self,post,clock,receive,closed,opened,RTC}){
 const endpoints=['stun:tfgta.com:3478','stun:shrjy.pangruitao.com:3478'];
 const nonce=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>v.toString(16).padStart(2,'0')).join('');
 const notify=(o,kind,id,sdp='')=>post({t:'zone.signal',to:o.slot,tag:o.tag,id,kind,sdp,
   ...(o.iceId?{grant:o.iceId}:{})});
 function authorize(o,generation){
   const id=typeof generation==='string'&&/^[a-f\d]{12}$/.test(generation)?generation:'';
   if(o.iceId===id)return;
   if(o.iceId&&o.pc)stop(o);
   o.iceId=id;o.ice=false;o.stun='';o.grantUntil=0;
   if(id){
     o.grantUntil=clock()+650;
     if(!notify(o,'consent',id))o.grantUntil=0
   }
 }
 function stop(o,backoff=false){
   if(o.pc){
     const pc=o.pc;
     o.pc=o.pipe=null;
     pc.onconnectionstatechange=pc.onicegatheringstatechange=pc.onicecandidate=null;
     o.localReflexive=o.remoteReflexive=false;o.selected='unknown';
     pc.close();closed(o)
   }
   if(backoff){
     o.fail=Math.min(5,(o.fail||0)+1);
     o.retry=clock()+Math.min(23500,950*2**(o.fail-1))+Math.random()*320
   }
 }
 function channel(o,id){
   const pc=o.pc=new RTC({iceServers:o.ice?[{urls:o.stun}]:[],bundlePolicy:'max-bundle'});
   o.id=id;o.request=clock();
   // With no other streams, a negotiated channel also avoids a separate
   // in-band open handshake. Snapshots supersede one another.
   const pipe=o.pipe=pc.createDataChannel('park.v1',{negotiated:true,id:0,ordered:false,maxRetransmits:0});
   pipe.binaryType='arraybuffer';
   pc.onconnectionstatechange=()=>{
     if(o.pc!==pc)return;
     if(['failed','closed'].includes(pc.connectionState))stop(o,true);
     else if(pc.connectionState==='disconnected')closed(o)
   };
   pipe.onerror=pipe.onclose=()=>{if(o.pc===pc)stop(o,true)};
   pipe.onopen=()=>{
     if(o.pc!==pc)return;
     o.fail=0;opened(o);
     // Only report transport classes and a coarse send capacity. Never
     // retain addresses, ports, raw SDP, ICE passwords or stats reports.
     inspect(o)
   };
   pipe.onmessage=e=>{
     if(o.pc!==pc)return;
     if(typeof e.data==='string'&&e.data.length<23500)receive(o,e.data);
     else if(e.data instanceof ArrayBuffer&&e.data.byteLength<=16384)receive(o,new Uint8Array(e.data))
   };
   return pc
 }
 async function inspect(o){
   const pc=o.pc;
   if(!pc?.getStats)return;
   o.statsAt=clock();
   try{
     const report=await pc.getStats();
     if(o.pc!==pc)return;
     let found;
     report.forEach(s=>{
       if(s.type==='transport'&&s.selectedCandidatePairId)found=report.get(s.selectedCandidatePairId)
     });
     if(!found)report.forEach(s=>{if(s.type==='candidate-pair'&&s.nominated&&s.state==='succeeded')found=s});
     if(!found)return;
     const near=report.get(found.localCandidateId),remote=report.get(found.remoteCandidateId);
     o.host=near?.candidateType==='host'&&remote?.candidateType==='host';
     o.selected=o.host?'host':[near,remote].some(s=>['srflx','prflx'].includes(s?.candidateType))?'reflexive':'unknown';
     o.uplink=Number.isFinite(found.availableOutgoingBitrate)?Math.round(found.availableOutgoingBitrate/8):0
   }catch{}
 }
 const reflected=s=>typeof s==='string'&&/ typ srflx(?:\s|$)/i.test(s);
 async function negotiate(o,id,sdp){
   if(o.pc)stop(o);
   let pc;
   try{
     pc=channel(o,id);
     if(sdp){
       o.remoteReflexive=reflected(sdp);
       await pc.setRemoteDescription({type:'offer',sdp})
     }
     if(o.pc!==pc)return;
     const extra=new Set();
     pc.onicecandidate=event=>{
       const c=event.candidate?.candidate;
       if(c?.startsWith('candidate:')&&extra.size<24)extra.add('a='+c)
     };
     await pc.setLocalDescription(await (sdp?pc.createAnswer():pc.createOffer()));
     if(o.pc!==pc)return;
     // Bundle a single description per direction. A slow DNS/UDP path
     // must not hold a working LAN route indefinitely.
     if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
       const done=()=>{clearTimeout(timer);pc.onicegatheringstatechange=null;resolve()};
       const timer=setTimeout(done,o.ice?1850:1600);
       pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')done()}
     });
     if(o.pc!==pc)return;
     pc.onicecandidate=null;
     const d=pc.localDescription;
     if(!d?.sdp)return stop(o,true);
     const lines=d.sdp.split(/\r?\n/).filter(Boolean);
     for(const line of lines)if(line.startsWith('a=candidate:'))extra.add(line);
     const clean=lines.filter(l=>!l.startsWith('a=candidate:')&&l!=='a=end-of-candidates');
     for(const line of extra){
       if(/ typ host(?:\s|$)/i.test(line))clean.push(line);
       else if(o.ice&&reflected(line)&&/^\S+ 1 udp \d+ \d+\.\d+\.\d+\.\d+ /i.test(line)){
         clean.push(line.replace(/ raddr \S+ rport \d+/i,' raddr 0.0.0.0 rport 0'))
       }
     }
     if(lines.includes('a=end-of-candidates'))clean.push('a=end-of-candidates');
     const desc=clean.join('\r\n')+'\r\n';
     o.localReflexive=reflected(desc);
     if(!desc.includes('a=candidate:')||!notify(o,d.type,id,desc))stop(o,true)
   }catch{if(o.pc===pc||!o.pc)stop(o,true)}
 }
 async function signal(o,m){
   if(!o||m.tag!==o.tag)return;
   if(m.kind==='grant'){
     if(o.iceId&&m.id===o.iceId&&endpoints.includes(m.stun)){o.ice=true;o.stun=m.stun;o.grantUntil=0}
     return
   }
   if(m.grant!=null&&m.grant!==o.iceId||reflected(m.sdp)&&(!o.ice||m.grant!==o.iceId))return;
   if(m.kind==='offer'&&o.slot<self){
     if(o.id===m.id||clock()-(o.incoming??-5000)<550)return;
     o.incoming=clock();negotiate(o,m.id,m.sdp)
   }else if(m.kind==='answer'&&o.slot>self&&o.id===m.id&&o.pc?.signalingState==='have-local-offer'){
     const pc=o.pc;
     try{o.remoteReflexive=reflected(m.sdp);await pc.setRemoteDescription({type:'answer',sdp:m.sdp})}
     catch{if(o.pc===pc)stop(o,true)}
   }else if(m.kind==='restart'&&self<o.slot&&clock()-o.request>1700){
     stop(o);o.retry=clock()
   }
 }
 function tick(o,t){
   if(o.pipe?.readyState==='open'){
     if(t-(o.statsAt||0)>6500)inspect(o);
     return
   }
   if(o.pc&&t-o.request>5200)stop(o,true);
   if(!o.pc&&t>=o.retry&&!(t<o.grantUntil)){
     if(o.slot>self)negotiate(o,nonce());
     else if(t-o.request>7500){notify(o,'restart',nonce());o.request=t;o.retry=t+9000}
   }
 }
 function send(o,raw,limit=57344){
   if(!o?.pipe||o.pipe.readyState!=='open'||o.pipe.bufferedAmount>limit||raw.length>22800)return false;
   try{o.pipe.send(raw);return true}catch{return false}
 }
 return {send,signal,tick,stop,authorize}
}
