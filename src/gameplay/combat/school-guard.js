// Local predictions only. The room can still restore or replay a hit that
// happened before the gathering started, including a delayed reconnect.
const SchoolGuard=(()=>{
 let nextHint=0;
 const live=()=>!(typeof RubbleNet!=='undefined'&&RubbleNet.remote)&&SchoolSafety.active();
 function banned(c){
   if(!c||!SchoolSafety.active()||!SchoolSafety.inside(c.x,c.z))return false;
   const t=performance.now();
   if(t>=nextHint){tip('这里不能使用武器');nextHint=t+840}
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
 // The camera can be well behind the shooter. Check the current span of
 // the projectile, including a long tick crossing both sides of the gate.
 function crossing(a,b,from=0,to=1,previous=null){
   if(!live())return false;
   const dx=b.x-a.x,dz=b.z-a.z;
   return SchoolSafety.segment(previous?.x??a.x+dx*from,previous?.z??a.z+dz*from,a.x+dx*to,a.z+dz*to)
 }
 return {banned,target,cell,crossing}
})();
