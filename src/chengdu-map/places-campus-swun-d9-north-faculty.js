function* swunD9NorthFaculty(ctx){
 const K=SWUN_PAL,B=swunK_block,b=swunK_box,sides=[-1,1];
 const sand=0xe3d7c4,latte=0xb0957d,taupe=0x897362,slate=0x48494c;
 // Number, centre, frontage, depth, occupied floors, parapet, access lane.
 // Above each residential parapet allow 2.52 m for the lift overrun and cap.
 // Keep both northern end blocks inside the angled boundary, and the
 // southernmost tower clear of the cut corner of the fifth dining hall.
 const lots=[
  [1,38.4,-498.8,46,16,12,38,-485],
  [2,141.3,-475,64,16,14,39.45,-460],
  [3,102.9,-441.2,84,14,13,39,-426],
  [4,-143.6,-428.8,46,28,12,38,-407],
  [5,64.8,-403.5,45,13,14,39.45,-391],
  [6,24.1,-381.8,36,25,13,39,-360],
  [7,76.5,-340.5,46,12,12,38,-327],
  [8,8.2,-323.9,54,20,14,39.45,-310],
  [9,-202.8,-493,30,13,8,26,-480],
  [10,-105.1,-459.6,58,16,10,30.45,-446],
  [11,6.9,-447.1,40,20,11,31.45,-430],
  [12,-29.1,-414.1,51,15,8,26,-403.6],
  [13,-65.1,-390.3,61,20,9,29,-374],
  [14,121,-360.8,40,17,6,22,-345],
  [15,-169.8,-491.3,28,20,3,10,-476],
  [16,-199.8,-452.9,23,16,2,7.6,-438],
  [17,-29,-444.4,24,7,2,7.4,-430],
  [18,-26.1,-363.2,19,13,3,10,-350]
 ];
 function lobby(F,w,z,h){
  b(F,0,z,w,.14,.24,h-.35,K.glassDark,2);
  for(const s of sides){
   b(F,s*w*.48,z,.41,.66,.08,h,latte);
   b(F,s*.96,z+.15,.12,.19,.21,h-.39,K.steel);
   b(F,s*.17,z+.19,.08,.12,.93,1.54,K.gold)
  }
  B(F,0,z+.85,w+1,2.1,h-.39,h-.14,taupe);
  b(F,0,z+1.85,w+.82,.19,h-.42,h-.26,K.steel);
  b(F,0,z+1.14,w*.66,.22,h-.46,h-.4,K.warmLight,251)
 }
 function residence(u,v,w,d,n,h,no){
  const F=ctx.frame(u,v),south=ctx.frame(u,v,Math.PI);
  const face=d/2-1.9,rise=(h-.86)/n,tone=[sand,0xeadfcc,0xd8cebf][no%3];
  B(F,0,-.95,w,d-1.9,0,h-.78,tone,7);
  b(F,0,-.95,w+.25,d-1.65,.03,.6,taupe,7);
  // Continuous vertical stair lights separate pairs of recessed loggias.
  const pairs=w>52?2:1,pitch=w/(pairs*2),span=pitch-3.8;
  for(let i=0;i<pairs*2;i++){
   const x=(i+.5-pairs)*pitch;
   swunK_balconyWall(south,-x,-face,span,n,rise,.04,tone,'staff');
   for(const s of sides){
    b(F,x+s*(span/2+.18),face+.72,.42,2.26,.06,h-.81,latte,7);
    fine(()=>b(F,x+s*(span/2+.18),face+1.87,.14,.08,.65,h-.83,K.stone))
   }
   for(let j=0;j<n;j++){
    const y=.04+j*rise;
    b(F,x,face+.4,span-.3,.1,y+.23,y+rise-.36,K.glassDark,2);
    b(F,x,face+.94,span+.42,1.88,y,y+.18,K.ivory);
    b(F,x,face+1.59,span-.22,.08,y+.26,y+1.07,0x88a7ac,2);
    b(F,x,face+1.63,span-.18,.11,y+1.07,y+1.13,slate);
    fine(()=>{
     for(const s of sides){
      b(F,x+s*span*.27,face+.46,.1,.17,y+.16,y+rise-.14,K.steel);
      b(F,x+s*span*.28,face+1.63,.078,.13,y+.17,y+1.08,slate)
     }
     if((j+i+no)%4===0){
      b(F,x+span*.3,face+1.18,1.5,.48,y+.19,y+.52,0x9e6c52);
      b(F,x+span*.3,face+1.18,1.38,.42,y+.52,y+.86,0x60764a)
     }
    })
   }
  }
  for(let j=0;j<n;j++){
   const y=j*rise;
   for(const s of sides){
    b(F,s*w*.26,-d/2,w*.43,.18,y+.78,y+rise-.47,K.glass,2);
    b(F,s*w/2,-1,.17,d*.43,y+.84,y+rise-.47,K.glassDark,2);
    b(F,s*w/2,-1,.58,d*.45,y+.63,y+.8,latte)
   }
   b(F,0,-d/2,w,.32,y+.13,y+.32,K.ivory)
  }
  for(let i=0;i<=pairs*2;i++){
   const x=(i-pairs)*pitch;
   b(F,x,-d/2,.57,.58,.06,h-.76,latte);
   if(i===0||i===pairs*2)continue;
   b(F,x,face+.84,3.1,1.75,.1,h-.77,taupe);
   b(F,x,face+1.75,1.58,.17,rise,h-.92,K.glass,2);
   for(let j=1;j<n;j++)b(F,x,face+1.89,2.35,.18,j*rise,j*rise+.31,sand)
  }
  lobby(F,5.1,d/2+.03,rise);
  swunK_roofCap(F,0,0,w,d,h,tone,0x9e9990,true);
  B(F,0,0,w*.24,d*.28,h-.77,h,latte);
  b(F,0,0,w*.24+.44,d*.28+.42,h+2.32,h+2.52,K.stone);
  for(const s of sides)b(F,0,s*(d*.14+.04),w*.18,.12,h+.48,h+1.93,slate)
 }
 function podium(u,v,w,d,n,h,no){
  const F=ctx.frame(u,v),rise=(h-.8)/n,garage=no===17;
  B(F,0,0,w,d,0,h-.75,sand);
  swunK_roofCap(F,0,0,w,d,h,latte,K.concrete,false);
  for(let j=0;j<n;j++){
   const y=j*rise;
   b(F,0,0,w+.34,d+.34,y,y+.32,taupe);
   for(const s of sides){
    b(F,0,s*d/2,w-1,.23,y+.58,y+rise-.32,K.glass,2);
    b(F,s*w/2,0,.21,d*.71,y+.58,y+rise-.32,K.glassDark,2)
   }
  }
  for(let i=-3;i<=3;i++)b(F,i*w/7,d/2,.27,.5,.18,h-.8,latte);
  if(garage){
   for(const s of sides){
    b(F,s*5,d/2+.28,7,.2,.08,2.88,slate);
    fine(()=>{for(let j=0;j<11;j++)b(F,s*5,d/2+.41,7,.11,.24+j*.21,.29+j*.21,K.steel)});
    B(F,s*5,d/2+2,.26,.29,0,1.21,K.rail,3);
    b(F,s*5,d/2+2,.28,.33,1.1,1.18,K.gold)
   }
   B(F,0,d/2+.76,20,1.95,2.88,3.13,K.stone)
  }else lobby(F,6,d/2+.36,rise)
 }
 for(const [no,u,v,w,d,n,h,lane] of lots){
  const outline=sides.flatMap(s=>[[u-s*w/2,v+s*d/2],[u+s*w/2,v+s*d/2]]);
  ctx.unit('a2102'+(60+no),()=>{
   if(n>3)residence(u,v,w,d,n,h,no);
   else podium(u,v,w,d,n,h,no);
   ctx.plaza(u,v+d/2+1.6,no===17?21:8,3.2);
   ctx.walk(u,v+d/2+.45,u,lane,no===17?12:3.2)
  },outline);yield
 }
 // The crosswalk on the west meets the north end of the student street.
 const lanes=[
  [[-202.8,-480],[-186,-480],[-186,-476],[-146,-476],[-146,-446],[-62,-446],[-62,-403.6]],
  [[-199.8,-438],[-176,-438],[-176,-407],[-116,-407]],
  [[-116,-446],[-116,-338]],
  [[-116,-403.6],[0,-403.6],[0,-360],[44,-360],[44,-310],[8.2,-310]],
  [[-116,-374],[-45,-374],[-45,-350],[0,-350],[0,-360]],
  [[-62,-430],[38.4,-430],[38.4,-485]],
  [[141.3,-460],[38.4,-460]],
  [[38.4,-426],[102.9,-426]],
  [[38.4,-430],[38.4,-426],[0,-426],[0,-403.6]],
  [[64.8,-426],[64.8,-411]],[[64.8,-391],[92,-391],[92,-360],[44,-360]],
  [[121,-345],[121,-327],[44,-327]],
  [[44,-318],[40,-318]]
 ];
 for(const line of lanes)for(let i=1;i<line.length;i++)ctx.walk(...line[i-1],...line[i],3,0xc9b99f);
 ctx.lawn(-155,-366,61,54,0x829e67);
 ctx.lawn(-77,-343,50,42,0x759557);
 ctx.lawn(17,-469,28,17);
 ctx.lawn(118,-404,38,32);
 ctx.lawn(66,-376,35,19);
 ctx.row(-171,-400,-122,-400,9,10,1,.25);
 ctx.row(-121,-390,-121,-328,10,10,0,.24);
 ctx.row(-107,-422,-66,-422,8,9,1,.18);
 ctx.row(-102,-369,-53,-369,9,10,2,.17);
 ctx.row(-50,-371,-50,-328,10,9,0,.18);
 ctx.row(49,-383,84,-383,9,9,1,.18);
 ctx.row(50,-354,85,-354,9,8,1,.14);
 ctx.row(48,-453,119,-453,10,10,0,.18);
 ctx.row(-153,-472,-153,-453,8,9,1,.2);
 ctx.row(103,-415,126,-415,7,8,2,.2);
 ctx.row(113,-389,133,-389,7,10,1,.22);
 ctx.row(5,-474,29,-474,8,8,0,.2);
 yield;
 // Permeable paths, pergolas and shaded stone seats in the two gardens.
 for(const [i,[u,v,r,street]] of [[-155,-366,20,-116],[-77,-343,15,-116]].entries()){
  ctx.unit('a2102'+(79+i),()=>{
   const F=ctx.frame(u,v),p=(a,k)=>[u+Math.cos(a)*k,v+Math.sin(a)*k];
   ctx.plaza(u,v,11,10);
   ctx.walk(u,v,street,v,3.4);
   for(let j=0;j<16;j++){
    const a=Math.PI*j/8;
    ctx.walk(...p(a,r),...p(a+Math.PI/8,r),2.2);
    if(j%2)ctx.plant(...p(a,r-3.3),7+j%4,j%3?1:2)
   }
   for(const s of sides){
    ctx.walk(u,v,u,v+s*r,2.3);
    B(F,s*3.2,2.8,.86,2.2,.08,.54,latte);
    b(F,s*3.2,2.8,.96,2.3,.54,.64,K.wood,234);
    for(const t of sides)B(F,s*4.45,t*3.9,.36,.36,.08,3.48,taupe);
    b(F,s*4.45,0,.44,9,3.44,3.72,K.woodDark,234)
   }
   for(let j=-6;j<=6;j++)b(F,0,j*.72,9.8,.24,3.68,3.93,K.wood,234)
  });yield
 }
}
