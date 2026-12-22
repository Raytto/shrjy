// The lens keeps the control yaw (0 along -Z). A free third-person
// walker owns one extra orientation in that same convention. Only the
// rig converts it to the model's +Z axis. No remote actor shares it.
const BodyFacing=(()=>{
 const body={a:0,p:0,turn:0};
 let owner=null,x=0,y=0,z=0,goal=0,sign=1;
 function reset(o=player){
   if(o!==player)return;
   owner=o||null;
   if(!o)return;
   x=o.x;y=o.y;z=o.z;
   goal=body.a=o.a;body.p=body.turn=0;sign=1
 }
 function directed(o){
   if(aiming||handFire||fireKey||o.strike>0||o.streetKickUntil>sim||kick>.14||guard?.flash>0)return true;
   // During a throw or a pat, the hand target is computed from the
   // control frame. Simply walking past a pet must leave orbit free.
   const pet=typeof StreetPlay!=='undefined'&&StreetPlay.site?.('pet');
   return pet&&(pet.touching>0||pet.followThrough>0||pet.disc&&StreetPlay.pose())
 }
 function pose(o=player){
   if(!o||o!==player)return o;
   if(o.skate){owner=null;return o.skate}
   if(typeof modeCam==='undefined'||modeCam!==1||vehicle||director||viewer||o.stool||o.seated||
      o.playSlide||o.racket||o.volley||o.fly||o.swim||o.down||shootout||Takeover.active()){
     owner=null;return o
   }
   // Teleports and a changed avatar break continuity. A lift, a kerb
   // and the last coasting centimetres after key-up do not.
   if(owner!==o||(o.x-x)**2+(o.y-y)**2+(o.z-z)**2>2.25)reset(o);
   if(directed(o)){
     goal=body.a=o.a;body.p=o.p||0;body.turn=0;return o
   }
   return body
 }
 function advance(o,dx,dz,dt,wishX,wishZ){
   const view=pose(o);
   if(owner!==o)return view.a;
   x=o.x;y=o.y;z=o.z;
   if(view!==body||dt<=0)return view.a;
   // The metro passes travel on the floor of the moving carriage.
   // On the street, prefer the requested turn over leftover velocity,
   // except when the collision solver is sliding us along a wall.
   const moved=dx*dx+dz*dz>(dt*.075)**2;
   if(wishX==null){
     if(moved)goal=atan2(dx,-dz)
   }else if(wishX*wishX+wishZ*wishZ>.075**2){
     const slide=moved&&abs(dx-o.vx*dt)+abs(dz-o.vz*dt)>.001;
     goal=slide?atan2(dx,-dz):atan2(wishX,-wishZ)
   }
   let gap=ang(body.a,goal);
   // Keep the same shoulder leading through the antipode, even when
   // an analogue stick wobbles by a fraction of a degree near south.
   if(abs(gap)>PI-.012)gap=sign*abs(gap);
   else if(abs(gap)>.02)sign=gap<0?-1:1;
   const limit=15.7*dt;
   body.a+=clamp(gap*(1-exp(-24*dt)),-limit,limit);
   if(abs(gap)<.001)body.a=goal;
   body.p=abs(body.p)<.001?0:damp(body.p,0,13,dt);
   body.turn=moved?clamp(gap*.139,-.194,.194):0;
   return body.a
 }
 function yaw(o=player){return pose(o)?.a}
 function pitch(o=player){return pose(o)?.p}
 return {yaw,pitch,pose,reset,advance}
})();

// A stride advances by travelled metres, after collision resolution. Each
// supporting shoe has a fixed world-space anchor until the foot rolls off.
const Footwork=(()=>{
 const hip=V(),knee=V(),ankle=V(),along=V(),pole=V(),sole=M();
 function stride(v){return .56+.137*min(11.8,v)+.034*min(2,v)}
 // Reuse the local plane until the actual height departs from it or the
 // player travels a little further. Only the local avatar samples the floor.
 // Symmetric, same-layer probes reject a kerb, bridge edge or lower roadway.
 function incline(o,g){
    const p=g.floor||(g.floor={x:Infinity,z:Infinity,y:0,dx:0,dz:0});
    const x=o.x,y=o.y,z=o.z,u=x-p.x,v=z-p.z;
    if(u*u+v*v<.36&&abs(p.y+p.dx*u+p.dz*v-y)<.002)return p;
    p.x=x;p.y=y;p.z=z;
    const platform=typeof Subway!=='undefined'&&Subway.active();
    const height=(X,Z)=>platform?Subway.floor(X,Z):floorAt(X,y,Z,.065);
    const slope=(a,b)=>{
       const front=height(x+a,z+b)-y;
       if(abs(front)<.00025||abs(front)>.132)return 0;
       const back=y-height(x-a,z-b);
       return abs(front-back)<.009?(front+back)/.44:0
    };
    p.dx=slope(.22,0);p.dz=slope(0,.22);
    return p
 }
 function fit(f,o,p){
    f.dx=p.dx;f.dz=p.dz;
    f.y=o.y+p.dx*(f.x-o.x)+p.dz*(f.z-o.z)
 }
 function advance(o,x,z,dt,hero=false,wishX,wishZ){
    const dx=o.x-x,dz=o.z-z,d=hypot(dx,dz);
    const a=hero?PI-BodyFacing.advance(o,dx,dz,dt,wishX,wishZ):o.a;
    if(o.swim||o.fly||o.down>0||o.stool||o.seated||o.courtSit||hero&&!o.ground||dt<=0||d>max(1.3,dt*26)){
       o.gait=null;
       if(o.swim)o.step+=min(d,.17)*1.7;
       return
    }
    const v=d/dt;
    if(hero)o.speed=v<.08?0:v;
    const g=o.gait||(o.gait={speed:0,dx:0,dz:1,feet:[{},{}],strikes:0});
    const cs=cos(a),sn=sin(a);
    const p=hero?incline(o,g):null;
    g.slope=!!(p&&(p.dx||p.dz));
    if(v<.075){
       g.speed=0;g.rise=0;g.swing=0;g.forward=1;g.side=0;
       for(let i=0;i<2;i++){
          const f=g.feet[i],side=i?.134:-.134;
          f.planted=false;
          if(!g.slope)continue;
          f.x=o.x+side*cs;f.z=o.z-side*sn;
          f.yaw=a;f.lift=f.pitch=0;fit(f,o,p)
       }
       return
    }
    const path=g.slope?hypot(d,p.dx*dx+p.dz*dz):d,pace=path/dt;
    const size=stride(pace),run=clamp((pace-2)/6);
    g.speed=v;g.dx=dx/d;g.dz=dz/d;
    const free=hero&&typeof modeCam!=='undefined'&&modeCam===1;
    g.forward=free?sn*g.dx+cs*g.dz:1;
    g.side=free?cs*g.dx-sn*g.dz:0;
    // A side step opens the hips and rolls off sooner. A full forward
    // stride used sideways would drive each shoe through the other leg.
    const side=abs(g.side),spread=.134+.073*side;
    const half=min(.34,.395*size,.275+.012*pace,(spread-.092)/max(.001,side));
    const phase=path*PI/size;
    o.step+=phase;
    g.swing=clamp(v*2)*(.5+.38*run)*(1-.44*abs(g.side));
    const contact=half/size;
    g.rise=(-.046+.037*run-.038*cos(2*o.step-TAU*contact))*clamp(v*2);
    for(let i=0;i<2;i++){
       const f=g.feet[i],q=i?1:-1,x0=o.x+spread*q*cs,z0=o.z-spread*q*sn;
       const u=(o.step/TAU+.5*i)%1;
       const plant=u<contact;
       if(plant){
          if(!f.planted||hypot(f.x-x0,f.z-z0)>.45||abs(ang(f.yaw,a))>.58||
            free&&q*((f.x-o.x)*cs-(f.z-o.z)*sn)<.081){
             const reach=(half-u*size*2)*(d/path);
             f.x=x0+reach*g.dx;f.z=z0+reach*g.dz;f.yaw=a;
             if(p)fit(f,o,p);
             if(!f.planted){
                g.strikes++;
                if(hero&&v>.39)sfx('step',.21+.12*run)
             }
          }
          f.lift=0;f.pitch=0;
       }else{
          const t=(u-contact)/(1-contact),l=sin(t*PI);
          const reach=(half*(2*t*t*(3-2*t)-1)-.074*sin(TAU*t)*run*(1-side))*(d/path);
          f.x=x0+reach*g.dx;f.z=z0+reach*g.dz;
          if(p)fit(f,o,p);
          f.lift=(.094+.218*run)*l*(1+.24*cos(t*PI))*(1-.48*side);
          f.pitch=(.145+.63*run)*l*(.45+.7*cos(t*PI))*g.forward;f.yaw=a
       }
       f.planted=plant
    }
 }
 function leg(o,q,m,yaw,style,lod){
    const g=o.gait;
    if(!g?.speed&&!g?.slope||o.down||o.courtSit||o.stool||o.fly||o.swim||o.partner?.scale<1)return false;
    const f=g.feet[q===1?1:0];
    if(!Number.isFinite(f.x)||hypot(f.x-o.x,f.z-o.z)>.75)return false;
    hip.set(.134*q,-.116,0).applyMatrix4(m);
    // YXZ orientation. Fit the bottom of the actual 53 mm sole to the
    // plane and add swing pitch only when the shoe is in the air.
    let pitch=f.pitch,roll=0,height=o.y+.121;
    if(g.floor){
       const dx=f.dx,dz=f.dz,cs=cos(f.yaw),sn=sin(f.yaw),forward=dx*sn+dz*cs;
       pitch-=atan2(forward,1);
       roll=atan2(dx*cs-dz*sn,sqrt(1+forward*forward));
       height=f.y+.1215*sqrt(1+dx*dx+dz*dz)
    }
    ankle.set(f.x,height+f.lift,f.z);
    const length=along.subVectors(ankle,hip).length();
    along.multiplyScalar(1/max(.0001,length));
    pole.set(sin(yaw),0,cos(yaw));
    pole.addScaledVector(along,-pole.dot(along)).normalize();
    // Two-link IK, with a small minimum knee bend at full extension.
    knee.lerpVectors(hip,ankle,.5).addScaledVector(pole,sqrt(max(.0011,.313*.313-length*length*.25)));
    trs(sole,ankle.x,ankle.y,ankle.z,1,1,1,f.yaw,pitch,roll);
    People.art.leg(style,null,q,hip,knee,ankle,sole,lod,yaw);
    return true
 }
 return {advance,leg,stride}
})();
