// Insert after hosting/peer-wire.js and hosting/mesh.js, in the same
// script scope: '('+wanBrowser.toString()+')('+slot+')'. The loopback
// bridge supplies the actual exchange grants. No login, SDP or peer key
// ever belongs to the results. Slots 0/1 are endpoints; 2 only forwards.
export function wanBrowser(slot){
 if(![0,1,2].includes(slot)||!['127.0.0.1','localhost','[::1]'].includes(location.hostname)||
    !['http:','https:'].includes(location.protocol))return;
 const other=slot<2?1-slot:-1,mesh=createParkMesh();
 const socket=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/signal');
 const now=()=>performance.now(),errors=new Set(),seen=new Set(),seenWs=new Set();
 const totals={direct:0,relay:0,failed:0,sent:0,received:0,sentBytes:0,receivedBytes:0,
  wsSent:0,wsReceived:0,wsSentBytes:0,wsReceivedBytes:0,duplicates:0,bad:0,
  consents:0,grants:0,offers:0,answers:0,restarts:0,pauses:0,resumes:0};
 let start=null,pause=false,done=false,nextFallback=0,lastRx=0,sequence=0,revision=0;
 let wire=0,forward=0,retired=false,tick,samples,pulse;
 const signature=(n,from)=>(Math.imul(n,31)+(from+1)*239)>>>0;
 function post(m){
  if(done||socket.readyState!==1||socket.bufferedAmount>65536)return false;
  try{
   socket.send(JSON.stringify(m));
   if(m.t==='zone.signal'){
    if(m.kind==='consent')totals.consents++;
    if(m.kind==='offer')totals.offers++;
    if(m.kind==='answer')totals.answers++;
    if(m.kind==='restart')totals.restarts++
   }
   return true
  }catch{errors.add('send');return false}
 }
 function accept(from,n,v,ws,bytes){
  if(other<0||from!==other||!Number.isSafeInteger(n)||n<1||n>0xffffffff||v!==signature(n,from)){
   totals.bad++;return
  }
  const set=ws?seenWs:seen;
  if(set.has(n)){totals.duplicates++;return}
  set.add(n);if(set.size>128)set.delete(set.values().next().value);
  if(ws){totals.wsReceived++;totals.wsReceivedBytes+=bytes}
  else{totals.received++;totals.receivedBytes+=bytes;lastRx=now()}
 }
 function receive(from,d){
  if(!Array.isArray(d)||d.length!==3||d[0]!==7){totals.bad++;return}
  accept(from,d[1],d[2],false,JSON.stringify(d).length)
 }
 function runMesh(){
  retired=false;mesh.start(slot,post,receive);
  if(!mesh.active)errors.add('unsupported')
 }
 function retire(){
  if(retired)return;
  const r=mesh.report();wire+=r.sent;forward+=r.forwarded;retired=true;mesh.stop()
 }
 function sample(){
  if(start===null||done||other<0)return;
  const n=++sequence,v=signature(n,slot),data=[7,n,v];
  if(!pause&&mesh.send(other,data)){
   totals.sent++;totals.sentBytes+=JSON.stringify(data).length;
   if(mesh.status(other).mode==='relay')totals.relay++;else totals.direct++;
  }else{
   totals.failed++;
   if(now()>=nextFallback){
    nextFallback=now()+420;
    const m={t:'qa.fallback',to:other,n,v};
    if(post(m)){totals.wsSent++;totals.wsSentBytes+=JSON.stringify(m).length}
   }
  }
 }
 function state(phase){
  const r=mesh.report(),links=r.links.map(p=>({slot:p.slot,open:p.open,mode:p.mode,reachable:p.reachable,
    via:p.via,rtt:p.rtt,jitter:p.jitter,loss:p.loss,ice:p.ice,localReflexive:p.localReflexive,
    remoteReflexive:p.remoteReflexive,selected:p.selected}));
  const peer=links.find(v=>v.slot===other),time=now();
  const data={t:'qa.state',slot,rev:++revision,phase:phase||(start===null?'ready':pause?'paused':'run'),
   ms:start===null?0:Math.round(time-start),hidden:document.hidden,seq:sequence,
   mode:other<0?'helper':peer?.mode||'server',reachable:!!peer?.reachable,via:peer?.via??-2,
   rtt:peer?.rtt||0,jitter:peer?.jitter||0,loss:peer?.loss||0,
   ice:!!peer?.ice,localReflexive:!!peer?.localReflexive,remoteReflexive:!!peer?.remoteReflexive,
   selected:peer?.selected||'unknown',age:lastRx?Math.round(time-lastRx):-1,
   wireBytes:wire+(retired?0:r.sent),forwarded:forward+(retired?0:r.forwarded),circuits:r.circuits,
   ...totals,links,errors:[...errors]};
  post(data);return data
 }
 function finish(reply){
  if(done)return;
  clearInterval(tick);clearInterval(samples);clearInterval(pulse);
  if(reply)state('stopped');
  done=true;retire();
  if(socket.readyState<2)socket.close()
 }
 socket.onopen=()=>{
  runMesh();post({t:'qa.ready',slot});
  tick=setInterval(()=>{try{if(!pause)mesh.tick()}catch{errors.add('tick')}},60);
  samples=setInterval(()=>{try{sample()}catch{errors.add('sample')}},70);
  pulse=setInterval(()=>state(),1000)
 };
 socket.onmessage=event=>{
  if(done||typeof event.data!=='string'||event.data.length>32768)return;
  try{
   const m=JSON.parse(event.data);
   if(m.t==='qa.begin'){
    if(start===null)start=now();
    state()
   }else if(m.t==='qa.pause'&&!pause){
    pause=true;totals.pauses++;retire();post({t:'zone.mesh',on:false});state()
   }else if(m.t==='qa.resume'&&pause){
    pause=false;totals.resumes++;runMesh();post({t:'zone.mesh',on:true});state()
   }else if(m.t==='qa.fallback')accept(m.from,m.n,m.v,true,JSON.stringify({t:m.t,from:m.from,n:m.n,v:m.v}).length);
   else if(m.t==='qa.stop')finish(true);
   else if(m.t==='qa.status')state();
   else if(!pause&&(m.t==='zone.links'||m.t==='zone.signal')){
    if(m.kind==='grant')totals.grants++;
    const pending=mesh.handle(m);pending?.catch?.(()=>errors.add('signal'))
   }
  }catch{errors.add('message')}
 };
 socket.onerror=()=>errors.add('socket');
 socket.onclose=()=>finish(false);
 addEventListener('pagehide',()=>finish(true),{once:true})
}
