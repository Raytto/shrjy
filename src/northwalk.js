// NORTH WALK START
// Hand-painted signs for 8x10 extraMap. Coordinates are authored at the final panel aspect.
/* @include city/north-walk/signs.js */
function northWalk(){
 const ivory=0xf6f4e9,alum=0xc7d0d3,brass=0xb68748,ice=0x92edff,warm=0xffdc8b,slate=0x213e55;
 // Each panel is anchored to its own obstruction or to an original host, never to the sky.
 const pair=(b,o,x,y,z,w,h,d,c,t,a=0,off=0)=>band(b,o,x+sin(a)*off,y,z+cos(a)*off,w,h,d,c,t,a);
 const front=(b,o,x,y,z,w,h,t,a=0,f=.08)=>pair(b,o,x,y,z,w,h,.044,0xffffff,t,a,f);
 function pot(b,x,z,r,tall=0){
  let o=blockAt(b,0,'bench',x,.27,z,r*2,.54,r*2,0xc7b39d,48,0,1,1,1,pillars);
  const ring=(y,d,h,c,t=5,B=pillars)=>band(b,o,x,y,z,d,h,d,c,t,0,0,0,1,1,B);
  ring(.433,r*2.08,.044,warm,7);ring(.56,r*2.12,.092,ivory);ring(.66,r*1.97,.19,0x497242,52);
  if(tall){
   ring(.78+tall*.28,.112,tall*.72,0x694832,51);
   ring(.76+tall*.76,r*1.79,tall*.71,0x447e48,52,greens);
   ring(.76+tall*1.05,r*1.18,tall*.52,0x83aa43,52,greens)
  }else ring(.817,r*1.8,.45,0x76a63a,52,greens)
 }
 /* @include city/north-walk/east-hall.js */
 const globe=houses.find(b=>b.kind==='global');if(globe)eastHall(globe);
 /* @include city/north-walk/metro-and-retail.js */
 /* @include city/north-walk/performance-hall.js */
 /* @include city/north-walk/riverside.js */
 /* @include city/north-walk/lake.js */
 incubationLake();
}
// NORTH WALK END
