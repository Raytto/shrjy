 // Wenweng Road. Coordinates and retained original road IDs: tests/wen.md.
 // Only replace the five measured non-shop shells. The municipal road
 // builder is still the single authority for the surveyed through lanes and pedestrian bridge.
 const wenLots=new Set([
   'l-44.-387.1p', // Chengdu Library
   'l-47.-390.0m','l-46.-392.39', // red tower, then the round-corner hotel
   'l-42.-391.3k', // Guodong
   'l-48.-381.4e'  // telecom service frontage
 ]);
 const wenSites=[];
 const stucco=0xe8e4d9,aluminium=0xb4b9ba,inkstone=0x37484e,
       brickRed=0xac4836,bronzeRed=0x934231,slab=0xbebbb2,sand=0xd4bfaa;
 const {patch,trim,shadeTree}=schools;
 function wenMap(g,x,z,rx,rz,alpha){
   if(alpha<=0)return;
   for(const s of wenSites){
     if(abs(s.x-x)>rx+s.rx||abs(s.z-z)>rz+s.rz)continue;
     g.save();g.globalAlpha*=alpha;g.translate(s.x,s.z);g.rotate(s.angle);
     g.fillStyle='#9bb3bf';
     for(const p of s.plan)if(!p.parcel.down){
       g.save();g.translate(p.x,p.z);g.rotate(atan2(p.t,p.c));
       g.fillRect(-p.w,-p.d,p.w*2,p.d*2);g.restore()
     }
     if(s.avenue===73){
       for(const b of [-1,1]){
         g.fillStyle='#bbb1a1';g.fillRect(b*14.7-1.85,-31.5,3.7,63);
         g.fillStyle='#dd745b';g.fillRect(b*12.86-.51,-24,1.02,48)
       }
     }
     g.restore()
   }
 }
 function* wenSteps(){
   for(const group of [library,wenCrossing,rainbowBridge,telecom]){
     yield* group();
     model.plan=model.hit.filter(o=>o.parcel&&o.top-o.base>2.55&&o.w*o.d>1.78);
     wenSites.push(model);yield
   }
 }
 function* library(){
   place(70,'成都图书馆',-1404,-12358,121,65,0,38,265,1480);
   mark(49,model.name,'成都图书馆','文翁路98号 · 走过题名石和高柱门廊，进入阅览区',
     7.4,-47.9,.2,[-93.1,39.4,25,-7,12.4,0,48],.11,0,-19,0);
   // The western public square narrows to the south along Wenmiao Back St.
   approach([[-61,-.3],[-48,.2],[-22,0]],4.88,0xc7c4b9,.068);
   walk(-31,-5,31,32,0xc8c0b0);walk(-25.66,14.86,14.1,10.83,0xc8c0b0);
   walk(-33,-22.37,25,5.25,0xc8c0b0);
   gardenSeat(-39.69,-15.47,5.31,10.14);
   gardenSeat(-32.14,11.46,7.09,11.18);
   shadeTree(-41.21,7.16,12.66);shadeTree(-38.78,-22.12,14.31);
   // The irregular russet stone stands in the planted side of the drive.
   const shape=[[-36.31,-15.71],[-33.85,-13.32],[-34.38,-5.53],[-35.81,-4.62],[-37.26,-5.26],[-37.11,-14.11]];
   shell(shape,.11,1.53,0x8b7c65,0,0x95806a);
   const ridge=[.49,.74,.22,.09,.18,.13];
   const top=(i,b)=>[-35.84+(shape[i][0]+35.84)*b,1.52+(1-b)*1.6*ridge[i],-9.32+(shape[i][1]+9.32)*b];
   for(let i=0;i<shape.length;i++){
     const j=(i+1)%shape.length;
     quad(top(i,1),top(i,.31),top(j,.31),top(j,1),i%2?0xb79781:0xa78e76);
     quad(top(i,.31),top(j,.31),[-35.84,2.16,-9.32],null,0xad9a81)
   }
   quad([-37.24,.37,-13.43],[-37.21,1.55,-12.51],[-37.27,1.59,-6.02],[-37.28,.32,-6.44],0xb46953);
   fine(()=>{
     for(let i=0;i<8;i++){
       const z=-14.02+i*1.09;
       drum(-37.12,z,.06,.27+.12*sin(1.9*i),.6,.31,i%2?0x506940:0x6a8059,grass,6)
     }
   });
   hit(-35.68,-10.1,2.97,9.82,.1,1.76);
   sign('成都图书馆',-37.29,1.18,-9.65,5.85,.73,0xffdf83,half);
   sign('CHENGDU  LIBRARY',-37.29,.64,-9.65,5.24,.27,0xf2d894,half);
   section(()=>{
     // Main book stacks and two taller bookends around a recessed entrance.
     block(12.4,0,33.2,30.48,.035,31.47,stucco);
     block(-12.83,-17.78,17.03,13.9,.035,30.28,stucco);
     block(-12.83,17.66,17.03,13.82,.035,30.28,stucco);
     block(-11.49,0,14.73,21.69,5.21,21.35,stucco);
     for(const b of [-1,1]){
       const z=b*17.84;
       // Vertical inscription on the public facade.
       block(-23.03,z,3.87,9.41,0,29.91,0xdfdbcc);
       box(-22.98,z,4.85,10.22,29.86,30.36,0x737166);
       box(-13.05,z,17.74,14.7,30.26,30.79,0x8a8174);
       for(let j=0;j<7;j++){
         for(let k=0;k<4;k++)trim(-19.2+4.1*k,z+b*7.04,2.79,.97+j*4.16,2.69,0x526b72,pane);
         for(let k=0;k<2;k++){
           const v=z+(k-.5)*6.01;
           trim(-25.041,v,1.35,.94+j*4.14,2.68,0x4d5f67,pane,half)
         }
       }
       for(const [i,t] of Array.from('成都图书馆').entries())
         sign(t,-25.07,26.57-i*2.94,z,2.21,2.39,0xb58835,half);
       for(let j=0;j<7;j++)for(let k=0;k<8;k++)
         trim(-1.76+k*3.92,b*15.33,3.21,.97+j*4.2,2.76,0x607881,pane);
       // Open stone portico, recessed glazing and central doors.
       block(-18.43,b*6.66,.35,8.23,.12,5.24,0x486370,pane);
       block(-19.11,b*2.51,1.39,.12,.14,3.26,0x4c6570,pane);
       box(-19.24,b*2.44,.1,.12,1.18,2.02,aluminium,bronze);
       box(-18.94,b*6.43,.21,8.42,3.29,3.49,stucco);
       box(-18.93,b*6.43,.29,8.81,5.12,5.49,stucco);
       for(let i=0;i<3;i++){
         const v=b*(2.84+i*3.31);
         box(-18.91,v,.28,.16,.07,10.43,aluminium);
         trim(-18.97,v-1.5*b,2.84,5.53,4.31,0x485d65,pane,half)
       }
     }
     for(let j=0;j<7;j++)for(let k=0;k<7;k++)
       trim(29.09,-12.83+k*4.2,3.54,j*4.16+1.03,2.69,0x67797e,pane,half);
     box(12.4,0,34.14,31.6,31.36,31.88,0x757668);
     box(12.4,0,27.37,23.96,31.88,34.61,0xb7b6ad);
     box(12.4,0,17.46,18.77,34.61,35.67,stucco);
     block(-13.4,0,18.55,21.5,0,.16,0xe4ddce,paver);
     block(-22.42,0,3.46,21.5,.04,.15,0xb4aa9d,paver);
     block(-22.14,0,7.58,25.78,10.13,14.43,0xcabbaa);
     const rose=0xa98575;
     for(const v of [-11.48,-4.66,4.66,11.48]){
       block(-25.27,v,1.01,1.02,.04,10.31,rose);
       box(-25.27,v,1.42,1.39,.06,.78,0x8c746b);
       for(const b of [-1,1]){
         box(-25.27,v+b*.83,1,.86,8.56,8.94,sand);
         box(-25.27,v+b*1.27,.79,.35,8.04,10.28,sand)
       }
     }
     box(-25.39,0,1.39,26.16,9.96,10.39,rose);
     box(-24.47,0,3.94,26.45,14.42,14.81,0x776c5e);
     fine(()=>{
       for(let i=-20;i<=20;i++){
         const v=i*.602;
         trim(-25.96,v,.061,10.48,3.43,0xbba692,0,half);
         for(let j=0;j<3;j++){
           const h=10.9+j*1.07+.18*sin(i*.53+j*2.1);
           trim(-25.98,v,.44,h,.39,0xd7cab7,0,half)
         }
       }
     });
     readingHall()
   })
 }
 function gardenSeat(x,z,w,d){
   box(x,z,w,d,.05,.23,0x6e8f46,grass);
   shadeTree(x+.36,z+d*.32,10.46);
   for(const b of [-1,1])box(x+b*w*.43,z,w*.12,d,.17,.39,0x4e743d,grass)
 }
 function readingHall(){
   // Walkable ground floor. Book colours depend only on shelf and row.
   const accent=[0x375a61,0xbf7764,0xc08f5b,0x70858e,0xd6cdbc,0x61733d,0x815053];
   box(-4.37,0,.16,8.87,.22,3.26,0x985e45);
   sign('成都图书馆',-4.48,2.22,0,4.92,.92,0xf5e6bc,half);
   block(-5.9,0,1.47,7.56,.16,1.18,0xcbb49e);
   for(const b of [-1,1]){
     for(let j=0;j<2;j++){
       const z=b*(5.27+j*3.38),x=-8.72;
       block(x,z,5.87,.81,.16,2.43,0x876344);
       fine(()=>{
         for(let k=0;k<5;k++){
           const y=.23+k*.427;
           box(x,z,5.91,1.04,y,y+.074,0xc5a079);
           for(let i=0;i<27;i++)trim(x+(i-13)*.209,z-.432*b,.177,y+.075,.238+.107*abs(sin(i*11+k)),accent[(i+3*k+j)%accent.length])
         }
       })
     }
     for(const z of [4.8,8.16]){
       block(-14.68,b*z,3.23,1.26,.16,.95,0x906947);
       box(-14.68,b*z,3.42,1.31,.92,1.04,0xd4b188);
       for(const side of [-1,1])for(const i of [-1,1]){
         const u=-14.68+.83*i,v=b*z+side*1.03;
         block(u,v,.53,.55,.16,.63,0xae7c48);
         box(u,v+side*.27,.53,.076,.57,1.16,0x4c6f78)
       }
     }
     for(const x of [-15.56,-10.89,-6.2])for(let j=0;j<3;j++)
       box(x,b*(2+j*3.39),2.29,.42,5.13,5.22,0xfff4d3,whiteLight)
   }
 }

