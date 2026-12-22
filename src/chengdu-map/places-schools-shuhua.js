 // Former Chengdu No.14 at 43 Shuhua Street. This is the older city
 // school, distinct from Shishi High School, the other union schools and
 // the cross-street residential community. The entrance faces the street.
 function* shuhua(){
   place(68,'石室联合中学蜀华分校 · 原成都十四中',-2134,-12970,219,101,.548,23,294,1400);
   model.school={
     border:[[-11.8,-30],[-82.9,-29],[-107,-16.8],[-85.9,26.8],[-23.8,29.1],
       [-23.8,49],[9,48.2],[8.3,22.2],[99,24.2],[98.6,-33.2]],
     track:[52.22,-8.56,14.34,26.61,half,4,1.065,0x4f89ad]
   };
   mark(46,model.name,'石室蜀华（十四中）','蜀华街43号 · 东北门进校，向右到回廊和老树，向左到蓝跑道',
     3.4,-9.06,-34.13,[-61,-139,89,-8,5,2,59],.1,0,-9.06,-15);
   approach([[-9.06,-35.1],[-9.06,-23.5],[-9.06,1.34]],5.16,0xd5c8b8,.068);
   walk(-39.47,-.76,93.74,52.64,0xc4bbae);
   walk(52.1,-4.72,91.23,53.11);
   walk(-7.54,35.78,30.7,24.51);
   for(const row of [[[-91,4],[-45,-.25],[-8,1.28],[4.1,-.92]],
      [[-30.2,-20.1],[-30.1,6.37],[-29.45,24.43]],[[-8,1.28],[-7.04,30.18],[1.92,32.52]]])
     ribbonWalk(row,3.2,0xd5c9b9,.065,0xa0988c,.19);
   fence([[-87.78,-31.17],[-29.83,-29.56]],2.04,0xb7775c,0x935d4d);
   // Keep a walkable seam between the angled western wing and perimeter.
   fence([[-87.78,-31.17],[-108.32,-21.61],[-86.48,26.08],[-23.4,28.45],[-23.4,48.1],[-10.8,48.1]],2.51,0xd0b4a5,0xac6952);
   fence([[-3,48.1],[8.3,47.84],[8.01,22.1],[97.8,22.85],[97.8,-30.26],[.14,-29.97]],2.84,ivory,0x507685,i=>{
     if(i===5||i===6)fine(()=>shuFieldMural(i))
   });
   section(shuEntrance);yield;
   // A covered five-storey arcade along the courtyard, as seen from the tree.
   const tile={gallery:2.43,rail:0xf5f0e9,tiles:0xa14d40,posts:0xf4f0ea,cap:0xb75643,mullion:ivory,openRail:true,shutters:true};
   shuTeaching(2,-53.3,-22.53,68.88,11.86,5,.045,tile,5,5.22,()=>{
     fine(shuFlowers);
     wing(-93.84,-20.83,18.75,10.84,5,-.446,{...tile,crest:.58});
     wing(-94.87,-3.58,21.64,7.24,5,-2.01,{...tile,gallery:1.81})
   });yield;
   shuTeaching(3,-54.63,16.14,38.02,12.81,6,PI+.043,{...tile,tiles:0xb96252,cap:0x8f4c41},3,0);
   yield;
   section(()=>{
     wing(-16.62,32.73,25.72,9.95,6,-1.599,tile);
     wing(-3.71,41.21,15.43,9.13,6,PI-.034,{...tile,gallery:1.91,crest:.57})
   });
   yield;
   // Courtyard and a planted passage connecting the square to the field.
   const x=-48.72,z=-3.41;
   drum(x,z,.03,.41,3.36,3.32,0x965438,0,18);
   drum(x,z,.41,.55,3.45,3.45,0xb6997d,0,18);
   ring(x,z,.566,0,2.84,0x5a7a3d,grass,22);
   diskHit(x,z,3.34,.03,.55);
   shadeTree(x,z,16.28);
   for(const [x,z,h] of [[-76.17,-6.51,12.73],[-69.53,-1.83,10.41],[-23.52,6.58,12.5],[-16.55,9.27,10.39],
       [-41.39,3.33,8.67],[-14.39,-23.46,10.86],[2.82,-22.63,9.67],[3.37,31.12,10.96]])shadeTree(x,z,h);
   for(let i=0;i<5;i++)garden(16.28+i*14.62,18.14,9.44,3.18,2,10.86);
   shuCornerTrees();
   for(let i=0;i<5;i++)garden(18.27+i*16.46,-27.71,8.53,2.74,2,10.37);
   garden(-77.53,15.55,4.85,15.43,2,9.07,true);
   garden(-28.16,20.5,4.73,11.28,2,8.31,true);
   shuPergola();shuPaving();shuHistory();
   yield;shuPond();
   for(const p of [[-23.71,-7.2,8.2],[-61.41,-10.64,8.9],[-21.77,12.2,7.76],[96.31,1.88,9.68],[96.11,-21.58,8.97]])
     shuWillow(...p);
   for(const p of [[-24.21,-4.55,1.2],[-19.67,-4.51,.67],[-23.18,-9.34,.98],[-5.86,9.92,1.1],[8.78,9.62,.94],[5.93,13.48,1.48],[35.21,15.04,1.42]])
     shuPlanter(...p);
   yield;shuPlay();
   for(const x of [18.82,24.64])shuPingPong(x,12.3);
   for(const x of [17.06,19.45,21.84,24.23,26.62])shuBamboo(x,16.43);
   yield;
   runway();
   // Keep the hoop bases inside the inner kerb of this smaller oval.
   for(const u of [36.18,68.78])shuCourt(u,-8.54);
   for(const u of [48.75,56.24])badminton(u,-8.59,0,0x5275a0);
   // Red platform, flag standard, shaded court edge and the painted mural.
   shuStage();flag(41.72,13.01,11.07,0xcc2726,.17);
   for(let j=0;j<2;j++){
     const z=j?-27.45:12.51,cover=fixture(0x86aebe);
     for(let k=0;k<5;k++){
       const x=73.46+k*4.68;
       block(x,z,.125,.134,.05,3.46,0x507589);
       if(k===4)break;
       block(x+2.34,z,4.68,2.53,3.36,3.53,0x86aebe);
       shuCanopy(x+2.34,z);
       rod([x,2.67,z],[x,3.36,z+1.16],.054,ivory);
       rod([x,2.67,z],[x,3.36,z-1.16],.054,ivory)
     }
     cover()
   }
 }
 function shuEntrance(){
   // Grooved buff stone, a burgundy tablet, the rounded seal and the
   // folded stainless gate seen from Shuhua Street. The centre stays open.
   block(-20.19,-29.19,16.31,.71,0,3.2,0xc9a282);
   block(-13.04,-29.13,1.84,1.36,.03,4.38,0xe0ceb1);
   box(-20.88,-29.64,12.16,.27,.67,2.47,0x933c32);
   sign('石室联合中学蜀华分校',-20.89,1.83,-29.799,10.96,.928,0xf2c469,PI);
   sign('Chengdu Shishi Union Middle School',-20.91,1.04,-29.8,10.17,.319,0xecd48a,PI);
   block(-2.66,-27.32,5.04,4.82,.04,3.09,0xd9c4a3);
   block(-2.66,-27.32,5.51,5.27,3.09,3.34,0x6c675e);
   trim(-2.66,-29.78,3.97,.85,1.67,0x4a646f,pane);
   trim(-5.216,-27.48,2.97,.89,1.62,0x425a60,pane,half);
   block(-5.76,-28.97,.89,.42,.069,1.44,0x5a5149);
   for(const j of [-1,1]){
     const X=-9.06+j*2.24;
     drum(X,-32.12,.06,.79,.128,.128,0x879397,bronze,8);
     drum(X,-32.12,.64,.71,.136,.136,gold,bronze,8);
     diskHit(X,-32.12,.128,.04,.8)
   }
   fine(()=>{
     for(let i=0;i<15;i++)trim(-21.04,-29.566,14.52,.15+i*.206,.033,0x937353);
     for(let i=0;i<6;i++){
       const x=-11.91+i*.218;
       for(const b of [-1,1])
         rod([x-b*.166,.14,-29.23],[x+b*.166,1.57,-29.23],.033,0x8d8780,bronze);
       box(x,-29.23,.061,.061,.106,1.62,0xc5c1b7,bronze)
     }
     // Original stylised seal rather than photo or logo texture.
     const X=-13.04,Y=3.29,Z=-29.839;
     for(let i=0;i<18;i++){
       const p=(j,r)=>[X+r*cos(j*twice/18),Y+r*sin(j*twice/18),Z];
       quad(p(i,.47),p(i,.625),p(i+1,.625),p(i+1,.47),0x962c3b)
     }
     sign('蜀华',X,Y,Z-.018,.81,.43,0x9b3c46,PI);
     for(const x of [-2.68,-4.2,-1.2])trim(x,-29.802,.062,.85,1.67,ivory);
     trim(-2.66,-29.807,3.97,2.12,.074,ivory)
   });
   hit(-11.39,-29.22,1.42,.28,.05,1.56)
 }
 function shuPergola(){
   const done=fixture(0x85634a);
   for(let j=0;j<6;j++){
     const x=-5.11+j*2.61;
     for(const b of [-1,1])block(x,10.94+b*.91,.21,.21,.06,2.87,0x85634a);
     box(x,10.94,.17,2.47,2.79,2.93,0x795841)
   }
   block(1.41,10.94,13.78,2.22,2.92,3.11,0x48793b,grass);
   {
     for(let j=0;j<17;j++){
       const x=-5.13+j*.802;
       box(x,10.94,.11,2.54,2.87,2.99,0x966448);
       for(const b of [-1,1]){
         const l=.18+.54*abs(sin(j*1.86));
         trim(x,10.94+1.11*b,.74,3-l,l,j%2?0x3e7131:0x609139)
       }
     }
   }
   shuVines();done()
 }
 function shuHistory(){
   // Historical names at this address, in chronological order.
   const x=-15.82,z=17.8,done=fixture(0xf0ebdf,'pillar');
   block(x,z,14.4,.43,.05,3.62,0xf0ebdf);
   trim(x,z-.25,14.5,3.31,.09,grey);
   sign('蜀韵百年树',x,2.75,z-.26,5.64,.73,0x806752,PI);
   const dates=['1912','1922','1932','1952','2009'];
   const names=['储才中学','锦江公学','蜀华中学','成都十四中','石室联中'];
   for(let j=0;j<dates.length;j++){
     const u=x+(2-j)*2.72;
     box(u,z-.246,2.33,.12,.28,2.06,0x966644);
     trim(u,z-.315,2.21,.35,1.64,ivory);
     sign(dates[j],u,1.53,z-.33,1.16,.42,0x934936,PI);
     sign(names[j],u,.92,z-.33,2.02,.417,0x54463e,PI)
   }
   done()
 }

 // School-specific street fixtures. The contact ends on the top tangent of
 // each visible tube. Gaps remain open: no solid plate above the monkey bars.
 function shuPlay(){
   const blue=0x245391,lemon=0xf4c43a,shoe=0x416068;
   patch(90.58,17.92,12.89,7.92,.122,0x568ab0);
   for(let q of [-1,1])patch(90.58,17.92+q*3.78,12.81,.18,.138,0xf5d671);
   patch(90.58,18.18,12.71,.48,.135,0xe0c664);
   for(const b of [-1,1])patch(90.58+b*6.23,17.92,.09,7.47,.142,ivory);
   function upright(x,z,h){
     block(x,z,.15,.15,.04,h,blue);
     drum(x,z,.08,.29,.147,.121,shoe,0,7);
     drum(x,z,h-.18,h,.108,.098,lemon,0,7)
   }
   function crossbar(x,z,Z,y){
     rod([x,y-.052,z],[x,y-.052,Z],.057,lemon,0,7);
     hit(x,(z+Z)/2,.114,Z-z,y-.114,y)
   }
   function beam(x,X,z,y,c=lemon){
     rod([x,y-.057,z],[X,y-.057,z],.057,c,0,7);
     hit((x+X)/2,z,X-x,.116,y-.116,y)
   }
   // Alternating low-to-high rungs are part of each frame. Losing the
   // fixture removes the footholds, side rails, posts and braces together.
   function flight(x,X,z,Z,h,count){
     const dx=(X-x)/(count-1),dy=h/count;
     for(let i=0;i<count;i++){
       const u=x+i*dx,y=(i+1)*dy;
       crossbar(u,z,Z,y);
       if(!i)continue;
       for(const v of [z,Z])hit(u-dx*.5,v,abs(dx)+.008,.095,y-dy-.126,y-.035)
     }
     for(const v of [z,Z])
       rod([x-dx*.54,.061,v],[X,h-.087,v],.062,blue,0,6)
   }
   {
     const done=fixture(blue);
     upright(87,15.79,2.18);upright(89.11,15.79,2.18);
     beam(87,89.11,15.79,2.18);
     flight(84.76,87,15.29,16.29,2.18,8);
     done()
   }
   {
     const done=fixture(blue);
     for(const z of [19.85,20.61]){
       upright(86.04,z,1.31);upright(88.92,z,1.31);
       beam(85.86,89.11,z,1.31)
     }
     flight(84.52,85.86,19.85,20.61,1.31,5);
     done()
   }
   {
     const done=fixture(blue),z=15.23,Z=17.16,H=2.2;
     for(const x of [92.53,94.29]){
       for(const v of [z,Z])upright(x,v,H);
     }
     flight(90.29,92.53,z,Z,H,8);
     flight(96.53,94.29,z,Z,H,8);
     for(const v of [z,Z])beam(92.53,94.29,v,H,blue);
     for(let i=1;i<5;i++)crossbar(92.53+1.76*i/5,z,Z,H);
     done()
   }
 }
 function shuCornerTrees(){
   // Shrink the planter, keeping the exact addresses of the two old trees.
   const x=16.28+5*14.62,z=18.14;
   for(let i=0;i<2;i++){
     const u=x+9.44*((i+.5)/2-.5),v=z+cos(i)*.37;
     ring(u,v,.151,0,.66,0x64874f,grass,14);
     ring(u,v,.164,.51,.68,0xc5ae8c,paver,14);
     shadeTree(u,v,10.86*(1+.17*sin(x+z+i*5)))
   }
 }
 function shuPingPong(x,z){
   const done=fixture(0x993931);
   block(x,z,2.74,1.525,.824,.91,0x305fae);
   patch(x,z,2.71,.026,.918,ivory);
   for(const q of [-1,1]){
     patch(x,z+.742*q,2.71,.024,.918,ivory);
     patch(x+1.35*q,z,.022,1.5,.918,ivory);
     block(x+q*.84,z,.085,1.33,.1,.17,0x932d26);
     for(const k of [-1,1]){
       rod([x+q*.84,.13,z+k*.48],[x-q*.46,.817,z+k*.48],.052,0xaa4535);
       hit(x+q*.29,z+k*.48,.91,.094,.14,.81)
     }
   }
   hit(x,z,.024,1.76,.91,1.09);
   box(x,z,.036,1.76,1.054,1.094,0xcf3436);
   for(let j=0;j<=34;j++)trim(x,z+(j-17)*.05,.016,.914,.14,0xa32228,0,half);
   for(let j=0;j<4;j++)trim(x,z,1.76,.914+j*.036,.014,0xb8242c,0,half);
   done()
 }
 // The field colours differ from the red courts at the Wenmiao campus.
 function shuCourt(x,z){
   sportsCourt(x,z,12.96,21.86,ivory,0x427eb9);
   const paint=0xe7a875,teal=0x23826d;
   ring(x,z,.165,0,1.52,paint,0,24);
   ring(x,z,.18,1.51,1.6,ivory,0,24);
   for(const k of [-1,1]){
     const Z=z+k*6.11,at=d=>z+k*d;
     patch(x,at(8.47),4.51,4.75,.164,paint);
     ring(x,Z,.169,0,1.65,paint,0,20);
     patch(x+k*6.96,z,.11,21.88,.168,0xf4d963);
     fine(()=>{
       for(const b of [-1,1])patch(x+b*2.24,at(8.47),.092,4.82,.18,ivory);
       ring(x,Z,.181,1.64,1.74,ivory,0,22);
       patch(x,Z,4.52,.084,.181,ivory);
       const a=k>0?PI:0;
       ring(x,at(9.57),.179,5.58,5.67,ivory,0,26,1,a,a+PI)
     });
     // Keep the address of the original post. Glass looks through to the
     // trees but still intercepts shots over the full board.
     const done=fixture(teal),B=at(9.93),P=(off,h,d)=>[x+off,h,at(d)];
     block(x,at(11.45),.92,1.19,.08,.68,teal);
     block(x,at(11.45),.273,.28,.68,3.21,teal);
     block(x,at(10.72),.168,1.49,2.98,3.16,teal);
     hit(x,B,1.81,.103,2.98,4.06);
     for(const b of [-1,1]){
       rod(P(0,2.37,11.45),P(b*.86,3.02,9.95),.054,teal);
       rod(P(0,3.17,11.45),P(b*.86,4.03,9.94),.032,teal);
       for(const [w,h,y,c] of [[1.81,1.08,3.52,0x92c7c5],[.67,.5,3.39,ivory]]){
         box(x,B,w,.071,y+b*h/2-.019,y+b*h/2+.019,c);
         box(x+b*w/2,B,.039,.072,y-h/2,y+h/2,c)
       }
     }
     hit(x,at(9.55),.541,.531,2.83,3.18);
     ring(x,at(9.55),3.16,.224,.266,0xe94c35,0,12);
     box(x,at(9.82),.125,.23,3.09,3.153,0xe94c35);
     for(let j=0;j<8;j++){
       const a=j*PI*.25;
       rod(P(.24*cos(a),3.15,9.55+.24*sin(a)),P(.142*cos(a+.59),2.79,9.55+.142*sin(a+.59)),.013,ivory,0,3)
     }
     done()
   }
 }
 // Split the mural at the same seam as the east wall. Keep every leaf and
 // the bird on its own wall span so that a broken panel leaves no floating ink.
 function shuFieldMural(i){
   const lo=i===6?-30.26:-3.705,hi=i===6?-3.705:22.85;
   const colors=[0x466e37,0x6a914b,0x236746,0x84a13e,0x375844];
   trim(97.492,(lo+hi)/2,hi-lo,.43,.4,0x377952,0,half);
   for(let j=0;j<39;j++){
     const z=lo+.61+j*.66,h=.43+(.64+1.22*abs(sin(j*1.863)))*(.76+.22*cos(j*.68));
     const u=97.474-(j%3)*.016,k=.51*cos(j*1.97),v=z+k*.33;
     quad([u,.44,z],[u,.24+h*.55,v+.3],[u,h,z+k],[u,.27+h*.55,v-.24],colors[j%5]);
     quad([u-.009,.44,z],[u-.009,.48,v+.12],[u-.009,h-.084,z+k*.98],null,0x8aab52)
   }
   if(i===5){
     sign('阳光体育',97.406,2.13,1.12,7.67,.96,0x244874,half);
     const p=(z,y,r=0)=>[97.404-r,y,13.13+z];
     quad(p(-.74,.65),p(-.35,1.37),p(.48,1.09),p(.81,.58),0x253443);
     quad(p(-.49,.96),p(-.26,1.93),p(.06,1.99),p(-.04,1.08),0x293951);
     quad(p(-.5,1.69,.012),p(-.28,1.98,.012),p(-1.04,1.91),p(-1.27,1.58),0xf5b537);
     quad(p(-.26,1.81,.018),p(-.08,1.95,.018),p(-.12,1.43,.018),p(-.35,1.33,.018),ivory);
     quad(p(-.31,1.93,.025),p(-.22,1.95,.025),p(-.24,1.84,.025),null,iron);
     quad(p(-.12,1.09,.03),p(.28,1.07,.03),p(.63,.65,.03),null,0x49729a)
   }
   trim(97.49,(lo+hi)/2,hi-lo,2.63,.19,0x37669c,0,half);
   trim(97.49,(lo+hi)/2,hi-lo,2.53,.091,0xf6ce47,0,half)
 }
 function shuCanopy(x,z){
   // Existing cover posts and the new barrel vault fracture together.
   const collision=roofShape(x,z,4.68,2.63,3.53,0);
   const pt=(side,j)=>[x+side*2.34,3.53+.48*(1-(j/4)**2),z+1.315*j/4];
   for(let i=-4;i<4;i++){
     const a=pt(-1,i),b=pt(-1,i+1),c=pt(1,i+1),d=pt(1,i);
     quad(a,b,c,d,i<1?0x91bdd2:0x6999b6);
     collision(a,b,c,d);
     rod(a,b,.031,ivory);rod(d,c,.031,ivory);
     for(const side of [-1,1]){
       const [X,Y,Z]=pt(side,i);
       if(!(i%2))rod([X,3.48,Z],[X,Y,Z],.028,ivory)
     }
   }
 }
 function shuStage(){
   const done=fixture(0xb62c24,'pillar');
   block(52.3,12.88,17.43,4.37,.07,.63,0xb52e28);
   patch(52.3,12.88,17.45,4.38,.64,0xc64236);
   block(52.3,10.24,13.22,1.02,.03,.277,0xb63932);
   block(52.3,9.48,12.38,.68,.03,.14,0xd35546);
   for(const [x,z,w,y] of [[52.3,9.17,12.31,.151],[52.3,9.78,13.18,.29],[52.3,10.74,17.43,.657]])
     patch(x,z,w,.042,y,0xe1ae7e);
   for(let j=1;j<12;j++)trim(43.59+j*1.452,10.682,.026,.284,.333,0x982822);
   done();
   const board=fixture(0x294861);
   block(52.3,14.68,15.62,.41,.6,5.41,0x294861);
   // The frame remains supported if a shot only breaks the red riser.
   for(const x of [45.44,49.77,54.93,59.12])block(x,14.68,.23,.236,.03,.61,iron);
   trim(52.3,14.463,15.58,.68,.58,0x9cabb6);
   for(let j=0;j<=14;j++)trim(44.61+j*1.1,14.45,.037,.68,.58,0x364757);
   for(const y of [1.45,5.03])trim(52.3,14.45,14.57,y,.046,0x9dbcca);
   for(const b of [-1,1]){
     trim(52.3+b*7.29,14.45,.045,1.45,3.63,0x9dbcca);
     for(let j=0;j<3;j++){
       const u=57.91,h=1.63+j*.193,p=(x,y)=>[u+x*b,y,14.44];
       quad(p(0,h),p(1.14,h+.19),p(1.14,h+.31),p(0,h+.13),j?0x70aece:0x507da2)
     }
   }
   sign('石室联合中学蜀华分校',52.3,3.67,14.43,13.76,1.19,ivory,PI);
   sign('原成都市第十四中学',52.3,2.1,14.43,8.79,.71,0xf4ce86,PI);
   board()
 }
 // The woven edge droops in front of the beams, not across the walking
 // channel. Keep the entire vine in the pergola's accessory range.
 function shuSprig(x,z,y,h,w,angle,tone){
   const c=w*cos(angle),s=w*sin(angle),f=h*.104;
   const low=[x+s,y-h,z-c],p=[x+f*cos(angle+.92),y-h*.49,z+f*sin(angle+.92)];
   const l=[p[0]-c,p[1],p[2]-s],r=[p[0]+c,p[1],p[2]+s];
   quad([x-c*.71,y,z-s*.71],[x+c*.71,y,z+s*.71],r,l,tone);
   quad(l,r,low,null,tone);
   for(const b of [-1,1])
     quad(p,[p[0]+c*b,p[1]+w*b,p[2]+s*b],[p[0]+2*c*b,p[1]-.31*h+w*b,p[2]+2*s*b],null,b<0?0x71934a:0x598444)
 }
 function shuVines(){
   for(let j=0;j<14;j++){
     const x=-5.07+j*.988,r=.73+.14*cos(j*1.79),y=3.24+.13*sin(j*.9);
     for(const b of [-1,1]){
       const z=10.94+b*.82;
       drum(x,z,2.87,y,r*.74,r,j%2?0x2c5933:0x395f35,0,6,1.11,false);
       drum(x,z,y,y+.31,r,r*.42,j%2?0x568045:0x638845,0,6,1.11);
       for(let k=0;k<6;k++){
         const u=x+(k-2.5)*.163,v=z+b*(.63+.132*sin(j+k)),h=.45+.77*abs(sin(u*3.53));
         shuSprig(u,v,y+.09,h,.074,.31*cos(k+j),k%2?0x527837:0x385e31)
       }
     }
   }
   for(let j=0;j<6;j++){
     const u=-5.11+j*2.61;
     for(const b of [-1,1]){
       const x=u+b*.12,z=10.94+b*.91;
       rod([x,.11,z],[u-.13,1.49,z+.13],.077,0x5d412e);
       rod([u-.13,1.49,z+.13],[x+.58,2.98,z],.057,0x593d28);
       for(const k of [-1,1]){
         const p=[x,2.09,z];
         rod(p,[x+k*.81,2.81,z],.067,0x85634a);
         rod(p,[x,2.81,z+k*.75],.066,0x85634a)
       }
     }
   }
 }
 function shuWillow(x,z,h){
   const first=target.i.length,r=h*.235;
   drum(x,z,.03,1.23,.216,.173,0xeee8d8,0,7,1,false);
   drum(x,z,1.23,h*.52,.173,.106,0x69452e,0,7,1,false);
   for(let j=0;j<6;j++){
     const a=x+twice*j/6,C=cos(a),S=sin(a),u=x+r*C,v=z+r*S,y=h*(.68+.088*sin(j*2.41+x));
     const p=[x+r*C*.67,y+.15,z+r*S*.67];
     rod([x,h*.36,z],p,.085,0x684739);
     rod(p,[u,y-.28,v],.05,0x614234);
     drum(p[0],p[2],y-.79,y+.19,r*.33,r*.58,j%2?0x396338:0x4d783d,0,7,.96,false);
     drum(p[0],p[2],y+.19,y+.82,r*.58,r*.23,j%2?0x719a4f:0x648b49,0,7,.96);
     for(let k=0;k<13;k++){
       const t=a+(k-6)*.088,R=r*(.97+.176*cos(k*2+j)),H=y-(1.7+1.46*abs(sin(k*.94+x+j)));
       shuSprig(x+cos(t)*R,z+sin(t)*R,y+.19,min(H-.16,h*.54),.061+.018*cos(j+k),t+half,
         [0x598340,0x6f9b4c,0x426f36,0x7f9d42][k%4])
     }
   }
   if(typeof CityProps==='undefined')return diskHit(x,z,.208,0,h*.56);
   const [X,Z]=world(x,z);
   CityProps.tag(target,first,'tree',X,0,Z,.411,h*.55,0x557a3d,CityProps.crown(X,h*.648,Z,r*1.19,h*.42,0x5e853f))
 }
 function shuPlanter(x,z,h){
   const done=fixture(0x7a543c,'pillar');
   drum(x,z,.06,.45,.54,.61,0x875738,0,8);
   drum(x,z,.42,.48,.63,.63,0xa8714d,0,8);
   diskHit(x,z,.576,.06,.48);
   drum(x,z,.48,.495,.54,.54,0x554834,0,8);
   for(let i=0;i<5;i++){
     const u=x+cos(i*2.512)*.29,v=z+sin(i*2.512)*.29,y=.55+h*(.42+.18*sin(x+z+i));
     rod([x,.48,z],[u,y,v],.036,0x664a34);
     drum(u,v,y-.17,y+.06,.19,.33,i%2?0x355d2b:0x3a753c,0,5,1,false);
     drum(u,v,y+.06,y+.27,.33,.15,i%2?0x77a146:0x91ad4a,0,5);
     const X=x+1.98*(u-x),Z=z+1.98*(v-z);
     drum(X,Z,y-.064,y+.063,.038,.109,i%2?0xf5dab4:0xe16b70,0,5)
   }
   done()
 }
 function shuPond(){
   const x=-18.87,z=-7.24,r=4.07;
   // Blue exercise tiles beside the pond leave the school gate axis clear.
   patch(-15.46,-7.18,12.11,8.61,.085,0x729cbd);
   fine(()=>{
     for(let i=0;i<13;i++)patch(-21.47+i,-7.18,.018,8.61,.094,0x376d9a);
     for(let j=0;j<10;j++)patch(-15.46,-11.42+j*.94,12.11,.018,.094,0x406c92)
   });
   patch(-21.73,-7.18,7.47,7.81,.098,0x6e914d,grass);
   ring(x,z,.116,0,r,0x658e80,water,32,.496);
   let done;
   for(let j=0;j<32;j++){
     const a=j*twice/32,u=x+r*cos(a),v=z+r*.496*sin(a),c=abs(cos(a)),R=.51-.22*c;
     const y=.189+.103*abs(sin(j*1.58));
     if(j%4===0)done=fixture(0x837966,'pillar');
     drum(u,v,.058,y,R,.81*R,j%2?0x72695d:0x948974,0,6);
     diskHit(u,v,R*.923,.058,y);
     if(j%5===2){
       for(let k=0;k<9;k++){
         const b=k*2.1-j,U=u-.24*cos(a)+.133*cos(b),V=v-.24*sin(a)+.125*sin(b);
         quad([U,.113,V],[U-.075,.13,V+.093],[U+.19*cos(b),.52+.43*abs(sin(b)),V+.23*sin(b)],null,k%2?0x447038:0x719334)
       }
     }
     if(j%4===3)done()
   }
   fine(()=>{
     for(let k=0;k<9;k++){
       const b=twice*k/9,u=x+3.17*cos(b),v=z+1.28*sin(b);
       ring(u,v,.124,0,.18+.045*sin(k),0x4a834a,0,9,.79,b,b+5.72);
       if(k%3===0)drum(u,v,.13,.215,.046,.132,0xf2a1a2,0,6)
     }
   })
 }
 function shuPaving(){
   patch(2.74,15.19,10.12,5.55,.079,0x70a243,grass);
   for(let i=0;i<18;i++)for(let j=0;j<3;j++){
     const x=-4.71+i*.62,z=7.56+j*.62;
     patch(x,z,.605,.605,.086,(i+j)%2?0x52a3bd:0xe7c348);
     fine(()=>ring(x,z,.097,.098,.146,0xffedbf,0,6))
   }
 }
 // Reserve the original exterior UV addresses for saved damage. The
 // reference vertices have neither draw indices nor a collision volume.
 // New classroom walls follow *all* the old faces, including the annex.
 function shuTeaching(part,x,z,w,d,levels,a,tile,count,setback,annex){
   section(()=>{
     const start=target.i.length,g=tile.gallery;
     box(x+sin(a)*g/2,z-cos(a)*g/2,w,d-g,0,levels*3.65,tile.tiles,0,a);
     target.i.length=start;
     const outer=model.capture,interior=model.capture=[];
     wing(x,z,w,d,levels,a,{...tile,classes:{count,setback,tiles:tile.tiles}});
     model.capture=outer;
     annex?.();outer.push(...interior)
   });
   plots.get('a680'+part).lots[0].limit=part===2?23:20
 }
 // The older school has a straight white railing, no projecting bays
 // or assembly posts. Its stair flights have the same rise as Wenmiao.
 function shuGallery(x,z,w,d,levels,a,depth,rise,opt){
   const f=d/2,ca=cos(a),sa=sin(a),edge=opt.rail,porcelain=ivory;
   const pos=(u,v)=>[x+ca*u-sa*v,z+sa*u+ca*v];
   const p=(u,v,h)=>[x+ca*u-sa*v,h,z+sa*u+ca*v];
   const slab=(u,v,W,D,h,H,c,m=0)=>block(...pos(u,v),W,D,h,H,c,m,a);
   const band=(u,v,W,D,h,H,c,m=0)=>box(...pos(u,v),W,D,h,H,c,m,a);
   function post(u,v,H){
     slab(u,v,.38,.4,.05,H,opt.posts);
     fine(()=>band(u,v,.49,.49,.08,.62,grey))
   }
   function rail(u,v,U,V,h,high=false){
     const l=hypot(U-u,V-v),t=atan2(V-v,U-u),top=h+(high?1.19:1.08);
     const [x,z]=pos((u+U)/2,(v+V)/2);
     hit(x,z,l,.17,h-.04,top,a+t);
     box(x,z,l,.204,top-.11,top,edge,0,a+t);
     box(x,z,l,.15,h,h+.18,edge,0,a+t);
     fine(()=>{
       const n=ceil(l/.183);
       for(let j=0;j<n;j++){
         const r=(j+.5)/n;
         box(...pos(u+(U-u)*r,v+(V-v)*r),.033,.053,h+.18,top-.11,ivory,0,a+t)
       }
     })
   }
   const n=ceil(w/3.85);
   for(let i=0;i<=n;i++){
     const u=i===0?-w/2+.22:i===n?w/2-.22:w*(i/n-.5);
     if(u<=5.98||u>=8.24)post(u,f-.36,levels*rise)
   }
   for(let k=0;k<levels;k++){
     const h=.14+k*rise;
     slab(0,f-depth/2,w,depth,k?h-.253:0,h,0xcbc5b6,paver);
     if(!k)continue;
     rail(-w/2,f,5.98,f,h);rail(8.24,f,w/2,f,h);
     for(const side of [-1,1])rail(side*w/2,f-depth,side*w/2,f,h);
     fine(()=>{
       for(let i=1;i<n;i+=2)band(w*(i/n-.5),f-depth/2,1.25,.224,h-.321,h-.251,0xffedcb,whiteLight)
     })
   }
   schoolFlights({pos,p,slab,band,post,rail,f,levels,rise,a,edge,porcelain})
 }
 function shuFlowers(){
   // Fastened outside the rail, in the same near mesh & removal interval.
   const a=.045,c=cos(a),s=sin(a);
   for(let j=0;j<9;j++)for(let i=1;i<=4;i++){
     const u=68.88*((2*j+1.5)/18-.5),x=-53.3+u*c-6.11*s,z=-22.53+u*s+6.11*c,y=i*3.65+.67;
     if(u>5.17&&u<15.92)continue;
     for(const b of [-1,1])box(x+b*.41*c,z+b*.41*s,.056,.42,y-.044,y+.42,iron,0,a);
     box(x,z,1.37,.394,y,y+.227,0x955840,0,a);
     box(x,z,1.288,.326,y+.227,y+.334,0x49733b,0,a);
     for(let k=-1;k<=1;k++){
       const h=y+.47+.061*cos(i*1.65+j+k);
       box(x+k*.397*c,z+k*.397*s,.339,.279,y+.339,h,(j+i+k)%2?0xbc4b76:0xdf8198,0,a)
     }
   }
 }
 function shuBamboo(x,z){
   const done=fixture(0x428349,'hedge');
   for(let j=0;j<4;j++){
     const u=x+(j-1.5)*.55,v=z+.18*cos(j),h=2.61+.65*sin(j*1.64+x);
     block(u,v,.081,.082,.04,h,0x68823a);
     for(let k=1;k<=3;k++){
       const a=x+k*2+j,y=h*(.24+k*.22),X=u+.39*sin(a),Z=v+.24*cos(a);
       rod([u,y-.45,v],[X,y,Z],.035,0x59702e);
       drum(X,Z,y-.36,y+.11,.57,.354,j%2?0x315832:0x406839,0,6,.88);
       for(let m=0;m<6;m++){
         const A=a+m*1.046;
         shuSprig(X+.4*cos(A),Z+.36*sin(A),y,.37+.42*abs(cos(k+A)),.083,A+half,
            m%2?0x416b34:0x638549)
       }
     }
   }
   done()
 }
