// Optional hosted package delivery. Not included in the offline build.
function createPackagePeers({size,sha,src,cached,matches,update,mb,hit=()=>{}}){
 if(!window.isSecureContext||!window.RTCPeerConnection||!window.WebSocket||
    !window.CompressionStream||!window.DecompressionStream||!window.crypto?.subtle||
    !window.HTMLDialogElement||window!==window.top)return;
 const key='shrjy.package.share.v1',store='shrjy-verified-package-v1';
 const block=16384,limit=12*1024*1024;
 const choose=(zh,en)=>window.parkLanguage?.en?en:zh;
 const eligible=()=>enabled&&!document.hidden&&!navigator.connection?.saveData;
 let enabled=false,active,started=false,used=false,pending=false,verified,choice;
 let offerUntil=0,redials=0,redial;
 try{enabled=localStorage.getItem(key)==='1'}catch{}
 const label=()=>enabled&&navigator.connection?.saveData?
   choose('互助下载 · 省流暂停','Peers · Data Saver'):
   choose('互助下载 · '+(enabled?'开':'关'),'Peer downloads · '+(enabled?'On':'Off'));
 const hint=()=>choose('仅传输本版游戏包。直连会向对方显示网络地址，并使用上传流量。每页最多分享一份，上限 12 MiB。可随时关闭。',
   'Only this game package is shared. Direct connections reveal your network address to peers and use upload data. One upload per page, up to 12 MiB. Turn off at any time.');
 const control=()=>'<section class="pkgControls" translate="no"><button type="button" class="pkgToggle" aria-pressed="'+enabled+'">'+label()+'</button><p class="pkgNote">'+hint()+'</p></section>';
 const toggle=document.createElement('button');
 toggle.className='pkgToggle';toggle.type='button';toggle.translate=false;
 document.getElementById('splash').append(toggle);
 function render(){
   for(const el of document.querySelectorAll('button.pkgToggle')){
     el.textContent=label();el.setAttribute('aria-pressed',String(enabled))
   }
   for(const el of document.querySelectorAll('.pkgNote'))el.textContent=hint()
 }
 function stop(){
   clearTimeout(redial);verified=null;active?.('cancelled')
 }
 function change(value,save=true){
   enabled=value;
   if(save)try{localStorage.setItem(key,value?'1':'0')}catch{}
   if(!enabled)stop();else{offerUntil=redials=0;offer()}
   render()
 }
 function ask(){
   if(choice)return;
   return new Promise(resolve=>{
     const box=choice=document.createElement('dialog');
     box.id='pkgChoice';box.setAttribute('aria-labelledby','pkgTitle');box.translate=false;
     const detail=choose('浏览器可记住选择。优先使用缓存和差量更新，需要完整包时，最多从 3 位玩家分段下载。服务器会补齐未通过校验和未下载的部分。',
       'This browser can remember your choice. If no local copy or patch is available, up to three players can send parts of the game. The server supplies any missing or invalid parts.');
     box.innerHTML='<h2 id="pkgTitle">'+choose('开启互助下载？','Enable peer downloads?')+'</h2><p>'+detail+'</p><p>'+hint()+'</p>'+
       '<section><button type="button" autofocus>'+choose('仅用服务器','Server only')+'</button><button type="button" data-package-allow>'+choose('允许互助','Allow sharing')+'</button></section>';
     function done(){box.remove();choice=null;resolve()}
     box.addEventListener('close',done,{once:true});
     box.onclick=e=>{
       const button=e.target.closest('button');if(!button)return;
       if(button.hasAttribute('data-package-allow'))change(true);
       box.close()
     };
     document.body.append(box);
     try{box.showModal()}catch{done()}
   })
 }
 document.addEventListener('click',e=>{
   if(!e.target.closest?.('button.pkgToggle'))return;
   e.stopImmediatePropagation();e.preventDefault();
   if(enabled)change(false);else ask()
 },true);
 // Escape closes the dialog, without also navigating the menu underneath.
 const held=new Set();
 addEventListener('keydown',e=>{if(choice?.open){held.add(e.code);e.stopImmediatePropagation()}},true);
 addEventListener('keyup',e=>{if(held.delete(e.code))e.stopImmediatePropagation()},true);
 addEventListener('blur',()=>held.clear());
 addEventListener('park-language',render);
 addEventListener('storage',e=>{if(e.key===null||e.key===key&&e.newValue!=='1')change(false,false)});
 addEventListener('pagehide',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else offer()});
 navigator.connection?.addEventListener?.('change',()=>{
   if(navigator.connection.saveData)stop();else offer();
   render()
 });
 render();window.parkPackages=Object.freeze({control});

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
     let ws,timer,closed=false,listed=false,sent=0;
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
       resolve(listed&&reason!=='cancelled')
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
       used=true;
       link.pipe.send(JSON.stringify({part,bytes:pack.length}));
       let at=0;
       function pump(){
         if(link.dead)return;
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
           if(source&&m.kind==='ready'&&!links.length){
             listed=true;offerUntil||=performance.now()+20*60000;
             return deadline(Math.max(0,offerUntil-performance.now()))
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
   if(!started||!eligible()||used||pending||active||offerUntil&&performance.now()>=offerUntil)return;
   clearTimeout(redial);pending=true;
   let listed=false;
   try{
     // A late opt-in may read only the local cache, never re-download to seed.
     let bytes=verified;verified=null;
     if(!bytes){bytes=await cached(src);if(!bytes||!await matches(bytes))return}
     if(eligible())listed=await transfer(bytes)
   }catch{/* Sharing is optional even when the user selected it. */}
   finally{
     pending=false;
     // A failed rendezvous must not permanently consume a willing donor.
     // Reuse the original deadline and never retry after sending data.
     if(listed&&!used&&eligible()&&redials<2){
       const delay=12000*(1+redials)+Math.random()*5000;
       if(performance.now()+delay<offerUntil){redials++;redial=setTimeout(offer,delay)}
     }
   }
 }
 async function saved(path){
   if(!enabled)return;
   try{
     const res=await caches.match(path,{cacheName:store});
     if(res?.ok)return new Uint8Array(await res.arrayBuffer())
   }catch{}
 }
 async function remember(bytes){
   if(!enabled)return;
   try{
     const cache=await caches.open(store);
     await cache.put(src,new Response(bytes,{headers:{'Content-Type':'application/javascript'}}));
     for(const req of await cache.keys())if(new URL(req.url).pathname!==src)await cache.delete(req)
   }catch{}
 }
 return {get,saved,remember,eligible,
   prompt:()=>!enabled&&!window.parkViewport?.blocked&&new URL(location.href).searchParams.get('share')==='ask'?ask():null,
   loaded(bytes){if(eligible())verified=bytes},
   ready(){
     if(started)return;started=true;
     if(eligible())setTimeout(offer,300)
   }
 }
}
