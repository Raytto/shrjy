// Optional local traffic load. Each roadside pedestrian uses an ordinary
// test registration, a real socket and real presence / position messages.
// Only their roadside spawn is arranged by the isolated QA room.
import {once} from 'node:events';
import {strict as assert} from 'node:assert';
import {setTimeout as delay} from 'node:timers/promises';
import {WebSocket} from '../hosting/online/node_modules/ws/wrapper.mjs';

export async function withWalkers(origin,{r},count,run){
 assert.equal(new URL(origin).hostname,'127.0.0.1');
 assert(Number.isSafeInteger(count)&&count>=1&&count<=4);
 const post=async(op,q)=>{
   const reply=await fetch(origin+'/online/'+op,{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(q)});
   assert.equal(reply.status,200,op);
   return reply.json()
 };
 const people=[];
 let timer;
 try{
   for(let i=1;i<=count;i++){
     const phone='1390000000'+i;
     await post('send',{phone});
     const {proof}=await post('verify',{phone,code:'198642'});
     const {ticket}=await post('register',{proof,name:'同路'+i,avatar:i});
     const ws=new WebSocket(origin.replace('http:','ws:')+'/online/ws',{origin});
     const walker={ws,span:0,count:0,received:0,errors:0,send:m=>ws.send(JSON.stringify(m))};
     people.push(walker);
     ws.on('error',()=>walker.errors++);
     ws.on('message',data=>{
       walker.received++;
       const m=JSON.parse(data);
       if(m.t==='welcome')walker.id=m.me.id;
       if(m.t==='warp')Object.assign(walker,{x:m.x,y:m.y,z:m.z,shift:m.shift});
       if(m.t==='bye')walker.errors++
     });
     await once(ws,'open');
     walker.send({t:'join',ticket,ver:1,zones:1});
     for(let j=0;j<100&&!walker.id;j++)await delay(25);
     const p=r.players.get(walker.id);assert(p,'no welcome');
     p.nextSpawn=Date.now()+180000;
     walker.send({t:'presence',playing:true,input:true});
     const z=[-4280,-3560,-2550,-1040][i-1];
     const x=-597+.02475*z+(i%2?48:-48);
     assert(r.ctx.teleport(p,x,0,z,0));
     for(let j=0;j<100&&!walker.shift;j++)await delay(25);
     assert(walker.shift&&Math.abs(walker.z-z)<.1);
     walker.p=p
   }
   const start=Date.now();
   timer=setInterval(()=>{
     const t=(Date.now()-start)*.001;
     for(const w of people){
       if(w.ws.readyState!==1)continue;
       const d=8*Math.sin(.45*t);
       w.span=Math.max(w.span,Math.abs(w.z-w.p.z));
       w.send({t:'pos',x:w.x,y:w.y,z:w.z+d,a:Math.cos(.45*t)>0?Math.PI:0,shift:w.shift});
       if(!(++w.count%30))w.send({t:'presence',playing:true,input:true})
     }
   },54);
   const log=await run(),profiles=people.map(({count,received,span,errors})=>({count,received,span,errors}));
   assert(profiles.every(q=>q.received>100&&q.count>100&&q.span>5&&q.errors===0),'roadside traffic missing');
   return {log,profiles}
 }finally{
   clearInterval(timer);
   await Promise.all(people.map(async w=>{
     if(w.ws.readyState===1){
       const closed=once(w.ws,'close',{signal:AbortSignal.timeout(1200)});
       w.send({t:'quit'});
       try{await closed}catch{w.ws.terminate()}
     }else w.ws.terminate()
   }))
 }
}
