// Passers-by already receive the normal position stream. Render a borrowed
// car from that stream instead of a person running down the track at 200 km/h.
// It is deliberately absent from cars, so traffic and F cannot claim it.
const spectators=new Map();
let lastWatchPose=0;
function trackCars(m){
 if(race?.online||!rooms.some(r=>r.id===m.room&&r.playing&&r.kind==='race'))return;
 const stamp=performance.now();
 for(const [id,style,x,y,z,a,sp,pitch,roll,color] of m.rows){
   const key=m.room+':'+id;
   let c=spectators.get(key);
   if(!c){
     c=buildCar(x,z,a,color??paint[1],style);
     Object.assign(c,{eventID:m.room,cupBot:true,onlineRace:true,y});
     spectators.set(key,c)
   }
   c.snap={x,y,z,a,sp,pitch,roll,stamp}
 }
}
function watch(dt){
 const stamp=performance.now();
 for(const r of rooms){
   if(!r.playing||r.kind!=='race')continue;
   for(const u of r.members){
     const p=Online.peers.get(u.id);
     if(p?.activity!=='race'||stamp-p.at>2800||hypot(p.x-camera.position.x,p.z-camera.position.z)>175)continue;
     let c=spectators.get(p.id);
     if(!c||c.eventID!==r.id){
       c=r.water?JinjiangBoats.raceBoat(p.x,p.z,p.a,(u.bib||1)-1):
         buildCar(p.x,p.z,p.a,u.color??paint[(u.bib||1)-1],u.style??r.style);
       if(u.mods)Tyres.mount(c,u.mods);
       Object.assign(c,{eventID:r.id,cupBot:true,onlineRace:true});
       spectators.set(p.id,c)
     }
     const delta=blip(c,p),speed=delta/max(dt,.004);
     c.sp=mix(c.sp,speed>140?0:speed,1-exp(-dt*15));
     c.tyrePhase-=c.sp*dt/c.def.r;
     const d=c.sp<1?0:clamp(ang(c.a,p.a)/max(dt,.004),-2,2);
     c.turn=mix(c.turn,clamp(d*c.def.axle/max(4,c.sp),-.42,.42),.26);
     c.roll=mix(c.roll,d*(c.style===20||c.style===21||(c.style>=40&&c.style<=44)?-.22:.037),.26);
     c.pitch=mix(c.pitch,clamp(Math.atan2(p.y-c.y,max(delta,.1)),-.35,.35),.25);
     Object.assign(c,{x:p.x,y:p.y,z:p.z,a:p.a,seen:stamp})
   }
 }
 let near=false;
 for(const [id,c] of spectators){
   const s=c.snap;
   if(s&&stamp-s.stamp<=400&&rooms.some(r=>r.id===c.eventID&&r.playing)){
     const lead=clamp((stamp-s.stamp)/1000,0,.12)*s.sp,k=1-exp(-20*dt);
     c.x=mix(c.x,s.x+sin(s.a)*lead,k);c.z=mix(c.z,s.z-cos(s.a)*lead,k);
     c.y=mix(c.y,s.y,k);c.a+=ang(c.a,s.a)*k;c.sp=s.sp;c.roll=s.roll;c.pitch=s.pitch;
     c.tyrePhase-=s.sp*dt/c.def.r;c.seen=stamp
   }
   if(c.seen!==stamp)spectators.delete(id);
   else if(hypot(player.x-c.x,player.z-c.z)<72)near=true
 }
 if(near&&Online.cityLink&&!vehicle&&!gate&&stamp-lastWatchPose>=92){
   lastWatchPose=stamp;Online.position(true)
 }
}
function labels(show){
 if(race?.online){
   for(const rider of race.riders)if(!rider.me&&!rider.out&&rider.finish==null)show(rider.id,rider.car,rider.ai?rider.name:'')
 }else for(const [id,c] of spectators)show(id,c,'')
}
function draw(){
 if(!race?.online)for(const c of spectators.values())c.regatta?JinjiangShapes.draw(c):carMesh(c)
}
