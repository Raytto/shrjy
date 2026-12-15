// ─── director.js ───
let route=[],race=null,bestTime=0;
const demoLength=42.21;
function demoStart(cinema=false,join=false){
 if(join){
   gate='';paused=false;document.body.classList.remove('inHome');$('sheet').hidden=true;$('sheet').innerHTML='';
   monsters.length=0;sim=0;setHour(14.2);cancelInput();camera.fov=62;prev=performance.now()
 }else restart(true);
 leaveLook(false);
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
 director=null;restorePerspective(null);cancelInput();$('demoBar').hidden=true;mutedUI=false;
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
function followSpace(start,axis,reach){
 let gap=scanRay(start,axis,reach,false).d;
 if(director)return gap;
 for(const c of cars){
   if(c===vehicle||c.dead||!c.def)continue;
   const r=gap+max(c.def.d,c.def.w)+1;
   if(abs(start.x-c.x)>r||abs(start.z-c.z)>r||abs(start.y-c.y)>r+c.def.h)continue;
   const wall=StreetDamage.carRay(c,start,axis,gap,.13);
   if(wall)gap=wall.d;
 }
 return gap
}
function viewCamera(t){
 if(gate==='angling')return Angling.eye();
 if(viewer)return lookAtPlace();if(gate==="home")return heroView(t);
 if(vehicle?.rig)return rigCamera(t);
 viewChanged=false;
 let fov=aiming?42:64;
 const o=player;
 const bob=sin(player.step*2)*min(.044,o.speed*.0058);
 if(director&&!vehicle){
   camera.position.copy(director.cam);camera.lookAt(director.tar);fov=director.fov;
 }else if(vehicle){
   const c=vehicle;
   lookFree-=t;
   if(lookFree<=0&&(!mouseMode||director||abs(c.sp)>2.1)&&(!guard||!aiming)){
    driveCam+=ang(driveCam,c.a)*min(1,t*(abs(c.sp)>2.1?6:3));
    o.p=damp(o.p,clamp(-.218+(c.roadAngle||0)*.73,-.421,-.095),3.35,t)
   }
   const f=forward(driveCam,clamp(o.p,-1.25,.64));
   // Clear the vehicle roof without moving the reticle off center.
   const target=V(c.x,c.y+(c.heave||0)*clamp(1+(c.wobble||0)*8)+(director?1.57:c.style>=15?1.902:max(2.42,c.def.h+.57)),c.z);
   if(!director&&f.y<-.3)target.addScaledVector(forward(driveCam),(-f.y-.3)*3.8);
   let d=modeCam?0:(director?6.96:c.style>=15?4.23+.18*(c.style-15):7.36+max(0,c.def.d-4.25)*.67+max(0,c.def.h-1.94)*2.67)+.038*abs(c.sp);
   c.nearLens=false;
   if(d>0){
     const room=followSpace(target,f.clone().negate(),d+.27);
     d=min(d,max(.16,room-.27));c.nearLens=d<(c.style>=15?1.66:c.def.d*.43);camera.position.copy(target).addScaledVector(f,-d);
     camera.position.y=max(camera.position.y,terrainDeck(camera.position.x,camera.position.z,camera.position.y+.6)+.59);
     camera.lookAt(target.addScaledVector(f,2.47));
   }else if(typeof CabView==='undefined'||!CabView.roadEye?.(c,t,o)){
     const seat=c.def.d*.487;camera.position.set(c.x+sin(c.a)*seat,c.y+(c.style>=15?1.67:max(1.43,c.def.h*.95))+sin(c.pitch)*seat,c.z-cos(c.a)*seat);
     camera.rotation.set(clamp(o.p+.128+c.pitch*.48,-1.03,.83),-driveCam,-c.roll*.38,'YXZ');
   }
   fov=66+clamp(abs(c.sp)*.24,0,9)+rush*5.8;
 }else{
   const h=(o.stool?1.336:1.727)+(o.ground?bob:0)+.011*sin(sim*1.52);
   const target=V(o.x,o.y+h,o.z);
   camera.position.copy(target);camera.rotation.set(o.p+kick*.014,-o.a,0,'YXZ');
   if(modeCam){
     const backward=forward(o.a,o.p).negate();
     // Aim over the shoulder and shorten the camera boom near walls.
     const shoulder=V(1.16*cos(o.a),.74,1.16*sin(o.a));
     const boom=backward.clone().multiplyScalar(4.27).add(shoulder);
     // Start below head height. When flying against a low ceiling the eye
     // can be less than the ray epsilon away from the slab above.
     const offset=.32;
     camera.position.y-=offset;boom.y+=offset;
     const length=boom.length();boom.normalize();
     const gap=followSpace(camera.position,boom,length+.24);
     let distance=clamp(gap-.24,0,length);
     const pos=camera.position;
     pos.addScaledVector(boom,distance);
     // A central ray can graze a beam while the near plane clips through
     // it. Sweep the last part of the boom back into the free space.
     for(let k=0;k<8&&distance>0&&obAt(pos.x,pos.y-.13,pos.z,.156,.31,0);k++){
       const back=min(distance,.146);pos.addScaledVector(boom,-back);distance-=back
     }
     camera.position.y=max(groundAt(camera.position.x,camera.position.z,camera.position.y+.04)+.36,camera.position.y);
     camera.lookAt(target.addScaledVector(backward,-4.18).addScaledVector(shoulder,.57*distance/length))
   }
   fov+=clamp(o.speed-6,0,5);
 }
 if(shaking>.001){
   camera.position.x+=shaking*sin(sim*94.57);camera.position.y+=shaking*.72*sin(sim*83.6);camera.rotateZ(shaking*.027*sin(sim*62));
 }
 camera.fov=damp(camera.fov,fov,9,max(.001,t));camera.updateProjectionMatrix();camera.updateMatrixWorld();
}
let prev=performance.now(),capturing=false;
// South harbor and east/west quarters. The flood solver now spans the entire street grid.
const bayFlow={h:.085,vx:.14,vz:0},bay=waterGrid(196,104);
