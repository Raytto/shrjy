// Hosted package delivery. Street state sync uses a separate channel.
function createPackagePeers({size,sha,src,cached,matches,update,mb,hit=()=>{}}){
 if(!window.isSecureContext||!window.RTCPeerConnection||!window.WebSocket||
    !window.CompressionStream||!window.DecompressionStream||!window.crypto?.subtle||
    window!==window.top)return;
 const store='shrjy-verified-package-v1',block=16384,limit=12*1024*1024;
 const choose=(zh,en)=>window.parkLanguage?.en?en:zh;
 const mobile=window.parkMobileDevice??(/Android|iPhone|iPod|iPad|IEMobile/i.test(navigator.userAgent)||
   navigator.userAgentData?.mobile===true||navigator.maxTouchPoints>1&&navigator.platform==='MacIntel');
 const network=navigator.connection||navigator.webkitConnection||navigator.mozConnection;
 // effectiveType describes throughput. In particular "4g" is not evidence
 // of either a cellular or a Wi-Fi transport. Unknown mobile networks use HTTPS.
 let away=false,active,started=false,pending=false,verified,redial,retry=0;
 const eligible=()=>!away&&navigator.onLine!==false&&(!mobile||network?.type==='wifi');
 function stop(){
   clearTimeout(redial);active?.('cancelled')
 }
 function connection(){
   if(eligible())offer();else stop()
 }
 addEventListener('pagehide',()=>{away=true;stop()});
 addEventListener('pageshow',()=>{away=false;connection()});
 addEventListener('offline',stop);addEventListener('online',connection);
 network?.addEventListener?.('change',connection);
 connection();

 // One slot per recipient, not per chunk. A read/write transaction serializes
 // simultaneous tabs and keeps the same rolling window across reloads.
 // Keep two timestamps only, with no account, address or device identifier.
 function quota(claim){
   return new Promise((resolve,reject)=>{
     const open=indexedDB.open('shrjy-package-rate',1);
     open.onupgradeneeded=()=>open.result.createObjectStore('uploads');
     open.onerror=open.onblocked=()=>reject(Error('storage'));
     open.onsuccess=()=>{
       const db=open.result;
       try{
         const tx=db.transaction('uploads','readwrite'),table=tx.objectStore('uploads');
         const get=table.get('times');
         let delay;
         get.onsuccess=()=>{
           const now=Date.now(),times=(get.result||[]).filter(t=>Number.isFinite(t)&&t>now-60000);
           delay=times.length>=2?Math.min(60000,times[0]+60000-now):0;
           if(!delay&&claim&&eligible()){times.push(now);table.put(times,'times')}
         };
         tx.oncomplete=()=>resolve(delay);
         tx.onabort=()=>reject(Error('storage'))
       }catch(e){reject(e)}
       finally{db.close()}
     }
   })
 }

 // The trusted shell gives us byte offsets and hashes. Peers can only ask
 // for numbered parts of the already-verified package, once each.
 const stride=__PACKAGE_STRIDE__,hashes=__PACKAGE_PARTS__;
 if(hashes.length!==Math.ceil(size/stride))throw Error('parts');
 const rowLength=i=>Math.min(stride,size-stride*i);
 function frame(data){
   if(typeof data!=='string'||data.length>72)throw Error('header');
   const msg=JSON.parse(data);
   if(!Number.isInteger(msg?.part)||msg.part<0||msg.part>=hashes.length)throw Error('part');
   return msg
 }
 async function inflate(pack,length){
   // Small inputs bound the largest inflater write even for malformed data.
   let pos=0,at=0;
   const stream=new ReadableStream({pull(c){
     if(pos>=pack.length)return c.close();
     c.enqueue(pack.subarray(pos,pos+2048));pos+=2048
   }});
   const output=new Uint8Array(length),reader=stream.pipeThrough(new DecompressionStream('gzip')).getReader();
   try{
     for(;;){
       const {done,value}=await reader.read();
       if(done)break;
       if(at+value.length>length)throw Error('overrun');
       output.set(value,at);at+=value.length
     }
   }finally{await reader.cancel().catch(()=>{})}
   if(at!==length)throw Error('incomplete');
   return output
 }
 function transfer(source,jobs,accept){
   return new Promise(resolve=>{
     const links=[],served=new Set();
     let ws,timer,closed=false,listed=false,sent=0,charged=false;
     function finish(reason){
       if(closed)return;
       if(!source&&reason){
         hit(reason);
         if(reason!=='cancelled')for(const l of links)if(!l.dead&&!l.open)hit('directFail')
       }
       closed=true;clearTimeout(timer);
       if(active===finish)active=null;
       for(const link of links)close(link);
       try{ws?.close()}catch{}
       resolve(charged?'served':reason)
     }
     function close(link){
       if(link.dead)return;
       link.dead=true;clearTimeout(link.timer);clearTimeout(link.loop);
       if(link.job)link.job.busy=false;
       link.job=link.buffer=null;
       try{link.pipe?.close()}catch{}
       try{link.pc?.close()}catch{}
     }
     function lose(link,reason='lost'){
       if(closed||link.dead)return;
       if(!source){hit(reason);if(!link.open)hit('directFail')}
       close(link);if(source)finish();else dispatch()
     }
     function expire(link,ms){
       clearTimeout(link.timer);link.timer=setTimeout(()=>lose(link,'timeout'),ms)
     }
     function deadline(ms){clearTimeout(timer);timer=setTimeout(()=>finish(links.length?'timeout':'signalTimeout'),ms)}
     // One outstanding part per link. Faster peers immediately pull another;
     // disconnected or corrupt links surrender their incomplete part.
     function dispatch(){
       if(closed)return;
       if(!eligible())return finish('cancelled');
       const live=links.filter(l=>!l.dead);
       if(!live.length)return finish();
       for(const link of live.filter(l=>l.open&&!l.job).sort((a,b)=>b.speed-a.speed)){
         const job=jobs.find(j=>!j.done&&!j.busy&&j.attempts<3);
         if(!job)break;
         hit('requested');if(job.attempts)hit('retried');
         link.job=job;job.attempts++;job.busy=true;
         link.at=0;link.started=performance.now();
         expire(link,2200);
         try{link.pipe.send(JSON.stringify({part:job.i}))}catch{return lose(link)}
       }
       if(jobs.every(j=>j.done||!j.busy&&j.attempts>=3))finish()
     }
     async function request(link,data){
       const {part}=frame(data);
       if(link.sending||served.has(part))throw Error('duplicate');
       link.sending=true;served.add(part);
       const bytes=source.subarray(stride*part,stride*(part+1));
       const stream=new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'));
       const pack=new Uint8Array(await new Response(stream).arrayBuffer());
       if(link.dead)return;
       if(!eligible()||!pack.length||(sent+=pack.length)>limit)return finish();
       if(!charged){
         if(await quota(true)||!eligible())return finish();
         if(link.dead)return;
         charged=true
       }
       link.pipe.send(JSON.stringify({part,bytes:pack.length}));
       let at=0;
       function pump(){
         if(link.dead)return;
         if(!eligible())return finish('cancelled');
         try{
           // Bound both websocket-independent upload rate and native queue.
           for(let n=0;n<2&&at<pack.length&&link.pipe.bufferedAmount<192*1024;n++){
             const chunk=pack.subarray(at,at+block);
             link.pipe.send(chunk);at+=chunk.length
           }
           if(at<pack.length)link.loop=setTimeout(pump,16);
           else link.sending=false
         }catch{lose(link)}
       }
       pump()
     }
     async function receive(link,data){
       const job=link.job;
       if(!job||link.checking)throw Error('unexpected');
       if(!link.buffer){
         const {part,bytes}=frame(data);
         if(part!==job.i||!Number.isInteger(bytes)||bytes<1||bytes>job.length+65536)throw Error('size');
         link.buffer=new Uint8Array(bytes);
         return
       }
       const pack=link.buffer;
       if(!(data instanceof ArrayBuffer)||data.byteLength!==Math.min(block,pack.length-link.at))throw Error('frame');
       hit('compressedBytes',data.byteLength);
       pack.set(new Uint8Array(data),link.at);link.at+=data.byteLength;
       const elapsed=performance.now()-link.started;
       if(elapsed>4500)throw Error('slow');
       if(link.at!==pack.length)return expire(link,Math.min(1700,4500-elapsed));
       link.checking=true;clearTimeout(link.timer);
       const out=await inflate(pack,job.length);
       if(!await matches(out,hashes[job.i],job.length))return lose(link,'corrupt');
       if(link.dead)return;
       link.speed=job.length/Math.max(1,elapsed);
       link.checking=job.busy=false;link.job=link.buffer=null;
       accept(job,out,links.filter(l=>l.open&&!l.dead).length);
       hit('received');hit('peerBytes',out.length);
       dispatch()
     }
     async function connect(link,sdp){
       link.begin=performance.now();
       const iceServers=location.origin==='https://tfgta.com'?[{urls:'stun:tfgta.com:3478'}]:
         location.origin==='https://shrjy.pangruitao.com'?[{urls:'stun:shrjy.pangruitao.com:3478'}]:[];
       const pc=link.pc=new RTCPeerConnection({iceServers,bundlePolicy:'max-bundle'});
       const pipe=link.pipe=pc.createDataChannel('city.package.1',{negotiated:true,id:0,ordered:true});
       // Some engines expose reflexive candidates only through callbacks.
       // Gather once, then let the same first-party policy as street play
       // validate every route. Never send a client-selected STUN endpoint.
       const candidates=new Set();
       function add(line){
         if(candidates.size>=24||!line.startsWith('a=candidate:'))return;
         if(/ typ host(?:\s|$)/i.test(line))candidates.add(line);
         else if(iceServers.length&&/ typ srflx(?:\s|$)/i.test(line)){
           candidates.add(line.replace(/ raddr \S+ rport \d+/i,' raddr 0.0.0.0 rport 0'))
         }
       }
       pc.onicecandidate=e=>{if(e.candidate?.candidate)add('a='+e.candidate.candidate)};
       expire(link,4600);
       pipe.binaryType='arraybuffer';
       pc.ondatachannel=pipe.onerror=pipe.onclose=()=>lose(link);
       pc.onconnectionstatechange=()=>{if(['closed','failed','disconnected'].includes(pc.connectionState))lose(link)};
       pipe.onmessage=e=>{
         if(link.dead)return;
         (source?request(link,e.data):receive(link,e.data)).catch(e=>lose(link,e.message==='slow'?'timeout':'invalid'))
       };
       pipe.onopen=()=>{
         if(link.dead)return;
         link.open=true;clearTimeout(link.timer);
         if(!source){hit('handshake');hit('handshakeMs',performance.now()-link.begin)}
         if(!source)dispatch()
       };
       if(source)await pc.setRemoteDescription({type:'offer',sdp});
       await pc.setLocalDescription(await (source?pc.createAnswer():pc.createOffer()));
       if(pc.iceGatheringState!=='complete')await new Promise(done=>{
         const id=setTimeout(done,1100);
         pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(id);done()}}
       });
       if(link.dead)return;
       pc.onicecandidate=null;
       const lines=pc.localDescription.sdp.split(/\r?\n/).filter(Boolean);
       for(const line of lines)add(line);
       if(!candidates.size)return lose(link,'noCandidate');
       if(!source)for(const c of candidates)hit(/ typ host(?:\s|$)/i.test(c)?'host':'srflx');
       const local=[...lines.filter(l=>!l.startsWith('a=candidate:')&&l!=='a=end-of-candidates'),
         ...candidates,...(lines.includes('a=end-of-candidates')?['a=end-of-candidates']:[]),''].join('\r\n');
       ws.send(JSON.stringify({kind:source?'answer':'offer',slot:link.slot,sdp:local}))
     }
     active=finish;deadline(1200);
     try{
       ws=new WebSocket((location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/online/ws?package=1');
       ws.onerror=ws.onclose=()=>finish('signalLost');
       ws.onopen=()=>{if(!closed)ws.send(JSON.stringify({kind:source?'seed':'get',sha}))};
       ws.onmessage=({data})=>{
         if(closed)return;
         try{
           const m=JSON.parse(data);
           if(m.kind==='none')return finish('none');
           if(source&&m.kind==='ready'&&!links.length&&!listed){
             listed=true;clearTimeout(timer);
             timer=setTimeout(()=>finish('expired'),20*60000);
             return
           }
           if(!links.length&&(source?m.kind==='offer':m.kind==='start')){
             const n=source?1:m.count;
             if(!Number.isInteger(n)||n<1||n>3)return finish();
             deadline(20000);
             for(let i=0;i<n;i++)links.push({slot:source?m.slot:i,speed:0});
             for(const link of links)connect(link,m.sdp).catch(()=>lose(link,'rtcFail'));
             return
           }
           const link=links[m.slot];
           if(!source&&link){
             if(link.dead)return;
             if(m.kind==='lost')return lose(link);
             if(m.kind==='answer'&&link.pc?.signalingState==='have-local-offer'){
               link.pc.setRemoteDescription({type:'answer',sdp:m.sdp}).catch(()=>lose(link,'rtcFail'));return
             }
           }
           finish('invalid')
         }catch{finish('invalid')}
       }
     }catch{finish('signalLost')}
   })
 }
 async function get(){
   if(!eligible())return;
   update(0,choose('寻找同版本玩家','Finding peers'));
   const jobs=hashes.map((_,i)=>({i,length:rowLength(i),attempts:0}));
   let bytes,at=0;
   function accept(job,data,count){
     bytes??=new Uint8Array(size);
     bytes.set(data,job.i*stride);job.done=true;at+=data.length;
     const text=count?choose('互助下载 · '+count+' 路','Peers · '+count):choose('服务器补齐','Server repair');
     update(80*at/size,text+'  '+mb(at)+' / '+mb(size)+' MB')
   }
   await transfer(null,jobs,accept);
   if(!bytes)return;
   // No verified progress means one ordinary gzip request in the loader.
   // Otherwise keep every verified part, fetching just the missing hashes.
   const gaps=jobs.filter(j=>!j.done);
   if(gaps.length){
     hit('gaps',gaps.length);
     const started=performance.now();
     const controller=new AbortController();
     const timer=setTimeout(()=>controller.abort(),22000);
     async function repair(){
       while(gaps.length){
         const job=gaps.shift(),hash=hashes[job.i];
         for(const cache of ['default','reload']){
           if(cache==='reload')hit('repairRetry');
           let data;
           try{
             const r=await fetch('/city-'+hash.slice(0,16)+'.js',{mode:'same-origin',credentials:'omit',redirect:'error',signal:controller.signal,cache});
             // Preserve verified parts through a transient gateway failure.
             // A missing artifact or rate limit goes straight to full fallback.
             if(!r.ok){
               if(cache==='default'&&(r.status===408||r.status>=500)){hit('networkFail');continue}
               throw Error('part unavailable')
             }
             data=new Uint8Array(await r.arrayBuffer())
           }catch(e){
             if(controller.signal.aborted)throw e;
             hit('networkFail');
             if(cache==='default'&&e.name==='TypeError')continue;
             throw e
           }
           hit('repairBytes',data.length);
           if(await matches(data,hash,job.length)){accept(job,data,0);break}
           hit('checkFail');
           if(cache==='reload')throw Error('invalid part')
         }
       }
     }
     try{await Promise.all(Array.from({length:Math.min(3,gaps.length)},()=>repair()));hit('repairOk')}
     catch(e){hit('repairFail');if(controller.signal.aborted)hit('timeout');throw e}
     finally{clearTimeout(timer);controller.abort();hit('repairMs',performance.now()-started)}
   }
   return bytes
 }
 async function offer(){
   if(!started||!eligible()||pending||active)return;
   clearTimeout(redial);pending=true;
   let wait=0;
   try{
     wait=await quota(false);
     if(wait||!eligible())return;
     // Only offer already verified bytes. Never fetch a package to seed it.
     let bytes=verified;
     if(!bytes){bytes=await cached(src);if(!bytes||!await matches(bytes))return}
     if(!eligible())return;
     const result=await transfer(bytes);
     if(result==='served'||result==='expired'){
       retry=0;wait=300
     }else if(result==='cancelled')wait=300;
     else wait=Math.min(60000,4000*2**Math.min(retry++,4))+Math.random()*2000
   }catch{/* Without local accounting, never offer an unmetered upload. */}
   finally{
     pending=false;
     if(wait&&eligible())redial=setTimeout(offer,wait)
   }
 }
 async function saved(path){
   try{
     const res=await caches.match(path,{cacheName:store});
     if(res?.ok)return new Uint8Array(await res.arrayBuffer())
   }catch{}
 }
 async function remember(bytes){
   try{
     const cache=await caches.open(store);
     await cache.put(src,new Response(bytes,{headers:{'Content-Type':'application/javascript'}}));
     for(const req of await cache.keys())if(new URL(req.url).pathname!==src)await cache.delete(req)
   }catch{}
 }
 return {get,saved,remember,eligible,
   loaded(bytes){if(eligible())verified=bytes},
   ready(){
     if(started)return;started=true;
     if(eligible())setTimeout(offer,300)
   }
 }
}
