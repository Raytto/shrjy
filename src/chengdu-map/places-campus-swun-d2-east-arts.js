function* swunD2EastArts(ctx){
 const K=SWUN_PAL,B=swunK_block,b=swunK_box,sides=[-1,1],{PI,cos,sin}=Math;
 const rect=(u,v,w,d)=>sides.flatMap(s=>[[u-s*w/2,v+s*d/2],[u+s*w/2,v+s*d/2]]);
 const point=(F,x,y,z)=>{const [u,v]=F.pos(x,z);return [u,y,v]};
 function entrance(F,z,w,name,h=4.6){
  swunK_openWall(F,0,z,w,.1,h,.24,K.glass,2,[[0,5,.1,3.28]]);
  swunK_openDoorLeaves(F,0,z,5,.1,3.18);
  for(const s of sides){
   for(let j=2.5;j<w/2;j+=2.8)b(F,s*j,z,.12,.42,.1,h,K.steel);
   B(F,s*5.4,z+2,.46,.46,0,3.45,K.stone);
   b(F,s*3.7,z+1.2,2.8,.18,3.32,3.4,K.warmLight,251)
  }
  B(F,0,z+1.25,12,2.8,3.4,3.65,K.stone);
  if(!name)return;
  b(F,0,z+2.58,9,.24,3.49,4.97,K.brickDark,237);
  const [x,v]=F.pos(0,z+2.72);
  sign(name,x,4.24,v,6.2,1.1,0xffe0a1,swunK_frameAngle(F))
 }
 function stack(F,w,d,h,n,body=K.brick){
  B(F,0,0,w,d,4.6,h-.8,body,237);
  swunK_roofCap(F,0,0,w,d,h,body,K.concrete,false);
  const rise=(h-5.4)/(n-1),pitch=w/Math.round(w/4.2);
  for(let j=0;j<n-1;j++){
   const y=4.6+j*rise;
   b(F,0,0,w+.6,d+.6,y,y+.23,K.stone);
   for(const s of sides){
    b(F,0,s*(d/2+.04),w-2,.13,y+.77,y+rise-.36,K.glass,2);
    b(F,s*(w/2+.04),0,.13,d*.6,y+.77,y+rise-.36,K.glassDark,2)
   }
  }
  for(const s of sides)for(let x=-w/2;x<=w/2+.01;x+=pitch){
   b(F,x,s*d/2,.62,.76,4.6,h-.7,body,237);
   if(x<w/2-.01)fine(()=>b(F,x+pitch*.48,s*d/2,.09,.32,4.6,h-.8,K.steel))
  }
 }
 function exhibit(F,x,z,i){
  B(F,x,z,2,2,.1,.84,K.stone);
  for(let j=0;j<5;j++)b(F,x,z,1.36-j*.17,.52,.84+j*.42,1.26+j*.42,
   j%2?K.gold:K.terracotta,3,i+j*.52)
 }
 // Each local south facade looks onto the court.
 const courts=[
  ['心韵楼',337.7,104.6,46,23,4,0],['神韵楼',404,104.6,40,26,6,0],
  ['舞韵楼',404,162,42,28,5,PI],['琴韵楼',337.9,162,50,24,6,PI]
 ];
 for(const [i,[name,u,v,w,d,n,a]] of courts.entries()){
  ctx.unit('a21020'+(i+1),()=>{
   const F=ctx.frame(u,v,a),z=d/2,tone=[K.brick,K.brickLight,K.ivory,K.brickDark][i];
   stack(F,w,d,n*4,n,tone);
   B(F,0,0,w,d,0,.1,i===2?K.wood:K.ivory,i===2?234:7);
   B(F,0,-z,w,.46,.1,4.6,K.brick,237);
   entrance(F,z,w,name);
   for(const s of sides){
    B(F,s*w/2,0,.46,d,.1,4.6,K.brick,237);
    for(let j=-1;j<=1;j++){
     const x=s*w*.29+j*4.6;
     b(F,x,-z+.26,3.55,.14,.83,3.67,K.woodDark,234);
     b(F,x,-z+.36,3.26,.1,1,3.5,[K.gold,K.glass,K.ivory][j+1]);
     b(F,x,-z+.43,1.6,.05,1.31,2.56,tone);
     b(F,x,0,3.3,.22,4.48,4.57,K.warmLight,251)
    }
    if(i===3){
     B(F,s*9,0,3.2,1.35,.1,1.43,K.carbon);
     b(F,s*9,.84,3,.46,.9,1.02,K.ivory);
     fine(()=>{for(let k=-9;k<=9;k++)if(k%7!==0&&k%7!==3)b(F,s*9+k*.14,.76,.07,.24,1.02,1.09,K.carbon)});
     B(F,s*9,1.9,1.6,.54,.1,.57,K.woodDark)
    }else if(i===2){
     b(F,s*(w/2-.29),0,.14,d-3,.3,3.8,0xaec8d0,2);
     swunK_rod(F,s*(w/2-.76),-z+2,0,d-4,1.12,1.12,K.wood)
    }else for(let j=0;j<2;j++)exhibit(F,s*(6+7*j),j*5-2,i+j)
   }
   ctx.walk(u,v+cos(a)*z,u,133,4.6)
  },rect(u,v,w,d));yield
 }
 function truss(u,v,len,a){
  const F=ctx.frame(u,v,a),n=Math.ceil(len/3.6),step=len/n;
  for(const y of [7.6,11.3])B(F,0,0,len,4.4,y,y+.3,K.steel);
  for(const s of sides){
   B(F,0,s*2,len,.15,7.9,11.3,K.glass,2);
   b(F,s*(len/2-.18),0,.6,5.0,7.4,11.8,K.steel,3);
   for(let j=0;j<n;j++){
    const x=j*step-len/2;
    b(F,x,s*2,.17,.38,7.8,11.4,K.steel);
    rod(point(F,x,j%2?8:11.2,s*2.13),point(F,x+step,j%2?11.2:8,s*2.13),.087,K.steel,3)
   }
  }
 }
 ctx.unit('a210205',()=>truss(372.35,104.6,23.3,0));yield;
 ctx.unit('a210206',()=>truss(404,132.8,30.4,PI/2));yield;
 ctx.unit('a210207',()=>truss(372.95,162,20.1,0));yield;
 ctx.unit('a210208',()=>{
  const F=ctx.frame(370.8,133),[x,z]=F.pos(0,0);
  ctx.plaza(370.8,133,112,28);
  const path=a=>[370.8+24.5*cos(a),133+11.5*sin(a)];
  for(let i=0;i<24;i++)ctx.walk(...path(i*PI/12),...path((i+1)*PI/12),3);
  for(let i=-4;i<=4;i++)ctx.lawn(370.8,133+i*2.1,42*Math.sqrt(1-(i/5)**2),2.1);
  ring(x,z,.08,0,22,K.green,10,48,.47);
  ring(x,z,.086,22,27,0xdac6a4,7,48,.47);
  ring(x,z,.09,26.6,27,K.brickDark,7,48,.47);
  B(F,0,0,5,3,.08,.62,K.concrete);
  const loop=(i,s)=>point(F,2*cos(i)+s*.9*sin(i),3.6+3*sin(i),s*(.51+cos(i)));
  for(const s of sides){
   for(let i=0;i<32;i++)rod(loop(i*PI/16,s),loop((i+1)*PI/16,s),.18,s>0?K.gold:K.terracotta,3,6);
   for(const t of sides){
    B(F,s*24,t*9,5,.7,.08,.55,K.wood,234);
    ctx.plant(370.8+s*20,133+t*10,7,s*t>0?1:0)
   }
  }
  for(const u of [337.8,404])ctx.walk(u,133,370.8+Math.sign(u-370)*26,133,4)
 });yield;
 // Raked stalls roof and tall stage house share a glazed foyer with the studio.
 ctx.unit('a210209',()=>{
  const F=ctx.frame(348,35);
  B(F,0,0,54,36,.02,.1,K.stone);
  B(F,0,-6,54,24,.1,10.5,K.brickDark,237);
  B(F,0,-12.5,36,11,10.5,15.7,K.brick,237);
  b(F,0,-12.5,36.6,11.5,15.7,16,K.stone);
  const A=point(F,-27,14.6,-7),C=point(F,27,10.5,6);
  quad(A,point(F,-27,10.5,6),C,point(F,27,14.6,-7),K.steel,3);
  for(const s of sides){
   const u=s*27;
   quad(point(F,u,10.5,-7),point(F,u,14.6,-7),point(F,u,10.5,6),null,K.brick,237);
   swunK_openWall(F,u,12,12,.1,10.5,.36,K.brick,237,s>0?[[0,4,.1,4]]:[],'z');
   for(let i=0;i<6;i++)b(F,s*(5+i*1.7),6.3,.42,.65,.1,10.5,K.wood,234)
  }
  fine(()=>{for(let i=-12;i<=12;i++)rod(point(F,i*2,14.64,-7),point(F,i*2,10.54,6),.06,K.ivory,3)});
  B(F,0,12,54,12,10.2,10.5,K.stone);
  entrance(F,18,54,'新星剧场',10.2);
  swunK_serviceCounter(F,-15,9,8,.1);
  for(const y of [4.9,7.6])b(F,0,18,54,.55,y,y+.2,K.steel);
  ctx.walk(348,53,348,62.7,9)
 },rect(348,35,54,36));yield;
 ctx.unit('a210210',()=>{
  const F=ctx.frame(386,37);
  B(F,0,0,22,32,0,.1,K.concrete);
  B(F,0,-16,22,.4,.1,9,K.brick,237);
  B(F,11,0,.4,32,.1,9,K.glass,2);
  B(F,-11,-6,.36,20,.1,9,K.brick,237);
  swunK_openWall(F,-11,10,12,.1,9,.38,K.brick,237,[[0,4,.1,4]],'z');
  entrance(F,16,22,null,9);
  B(F,0,0,22,32,9,9.3,K.glass,2);
  for(let i=-3;i<=3;i++)b(F,i*3.5,0,.25,32,8.6,9.4,K.steel);
  for(const s of sides)for(let j=0;j<3;j++)exhibit(F,s*5,j*8-10,j);
  ctx.walk(386,53,386,62.7,5)
 },rect(386,37,22,32));yield;
 ctx.unit('a210211',()=>{
  const F=ctx.frame(454,30);
  stack(F,60,40,14,3);
  B(F,0,0,60,40,0,.1,K.ivory);
  B(F,0,-20,60,.4,.1,4.6,K.brick,237);
  entrance(F,16,20,'四食堂');
  for(const s of sides){
   B(F,s*30,0,.4,40,.1,4.6,K.brick,237);
   B(F,s*10,18,.3,4,.1,4.6,K.glass,2);
   B(F,s*20,20,20,.32,.1,4.6,K.glass,2);
   swunK_diningHall(F,s*14,-1,22,24,.1);
   swunK_serviceCounter(F,s*14,-16,15,.1);
   for(let i=0;i<4;i++)b(F,s*14,-8+i*5,16,.22,4.4,4.55,K.warmLight,251)
  }
  ctx.plaza(454,54,42,8);
  ctx.walk(454,48,454,62.7,7)
 },rect(454,30,60,40));yield;
 function utility(u,v,w,d,h){
  const F=ctx.frame(u,v);
  B(F,0,0,w,d,0,h-.68,K.brickDark,237);
  swunK_roofCap(F,0,0,w,d,h,K.brick,K.concrete,false);
  for(const s of sides){
   b(F,0,s*d/2,w*.8,.24,.43,h-1.4,K.carbon);
   fine(()=>{for(let y=.55;y<h-1.4;y+=.33)b(F,0,s*(d/2+.17),w*.82,.23,y,y+.09,K.rail)})
  }
  b(F,0,d/2+.32,2.7,.12,.08,2.9,K.steel)
 }
 ctx.unit('a210212',()=>utility(417.8,41.4,8.4,6.3,4.2));yield;
 ctx.unit('a210213',()=>utility(383.3,8.1,21,5,6.2));yield;
 ctx.unit('a210214',()=>utility(472.8,282.7,12.6,10.4,8.6));yield;
 // 艺韵轩、伊景苑、佳韵苑. A paired return leaves the south court open.
 const dorms=[[478,104.2],[496.3,178.8],[520.2,253.5]];
 for(const [i,[u,v]] of dorms.entries()){
  ctx.unit('a21021'+(i+5),()=>{
   const F=ctx.frame(u,v),rise=3.5;
   B(F,0,-16,58,14,0,21.2,K.brick,237);
   swunK_roofCap(F,0,-16,58,14,22,K.brick,K.concrete,false);
   ctx.lawn(u,v+8,31,32);
   ctx.walk(u,v+27,u,v-8.5,4);
   for(const s of sides){
    B(F,s*22,7,14,32,0,21.2,K.brickLight,237);
    swunK_roofCap(F,s*22,7,14,32,22,K.brick,K.concrete,false);
    const side=ctx.frame(u+s*15,v+7,-s*PI/2);
    for(let j=-1;j<=1;j++)swunK_balconyWall(side,j*10,0,9.7,6,rise,.08,K.brick,'student');
    for(let j=0;j<6;j++){
     const y=j*rise;
     b(F,s*22,7,14.35,32.26,y,y+.21,K.stone);
     b(F,s*29,7,.18,28,y+.82,y+2.66,K.glass,2);
     b(F,s*22,23.06,10,.18,y+.82,y+2.66,K.glass,2);
     b(F,s*14,-23.06,25,.18,y+.82,y+2.66,K.glass,2);
     b(F,s*14.12,7,.65,.66,y+.51,y+1.17,K.steel);
     b(side,0,-.96,30,1.9,y,y+.14,K.stone)
    }
    for(const x of [-15,-5,5,15])b(side,x,-.9,.35,2,0,21.2,K.stone);
    for(const j of [5,15,25])b(F,s*j,-23,.6,.7,0,21.2,K.brick,237);
    ctx.row(u+s*10,v-3,u+s*10,v+18,8,8,s>0?1:0);
    B(F,s*6,14,3,.7,0,.53,K.concrete)
   }
   b(F,0,-8.9,9,.24,.12,3.2,K.glassDark,2);
   B(F,0,-7.7,11,3,3.2,3.55,K.stone);
   if(i===2){
    ctx.walk(u,v+27,487,v+27,4);
    ctx.walk(487,v+27,482,274,4);
    ctx.walk(482,274,432,274,4);
    ctx.walk(472.8,274,472.8,277,3)
   }else ctx.walk(u,v+27,432,v+27,4)
  });yield
 }
 ctx.walk(295,62.7,477,62.7,8,0x777878);
 ctx.walk(432,62.7,432,274,5);
 ctx.walk(295,133,315,133,4);
 ctx.walk(300,62.7,300,203,4);
 ctx.walk(426.5,133,432,133,4);
 ctx.walk(370.8,62.7,370.8,120.8,4);
 ctx.walk(370.8,145,370.8,203,4);
 ctx.walk(295,203,432,203,6);
 ctx.walk(370.8,203,370.8,222,4);
 ctx.walk(310,222,432,222,4);
 ctx.row(305,74,416,74,13,11,0);
 ctx.row(305,194,414,194,13,10,1);
 ctx.lawn(368,241,122,27);
 ctx.unit('a210218',()=>{
  for(let j=0;j<7;j++){
   const u=315+17*j,F=ctx.frame(u,233+2*sin(j));
   B(F,0,0,4,1.7,0,.36,K.concrete);
   B(F,0,0,3.2,1.1,.36,1.78+.34*cos(j),0x957567,7,.12*sin(j));
   ctx.plant(u+5,239,10+j%3,j%2?2:1);
   ctx.plant(u-4,247,8,0)
  }
 });yield
}
