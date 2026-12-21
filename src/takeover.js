// A single local exchange holds the street vehicle while the original driver
// gets out. All distances and joint targets below use the vehicle's axes:
// +X passenger side, -Z forward. The right front bus entrance is the exception.
const Takeover=(()=>{
 let job=null;
 const active=()=>!!job;
 const ease=(v,a=0,b=1)=>{const x=clamp((v-a)/(b-a));return x*x*(3-2*x)};
 const world=(c,x,y,z)=>V(c.x+cos(c.a)*x-sin(c.a)*z,c.y+y,c.z+cos(c.a)*z+sin(c.a)*x);
 const local=(c,o)=>V((o.x-c.x)*cos(c.a)+(o.z-c.z)*sin(c.a),o.y-c.y,(o.z-c.z)*cos(c.a)-(o.x-c.x)*sin(c.a));
 function dimensions(c){
   const k=c.style,bike=!!(c.def.bike||c.def.open),bus=k===8,side=bus?1:-1,w=c.def.w*.5;
   const seat=GaragePlus.doorway(k)||{sx:0,sy:k===21?.96:1.05,sz:.136};
   const {sx,sy,sz,tall}=seat;
   const hinge=seat.hinge??sz-.55,pin=seat.pin??-w+.035;
   const hx=seat.hx??-w-.014,hy=seat.hy??min(1.34,sy-.116),hz=seat.hz??sz+.321;
   const door=bus?-3.351:bike?.051:tall?sz:mix(hinge,hz,.699);
   const stand=V(side*(w+(bus?.692:bike?.47:.46)),0,bus?door+.81:bike?.163:hz+.367);
   return {w,side,bike,bus,tall,sx,sy,sz,door,hinge,pin,hx,hy,hz,stand}
 }
 function ground(c,v){const p=world(c,v.x,0,v.z);return floorAt(p.x,c.y,p.z,.248)}
 function free(c,v,r=.27){
   const p=world(c,v.x,0,v.z),y=ground(c,v);
   if(p.x<CDTerrain.left+r||p.x>CDTerrain.right-r||p.z<CDTerrain.top+r||p.z>CDTerrain.bottom-r||abs(y-c.y)>1.05||obAt(p.x,y+.03,p.z,r,1.66))return false;
   for(const b of cars){
     if(b===c||b.dead||abs(b.y-y)>1.77||abs(p.x-b.x)>6||abs(p.z-b.z)>6)continue;
     const q=local(b,p);
     if(abs(q.x)<b.def.w*.5+r&&abs(q.z)<b.def.d*.5+r)return false
   }
   return true
 }
 // Evaluate both ends of the vehicle, then choose the shortest clear walk.
 // A player approaching from the passenger side never moves through the bonnet.
 function route(c,d){
   const a=local(c,player),b=d.stand,L=c.def.d*.5+.39,X=d.side*(d.w+.39);
   const paths=[[a,b]];
   for(const z of [L,-L]){
     const corner=V(X,0,z),other=V(-X,0,z);
     paths.push([a,corner,b],[a,other,corner,b])
   }
   let best=null;
   for(const points of paths){
     let len=0,clear=true;
     for(let j=1;j<points.length&&clear;j++){
       const from=points[j-1],to=points[j],l=blip(from,to),n=max(1,ceil(l/.324));
       for(let i=1;i<=n;i++){
         const p=from.clone().lerp(to,i/n);
         if((abs(p.x)<d.w+.226&&abs(p.z)<L-.147&&len+l*i/n>.41)||!free(c,p)){
           clear=false;break
         }
       }
       len+=l
     }
     if(clear&&(!best||len<best.len))best={points,len}
   }
   return best
 }
 function at(path,t){
   let left=path.len*t,p=path.points;
   for(let j=1;j<p.length;j++){
     const l=blip(p[j-1],p[j]);
     if(left<=l||j===p.length-1)return p[j-1].clone().lerp(p[j],l<.001?1:clamp(left/l));
     left-=l
   }
   return p[p.length-1].clone()
 }
 // An open cockpit has no driver-side door. Walk to the nearer clear
 // sill and let the old driver step out on a side with a free landing.
 function openPath(c,d){
   const here=local(c,player),first=here.x>0?1:-1;
   let best=null;
   for(const side of [first,-first])for(const shift of [0,.4,-.42]){
     const stand=V(side*(d.w+.47),0,.163+shift);
     const path=route(c,{...d,side,stand});
     if(!path||best&&best.path.len<=path.len)continue;
     let out=null;
     exitSide:for(const q of [-side,side])for(const z of [.71,1.14,-.82]){
       const landing=V(q*(d.w+.82),0,z);
       if(q===side&&blip(landing,stand)<.83||!free(c,landing,.31))continue;
       out=landing;break exitSide
     }
     if(out)best={side,stand,out,path}
   }
   if(!best)return null;
   d.side=best.side;d.stand=best.stand;d.exit=best.out;
   return best.path
 }
 function ready(s){
   s.path=s.d.bike?openPath(s.c,s.d):route(s.c,s.d);
   if(!s.path)return false;
   s.walk=clamp(.1+s.path.len/6.32,.18,2.44);
   s.dock=s.brake+s.walk;
   s.door=s.c.door||0;
   return true
 }
 function begin(c){
   if(job||!c.driver||vehicle||c.dead||c.rig||c.cupBot||!c.driver.seated)return;
   if(player.swim||carWater(c)||abs(player.y-c.y)>1.27||abs(c.vy)>2.5){
     toast('靠近停稳的车辆再接管');return
   }
   const d=dimensions(c),driver=c.driver;
   const s={c,d,driver,age:0,u:0,actor:player,backing:inputY()<-.48,
     startPitch:player.p,previous:V(player.x,player.y,player.z),brake:clamp(abs(c.sp)*.023,0,.228),
     speed:c.sp,hold:c.stop||0,time:d.bus?2.32:d.bike?1.62:1.95,
     cam:camera.position.clone(),ray:camera.getWorldDirection(V()),startFollow:followBack};
   if(!ready(s)){toast('车门旁没有空位，换个位置试试');return}
   Object.assign(player,{fly:false,swim:false,stool:null,vy:0,vx:0,vz:0,speed:0,ground:true,gait:null});
   clearButtons();job=s;nearCar=c;c.brake=.42;
   if(c.streetId&&c.streetMirror)ZoneNet.event(c.streetId,[2]);
   if(c.autoFlow)c.autoFlow.sense=0;
   syncUI()
 }
 function hold(c){
   const s=job;if(!s||s.c!==c)return false;
   if(c.driver!==s.driver||!s.driver.seated){cancel();return false}
   c.stop=max(c.stop,.45);c.brake=.39;
   if(s.age<s.brake){
     const k=clamp(1-s.age/s.brake);
     c.sp=Math.sign(s.speed)*min(abs(c.sp),abs(s.speed)*k*k);
     return false
   }
   c.sp=0;
   return true
 }
 function sound(s,open){
   if(!s.d.bike)TownSound.carDoor?.(open,s.c)
 }
 function cancel(notify=false){
   const s=job;if(!s)return;
   job=null;
   const {c,driver}=s;
   if(!c.dead&&c.driver===driver){
     c.stop=max(s.hold-s.age,.32);c.brake=.34;
     if(c.autoFlow){c.autoFlow.sense=c.autoFlow.acc=0}
     if(c.door>s.door+.04&&!s.closed)sound(s,false);
     c.door=s.door
   }
   if(player===s.actor&&!vehicle&&s.previous.distanceTo(V(player.x,player.y,player.z))<.65){
     if(s.u>.51){
       const v=world(c,s.d.stand.x,0,s.d.stand.z);
       if(free(c,s.d.stand)){
         player.x=v.x;player.z=v.z;player.y=ground(c,s.d.stand)
       }else eject(c,player,s.d.side)
     }
     player.speed=0;player.p=s.startPitch;player.gait=null
   }
   if(notify){toast('已取消接管');syncUI()}
 }
 function released(s){
   const {c,d,driver:n}=s;
   const out=driverPose(s,1),loc=world(c,out.x,0,out.z);
   c.driver=null;
   if(free(c,out)){
     Object.assign(n,{x:loc.x,z:loc.z,y:ground(c,out),seated:false})
   }else eject(c,n,d.bike?1:d.side);
   const a=atan2(c.x-n.x,c.z-n.z);
   Object.assign(n,{a,heading:a+PI,vx:0,vy:0,vz:0,panic:.94,look:1.91,wait:1.1,down:0,
                   tilt:0,wave:1.43,angry:3.44,stuck:0,speed:0,swim:false,follow:false});
   say(n,d.bike?'哎，我的车！':d.bus?'还没到站呢！':'喂！我的车！',2.21)
 }
 function tick(t){
   const s=job;if(!s)return false;
   const {c,d}=s;
   const moved=s.previous.distanceTo(V(player.x,player.y,player.z));
   if(player!==s.actor||vehicle||director||c.dead||!cars.includes(c)||c.driver!==s.driver||
      !s.driver.seated||moved>.68||player.fly||player.swim||player.stool||guard?.ended||
      abs(c.vy)>2.6||abs(c.vx)+abs(c.vz)>2.3||abs(c.spin)>1.1||stun>.13){
     cancel();return false
   }
   if(inputY()<-.48){if(!s.backing){cancel(true);return false}}
   else s.backing=false;
   const before=s.age;
   s.age+=t;
   if(s.age<s.brake)return true;
   if(before<s.brake&&!ready(s)){cancel();toast('车门被挡住了');return true}
   const walk=clamp((s.age-s.brake)/s.walk);
   const u=s.u=clamp((s.age-s.dock)/s.time);
   if(!u){
     const f=walk*(1+.54*walk*(1-walk)),v=at(s.path,f),p=world(c,v.x,0,v.z);
     const next=at(s.path,min(1,f+.067)),l=blip(player,p);
     if(l>.72||!free(c,v,.233)){cancel();return false}
     player.x=p.x;player.z=p.z;player.y=ground(c,v);
     const face=blip(next,v)>.02?atan2(next.x-v.x,v.z-next.z): -d.side*HPI;
     const a=face+ang(face,-d.side*HPI)*ease(walk,.72,1);
     player.a+=ang(player.a,c.a+a)*min(1,t*19);
     Footwork.advance(player,s.previous.x,s.previous.z,t,true);
     player.p=mix(s.startPitch,-.17,ease(walk))
   }else{
     const maxOpen=d.bus?1.42:1.31;
     c.door=d.bike?0:mix(s.door,maxOpen,ease(u,.058,.223))*(1-ease(u,.794,.964));
     if(u>=.058&&!s.open){if(s.door<.34)sound(s,true);s.open=true}
     if(u>=.939&&!s.closed){sound(s,false);s.closed=true}
     const v=heroPose(s,u),p=world(c,v.x,v.y,v.z);
     player.x=p.x;player.z=p.z;player.y=p.y;
     player.a=PI-v.a+c.a;player.p=-.138;player.speed=0;player.gait=null
   }
   s.previous.set(player.x,player.y,player.z);
   if(u>=1){
     released(s);job=null;stats.jacked++;
     if(typeof Online!=='undefined'&&Online.active){MotorNet.claim(c,true);return true}
     enterRoadVehicle(c,true);
     if(guard)rideReady();else syncUI()
   }
   return true
 }
 function handle(s,inside=false){
   const {d,c}=s;
   if(d.bike)return V(d.side*.272,d.sy+.035,d.sz-.396);
   if(d.bus)return inside?V(d.sx+.31,d.sy+.071,d.sz-.354):V(1.322,1.165,d.door+.428+.495*c.door/1.42);
   const x=inside?.133:d.hx-d.pin,z=inside?.392:d.hz-d.hinge;
   return V(d.pin+cos(c.door)*x-sin(c.door)*z,d.hy+(inside?.027:0),d.hinge+sin(c.door)*x+cos(c.door)*z)
 }
 function heroPose(s,u){
   const {d}=s,q=d.side;
   const pull=ease(u,.047,.219),back=ease(u,.186,.382),step=ease(u,.458,.648),sit=ease(u,.605,.803);
   const open=handle(s),hold=pull*(1-back),plant=back*(1-step);
   const latch=ease(u,.735,.815)*(1-ease(u,.906,.984));
   let x=d.stand.x,z=d.stand.z;
   if(!d.bus&&!d.bike){
     x=mix(x,open.x-.39,hold);z=mix(z,open.z+.442,hold)
   }
   x+=q*plant*(d.bike?.24:d.bus?.426:1.036);
   z+=plant*(d.bike?-.349:d.bus?.384:-.436);
   x=mix(x,q*(d.w+(d.bus?.452:.275)),step);z=mix(z,d.door,step);
   const y=(d.bus?.427:cockpitRise(d))*sin(PI*ease(u,.535,.826));
   const a=mix(-q*HPI,-q*PI,ease(u,.621,.837));
   const close=d.bike||d.bus?0:latch*.135;
   return {x:mix(x,d.sx,sit)-close,z:mix(z,d.sz,sit)-close,y,a,seat:sit,step,
     walk:sin(PI*step)+.6*sin(PI*back)+.49*sin(PI*pull),phase:pull+back+step*1.5,
     duck:sin(PI*ease(u,.514,.839)),reach:ease(u,0,.057)*(1-ease(u,.184,.266)),
     lean:.68*sin(PI*ease(u,0,.244)),latch}
 }
 function cockpitRise(d){return d.bike?(d.sy<.75?.32:.124):d.tall?.314:0}
 function driverPose(s,u){
   const {d}=s,q=d.bike?Math.sign(d.exit.x):d.side;
   const pivot=ease(u,.183,.323),rise=ease(u,.237,.437),away=ease(u,.379,.598);
   const out=d.bus?d.w+.52:d.w+.39;
   const x=mix(mix(d.sx,q*out,rise),d.exit?.x??q*(d.w+(d.bus?1.01:.724)),away);
   const z=mix(mix(d.sz,d.door,rise),d.exit?.z??d.door+(d.bus?-.961:1.717),away);
   const y=(d.bus?.702:cockpitRise(d))*sin(PI*rise);
   const a=q*(PI-HPI*pivot-PI*ease(u,.388,.673));
   return {x,y,z,a,seat:1-rise,walk:sin(PI*away),phase:away*1.5,duck:sin(PI*rise),
     surprise:ease(u,.366,.54),lean:0,reach:0,latch:0}
 }
 // Two-segment limbs with an explicit bend direction. The hinge and latch
 // move in vehicle space; their hand targets are solved back in the torso frame.
 const torso=M(),basis=M(),localTorso=M(),head=M(),inverse=M();
 function hinge(a,b,bend,len){
   const dir=b.clone().sub(a);
   const half=dir.length()*.5;
   dir.normalize();
   bend.addScaledVector(dir,-dir.dot(bend)).normalize();
   return a.clone().lerp(b,.5).addScaledVector(bend,sqrt(max(.0001,len*len-half*half)))
 }
 function actor(s,o,p,hero){
   const {c,d,u}=s,first=hero&&!followBack;
   const scale=1-(d.bike?.064:.248)*p.seat;
   const slope=d.bike?.397:.164;
   const duck=p.duck*(d.bus?.13:d.bike?.07:.249);
   const lift=mix(.84,d.sy-.152,p.seat)+.072*p.walk-duck+p.y;
   const pitch=p.duck*.518+p.lean*.226+p.seat*slope-.122*(p.surprise||0);
   trs(basis,c.x,c.y,c.z,1,1,1,-c.a);
   trs(localTorso,p.x,lift,p.z,scale,scale,scale,p.a,pitch,0);
   torso.multiplyMatrices(basis,localTorso);
   inverse.copy(localTorso).invert();
   const headTurn=hero?.183*p.latch:-.424*sin(PI*ease(u,.182,.38));
   const style=People.of(o,hero),art=People.art;
   if(!first){
     art.torso(style,torso,torso,0,true);
     if(style.bag&&p.seat<.76)art.backpack(style,torso);
     head.multiplyMatrices(torso,trs(localFrame,0,.694,0,1,1,1,headTurn,-pitch*.64-.08*(p.surprise||0)));
     art.head(style,head,sim,{expression:p.surprise>.1?'panic':'',offset:hero?.3:1.7,tucked:!d.bike&&!!(p.seat||p.duck)})
   }
   for(const q of [-1,1]){
     const shoulder=V(.337*q,.35,0);
     const greet=(p.surprise||0)*(q===1?1:.61);
     let fist=V(q*(.345+greet*.212),-.185+.805*greet,.112+.132*greet+q*.195*p.walk);
     if(greet)fist.x+=greet*.088*sin(u*34);
     if(p.seat){
       const wheel=d.bike?V(-q*.305,d.sy+.07,-.43):V(d.sx-q*.168,d.sy+.052,d.sz-.389);
       fist.lerp(wheel.applyMatrix4(inverse),p.seat)
     }
     if((hero||p.reach>0)&&q===(d.bus?-1:1)){
       const latch=handle(s,p.latch>0);
       fist.lerp(latch.applyMatrix4(inverse),max(p.reach,d.bike?0:p.latch))
     }
     const arm=fist.clone().sub(shoulder).clampLength(0,.714);
     fist.copy(shoulder).add(arm);
     const elbow=hinge(shoulder,fist,V(q*.4,-1,-.57),.29);
     art.arm(style,torso,q,first?elbow.clone().lerp(shoulder,.27):shoulder,elbow,fist);
     if(first)continue;
     const hip=V(q*.136,-.117,0);
     const gait=sin(p.phase*TAU)*p.walk*q;
     const straddle=d.bike&&d.sy>=.75?sin(PI*p.seat)*max(0,hero?q*d.side:-q*d.side):0;
     const astride=d.bike&&d.sy>=.75;
     const ankle=V(q*(.148+(astride?.19*p.seat:0)+.441*straddle),
       -.748+.391*p.seat+.123*max(0,gait)+.714*straddle+duck,
       .03+.27*gait+(astride?.115:.454)*p.seat-.325*straddle);
     const advance=.219*gait,drift=q*.148;
     const groundFoot=V(p.x+cos(p.a)*drift+sin(p.a)*advance,
        .108+max(0,gait)*.164+p.y,p.z-sin(p.a)*drift+cos(p.a)*advance);
     ankle.lerp(groundFoot.applyMatrix4(inverse),1-ease(p.seat,0,.691));
     const knee=hinge(hip,ankle,V(q*(.036+straddle),.18,1),.326);
     const boot=BModel.frame(torso,ankle.x*1000,ankle.y*1000+13,ankle.z*1000,-pitch*(1-p.seat));
     art.leg(style,torso,q,hip,knee,ankle,boot)
   }
 }
 function leaving(c){return job?.c===c&&job.u>.181}
 function draw(){
   const s=job;if(!s)return;
   if(leaving(s.c))actor(s,s.driver,driverPose(s,s.u),false);
   if(!s.u){
     if(followBack)personMesh(player,true)
   }else actor(s,player,heroPose(s,s.u),true)
 }
 function cameraAt(){
   const s=job;if(!s)return false;
   if(player!==s.actor||vehicle||director||s.previous.distanceTo(V(player.x,player.y,player.z))>.68){
     cancel();return false
   }
   const {c,d,u}=s,p=heroPose(s,u);
   const q=d.side,walk=clamp((s.age-s.brake)/s.walk),near=ease(walk);
   const feet=V(player.x,player.y,player.z),pivot=world(c,q*(d.w+.16),d.bus?1.31:.98,d.door+.267);
   let fov=70;
   if(followBack){
     const reach=(d.bike?3.13:d.bus?4.23:3.72)*max(1,min(1.84,1.21/camera.aspect));
     const aim=feet.clone().add(V(0,1.062,0)).lerp(pivot,.65*near);
     const side=q*(d.w+reach),aft=d.door+reach*(d.bus?.169:d.bike?.96:.944+.136*ease(u,.4,.91));
     const y=d.bus?2.89:d.bike?2.193:2.497;
     let wish=world(c,side,y,aft);
     if(walk<1&&s.startFollow){
       // Orbit round the same end as the walk instead of crossing the roof.
       const start=local(c,s.cam),from=atan2(start.x,start.z);
       let turn=ang(from,atan2(side,aft));
       const path=s.path.points;
       if(path.length>2&&q*start.x<0&&turn*q*path[1].z<0)turn-=Math.sign(turn)*TAU;
       const az=from+turn*near;
       const radius=mix(hypot(start.x,start.z),hypot(side,aft),near);
       wish=world(c,sin(az)*radius,mix(start.y,y,near),cos(az)*radius)
     }
     const close=ease(u,d.bus?.714:.757,1);
     if(close){
       const h=d.bike?1.902:max(2.42,c.def.h+.57),dist=d.bike?4.23+.18*(c.style-15):
          7.36+max(0,c.def.d-4.25)*.67+max(0,c.def.h-1.94)*2.67;
       const radius=mix(hypot(side,aft),cos(.214)*dist,close),az=atan2(side,aft)*(1-close);
       wish=world(c,sin(az)*radius,mix(y,h+sin(.214)*dist,close),cos(az)*radius);
       aim.lerp(world(c,0,h-.525,-2.41),close)
     }
     const ray=wish.clone().sub(aim),len=ray.length();
     const gap=followSpace(aim,ray.normalize(),len+.21,c);
     camera.position.copy(aim).addScaledVector(ray,clamp(gap-.21,.31,len));
     camera.position.y=max(camera.position.y,groundAt(camera.position.x,camera.position.z,camera.position.y+.3)+.48);
     camera.lookAt(aim);fov=64-near*10+12*close
   }else{
     const bob=!u?.031*sin(player.step*2):0;
     const eye=feet.add(V(0,1.684+bob-.401*p.duck-.084*p.lean,0));
     if(p.seat)eye.y=mix(eye.y,c.y+d.sy+(d.bike?.543:.343),p.seat);
     const interest=handle(s);interest.y+=.236;
     interest.lerp(V(d.sx,d.sy+.151,d.sz-.276),ease(u,.153,.361));
     const watch=ease(u,.136,.358)*(1-ease(u,.401,.565));
     if(watch){
       const n=driverPose(s,u);
       interest.lerp(V(n.x,1.386+n.y,n.z),watch*.666)
     }
     const gaze=world(c,interest.x,interest.y,interest.z).sub(eye).normalize();
     const heading=forward(player.a,player.p).lerp(gaze,(.19+.81*near)*(1-ease(u,.548,.753)));
     heading.lerp(forward(c.a,-.072),ease(u,.544,.789));
     if(heading.lengthSq()<.01)heading.copy(forward(c.a,-.135));
     camera.position.copy(eye);camera.lookAt(eye.clone().add(heading));fov=69-3*p.seat
   }
   const fade=min(.341,s.dock+.108);
   if(s.age<fade&&s.startFollow===followBack){
     const a=ease(s.age,0,fade);
     if(!followBack)camera.position.lerp(s.cam,1-a);
     camera.lookAt(camera.position.clone().add(s.ray.clone().lerp(camera.getWorldDirection(V()),a)))
   }
   camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();return true
 }
 // The driver service can pose its own actor without starting a takeover
 // or giving its animation a reference to this module's current job.
 const handoff={dimensions,local,world,pose:(c,d,o,p,u)=>actor({c,d,u},o,p,false)};
 return {active,begin,tick,hold,cancel,draw,leaving,cameraAt,handoff,involves:c=>job?.c===c}
})();

