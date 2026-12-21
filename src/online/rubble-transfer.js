// Send stable surface data to neighbours that already watch this site.
// Peers cannot create a job, extend its deadline or approve a new surface.
// The room signs off on the current hash over authenticated WSS first.
const SiteTransfer=(()=>{
 const chunk=6144,queue=new Map();
 let sent=0,received=0,local=0,corrupt=0,missed=0,last=0,tokens=0;
 const links=()=>typeof window==='undefined'?null:window.parkOnline?.mesh;
 const store=()=>typeof window==='undefined'?null:window.parkOnline?.archive;
 function reset(){queue.clear();sent=received=local=corrupt=missed=last=tokens=0}
 function valid(j,m){
   return network&&jobs.get(j.k)===j&&j.g===m.g&&j.s===m.s&&j.v===m.v&&!j.cached&&
     j.peerPlan===m&&j.backlog&&!j.queue.length&&!j.unsettled?.size
 }
 async function confirm(j,m,body,own){
   const db=store();
   if(!db?.digest||!valid(j,m)||body.length!==m.bytes)return;
   let hash;
   try{hash=await db.digest([m.ver,j.k,m.s,m.v,m.g,body])}catch{}
   if(!valid(j,m))return;
   if(!hash||hash!==m.hash){
     corrupt++;j.peerPlan=null;j.ask=0;return
   }
   j.localMesh=body;j.peerSource=own?'own':'peer';
   if(own)local+=body.length;else received+=body.length
 }
 function authorize(j,info){
   if(!info.via||info.ver!=='chengdu-south-3'||!Number.isSafeInteger(info.bytes)||
      info.bytes<=0||info.bytes>262144||!store()?.digest)return false;
   const m=j.peerPlan={...info};
   const body=j.provisional;j.provisional=null;
   if(body?.length===info.bytes){
     m.tried=true;j.ask=clock+.28;confirm(j,m,body,true);return true
   }
   return false
 }
 function request(j,l){
   const m=j.peerPlan,mesh=links();
   if(!m||!valid(j,m)||m.tried||!mesh?.active||!l?.members||m.bytes>73728)return false;
   // The current simulator normally already has the exact bytes. A
   // late joiner can also use the warm spare or another verified copy.
   const candidates=[...new Set([l.slot,l.backup,...l.members])].filter(slot=>slot!==Online.me.slot&&l.members.includes(slot));
   for(const route of ['direct','relay']){
     if(route==='relay'&&m.bytes>24576)continue;
     for(const slot of candidates){
       const link=mesh.status(slot);
       if(link.mode!==route||link.rtt>210||link.loss>12)continue;
       if(!mesh.send(slot,[3,0,j.k,m.s,m.g,m.v]))continue;
       m.slot=slot;m.tried=true;m.parts=[];m.count=0;
       j.ask=clock+.32+min(.28,link.rtt*.0018)+m.bytes/65536;
       return true
     }
   }
   return false
 }
 function handle(slot,d){
   const [tag,type,k,s,g,v,index,payload]=d;
   if(tag!==3||!network||!Online.connected||typeof k!=='string')return;
   const j=jobs.get(k);
   if(!j||j.s!==s||j.g!==g||j.v!==v||!j.shared||j.unsettled?.size||j.queue.length)return;
   const l=Shared.lease(k);
   if(!l?.members?.includes(slot))return;
   if(type===0){
     if(!j.cached||j.cached.length>73728||queue.size>=5||queue.has(slot))return;
     const mode=links()?.status(slot)?.mode;
     if(mode==='direct'||mode==='relay'&&j.cached.length<=24576)
       queue.set(slot,{j,s,g,v,part:0,until:clock+1.6});
     return
   }
   const m=j.peerPlan;
   if(type!==1||!m||!valid(j,m)||!m.parts||m.slot!==slot||!Number.isInteger(index)||index<0||
       index*chunk>=m.bytes||typeof payload!=='string'||payload.length!==min(chunk,m.bytes-index*chunk)||m.parts[index])return;
   m.parts[index]=payload;
   if(++m.count===ceil(m.bytes/chunk)){
     const body=m.parts.join('');m.parts=null;
     confirm(j,m,body,false)
   }
 }
 function tick(){
   tokens=min(24576,tokens+max(0,clock-last)*65536);last=clock;
   for(const [slot,o] of queue){
     const {j,s,g,v}=o;
     if(clock>o.until||jobs.get(j.k)!==j||j.g!==g||j.v!==v||!j.cached||!Shared.lease(j.k)?.members?.includes(slot)){
       queue.delete(slot);continue
     }
     const data=j.cached.slice(o.part*chunk,(o.part+1)*chunk);
     if(tokens<data.length+128)continue;
     if(!links()?.send(slot,[3,1,j.k,s,g,v,o.part,data])){queue.delete(slot);continue}
     sent+=data.length;tokens-=data.length+128;
     if(++o.part*chunk>=j.cached.length)queue.delete(slot)
   }
 }
 function fallback(j){
   if(j.peerPlan?.tried)missed++;
   j.peerPlan=null
 }
 return {reset,tick,authorize,request,handle,fallback,stats:()=>({sent,received,local,corrupt,missed})}
})();

