 // Zongfu Road. The footbridge already ends at (-233,-360) in the
 // street grid. Its landing and the through lane are not facade geometry.
 function* west(){
   district(75,'总府路 · 王府井百货',-270,-415,212,156,154,504);
   destination('王府井百货','从天桥下到总府路北侧，银色球体就在王府井百货的楼顶。沿南门进商场，街对面是春熙路北口。',
     ['总府路','总府路15号','王府井','王府井百货总府路店','王府井大圆球','屋顶圆球','王府井电影城','Wangfujing'],
     -269,-302,-248,-380,38,[-299,-305,37,-236,-391,33,54],.41);
   court(-232,-384,101,88);
   court(-335,-385,93,89);
   for(let i=0;i<7;i++)court(-277+i*14,-352,.38,20,0x91776d,.053);
   parcel(1,-233,-392,88,56,(x,z)=>{
     const h=retail(x,z,88,56,8,5.2,0x304c58,linen);
     const pale=0xe6d7c5,wine=0xb51c24;
     for(let k=0;k<4;k++){
       const side=k%2,w=side?56:88,s=k<2?1:-1;
       const f=face(x+(side?44*s:0),z+(side?0:28*s),-k*half);
       f.wall(0,0,w,.32,5.2,h,pale);
       for(let i=0;i<3;i++){
         const y=26.6+i*5.59;
         f.wall(0,.19,w-19,.14,y,y+1.14,0x212328,k?pane:0);
         f.wall(0,.315,w-19,.13,y-.23,y,pale)
       }
       const n=side?1:2;
       for(const p of [-1,1]){
         for(let j=0;j<n;j++){
           const u=p*(side?14.5:k?w*.255+4.46*j:21.09+3.74*j);
           f.wall(u,.23,2.72,.17,5.21,23.65,0x385460,pane)
         }
         if(k)for(let i=0;i<6;i++)f.wall(p*(w*.5-4.2),.217,4.25,.171,9.7+5.2*i,11.82+5.2*i,0x495159,mirrorGlass)
       }
       f.canopy(19,4.74,1.58,0xaf7a56);
       fine(()=>{
         for(let j=0;j<w/2;j++)f.wall(-w*.5+1+j*2,.172,.042,.04,5.22,h,0xc3b7ac);
         for(let y=6.2;y<h;y+=1.37)f.wall(0,.183,w,.038,y,y+.033,0xc1b2a8);
         for(let y=8.9;y<24;y+=5.1)f.wall(0,.355,w*.675,.11,y,y+.45,pale)
       })
     }
     const f=face(x,z+28,0);
     // The bridge faces a recessed, light stone centre and a pair of
     // proud window bays. The cinema and globe sit over the western bay.
     for(const s of [-1,1]){
       const u=35.53*s,H=h+(s<0?3.84:1.86);
       f.wall(u,.58,16.94,1.16,5.2,H,pale,0,true);
       f.wall(u,.63,17.16,1.31,H-.41,H,0x665955,bronze);
       for(let j=0;j<7;j++)for(const side of [-1,1]){
         const a=u+3.78*side,y=6.85+5.26*j;
         f.wall(a,1.23,5.56,.17,y,y+2.1,0x35404a);
         fine(()=>{
           f.wall(a+.54,1.34,4.26,.07,y+.12,y+1.88,0x628392,mirrorGlass);
           f.wall(a-2.16,1.34,1.08,.07,y+.12,y+1.88,0x746b65,bronze);
           f.wall(a,1.39,5.61,.24,y-.13,y+.06,0xd9c4ad)
         })
       }
       f.wall(s*13,.29,16,.47,5.23,10.07,0x41515a,15);
       f.wall(s*13,.61,16.07,.55,9.77,10.4,0x473a35,bronze);
       f.wall(s*13,.9,15.82,.15,9.74,9.86,lamp,whiteLight)
     }
     f.wall(0,.52,37,.6,11.6,23.65,0xba9f81,bronze);
     f.wall(0,.86,36.42,.2,11.93,23.32,0xf4ddbb);
     f.wall(-11.26,1.04,6.69,.31,13.65,21.75,wine,bronze);
     f.type('W',-11.26,17.81,1.29,5.09,4.73,cream);
     f.type('王府井百货',3.94,19.48,1.08,21.77,4.32,wine);
     f.type('Wangfujing',.55,15.26,1.09,14.7,2.39,wine);
     f.type('王府井电影城',-35.53,h+1.34,1.28,15.3,2.12,wine);
     f.wall(0,.35,10,.73,5.2,10.46,0x4a3329,bronze);
     // The return at the east end is a convex lightbox. Keep the
     // ground-level corner clear under the cladding.
     box(x+44.59,z+25.54,1.54,.24,5.22,h+1.6,carbon,bronze);
     for(let j=0;j<6;j++){
       const a=half*(j+.5)/6,X=x+41.77+3.61*cos(a),Z=z+25.54+3.61*sin(a);
       box(X,Z,.24,.98,5.22,h+1.6,0x588d89,mirrorGlass,a,true);
       box(X,Z,.32,.98,5.14,5.6,0x8d7f78,bronze,a)
     }
     fine(()=>{
       for(let i=-5;i<=5;i++)f.wall(.84*i,.83,.13,.31,5.21,10.21,0x986844,bronze);
       for(const s of [-1,1])for(let j=0;j<6;j++){
         const a=s*(7+j*2.47);
         f.wall(a,.54,.12,.18,5.32,9.84,0xd2ac7c,bronze)
       }
     })
     rim(x,z,88,56,h-.48,.61,0xb5a9a0,bronze);
     // Offset globe on a dark glazed projection booth. Stepped circular
     // contacts follow its silhouette without extending into the atrium.
     const a=x-26,b=z+12,r=15.3,y=h+14.65;
     drum(a,b,h,h+5.44,15.45,15.85,0x3e6876,office,32);
     diskHit(a,b,15.8,h,h+5.44);
     for(let i=0;i<2;i++)drum(a,b,h+4.65+i*.78,h+5.02+i*.78,16,16,silver,bronze,32);
     oval(a,y,b,r,r,r,0x85817c,245,42,21);
     for(let j=-5;j<8;j++){
       const q=j*r/8;diskHit(a,b,Math.sqrt(r*r-q*q),y+q,y+q+r/8)
     }
     fine(()=>{
       for(let i=0;i<24;i++){
         const A=twice*i/24,X=a+15.7*cos(A),Z=b+15.7*sin(A);
         box(X,Z,.24,.24,h,h+5.61,cream,bronze)
       }
       for(let i=0;i<21;i++)box(x+i*2-13,z+27,.086,.21,h,h+2.35,carbon,bronze);
       for(const t of [1.16,2.29])box(x+7,z+27,40.4,.13,h+t-.08,h+t+.08,carbon,bronze)
     })
   },'#cab39c');yield;
   parcel(2,-219,-453,60,62,(x,z)=>{
     block(x,z,60,62,0,32,0xb7b9b6,marble);
     for(const [u,v,w,d,h] of [[-13,8,26,39,148],[14,-6,23,38,111]]){
       glassStack(x+u,z+v,w,d,32,h,0x52758a,office,silver);
       for(let j=0;j<3;j++)rim(x+u,z+v,w,d,h-15+j*3.2,.45,0x92adbb,bronze)
     }
   });
   destination('商业场','临总府路的旧商场，南门邻近天桥。向东沿总府路可到王府井百货。',['成都商业场','总府路商业场'],-333,-347,-336,-359,12,[-324,-329,6,-336,-380,14,51],.38,117);
   parcel(3,-336,-390,51,54,(x,z)=>{
     const h=retail(x,z,51,54,5,4.9,0x756754,linen,true),f=face(x,z+27,0);
     for(let i=-3;i<=3;i++)if(i)f.wall(i*6.94,.58,.81,1.12,.02,h+.3,cream,0,true);
     f.canopy(14,4.27,2.8);
     f.wall(0,1.05,19,.44,12.08,18.87,0x462525);
     f.type('商 业 场',0,15.36,1.45,15,3.91,0xffd481);
     rim(x,z,52,55,h-.47,.81,0xb8956a)
   },'#b6a08b');yield;

   district(76,'春熙路北口 · 茂业百货',-272,-249,207,135,113);
   destination('茂业百货','弧形玻璃转角正对春熙路北口。穿过街灯下的步行街，经过钟表店往南走到中山广场。',
     ['茂业','茂业百货春熙店','春熙路北口','春熙路北段','春熙路步行街北','MAOYE'],
     -300,-302,-282,-289,17,[-315,-315,12,-276,-278,17,58],.54);
   court(-286,-272,96,62);
   parcel(1,-252,-276,64,42,(x,z)=>{
     const h=retail(x,z,64,42,6,5.3,0x618195,linen);
     for(let k=0;k<4;k++){
       const side=k%2,w=side?42:64,s=k<2?1:-1;
       const f=face(x+(side?32*s:0),z+(side?0:21*s),-k*half);
       f.wall(0,0,w,.43,5.3,h,0xb5916f);
       for(let j=0;j<6;j++)f.wall(0,.26,w,.17,6+j*3.8,7.52+j*3.8,0xd9b48c);
       f.wall(0,.24,w,.56,h-3.3,h+.21,0xa8bbd0,office);
       if(k>=2){
         const u=k===2?-4:4,L=w-21;
         f.wall(u,.49,L,.8,8.43,h-5.1,carbon);
         f.wall(u,.96,L-.56,.19,8.74,h-5.36,0x254055,mirrorGlass);
         f.type(k===2?'蓉 城':'CHUNXI',u,18,1.11,L*.77,4.2,0xf3ce90);
         f.canopy(13)
       }
     }
     const a=x-28,b=z-17;
     drum(a,b,0,h+9,8.52,8.52,0x658698,office,30);
     drum(a,b,5.39,6.05,8.68,8.68,linen,bronze,30);
     diskHit(a,b,8.51,0,h+9);
     const f=face(a,b,PI*.75);
     f.type('MAOYE',0,h-1,8.93,11.6,2.67,0xee2539);
     f.type('茂业百货',0,h-4.42,8.97,12.14,2.69,0xee2539);
     drum(a,b,h+8.4,h+9.13,8.7,8.7,silver,bronze,30)
   },'#c3a887');
   parcel(2,-281,-241,15,26,(x,z)=>{
     block(x,z,15,26,0,25.8,0x9f836d,15);
     for(let j=1;j<5;j++)box(x,z,15.41,26.44,5*j-.42,5*j+.41,0xbf946e)
   });
   yield;
   parcel(3,-322,-278,26,37,(x,z)=>{
     const h=retail(x,z,26,37,4,5.1,0x684548,linen,true);
     const f=face(x+13.2,z-12,-half);
     f.wall(0,0,11,.94,5,h+7.4,0x623e39);
     f.wall(0,.27,10.3,.69,h+6.2,h+6.49,gold,light);
     const north=face(x,z-18.76,PI);
     north.wall(-7.4,.15,12,1.14,5,h+7.41,0x653e39);
     for(let i=0;i<3;i++)north.type('春熙路'[i],-7.4,h+3-i*4.55,.82,3.95,4.05,0xf8ba66);
     f.type('春熙路',0,9,1,9.2,2.89,gold)
   },'#c28f85');
   // Double-sided projecting clock, tied to city time.
   parcel(4,-321,-243,25,27,(x,z)=>{
     block(x,z,25,27,0,19.2,0x755349,15);
     const f=face(x+12.4,z,-half);
     for(let j=-2;j<=2;j++)f.wall(j*5.33,.4,.41,1.16,0,19.3,0x382c24);
     f.canopy(25,4.41,2.16,0xb9814d);
     f.wall(0,3.3,.78,5.8,7,16.61,cream,0,true);
     const P=x+16.8;
     for(let i=0;i<3;i++)for(const s of [-1,1]){
       sign('亨得利'[i],P,15.24-i*2.26,z+s*.46,2.47,2.06,0x592821,s<0?PI:0)
     }
     rod([P,7.69,z-.63],[P,7.69,z+.63],1.92,0x835b33,bronze,24);
     hit(P,z,3.78,1.31,5.75,9.6);
     for(const s of [-1,1]){
       const p=(u,v)=>[P+u*s,7.69+v,z+.65*s];
       quad(p(-1.8,-1.8),p(1.8,-1.8),p(1.8,1.8),p(-1.8,1.8),cream,239)
     }
   });yield;
   yield* promenade();
   yield* chicony()
 }
 // A recessed display and counter inside each of the ten street units.
 // Shop floors and the outdoor route share one grade. Keep a clear
 // entrance down the middle and a route around the left of the counter.
 function boutique(f,d,i,stone,trim){
   const {wall,pos}=f,accent=[0xbc5240,0xd3a758,0x467d7a,0x695777][i%4];
   const side=(d-12.8)*.5;
   for(const s of [-1,1]){
     const u=s*(6.4+side*.5);
     wall(u,-5.42,side,6.16,.04,4.45,0x684837,15,true);
     wall(s*(d*.5-.36),-1.22,.72,2.44,.04,4.45,stone,0,true);
     wall(s*6.52,-1.22,.34,2.44,.04,4.45,trim,bronze,true);
     wall(s*4.72,-.32,3.36,.18,.08,3.82,0x678993,mirrorGlass,true);
     wall(s*2.99,-.32,.21,.38,.07,3.84,0xb99060,bronze);
     wall(s*4.72,-.32,3.41,.48,.06,.47,trim);
     wall(s*6.06,-5.91,.68,4.82,.05,2.53,0x734532,0,true);
     fine(()=>{
       for(let j=0;j<3;j++){
         const y=.67+.76*j;
         wall(s*5.65,-5.91,.23,4.82,y-.08,y+.021,0xf5bb74,light);
         for(let k=-2;k<=2;k++)wall(s*5.86,-5.91+k*.861,.39,.58,y+.03,y+.42+((k+j+i)%3)*.07,
           (k+j+i)%2?accent:0xe2c18f,bronze)
       }
     })
   }
   wall(0,-.32,12.8,.32,3.82,4.45,trim,bronze);
   wall(0,-4.21,12.8,8.39,.036,.076,0xcfb69b,paver);
   wall(1.53,-5.95,5.6,1.23,.06,1.02,0x835448,0,true);
   wall(1.53,-5.95,5.72,1.36,1.01,1.12,0xe7c89f,bronze,true);
   wall(0,-8.41,11.38,.21,.07,4.42,accent);
   fine(()=>{
     const n=round(d/2.47);
     for(let k=0;k<n;k++){
       const u=d*(k/n-.5);
       if(abs(u)>6.43)wall(u,-2.32,.085,.141,.05,4.42,0x3b3428)
     }
     for(let j=-2;j<=2;j++){
       const [x,z]=pos(j*2.17,-3.86);
       drum(x,z,3.68,4.43,.039,.039,carbon,0,4,1,false);
       drum(x,z,3.39,3.68,.28,.18,lamp,whiteLight,6)
     }
     for(let j=-3;j<=3;j++){
       wall(j*1.26,-8.21,.71,.21,.36,1.53+.52*(1+cos(j*1.7+i)),0xd3b171,bronze)
     }
     wall(1.53,-5.31,5.14,.08,.81,.89,lamp,light);
     wall(0,-.14,12.63,.14,3.84,3.95,0xffd294,whiteLight)
   })
 }
 // The extra lanterns share the original pole address and break with
 // the post. This keeps the pavement and the overhead clear on repair.
 function streetLantern(x,z){
   const first=target.i.length,iron=0x34303a,h=5.43;
   drum(x,z,.03,h,.139,.087,iron,bronze,6,1,false);
   drum(x,z,.03,.72,.21,.17,iron,bronze,6);
   for(const s of [-1,0,1]){
     const y=h-abs(s)*1.14,b=z+s*.93;
     if(s){
       rod([x,y-.46,z],[x,y-.28,b],.072,iron,bronze);
       rod([x,y-.92,z],[x,y-.32,b],.059,iron,bronze)
     }
     drum(x,b,y-.28,y+.21,.188,.291,0xffc467,whiteLight,4);
     drum(x,b,y+.21,y+.46,.368,.044,iron,bronze,4);
     drum(x,b,y-.36,y-.26,.115,.246,iron,bronze,4)
   }
   if(typeof CityProps==='undefined')return diskHit(x,z,.145,0,h);
   const [X,Z]=world(x,z),head=CityProps.body(X,h-.52,Z,.58,1.92,2.45,0xffc467,model.angle);
   CityProps.tag(target,first,'lamp',X,0,Z,.29,h,iron,head)
 }
 // Small textile, hardware and tea frontages on the pedestrian axis.
 // The east/west gap at Jinhua Guan and the old open shops remain clear.
 function* promenade(){
   district(74,'春熙路 · 中山广场',-283,-49,144,354,54,306,1270);
   destination('春熙路','北段的钟表店、橱窗和花池一路通到中山广场。沿联升巷向东到群光广场，往北通总府路。',
     ['春熙路','春熙路步行街','中山广场','孙中山像','联升巷','亨得利','Chunxi Road'],-295,30,-281,27,3.4,[-299,51,9,-282,20,3.8,61],.13);
   court(-297,-137,32,233,0xbbaca0);
   court(-282,25,61,84,0xc9bfaf);
   court(-285,130,35,119);
   for(let i=0;i<8;i++){
     const v=-211+i*26;
     if(i!==1)court(-298,v,23,.75,0x915945,.051)
   }
   for(const [i,u,v,w,d,dir,y,text] of [
     [1,-323,-204,29,47,1,23,'钟表'],
     [2,-277,-204,21,42,-1,17,'绸缎'],
     [3,-324,-151,29,34,1,16,'茶社'],
     [4,-274,-142,27,46,-1,24,'锦绣'],
     [5,-325,-111,29,37,1,28,'首饰'],
     [6,-276,-94,25,44,-1,19,'鞋帽'],
     [7,-327,-68,32,46,1,21,'蜀锦'],
     [8,-276,-49,24,41,-1,26,'首饰'],
     [9,-327,-21,29,43,1,25,'书店'],
     [10,-312,129,18,87,1,16,'茶社']
   ]){
     const stone=i%3===0?0xbe9d79:i%3===1?0x906651:0xe8d7be,dark=i%2?0x3c4b51:0x542a29;
     parcel(i,u,v,w,d,(x,z)=>{
       block(x-dir*4.25,z,w-8.5,d,.04,4.45,0x784e3b,15);
       block(x,z,w,d,4.45,y,stone,i%2?marble:0);
       const f=face(x+dir*w/2,z,-dir*half);
       boutique(f,d,i,stone,dark);
       f.wall(0,.58,d,1.29,4.41,4.84,stone,bronze);
       f.wall(0,1.2,d,.107,4.35,4.48,lamp,whiteLight);
       f.wall(0,.28,d-.5,.61,5.18,8.73,dark);
       f.type(text,0,6.91,.75,8.28,2.29,cream);
       if(i%2===0){
         for(let k=0;k<2;k++)f.wall(0,.24,d-4,.51,10+4*k,12.5+4*k,0x384654,pane)
       }else{
         // Framed lightboxes, not photo textures. A pair of folds echoes
         // silk and paper in the different colours of each storefront.
         const a=d*.284,H=y-1.49;
         f.wall(0,.33,2*a+.63,.69,9.51,H+.35,dark,bronze);
         f.wall(0,.72,2*a,.12,9.83,H,i%3===0?0x476b69:i%3===1?0x9a4638:0x514367,bronze);
         fine(()=>{
           for(const s of [-1,1]){
             const q=(u,h,b)=>{const [X,Z]=f.pos(u,b+s*.008);return [X,h,Z]};
             quad(q(-a*s,9.83,.82),q(-a*s,11.37,.82),q(-.26*a*s,H,.82),q(.11*a*s,H,.82),0xf2b466,light);
             quad(q(-.45*a*s,9.83,.85),q(-.24*a*s,9.83,.85),q(a*s,H-1.2,.85),q(a*s,H,.85),0xefcc8e,bronze)
           }
           for(let j=-4;j<=4;j++)f.wall(a*j/4,.89,.047,.073,9.78,H,dark);
           for(let v=11;v<H;v+=1.87)f.wall(0,.91,2*a,.041,v,v+.05,dark)
         })
       }
       const n=round(d/5.8);
       if(i===8){
         const end=face(x,z+d/2,0);
         end.wall(0,.27,w-.48,.41,5.18,21.1,0x385767,office);
         end.type('春熙路',0,18.21,.69,12.4,2.71,cream);
         end.wall(0,.56,w,.61,14.84,15.1,0xc99657,light);
         end.wall(0,.56,w,.61,8.02,8.31,0xc99657,light)
       }
       for(let k=1;k<n;k++){
         const u=(d-.75)*(k/n-.5);
         if(abs(u)>7.28)f.wall(u,-.3,.39,.45,.08,4.48,stone,bronze,true)
       }
       fine(()=>{
         for(const s of [-1,1])for(let k=0;k<3;k++){
           const u=s*(d*.34+k*1.15);
           f.wall(u,.68,.24,.15,5.62,8.36,0xc59e67,light)
         }
       })
     },'#b7a096');
     if(!(i%3))yield
   }
   eastFront();yield;
   // Static bronze memorial, raised plinth, radial stone inlay and lamps.
   parcel(11,-281,27,4.1,4.1,(x,z)=>{
     const patina=0x40584d;
     ring(x,z,.052,6.2,8,0xb57959,paver,24);
     ring(x,z,.055,4.3,6.2,0x948b78,paver,24);
     for(let k=0;k<3;k++){
       const w=5.14-.75*k;
       block(x,z,w,w,.045+.17*k,.215+.17*k,0x948578)
     }
     block(x,z,2.45,2.19,.56,2.85,0x484242);
     box(x,z,2.78,2.49,2.82,3.02,0x675945);
     sign('中山广场',x-1.26,1.77,z,1.8,.44,0xf6d68f,half);
     for(const s of [-1,1]){
       rod([x,3,z+.32*s],[x-.08,4.52,z+.21*s],.23,patina,bronze,6);
       box(x-.14,z+.32*s,.65,.36,3,3.19,patina)
     }
     drum(x,z,4.21,5.86,.64,.49,patina,bronze,9);
     oval(x-.045,5.74,z,.46,.32,.6,patina,bronze,8,4);
     oval(x-.13,6.29,z,.33,.42,.31,patina,bronze,9,6);
     for(const s of [-1,1]){
       const elbow=[x-.18,5.05,z+.59*s];
       rod([x,5.73,z+.44*s],elbow,.16,patina,bronze,6);
       rod(elbow,[x-.55,5.43,z+.17*s],.16,patina,bronze,6)
     }
     diskHit(x,z,.72,2.85,6.71)
   },'#c6a65b');
   for(const s of [-1,1])for(const t of [-1,1]){
     const [x,z]=point(-281+s*11,27+t*14.5);
     tree(x,z,7.5);
     block(x,z,2.8,4.9,.04,.46,0x997451);
     fine(()=>{
       for(let k=0;k<4;k++)for(let j=0;j<2;j++)
         oval(x+j*1.36-.68,.66,z+k*1.09-1.63,.68,.46,.66,j===1?0xc75157:0xffcb60,0,6,3)
     })
   }
   for(let i=0;i<7;i++){
     if(i===1)continue;
     const v=-214+28.1*i;
     streetLantern(...point(-303.7-.4*i,v));
     streetLantern(...point(-291.3-.56*i,v))
   }
   yield
 }
 function* chicony(){
   district(77,'群光广场 · 成都群光君悦酒店',-235,140,97,119,167);
   destination('群光广场','联升巷南侧的银色折角和横向灯带是群光广场。向上看可以找到群光君悦酒店。',
     ['成都群光广场','群光百货','君悦酒店','春熙路南段','Chicony','Grand Hyatt'],
     -276,82,-259,104,22,[-291,77,15,-242,115,29,59],.56);
   court(-237,140,88,115);
   parcel(1,-235,137,69,94,(x,z)=>{
     const h=retail(x,z,69,94,8,5.41,0x4d6275,silver);
     for(let k=0;k<4;k++){
       const w=k%2?94:69,s=k<2?1:-1;
       const f=face(x+(k%2?s*34.5:0),z+(k%2?0:s*47),-k*half);
       f.wall(0,0,w,.5,5.41,h,0xbbbabe,bronze);
       f.wall(0,.34,w-7,.29,h-11.1,h-5.97,0x375471,office);
       for(let j=0;j<5;j++)f.wall(0,.363,w-6,.36,18.6+2.76*j,18.99+2.76*j,0xe8b5d3,light);
       f.canopy(15,4.9,3.29,silver);
       if(k>=2)f.type('群光广场',k===2?19:-27,h-3.14,.57,19,2.95,cream);
       fine(()=>{
         const n=ceil(w/2.46);
         for(let i=1;i<n;i++)f.wall(w*(i/n-.5),.281,.052,.079,5.41,h,0x837d79);
         for(let y=7;y<h;y+=2.79)f.wall(0,.277,w,.054,y,y+.063,0x867f77)
       })
     }
     // Folded ruby display, distinct from the larger curved LED to the east.
     const X=x-32,Z=z-44;
     for(let j=0;j<9;j++){
       const a=PI+(j+.5)*half/9;
       box(X+4.5*cos(a),Z+4.5*sin(a),.38,.94,5.86,18.26,0xc5392c,ribbon,a,true)
     }
     box(X-4.43,Z+9,.45,18,5.86,18.26,0xd85334,ribbon,0,true);
     box(X+9,Z-4.43,18,.45,5.86,18.26,0xbf4936,ribbon,0,true);
     const C=x+4,Z1=z+19,W=51,D=28;
     glassStack(C,Z1,W,D,h,163.8,0x465970,lattice,0xa09f9a,bronze);
     for(const s of [-1,1]){
       for(const j of [-1,1])box(C+s*(W*.5-4),Z1+j*(D*.5+.376),6.23,.81,h,164.1,0x9f9c98);
       box(C,Z1+s*(D*.5+.34),W,.9,154.8,163.8,0xb1b0ac,bronze);
       sign('GRAND  |  HYATT',C,159.25,Z1+s*(D*.5+.91),32.7,3.15,cream,s>0?0:PI)
     }
   });yield;
   district(75,'时代广场',-53,-250,62,107,141);
   destination('时代广场','从总府路向东走，红星路口南侧的玻璃高楼是时代广场。',['成都时代广场','Times Square'],-18,-249,-52,-252,27,[18,-261,14,-54,-248,38,57],.53,116);
   court(-53,-254,68,99,0xb6b1a5);
   parcel(5,-54,-253,49,86,(x,z)=>{
     const h=retail(x,z,49,86,5,5.35,0x72869e,cream,true);
     glassStack(x,z+8,36,47,h,136,0x4e6c83,office,0xb5cccf);
     for(let i=0;i<4;i++)rim(x,z+8,36,47,108+i*7.43,.78,cream,bronze);
     face(x+24.5,z,-half).type('时代广场',0,21,.81,25,3.17,cream)
   });yield
 }
