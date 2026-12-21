import {raceStreetImpact} from './street-impacts.mjs';

// Only this heat can exchange contact effects. Positions used here have
// already passed the room's movement checks. No hit changes a public car,
// damages a player, reassigns a pedestrian, or grants a timing gate.
const {abs,max,min,sin,cos,hypot}=Math;
const shape=style=>[23,32,33].includes(style)?[.69,1.04,.97]:
  [20,21].includes(style)?[.49,1.15,1.41]:style===22?[1,2.73,1.02]:[.97,2.38,1.6];
const visible=p=>p&&!p.disconnected&&!p.hidden&&p.hp>0&&!p.transit;
const foot=p=>visible(p)&&!p.ride&&!p.activity&&!p.reading&&!p.phone&&!p.seat&&!p.flying;
const recentBump=new WeakMap();
function crossing(a,b,p,style){
 const [w,d,h]=shape(style),s=sin(b.a),c=cos(b.a);
 const dx=b.x-a.x,dz=b.z-a.z;
 // Clip the path against the car in local space, including bumper overhangs.
 // Do not rely on sampling a single point every network tick.
 let lo=0,hi=1;
 function slab(x,v,r){
   if(abs(v)<1e-6)return abs(x)<=r;
   const u=(x-r)/v,t=(x+r)/v;
   lo=max(lo,min(u,t));hi=min(hi,max(u,t));return lo<=hi
 }
 const x=p.x-a.x,z=p.z-a.z;
 return slab(x*c+z*s,dx*c+dz*s,w+.29)&&slab(x*s-z*c,dx*s-dz*c,d+.29)&&
   slab(p.y-a.y+(1.65-h)*.5,b.y-a.y,(1.65+h)*.5-.13)
}
export function raceContacts(ctx,room,team,start,user,visit){
 let sampleAt=0;
 const active=new Map(),last=new Map();
 function hit(p,v,m,now){
   if(m.room!==room.id||!visible(p)||p.activity!=='race')return;
   if(m.t==='activity.streetContact'){
     const msg=raceStreetImpact(m,p);
     if(!msg||now<(active.get(msg.key)||0))return;
     if(now-(v.fxStart||0)>=1000){v.fxStart=now;v.fxCount=0}
     if((v.fxCount||0)>=16)return;
     v.fxCount=(v.fxCount||0)+1;
     active.set(msg.key,now+min(msg.ttl,4400));
     visit(u=>{if(u!==p)ctx.send(u,{...msg,t:m.t,room:room.id})});
     return
   }
   const w=team.find(w=>w.member.id===m.target);
   if(!w||w===v||w.finish!==null||w.member.out)return;
   const time=now-start,target=w.ai?w.ai.sample(time):user(w);
   if(!target||target.disconnected||abs(p.y-target.y)>1.62)return;
   const dx=target.x-p.x,dz=target.z-p.z;
   const near=shape(v.member.style)[1]+shape(w.member.style)[1]+1.55;
   if(!(hypot(dx,dz)<=near)||now<(w.contactAt||0))return;
   const side=dx*cos(target.a)+dz*sin(target.a)<0?-1:1;
   if(w.ai){
     // The client can only name the opponent. The server derives a bounded
     // pace loss from accepted speeds, and never accepts a new finish time.
     const close=hypot(v.speed*sin(p.a)-target.speed*sin(target.a),v.speed*cos(p.a)-target.speed*cos(target.a));
     const loss=Math.round(min(210,75+close*5));
     const contact=w.contact={n:(w.contact?.n||0)+1,at:time,side,loss,total:(w.contact?.total||0)+loss};
     w.ai.contact(contact);w.contactAt=now+870;
     visit(u=>ctx.send(u,{t:m.t,room:room.id,target:m.target,contact}))
   }else{
     // A filtered peer may have stopped just short of the last mirrored
     // sample. Let the receiver solve the hit against its own chassis.
     w.contactAt=now+240;
     ctx.send(target,{t:m.t,room:room.id,source:p.id,x:p.x,y:p.y,z:p.z,a:p.a,speed:v.speed})
   }
 }
 function tick(now){
   if(now<start||now<sampleAt)return;
   sampleAt=now+54;
   for(const [k,until] of active)if(now>=until)active.delete(k);
   if(ctx.players.size<=room.members.length)return;
   const bystanders=[];
   for(const p of ctx.players.values())if(visible(p)&&!p.activity)bystanders.push(p);
   if(!bystanders.length)return;
   const streams=new Map();
   for(const v of team){
     if(v.finish!=null||v.member.out)continue;
     const o=v.ai?v.ai.sample(now-start):user(v);
     if(!o||o.disconnected)continue;
     const a=last.get(v),b={x:o.x,y:o.y,z:o.z,a:o.a,revision:v.revision,now};
     const moved=!a||b.x!==a.x||b.z!==a.z||b.y!==a.y;
     if(moved||a.now+360<now)last.set(v,b);
     const dt=a?(now-a.now)*.001:0;
     const dx=a?b.x-a.x:0,dz=a?b.z-a.z:0,len=hypot(dx,dz);
     const valid=moved&&dt>0&&dt<.38&&len>.16&&len/dt>2.95&&len<=dt*136+1.7&&a.revision===v.revision;
     for(const p of bystanders){
       if(abs(p.x-b.x)>150||abs(p.z-b.z)>150||abs(p.y-b.y)>40)continue;
       if(v.ai){
         if(!streams.has(p))streams.set(p,[]);
         streams.get(p).push([v.member.id,v.member.style,b.x,b.y,b.z,b.a,o.speed,o.pitch,o.roll,v.member.color])
       }
       if(!valid||!foot(p)||now<(recentBump.get(p)||0)||!crossing(a,b,p,v.member.style))continue;
       const impulse=min(11,2+len/dt*.51);
       recentBump.set(p,now+1550);
       ctx.send(p,{t:'activity.raceBump',room:room.id,source:v.member.id,x:p.x,y:p.y,z:p.z,
         vx:dx*impulse/len,vz:dz*impulse/len,vy:min(5.4,1.8+impulse*.39)});
       if(!v.ai)ctx.send(o,{t:'activity.trackHit',room:room.id})
     }
   }
   for(const [p,rows] of streams)ctx.send(p,{t:'activity.trackCars',room:room.id,rows},true)
 }
 return {hit,tick}
}
