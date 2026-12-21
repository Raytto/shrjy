 // Boat motion supplies the waterline. Preserve it while recording the wake.
 function hull(c,x,y,z,t){
   if(abs(c.sp)>1.07)remember(c,c.sp<0);
   return y
 }
