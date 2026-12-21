 // Stepped, independently proportioned bays surround the central core.
 function* oppo(){
   zone(92,'OPPO 科技研究中心大厦 · 新川',484,2759,139,115,0,206,507,3670);
   entry('OPPO 大厦','新川一带的银色错层塔楼。穿过西侧石廊，到挑出的观景房下。',-42,0,[-217,-141,131,0,91,0,57],.26,
     ['OPPO大厦','新川OPPO','成都OPPO','OPPO Technology and Research Centre']);
   pad(0,0,108,105,0xc4c6bf);
   for(const k of [-1,1]){
     pad(0,k*42,89,8,pine,grass,.076);
     lineTrees(-39,k*42,44,k*42,8,7.8);
     lineTrees(41,k*29,41,k*3,3,9.7);
     pad(-39,k*18,21,15,0x658563,grass,.088);
     pad(-39,k*18,16,10,0x77afbb,water,.105)
   }
   section(()=>{
     for(const k of [-1,1]){
       frontDoor(0,k*29.6,32,9,k===1?0:PI,7.5);
       frontDoor(k*15.87,0,59.2,9,-k*half,9.7);
       for(const side of [-1,1])
         block(k*10.3,side*24,1.52,1.52,.015,9.4,ash,bronze)
     }
     block(2.5,0,10.6,21,0,9,0x625754,marble);
     porch(-18.2,0,13.92,0,6.4,half,6.6);
     block(0,0,29,52,9,198.5,0x2e465b,mirrorGlass);
     for(const side of [-1,1]){
       for(let i=-1;i<=1;i++){
         const k=3*(side+1)/2+i+1;
         const y=[9,10,9,9,11,9][k],h=[188,206,194,198,196,183][k];
         const cuts=[y,47+5*(k%3),104+6*(k%4),152-5*(k%3),h-.49];
         for(let j=0;j<4;j++){
           const lo=cuts[j],hi=cuts[j+1],w=15.6+(j*2+k)%4,d=18.7+(i?((j+k)*3)%4:0);
           const x=side*(1+w/2),z=i*(20.15+(j%2)*.68);
           const glass=(k+j)%2?0x748c9d:0x849aa8;
           block(x,z,w,d,lo,hi,glass,office);
           for(const q of [-1,1]){
             box(x+side*(w/2+.086),z+q*(d/2-.46),.36,.93,lo,hi,0xd4dbdd);
             if(i)box(x+q*(w/2-.36),z+i*(d/2+.06),.85,.29,lo,hi,0xd4dbdd)
           }
           if(j===3)cap(x,z,w+.31,d+.34,hi,0xabb9bd);
           else box(x,z,w+.195,d+.18,hi-.56,hi,0x354959);
           fine(()=>{
             for(let l=-2;l<=2;l++){
               box(x+side*(w/2+.163),z+l*d/6,.29,.16,lo,hi,silver);
               if(i)box(x+l*w/6,z+i*(d/2+.175),.16,.29,lo,hi,silver)
             }
             for(let v=lo+2.6;v<hi-1;v+=4.46){
               const g=round(v/4.46+k)%4;
               box(x+side*(w/2+.128),z+(g-1.5)*d/5,.19,d*.19,v,v+1.22,0xcbd1ce)
             }
           })
         }
       }
     }
     screen('OPPO',-20.05,184.8,0,13.2,4.21,half,0x445663,0xf7ffff)
   });
   yield
 }
 function* cccc(){
   zone(93,'中交国际中心 · 天府公园',530,11640,192,150,.414,119,551,2710);
   const x=-8.8,z=8.8;
   entry('中交国际中心','从汉州路一侧的门廊走进双列柱和暖金色竖框之间。',-59,z,[-206,142,107,1,41,3,56],.2,
     ['中交国际','CCCC International Centre'],{x,z});
   pad(5,2,163,111,0xc7c6c1);
   pad(-49,z,42,16,0xe1d6c6,paver,.066);
   for(const q of [-1,1]){
     const v=z+q*28;
     pad(-53,v,31,21,0x6b8e64,grass,.073);
     lineTrees(-66,v,-40,v,4,8.6);
     for(let i=0;i<4;i++)lampPost(-66+8*i,z+q*11);
     lineTrees(16,55*q,78,55*q,7,9.5)
   }
   section(()=>{
     const w=42,d=65;
     for(const q of [-1,1]){
       frontDoor(x+q*20.72,z,d,11,-q*half,12);
       frontDoor(x,z+q*32.27,w,11,q===1?0:PI,8.6);
       for(let i=-3;i<=3;i++)if(i)block(x+q*22.24,z+i*9.83,1.35,1.66,.01,11.2,linen,marble)
     }
     block(x+5.4,z,16,17,0,11,0xbba07d,bronze);
     porch(x-24,z,15,0,6.18,half,8);
     block(x,z,w+3.3,d+2.4,11,12.6,pale,marble);
     block(x,z,w,d,12.6,110,0x597888,office);
     block(x,z,w,d,110,118.4,0x364c5a,mirrorGlass);
     for(const v of [-1,1]){
       for(let i=-5;i<=5;i++){
         const h=119-(i%2?0:1.86);
         box(x+v*21.12,z+i*6.43,.97,1.41,12,h,0xdbc49d,bronze);
         box(x+i*4.11,z+v*32.56,.89,.82,12,h,0xdbc49d,bronze)
       }
       if(v>0)for(let i=1;i<6;i++)box(x,z,w+.46,d+.56,12.41+i*16,13.21+i*16,0xdecab4)
     }
     cap(x,z,w,d,118.42);
     screen('中交国际中心',x-21.97,9,z,15.9,2.57,half,0x4d5054)
   });
   yield;
   section(()=>{
     block(68,8,27,79,.04,35.91,0x617682,office);
     block(36,-24,37,16,.04,27.53,0x738687,office);
     block(36,41,37,13,.04,27.53,0x738687,office);
     for(const k of [-1,1])block(48,k*26+8,18,11,8,11.31,0x9a8e7c,lattice);
     cap(68,8,27.66,80,35.91);
     fins(68,8,27,79,.07,35.78,14,0xd2c7b4,.52)
   })
 }

 // Science City. A traversable half-loop to each side of the cube. Both
 // meet the upper deck of the public gallery, with a stair to the park.
 function* supercomputer(){
   const x=-43.8,z=-18.4,a=-.36,H=5.68,R=24.85,W=2.71;
   zone(94,'国家超级计算成都中心 · 硅立方',3192,16874,212,162,.108,26,437,2050);
   entry('成都超算中心','沿水池外的架空步道绕硅立方一圈，南边接展廊和公园石阶。',x,-57,
     [-124,-113,69,-19,9,-9,59],.21,['成都超算中心','硅立方','兴隆湖超算中心','Chengdu Supercomputing Centre'],{x,z});
   pad(0,0,174,116,0x65895b,grass);
   pad(x,-51,8,20,sand,paver,.081);
   pad(-63,-56,41.5,6.5,sand,paver,.088);
   pad(42,14,74,74,0xb9c0bd,paver,.071);
   ring(x,z,.078,0,29.81,0x597e66,grass,54);
   ring(x,z,.106,0,22.23,0x164e71,water,54);
   ring(x,z,.131,22.22,22.69,silver,bronze,54);
   section(()=>{
     const c=cos(a),s=sin(a),edge=13.04;
     block(x,z,23.7,23.7,0,1.46,0x344f5d,marble,a);
     block(x,z,26,26,1.46,25.62,0x24548c,mirrorGlass,a);
     block(x,z,26.19,26.19,25.62,25.93,0x445e75,0,a);
     for(let b=0;b<4;b++){
       const g=a+b*half,v=cos(g),u=sin(g);
       const pt=(t,y,offset=0)=>[x+v*t-u*(edge+offset),y,z+u*t+v*(edge+offset)];
       for(const j of [-1,1]){
         rod(pt(13*j,1.37),pt(13*j,25.86),.134,silver);
         rod(pt(13*j,1.58),pt(0,1.58),.104,0x89dfff,whiteLight)
       }
       for(let j=0;j<=14;j++){
         const y=1.69+j*1.69;
         rod(pt(-13,y),pt(13,y),.038,0x74a5d3);
         for(let i=0;i<15;i++){
           const t=1.67*(i-7)+(j%2)*.83;
           const r=.093+.247*(.5+.5*sin(i*3.4-j*.91+b*1.9))**2;
           quad(pt(t-r,y,.1),pt(t,y+r,.1),pt(t+r,y,.1),pt(t,y-r,.1),
             j%3?0xe1f8ff:0xbbeaff,(i*5+j)%7<2?whiteLight:0)
         }
       }
     }
     fine(()=>{
       for(let j=-5;j<=5;j++){
         const u=2.11*j;
         box(x+u*c,z+u*s,1.8,22,25.93,26.08,0x57758c,office,a)
       }
     })
   });
   yield;
   section(()=>{
     const n=40;
     const point=(i,r,dy=0)=>[x+r*sin(i*twice/n),.11+(H-.11)*(.5-.5*cos(i*twice/n))+dy,z-r*cos(i*twice/n)];
     for(let i=0;i<n;i++){
       const a=twice*i/n,A=twice*(i+1)/n,g=(a+A)/2;
       const l=point(i,R-W),r=point(i,R+W),L=point(i+1,R-W),B=point(i+1,R+W);
       const u=x+R*sin(g),v=z-R*cos(g);
       quad(l,r,B,L,pale,paver);
       const capture=roofShape(u,v,2*(R+W)*sin(PI/n)+.031,2*W+.22,min(l[1],L[1]),g);
       capture(l,r,B,L);model.hit.at(-1).roof.ramp=true;
       quad(point(i,R-W,-.22),point(i,R+W,-.22),point(i+1,R+W,-.22),point(i+1,R-W,-.22),ash);
       for(const q of [-1,1]){
         const Rq=R+q*W,f=(j,t=0)=>point(j,Rq,t);
         quad(f(i,-.22),f(i),f(i+1),f(i+1,-.22),silver);
         if(q===1&&(i%20===0||i%20===19))continue;
         const p=f(i),Q=f(i+1);
         rod(f(i,1.14),f(i+1,1.14),.073,silver);
         quad(p,f(i,1.08),f(i+1,1.08),Q,0x5d8d9b,mirrorGlass);
         rod(p,f(i,1.15),.051,carbon);
         hit((p[0]+Q[0])/2,(p[2]+Q[2])/2,2*Rq*sin(PI/n),.116,min(p[1],Q[1]),max(p[1],Q[1])+1.11,g)
       }
       if(i%3===0&&l[1]>1){
         const b=point(i,R);
         block(b[0],b[2],.59,.59,.04,l[1]-.2,silver,0,g)
       }
     }
     block(x,30,7.71,42.3,H-.39,H,pale,paver);
     for(const q of [-1,1]){
       block(x+3.77*q,30,.18,42.3,H,H+1.07,ice,mirrorGlass);
       block(x+3.23*q,13,.76,3.68,.1,H-.31,silver)
     }
     stair(x,57.3,7.78,28,0,H/28,.44);
   });
   yield;
   for(const [u,v,w,d] of [[-66.4,35,33.8,40],[-11,34,55,41],[48,5,59,98]]){
     section(()=>{
       block(u,v,w,d,.02,10.29,0x74838d,office);
       cap(u,v,w+.16,d+.2,10.29,0x899292);
       fins(u,v,w,d,.02,10.48,9,pale,.25);
       if(u===-11)screen('国家超级计算成都中心',u,7.17,13.17,24.12,2.47,PI,0x32526f);
       box(u,v,w+.4,d+.4,4.91,5.54,silver)
     })
   }
   for(const q of [-1,1])lineTrees(-35+46*q,-52,-35+46*q,-28,4,6.43);
 }
