 // Shufeng is presented mid-construction. The red climbing form and the two
 // luffing jibs are independent of the finished design height in the name.
 function crane(x,z,y,ang,rise){
   const c=Math.cos(ang),s=Math.sin(ang),iron=0xc5422a;
   const p=(u,v,h)=>[x+c*u-s*v,y+h,z+s*u+c*v];
   box(x,z,4.6,4.3,y,y+7,0xdca642,0,ang);
   box(x-5*c,z-5*s,12.4,4.9,y+7,y+9.7,iron,0,ang);
   box(x-9*c,z-9*s,5.7,5,y+9.68,y+13,0x59616b,0,ang);
   const a=p(-1,-1,9),b=p(33,-.4,9+rise),d=p(-3,0,20);
   rod(a,b,1.01,iron,0,5);rod(p(0,1,9),p(33,.4,9+rise),.83,iron);
   rod(p(-10,0,10),d,.37,slate);rod(p(0,0,10),d,.42,iron);rod(d,b,.235,slate);
   drum(b[0],b[2],b[1]-.21,b[1]+.64,.82,.58,0xff3027,beacon,6);
   fine(()=>{
     for(let j=0;j<12;j++){
       const t=j/12,q=(j+1)/12;
       rod(p(33*t,-1,9+rise*t),p(33*q,1,9+rise*q),.163,cream);
       rod(p(33*t,1,9+rise*t),p(33*q,-1,9+rise*q),.163,cream)
     }
     rod(b,p(33,-.4,-12),.074,slate);
     box(b[0],b[2],.9,.87,y-13,y-12,gold,0,ang)
   })
 }
 function shufeng(){
   begin('绿地蜀峰 468',104.1546797,30.6066514,235,304,0,504,970,6000);
   mark(3,'绿地蜀峰 468 · 建设中','蜀峰 468','锦江区东部，设计高度 468 米。银蓝幕墙上是外露钢架、爬模和两座塔吊。',194,101,-135,[544,-223,269,0,240,28,54],.842);
   const facet=(j,h,k=1)=>{
     const shift=Math.cos(h*Math.PI/119-.21);
     const r=(31.4+((j&1)?-2.35:2.35)*shift)*(1-.000416*h)*k;
     return pt(0,0,r,h,j*twice/16-.21)
   };
   Avenue.segment('a15101',()=>{
     // The eight convex and eight recessed corners alternate along the height.
     for(let j=0;j<16;j++){
       for(const [y,Y] of [[0,13],[13,120],[120,211]]){
         const a=facet(j,y),b=facet(j+1,y),d=facet(j,Y),e=facet(j+1,Y);
         const lightFace=(j+Math.round(y/107))%2;
         quad(a,d,e,null,lightFace?0x91b8c6:0x50748b,mirrorGlass);
         quad(a,e,b,null,lightFace?0x628394:0xabcbd3,mirrorGlass);
         rod(a,d,.415,0xc9d6d9);
         rod(a,e,.33,0x95b9c7)
       }
       const col=0xb7b3ab;
       for(const [y,Y] of [[211,239],[239,338],[338,401]]){
         rod(facet(j,y),facet(j,Y),1.02,col,0,6);
         rod(facet(j,y),facet(j+1,Y),.52,0x8b9192)
       }
       const outside=facet(j,0,1.015);
       fine(()=>rod(outside,facet(j,13,1.02),.9,0xcdc5b4,0,6));
       if(!(j%2))drum(outside[0],outside[2],13.2,13.57,.57,.57,lamp,light,8)
     }
     diskHit(0,0,30.3,-.12,211.1);
     // Plates leave visible daylight between floors above the installed glass.
     for(let i=0;i<=42;i++){
       const y=211+i*4.52;
       const belt=i===0||i===27||i===42;
       for(let j=0;j<16;j++){
         const k=belt?1.104:1.042,h=belt?1.76:.66;
         const a=facet(j,y,k),b=facet(j+1,y,k),u=facet(j,y+h,k),v=facet(j+1,y+h,k);
         quad(a,u,v,b,belt?0x866354:0xa1a09e);
         quad(u,[0,y+h,0],v,null,0x6d767b);
         if(belt)rod(u,v,.216,gold,light)
       }
       diskHit(0,0,31.1-.013*y,y,y+(belt?1.76:.66))
     }
     block(0,0,26.4,26.4,211,444,0xc2bcb0,0,-.21);
     block(0,0,33,33,426,450,0xa63831,0,-.21);
     for(const y of [427,432,438,444,449])box(0,0,33.5,33.5,y,y+.48,0xca5340,0,-.21);
     for(const s of [-1,1]){
       crane(s*8,s*8,450,s>0?1.09:4.29,s>0?35:26);
       for(let j=-1;j<=1;j++){
         const a=-.21,x=j*9*Math.cos(a)-s*13.23*Math.sin(a),z=j*9*Math.sin(a)+s*13.23*Math.cos(a);
         box(x,z,2.8,.5,404,425,0x4a5965,0,a)
       }
     }
   });
   // The shorter towers share an open forecourt beside the main shaft.
   for(const [x,z,w,d,h] of [[-61,93,35,41,171],[6,82,38,34,111]]){
     const a=.55;
     Avenue.segment(x<0?'a15102':'a15103',()=>{
       block(x,z,w+12,d+12,0,14,0x717d86,mirrorGlass,a);
       block(x,z,w,d,14,h,0x69889a,pane,a);
       box(x,z,w+1,d+1,h-5,h+1,0x9fa9ab,0,a);
       for(let j=22;j<h-5;j+=22)box(x,z,w+.58,d+.58,j,j+.62,0xc5d1d1,0,a);
       block(x,z,w*.58,d*.61,h+1,h+4,0x62727c,0,a)
     });
   }
   fine(()=>{
     // Site hoarding leaves a pedestrian opening on the east side.
     for(const s of [-1,1])block(s*21,42,34,.38,0,2.93,0x294e67);
     sign('绿地蜀峰 468',-21,1.69,42.23,14,1.64,cream);
     box(0,42,8.8,.45,5.1,5.86,0x294e67);
     for(const s of [-1,1])block(s*4.1,42,.48,.47,0,5.15,0x173c59);
     for(let j=-3;j<=3;j++)lampPost(j*10,47,5.5);
     for(let j=1;j<=49;j++){
       const y=13+j*3.96;
       for(let k=0;k<16;k++){
         const a=facet(k,y,1.008),b=facet(k+1,y,1.008);
         quad(a,b,[b[0],y+.21,b[2]],[a[0],y+.21,a[2]],0xa6b8bd)
       }
     }
   })
 }
 function pandaTower(){
   begin('天府熊猫塔',104.0920206,30.664692,203,278,0,339,810,5400);
   mark(4,'天府熊猫塔 · 四川广播电视塔','天府熊猫塔','猛追湾，339 米高。沿江眺望红色观光舱与灯光塔尖。',152,97,79,[261,246,166,0,163,0,56],.89);
   // The base follows the four diagonal wings. The tapering ribs flare
   // out into the inclined supports of the observation decks.
   Avenue.segment('a15104',()=>{
     drum(0,0,-.08,10.2,29.6,27.9,0xa49a8d,pane,24);
     diskHit(0,0,29,-.08,10.2);
     for(let i=0;i<4;i++){
       const a=i*twice/4-.29;
       const p=(r,y)=>pt(0,0,r,y,a);
       const u=p(27,0);
       block(u[0],u[2],23,16.6,0,10.2,0x737b85,pane,a);
       rod(p(10.2,10),p(7.28,193.2),2.15,0xe4decc,0,6);
       rod(p(7.28,193.2),p(18.5,223.4),1.55,0xd7d1c8,0,6);
       rod(p(12,10),p(9.13,193),.325,0xd4e8f1,ribbon);
       fine(()=>{
         const q=p(17,10.2);
         box(q[0],q[2],14,7.85,10.2,25.7,0xd2cbbd,0,a);
         rod(p(17,25.7),p(9.8,49.9),3.07,0xabb7b8,0,6)
       })
     }
     drum(0,0,10.2,193.2,8.9,6.2,0xb9c2c1,0,16);
     diskHit(0,0,10,10,193.2);
     const heights=[[193.2,7],[200,9.6],[204.4,11.2],[209,13.4],[214.4,15.91],[218.9,17.5],[223.4,19.6],[229,20.7],[233,20.2],[237.5,18],[242.4,15.3]];
     for(let i=1;i<heights.length;i++){
       const [y,r]=heights[i-1],[Y,R]=heights[i];
       drum(0,0,y,Y,r,R,i>4&&i<9?0xb6432b:0x50677a,i>=5&&i<=8?bronze:pane,32,1,false);
       drum(0,0,Y-.37,Y+.29,R+.6,R+.68,i%2?0xffbd6c:0xadd7e1,i%2?light:ribbon,32);
       diskHit(0,0,R+.62,y,Y+.28)
     }
     for(const [lo,hi,r] of [[242.4,267,2.8],[267,296.2,1.35],[296.2,309.2,.98],[309.2,321.7,.67],[321.7,339,.39]]){
       drum(0,0,lo,hi,r,r*.83,lo>295?0xbf4d39:0x8d9da4,0,10);
       diskHit(0,0,r,lo,hi);
       drum(0,0,hi-1,hi,hi===339?.82:r+1.1,hi===339?.34:r+1.1,0xf33927,beacon,8)
     }
     drum(0,0,242.4,245,14.6,11.8,0x435468,0,32);
     fine(()=>{
       for(let i=0;i<32;i++){
         const a=i*twice/32,p=pt(0,0,16.6,215,a),q=pt(0,0,21.1,229,a);
         rod(p,q,.198,gold,light);
         rod(q,pt(0,0,18.55,237.5,a),.152,0xd7b689,light);
         rod(pt(0,0,14.37,242.5,a),pt(0,0,14.37,247.7,a),.12,slate)
       }
       drum(0,0,245.9,246.25,14.51,14.51,cream,whiteLight,32,1,false)
     });
   });
   // Low shopping podium on the riverside, rising into a wave at the corner.
   Avenue.segment('a15105',()=>{
     block(-52,62,43,103,0,17,0x627783,pane,.26);
     for(let j=0;j<16;j++){
       const t=j/15,x=-31-27*t,z=13+98*t,y=24+8*Math.sin(6.2*t-.8);
       block(x,z,12.08,7.04,0,y,0x384e65,pane,.26);
       box(x,z,12.31,7.33,y,y+.52,0xe3e5d9,0,.26)
     }
     sign('成都 339',-58,11.25,117.9,23,4.2,cream,.26)
   });
 }
