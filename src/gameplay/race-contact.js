// A race has the usual car bodies, tyres and rails. Replica cars never get
// ownership of another driver's position, garage, score or damage counter.
const RaceContacts=(()=>{
 function close(c,b,x,z,si,co){
   const dx=x-c.x,dz=z-c.z;
   if(abs(x-b.x)>9+abs(dx)||abs(z-b.z)>9+abs(dz))return;
   const steps=min(28,max(1,ceil(hypot(dx,dz)/.41)));
   for(let i=0;i<=steps;i++){
     const u=i/steps,X=c.x+dx*u,Z=c.z+dz*u;
     if(nearCarBody(c,b,X,Z,si,co))return {X,Z,u}
   }
 }
 function bounce(r,c,b,p,h){
   if(h.jn<=.00001)return;
   const hero=c===r.car||b===r.car;
   const slip=c.slip;
   RoadImpulse.push(c,h);
   Tyres.trip(c,slip,c.slip,false);
   if(p&&(r.online||!r.course)){
     if(!r.online){
       // An offline guide-path pilot retains speed and lateral momentum
       // between poses. Apply the equal and opposite reaction there.
       p.speed=max(0,p.speed+h.bx*sin(b.a)-h.bz*cos(b.a));
       p.lat=clamp(p.lat+h.bx*cos(b.a)+h.bz*sin(b.a),-8,8);
       b.sp=p.speed
     }else if(h.closing>.85){
       if(!(p.notifyAt>sim)){
         p.notifyAt=sim+.31;
         r.pendingHits??=new Set();r.pendingHits.add(p.id)
       }
       p.reactionUntil=sim+.18
     }
   }else if(!b.streetMirror&&!b.motorRemote&&!b.motorHold){
     RoadImpulse.push(b,h,true);
     if(!p){
       if(typeof AutoFlow!=='undefined'&&AutoFlow.owns(b))AutoFlow.bump(b,h.closing);
       b.racingPush=sim+1.66;
       if(h.closing>3.25)b.bot=false
     }
   }
   if(!hero)return;
   RoadImpulse.scrub(r.car,V(h.px,r.car.y+.58,h.pz),h,true);
   if(h.closing>2&&r.car.locked<=0){
     r.car.locked=.19;shaking=max(shaking,.076);sfx('bonk',clamp(.2+h.closing/28,.25,.86))
   }
 }
 function resolve(r,c,x,z,t,probe){
   const si=sin(c.a),co=cos(c.a);
   for(const b of cars){
     if(c===b||b.dead||b.cupDone||abs(x-b.x)>9+abs(x-c.x)||abs(z-b.z)>9+abs(z-c.z))continue;
     const p=b.cupBot||b.onlineRace||b===r.car?r.riders.find(v=>v.car===b):null;
     if(p&&(p.out||p.finish!=null||p.away||p.penalty>0))continue;
     const at=close(c,b,x,z,si,co);if(!at)continue;
     const h=RoadImpulse.pair(c,b,at.X,at.Z);
     bounce(r,c,b,p,h);
     // Remove only the remaining inward movement. A car already backing
     // out of contact is free to leave. Never shove it through a rail.
     const into=(x-at.X)*h.nx+(z-at.Z)*h.nz;
     const peel=clamp((h.depth-.048)*.45,0,min(.16,t*6.6));
     if(!h.jn&&(!peel||into>0))continue;
     const d=peel-min(0,into),X=x+h.nx*d,Z=z+h.nz*d;
     if(!chassisContact(c,X,Z,si,co,probe,c.a,c.x,c.z)){x=X;z=Z}
     else if(at.u<1){x=c.x;z=c.z}
   }
   return {x,z}
 }
 // A fast incoming replica can traverse the stationary player's entire
 // footprint between snapshots. Sweep its actual rendered segment as well.
 function moved(r,p,x,z,a,t){
   const b=p.car,c=r.car,X=b.x,Z=b.z;
   if(!r.started||p.out||p.away||p.finish!=null||r.finished||t<=0||hypot(X-x,Z-z)>min(13,t*190+.3))return;
   b.x=x;b.z=z;
   try{
     if(typeof StreetImpacts!=='undefined')StreetImpacts.people(b,X,Z,a,t,false);
     const hit=close(b,c,X,Z,sin(b.a),cos(b.a));
     if(!hit||p.reactionUntil>sim)return;
     b.x=hit.X;b.z=hit.Z;
     const h=RoadImpulse.pair(c,b,c.x,c.z);
     bounce(r,c,b,p,h)
   }finally{b.x=X;b.z=Z}
 }
 // The room only needs a fresh race proof if two cars might touch
 // before the next accepted reports. Parallel lanes can stay on the
 // regular peer stream even on a compact track.
 function approaching(c,p){
   if(p.me||p.ai||p.out||p.away||p.finish!=null)return false;
   const b=p.car,x=b.x-c.x,z=b.z-c.z;
   if(abs(x)>138||abs(z)>138||abs(b.y-c.y)>2.87)return false;
   const u=RoadImpulse.velocity(c),v=RoadImpulse.velocity(b),dx=v.x-u.x,dz=v.z-u.z;
   if(abs(u.x)+abs(u.z)+abs(v.x)+abs(v.z)<.5)return false;
   // Expand the two oriented footprints slightly for steering and lag.
   // Intersect the time intervals on all four separating axes.
   const cs=sin(c.a),cc=cos(c.a),bs=sin(b.a),bc=cos(b.a);
   const dot=abs(cs*bs+cc*bc),turn=abs(cs*bc-cc*bs);
   let lo=0,hi=.51;
   function within(x,v,a,b,d){
     const h=.5*(a+b*dot+d*turn)+.76;
     if(abs(v)<.00001)return abs(x)<=h;
     const k=(-h-x)/v,j=(h-x)/v;
     lo=max(lo,min(k,j));hi=min(hi,max(k,j));
     return lo<=hi
   }
   const f=c.def,g=b.def;
   return within(x*cc+z*cs,dx*cc+dz*cs,f.w,g.w,g.d)&&within(x*cs-z*cc,dx*cs-dz*cc,f.d,g.d,g.w)&&
     within(x*bc+z*bs,dx*bc+dz*bs,g.w,f.w,f.d)&&within(x*bs-z*bc,dx*bs-dz*bc,g.d,f.d,f.w)
 }
 function report(r){
   if(!r.online)return;
   if(!(r.checkTraffic>sim)){
     r.checkTraffic=sim+.12;
     if(r.riders.some(p=>approaching(r.car,p)))r.visibleUntil=sim+.31;
     for(const p of Online.peers.values())if(!p.activity&&hypot(p.x-r.car.x,p.z-r.car.z)<180){
       r.visibleUntil=sim+.31;break
     }
   }
   if(!r.pendingHits?.size)return;
   Online.position(true);
   for(const target of r.pendingHits)Online.send({t:'activity.carContact',room:r.netId,target});
   r.pendingHits.clear()
 }
 function receive(m){
   const r=race;if(!r?.online||r.netId!==m.room||!r.started||r.finished)return;
   if(m.t==='activity.trackHit'){r.car.sp*=.963;shaking=max(shaking,.07);return}
   const p=r.riders.find(p=>p.id===(m.target??m.source));
   if(!p||p.me||p.out||p.finish!=null)return;
   if(p.ai){p.pilot?.contact(m.contact);return}
   const c=r.car,b=p.car;
   if(p.reactionUntil>sim||![m.x,m.y,m.z,m.a,m.speed].every(Number.isFinite)||
      abs(c.y-m.y)>1.6||hypot(c.x-m.x,c.z-m.z)>(b.def.d+c.def.d)*.5+1.45)return;
   const other={...b,x:m.x,y:m.y,z:m.z,a:m.a,sp:m.speed};
   const h=RoadImpulse.pair(c,other,c.x,c.z);
   if(h.jn<=0||h.depth<-.88)return;
   p.reactionUntil=sim+.2;p.notifyAt=sim+.32;
   bounce(r,c,other,p,h)
 }
 function byFoot(m){
   if(race||vehicle||gate||player.fly||player.stool||player.swim||!Online.me?.hp||Online.me.activity||
      ![m.vx,m.vy,m.vz,m.x,m.y,m.z].every(Number.isFinite)||hypot(m.vx,m.vz)>11.01||
      m.vy<0||m.vy>5.41||abs(player.y-m.y)>1.7||hypot(player.x-m.x,player.z-m.z)>4.5)return;
   player.vx+=m.vx;player.vz+=m.vz;player.vy=max(player.vy,m.vy);player.ground=false;
   shaking=max(shaking,.12);sfx('bonk',.55)
 }
 return {resolve,moved,report,receive,byFoot}
})();
