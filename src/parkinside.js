// PARK INSIDE START
// The caller clears parkLifts once, before scene construction. Runtime buildings can be registered later.
/* @include city/park-interior/lifts.js */
/* @include city/park-interior/finishes.js */

/* @include city/park-interior/windows.js */
function parkInside(){
 const dusk=0x1b3c4f,steel=0x415369,glass=0x6d9bb1,cream=0xe4ded0,teal=0x237472,oak=0xae7952;
 const warm=0xffdfa0,day=0xf6f3eb,light=0xb8fcff,brass=0xb28645,leaf=0x4e9052;
 const glyphs=['1111110','0110000','1101101','1111001','0110011','1011011','1011111','1110000','1111111','1111011'];
 function number(b,o,x,y,z,a,n,s=.051){
   const ink=n==='R'?warm:light;
   function line(u,v,w,h,c=ink,d=.036,t=7){
     band(b,o,x+u*s*cos(a)+d*sin(a),y+v*s,z-u*s*sin(a)+d*cos(a),w*s,h*s,.041,c,t,a)
   }
   line(0,0,13,10.1,dusk,-.003,4);
   const parts=[[-2.78,3.22,4.9,.79],[-.733,1.703,.851,3.323],[-.733,-1.712,.851,3.323],[-2.78,-3.22,4.9,.79],[-4.82,-1.71,.851,3.323],[-4.82,1.703,.851,3.32],[-2.78,0,4.94,.819]];
   const g=n==='R'?'1100111':glyphs[n];
   for(let i=0;i<7;i++)if(g[i]==='1')line(...parts[i]);
   if(n==='R'){line(-2.61,-1.23,1.69,1.27);line(-1.494,-2.585,1.11,1.77)}
   line(1.652,0,.828,7.33);line(3.42,3.255,4.26,.818);line(3.078,.286,3.52,.817)
 }
 /* @include city/park-interior/stairs.js */
 /* @include city/park-interior/furnishings.js */
 /* @include city/park-interior/offices.js */

 for(let no of [2,3,4]){
    const b=houses.find(o=>o.name==='软件园 D'+no);if(!b)continue;
    stair(b,no);if(typeof office==='function')office(b,no)
 }
 if(typeof towerRooms==='function')for(let no of [5,6,7]){
    const b=houses.find(o=>o.name==='软件园 D'+no);if(b)towerRooms(b,no)
 }
}
// PARK INSIDE END
