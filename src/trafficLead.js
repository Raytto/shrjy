// Traffic streaming follows road-space velocity, not the camera. Slow traffic
// retains the old circular population and rendering budgets. The extra distance
// covers travel during the next few refreshes plus several seconds to react.
const TrafficLead=(()=>{
 let local=null,requests=[];
 function profile(o,vx,vz,last){
   const speed=hypot(vx,vz);
   if(!(speed>(last?12:16))||o.y>120)return null;
   const u=clamp((speed-12)/19),range=budget.carRange+55;
   const display=min(580,range+u*max(69,speed*4.65-range+90));
   const spawn=min(778,display+36+u*min(158,speed*1.83));
   return {x:o.x,y:o.y,z:o.z,dx:vx/speed,dz:vz/speed,speed,u,range,display,spawn}
 }
 function update(o){
   const s=o?.sp||0,v=o?.slip||0,a=o?.a||0;
   local=s&&!o.rig?profile(o,s*sin(a)+v*cos(a),-s*cos(a)+v*sin(a),local):null;
   requests=local?[local]:[];
   if(Online.active)for(const peer of Online.peers.values()){
     if(!peer.ride||peer.ride.seat!==0||peer.ride.id===Online.me.ride?.id||peer.activity||
        performance.now()-peer.at>1300||hypot(o.x-peer.x,o.z-peer.z)>990)continue;
     const t=profile(peer,peer.leadX||0,peer.leadZ||0,false);if(t)requests.push(t)
   }
 }
 function sector(p,x,z){
   const dx=x-p.x,dz=z-p.z;
   const along=dx*p.dx+dz*p.dz;
   if(along<0)return -1;
   const side=abs(dx*p.dz-dz*p.dx);
   return side<36+along*.52?along:-1
 }
 function visible(c){
   if(!local)return false;
   const d=sector(local,c.x,c.z);
   return d>=0&&(local.x-c.x)**2+(local.z-c.z)**2<local.display**2
 }
 function keep(c){
   for(const p of requests)if(sector(p,c.x,c.z)>=0&&(p.x-c.x)**2+(p.z-c.z)**2<(p.spawn+50)**2)return true;
   return false
 }
 function safe(x,z,y=0){
   if(Online.active&&!FleetNet.allowed(x,z,y))return false;
   for(const p of requests){
     const dx=x-p.x,dz=z-p.z,d=dx*dx+dz*dz;
     if(d>=(p.spawn+44)**2||abs(y-p.y)>max(6,sqrt(d)*.16))continue;
     const u=dx*p.dx+dz*p.dz;
     // No artificial close births when a lane changes, or on a fast
     // approach to a district owned by someone else.
     if(d<min(p.display+19,595)**2&&u> -24)return false;
     if(u<0&&p.u>.39)return false
   }
   return true
 }
 function nearOther(c){
   if(!Online.active)return false;
   for(const p of Online.peers.values())if((p.x-c.x)**2+(p.z-c.z)**2<191**2)return true;
   return false
 }
 return {update,profile,sector,visible,keep,safe,nearOther,get local(){return local},get requests(){return requests}}
})();
