// This scene borrows the existing seat, driver and electric-scooter models.
// The visual scooter has no fleet ID, physics, charge, passenger slot or
// traffic ownership. Only the actual booking can change seats and fares.
const ValetScene=(()=>{
 const ease=(f,a=0,b=1)=>{const v=clamp((f-a)/(b-a));return v*v*(3-2*v)};
 const turn=(a,b,t)=>a+ang(a,b)*t;
 const off=()=>!ready||Online.arena||(!Online.active&&!Online.solo)||Online.active&&!Online.connected;
 const project=(r,u,v,h=0)=>Takeover.handoff.world(r,u,h,v);
 const profile=style=>({style,def:drivingProfiles[style]});
 let outgoing=null,toastOwner=null;

 // A short walk on the driver's side is preferable to crossing a live
 // traffic lane. Check the actual surface, both wheels, overhead clearance,
 // walls and traffic at every sample. The generator shares Roadside's budget.
 function* plan(r,style,departing=false,driver=cabDriver(r.id)){
   const car=profile(style),body=car.def;
   if(!body)return null;
   const door=Takeover.handoff.dimensions(car);
   const bike=buildCar(r.x,r.z,r.a,0x32c9a8,16);
   const side=(body.w+bike.def.w)*.5+1.04;
   const seat={...driver,paidCab:false};
   bike.motorPeople=[seat];bike.light=1;
   const first=door.side,front=door.stand.z-.29;
   let spare=null;
   for(const [sign,z,dir] of [[first,front,-1],[first,front,1],[first,front-.85,-1],
     [first,front+.7,1],[-first,front,-1],[-first,front,1],[-first,front+.69,-1]]){
     const x=side*sign;
     // About five metres to the player's car on entry. Continue well
     // down the road on departure, out of the close shot.
     const run=max(1.6,sqrt(max(0,(departing?144:25)-x*x))-dir*z);
     const a=r.a+((departing?dir:-dir)<0?0:PI);
     const foot=project(r,sign*abs(door.stand.x),door.stand.z);
     if(obAt(foot.x,r.y+.08,foot.z,.247,1.68))continue;
     const path=[],n=ceil(run/.88);
     for(let i=0;i<=n;i++){
       const p=project(r,x,z+dir*run*i/n);
       const q=VehicleAssist.serviceBay(bike,r,p.x,p.z,a,path.at(-1)?.y??r.y);
       yield;
       if(!q)break;
       path.push(q)
     }
     if(path.length<2)continue;
     const span=(path.length-1)*run/n;
     const lane={truck:bike,load:'bike',path,dir,span,x,z,door,seat,sign,departing};
     if(path.length===n+1||sign===first&&span>(departing?5.5:2.45))return lane;
     if(!spare||span>spare.span)spare=lane
   }
   return spare
 }

 function depart(c,{driver}={}){
   reset();
   if(!c||!rideInfo||c!==vehicle||!driver||off()||busy()||c.dead||c.rig)return;
   const at=motorTime();
   // On a paid skip the room returns the seat before the local wheel
   // transform moves to the stop. Bind the scene to the first rendered
   // destination frame, never to the previous road kilometres away.
   outgoing={c,driver,r:{id:rideInfo.id,at,take:at+3620}}
 }
 function reset(){
   if(outgoing)release(outgoing);
   outgoing=null;placeTips(null)
 }
 // Keep the driver's face clear of the fare and arrival notices in the
 // first-person window shot. Never discard or repost a game message.
 function placeTips(s){
   if(s===toastOwner)return;
   toastOwner=s;
   if(typeof document!=='undefined')GameTips.feed().classList.toggle('valetView',!!s)
 }
 function release(s){
   if(s===toastOwner)placeTips(null);
   closeDoor(s)
 }
 function closeDoor(s){
   const c=s?.openCar;
   if(!c)return;
   if(!c.dead&&c.door<=s.angle+.003)c.door=0;
   s.openCar=null
 }
 function driveOff(){
   const s=outgoing;if(!s)return;
   const t=motorTime(),{r,c}=s;
   if(off()||busy()||t>r.take||c.dead||!guard||guard.ended||race||s.c!==vehicle||
      !rideInfo||rideInfo.id!==r.id||rideInfo.seat!==0){reset();return}
   if(s.driver){
     const target=Online.active?fleet.get(r.id)?.data:null;
     if(t-r.at<670&&(target&&blip(c,target)>1.21||abs(c.sp)>1.6))return;
     Object.assign(r,poseOf(c),{at:t,take:t+3620});
     s.plan=plan(r,c.style,true,s.driver);s.driver=null
   }
   if(abs(c.sp)>1.6||blip(c,r)>.92||abs(c.y-r.y)>.51||abs(ang(c.a,r.a))>.27){reset();return}
   if(s.plan){
     const start=performance.now();
     do{
       const q=s.plan.next();
       if(q.done){
         s.plan=null;s.lane=q.value;
         if(!s.lane){reset();return}
         break
       }
     }while(performance.now()-start<1.24)
   }
   if(s.lane)draw(s,t)
 }

 // Arrival is controlled by the server's at/take interval. Reverse the
 // dismount, folding and footsteps for a drop-off at a normal map point.
 function sample(s,t){
   const {lane:b,r}=s,away=b.departing;
   const k=clamp((t-r.at)/max(1,r.take-r.at));
   const u=away?1-k:k;
   const ride=clamp(1-u/.45);
   const travel=ride*ride*(1.41-.41*ride);
   const n=b.path.length-1,h=travel*n,i=min(n-1,floor(h));
   const p=b.path[i],q=b.path[i+1],part=h-i;
   const bike=b.truck;
   bike.x=mix(p.x,q.x,part);bike.z=mix(p.z,q.z,part);bike.y=mix(p.y,q.y,part);
   bike.a=p.a;bike.pitch=mix(p.pitch,q.pitch,part);bike.roll=mix(p.roll,q.roll,part);
   bike.sp=b.span*ride*(2.82-1.23*ride)*1000/max(1,r.take-r.at)/.45;
   bike.tyrePhase=(away?-1:1)*travel*b.span/bike.def.r;
   bike.brake=ride<.21?1:0;
   return u
 }

 // A folded carrier has both wheels alongside the battery. This avoids
 // drawing a tiny complete, upright motorcycle by the driver's ankles.
 const folded=M();
 function carrier(bike,facing,stow){
   const scale=1-.28*stow;
   trs(folded,bike.x,bike.y,bike.z,scale,scale,scale,facing);
   const part=(x,y,z,w,h,d,c,a=0)=>model(folded,x,y,z,w,h,d,c,5,0,a);
   const steel=0x1c303a,mint=0x32c9a8,metal=0xb4cfcb;
   for(const s of [-1,1]){
     model(folded,s*.086,.194,0,.368,.061,.368,0x15202a,5,0,0,HPI,wheel);
     model(folded,s*.122,.194,0,.231,.019,.231,metal,5,0,0,HPI,wheel);
     model(folded,s*.136,.194,0,.12,.025,.12,steel,5,0,0,HPI,wheel);
     part(s*.155,.243,0,.039,.099,.43,mint,.32*s);
     part(s*.057,.39,.05,.031,.165,.303,steel,.44*s)
   }
   part(0,.257,.166,.221,.181,.117,mint,.27);
   part(0,.363,-.039,.188,.058,.472,mint);
   part(0,.434,0,.142,.07,.263,steel);
   part(0,.493,0,.054,.05,.218,metal)
 }
 function renderDriver(s,u){
   const {r,lane:b}=s,{truck,seat,door:d,x,z,sign}=b;
   // Keep the bike's mounted rider until motion stops. From here to the
   // cabin a single articulated body uses the street car's actual doorway.
   const down=ease(u,.45,.633),pack=ease(u,.627,.782),walk=ease(u,.729,.874),enter=ease(u,.852,1);
   const shift=x-sign*.704,stepZ=z+.19;
   const standX=sign*abs(d.stand.x),standZ=d.stand.z;
   const footX=mix(shift,standX,walk),footZ=mix(stepZ,standZ,walk);
   if(u<.633){
     const turnY=truck.a-r.a,dx=(shift-x)*down,dz=mix(.018,stepZ-z,down);
     const step={x:cos(turnY)*dx+sin(turnY)*dz,
       z:cos(turnY)*dz-sin(turnY)*dx,y:.075*sin(PI*down),
       a:turn(PI,sign*HPI+turnY,down),seat:1-down,walk:sin(PI*down)*.32,
       phase:down,duck:.43*sin(PI*down),lean:.2,reach:0,latch:0};
     const saddle={bike:true,side:Math.sign((x-shift)*cos(turnY)),sy:1.05,sx:0,sz:.018};
     Takeover.handoff.pose(truck,saddle,seat,step,u)
   }else if(u<.994){
     const reach=ease(u,.729,.826)*(1-ease(u,.839,.941)),latch=sin(PI*enter);
     const curb=sign*max(0,abs(d.sx)+.075);
     const pose={
       x:mix(footX,curb,enter),y:mix(truck.y-r.y,0,walk)+(d.tall?.245:d.bike?.123:0)*latch,
       z:mix(footZ,d.sz,enter),a:turn(mix(sign*HPI,-sign*HPI,walk),PI,enter),
       seat:.79*enter,walk:sin(PI*walk)*.77,phase:walk,duck:.88*latch,
       lean:.71*sin(PI*pack),reach:s.openCar&&sign===d.side?reach:0,latch:0
     };
     Takeover.handoff.pose(s.openCar||r,d,seat,pose,u)
   }
   // Fold and lift the footboard into a small carried case. The case
   // follows the moving hand rather than sliding over the pavement.
   const stow=ease(u,.827,.938);
   truck.motorPeople[0]=null;
   if(stow>=1)return;
   const loc=project(r,mix(x,footX+sign*.38,pack),mix(z,footZ+.033,pack));
   truck.x=loc.x;truck.z=loc.z;truck.y+=pack*(.428+.041*sin(PI*walk))+.086*stow;
   truck.valetFold=pack;truck.valetScale=1-stow;
   if(pack<.87){carMesh(truck);return}
   const yaw=mix(sign*HPI,-sign*HPI,walk),hand=d.bus?.36:-.36;
   const gripX=footX+hand*cos(yaw)+sin(yaw)*.118;
   const gripZ=footZ-hand*sin(yaw)+cos(yaw)*.118;
   const grip=project(r,mix(gripX,sign*abs(d.sx),stow),mix(gripZ,d.sz,stow),.177+.034*sin(PI*walk)+.29*stow);
   truck.x=grip.x;truck.y=grip.y;truck.z=grip.z;
   carrier(truck,yaw-r.a,stow)
 }
 function draw(s,t){
   if(off()||!s.lane||!s.free&&s.checkAt>t)return;
   if(s.c&&(s.c.dead||blip(s.r,s.c)>1||abs(s.r.y-s.c.y)>.72)){release(s);return}
   const b=s.lane,r=s.r,u=sample(s,t),bike=b.truck;
   if(!s.checkAt||s.checkAt<=t){
     s.checkAt=t+124;
     s.free=!!VehicleAssist.serviceBay(bike,r,bike.x,bike.z,bike.a,bike.y)
   }
   if(!s.free||abs(camera.position.y-bike.y)<bike.def.h+.09&&blip(camera.position,bike)<bike.def.d*.56)return;
   if(u>=.45){renderDriver(s,u);return}
   bike.motorPeople[0]=b.seat;
   bike.valetFold=0;
   bike.valetScale=b.departing?ease(u,0,.076):1;
   if(bike.valetScale>.012)carMesh(bike)
 }

 // Use the normal camera as the starting point. A head turn from inside
 // the cabin and a short arc from outside preserve the player's camera
 // mode, yaw and pitch. A manual look takes priority until this scene ends.
 function handoff(c,s){
   if(!s?.r.valet)s=outgoing;
   if(!s?.lane||off()||c!==vehicle||c.dead||director||viewer||race||busy()||rideInfo?.id!==s.r.id){placeTips(null);return}
   const t=motorTime(),{r,lane:b}=s;
   if(s.free===false||t<r.at||t>r.take||abs(c.sp)>1.6||blip(r,c)>.92||abs(r.y-c.y)>.51||abs(ang(r.a,c.a))>.27){
     release(s);return
   }
   const u=sample(s,t),{truck,sign,door:d}=b;
   if(!d.bike&&sign===d.side&&u>.73){
     s.openCar=c;
     s.angle=(d.bus?1.42:1.22)*ease(u,.73,.827)*(1-ease(u,.934,1));
     c.door=s.angle
   }else closeDoor(s);
   if(s.manual||gate||paused||hudPause||!s.free){placeTips(null);return}
   if(s.mode===undefined)s.mode=modeCam;
   if(modeCam!==s.mode||lookFree>0||aiming){s.manual=true;placeTips(null);return}
   const k=b.departing?1-u:u;
   const weight=ease(k,0,.133)*(1-ease(k,b.departing?.71:.888,b.departing?.942:1));
   placeTips(modeCam&&weight>.002?s:null);
   if(weight<.002)return;
   const focus=project(c,sign*(d.w+.27),d.stand.z,1.12);
   const toward=1-ease(u,.585,.894);
   focus.lerp(V(truck.x,truck.y+1.252,truck.z),toward*(modeCam?1:.493));
   const previous=camera.quaternion.clone();
   if(!modeCam){
     const start=Takeover.handoff.local(c,camera.position);
     const reach=d.bike?4.32:max(5.17,c.def.w+3.72);
     const yaw=turn(atan2(start.x,start.z),sign*1.132,weight);
     const radius=mix(hypot(start.x,start.z),reach,weight);
     const goal=project(c,sin(yaw)*radius,cos(yaw)*radius,mix(start.y,d.tall?3.2:2.42,weight));
     const center=project(c,sign*(d.w+.18),d.stand.z,1.13);
     const ray=goal.clone().sub(center),len=ray.length();
     if(len<.6)return;
     const room=followSpace(center,ray.normalize(),len+.245,c);
     const pos=center.addScaledVector(ray,min(len,room-.245));
     if(room<1.88||obAt(pos.x,pos.y-.14,pos.z,.22,.38,0)||blip(pos,truck)<.98||blip(pos,c)<d.w+.45)return;
     camera.position.copy(pos)
   }
   camera.lookAt(focus);
   camera.quaternion.slerp(previous,1-weight)
 }
 return {plan,draw,driveOff,depart,release,handoff,reset}
})();
