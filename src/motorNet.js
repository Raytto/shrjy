// Online city mobility. Street taxis also support a local passenger journey.
/* @include online/workshop-front.js */
const MotorNet=(()=>{
 /* @include online/motor-cars.js */
 /* @include online/motor-orb.js */
 /* @include online/motor-phone.js */
 /* @include online/motor-stage.js */
 /* @include online/motor-workshop.js */
 /* @include online/motor-travel.js */
 /* @include online/motor-map-taxi.js */
 /* @include online/motor-curb.js */
 /* @include online/motor-rescue.js */
 /* @include online/motor-valet-scene.js */
 /* @include online/motor-valet.js */
 /* @include online/motor-solo.js */
 /* @include online/driver-beacon.js */
 /* @include online/driver.js */
 function raceArt(style,color){
   const src=catalog.get(style);
   return artwork({style,color:Number.isInteger(color)?color:src?.color??0xffc554})
 }
 // Only owned, usable cars that match this course may precede the rentals.
 // A live car has newer damage and fuel than its last garage save.
 function raceGarage(styles){
   const list=[];
   for(const style of styles){
     const spec=catalog.get(style),saved=garage[style];
     if(orbOwned.has(style)||!saved||!spec||spec.flight||!spec.price&&!(saved.revision>0))continue;
     const c=activeRecord(style);
     if(c.hp>0&&c.fuel>0&&!c.people?.some(id=>id&&id!==self()))list.push({style,color:c.color})
   }
   return list
 }
 function riderPoint(){
   return ready&&!blocked()&&!player.swim&&!player.fly&&!player.stool&&!booked()?pickup(16):null
 }
 function riderInfo(){
   return {owned:!!garage[16],swap:[...fleet.values()].some(s=>s.data.owner===self()&&s.data.style!==16)}
 }
 // Send only the network ids hit by the shot and their distance from
 // the blast. Test the rendered body, not an older room checkpoint.
 // Unclaimed scenery already uses FleetNet's separate zone-owner path.
 function impacts({x,y,z},radius=0){
   const hits=[];
   if(![x,y,z,radius].every(Number.isFinite)||radius<0||radius>10)return hits;
   const own=rideInfo?.id??Online.me?.ride?.id,reach=radius+.12;
   for(const {c,data:d} of fleet.values()){
     if(!c||c.dead||!d.hp||d.cab||d.id===own)continue;
     const dx=x-c.x,dz=z-c.z,dy=y-c.y;
     if(Math.abs(dx)>reach+5||Math.abs(dz)>reach+5||dy< -reach||dy>reach+3.1)continue;
     const bike=[15,16,20,21,23,32,33].includes(d.style),heavy=[8,9,10,13,14].includes(d.style);
     const width=bike?.46:heavy?1.4:1.1;
     const length=bike?1.1:d.style===8?4.6:heavy?3.55:2.56;
     const co=Math.cos(c.a),si=Math.sin(c.a);
     const gap=Math.hypot(Math.max(0,Math.abs(dx*co+dz*si)-width),
       Math.max(0,Math.abs(dz*co-dx*si)-length),Math.max(0,-dy,dy-(heavy?3.1:1.92)));
     if(gap<=reach)hits.push([d.id,gap<.12?0:Math.round(gap*1e5)/1e5])
   }
   return hits
 }
 // Read-only hook for the rear-window doodle. Only the actual owner
 // may draw, never a temporary driver or a vehicle in a live service.
 function parkedHatch(p){
   const me=self();
   if(me==null||vehicle)return;
   const match=s=>{
     const c=s?.c,d=s?.data;
     return d?.owner===me&&c&&!c.dead&&!c.passenger&&!d.weekend&&!d.cab&&!d.people?.some(Boolean)&&
       (c.style===0||c.style===7||c.style===35)&&c.hull>.78*c.hullMax&&
       abs(c.roll||0)<.17&&abs(c.sp)<.23&&abs(c.y-p.y)<2&&blip(c,p)<15
   };
   if(Online.active){
     for(const s of fleet.values())if(match(s))return s
   }else if(Online.solo){
     const s=Solo.parked();
     if(match(s))return s
   }
 }
 return {orbDescribe,orbBody,orbVehicles,orbHide,orbRestore,orbChance,parkedHatch,
   localGarage:Solo.checkpoint,
   curb:Curb,roadside:Roadside,valet:Valet,impacts,mapFare,bookMap,walletChanged,workshop:Atelier,riderPoint,riderInfo,driver:DriverDesk,carFor:id=>fleet.get(id)?.c,raceGarage,raceArt,init,join,reset,tick,draw,receive,peerMove,open,candidateRide,seatVerb,nearbyService,sceneKeys,ride,interact,key,claim,exit,dismount,destination,get sites(){return sites}}
})();
