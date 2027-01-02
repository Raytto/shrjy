function* swunD8NorthDorms(ctx){
 const K=SWUN_PAL,B=swunK_block,b=swunK_box,sides=[-1,1],{PI,cos,sin,hypot,atan2}=Math;
 const rect=(u,v,w,d)=>[[u-w/2,v-d/2],[u+w/2,v-d/2],[u+w/2,v+d/2],[u-w/2,v+d/2]];
 function entry(F,x,z,w,h,door=4,name=null){
  swunK_openWall(F,x,z,w,.1,h,.22,K.glass,2,[[0,door,.1,3.1]]);
  swunK_openDoorLeaves(F,x,z,door,.1,3);
  for(const s of sides){
   for(let j=door/2;j<w/2;j+=2.65)b(F,x+s*j,z,.12,.37,.12,h,K.steel);
   b(F,x+s*(w+door)/4,z,(w-door)/2,.33,.1,.32,K.stone)
  }
  if(!name)return;
  const silver=name==='和立方',y=silver?4.72:3.92,[u,v]=F.pos(x,z+2.51);
  B(F,x,z+1.15,11,2.68,3.18,3.41,K.stone);
  b(F,x,z+2.31,10,.32,3.32,2*y-3.32,silver?0xc0c3c5:K.brickDark,silver?3:237);
  sign(name,u,y,v,7,silver?1.85:.99,silver?0xba281e:0xffe2a0,swunK_frameAngle(F));
  b(F,x,z+1.75,8,.15,3.1,3.18,K.warmLight,251)
 }
 // The bridge rails meet on the angle bisectors. Only the two landings
 // interrupt the solid coping, so a pedestrian cannot slip off at a bend.
 function fence(x,z,X,Z,base,red=false){
  const a=atan2(Z-z,X-x),length=hypot(X-x,Z-z),F=ctx.frame((x+X)/2,(z+Z)/2,a);
  const n=Math.ceil(length/2.5),step=length/n,tone=red?0xb13829:K.rail;
  B(F,0,0,length,.16,base+.89,base+1.04,tone,3);
  b(F,0,0,length,.13,base+.21,base+.29,tone);
  fine(()=>{
   for(let i=0;i<=n;i++){
    const p=i*step-length/2;
    b(F,p,0,.18,.18,base,base+1.12,tone);
    b(F,p,0,.23,.23,base+1.12,base+1.19,red?K.gold:K.steel);
    if(i<n)for(const s of sides)swunK_rod(F,p,0,step,0,base+.59+s*.31,base+.59-s*.31,tone)
   }
  })
 }
 function basin(u,v,w,d,bridge){
  ctx.pond(u,v,w,d);
  const F=ctx.frame(u,v),x=u-w/2,X=u+w/2,z=v-d/2,Z=v+d/2;
  function coping(a,c,A,C){
   const L=hypot(A-a,C-c),R=ctx.frame((a+A)/2,(c+C)/2,atan2(C-c,A-a));
   B(R,0,0,L+.14,.93,.01,.26,0x777774);
   B(R,0,0,L+.18,1,.26,.39,0xc0b9a9);
   fence(a,c,A,C,.39)
  }
  for(const s of sides){
   coping(x,v+s*d/2,X,v+s*d/2);
   const t=u+s*w/2;
   if(bridge){
    coping(t,z,t,-143.8);
    coping(t,-140.2,t,Z)
   }else coping(t,z,t,Z);
   b(F,0,s*(d/2-.64),w-1,.29,.034,.055,0x236d7d,5)
  }
 }
 ctx.unit('a210220',()=>{
  basin(105,-139,56,54,true);
  const [x,z]=ctx.at(105,-126);
  for(const [r,n] of [[2.6,8],[5.2,16],[7.4,22]]){
   ring(x,z,.18,r-.16,r+.16,K.steel,3,32);
   for(let i=0;i<n;i++){
    const a=2*PI*i/n,p=(t,y)=>[x+t*cos(a),y,z+t*sin(a)];
    rod(p(r,.17),p(r-.48,3.55-r*.31),.062,0xbce4eb,13);
    fine(()=>rod(p(r-.48,3.55-r*.31),p(r-1.6,.14),.036,0xaad9e1,13))
   }
  }
  drum(x,z,.03,.38,.6,.35,K.steel,3);
  rod([x,.36,z],[x,5.25,z],.14,0xd8f7f8,13,8);
  for(let i=0;i<18;i++){
   const F=ctx.frame(84+i*2.35,-154+4*sin(i*2),i*1.4);
   b(F,0,0,.66,.18,.04,.085,i%3?0xd87938:K.ivory);
   b(F,-.39,0,.16,.31,.04,.08,K.gold)
  }
  // Drooping tips hang below the shared canopy. Trunks stay on dry land.
  for(const s of sides)for(const v of [-159,-149,-133,-117]){
   const u=105+s*34.2,F=ctx.frame(u,v);
   ctx.plant(u,v,9,1);
   fine(()=>{
    for(let i=0;i<15;i++){
     const a=i*2*PI/15,r=2.6+.25*cos(3*a),h=2.0+.55*sin(i*5+v);
     const tip=(k,y)=>{const [X,Z]=F.pos(r*k*cos(a),r*k*sin(a));return [X,y,Z]};
     rod(tip(.8,5.3),tip(1,3.9),.095,0x638351,10);
     rod(tip(1,3.9),tip(1.04,h),.072,0x789957,10)
    }
   })
  }
 });yield;
 ctx.unit('a210221',()=>{
  const line=[[74,-142],[90,-142],[97,-149],[111,-149],[118,-142],[136,-142]];
  const angle=i=>atan2(line[i+1][1]-line[i][1],line[i+1][0]-line[i][0]);
  for(let i=0;i<line.length-1;i++){
   const [x,z]=line[i],[X,Z]=line[i+1],a=angle(i),L=hypot(X-x,Z-z);
   const F=ctx.frame((x+X)/2,(z+Z)/2,a);
   B(F,0,0,L+1.46,3.6,.04,.34,0xa07750,234);
   for(const s of sides){
    const o=s*1.74,t=i?o*Math.tan((a-angle(i-1))/2):0;
    const T=i<line.length-2?o*Math.tan((a-angle(i+1))/2):0;
    fence(x-o*sin(a)+t*cos(a),z+o*cos(a)+t*sin(a),
     X-o*sin(a)+T*cos(a),Z+o*cos(a)+T*sin(a),.34,true)
   }
   fine(()=>{for(let k=.25;k<L;k+=.52)b(F,k-L/2,0,.024,3.4,.341,.348,K.woodDark)})
  }
  for(const s of sides)B(ctx.frame(105+s*32.1,-142),0,0,.88,3.6,.02,.17,K.stone)
 });yield;
 ctx.unit('a210222',()=>{
  ctx.plaza(105,-101,44,20);
  const F=ctx.frame(105,-107.5),delta=PI/22;
  for(let j=0;j<22;j++){
   const a=(j+.5)*delta;
   for(let k=0;k<7;k++){
    const r=10.5+k*.95,x=r*cos(a),z=r*sin(a),y=.17*(k+1),w=2*(r+.48)*Math.tan(delta/2);
    B(F,x,z,w,.97,0,y,k%2?0x514f4e:0x353739,7,a+PI/2);
    b(F,x,z,w,.96,y,y+.034,k===3?0x73716c:0xb1a99d,7,a+PI/2)
   }
  }
  ring(...F.pos(0,0),.086,0,8,0x464646,7,32,.88,0,PI);
  ring(...F.pos(0,0),.09,7.3,7.5,K.stone,7,32,.88,0,PI)
 });yield;
 ctx.unit('a210223',()=>basin(25,-82,30,14,false));yield;
 // The library faces the dry promenade between the pool and the garden.
 ctx.unit('a210224',()=>{
  const F=ctx.frame(66,-87),w=30,d=16;
  B(F,0,0,w,d,0,.1,K.wood,234);
  B(F,0,-8,w,.38,.1,6.6,K.woodDark,234);
  B(F,0,0,w+1,d+1,6.6,7,K.stone);
  swunK_roofCap(F,0,0,w,d,7.76,K.stone,K.concrete,false);
  entry(F,0,8,w,6.6,5,'和立方');
  const book=ctx.frame(66,-87,PI);
  for(let i=0;i<10;i++)swunK_bookshelf(book,(i-4.5)*2.38,7.53,.1,i);
  b(F,0,-7.72,6.4,.14,3.85,5.55,0xd8dce0,3);
  const [hx,hz]=F.pos(0,-7.58);
  sign('和立方',hx,4.7,hz,5.0,1.25,0xba281e,swunK_frameAngle(F));
  // Exterior North (facing Yingyue Pond) & East (facing Yingyue Plaza) 和立方 fascia signs (+0 unique signs).
  b(F,0,-8.32,14.4,.24,4.45,6.75,0xd4d9de,3);
  b(F,0,-8.35,14.4,.30,4.20,4.45,0x9e221b,3);
  b(F,0,-8.34,14.6,.28,6.72,6.84,0xebeff2,3);
  const [nhx,nhz]=F.pos(0,-8.50);
  sign('和立方',nhx,5.60,nhz,9.6,1.95,0xba281e,swunK_frameAngle(F)+PI);
  for(let i=-6;i<=6;i++)b(F,i*2.2,-8.24,.16,.18,.1,4.15,K.wood,234);
  for(const gx of [-10.5,10.5])b(F,gx,-8.23,5.2,.10,.85,3.75,K.glass,2);
  b(F,15.26,0,.24,8.8,5.05,6.80,0xd4d9de,3);
  b(F,15.29,0,.30,8.8,4.82,5.05,0x9e221b,3);
  const [ehx,ehz]=F.pos(15.44,0);
  sign('和立方',ehx,5.92,ehz,6.2,1.42,0xba281e,swunK_frameAngle(F)-PI/2);
  for(const s of sides){
   swunK_openWindowWall(F,s*15,0,d,.1,6.6,.22,K.woodDark,234,4,.9,.65,'z');
   for(let i=0;i<14;i++)b(F,s*(6+i*.65),8.24,.16,.5,.1,6.6,K.wood,234);
   for(let j=-6;j<=6;j+=2)b(F,s*15.1,j,.4,.15,.1,6.6,K.woodDark,234);
   for(const z of [-4,0,4]){
    swunK_readingTable(F,s*5,z,.1,z===0);
    b(F,s*5,z,3.36,.24,3.41,3.55,K.warmLight,251);
    for(const x of [-1,1])swunK_rod(F,s*5+x,z,0,0,3.55,6.6,K.carbon)
   }
  }
  for(let i=-16;i<=16;i++)b(F,i*.88,0,.16,15.8,6.2,6.59,K.wood,234);
  for(const z of [-4,1,5]){
   B(F,-12.8,z,1.27,3.2,.1,.61,0xa75b39,234);
   b(F,-13.45,z,.21,3.2,.51,1.31,K.woodDark,234);
   B(F,-10.9,z,1.5,.85,.1,.82,K.wood,234)
  }
  swunK_serviceCounter(F,10.6,-1.2,6,.1);
  B(F,11,-3.8,6,.85,.1,1.03,K.woodDark,234);
  fine(()=>{
   for(let i=0;i<7;i++){
    b(F,9+i*.62,-3.8,.39,.31,1.03,1.5,i%2?K.steel:K.gold);
    b(F,9+i*.62,-.78,.31,.08,.19,.94,K.wood,234)
   }
   b(F,11,-3.8,5,.29,3.41,3.55,K.warmLight,251);
   for(const s of sides)swunK_rod(F,11+s*1.8,-3.8,0,0,3.55,6.6,K.carbon)
  });
  ctx.plaza(66,-74,32,9)
 },rect(66,-87,30,16),true);yield;
 // Beds face a clear aisle on the east side. Both doors line up with it.
 function suite(F,x,y){
  const axis=x+2.6,bed=x-1.18;
  swunK_openWall(F,x,0,10,y,y+3.6,.2,0xede6d8,0,[[2.6,1.8,y,y+2.41]]);
  swunK_openDoorLeaves(F,axis,0,1.8,y,2.41,-1);
  swunK_dormRoom(F,bed,-4.42,5.2,6,y);
  B(F,x-2.4,-9,5.2,.7,y,y+3.6,0xede6d8,0);
  swunK_balconyWall(F,axis,-9,4.8,1,3.6,y,K.brick,'student',true);
  swunK_openDoorLeaves(F,axis,-9,2.4,y,2.3,-1);
  B(F,axis,-10.63,4.8,.12,y+.06,y+.32,K.stone,7);
  for(const s of sides)B(F,axis+s*2.35,-9.89,.1,1.69,y,y+1.14,K.rail,3);
  b(F,axis,-10.35,3.7,.07,y+2.44,y+2.5,K.steel);
  for(let i=0;i<3;i++){
   const u=axis+(i-1)*1.08;
   swunK_rod(F,u,-10.35,0,0,y+2.15,y+2.47);
   b(F,u,-10.35,.67,.06,y+1.43,y+2.18,[K.ivory,K.terracotta,K.gold][i])
  }
  // Tile wet room with a pocket doorway and a washstand.
  B(F,x-3.85,-7.45,2.1,2.42,y,y+.1,K.stone);
  B(F,x-2.8,-7.45,.12,2.42,y,y+2.6,K.stone);
  swunK_openWall(F,x-3.85,-6.24,2.1,y,y+2.6,.12,K.stone,7,[[0,1.21,y,y+2.2]]);
  B(F,x-3.82,-8.16,.82,.58,y+.1,y+.67,K.ivory);
  b(F,x-3.82,-8.45,.82,.14,y+.67,y+1.16,K.ivory);
  b(F,x-3.92,-6.98,.74,.48,y+.84,y+.97,K.steel);
  B(F,x-4.39,-2.71,.84,2.35,y,y+2.38,K.wood,234);
  fine(()=>{
   b(F,x-3.95,-2.71,.08,.06,y+.1,y+2.3,K.woodDark);
   b(F,x,-4.42,2.14,.35,y+3.42,y+3.5,K.warmLight,251)
  })
 }
 // 29 栋阿里山苑. Set the west wing back from the pond road at u=24.
 ctx.unit('a210229',()=>{
  const F=ctx.frame(52,-216),rise=3.6,base=.1;
  B(F,0,0,46,18,.01,base,K.stone);
  swunK_doubleStair(F,0,1,5,9,rise,5,base);
  for(let k=0;k<6;k++){
   const y=base+rise*k;
   if(k){
    swunK_floorSlabWithHole(F,0,0,46,18,y,[0,-1.9,5,5.8],K.stone,7,false);
    for(const s of sides)B(F,s*2.55,-1.9,.12,5.8,y,y+1.1,K.rail,3);
    B(F,0,-4.85,5,.1,y,y+1.1,K.rail,3);
    B(F,0,9,46,.25,y,y+rise,K.brick,237);
    b(F,0,9.16,44,.13,y+.78,y+2.9,K.glass,2)
   }else entry(F,0,9,46,rise,4.6,'阿里山苑');
   for(const x of [-17.8,-7.8,7.8,17.8])suite(F,x,y);
   B(F,0,-9,5.6,.35,y,y+rise,K.glass,2);
   for(const s of sides){
    B(F,s*23,0,.4,18,y,y+rise,K.brick,237);
    for(const u of [2.8,12.8])B(F,s*u,-4.5,.21,9,y,y+rise,K.ivory);
    for(const u of [6,13,20]){
     b(F,s*u,9.26,.37,.42,y,y+rise,K.stone);
     b(F,s*u,2.35,2.6,.18,y+3.39,y+3.47,K.warmLight,251)
    }
    swunK_readingTable(F,s*11,6.5,y);
    B(F,s*18,7.23,4,.62,y,y+.59,K.wood,234)
   }
   b(F,0,9.05,46.5,.68,y+3.42,y+3.6,K.ivory)
  }
  B(F,0,0,46,18,21.7,22,K.stone);
  swunK_roofCap(F,0,0,46,18,22.85,K.brick,K.concrete,false);
  for(const s of sides){
   const wing=ctx.frame(52+s*18,-189,-s*PI/2);
   B(wing,0,0,36,10,0,21.8,K.brick,237);
   swunK_roofCap(wing,0,0,36,10,22.6,K.brick,K.concrete,false);
   for(let i=-1;i<=1;i++)swunK_balconyWall(wing,i*12,-5,11.8,6,rise,.1,K.brick,'student');
   for(let j=0;j<6;j++){
    const y=.1+rise*j;
    b(wing,0,-5.8,36,1.7,y,y+.14,K.stone);
    b(wing,0,5.06,34,.16,y+.86,y+2.8,K.glass,2);
    b(wing,s*18,0,.17,8,y+.84,y+2.8,K.glassDark,2)
   }
   ctx.lawn(52+s*7.8,-187,9,31);
   ctx.row(52+s*7.8,-199,52+s*7.8,-176,9,8,s<0?1:0)
  }
  ctx.walk(52,-207,52,-164,5.4);
  ctx.plaza(52,-202,20,8)
 },null,true);yield;
 ctx.unit('a210230',()=>{
  const F=ctx.frame(40.6,-132);
  B(F,0,0,24,48,0,11.2,K.brickDark,237);
  swunK_roofCap(F,0,0,24,48,12,K.brick,K.concrete,false);
  for(const s of sides){
   for(let k=0;k<3;k++){
    b(F,s*12,0,.18,45,1+k*3.6,3+k*3.6,K.glassDark,2);
    b(F,0,24*s,21,.18,1+k*3.6,3+k*3.6,K.glass,2)
   }
   for(let j=-10;j<=10;j++)b(F,12*s,j*2.15,.9,.24,0,11.25,K.brickLight,237)
  }
  for(let i=-1;i<=1;i++)drum(...F.pos(0,i*12),11.32,12.15,4,3.6,K.steel,3,16);
  b(F,0,24.16,4,.34,.08,3.3,K.rail);
  ctx.walk(40.6,-107.5,40.6,-100,3)
 },rect(40.6,-132,24,48));yield;
 // A continuous shopfront with individual entries and projecting valances.
 const shops=[[58,-254,29,10,3],[90.5,-253,23,8,2],[130,-254,25,10,2],[109.3,-299.4,68,12,3]];
 for(const [i,[u,v,w,d,n]] of shops.entries()){
  ctx.unit('a21023'+(i+1),()=>{
   const F=ctx.frame(u,v),count=Math.round(w/13),span=w/count,h=n*3.7+.86;
   B(F,0,0,w,d,0,.1,K.stone);
   B(F,0,0,w,d,3.7,h-.75,K.brickLight,237);
   B(F,0,-d/2,w,.3,.1,3.7,K.brick,237);
   swunK_roofCap(F,0,0,w,d,h,K.stone,K.concrete,false);
   for(let k=1;k<n;k++)b(F,0,d/2,w-.7,.19,3.7*k+.7,3.7*k+2.93,K.glass,2);
   for(let j=0;j<=count;j++){
    const p=-w/2+j*span,x=p+span/2,tone=[0xb5422c,0x38675c,0xd69644][(i+j)%3];
    B(F,p,0,.25,d,.1,3.7,K.brick,237);
    b(F,p,d/2,.45,.72,3.7,h-.9,K.stone);
    if(j===count)break;
    entry(F,x,d/2,span,3.7,2.9);
    ctx.walk(u+x,v+d/2,u+x,i===3?-281:-244,3);
    swunK_serviceCounter(F,x,-d/2+1.75,span*.64,.1);
    b(F,x,d/2+.74,span-.09,1.72,3.21,3.37,tone);
    b(F,x,d/2+1.5,span-.09,.15,2.9,3.27,tone);
    fine(()=>{
     for(let k=-4;k<=4;k++)b(F,x+k*span/9,d/2+.72,span/19,1.72,3.36,3.4,K.ivory);
     for(let k=0;k<4;k++){
      const y=.52+k*.56;
      b(F,x,-d/2+.38,span-.9,.68,y,y+.075,K.wood,234);
      for(let t=-4;t<=4;t++)b(F,x+t*span/10,-d/2+.55,.6,.35,y+.08,y+.43,
       [K.gold,K.terracotta,K.steel,0x64905a][(t+k+4)%4])
     }
    })
   }
  },rect(u,v,w,d));yield
 }
 // The fifth hall tapers from its full south frontage to a shorter north
 // edge. The roof, upper walls and the atlas all use the same four corners.
 function canteen(id,u,w,cut){
  const v=-286.6,d=42,L=-w/2,R=w/2,N=-d/2,S=d/2;
  const poly=[[L,N],[R-cut,N],[R,S],[L,S]],F=ctx.frame(u,v);
  ctx.unit(id,()=>{
   const vertex=([x,z],y)=>{const [U,V]=F.pos(x,z);return [U,y,V]};
   function slab(y,tone){
    const [a,c,e,f]=poly.map(p=>vertex(p,y));
    quad(a,f,e,c,tone,7)
   }
   slab(.1,K.stone);slab(13.25,K.concrete);
   for(let i=0;i<4;i++){
    const [x,z]=poly[i],[X,Z]=poly[(i+1)%4],len=hypot(X-x,Z-z);
    const A=ctx.frame(u+(x+X)/2,v+(z+Z)/2,atan2(Z-z,X-x));
    if(i!==2)B(A,0,0,len,.38,.1,4.8,K.brick,237);
    B(A,0,0,len,.44,4.8,14,K.brickLight,237);
    for(let k=0;k<2;k++){
     const y=4.8+k*4.2;
     b(A,0,-.25,len-.85,.13,y+.72,y+3.61,K.glass,2);
     b(A,0,0,len+.15,.89,y,y+.25,K.stone)
    }
    const n=Math.round(len/4.6);
    for(let j=0;j<n;j++)b(A,j*len/n-len/2,-.3,.48,.8,4.8,13.6,K.stone);
    b(A,0,0,len+.2,.8,13.7,14.1,K.ivory)
   }
   entry(F,0,S,w,4.8,6,cut?'五食堂':'六食堂');
   // Interlock the rectangular ceiling strips behind the diagonal fascia.
   const rows=cut?12:1;
   for(let j=0;j<rows;j++){
    const loss=cut*(1-j/rows);
    B(F,-loss/2,N+(j+.5)*d/rows,w-loss,d/rows,4.6,4.83,K.stone)
   }
   if(cut){
    const edge=ctx.frame(u+R-cut/2,v,atan2(d,cut));
    b(edge,0,.69,hypot(cut,d)-.35,1.42,4.61,4.8,K.stone)
   }
   for(const s of sides){
    const x=s*10-cut*.25;
    swunK_diningHall(F,x,2,17,24,.1);
    swunK_serviceCounter(F,x,-14,14,.1);
    for(let i=0;i<4;i++){
     const z=i*6-8;
     b(F,x,z,13,.2,4.42,4.56,K.warmLight,251);
     B(F,s*(w/2-3)-(s>0?cut*.8:0),z,.61,.62,.1,4.6,K.stone)
    }
   }
   ctx.plaza(u,-259,w,12);
   ctx.walk(u,v+S,u,-239,6)
  },poly.map(([x,z])=>[x+u,z+v]))
 }
 canteen('a210235',-23,60,14);yield;
 canteen('a210236',-82.5,47,0);yield;

 // South-facing street numbers. The shorter wings beside Hongxing Avenue
 // leave its full width free, including the verge in front of 汾河苑.
 const dorms=[
  [15,-171.3,-72.8,51,10],[16,-165.5,-134,48,22],[17,-235.9,-72.7,51,11],
  [18,-238,-135,54,22],[19,-239.7,-198.5,52,32],[20,-171.9,-170,50,28],
  [21,-92.5,-72.7,50,12],[22,-28.4,-70.8,51,11],[23,-92.2,-102,52,14],
  [24,-23.2,-135,54,24],[25,-96.2,-203.6,50,30],[26,-27.7,-198.7,54,36],
  [27,-89.3,-161.1,50,30],[28,-168.7,-218.7,50,20]
 ];
 function studentBlock(u,v,w,d,lane){
  const F=ctx.frame(u,v),rise=3.55,z=-d/2+1.9,span=w/4;
  B(F,0,.95,w,d-1.9,0,21.53,K.brick,237);
  swunK_roofCap(F,0,0,w,d,22.35,K.brick,K.concrete,false);
  for(let j=0;j<4;j++){
   const x=(j-1.5)*span;
   swunK_balconyWall(F,x,z,span-.24,6,rise,.1,K.brick,'student');
   for(let k=0;k<6;k++){
    const y=.1+k*rise;
    b(F,x,z-.42,span-.8,.12,y+.39,y+2.94,K.glassDark,2);
    b(F,x+span*.36,z-.89,1.14,.66,y+.5,y+1.27,K.steel);
    fine(()=>{
     for(let t=0;t<3;t++)b(F,x+span*.36,z-1.24,.89,.06,y+.65+t*.18,y+.72+t*.18,K.rail)
    })
   }
  }
  for(let k=0;k<6;k++){
   const y=.1+k*rise;
   b(F,0,z-.95,w,1.9,y,y+.17,K.stone);
   for(const s of sides){
    b(F,s*w*.27,d/2,w*.4,.16,y+.74,y+2.7,K.glass,2);
    b(F,s*w/2,1,.2,d*.47,y+.71,y+2.81,K.glassDark,2)
   }
   b(F,0,d/2,w,.55,y+3.28,y+3.52,K.stone)
  }
  for(let i=-2;i<=2;i++){
   b(F,i*span,z-.95,.39,1.9,.1,21.6,K.brickLight,237);
   b(F,i*span,d/2,.49,.6,.1,21.6,K.brick,237)
  }
  b(F,0,d/2+.34,6,.22,.1,3.1,K.glassDark,2);
  B(F,0,d/2+1,8,2.4,3.08,3.32,K.stone);
  const court=v+d/2+3.2;
  ctx.plaza(u,court,13,5);
  ctx.walk(u,v+d/2+.5,u,lane,3);
  for(const s of sides){
   const x=s*w*.31;
   ctx.lawn(u+x,court,14,4.4);
   ctx.plant(u+x+5*s,court,7.4,(Math.round(u)+s)%2?1:0);
   B(F,x,court-v,1.35,1.35,.08,.78,K.concrete);
   for(const t of sides)B(F,x+t*1.28,court-v,.45,.74,.08,.48,K.stone)
  }
 }
 const access=[-54,-115,-54,-115,-162,-149,-54,-54,-86,-115,-181,-163,-135,-196];
 for(const [no,u,v,w,d] of dorms){
  ctx.unit('a2102'+(25+no),()=>studentBlock(u,v,w,d,access[no-15]),rect(u,v,w,d));yield
 }
 // Connect both bridge ends to the dry paths, never paint path patches
 // across pond water (the bridge itself carries the crossing).
 const routes=[
  [[-270,-54],[46,-54],[46,-72],[66,-72],[66,-79]],
  [[-270,-86],[4,-86],[4,-54]],[[4,-86],[4,-100],[66,-100],[66,-110],[142,-110]],
  [[-270,-115],[24,-115],[24,-164],[68,-164],[68,-109]],
  [[-270,-239],[24,-239],[24,-244],[155,-244]],
  [[-130,-54],[-130,-218],[-116,-236],[-116,-338]],
  [[-239.7,-162],[-203,-162]],[[-203,-149],[-130,-149]],[[-203,-196],[-130,-196]],
  [[-130,-181],[-60,-181]],[[-130,-135],[-60,-135]],[[-60,-163],[12,-163]],
  [[-203,-54],[-203,-239]],[[-60,-54],[-60,-239]],[[12,-100],[12,-239]],
  [[46,-72],[46,-100]],[[68,-142],[74,-142]],[[136,-142],[142,-142]],
  [[142,-109],[142,-244]],[[68,-164],[68,-166],[77,-169],[142,-169]],
  [[40,-318],[40,-244]],[[40,-281],[148,-281],[148,-244]],
  [[142,-109],[155,-109]],[[142,-169],[155,-169]]
 ];
 for(const route of routes)for(let i=1;i<route.length;i++)ctx.walk(...route[i-1],...route[i],3.4);
 for(const [u,v] of [[13,-94],[36,-94],[15,-70],[35,-70]])ctx.plant(u,v,9,1);
 ctx.row(84,-175,135,-175,10,9,1,.25);
 ctx.row(83,-231,134,-231,10,10,0,.3);
 ctx.row(-262,-232,-150,-232,11,9,1,.3);
 ctx.row(-108,-235,4,-235,12,9,2,.3);
 ctx.row(38,-277,135,-277,11,9,1,.22);
 ctx.row(83,-211,133,-211,11,11,0,.28);
 ctx.lawn(109,-202,55,44);
 ctx.walk(82,-202,142,-202,3.6);
 ctx.walk(82,-202,82,-169,3.6);
 ctx.walk(109,-202,109,-244,3.6);
 yield
}
