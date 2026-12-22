 // Site 69 is the original school around the alley courtyard on Wenmiao
 // Front Street. Its visitor entrance is the vermilion gate, not the service
 // entrance near Wenweng Road. The school north of the ring road is Beihu.
 function* wenmiao(){
   place(69,'成都石室中学 · 文庙校区',-1644,-12325,312,268,.603,27,355,1780);
   model.school={
     border:[[-67.6,97.5],[111.8,98],[128.4,77.6],[112.8,-46.49],
       [144.27,-51.11],[145.18,-44.88],[159.43,-46.97],[154.46,-80.81],[140.21,-78.72],
       [141.54,-69.71],[137.58,-69.13],[139.16,-58.35],[143.12,-58.93],[143.74,-54.68],
       [112.32,-50.07],[107.1,-91.7],[95,-97.7],[-38,-105.6],
       [-38,-127.3],[-98.6,-131.8],[-153.6,-131.4],[-154.4,-70.4],[-107.8,-65.3],
       [-110.4,-41.8],[-71.85,-41.2],[-72.7,-29.22],[-53.3,-29],[-61,35],[-61,51]],
     track:[72.5,13.7,24.56,36.24,0,6,1.055,0xa5453d]
   };
   mark(47,model.name,'石室中学（四中）','文庙前街93号 · 双阁后进中庭，11:30 至 14:00 吼楼，沿外梯上教室',
      6,41.3,98.28,[147,150,94,21,6,7,55],.17,0,41.3,79);
   // Enter on foot. Avoid the two pre-existing shop doors at (-41.9,89.9)
   // and (-145.6,-123.9) and the full-width western service lane.
   // Run the entrance paving below both the street and the stone apron.
   // The top of the apron must still meet the foot of the red incline.
   approach([[41.3,99.1],[41.3,79.2],[32.7,78.8]],5.06,0xc8bfb2,.044);
   walk(21,33,145,126);walk(8,-62,115,64);walk(-59,-76,74,68);
   walk(-118,-87,69,35);walk(74,-74,68,42);
   walk(82,44,47,96);walk(79,-14,43,48);walk(112,59,19,49);
   for(const row of [
     [[32.7,78.8],[37,7.2],[39.4,-33.5],[41.1,-61.5],[65.2,-60.9]],
     [[33,73.2],[13.2,73.3],[10.45,70.16],[-7.52,70.21],[-10.46,74.4],[-17.7,74.4]],[[-7.5,74.2],[-5.6,24.5],[-5.1,10.7]],
     [[-7,62],[-27.5,61.2],[-27.1,53.3],[-53.9,52.8]],
     [[-43.8,-61.2],[8.5,-61.4],[41,-61.6]],[[8.5,-61.4],[6.5,-34.9]],
     [[-21.1,-61.3],[-23.7,-36.2],[-24.5,-20.1]],[[-23.7,-36.2],[39.4,-33.5]],
     [[-43.8,-61.2],[-45.3,-44.2],[-53.9,52.8]],[[37,7.2],[3,4.6],[-5,10.7],[-11,2.8],[-2.7,-3.3],[3,4.6]],
     [[-11,2.8],[-28,.9]],[[-2.7,-3.3],[-.9,-17.5]]
   ]){
     // The centre of either path covers the pale edging at a junction.
     // An unbroken bed also avoids a gap along the mitred bends.
     ribbonWalk(row,3.63+2*.21,0xd9d4c9,.056,0,0);
     ribbonWalk(row,3.63,0xa9a69c,.069,0,0)
   }
   fence([[-67,92],[-62,48],[-60,28],[-56,-25],[-52,-29]]);
   fence([[-67,92],[-67,95.2],[-49,95.2]]);
   fence([[-35,95.2],[30.6,95.2],[32.1,92.3]],3.09,ivory,jade,i=>{
     if(i!==2)return;
     vermilionReturn(-1);
     // The brass lettering and backing leave with this wall run.
     box(19.3,95.45,11.14,.19,.67,2.65,0xb3aca1);
     box(19.3,95.57,10.73,.12,.78,2.53,0x252832);
     sign('成都石室中学',19.3,1.66,95.665,9.12,1.31,0xe6bc65)
   });
   fence([[50.5,92.3],[52,95.2],[110.5,95.2],[126.4,76.3],[108.6,-63.1]],2.58,ivory,jade,i=>{
     if(!i)vermilionReturn(1)
   });
   fence([[107.2,-73],[104.7,-91.7],[94.6,-96],[-34,-103.6]]);
   // The white returns meet the piers on Xiawangjiaguai Street. The
   // narrower opening on the west leads to the surveyed service lane.
   // Append these runs after the east wall to preserve existing plot IDs.
   fence([[-130.45,-130.19],[-153.5,-130.19],[-154.06,-70.86],[-107.53,-65.77],
     [-103.48,-41.59],[-71.4,-40.96],[-72.2,-29.64],[-52,-29]],2.53,0xf4f2ea,0x454c4b,i=>{
     if(i)return;
     block(-130.61,-130.19,.71,.73,0,4.21,ivory);
     block(-127.89,-130.19,5.54,.67,3.93,4.21,ivory);
     block(-127.89,-130.19,5.95,.89,4.21,4.39,jade,shingle)
   });
   fence([[-109.55,-130.19],[-98.6,-130.19],[-38.33,-126.98],[-38.23,-119.04]],2.53,0xf4f2ea,0x454c4b);
   fence([[-38.23,-113.64],[-34,-103.6]],2.53,0xf4f2ea,0x454c4b);
   // The long east wall runs parallel to Wenweng Road. Keep a continuous
   // shaded pavement between the wall and the westbound kerb, with a gap at
   // the service gate, instead of ending the street at a strip of empty turf.
   const east=v=>120.52+.1404*v;
   const pave=[-95,12,77,96].map(v=>[east(v),v]);
   ribbonWalk(pave,6.09,0xb9b8a9,.05,0x898a7e,.18);
   ribbonWalk(pave.map(([u,v])=>[u-.64,v]),.371,0xd7be7a,.074,0xcbb475,.035);
   for(const v of [-88,-76,-54,-36,-18,1,19,35,54,73,88]){
     const u=east(v)+1.58;
     patch(u,v,1.5,1.6,.076,0x7d8070,0,-.14);
     patch(u,v,1.27,1.37,.086,0x63774a,grass,-.14);
     shadeTree(u,v,8.59+1.46*sin(v*1.32))
   }
   // Trees stand inside the wall. Keep the narrow frontage, both shop
   // approaches and the sightline between the name and gate unobstructed.
   for(const [x,z,h] of [[-30.4,93,8.44],[-17.77,93.26,9.47],[-3.52,93.68,10.69],
       [8.61,93.31,8.19],[28.37,93.41,8.83],[78.3,93.9,9.59]]){
     shadeTree(x,z,h)
   }
   for(const [u,w] of [[-29.62,9.72],[-12.15,23.65],[5.94,9.1],[80.47,55.48]]){
     box(u,95.61,w,.47,.02,.25,0x7c7464,paver);
     box(u,95.61,w-.12,.43,.22,.53,0x4a7544,grass);
     fine(()=>{
       const count=ceil(w/.89);
       for(let i=0;i<count;i++){
         const X=u+w*((i+.5)/count-.5);
         box(X,95.63,w/count,.37,.48,.59+.067*sin(1.23*X),i%3?0x749141:0x628337,grass)
       }
     })
   }
   section(redGate);
   gateTree(35.19,-1);
   yield;
   // Five-storey galleries around a planted quad. The two signed axial halls
   // remain open at ground level. Wings repair separately from the footpaths.
   section(()=>wing(-3,-21.36,54.3,10.79,5,0,{court:true,gallery:2.75,hall:6.1,shutters:true}));
   section(()=>wing(-6,20.31,54.1,10.36,5,PI,{court:true,gallery:2.66,hall:6.34,shutters:true}));
   section(()=>wing(-37.74,1.78,25.84,18.7,5,-half,{court:true,gallery:3.1,shutters:true}));
   yield;
   for(const [x,z,w,d,n] of [[31.22,-14.48,11.37,12.98,5],[27.48,29.57,11.61,10.13,5],
       [-37.68,-18.35,14.34,13.25,5],[-41.31,22.82,14.57,15.62,5]]){
     section(()=>cornerTower(x,z,w,d,n));yield
   }
   section(skyGallery);yield;
   section(()=>wing(-41.09,37.39,14.91,11.04,4,-half,{gallery:2.42}));
   section(()=>wing(19.3,32.31,13.14,8.55,4,half,{gallery:2.24}));
   section(()=>wing(-32.18,-42.08,29.68,10.58,2,half,{gallery:2.15}));
   section(()=>wing(-61.43,-35.62,17.55,10.97,2,.066,{tiles:0xe6d8c2}));
   yield;
   hallCourt();section(lectureHall);yield;
   section(shuttleWings);yield;
   section(()=>{
     wing(-21.94,-88.15,30.6,20.8,7,.034,{gallery:2.19,shutters:true});
     wing(-31.62,-70.42,12.91,15.54,7,.025);
     // The service wing has a diagonal return facing the sculpture garden.
     wing(-19.38,-75.87,20.27,6.51,7,-.697,{crest:.64});
     courtWindows()
   });
   section(()=>wing(8.63,-79.72,19.43,11.24,6,.076,{gallery:2.12}));
   section(()=>wing(45.53,-78.21,44.52,16.36,4,.078,{gallery:2.43,shutters:true}));
   yield;
   section(schoolGym);
   section(()=>wing(63.03,88.69,23.37,8.94,3,PI-.103,{tiles:0xcca08b}));
   section(()=>{
     wing(96.19,87.79,20.27,12.41,7,PI-.064,{shutters:true});
     wing(111.42,80.26,21.81,12.44,7,2.289,{shutters:true,crest:.66});
     wing(115.42,62.71,23.51,12.19,7,1.501,{shutters:true})
   });
   yield;
   runway();
   const jadeCourt=0x5aab96;
   for(const b of [-1,1]){
     for(const x of [57.93,69.22])volleyball(x,13.7+b*12.76);
     for(const x of [58.83,72.51])halfCourt(x,13.7+b*31.9,b,jadeCourt);
     basketball(86.19,13.7+b*24.22,0,jadeCourt)
   }
   shuttleYard();
   yield;
   gardenCourt();
   yield;
   flagTerrace();
   flag(40.61,6.33,13.16,0xca2520,-1.418);
   flag(40.68,8.32,12.37,0xe7af31,-1.418,1.53);
   flag(40.68,4.34,12.37,0x198065,-1.418,1.53);
   // East path never puts a plant on the sprint track or its run-out.
   for(const [x,z,n,h] of [[38.75,42.11,3,9.42],[42.26,-33.56,3,9.86],[103.1,-1.96,6,12.1],[108,37.9,3,11.3]])
     garden(x,z,2.85,n*6.31,n,h,true);
   for(const [x,z,n] of [[14,55,4],[-25.6,37.04,3],[-18.86,51.62,2]])
     garden(x,z,n*5.7,6.93,n,10.65);
   for(const [u,v,h] of [[38.81,-18.07,8.41],[39.36,-7.69,12.63],
     [38.77,21.57,12.47],[39.69,33.45,9.66]])autumnTree(u,v,h,2);
   for(const b of [-1,1]){
     const z=6.33+12.08*b;
     fieldHolly(38.58,z,7.37);fieldHolly(39.02,z+2.17*b,5.86);
     fieldScreen(41.78,6.33+23.61*b);
   }
   garden(20.92,-52.25,21.48,7.91,4,9.56);garden(-7.12,-46.91,21.35,17.83,4,11.18);
   garden(32.37,-45.6,5.73,19.14,3,11.63,true);garden(-20.27,87.53,7,12,2,10.9,true);
   garden(-1.21,86.55,23.81,10.6,4,8.43);garden(16.57,85.02,10.58,9.7,2,9.3);
   for(const [x,z,h] of [[15,63,11],[21,61,13],[27,63,11.7],[6.91,63.1,12],[28.2,86.4,12.95],
       [54.9,81.1,10.3],[27.6,92.1,8.8],[-24.36,6.58,11.91],[-24.2,-7.86,10.61]])gingko(x,z,h);
   nameStone();reflectionCourt();yifuPortico();
   for(let i=0;i<5;i++)lampPost(-5.46+i*8.82,80.95,3.69);
   // Register the infield nets after all existing school fixtures.
   for(const b of [-1,1])for(const x of [61.88,68.96,76.04,83.12])badminton(x,13.7+b*46.48);
   gateTree(47.41,1);yield;
   yield* wenmiaoLink()
 }
 // Rounded clipped evergreen shrubs flank the stair landings. Their
 // lower leaves start near the ground, unlike the taller street trees.
 function fieldHolly(x,z,h){
   const first=target.i.length,r=.232*h;
   drum(x,z,.08,h*.68,.185,.102,0x5a4633,0,7,1,false);
   for(let i=0;i<6;i++){
     const a=2.39*i+x,X=x+r*.56*cos(a),Z=z+r*.72*sin(a);
     const y=h*(.52+.113*sin(a)+.07*cos(3*a)),s=r*(.8+.08*cos(4*a));
     drum(X,Z,.34,y,s*.61,s,i%2?0x253f30:0x304a32,grass,6,1.18,false);
     drum(X,Z,y,y+h*.26,s,s*.69,i%2?0x3b5833:0x345c3d,grass,6,1.18,false);
     drum(X,Z,y+h*.26,y+h*.315,s*.69,.031,i%2?0x527448:0x45643a,grass,6,1.18,false)
   }
   if(typeof CityProps==='undefined')return diskHit(x,z,.182,.05,h*.67);
   const [X,Z]=world(x,z);
   CityProps.tag(target,first,'tree',X,.05,Z,.364,h*.67,0x3a5c36,CityProps.crown(X,h*.513,Z,r*1.23,h*.847,0x45653c))
 }
 // The field-facing edge is a raised rostrum with dark vents underneath.
 // Eight side treads lead up from the track. Two rear flights descend
 // towards the cloister, leaving the north-south path at x=37 clear.
 function flagTerrace(){
   const z=6.33,y=1.54,stone=0xc3beb0,rail=0x383936;
   block(41.32,z,3.14,15.96,.03,y-.28,0x888379,paver);
   block(41.32,z,3.49,16,y-.28,y,stone,paver);
   block(40.67,z,1.13,5.58,y,y+.19,0x995342,paver);
   for(const b of [-1,1]){
     block(39.78,z+b*10.58,1.03,5.16,.03,y,stone,paver);
     for(let i=0;i<8;i++){
       const h=.1+.18*(i+1);
       for(const [X,Z,d,w] of [[43.45-i*.421,z+b*10.58,5.16,.421],[37.78+i*.24,z+b*5.19,4.51,.24]]){
         block(X,Z,w,d,.03,h,i%2?0xaaa89f:0xb7b5a9,paver);
         box(X,Z,w+.021,d,h-.041,h+.006,0xd6d4c7)
       }
     }
   }
   fine(()=>{
     for(let i=-4;i<=4;i++){
       const Z=z+i*1.62;
       trim(42.91,Z,1.38,.17,.98,0x272926,0,half);
       for(let j=-3;j<=3;j++)trim(42.927,Z+j*.18,.061,.18,.95,0x82786a,0,half);
       for(let j=0;j<3;j++)trim(42.935,Z,1.37,.37+j*.31,.046,0x554f43,0,half)
     }
   });
   const done=fixture(rail);
   block(42.85,z,.091,.091,y,y+1.16,rail);
   hit(42.85,z,.083,15.98,y,y+1.12);
   for(const h of [.12,.84,1.1])box(42.85,z,.089,15.94,y+h-.037,y+h+.037,rail);
   for(let i=-32;i<=32;i++){
     if(i)box(42.85,z+i*.248,.062,.049,y,y+(i%4?1.07:1.159),rail);
     if(i%4===0&&abs(i)<32){
       const Z=z+i*.248;
       for(const b of [-1,1])rod([42.85,y+.71,Z+b*.248],[42.85,y+.42,Z],.023,rail)
     }
   }
   done()
 }
 // Two freestanding scoreboards on the flanks of the running track.
 function fieldScreen(x,z){
   const stone=0xd5d2c4,done=fixture(stone);
   block(x,z,1.22,6.88,.04,.73,0x928d7f,paver);
   block(x,z,.84,6.63,.73,5.48,stone);
   box(x+.44,z,.12,6.29,1.02,5.19,0x403e35);
   box(x+.51,z,.087,6.13,1.11,5.12,0x111920);
   box(x,z,.983,6.79,5.43,5.56,0xb4b0a1);
   done()
 }
 // Both towers facing the field have blind, tapered stone returns. Each
 // carries just one cast panel, with an incised landscape in shallow relief.
 function cornerTower(x,z,w,d,levels){
   const y=levels*3.28,u=w*.425,v=d*.425,field=x>0;
   for(let k=0;k<3;k++)block(x,z,2*u,2*v,k*(y-.56)/3,(k+1)*(y-.56)/3,0xe9e7df);
   for(let j=0;j<9;j++){
     const h=(y-.56)/9,l=1-.15*(j+.5)/9;
     hit(x,z,w*l,d*l,h*j,h*(j+1))
   }
   const body=(p,q,h,r=0)=>{
     const l=1-.15*h/(y-.56);
     return [x+p*(w*.5*l+r),h,z+q*(d*.5*l+r)]
   };
   for(const b of [-1,1]){
     for(const side of [true,false]){
       const P=(k,h,r=.018)=>side?body(b,k,h,r):body(k,b,h,r);
       const panel=(i,j,h,H,c,r=0,m=0)=>quad(P(i,h,r),P(i,H,r),P(j,H,r),P(j,h,r),c,m);
       panel(-1,1,0,y-.56,side?0xf5f1e8:0xe2dfdb);
       panel(-1,1,.08,.67,0xb5aaa1,.014);
       fine(()=>{
         for(let j=1;j<16;j++)panel(-1,1,j,j+.029,0xada9a3,.022)
       });
       if(side&&b===1){
         const K=3.79/d,H=y-7.05;
         panel(-K,K,H,H+4.27,0x554831,.039);
         panel(-K*.953,K*.953,H+.087,H+4.18,0xb29a68,.064);
         fine(()=>{
           const line=(i,h,j,g,c=0x715830,r=.093)=>{
             quad(P(i*K,H+h,r),P(i*K,H+h+.081,r),P(j*K,H+g+.081,r),P(j*K,H+g,r),c,bronze)
           };
           for(const h of [.18,3.97])line(-.88,h,.88,h);
           for(const i of [-.87,.87])panel(K*(i-.02),K*(i+.02),H+.19,H+3.98,0x786341,.096);
           for(const [u,h] of [[-.33,1.19],[.24,2.3],[-.12,3.18]]){
             for(const s of [-1,1]){
               line(u,h+.35,u+s*.44,h);
               line(u+s*.44,h,u+s*.51,h+.098);
               line(u,h,u+s*.43,h,0xd5bf85,.106);
               const k=u+s*.28;
               panel(K*(k-.031),K*(k+.031),H+h-.49,H+h,0x755a33,.098)
             }
             line(u-.38,h-.49,u+.38,h-.49);
             line(u-.16,h+.31,u+.16,h+.31,0xd2b373,.109)
           }
           for(let k=0;k<3;k++)line(-.76,.27+.11*k,.74,.65+.11*k,0x886d42,.119)
         })
       }else if(!field&&!side)for(let j=0;j<levels-1;j++){
         const H=.91+3.65*j;
         for(const k of [-.55,0,.55]){
           panel(k-.225,k+.225,H,H+2.21,0x36404a,.036);
           panel(k-.192,k+.192,H+.113,H+2.09,0x465762,.059,pane);
           fine(()=>panel(k-.203,k+.203,H+1.57,H+1.67,0x362f30,.091))
         }
       }
     }
   }
   block(x,z,w-.53,d-.55,y-.72,y-.34,0x5d5c56);
   const W=w+.85,D=d+.81;
   block(x,z,W,D,y-.41,y+.09,0xd6d2c7);
   for(let j=0;j<4;j++){
     const a=j*half,c=cos(a),s=sin(a),size=j%2?D:W,depth=j%2?W:D;
     const pos=(i,k)=>[x+i*c-k*s,z+i*s+k*c];
     const k=(depth-.31)/2;
     block(...pos(0,k),size-.22,.21,y+.09,y+1.08,0xaca89c,0,a);
     box(...pos(0,k),size+.03,.32,y+1.07,y+1.19,0xf1efdf,0,a);
     for(let l=-2;l<=2;l++){
       const i=l*size/5;
       trim(...pos(i,k+.12),size*.174,y+.219,.716,0xf2efde,0,a);
       if(l!==-2)box(...pos(i-size/10,k+.044),.23,.37,y+.05,y+1.31,0xcbc6b9,0,a);
       fine(()=>{
         trim(...pos(i,k+.136),size*.166,y+.84,.089,0x797770,0,a);
         if(!(l%2)){
           box(...pos(i,k+.19),.26,.62,y-.07,y+.12,0x928c7b,0,a);
           trim(...pos(i,k+.51),.168,y-.03,.097,0x383a37,0,a)
         }
       })
     }
     box(...pos(0,depth*.36),size*.76,.45,y+2.67,y+3.29,0x514f48,0,a);
     for(let l=-1;l<2;l++){
       const i=l*size*.34,[X,Z]=pos(i,depth*.36);
       block(X,Z,.52,.52,y+.07,y+3.22,0x706d63);
       fine(()=>box(X,Z,.97,.94,y+2.5,y+3.12,0x605d57))
     }
   }
   const eave=(field?1.248:1.182)*max(w,d);
   block(x,z,eave-.92,eave-.92,y+3.13,y+3.43,0x8f8b81);
   block(x,z,eave-.15,eave-.15,y+3.38,y+3.85,0xdcd9ca);
   tileRoof(x,z,y+3.85,eave,eave,1.16,w*.19);
   // The upper roof has a short drum. Its slate pitch and ridge project
   // above the large lower eave when seen at player height on the court.
   const shoulder=y+(field?6.33:5.57);
   block(x,z,w*.666,w*.666,y+4.25,shoulder,0x525851);
   box(x,z,w*.69,w*.69,shoulder-.45,shoulder-.27,0x8b897d);
   tileRoof(x,z,shoulder-.03,w*.838,w*.838,field?2.54:2.23,w*.228,'tower',half)
 }
 // Pendants share the repair span of the slab they grow from. Several
 // lengths and overlapping clusters leave irregular openings to the gallery.
 function hangingIvy(x,z,y,w,h){
   box(x,z,.59,w,y-.25,y+.14,0x304d2b,grass);
   const count=ceil(w/.42),step=w/count;
   for(let i=0;i<count;i++){
     const v=z+(i+.5)*step-w/2,a=3.52*v;
     const L=h*(.85+.23*sin(v*1.52)+.22*cos(a)+.19*cos(7*a)),X=x+.17+.13*sin(2*a);
     const k=step*(1.13+.17*sin(a)),top=y+.284+.19*cos(a),end=y-L;
     const low=[X+.13,end,v+.12*sin(a)],hi=[X,top,v];
     // Dense evergreen mass behind the looser tips. Let the lower edge
     // fall asymmetrically rather than repeating a row of pointed cones.
     const Y=end+.254;
     quad([X,Y,v-step*.9],[X,y,v-step*.9],[X,y,v+step*.9],[X,Y+.33,v+step*.9],0x263c28,grass);
     let old;
     for(let q=0;q<=5;q++){
       const t=a+q*twice/5,p=[X+k*cos(t),y-.6*L+.17*sin(a+t),v+k*sin(t)];
       if(q){
         quad(old,hi,p,null,i%3?0x567e39:0x729445,grass);
         quad(p,low,old,null,(i+q)%3?0x304e2b:0x426833,grass)
       }
       old=p
     }
     fine(()=>{
       const u=X+.45;
       for(let j=0;j<4;j++){
         const V=v+.09*sin(j*3.2+a),Y=y-L*j*.32;
         const d=(j%2?1:-1)*(.113+.047*cos(5*a));
         quad([u,Y,V],[u+.094,Y-.064,V+d],[u+.067,Y-.224,V+d*1.2],[u+.035,Y-.132,V],j%2?0x446f31:0x6a913c,grass)
       }
     })
   }
 }
 function skyGallery(){
   // The towers flank open galleries, rather than a high glazed box.
   // Set the lower lintel back so the field and quad read through the posts.
   const x=24.61,z=7.51;
   for(const b of [-1,1]){
     const Z=z+13.81*b;
     block(x-.72,Z,3.26,3.63,3.79,11.11,0x72736e);
     for(const j of [0,1]){
       trim(x-2.36,Z,3.24,4.11+j*3.65,2.61,0x547284,mirrorGlass,half);
       trim(x+.93,Z,3.26,4.11+j*3.65,2.61,0x393c35,0,half)
     }
   }
   for(const b of [-1,1])for(const k of [-2,-1,0,1,2]){
     const X=x+2.75*b,Z=z+k*7.17;
     drum(X,Z,.08,11.32,.331,.26,0x984f3e,0,8);
     diskHit(X,Z,.33,.08,11.33);
     fine(()=>{
       box(X,Z,.72,.72,.081,.54,warm);
       for(let i=1;i<=3;i++)box(X,Z,.82,.81,3.65*i-.443,3.65*i+.01,0x84544a)
     })
   }
   for(let j=1;j<=3;j++){
     const y=3.65*j+.14;
     block(x,z,6.33,31.81,y-.291,y,0xada797);
     for(const b of [-1,1]){
       const X=x+3.05*b;
       block(X,z,.236,31.81,y,y+1.037,0xb0ab9c);
       for(let i=-4;i<=4;i++){
         const Z=z+3.514*i;
         trim(X+.125*b,Z,3.29,y+.14,.748,0xece7db,0,half);
         if(j<3){
           const L=y+1.071;
           box(X,Z,.29,3.49,L-.05,L+.022,0xe3decf);
           fine(()=>rod([X,L+.211,Z-1.76],[X,L+.211,Z+1.76],.042,silver,bronze))
         }
       }
     }
   }
   for(const b of [-1,1]){
     for(const level of [0,1,2]){
       const u=31.86,z1=z+b*7.36,h=3.65*level;
       drum(u,z1,h+.12,h+3.94,.345,.293,0x934639,0,9);
       diskHit(u,z1,.341,h,h+3.94)
     }
     block(28.86,z+b*7.52,7.41,.303,4.16,5.22,warm);
     block(28.92,z+b*7.51,7.32,.332,7.68,8.75,warm);
     // Each return rises one small storey above the recessed central span.
     const V=z+b*11.98,X=29.39;
     for(let j=1;j<=3;j++){
       const H=3.65*j+.14;
       block(X,V,5.66,8.58,H-.28,H,0xbcb7aa);
       block(X+2.65,V,.26,8.53,H,H+1.05,0xaaa696);
       box(X+2.66,V,.37,8.56,H+1.035,H+1.142,0xe3e0d6);
       for(const u of [-1,0,1]){
         trim(X+2.791,V+2.8*u,2.68,H+.13,.77,0xe5e1d2,0,half);
         fine(()=>trim(X+2.807,V+2.8*u,2.55,H+.83,.061,0x918c81,0,half))
       }
     }
     for(const k of [-1,1]){
       const U=X+2.11*k;
       for(const q of [-1,1]){
         const W=V+q*3.57;
         drum(U,W,.09,13.69,.309,.26,0x9f513e,0,8);
         diskHit(U,W,.309,.09,13.69);
         box(U,W,.76,.78,13.16,13.72,0x694b3c)
       }
     }
     block(X,V,8.64,9.03,13.64,14.04,0xd0ccbf);
     tileRoof(X,V,14.05,9.28,8.81,1.16,3.17,false,half)
   }
   for(const h of [3.79,7.44]){
     block(29.34,z,6.43,15.49,h-.28,h+.016,0xbdb9a9);
     block(32.35,z,.233,15.45,h,h+1.128,0xaba79e);
     for(let j=-2;j<=2;j++)trim(32.48,z+3.06*j,2.87,h+.15,.812,ivory,0,half)
   }
   block(29.09,z,6.47,15.46,10.67,11.09,0x999688);
   block(32.16,z,.252,15.42,11.09,12.02,0xc1bead);
   hangingIvy(32.41,z,12.07,15.64,1.91);
   hangingIvy(32.59,z-.36,8.53,10.83,1.49);
   // Raised entrance canopy. The centreline remains a walkable passage
   // across the broad, low treads towards the shafts in the courtyard.
   block(32.07,z,6.19,17.71,4.12,4.51,0xdddbca);
   tileRoof(32.07,z,4.54,18.03,6.56,1.61,11.35,false,half);
   block(33.39,z,.62,17.16,3.39,4.2,0x999181);
   box(33.77,z,.15,4.63,3.05,4.11,0x42281e);
   sign('室石翁文漢',33.87,3.56,z,4.12,.794,0xf0ddbc,-half);
   for(const b of [-1,1]){
     for(const k of [3.16,7.94]){
       const V=z+k*b;
       drum(33.39,V,.07,3.54,.296,.261,0x944a37,0,10);
       diskHit(33.39,V,.296,.07,3.54);
       box(33.39,V,.91,.91,3.21,3.57,0x6e5440);
       drum(33.39,V,.12,.64,.389,.348,0x666259,0,8)
     }
   }
   block(32.11,z,3.62,17.61,.03,.58,0xbbb4a5,paver);
   for(let i=0;i<3;i++)for(const b of [-1,1]){
     const X=32.11+b*(2.02+i*.421),H=.46-.13*i;
     block(X,z,.421,17.61,.03,H,0xb9b5ab,paver);
     box(X,z,.437,17.63,H-.049,H+.003,0xd4d0be)
   }
 }
 function schoolGym(){
   const x=87.1,z=-75.62;
   // Chamfered gym footprint, high clerestory and three longitudinal lights.
   const points=[[71.6,-87.7],[77.6,-92.5],[97,-92.5],[103,-86.2],[102.8,-68.4],[97.1,-58.6],[79.2,-58.7],[71.2,-68.1]];
   shell(points,0,13.53,0xe5e3da,0,0x93b4bf);
   hit(x,z,19,33.25,.03,13.53);hit(x,z,31.39,18.31,.03,13.53);
   for(let i=0;i<points.length;i++){
     const [u,v]=points[i],[U,V]=points[(i+1)%points.length],a=atan2(V-v,U-u);
     const l=hypot(U-u,V-v),X=(u+U)/2,Z=(v+V)/2;
     hit(X-1.87*sin(a),Z+1.87*cos(a),l,3.84,0,13.54,a);
     box(X,Z,l+.38,.87,12.64,13.38,jade,shingle,a);
     box(X,Z,l+.24,.51,8.55,8.88,0xc5baa6,0,a);
     for(let j=0;j<ceil(l/3.8);j++){
       const k=(j+.5)/ceil(l/3.8)-.5;
       const X1=X+(U-u)*k+.06*sin(a),Z1=Z+(V-v)*k-.06*cos(a);
       trim(X1,Z1,l/ceil(l/3.8)*.86,9.31,2.65,0x79a0a3,pane,a);
       if(i===5)continue;
       trim(X1,Z1,l/ceil(l/3.8)*.75,2.76,4.23,0x637a82,pane,a);
       fine(()=>box(X1,Z1,.27,.47,.03,8.55,sandstone,0,a))
     }
   }
   for(const b of [-1,0,1]){
     block(x+b*7.27,z,3.41,20.14,13.53,14.16,0x507489,mirrorGlass);
     fine(()=>{for(let i=0;i<14;i++)box(x+b*7.27,z+(i-6.5)*1.48,3.58,.104,14.13,14.23,ivory)})
   }
   box(x,-58.61,13.96,.22,.17,4.15,0x4e6a7b,pane);
   block(x,-57.33,17.88,3.43,4.07,4.62,ivory);
   for(const j of [-2,-1,1,2])block(x+j*3.97,-55.92,.49,.49,.03,4.12,0xc59178);
   sign('体育馆',x,6.55,-58.47,6.14,1.85,0x973d31)
 }
 function gingko(x,z,h){
   const first=target.i.length,w=h*.221;
   drum(x,z,0,1.23,.236,.216,ivory,0,6,1,false);
   drum(x,z,1.23,h*.74,.214,.089,0x715b49,0,6,1,false);
   for(let i=0;i<4;i++){
     const a=i*2.4+z,u=x+.52*w*cos(a),v=z+.52*w*sin(a),y=h*(.49+.072*i);
     rod([x,y-1.8,z],[u,y,v],.089,0x725743);
     drum(u,v,y-.86,y+1,w*.34,w*.81,i%2?0x648c3d:0x93a343,0,6,1,false);
     drum(u,v,y+1,y+2.69,w*.81,w*.15,i%2?0x9db043:0xb9b249,0,6)
   }
   if(typeof CityProps==='undefined')return diskHit(x,z,.215,0,h*.64);
   const [X,Z]=world(x,z);
   CityProps.tag(target,first,'tree',X,0,Z,.43,h*.64,0x8d9e42,CityProps.crown(X,h*.64,Z,w,h*.59,0x8d9e42))
 }
 function reflectionCourt(){
   // The fountain marks the front plaza facing Yifu Hall. Follow the
   // route around its north rim so neither approach enters the plinth.
   const x=1.66,z=76.34;
   block(x,z,14.42,6.87,.05,.23,warm,paver);
   patch(x,z,13.84,6.35,.236,0x49746f,water);
   for(const b of [-1,1]){
     for(const v of [-1,0,1]){
       const u=x+b*4.89,Z=z+v*2.05;
       drum(u,Z,.235,.95-.21*abs(v),.121,.056,0xbddef0,jet,6);
       ring(u,Z,.251,.34,.415,0x94bab1,water,12)
     }
     for(const j of [-1,0,1])drum(x+j*2.52,z+b*2.45,.246,.68,.082,.035,0xb6dded,jet,6)
   }
   fine(()=>{
     for(let i=-8;i<=8;i++){
       const v=z+i*.368;
       drum(x+7.46,v,.06,.29,.108,.163,0x383833,0,6);
       drum(x+7.46,v,.28,.51,.168,.212,0x467139,grass,6)
     }
   });
   const done=fixture(0x6d7567,'pillar');
   block(x,z,2.89,3.76,.14,1.01,0xa8a69e,paver);
   drum(x,z,1.01,1.98,1.53,1.34,0x807c70,paver,9,1.22);
   drum(x,z,1.98,2.84,1.34,1.14,0x78756e,paver,9,1.22);
   diskHit(x,z,1.57,1.01,2.83);
   const patina=0x3f5c53;
   drum(x-.26,z,2.77,3.96,.84,.51,patina,bronze,9,1.18);
   drum(x-.11,z,3.9,4.46,.229,.306,patina,bronze,8);
   drum(x+.18,z,3.65,4.16,.064,.17,0x324c42,bronze,6);
   box(x-.18,z,.58,.58,4.43,4.56,patina,bronze);
   box(x-.28,z,.29,.37,4.55,4.81,patina,bronze);
   for(const b of [-1,1]){
     rod([x-.2,3.82,z+b*.4],[x+.16,3.46,z+b*.87],.238,patina,bronze,6);
     rod([x+.16,3.46,z+b*.87],[x+.71,3.38,z+b*.58],.188,patina,bronze,6);
     box(x+.76,z+b*.87,.23,.19,2.71,3.29,patina,bronze)
   }
   rod([x+.74,3.28,z-.58],[x+.62,3.93,z-.56],.036,0x937e57,bronze);
   box(x+.76,z,.54,2.12,3.21,3.35,0x506559,bronze);
   diskHit(x,z,1.04,2.81,4.81);done()
 }
 function yifuPortico(){
   // The footprint of the hall is also an existing occupied ground-floor
   // shop. Keep its ID, rooms and south entrance and add only the portico.
   const x=-14.39,z=75.37,done=fixture(0xb2afa3,'pillar');
   for(const b of [-1,1])for(const v of [3.16,8.78]){
     block(x+1.87,z+b*v,.74,.78,.04,4.17,0x968e82,paver);
     box(x+1.87,z+b*v,.86,.89,.07,.51,0x757061,paver)
   }
   block(x,z,6.63,19.24,4.16,4.49,ivory);
   block(x-.22,z,5.57,18.64,4.49,7.85,0xe7e3d8);
   block(x,z,6.94,20.46,7.85,8.19,0xb8bbb0);
   block(x,z,6.47,20.07,8.19,8.54,0x547564,shingle);
   block(x,z,6.15,19.73,8.54,8.83,0x587564,shingle);
   box(x+2.73,z,.67,22.08,4.44,4.68,ivory);
   box(x+2.78,z,.29,22.05,4.67,5.22,0xc6c9bf);
   sign('逸夫演讲楼',x+2.61,6.54,z,10.21,1.16,0xb48224,-half);
   for(let i=-2;i<=2;i++)box(x+1.18,z+i*3.44,1.08,1.17,4.096,4.167,0xfff5d8,light);
   done()
 }
