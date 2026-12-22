// Keep the original pedestrian, route and WalkNet lease. Both sides can
// identify a rider from a fixed park walk or the two surveyed pavement ends.
const StreetSkaters=(()=>{
 // The west pedestrian bypass cuts through the lawn. The east line runs
 // between two rows of planters. Use parallel, paved lines on wheels only.
 const lanes={
   nspark8:[197.42,210.66,222.75,224.68,215.6,202.35].map(z=>[-164.2,z]),
   nspark1:[137.71,127.71,119.21,146.71].map(z=>[-82.8,z])
 };
 function route(n){
   if(n.courier)return 0;
   if(n.walkHome==='nspark8'&&n.path.length===lanes.nspark8.length)return 71;
   if(n.walkHome==='nspark1'&&n.path.length===lanes.nspark1.length)return 132;
   if(!n.extra||n.path?.length!==2)return 0;
   const [[x,z],[u,v]]=n.path;
   // Match WalkNet's centimetre precision, even when ownership changes.
   const h=(Math.imul(round(x*100),73856093)^Math.imul(round(z*100),19349663)^
            Math.imul(round(u*100),83492791)^Math.imul(round(v*100),2654435761))>>>0;
   if(h%9||hypot(round(x*100)-round(u*100),round(z*100)-round(v*100))<1190)return 0;
   return 1+h%10007
 }
 function ready(n){
   const key=n.path&&route(n);
   if(!key||n.type!=='citizen'||n.walkFriend||n.roadWalk||n.vendor||n.courtPass||n.courtSit||n.gathering||
      n.seated||n.pooled||n.captured||n.orbMasked||n.dead||n.hidden||n.streetDown||n.alarmed||n.streetTask||
      n.guest||n.partner||n.mate||n.follow||n.driver||n.passenger||n.overtime>sim||n.walkStun>sim||
      n.stuck>0||n.angry>0||n.strike>0||n.down>0||n.rescuedDown>0||n.panic>0||n.swim||
      n.wait>0||n.look>0||n.rn?.act&&n.rn.end>sim||abs(n.vy)>.52||abs(n.vx)+abs(n.vz)>1.08||
      typeof SchoolGuard!=='undefined'&&SchoolGuard.target(n))return null;
   const s=n.skate?.seed===key?n.skate:{seed:key,speed:n.speed,push:0,brake:0,turn:0,fall:0};
   // Shared clock, independent of local frame rate. A harmless spill is a
   // board animation, never a knock, injury, rescue or new network event.
   const time=Online.active&&Number.isFinite(Online.serverNow)?Online.serverNow*.001:sim;
   const phase=(time+key)%(68+key%37)/2.55;
   s.fall=phase<1?phase:0;
   const stroke=(time+key*.39)%(1.83+key%13*.059);
   s.push=s.fall||stroke>.79?0:stroke/.79;
   return s
 }
 function ride(n,t,target,dist){
   const s=ready(n);
   if(!s)return null;
   const path=lanes[n.walkHome]||n.path;
   let [x,z]=path[n.goal],d=hypot(x-n.x,z-n.z);
   if(d<.52&&!s.fall){
     n.goal=(n.goal+1)%path.length;
     [x,z]=path[n.goal];d=hypot(x-n.x,z-n.z)
   }
   // Aim slightly ahead on the path, carving inside the width of the
   // pavement. Roll through intermediate points, slow for a return turn.
   const [px,pz]=path[(n.goal+path.length-1)%path.length],[ux,uz]=path[(n.goal+1)%path.length];
   const len=max(.01,hypot(x-px,z-pz)),dx=(x-px)/len,dz=(z-pz)/len;
   const ahead=clamp((x-n.x)*dx+(z-n.z)*dz,0,len),lead=max(0,ahead-2.2);
   const curve=.23*sin(ahead*.61+s.seed)*min(1,ahead*.47);
   const aim=atan2(x-lead*dx+curve*dz-n.x,z-lead*dz-curve*dx-n.z);
   const delta=ang(n.a,aim),yaw=s.fall?0:clamp(delta*6,-2.85,2.85);
   s.heading=n.a+yaw*min(t,1/6);
   s.turn=damp(s.turn,-yaw/2.85,8,t);
   let limit=3.81+s.seed%8*.135;
   if((ux-x)*dx+(uz-z)*dz<0)limit=min(limit,sqrt(7.6*max(.14,d-.41)));
   if(abs(delta)>.68)limit=min(limit,.48);
   if(dist<4&&abs(n.y-target.y)<1.47){
     const X=target.x-n.x,Z=target.z-n.z;
     if(X*sin(n.a)+Z*cos(n.a)>0&&abs(X*cos(n.a)-Z*sin(n.a))<.85)
       limit=min(limit,sqrt(9*max(0,dist-1.13)))
   }
   // Only the planted foot propels the rider. Free wheels lose a little
   // speed between strokes. The first third of a fall absorbs momentum.
   const brake=limit<n.speed-.045;
   s.brake=s.fall?0:damp(s.brake,brake?1:0,10,t);
   if(brake||limit<.6||s.brake>.45)s.push=0;
   const kick=sin(PI*clamp((s.push-.30)/.39));
   s.speed=s.fall?max(0,n.speed-t*6.8):
     max(0,min(max(limit,n.speed-5.6*t),n.speed+t*(kick*9.8-.46)));
   if(s.fall>=.34)s.speed=0;
   return s
 }
 function mirror(n,t,previous){
   const s=ready(n);
   if(s){
     s.turn=damp(s.turn,clamp(ang(n.a,previous)/(t*2.85),-1,1),8,t);
     s.brake=damp(s.brake,!s.fall&&s.speed-n.speed>.06?1:0,10,t);
     if(s.brake>.45)s.push=0;
     s.speed=n.speed
   }
   if(s||n.skate)n.skate=s
 }
 return {ride,mirror}
})();
