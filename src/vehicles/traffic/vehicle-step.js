 // Keep already visible, distant traffic across an automatic quality drop.
 // The old radius is a hard bound. Leaving the frustum relinquishes it.
 let radius=0,pinned=0,flashes=0;
 function visible(c){return !!c?.autoFlow?.pin}
 function borders(){
    const r=budget.carRange+55,down=radius>r,q=camera.position;
    if(down||pinned){
       pinned=0;
       for(const c of live){
          const f=c.autoFlow;
          if(!f)continue;
          const d=dist(q,c.x,c.z),R=max(f.pin||0,down?radius:0);
          f.pin=R>r&&d>=r*r&&d<R*R&&shown(c,.019,R)?R:0;
          if(f.pin)pinned++
       }
    }
    radius=r
 }
 // Optional outer amber lenses sit just outboard of the head and tail lamps.
 // The blink state is independent from headlights, horns and brake lamps.
 const indicators=[
    [.784,.595,-2.164,.716,.849,2.176],[.787,.57,-2.18,.716,.871,2.198],
    [.787,.634,-1.913,.718,.687,2.166],[.834,.731,-2.375,.839,.985,2.397],
    [.727,.933,-2.302,.79,.967,2.306],[.822,.612,-1.977,.729,.669,2.212],
    [.792,.663,-1.984,.726,.788,2.25],[.839,.731,-2.332,.761,1.043,2.38],
    [1.092,.95,-4.157,1.141,1.17,4.14]
 ];
 function turnSide(c){
    const f=c.autoFlow,q=f.link;
    if(f.shoulder)return 1;if(f.pull>.12)return -1;
    if(c.style===8&&f.l.bus){
       if(f.dwell>.29)return 0;
       if(f.depart&&f.s-f.depart.s<19.4&&f.s>=f.depart.s-.36)return -1;
       const p=f.l.stops[f.station];
       if(p&&p.s>f.s+.5&&p.s<f.s+25.8&&p.stop.actual&&!p.stop.anchor?.dead)return 1
    }
    if(!q||!f.flash||q.type==='bend'&&abs(q.turn)<.62)return 0;
    if(q.to.road===f.l.road&&q.to.i!==f.l.i)return q.to.i>f.l.i?1:-1;
    if(abs(q.turn)>.076)return q.turn>0?1:-1;
    const a=q.p[0],b=q.p[1],d=q.p[q.p.length-1],s=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);
    return abs(s)>.08?(s>0?1:-1):0
 }
 function draw(){
    const eye=camera.position;
    flashes=0;
    for(const c of live){
       if(!owns(c)||(clock*2.73+c.autoFlow.id*.371)%2>=1||c.hull<c.hullMax*.29)continue;
       const a=indicators[c.style],d=dist(eye,c.x,c.z);
       if(!a||d>79*79)continue;
       const dir=turnSide(c);
       if(!dir)continue;
       const front=sin(c.a)*(eye.x-c.x)-cos(c.a)*(eye.z-c.z)>0,k=front?0:3;
       const panel=trs(m3,c.x,c.y,c.z,1,1,1,-c.a,c.pitch,c.roll);
       const x=a[k]*dir,y=a[k+1],z=a[k+2]+(front?-.013:.018);
       const wide=d>43*43?.253:.164;
       model(panel,x,y,z,wide,wide*.53,.086,0xff9b10,7);
       if(d<52*52&&puffMesh.count<840){
          vw.set(x,y,z+(front?-.047:.047)).applyMatrix4(panel);
          billboard(vw.x,vw.y,vw.z,.48+sqrt(d)*.013,0xff9221,.49,3)
       }
       flashes++
    }
 }
 function move(c,t){
    if(Takeover.hold(c))return;
    const f=c.autoFlow,near=dist(focus,c.x,c.z)<(budget.carPhysics??budget.carRange)**2;
    f.age+=t;f.shift=max(0,f.shift-t);
    c.stop=max(0,c.stop-t);c.locked=max(0,c.locked-t);c.light=max(0,c.light-t);c.brake=max(0,c.brake-t);
    c.door=max(0,c.door-1.89*t);c.action=max(0,c.action-t*2.46);
    if(abs(c.vx)+abs(c.vz)>.021){
       c.vx*=1-min(t*2.7,1);c.vz*=1-min(t*2.7,1);
       f.driftX+=c.vx*t;f.driftZ+=c.vz*t
    }
    if(f.sense<=0||!f.age)plan(c,t,near);
    f.sense-=t;
    bus(c,t);
    let old=c.sp,g=f.target-old;
    const decel=f.alert||f.stopAt<old*old/8.03?8.79:5.42;
    const accel=(c.style===8?1.98:3.24)*f.pace;
    const command=sat(g*3.1,-decel,accel);
    f.acc+=sat(command-f.acc,-t*(decel>7?78:31),t*9.09);
    let v=old+f.acc*t;
    if((old-f.target)*(v-f.target)<0)v=f.target;
    v=max(0,v);
    if(f.target<=.015&&v<.136||f.dwell>0)v=0;
    const ds=min(f.stopAt,(v+old)*.5*t);
    if(ds>=f.stopAt-.001){v=0;f.acc=0}
    if(v+2.6*t<old||v<.2&&f.target<.21)c.brake=.29;
    if(v<.25){f.wait+=t;if(f.kind==='end')f.curb=(f.curb||0)+t}
    else{f.wait=0;f.curb=0}
    c.sp=v;c.brakePitch+=((v-old)/max(.0001,t)*.0032-c.brakePitch)*min(1,t*9);
    c.brakePitch=sat(c.brakePitch,-.06,.037);
    if(ds>.00001){
       const p=future(f,ds,Z),si=sin(c.a),co=cos(c.a);
       for(const b of f.close){
          if(b.dead||!nearCarBody(c,b,p.x,p.z,si,co))continue;
          c.sp=b.bot?min(old,max(0,b.sp*cos(c.a-b.a))):0;
          f.acc=0;f.sense=0;c.brake=.27;
          if(!f.blocked){stat.contact++;f.blocked=true}
          return
       }
       f.blocked=false;f.s+=ds;f.stopAt-=ds;c.trip+=ds;stat.meters+=ds;
       finish(c);
       place(c,t);
    }else{
       c.spinSteer*=.82;c.turn*=.92;
       if(f.wait>.28&&c.grounded&&abs(c.pitch)<.0013&&abs(c.roll)<.0013&&f.sense>0&&!(f.driftX||f.driftZ))return
    }
    carBottom(c,t,near&&(dist(focus,c.x,c.z)<91**2||abs(c.y)>.16));
    if(c.dmg>4)smokeDamage(c,t);
    // A wheel leaving the low shoulder of a bridge can make a short hop.
    // Keep driving on a close, intact landing; hand real drops to physics.
    const falling=!c.grounded&&abs(c.vy)>3.3&&(c.vy>0||c.vy< -4.78||carWater(c)||
       c.y-contactY(c.x,c.z,c.y)>.21||abs(c.y-surface(future(f,0,N),N.l))>.53);
    if(c.y<-1.23&&!f.l.main||falling||currentAt(c.x,c.z).h>max(c.y+1.2,1.2)){
       c.autoFlow=null;c.bot=false;c.sp*=.42;stat.stranded++
    }
 }
