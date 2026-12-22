// ─── traffic.js ───
/* @include gameplay/city-life/skaters.js */
function walkTown(delta){
 const view=vehicle||player,range=budget.walkPhysics??budget.walkRange;
 budget.walkN=0;
 for(let n of crowd){
  if(n.seated||n.streetDown){if(n.skate)n.skate=null;continue}
  if(n.walkId&&!ZoneNet.local(n.walkId))continue;
  let t=delta;
  const ds=(view.x-n.x)**2+(view.z-n.z)**2;
  if(ds>range*range&&!n.follow&&!n.panic&&!n.down&&!n.angry&&!n.guest&&!n.strike&&!n.rescuedDown&&abs(n.vy)+abs(n.vx)+abs(n.vz)<.1){
     n.sleep=(n.sleep||0)+delta;
     if(n.sleep<(ds>(range+91)**2?.61+(n.id%17)*.032:.124))continue;
     t=min(.174,n.sleep);n.sleep=0
  }else{budget.walkN++;n.sleep=0}
  for(let k of ['panic','wave','look','wait','strike','down','angry'])n[k]=max(0,n[k]-t);
  let target=n.walkId?WalkNet.focus(n,view):view,dist=blip(target,n),want=n.heading,pace=0,skate=null;
  let w=currentAt(n.x,n.z),water=w.h;
  n.swim=water>1&&n.y<=water-.22;
  if(n.down>0){}
  else if(n.look>0||n.wait>0){
    if(n.look>0)want=atan2(target.x-n.x,target.z-n.z);
  }else if(n.panic>0){
   want=n.heading;pace=4.63;
  }else if(n.angry>0&&dist<12&&!vehicle){
    want=atan2(player.x-n.x,player.z-n.z);pace=3.67;
    if(dist<1.88){
      pace=0;
      if(n.strike===0&&stun<=0){
       n.strike=.4;stun=.71;shaking=.103;sfx('bonk');player.vx+=sin(want)*10;player.vz+=cos(want)*10;player.vy=2.24;
       if(n.angry<1.64){n.panic=2.3;n.heading=want+PI}
      }
    }
  }else if(n.follow){
    want=atan2(target.x-n.x,target.z-n.z);pace=dist>2.56?clamp(dist*1.37,2,7):0;
    if(dist>22){n.follow=false;if(buddy===n)buddy=null}
  }else if(n.swim){want=atan2(Math.sign(n.x||1),.86);pace=1.69}
  else if(n.roadWalk&&Junctions.pedestrian){const s=Junctions.pedestrian(n,t);want=s.heading;pace=s.pace}
  else if(n.vendor&&liveStop(n.vendor)&&blip(n,n.vendor)<1.72){want=n.vendor.a;pace=0}
  else if(n.path&&typeof StreetSkaters!=='undefined'&&(skate=StreetSkaters.ride(n,t,target,dist))){
    want=skate.heading;pace=skate.speed
  }else if(n.path){
    const [x,z]=n.path[n.goal];
    want=atan2(x-n.x,z-n.z);pace=1.05+.092*(n.id%7);
    if(hypot(x-n.x,z-n.z)<.57){n.goal=(n.goal+1)%n.path.length;n.wait=rr(.28,1.46);
     if(rnd()<.24){n.wave=1.65;n.look=1.62}
    }
  }else{pace=1.28;if(rnd()<t*.25)n.heading+=rr(-2.43,2.43)}
  if(n.stuck>0){n.stuck-=t;want=n.heading}
  if(!skate&&(!vehicle||target!==vehicle)&&dist<(n.courtPass?.79:3.21)&&!(n.roadWalk?.walk||n.roadWalk?.approach)&&!n.follow&&n.angry<=0&&n.panic<=0&&n.look<=0&&n.down<=0){
    want=atan2(target.x-n.x,target.z-n.z);pace=0;if(rnd()<t*.4)n.wave=1.61
  }
  if(vehicle&&target===vehicle&&abs(vehicle.sp)>5&&dist<7.61&&n.down<=0){
    if(typeof StreetRelations==='undefined'||!StreetRelations.dodge(n,vehicle)){n.panic=1.74;n.heading=atan2(n.x-target.x,n.z-target.z)+.36;}
  }
  for(const v of vortices){
    const a=v.p,x=a.x-n.x,z=a.z-n.z,d=hypot(x,z,n.y-a.y);
    if(d<10){n.vx+=(x-z*.35)*t*7;n.vz+=(z+x*.35)*t*7;n.vy+=clamp((a.y-n.y)*5+20,-41,52)*t;n.down=.66}
  }
  if(skate||n.skate)n.skate=skate&&n.down<=0&&n.panic<=0?skate:null;
  n.tilt=damp(n.tilt,clamp(n.down*4.13),12,t);
  n.a=skate?want:n.a+ang(n.a,want)*min(1,8*t);
  n.speed=skate?pace:damp(n.speed,pace,9,t);
  let x=n.x,z=n.z,u=water>n.y+.25?clamp(water*.59):0;
  cross(n,(sin(n.a)*n.speed+n.vx+w.vx*u)*t,(cos(n.a)*n.speed+n.vz+w.vz*u)*t,.27,1.43);
  if(n.down<=0&&n.y<1.29&&!n.swim)for(let c of cars){
    if(c.dead||abs(c.sp)>3.3||abs(c.x-n.x)>c.def.d*.5+.7||abs(c.z-n.z)>c.def.d*.5+.7||abs(c.y-n.y)>1.73)continue;
    const co=cos(c.a),si=sin(c.a),dx=n.x-c.x,dz=n.z-c.z;
    let lx=dx*co+dz*si,lz=dz*co-dx*si;
    const a=c.def.w*.5+.272,b=c.def.d*.5+.275;
    if(abs(lx)>a||abs(lz)>b)continue;
    if(a-abs(lx)<b-abs(lz))lx=(lx<0?-1:1)*(a+.018);else lz=(lz<0?-1:1)*(b+.018);
    const px=c.x+co*lx-si*lz,pz=c.z+co*lz+si*lx;
    if(!obAt(px,n.y,pz,.24,1.55)){n.x=px;n.z=pz}
    else{n.x=x;n.z=z}
    if(n.stuck<=0){n.heading=n.a+1.72;n.stuck=.89}
  }
  if(n.speed>.77&&abs(x-n.x)+abs(z-n.z)<.12*n.speed*t&&n.stuck<=0){
    n.heading=n.a+sig()*rr(1.17,2.69);n.stuck=rr(.52,1.34);
  }
  n.vx*=exp(-t*2.2);n.vz*=exp(-t*2.2);
  const ground=max(floorAt(n.x,n.y,n.z,.23),(water>.02||overWater(n.x,n.z))?water-.874+.087*sin(n.id+sim*4.6):Peak.floorY);
  n.vy=max(-17,n.vy-t*19);n.y+=n.vy*t;
  if(n.y<=ground){n.y=ground;n.vy=0}
  Footwork.advance(n,x,z,t)
 }
}
// The orange GT leaves an angled bay. Centre its tyres once over the
// transition to D 区西路. Cancel on manual steering, reversing or an impact.
function leaveBay(c,t){
 if(inputX()!==0||inputY()<0||isDown('Space','handbrake')||abs(c.spin)>.03||abs(c.vx)+abs(c.vz)>.45||abs(c.slip)>.35||c.locked>0||c.soak>.08||c.y>.6||c.a<-.005||c.a>d4Apron.gtYaw+.008||c.x<-178.97||c.x>-168.73||c.z>198.66||c.z<152.66){
   c.pullout=false;return
 }
 const u=clamp((165.96-c.z+max(0,c.sp)*t*.52)/11.75);
 if(!u||c.sp<=0)return;
 const next=d4Apron.gtYaw*(1-u*u*(3-2*u));
 c.turn=atan2(6*d4Apron.gtYaw*u*(1-u)*c.def.axle,11.75);
 c.a=next;
 if(u>=1)c.pullout=false
}
// Only the closing component of a collision can buckle the other car.
// Project both vehicles before imparting the impulse or clearing its AI.
function roadImpact(c,b,x,z,speed,si,co,normalSpeed){
 const dx=b.x-x,dz=b.z-z,cs=cos(b.a),sn=sin(b.a);
 const vx=si*speed+co*c.slip+c.vx-(sn*b.sp+cs*b.slip+b.vx);
 const vz=-co*speed+si*c.slip+c.vz-(-cs*b.sp+sn*b.slip+b.vz);
 const closing=normalSpeed??max(0,(dx*vx+dz*vz)/max(.01,hypot(dx,dz)));
 const factor=clamp(c.def.kg/b.def.kg,.4,1.84);
 const base=closing*1.05*factor;
 const crush=!c.def.bike&&!b.def.bike?clamp((closing-17)/31):0;
 // Preserve light knocks and existing lethal hits. A fresh vehicle can
 // survive a severe shunt with folded panels, leaving it repairable.
 const extra=min(max(0,b.hullMax*.93-base),27*crush*crush*factor);
 return {factor,closing,crush,amount:base+extra}
}
// Keep road traffic active without ticking quests, garages or a driver's
// chassis twice. A client without a zone lease never creates online traffic.
function raceFlow(r,dt){
 if(!r.started)return;
 if(r.course){
   TrafficLead.update(r.car);Junctions.tick(dt);
   if(!r.online&&typeof AutoFlow!=='undefined')AutoFlow.tick(dt);
   CDRoads.traffic.tick(dt)
 }
 for(const c of cars){
   if(c===r.car||c.cupBot||c.onlineRace||c.dead||c.motorRemote||c.motorHold||c.streetMirror)continue;
   if(!(c.racingPush>sim)&&(!r.course||!c.bot||c.trikeRoute||c.response))continue;
   const d=(c.x-r.car.x)**2+(c.z-r.car.z)**2;
   if(d>14400||CDRoads.traffic.owns(c)||typeof AutoFlow!=='undefined'&&AutoFlow.owns(c))continue;
   stepRoadCar(c,dt,false,d)
 }
}
function carMotion(dt){
 TrafficLead.update(vehicle||player);
 Junctions.tick(dt);if(typeof AutoFlow!=='undefined')AutoFlow.tick(dt);
 CDRoads.traffic.tick(dt);
 SharedBikes.tick(dt);
 if(typeof StreetTrikes!=='undefined')StreetTrikes.tick(dt);
 SideParking.tick(dt);
 budget.carN=0;
 const view=vehicle||player;
 for(let c of cars){
  if(c.dead||c.motorRemote||c.motorHold||c.streetMirror)continue;
  const hero=c===vehicle;
  const dist2=(c.x-view.x)**2+(c.z-view.z)**2;
  let t=dt;
  const farAI=budget.carPhysics??budget.carRange;
  if(dist2<farAI*farAI||hero)budget.carN++;
  if(CDRoads.traffic.owns(c)||typeof AutoFlow!=='undefined'&&AutoFlow.owns(c))continue;
  if(Takeover.hold(c))continue;
  if(!hero&&c.dynamics){
    if(abs(c.dynamics.tilt||0)>=PI*.5)Tyres.park(c);
    c.dynamics=c.wheels=null
  }
  if(!hero&&dist2>farAI*farAI&&c.locked<=0&&!c.response){
    c.idle+=dt;
    if(c.idle<.33||(!c.bot&&c.idle<1.48))continue;
    t=min(.34,c.idle);c.idle=0;
    if(c.bot&&c.lane&&abs(c.vy)<1){
       followLane(c,t);
       let x=c.x+sin(c.a)*c.sp*t,z=c.z-cos(c.a)*c.sp*t;
       if(!wrapLane(c,x,z)){
          c.x=x;c.z=z;
          if(c.lane.n===0)c.x=avenueX(z)+c.lane.offset;else c.z=laneAt(c.lane.n,x)+c.lane.offset;
          c.y=contactY(c.x,c.z,c.y)
       }
       c.sp=damp(c.sp,6.37,2,t);
       continue
    }
    if(!c.bot&&abs(c.sp)+abs(c.vx)+abs(c.vz)+abs(c.vy)<.04)continue
  }
  stepRoadCar(c,t,hero,dist2)
 }
}
/* @include vehicles/damage/contact-impulse.js */
/* @include vehicles/damage/obstacle-impact.js */
// Sweep overlapping discs from the leading bumper to the tail, including
// the long overhangs on buses. A car already touching a wall may back away.
function chassisContact(c,x,z,si,co,probe,oldAngle,fromX=c.x,fromZ=c.z){
 const f=c.def,steps=ceil(abs(probe)/(f.w*.31)),slope=c.grounded?sin(c.roadAngle):0;
 const oldSi=sin(oldAngle),oldCo=cos(oldAngle);
 // The rounded centre samples miss a fence post clipped by a square
 // bumper corner. Test both corners on each end, including in reverse.
 const radius=min(.224,f.w*.2);
 for(let i=0;i<=steps+4;i++){
   const corner=i>steps;
   const d=corner?(i<=steps+2?1:-1)*Math.sign(probe)*(f.d*.5-radius):probe*(1-2*i/steps);
   const side=corner?(i%2?1:-1)*(f.w*.5-radius):0;
   const u=x+si*d+co*side,v=z-co*d+si*side,y=c.y+slope*d;
   const o=obAt(u,y,v,corner?radius:f.w*.456,f.h*.94,.61,c)||
      (typeof StreetImpacts!=='undefined'&&StreetImpacts.fixture(c,u,y,v,corner?radius:f.w*.456,f.h*.94));
   if(!o)continue;
   const before={x:fromX+oldSi*d+oldCo*side,y,z:fromZ-oldCo*d+oldSi*side};
   if(o.roadFace){
     const prior=(before.x-o.x)*o.nx+(before.z-o.z)*o.nz;
     // If a tiny probe crossed the centre line of the rail, its normal
     // has to point back to the entry side, not out through the far side.
     if(prior<-.001){o.nx=-o.nx;o.nz=-o.nz}
     else if(o.faceGap>prior+.00001)continue
   }else if(!o.terrain){
      const gap=q=>o.roadBounds?Scenery.gap(o,q):pointGap(q,o);
      const beforeGap=gap(before),nowGap=gap({x:u,y,z:v});
      if(nowGap>beforeGap+.00001)continue;
      // A pose can arrive slightly inside a rail after rejoining, vehicle
      // shunts or a hard steering correction. Unsigned distance becomes
      // zero on both samples. Allow motion out of the overlapping face.
      if(beforeGap<=(corner?radius:f.w*.456)+.00001){
        const n=RoadLoad.surface(o,{u,v,y,before:{x:fromX,z:fromZ}},f.h,u-before.x,v-before.z);
        const sign=(fromX-n.p.x)*n.nx+(fromZ-n.p.z)*n.nz>=0?1:-1;
        if(sign*((u-before.x)*n.nx+(v-before.z)*n.nz)>=-.0000001)continue
      }
   }
   return {o,d,u,v,y,before,cx:x,cz:z,radius:corner?radius:f.w*.456}
 }
 return null
}
// Sweep the whole footprint, not just the centre. Search only a bracket
// which actually hit. This gives a conservative contact pose on fast turns
// and retains the distance up to the wall even at low display frame rates.
function roadSweep(c,x,z,a,dx,dz,da,probe){
 const f=c.def,travel=hypot(dx,dz)+abs(da)*hypot(f.d,f.w)*.5;
 const steps=max(1,ceil(travel/min(.339,f.w*.272)));
 for(let i=1;i<=steps;i++){
   let lo=(i-1)/steps,hi=i/steps;
   const u=a+da*hi;
   let hit=chassisContact(c,x+dx*hi,z+dz*hi,sin(u),cos(u),probe,a,x,z);
   if(!hit)continue;
   if(hit.o.terrain&&!hit.o.roadFace&&Peak.roadAt(hit.cx,hit.cz)&&abs(groundAt(hit.cx,hit.cz)-c.y)<.48&&abs(groundAt(hit.u,hit.v)-c.y)<1.31)continue;
   for(let j=0;j<6&&travel*(hi-lo)>.003;j++){
     const t=(lo+hi)*.5,angle=a+da*t;
     const r=chassisContact(c,x+dx*t,z+dz*t,sin(angle),cos(angle),probe,a,x,z);
     if(r){hit=r;hi=t}else lo=t
   }
   hit.free=lo;
   return hit
 }
 return null
}
function advanceChassis(c,t,dx,dz,a,probe,hero,pilot){
 const intended=c.a;
 let x=c.x,z=c.z,free=t,da=intended-a,nx=0,nz=0,held=false;
 let q=roadSweep(c,x,z,a,dx,dz,da,probe);
 if(!q)return null;
 let vx=dx/max(t,.00001),vz=dz/max(t,.00001);
 // A scrape may cross a seam or end in a second wall. Resolve only the
 // unspent time. Up to three contacts are enough for two axes and a prop.
 for(let k=0;q&&k<3;k++){
   const f=q.free;
   x+=dx*f;z+=dz*f;a+=da*f;free*=1-f;
   c.a=a;
   const si=sin(a),co=cos(a),side=vx*co+vz*si;
   const load=RoadLoad.contact(c,q,si,co,vx,vz);
   vx=load.X;vz=load.Z;
   if(load.stopped){
     if(hero||pilot)Tyres.trip(c,side,c.slip,(q.o.h??2)<1.25);
     if(c.bot){c.stop=1;c.brake=.34}
     // At a join, two pieces may carry the same constraint. Do not
     // subtract tangent speed again or discard the entire frame.
     const same=nx*load.nx+nz*load.nz>.965&&f<.055;
     nx=load.nx;nz=load.nz;
     if(same||k===2){
       const vn=min(0,vx*nx+vz*nz);
       vx-=vn*nx;vz-=vn*nz;held=true
     }
   }
   if(free<.000001)break;
   dx=vx*free;dz=vz*free;
   // Rotation was already integrated by the tyre solver. Retain the
   // impact yaw rate for the next physics tick and avoid a second
   // angular step on the bumper that is touching this surface.
   da=0;
   q=roadSweep(c,x,z,a,dx,dz,da,probe);
   if(!q||k===2){
     const g=q?.free??1;
     x+=dx*g;z+=dz*g;a+=da*g;break
   }
 }
 c.a=a;RoadImpulse.setVelocity(c,vx,vz);
 if(hero&&modeCam===1&&!director){driveCam+=a-intended;player.a+=a-intended}
 return {x,z}
}
// A race advances the player's own chassis with this same road simulation.
// Traffic scheduling and lane-following remain outside that race clock.
function stepRoadCar(c,t,hero,dist2,pilot=null){
  const f=c.def,oldAngle=c.a;
  let flow=currentAt(c.x,c.z),water=flow.h,si=sin(c.a),co=cos(c.a);
  const wetDepth=flow.bank?min(flow.depth,max(0,water-c.y+.69)):water;
  let swim=clamp((wetDepth-.29)*.95);c.soak=swim;
  c.locked=max(0,c.locked-t);c.door=max(0,c.door-1.86*t);c.light=max(0,c.light-t);c.brake=max(0,c.brake-t);
  c.railRub=max(0,(c.railRub||0)-t*2.73);c.sparkWait=max(0,(c.sparkWait||0)-t);
  c.action=max(0,c.action-t*2.46);
  if(hero||pilot){drivePhysics(c,t,swim,pilot);if(c.pullout)leaveBay(c,t)}
  else if(c.response&&typeof responseDrive==='function')responseDrive(c,t);
  else if(c.bot){
    c.stop=max(0,c.stop-t);
    let blocked=c.trikeRoute?StreetTrikes.drive(c,t):followLane(c,t);
    for(const o of cars){
      if(o===c||o.dead||abs(c.y-o.y)>2.2)continue;
      const x=o.x-c.x,z=o.z-c.z,fp=x*si-z*co;
      if(fp>.12&&fp<(f.d+o.def.d)*.5+1.52&&abs(x*co+z*si)<(f.w+o.def.w)*.45)blocked=true
    }
    if(!vehicle){
      const x=player.x-c.x,z=player.z-c.z;
      if(x*si-z*co>0&&x*si-z*co<f.d*.5+2.46&&abs(x*co+z*si)<f.w*.5+.3&&abs(player.y-c.y)<1.42)blocked=true
    }
    if(water>1.24){c.bot=false;c.sp*=.49}
    c.sp=damp(c.sp,blocked||c.stop>0?0:c.trikeRoute?c.trikeRoute.speed:(c.style===8?5.55:6.92)+1.16*sin(c.x*.16+c.z*.21),blocked?9:2.4,t);
    if(blocked)c.brake=.24
  }else c.sp=damp(c.sp,0,1.97,t);
  for(let v of vortices){
    let p=v.p,x=p.x-c.x,z=p.z-c.z,d=hypot(x,z,c.y-p.y);
    if(d<11){c.bot=false;c.vx+=(x-z*.77)*t*4.3;c.vz+=(z+x*.77)*t*4.3;c.vy+=t*clamp(19+(p.y-c.y)*4.2,-40,48);c.spin=3.51;c.grounded=false}
  }
  if(!hero&&!pilot){c.slip=damp(c.slip,0,7,t);c.steer=damp(c.steer,0,7,t);c.spinSteer*=.85;c.brakePitch*=.83}
  c.a+=c.spin*t;c.spin*=exp(-t*2.3);
  si=sin(c.a);co=cos(c.a);
  if(!hero&&!c.bot&&!c.response&&abs(c.vx)+abs(c.vz)+abs(c.sp)+abs(c.vy)+abs(c.spin)+swim<.045&&!vortices.length&&c.grounded&&dist2>105){
    if(abs(contactY(c.x,c.z,c.y)-c.y)<.21)return
  }
  let speed=c.sp*(1-swim*.51),dx=(si*speed+co*c.slip+c.vx+flow.vx*swim*.94)*t,dz=(-co*speed+si*c.slip+c.vz+flow.vz*swim*.94)*t;
  if((swim>.05||carWater(c))&&abs(speed)>1&&rnd()<t*11)smoke(c.x-si*1.4,c.y+.54,c.z+co*1.4,0,1.33,0,1.39,.45,0xc5f3ff,.4);
  let x=c.x+dx,z=c.z+dz,sign=Math.sign(c.sp||1),probe=sign*(f.d*.5-f.w*(hero&&c.style===8?.456:.37));
  let lift=clamp(.59+abs(c.roadAngle)*abs(probe),.61,1.29);
  // A freely floating car is carried by a current. Do not store the flow
  // in its own velocity after a hit and add that current a second time.
  const adrift=!hero&&!pilot&&!c.bot&&swim>.02&&carWater(c);
  if(hero||pilot||!c.bot&&!adrift&&(hypot(dx,dz)>.22||abs(c.spin)>.1)){
    const move=advanceChassis(c,t,dx,dz,oldAngle,probe,hero,pilot);
    if(move){x=move.x;z=move.z;si=sin(c.a);co=cos(c.a)}
  }else{
    const solid=obAt(x+si*probe,c.y,z-co*probe,f.w*.456,f.h*.94,lift)||obAt(x,c.y,z,f.w*.457,f.h*.92,.62);
    if(solid&&!solid.dead&&!(solid.terrain&&!solid.roadFace&&Peak.roadAt(x,z)&&abs(groundAt(x,z)-c.y)<.48&&abs(groundAt(x+si*probe,z-co*probe)-c.y)<1.31)){
      if(c.bot){c.stop=1;c.sp=0;c.brake=.34;x=c.x;z=c.z}
      else if(adrift){
        c.sp*=-.29;c.vx*=-.33;c.vz*=-.33;c.slip*=.28;x=c.x;z=c.z
      }else{
        const move=advanceChassis(c,t,dx,dz,oldAngle,probe,false,null);
        if(move){x=move.x;z=move.z;si=sin(c.a);co=cos(c.a)}
      }
    }
  }
  if((hero||pilot)&&parkedRigs.length){
     const parked=RigRide.trafficAt(c,x,c.y,z,si,co);
     if(parked){
       const h=RoadImpulse.pair(c,parked,x,z,true);
       RoadImpulse.push(c,h);
       if(!c.locked&&h.closing>2.66){
          c.locked=.36;hitCar(c,clamp(h.closing*.31,1,9),true,parked);
          sfx('crash',clamp(h.closing/27,.21,1),parked);shaking=.096;stats.crash++
       }
       const dot=min(0,(x-c.x)*h.nx+(z-c.z)*h.nz);
       x-=dot*h.nx;z-=dot*h.nz;
       if(RigRide.trafficAt(c,x,c.y,z,si,co)||roadSweep(c,c.x,c.z,c.a,x-c.x,z-c.z,0,probe)){x=c.x;z=c.z}
     }
  }
  if(c.bot&&c.lane&&wrapLane(c,x,z)){x=c.x;z=c.z}
  if(x<CDTerrain.left+1||x>CDTerrain.right-1||z>CDTerrain.bottom||z<CDTerrain.top+1){
    const X=clamp(x,CDTerrain.left+1,CDTerrain.right-1),Z=clamp(z,CDTerrain.top+1,CDTerrain.bottom);
    const v=RoadImpulse.velocity(c);
    RoadImpulse.setVelocity(c,X===x?v.x:0,Z===z?v.z:0);
    x=X;z=Z
  }
  if((hero||pilot)&&race?.cup){
    const next=RaceContacts.resolve(race,c,x,z,t,probe);x=next.x;z=next.z
  }else for(let b of cars){
    if(c===b||b.dead||b.cupDone||b.cupBot||!hero&&!pilot&&b===vehicle||!nearCarBody(c,b,x,z,si,co))continue;
    const a=x-b.x,d=z-b.z,l=hypot(a,d);
    if(!hero&&!pilot){
      x+=a/max(.1,l)*.069;z+=d/max(.1,l)*.069;c.sp*=.68;continue
    }
    const h=RoadImpulse.pair(c,b,x,z);
    // Resolve the physics independently of the sound/damage cooldown.
    // A driver steering away does not get hit again by the same overlap.
    if(h.jn>0){
      const slip=c.slip;
      RoadImpulse.push(c,h);
      Tyres.trip(c,slip,c.slip,false);
      RoadImpulse.scrub(c,V(h.px,c.y+.67,h.pz),h,true);
      const peel=clamp(h.depth*.43,0,.18),X=x+h.nx*peel,Z=z+h.nz*peel;
      if(!chassisContact(c,X,Z,si,co,probe,c.a,x,z)){x=X;z=Z}
      if(h.closing<=2.66||c.locked>0){
        if(!b.streetMirror&&!b.motorRemote)RoadImpulse.push(b,h,true);
        continue
      }
      const impact=roadImpact(c,b,x,z,c.sp,si,co,h.closing);
      const {closing,factor}=impact;
      const give=hypot(h.bx,h.bz);
      sfx('crash',clamp(.2+impact.closing/36,.2,1.18),b);shaking=.096;
      c.locked=.23;
      if(b.streetMirror&&FleetNet.crash(b,impact.amount,h.bx,h.bz,clamp((give-5)*.16,0,5),h.wx2)){
        if(b.tagged!==c||sim-b.ramAt>=2.66){hitCar(c,closing*.41/factor,true,b);b.tagged=c;b.ramAt=sim;stats.crash++}
        continue
      }
      RoadImpulse.push(b,h,true);
      if(b.grounded&&give>5){b.vy=clamp((give-5)*.16,0,5);b.grounded=false}
      if(typeof AutoFlow!=='undefined')AutoFlow.bump(b,closing);
      b.bot=false;
      const repeat=(b.tagged===c&&sim-b.ramAt<2.66);
      if(!repeat){
         hitCar(b,impact.amount,true,c);hitCar(c,closing*.41/factor,true,b);
         if(impact.crush>.22&&!b.dead&&typeof GarageWear!=='undefined')GarageWear.shunt(b,impact.crush);
         b.ramAt=sim;b.tagged=c;
         award(230,'碰碰车');stats.crash++
      }
    }
  }
  if(typeof StreetImpacts!=='undefined')StreetImpacts.people(c,x,z,oldAngle,t,hero);
  c.x=x;c.z=z;
  c.vx*=exp(-t*(hero?3.51:2));c.vz*=exp(-t*(hero?3.51:2));c.trip+=abs(speed)*t;
  carBottom(c,t,hero||c.response||dist2<28*28||c.x<west);
  if(hero&&typeof FlightPark!=='undefined')FlightPark.drive(c,t);
  if(!guard&&c.hull<=0&&!c.dead)wreck(c);
  if(!guard&&c.dmg>4)smokeDamage(c,t)
}
function renderTown(){
 if(!Online.arena)for(let n of crowd)if(!n.seated&&!n.streetDown&&(gate!=='tennis'||n!==Tennis.guest())&&camera.position.distanceToSquared(vw.set(n.x,n.y,n.z))<(budget.walkRange+21)**2)personMesh(n);
 for(let c of cars)if(!c.dead&&!c.cupDone&&!c.cupWaiting&&(c===vehicle||(c.x-camera.position.x)**2+(c.z-camera.position.z)**2<(budget.carRange+55)**2||TrafficLead.visible(c)||(typeof AutoFlow!=='undefined'&&AutoFlow.visible?.(c)))){if(c.streetId)FleetNet.paint(c);else carMesh(c);if(hullInWater(c)&&c.y<1.12)floats(c)}
 drawTreads();
 SideParking.draw();
 Leisure.drawBottles();
 ChengduHomes.renderGuide?.();
 if(Takeover.active())Takeover.draw();
 else if(!vehicle&&!director&&!viewer&&Leisure.current()&&!Leisure.seatFirst())personMesh(player,true);
 else if(!vehicle&&gate!=='tennis'&&!(gate==='mahjong'&&Mahjong.state())&&modeCam===1&&camera.position.distanceToSquared(V(player.x,player.y+(player.stool?1.3:1.73),player.z))>(Subway.active()?.18:4.24))personMesh(player,true);
}

