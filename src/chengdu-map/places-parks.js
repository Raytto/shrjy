 // Civic grounds at roads leading into and through the expansion.
 function gardenStops(){
   // Preserve the terraces, landings, trees and approach on both sides.
   place(45,'柏影公园 · 柏影小筑',4487,-1220,230,370,0,18,617,1550);
   pinSite('柏影公园','大安桥路北侧 · 沿两列柏树步行至花园中庭',
     0,182,[77,246,108,1,26,6,61],.03);
   // Pairs of small, flat-roofed studios face the existing path.
   function gatePost(x,z,scale){
     const b=scale;
     hit(x,z,5*b,4.6*b,0,7.74*b);
     box(x,z,5*b,4.6*b,0,7.74*b,0xdacdb1);
     box(x,z,5.28*b,4.84*b,7.61*b,7.89*b,0x566760);
     for(const side of [-1,1]){
       for(const floor of [0,1]){
         const base=(.89+floor*3.64)*b,top=base+2.14*b;
         box(x,z+side*2.31*b,4.42*b,.09*b,base,top,0x456b79,mirrorGlass);
         box(x+side*2.51*b,z,.09*b,3.58*b,base,top,0x456b79,mirrorGlass);
         box(x,z+side*2.38*b,4.61*b,.28*b,base-.14*b,base,0x7b9682);
         for(const k of [-1,0,1]){
           box(x+k*1.1*b,z+side*2.38*b,.11*b,.13*b,base,top,0xe8dfc8);
           box(x+side*2.57*b,z+k*.91*b,.13*b,.11*b,base,top,0xe8dfc8)
         }
       }
     }
   }
   walk(0,110,12,149,0xb8ac94);
   for(const k of [-1,1]){
     hedgeLine(10*k,64,10*k,158,13,7.6,true);
     hedgeLine(25*k,76,25*k,155,10,8.8,true);
     hedgeLine(91*k,-114,91*k,79,19,10,true);
     segment(k<0?'a14401':'a14403',()=>gatePost(11*k,169,1));
     segment(k<0?'a14402':'a14404',()=>gatePost(15.6*k,168.2,.65));
   }
   ring(0,30,.069,.02,35,0xbe9176,paver,36,.92);
   ring(0,30,.095,12,14.31,0xb08055,bronze,36,.92);
   // Shallow steps and a garden path lead up to the glass court.
   for(let i=0;i<10;i++){
     const h=.209*(i+1);
     block(4,-4-1.48*i,40-i*.42,1.5,0,h,0xb7ab98,paver)
   }
   block(6,-38,62,40,0,2.09,0xc4bbaa,paver);
   segment('a14405',()=>{
     block(6,-41,15,11,2.09,3.43,0x7c908a);
     // Glass kiosk under a broad floating canopy. The 4 m square footprint
     // leaves both through routes open and the counter clear of the steps.
     block(6,-41,4,4,3.43,6.54,0x507a7b,mirrorGlass);
     for(const s of [-1,1]){
       for(const t of [-1,1])box(6+s*1.96,-41+t*1.96,.21,.21,3.43,6.54,0xead7aa);
       box(6,-41+s*2.02,4,.14,3.43,4.34,0xb57a46);
       box(6,-41+s*2.11,4.17,.45,4.29,4.43,0xe7c892);
       box(6+s*2.02,-41,.14,4,3.43,4.34,0xb57a46);
       for(let i=-1;i<=1;i++)box(6+i*1.08,-41+s*2.02,.073,.12,4.34,6.57,0x374841)
     }
     block(6,-41,8.62,6.56,6.54,6.82,0x3e665a);
     box(6,-41,8.2,6.12,6.82,6.97,0x728c73);
     for(let i=-7;i<=7;i++)box(6+i*.56,-41,.134,6.36,6.43,6.55,0xc99c67);
     for(const x of [.26,11.74]){
       block(x,-41,1.62,7.11,3.43,3.97,0xd9c6aa);
       for(let j=-2;j<=2;j++)drum(x,-41+j*1.26,3.97,4.68,.76,.65,j%2?0x688456:0x52794a,grass,8,1.04)
     }
   });
   for(const k of [-1,1]){
     for(let j=0;j<5;j++){
       const x=4+k*(20.52-j*.41),z=-4.69-2.96*j;
       box(x,z,1.24,3.12,.01,.69+.418*j,0xd1c3a8);
       box(x+5*k,z,8.64,2.94,.02,.46+.392*j,0x5f783d,grass);
       for(let t=0;t<6;t++){
         const a=x+k*(1.8+t*1.32),b=.29+.392*j;
         drum(a,z,b,b+.94,.87,.69,j%2?0x466a36:0x768743,grass,9,1.09)
       }
     }
     const x=9+28*k,a=.31*k;
     segment(k<0?'a14406':'a14407',()=>{
       block(x,-68,28,26,0,11,0xd8c6ac,0,a);
       ledge(x,-68,30,29,11,0xddd8c8,0,a);
       // Side rooms with deep sills and a timber arcade.
       fine(()=>{
         const X=x-13.04*sin(a),Z=-68+13.04*cos(a);
         for(const y of [1.23,4.89,8.11]){
           box(X-.18*sin(a),Z+.18*cos(a),27,.52,y-.19,y,0x8c775d,0,a);
           for(let i=-4;i<=4;i++)box(X+i*2.94*cos(a),Z+i*2.94*sin(a),2.57,.14,y,y+1.97,0x48636c,mirrorGlass,a)
         }
         for(let i=-4;i<=4;i++)box(X+i*2.94*cos(a)-.16*sin(a),Z+i*2.94*sin(a)+.16*cos(a),.112,.16,0,11,0xf2deb9,0,a)
       });
     });
     hedgeLine(57*k,-50,57*k,43,11,7.23,true);
     hedgeLine(71*k,-86,71*k,39,11,9.81)
   }
   segment('a14408',()=>{
     block(9,-73,49,24,0,12.72,0xd2bea2);
     box(9,-60.96,22,.29,.2,6.67,0x36434b,mirrorGlass);
     for(let j=-5;j<=5;j++){
       box(9+3.85*j,-60.94,3.41,.14,8.34,10.79,0x50798a,mirrorGlass)
     }
     ledge(9,-73,49.9,24.92,12.72,0x69807d);
   });
   // One continuous reflecting pool with a coping, avoiding the
   // interference between overlapping disks along the centre of the pond.
   ring(-57,103,.061,0,22,0x4d838a,water,44,2.51);
   ring(-57,103,.066,22,23.1,0xbcbaa9,paver,44,2.51);
   ribbonWalk([[-39,37],[-31,69],[-33,103],[-32,133],[-23,163],[-10,178]],2.65);
   for(const s of [-1,1]){
     ribbonWalk([[39*s,22],[36*s,-2],[32*s,-14],[6*s,-17]],2.91,0xbbac94);
     for(let j=0;j<15;j++){
       const x=(77+4.9*cos(j*1.5))*s,z=-124+j*10.8;
       tree(x,z,11+3*sin(j),true);tree(x+6,z-5.3,9.6+2*sin(j*.56))
     }
     for(let j=0;j<9;j++){
       const x=38*s+6*sin(1.17*j),z=32-j*8.3;
       tree(x,z,8.5+1.4*sin(j*2),true);
       box(s*20,97+j*7,1.25,6.83,.04,.95,0x426c42,grass)
     }
     for(let i=0;i<10;i++){
       const a=s*(.46+i*.229);
       if(s===-1&&i<3)continue;
       tree(sin(a)*46,30+cos(a)*42,7.3+i%3,true)
     }
   }
   for(let j=0;j<8;j++){
     const z=72+12*j;
     rest(34,z,half);
     for(let i=0;i<4;i++)tree(45+i*14+4.8*cos(j),z+i*2,8.1+2.1*sin(i+j))
   }
   hedgeLine(-73,-105,68,-105,19,10.4);
   // The rear grove lies inside the reserved terrace. Leave the paths,
   // service road and hill-climb corridor to either side unobstructed.
   for(let j=0;j<6;j++)for(let i=0;i<18;i++){
     if((i+7*j)%9===1)continue;
     const x=-93+10.6*i+3.43*sin(i+1.29*j),z=-116-j*11.2+2.63*cos(i*.9+j);
     const h=10.16+j*.97+4.15*sin(i*.69+j);
     tree(x,z,h,(i+2*j)%4===0)
   }
   walk(0,-2,18,13,0xbbb3aa);

   // Nanhu Dream Island: the entrance, the fountain and the red
   // observation wheel sit east of Nanhu Avenue, west of the river.
   place(44,'南湖公园 · 南湖梦幻岛',-2072,4544,258,357,0,53,670,1970);
   pinSite('南湖梦幻岛','南湖大道东 · 从彩色南门穿过喷泉广场到摩天轮',
     -69,138,[-160,241,38,-21,57,17,53],.12);
   walk(-31,69,151,119,0xd6c5ae);
   const berry=0xbf4052,rose=0xde7168,denim=0x416896;
   segment('a14501',()=>{
     for(const k of [-1,1]){
       const x=-51+35*k;
       drum(x,104,0,13.4,7,7,rose,marble,9);diskHit(x,104,7,0,13.4);
       drum(x,104,12.9,14,8,8,denim,0,9);
       drum(x,104,14,21,5.4,5.4,0xf2b379,pane,9);
       drum(x,104,21,29,6,.14,denim,shingle,9);
       block(-51+k*9,104,3.8,6,0,12.24,berry);
       block(-51+k*21,104,25,4,7,12,0xe5a657,marble);
       for(let j=-2;j<=2;j++)box(-51+k*21+j*4,104,2.1,4.31,12,13.74,0xf2d7a6)
     }
     block(-51,104,21,6.21,10.1,15.44,rose);
     screen('南湖梦幻岛',-51,13.11,107.42,17.5,2.83,0,0xa63f4a,cream);
     for(let i=0;i<15;i++){
       const point=j=>[-51+14*cos(j*PI/15),12.4+8.23*sin(j*PI/15),104];
       rod(point(i),point(i+1),.32,gold,bronze)
     }
   });
   diskHit(-39,72,12.8,.03,.64);
   drum(-39,72,.03,.64,12.8,12.8,cream,0,30);
   ring(-39,72,.653,.02,12,0x4facae,water,30);
   for(let j=0;j<12;j++){
     const a=twice*j/12;
     rod(pt(-39,72,8,.66,a),pt(-39,72,4,4.8,a),.159,0xc4eff5,jet)
   }
   const X=-64,Z=1,Y=27;
   segment('a14502',()=>{
     for(const k of [-1,1])for(const d of [-1,1]){
       rod([X+k*14,.02,Z+d*6],[X,Y,Z+d*1.5],.63,berry,0,7,true);
       // The short concrete plinth is where a pedestrian can actually
       // reach the wheel. Use its four existing faces, never a full
       // height collider through the diagonal stay or the open air.
       const offset=model.base.v.length,count=model.capture.length;
       block(X+k*14,Z+d*6,4.5,4.5,0,1.4,0xd0c4b3);
       if(model.capture.length===count)for(let j=0;j<4;j++)
         model.capture.push({offset:offset+12*j,w:4.5,h0:1.4,h1:1.4,tint:0xd0c4b3,m:0})
     }
     const spoke=(i,r=22,gap=0)=>[X+r*sin(i*twice/48),Y-r*cos(i*twice/48),Z+gap];
     for(let i=0;i<48;i++){
       for(const d of [-1.3,1.3]){
         rod(spoke(i,22,d),spoke(i+1,22,d),.18,berry);
         if(i%2===0)rod([X,Y,Z-d],spoke(i,22,d),.093,cream)
       }
       if(i%2)continue;
       const [x,y,z]=spoke(i);
       box(x,z,2.31,2.6,y-2.48,y-.27,0x78b6bd,mirrorGlass);
       box(x,z,2.55,2.75,y-2.54,y-1.59,[0xef7151,denim,green,gold][i/2%4],light)
     }
   });
   for(const [x,z] of [[32,48],[49,-54],[3,-129]]){
     segment(x===32?'a14503':x===49?'a14504':'a14505',()=>{
       drum(x,z,0,7.21,14,14,0x99b2aa,pane,16);
       drum(x,z,7.21,15.8,17,.21,z<0?rose:denim,shingle,16);
       diskHit(x,z,14,0,7.24);
       for(let j=0;j<16;j++)rod(pt(x,z,16,7.79,j*twice/16),[x,15.9,z],.193,cream)
     });
   }
   hedgeLine(-98,-120,-98,60,16);hedgeLine(14,103,80,103,6);hedgeLine(-68,-141,-46,-63,9);
   hedgeLine(66,-112,66,16,10);

   ribbonWalk([[-124,147],[-84,140],[-61,126],[-51,100],[-61,72],[-62,45],[-64,22],[-63,2]],7.11,0xffda99);
   ribbonWalk([[-65,8],[-39,-33],[4,-44],[55,-28],[63,9],[44,32],[21,48],[-15,55]],7.39,0xf3c989);
   ribbonWalk([[-42,-42],[-28,-74],[2,-105],[8,-133]],5.63,0xf2d49b);
   for(let j=0;j<19;j++){
     const a=j*twice/19,x=12+32*cos(a),z=-1+28*sin(a);
     pocket(x,z,3.4,7+j%4,j)
   }
   for(const [j,[x,z]] of [[-75,126],[-36,128],[-10,128],[19,128],[44,91],[-8,78],[18,79],[-11,24],[-44,25],[-43,-12],[-72,-42],[-5,-65],[64,-85],[33,-110],[-42,-93],[-49,-126]].entries()){
     pocket(x,z,6.4,6.19+j%4,j);
     if(j%2)rest(x-5,z+5,.1)
   }
   // Tianfu Park. The path circles the east end of the northern pond.
   place(37,'天府公园 · 滨水步道',-47,11051,248,91,0,13,505,1270);
   pinSite('天府公园','从主路北侧沿草坡步入公园，可走到湖边廊亭',
     17,25,[-148,116,86,10,-7,3,56],.03);
   // The path follows the varying shoreline of the inlet. The shaded
   // seating areas sit completely on the bank, with access from the south.
   const shore=[[-143,-12],[-120,-6],[-99,-1],[-78,9],[-53,17],[-33,19],[-11,17],[13,7],[46,-6],[69,-8],[93,-1],[115,9],[140,11]];
   ribbonWalk(shore,5.72,0xd7bc94,.083,0xf5e4c6,.39);
   ribbonWalk([[17,46],[13,33],[15,23],[13,7]],4.88,0xcfb898);
   ribbonWalk([[-139,29],[-106,33],[-61,34],[-30,36],[4,31],[35,30],[62,22],[98,13],[120,10]],3.39,0xbe8760);
   for(const [i,[x,z]] of [[-103,-12],[-75,3],[-52,12],[-30,12],[-19,8],[4,-1],[19,-5],[27,-14],[46,-26],[63,-26],[83,-17],[114,-5],[-100,19],[-66,25],[-33,27],[-12,26],[34,12],[58,8],[83,9]].entries()){
     pocket(x,z,3.25,6.8+i%4,i);
     if(i%2)tree(x+4,z+3,6.5,true)
   }
   for(const s of [-1,1])for(let i=0;i<2;i++){
     const x=s<0?-45-i*45:29+i*42,z=s<0?25-i*12:-13-i*3;
     ring(x,z,.12,0,6.21,0xb5996b,paver,14);
     drum(x,z,0,4.8,.21,.21,slate,0,6);diskHit(x,z,.23,0,4.8);
     drum(x,z,4.73,6.2,6.1,1.2,0x906947,bronze,10);
     for(const k of [-1,1])rest(x,z+k*3.2,0);
     for(let j=0;j<10;j++)rod([x,6.24,z],pt(x,z,6.03,4.87,j*twice/10),.12,cream)
   }
   for(let i=1;i<shore.length-1;i+=2)lampPost(shore[i][0]+4,shore[i][1]+4,4.4);
   for(let i=0;i<14;i++){
     const x=-119+i*16,z=42+1.4*sin(i*.67);
     tree(x,z,8.4+sin(i*1.89)*2.8)
   }
 }
