// Use with SHRJY_REAL_WAIT=1, SHRJY_FIXTURE=.../tests/campus-cs-peers.mjs.
// node tests/online-game.mjs campus [--solo]
// Observe real UI-driven matches, including controls, settlement and return.
// No match packets are injected and the hosted client remains unchanged.
import assert from 'node:assert/strict';
import both from './campus-cs-street.mjs';
import solo from './campus-cs-finish.mjs';
export default async function run(args){
 const single=process.argv.includes('--solo'),mod=args.srv.r.ctx.modules.campus,handle=mod.handle;
 const seen=new Map(),responses=new Map(),rtc=[];
 const metrics={requests:0,votes:0,human:0,npc:0,paired:0,bytes:0};
 mod.handle=(p,m)=>{
  if(m.t==='campus.join'&&!seen.has(p)){
   const seat={jobs:new Map(),cast:0};
   seen.set(p,seat);
   const ws=p.ws,send=ws.send.bind(ws);
   ws.send=(v,...rest)=>{
    if(typeof v==='string'&&v.startsWith('{"t":"campus.')){
     const f=JSON.parse(v);
     if(f.t==='campus.begin'){
      seat.node=f.node;seat.idx=f.idx;seat.names=f.players.map(r=>r[1]);seat.id=f.id
     }
     if(f.t==='campus.rays'){
      metrics.bytes+=Buffer.byteLength(v);
      for(const job of f.d){seat.jobs.set(job[0],job);metrics.requests++}
     }
    }
    return send(v,...rest)
   }
  }
  if(m.t==='campus.votes'){
   const s=seen.get(p);
   for(const [n,v] of m.d){
    const job=s?.jobs.get(n);
    if(!job||s.id!==m.id||!Number.isSafeInteger(v)||v<0)continue;
    s.jobs.delete(n);s.cast++;metrics.votes++;
    if(s.names[job[2]])metrics.npc++;else metrics.human++;
    if(responses.has(n)&&responses.get(n)===v)metrics.paired++;
    responses.set(n,v)
   }
  }
  return handle(p,m)
 };
 async function launch(name,steps,...sizes){
  if(!single){
   const first=steps.findIndex(s=>s.startsWith(':until ')&&s.includes('#csPickup'));
   assert.ok(first>=0);
   steps.splice(first+1,0,'["csRtcStart",window.parkOnline.mesh.report().sent]');
   const last=steps.findIndex(s=>s.startsWith(':grab ')&&s.endsWith('-walk.png'));
   assert.ok(last>first);
   steps.splice(last,0,'(()=>{const r=window.parkOnline.mesh.report();return ["csRtc",r.sent,r.paths.filter(p=>p.mode==="direct"||p.mode==="relay").length]})()')
  }
  const log=await args.launch(name,steps,...sizes);
  if(!single){
   const sample=prefix=>log.split(/\r?\n/).find(l=>l.startsWith('["'+prefix+'",'));
   const start=sample('csRtcStart'),line=sample('csRtc');
   assert.ok(start&&line,'missing RTC observation');
   const [,sent,links]=JSON.parse(line),bytes=sent-JSON.parse(start)[1];rtc.push({bytes,links})
  }
  return log
 }
 try{
  await (single?solo:both)({...args,launch});
  assert.equal(seen.size,single?1:2);
  for(const s of seen.values()){assert.equal(s.node,1);assert.ok(s.cast>0)}
  assert.ok(metrics.human>0&&metrics.votes>0);
  if(single)assert.ok(metrics.npc>0);
  else{
   assert.ok(metrics.paired>0);
   assert.equal(rtc.length,2);assert.ok(rtc.every(q=>q.links>0&&q.bytes>0))
  }
 }finally{
  mod.handle=handle;
  console.log('Campus node ballots',JSON.stringify({single,metrics,rtc}))
 }
}
