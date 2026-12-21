 // The towers are measured on separate lots. The red tower is aligned
 // with Wenweng Road, while the curved office building faces Jindun Road.
 function* wenCrossing(){
   place(71,'文翁路人行天桥',-1420,-12498,228,152,0,138,380,2300);
   mark(69,model.name,'文翁路天桥','陕西街、文翁路与金盾路交汇处 · 沿西侧梯道上桥',
     6.65,-17.91,14.47,[46,73,42,11,9,0,54],.23,0,-18.16,-5.35);
   approach([[-12.96,17.37],[-17.91,14.47],[-17.90,12.12]],2.76,0xbdb9ac,.054);
   section(redTower);yield;
   section(hotel);yield;
   section(officeArc);yield;
   skywalk()
 }
 function redTower(){
   // Thirty floors, brick grid over deep window setbacks. A sequence
   // of tall, staggered openings distinguishes this elevation at distance.
   const x=-58.75,z=31.5,y=94.91,a=.4697,c=cos(a),s=sin(a);
   const pos=(u,v)=>[x+c*u-s*v,z+s*u+c*v];
   const beam=(u,v,w,d,lo,hi,tone,m=0)=>box(...pos(u,v),w,d,lo,hi,tone,m,a);
   block(x,z,16.92,52.93,0,y,brickRed,0,a);
   beam(0,0,17.53,53.5,0,5.7,0x8d4336);
   beam(0,0,17.97,53.79,5.65,6.01,0xbc654b);
   beam(0,0,17.25,53.24,y-.36,y+.54,0x953624);
   beam(0,6.53,13.31,26.81,y+.54,y+3.52,0xac4d37);
   for(const b of [-1,1]){
     for(let j=0;j<16;j++){
       const v=(j-7.5)*3.183;
       beam(8.69*b,v,.42,2.84,.21,5.28,0x434f56,pane);
       beam(8.68*b,v-1.532,.54,.281,5.89,y,0x9e412e);
       for(let i=0;i<29;i++){
         const h=6+i*3.05;
         const open=(j===4||j===5)&&i>13&&i<21||(j===11||j===12)&&i>20&&i<28;
         // Main panes belong to the silhouette tier to avoid a plain distant slab.
         trim(...pos(8.488*b,v),open?3.14:2.63,h+.11,open?3.04:2.32,open?0x362d2c:0x573e37,0,a+half);
         if(open)continue;
         fine(()=>{
           trim(...pos(8.52*b,v),2.29,h+.16,1.82,0x53636a,pane,a+half);
           trim(...pos(8.54*b,v),.093,h+.16,1.82,0x765b52,0,a+half);
           trim(...pos(8.58*b,v),2.58,h+.27,.09,0x3e3531,0,a+half)
         })
       }
     }
     for(let k=0;k<=29;k++){
       const h=6+k*3.05;
       beam(8.56*b,0,.47,52.94,h-.27,h+.11,0xb8523c)
     }
     // Narrow end walls face the overpass and the library forecourt.
     beam(-3.29*b,b*26.48,3.69,.26,5.9,y-.94,0xa84637);
     for(let j=0;j<27;j++)trim(...pos(b*3.46,b*26.569),2.23,7.21+j*3.05,1.83,0x533b35,pane,a)
   }
   for(const j of [-2,-1,0,1,2])beam(8.8,-12.9+j*3.18,.69,.33,.33,4.64,0xc4785e);
   for(let k=0;k<3;k++){
     const v=(k-1)*15.88;
     beam(10.13,v,3.28,14.92,3.91,4.16,k%2?0x49352a:0x793b2e);
     beam(11.65,v,.24,14.92,4.14,5.27,k%2?0xebe1ca:0xb3432b)
   }
 }
 function hotel(){
   const x=-48.25,z=-15.74;
   // The rounded, green-glazed corner on the west approach to the skywalk.
   block(x-1.54,z,33.71,20.27,0,35.8,0xe6d6ba);
   block(x-2,z,32.75,21.1,0,5.34,0x8d7257);
   const u=x+12.2,v=z+3.6;
   drum(u,v,0,36.27,7.02,7.02,0xd7c4a3,0,20);diskHit(u,v,7.02,0,36.27);
   for(let k=0;k<9;k++){
     const h=5.49+3.31*k;
     for(let j=0;j<8;j++){
       const U=x-16+j*3.29;
       trim(U,z+10.18,2.69,h+.21,2.37,k%3?0x537582:0x516675,pane);
       trim(U,z-10.18,2.67,h+.23,2.37,0x537582,pane)
     }
     drum(u,v,h,h+2.64,7.07,7.07,0x448686,pane,20,1,false);
     drum(u,v,h+2.61,h+2.96,7.32,7.32,0xcfb590,0,20,1,false);
     trim(x+15.39,z-5.3,7.13,h+.28,2.29,0x577d82,pane,-half)
   }
   for(let i=0;i<4;i++)box(x-17.4+i*7.29,z+10.25,.52,.52,0,5.39,0xe2d0b4);
   box(x-1.5,z,34.73,21.21,35.68,36.44,0xcbb99f);
   box(x-2.2,z,24.93,13.25,36.23,38.41,0xc6b59c);
   for(let i=0;i<5;i++)box(x-16.5+i*5.31,z+10.66,4.65,.29,1.07,4.31,0x334844,pane)
 }
 function officeArc(){
   // 32 storeys and a raised corner core + mast. The curve is made of
   // straight curtain-wall bays following the survey's clipped south side.
   const x=86.38,z=-14.72;
   const skin=[[61,-26.86],[113.35,-27.08],[111.2,6.47],[103.11,8.26],
     [94.09,6.61],[83.5,1.56],[75.09,-4.31],[69,-10.75],[60.21,-11.09]];
   shell(skin,0,12.94,0xe1dbca,0,0x928b81);
   hit(86.1,-18.91,51.63,14.51,0,12.94);
   hit(99.9,-4.48,21.62,20.38,0,12.94);
   hit(87.9,-8.19,28.96,9.77,0,12.94,.532);
   const glassWall=[[68.14,-25.41],[111.22,-25.54],[111.02,4.16],[104.32,4.13],[96.72,3.03],
      [89.52,.74],[82.91,-2.29],[77.35,-6.12],[73.24,-10.45],[70.71,-15.34],[68.14,-21.21]];
   shell(glassWall,12.94,108.14,0xd9d9ce,0,0xd1cdbf);
   hit(x+3.4,z-2.29,41.18,16.52,12.93,108.14);
   hit(x+12.26,z+10.78,23.94,15.47,12.95,108.14);
   for(let i=1;i<glassWall.length;i++){
     const [u,v]=glassWall[i-1],[U,V]=glassWall[i];
     const a=atan2(V-v,U-u),w=hypot(V-v,U-u),n=ceil(w/4.3);
     for(let j=0;j<n;j++){
       const t=(j+.5)/n;
       const X=u+(U-u)*t+sin(a)*.088,Z=v+(V-v)*t-cos(a)*.088;
       for(let k=0;k<29;k++){
         const y=13.84+k*3.22;
         trim(X,Z,w/n*.78,y,2.07,i%3?0x698492:0x83adba,pane,a)
       }
     }
     if(i>2)fine(()=>{
       for(let k=0;k<29;k++){
         const y=13.66+k*3.22;
         box((u+U)/2,(v+V)/2,w+.06,.43,y,y+.143,stucco,0,a)
       }
     })
   }
   block(69.74,-18.6,11.88,14.29,12.5,115.33,stucco);
   for(const [i,t] of Array.from('国栋中央商务大厦').entries())
     sign(t,63.74,93.6-6.41*i,-18.53,5.13,5.29,0x2b383c,half);
   for(let i=0;i<9;i++)box(63.71,-24.36+1.43*i,.32,.78,101.23,115.44,0x89989a);
   box(90.29,-11.03,20.16,13.29,108.14,111.68,0xd0d0c9);
   drum(88,-13,111.68,137.98,.73,.17,0x5b6266,bronze,6);
   drum(88,-13,129.18,130.43,1.29,1.31,0x566570,bronze,8);
   pin(88,-13,137.12,.69);
   for(let i=1;i<skin.length;i++){
     const [u,v]=skin[i-1],[U,V]=skin[i];
     const a=atan2(V-v,U-u),w=hypot(V-v,U-u);
     trim((u+U)/2+sin(a)*.091,(v+V)/2-cos(a)*.091,w*.87,.73,5.28,0x4c6874,pane,a);
     trim((u+U)/2+sin(a)*.093,(v+V)/2-cos(a)*.093,w*.81,7.75,3.61,0x62848d,pane,a)
   }
 }
 function* telecom(){
   place(74,'文翁路 · 电信大楼',-1516,-12176,62,68,.465,54,246,1400);
   section(()=>{
     const outline=[[-14.1,-23.98],[-9.4,-23.97],[22.67,12.16],[22.55,17.39],[-13.1,17.45],[-15.74,12.54]];
     shell(outline,.03,51.42,0xccc2b0,0,0xb2b3af);
     hit(-9.54,-2.76,9.31,39.11,0,51.42);
     hit(3.83,12.57,36.62,8.59,0,51.42);
     hit(1.41,2.68,22.33,10.34,0,51.42,.78);
     box(2.51,15.47,35.49,4.2,51.36,52.53,0x93908c);
     for(let k=0;k<12;k++){
       const y=5.51+k*3.71;
       trim(-15.91,-1,27.71,y,2.33,0x697d89,pane,half);
       for(let j=0;j<8;j++)trim(-11.34+j*4.08,17.53,3.14,y,2.18,0x58717c,pane);
       trim(6.79,-6.05,37.7,y,2.35,0x637985,pane,.845)
     }
     box(-15.66,-1,1.26,26.21,.15,3.61,0x435f73,pane);
     box(-15.85,-1,1.24,26.56,3.61,5.47,0x2867a6);
     sign('中国电信　文翁营业厅',-16.52,4.52,-1,16.34,1.42,stucco,half)
   })
 }

