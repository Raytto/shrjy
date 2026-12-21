// Use actual chassis probes, tyre updates and render cells. No damage
  // is injected by a test. All walls and rails are contacted by driving.
  function roadload(){
    beginGame(false,0,true);closeSheet(false);leaveLook(false);
    const x=avenueX(0)+8,dt=1/60,summary=[];
    const parked=cars.filter(o=>!o.dead);for(const o of parked)o.dead=true;
    function run(id,origin,a,speed,obstacle,glance=false){
      const c=vehicle=addCar(origin.x,origin.z,a,0x347abf,id,false,false);
      driveCam=a;c.sp=speed;c.y=origin.y;Tyres.reset(c);
      const before=stats.broken;
      const tick=()=>{now+=dt;sim+=dt;stepRoadCar(c,dt,true,0)};
      try{
        for(let i=0;i<20&&!c.locked&&!obstacle.dead;i++)tick();
        const wear=GarageWear.stamp(c),loss=c.hullMax-c.hull;
        const result={id,speed,broken:stats.broken-before,hp:round(loss*100)/100,after:round(c.sp*100)/100};
        summary.push(result);
        expect(c.locked>0&&Number.isFinite(c.sp+c.slip+c.hull),'Missed collision '+JSON.stringify(result));
        if(!glance){
          expect(loss>0&&wear?.end===(speed>0?-1:1),'Damage on wrong end '+JSON.stringify(result));
          if(!obstacle.dead){
            expect(c.sp*speed<=.001,'Unbroken barrier failed to stop the car '+JSON.stringify(result));
            const at={x:c.x,z:c.z},hp=c.hull;
            c.sp=-Math.sign(speed)*3;Tyres.reset(c);
            for(let i=0;i<12;i++)tick();
            expect(hypot(c.x-at.x,c.z-at.z)>.39&&c.hull===hp,'Cannot pull clear of collision')
          }
        }
        return result
      }finally{cars.splice(cars.indexOf(c),1);vehicle=null}
    }
    const wall=piece(null,'wall',x,1.6,0,8,3.2,.4,0xa39a83,0);
    const side=piece(null,'wall',x,1.6,-1.08,8,3.2,.4,0x515667,0);
    const head=(id,v,o=wall)=>run(id,{x,z:drivingProfiles[id].d*.5+.38,y:0},v<0?PI:0,v,o);
    try{
      const tap=head(0,4),rear=head(0,-6),fast=head(0,14),formula=head(22,31);
      expect(!wall.dead&&!side.dead&&[tap,rear,fast,formula].every(o=>!o.broken)&&tap.hp<rear.hp&&rear.hp<fast.hp,
        'Speed, reverse, and mass must affect damage without eroding the wall');
      const bus=head(8,14);
      expect(wall.dead&&bus.broken===1&&!side.dead&&parts.some(o=>!o.dead&&o.partial&&abs(o.z)<.05&&abs(o.x-x)<3.5),
        'Only the contacted panel may break '+JSON.stringify(bus));
      const pane=piece(null,'glass',x,1.25,1.64,4,2.5,.1,0x9ddeef,6);
      const glass=run(0,{x,z:1.64+drivingProfiles[0].d*.5+.19,y:0},0,14,pane);
      expect(pane.dead&&glass.broken===1&&glass.hp<fast.hp&&glass.after>4,'Glass reacted like a brick wall '+JSON.stringify(glass));
      for(const [venue,id,v] of [[Circuits.gp,22,56],[Circuits.kart,23,17]]){
        const edge=venue.width+venue.run;
        const rail=parts.filter(o=>o.raceRail&&o.via===venue.key&&abs(o.x-venue.ox+edge)<.33&&abs(o.z-venue.oz)<68&&abs(o.os)>.98)
          .sort((a,b)=>abs(a.z-venue.oz)-abs(b.z-venue.oz))[0];
        expect(rail,'No track rail for '+venue.key);
        const f=drivingProfiles[id],q=venue.near(rail.x,venue.level,rail.z,true);
        const sign=Math.sign((q.x-rail.x)*rail.os+(q.z-rail.z)*rail.oc);
        const nx=sign*rail.os,nz=sign*rail.oc;
        const origin=dist=>({x:rail.x+nx*dist,z:rail.z+nz*dist,y:contactY(rail.x+nx*dist,rail.z+nz*dist,venue.level+.2)});
        const head=run(id,origin((f.d+rail.od)*.5+.25),atan2(-nx,nz),v,rail);
        const angle=.24,side=(f.w*cos(angle)+f.d*sin(angle)+rail.od)*.5+.095;
        const scrape=run(id,origin(side),atan2(nz,nx)-angle,v,rail,true);
        expect(!rail.dead&&!head.broken&&!scrape.broken&&scrape.after>v*.57&&scrape.hp<head.hp,
          'Rail lost or sideways momentum erased '+JSON.stringify([head,scrape]))
      }
      for(const support of [1,2,3]){
        const x=support*28,z=seaStart+805,y=support===1?seaDatum:120;
        const c=vehicle={rig:true,support,x,z,y,a:0,turn:0,trip:0,locked:0,hull:100,hullMax:100};
        const target=piece(null,'wall',x,y+.91,z-3.1,8,3.3,.44,0x898b8b,0);
        const before=stats.broken;
        RigRide.mount(c,true);c.sp=9;
        for(let i=0;i<30&&c.hull===100;i++){sim+=dt;RigRide.update(c,dt)}
        expect(!target.dead&&stats.broken===before&&c.hull<100&&c.hull>70,
          'Boat/aircraft damaged walls at low momentum '+[support,c.hull,c.x,c.y,c.z,c.sp]);
        vehicle=null
      }
      return summary
    }finally{for(const o of parked)o.dead=false}
  }
