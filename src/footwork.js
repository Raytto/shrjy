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
 function advance(o,x,z,dt,hero=false){
    const dx=o.x-x,dz=o.z-z,d=hypot(dx,dz);
    if(o.swim||o.fly||o.down>0||o.stool||o.seated||o.courtSit||hero&&!o.ground||dt<=0||d>max(1.3,dt*26)){
       o.gait=null;
       if(o.swim)o.step+=min(d,.17)*1.7;
       return
    }
    const v=d/dt;
    if(hero)o.speed=v<.08?0:v;
    const g=o.gait||(o.gait={speed:0,dx:0,dz:1,feet:[{},{}],strikes:0});
    const a=hero?PI-o.a:o.a,cs=cos(a),sn=sin(a);
    const p=hero?incline(o,g):null;
    g.slope=!!(p&&(p.dx||p.dz));
    if(v<.075){
       g.speed=0;g.rise=0;g.swing=0;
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
    const size=stride(pace),run=clamp((pace-2)/6),half=min(.34,.395*size,.275+.012*pace);
    g.speed=v;g.dx=dx/d;g.dz=dz/d;
    const phase=path*PI/size;
    o.step+=phase;
    g.swing=clamp(v*2)*(.5+.38*run);
    const contact=half/size;
    g.rise=(-.046+.037*run-.038*cos(2*o.step-TAU*contact))*clamp(v*2);
    for(let i=0;i<2;i++){
       const f=g.feet[i],q=i?1:-1,x0=o.x+.134*q*cs,z0=o.z-.134*q*sn;
       const u=(o.step/TAU+.5*i)%1;
       const plant=u<contact;
       if(plant){
          if(!f.planted||hypot(f.x-x0,f.z-z0)>.45||abs(ang(f.yaw,a))>.58){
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
          const reach=(half*(2*t*t*(3-2*t)-1)-.074*sin(TAU*t)*run)*(d/path);
          f.x=x0+reach*g.dx;f.z=z0+reach*g.dz;
          if(p)fit(f,o,p);
          f.lift=(.094+.218*run)*l*(1+.24*cos(t*PI));
          f.pitch=(.145+.63*run)*l*(.45+.7*cos(t*PI));f.yaw=a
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
