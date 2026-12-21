 // The redeveloped north station is shown as a proposal. No train
 // timetable or commuter service implied by the decorative rail fan.
 function* chengduStation(){
   zone(95,'成都站 · 火车北站（改造方案）',-204,-17233,693,311,.014,48,672,3500);
   entry('火车北站','成都站改造方案展示。穿过南门，走两侧楼梯上高架候车厅，可步行到东西屋顶花园。',
     0,139,[82,316,281,0,17,0,58],.175,['成都站','火车北站','成都火车北站','Chengdu Railway Station']);
   pad(0,0,178,302,0xc1beb4);
   pad(0,0,669,124,0x696960);
   for(const side of [-1,1]){
     for(let k=-1;k<=1;k+=2){
       lineTrees(k*61,side*126,k*61,side*150,4,8.91);
       lineTrees(k*80,side*107,k*80,side*146,6,7.43);
       pad(k*68,side*136,23,25,0x739561,grass,.088)
     }
     for(let j=-3;j<=3;j++)pad(j*14,side*133,.5,29,0xa39c8c,marble,.082);
     yield
   }
   // Platforms end short of the shops beside the rail corridor.
   for(let i=-4;i<=4;i++){
     const z=i*14.3;
     for(let q of [-1,1]){
       const v=z+q*2.45;
       patch(0,v,672,3.07,.074,0x696766,paver);
       for(let k of [-1,1])box(0,v+k*.733,672,.134,.079,.191,0xa69d93,bronze)
     }
     if(!(i%3))yield
   }
   for(let j=-5;j<5;j++){
     const z=(j+.5)*14.3;
     block(0,z,448,5.66,.02,.71,0xaaada8,paver);
     for(const q of [-1,1])patch(0,z+q*2.45,448,.23,.731,0xdebd67)
   }
   section(()=>{
     // Main floor spans the platforms. Wide stair openings at either end.
     block(0,0,149,174.4,9.92,10.8,0xccccbe,paver);
     for(const q of [-1,1]){
       const a=q>0?0:PI;
       block(0,74.6*q,151,.49,0,10.19,0x345269,mirrorGlass);
       for(const k of [-1,1])block(47.36*k,q*66.76,2.2,2.2,.71,10,silver);
       frontDoor(0,115*q,105,9.68,a,13.6,0x65828e);
       for(const k of [-1,1]){
         const u=15*k;
         stair(u,q*98.94,9.8,54,0,.2,.435,a);
         for(const s of [-1,1]){
           const x=u+4.77*s;
           rod([x,1.24,q*110.62],[x,11.84,q*87.23],.087,0x484844);
           for(let n=0;n<9;n++){
             const z=q*(109.34-n*2.604),y=.52+1.197*n;
             block(x,z,.18,2.59,max(0,y-.8),y+1.21,0x628590,mirrorGlass)
           }
         }
         for(let x of [29.6,43.1])block(k*x,q*105,1.33,1.69,0,10.11,silver,marble);
         block(k*52.3,q*101.28,.45,27.26,0,10.14,0x607989,mirrorGlass);
         block(k*62.3,q*79.61,2.55,4.11,.01,10.61,0xccccbe);
         block(k*47,q*97.2,7.21,11.13,.01,4.7,0xb3a697,marble)
       }
       block(0,q*112.9,112.5,11.46,9.59,10.18,0xb5bfc7);
       block(0,q*98.65,14.96,22.14,9.87,10.8,pale,paver);
       for(const k of [-1,1])block(k*39.42,q*98.65,39,22.14,9.87,10.8,pale,paver);
       block(0,q*111.39,106,5.64,10.18,10.8,0xd6d4c5,paver);
       block(0,q*113.9,106,.36,10.8,11.99,0x7a8a8d,mirrorGlass);
       frontDoor(0,q*108.5,106,35,a,22.6,0x537082,10.8);
       screen('成都站',0,25.31,q*109.32,22.18,5.53,a,0xe4e5e4,0xc33026);
       for(const k of [-1,1])for(let i=0;i<3;i++){
         const x=k*(14+16*i);
         block(x,109*q,.9,.95,10.8,17.61,silver);
         for(const s of [-1,1])rod([x,17.54,q*109],[x+s*7.2,36.51,q*112.92],.55,silver)
       }
     }
     for(const k of [-1,1]){
       const x=65.25*k;
       for(const z of [-75,0,75]){
         const d=z?64:58;
         block(x,z,.41,d,10.8,35,0x4a758c,mirrorGlass)
       }
       for(let j=-4;j<=4;j++){
         const z=j*20;
         block(47.32*k,z,1.6,1.6,10.8,29.6,silver,marble);
         for(const s of [-1,1])
           rod([47.32*k,28.7,z],[k*(50+s*7.32),42,z+s*8.9],.46,0xd0dbdb);
         for(const q of [-1,1]){
           const v=z+q*6.46;
           block(k*32,v,13.9,1.53,10.8,11.27,0x24435d);
           block(k*32,v,13.9,.169,11.23,11.83,0x366277);
           fine(()=>{
             for(let h=-8;h<=8;h++){
               const x=k*32+.805*h;
               box(x,v,.054,1.59,11.22,11.49,0xb1b9ba);
               box(x,v,.037,.177,11.47,11.84,0x1b354b)
             }
           })
         }
       }
       for(const q of [-1,1]){
         block(59.2*k,107.7*q,12.6,.45,10.8,35,0x527183,mirrorGlass);
         const x=k*65.2;
         block(x,36*q,.22,13.98,16.71,35,0x557889,mirrorGlass)
       }
     }
     for(const q of [-1,1]){
       // Signage faces arriving passengers. Leave the hall axis and
       // both side passages free of the benches and glazed barriers.
       const a=q>0?0:PI;
       screen('候车厅',0,7.17,115.48*q,9.8,1.96,a,0x153551);
       screen('屋顶花园',0,17.41,46*q,15.94,2.57,a,0x193f43);
       for(const k of [-1,1]){
         const u=k*8.26;
         rod([u,18.98,46*q],[u,36.84,46*q],.091,basalt);
         patch(k*11.5,q*43,1.05,82.7,10.819,0xb3a18a);
         patch(k*38.6,q*36,51.3,.48,10.829,0xdebc72);
         for(const x of [12,24,36]){
           block(k*x,79.21*q,8.35,2.79,0,3.43,0x4e6676,mirrorGlass);
           box(k*x,80.87*q,8.44,.87,2.68,3.07,0xd7b685,light)
         }
         for(let i=0;i<3;i++){
           const z=q*[13.7,52,72.5][i];
           block(k*52.39,z,4.18,14.9,10.8,14.28,0x51616a,lattice);
           box(k*52.39,z,4.9,15.36,14.24,14.98,silver);
           box(k*52.39,z,5.02,15.43,14.07,14.23,0xffeab9,light);
           for(const s of [-1,1])block(k*49.6,z+s*2.45,1.43,.46,10.8,11.93,0xabb2b3,bronze)
         }
       }
     }
     for(const q of [-1,1]){
       for(const s of [-1,1]){
         const x=q*32,z=127*s;
         for(const k of [-1,1]){
           block(x+k*5.41,z,.5,.52,0,3.43,silver);
           block(x+k*6.81,z,1.53,2.37,0,.74,0x516451);
           box(x+k*6.81,z,1.19,2.03,.74,1.08,0x718d54)
         }
         block(x,z,11.57,3.8,3.36,3.64,silver);
         block(x,z+s,8.9,.92,0,.51,0x8e7562);
         block(x,z+s*1.31,8.9,.14,.46,.97,0x8e7562)
       }
     }
     stationRoof()
   });
   yield;
   for(const k of [-1,1]){section(()=>stationGarden(k));yield}
 }

 // The diamond cladding, 3 x 5 lanterns and the collision query share
 // the same ridge vertices. Each sheet has an independently lit facet.
 function stationRoof(){
   const capture=roofShape(0,0,152,244,34,0);
   function tile(A,B,C,D,color,m=0){
     quad(A,B,C,D===C?null:D,color,m);capture(A,B,C,D)
   }
   const edge=[-76,-62,-37.2,-12.4,12.4,37.2,62,76],
         line=[-122,-102,-82,-62,-42,-22,-2,18,38,58,78,98,122];
   function point(i,j){
     const x=edge[i],z=line[j];
     const corner=i===0||i===7||j===0||j===12;
     return [x,corner?34:39.4+3.29*(1-abs(x)/76),z]
   }
   for(let i=0;i<7;i++)for(let j=0;j<12;j++){
     const A=point(i,j),B=point(i,j+1),C=point(i+1,j+1),D=point(i+1,j);
     const c=[A,B,C,D],x=(A[0]+C[0])/2,z=(A[2]+B[2])/2;
     const rim=!i||i===6||!j||j===11;
     const lightWell=i>=2&&i<=4&&j%2===0&&j>=2&&j<=10;
     const apex=[x,rim?37.11:lightWell?48:44.29+2.21*(1-abs(x)/65),z];
     for(let k=0;k<4;k++){
       const a=c[k],b=c[(k+1)%4];
       const f=lightWell&&k===1,t=rim?0xb2bfcd:[0xf0f1eb,0xd1dce1,0xbec8cf,0xe1e8eb][k];
       tile(a,b,apex,apex,f?0x69879a:t,f?mirrorGlass:0);
       if(rim||f)rod(apex,a,rim?.24:.31,silver)
     }
   }
   for(const q of [-1,1]){
     box(0,q*121.82,152,.42,33.38,34.23,silver);
     box(75.81*q,0,.42,244,33.38,34.23,silver);
     fine(()=>{
       for(let i=-3;i<=3;i++){
         const x=i*18.6;
         rod([x,33.41,121.71*q],[x,33.35,98.6*q],.14,0xb4c6ce);
         for(const k of [-1,1])
           rod([x,31.89,121.09*q],[x+k*9.3,33.61,121.15*q],.13,silver)
       }
       for(let j=-5;j<=5;j++){
         const z=j*20;
         rod([0,34.63,z],[65.2*q,34.38,z],.19,silver);
         rod([0,34.12,z],[65.2*q,34.01,z],.063,lamp,whiteLight)
       }
     })
   }
 }
 function stationGarden(k){
   const x=k*160,lo=9.97,H=10.8;
   block(x,0,129,156,lo,H,0xc3bdac,paver);
   block(k*85,0,22,174,lo,H,0x696c71);
   for(let j=-5;j<=5;j++)fine(()=>patch(k*84.6,14*j,.24,7.33,H+.041,pale));
   for(const q of [-1,1]){
     block(k*87,q*36,45,12.87,H,H+.13,0xbdbaae,paver);
     for(const s of [-1,1])block(k*87,q*36+s*6.29,45,.2,H+.12,H+1.19,0x6b838d,mirrorGlass);
     block(108*k,56*q,17.2,13.87,H,18.1,0x66848c,office);
     block(173*k,56*q,70,13.87,H,16.84,0xc6b698,lattice);
     block(173*k,56*q,70.6,14.43,16.84,17.56,0x8eae51,grass);
     block(161*k,77*q,126,.32,H,H+1.22,ice,mirrorGlass);
     for(let j=0;j<3;j++){
       const u=135+j*28,z=q*(22.3+(j%2)*8.14);
       block(u*k,z,20.61,17.1,H,H+.21,0x7da054,grass,0.27*q);
       for(let l=-1;l<=1;l+=2){
         const v=(u+l*5.8)*k;
         block(v,z,.58,.58,H+.21,H+3.66,0x67533d);
         drum(v,z,H+2,H+5.83,2.85,1.4,l>0?0x537f45:0x6f9346,0,6)
       }
     }
   }
   for(const u of [99,157,209]){
     for(const j of [-4,-2,0,2,4])
       block(u*k,14.3*(j+.5),2.57,1.97,.26,lo+.1,0xb1b2a8)
   }
   for(const q of [-1,1]){
     block(174*k,69*q,78,9.39,H,H+.17,0x718d52,grass);
     for(let i=0;i<11;i++){
       const x=k*(140+i*6.7),z=(68+sin(i*1.31))*q;
       block(x,z,.47,.47,H,H+3.12,0x5f5447);
       drum(x,z,H+1.96,H+5.19+sin(i),2.52,1.39,i%3?0x5a8749:0x95a845,0,6)
     }
     for(let i=0;i<4;i++){
       const z=q*(8.1+14.59*i);
       block(k*212,z,12,10.7,H,H+.21,0x6d904b,grass);
       block(k*212,z,.41,.41,H,H+4.87,0x60574d);
       drum(212*k,z,H+2.71,H+7.06,3.11,1.45,0x3d7149,0,7)
     }
     for(let j=0;j<6;j++){
       const u=k*(129+13*j);
       block(u,q*4.23,5.9,1.03,H,H+.44,0xb4906d);
       block(u,q*4.61,5.9,.187,H+.42,H+1,0x735b4b)
     }
   }
   block(k*224,0,.39,154,H,H+1.22,silver,bronze);
   block(k*108.53,0,21.14,53,H,22.8,0x607e89,mirrorGlass);
   block(k*108.53,0,21.52,54.73,22.8,23.15,pale);
   for(let j=-4;j<=4;j++)box(k*108.53,j*5.7,15.8,5.32,23.15,23.42,0x63829c,office);
   fine(()=>{
     for(let j=-7;j<=7;j++){
       box(k*110,j*3.42,19,.22,H,22.8,silver);
       if(j%2)box(k*110,j*3.42,19.28,.09,H+1.32,22.8,lamp,light)
     }
   })
 }

 // Mirrored corners wrap onto the north and south elevations. The two
 // orthogonal boxes and the four circular contacts follow this outline.
 function iccTower(x,z,w,d,h,levels){
   const r=5.1,W=w/2,D=d/2,y=9.6,tint=0x598094,count=4;
   section(()=>{
     for(const k of [-1,1]){
       frontDoor(x,z+k*(D-1.7),w-3.4,y,k===1?0:PI,8.4,0x3d5361);
       block(x+k*(W-1.7),z,.28,d-3.4,.03,y,0x486573,mirrorGlass);
       block(x+k*(W*.52),z,3.9,9.37,.03,y,basalt,marble);
       porch(x,z+k*D,w*.64,.05,5.9,k>0?0:PI)
     }
     hit(x,z,w-2*r,d,y,h);hit(x,z,w,d-2*r,y,h);
     for(const p of [-1,1])for(const q of [-1,1])diskHit(x+p*(W-r),z+q*(D-r),r,y,h);
     function wall(u,v,U,V){
       const a=(x,y,z)=>[x,y,z];
       quad(a(u,y,v),a(u,h,v),a(U,h,V),a(U,y,V),tint,office);
       quad([x,h,z],a(u,h,v),a(U,h,V),null,0x567786);
       quad([x,y,z],a(U,y,V),a(u,y,v),null,0x2d465c);
       const vbar=(t,offset=0)=>[u+(U-u)*t,offset,v+(V-v)*t];
       fine(()=>{
         const n=ceil(hypot(U-u,V-v)/2.4);
         for(let i=0;i<n;i++)rod(vbar(i/n,y),vbar(i/n,h),.061,0x94b0bb);
       })
     }
     for(let j=0;j<4;j++){
       const a=j*half,A=a+half;
       const u=x+(j===0||j===3?1:-1)*(W-r),v=z+(j<2?1:-1)*(D-r);
       const dx=(j===0?-1:j===2?1:0)*(w-2*r),dz=(j===1?-1:j===3?1:0)*(d-2*r);
       for(let i=0;i<count;i++){
         const l=a+i*half/count,t=l+half/count;
         wall(u+r*cos(l),v+r*sin(l),u+r*cos(t),v+r*sin(t))
       }
       const l=u+r*cos(A),t=v+r*sin(A);wall(l,t,l+dx,t+dz);
       fine(()=>{
         for(let k=0;k<levels-1;k++){
           const Y=y+(h-y-7)*k/(levels-1);
           ring(u,v,Y,r-.2,r+.44,0x96adb7,0,4,1,a,A);
           patch(l+dx*.065,t+dz*.065,abs(dx*.13)+.87,abs(dz*.13)+.87,Y,0x96adb7)
         }
       })
     }
     for(let i=1;i<=(h>230?3:2);i++){
       const H=h>230?i*h*.251:i*h*.333;
       for(const k of [-1,1]){
         box(x,z+k*(D+.055),w*.566,.21,H,H+3.8,0x1e3548);
         box(x+k*(W+.055),z,.21,d*.513,H,H+3.8,0x253b4e)
       }
     }
   })
 }

 function* icc(){
   zone(96,'成都环球贸易广场 · 环贸 ICD',3741,-9846,235,190,.78,280,609,4480);
   const x=-62.4,z=-18.47,W=60,D=118;
   entry('成都 ICC','沿东大路看双塔和起伏的银色裙房。从北门进环贸 ICD 中庭，可步行上下楼。',x,-89.32,
     [-344,-174,188,-16,111,-24,57],.17,['成都ICC','成都环贸ICD','环贸ICD','环球贸易广场','Chengdu ICC'],{x,z});
   pad(-21.6,-19,174,142,0xc1c2c2);
   for(const q of [-1,1]){
     lineTrees(-96,4*q+z,-96,50*q+z,7,8.44);
     lineTrees(40,6*q+z,40,54*q+z,6,7.64)
   }
   iccTower(-2.4,-58.5,41.5,38.5,280,57);yield;
   iccTower(4.3,8.8,47.1,29.8,210,44);yield;
   section(()=>{
     mallInteriors.space(x,z,W,D,{step:5.61,levels:5,portal:10,roof:0x7a8386,trim:0xc8c4ba,tint:0x607f89});
     const floors=5;
     for(let side=0;side<4;side++){
       const a=side*half,c=cos(a),s=sin(a),L=side%2?D:W,d=(side%2?W:D)/2;
       // Ripple bands stay above each ground-floor portal. Curved lip
       // and lower glow use the same vertices as the collision ray.
       for(let j=1;j<=floors;j++){
         const y=5.61*j-.27,n=side%2?26:14;
         const surface=roofShape(x-(d+.59)*s,z+(d+.59)*c,L,1.91,y-.93,a);
         function point(i,out,h){
           const t=i/n,u=L*(t-.5),r=sin(t*6.283*2+side+j*.78)*sin(t*PI);
           const v=d+out*(1.024+.34*r);
           return [x+c*u-s*v,y+.695*r+h,z+s*u+c*v]
         }
         for(let i=0;i<n;i++){
           const l=point(i,0,0),a=point(i,1,0),b=point(i+1,1,0),r=point(i+1,0,0);
           quad(l,a,b,r,0xd3d8d9);surface(l,a,b,r);
           quad(a,b,point(i+1,1,-.78),point(i,1,-.78),silver);
           fine(()=>{
             quad(point(i,1,-.83),point(i+1,1,-.83),point(i+1,1,-.99),point(i,1,-.99),0xffe6b1,light)
           })
         }
       }
     }
     const a=PI;
     screen('环贸 ICD',x,9,z-D/2-1.42,17.7,3.74,a,0x464646,0xffb062);
     for(const q of [-1,1]){
       block(x+19*q,z-D/2-1.15,15.5,.82,6.19,22.86,0x943626);
       fine(()=>{
         for(let i=-3;i<=3;i++)box(x+q*19+i*1.73,z-D/2-1.61,.29,.28,7.4,13+6*cos(i*.8+q),0xe57f43,light)
       })
     }
     porch(x,z-D/2-2.82,17.6,.04,5.12,PI,5.93)
   })
 }
