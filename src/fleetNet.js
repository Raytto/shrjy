// Parked cars use stable map addresses. A moving car keeps its identity when
// its road segment, district, driver or observer changes. Only the lease
// holder runs traffic AI. A human driver enters MotorNet with the same id.
const FleetNet=(()=>{
 const active=new Map(),seeds=new Map(),waiting=new Map(),borrowed=new Set();
 const q=n=>round((n||0)*100)/100;
 const rad=n=>round((n||0)*1000)/1000;
 const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 let next=0,first=0,processing=false;
 const hp=c=>c.dead?0:clamp(round(hullRatio(c)*100),1,100);
 const publicBike=id=>typeof id==='string'&&id.startsWith('cb.');
 const kerbCar=id=>typeof id==='string'&&id.startsWith('cp.');
 function pack(c){
   const l=c.metroLane,f=c.autoFlow;
   const flags=(c.driver?.seated?1:0)|(c.pullout?2:0)|(c.brake>0?4:0);
   return [c.streetId,q(c.x),q(c.y),q(c.z),rad(c.a),c.style,c.color>>>0,hp(c),c.streetFuel,q(c.sp),flags,
     rad(c.pitch),rad(c.roll),q(c.vx),q(c.vy),q(c.vz),rad(c.spin),
     ...(c.bot&&l?[1,l.s.netIndex,q(l.u),rad(l.side),q(l.speed)]:
         c.bot&&f?[2,f.l.netIndex,q(f.s),f.link?f.l.gates.indexOf(f.link):-1,rad(f.pace)]:c.trikeRoute?StreetTrikes.row(c):[0]),
     q(c.turn)]
 }
 function stopAI(c){
   if(c.metroLane)CDRoads.traffic.untrack(c);
   if(c.autoFlow)AutoFlow.untrack(c);
   c.bot=false
 }
 function releaseDriver(c){
   if(!c.driver?.seated)return;
   const i=crowd.indexOf(c.driver);
   if(i>=0)crowd.splice(i,1);
   c.driver=null
 }
 function destroy(c){
   if(c.motorId||c===vehicle)return;
   if(Takeover.involves(c))Takeover.cancel();
   if(nearCar===c)nearCar=null;
   stopAI(c);releaseDriver(c);
   const i=cars.indexOf(c);if(i>=0)cars.splice(i,1);
   c.dead=true;c.streetId=null;c.streetMirror=false
 }
 function drop(id,reason){
   const c=active.get(id);active.delete(id);
   if(c)destroy(c);
   if((seeds.has(id)||publicBike(id)||kerbCar(id))&&(reason==='end'||reason==='impact'))waiting.set(id,performance.now()+120000)
 }
 function reset(){
   for(const c of active.values())destroy(c);
   active.clear();seeds.clear();waiting.clear();borrowed.clear();next=first=0
 }
 function join(){
   reset();
   for(const c of [...cars]){
     if(c.dead||c===vehicle||c.motorId||c.rig||c.trackCar||c.cupBot||c.onlineRace||c.response||c.passenger||!c.hullMax)continue;
     if(!c.autoFlow&&!c.metroLane&&!c.bot&&!publicBike(c.originRack)&&!c.sidePark&&!c.trikeRoute){
       const id='cs'+round(c.x*10).toString(36)+'.'+round(c.z*10).toString(36)+'.'+c.style;
       seeds.set(id,{x:c.x,y:c.y,z:c.z,a:c.a,color:c.color,style:c.style,driver:!!c.driver,pullout:!!c.pullout})
     }
     destroy(c)
   }
 }
 function allowed(x,z,y){
   if(!ZoneNet.owns(x,z,true))return false;
   for(const p of Online.peers.values())if(abs(p.y-y)<3&&(p.x-x)**2+(p.z-z)**2<26**2)return false;
   return true
 }
 function spawn(c,id=ZoneNet.uid('c')){
   if(c.motorId||active.has(id))return false;
   c.streetId=id;c.streetMirror=false;c.streetFuel=c.style===15?100:8+floor(Math.random()*91);
   const row=pack(c);
   if(!ZoneNet.put(row)){c.streetId=null;return false}
   c.streetRow=row;active.set(id,c);return true
 }
 function bayOpen(id){
   return !ZoneNet.has(id)&&!active.has(id)&&!borrowed.has(id)&&!(waiting.get(id)>performance.now())
 }
 function parkCycle(c,id){if(!spawn(c,id))destroy(c)}
 function retire(c){
   const id=c.streetId;if(!id||c.motorId)return;
   if(ZoneNet.local(id))ZoneNet.end(id);
   active.delete(id);c.streetId=null;c.streetMirror=false
 }
 function restore(c,row){
   stopAI(c);c.streetMirror=false;
   const [,x,y,z,a,,,,,sp,,pitch,roll,vx,vy,vz,spin,type,index,u,w,speed]=row;
   Object.assign(c,{x,y,z,a,sp,pitch,roll,vx,vy,vz,spin,turn:row.at(-1)||0});
   if(!type&&abs(roll)>=1.26)Tyres.park(c,roll,pitch);else c.parkTilt=0;
   if(type===1)CDRoads.traffic.restore(c,index,u,w,speed);
   else if(type===2)AutoFlow.restore(c,index,u,w,speed);
   else if(type===3&&typeof StreetTrikes!=='undefined')StreetTrikes.resume(c)
 }
 function apply(row,mine,initial){
   const [id,x,y,z,a,style,color,health,fuel,sp,flags]=row;
   if(!Number.isInteger(style)||!drivingProfiles[style]||style===31||row.length<19||
      !Number.isInteger(flags)||fuel>100||health>100||fuel<0||health<=0)return;
   let c=active.get(id);
   if(c?.motorId)return;
   if(!c||c.dead){
     if(c)destroy(c);
     c=addCar(x,z,a,color,style,false,!!(flags&1));c.y=y;
     if(style===15&&publicBike(id))c.originRack=id;
     if(kerbCar(id)){c.sidePark=true;c.originBay=id}
     c.streetId=id;c.streetMirror=true;active.set(id,c);initial=true
   }
   if(!Takeover.involves(c)){
     if(flags&1){if(!c.driver)c.driver=civilian(x,z,null,true)}
     else releaseDriver(c)
   }
   if(c.driver){
     const d=(id.charCodeAt(2)||0)%5;
     c.driver.palette=[0x286faf,0x39755f,0xdf9932,0x4c5578,0x819fcb][d];
     c.driver.variant=d
   }
   if((row[17]===3||c.trikeRoute||style===36)&&typeof StreetTrikes!=='undefined')StreetTrikes.sync(c,row);
   c.streetFuel=fuel;c.streetRow=row;c.streetAt=performance.now();
   c.hull=max(.01,c.hullMax*health/100);c.dmg=26*(1-health/100);c.pullout=!!(flags&2);
   if(mine){
     if(c.streetMirror||initial){
       const dx=c.x-x,dz=c.z-z,d=hypot(dx,dz);
       // Adopt the actual physics immediately. The last small prediction
       // offset fades only on screen; collisions never see the offset.
       if(d>.035&&d<11&&c.streetMirror)c.streetBlend={dx,dz,at:c.streetAt};
       restore(c,row)
     }
     return
   }
   if(!c.streetMirror)stopAI(c);
   c.streetMirror=true;c.brake=flags&4?.26:0;
   if(!row[17]&&abs(row[12])>=1.26)Tyres.park(c,row[12],row[11]);else c.parkTilt=0;
   if(hypot(x-c.x,z-c.z)>56)Object.assign(c,{x,y,z,a,sp})
 }
 // Do not leave a second parked object behind when a human gets the keys.
 function borrow(id){
   if(typeof id!=='string')return;
   borrowed.add(id);
   const c=active.get(id);
   if(!c)return;
   active.delete(id);stopAI(c);c.streetMirror=false;
   if(Takeover.involves(c))Takeover.cancel();
   return c
 }
 // Off-screen borrowed street vehicles carry only a stable rack id. On
 // reconnect discard any reservations released while the socket was away.
 function held(ids,replace=false){
   if(replace)borrowed.clear();
   for(const id of ids)if(typeof id==='string')borrowed.add(id)
 }
 function returned(id){
   if(typeof id==='string'){borrowed.delete(id);if(seeds.has(id)||publicBike(id)||kerbCar(id))waiting.set(id,performance.now()+3400)}
 }
 function mirror(c,t,now){
   if(Takeover.involves(c))return;
   const [,x,y,z,a,,,,,sp,,pitch,roll]=c.streetRow;
   const age=clamp((now-c.streetAt)/1000,0,.28),d=sp*age*(1-age/ .64);
   const u=1-exp(-t*17),X=x+sin(a)*d,Z=z-cos(a)*d;
   const dx=X-c.x,dz=Z-c.z,dist=hypot(dx,dz);
   const k=dist>58?1:min(u,(abs(sp)+8+dist*4)*t/max(.001,dist));
   c.x+=dx*k;c.z+=dz*k;c.y+=(y-c.y)*u;c.a+=ang(c.a,a)*u;c.sp=sp;
   c.pitch=pitch;c.roll=roll;c.turn=c.streetRow.at(-1)||0;c.tyrePhase+=k*dist/c.def.r;
   if(c.driver?.seated)Object.assign(c.driver,{x:c.x,y:c.y,z:c.z,a:c.a})
 }
 function preview(id,n,nums){
   const c=active.get(id);
   if(!c?.streetMirror||c.dead||nums[0]!==1||c.streetCue?.n===n)return;
   const x=nums[2]||0,z=nums[3]||0;
   const units=min(.038,1.25/max(.01,hypot(x,z)));
   c.streetCue={n,dx:x*units,dz:z*units,at:performance.now()}
 }
 function resolve(id,n){
   const cue=active.get(id)?.streetCue;
   if(cue?.n===n&&!cue.end)cue.end=performance.now()
 }
 function paint(c){
   const b=c.streetBlend,q=c.streetCue;
   if(!b&&!q)return carMesh(c);
   const now=performance.now(),x=c.x,z=c.z;
   if(b){
     const t=clamp((now-b.at)/325,0,1);
     c.x+=b.dx*(1-t)**2;c.z+=b.dz*(1-t)**2;
     if(t>=1)c.streetBlend=null
   }
   if(q){
     const grow=clamp((now-q.at)/190,0,1);
     const fade=clamp((now-(q.end||q.at+1530))/265,0,1);
     const scale=(1-(1-grow)**2)*(1-fade)**2;
     c.x+=q.dx*scale;c.z+=q.dz*scale;
     if(fade>=1)c.streetCue=null
   }
   try{carMesh(c)}finally{c.x=x;c.z=z}
 }
 function tick(t){
   if(!Online.me)return;
   const now=performance.now(),push=now>=next;
   if(push)next=now+97;
   for(const [id,c] of active){
     if(c.motorId){active.delete(id);continue}
     if(c.streetMirror){mirror(c,t,now);continue}
     if(!push||!ZoneNet.local(id)||c.streetPending>now)continue;
     if(c.dead||!cars.includes(c)){
       ZoneNet.end(id);drop(id,'end');continue
     }
     const row=pack(c);
     if(c.streetRow&&c.streetRow.length===row.length&&row.every((v,i)=>c.streetRow[i]===v))continue;
     if(ZoneNet.put(row))c.streetRow=row
   }
   if(!ZoneNet.ready||!Online.connected||now<first)return;
   first=now+365;
   for(const [id,t] of waiting)if(t<=now)waiting.delete(id);
   for(const [id,o] of seeds){
     if(ZoneNet.has(id)||borrowed.has(id)||waiting.get(id)>now||!ZoneNet.owns(o.x,o.z))continue;
     if(cars.some(c=>!c.dead&&abs(o.y-c.y)<2.4&&dist(c,o)<2.2))continue;
     const c=addCar(o.x,o.z,o.a,o.color,o.style,false,o.driver);
     c.y=o.y;c.pullout=o.pullout;
     if(!spawn(c,id))destroy(c)
   }
 }
 function impact(id,nums){
   const c=active.get(id);
   if(!c||c.dead||c.motorId||!ZoneNet.local(id))return false;
   const [op,power=0,ix=0,iz=0,up=0]=nums;
   if(op!==2&&RaceProtection.inside(c))return false;
   if(op===2){
     c.stop=max(c.stop,3.1);c.brake=.4;c.sp=0;
     if(c.autoFlow)c.autoFlow.sense=0;
     return pack(c)
   }
   if(op!==1&&op!==3)return false;
   if(op===1){
     stopAI(c);
     c.vx+=clamp(ix,-80,80);c.vz+=clamp(iz,-80,80);c.vy+=clamp(up,0,6);
     c.spin=clamp(nums[5]??(ix+iz)*.066,-3.5,3.5);c.grounded=false
   }
   processing=true;
   try{hitCar(c,clamp(power,0,300),true)}
   finally{processing=false}
   return c.dead?null:pack(c)
 }
 function crash(c,power,ix,iz,up,yaw){
   if(!c.streetId||!c.streetMirror)return false;
   if((c.streetCrash||0)<performance.now()){
      ZoneNet.event(c.streetId,[1,q(power),q(ix),q(iz),q(up),q(yaw)]);
      c.streetCrash=performance.now()+900
   }
   return true
 }
 function damage(c){
   const id=c.streetId;
   // An impact delegated by another player is resolved only by its
   // matching event commit. Do not publish its result a second time.
   if(processing||!id||c.streetMirror||c.motorId||!ZoneNet.local(id))return;
   if(c.dead)ZoneNet.end(id);
   else{
     const row=pack(c);
     if(ZoneNet.put(row))c.streetRow=row
   }
   ZoneNet.urgent(id);
   if(c.dead)drop(id,'impact')
 }
 function hit(c,power){
   if(processing||!c.streetId||!c.streetMirror)return false;
   ZoneNet.event(c.streetId,[3,q(power)]);return true
 }
 return {join,reset,tick,allowed,spawn,bayOpen,parkCycle,retire,apply,drop,impact,hit,damage,crash,preview,resolve,paint,borrow,held,returned,
   get count(){return active.size}}
})();
