function* swunD7NwSports(ctx){
 const K=SWUN_PAL,halfTurn=Math.PI/2;
 ctx.unit('a210161',()=>{
  const F=ctx.frame(-444,-158),outline=[[-23,-21],[9,-21]];
  // Fourteen-metre quadrant tangent to the north and east curtain walls.
  for(let j=1;j<=10;j++){
   const a=halfTurn*j/10;
   outline.push([9+14*Math.sin(a),-7-14*Math.cos(a)])
  }
  outline.push([23,21],[-23,21]);
  const point=([x,z],y)=>{const [X,Z]=F.pos(x,z);return [X,y,Z]};
  const capture=schools.roofShape(...F.pos(0,0),46,42,12.4,0);
  const centre=point([0,0],14);
  for(let i=0;i<outline.length;i++){
   const A=outline[i],B=outline[(i+1)%outline.length];
   const dx=B[0]-A[0],dz=B[1]-A[1],len=Math.hypot(dx,dz);
   const G=ctx.frame(-444+(A[0]+B[0])/2,-158+(A[1]+B[1])/2,Math.atan2(dz,dx));
   const arc=i>0&&i<=10,south=i===12,east=i===11;
   const opening=south?9:east?5:0;
   swunK_openWall(G,0,0,len,0,12.4,.48,arc||south||east?K.glass:K.brick,arc||south||east?2:237,
    opening?[[0,opening,0,3.85]]:[]);
   if(opening){
    swunK_openDoorLeaves(G,0,0,opening,.1,3.76,-1);
    G.wall(0,-1.86,opening+6,4.4,3.9,4.21,K.ivory,7);
    G.bar(0,-3.8,opening+4,.15,3.78,3.91,K.warmLight,251)
   }
   for(let k=0;k<3;k++){
    const y=4.1*k;
    G.bar(0,-.37,len+.12,.56,y+3.87,y+4.14,K.ivory,7);
    if(!arc&&!south&&!east)G.bar(0,-.26,len-.3,.16,y+1,y+3.52,K.glass,2)
   }
   const bays=Math.ceil(len/3.6);
   for(let j=0;j<bays;j++){
    const q=len*(j/bays-.5);
    G.bar(q,-.34,.18,.43,Math.abs(q)<opening/2?4.1:0,12.42,K.steel,3);
    if(arc)G.bar(q,-.56,.12,.32,0,12.56,0xc39c64,3)
   }
   // The lantern follows the same fan as the roof collision sampler.
   const inset=(p,t)=>point([p[0]*t,p[1]*t],14-1.6*t*t);
   for(let j=0;j<5;j++){
    const t=1-j/5,a=inset(A,t),b=inset(B,t),c=j===4?centre:inset(B,t-.2),d=j===4?centre:inset(A,t-.2);
    quad(a,d,c,b,j>1?0x8db6c7:j?0xc8d1d3:0xe0e6e5,j>1?2:3);
    capture(a,d,c,b);
    rod(a,d,.073,K.steel,3);
    if(j===2)rod(a,b,.14,K.ivory,3)
   }
   quad(point(A,.09),point([0,0],.09),point(B,.09),null,K.stone,7)
  }
  F.wall(-6,-13.5,32,14,0,11.98,K.brickDark,237);
  F.wall(-17,6,11,25,0,11.98,K.brick,237);
  F.wall(0,6,22,24,4.1,4.34,K.stone,7);
  F.wall(0,6,22,24,8.2,8.44,K.stone,7);
  swunK_serviceCounter(F,-1,-4,9,.1);
  swunK_readingTable(F,-7,7,.1);
  for(let i=-1;i<=1;i++){
   F.bar(i*6,6,3,.4,3.98,4.1,K.warmLight,251);
   F.bar(-11.36,8+i*4,.26,2.7,1,3.24,[0x307883,0xcb663c,0xc79b50][i+1],3)
  }
  F.bar(0,21.87,22,.6,4.75,7.56,K.carbon,3);
  F.label('室内运动中心',0,22.24,19.6,6.15,2.12,K.gold);
  ctx.plaza(-443,-128,47,14)
 });yield;
 ctx.unit('a210162',()=>{
  const F=ctx.frame(-466,-85),cream=0xf2d6a4,colors=[0xe89e49,0x58a89b,0xda7055,0x5d93ba];
  const nursery=(G,w,d)=>{
   G.wall(0,0,w,d,0,10.8,cream,7);
   swunK_roofCap(G,0,0,w,d,11.5,K.ivory,K.stone,false);
   const n=Math.round(w/5.2);
   for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5);
    for(let j=0;j<3;j++){
     const y=3.58*j,c=colors[(i+j)%4];
     for(const s of [-1,1]){
      G.bar(x,s*(d/2+.12),3.88,.38,y+.69,y+3.1,c,3);
      G.bar(x,s*(d/2+.33),3.43,.1,y+.92,y+2.87,K.glass,2);
      G.bar(x,s*(d/2+.41),.095,.09,y+.9,y+2.9,K.ivory,7)
     }
     G.bar(x,d/2+.62,4.23,1.35,y+3,y+3.21,c,3)
    }
   }
  };
  nursery(ctx.frame(-466,-99),84,14);
  nursery(ctx.frame(-501,-78,-halfTurn),28,14);
  ctx.plaza(-459,-77,65,24,0,0xc7ac79);
  for(let i=-2;i<=2;i++)ring(...F.pos(10+i*6,8),.09,0,2.62,colors[i+2]||colors[0],0,18);
  for(const x of [-18,33]){
   F.wall(x,7,2.85,3.2,0,1.42,0x79b5ae,9);
   for(const t of [-1,1])for(const s of [-1,1])F.bar(x+1.26*s,7+1.38*t,.14,.14,1.42,3.2,K.steel,3);
   F.bar(x,7,3.4,3.62,3.1,3.4,0xe69842,3);
   const roof=schools.roofShape(...F.pos(x,10.6),1.54,4,0,0);
   const [X,Z]=F.pos(x,8.6),a=[X-.77,1.42,Z],b=[X-.77,.12,Z+4],c=[X+.77,.12,Z+4],d=[X+.77,1.42,Z];
   quad(a,b,c,d,0xd56f42,9);roof(a,b,c,d)
  }
  swunSportsFence(F,-16,21,50,0,1.35);
  swunSportsFence(F,29,21,26,0,1.35);
  swunSportsFence(F,42,7,28,halfTurn,1.35)
 });yield;

 function pavilion(u,v,w,office){
  const F=ctx.frame(u,v);
  for(const s of [-1,1]){
   for(const t of [-1,1])F.wall(s*(w/2-.4),t*2.42,.34,.35,0,3.15,K.brick,237);
   F.wall(s*w*.32,0,1.24,3.8,0,.47,K.wood,234)
  }
  if(office){
   F.wall(-1,-.65,w-3,3.8,0,1.1,K.brick,237);
   F.wall(-1,-.65,w-3,3.8,1.1,3.12,K.glass,2);
   F.bar(-1,1.42,w-2,.58,1,1.17,K.stone,7)
  }
  F.wall(0,0,w,6,3.12,3.47,K.stone,7);
  fine(()=>{for(let i=-3;i<=3;i++)F.bar(i*w/8,0,.15,6.3,3.47,3.64,K.woodDark,234)})
 }
 ctx.unit('a210163',()=>pavilion(-402,-118.3,11,false));
 ctx.unit('a210164',()=>pavilion(-389,-116.3,12,true));yield;

 // The northern oval runs east-west between the dorm and the service houses.
 ctx.unit('a210165',()=>{
  swunSportsOval(ctx,-273,-301,-halfTurn);
  ctx.football(-273,-301,100,64,'西南民大 · 北区足球场',0)
 });yield;
 ctx.unit('a210166',()=>swunSportsStand(ctx.frame(-305,-357),6));yield;
 ctx.unit('a210167',()=>{
  swunSportsDorm(ctx,-264,-410,78,84,true);
  // Courtyard study pavilion & stone plinth centered inside Jingwen North Dorm 30.
  const P=ctx.frame(-264,-410);
  P.wall(0,0,8,6,0,.32,K.stone,7);
  for(const s of [-1,1])for(const t of [-1,1])P.wall(s*3.4,t*2.4,.32,.32,.32,3.1,K.brick,237);
  P.wall(0,0,8.6,6.6,3.1,3.4,K.woodDark,234);
  for(const s of [-1,1])P.bar(s*1.8,0,2.2,4.2,.32,.78,K.wood,234)
 });yield;
 function club(u,v,w,d){
  const F=ctx.frame(u,v);
  F.wall(0,0,w,d,0,11.7,K.brick,237);
  swunK_roofCap(F,0,0,w,d,12.5,K.stone,K.concrete,false);
  for(const s of [-1,1])for(let k=0;k<3;k++){
   const y=k*3.86;
   F.bar(0,s*(d/2+.11),w-.9,.28,y+.81,y+3.42,K.glass,2);
   F.bar(s*(w/2+.11),0,.26,d-.9,y+.81,y+3.42,K.glass,2);
   F.bar(0,0,w+.95,d+.92,y+3.44,y+3.76,K.stone,7);
   fine(()=>{for(let j=-2;j<=2;j++)F.bar(j*w/5,s*(d/2+.34),.23,.55,y+.81,y+3.45,K.steel,3)})
  }
  F.bar(0,d/2+.35,4.4,.32,0,3.43,K.glassDark,2);
  F.bar(0,d/2+1,8,2.6,3.4,3.7,K.ivory,7)
 }
 ctx.unit('a210168',()=>club(-394.2,-250.2,26,24));
 ctx.unit('a210169',()=>club(-346,-255,19,8));yield;
 ctx.unit('a210170',()=>{
  const F=ctx.frame(-378,-283);
  swunSportsVault(F,28,30,8.4,3.8,12);
  for(const s of [-1,1]){
   for(let i=-2;i<=2;i++){
    F.wall(s*13.5,7*i,.52,.52,0,8.5,K.steel,3);
    swunK_rod(F,s*13.5,7*i,-s*4,0,6.5,9.6,K.rail)
   }
   F.bar(s*13.5,0,.62,30,8.1,8.6,K.steel,3);
   const x=s*6.45;
   patch(...F.pos(x,0),12.45,23,.09,0xbe674b);
   patch(...F.pos(x,0),9,18,.11,0x478b83);
   for(const t of [-1,1]){
    patch(...F.pos(x+t*4.5,0),.08,18,.13,K.ivory);
    for(const z of [3,9])patch(...F.pos(x,t*z),9,.08,.13,K.ivory);
    F.wall(x+t*4.91,0,.14,.14,0,2.63,K.steel,3)
   }
   F.bar(x,0,9.85,.07,2.41,2.5,K.ivory,3);
   fine(()=>{for(let j=0;j<8;j++)F.bar(x,0,9.8,.04,1.53+j*.11,1.56+j*.11,K.rail,3)})
  }
 });yield;

 ctx.unit('a210171',()=>{
  ctx.plaza(-344,-178,108,108,0,0xc2beb6);
  // 4x3 outdoor basketball matrix strictly inside u=[-394..-314], v=[-228..-128].
  const xs=[-384,-364,-344,-324],zs=[-212,-178,-144];
  for(const u of xs)for(const v of zs)basketball(...ctx.at(u,v),0,0x5f8fa1);
  // Outer perimeter fence only, with narrow 4m entrance openings.
  const F=ctx.frame(-354,-178);
  for(const s of [-1,1]){
   swunSportsFence(F,s*40,0,100,halfTurn,2.9);
   swunSportsFence(F,-21,s*50,38,0,2.9);
   swunSportsFence(F,21,s*50,38,0,2.9)
  }
 });yield;

 ctx.unit('a210172',()=>{
  // 4 outdoor badminton courts at u=-300 (east of basketball matrix).
  const vs=[-212,-194,-176,-158];
  for(const v of vs)schools.fittedShuttle(...ctx.at(-300,v),0,0x4d8a6e);
  const F=ctx.frame(-300,-185);
  swunSportsFence(F,7,0,74,halfTurn,2.6);
  for(const s of [-1,1])swunSportsFence(F,0,s*37,14,0,2.6)
 });yield;

 ctx.unit('a210173',()=>{
  const F=ctx.frame(-327,-160);
  for(const [x,z] of [[-310,-108],[-292,-108]]) {
   const [X,Z]=F.pos(x+327,z+160);
   patch(X,Z,11.2,24.1,.151,0x4d805c,0);
   patch(X,Z,10.97,.075,.174,0xfff7e7,0);
   for(const s of [-1,1]){
    patch(X+s*5.485,Z,.075,24.1,.174,0xfff7e7,0);
    patch(X,Z+s*12,10.97,.075,.174,0xfff7e7,0);
    patch(X,Z+s*3.2,.075,6.4,.174,0xfff7e7,0);
   }
   F.wall(x+327,z+160-12.4,.12,.12,0,1.08,K.steel,3);
   F.wall(x+327,z+160+12.4,.12,.12,0,1.08,K.steel,3);
   F.bar(x+327,z+160,11.8,.08,1.04,1.12,K.ivory,3);
  }
 });yield;

 ctx.unit('a210174',()=>{
  // Court-side stone benches along north (v=-232) and south (v=-124) aprons.
  for(const v of [-232,-124])for(const u of [-382,-360,-338,-316]){
   const F=ctx.frame(u,v);
   F.wall(0,0,4.2,.72,.08,.48,K.stone,7);
   F.bar(0,0,4.3,.78,.48,.56,K.wood,234)
  }
 });yield;

 ctx.unit('a210175',()=>{
  // Light masts and shade pergola along south apron, completely clear of courts.
  for(const v of [-232,-124])for(const u of [-394,-354,-314,-294]){
   const F=ctx.frame(u,v);
   F.wall(0,0,.36,.36,0,8.2,K.steel,3);
   F.bar(0,0,1.4,.5,8.2,8.45,K.warmLight,251)
  }
  const P=ctx.frame(-300,-124);
  for(const s of [-1,1])for(const t of [-1,1])P.wall(s*4.5,t*1.8,.28,.28,0,3.2,K.woodDark,234);
  for(let i=-4;i<=4;i++)P.bar(i*1.1,0,.18,4.2,3.2,3.44,K.wood,234)
 });yield;

 ctx.unit('a210176',()=>{
  const F=ctx.frame(-327,-160);
  ctx.row(-409,-245,-409,-135,11,11,1);
  ctx.row(-282,-244,-282,-124,11,12,0);
  ctx.row(-416,-70,-286,-70,10,10,2);
  ctx.row(-286,-245,-286,-236,8,10,1);
  ctx.walk(-410,-238,-275,-238,4);
  ctx.walk(-410,-88,-275,-88,4);
  F.bar(0,72,130,.18,.08,.16,K.ivory,7);
  F.bar(0,-82,130,.18,.08,.16,K.ivory,7);
 });yield;

 ctx.unit('a210177',()=>{
  // South plaza edge bollards & decorative rail clear of Indoor Sports Center.
  const F=ctx.frame(-444,-121);
  for(const x of [-22,-14,-6,6,14,22])F.wall(x,0,.35,.35,0,1.15,K.steel,3);
  swunSportsFence(F,-14,0,16,0,1.2);
  swunSportsFence(F,14,0,16,0,1.2);
 });yield;

 ctx.unit('a210178',()=>{
  // Kindergarten south entrance panels in F=(-466,-85) local coordinates.
  const F=ctx.frame(-466,-85);
  for(const [x,z,c] of [[-31,20,0xe89e49],[-18,20,0x58a89b],[18,20,0xda7055],[31,20,0x5d93ba]]){
   F.bar(x,z,3.2,.42,.12,3.1,c,3);
   F.bar(x,z,2.8,.08,.92,2.82,K.glass,2);
  }
  ctx.walk(-493,-62,-435,-62,3.6);
 });yield;

 ctx.unit('a210179',()=>{
  const F=ctx.frame(-327,-160);
  for(const [x,z] of [[-408,-256],[-390,-256],[-372,-256],[-354,-256]]){
   F.bar(x+327,z+160,4.2,.44,.08,.24,K.stone,7);
   for(const j of [-1,1])F.bar(x+327+j*1.7,z+160,.12,.12,.24,1.05,K.steel,3);
  }
 });yield;

 ctx.unit('a210180',()=>{
  ctx.walk(-264,-364,-264,-352,4.4);
  ctx.row(-220,-450,-220,-372,10,12,0);
  ctx.row(-309,-451,-309,-417,10,12,1);
  ctx.row(-174,-335,-174,-267,11,10,2);
 });yield;
}
