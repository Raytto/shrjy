 // One physical vehicle per network id, including the driver's local car.
 // Only that driver runs the game physics. Others render time-filtered samples.
 const fleet=new Map(),catalog=new Map(),bySeat=new Map();
 const trim=n=>Math.round(n*100)/100;
 const hpOf=c=>trim(100*clamp(c.hull/c.hullMax));
 const poseOf=c=>({x:trim(c.x),y:trim(c.y),z:trim(c.z),a:trim(c.a)});
 const self=()=>(Online.me||Online.solo)?.id;
 const motorTime=()=>Online.solo&&!Online.active?Solo.clock():Online.serverNow;
 const actor=()=>vehicle||player;
 const mine=()=>Online.solo&&!Online.active?Solo.current():rideInfo&&fleet.get(rideInfo.id);
 const booked=()=>Online.solo&&!Online.active?Solo.booked():[...fleet.values()].find(s=>s.data.cab?.for===self());
 const downed=()=>(Online.me||Online.solo)?.hp<=0;
 const busy=()=>downed()||vehicle?.onlineRace||
   Online.me?.activity&&!(Online.me.activity==='queue'&&ActivityNet.gathering());
 const send=(cmd,m={})=>!downed()&&(Online.solo&&!Online.active?Solo.send(cmd,m):Online.send({t:'motor.'+cmd,seq:++seq,...m}));
 const note=text=>Online.notice(text);
 const siteName=s=>s.name+' · '+(s.kind==='shop'?'维修 / 改装':AtlasPlaces.label(s.kind));
 const blocked=()=>busy()||!!rideInfo||!!vehicle;
 const coats=[0x079b82,0x4986ed,0xe46849,0x85b448,0xf5b52f,0x9262d8,0xf06e98,0x344957];
 const tones=[0xffc590,0xdba37a,0xffcc9b,0xe4ae82,0xf4c8a4,0x99654d,0xe7b284,0xffcea3];
 // One driver per booking. The same dispatch ID produces the same driver
 // for passengers, onlookers and riders returning during a paid journey.
 function cabDriver(id){
   if(typeof id==='string')id=Array.from(id).reduce((n,x)=>(n*31+x.charCodeAt(0))>>>0,0);
   return {jobStyle:10,styleId:id,paidCab:true,folk:['uncle','sis','uncle','',''][id%5],
     palette:[0x488d9e,0x5f5886,0x697966,0x5278a4,0x548d88][id%5],
     skin:tones[id%tones.length],hair:0x241c1c,seated:true}
 }
 let sites=[],taxiKinds=[],skipFee=100,garage={},rideInfo=null,pending=null,seq=0,cabSeq=0;
 let wearAt=0,retiring=false,ready=false,watch=0,requestedStop=null;
 function wait(cmd,m,c=null,taken=false){
   if(pending)return;
   if(!send(cmd,m)){note('连接恢复后再试');return}
   pending={cmd,c,taken,seq,at:performance.now()}
 }
 function accept(c,s){
   c.motorId=s.data.id;c.motorOwner=s.data.owner;
   c.streetMirror=false;c.streetId=null;
   c.motorRemote=true;c.motorHold=false;c.bot=false;c.motored=true;
   c.lastTaken=sim;c.metroLane=null;
   if(c.autoFlow)c.autoFlow=null;
   c.sp=c.slip=c.vx=c.vy=c.vz=c.turn=c.spin=0;
   c.light=.54;c.dead=false;
   s.c=c;
   return c
 }
 function human(id){
   if(!id)return null;
   if(id===self())return player;
   const peer=Online.peers.get(id);
   const npc=typeof id==='string'&&/^rider:[0-7]$/.test(id);
   const i=npc?Number(id.slice(-1)):peer?.avatar||0;
   if(!bySeat.has(id))bySeat.set(id,{styleId:id,jobStyle:6,variant:i,pants:0x26384a,palette:coats[i],skin:tones[i],hair:i===4?0x965b26:0x241d22,seated:true});
   if(peer)Object.assign(bySeat.get(id),People.profile(peer.look,i),{outfit:peer.outfit});
   return bySeat.get(id)
 }
 function populate(s){
   const c=s.c,d=s.data;
   if(!c)return;
   c.motorPeople=d.people.map(human);
   c.motorSeat=d.people.indexOf(self());
   if(d.cab)c.motorPeople[0]=(s.cabDriver??=cabDriver(d.id));
   if(typeof Valet!=='undefined'&&d.cab?.escort)Valet.escort(s,c.motorPeople[1]);
   const driver=rideInfo?.id===d.id&&rideInfo.seat===0;
   c.motorRemote=!driver;c.motorHold=driver&&(!d.hp||!d.fuel&&!d.coasting||!!d.rescue&&!d.rescue.done||!!d.valet);
   if(!d.rescue||d.rescue.done)c.roadSupply=null;
   c.motorCoast=driver&&!!d.coasting;
   c.motorElectric=catalog.get(d.style)?.power==='ev';
   c.weekend=d.weekend||null;
   if(!c.rig&&((c.tuneRevision||0)!==(d.revision||0)||!c.mods&&d.mods)){
     Tyres.mount(c,d.mods);
     c.tuneRevision=d.revision||0
   }
   if(!c.rig&&Number.isInteger(d.color))c.color=d.color;
   c.foodBox=d.style===16&&!!d.foodBox;
   if(d.fuel>=20)c.motorPower=1;
   if(c.motorHold)c.sp=c.slip=c.spin=c.vx=c.vz=0;
   c.motorEnergy=d.fuel
 }
 function updateHull(c,hp){
   if(!c||hpOf(c)===hp)return;
   c.hull=c.hullMax*hp*.01;c.dmg=26*(1-hp*.01);
   if(hp===100){c.soak=c.drag=c.locked=0}
 }
 function detach(c){
   if(vehicle!==c)return;
   retiring=true;
   try{board();if(guard)rideReady();else syncUI()}
   finally{retiring=false}
 }
 function forget(s){
   const c=s?.c;if(!c)return;
   detach(c);
   if(nearCar===c)nearCar=null;
   const list=c.rig?parkedRigs:cars,i=list.indexOf(c);
   if(i!==-1)list.splice(i,1);
   c.motorPeople=null;c.motorId=null;c.motorRemote=c.motorHold=c.motorCoast=false;c.dead=true;
   s.c=null
 }
 // Fallback for an older ambient scene. Shared cars use one stable id.
 function clearAmbient(s){
   const d=s.data;
   for(const c of cars){
     if(c.dead||c===vehicle||c.motorId||c.streetId||c.onlineRace||c.cupBot||c.trackCar||c.response||
       c.rig||c.passenger||pending?.c===c||abs(c.y-d.y)>2.1||blip(c,d)>2.24)continue;
     if(!c.bot&&c.style!==d.style)continue;
     if(Takeover.involves(c))Takeover.cancel()
     if(c.driver?.seated){eject(c,c.driver,1);c.driver.wait=.8;c.driver=null}
     c.bot=false;c.dead=true;c.metroLane=null;
     if(nearCar===c)nearCar=null
   }
 }
 // A network flight uses a motor id and garage record, but lives in
 // parkedRigs/vehicle. Road wheels, steering and seat prediction never run on it.
 function makeFlight(d,spec){
   const wyrm=spec.flight==='dragon',jet=spec.flight==='jet',support=jet?3:2;
   const hull=wyrm?232:rigs[support].hull;
   const c={...poseOf(d),style:d.style,color:d.color,type:'rig',rig:true,wyrm,support,
     def:{w:jet?6.68:2.76,d:jet?7.94:7.56,h:wyrm?5.24:jet?1.97:2.52},
     hull,hullMax:hull,park:true,invOrigin:'motor',roll:0,pitch:0,slip:0,turn:0,
     door:0,drive:0,step:0,trip:0,shot:1.3,dmg:0,locked:0};
   if(wyrm)Object.assign(c,{drawIn:sim,airMix:0,fireEnd:-1,roar:-1,side:0,heat:0,burst:0,
     flap:-1,pts:0,encounter:0,body:{mount:true,ridden:false,height:DragonArt.groundSize,phase:1}});
   parkedRigs.push(c);
   return c
 }
 function parkedPose(s){
   const c=s.c,d=s.data;
   if(c.rig||!(c.parkTilt||abs(d.roll||0)>=1.26))return;
   if(Tyres.park(c,d.roll||0,d.pitch||0)){
     Object.assign(c,{x:d.x,y:d.y,z:d.z,a:d.a});
     s.grade=c.pitch
   }else c.roll=d.roll||0
 }
 function materialize(s){
   if(s.c&&!s.c.dead&&(s.c.rig?vehicle===s.c||parkedRigs.includes(s.c):cars.includes(s.c)))return s.c;
   if(s.c)forget(s);
   const d=s.data,spec=catalog.get(d.style);
   if(!spec)return null;
   if(!spec.flight)clearAmbient(s);
   const c=accept(spec.flight?makeFlight(d,spec):addCar(d.x,d.z,d.a,d.color,d.style,false,false),s);
   c.y=d.y;parkedPose(s);
   updateHull(c,d.hp);populate(s);
   return c
 }
 function visible(s){
   if(s.data.people.includes(self()))return true;
   if((s.data.people[0]||s.data.cab?.paid)&&performance.now()-s.at>1800)return false;
   return blip(actor(),s.data)<(s.c?286:240)
 }
 // Keep a fresh direct sample ahead of a delayed five-second checkpoint.
 // Health, fuel and passengers still change immediately. A real driver
 // switch, warp, stop or reconnect always starts a new interpolation.
 function priorPose(s,n,at){
   if(n>0&&n<s.moveN&&at-s.at<1000)return true;
   if(s.fastDriver==null||s.fastDriver!==s.data.people[0]||n>s.fastN)return false;
   const sparse=n<s.fastN&&typeof Online!=='undefined'&&Online.cityLink;
   return at-s.fastAt<(sparse?5800:320)
 }
 function incoming(d,full=false){
   if(typeof Roadside!=='undefined')Roadside.observe(d);
   let s=fleet.get(d.id);
   const local=!!s&&rideInfo?.id===d.id&&rideInfo.seat===0;
   const was=s?.data,at=performance.now();
   if(!s){s={data:d,c:null,at,moveN:d.moveN||0,vx:0,vy:0,vz:0,grade:0};fleet.set(d.id,s)}
   else {
     const reset=full||was.people[0]!==d.people[0]||was.shift!==d.shift;
     if(reset){
       s.moveN=s.vx=s.vy=s.vz=s.dirX=s.dirZ=s.grade=0;
       s.fastDriver=undefined;s.backing=false;s.path=null;s.shownAt=undefined
     }
     if(!reset&&d.fuel&&d.hp&&d.moveN!=null&&priorPose(s,d.moveN,at)){
       Object.assign(d,{x:was.x,y:was.y,z:was.z,a:was.a,roll:was.roll,speed:was.speed,wheelRate:was.wheelRate})
     }else{
       if(!reset&&d.people[0]&&d.hp&&d.fuel&&d.speed>0)travelSample(s,d.x,d.y,d.z,d.a,d.speed,at);
       else s.path=null;
       s.at=at;
       if(d.moveN!=null)s.moveN=d.moveN
     }
     s.data=d
   }
   // If two players take the same ambient car in a single round trip,
   // the winner's snapshot precedes the loser's rejection. Reuse that
   // exact local body on both screens rather than leaving a second copy.
   if(!s.c&&typeof d.id==='string'){
     const original=FleetNet.borrow(d.id);
     if(original&&!original.dead){
       if(d.cab?.street&&original.driver?.seated){
         const i=crowd.indexOf(original.driver);
         if(i>=0)crowd.splice(i,1);
         original.driver=null
       }
       accept(original,s)
     }
   }
   if(pending?.c&&pending.cmd==='claim'&&!s.c&&!pending.c.motorId){
     const candidate=pending.c;
     if(d.people[0]===self()||(!d.owner&&!d.cab&&candidate.style===d.style&&
        (!candidate.streetId||typeof d.id!=='string'||candidate.streetId===d.id)&&
        abs(candidate.y-d.y)<2.1&&blip(candidate,d)<2.85))accept(candidate,s)
   }
   if(!visible(s))return;
   const c=materialize(s);if(!c)return;
   populate(s);
   if(!local||d.hp>(was?.hp??0)||d.hp<hpOf(c))updateHull(c,d.hp);
   if(full||!d.people[0]||was?.people[0]!==d.people[0])parkedPose(s);
   if(!d.people[0]&&!d.cab?.paid){
     s.vx=s.vy=s.vz=0;c.sp=0;
     if(blip(c,d)>7){c.x=d.x;c.y=d.y;c.z=d.z;c.a=d.a}
   }
   if(c.motorHold&&local){c.x=d.x;c.y=d.y;c.z=d.z;c.a=d.a}
 }
 function confirmedMapCab(cab,ride){
   const t=pending?.rideTicket;
   return t&&!t.street&&pending.cmd==='book'&&t.rider.id===self()&&ride?.seat>0&&
     cab?.paid&&!cab.street&&!cab.valet&&cab.for===self()&&cab.fee===t.quote.price
 }
 function seat(info,claimed=false){
   const previous=mine(),wasSeat=rideInfo?.seat;
   rideInfo=info;
   if(Online.me)Online.me.ride=info;
   if(!info){
     if(pending?.mapTicket?.change||pending?.rideTicket?.change)mapFinish('行程已结束，请重新选点');
     if(previous?.data.cab?.street){
       if(mapTicket?.street&&gate==='map')resumeGame();
       requestedStop=null;Curb.hide()
     }
     if(previous?.data.cab&&['跳过行驶过程','蓉城打车'].includes(Online.page))Online.close();
     if(previous?.data.id===watch)watch=0;
     if(previous?.c){populate(previous);detach(previous.c)}
     if(!pending?.rideTicket?.park)pending=null;
     return
   }
   const s=mine();if(!s)return;
   const c=materialize(s);if(!c)return;
   populate(s);
   if(vehicle===c&&!info.seat&&wasSeat>0&&!c.rig)Tyres.reset(c,true);
   if(vehicle!==c){
     if(vehicle)detach(vehicle);
     if(Takeover.active())Takeover.cancel();
     if(player.stool)standUp(true);
     if(Online.page)Online.close();
     if(c.rig){
       // Boarding is server-authorized. During reconnect the last local
       // position may still be far from the resumed aircraft.
       if(blip(player,c)>7.6)Object.assign(player,poseOf(c));
       takeParked(c)
     }else{
       enterRoadVehicle(c,!!(claimed&&pending?.taken),true,!s.data.cab?.street&&!pending?.rideTicket);
       if(guard)rideReady();else syncUI()
     }
     // Keep the last walk visible after a paid drop-off. Do not
     // replace a running job or a pin the rider selected meanwhile.
     rememberStop(s);
     // Discard only the pickup instruction for this vehicle. The trip
     // and the optional skip fee already have a persistent HUD of their own.
     for(const el of $('onToasts')?.children||[])if(el.dataset.pickup===String(info.id))el.remove();
     if(info.seat){
       if(s.data.cab){if(!s.data.cab.street||s.data.cab.paid)CityLife.taxiHello(c)}
       else toast('已同乘 · 由驾驶员操控，随时可以下车',3.4)
     }else if(!s.data.fuel)note('能源已耗尽，车主可在手机车库呼叫补能')
   }
   // A direct map trip has no separate pickup confirmation. Keep the
   // request through the old driver's dismount, close on the paid seat.
   if(confirmedMapCab(s.data.cab,info))mapFinish();
   pending=null
 }
 function rememberStop(s){
   if(!requestedStop||s?.data.cab?.for!==self()||!s.data.cab.paid)return;
   const d=requestedStop.d;
   if(requestedStop.name===s.data.cab.name&&Number.isFinite(d.id)&&
      (pin<0||pin===d.id)&&(AtlasPlaces.site(d.id)===d||d.bounty&&AtlasPlaces.site(d.id)?.bounty===d.bounty)){
     pin=d.id;MapLanding.save(pin);RouteLine.reset()
   }
   requestedStop=null
 }
 function dismount(){
   if(Takeover.active())Takeover.cancel();
   const c=vehicle?.motorId?vehicle:null;
   seat(null);
   if(c&&vehicle===c)detach(c);
   watch=0;pending=null;
   if(body?.isConnected&&Online.page)Online.close();
   clearDashboard()
 }
 // Match height and pitch to the same sample used for horizontal
 // motion. Sharing the prediction horizon prevents a passenger from
 // sinking through a ramp between two position packets.
 function velocity(s,dx,dy,dz,a,dt,speed){
   if(!speed){s.vx=s.vy=s.vz=0;return}
   const d=hypot(dx,dz);
   // A delayed burst can deliver several positions in the same render
   // frame. Bound extrapolation by the speed sent with that sample.
   dt=max(dt,d/min(180,abs(speed)*1.12+1));
   s.vx=dx/dt;s.vz=dz/dt;
   // Speed packets contain magnitude only. Use signed travel along the
   // car's forward axis. Ignore centimetre-scale jitter.
   const along=dx*sin(a)-dz*cos(a);
   if(abs(along)>.025)s.backing=along<0;
   if(d>=.18){s.dirX=dx;s.dirZ=dz}
   if(d<.18||abs(dy)>.24*d+.14){s.vy=0;return}
   const cap=clamp(d*.18,.1,14*dt);
   s.vy=clamp(dy,-cap,cap)/dt;
   const reverse=along<0;
   s.grade=clamp(atan2(reverse?-dy:dy,d),-.18,.18)
 }
 // Reconstruct a short timeline in local milliseconds. Packets arriving
 // together can still describe several distinct stretches of road. Use
 // distance and the two reported speeds to estimate elapsed travel, and
 // phase in arrival-time corrections instead of changing speed each tick.
 function travelSample(s,x,y,z,a,speed,at,stamp=0){
   const d=s.data,dx=x-d.x,dz=z-d.z,dist=hypot(dx,dz),gap=at-s.at;
   const v=min(180,abs(speed||0)),path=s.path??=[],last=path[path.length-1];
   if(!v||gap>670||dist>max(14,clamp(gap*.001,.07,.55)*210)){
     s.path=null;s.vx=s.vy=s.vz=0;return
   }
   if(dist<.002&&last&&abs(y-last.y)<.003&&abs(a-last.a)<.001)return;
   const relay=stamp>0&&typeof Online!=='undefined'&&Number.isFinite(Online.serverNow);
   let time=relay?at-clamp(Online.serverNow-stamp,0,350):at,dt=clamp(gap*.001,.045,.55);
   if(relay&&last?.stamp&&stamp>last.stamp&&stamp-last.stamp<560){
     dt=clamp((stamp-last.stamp)*.001,.025,.55);
     time=max(last.time+1,time)
   }else if(last&&dist>.055&&last.v>1&&v>1){
     const travel=dist*2/(v+last.v);
     if(travel>=.015&&travel<=.48&&!relay){
       const expected=last.time+1000*travel;
       time=max(last.time+1,clamp(expected+clamp((at-expected)*.075,-12,12),at-180,at+155));
       dt=travel
     }else path.length=0
   }else if(last)path.length=0;
   velocity(s,dx,y-d.y,dz,a,dt,v);
   const yaw=last&&dist>.12&&dt>.025?clamp(atan2(sin(a-last.a),cos(a-last.a))/dt,-2.45,2.45):0;
   path.push({x,y,z,a,v,time,yaw,stamp});
   if(path.length>6)path.shift()
 }
 function travelPose(s,at){
   const path=s.path;
   if(!path?.length)return s.data;
   // Offset a small part of the display filter's own lag. This is a
   // visual sample only, never a new physics step or an outgoing pose.
   const target=at+10,p=s.presented??={};
   while(path.length>2&&path[1].time<=target)path.shift();
   const first=path[0],last=path[path.length-1];
   if(target<last.time&&path.length>1){
     const next=path[1],k=clamp((target-first.time)/(next.time-first.time));
     p.x=mix(first.x,next.x,k);p.y=mix(first.y,next.y,k);p.z=mix(first.z,next.z,k);
     p.a=first.a+ang(first.a,next.a)*k
   }else{
     // Fade the prediction to rest on packet loss. Stop packets discard
     // the whole path so the wheels and the camera settle at the same point.
     const age=clamp((target-last.time)*.001,0,.24),tail=max(0,age-.14);
     const lead=age-tail*tail/.2;
     p.x=last.x+s.vx*lead;p.y=last.y+(s.vy||0)*lead;p.z=last.z+s.vz*lead;
     p.a=last.a+last.yaw*min(.096,lead)
   }
   return p
 }
 function peerMove(driver,n,x,y,z,a,speed,roll,wheelRate=0){
   const s=fleet.get(driver.ride?.id),at=performance.now();
   if(!s||s.data.people[0]!==driver.id||s.data.cab||!s.data.hp||!s.data.fuel)return false;
   if(n<=s.moveN)return false;
   const d=s.data,dt=clamp((at-s.at)/1000,.045,.55),dx=x-d.x,dz=z-d.z;
   if(hypot(dx,dz)>Math.max(12,dt*210))return false;
   travelSample(s,x,y,z,a,speed,at);s.at=at;s.moveN=n;s.fastDriver=driver.id;s.fastN=n;s.fastAt=at;
   Object.assign(d,{x,y,z,a,speed,roll,wheelRate});
   return true
 }
 function receive(m){
   // Apply the server total once, before drawing the seat or new fare.
   // Replayed confirmations must not replace a newer wallet or trip.
   if((m.t==='motor.seat'||m.t==='motor.ok')&&m.cabSeq!==undefined){
     if(!Online.me||m.payer!==Online.me.id||!Number.isSafeInteger(m.cabSeq)||m.cabSeq<=cabSeq||
        !Number.isSafeInteger(m.cash)||m.cash<0||m.cash>2e9)return;
     cabSeq=m.cabSeq;Online.me.cash=m.cash
   }
   switch(m.t){
     case 'motor.down':
       if(Online.me)Online.me.hp=0;
       dismount();break;
     case 'motor.driver':DriverDesk.update(m);break;
     case 'motor.start':{
       // A reconnect can replace an in-flight reply with a full snapshot.
       // Unlock the map, without ever replaying a charge.
       // If the private seat receipt was lost, finish only the exact paid
       // order in this snapshot. Never dispatch or pay again on reconnect.
       const restored=pending?.rideTicket&&pending.seq===m.seq&&
         confirmedMapCab(m.cars.find(d=>d.id===m.ride?.id)?.cab,m.ride);
       if(!restored){
         if(pending?.mapTicket||pending?.rideTicket)mapFinish('叫车请求超时，请核对当前行程');
         pending=null
       }
       ready=true;cabSeq=m.seq||0;seq=max(seq,cabSeq);
       orbOwned.clear();for(const id of m.orbOwned||[])orbOwned.add(id);
       Curb.enable(m.streetRide);
       sites=m.sites.map(o=>({...o,pin:86000+o.id,y:0}));
       if(typeof WorkshopFront!=='undefined')WorkshopFront.configure(sites);
       catalog.clear();for(const spec of m.catalog)catalog.set(spec.style,spec);
       taxiKinds=m.taxiKinds;skipFee=m.skipFee;garage=m.garage;
       if(m.held)FleetNet.held(m.held,true);
       const ids=new Set(m.cars.map(d=>d.id));
       for(const [id,s] of fleet)if(!ids.has(id)){forget(s);fleet.delete(id)}
       for(const d of m.cars)incoming(d,true);
       seat(m.ride);DriverDesk.update(m.driver,true);
       if(m.ride?.seat===0&&vehicle?.motorId===m.ride.id&&(!m.keepDriver||vehicle.motorHold)){
         const d=mine().data;
         if(blip(vehicle,d)>1.35)Object.assign(vehicle,poseOf(d),{sp:0,slip:0,vx:0,vz:0})
         if(!vehicle.rig&&(vehicle.parkTilt||abs(vehicle.dynamics?.tilt||0)>=PI*.5)){
           vehicle.roll=d.roll||0;Tyres.reset(vehicle,true)
         }
       }
       break
     }
     case 'motor.frame':{
       const at=performance.now();let index=-1;
       for(const [id,x,y,z,a,speed,fuel,hp,left,n=0,roll,wheelRate=0] of m.list){
         index++;const s=fleet.get(id);if(!s)continue;
         const d=s.data;
         // Both routes carry the driver's sequence. Delayed echoes still
         // own fuel and damage. A stop or a seat change always takes effect.
         if(fuel&&hp&&priorPose(s,n,at)){
           d.fuel=fuel;d.hp=hp;
           if(s.c){s.c.motorEnergy=fuel;if(s.c.motorRemote)updateHull(s.c,hp)}
           continue
         }
         travelSample(s,x,y,z,a,hp&&(fuel||d.coasting)?speed:0,at,m.times?.[index]);
         s.at=at;if(n>0)s.moveN=n;
         Object.assign(d,{x,y,z,a,speed,fuel,hp,roll,wheelRate});
         if(d.cab)d.cab.remaining=left;
         if(!s.c)continue;
         s.c.motorEnergy=fuel;
         if(s.c.motorRemote)updateHull(s.c,hp)
       }
       break
     }
     case 'motor.held':if(m.orb)orbHide({street:m.id});else FleetNet.held([m.id]);break;
     case 'motor.orb':if(m.stored)orbOwned.add(m.style);else orbOwned.delete(m.style);break;
     case 'motor.car':incoming(m.car);break;
     case 'motor.seat':seat(m.ride,m.claimed);break;
     case 'motor.remove':{
       const s=fleet.get(m.id);
       if(rideInfo?.id===m.id)seat(null);
       if(m.destroyed&&s?.c&&!s.c.dead&&!s.c.rig){
         s.c.motorRemote=false;
         wreck(s.c)
       }
       forget(s);fleet.delete(m.id);
       if(!m.held)FleetNet.returned(m.id);
       break
     }
     case 'motor.garage':garage=m.garage;break;
     case 'motor.rider':
       watch=m.id;focusRide(fleet.get(watch));note(m.text);break;
     case 'motor.fares':showQuote(m);break;
     case 'motor.rates':pending=null;showRates(m);break;
     case 'motor.valetQuote':if(m.mapRef!=null)showQuote(m);else Valet.quoted(m);break;
     case 'motor.valetEnd':Valet.end(m);break;
     case 'motor.workshop':pending=null;Atelier.open(m);break;
     case 'motor.fitted':pending=null;Atelier.fitted(m);break;
     case 'motor.ok':
        if(pending?.mapOrder)mapFinish();
        pending=null;
       if(Online.page)Online.close();
       if(m.text)note(m.text);
       if(m.id){
         const last=$('onToasts')?.lastElementChild;
         if(last&&m.text&&last.textContent===m.text)last.dataset.pickup=String(m.id);
         watch=m.id;focusRide(fleet.get(watch))
       }
       break;
     case 'motor.error':
        if(mapFinish(m.text||'暂时无法叫车',m.reason))break;
        pending=null;
       if(Atelier.issue(m.text))break;
       if(Online.page&&body?.isConnected)showIssue(m.text);else note(m.text);
       break
   }
 }
 function focusRide(s){
   const c=s?.c;if(!c||vehicle)return;
   const dx=c.x-player.x,dz=player.z-c.z;
   if(hypot(dx,dz)<18){
     player.a=atan2(dx,dz);player.p=-.13;
     closestActors()
   }
 }
 function claim(c,taken){
   if(!c||c.dead||c.rig||!catalog.has(c.style)||c.style===31||c.style===11||!c.hullMax||blocked()){
     note('这辆车暂不能接管');return
   }
   c.bot=false;c.sp=0;c.lastTaken=sim;
   ZoneNet.flush();c.streetPending=performance.now()+1800;
   wait('claim',{...poseOf(c),street:c.streetId,style:c.style,color:c.color,hp:hpOf(c)},c,taken)
 }
 function candidateRide(){
   let closest=null,best=Infinity,denied=null,deniedGap=Infinity;
   const local=nearCar&&seatVerb(nearCar)?nearCar:null;
   for(const s of fleet.values()){
     const c=s.c;
     if(!c||c.dead||abs(c.y-player.y)>3.3)continue;
     const gap=blip(player,c);if(gap>=(c.rig?7.52:6.7))continue;
     if(!seatVerb(c,s.data)){
       if(gap<deniedGap){denied=c;deniedGap=gap}
       continue
     }
     if(s.data.cab?.for===self()&&!s.data.cab.paid)return c;
     const score=c.rig&&watch===s.data.id?-Infinity:gap-(watch===s.data.id?2:0)-(c===local?1:0);
     if(score<best){closest=c;best=score}
   }
   return closest&&(!local||local.rig||best<blip(player,local)+1.25)?closest:local||nearCar||denied
 }
 // Resolve the same seat the server will accept. Only the booker's side
 // of an unpaid cab can lead to the driver confirmation.
 function canTakeCab(c,v){
   return !!v&&!v.paid&&v.for===self()&&atDriver(c)
 }
 // Mirror eligibility only for picking a target. The server still decides
 // the seat, validates the driver door, and charges for a paid ride.
 function seatIssue(c,d){
   if(!d)return '请靠近可接管的街车';
   if(d.valet||d.cab?.valet)return window.parkLanguage.en?'Private driver booked':'私人代驾服务中';
   if(d.weekend&&d.weekend!==self())return window.parkLanguage.en?'Event vehicle · Assigned rider only':'活动用车仅供领用者使用';
   if(c.rig&&(d.owner!==self()||d.people[0]))return '私人载具 · 仅车主可以驾驶';
   if((c.rig||d.weekend)&&(Online.me?.activity||DriverDesk.job||FieldNet.streetOrder))return '请先完成当前订单或活动';
   if(d.cab&&!d.cab.paid&&d.cab.for!==self())return '预约车辆 · 等叫车人先上车';
   if(!d.people[0]&&!d.cab&&d.owner&&d.owner!==self())return '私人车辆 · 等车主先上车';
   if(d.speed>5)return '等待车辆停稳';
   if(d.people[0]||d.cab){
     if(DriverDesk.job)return '请先完成当前订单或活动';
     if(d.people.indexOf(null,1)<0)return window.parkLanguage.en?'No free seats':'已满座'
   }
   return ''
 }
 // Touch, world hints and the dashboard can ask about the same nearby NPC
 // within one simulation step. Sample the water/road surface only once.
 let checkedNpc=null,checkedStep=-1,npcWet=false;
 function takeoverReady(c){
   if(!c.driver.seated||player.swim||abs(player.y-c.y)>1.27||abs(c.vy)>2.5)return false;
   if(c!==checkedNpc||sim!==checkedStep){
     checkedNpc=c;checkedStep=sim;npcWet=carWater(c)
   }
   return !npcWet
 }
 function seatVerb(c,d){
   if(!c||c.dead||abs(player.y-c.y)>3.3||typeof acrossKartDeck==='function'&&acrossKartDeck(c))return '';
   if(c.jinjiang)return '上艇';
   if(c.cupBot||c.onlineRace||c.trackCar||c.style===31||!catalog.has(c.style))return '';
   if(!c.motorId){
     if(c.rig||!c.hullMax||c.style===11&&Online.active)return '';
     if(c.driver)return typeof Curb!=='undefined'&&Curb.eligible(c)?'坐车':takeoverReady(c)?'抢车':''
   }else{
     d??=fleet.get(c.motorId)?.data;
     if(seatIssue(c,d))return '';
     if(c.rig)return c.wyrm?'骑乘':'登机';
     if(d.cab&&!d.cab.paid)return canTakeCab(c,d.cab)?'抢车':'坐车';
     if(d.people[0]||d.cab)return '坐车'
   }
   return c.style===15?'骑车':'驾驶'
 }
 function ride(target=null){
   if(!Online.active)return false;
   if(downed())return true;
   if(vehicle)return false;
   if(Takeover.active()){Takeover.cancel(true);return true}
   if(player.stool){standUp();return true}
   if(busy())return false;
   if(pending||rideInfo||!ready)return true;
   closestActors();
   const c=target||candidateRide();
   // Local riverside experiences do not acquire a server title or use
   // a rental slot. The normal lobby, seat and readiness checks above apply.
   if(c?.jinjiang){
     if(!JinjiangBoats.board(c))note('请靠近岸边或浮到水面后登船');
     return true
   }
   if(c?.rig&&c.motorId&&c.motorOwner!==self()){note('私人载具 · 仅车主可以驾驶');return true}
   if(!c&&airApproach()){note(airApproach());return true}
   if(!c){note('靠近街车即可上车，也能打开手机叫车');return true}
   if(c.dead||c.rig&&!c.motorId||c.cupBot||c.onlineRace||c.trackCar||!catalog.has(c.style)||c.style===31||
      abs(player.y-c.y)>3.3||blip(c,player)>(c.rig?7.52:6.71)){
     note('请靠近可接管的街车');return true
   }
   if(!c.motorId&&!seatVerb(c)){
     note(c.driver?'靠近停稳的车辆再接管':'这辆车暂不能接管');return true
   }
   if(c.motorId){
     const s=fleet.get(c.motorId),v=s?.data.cab;
     const reason=seatIssue(c,s?.data);
     if(reason){note(reason);return true}
     if(canTakeCab(c,v))return offerDriver(c);
     wait('board',{id:c.motorId})
   }else if(typeof Curb!=='undefined'&&Curb.eligible(c))Curb.boardCar(c);
   else if(c.driver)Takeover.begin(c);
   else claim(c,false);
   return true
 }
 function atDriver(c){
   const x=player.x-c.x,z=player.z-c.z;
   const side=x*cos(c.a)+z*sin(c.a),row=z*cos(c.a)-x*sin(c.a);
   return side<=-.6&&side>=-2.8&&row>=-1.65&&row<=.5
 }
 function exit(c){
   if(retiring||rideInfo?.id!==c.motorId)return;
   const driver=!rideInfo.seat,s=mine();
   // On city links send() flushes the final pose via actionPoint. Legacy
   // links also need the last roll sample before the seat is returned.
   if(driver&&!Online.cityLink)Online.position?.(true);
   const tipped=driver&&!c.rig&&abs(c.roll||0)>=1.26;
   send('exit',{id:c.motorId,hp:hpOf(c),...(tipped?{pitch:c.roadAngle||0}:{})});
   if(driver&&s){
     Object.assign(s.data,{x:c.x,y:c.y,z:c.z,a:c.a,roll:c.roll||0,speed:0});
     s.path=null;s.vx=s.vy=s.vz=0;s.grade=c.roadAngle||0;
     if(tipped)Tyres.park(c,c.roll,s.grade)
   }
   rideInfo=null;if(Online.me)Online.me.ride=null;
   c.motorRemote=true;c.motorHold=c.motorCoast=false;watch=0
 }
 function smooth(s,dt,at){
   const c=s.c,d=s.data;
   const moving=!!d.people[0]||d.cab?.paid;
   const {x,y,z,a}=moving?travelPose(s,at):d;
   const gap=hypot(c.x-x,c.z-z);
   // Ease back from an overshoot. An actual reversal updates the direction
   // with the next displacement and uses the normal catch-up speed.
   const back=(x-c.x)*(s.dirX||0)+(z-c.z)*(s.dirZ||0)<0;
   const rate=back&&gap<9?4:clamp(max(8+abs(c.sp)*1.2,min(36,10+gap*2)),9,180);
   // A stalled renderer may process two callbacks in quick succession.
   // Do not spend a previous long frame's travel budget on the second one.
   const elapsed=s.shownAt===undefined?dt:min(dt,max(.001,(at-s.shownAt)*.001));
   s.shownAt=at;
   const t=gap>55?1:min(1-exp(-dt*(gap>13?20:16)),rate*elapsed/max(.001,gap));
   const da=ang(c.a,a)*t;
   if(c.style===11&&gap<=55){
     // Signed hub travel, measured at the smoothed pose. A stationary
     // hull still moves its belts. Increment by the shortest yaw delta
     // so crossing the +/-pi boundary does not rewind the tracks.
     const travel=c.trackTravel??=[0,0],mid=c.a+da*.5;
     const along=((x-c.x)*sin(mid)-(z-c.z)*cos(mid))*t;
     const arc=c.def.track*.5*da;
     travel[0]+=along+arc;travel[1]+=along-arc
   }
   c.x=mix(c.x,x,t);c.z=mix(c.z,z,t);c.y=mix(c.y,y,t);c.a+=da;
   c.pitch=c.roadAngle=damp(c.pitch||0,s.grade||0,11,dt);
   c.sp=moving?damp(c.sp,(at-s.at<460?min(180,d.speed||0):0),9,dt):0;
   // Remote road wheels and the cab share the local rack convention:
   // positive is left. Heading increases to the right while moving forward.
   // Reversing a steered axle flips its yaw. A crawler's differential
   // drive still yaws in the same direction when travelling backwards.
   const tracked=c.style===9||c.style===11;
   const turnSign=c.rig||(s.backing&&!tracked)?1:-1;
   c.turn=damp(c.turn,clamp(da*turnSign*2.4,-.4,.4),7,dt);
   c.trip=(c.trip||0)+c.sp*dt;
   if(c.wyrm&&moving){
     if(!s.probeAt||at>=s.probeAt){
       s.probeAt=at+185;
       s.floor=RigRide.surfaceAt(c.x,c.z,c.y+.17)
     }
     c.airMix=damp(c.airMix,clamp((c.y-s.floor-.86)/4.35),5,dt);
     DragonArt.advance(c.body,dt,abs(c.sp)/60,s.vy||0,c.roll||0,c.airMix)
   }
   if(c.wheels){
     c.tyrePhase=((c.tyrePhase||0)+(s.backing?1:-1)*c.sp*dt/(c.def.r||.34))%TAU;
     for(const wheel of c.wheels){
       wheel.phase=c.trackTravel?-c.trackTravel[wheel.x<0?0:1]/c.def.r:c.tyrePhase;
       wheel.turn=wheel.front&&!tracked?-c.turn:0
     }
   }
   const tilt=Number.isFinite(d.roll)?d.roll:-c.turn*turnSign*.08;
   c.roll=!moving&&c.parkTilt?tilt:ang(0,c.roll+ang(c.roll,tilt)*(1-exp(-15*dt)));
   if(d.wheelRate||c.freeWheelPhase!=null)
     Tyres.mirrorSpin(c,moving&&d.fuel&&d.hp&&at-s.at<1350?d.wheelRate:0,dt);
   c.door=max(0,c.door-4*dt);
   c.vx=c.vy=c.vz=0;
   if(c.hullMax&&abs(hpOf(c)-d.hp)>.02)updateHull(c,d.hp);
   if(c===vehicle){
     if(modeCam===1){driveCam+=da;player.a+=da}
     player.x=c.x;player.y=c.y;player.z=c.z
   }
 }
 // Sample only for the passenger who ordered the cab. No world geometry
 // is sent, only a two-bit lane clearance hint while traffic is ahead.
 function cabClearance(s,at){
   const c=s.c;
   if(at<(s.scanAt||0)||!Online.connected)return;
   s.scanAt=at+220;
   const si=sin(c.a),co=cos(c.a);
   if(!cars.some(o=>{
     if(o===c||o.dead||abs(o.y-c.y)>2.16)return false;
     const dx=o.x-c.x,dz=o.z-c.z,d=dx*si-dz*co;
     return d>0&&d<46&&abs(dx*co+dz*si)<3.35
   }))return;
   function open(side){
     for(let i=0;i<=24;i+=2){
       const out=side*3.55,x=c.x+i*si+co*out,z=c.z-i*co+si*out;
       const y=contactY(x,z,c.y);
       if(abs(y-c.y)>1.08||obAt(x,y+.04,z,1.09,1.77,.25)||
          (CDTerrain.plain(x,z)?!CDRoads.onRoad(x,z,y):RoadReal.clearLane(x,z,-1)))return false;
       if(i<=10&&obAt(x-co*out*.5,y+.04,z-si*out*.5,1,1.77,.22))return false
     }
     return true
   }
   send('clearance',{id:s.data.id,sides:(open(-1)?1:0)|(open(1)?2:0)})
 }
 function tick(dt){
   if(!Online.active)return Solo.tick(dt);
   if(!ready)return;
   if(downed()&&(rideInfo||pending||vehicle?.motorId||Takeover.active()))dismount();
   const at=performance.now();dt=clamp(dt,0,.12);
   if(pending?.quote&&at-pending.at>640){note('正在计算到 '+pending.quote+' 的车费');pending.quote=''}
   if(pending&&at-pending.at>8000&&!mapFinish('叫车请求超时，请核对当前行程')){pending=null;note('请求未及时返回，正在等待街区同步')}
   for(const s of fleet.values()){
     const d=s.data;
     if(!visible(s)){if(s.c)forget(s);continue}
     const c=materialize(s);if(!c)continue;
     if(c.motorRemote)smooth(s,dt,at);
     else if(c===vehicle){
       if(!Online.connected){
         if(!Online.coastingOffline||c.motorHold){c.motorHold=true;c.sp=c.slip=c.spin=c.vx=c.vz=0}
         continue
       }
       // Falling onto a side or deliberately righting a stopped car may
       // change only roll. Do not wait for the next movement checkpoint.
       if(!c.rig&&Online.cityLink&&c.grounded&&c.dynamics){
         const side=abs(c.dynamics.tilt||0)>=PI*.5;
         if(side!==(s.onSide??(abs(d.roll||0)>=1.26)))Online.position?.(true);
         s.onSide=side
       }
       const hp=hpOf(c);
       if(hp<d.hp&&at>wearAt){
         send('wear',{id:d.id,hp});wearAt=at+210
       }else if(hp>d.hp)updateHull(c,d.hp);
       if(c.motorHold)c.sp=c.slip=c.spin=c.vx=c.vz=0
     }
   }
   const taxi=mine();
   if(taxi?.c&&taxi.data.cab?.paid&&taxi.data.cab.for===self())cabClearance(taxi,at);
   if(typeof workshopDoor==='function')workshopDoor(dt);
   DriverDesk.tick(at);Roadside.tick();dashboard(at);Curb.tick(dt)
 }
 function join(){Solo.reset();ready=false}
 function reset(){
   Solo.reset();
   ready=false;DriverDesk.reset();Curb.reset();Roadside.reset();Valet.reset();
  mapFinish('车辆服务正在连接');clearMapTicket();
   for(const s of fleet.values())forget(s);
   if(sites.some(s=>s.pin===pin)){pin=-1;MapLanding.save(-1);RouteLine.reset()}
   fleet.clear();catalog.clear();bySeat.clear();orbOwned.clear();
   pending=rideInfo=requestedStop=null;sites=[];garage={};watch=seq=cabSeq=0;
   if(typeof WorkshopFront!=='undefined')WorkshopFront.configure([]);
   clearDashboard()
 }
