// ─── director.js ───
let route=[],race=null,bestTime=0;
const demoLength=42.21;
function demoStart(cinema=false,join=false){
 if(join){
   gate='';paused=false;document.body.classList.remove('inHome');$('sheet').hidden=true;$('sheet').innerHTML='';
   monsters.length=0;sim=0;setHour(14.2);cancelInput();camera.fov=62;prev=performance.now()
 }else restart(true);
 leaveLook(false);mutedUI=true;
 director={t:0,last:-1,label:'01   /   软件园 D 区',join,cinema:cinema===true,cam:V(5,2,11),tar:V(-9,7,-9),fov:62};
 syncUI()
}
function endDemo(){
 if(!director)return;
 const pos=camera.position.clone(),dir=camera.getWorldDirection(V());
 if(!vehicle){
   Object.assign(player,{x:pos.x,z:pos.z,y:max(0,pos.y-1.7),a:atan2(dir.x,-dir.z),p:Math.asin(dir.y),vy:0,fly:pos.y>3.6});
 }
 const join=director.join;
 director=null;restorePerspective(vehicle);cancelInput();$('demoBar').hidden=true;mutedUI=false;
 if(join){
    if(!vehicle&&obAt(player.x,player.y,player.z,.32,1.72)){const a=districts[getNearest(player.x,player.z)];Object.assign(player,{x:a.a,z:a.b,y:terrainDeck(a.a,a.b)+.01,fly:false})}
    beginGame(false,0,false,true);toast(touchUI?'已接手 · 地图可回 D4':'已接手 · B 回 D4，M 打开地图',3);return
 }
 checkGoals();toast(touchUI?'已接手 · 可继续探索':'已接手 · R 重建街区');syncUI();
}
function direct(t){
 const a=director;if(!a)return;
 a.t+=t;const u=a.t;
 const cue=(sec,fn)=>{if(a.last<sec&&u>=sec)fn()};
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 function shot(b,e,x,y,z,X,Y,Z,tx,ty,tz,TX,TY,TZ,fov=62){
   let k=smooth((u-b)/(e-b));
   a.cam.set(mix(x,X,k),mix(y,Y,k),mix(z,Z,k));a.tar.set(mix(tx,TX,k),mix(ty,TY,k),mix(tz,TZ,k));a.fov=fov;
 }
 cityReplay(a,u,cue,shot);
 a.last=u;if(u>=demoLength&&!a.cinema)endDemo();
}
// A passerby should not move the third-person camera. A parked car or a
// building should block it before either crosses the near clipping plane.
// Only hide foliage intersecting the local camera boom. Never change the
// collision grid, ray targets, destruction state or another player's view.
const clearCanopy=(()=>{
 let masked=new Map();
 const zero=M().makeScale(0,0,0);
 return ()=>{
   const active=Online.arena&&player&&!vehicle&&(modeCam||ArenaFlight.airborne);
   if(!active&&!masked.size)return;
   const next=new Map(),a=camera.position;
   if(active&&abs(a.y-player.y)<15&&hypot(a.x-player.x,a.z-player.z)<18){
     const dx=player.x-a.x,dz=player.z-a.z,dy=player.y+1.4-a.y;
     const length=max(.01,dx*dx+dy*dy+dz*dz);
     region(a.x,a.z,Math.sqrt(length)+4,o=>{
       if(o.type!=='tree')return;
       for(const r of o.draw){
         if(r.t!==52)continue;
         const m=r.m.elements,x=m[12]-a.x,y=m[13]-a.y,z=m[14]-a.z;
         const k=clamp((dx*x+dy*y+dz*z)/length);
         const radius=.5*hypot(...m.slice(0,12))+.42;
         if(hypot(x-dx*k,y-dy*k,z-dz*k)>radius)continue;
         next.set(r,o);
         if(!masked.has(r)){r.B.mesh.setMatrixAt(r.k,zero);r.B.dirty=true}
       }
     })
   }
   for(const [r,o] of masked)if(!next.has(r)&&!o.dead&&!o.falling&&o.draw.includes(r)){
     r.B.mesh.setMatrixAt(r.k,r.m);r.B.dirty=true
   }
   masked=next
 }
})();
function followSpace(start,axis,reach,exclude=vehicle){
 let gap=CDTerrain.boom(start,axis,scanRay(start,axis,reach,false,true,null,Online.arena&&!vehicle).d);
 if(director)return gap;
 for(const c of cars){
   if(c===exclude||c.dead||!c.def)continue;
   const r=gap+max(c.def.d,c.def.w)+1;
   if(abs(start.x-c.x)>r||abs(start.z-c.z)>r||abs(start.y-c.y)>r+c.def.h)continue;
   const wall=StreetDamage.carRay(c,start,axis,gap,.13);
   if(wall)gap=wall.d;
 }
 return gap
}
/* @include input/walking-camera.js */
// Only chase a covered road vehicle. Compress immediately when a wall
// intervenes, extend the boom gradually once the obstruction clears.
const chaseRig={
 car:null, motion:0, clear:Infinity,
 step(c,dt){
   const v=abs(c.sp),target=.66*clamp((v-.36)/5)+.34*clamp((v-5)/18);
   if(c!==this.car){this.car=c;this.motion=target;this.clear=Infinity}
   this.motion=damp(this.motion,target,target>this.motion?4.3:2.42,dt);
   return this.motion
 },
 limit(d,dt){
   this.clear=this.clear>=d?d:damp(this.clear,d,6,dt);
   return this.clear
 }
};
// The camera, held model and world pose share one damped shoulder movement.
let aimBlend=0;
let skateboardView=0;
function viewCamera(t){
 syncSight();
 aimBlend=gate||player?.skate||director||viewer||raceDriving()?0:damp(aimBlend,aiming?1:0,aiming?15:19,t);
 if(aimBlend<.0001)aimBlend=0;
 const onFoot=!gate&&!viewer&&!vehicle&&!director&&!player.fly&&!player.swim&&!player.stool;
 if(!onFoot)walkingView.reset();
 // Frame both feet above the controls. Preserve the existing wall sweep and
 // the heading the player chose when looking back over their shoulder.
 const ridingBoard=!!(modeCam&&player?.skate&&!vehicle&&!director&&!viewer);
 skateboardView=!modeCam||vehicle||director||viewer||gate==='home'?0:damp(skateboardView,ridingBoard?1:0,11,t);
 if(skateboardView<.001)skateboardView=0;
 if(!vehicle||vehicle.rig||director||viewer||modeCam)chaseRig.car=null;
 if(gate==='bottle'&&BottleFlip.eye(t))return;
 if(gate==='cake'&&CakeCart.eye(t))return;
 if(gate==='pebble'&&PebbleGame.eye())return;
 if(gate==='angling')return Angling.eye();
 if(gate==='mahjong'&&Mahjong.state())return Mahjong.eye();
 if(viewer)return lookAtPlace();if(gate==="home")return heroView(t);
 if(vehicle?.bumperRide)return BumperPark.eye(t);
 if(vehicle?.rig)return rigCamera(t);
 viewChanged=false;
 if(Takeover.cameraAt())return;
 if(typeof RiverSport!=='undefined'&&RiverSport.cameraAt())return;
 if(gate==='deskPC'&&Workday.eye())return;
 if(!director&&!vehicle&&Leisure.current())return Leisure.eye(player.stool);
 let fov=aiming?42:64;
 const o=player;
 if(director&&!vehicle){
   camera.position.copy(director.cam);camera.lookAt(director.tar);fov=director.fov;
 }else if(vehicle){
   const c=vehicle;
   const chase=!modeCam&&!director&&!c.def.open&&!c.def.bike&&!c.def.trike&&!c.def.motorbike;
   const underway=chase?chaseRig.step(c,t):0;
   lookFree-=t;
   if(lookFree<=0&&(!mouseMode||director||abs(c.sp)>2.1)&&!aiming){
    driveCam+=ang(driveCam,c.a)*min(1,t*(abs(c.sp)>2.1?6:3));
    if(!chase)o.p=damp(o.p,clamp(-.218+(c.roadAngle||0)*.73,-.421,-.095),3.35,t)
   }
   if(chase&&lookFree<=0&&!aiming)o.p=damp(o.p,clamp(-.259+.147*underway+(c.roadAngle||0)*.73,-.435,-.061),4.8,t);
   const f=forward(driveCam,clamp(o.p,-1.25,.64));
   // Clear the vehicle roof without moving the reticle off center.
   const target=V(c.x,c.y+(c.heave||0)*clamp(1+(c.wobble||0)*8)+(director?1.57:c.def.open?(c.def.kart?1.32:1.86):c.def.bike?1.902:max(2.42,c.def.h+.57)),c.z);
   if(chase)target.y+=max(1.91,c.def.h+.31)-.16*underway-max(2.42,c.def.h+.57);
   if(!director&&f.y<-.3)target.addScaledVector(forward(driveCam),(-f.y-.3)*3.8);
   let d=modeCam?0:(director?6.96:c.def.open?(c.def.kart?4.39:7.18):c.def.bike?4.23+.18*(c.style-15):7.36+max(0,c.def.d-4.25)*.67+max(0,c.def.h-1.94)*2.67)+.038*abs(c.sp);
   c.nearLens=false;
   if(chase)d=5.91+.39*underway+max(0,c.def.d-4.25)*.75+max(0,c.def.h-1.94)*2.67;
   if(d>0){
     d*=1-.18*aimBlend;
     const room=followSpace(target,f.clone().negate(),d+.27);
     d=min(d,max(.16,room-.27));
     if(chase)d=chaseRig.limit(d,t);
     c.nearLens=d<(c.def.bike?1.66:c.def.d*.43);camera.position.copy(target).addScaledVector(f,-d);
     const pos=camera.position;
     const floor=CDTerrain.tubeView()?(CDRoads.support(pos.x,pos.z,c.y,1.5)??c.y):terrainDeck(pos.x,pos.z,pos.y+.6);
     pos.y=max(pos.y,floor+.59);
     camera.lookAt(target.addScaledVector(f,2.47));
   }else if(typeof CabView==='undefined'||!CabView.roadEye?.(c,t,o)){
     const seat=c.def.d*.487;camera.position.set(c.x+sin(c.a)*seat,c.y+(c.def.bike?1.67:max(1.43,c.def.h*.95))+sin(c.pitch)*seat,c.z-cos(c.a)*seat);
     camera.rotation.set(clamp(o.p+.128+c.pitch*.48,-1.03,.83),-driveCam,-c.roll*.38,'YXZ');
   }
   if(!director&&typeof MotorNet!=='undefined')MotorNet.roadside.handoff(c);
   fov=aiming?49:66+clamp(abs(c.sp)*.24,0,9)+rush*5.8;
 }else{
   // Put the lens at the swimmer's eyes rather than at standing height.
   // Ease into the pose, but never damp look input or the aiming direction.
   const swim=o.swim&&!o.fly&&!o.stool,phase=o.swimPhase||0,effort=o.swimDrive||0;
   const bob=swim?(1-(o.swimDip||0))*(.011+.019*effort)*cos(phase*2-.8):0;
   const eye=swim?o.y+mix(1.727,1.015+bob,o.swimPose??1):onFoot?walkingView.follow(o,t)-.712*(o.swimExit||0):o.y+(o.stool?1.336:1.727)+.011*sin(sim*1.52);
   const seat=o.playSlide?.seat||0;
   const target=V(o.x,eye-.558*seat-.39*skateboardView,o.z);
   const roll=swim&&!aiming?.012*effort*sin(phase-1.1):0;
   const station=typeof Subway!=='undefined'&&Subway.active(),pitch=o.p+(station?Subway.area().slope:0);
   camera.position.copy(target);camera.rotation.set(pitch+kick*.014,-o.a,roll,'YXZ');
   if(modeCam){
     const backward=forward(o.a,pitch).negate();
     // Aim over the shoulder and shorten the camera boom near walls.
     // Track the chute centre while sitting so a post at the top does
     // not sweep across the player or force the lens behind the roof.
     const span=swim?.69:Online.arena?1.16*clamp((camera.aspect-.36)*1.27,.09,1):1.16-.83*seat;
     const shoulder=V((span-.50*skateboardView)*cos(o.a),swim?.61:.74-.33*skateboardView,(span-.50*skateboardView)*sin(o.a));
     // Dolly along the existing sightline, then tuck in above the right
     // shoulder. Move the look point with the camera so the aim direction
     // stays stable. The shortened boom still stops at walls.
     const push=1.58*aimBlend;
     const tuck=V(-.27*cos(o.a),-.294,-.27*sin(o.a)).multiplyScalar(aimBlend);
     const boom=backward.clone().multiplyScalar((swim?3.65:4.27-.78*seat+.58*skateboardView)-push).addScaledVector(shoulder,1-.43*push/8.45).add(tuck);
     if(swim){
       // Stay on the same side of the waterline as the swimmer. A high
       // chase lens otherwise stares down at an opaque roof during a dive.
       const level=currentAt(o.x,o.z).h,clearance=eye-level;
       const depth=clamp((.12-clearance)/.42);
       const margin=clamp(-clearance*.57,.085,.46);
       const top=max(.11-clearance,boom.y),under=min(-margin-clearance,boom.y);
       boom.y=mix(top,under,depth*depth*(3-2*depth))
     }
     // Start below head height. When flying against a low ceiling the eye
     // can be less than the ray epsilon away from the slab above.
     const offset=swim?.06:.32;
     camera.position.y-=offset;boom.y+=offset;
     if(onFoot&&typeof Subway!=='undefined')Subway.fitBoom?.(camera.position,boom);
     const length=boom.length();boom.normalize();
     const gap=station?Subway.cameraSpace(camera.position,boom,length+.24,t):followSpace(camera.position,boom,length+.24);
     let distance=clamp(gap-.24,0,length);
     const pos=camera.position;
     pos.addScaledVector(boom,distance);
     // A central ray can graze a beam while the near plane clips through
     // it. Sweep the last part of the boom back into the free space.
     for(let k=0;!station&&k<8&&distance>0&&obAt(pos.x,pos.y-.13,pos.z,.156,.31,0);k++){
       const back=min(distance,.146);pos.addScaledVector(boom,-back);distance-=back
     }
     if(!station)camera.position.y=max(groundAt(camera.position.x,camera.position.z,camera.position.y+.04)+.36,camera.position.y);
     camera.lookAt(target.addScaledVector(backward,-4.18).addScaledVector(shoulder,.57*distance/length).addScaledVector(tuck,distance/length))
   }
   fov+=swim?(aiming?0:2.7+effort*2.3):onFoot?(aiming?0:walkingView.widen()):clamp(o.speed-6,0,5);
 }
 if(shaking>.001){
   camera.position.x+=shaking*sin(sim*94.57);camera.position.y+=shaking*.72*sin(sim*83.6);camera.rotateZ(shaking*.027*sin(sim*62));
 }
 if(onFoot)fov=CityLife.sugar.camera(fov);
 camera.fov=damp(camera.fov,fov,9,max(.001,t));camera.updateProjectionMatrix();camera.updateMatrixWorld();
}
let prev=performance.now(),capturing=false;
// South harbor and east/west quarters. The flood solver now spans the entire street grid.
const bayFlow={h:seaDatum,vx:.14,vz:0},bay=waterGrid(196,104);
