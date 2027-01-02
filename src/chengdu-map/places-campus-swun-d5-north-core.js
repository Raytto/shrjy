function* swunD5NorthCore(ctx){
 const K=SWUN_PAL,PI=Math.PI,sides=[-1,1];
 const wall=(F,x,z,w,d,lo,hi,tone=K.brick,mat=237)=>swunK_block(F,x,z,w,d,lo,hi,tone,mat);
 const bar=(F,x,z,w,d,lo,hi,tone=K.stone,mat=7,a=0)=>swunK_box(F,x,z,w,d,lo,hi,tone,mat,a);
 const floor=(F,x,z,w,d,y,tone=K.stone)=>swunK_block(F,x,z,w,d,y-.08,y,tone,7);
 const rail=(F,x,z,dx,dz,y0,y1)=>swunK_rod(F,x,z,dx,dz,y0,y1,K.rail);
 const rect=(u,v,w,d)=>[[u-w/2,v-d/2],[u+w/2,v-d/2],[u+w/2,v+d/2],[u-w/2,v+d/2]];
 const ellipsePts=(cx,cz,rx,rz,n=24)=>Array.from({length:n},(_,i)=>{
  const a=i*PI*2/n;return [cx+rx*Math.cos(a),cz+rz*Math.sin(a)]
 });
 const warmLights=(F,pts,y)=>fine(()=>{for(const [x,z] of pts)bar(F,x,z,.9,.24,y-.08,y,K.warmLight,251)});
 const guardLine=(F,x,z,w,d,y)=>{
  const [X,Z]=F.pos(x,z);hit(X,Z,w||.1,d||.1,y,y+1.06,swunK_frameAngle(F));
  fine(()=>{
   const alongX=w>=d,len=Math.max(w,d),n=Math.max(2,Math.round(len/1.4));
   rail(F,alongX?x-w/2:x,alongX?z:z-d/2,alongX?w:0,alongX?0:d,y+1.02,y+1.02);
   rail(F,alongX?x-w/2:x,alongX?z:z-d/2,alongX?w:0,alongX?0:d,y+.54,y+.54);
   for(let i=0;i<=n;i++){const t=i/n-.5;rail(F,alongX?x+t*w:x,alongX?z:z+t*d,0,0,y,y+1.04)}
  })
 };
 // Split the sill and transom at doors so no trim crosses an open passage.
 const glazedEntry=(F,x,z,length,y,top,opening,n,axis='x')=>{
  const span=(length-opening)*.5;
  for(const s of sides){
   const offset=s*(opening+span)*.5;
   swunK_openWindowWall(F,x+(axis==='x'?offset:0),z+(axis==='z'?offset:0),span,y,top,.5,K.brick,237,n,1,.52,axis)
  }
  wall(F,x,z,axis==='x'?opening:.5,axis==='z'?opening:.5,y+3.5,top,K.brick)
 };
 // A local tangent frame for each bay. Positive depth points outwards.
 const arcBay=(F,rx,rz,a,b)=>{
  const x=rx*Math.cos(a),z=rz*Math.sin(a),dx=rx*Math.cos(b)-x,dz=rz*Math.sin(b)-z;
  const len=Math.hypot(dx,dz),yaw=Math.atan2(dz,dx);
  const pos=(u,v)=>[x+dx*.5+(dx*u+dz*v)/len,z+dz*.5+(dz*u-dx*v)/len];
  const panel=(u,v,w,d,lo,hi,tone,mat=3,solid=false)=>{
   const [X,Z]=pos(u,v);
   (solid?swunK_block:swunK_box)(F,X,Z,w,d,lo,hi,tone,mat,yaw)
  };
  return {len,pos,panel}
 };
 const ellipsePlate=(F,cx,cz,rx,rz,y,n=24,tone=K.stone,solid=false)=>{
  const q=F.pos(cx,cz);
  for(let i=0;i<n;i++){
   const a=i*PI*2/n,b=(i+1)*PI*2/n;
   const A=F.pos(cx+rx*Math.cos(a),cz+rz*Math.sin(a));
   const B=F.pos(cx+rx*Math.cos(b),cz+rz*Math.sin(b));
   const cr=(A[0]-q[0])*(B[1]-q[1])-(A[1]-q[1])*(B[0]-q[0]);
   const p1=cr<0?A:B,p2=cr<0?B:A;
   quad([q[0],y,q[1]],[p1[0],y,p1[1]],[p2[0],y,p2[1]],null,tone,7)
  }
  if(solid){
   const [X,Z]=F.pos(cx,cz);
   hit(X,Z,rx*2,rz*2,y-.12,y,swunK_frameAngle(F),true)
  }
 };
 const foldedRidges=(u,v,ridges)=>{
  const tones=[0x91b458,0x689146,0x4b7236];
  const F=ctx.frame(u,v);
  for(const [a,b,c,[px,pz,h]] of ridges){
   const area=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
   const corners=area<0?[a,b,c]:[a,c,b];
   const [PX,PZ]=F.pos(px,pz),peak=[PX,h,PZ];
   for(let i=0;i<3;i++){
    const [x0,z0]=corners[i],[x1,z1]=corners[(i+1)%3];
    const [A,B]=F.pos(x0,z0),[C,D]=F.pos(x1,z1);
    quad([A,.26,B],[C,.26,D],peak,null,tones[i],10);
    quad([A,.055,B],[A,.26,B],[C,.26,D],[C,.055,D],0x9c4d33,237);
    rod([A,.27,B],peak,.085,0xe4dfd3,7)
   }
   hit(PX,PZ,1.8,1.2,0,h*.85)
  }
 };

 // ---- North Library Main Wing (S-tier 4F + 3-story open atrium + 4F north balcony) ----
 // Footprint: u in [56, 158], v in [1, 35] (strictly south of tunnel cut v <= -14.2)
 const libraryMain=()=>{
  const F=ctx.frame(107,18),w=102,d=34,fh=4.5,y0=.08;
  const hw=w/2,hd=d/2;
  floor(F,0,0,w,d,y0,0xd8cfc0);
  // Perimeter walls 1F..4F with open daylight reading windows & wide doorways.
  for(let k=0;k<4;k++){
   const y=y0+k*fh,top=y+fh-.08;
   // South & north walls: open daylight windows with warm ivory inner trim.
   for(const side of sides){
    const z=side*(hd-.3);
    if(k===(side>0?0:3))glazedEntry(F,0,z,w,y,top,side>0?8.2:4.8,5);
    else swunK_openWindowWall(F,0,z,w,y,top,.5,K.brick,237,10)
   }
   // West wall joining One-Stop Service Hall: 1F open 8m passage.
   swunK_openWall(F,-hw+.3,0,d-1.2,y,top,.6,0xede6d8,0,k===0?[[0,8,y,y+3.4]]:[],'z');
   // East wall joining East Rotunda: 1F-3F open 12m wide passage; 4F terrace access.
   if(k<3)swunK_openWall(F,hw-.3,0,d-1.2,y,top,.6,0xede6d8,0,[[0,12,y,y+3.8]],'z');
   else{
    swunK_openWall(F,hw-.3,0,d-1.2,y,top,.6,0xede6d8,0,[[-1,4.6,y,y+3.36]],'z');
    swunK_openDoorLeaves(F,hw,-1,4.6,y,3.36,1,'z');
    floor(F,hw-.28,-1,1.1,4.6,y);
    for(const s of sides)bar(F,hw+.04,s*7-1,.14,5.4,y+.94,y+3.6,K.glass,2)
   }
  }
  // East wall exposed flanks north & south of East Rotunda.
  for(const pz of [-16.5,-11.7,-6.8,6.2,11.4,16.5])bar(F,hw-.12,pz,.72,.62,y0,y0+4*fh,K.brick,237);
  for(let k=0;k<3;k++){
   const y=y0+k*fh;
   for(const wz of [-14.1,-9.25,8.8,13.95]){
    bar(F,hw+.04,wz,.14,3.1,y+.95,y+3.65,K.glass,2);
    bar(F,hw+.10,wz,.26,3.35,y+.78,y+.96,K.stone,7);
    fine(()=>bar(F,hw+.08,wz,.09,.08,y+.95,y+3.65,K.steel,3))
   }
   for(const [bz,bw] of [[-11.65,9.7],[11.35,10.3]])bar(F,hw+.06,bz,.18,bw,y+fh-.26,y+fh-.04,K.stone,7)
  }
  swunK_openDoorLeaves(F,0,hd-.2,8.0,y0,3.4,1,'x');
  swunK_openDoorLeaves(F,0,-hd+.2,4.4,y0+3*fh,3.0,-1,'x');
  // Main south entrance canopy and supporting brick piers.
  bar(F,0,hd+1.8,14,3.6,3.7,4.05,K.stone,7);
  for(const s of sides)wall(F,s*5.8,hd+2.9,.6,.6,0,3.7,K.brick,237);

  // Double-run main staircase climbing smoothly 1F(.08) -> 2F(4.58) -> 3F(9.08) -> 4F(13.58).
  // Hole: x in [29.3, 34.7], z in [-3.45, 3.05] (entry/exit on south side z > 3.05).
  swunK_doubleStair(F,32,3.0,5.2,10.4,fh,3,y0);
  // 2F, 3F & 4F floor slabs: 7 non-overlapping blocks leaving central atrium [-18..8, -9..9] & stairwell open.
  for(const k of [1,2,3]){
   const y=y0+k*fh;
   floor(F,-34.3,0,32.6,33.2,y,0xd8cfc0);       // x: -50.6..-18
   floor(F,-5,-12.8,26,7.6,y,0xd8cfc0);         // atrium north
   floor(F,-5,12.8,26,7.6,y,0xd8cfc0);          // atrium south
   floor(F,18.65,0,21.3,33.2,y,0xd8cfc0);       // x: 8..29.3
   floor(F,32,-10.025,5.4,13.15,y,0xd8cfc0);    // stair north
   floor(F,32,9.825,5.4,13.55,y,0xd8cfc0);      // stair south
   floor(F,42.65,0,15.9,33.2,y,0xd8cfc0);       // x: 34.7..50.6
   // Proud warm wood fascia around atrium void to stop coplanar Z-fighting.
   bar(F,-5,-9,26.2,.24,y-.12,y+.06,K.wood,234);
   bar(F,-5,9,26.2,.24,y-.12,y+.06,K.wood,234);
   bar(F,-18,0,.24,18.2,y-.12,y+.06,K.wood,234);
   bar(F,8,0,.24,18.2,y-.12,y+.06,K.wood,234);
   // Atrium safety guardrails (all 4 sides around x=[-18,8], z=[-9,9]).
   guardLine(F,-5,-9,26,.1,y);
   guardLine(F,-5,9,26,.1,y);
   guardLine(F,-18,0,.1,18,y);
   guardLine(F,8,0,.1,18,y);
   // Stairwell guardrails on N/W/E (south open for stepping in/out).
   guardLine(F,32,-3.45,5.4,.1,y);
   guardLine(F,29.3,-.2,.1,6.5,y);
   guardLine(F,34.7,-.2,.1,6.5,y)
  }
  // 4F North Balcony overlooking Pomegranate Seed Plaza & Antique Viewing Gate (v in [-2, 1]).
  floor(F,0,-18.5,84,3.0,y0+3*fh,0xd8cfc0);
  guardLine(F,0,-20.0,84,.12,y0+3*fh);
  for(const s of sides)guardLine(F,s*42,-18.5,.12,3.0,y0+3*fh);
  // Roof cap at y = 18.08 with OPEN daylight atrium skylight & slim steel trusses.
  const topY=y0+4*fh;
  floor(F,-34.3,0,32.6,33.2,topY,K.concrete);
  floor(F,-5,-12.8,26,7.6,topY,K.concrete);
  floor(F,-5,12.8,26,7.6,topY,K.concrete);
  floor(F,29.3,0,42.6,33.2,topY,K.concrete);
  fine(()=>{for(let i=-3;i<=3;i++)bar(F,-5+i*3.8,0,.18,18,topY+.02,topY+.22,K.steel,3);for(const sz of [-6,0,6])bar(F,-5,sz,26,.14,topY+.02,topY+.18,K.steel,3)});
  // Keep the roof opening clear. The four upstands sit on the perimeter slabs.
  for(const s of sides){
   wall(F,0,s*(hd-.2),w,.4,topY-.1,topY+.62,K.brick);
   wall(F,s*(hw-.2),0,.4,d-.8,topY-.1,topY+.62,K.brick);
   bar(F,0,s*(hd-.2),w+.14,.54,topY+.62,topY+.73,K.stone);
   bar(F,s*(hw-.2),0,.54,d-.8,topY+.62,topY+.73,K.stone)
  }
  bar(F,0,-19.88,84,.32,13.22,13.59,K.ivory);
  for(let i=-4;i<=4;i++)bar(F,i*10,-18.45,.34,3.1,13.06,13.52,K.stone);

  // 1F Lobby full-height grounded stone & walnut cultural wall (y=0 to 2F slab beam, zero floating).
  wall(F,-18.0,0,.85,11.2,0,y0+fh-.08,0xede6d8,0);
  bar(F,-17.9,0,1.16,11.6,0,y0+.42,0x52575c,7);
  for(const sz of [-5.4,5.4]){
   wall(F,-17.8,sz,.72,.72,0,y0+fh,K.stone,7);
   bar(F,-17.8,sz,.88,.88,0,y0+.46,0x464a4f,7)
  }
  bar(F,-17.52,0,.14,9.2,y0+.42,y0+fh-.22,K.woodDark,234);
  F.label('图书馆',-17.40,0,5.2,2.65,1.25,0xf5d276,-PI/2);
  swunK_serviceCounter(F,-6,0,10,y0);
  for(const x of [-42,-34,-26,18,24,41])swunK_readingTable(F,x,11,y0,true);
  for(const x of [-42,-34,-26,18,24])swunK_readingTable(F,x,-11,y0,false);
  for(const x of [-40,-31,-22,3,18,24])swunK_bookshelf(F,x,-6.5,y0,x+50);
  for(const x of [-40,-31,-22,3])swunK_bookshelf(F,x,6.5,y0,x+70);
  for(const x of [16,21]){wall(F,x,-9,3.0,3.0,y0,topY-.2,0xede6d8,0);bar(F,x,-7.42,2.2,.14,y0,y0+2.6,0x2b4557,3)}
  // 2F, 3F, 4F reading stacks & grounded tables wrapping the sunlit 3-story open atrium.
  const B=ctx.frame(107,18,PI);
  for(const k of [1,2,3]){
   const y=y0+k*fh;
   for(const x of [-44,-36,-28,-22]){swunK_bookshelf(B,-x,10,y,k*7+x+48);for(const z of [0,10])swunK_bookshelf(F,x,z,y,k*7+x+48)}
   for(const x of [-38,-26,19,41])swunK_readingTable(F,x,13.0,y,k===1);
   for(const x of [-38,-26,19,41])swunK_readingTable(F,x,-12.5,y,true);
   if(k===1){
    for(const z of [-4,4])swunK_readingTable(F,14,z,y,true);
    for(const z of [-5,5])swunK_bookshelf(F,22,z,y,k*13+(z>0?4:0))
   }
   if(k<3)for(const x of [-10,0])swunK_bookshelf(B,-x,12.5,y,k*11+x+12);
   warmLights(F,[[-40,-12],[-25,-12],[-5,-12],[18,-12],[40,-12],[-40,12],[-25,12],[-5,12],[18,12],[40,12]],y+fh-.15)
  }
  warmLights(F,[[-38,-8],[-20,-8],[0,-8],[20,-8],[40,-8],[-38,8],[-20,8],[0,8],[20,8],[40,8]],y0+fh-.15);
  // South and north cornice plaques.
  bar(F,0,hd+.51,7.2,1.04,9.2,10.9,0x3a2e27,3);
  F.label('图书馆',0,hd+1.05,5.8,10.05,1.25,0xf5d276,0);
  bar(F,0,-hd-.22,7.2,.46,9.2,10.9,0x3a2e27,3);
  F.label('图书馆',0,-hd-.46,5.8,10.05,1.25,0xf5d276,PI)
  // Keep glazing, cap stones and reveals on the same grid as the masonry.
  for(const side of sides)for(let k=0;k<4;k++){
   const y=y0+k*fh,z=side*(hd-.025);
   const halfGap=k===(side>0?0:3)?(side>0?4.1:2.4):0;
   const bay=(hw-halfGap)/5,pane=(bay-.6)*.5;
   for(const dir of sides)for(let i=0;i<5;i++){
    const x=dir*(halfGap+(i+.5)*bay);
    for(const t of sides){
     const px=x+t*(pane+.18)*.5;
     bar(F,px,z,pane+.04,.12,y+1,y+3.91,0x698594,2);
     bar(F,px,z+side*.08,.075,.09,y+1,y+3.91,K.steel,3)
    }
    bar(F,x,z+side*.09,bay-.34,.10,y+2.92,y+3.0,K.rail,3);
    bar(F,x,z+side*.12,bay-.34,.36,y+.88,y+1,K.stone);
    bar(F,x,z+side*.15,.23,.42,y+1,y+3.91,K.ivory);
    bar(F,x,z+side*.035,bay-.34,.20,y+3.84,y+3.96,K.steel,3)
   }
   if(side>0){
    for(let i=-2;i<=2;i++)if(i||k)bar(F,i*10.2,hd+.32,.92,.8,y,y+fh,K.ivory);
    bar(F,0,hd+.25,41.6,.74,y+3.86,y+fh,K.ivory)
   }
  }
 };

 // The three-storey east hall ends at the main wing's east wall, u = 158.
 const eastX=17.2,eastZ=14.2,arcEnd=Math.acos(-10/eastX),bays=32;
 const eastArc=Array.from({length:bays+1},(_,i)=>{
  const a=(2*i/bays-1)*arcEnd;
  return [168+eastX*Math.cos(a),17+eastZ*Math.sin(a)]
 });
 const libraryRotunda=()=>{
  const F=ctx.frame(168,17),y0=.08,fh=4.5,roof=y0+3*fh;
  const frame=0x364a56,soffit=0xe9e6dd;
  // A clipped fan gives the terrace and the reading floors the same straight joint.
  for(let k=0;k<=3;k++){
   const y=y0+k*fh;
   for(let i=0;i<bays;i++){
    const [x,z]=ctx.at(...eastArc[i]),[X,Z]=ctx.at(...eastArc[i+1]),[u,v]=F.pos(-10,0);
    quad([u,y,v],[X,y,Z],[x,y,z],null,k===3?0xb7b6b0:0xd8cfc0,7);
    if(k)quad([u,y-.08,v],[x,y-.08,z],[X,y-.08,Z],null,soffit,0)
   }
   for(let i=-14;i<14;i++){
    const z=i+.5,end=eastX*Math.sqrt(1-(z/eastZ)**2);
    hit(...F.pos((end-10)/2,z),end+10,1,y-.08,y)
   }
   if(k&&k<3)for(const a of [-.9,0,.9])swunK_readingTable(F,5.8*Math.cos(a),5.8*Math.sin(a),y,true);
   if(k<3)warmLights(F,[[2,-5],[5,0],[2,5],[-4,0]],y+fh-.15)
  }
  for(let i=0;i<bays;i++){
   const a=(2*i/bays-1)*arcEnd,b=(2*(i+1)/bays-1)*arcEnd;
   const {len,pos,panel}=arcBay(F,eastX,eastZ,a,b);
   const entry=i>=14&&i<18,cheek=i<4||i>=28;
   // Recessed entrance glazing, deep continuous podium and a free-standing colonnade.
   if(!entry)panel(0,-.12,len+.05,.24,y0,4.03,cheek?K.brick:0x304a58,cheek?237:2,true);
   else panel(0,-.12,len+.04,.18,3.32,4.03,frame);
   if(!entry)panel(-len/2,0,.09,.15,y0,4.02,frame);
   panel(0,.94,len+.48,2.46,4.02,4.74,soffit,7);
   panel(0,2.17,len+.45,.09,4.08,4.15,K.rail);
   if(Math.abs(i-16)%3===2){
    const p=F.pos(...pos(-len/2,1.72));
    drum(...p,.04,4.03,.34,.31,0xfffcf3,0,12);
    drum(...p,.04,.24,.4,.38,K.stone,7,12);
    diskHit(...p,.33,0,4.03)
   }
   // Two floors behind one blue-silver curtain, without an opaque belt at 3F.
   if(cheek)panel(0,0,len+.05,.36,4.74,roof,K.brick,237,true);
   else{
    const pane=[0x97b6d4,0xacc9e2,0xa2c1df,0xb3cde1][i%4];
    panel(0,0,len+.025,.14,4.74,roof,pane,2,true);
    panel(-len/2,.096,.09,.14,4.73,roof,frame);
    fine(()=>{
     panel(-len/2,.17,.035,.035,4.75,roof,K.steel);
     for(let j=1;j<8;j++){
      const y=4.74+j*(roof-4.74)/8;
      panel(0,.109,len+.03,.06,y-.03,y+.03,frame)
     }
     if(i%4===1)panel(0,.25,len-.1,.52,12.28,12.37,frame)
    });
    if(i>=14&&i<18){
     panel(0,.09,len+.06,.16,7.42,10.86,0xd9d6ce,7);
     panel(0,.18,len+.06,.04,7.42,7.48,K.steel);
     panel(0,.18,len+.06,.04,10.80,10.86,K.steel);
     if(i===14)panel(-len/2,.11,.06,.18,7.42,10.86,K.steel);
     if(i===17)panel(len/2,.11,.06,.18,7.42,10.86,K.steel)
    }
   }
   panel(0,.66,len+.4,1.86,roof-.28,roof+.04,0x343f49);
   panel(0,1.59,len+.38,.11,roof-.07,roof+.1,K.steel);
   panel(0,-.13,len+.06,.24,roof,roof+.88,soffit,7,true);
   panel(0,-.13,len+.08,.32,roof+.88,roof+.96,frame)
  }
  swunK_openDoorLeaves(F,eastX-.56,0,3.96,y0,3.35,1,'z');
  for(const s of sides){
   wall(F,eastX-.34,s*3.8,.54,.4,y0,4.04,K.ivory,0);
   wall(F,eastX-.58,s*2.85,.18,1.76,y0,3.34,0x293e4b,2);
   for(const z of [2,2.91,3.65])bar(F,eastX-.45,s*z,.12,.09,y0,3.38,frame,3);
   bar(F,eastX-.46,s*2.85,.08,1.76,2.43,2.53,frame,3)
  }
  bar(F,eastX-.54,0,.28,7.5,3.32,4.04,0x293b48,2);
  // Slim display nestled onto the curved limestone surround.
  bar(F,17.24,0,.44,5.24,7.66,10.62,0x3b444d,3);
  bar(F,17.48,0,.06,5.14,7.72,10.56,0x222931,3);
  F.label('图书馆',17.54,0,3.25,9.14,.82,0xe7d4ae,-PI/2);
  swunK_readingTable(F,2,5,y0,true);
  swunK_readingTable(F,2,-5,y0,true);
  ctx.plaza(194,17,28,34,0,0xb9b4ae);
  for(let i=0;i<3;i++){
   const x=19.75-i*.48,y=.16+.1*i;
   wall(F,x,0,.48,16+i*.55,.07,y,0xb1ada9,7);
   bar(F,x+.23,0,.04,16+i*.55,y-.035,y,0x65686a)
  }
  floor(F,17.58,0,1.94,15,.36,0xb1ada9);
  floor(F,16.3,0,.62,3.96,.22,0xb1ada9);
  for(const v of [2,10,24,32])patch(...ctx.at(198,v),19,.19,.077,0x994d3d,7);
  for(const u of [194,203])patch(...ctx.at(u,17),.18,33,.078,0x994d3d,7);
  ctx.plaza(208,6,12,6,0,0xcac6bc);
  ctx.walk(189,12,208,6,3.6,0xcac6bc);ctx.walk(199,8.8,199,-6.4,3.6,0xcac6bc)
 };

 // ---- West 1F One-Stop Student Community Service Centre (u in [26, 56], v in [1, 35]) ----
 const serviceHall=()=>{
  const F=ctx.frame(41,18),w=30,d=34,fh=4.5,y0=.08;
  floor(F,0,0,w,d,y0,0xd8cfc0);
  // 1F open daylight south & west walls; warm ivory north wall behind oak slat feature wall.
  glazedEntry(F,0,16.7,w,y0,y0+fh-.08,7.6,3);
  swunK_openWall(F,0,-16.7,w,y0,y0+fh-.08,.55,0xede6d8,0,[],'x');
  swunK_openWall(F,14.7,0,d-1.1,y0,y0+fh-.08,.55,0xede6d8,0,[[0,8.0,y0,y0+3.4]],'z');
  glazedEntry(F,-14.7,0,d-1.1,y0,y0+fh-.08,6.2,3,'z');
  swunK_openDoorLeaves(F,0,16.7,7.4,y0,3.2,1,'x');
  swunK_openDoorLeaves(F,-14.4,0,6.0,y0,3.1,-1,'z');
  for(const z of [-11,-4,4,11]){wall(F,-17.8,z,.7,.7,0,fh,K.brick,237);bar(F,-17.8,z,.9,.9,0,.45,K.stone,7)}
  // Upper 2F..4F wing masses flush with Main Library roofline, with recessed window bays.
  wall(F,0,0,w,d,y0+fh,y0+4*fh,K.brick,237);
  swunK_roofCap(F,0,0,w,d,y0+4*fh+.8,K.brick,K.stone,false);
  fine(()=>{
   for(let k=1;k<4;k++){
    const y=y0+k*fh;
    for(const oz of [-10,0,10]){bar(F,-15.08,oz,.14,7.4,y+.85,y+3.45,K.glass,2);bar(F,-15.16,oz,.32,7.8,y+.65,y+.85,K.stone,7)}
   }
  });
  // Burgundy entrance fascia above south doorway.
  bar(F,0,17.35,14.2,.32,3.55,4.68,0x661d2e,3);
  F.label('一站式学生社区综合服务中心',0,17.56,12.6,4.12,.76,0xffebbf,0);
  // Warm oak vertical slat feature wall + reused interior sign behind counter.
  bar(F,0,-16.25,24,.18,y0,y0+fh-.2,0xede6d8,0);
  fine(()=>{for(let i=-14;i<=14;i++)bar(F,i*.75,-16.05,.18,.18,y0,y0+fh-.2,K.wood,234)});
  bar(F,0,-15.9,14.8,.16,2.75,3.78,0x661d2e,3);
  F.label('一站式学生社区综合服务中心',0,-15.75,13.0,3.26,.72,0xffebbf,0);
  // Real service hall counters, legged waiting benches, bright ivory ceiling & lighting.
  bar(F,0,0,w-1.2,d-1.2,y0+fh-.2,y0+fh-.08,0xede6d8,0);
  swunK_serviceCounter(F,0,-9.5,20,y0);
  for(const kx of [-9.2,9.2]){
   bar(F,kx,-8.85,1.12,.50,y0,y0+1.88,0xe8e4da,3);
   bar(F,kx,-8.58,.92,.08,y0+.92,y0+1.76,K.steel,3);
   bar(F,kx,-8.54,.80,.05,y0+.98,y0+1.70,0x15426b,2);
   bar(F,kx,-8.52,.72,.04,y0+1.50,y0+1.64,0x76d6ff,251);
   bar(F,kx,-8.53,.96,.16,y0+.82,y0+.90,K.steel,3)
  }
  for(const x of [-8,0,8])for(const z of [4.5,9.5]){
   bar(F,x,z,4.2,.6,y0+.38,y0+.52,K.wood,234);
   bar(F,x,z-.24,4.2,.12,y0+.52,y0+.98,K.woodDark,234);
   for(const sx of [-1.7,1.7])bar(F,x+sx,z,.1,.5,y0,y0+.38,K.rail,3)
  }
  const SB=ctx.frame(41,18,PI);for(const x of [-10,10])swunK_bookshelf(SB,-x,2.5,y0,x+12);
  warmLights(F,[[-9,-6],[0,-6],[9,-6],[-9,6],[0,6],[9,6]],y0+fh-.15);
  // Align the window heads and transoms with the reading wing.
  for(const k of [1,2,3]){
   const y=y0+k*fh;
   for(const s of sides){
    for(const x of [-10,0,10]){
     bar(F,x,s*17.18,7.2,.12,y+.72,y+3.70,K.glass,2);
     bar(F,x,s*17.30,7.45,.16,y+.53,y+.72,K.stone,7);
     for(const dx of [-1.8,0,1.8])bar(F,x+dx,s*17.28,.09,.11,y+.72,y+3.7,K.steel,3);
    }
    bar(F,0,s*17.34,29.2,.24,y+3.78,y+4.02,K.ivory,7);
   }
  }
  for(const side of sides)bar(F,side*8.35,17.50,8.20,.18,.78,3.46,K.glass,2);
  for(const x of [-10,-5,5,10])bar(F,x,17.62,.24,.26,.66,3.64,K.ivory,7);
  bar(F,0,-17.50,24.5,.18,.78,3.46,K.glass,2);
  ctx.plaza(26,18,10,28,0,0xc8c5bd)
 };

 const libraryStone=()=>{
  const F=ctx.frame(186.9,10.92);
  drum(...F.pos(0,0),.06,.29,2.08,2.08,0x938778,7,24,.82);
  drum(...F.pos(0,0),.29,.36,1.96,1.96,0x526439,10,24,.82);
  diskHit(...F.pos(0,0),1.65,.08,3.36);
  const seg=14,specs=[
   [.32,1.12,1.24,-.04,.06],[.95,1.04,1.18,-.02,.08],[1.65,.95,1.08,-.04,.02],
   [2.30,.86,.95,-.08,-.06],[2.85,.72,.74,-.13,-.14],[3.26,.48,.44,-.18,-.18],
   [3.48,.18,.16,-.21,-.20]
  ];
  const rings=specs.map(([y,rx,rz,ox,oz])=>Array.from({length:seg},(_,i)=>{
   const a=i*PI*2/seg;
   const m=1+.13*Math.sin(2*a+y*.9)+.09*Math.cos(3*a-y*1.2)+.06*Math.sin(a-.7);
   let lx=ox+rx*m*Math.cos(a),lz=oz+rz*m*Math.sin(a);
   if(Math.cos(a)>.55)lx=Math.min(lx,.88-.04*(y-1.5));
   const [X,Z]=F.pos(lx,lz);
   return [X,y,Z]
  }));
  const tones=[0xaa8d6a,0xb69874,0xc1a380,0x9c7f5e];
  for(let r=0;r<rings.length-1;r++){
   const lo=rings[r],hi=rings[r+1];
   for(let i=0;i<seg;i++){
    const j=(i+1)%seg;
    quad(lo[i],hi[i],hi[j],lo[j],tones[(i+r*3)%tones.length],0)
   }
  }
  const top=rings[rings.length-1],[ax,az]=F.pos(-.22,-.21),apex=[ax,3.55,az];
  for(let i=0;i<seg;i++)quad(top[i],apex,top[(i+1)%seg],null,0xb89b78,0);
  bar(F,0,0,.4,.4,.36,3.1,0xaa8d6a,0);
  for(let i=0;i<3;i++){
   const yi=2.48-i*.70,xi=.91-.04*(yi-1.5);
   F.label('圖書館'[i],xi,.04,.56,yi,.66,0x8e241b,-PI/2+.12)
  }
  fine(()=>{
   for(let j=0;j<24;j++){
    const a=j*PI/12;
    drum(...F.pos(1.65*Math.cos(a),1.32*Math.sin(a)),.35,.54+.06*Math.sin(5*a),.21,.17,j%3?0xbb5066:0xdb8c99,0,5)
   }
   for(const [dx,dz,h,r,tone] of [[-.48,1.12,1.18,.46,0x365936],[-.78,.86,1.42,.42,0x466b41],[-.24,1.26,.82,.36,0x3c6139]])
    drum(...F.pos(dx,dz),.35,h,r,r*.55,tone,10,7)
  })
 };

 // Shallow walkable cover deck over the Minzu Road tunnel cut (no deep blocks below y=-0.24).
 const coverDeck=()=>{
  const [x1,z1]=ctx.at(128,-24.5);
  patch(x1,z1,96,21,.045,0xc5c2ba,7);
  hit(x1,z1,96,21,-.24,.04);
  patch(...ctx.at(112,-6.0),128,15.0,.052,0xc8c5bd,7);
  patch(...ctx.at(128,-54),96,38,.052,0xcac7bf,7);
  for(const side of sides){
   const u=128+side*47.6;
   patch(...ctx.at(128+side*9,-31),1,59,.055,0xb4604d,7);
   for(const v of [-30,-18]){
    bar({pos:()=>ctx.at(u,v)},0,0,.42,8,.045,.23,0x858a89,7);
    hit(...ctx.at(u,v),.4,8,.04,1.06);
    bar({pos:()=>ctx.at(u-side*1.1,v)},0,0,1.6,5.8,.045,.78,0x967565,237)
   }
  }
  for(let i=-2;i<=2;i++){
   ring(...ctx.at(128.1,-23+i*3.55),.062,1.1,1.42,0x9d5242,7,36,.81);
   ring(...ctx.at(128.1,-23+i*3.55),.068,0,.56,0xb27b56,7,32,.81)
  }
 };

 const oldGate=()=>{
  const F=ctx.frame(128.1,-40.4),red=0x9f382b,gilt=0xdfb355,blue=0x183b4b;
  for(const offset of [-7.05,-3.18,3.18,7.05]){
   const high=Math.abs(offset)<4,h=high?7.75:4.45;
   wall(F,offset,0,1.24,1.24,.02,.24,0x98978b,7);
   drum(...F.pos(offset,0),.24,.72,.58,.46,0xbcb6a5,0,12);
   drum(...F.pos(offset,0),.7,h,.34,.29,red,0,12);
   diskHit(...F.pos(offset,0),.42,.24,h)
  }
  for(const side of sides){
   const u=side*5.12;
   wall(F,u,0,3.82,.58,3.45,4.45,red,237);
   bar(F,u,0,3.8,.62,3.68,4.16,blue,2);
   schools.tileRoof(...F.pos(u,0),4.48,4.1,2.95,1.02,2.45,true)
  }
  wall(F,0,0,7.5,.86,5.95,7.78,red,237);
  bar(F,0,0,7.1,.97,6.08,7.52,0x327872,3);
  bar(F,0,0,5.55,1.04,6.14,7.44,gilt,3);
  bar(F,0,0,5.4,1.09,6.22,7.36,0x14283a,3);
  for(const s of sides)F.label('西南民族大学',0,s*.6,4.92,6.8,.94,0xf5d276,s>0?0:PI);
  schools.tileRoof(...F.pos(0,0),7.8,9.25,4.44,1.56,5.3,true)
 };

 const foldedGarden=()=>{
  patch(...ctx.at(67.5,-52),46,27,.055,0xc7b9a8,7);
  foldedRidges(0,0,[
   [[45,-64],[58,-63],[52,-50],[52,-59,1.55]],
   [[58,-63],[71,-63],[62,-49],[65,-58,1.28]],
   [[71,-63],[88,-63],[78,-50],[79,-58,1.62]],
   [[45,-41],[52,-50],[63,-40],[53,-44,1.12]],
   [[56,-47],[71,-52],[68,-40],[66,-46,1.38]],
   [[68,-40],[82,-51],[89,-40],[79,-44,1.22]],
   [[78,-50],[89,-62],[90,-41],[85,-51,1.45]]
  ])
 };

 const steles=()=>{
  const west=ctx.frame(112.5,-40.4),east=ctx.frame(143.7,-40.4);
  bar(west,0,0,7.2,1.05,.06,.72,K.stone);wall(west,0,0,6.4,.9,.6,3.86,K.ivory,7);bar(west,0,0,6.62,1.02,3.84,4.03,0xcfc5af);
  bar(east,0,0,7.8,1.05,.06,.72,K.stone);wall(east,0,0,6.9,.9,.6,3.66,K.ivory,7);bar(east,0,0,7.15,1.02,3.64,3.83,0xc2b79f);
  east.label('和合偕习 自信自强',0,.56,6.25,2.2,.88,0x8a281d,0)
 };

 // East Minzu Road tunnel portal aligned strictly to cover=-5.7 mouth (u=206.8, v in [-33.3, -15.5]).
 const tunnelPortal=()=>{
  const mouth=206.8,vLo=-33.3,vHi=-15.5,rStart=316.0,slabLen=4.8,vc=(vLo+vHi)/2,span=vHi-vLo;
  const F=ctx.frame(mouth,vc),len=rStart-mouth,conc=0xddd9ce,cap=0xf0ede4,ivory=0xf4f1e8,band=0x323b42;
  for(const s of sides){
   const z=s*span/2;
   wall(F,len/2,z,len,1.25,-7,.55,conc,7);
   bar(F,len/2,z,len+.1,1.48,.48,.72,cap,7);
   bar(F,len/2,z,len,.11,1.22,1.34,K.rail,3);
   for(let k=0;k<4;k++){
    const sx=k*5+2.5,yt=[2.45,2.02,1.58,1.15][k];
    wall(F,sx,z,5,1.45,-7,yt,conc,7);
    bar(F,sx,z,5.15,1.62,yt-.08,yt+.16,ivory,7)
   }
   wall(F,-1.3,z+s*.4,2.6,1.5,-7,2.45,conc,7)
  }
  wall(F,-1.3,0,2.6,span+2.4,-.85,2.45,conc,7);
  bar(F,-1.3,0,2.95,span+2.75,2.35,2.68,ivory,7);
  bar(F,.06,0,.20,span+2.1,.85,1.22,band,3);
  wall(F,-(2.6+slabLen)/2,0,slabLen-2.6,span+2.4,-.85,.30,0xd5d1c6,7);
  bar(F,.05,0,.26,span-.5,-.95,.20,0x12181e,3);
  patch(...ctx.at(195.5,-24.4),13,19.6,.02,0x789753,10)
 };

 // ---- North Administrative Building (A-tier 10F / 32m, walkable 1F south lobby) ----
 const adminShell=()=>{
  const F=ctx.frame(126,-78),w=66,d=22,h=32,brick=0xad5236,dark=0x213d50;
  floor(F,0,0,w,d,.08,K.ivory);
  // 1F open south entrance (w=8m), solid other walls.
  swunK_openWall(F,0,d/2-.35,w,.08,3.6,.7,brick,237,[[0,8.2,.08,3.3]],'x');
  swunK_openDoorLeaves(F,0,d/2-.15,8.0,.08,3.2,1,'x');
  wall(F,0,-d/2+.35,w,.7,.08,3.6,brick,237);
  for(const s of sides)wall(F,s*(w/2-.35),0,.7,d-1.4,.08,3.6,brick,237);
  // Upper 9 storeys (y=3.6..32) red brick with recessed dark-blue vertical glass slots.
  wall(F,0,0,w,d,3.6,h,brick,237);
  swunK_roofCap(F,0,0,w,d,h,brick,K.stone,true);
  // Vertical end bays frame the narrow brick piers of the office grid.
  for(const s of sides){
   const z=s*(d/2+.12);
   for(let i=-5;i<=5;i++){
    const x=i*4.9;
    for(let k=1;k<10;k++){
     const y=3.36+(k-1)*3.08;
     bar(F,x,z,4.15,.26,y+.34,y+2.62,dark,2);
     bar(F,x,z+s*.15,4.31,.28,y+.15,y+.35,K.stone);
     fine(()=>{for(const dx of [-1,0,1])bar(F,x+dx,z+s*.15,.08,.09,y+.35,y+2.62,K.steel,3)})
    }
   }
   for(const end of sides){
    bar(F,end*29,z,3.86,.44,3.6,h-1.1,0x5d879b,2);
    bar(F,end*26.95,z,.36,.85,0,h-.6,K.ivory);
    for(let k=1;k<10;k++)bar(F,end*29,z+s*.23,3.9,.12,k*3.08,k*3.08+.09,K.rail,3)
   }
   bar(F,s*(w/2+.08),0,.16,7.2,3.8,h-.9,dark,2);
   bar(F,0,z,w+.2,.65,h-.36,h,K.stone)
  }
  bar(F,0,0,w-.8,d-.8,h,h+.1,0xb6b4ad,7);
  // 1F public lobby furnishings & plaque.
  swunK_serviceCounter(F,0,-4.5,10,.08);
  for(const s of sides)bar(F,s*11,2.2,3.2,.7,.08,.6,K.wood,234);
  warmLights(F,[[-12,4],[0,4],[12,4],[0,-1]],3.45);
  bar(F,0,d/2+1.25,11,2.6,3.4,3.7,K.stone,7);
  bar(F,0,d/2+2.42,5.6,.22,3.7,5.0,0x3a2e27,3);
  F.label('北区行政楼',0,d/2+2.58,4.8,4.35,.95,0xf5d276,0)
 };

 // West edge stays 3.7 m east of the centreline of road 65013.
 const hallX=17.3,hallZ=12,hallBays=40;
 const bozhiHall=()=>{
  const F=ctx.frame(196,-84),rx=hallX,rz=hallZ,fh=5,y0=.08,by=y0+fh;
  const roof=14.1,brick=0xb95337,trim=0x332c29;
  ellipsePlate(F,0,0,rx,rz,y0,hallBays,0xd8cfc0,true);
  ellipsePlate(F,0,0,rx,rz,roof,hallBays,0xbab7b0);
  for(let i=0;i<hallBays;i++){
   const a=i*2*PI/hallBays,b=(i+1)*2*PI/hallBays;
   const {len,panel}=arcBay(F,rx,rz,a,b),door=i===9||i===10;
   const slot=!door&&i!==11&&i%10!==0;
   // Brick reveals around a single continuous recessed light, spanning the gallery datum.
   const masonry=(u,w,lo,hi)=>{
    panel(u,0,w,.48,lo,hi,brick,237,true);
    panel(u,-.26,w,.08,lo,hi,0xe6ddcf,0)
   };
   if(!slot)masonry(0,len+.055,door?3.48:y0,roof);
   else{
    const width=len*.42,side=(len-width)*.5;
    masonry(0,len+.055,y0,2.62);
    masonry(0,len+.055,10.83,roof);
    for(const sign of sides){
     masonry(sign*(len+width)*.25,side+.025,2.62,10.83);
     panel(sign*width*.5,.018,.085,.24,2.6,10.86,trim)
    }
    panel(0,-.06,width,.11,2.62,10.83,0x536977,2,true);
    panel(0,.1,width+.16,.4,2.56,2.67,0x9a9086,7);
    for(const y of [3.53,5.08,7.67,9.64])panel(0,.03,width,.16,y,y+.095,trim);
    panel(-len*.5,.22,.19,.18,.58,roof-.15,0xad492e,237)
   }
   if(!door){
    panel(0,.21,len+.11,.24,.08,.48,0xaea397,7);
    panel(0,.24,len+.1,.18,.48,.56,K.stone)
   }else{
    panel(0,1.06,len+.54,2.65,3.48,3.76,K.stone);
    panel(0,2.35,len+.52,.14,3.48,3.62,trim)
   }
   panel(0,-.32,len+.1,.18,11.5,11.82,K.woodDark,234);
   if(!door)panel(0,-.33,len+.04,.12,y0,1.14,K.wood,234);
   panel(0,.04,len+.1,.6,roof-.16,roof,trim);
   panel(0,.12,len+.14,.67,roof,roof+.3,K.stone)
  }
  // Chamfered vestibule and a bronze plaque bedded into the reveal.
  for(const side of sides){
   bar(F,side*2.28,rz-.4,.22,1.2,.08,3.48,trim,3,side*.69);
   bar(F,side*1.98,rz-.87,.17,.24,.08,3.48,K.stone)
  }
  swunK_openDoorLeaves(F,0,rz-.9,2.92,.72,2.72,1,'x');
  for(const s of sides){
   bar(F,s*1.72,rz-.87,.55,.28,y0,3.35,trim,3);
   // Splayed side steps and continuous handrails flank the central stairs.
   for(let j=0;j<5;j++){
    const y=.14+j*.11;
    wall(F,s*(6.72-j*.47),rz+.57,.47,1.98,.06,y,brick,237);
    bar(F,s*(6.72-j*.47),rz+.57,.49,2.01,y,y+.07,K.stone)
   }
   wall(F,s*3.57,rz+.57,2.11,1.98,.06,.65,brick,237);
   bar(F,s*3.57,rz+.57,2.14,2.01,.65,.72,K.stone);
   for(const h of [.39,.7,1.02]){
    rail(F,s*2.52,rz+1.54,s*2.1,0,.72+h,.72+h);
    rail(F,s*4.62,rz+1.54,s*2.35,0,.72+h,.16+h)
   }
   for(const x of [2.52,3.57,4.62,5.8,6.97]){
    const y=.72-Math.max(0,x-4.62)*.24;
    rail(F,s*x,rz+1.54,0,0,y,y+1.02)
   }
  }
  bar(F,0,rz+.29,2.08,.22,5.12,6.17,trim);
  bar(F,0,rz+.42,1.98,.055,5.18,6.11,0xb49863);
  bar(F,0,rz+.46,1.92,.05,5.22,6.07,0x282626,3);
  F.label('博知堂',0,rz+.5,1.59,5.65,.55,0xedcd85,0);
  // Front entry steps meet both side landings. A matching set descends into the foyer.
  for(let i=0;i<4;i++){
   const y=.72-i*.16;
   wall(F,0,rz+1.8+i*.44,5.04,.44,.07,y,K.stone,7);
   wall(F,0,rz-1.22-i*.44,3.72,.44,.07,y,K.stone,7)
  }
  wall(F,0,rz+.29,5.04,2.58,.07,.72,brick,237);
  bar(F,0,rz+.29,5.04,2.58,.69,.73,K.stone,7);
  // Each row rises 18 cm away from the stage. Split the uppermost riser for rear entry.
  for(let r=0;r<6;r++){
   const rx0=9.6-r*1.6,ry=y0+.14+r*.18;
   if(r===5){
    for(const s of sides)wall(F,rx0,s*3.725,1.6,5.15,y0,ry,0xcbc2b3,7);
    wall(F,2.10,0,.60,2.30,y0,ry,0xcbc2b3,7);
    for(let st=0;st<5;st++){
     const sy=y0+(st+1)*(ry-y0)/5,sx=.18+st*.36;
     wall(F,sx,0,.36,2.30,y0,sy,0xd8cfc0,7);
     bar(F,sx-.16,0,.04,2.24,sy,sy+.015,K.rail,3)
    }
   }else wall(F,rx0,0,1.6,12.6,y0,ry,0xcbc2b3,7);
   for(const s of sides)for(let j=0;j<5;j++){
    const sz=s*(1.6+j*.96),sx=rx0+j*j*.028,angle=-s*j*.055;
    bar(F,sx,sz,.64,.82,ry,ry+.38,0x662825,3,angle);
    bar(F,sx,sz,.74,.83,ry+.38,ry+.51,0xa24333,3,angle);
    bar(F,sx-.29,sz+s*j*.016,.14,.84,ry+.43,ry+1.08,0x852e28,3,angle);
    fine(()=>bar(F,sx,sz+s*.435,.7,.065,ry+.56,ry+.66,K.woodDark,234,angle))
   }
  }
  wall(F,12.7,0,2.6,11.6,y0,y0+.65,K.wood,234);
  for(let i=0;i<2;i++)wall(F,10.65+i*.5,0,.5,5.2,y0,y0+.3+i*.16,K.wood,234);
  bar(F,11.8,0,.65,.85,y0+.65,y0+1.75,K.woodDark,234);
  bar(F,14.3,0,.35,11.6,y0+.65,y0+5.2,K.woodDark,234);
  bar(F,14.05,0,.08,8.4,y0+1.5,y0+4.5,K.ivory,3);
  // Walkable double-run stair rising 1F(.08) -> 2F(5.08) in west foyer (entry/exit south z > 2.55).
  swunK_doubleStair(F,-9,2.5,4.4,8.0,fh,1,y0);
  bar(F,-9,-3.35,4.4,.3,y0,by-.1,0xede6d8,0);
  // Cantilevered gallery. Guard every open side including returns beside the stair.
  floor(F,-12.2,0,1.8,15.6,by,0xd8cfc0);
  floor(F,-9,-5.875,4.6,6.25,by,0xd8cfc0);
  floor(F,-9,5.775,4.6,6.45,by,0xd8cfc0);
  floor(F,-1.35,0,10.7,22,by,0xd8cfc0);
  guardLine(F,-9,-2.75,4.6,.1,by);
  for(const x of [-11.3,-6.7])guardLine(F,x,-.1,.1,5.3,by);
  guardLine(F,4,0,.1,22,by);
  bar(F,4,0,.28,22,by-.43,by+.12,K.woodDark,234);
  bar(F,4.15,0,.08,22,by-.24,by-.18,K.gold,3);
  for(const s of sides)wall(F,3.6,s*9.1,.54,.54,y0,by,K.wood,234);
  guardLine(F,-13.1,0,.1,15.6,by);
  for(const s of sides){
   guardLine(F,-12.2,s*7.8,1.8,.1,by);
   guardLine(F,-11.3,s*8.4,.1,1.2,by);
   guardLine(F,-9,s*9,4.6,.1,by);
   guardLine(F,-6.7,s*10,.1,2,by);
   guardLine(F,-1.35,s*11,10.7,.1,by)
  }
  // 3 stepped 2F balcony seating tiers around wide open central aisle facing east stage.
  for(const [tx,ty] of [[1.8,by],[-.6,by+.34],[-3.0,by+.68]]){
   for(const s of sides){
    // Leave the diagonal cross-aisle from the stair landing to the front rail open.
    const start=s<0||tx>0?1.2:tx<-2?5.94:4.34;
    if(ty>by)wall(F,tx,s*(8.1+start)*.5,2.4,8.1-start,by,ty,0xcbc2b3,7);
    for(let j=0;j<7;j++){
     const z=s*(7.55-j*.94),x=tx+z*z*.011;
     if(Math.abs(z)<start+.4)break;
     bar(F,x,z,.75,.84,ty,ty+.46,0x9b3830,3);
     bar(F,x-.31,z,.14,.84,ty+.46,ty+1.05,0x782923,3)
    }
   }
  }
  for(const s of sides)wall(F,-4.62,s*7,.84,2,by,by+.34,K.stone,7);
  for(const s of sides){
   bar(F,13.9,5.35*s,.72,1.1,.73,8.3,K.woodDark,234);
   for(let j=0;j<6;j++)bar(F,13.48,(4.84+j*.19)*s,.16,.09,.78,8.28,K.wood,234)
  }
  bar(F,14,0,.46,10.3,5.2,8.3,K.woodDark,234);
  for(let j=-2;j<=2;j++){
   bar(F,j*4,0,2.9,17,13.44,13.9,0xe8dece,7);
   warmLights(F,[-6,-3,0,3,6].map(z=>[j*4,z]),13.43)
  }
  warmLights(F,[[-11,-5],[-11,5],[-3,-4],[-3,4],[2,-4],[2,4]],by-.13);
  ctx.plaza(196,-66.5,33,12,0,0xbebcb6);
  for(let i=-3;i<=3;i++)patch(...ctx.at(196+i*4.8,-66.5),.16,11.96,.082,0x955141,7);
  patch(...ctx.at(196,-62),33,.16,.083,0x955141,7)
 };

 // NW Academic Report Hall relocated east of road 65013 (u in [179, 193], v in [-104.5, -95.5]).
 const reportHall=()=>{
  const F=ctx.frame(186,-100),w=14,d=9,y0=.08;
  floor(F,0,0,w,d,y0,K.ivory);
  swunK_openWall(F,0,d/2-.28,w,y0,5.0,.56,0xbd4e2e,237,[[0,4.0,y0,3.1]],'x');
  swunK_openDoorLeaves(F,0,d/2-.15,4.0,y0,3.0,1,'x');
  wall(F,0,-d/2+.28,w,.56,y0,5.0,0xbd4e2e,237);
  for(const s of sides)wall(F,s*(w/2-.28),0,.56,d-1.1,y0,5.0,0xbd4e2e,237);
  // Covered passage from the smaller lecture room to the west side of the oval.
  bar(F,0,5.53,9.8,2.66,3.36,3.62,K.stone,7);
  bar(F,-3.47,6.04,.32,.32,y0,3.36,K.brick,237);
  floor(F,-1.4,5.35,7,1.7,y0);
  floor(F,-5.8,5.54,2.8,2.08,y0);
  swunK_roofCap(F,0,0,w,d,5.4,0xbd4e2e,K.stone,false);
  for(const s of sides){
   bar(F,s*(w/2+.22),0,.20,d-.80,.88,4.96,K.ivory,7);
   for(const z of [-4,-1.3,1.3,4])bar(F,s*(w/2+.34),z,.12,1.16,1.02,4.52,0x263d48,2);
  }
  bar(F,0,d/2+.36,12,.18,3.68,4.04,K.ivory,7);
  for(let i=0;i<4;i++){
   const y=y0+.13*(4-i),z=-3.25+i*1.19;
   for(const s of sides){
    wall(F,s*3.48,z,4.96,1.19,y0,y,K.stone,7);
    for(let j=0;j<5;j++){
     const x=s*(1.45+j*.96);
     bar(F,x,z,.79,.64,y,y+.42,K.wood,234);
     bar(F,x,z-.27,.79,.12,y+.42,y+.89,0x79342b,3)
    }
   }
  }
  bar(F,3.73,2.67,3.46,1.22,y0,y0+.38,K.wood,234);
  bar(F,3.73,3.88,4.3,.16,y0+1.1,y0+3.54,K.ivory,3);
  warmLights(F,[[-3,1],[3,1]],3.9)
 };

 const plazaNorth=()=>{
  patch(...ctx.at(128,-43.5),94,9,.055,0xc6b8a5,7);
  patch(...ctx.at(154,-48),36,10,.055,0x789753,10);
  for(const [u,v] of [[40,-43],[56,-43],[92,-43],[154,-43],[170,-43]])patch(...ctx.at(u,v),1.1,1.1,.08,0x9b5242,7);
  for(const v of [-46.7,-45.1,-43.5,-41.9,-40.3])patch(...ctx.at(128,v),90,.06,.075,0x9a8a79,7);
  // Paired bronze lanterns along the hall approach, outside the entrance axis.
  for(const u of [200.5,183.4]){
   const [x,z]=ctx.at(u,-63.8),metal=0x464239;
   drum(x,z,.08,.62,.24,.17,metal,3,8);
   drum(x,z,.62,5.12,.11,.075,metal,3,8);
   diskHit(x,z,.18,.08,5.12);
   for(const j of [-1,0,1]){
    const X=x+j*.44,y=j?4.7:5.12;
    if(j)rod([x,4.15,z],[X,y,z],.052,metal,3,5);
    drum(X,z,y-.06,y+.07,.13,.19,metal,3,6);
    drum(X,z,y+.07,y+.57,.15,.22,0xe6ce9d,0,6);
    drum(X,z,y+.57,y+.8,.29,.04,metal,3,6)
   }
  }
  // Tall, forked trees at the entrance leave clear views beneath their crowns.
  for(const [u,v,h,gold] of [[186,-65,13,false],[206,-65,15,false],[211,-66,12,true],[194,4,14,false]]){
   const [x,z]=ctx.at(u,v),bark=0x625040;
   const leaves=gold?[0x8a6529,0xa88038,0xbe994a]:[0x325240,0x426345,0x5c7952];
   patch(x,z,2.1,2.1,.09,0x665743,7);
   drum(x,z,.08,h*.68,.24,.115,bark,0,8);
   diskHit(x,z,.24,0,h*.68);
   for(let i=0;i<7;i++){
    const a=i*2.4,r=i===6?.3:2.55-i*.2;
    const X=x+r*Math.cos(a),Z=z+r*Math.sin(a),y=h*(.52+.055*i);
    rod([x,h*(.28+i*.047),z],[X,y,Z],.115,bark,0,6);
    drum(X,Z,y-1.32,y+.4,.86,2.09,leaves[i%2],250,7,.92,false,a);
    drum(X,Z,y+.4,y+2.2,2.09,.36,leaves[1+i%2],250,7,.92,true,a)
   }
  }
  // Use campus coordinates so the shared road and grove exclusion tests run.
  for(const [u,v,h,kind] of [
   [148,-47,11,1],[158,-47,12,0],[171,-46,10,2],[181,-44,11,1],
   [212,-51,10,1],[220,-47,11,0],[230,-47,12,1],
   [182,-63,13,1],[215,-68,15,4],[223,-64,12,1],
   [148,-94,10,0],[168,-94,11,1],[218,-93,11,2],
   [182,36,12,1],[195,36,14,1],[205,31,13,1],[191,-1,12,2],[181,-3,12,1]
  ])ctx.plant(u,v,h,kind)
 };

 // Clean 2D map outlines matching exact world footprints.
 const outlineMain=rect(107,18,102,34);
 const outlineRotunda=eastArc;
 const outlineService=rect(41,18,30,34);
 const outlineAdmin=rect(126,-78,66,22);
 const outlineBozhi=ellipsePts(196,-84,hallX,hallZ,hallBays);
 const outlineReport=rect(186,-100,14,9);

 ctx.unit('a210041',libraryMain,outlineMain,true);yield;
 ctx.unit('a210042',libraryRotunda,outlineRotunda,true);yield;
 ctx.unit('a210043',serviceHall,outlineService,true);yield;
 ctx.unit('a210044',libraryStone);yield;
 ctx.unit('a210045',coverDeck);yield;
 ctx.unit('a210046',oldGate);yield;
 ctx.unit('a210047',foldedGarden);yield;
 ctx.unit('a210048',steles);yield;
 ctx.unit('a210049',tunnelPortal);yield;
 ctx.unit('a210050',adminShell,outlineAdmin);yield;
 ctx.unit('a210052',bozhiHall,outlineBozhi,true);yield;
 ctx.unit('a210054',reportHall,outlineReport);yield;
 ctx.unit('a210055',plazaNorth);yield;
 ctx.row(32,46,182,46,11,12,1,.45);
 ctx.row(37,-46,78,-46,10,10,1,.42);
 ctx.row(184,-46,213,-46,9,9,1,.35);
}
