import tracks from './race-tracks.mjs';
import {regattaTracks} from './regatta-tracks.mjs';
import {regattaRules} from './regatta-rules.mjs';
import {raceContacts} from './race-contact.mjs';
import {raceLimits,pilot,rivals,cross,progress,speedLimit,prize,kartTrack} from './activity-pace.mjs';
import {verifyDrive,checkTicket} from './race-proof.mjs';

// A grid car is a temporary replica. A street model is allowed only after
// checking the driver's or passenger's actual seat in the vehicle module.
const road=[0,1,2,3,4,5,6,7,12,20,21,24,25,26,27,28,29,30,31];
const channels=regattaTracks(),water=regattaRules();
// The separate catalogue keeps older clients from treating a water course
// as a road venue, or offering a garage vehicle at a pier.
export const regattas=channels.map(q=>({
 id:q.id,name:q.name,route:true,water:true,km:q.length/1000,cap:q.grid.length,zones:q.zones,
 limits:raceLimits(q),currentStyles:[],styles:[0],gates:q.stations.length
}));
export const clubs=Object.values(tracks).map(q=>({
 id:q.id,name:q.name,route:q.route,km:q.length/1000,cap:q.grid.length,zones:q.zones,
 limits:raceLimits(q),currentStyles:kartTrack(q)?[...road,23,32,33]:q.id==='gp'?[...road,22]:road,
 styles:kartTrack(q)?[23,32,33]:q.id==='gp'?[22,2,5,6,29,28,20,21,0,4,3]:[2,5,6,20,21]
}));
const quantize=v=>Math.round(v*100)/100;
const roundAngle=a=>Math.round(a*1000)/1000;
const at=([x,y,z,a,s])=>({x,y,z,a,s,speed:0,pitch:0,roll:0,brake:false,wheelRate:0});
export function race(ctx,room,done){
 const q=tracks[room.track]||channels.find(t=>t.id===room.track),n=q.stations.length,count=n*room.laps;
 const start=ctx.clock()+3000,endAt=start+room.limit;
 const roster=room.solo||room.scheduled?[...room.members,...rivals(q,room)]:room.members;
 const team=roster.map((m,i)=>({
   ...at(q.grid[i]),member:m,splits:[],next:0,seq:-1,gain:0,finish:null,place:0,stamp:start,
   lastRecover:0,credit:5,revision:0,grid:q.grid[i],rank:i+1,ai:m.ai?pilot(q,room,i):null
 }));
 const pilots=team.filter(v=>v.ai).sort((a,b)=>a.ai.finish-b.ai.finish);
 const driver=p=>team.find(v=>!v.ai&&v.member.id===p.id&&!v.member.out);
 const user=v=>!v.ai&&!v.member.out&&ctx.players.get(v.member.id);
 // Mixed-version grids keep the legacy stream. Peers can request live
 // server snapshots if even one direction of a race link stops working.
 const compatible=p=>p?.meshCity&&Number.isInteger(p.slot);
 // Water requires consecutive hull samples, including the reaches between
 // gates. The same room stream works when direct links are unavailable.
 let nodes=!q.water&&room.members.every(m=>compatible(ctx.players.get(m.id)));
 const slow=()=>nodes&&team.some(v=>v.slow&&v.finish===null&&user(v)&&!user(v).disconnected);
 let broadcastAt=0,endedAt=0;
 let podium=0,closed=false;
 function visit(fn){for(const v of team){const p=user(v);if(p)fn(p,v)}}
 const contacts=q.water?null:raceContacts(ctx,room,team,start,user,visit);
 function elapsed(now){return Math.ceil(Math.min(endedAt||now,endAt)-start)}
 function welcome(p){
   ctx.send(p,{t:'activity.race',room:room.id,track:q.id,name:q.name,style:room.style,
     laps:room.laps,stations:n,elapsed:elapsed(ctx.clock()),fee:room.fee+(driver(p)?.member.rental||0),limit:room.limit,solo:room.solo,
     ...(nodes?{city:1,checkpoints:q.stations,length:q.length,width:q.w,prizes:room.prizes}:{}),
     members:team.map(({member:m,grid,contact})=>({...(contact?{contact}:{}),id:m.id,name:m.name,grid,style:m.style,ai:!!m.ai,color:m.color,mods:m.mods,
       ...(nodes&&!m.ai?{slot:ctx.players.get(m.id)?.slot}:{})}))})
 }
 function mark(v){
   return progress(q,v.grid,v,v.next,room.laps)
 }
 function advance(now){
   const time=elapsed(now);
   if(pilots.some(v=>v.contact))pilots.sort((a,b)=>a.ai.finish-b.ai.finish);
   for(const v of pilots){
     if(v.finish!==null)continue;
     if(q.water){
       const progress=water.opponent(q,v.ai,time);
       Object.assign(v,progress.v);v.next=progress.next
     }else{
       Object.assign(v,v.ai.sample(time));
       while(v.next<count&&v.s>=q.stations[v.next%n][4]+Math.floor(v.next/n)*q.length)v.next++
     }
     if(time>=v.ai.finish&&(!q.water||v.next===count)){
       v.next=count;v.place=++podium;v.finish=v.ai.finish;v.speed=0
     }
   }
 }
 function sync(now,one,critical=false){
   if(!endedAt)advance(now);
   for(const v of team)if(!v.ai)v.s=mark(v);
   const ordered=[...team].sort((a,b)=>(a.place||Infinity)-(b.place||Infinity)||
     Number(a.member.out)-Number(b.member.out)||b.s-a.s);
   ordered.forEach((v,i)=>v.rank=i+1);
   const message={t:'activity.field',room:room.id,elapsed:elapsed(now),left:endedAt?0:Math.max(0,endAt-now),over:!!endedAt,
     ...(nodes?{city:1,socket:slow(),ack:team.map(v=>v.seq),verified:team.map(v=>!!v.node)}:{}),
     rows:team.map(v=>[quantize(v.x),quantize(v.y),quantize(v.z),roundAngle(v.a),quantize(v.speed),
       roundAngle(v.pitch),roundAngle(v.roll),v.brake,v.next,quantize(v.s),v.rank,v.finish,
       v.gain,!!v.member.out,v.revision,!!user(v)?.disconnected,
       ...(v.wheelRate&&now-v.stamp<650?[v.wheelRate]:[])])};
   // Only send cumulative split times from accepted crossings. Keep the
   // compact position tuple and the optional wheel-rate field unchanged.
   if(team.some(v=>v.splits.length))message.splits=team.map(v=>v.splits.slice());
   if(endedAt)message.gaps=team.map(v=>{
     if(v.finish!=null||v.member.out||v.next>=count)return null;
     const [x,,z]=q.stations[v.next%n];return Math.round(Math.hypot(v.x-x,v.z-z))
   });
   if(one)ctx.send(one,message);else{
     visit(p=>ctx.send(p,message,!critical&&!endedAt));
     broadcastAt=now+(nodes&&!message.socket?5000:100)
   }
 }
 function startGrid(){
   visit((p,v)=>{ctx.teleport(p,v.x,v.y+.07,v.z,v.a);welcome(p)});
   sync(ctx.clock())
 }
 function finish(v,p,now,ticket){
   if(v.finish!==null)return;
   // Resolve rivals that crossed between two network ticks before awarding
   // this player. AI places count but no virtual account is created.
   advance(now);
   const result=checkTicket(ticket,elapsed(now),v.ms,podium+1,prize(room.prizes,podium+1));
   podium=result.place;v.place=podium;v.finish=result.time;v.speed=0;v.node=result.node;
   if(!q.route)v.splits.push(v.finish);
   // The pending receipt points to this same array. An interrupted podium
   // must restore a finisher to the destination bank without a second prize.
   if(q.water)v.member.home.splice(0,4,...q.exit);
   room.arrived(p);
   v.gain=result.gain;
   if(v.gain&&!ctx.earn(p,v.gain,q.name+' · 第 '+v.place+' 名'))v.gain=0;
   ctx.receipt?.(p,'race',q.name+' · 第 '+v.place+' 名',v.gain,v.finish,room.fee+(v.member.rental||0));
   ctx.save(p);
   if(team.every(w=>!user(w)||w.finish!==null))end(now);
   else sync(now,null,true)
 }
 function drive(p,v,m,now){
   // Only the fastest road profile (407 km/h stock) can cross the
   // stock validation limit with a server-verified engine upgrade.
   const maxSpeed=q.water?water.top:speedLimit(q,v.member.style,v.member.mods);
   if(m.revision!==v.revision||!Number.isSafeInteger(m.seq)||m.seq<=v.seq||
     ![m.x,m.y,m.z,m.a,m.pitch,m.roll,m.speed].every(Number.isFinite)||
     Math.abs(m.a)>100000||Math.abs(m.pitch)>4||Math.abs(m.roll)>4||
     Math.abs(m.speed)>maxSpeed||Math.hypot(m.x-p.x,m.z-p.z,m.y-p.y)>maxSpeed*1.25+8)return;
   const budget=Math.min(maxSpeed*(nodes?5.6:1.3),v.credit+maxSpeed*(now-v.stamp)/1000);
   const delta=Math.hypot(m.x-v.x,m.y-v.y,m.z-v.z);
   if(q.water&&(delta>budget||!water.segment(q,v,m,v.next))){
     // Roll back a launch from dry land, a long gap or a packet cutting a
     // bend. Changing revision invalidates in-flight poses from that leg.
     v.revision++;v.seq=m.seq;v.stamp=now;v.credit=3;v.speed=0;
     reset(p,v);return
   }
   if(delta>budget)return;
   const lap=Math.floor(v.next/n),prior=slow();
   if(nodes){
     const proof=verifyDrive(q,v,m,count,elapsed(now),maxSpeed,budget);
     if(!proof||proof.ms>room.limit)return;
     Object.assign(v,proof,{slow:m.peer!==true})
   }else v.credit=budget-delta;
   v.stamp=now;v.seq=m.seq;
   // Only a forward crossing of the next timing station on the right deck
   // counts. A packet may legitimately span several gates during jitter.
   while(!nodes&&v.next<count&&(q.water?water.cross(v,m,q.stations[v.next]):cross(v,m,q.stations[v.next%n],q))){
     const distance=Math.floor(v.next/n)*q.length+q.stations[v.next%n][4]-v.grid[4];
     if(distance>maxSpeed*(now-start)/1000+5)break;
     v.next++;
     if(q.water)break
   }
   Object.assign(v,{x:m.x,y:m.y,z:m.z,a:m.a,pitch:m.pitch,roll:m.roll,speed:m.speed,brake:!!m.brake});
   // A free-spinning axle is visual only. It cannot count as travel or a timing gate.
   v.wheelRate=Math.abs(m.roll)>=1.26&&Number.isInteger(m.wheelRate)&&Math.abs(m.wheelRate)<=320?m.wheelRate:0;
   if(v.next===count)finish(v,p,now,nodes?m.ticket:null);
   else{
     const crossed=Math.floor(v.next/n)!==lap;
     if(crossed)v.splits.push(nodes?v.ms:elapsed(now));
     if(nodes&&(prior!==slow()||crossed))sync(now,null,true)
   }
 }
 function recover(p,v,now){
   if(now-v.lastRecover<1200)return;
   v.lastRecover=now;
   const point=v.next?q.stations[(v.next-1)%n]:v.grid;
   Object.assign(v,at(point),{credit:5,stamp:now,revision:v.revision+1,ms:0});
   ctx.teleport(p,v.x,v.y+.07,v.z,v.a);
   reset(p,v);if(nodes)sync(now,null,true)
 }
 function reset(p,v){
   ctx.send(p,{t:'activity.reset',room:room.id,point:[v.x,v.y,v.z,v.a,mark(v)],revision:v.revision,next:v.next,
     ...(nodes?{seq:v.seq,ms:v.ms||0}:{})})
 }
 function resume(p){
   const v=driver(p);if(!v)return;
   if(nodes&&!compatible(p)){
     nodes=false;visit(u=>welcome(u));reset(p,v);sync(ctx.clock(),null,true);return
   }
   welcome(p);reset(p,v);sync(ctx.clock(),nodes?null:p,true)
 }
 function handle(p,m){
   const v=driver(p),now=ctx.clock();
   if(closed||!v||v.finish!==null||now<start||now>=endAt||endedAt)return;
   if(m.t==='activity.carContact'||m.t==='activity.streetContact')return contacts?.hit(p,v,m,now);
   if(m.t==='activity.drive')drive(p,v,m,now);
   if(m.t==='activity.recover')recover(p,v,now)
 }
 function end(now){
   if(endedAt)return;
   advance(now);endedAt=now;
   // Timeouts are final results too. On a later restart an unfinished
   // receipt must not turn a missed time limit into a refunded entry fee.
   visit((p,v)=>{if(v.finish===null){room.arrived(p);ctx.save(p)}});
   sync(now);room.finished()
 }
 function tick(now){
   if(closed)return;
   if(!team.some(user)||endedAt&&now-endedAt>=30000){closed=true;done();return}
   if(endedAt)return;
   if(now>=endAt||team.every(v=>!user(v)||v.finish!==null))return end(now);
   contacts?.tick(now);
   if(now>=broadcastAt)sync(now)
 }
 function changed(){
   const now=ctx.clock();tick(now);if(nodes&&!closed&&!endedAt)sync(now,null,true)
 }
 // A driver waiting for green, already over the line or no longer in the
 // heat cannot be the city's fallback traffic simulator.
 function streetTraffic(p,t){
   return (q.id==='ringse'||q.id==='ringsw')&&!closed&&!endedAt&&t>=start&&t<endAt&&driver(p)?.finish===null
 }
 return {start:startGrid,handle,tick,resume,leave:changed,disconnect:changed,endAt,streetTraffic}
}
