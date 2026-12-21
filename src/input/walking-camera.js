// The walk cycle and audio still use every foot strike. The lens follows
// the floor, never the shoe phase. Only vertical step changes are filtered,
// in seconds, so looking around or stopping cannot add lateral input lag.
const walkingView=(()=>{
 let active=false,x=0,z=0,feet=0,pace=0;
 function reset(){active=false}
 function follow(o,t){
   const level=o.y;
   const rebase=!active||hypot(o.x-x,o.z-z)>1.65||abs(level-feet)>.66;
   const settle=o.ground||o.vy<=0&&o.vy> -2.4;
   if(rebase||!settle)feet=level;
   else{
     // Never lift the eye appreciably above a descending step under a
     // ceiling. Rejoin the ground immediately on a jump or large drop.
     feet=clamp(damp(feet,level,15,t),level-.16,level+.05)
   }
   pace=rebase?o.speed:damp(pace,o.speed,7,t);
   x=o.x;z=o.z;active=true;
   const resting=1.-.76*clamp(pace/5);
   return feet+1.727+.011*resting*sin(sim*1.52)
 }
 function widen(){return 1.3*clamp((pace-footPace(false))/(footPace(true)-footPace(false)))}
 return {reset,follow,widen}
})();
