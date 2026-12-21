 // The aquarium fronts Haiyang Road. Its principal halls follow the
 // offset street edge rather than the north/south avenue axis.
 function polarCoast(){
   place(30,'成都极地海洋公园 · 鲸豚馆',-185,5000,334,388,0,33,748,2130);
   pinSite('极地海洋公园','海洋路南侧 · 穿过蓝色门厅，沿海星步道向西北到鲸豚馆',
     80,155,[151,242,86,-2,23,10,64],.11);
   const blueIce=0x89d3de,tide=0x17739b,soda=0xdbf2ed,coal=0x344664,coral=0xf77b48;
   walk(-7,0,272,304,0xcad3c6);walk(76,153,98,33,0xbccfcc);
   // Park paths form two loops around the sea-lion pool and the flumes.
   // A central tiled star points at the whale arena and the southern gate.
   const sand=0xf5e1ba;
   ribbonWalk([[60,168],[67,171],[80,166],[80,152]],7.26,0xe2d5b5,.076,tide,.42);
   ring(54,185,.094,0,6.1,0x73a358,grass,20);
   for(const k of [-1,1])lampPost(77+9*k,168,5);
   const spine=[[80,166],[80,122],[78,79],[58,50],[24,16],[8,1],[-16,-11],[-52,-19],[-78,-22]];
   ribbonWalk(spine,11.3,sand,.08,tide,1.34);
   for(const [n,points] of [
     [0,[[-76,-26],[-43,-9],[-34,16],[-39,54],[-66,74],[-92,64],[-94,20],[-85,-3],[-72,-21]]],
     [1,[[-51,-19],[-27,-30],[-7,-63],[28,-76],[57,-72],[99,-60],[126,-37],[132,-6],[128,19],[96,29],[64,36],[29,23],[9,2]]],
     [2,[[-6,-62],[6,-99],[52,-106],[74,-119]]],
     [3,[[128,19],[153,47],[176,63]]],
     [4,[[79,110],[49,105],[19,101],[-14,94],[-54,80],[-86,76]]],
     [5,[[-211,135],[-135,135],[-127,99],[-91,69]]]
   ])ribbonWalk(points,6.51,0xebdfc9,.061+.002*n,0xfaf4e6,.46);
   ring(8,1,.103,0,21,0x4f9fbc,paver,40);
   ring(8,1,.124,17,18.1,soda,paver,40);
   for(let j=0;j<5;j++){
     const a=-half+j*twice/5,p=[8,.135,1],end=pt(8,1,15.9,.135,a);
     for(const k of [-1,1])quad(p,end,pt(8,1,6,.135,a+k*PI/5),null,k>0?coral:0xf4be4e)
   }
   for(const [i,[x,z,r]] of [
     [-129,-65,6],[-139,-30,7],[-124,8,6],[-126,51,8],[-114,71,9],[-87,93,7],[-48,97,7],[-6,144,7],
     [18,112,7],[52,92,7],[42,55,7],[18,46,10],[-17,9,8],[-35,-1,6],[-31,-41,7],[-18,-89,7],
     [8,-86,6],[41,-94,8],[36,-51,7],[89,-64,6],[119,-69,7],[104,41,10],[126,65,9],[117,98,10],
     [-57,3,4],[-53,62,4],[-82,43,6],[37,152,5],[121,151,4.5],[-119,111,5]
   ].entries()){
     pocket(x,z,r,8.2+1.6*sin(i*2.1),i);
     if(r>6)tree(x+r*.57,z+r*.31,5.6,true);
     if(i%3===0)rest(x+.74*r,z-.84*r,.29*i)
   }
   ribbonWalk([[-183,143],[-110,164],[-29,165],[12,165],[63,161],[80,155]],6.4,0xe4d4bf,.07);
   for(let i=0;i<10;i++){
     const x=-128+15*i,z=159+2*cos(i);
     pocket(x,z,3.97,7.5+1.6*sin(i*1.79),i)
   }
   // Paved approach with two coloured fans. Leave the full centre aisle
   // open all the way to the inner square, including under the pediment.
   for(const k of [-1,1]){
     ring(80,127,.057,18,19,tide,0,24,.88,k<0?0:half*2,k<0?half*2:twice);
     for(let j=0;j<5;j++){
       const z=92+15*j;
       box(80+k*17,z,4.2,8,.044,.128,0x668947,grass);
       tree(80+k*17,z,6.8+.5*(j%2),true)
     }
   }
   function cap(x,z,r,y){
     drum(x,z,y-.6,y,r+1,r+1,soda,0,8);
     drum(x,z,y,y+r*1.42,r+.86,.15,coal,shingle,8);
     rod([x,y+r*1.4,z],[x,y+r*1.4+2.3,z],.135,gold,bronze)
   }
   section(()=>{
     for(const k of [-1,1]){
       const x=80+31*k;
       block(x,126,33,15,0,8,blueIce,0,.084*k);
       ledge(x,126,34.5,17,7.95,cream,0,.084*k);
       block(x,125,29,11,8.35,10.1,coal,shingle,.084*k);
       drum(x+k*5,127,9,15.7,4.7,4.8,0xc2ded4,pane,8);
       cap(x+k*5,127,5,15.4);
       for(let j=-2;j<=2;j++){
         box(x+j*5.7,134+j*.48*k,3.26,.44,1.1,5.4,0x38769a,pane,.084*k);
         box(x+j*5.7,134.4+j*.48*k,4.28,1.6,5.15,5.57,j%2?coral:gold,0,.084*k)
       }
       for(const j of [8,13]){
         const u=80+k*j;
         drum(u,130,0,6.8,.47,.44,0x096080,0,8);diskHit(u,130,.45,0,6.8);
         drum(u,130,6,6.88,.48,1.32,cream,0,8)
       }
     }
     block(80,126,31,13,6.75,9.42,0x086987);
     // Behind the portico a taller lantern is visible above the gable.
     drum(80,121,7,17,5.4,5.2,0xe8e4ca,lattice,8);
     cap(80,121,5.7,16.81);
     for(const s of [-1,1])for(let j=0;j<7;j++){
       const x=80+s*(18.4+j*4.2),z=134+(j-3)*.35;
       box(x,z,4.08,.67,6.09,6.61,j%2?0xececc8:tide,0,s*.08)
     }
     quad([60,9.36,133],[80,18,133],[100,9.36,133],null,0xfff0bf);
     for(const k of [-1,1]){
       rod([80,18.36,133],[80+k*20,9.45,133],.64,tide,0,6);
       quad([80,18.36,133],[80,18.36,119],[80+k*20,9.45,119],[80+k*20,9.45,133],coal,shingle)
     }
     screen('成都极地海洋公园',80,9.62,133.55,30.2,3.58,0,0xf7e2a9,0x9f3229);
     // A stylised fan shell with ribs at the top of the gable.
     for(let j=-4;j<=4;j++){
       const a=j*.28;
       rod([80,12,133.92],[80+4.7*sin(a),12+4.7*cos(a),133.92],.58,j%2?soda:blueIce,0,6)
     }
     fine(()=>{
       for(let j=0;j<34;j++){
         const y=k=>6.67+sin(k*.72)*.36;
         rod([63+j,y(j),133.39],[64+j,y(j+1),133.39],.24,blueIce,whiteLight,4)
       }
     })
   });
   function dolphin(x,z,s,dir){
     const path=[[0,0,.13],[-.27,.42,.28],[-.29,.95,.27],[0,1.34,.16],[.34,1.38,.039]];
     const point=([u,h])=>[x+dir*s*u,.44+s*h,z];
     diskHit(x-s*dir*.14,z,s*.225,.37,.44+s*.45);
     diskHit(x-s*dir*.28,z,s*.265,.44+s*.35,.44+s*1.18);
     diskHit(x,z,s*.241,.44+s*1.15,.44+s*1.45);
     for(let j=0;j<path.length-1;j++){
       const p=path[j],q=path[j+1];
       rod(point(p),point(q),s*(p[2]+q[2])*.47,j===3?0xbed7e3:0x3e7296,0,7,true)
     }
     for(const k of [-1,1]){
       quad(point(path[2]),point(path[1]),[x-.87*dir*s,.44+s*.59,z+k*s*.25],null,0x366885);
       quad(point(path[0]),[x-.41*dir*s,.54,z+k*s*.53],[x+.19*dir*s,.83,z],null,0x5290a9)
     }
   }
   function pool(x,z,r,k=1){
     // Shallow ornamental basin. The lip is one walkable step high.
     hit(x,z,r*2,r*k*2,.016,.375,0,true);
     drum(x,z,.032,.37,r,r-.08,0xd7ebea,0,24,k);
     ring(x,z,.4,.01,r-.8,0x26aec0,water,24,k);
     ring(x,z,.42,r-.9,r-.52,soda,whiteLight,24,k)
   }
   // Offset, overlapping white shells with a glazed seam, polar blue
   // reveals and a curved facade overlooking the circular fountain.
   function arena(x,z,r,k,h,roof){
     section(()=>{
       const levels=[[0,.93],[h,.93],[h+.69,1.025],[h+2,1],[h+6,.89],[h+10,.56],[h+11,.25]];
       for(let i=0;i<levels.length-1;i++){
         const [lo,a]=levels[i],[hi,b]=levels[i+1];
         drum(x,z,lo,hi,r*a,r*b,i===0?tide:i===1?blueIce:roof,i===0?mirrorGlass:0,32,k,false)
       }
       drum(x,z,h+10.9,h+11.65,r*.266,r*.221,0x84b2bc,mirrorGlass,24,k);
       for(let j=-3;j<=3;j++){
         const slice=r*.93/3.5;
         hit(x+j*slice,z,slice,2*r*k*.93*Math.sqrt(1-(j/3.5)**2),0,h+5)
       }
       fine(()=>{
         for(let j=0;j<24;j++){
           const a=j*twice/24;
           const f=([y,w])=>pt(x,z,r*w+.063,y+.06,a,k);
           for(let i=2;i<6;i++)rod(f(levels[i]),f(levels[i+1]),.124,0xa6bfca,0,4)
         }
       })
     })
   }
   arena(-118,-139,35,.96,10.6,0xcadee3);
   arena(-78,-92,49.5,.97,14.6,0xe9efec);
   section(()=>{
     block(-78,-47,39,12,.08,10.8,blueIce,mirrorGlass);
     ledge(-78,-45,43,19,9.2,cream);
     screen('鲸 豚 馆',-78,13.48,-40.5,24.2,4.9,0,tide,cream)
   });
   pool(-78,-22,12.2,.74);
   // The paired calves share a plinth. The shallow pool itself stays.
   segment('a14301',()=>{dolphin(-83,-22,3.3,1);dolphin(-75,-22,5.3,-1)});
   // Smaller aligned northern exhibits, penguin hall and aquarium.
   for(const [x,z,w,d,h,a,c] of [[12,-134,49,41,12,0,0x438995],[75,-144,50,39,15,0,0x53819a],
     [119,-111,31,41,12,-.14,tide],[-96,130,42,32,12,.41,0x337292],[-32,125,42,35,11,-.59,0x396b86],
     [-15,63,25,56,11,0,0x9cc0bd],[30,80,33,25,9,0,0x338199],[-112,-21,31,32,9,0,tide]]){
     section(()=>{
       roundBlock(x,z,w,d,5,0,h,c,mirrorGlass,a);
       shell(fillet(x,z,w+2.6,d+2.6,6,a),h-.64,h+1.24,soda,0,0xe4e6da);
       box(x,z,w*.49,d*.74,h+1.26,h+2.7,blueIce,0,a);
       fine(()=>{for(const k of [-1,1])box(x+k*w*.18*cos(a),z+k*w*.18*sin(a),1.06,d*.79,h+2.7,h+2.93,soda,0,a)})
     })
   }
   arena(79,-99,13,.92,10.6,0xd0beaa);
   pool(77,-12,47,.76);pool(-62,30,19,1.31);
   // Two flumes coil down from the stair tower toward the pool.
   section(()=>{
     block(59,-19,6.3,6.3,.11,13.5,tide,mirrorGlass);
     ledge(59,-19,9.4,9.4,13.41,soda);
     for(let k=0;k<2;k++){
       const point=j=>{
         const a=j*.35+k*PI;return [59+(8+j*.17)*cos(a),13.2-.197*j,-19+(8+j*.17)*sin(a)]
       };
       for(let j=0;j<64;j++)rod(point(j),point(j+1),.77,k?0xfc8343:0xfbc94e,0,6)
     }
   });
   for(const [x,z] of [[97,7],[78,-35]]){
     ring(x,z,.447,8.05,9,soda,0,24);
     segment(x===97?'a14302':'a14303',()=>dolphin(x,z,5.6,1))
   }
   for(const [x,z,X,Z,n] of [[-146,-52,-146,86,10],[-107,12,-105,96,6],[135,-148,135,-35,8],
     [113,48,133,90,4],[-49,-50,19,-51,6],[-82,88,-52,88,3],[13,114,13,143,3]]){
     hedgeLine(x,z,X,Z,n,7.9)
   }
   for(const s of [-1,1])for(let j=0;j<4;j++)lampPost(80+23*s,72-15*j,6);
   // At the east of the water park is a nearly circular pool, enclosed
   // on three sides by a low retail ring. Leave its western access open.
   place(36,'极地公园 · 环池街区',36,5063,194,197,0,19,566,1450);
   ring(0,0,.038,0,86,0xc3c5b2,paver,48);
   pool(0,0,46.5);
   ring(0,0,.444,4.23,4.6,soda,0,12);
   for(let j=0;j<7;j++){
     const a=j*twice/7;
     rod(pt(0,0,3.9,.43,a),pt(0,0,.9,4,a),.108,0x92e4e1,jet)
   }
   for(let i=-5;i<=5;i++){
     const a=i*twice/14,x=69*cos(a),z=69*sin(a),h=10.2+2.9*cos(2*a);
     section(()=>{
       block(x,z,29.5,19.34,0,h,0x71635b,office,a+half);
       ledge(x,z,31.8,21.2,h,0x5d5d5b,0,a+half);
       ledge(58*cos(a),58*sin(a),25.4,4.1,4.2,linen,0,a+half);
       fine(()=>{
         for(const s of [-1,1])box(x+s*7.5*sin(a),z-s*7.5*cos(a),7.2,9,h+.46,h+1.57,0x8d9696,0,a+half)
       })
     });
     for(const r of [51,84])pocket(r*cos(a),r*sin(a),3.15,r===51?6.2:8.6,i+5)
   }
   // Curved commercial frontage south of the gate and the two towers
   // of the neighbouring complex, with a continuous way out to the mall.
   place(46,'海洋路 · 滨街商业',-206,5258,358,132,0,104,618,2210);
   for(const [x,z,w,a] of [[-26,-41,93,.056],[48,-41,54,.047],[106,-53,58,-.81]]){
     section(()=>{
       block(x,z,w,19,0,9.6,0x757473,office,a);
       ledge(x,z,w+1,21,9.4,linen,0,a);
       block(x,z,w-5,14,10,15,0xdac7a2,pane,a);
       ledge(x,z,w-3,16,15,0xa37e53,0,a)
     })
   }
   skyHome(-147,20,39,36,97,-.043);skyHome(-97,36,33,29,78,-.043);
   for(let i=0;i<4;i++)skyHome(-39+56*i,31+9*(i%2),32,27,52+13*(i%3),.082);
   hedgeLine(-49,-18,100,-18,13,7.1);
   ribbonWalk([[-172,-3],[-83,-8],[9,-4],[61,2],[103,-9],[123,-26]],7.6,0xd8c9b8);
   for(let j=0;j<=9;j++)pocket(-156+31*j,5,5.09,7.81+j%3,j)
 }
