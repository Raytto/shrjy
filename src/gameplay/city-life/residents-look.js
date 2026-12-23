// Millimetres in the existing character rig. Extra pieces use the same
// four instancing buffers as the body. No added materials or texture atlas.
const ChengduDress=(()=>{
 const nodMat=M();
 const ink=0x192334,ivory=0xffedd1,brass=0xf0b039,red=0xb93422,wood=0x944b2a;
 const both=[-1,1],mint=0x5be4d1;
 const looks={
   hauler:[0,3,2,0x827771,0x34465b,0x262220,0x483f3b],
   moth:[1,4,6,0x583478,0x292141,0x382264,0xffc841],
   bamboo:[0,2,7,0x19796e,0x133e49,0x152d36,0xb9f3cf],
   opera:[1,5,5,0xb9292f,0x3c1936,0x281428,0xffce56],
   flight:[0,3,2,0xff6c21,0x173758,0x6c2c1c,0x85f2ff],
   grocery:[1,5,8,0xa33660,0x323745,0x654143,0xf8c334],
   fan:[1,1,6,0xd74c42,0xffedc2,0x483642,0xffc97e],
   practice:[0,5,2,0xe5eee0,0x2d525e,0x8d8a83,0x374f5b],
   photo:[0,3,2,0x7e935d,0x614728,0x7b786e,0xedca75],
   guide:[1,1,6,0x16869d,0x283e5d,0x352733,0xffd388]
 };
 function fit(s,key){
   const row=looks[key];if(!row)return;
   const [sex,face,hairId,coat,pants,hair,trim]=row;
   Object.assign(s,{sex,face,hairId,coat,pants,hair,trim,bag:0,hat:0,top:1,legs:1,
      glasses:key==='photo'?1:0,shoe:key==='practice'?ivory:pants});
   if(key==='hauler')Object.assign(s,{top:3,shirt:'workJacket',shoe:0x202229,trim:0xddd8cb,elder:false});
   if(key==='fan'||key==='grocery'||key==='practice'||key==='photo')s.elder=true
 }
 // Original convention outfits. The outer parts remain recognisable as
// rounded blocks at medium distance. Rivets, threads and pins are near only.
function moth(b,h,lod,t,pose){
 const violet=0x753693,plum=0x381f62,lemon=0xffce39,petal=0xff8052;
 const open=.12+.08*sin(t*3.28)+pose*.19;
 b(0,240,-218,384,438,198,plum,2);
 for(const q of both){
   const yaw=q*(.42-open);
   b(514*q,606,-304,318,971,96,plum,2,-q*.77,0,yaw);
   b(514*q,611,-293,248,878,122,lemon,2,-q*.77,0,yaw);
   b(501*q,576,-280,128,639,139,petal,1,-q*.77,0,yaw);
   b(504*q,78,-298,281,655,98,violet,2,-q*2.14,0,yaw);
   b(532*q,69,-292,158,493,119,lemon,2,-q*2.14,0,yaw);
   h(153*q,339,-46,34,305,36,plum,1,-q*.42);
   h(216*q,478,-46,83,106,74,lemon,2,-q*.42);
   if(lod>1)continue;
   h(245*q,26,3,114,249,182,plum,2);
   h(257*q,33,85,99,137,73,lemon,2);
   b(280*q,347,-211,142,174,149,brass,2,.55*q);
   b(305*q,362,4,138,152,339,plum,2,.26*q);
   b(360*q,389,135,103,76,109,brass,2,.26*q);
   b(151*q,186,174,52,412,45,plum,1,-q*.235);
   if(!lod)for(let i=0;i<3;i++){
     const x=576+67*i;
     b(x*q,652+i*69,-214,29,209-35*i,22,ivory,0,q*.77,0,yaw);
     b((433+i*64)*q,97-i*35,-220,41,44,35,plum,2,.75)
   }
 }
 if(lod>1)return;
 b(0,34,0,543,89,405,plum);
 b(0,280,226,132,132,69,brass,2,.786);
 b(0,280,262,82,82,32,mint,2,.786);
 h(-96,99,235,189,103,55,plum,2,.1);
 h(-94,102,258,148,71,37,lemon,1,.1)
}
function bamboo(b,h,lod,t){
 const pine=0x0b4852,leaf=0x1ab47a,cloud=0xbcf9db;
 // A stack of successively smaller woven discs makes a low conical hat.
 h(0,198,-17,827,63,807,pine,3);
 h(0,234,-17,757,50,746,0xd6b765,3);
 h(0,285,-17,583,75,571,0xd3a55e,3);
 h(0,339,-17,366,65,349,0xb27938,3);
 h(0,385,-17,159,72,155,pine,3);
 b(0,-44,4,541,137,395,pine);
 for(const q of both){
   b(q*201,-278,-117,214,551,197,q===1?pine:0x258d7f,2,q*.154,.143);
   b(q*127,295,188,87,429,39,cloud,1,-q*.571);
   if(lod>1)continue;
   b(q*230,-453,-110,136,35,211,cloud,1,q*.167,.143);
   b(q*83,-31,205,91,101,28,0x98dd81,2,q*.622);
   if(!lod)for(let i=0;i<4;i++){
     const a=PI*.25*i;
     h(q*245*sin(a),281,245*cos(a)-17,19,27,270,0xa47535,0,0,.34,q*a)
   }
 }
 if(lod>1)return;
 const sw=.21+.09*sin(t*3);
 h(-332,102,59,18,229,18,brass,1,sw);
 h(-308,-29,59,59,91,56,leaf,2,sw);
 h(-288,-105,59,47,96,41,red,1,sw);
 b(0,0,233,96,96,44,brass,2,.785);
 b(71,-207,224,66,317,36,cloud,1,.08*sin(t*2));
 b(-42,-199,229,63,306,38,leaf,1,-.076)
}
function opera(b,h,lod,t){
 const ruby=0xe83835,rose=0xff6784,dark=0x351935;
 for(const q of both){
   // Folded fox ears, gilt opera headdress and long split pheasant plumes.
   h(q*183,272,-19,158,342,157,dark,2,-q*.31);
   h(q*204,301,38,92,211,74,ruby,2,-q*.31);
   h(q*226,407,-14,61,144,89,ivory,2,-q*.31);
   h(q*200,120,194,99,96,97,brass,2);
   b(q*258,361,-171,344,176,214,ruby,2,-q*.292);
   b(q*195,-191,-233,272,679,109,dark,1,q*.24,.21);
   b(q*244,-371,-185,216,117,121,ruby,1,q*.24,.21);
   if(lod>1)continue;
   const tilt=-q*(.44+.032*sin(t*2.9));
   h(q*296,435,-100,35,638,53,ink,1,tilt,-.52);
   h(q*474,722,-274,54,303,78,ruby,2,-q*.76,-.66);
   h(q*548,802,-334,64,146,94,brass,2,-q*.94,-.73);
   h(q*236,12,148,22,187,32,brass);
   h(q*236,-109,148,42,143,53,rose,2);
   b(q*116,296,198,83,418,51,brass,1,-q*.57);
   b(q*114,288,212,56,375,37,dark,1,-q*.57);
   if(!lod){
     for(let i=0;i<3;i++)h(q*(48+i*63),193-i*20,213,77,72,89,i===1?ivory:ruby,2);
     h(q*140,-50,232,78,16,16,ruby,1,q*.36)
   }
 }
 h(0,191,233,151,151,55,brass,2,.785);
 h(0,191,268,97,97,29,ruby,2,.785);
 b(0,-17,0,565,136,397,dark,2);
 if(lod<2)b(0,-15,211,209,86,56,brass,2);
 // One bushy tail sweeps out beneath the coat while posing.
 if(lod<2){
   b(298,-187,-381,246,667,216,ruby,2,-1.32+.13*sin(t*2.73),.46);
   b(621,-34,-429,192,378,185,ivory,2,-.65+.13*sin(t*2.73),.17)
 }
}
function flight(b,h,lod,t){
 const blue=0x163862,orange=0xfc7123,frost=0xf0f6ea;
 h(0,55,-97,594,598,413,frost,2);
 h(0,215,46,565,189,436,orange,2);
 h(0,151,223,525,76,133,blue,2);
 h(0,136,282,389,31,56,mint);
 b(0,261,-286,501,632,281,blue,2);
 b(0,416,0,571,119,437,frost,2);
 b(0,210,183,375,278,79,blue,2);
 for(const q of both){
   h(q*284,9,-12,154,254,256,blue,2);
   h(q*353,8,-9,39,162,168,orange,2);
   b(q*296,242,-280,175,552,181,frost,2);
   b(q*296,202,-280,184,147,188,orange);
   if(lod>1)continue;
   b(q*317,370,1,221,191,353,frost,2,-q*.16);
   b(q*317,379,128,139,77,129,blue,2,-q*.16);
   b(q*147,-54,138,185,185,176,frost,2);
   b(q*148,-49,221,139,63,44,blue);
 }
 h(-315,299,-19,29,471,32,blue);
 h(-315,524,-18,117,117,117,mint,2);
 if(lod>1)return;
 b(0,241,234,296,114,34,mint);
 if(!lod)for(let i=-1;i<=1;i++)b(i*86,119,225,47,46,31,i?orange:frost,2);
 h(121,279,251,109,82,56,frost,2);
 h(111,327,251,61,91,34,0x8dd14c,1,.76)
}
function cosplayHands(n,b,arm,lod,t,hold){
 const key=n.streetLook;
 if(key==='bamboo'){
   // A folded paper parasol. The wrist, handle and tip share one line.
   const m=hold?84:0;
   arm(1,489,63+m,286,462,173,114);
   arm(-1,hold?-437:-393,hold?662:-125,176,-547,hold?398:129,78);
   b(489,73+m,286,30,1054,36,wood);
   b(489,501+m,286,149,534,146,0x83d59e,2);
   b(489,657+m,286,104,272,108,0x277458,2);
   b(489,789+m,286,69,64,68,brass,2);
   b(489,299+m,286,161,58,162,0x196757);
   if(!lod)for(let i=-1;i<=1;i++)b(489+38*i,481+m,355,7,286,9,ivory);
   return 2
 }
 const high=key==='flight'?519:619+27*sin(t*4);
 if(key==='moth'){
   for(const q of both)arm(q,712*q,high-97,47,565*q,391,132)
 }else if(key==='opera'){
   arm(-1,-182,272,396,-394,154,242);arm(1,447,729,134,584,433,51)
 }else{
   arm(-1,-295,91,331,-464,152,119);arm(1,279,high,259,498,438,54)
 }
 return 2
}

 function resident(k,b,h,lod){
 if(k==='grocery'){
   // A translucent-looking peak, an embroidered vest and a knotted scarf.
   h(0,121,23,487,77,483,0x79224c,2);
   h(0,103,275,509,37,278,0xee9660,1,0,.15);
   b(0,413,121,453,107,208,0xffbc49,2);
   b(-112,266,204,99,302,51,0xe77a32,1,-.142);
   if(!lod)for(let i=0;i<3;i++)b(164,295-102*i,180,69,69,26,ivory,2,.785)
 }else if(k==='practice'||k==='fan'){
   const pale=k==='practice';
   const trim=pale?0x16596d:0xffd572;
   b(0,377,133,285,136,123,trim);
   b(0,170,187,44,529,37,trim);
   b(0,-43,4,557,87,391,trim);
   if(lod<2)for(let i=0;i<4;i++){
     b(0,321-i*93,208,153,17,19,trim);
     b(55,321-i*93,219,34,27,25,pale?ink:ivory,2)
   }
   if(pale){
     h(0,232,-18,528,171,481,ink,2);
     h(0,167,227,456,38,221,ink,1,0,.18)
   }else{
     h(-218,151,64,143,151,109,red,2,.785);
     h(-214,149,137,79,76,73,brass,2);
     h(-236,71,69,39,119,32,0xfa7963,1,.22)
   }
 }else if(k==='photo'){
   h(0,217,-21,505,207,484,0xb78d49,2);
   h(0,148,-3,664,63,644,0x937240,3);
   for(const q of both){
     b(q*136,191,177,65,384,45,ink,1,q*.47);
     b(q*154,51,189,171,156,49,0x606b45,2);
     if(!lod)b(q*154,118,221,176,48,24,0xc3c78c)
   }
 }else if(k==='guide'){
   b(0,302,187,63,295,24,ink,1,.36);
   b(0,159,215,167,211,24,ivory);
   b(0,224,232,151,54,17,0xf05636);
   if(!lod)b(0,131,237,67,64,17,0x213e55,1,.785)
 }else if(k==='teaCup'){
   b(0,185,177,43,393,24,0x6a4736);
   if(lod<2)for(let i=0;i<3;i++)b(0,310-i*94,192,121,22,22,0xd7b888)
 }
}
function activity(n,b,arm,lod,t,wave,head){
 const k=n.streetLook,pose=n.gathering?.poseUntil>sim;
 if(k==='grocery'){
   const y=wave*13;
   // Open basket with a curved bail, striped weave, spring onions and turnips.
   const x=-472,z=246;
   arm(-1,x,87+y,z,-457,183,91);
   arm(1,pose?438:392,pose?481:-111,pose?323:92,525,pose?243:116,103);
   b(x,-236+y,z,455,276,357,0xc48745,2);
   b(x,-106+y,z,493,59,384,0x995b29,2);
   for(const i of both)b(x+159*i,-34+y,z,29,315,42,wood,1,i*.47);
   b(x,97+y,z,219,44,55,wood,2);
   for(let i=0;i<4;i++)b(x-134+i*69,-79+y,305,108,111,113,[red,0xfd9b27,ivory,0x8ab834][i],2);
   for(let i=0;i<3;i++){
     const d=i*57,x0=x-127-d*.45,a=.49+.07*i;
     b(x0,-27+y,152+d,42,185,41,ivory,1,a);
     b(x0-108,139+y,152+d,51,261,58,0x297540,2,a)
   }
   if(!lod){
     for(let i=0;i<4;i++)b(x,-154+y-48*i,z,461,19,361,0xeeb970,1);
     for(let i=-2;i<=2;i++)b(x+88*i,-236+y,431,24,244,14,0x9b582a)
   }
 }else if(k==='practice'||k==='fan'){
   // Slow palm circles and a folding fan. Keep the elbows bent as the
   // wrists move from the chest to the outside of each shoulder.
   // Slow the demonstration for the visitor, easing into and out of the
   // original rhythm without snapping the hands to a different pose.
   const remaining=(n.gathering?.poseUntil||0)-sim;
   const demo=pose?clamp(remaining*1.7)*clamp((4.4-remaining)*1.7):0;
   const angle=1.67*sim+.45*demo*sin(remaining*1.4);
   const w=sin(angle),v=cos(angle);
   if(k==='practice'){
     for(const q of both)arm(q,q*(231+141*w),238+q*151*v+41*demo,371+42*w+45*demo,423*q,113+q*93*v,171)
   }else{
     arm(-1,-318,12,284,-492,144,168);
     const x=509+51*v,y=327+213*w+73*demo;
     arm(1,x,y,329,538,186+129*w,141);
     const slices=lod?5:9;
     for(let i=0;i<slices;i++){
       const a=-1.43+1.91*i/(slices-1)+.27*v;
       b(x-183*sin(a),y+183*cos(a),318,18,396,18,brass,1,a);
       b(x-297*sin(a),y+297*cos(a),316,lod?202:103,207,22,i%2?0xff9f45:0xc52c29,1,a)
     }
     if(!lod)b(x,y,342,61,59,46,brass,2)
   }
   head.multiply(trs(nodMat,0,0,0,1,1,1,v*.23,.13*w))
 }else if(k==='photo'){
   const u=pose?1:clamp(.82+1.61*sin(sim*1.44+n.phase));
   const y=223+467*u,z=376+44*u;
   arm(1,185,y-45,z,479,172+177*u,243);
   arm(-1,-94,y-117,z+151,-367,145+166*u,312);
   b(0,y,z,431,253,194,ink,2);
   b(0,y+129,z,156,83,141,ink,2);
   b(0,y,z+164,239,298,239,ink,3,0,HPI);
   b(0,y,z+297,214,53,214,0x32647e,3,0,HPI);
   b(0,y,z+328,133,16,133,0x143b4d,3,0,HPI);
   if(!lod){
     b(0,y,z+254,241,26,241,red,3,0,HPI);
     b(-139,y+66,z+98,78,43,24,ivory);
     b(-29,y+39,z+341,49,17,47,mint,3,0,HPI)
   }
 }else if(k==='guide'){
   arm(-1,-224,144,328,-409,129,152);
   arm(1,494,470+102*wave,211,501,271,38);
   b(-224,114,342,298,219,29,ivory,1,.15,-.34);
   b(-222,149,378,219,43,14,0x358eaa,1,.15,-.34)
 }else if(k==='teaCup'&&n.courtSit){
   const u=clamp(1.72*sin(t*1.37)-.53),y=78+406*u,z=419-75*u;
   const x=120-61*u;
   arm(1,x+69,y-48,z,376,117+78*u,201);
   arm(-1,x-116,y+119,z+32,-301,128+221*u,315);
   b(x,y-61,z,227,27,229,ivory,3);
   b(x,y-13,z,168,102,168,ivory,2);
   b(x,y+32,z,187,21,187,0x206792,3);
   b(x,y+48,z,173,19,173,0x9e571e,3);
   b(x-57,y+91,z+23,192,31,192,ivory,3,.37);
   b(x-66,y+117,z+24,63,32,63,0x286e98,3,.37);
   head.multiply(trs(nodMat,0,0,0,1,1,1,0,.09-.15*u))
 }else return 0;
 return 2
}

 function wear(n,f,head,face){
   const key=n.streetLook;
   if(!key)return;
   const lod=face.lod||0,b=People.art.put(f),h=People.art.put(head);
   const t=sim+n.phase,pose=clamp(((n.gathering?.poseUntil||0)-sim)*3);
   if(n.gathering?.kind==='cosplay'&&pose&&!n.down&&!n.streetDown)face.expression='smile';
   if(key==='moth')moth(b,h,lod,t,pose);
   else if(key==='bamboo')bamboo(b,h,lod,t);
   else if(key==='opera')opera(b,h,lod,t);
   else if(key==='flight')flight(b,h,lod,t);
   else resident(key,b,h,lod)
 }
 function pose(n,f,head,lod){
   if(!n.streetLook||lod>1||n.down||n.streetDown||n.gathering?.gone||n.bringStool||n.onTrike)return 0;
   const s=People.of(n),t=sim+n.phase;
   const b=People.art.put(f),arm=(q,x,y,z,u,v,w)=>People.art.arm(s,f,q,
     V(q*.354,.358,0),V(u*.001,v*.001,w*.001),V(x*.001,y*.001,z*.001),lod);
   const wave=sin(t*2.72);
   if(n.gathering?.kind==='cosplay'){
     const hold=n.gathering.poseUntil>sim;
     if(hold||n.streetLook==='bamboo')return cosplayHands(n,b,arm,lod,t,hold);
     return 0
   }
   return activity(n,b,arm,lod,t,wave,head)
 }
 return {fit,wear,pose}
})();
