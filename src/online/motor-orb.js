 // The orb UI only reports a target lease. The room owns every seat,
 // garage slot, damage, paint, fuel and street lease behind this handle.
 const orbOwned=new Set();
 const orbStoredText=()=>window.parkLanguage?.en?'In a capture orb · Release first':'精灵球中 · 请先放出';
 function orbChance(c){
   if(c.motorOwner&&c.motorOwner===self()||!Online.active&&c.owned)return 1;
   if(c.rig)return .65;
   if([15,16,20,21,23,32,33,36,37,38,40,41,42,43,44].includes(c.style))return .83;
   return [2,5,6,22,29].includes(c.style)?.65:.77
 }
 function orbBody(item){
   const i=item?.style;
   if(i===18||i===19)return {style:i,rig:true,support:i===19?3:2,def:i===19?
     {w:6.68,d:7.94,h:1.97}:{w:2.76,d:7.56,h:2.52}};
   const def=Number.isInteger(i)&&i!==31&&i!==34&&drivingProfiles[i];
   return def?{style:i,def}:null
 }
 function orbAvailable(d){
   return d&&d.hp>0&&(!d.owner||d.owner===self())&&!d.people.some(Boolean)&&!d.cab&&
     !d.weekend&&!d.valet&&!d.coasting&&(!d.rescue||d.rescue.done)&&abs(d.speed||0)<=1.6&&
     !(d.style===16&&d.foodBox)&&(!catalog.get(d.style)?.flight||d.owner===self()&&abs(d.y-player.y)<=3.4)
 }
 function orbDescribe(c){
   if(!Online.active||!ready||!c||c===vehicle||c.dead||c.wyrm||c.captured||c.onlineRace||
     c.trackCar||c.cupBot||c.response||c.passenger===player||!catalog.has(c.style)||!orbBody(c)||
     typeof RideEvents!=='undefined'&&RideEvents.busy(c))return null;
   if(c.motorId!=null){
     const d=fleet.get(c.motorId)?.data;
     return orbAvailable(d)?{group:'vehicle',motor:d.id,style:d.style,...poseOf(c)}:null
   }
   if(c.rig||c.style===11||c.motorRemote||c.motorOwner||c.motorPeople?.some(Boolean)||!c.hullMax||!(c.hull>0))return null;
   // A local ambient car can be targeted between spawn and its first
   // checkpoint. Ask its actual zone writer to publish before the throw.
   if(!c.streetId&&(!ZoneNet.owns(c.x,c.z)||!FleetNet.spawn(c)))return null;
   if(ZoneNet.local(c.streetId))ZoneNet.flush(true,c.streetId);
   return {group:'vehicle',street:c.streetId,style:c.style,...poseOf(c)}
 }
 function orbVehicles(fn){
   if(!Online.active||!ready)return;
   for(const s of fleet.values()){
     const d=s.data;
     if(!orbAvailable(d)||!visible(s)||blip(player,d)>38||
       s.c&&(s.c===vehicle||(s.c.rig?parkedRigs:cars).includes(s.c)))continue;
     const body=orbBody(d);
     if(body)fn({...body,...poseOf(d),motorId:d.id,motorOwner:d.owner,color:d.color,hull:d.hp,hullMax:100})
   }
 }
 function orbHide(m){
   if(!m)return;
   const key=m.street??(typeof m.motor==='string'?m.motor:null);
   if(key){
     FleetNet.drop(key,'orb');
     FleetNet.held([key])
   }
   const s=fleet.get(m.motor);
   if(s&&!s.data.people.some(Boolean)){forget(s);fleet.delete(m.motor)}
 }
 function orbRestore(m){
   // Release reuses the same street id under a motor lease. Its normal
   // motor.remove returns the parking bay after the zone takes over.
   const key=m?.street;
   if(key&&ZoneNet.has(key)&&!fleet.has(key))FleetNet.returned(key)
 }
