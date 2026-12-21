// Ground-floor amenities of D4. Coordinates and player stops are local to
// the building. All signs, book spines and game screens are drawn in the atlas.
const D4Club=(()=>{
 /* @include city/d4/club/textures.js */
 function install(b,local,seat,plant,frame,cup,succulent){
   const coal=0x23242a,brass=0xc99d56,cocoa=0x513025,walnut=0x855135,oak=0xbc8054,
     maple=0xf1cb94,ivory=0xf3ece1,mint=0x079b8e,amber=0xffbf53,warm=0xffe1a6,
     sage=0x487d54,steel=0x97a2a7,red=0xc62239,Y=.038;
   /* @include city/d4/club/fixtures.js */
   /* @include city/d4/club/furniture.js */
   /* @include city/d4/club/library.js */
   /* @include city/d4/club/kitchen-and-cafe.js */
   /* @include city/d4/club/auditorium.js */
   /* @include city/d4/club/restaurant-and-arcade.js */
   /* @include city/d4/club/gym.js */
   /* @include city/d4/club/recovery.js */
   library();kitchen();cafe();auditorium();restaurant();arcade();gym();recovery();
   // A continuous light line marks the clear east-west circulation routes.
   for(let s of [-1,1]){
     for(let x of [-26.198,-19.681,-13.173,-6.668,-.14,6.377,12.91,19.412,25.912]){
       if(s>0||x< -14||x> -2)strip(x,s*26.956,5.912,0xffedd5)
     }
     for(let z of [19.871,23.651,30.972,33.055])strip(0,z*s,3.691)
   }
 }
 return {install,skin}
})();
