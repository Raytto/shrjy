// Temporary street fixtures aren't building IDs. Only a current driver can
// report a local collision. The room selects the lifetime, de-duplicates
// contacts and expires the scene even when its last viewer disconnects.
import {laneSite} from './chengdu-checkout.mjs';

const types=new Set(['sun','tent','river','tea','cake','lunch','plant','d5','rain','late','sugar','mat','work','parcel','maps','stroll',
  'cosplay','grocery','fitness','outing']);
const chairs=new Set(['sun','tea','tent','river','work','mat']);
const solid=new Set([...chairs,'cake','plant','d5','sugar']);
// AtlasPlaces.fishingBanks 1..6. Up to three seat placements within a
// landing can be chosen by the client to avoid obstacles and open water.
const banks=[null,[-242,340],[-1766,-2791],[-403,-2130],[567,-1494],[-741,826],[22,18875]];
function parse(row,p,transit){
 if(!Array.isArray(row)||row.length!==10)return;
 const [area,id,kind,x,z,part,vx,vz,dx,dz]=row;
 // The cart travels at most 4.47 m from its loading bay; allow its crew
 // to walk behind it. Fixed benches, seats and ordinary people stay local.
 const mobile=transit===true&&part<10&&(area===0&&kind==='laneCart'||
   area===2&&(chairs.has(kind)||kind==='cake'||kind==='sugar'));
 if(!Number.isSafeInteger(id)||Math.abs(id)>1e8||!Number.isInteger(part)||
    ![x,z,vx,vz,dx,dz,p.x,p.y,p.z].every(Number.isFinite)||Math.abs(p.y)>3.24||
    Math.abs(x)>44000||Math.abs(z)>45000||Math.hypot(dx,dz)>(mobile?9.6:3.67)||
    Math.hypot(x+dx-p.x,z+dz-p.z)>11.6)return;
 const speed=Math.hypot(vx,vz);
 if(speed<.35||speed>181)return;
 let ttl=29000;
 // 0 = whole fixture, 1..4 = member of an ambient group,
 // 10 = empty guest stool, 11..14 = the actors' own seats.
 if(area===0){
   const site=laneSite(id);
   if(!site||Math.abs(site[0]-x)>.04||Math.abs(site[1]-z)>.04)return;
   if(site[3]===255){if(kind!=='bench'||part!==0)return}
   else if(kind!=='laneCart'||part!==0&&part!==1)return;
   ttl=site[3]===255?34000:46000
 }else if(area===3){
   const site=banks[id];
   if(!site||part!==0||kind!=='angler'||Math.hypot(site[0]-x,site[1]-z)>9.1)return;
   ttl=34000
 }else{
   if(area!==1&&area!==2)return;
   const i=Math.round(id/16384),j=id-i*16384;
   if(area===1){
     if(kind!=='bench'||part!==0||Math.abs(x-(i+.5)*42)>16.05||Math.abs(z-(j+.5)*42)>16.05)return;
     ttl=34000
   }else{
     // A free group can shift from its seed to the adjacent pavement.
     // Reject syntactically valid cells on the other side of the city.
     if(!types.has(kind)||Math.hypot(x-(i+.5)*22,z-(j+.5)*22)>26.4)return;
     if(kind==='cosplay'&&(x< -675||x>98||z< -2081||z> -1632))return;
     if(!(part===0&&solid.has(kind)||part>=1&&part<=4||part>=10&&part<=14&&chairs.has(kind)))return
   }
 }
 if(part>0&&part<10)ttl=4400;
 const key=[area,id,kind,part].join(':');
 return {key,ttl,x,z,row:[area,id,kind,x,z,part,vx,vz,dx,dz]}
}
// Pure validation for a race-local visual effect. The race room checks
// driver, start time, car authority and event frequency before broadcasting.
// This path never edits the public street, tasks, service or walker leases.
export function raceStreetImpact(m,p){
 if(!m||!p)return null;
 if(m.walk!=null){
   const {walk,x,y,z,vx,vz}=m;
   if(typeof walk!=='string'||!/^n[A-Za-z0-9_-]{1,46}$/.test(walk)||
      ![x,y,z,vx,vz,p.x,p.y,p.z].every(Number.isFinite)||Math.abs(y-p.y)>2.24||
      Math.hypot(x-p.x,z-p.z)>11.6||Math.abs(x)>44000||Math.abs(z)>45000||
      Math.abs(y)>6000||Math.hypot(vx,vz)>38||Math.hypot(vx,vz)<.35)return null;
   return {key:'walk:'+walk,ttl:4400,walk,x,y,z,vx,vz}
 }
 const q=parse(m.row,p,m.transit);
 return q?{key:q.key,ttl:q.ttl,row:q.row,...(m.transit===true?{transit:true}:{})}:null
}
export function streetImpacts(ctx,free){
 const active=new Map(),limits=new WeakMap();
 let next=0;
 const inView=(p,o,t)=>{
   // Mesh drivers can be between sparse position checkpoints.
   const reach=208+(p.ride&&p.meshCity?Math.min(900,Math.max(0,t-(p.stamp||t))*.18):0);
   return (p.x-o.x)**2+(p.z-o.z)**2<=reach*reach
 };
 function tell(p,o,t,live){
   if(o.until<=t||!free(p)||!inView(p,o,t))return;
   ctx.send(p,{t:'field.streetCrash',row:o.row,ms:o.until-t,live});
   o.seen.add(p)
 }
 function closed(id,t){
   return active.get('0:'+id+':laneCart:0')?.until>t||active.get('0:'+id+':laneCart:1')?.until>t
 }
 function handle(p,m,t){
   if(!free(p)||p.ride?.seat!==0||!p.ride.id||p.reading||ctx.ward?.denied?.(p))return;
   const prev=limits.get(p)??t-1200;
   if(prev>t)return;
   limits.set(p,Math.max(t-1200,prev)+160);
   const o=parse(m.row,p,m.transit);
   if(!o||ctx.school?.inside(p)||ctx.school?.inside(o)||
      ctx.school?.hit(p,{x:o.x+o.row[8],z:o.z+o.row[9]}))return;
   const old=active.get(o.key);
   if(old?.until>t)return tell(p,old,t,false);
   if(active.size>=384)return;
   o.until=t+o.ttl;o.seen=new WeakSet();active.set(o.key,o);
   for(const q of ctx.players.values())tell(q,o,t,true)
 }
 function tick(t){
   if(!active.size||t<next)return;
   next=t+430;
   for(const [key,o] of active){
     if(o.until<=t){active.delete(key);continue}
     for(const q of ctx.players.values())if(!o.seen.has(q))tell(q,o,t,false)
   }
 }
 function join(p){
   const t=ctx.clock();
   for(const o of active.values()){
     o.seen.delete(p);tell(p,o,t,false)
   }
 }
 return {handle,closed,tick,join}
}
