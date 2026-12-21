 // The surveyed eastern frontage of Zhongshan Square. Keep both
 // ends of the north/south walk open and the hotel behind the shops.
 function eastFront(){
   court(-226,28,65,81,0xc3b8ae);
   court(-284,-13,71,12,0xbcb3a6);
   parcel(12,-232,32,45,64,(x,z)=>{
     const h=retail(x,z,45,64,4,4.55,0x634739,0xd9c0a1,true);
     const f=face(x-22.5,z,half),brick=0x985a46;
     f.canopy(14,4.6,2.87,0xc79866);
     for(let i=-3;i<=3;i++){
       const u=i*9.08;
       f.wall(u,.19,8.8,.49,4.55,7.63,i%2?0x39323a:brick);
       f.type(['锦绣','川味','文创','城际酒店','时装','茶馆','花市'][i+3],u,6.06,.56,i===0?7.3:4.44,1.61,cream);
       f.wall(u,.32,8.84,.54,8.23,10.24,0xb97356,bronze);
       f.wall(u,.35,8.84,.62,10.19,10.43,0xffdda9,light)
     }
     for(const k of [-1,1]){
       box(x,z+31.68*k,45.73,1.3,4.64,7.44,0x654837);
       box(x,z+31.73*k,45.82,1.47,7.4,7.62,lamp,whiteLight)
     }
     for(let i=-2;i<=2;i++)f.wall(12.44*i,.35,.61,.77,7.65,h+.36,0xb67e5e);
     block(x+5,z,31,46,h,h+10.76,0xe3d1bc,marble);
     box(x+5,z,31.6,46.66,h+9.33,h+10.88,brick);
     sign('INTERCITY',x-10.9,h+10.11,z,13.27,1.18,cream,half)
   },'#b5a385');
   parcel(13,-200,34,15,58,(x,z)=>{
     block(x,z,15,58,0,5.3,0x6e4330,15);
     block(x,z,14.15,57,5.3,23.63,0xc9b5a2,marble);
     box(x,z,14.86,57.23,22.9,23.76,0x764938)
   },'#ae9a8d')
 }
 function* southEast(){
   district(80,'盈嘉大厦 · 裸眼 3D 大屏',167,83,102,36,115,383);
   destination('太古里大屏','在中纱帽街与东锦江街交会的街角，面向盈嘉大厦看一颗行星从屏幕里探出来。',
     ['盈嘉大厦','裸眼3D','裸眼3D大屏','太古里对面大屏','太古里大屏','春熙路大屏','太古里大屏幕','中纱帽街','Yingjia'],
     237,47,212,73,17,[237,45,6,205,76,15,49],.34);
   court(168.5,82.9,108,30.4,0xc3bbae);
   court(213,100.8,16.6,5.4,0xc3bbae);
   for(const [u,v] of [[219.3,68.11],[216.51,68.11],[213.71,68.11],[219.3,70.85],[219.3,73.62]]){
     const [x,z]=point(u,v);
     oval(x,.456,z,.39,.39,.39,0x827972,bronze,9,6);diskHit(x,z,.39,0,.85)
   }
   parcel(1,167,83,94,23,(x,z)=>{
     const h=retail(x,z,94,23,5,5.04,0x465462,0xb9b7b4);
     for(const s of [-1,1]){
       const f=face(x,z+s*11.5,s===1?0:PI);
       f.wall(0,0,94,.34,5.04,h,0xa3a5a9,bronze);
       f.wall(0,.24,94,.21,5.04,9.88,0x385669,office);
       if(s<0)f.canopy(13.5);
       fine(()=>{
         for(let k=0;k<40;k++)f.wall(k*2.34-45,.24,.042,.091,9.88,h,0x676d75);
         for(let k=0;k<8;k++)f.wall(0,.24,94,.051,9.92+2*k,9.97+2*k,0x606069)
       })
     }
     const f=face(x+47,z,-half);
     f.wall(0,0,23,.38,5.04,h,0xa5a5a6);
     f.wall(0,.29,23,.24,5.04,9.96,0x5e7a89,office);
     f.canopy(8.3,4.46,3);
     const X=x+47,Z=z-11.5;
     const path=[[X-44.5,Z-1.17]];
     for(let j=0;j<=10;j++){
       const a=half*j/10;
       path.push([X-1.93+3.1*sin(a),Z+1.93-3.1*cos(a)])
     }
     path.push([X+1.17,Z+18.6]);
     led(path,10.51,14.08);
     for(let i=0;i<2;i++){
       const u=x-7+i*11.1;
       rod([u,10.42,Z-.37],[x-1.57,h,Z-.37],.58,0x3f505b,mirrorGlass);
       const a=x+17+13*i;
       box(a,Z-.24,12.9,.32,1.22,10.27,i?0x99423b:0x253c45,15,0,true);
       box(a,Z-.51,12.81,.41,4.23,4.52,carbon,bronze);
       box(a,Z-.69,12.64,.16,4.22,4.29,lamp,whiteLight);
       fine(()=>{
         for(let j=-2;j<=2;j++)box(a+j*2.46,Z-.48,.067,.17,.08,10.09,silver,bronze)
       })
     }
     // Projecting glass entrance ribs and corner truss.
     for(let i=0;i<4;i++){
       const A=[X+.18,10.01,Z+i*4.8],B=[X+4.41,5.35,Z+4+i*4.8];
       rod(A,B,.12,0x39484a,bronze);
       if(i<3)quad(A,B,[X+4.41,5.35,Z+8.8+i*4.8],[X+.18,10.01,Z+4.8+i*4.8],0x698c9c,mirrorGlass)
     }
     for(let j=0;j<=6;j++){
       const t=j/6,u=X+.18+t*4.23,y=10.01-t*4.66,v=Z+t*4;
       rod([u,y,v],[u,y,v+14.4],j===6?.21:.063,carbon,bronze);
       if(j<6)hit(u+.35,v+7.53,.71,14.41,y-.82,y+.03)
     }
     for(const s of [0,1]){
       const a=[X+4.41,5.35,Z+4+s*14.4],b=[X+.2,0,Z+5+s*14.4];
       rod(a,b,.23,carbon,bronze);
       rod(a,[X+.2,1.08,Z+(s?15:8)],.118,silver,bronze);
       for(let j=0;j<5;j++)hit(b[0]+.842*(j+.5),b[2]-.2*(j+.5),.88,.45,j*1.07,(j+1)*1.07)
     }
     fine(()=>{
       for(const s of [-1,1])for(let j=0;j<6;j++){
         const p=z+s*(5+j*1.2);
         box(X+.41,p,.21,.081,.14,10.05,carbon,bronze)
       }
       for(const y of [4.45,9.81]){
         box(X+.47,z,.16,22.8,y,y+.124,0xe7cca2,light);
         box(X-4.1,Z-.49,8.22,.18,y,y+.124,0xe7cca2,light)
       }
     })
     glassStack(x-13,z,43,21,h,107,0x425c72,office,0x657e8a,bronze);
     for(let j=0;j<3;j++)box(x-15+j*2.39,z-10.84,.91,.7,h,106.2,0x614938,bronze);
     sign('盈嘉大厦',x-13,101,z-11.65,17,2.76,cream,PI)
   });yield;
   district(79,'银石广场',61,97,106,61,153);
   destination('银石广场','从春熙路站往南，银石广场的通高门廊和玻璃幕墙在红星路东侧。再向南就是香槟广场。',
     ['银石','红星路三段99号','Silver Square'],9,82,23,96,13,[-8,78,7,40,96,18,53],.43);
   court(58,96,103,51);
   parcel(1,61,97,84,42,(x,z)=>{
     const h=retail(x,z,84,42,6,5.21,0x315065,0xb6bcc1);
     for(const s of [-1,1]){
       box(x,z+s*21,84,.41,5.21,h,0x45515c,office);
       box(x,z+s*21.24,82,.38,6.02,18.9,0x323946);
       box(x,z+s*21.48,81,.19,6.48,18.68,0x8e4836,ribbon);
       sign('银石广场    SILVER SQUARE',x,12.44,z+s*21.73,43.56,3.82,cream,s>0?0:PI);
       for(const side of [-1,1])for(let j=0;j<4;j++){
         const u=x+side*(28+j*2.13);
         rod([u-2.45,7.86,z+s*21.78],[u+2.45,17.3,z+s*21.78],.185,j%2?silver:gold,light)
       }
       box(x+s*42,z,.46,42,5.21,h,0x37586f,s<0?15:office)
     }
     const X=x-42,g=face(X,z,half);
     g.type('银石广场',0,h-3,.76,16.83,2.84,0xffecce);
     g.canopy(11,4.72,3.43,silver);
     for(const s of [-1,1]){
       rod([X-.61,.2,z+s*18.4],[X-1.14,23,z-s*4.32],.38,0xccb694,bronze,6);
       box(X-1.19,z+s*18.7,1.49,1.31,.07,h,0x414148,bronze,0,true);
       box(X-1.19,z+s*18.7,.24,.18,4,h,lamp,light)
     }
     let last=null;
     for(let i=0;i<=16;i++){
       const a=PI*i/16,v=[X-2,14.9*sin(a),z+8.87*cos(a)];
       if(last)rod(last,v,.56,0x7f6442,bronze,7);
       if(last)rod([X-2.46,last[1],last[2]],[X-2.46,v[1],v[2]],.106,0xf5db9d,light);
       last=v
     }
     for(let j=-1;j<=1;j+=2)hit(X-2,z+j*8.73,1.13,1.36,0,5.42);
     const C=x+12;
     glassStack(C,z,47,34,h,148.8,0x324660,office,0xc0a99e);
     for(const s of [-1,1]){
       box(C+s*23.76,z,.67,3.6,h,148.8,0xad8d77,bronze);
       box(C,z+s*17.39,4.71,.76,h,148.8,0xaf9887,bronze);
       for(let j=-3;j<=3;j++)box(C+j*6.4,z+s*17.26,.43,.61,h,148.8,0x9a8581,bronze)
     }
   });yield;
   district(78,'蓝光 · 香槟广场',83,170,118,79,68);
   destination('香槟广场','两座深色楼翼围住红星路边的玻璃雨棚。顺着台阶上到二层平台，可以回望银石广场。',
     ['香槟广场','蓝光香槟广场','香槟','蓝光广场','Champagne Plaza'],23,149,47,168,17,[-3,146,11,52,170,22,55],.39);
   court(78,170,115,74,0xbab5ac);
   parcel(1,70,168,52,60,(x,z)=>{
     const h=retail(x,z,52,60,3,5.25,0x45525a,0xdec5ad,true),X=x-26;
     const cocoa=0x544149;
     // Two offset hotel wings and their open rooftop grids.
     for(const s of [-1,1]){
       const Z=z+19*s,H=s>0?49:54;
       block(x,Z,51,20,h,H,0x4b5962,office);
       for(const k of [-1,1]){
         box(x,Z+k*10,51.84,1.24,h,H,0x698698,office);
         for(let j=-4;j<=4;j++)box(x+j*6,Z+k*10.61,1.53,.54,h,H,cocoa);
         for(let j=0;j<9;j++)box(x,Z+k*10.68,51.4,.356,h+4.14*j,h+.71+4.14*j,cocoa)
       }
       block(X+.97,Z+4.9*s,3.4,8,0,H+6,cocoa);
       box(X+.47,Z-s*3.6,1.11,9,h,H,0x688197,office);
       for(let j=0;j<9;j++)box(X-.16,Z-s*3.6,.43,9.17,h+4.14*j,h+.63+4.14*j,cocoa);
       for(let j=0;j<3;j++)box(X-.21,Z-s*(4*j-.42),.44,.87,h,H,cocoa);
       block(x+24.4,Z,2.36,16.2,h,H+6,cocoa);
       block(x,Z+3.2*s,53,3.5,H+5.12,H+6,cocoa);
       for(let j=-4;j<=4;j++)box(x+5.33*j,Z,1.26,14,H+4.78,H+5.91,cocoa);
       box(x,Z-6.9*s,53,.66,H+5.12,H+6,cocoa);
       box(X,Z-s*1.38,.9,11.72,H+5.12,H+6,cocoa);
       box(X-.17,Z-s*6.95,.82,.9,H-.14,H+6,cocoa);
       fine(()=>{
         for(let j=-7;j<=7;j++)box(x+j*3,Z+10.92*s,.092,.092,h,H,silver,bronze);
         for(let j=0;j<5;j++)box(X-.41,Z-s*(2*j-.42),.11,.11,h,H,silver,bronze)
       })
     }
     const f=face(X-1.03,z,half);
     f.wall(17.4,.86,10,2.06,0,50,cocoa,0,true);
     f.type('CP',17.4,45.1,2.09,5.7,4.16,cream);
     for(let j=0;j<6;j++)f.type('蓝光香槟广场'[j],17.4,39.3-j*4.4,2.09,3.14,3.14,cream);
     for(const s of [-1,1])f.wall(17.4+4.92*s,1.99,.116,.11,3.85,50,0xb6d3f8,whiteLight);
     f.wall(17.4,1.99,9.92,.11,49.88,50,0xb6d3f8,whiteLight);
     f.wall(17.4,2.03,7.84,.65,6.4,13.3,carbon);
     f.wall(17.4,2.4,7.41,.16,6.63,13.1,0xb56448,ribbon);
     champagneTerrace(f)
   },'#b5a497');
   parcel(2,116,181,32,35,(x,z)=>{
     block(x,z,32,35,0,15.75,0x685a52,15);
     glassStack(x,z,30,34,15.75,54.4,0x795961,marble,0x54464b,bronze)
   },'#b5a497');yield
   district(80,'晶融汇',365,144,272,138,156,422);
   destination('晶融汇','西区金色层叠的门头临纱帽南街。穿过东大街北侧的连桥可到东区。',['晶融汇购物中心','晶融汇西区','晶融汇东区','平安金融中心','The Atrium'],240,130,256,148,13,[236,88,11,261,141,19,56],.39,118);
   court(282,144,91,124,0xcfc8ba);
   court(443,185,139,52,0xb3a799);
   for(const i of [0,1]){
     const w=i?113:61,d=i?32:86;
     parcel(2+i,i?442:282,i?180:147,w,d,(x,z)=>{
       const h=retail(x,z,w,d,i?2:4,4.88,0x49565e,linen,true);
       const f=face(x-w/2,z,half);
       f.canopy(13,4.46,2.51,0xf2bc72);
       for(let j=0;j<9;j++){
         const t=h-3.62+.414*j;
         box(x-w/2-.37,z,.72,d+.21,t,t+.24,j%3===1?0xffedcb:0xcb9b62,j%3===1?light:bronze);
         box(x,z+d/2+.37,w+.67,.72,t,t+.24,0xe0b781,bronze)
       }
       f.type('晶融汇   THE ATRIUM',0,h+1.42,.55,25.1,1.94,cream);
       if(!i){
         glassStack(x+5,z+13,41,42,h,152.8,0x476476,office,0xb8c6c8,bronze);
         for(const s of [-1,1]){
           box(x+5+20.47*s,z+14,.53,33.62,h,153.06,0x648392,office);
           box(x+5,z+13+s*21.35,5.22,.59,h,153.13,0x384e56,pane)
         }
         sign('平安金融中心',x+5,145,z+35,26.7,3.82,cream);
         // Irregular folded lantern under the west eaves.
         for(let j=0;j<9;j++){
           const y=4.9+(j%3)*1.47;
           const a=twice*j/9,A=a+.6981;
           const p=[x-w/2-3.66+2.6*cos(a),y,z-23+2.6*sin(a)];
           const b=[x-w/2-3.66+2.6*cos(A),8.11,z-23+2.6*sin(A)],q=[x-w/2-2.92,13,z-23];
           quad(p,q,b,null,j%2?0xf6d5cc:0x78909f,pane);
           rod(p,b,.068,0xffe6ba,light);
           rod(p,q,.067,0xffd48a,light)
         }
       }
     });yield
   }
 }

 // The Chengdu shopfront has a wavy glass roof, a public gallery and a
 // pair of street flights beside the tall sign. Keep the lower portal
 // open and register every roof strip, rail and stair to the same lot.
 function champagneTerrace({wall,type,pos}){
   const point3=(u,y,b)=>{const [x,z]=pos(u,b);return [x,y,z]};
   const lip=u=>13.44+.43*sin(u*.44+.83);
   const trim=0x4a4b4e;
   wall(0,3.39,24,8.94,5.06,5.44,0x806755,0,true);
   wall(0,7.86,24,.18,5.11,5.24,lamp,light);
   wall(0,-.78,23.67,.61,6.04,10.65,0x69423a,15);
   wall(0,-.41,23.71,.22,10.19,10.38,lamp,light);
   type('香槟广场',0,8.51,-.32,11.91,2.06,cream);
   // One broad contact, with the walk and ray heights from the actual
   // glass triangles. Ribs and lights remain part of the same parcel.
   const paneHit=schools.roofShape(...pos(0,3.595),9.39,24,13.01,0);
   for(let i=-6;i<=6;i++){
     const u=i*2,y=lip(u),a=point3(u,y,-1.1),b=point3(u,y,8.29);
     rod(a,b,.16,silver,bronze);
     if(i===6)break;
     const Y=lip(u+2),d=point3(u+2,Y,-1.1),e=point3(u+2,Y,8.29);
     quad(a,b,e,d,0x84acb0,mirrorGlass);
     paneHit(a,b,e,d);
     rod(b,e,.21,0xcddeea,bronze);
     rod(point3(u,y-.12,8.29),point3(u+2,Y-.12,8.29),.071,0xffdfa9,whiteLight)
   }
   for(const u of [-11.61,-4.68,11.61]){
     const y=lip(u);
     wall(u,6.31,.46,.46,.06,y,silver,bronze,true);
     for(const d of [-1,1])rod(point3(u,y-1.71,6.31),point3(u,y,6.31+1.85*d),.118,silver,bronze)
   }
   for(const [u,w] of [[-4.37,15.26],[10.3,3.4]]){
     wall(u,7.76,w,.124,5.44,6.42,0x5a7986,mirrorGlass,true);
     wall(u,7.76,w,.18,6.42,6.53,silver,bronze);
     const n=ceil(w/1.72);
     for(let j=0;j<=n;j++)wall(u+w*(j/n-.5),7.85,.11,.11,5.44,6.44,silver,bronze)
   }
   for(const s of [-1,1]){
     wall(s*11.91,3.38,.13,8.86,5.44,6.42,0x5a7986,mirrorGlass,true);
     wall(s*11.91,3.38,.17,8.89,6.42,6.53,silver,bronze)
   }
   // Split the handrails into short contacts to follow the stair profile.
   // The upper end meets the protected deck without a lip at the opening.
   const tread=.325,h=5.373/30;
   for(let j=0;j<30;j++){
     const y=.067+h*(j+1),b=17.44-(j+.5)*tread;
     wall(6,b,5.1,tread+.004,0,y,trim,0,true);
     fine(()=>wall(6,b+.14,5.01,.053,y,y+.018,0xe7b548,light))
   }
   for(const u of [3.46,5.15,8.56]){
     const rail=(t,y)=>point3(u,y+.067+5.373*t,17.44-9.75*t);
     quad(rail(0,.12),rail(0,1),rail(1,1),rail(1,.12),0x58707a,mirrorGlass);
     rod(rail(0,1),rail(1,1),.13,carbon,bronze);
     rod(rail(0,.88),rail(1,.88),.049,lamp,whiteLight);
     for(let j=0;j<10;j++){
       const y=.067+5.373*j/10;
       hit(...pos(u,17.44-(j+.5)*.975),.975,.114,y+.12,y+1.52)
     }
   }
   fine(()=>{
     for(let j=-2;j<=2;j++){
       const u=j*4,y=lip(u);
       wall(u,4.86,2.63,.09,y-2.9,y-.39,[0xcf573d,0x197c89,0xd89b38,0x598c72,0xaf443d][j+2],light);
       wall(u,4.86,2.81,.14,y-.38,y-.3,silver,bronze);
       for(let s of [-1,1]){
         wall(u+s*.71,4.86,.045,.045,y-.31,y,carbon);
         rod(point3(u+s*1.12,y-2.53,4.96),point3(u,y-1.01,4.96),.086,cream,light)
       }
     }
   })
 }
