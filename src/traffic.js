// ─── traffic.js ───
function walkTown(delta){
 const view=vehicle||player,range=budget.walkRange;
 budget.walkN=0;
 for(let n of crowd){
  if(n.seated)continue;
  let t=delta;
  const ds=(view.x-n.x)**2+(view.z-n.z)**2;
  if(ds>range*range&&!n.follow&&!n.panic&&!n.down&&!n.angry&&!n.guest&&!n.strike&&!n.rescuedDown&&abs(n.vy)+abs(n.vx)+abs(n.vz)<.1){
     n.sleep=(n.sleep||0)+delta;
     if(n.sleep<(ds>(range+91)**2?.61+(n.id%17)*.032:.124))continue;
     t=min(.174,n.sleep);n.sleep=0
  }else{budget.walkN++;n.sleep=0}
  for(let k of ['panic','wave','look','wait','strike','down','angry'])n[k]=max(0,n[k]-t);
  let target=vehicle||player,dist=blip(target,n),want=n.heading,pace=0;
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
  else if(n.path){
    const [x,z]=n.path[n.goal];
    want=atan2(x-n.x,z-n.z);pace=1.05+.092*(n.id%7);
    if(hypot(x-n.x,z-n.z)<.57){n.goal=(n.goal+1)%n.path.length;n.wait=rr(.28,1.46);
     if(rnd()<.24){n.wave=1.65;n.look=1.62}
    }
  }else{pace=1.28;if(rnd()<t*.25)n.heading+=rr(-2.43,2.43)}
  if(n.stuck>0){n.stuck-=t;want=n.heading}
  if(!vehicle&&dist<(n.courtPass?.79:3.21)&&!(n.roadWalk?.walk||n.roadWalk?.approach)&&!n.follow&&n.angry<=0&&n.panic<=0&&n.look<=0&&n.down<=0){
    want=atan2(target.x-n.x,target.z-n.z);pace=0;if(rnd()<t*.4)n.wave=1.61
  }
  if(vehicle&&abs(vehicle.sp)>5&&dist<7.61&&n.down<=0){
    if(typeof StreetRelations==='undefined'||!StreetRelations.dodge(n,vehicle)){n.panic=1.74;n.heading=atan2(n.x-target.x,n.z-target.z)+.36;}
  }
  for(const v of vortices){
    const a=v.p,x=a.x-n.x,z=a.z-n.z,d=hypot(x,z,n.y-a.y);
    if(d<10){n.vx+=(x-z*.35)*t*7;n.vz+=(z+x*.35)*t*7;n.vy+=clamp((a.y-n.y)*5+20,-41,52)*t;n.down=.66}
  }
  n.tilt=damp(n.tilt,clamp(n.down*4.13),12,t);n.a+=ang(n.a,want)*min(1,8*t);
  n.speed=damp(n.speed,pace,9,t);n.step+=n.speed*3.51*t;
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
function roadImpact(c,b,x,z,speed,si,co){
 const dx=b.x-x,dz=b.z-z,cs=cos(b.a),sn=sin(b.a);
 const vx=si*speed+co*c.slip+c.vx-(sn*b.sp+cs*b.slip+b.vx);
 const vz=-co*speed+si*c.slip+c.vz-(-cs*b.sp+sn*b.slip+b.vz);
 const closing=max(0,(dx*vx+dz*vz)/max(.01,hypot(dx,dz)));
 const factor=clamp(c.def.mass/b.def.mass,.53,1.84);
 const base=abs(speed)*1.05*factor;
 const crush=c.style<15&&b.style<15?clamp((closing-17)/31):0;
 // Preserve light knocks and existing lethal hits. A fresh vehicle can
 // survive a severe shunt with folded panels, leaving it repairable.
 const extra=min(max(0,b.hullMax*.93-base),27*crush*crush*factor);
 return {factor,closing,crush,amount:base+extra}
}
function carMotion(dt){
 Junctions.tick(dt);if(typeof AutoFlow!=='undefined')AutoFlow.tick(dt);
 budget.carN=0;
 const view=vehicle||player;
 for(let c of cars){
  if(c.dead)continue;
  const hero=c===vehicle;
  const dist2=(c.x-view.x)**2+(c.z-view.z)**2;
  let t=dt;
  const farAI=budget.carRange;
  if(dist2<farAI*farAI||hero)budget.carN++;
  if(typeof AutoFlow!=='undefined'&&AutoFlow.owns(c))continue;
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
  const f=c.def;
  let flow=currentAt(c.x,c.z),water=flow.h,si=sin(c.a),co=cos(c.a);
  const wetDepth=flow.bank?min(flow.depth,max(0,water-c.y+.69)):water;
  let swim=clamp((wetDepth-.29)*.95);c.soak=swim;
  c.locked=max(0,c.locked-t);c.door=max(0,c.door-1.86*t);c.light=max(0,c.light-t);c.brake=max(0,c.brake-t);
  c.action=max(0,c.action-t*2.46);
  if(hero){drivePhysics(c,t,swim);if(c.pullout)leaveBay(c,t)}
  else if(c.response&&typeof responseDrive==='function')responseDrive(c,t);
  else if(c.bot){
    c.stop=max(0,c.stop-t);
    let blocked=followLane(c,t);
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
    c.sp=damp(c.sp,blocked||c.stop>0?0:(c.style===8?5.55:6.92)+1.16*sin(c.x*.16+c.z*.21),blocked?9:2.4,t);
    if(blocked)c.brake=.24
  }else c.sp=damp(c.sp,0,1.97,t);
  for(let v of vortices){
    let p=v.p,x=p.x-c.x,z=p.z-c.z,d=hypot(x,z,c.y-p.y);
    if(d<11){c.bot=false;c.vx+=(x-z*.77)*t*4.3;c.vz+=(z+x*.77)*t*4.3;c.vy+=t*clamp(19+(p.y-c.y)*4.2,-40,48);c.spin=3.51;c.grounded=false}
  }
  if(!hero){c.slip=damp(c.slip,0,7,t);c.steer=damp(c.steer,0,7,t);c.spinSteer*=.85;c.brakePitch*=.83}
  c.a+=c.spin*t;c.spin*=exp(-t*2.3);
  si=sin(c.a);co=cos(c.a);
  if(!hero&&!c.bot&&!c.response&&abs(c.vx)+abs(c.vz)+abs(c.sp)+abs(c.vy)+abs(c.spin)+swim<.045&&!vortices.length&&c.grounded&&dist2>105){
    if(abs(contactY(c.x,c.z,c.y)-c.y)<.21)continue
  }
  let speed=c.sp*(1-swim*.51),dx=(si*speed+co*c.slip+c.vx+flow.vx*swim*.94)*t,dz=(-co*speed+si*c.slip+c.vz+flow.vz*swim*.94)*t;
  if((swim>.05||carWater(c))&&abs(speed)>1&&rnd()<t*11)smoke(c.x-si*1.4,c.y+.54,c.z+co*1.4,0,1.33,0,1.39,.45,0xc5f3ff,.4);
  let x=c.x+dx,z=c.z+dz,sign=Math.sign(c.sp||1),probe=sign*(f.d*.5-f.w*.37);
  let lift=clamp(.59+abs(c.roadAngle)*abs(probe),.61,1.29);
  let solid=obAt(x+si*probe,c.y,z-co*probe,f.w*.456,f.h*.94,lift)||obAt(x,c.y,z,f.w*.457,f.h*.92,.62);
  if(solid?.terrain&&Peak.roadAt(x,z)&&abs(groundAt(x,z)-c.y)<.48&&abs(groundAt(x+si*probe,z-co*probe)-c.y)<1.31)solid=null;
  if(solid){
    if(hero&&typeof Streetscape!=='undefined'&&Streetscape.hit(c,solid,speed,si,co)){}else if(hero&&c.locked<=0&&!solid.terrain&&(abs(speed)>5.23||abs(speed)>2.4&&['pole','meter','bench','hydrant','cone','bin','tree'].includes(solid.type))){
      const p=V(x+si*sign*(f.d*.5-.18),c.y+f.h*.57,z-co*sign*(f.d*.5-.18));
      let r=clamp(abs(speed)*.117*sqrt(f.mass),1.27,4.31);
      const n=strain(p,r,abs(speed)*.57,false,true);
      if(n)award(min(1500,n*55),'撞击破拆');
      hitCar(c,clamp((abs(speed)-7)*.33/f.mass,0,12),false,solid);
      c.sp*=f.mass>2?.81:.65;c.locked=.117;shaking=.095;sfx('crash');c.pitch=.081;
    }else if(!hero&&c.bot){
      c.stop=1;c.sp=0;c.brake=.34
    }else{
      if(hero&&now-lastCrash>.7){sfx('bonk');lastCrash=now;shaking=.047}
      c.sp*=-.29;c.vx*=-.33;c.vz*=-.33;c.slip*=.28;
    }
    if(!solid.dead){x=c.x;z=c.z}
  }
  if(hero&&parkedRigs.length){
     const parked=RigRide.trafficAt(c,x,c.y,z,si,co);
     if(parked){
        if(!c.locked&&abs(speed)>2.66){
           c.locked=.36;hitCar(c,clamp(abs(speed)*.31,1,9),true,parked);
           sfx('crash');shaking=.096;stats.crash++
        }
        x=c.x;z=c.z;c.sp*=-.23;c.vx*=-.23;c.vz*=-.23;c.slip*=.27
     }
  }
  if(c.bot&&c.lane&&wrapLane(c,x,z)){x=c.x;z=c.z}
  if(x<worldLeft+1||x>east-1||z>south||z<north+1){
    c.sp*=-.51;c.vx*=-.4;c.vz*=-.4;z=clamp(z,north+1,south);x=clamp(x,worldLeft+1,east-1)
  }
  for(let b of cars){
    if(c===b||b.dead||!hero&&b===vehicle||!nearCarBody(c,b,x,z,si,co))continue;
    const a=x-b.x,d=z-b.z,l=hypot(a,d);
    if(hero&&abs(speed)>2.66&&c.locked===0){
      sfx('crash');shaking=.096;
      const impact=roadImpact(c,b,x,z,speed,si,co),factor=impact.factor;
      b.vx+=si*speed*.79*factor;b.vz-=co*speed*.79*factor;
      if(b.grounded)b.vy=clamp(abs(speed)*.24*factor,1,6);
      b.grounded=false;
      b.spin=rr(-1.97,1.97);if(typeof AutoFlow!=='undefined')AutoFlow.bump(b,speed);b.bot=false;c.sp*=clamp(.683*factor,.49,.91);c.locked=.36;
      const repeat=(b.tagged===c&&sim-b.ramAt<2.66);
      if(!repeat){
         hitCar(b,impact.amount,true,c);hitCar(c,abs(speed)*.41/factor,true,b);
         if(impact.crush>.22&&!b.dead&&typeof GarageWear!=='undefined')GarageWear.shunt(b,impact.crush);
         b.ramAt=sim;b.tagged=c
      }else{
         const side=co*(b.x-c.x)+si*(b.z-c.z)>0?1:-1;
         const shed=5.8+clamp((abs(speed)-12)*.23,0,6);
         b.vx+=co*side*shed;b.vz+=si*side*shed
      }
      award(230,'碰碰车');stats.crash++;
    }else if(!hero||abs(speed)<2.67){
       x+=a/max(.1,l)*.069;z+=d/max(.1,l)*.069;c.sp*=.68
    }
  }
  if(abs(speed)>3.31)for(let n of crowd){
   if(n.seated||n.down>0||abs(n.y-c.y)>1.66)continue;
   const rx=n.x-x,rz=n.z-z;
   if(abs(rx*co+rz*si)<f.w*.5+.17&&abs(rx*si-rz*co)<f.d*.5+.16){
     n.down=1.24;n.panic=3.68;n.vx=si*speed*.81+co*2;n.vz=-co*speed*.81+si*2;n.vy=4.04;
     if(hero)sfx('bonk')
   }
  }
  c.x=x;c.z=z;
  c.vx*=exp(-t*(hero?3.51:2));c.vz*=exp(-t*(hero?3.51:2));c.trip+=abs(speed)*t;
  carBottom(c,t,hero||c.response||dist2<28*28||c.x<west);
  if(hero&&typeof FlightPark!=='undefined')FlightPark.drive(c,t);
  if(!guard&&c.hull<=0&&!c.dead)wreck(c);
  if(!guard&&c.dmg>4)smokeDamage(c,t)
 }
}
function renderTown(){
 for(let n of crowd)if(!n.seated&&camera.position.distanceToSquared(vw.set(n.x,n.y,n.z))<(budget.walkRange+21)**2)personMesh(n);
 for(let c of cars)if(!c.dead&&!c.cupDone&&(c===vehicle||(c.x-camera.position.x)**2+(c.z-camera.position.z)**2<(budget.carRange+55)**2||(typeof AutoFlow!=='undefined'&&AutoFlow.visible?.(c)))){carMesh(c);if(hullInWater(c)&&c.y<1.12)floats(c)}
 drawTreads();
 if(!vehicle&&modeCam===1&&camera.position.distanceToSquared(V(player.x,player.y+(player.stool?1.3:1.73),player.z))>4.24)personMesh(player,true);
}

