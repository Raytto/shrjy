// Local predictions only. The room can still restore or replay a hit that
// happened before the gathering started, including a delayed reconnect.
const SchoolGuard=(()=>{
 let nextHint=0;
 const replay=()=>typeof RubbleNet!=='undefined'&&RubbleNet.remote;
 const live=()=>!replay()&&SchoolSafety.active();
 function hint(){
   if(replay()||typeof director!=='undefined'&&director||typeof viewer!=='undefined'&&viewer)return;
   const t=performance.now();
   if(t>=nextHint){tip('神秘力量正在保护学生');nextHint=t+3600}
 }
 function banned(c){
   if(!c||!SchoolSafety.active()||!SchoolSafety.inside(c.x,c.z))return false;
   hint();
   return true
 }
 function target(o,p){
   return live()&&!!(p&&SchoolSafety.inside(p.x,p.z)||o&&SchoolSafety.protectedTarget(o))
 }
 // Earth is removed in complete 2 m squares. Keep the shared verge when
 // even one corner of a cell reaches into the grounds.
 function cell(x,z){
   return live()&&SchoolSafety.overlap(x,z,Math.SQRT2)
 }
 // A third-person camera can back through a fence while the shooter faces
 // away. In that case the trace starts at the shooter, never at the camera.
 function muzzle(a,c){
   if(modeCam&&live()&&SchoolSafety.segment(c.x,c.z,a.x,a.z))a.set(c.x,c.y+1.42,c.z)
 }
 // The room measures from the player's chest. The visible muzzle may
 // project past the wall or sweep across a different corner of the site.
 function intercept(a,b,o=null,actor=null,notify=true){
   if(!a||!b||!live())return null;
   let t=actor?SchoolSafety.segment(actor.x,actor.z,b.x,b.z,true):null;
   if(t!=null)a=V(actor.x,actor.y+1.42,actor.z);
   else t=SchoolSafety.segment(a.x,a.z,b.x,b.z,true);
   if(t==null){
     // Rear-gate railings and the attached storefronts can extend beyond
     // the polygon. Protect the actual contact there too.
     if(!o||!SchoolSafety.protectedTarget(o))return null;
     t=1
   }
   if(notify)hint();
   return {from:a,p:V(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t)}
 }
 // A missile fired before class can still reach the campus afterwards.
 // Only newly simulated motion matters, including a whole gate in one tick.
 function crossing(a,b,from=0,to=1,previous=null,hit=null,local=false,color){
   if(!live())return false;
   const dx=b.x-a.x,dz=b.z-a.z;
   const x=previous?.x??a.x+dx*from,z=previous?.z??a.z+dz*from,X=a.x+dx*to,Z=a.z+dz*to;
   let t=SchoolSafety.segment(x,z,X,Z,true);
   if(t==null){
     if(to<1||!hit||!SchoolSafety.protectedTarget(hit))return false;
     t=1
   }
   if(local){
     hint();
     if(t>0&&color!=null){
       const y=previous?.y??a.y+(b.y-a.y)*from,Y=a.y+(b.y-a.y)*to;
       trace(V(x,y,z),V(x+(X-x)*t,y+(Y-y)*t,z+(Z-z)*t),color,.13,.045)
     }
   }
   return true
 }
 return {banned,target,cell,muzzle,intercept,crossing,hint}
})();
