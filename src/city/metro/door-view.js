// A single aperture cuts only the active mouth's old opaque tread
// placeholders. Everything else, including the original fascia, jambs,
// canopy, city lights and the world-space walker, shares one depth buffer.
const directory=MetroMap.stops.map(s=>s.name),viewDir=new T.Vector3();
function show(active,entry,preload=false){
 const {i,j}=entry;
 const s=active||{names:directory,i,j,x:0,y:10.5,z:-70,gates:null};
 const f=active?s.world:Subway.frameAt(i,j);
 if(phase<1){more();if(preload)return}
 paint(s);primed=true;
 if(preload)return;
 if(active&&phase<5&&(s.z> -67||s.ride)){
   // The passenger has started down the first flight. Prepare one heavy
   // family per frame. A restored rider may already need all of them.
   more();
   if(s.ride||s.z> -44)while(phase<5)more()
 }
 S.position.set(f.x,f.y,f.z);S.rotation.y=PI-f.a;S.visible=true;
 if(!s.ride&&s.z< -45){
   uniforms.metroMouth.value.set(f.x-68.65*f.u,f.z+68.65*f.c,f.u,-f.c)
 }
 hall.sync(s);
 S.updateWorldMatrix(true,false);
 const inv=floorUniforms.fromWorld.value.copy(S.matrixWorld).invert();
 floorUniforms.anchor.value.copy(S.position);
 const lens=floorUniforms.localEye.value.copy(camera.position).applyMatrix4(inv);
 // When every view ray points up the concourse, the entire platform
 // lies behind the camera. The floor mirror has the same horizontal rays.
 camera.getWorldDirection(viewDir);
 const proj=camera.projectionMatrix.elements,r2=1/proj[0]**2+1/proj[5]**2;
 const outward=lens.z< -34&&viewDir.x*f.u-viewDir.z*f.c< -Math.sqrt(r2/(1+r2));
 const lower=!!active&&(s.ride||s.z> -50&&!outward);
 if(trimRoot)trimRoot.visible=!!lower;
 if(island){
   island.station.root.visible=!!lower;
   if(lower)screens(s);
   for(const side of island.gateSides){
     const tr=s.trains?.find(r=>r.dir===side.dir);
     for(const d of side.slide){
       d.root.visible=!!lower;
       d.root.position.z=d.e*1.19*(lower&&tr&&abs(tr.z)<.52?tr.open:0)
     }
   }
 }
 for(const unit of units){
   const tr=s.trains?.find(a=>a.dir===unit.dir),visible=!!lower&&!!tr&&abs(tr.z)<186;
   unit.root.visible=visible;
   if(!visible)continue;
   const op=clamp(+tr.open||0);
   unit.root.position.z=tr.z;
   for(const d of unit.move)d.root.position.z=d.e*.917*op;
   const green=op>.97||op>.02&&sin(20*s.t)>0;
   unit.lamps[0].visible=!green;unit.lamps[1].visible=green
 }
 S.updateMatrixWorld(true);
 if(passengers){
   passengers.orb(s.ball);passengers.crowd(s.actors,s.t||0,s.ball,s,lower)
 }
 if(s.friend){
   const n=s.friend;n.head.set(n.x,1.801,n.z).applyMatrix4(S.matrixWorld).project(camera);
   n.feet.set(n.x,0,n.z).applyMatrix4(S.matrixWorld).project(camera)
 }
 const w=canvas.width,h=canvas.height;
 floorUniforms.dimensions.value.set(w,h,0);
 floorUniforms.bounce.value=null;floorUniforms.pass.value=0;
 floorUniforms.deck.value=-100;
 if(active&&quality>0&&budget.tier>=2&&!s.ride&&s.z> -55.3&&s.z<31){
   // A small reflection of the same group, independent of the street's
   // water reflection. The world camera and its transform never change.
   const target=renderer.getRenderTarget(),deck=s.z< -32.94&&s.y>6.5?4.95:0;
   const res=min(.43,(isTouch?316:508)/max(w,h));
   floorRT.setSize(max(4,round(w*res)),max(4,round(h*res)));
   floorCam.copy(camera,false);floorCam.position.y=2*(deck+f.y)-camera.position.y;
   camera.getWorldDirection(viewDir);viewDir.y=-viewDir.y;
   floorCam.lookAt(viewDir.add(floorCam.position));floorCam.updateMatrixWorld(true);
   floorUniforms.deck.value=deck;floorUniforms.pass.value=1;
   try{
     renderer.setRenderTarget(floorRT);renderer.clear();renderer.render(S,floorCam)
   }finally{
     renderer.setRenderTarget(target);
     floorUniforms.bounce.value=floorRT.texture;floorUniforms.pass.value=0
   }
 }
 return S
}
