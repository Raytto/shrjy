// node tests/mesh-topology-bench.mjs > <runtime>/mesh-benchmark.json
// Deterministic positions; timings measure the local Node scheduler, not RTT.
import {performance} from 'node:perf_hooks';
import {topology,splitAt} from '../hosting/online/mesh-topology.mjs';
import {exchange} from '../hosting/online/exchange.mjs';

const n=60,period=600,samples=100,warmup=10;
const scenarios=['spawn','packed','boundary','commute','clusters','city','oscillate'];
function population(scenario){
 let seed=20261220;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296-.5);
 return Array.from({length:n},(_,slot)=>{
   const i=slot%10,j=Math.floor(slot/10);
   const [x,z]={
     spawn:[0,0],packed:[random()*210,random()*210],
     boundary:[(i%5-2)*1024+random()*4,(j-3)*30+random()*2],
     commute:[i*160-750,j*160-450],
     clusters:[(i%5-2)*1600+random()*310,(i<5?-1200:1200)+random()*310],
     city:[random()*35000,random()*40000-4800],
     oscillate:[(i%5-2)*1024,(j-3)*52+(i<5?-15:15)]
   }[scenario];
   return {slot,x,z,x0:x,z0:z,vx:random()*36,vz:random()*36,meshLinks:new Map(),
     started:1,meshCity:true,mesh:true,wire:true,zones:true,hp:100,ws:{},zReady:new Set([slot])}
 })
}
function move(all,scenario,k){
 const seconds=k*period/1000;
 for(const p of all){
   if(scenario==='commute'){
     p.x=p.x0+p.vx*seconds;p.z=p.z0+p.vz*seconds
   }else if(scenario==='oscillate'){
     p.x=p.x0+26*Math.sin(.8*seconds+p.slot);
     p.z=p.z0+14*Math.cos(.8*seconds+p.slot)
   }else if(scenario==='boundary'||scenario==='packed'){
     p.x=p.x0+3*Math.sin(k+p.slot);p.z=p.z0+3*Math.cos(k+p.slot)
   }
 }
}
const rounded=v=>Number(v.toFixed(3));
function times(list){
 const sorted=list.sort((a,b)=>a-b);
 return {medianMs:rounded(sorted[Math.floor(sorted.length*.5)]),p95Ms:rounded(sorted[Math.floor(sorted.length*.95)])}
}
function measure(scenario,limit){
 const all=population(scenario),plan=topology(limit),cost=[];
 let edges=0,created=0,nearest=0,cross=0,crossHit=0,two=0,one=0,cluster=0,clusterHit=0,lo=n,hi=0,islands=0;
 for(let k=-warmup;k<samples;k++){
   move(all,scenario,k);
   const at=performance.now(),book=plan(all,()=>true);
   if(k>=0)cost.push(performance.now()-at);
   if(k>=0){
     const seen=new Set([all[0]]);
     for(const p of seen)for(const q of book.get(p).keys())seen.add(q);
     if(seen.size<n)islands++;
     for(const [p,links] of book){
       lo=Math.min(lo,links.size);hi=Math.max(hi,links.size);
       for(const q of links.keys())if(p.slot<q.slot){
         if(!p.meshLinks.has(q.slot))created++;
         let common=0;
         for(const o of links.keys())if(book.get(q).has(o))common++;
         edges++;if(common>=1)one++;if(common>=2)two++
       }
       const list=[];
       for(const q of all)if(q!==p){
         const d=Math.hypot(q.x-p.x,q.z-p.z);
         list.push({d,q});
         if(scenario==='clusters'&&p.slot%10===q.slot%10){cluster++;if(links.has(q))clusterHit++}
       }
       list.sort((a,b)=>a.d-b.d);
       let covered=0;
       for(const {q,d} of list){
         if(d>list[2].d)break;
         if(links.has(q))covered++;
         if(d<=100&&(Math.floor(p.x/256)!==Math.floor(q.x/256)||Math.floor(p.z/256)!==Math.floor(q.z/256))){
           cross++;if(links.has(q))crossHit++
         }
       }
       nearest+=Math.min(3,covered)
     }
   }
   for(const [p,links] of book)p.meshLinks=new Map([...links.keys()].map(q=>[q.slot,q]))
 }
 return {scenario,limit,lo,hi,islands,avgLinks:rounded(2*edges/n/samples),
   nearest3:rounded(nearest/n/samples/3),crossNearest100:cross?rounded(crossHit/cross):null,
   cluster6:cluster?rounded(clusterHit/cluster):null,common:rounded(one/edges),common2:rounded(two/edges),
   createdPerSecond:rounded(created*1000/samples/period),...times(cost)}
}
function live(scenario){
 const all=population(scenario),players=new Map(all.map(p=>[p.slot,p]));
 let tick=100000,packets=0,bytes=0;
 const network=exchange({players,clock:()=>tick,send:(_,m)=>{packets++;bytes+=Buffer.byteLength(JSON.stringify(m))}});
 for(const p of all)network.fresh(p);
 const cost=[];
 for(let k=-warmup;k<samples;k++){
   if(!k){packets=0;bytes=0}
   move(all,scenario,k);tick+=period;
   const at=performance.now();network.tick(tick);
   if(k>=0)cost.push(performance.now()-at)
 }
 return {scenario,packets,addressBytesPerSecond:rounded(bytes*1000/samples/period),...times(cost)}
}
const comparison=[4,5,6,7].flatMap(limit=>scenarios.map(s=>measure(s,limit)));
const production=scenarios.map(live);
console.log(JSON.stringify({node:process.version,n,period,samples,warmup,splitAt,comparison,production},null,2))
