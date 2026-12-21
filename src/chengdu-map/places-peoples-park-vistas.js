 // Architecture, gardens, stone terraces and track share the two LODs.
 // Repairable parts retain a separate collision mask for each parcel.
 function basis(x,z,a){
   const c=cos(a),s=sin(a);
   return (u,v)=>[x+c*u-s*v,z+s*u+c*v]
 }
 function gateway(x,z,a,main=false){
   // Secondary entrances keep the same stone construction. Their main
   // pier faces must remain wide enough to split as real rubble panels.
   const p=basis(x,z,a),k=main?1:.95,gap=main?5.62:5.3;
   section(()=>{
     for(const side of [-1,1]){
       const u=gap*side,[X,Z]=p(u,0),[x0,z0]=p(u-side*1.03*k,.14);
       block(X,Z,2.55*k,2.49*k,0,5.36*k,0xdad8ce,0,a);
       block(X,Z,3.4*k,3.1*k,5.36*k,5.87*k,0xc0beb8,0,a);
       box(X,Z,2.8*k,2.59*k,5.87*k,6.86*k,cream,0,a);
       box(X,Z,2.95*k,2.71*k,6.86*k,7.09*k,0xb5b5ae,0,a);
       drum(x0,z0,0,7.57*k,.89*k,.86*k,0xb6b6af,0,12);diskHit(x0,z0,.86*k,0,7.57*k);
       box(X,Z,2.6*k,2.53*k,0,.87*k,0xa8a79d,0,a);
       if(side===-1){
         const [i,j]=p(u,-1.27*k);
         for(const [row,ch] of Array.from('人民公园').entries())sign(ch,i,(4.39-row*.88)*k,j,.72*k,.88*k,0xb33225,a+PI)
       }
       const [l,m]=p(u+side*3.71*k,0);
       block(l,m,5.2*k,1.83*k,0,3.84*k,0x665a4d,0,a);
       box(l,m,5.5*k,2.21*k,3.84*k,4.13*k,0xd7cdbb,0,a);
       fine(()=>{
         for(let j=-4;j<=4;j++)box(...p(u+j*.29*k,-1.3*k),.029,.05,5.87*k,6.85*k,stone,0,a);
         for(let j=1;j<7;j++)box(X,Z,2.58*k,2.52*k,j*.77*k,(j*.77+.026)*k,0xbebdb5,0,a);
         box(...p(u+side*3.91*k,-.95*k),4.33*k,.12,.85*k,3.03*k,0x344448,pane,a);
         box(...p(u+side*3.91*k,-1.34*k),4.82*k,1.35*k,3.01*k,3.19*k,0xa14f30,0,a);
         // Hinged leaves are folded into the park, leaving the centre open.
         const edge=u-side*1.67*k;
         for(let j=0;j<=12;j++){
           const [b,c]=p(edge,j*.25*k);
           box(b,c,.045,.05,.12,2.73*k+j*.038,iron,0,a)
         }
         for(const y of [.24,2.47])box(...p(edge,1.5*k),.088,3.08*k,y*k,y*k+.089,iron,0,a);
         hit(...p(edge,1.5*k),.11,3.08*k,0,2.73*k,a)
       })
     }
   })
 }
 function monument(){
   // Plain stone silhouette. No lettering, tablets or decal panels.
   const x=-95,z=-148;
   section(()=>{
     for(let j=0;j<5;j++)block(x,z,14.3-j*.76,14.3-j*.76,j*.192,(j+1)*.192,0xb4ad9d);
     block(x,z,8.4,8.4,.96,6.38,0xbcb3a3);
     block(x,z,8.96,8.96,6.38,6.96,0x807b6d);
     block(x,z,5.63,5.63,6.96,9.63,0xa79a88);
     for(let j=0;j<4;j++){
       const p=basis(x,z,j*half);
       function point(u,y,r){
         const [X,Z]=p(u,r);
         return [X,y,Z]
       }
       quad(point(-2.63,9.63,2.63),point(-1.56,25.88,1.56),
            point(1.56,25.88,1.56),point(2.63,9.63,2.63),0xcac3ad);
       const side=9.22,len=side*2;
       block(...p(0,side),len,.24,0,.27,0x8d8a80,0,j*half);
       box(...p(0,side),len,.081,1.06,1.16,iron,0,j*half);
       hit(...p(0,side),len,.12,.23,1.15,j*half);
       for(let k=0;k<8;k++)box(...p((k/4-1)*side,side),.26,.26,.22,1.24,0x9a9589);
       fine(()=>{
         for(let k=1;k<64;k++)if(k%8)box(...p((k/32-1)*side,side),.035,.035,.26,1.08,iron)
       })
     }
     hit(x,z,4.43,4.43,9.63,25.88);
     block(x,z,4.82,4.82,25.88,26.54,0x756e63);
     for(const [u,v,k] of [[0,0,1],[-1.89,-1.89,.44],[1.89,-1.89,.44],[1.89,1.89,.44],[-1.89,1.89,.44]]){
       drum(x+u,z+v,26.54,26.54+5.32*k,2.18*k,.06,0x77766a,0,4,1,true,PI/4)
     }
     hit(x,z,2.5,2.5,26.54,31.86)
   })
 }
 function roof(x,z,w,d,h,r,a=0){
   const p=basis(x,z,a);
   function v(u,b,y){
     const [X,Z]=p(u,b);
     return [X,h+y,Z]
   }
   for(const side of [-1,1]){
     // Mid-slope change, deep eaves and turned-up hip corners.
     const t=v(-(w-d*.67)/2,0,r),T=v((w-d*.67)/2,0,r);
     const j=v(-w*.45,side*d*.34,r*.29),J=v(w*.45,side*d*.34,r*.29);
     const k=v(-w*.5,side*d*.5,.44),K=v(w*.5,side*d*.5,.44);
     const i=v(-w*.35,side*d*.5,0),I=v(w*.35,side*d*.5,0);
     quad(t,T,J,j,roofTile,shingle);quad(j,J,I,i,roofTile,shingle);
     quad(j,i,k,null,roofTile,shingle);quad(J,K,I,null,roofTile,shingle);
     rod(k,i,.17,iron);rod(i,I,.17,iron);rod(I,K,.17,iron);
     const e=side*(w-d*.67)/2;
     const l=v(e,0,r),b=v(side*w*.45,-d*.34,r*.29),B=v(side*w*.45,d*.34,r*.29);
     const c=v(side*w*.5,-d*.5,.44),C=v(side*w*.5,d*.5,.44);
     quad(b,l,B,null,roofTile,shingle);quad(c,b,B,C,roofTile,shingle);
     rod(c,b,.15,0x60645e);rod(b,l,.16,0x60645e);rod(B,l,.16,0x60645e);rod(C,B,.15,0x60645e)
   }
   box(x,z,w-d*.57,.52,h+r-.08,h+r+.26,0x687072,shingle,a)
 }
 function exhibition(x,z,w,d,a){
   const p=basis(x,z,a);
   section(()=>{
     block(x,z,w,d,0,6.36,0xe9dcc7,0,a);roof(x,z,w+3,d+3,6.21,2.38,a);
     block(...p(0,d*.5),6,2.82,0,4.83,0x704537,0,a);
     roof(...p(0,d*.5),9.72,5.28,4.72,1.36,a);
     fine(()=>{
       for(const side of [-1,1])for(let j=-4;j<=4;j++){
         if(abs(j)<=1&&side===1)continue;
         const u=w*j/9.6,v=(d*.5+.04)*side;
         box(...p(u,v),w*.072,.16,1.15,4.91,tea,0,a);
         box(...p(u,v+side*.073),w*.062,.09,1.31,4.64,0x46616d,pane,a);
         box(...p(u,v+side*.136),.068,.08,1.31,4.64,tea,0,a);
         box(...p(u,v+side*.136),w*.062,.08,3.46,3.61,tea,0,a)
       }
     })
   })
 }
 function teaHouse(){
   const x=36,z=6;
   walk(36,9,32,31,0xbdb4a3);
   walk(55,18,20,15,0xb7ad9b);
   section(()=>{
     // Open four-bay tea court. Centre aisle continues to the boathouse.
     for(const s of [-1,1]){
       block(x+11.5*s,z,5.29,13.43,0,4.36,0x733c2c);
       roof(x+11.5*s,z,18.1,8.45,4.25,1.94,half);
       for(const j of [-1,1])block(x+s*3.88,z+j*2.39,.47,.48,0,5.43,tea);
       block(x+6.56*s,z,4.63,.36,0,3.57,0x774432);
       fine(()=>{
         for(let j=-4;j<=4;j++){
           box(x+s*8.81,z+j*1.43,.17,1.06,1.07,3.48,0x323c3a);
           box(x+s*8.72,z+j*1.43,.08,.071,1.07,3.48,0xb48252);
           box(x+s*8.72,z+j*1.43,.08,1.1,2.89,3.02,0xb48252)
         }
         for(const k of [-1,1]){
           const X=x+s*3.19,Z=z+k*2.88;
           rod([X,4.58,Z],[X,3.66,Z],.037,tea);
           drum(X,Z,3.08,3.58,.38,.47,0xd34322,0,10);
           drum(X,Z,3.58,3.91,.47,.32,0xe94c2a,0,10);
           drum(X,Z,2.98,3.09,.27,.32,gold,bronze,8);
           rod([X,3.05,Z],[X,2.7,Z],.076,gold)
         }
       })
     }
     box(x,z,10.5,5.4,4.43,4.86,tea);
     roof(x,z,13.7,8.5,4.78,2.29);
     for(const s of [-1,1]){
       box(x,z+s*2.8,5.21,.31,3.54,5.37,0x875c36);
       box(x,z+s*2.98,4.89,.13,3.67,5.22,0x232824);
       sign('鸣 鹤',x,4.17,z+s*3.067,3.34,1.19,cream,s>0?0:PI);
       fine(()=>{
         for(let j=-5;j<=5;j++)box(x+j*.93,z+s*2.73,.17,.91,4.9,5.13,0xb37946)
       })
     }
     hit(x,z,10.5,6.21,3.54,6.48)
   });
   for(const [i,[u,v]] of [[44,19],[51,19],[58,19]].entries()){
     // Cantilever the canopy from behind the tables. The furniture can
     // disappear at closing time, leaving its own support and solid base.
     const color=i!==1?0xb73526:0xe0ba80,post=v-2.65,first=target.i.length;
     box(u,post,.48,.52,0,.126,iron);
     box(u,post,.126,.13,.125,3.31,iron);
     rod([u,3.26,post],[u,3.57,v],.093,iron);
     rod([u,2.45,post],[u,3.34,post+1.01],.069,iron);
     drum(u,v,2.62,3.51,2.02,.09,color,0,10);
     drum(u,v,2.47,2.64,2.04,2.02,color,0,10,1,false);
     for(let j=0;j<10;j++)rod([u,3.41,v],pt(u,v,1.99,2.55,j*twice/10),.031,0xecd49f);
     if(typeof CityProps==='undefined')diskHit(u,post,.114,0,3.31);
     else{
       const [X,Z]=world(u,post),head=CityProps.body(X,2.98,Z+2.65,4.02,1.04,4.02,color);
       CityProps.tag(target,first,'sign',X,0,Z,.23,3.31,iron,head)
     }
   }
 }
 function crossing(x,z,X,Z){
   // At-grade walking surface and side walls meet the same CDData bridge.
   const w=hypot(X-x,Z-z),a=atan2(Z-z,X-x),p=basis((X+x)/2,(Z+z)/2,a);
   box(...p(0,0),w+2.4,3.88,-.49,.08,0xb6ae9e,paver,a);
   for(const side of [-1,1]){
     const v=side*1.82;
     box(...p(0,v),w,.18,-.56,.26,0x9a9b8e,0,a);
     box(...p(0,v),w,.142,.96,1.09,0x8a5840,0,a);
     hit(...p(0,v),w,.19,-.61,1.09,a);
     fine(()=>{
       for(let j=-4;j<=4;j++){
         const [u,b]=p(w*j/8,v);
         box(u,b,.16,.18,.18,1.19,0xe1d9c8,0,a);
         box(u,b,.24,.25,1.19,1.29,0xc9c1af,0,a)
       }
       box(...p(0,v),w,.094,.56,.65,0xd2cbbd,0,a)
     })
   }
 }
 function waterfront(){
   crossing(98.6,44,101.6,52.6);
   crossing(107.7,101.7,111.3,112.5);
   // Retain the open island shelter and both old crossings.
   for(const a of [-1,1])for(const b of [-1,1])block(104+2.35*a,87+2.35*b,.33,.33,0,3.8,tea);
   roof(104,87,7.81,7.81,3.76,2.18);hit(104,87,6.3,6.3,3.62,5.59);
   fine(()=>{
     for(const p of [[66,-56],[41,-49],[32,-36],[16,-13],[-10,-47],[-37,-101],[-113,-117],
       [-88,-89],[-165,-95],[-172,62],[-121,73],[-37,58],[6,52],[70,40],[82,39],[153,92]])lampPost(...p,4.28)
     for(const p of [[44,35,8.2],[58,40,7],[75,49,6.7],[121,60,7.1],[126,79,7.8],
       [92,87,8.4],[5,95,8.7],[8.5,53,6.8],[-89,42,6.9],[67,-72,9.5],[70,-65,8.3]])willow(...p);
     for(const [u,v] of [[41,46],[66,56],[74,77],[112,46.9],[104,107.5],[24,80]]){
       for(let i=0;i<12;i++){
         const x=u+sin(i*2.399)*.15*i,z=v+cos(i*2.399)*.15*i;
         ring(x,z,-1.18+i*.003,0,.23+.11*sin(i),i%2?0x5e8248:0x89a354,0,7,.88,.3,twice);
         if(i%5===1)drum(x,z,-1.136,-1.01,.065,.136,0xe7a598,0,6)
       }
     }
   })
 }
 function dock(){
   // The three lifting points face east. Keep the boat-side planks
   // continuous with the path and free of posts or collision proxies.
   for(const [u,v,w,d] of [[10.3,34,8.31,8.74],[13.25,44.86,6.05,13.07]]){
     block(u,v,w,d,-.51,.14,0x91613c);
     fine(()=>{
       for(let j=1;j<d/.355;j++)box(u,v-d*.5+j*.355,w,.018,.14,.15,0x503f31);
       for(const x of [u-w*.5+.08,u+w*.5-.08])box(x,v,.128,d,.14,.161,0xd1ae79)
     })
   }
   for(const x of [6.34,14.22])for(const z of [30.3,37.91]){
     block(x,z,.17,.19,-1.97,.68,0x644431);
     box(x,z,.19,.21,.66,.76,0xeadeac)
   }
   for(const z of [39.45,46.78]){
     block(3.6,z,4.64,4.42,0,3.27,0xc9a977);
     roof(3.6,z,6.1,6.28,3.2,1.54);
     box(5.93,z,.11,3.37,.89,2.38,0x2c4850,pane);
     box(6.21,z,.68,3.63,.84,.99,0x69412b);
     for(const j of [-1,0,1])box(6.03,z+j*.93,.14,.099,1,2.38,tea)
   }
   for(const u of [6.22,10.1])block(u,37.69,.21,.24,.02,3.31,tea);
   roof(8.17,37.94,5.55,3.29,3.15,1.17);
   box(8.18,37.35,3.66,.19,2.24,3.13,0x163f3e);
   sign('少城码头',8.17,2.69,37.24,3.15,.82,0xf2e3ba,PI);
   for(const z of [39.3,43.1,47.2,50.8])block(10.39,z,.12,.15,-.58,.9,tea);
   box(10.39,45,.105,11.4,.83,.94,tea);hit(10.39,45,.108,11.4,.1,.94)
 }
 function crag(x,z,r,h,tone=0x999282){
   // Flared feet and alternating bedding planes keep the silhouette
   // broken from the opposite shore, using no external texture.
   const sides=7,spin=sin(x*z),slip=sin(z)*.21;
   let prev;
   for(const [i,[k,y]] of [[1,0],[.76,.48],[.84,.54],[.49,.95],[.36,1]].entries()){
     const row=[];
     for(let j=0;j<sides;j++){
       const a=spin+j*twice/sides,R=r*k*(.98+.13*sin(j*9+x));
       let edge=z+R*sin(a)*.77;
       // Cut the flared lips back from the staircase shoulders. At the
       // final landing the follow camera is above the walking cylinder.
       if(x>169&&x<196)edge=z>65?max(edge,65.6+1.55*y):min(edge,62.78-y);
       row.push([x+r*slip*y+R*cos(a),h*(y+y*(1-y)*.33*cos(j*.89-z)),edge])
     }
     for(let j=0;j<sides;j++){
       const b=(j+1)%sides;
       if(prev)quad(prev[j],row[j],row[b],prev[b],i===2?0x645f56:i===4?0x839157:j%3?tone:0x837e73);
       if(i===4)quad(row[j],[x+r*slip,h,z],row[b],null,0x6c8052,grass)
     }
     prev=row
   }
   hit(x,z,r*1.72,r*1.27,0,h*.54,0,true);
   hit(x+slip*r*.83,z,r*1.08,r*.78,h*.53,h,0,true)
 }
 function armature(x,z,w,h){
   // Masonry core inside the rock-facing. The repair system uses its
   // vertical faces; the actual outer hulls are attached to the same lot.
   for(const side of [-1,1])block(x+w*.56*side,z,w,w*.85,0,h,0x817c6e)
 }
 function eastHill(){
   armature(186,69,3.5,4.96);
   for(const p of [[176,71,4.45,6.16],[180,69,4.88,9.31],[184,68,5.15,12.35],
     [189,69,5.57,9.96],[193,70,4.48,7.4],[196,73,3.6,4.46],[193,62,3.56,5.7],
     [189,60,4.1,7.85],[184,60,3.1,6.18],[177,58,2.9,4.36],[172,61,3,3.83]])crag(...p);
   for(const s of [-1,1])crag(186+4.3*s,75.35,2.74,3.5,0x777b72);
   ring(186,77,.118,0,7.29,0x489599,water,28,.57);
   // Spring trickles down three shelves into a shallow ornamental pool.
   for(let k=0;k<9;k++){
     const u=184.73+k*.33,h=9.05-.58*cos(k*1.06),r=.144+.027*cos(2*k);
     let prev=[u,h,70.32];
     for(const [x,y,z] of [[u,h*.65,72.37],[u-.12,h*.34,73.33],[u+.11,.19,76.21+cos(k)*.47]]){
       const c=k%3?0x9dd4cf:0xe5efde;
       quad([prev[0]-r,prev[1],prev[2]],[x-r,y,z],[x+r,y,z],[prev[0]+r,prev[1],prev[2]],c,water);
       prev=[x,y,z]
     }
     ring(prev[0],prev[2],.141+k*.001,.21,.54,0xbfe5dc,water,9,.62)
   }
   // Flight of steps from the path reaches an open terrace behind the falls.
   for(let i=0;i<20;i++)block(170.3+i*.643,64.19,.653,2.22,.004,.208*(i+1),i%2?0xa69c87:limestone,paver);
   block(185.08,64.19,5,2.48,.006,4.16,0xa59e8d,paver);
   for(let s of [-1,1]){
     const z=64.19+s*1.04;
     for(let j=0;j<=6;j++)box(170.3+j*1.927,z,.11,.11,.16+.624*j,1.02+j*.624,iron);
     rod([170.3,1.04,z],[182.81,5.1,z],.082,tea);
     rod([182.81,5.1,z],[187.41,5.1,z],.082,tea)
   }
 }
 function garden(){
   // Open moon gate to the north of the garden map pin.
   walk(-133,49,25,21,0xbbb5a2);
   for(const [x,w] of [[-144.55,4.5],[-129.51,19.44]]){
     block(x,59,w,.54,0,3.24,0xe2d9be);
     box(x,59,w+.09,.78,3.18,3.43,roofTile,shingle)
   }
   const p=-140.92;
   for(let i=0;i<23;i++){
     const a=(i-1.5)*PI/20,b=a+PI/20;
     function arc(t,z){return [p+1.37*cos(t),1.54+1.37*sin(t),z]}
     rod(arc(a,59.31),arc(b,59.31),.118,roofTile);
     if(i>1&&i<22)for(const z of [58.73,59.27]){
       const u=arc(a,z),v=arc(b,z);
       quad(u,[u[0],3.27,z],[v[0],3.27,z],v,0xe2d9be)
     }
   }
   box(p,59,3.54,.8,3.18,3.43,roofTile,shingle);
   box(p+1.53,59,.432,.54,0,3.24,0xe2d9be);
   for(const s of [-1,1])box(p+s*1.37,59,.16,.76,.02,1.54,roofTile);
   hit(p,59,2.68,.52,2.81,3.26);
   block(-132,39.7,21,.5,0,3.22,0xe7dfcc);
   block(-119.93,49.35,.49,19.34,0,3.21,0xe7dfcc);
   box(-119.93,49.35,.74,19.62,3.21,3.42,roofTile,shingle);
   for(let j=-2;j<=2;j++)block(-132+j*4.92,43,.21,.21,0,3.3,tea);
   roof(-132,41.18,23.23,5.66,3.12,1.62);
   ring(-132,50,.126,0,6.2,0x648c77,water,26,.68);
   for(let i=0;i<10;i++){
     const a=i*2.46;
     crag(-132+cos(a)*5.77,50+sin(a)*3.91,.77+.32*cos(a),.69+.23*sin(a))
   }
   crag(-131.7,49.67,2.89,4.24);crag(-134.1,50.54,1.76,2.78);crag(-129.4,49.2,1.56,2.06);
   for(const x of [-137,-134,-131,-128,-125]){
     block(x,56.61,.7,.69,0,.84,0xada591);
     box(x,56.61,1.28,.76,.84,1.22,0x835536);
     rod([x,1.22,56.61],[x-.19,1.67,56.61],.091,tea);
     for(let j=0;j<3;j++)drum(x+.29*cos(x+j*PI),56.61,1.53+j*.27,1.9+j*.24,.61-j*.09,.4-j*.068,j===1?0x476142:0x627441,0,6,.62)
   }
 }
 function gardenWorks(){
   section(dock);section(eastHill);section(garden)
 }
 function bankHill(){
   armature(70.7,33.3,3.44,3.16);
   for(const p of [[64,31,3.04,3.91],[67,32,3.29,5.64],[70,33,4,7.74],
     [73,34,3.91,6.98],[76,36,3.27,5.08],[79,38,2.84,3.58]])crag(...p)
 }
 function willow(x,z,h){
   const first=target.i.length,c=0x70914a,r=h*.38;
   drum(x,z,.01,h*.71,.23,.116,0x665036,0,6,1,false);
   drum(x,z,h*.52,h*.79,r*.67,r,0x527447,0,8,1,false);
   drum(x,z,h*.79,h,r,.21,c,0,8);
   for(let i=0;i<14;i++){
     const a=i*twice/14;
     const p=pt(x,z,r*.96,h*.79,a),q=pt(x,z,r*1.24,h*.64,a);
     const k=pt(x,z,r*1.15,h*(.34+.14*cos(7.5*i)),a);
     const m=pt(x,z,r*1.24,h*.64,a+.151);
     quad(p,q,m,null,c);quad(q,k,m,null,i%3?0x739b4f:0x9cb762)
   }
   if(typeof CityProps==='undefined')return diskHit(x,z,.204,0,h*.71);
   const [X,Z]=world(x,z);
   CityProps.tag(target,first,'tree',X,0,Z,.41,h*.71,c,CityProps.crown(X,h*.69,Z,r,h*.62,c))
 }
