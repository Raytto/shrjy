// Both stadiums use the same surveyed lane widths. Local +z follows the pitch.
function swunSportsOval(ctx,u,v,a){
 const F=ctx.frame(u,v,a),r=36.5,lane=1.22,R=r+8*lane,L=100-Math.PI*(r+.3)/2;
 const white=0xfff8e9,red=0xb64d3f,green=0x518557;
 const strip=(x,z,w,d,y=.098,tone=white)=>patch(...F.pos(x,z),w,d,y,tone,0,a);
 const arc=(z,y,lo,hi,tone,start,end,n=36)=>ring(...F.pos(0,z),y,lo,hi,tone,0,n,1,start+a,end+a);
 const p=(x,z,h)=>{const [X,Z]=F.pos(x,z);return [X,h,Z]};
 ctx.track(u,v,2*R,2*(L+R),a);
 strip(0,0,2*r,2*L,.081,green);
 for(const s of [-1,1]){
  const b=s>0?0:-Math.PI,z=s*L;
  arc(z,.081,0,r,green,b,b+Math.PI);
  arc(z,.084,r,R,red,b,b+Math.PI);
  strip(s*(r+4*lane),0,8*lane,2*L,.084,red);
  for(let i=0;i<=8;i++){
   const d=r+i*lane;
   strip(s*d,0,.06,2*L);
   arc(z,.098,d-.03,d+.03,white,b,b+Math.PI)
  }
  strip(s*(r+4*lane),z,8*lane,.12);
  fine(()=>{for(let i=0;i<8;i++)strip(s*(r+(i+.5)*lane),s*(L-3-i*3.6),lane,.1)})
 }
 for(let i=-4;i<=4;i+=2)strip(0,11*i,64,11,.087,0x5c9059);
 strip(0,0,64,.12);
 ring(...F.pos(0,0),.10,9.09,9.21,white,0,36);
 for(const s of [-1,1]){
  const z=50*s,b=-s*Math.PI/2;
  strip(s*32,0,.12,100);strip(0,z,64,.12);
  for(const [w,d] of [[40.32,16.5],[18.32,5.5]]){
   strip(0,z-s*d,w,.12);
   for(const t of [-1,1])strip(t*w/2,z-s*d/2,.12,d)
  }
  arc(39*s,.1,9.09,9.21,white,b-.925,b+.925,16);
  ring(...F.pos(0,39*s),.1,0,.15,white,0,10);
  for(const t of [-1,1]){
   const x=3.66*t;
   F.wall(x,z,.12,.12,0,2.58,white,3);
   rod(p(x,z,2.52),p(x,z+1.9*s,.1),.054,white,3)
  }
  rod(p(-3.66,z,2.52),p(3.66,z,2.52),.07,white,3);
  fine(()=>{
   for(let i=-12;i<=12;i++)rod(p(.3*i,z,2.5),p(.3*i,z+1.9*s,.1),.012,white);
   for(let j=1;j<=7;j++)rod(p(-3.66,z+.2375*s*j,2.5-.3*j),p(3.66,z+.2375*s*j,2.5-.3*j),.012,white)
  })
 }
}

// Each pair of walkable risers carries one bench. Leave radial aisles between bays.
function swunSportsStand(F,n){
 const K=SWUN_PAL,w=n*10;
 const p=(x,z,y)=>{const [X,Z]=F.pos(x,z);return [X,y,Z]};
 const point=(x,j)=>p(x,8-3*j,8.1+1.5*((j-3)/3)**2+.36*(2*x/w)**2);
 const capture=schools.roofShape(...F.pos(0,-1),w,18,8.1,swunK_frameAngle(F));
 for(let i=0;i<16;i++)F.wall(0,6-i*.8,w,.8,0,.185*(i+1),K.concrete,7);
 for(let k=0;k<=n;k++){
  const x=k*10-w/2;
  F.wall(x,-7,.42,.52,0,12.4,K.steel,3);
  rod(p(x,-7,12.3),point(x,0),.076,K.rail,3);
  rod(p(x,-7,12.3),point(x,6),.076,K.rail,3);
  for(let j=0;j<6;j++){
   const A=point(x,j),B=point(x,j+1);
   rod(A,B,.115,K.steel,3);
   if(k===n)continue;
   const C=point(x+10,j+1),D=point(x+10,j);
   quad(A,D,C,B,j%2?0xf1f2ed:0xdde4e5,3);capture(A,D,C,B)
  }
  if(k<n)fine(()=>{
   for(let i=0;i<8;i++){
    const y=(i+1)*.37,z=5.2-i*1.6;
    F.bar(x+5,z,8.4,.54,y,y+.29,k%2?0x436984:0x628ea3,9);
    F.bar(x+5,z-.23,8.4,.1,y+.29,y+.61,0x385976,9)
   }
  })
 }
}

// Profile and visible metal share vertices, including the narrow strips of glazing.
function swunSportsVault(F,w,d,h,rise,n=18){
 const capture=schools.roofShape(...F.pos(0,0),w,d,h,swunK_frameAngle(F));
 const p=(i,z,base=false)=>{
  const q=2*i/n-1,[x,v]=F.pos(w*q/2,z);
  return [x,base?h-.22:h+rise*(1-q*q),v]
 };
 for(let i=0;i<n;i++){
  const A=p(i,-d/2),B=p(i,d/2),C=p(i+1,d/2),D=p(i+1,-d/2),glass=i%6===2;
  quad(A,B,C,D,glass?0x91adb7:i%2?0xc9d1d7:0xe1e5e6,glass?2:3);capture(A,B,C,D);
  for(const z of [-d/2,d/2]){
   const a=p(i,z),b=p(i+1,z);
   quad(p(i,z,true),a,b,p(i+1,z,true),0x6f8e9a,2);
   rod(a,b,.13,0xf5f3ed,3);rod(a,p(i,z,true),.075,0xcbd1d8,3)
  }
  fine(()=>rod(A,B,.065,0x87949e,3))
 }
}

// A quiet courtyard behind an open south passage. Balcony returns frame each bay.
function swunSportsDorm(ctx,u,v,w,d,north=false){
 const F=ctx.frame(u,v),K=SWUN_PAL,b=north?14:9.6,run=d-12,bays=Math.round(run/7.6),step=run/bays;
 for(const s of [-1,1]){
  const x=s*(w-b)/2;
  F.wall(x,0,b-1.4,d,0,21.2,K.brick,237);
  swunK_roofCap(F,x,0,b+.35,d,22,K.brickDark,K.concrete,false);
  const G=ctx.frame(u+s*(w/2-1),v,s*Math.PI/2);
  for(let i=0;i<bays;i++){
   const t=(i+.5)*step-run/2;
   swunK_balconyWall(G,t,0,step-.18,6,3.5);
   G.bar(t-step/2,-.5,.32,2.2,0,21,K.brickLight,237);
   fine(()=>{for(let k=0;k<6;k++){
    const y=3.5*k;
    G.bar(t,-.72,step,1.9,y+.04,y+.2,K.stone,7);
    G.bar(t+step*.36,-1.63,.92,.46,y+.48,y+1.08,K.steel,3);
    G.bar(t+step*.36,-1.88,.74,.04,y+.63,y+.95,K.rail,3)
   }})
  }
  for(let k=0;k<6;k++){
   const y=3.5*k;
   F.bar(x,0,b,d+.22,y+.04,y+.28,K.stone,7);
   F.bar(x,d/2+.08,b*.64,.19,y+.82,y+2.86,K.glass,2);
   for(let j=-3;j<=3;j++)F.bar(s*(w/2-b+.64),j*d/9,.23,4,y+.83,y+2.9,K.glass,2)
  }
 }
 const gap=w-2*b+1.4;
 for(const s of [-1,1]){
  const z=s*(d/2-5);
  F.wall(0,z,gap,10,s>0?4:0,21.2,K.brickDark,237);
  swunK_roofCap(F,0,z,gap,10,22,K.brickDark,K.concrete,false);
  for(let i=s>0?1:0;i<6;i++){
   F.bar(0,z+s*5.08,gap-.6,.18,3.5*i+1,3.5*i+2.94,K.glass,2);
   F.bar(0,z+s*5.2,gap,.55,3.5*i+3,3.5*i+3.28,K.stone,7)
  }
  if(north)for(const side of [-1,1])F.wall(side*19,z,10,10,0,4,K.brick,237)
 }
 ctx.walk(u,v-d/2+10,u,v+d/2+1,4);
 if(north){
  ctx.row(u-11,v-23,u-11,v+23,10,11,1);ctx.row(u+11,v-23,u+11,v+23,10,11,0);
  F.bar(0,d/2+.3,19,.7,4,6.9,K.carbon,3);
  F.label('敬文园北楼',0,d/2+.7,16,5.46,2,K.gold)
 }
}

function swunSportsFence(F,x,z,len,a=0,h=2.9){
 const n=Math.ceil(len/4.5),c=Math.cos(a),s=Math.sin(a),K=SWUN_PAL;
 const point=(t,y)=>{const [X,Z]=F.pos(x+c*t,z+s*t);return [X,y,Z]};
 hit(...F.pos(x,z),len,.09,0,h,swunK_frameAngle(F)+a);
 for(let i=0;i<=n;i++){
  const t=len*(i/n-.5);
  rod(point(t,.04),point(t,h),.062,K.rail,3)
 }
 for(const y of [h/2,h])rod(point(-len/2,y),point(len/2,y),.052,K.steel,3);
 fine(()=>{for(let i=0;i<n*2;i++){
  const t=len*(i/(2*n)-.5),end=t+len/(2*n);
  for(const y of [.12,h])rod(point(t,y),point(end,h+.12-y),.015,K.rail,3,3)
 }})
}

function swunSportsAthlete(x,z,discus){
 const patina=0x5b634e,bright=0x92805a;
 block(x,z,4.63,3.46,0,.32,0xa9a596,7);
 block(x,z,3.72,2.73,.32,1.61,0x353933);
 box(x,z,3.84,2.85,1.61,1.77,0x847763,3);
 const pose=(off,s,lean)=>{
  const p=(u,y,v)=>[x+off+s*u,1.75+y,z+v];
  const hip=p(0,1.67,0),neck=p(lean,2.8,-.13);
  rod(hip,neck,.35,patina,3,7);
  rod(p(lean-.54,2.58,-.13),p(lean+.54,2.58,-.13),.225,patina,3,7);
  drum(neck[0]+.11*s,neck[2],4.5,5.05,.29,.24,bright,3,7);
  for(const d of [-1,1]){
   const knee=p(.34+d*.54,.86,-.3*d),ankle=p(-.16+d*.93,.14,.21*d);
   rod(hip,knee,.205,patina,3,6);rod(knee,ankle,.149,bright,3,6);rod(ankle,p(.14+d*.93,.1,.21*d),.125,patina,3);
   const elbow=p(lean+.92*d,discus?2.45+d*.47:2.56+d*.58,.09);
   const hand=p(lean+(discus?1.62:.63)*d,discus?2.49+d*.84:2.88+d*.81,.38);
   rod(p(lean+.49*d,2.59,-.13),elbow,.148,patina,3,6);rod(elbow,hand,.106,bright,3,6);
   if(discus&&d>0)drum(hand[0],hand[2],hand[1],hand[1]+.115,.34,.33,bright,3,10)
  }
 };
 if(discus)pose(-.43,1,.56);
 else for(const side of [-1,1])pose(.78*side,-side,.31);
 hit(x,z,2.13,1.53,1.77,5.02)
}

function* swunD4SwSports(ctx){
 const K=SWUN_PAL,halfTurn=Math.PI/2;
 ctx.unit('a210141',()=>{
  const F=ctx.frame(-426,255);
  swunSportsVault(F,72,56,13.4,6.6);
  F.wall(0,0,69,53,0,.065,K.stone,7);
  F.wall(0,0,23,32,0,.08,K.wood,234);
  basketball(...ctx.at(-426,255),0,0xc49562,0,1.25);
  for(const s of [-1,1]){
   const doors=s<0?[[0,12,0,5.4]]:[];
   swunK_openWall(F,0,26*s,69,0,13.4,.62,K.brick,237,doors);
   swunK_openWall(F,s*34,0,52,0,13.4,.64,K.brickDark,237,s>0?[[-20,6,0,4.6]]:[],'z');
   // Warm crash padding & framed emergency exits on north/south gable walls.
   F.bar(0,25.58*s,54,.18,.08,2.45,0xd6cbb8,3);
   F.bar(0,25.47*s,54,.06,2.22,2.45,0x2b557a,3);
   for(const e of [-1,1]){F.bar(e*18,25.48*s,2.2,.12,.08,2.55,K.steel,3);F.bar(e*18,25.40*s,1.8,.08,.08,2.35,0x243444,3)}
   // Side galleries, open at both ends. The east lobby meets the cross aisle.
   F.wall(s*38,0,8,51,4.9,5.32,K.stone,7);
   for(let j=-4;j<=4;j++)F.wall(s*41.2,j*6,.86,1.05,0,4.9,K.brick,237);
   for(let j=-5;j<=5;j++){
    const x=6*j;
    F.bar(x-2.93,s*26.5,.42,.6,5.85,13.39,K.stone,7);
    fine(()=>F.bar(x,s*26.48,5.6,.12,9.2,9.36,K.steel,3))
   }
   for(let j=-3;j<=3;j++)F.bar(s*34.37,j*6.8,.18,6.24,6.2,12.6,K.glass,2);
   for(let i=0;i<16;i++){
    const x=s*(13.45+i*.94),y=.08+(i+1)*.185;
    F.wall(x,0,.94,31,0,y,K.concrete,7);
    if(i%2)for(let j=-1;j<=1;j++){
     F.bar(x-s*.08,j*10.4,.48,8.6,y,y+.32,j?0x2b557a:0xb04330,3);
     F.bar(x+s*.22,j*10.4,.10,8.6,y+.34,y+.70,0x243444,3)
    }
   }
  }
  swunK_openDoorLeaves(F,0,-26,12,.65,4.75,-1);
  swunK_openDoorLeaves(F,34,-20,6,.07,4.5,1,'z');
  swunK_flight(F,0,-32,24,4,4,.06,.16,1);
  F.wall(0,-26,24,4,0,.7,K.stone,7);
  swunK_flight(F,0,-20,12,4,4,.06,.16,-1);
  F.wall(0,-29,28,6,5.4,5.84,K.stone,7);
  F.bar(0,-28.2,19,.7,11.7,15.9,K.gold,3);
  F.bar(0,-28.58,18.5,.16,11.95,15.65,0x342722,3);
  F.label('体育馆',0,-28.72,14,13.8,2.94,0xffdf82,Math.PI);
  // A suspended four-sided scoreboard, clear of the baskets and throwing arcs.
  F.wall(0,0,6,6,10.4,13.6,K.carbon,3);
  for(const s of [-1,1]){
   F.bar(0,s*3.03,5.55,.08,11.1,13,0x254768,251);
   F.bar(s*3.03,0,.08,5.55,11.1,13,0x254768,251);
   for(const t of [-1,1]){
    swunK_rod(F,s*2,t*2,0,0,13.6,19.9,K.rail);
    for(const [x,y,w,h] of [[0,11.42,.92,.14],[0,12.54,.92,.14],[-.39,11.42,.14,1.26],[.39,11.42,.14,1.26]]){
     F.bar(t*1.35+x,s*3.1,w,.08,y,y+h,K.gold,251);
     F.bar(s*3.1,t*1.35+x,.08,w,y,y+h,K.gold,251)
    }
   }
   for(const cy of [11.76,12.22]){F.bar(0,s*3.1,.16,.08,cy,cy+.16,K.gold,251);F.bar(s*3.1,0,.08,.16,cy,cy+.16,K.gold,251)}
  }
  for(let z=-20;z<=20;z+=10){
   F.bar(0,z,68,.22,13,13.28,K.steel,3);
   for(let i=-4;i<=4;i++){
    const x=7*i;
    swunK_rod(F,x,z,3.5,0,13.28,18.9-5*((x+3.5)/32)**2,K.steel);
    swunK_rod(F,x+7,z,-3.5,0,13.28,18.9-5*((x+3.5)/32)**2,K.steel);
    if(i||z)F.bar(x,z,3.6,.72,12.76,13,K.warmLight,251)
   }
  }
 },[[-462,227],[-390,227],[-390,283],[-462,283]],true);yield;

 ctx.unit('a210142',()=>{
  // Keep all four deck pieces on the dry side of the cut. The south opening
  // lines up with the changing rooms, with a stair down to the waterline.
  const F=ctx.frame(-302.5,216);
  F.wall(-28,0,6,25,0,.22,K.ivory,7);
  F.wall(26,0,2,25,0,.22,K.ivory,7);
  F.wall(-2,-15,58,5,0,.22,K.ivory,7);
  for(const s of [-1,1]){
   const l=s<0?-31:11.5,r=s<0?6.5:27;
   F.wall((l+r)/2,15.5,r-l,6,0,.36,K.ivory,7);
   swunSportsFence(F,(l+r)/2,18.5,r-l,0,1.5);
   swunSportsFence(F,-31,10*s,16,halfTurn,1.5)
  }
  swunSportsFence(F,-2,-17.5,58,0,1.5);
  swunSportsFence(F,26.85,.5,36,halfTurn,1.5);
  F.wall(9,16.45,5,4.1,0,.36,K.stone,7);
  F.wall(9,19,5,1,0,.18,K.stone,7);
  swunK_flight(F,9,12.5,5,1.9,3,0,.12,1);
  for(let i=0;i<8;i++){
   const z=(i-3.5)*2.8;
   F.wall(-25.7,z,.74,.58,.22,.8,K.steel,3);
   F.bar(-25.67,z,.94,.89,.8,.95,0x24758b,7);
   F.bar(-25.94,z,.15,.76,.95,1.06,K.ivory,7);
   F.bar(25.28,z,.42,.12,.22,.24,0x1f6f85,7)
  }
  F.wall(-13,-14.9,.86,.84,.22,2.54,K.steel,3);
  F.bar(-13,-14.7,1.57,1.25,2.54,2.72,0xc74f39,9);
  F.bar(-13,-15.26,1.57,.15,2.72,3.54,0xc74f39,9);
  for(const s of [-1,1])swunK_rod(F,-13+s*.45,-16.6,0,1.85,.24,2.62);
  fine(()=>{
   for(let j=-9;j<=8;j++){
    F.bar(j*3,-15,.034,5,.22,.23,K.concrete,7);
    if(j<2||j>4)F.bar(j*3,15.5,.034,6,.36,.37,K.concrete,7)
   }
   for(let j=1;j<=5;j++)F.bar(-13,-16.6+j*.31,.92,.08,.23+j*.4,.29+j*.4,K.rail,3)
  })
 });yield;

 // Recess the glazing behind the sills and projecting brick reveals.
 function windows(F,x,z,w,levels,h,side,first=0){
  const n=Math.max(2,Math.round(w/5)),step=w/n;
  for(let k=first;k<levels;k++){
   const y=k*h;
   F.bar(x,z+side*.22,w+.2,.58,y+h-.38,y+h-.12,K.stone,7);
   F.bar(x,z+side*.08,w-.48,.16,y+.8,y+h-.46,K.glass,2);
   fine(()=>{for(let j=0;j<n;j++){
    const t=x-w/2+step*(j+.5);
    F.bar(t,z+side*.19,.095,.2,y+.8,y+h-.46,K.steel,3);
    F.bar(t,z+side*.35,step-.45,.72,y+.66,y+.81,K.concrete,7)
   }})
  }
  for(let j=0;j<=n;j++)F.bar(x-w/2+j*step,z+side*.31,.46,.72,first*h,levels*h-.12,K.brick,237)
 }
 function lobby(F,w,d,levels,height,exhibit=false){
  const h=(height-.72)/levels;
  F.wall(0,0,w,d,0,.085,K.stone,7);
  F.wall(0,0,w,d,h,height-.72,exhibit?K.concrete:K.brick,exhibit?7:237);
  for(const s of [-1,1]){
   F.wall(s*(w/2-.25),0,.5,d,0,h,K.brick,237);
   swunK_openWall(F,0,s*(d/2-.24),w,0,h,.48,K.glass,2,[[0,5,0,3.14]]);
   swunK_openDoorLeaves(F,0,s*d/2,5,.085,3.06,s);
   windows(F,0,s*d/2,w,levels,h,s,1);
   F.bar(0,s*(d/2+1),11,2.7,3.25,3.53,K.ivory,7);
   for(let i=4;i<w/2;i+=4)F.bar(i*s,-d/2-.19,.28,.55,0,h,K.steel,3)
  }
  swunK_roofCap(F,0,0,w,d,height,K.stone,K.concrete,false);
  swunK_serviceCounter(F,-w*.24,1,6,.085);
  for(const s of [-1,1])F.bar(s*w*.23,0,7,.33,h-.16,h,K.warmLight,251);
  if(exhibit){
   for(const x of [5,10,15]){
    F.wall(x,0,3,2,.08,.94,K.concrete,7);
    for(let j=-1;j<=1;j++)F.bar(x+j*.72,j*.35,.64,1.14,.94,1.47+.2*j,K.ivory,7)
   }
  }else swunK_readingTable(F,w*.25,.5,.09)
 }
 ctx.unit('a210143',()=>lobby(ctx.frame(-293.7,248.4),41,12,3,11.6));yield;
 ctx.unit('a210144',()=>{
  const F=ctx.frame(-290.7,276.7);
  F.wall(0,0,11,6,0,3.1,K.brick,237);
  F.bar(0,0,11.7,6.7,3.1,3.39,K.ivory,7);
  for(let j=-1;j<=1;j++)F.bar(3*j,-3.06,2.1,.17,.36,2.79,K.rail,3);
  fine(()=>{for(let i=0;i<7;i++)F.bar(0,-3.18,8.1,.12,.55+.29*i,.64+.29*i,K.steel,3)})
 });yield;
 ctx.unit('a210145',()=>{
  swunSportsOval(ctx,-368,100,0);
  ctx.football(-368,100,100,64,'西南民大 · 南区足球场',Math.PI/2)
 });yield;
 ctx.unit('a210146',()=>swunSportsStand(ctx.frame(-451,98.5,-halfTurn),9));yield;
 ctx.unit('a210147',()=>swunSportsStand(ctx.frame(-309,100,halfTurn),6));yield;
 ctx.unit('a210148',()=>swunSportsAthlete(...ctx.at(-319,181),false));
 ctx.unit('a210149',()=>swunSportsAthlete(...ctx.at(-313,12),true));yield;
 ctx.unit('a210150',()=>{
  const F=ctx.frame(-541.8,314.3);
  lobby(F,43,18,3,12.5,true);
  for(const s of [-1,1]){
   F.wall(s*30.5,-3,18,24,0,11.78,K.brick,237);
   swunK_roofCap(F,s*30.5,-3,18,24,12.5,K.concrete,K.stone,false);
   windows(F,s*30.5,-15,18,3,3.88,-1);
   windows(F,s*30.5,9,18,3,3.88,1);
   F.bar(s*39,-3,1.2,24.9,0,12.46,K.concrete,7)
  }
  F.bar(0,-9.83,18,.62,4,6.73,K.carbon,3);
  F.label('建筑学院',0,-10.2,14,5.37,2.12,K.gold,Math.PI);
  ctx.plaza(-541.8,299,40,12)
 });yield;
 function shop(u,v,w,d,col){
  const F=ctx.frame(u,v);
  F.wall(0,0,w,d,0,6.3,K.ivory,7);
  for(const s of [-1,1]){
   F.bar(0,s*(d/2+.08),w-.75,.24,.24,2.72,K.glass,2);
   F.bar(0,s*(d/2+.42),w+.54,1.25,2.72,3.54,col,3);
   for(let k=-2;k<=2;k++)F.bar(k*w*.19,s*(d/2+.06),w*.14,.15,4.1,5.97,K.glassDark,2)
  }
  F.bar(0,0,w+.8,d+.82,6.3,6.62,col,3)
 }
 ctx.unit('a210151',()=>shop(-400.7,301.5,21,7,0x147049));
 ctx.unit('a210152',()=>shop(-476,24,15,9,K.brickDark));yield;
 ctx.unit('a210153',()=>{
  const u=-556.6,v=168.6,F=ctx.frame(u,v);
  // Two transverse courtyards, with a through lobby in the east spine.
  for(const s of [-1,1]){
   const G=ctx.frame(u+s*34,v,-halfTurn);
   if(s>0)lobby(G,26,16,5,19);
   else G.wall(0,0,26,16,0,18.28,K.brick,237);
   for(const t of [-1,1]){
    G.wall(t*38.5,0,51,16,0,18.28,K.brick,237);
    windows(G,t*38.5,8*s,51,5,3.64,s);
    windows(G,t*38.5,-8*s,51,5,3.64,-s)
   }
   swunK_roofCap(G,0,0,128,16,19,K.brickDark,K.concrete,false)
  }
  for(const z of [-56,0,56]){
   F.wall(0,z,52,16,z?0:4,18.28,K.brickLight,237);
   for(const s of [-1,1])windows(F,0,z+s*8,52,5,3.64,s,z?0:1);
   swunK_roofCap(F,0,z,52,16,19,K.brickDark,K.stone,false)
  }
  const G=ctx.frame(u+42,v,-halfTurn);
  G.bar(0,1.65,17,.54,4.05,6.96,K.carbon,3);
  G.label('敬文园南楼',0,1.96,14,5.5,2.14,K.gold);
  for(const s of [-1,1]){
   ctx.lawn(u,v+s*28,40,26);
   ctx.row(u-17,v+s*28,u+17,v+s*28,9,10,s<0?1:0)
  }
  ctx.walk(u-24,v,-471,v,5)
 });yield;
 ctx.unit('a210154',()=>swunSportsDorm(ctx,-510.7,53.8,33,82));yield;
 ctx.unit('a210155',()=>swunSportsDorm(ctx,-547.8,54.8,33,88));yield;

 ctx.unit('a210156',()=>{
  const F=ctx.frame(-507,-21);
  for(const s of [-1,1]){
   F.wall(s*8.5,14,1.46,2,0,6.38,K.brick,237);
   F.bar(s*8.5,14,1.68,2.25,.16,.78,K.concrete,7);
   F.bar(s*8.5,7, .28,14,6.16,6.49,K.steel,3);
   swunK_rod(F,s*8.5,14,0,-12,4,6.55,K.rail)
  }
  F.wall(0,14,20,4,6.12,6.64,K.stone,7);
  F.bar(0,0,19.5,1.12,6.23,6.84,K.stone,7);
  F.bar(0,.58,18,.1,6.29,6.52,K.warmLight,251);
  F.wall(-13,16,6,4.5,0,1.21,K.brick,237);
  F.wall(-13,16,6,4.5,1.21,3.4,K.glass,2);
  F.bar(-13,16,6.58,5.18,3.4,3.79,K.ivory,7)
 });yield;
 ctx.unit('a210157',()=>{
  // The ramp is native road geometry. Align walls tightly to v in [-36.95, -18.55]
  // so surface road 65017 (v=-12.8) and the bore throat stay completely clear.
  const mouth=-306.2,len=99.8,F=ctx.frame(mouth,-27.75),cover=-5.7;
  for(const s of [-1,1]){
   const z=s*9.20;
   F.wall(-len/2,z,len,1.18,-7,.54,K.concrete,7);
   F.bar(-len/2,z,len,1.4,.54,.72,K.ivory,7);
   F.bar(-len/2,z,len,.12,1.18,1.32,K.rail,3);
   for(let i=0;i<=16;i++)swunK_rod(F,-i*len/16,z,0,0,.72,1.29);
   for(let i=0;i<4;i++){
    const x=-2.5-5*i,h=2.45-.43*i;
    F.wall(x,z,5,1.46,.54,h,K.stone,7);
    F.bar(x,z,5,1.63,h,h+.17,K.ivory,7)
   }
   F.wall(1.3,z,2.6,1.52,-7,2.45,K.stone,7)
  }
  F.wall(1.3,0,2.6,20.4,-.85,2.45,K.stone,7);
  F.wall(3.8,0,2.4,20.4,-.85,.3,K.concrete,7);
  F.bar(1.3,0,2.88,20.9,2.45,2.67,K.ivory,7);
  F.bar(-.06,0,.13,18,-.85,.18,K.carbon,3);
  F.bar(-.06,0,.15,19,.87,1.2,K.rail,3);
  const edge=(x,y,z)=>{const [X,Z]=F.pos(x,z);return [X,y,Z]};
  for(const z of [-1.98,-1.52])quad(edge(-len,0,z),edge(-len,.42,z),edge(0,cover+.42,z),edge(0,cover,z),K.stone,7);
  quad(edge(-len,.42,-1.98),edge(-len,.42,-1.52),edge(0,cover+.42,-1.52),edge(0,cover+.42,-1.98),K.ivory,7)
 });yield;
 ctx.unit('a210158',()=>{
  ctx.plaza(-426,215,57,15);
  ctx.walk(-426,207,-426,172,6);
  ctx.walk(-426,215,-270,215,5);
  ctx.walk(-376,215,-376,290,4);
  ctx.walk(-493,102,-493,295,5);
  ctx.walk(-484,172,-320,172,4);
 });yield;
 ctx.unit('a210159',()=>{
  ctx.row(-486,48,-486,152,11,13,1);
  ctx.row(-480,184,-480,286,10,12,0);
  ctx.row(-577,247,-577,292,9,13,2);
  ctx.row(-563,269,-510,269,9,11,1);
  ctx.row(-371,226,-371,279,10,10,0);
 });yield;
 ctx.unit('a210160',()=>{
  ctx.row(-290,44,-290,173,11,12,0);
  ctx.row(-437,40,-437,144,10,12,1);
  ctx.row(-401,195,-349,195,9,10,2);
 });yield;
 yield
}
