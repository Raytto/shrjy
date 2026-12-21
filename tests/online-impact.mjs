// Interrupt an active district at the most inconvenient instant: a real
// renderer has computed a car impact, but its first acknowledgement never
// makes it to the coordinator. The second browser must resume from its
// last replica and finish it once. The contact vector is injected by the
// local harness. No QA routes in the hosted game.
import {strict as assert} from 'node:assert';
import {join} from 'node:path';
import {writeFileSync} from 'node:fs';
export default async function({srv,work,auth,launch,wait,snap,exit}){
 const {r}=srv,zone=r.ctx.modules.zone,raw=zone.handle,socket=r.socket;
 const rows=new Map(),out=[],events=[],spares=[],verdicts=[];
 let a,b,ready=0,hit=0,fail=0,written=0,recovered=0,replay=0,motion=0,dist=0;
 let start,before,request,discard,first;
 const note=(...v)=>{out.push(v);console.log('IMPACT',...v)};
 r.socket=w=>{
   if(fail&&Date.now()-fail<2400){w.terminate();return}
   socket(w);
   const send=w.send.bind(w);
   w.send=text=>{
     if(typeof text!=='string')return send(text);
     const m=JSON.parse(text);
     if(m.t==='zone.spare'&&m.id===start?.[0])spares.push([w.player?.slot,m.n,Date.now()-hit]);
     if(m.t==='zone.verdict'&&m.id===start?.[0])verdicts.push([w.player?.slot,m.n,m.settled]);
     if(m.t==='zone.event'&&m.id===start?.[0]){
       events.push([w.player?.slot,m.e,m.k,Date.now()-hit]);note('deliver',events.at(-1))
     }
     return send(text)
   }
 };
 zone.handle=(p,m)=>{
   if(m.t==='zone.push'){
     for(const [k,e,row] of m.d)if(Array.isArray(row)&&row[0][0]==='c')rows.set(row[0],[k,e]);
   }
   if(m.t==='zone.commit'&&m.n===request?.key){
     if(p===a&&!discard){
       discard=m;fail=Date.now();note('drop',m.e,m.out?.[7],fail-hit);
       p.ws.terminate();return
     }
     if(p===b){
       raw(p,m);
       if(!written){
         first=zone.get(start[0])?.slice();written=Date.now();
         note('backup',m.e,first?.[7],written-fail)
       }
       return
     }
   }
   return raw(p,m)
 };
 const monitor=setInterval(()=>{
   const list=[...r.players.values()];
   if(!ready&&list.length===2&&list.every(p=>p.started)){
     ready=Date.now();for(const p of list)p.nextSpawn=ready+60000
   }
   if(!ready||Date.now()-ready<3150)return;
   if(!hit){
     const candidates=[];
     for(const id of rows.keys()){
       const v=zone.get(id);if(!v||v[7]!==100||v[9]<1||v[17]===0)continue;
       const c=zone.authority(v[1],v[3]);
       if(!c?.backup||!c.owner||c.key!==rows.get(id)[0])continue;
       if(list.some(p=>Math.hypot(p.x-v[1],p.z-v[3])>173))continue;
       if(Math.min(128-Math.abs(v[1]-c.x),128-Math.abs(v[3]-c.z))<20)continue;
       candidates.push([v,c])
     }
     if(!candidates.length)return;
     [start,before]=candidates.sort(([x],[y])=>y[9]-x[9])[0];a=before.owner;b=before.backup;
     const msg={t:'zone.ask',n:'car-impact-01',id:start[0],nums:[1,25,36,2,3]};
     request={msg,key:b.slot+'-'+msg.n};
     hit=Date.now();note('target',start[0],start[9],a.slot,b.slot,zone.stats().objects);
     const emit=()=>b.ws.emit('message',Buffer.from(JSON.stringify(msg)),false);
     emit();emit()
   }
   if(written){
     const row=zone.get(start[0]);
     if(row){
       dist=Math.max(dist,Math.hypot(row[1]-first[1],row[3]-first[3]));
       if(!motion&&dist>.12)motion=Date.now()-written
     }
     if(!replay&&a.ws&&!a.disconnected&&b.ws&&Date.now()-written>350){
       replay=Date.now();
       // Repeat the exact input plus the old owner's delayed response.
       raw(b,request.msg);raw(a,discard);
       recovered=zone.get(start[0])?.[7];note('returned',recovered,replay-fail)
     }
   }
 },30);
 try{
   await Promise.all([1,2].map(i=>launch('driver'+i,[...auth(i),wait(2650),snap('traffic'+i),wait(2100),
     snap('impact'+i),wait(4900),snap('back'+i),wait(1700),...exit],1050,620)));
   note('timing',written-fail,motion,dist,zone.stats().pending);
   assert.ok(hit&&fail&&written&&replay&&motion);
   assert.equal(spares.length,1);assert.equal(spares[0][0],b.slot);assert.ok(spares[0][2]<250);
   assert.deepEqual(verdicts,[[b.slot,spares[0][1],true]]);
   assert.equal(events.length,2);assert.ok(events[0][0]!==events[1][0]&&events[0][1]<events[1][1]);
   assert.ok(written-fail>=1350&&written-fail<2300);
   assert.ok(first[7]>0&&first[7]<100&&first[7]===discard.out[7]);
   assert.equal(recovered,first[7]);assert.ok(dist>.55);
   assert.equal(zone.stats().pending,0);
   assert.equal(zone.stats().seen,1)
 }finally{
   clearInterval(monitor);
   writeFileSync(join(work,'impact.json'),JSON.stringify({out,events,spares,verdicts,start,first,motion,dist}))
 }
}
