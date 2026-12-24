// Transparent ink is offset from the model's green face, not from its
// support wall. Classroom walls still occlude the writing in other bays.
const walls=(()=>{
 let layer,geometry,owner,user,refresh=0,lastRoom;
 const slots=new Map(),maximum=4;
 function create(room){
   if(!layer){
     layer=new T.Scene();scene.add(layer);fxLayers.push(layer);
     geometry=new T.PlaneGeometry(1,1)
   }
   const surface=document.createElement('canvas');
   surface.width=ink.width;surface.height=ink.height;
   const map=new T.CanvasTexture(surface);
   map.colorSpace=T.NoColorSpace;map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
   const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({
     map,transparent:true,toneMapped:false,depthWrite:false,alphaTest:.018
   }));
   const b=room.board;
   mesh.name='Chalk '+room.id;
   mesh.scale.set(b.w,b.h,1);
   mesh.rotation.y=Math.atan2(b.nx,b.nz);
   mesh.position.set(b.x+b.nx*.012,b.y,b.z+b.nz*.012);
   mesh.updateMatrix();mesh.matrixAutoUpdate=false;
   layer.add(mesh);
   const slot={g:surface.getContext('2d'),mesh,map,version:-1};
   slots.set(room,slot);return slot
 }
 function remove(room,slot){
   layer.remove(slot.mesh);slot.mesh.material.dispose();slot.map.dispose();
   slots.delete(room)
 }
 function reset(){
   for(const [room,slot] of slots)remove(room,slot);
   refresh=0;owner=user=lastRoom=null
 }
 function update(here,now){
   const account=Online.active?Online.me?.id:null;
   if(owner!==guard||user!==account){
     reset();owner=guard;user=account
   }
   for(const [r,v] of slots){
     if(!SchoolRooms.live(r,r.board)){remove(r,v);continue}
     if(Online.chalk.revision(r.id)!==v.version)refresh=0
   }
   if(now<refresh&&lastRoom===here)return;
   lastRoom=here;refresh=now+180;
   const candidates=[];
   for(const room of Online.active?(here?[here]:[]):here?.lecture?SchoolRooms.lectures:SchoolRooms.rooms){
     const b=room.board,x=player.x-b.x,z=player.z-b.z,d2=x*x+z*z;
     if(room!==here&&(d2>28*28||Math.abs(player.y-room.y)>3.4||x*b.nx+z*b.nz<=0))continue;
     if(!SchoolRooms.live(room,b))continue;
     const rows=Online.chalk.read(room.id);
     if(rows?.length)candidates.push({room,rows,d:room===here?-1:d2})
   }
   candidates.sort((a,b)=>a.d-b.d);candidates.length=Math.min(candidates.length,maximum);
   for(const [r,v] of slots)if(!candidates.some(c=>c.room===r))remove(r,v);
   for(const {room,rows} of candidates){
     const slot=slots.get(room)||create(room),version=Online.chalk.revision(room.id);
     if(version===slot.version)continue;
     ink.paint(slot.g,rows);
     slot.map.needsUpdate=true;slot.version=version
   }
 }
 function dirty(){refresh=0}
 return {update,reset,dirty}
})();
