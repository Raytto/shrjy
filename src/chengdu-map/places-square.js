 // The inlaid sun is the centre of the taiji and the sightline through
 // the forecourt to the Science Museum. The +X transit court is lower
 // than its rim; a second, open-air fountain faces it from the west.
 function sunDisk(x,z,y,r){
   ring(x,z,y,0,r,0x423630,0,72);
   ring(x,z,y+.035,.928*r,r,gold,bronze,72);
   ring(x,z,y+.046,.43*r,.505*r,gold,bronze,72);
   for(let j=0;j<12;j++){
     const a=twice*j/12;
     let p,q;
     for(let i=0;i<=8;i++){
       const t=i/8,R=r*(.47-.39*t),b=a+.7*t;
       const u=pt(x,z,R,y+.065,b),v=pt(x,z,R,y+.065,b+.33*(1-.94*t));
       if(i)quad(p,q,v,u,0xffd36e,bronze);
       p=u;q=v
     }
   }
   for(let j=0;j<4;j++){
     const a=twice*j/4;
     let p,q;
     for(let i=0;i<=20;i++){
       const t=i/20,b=a-.18+1.28*t,h=Math.sin(t*Math.PI)**.65;
       const u=pt(x,z,r*(.723-.044*h-.052*t),y+.065,b);
       const v=pt(x,z,r*(.728+.047*h-.052*t),y+.065,b);
       if(i)quad(p,q,v,u,gold,bronze);
       p=u;q=v
     }
     for(const [A,b,B,c] of [[.725,.25,.89,-.44],[.677,.43,.563,-.11],[.669,.87,.827,1.28],[.647,1.04,.645,1.38]])
       quad(pt(x,z,r*A,y+.08,a+b-.16),pt(x,z,r*(A+.036),y+.08,a+b+.11),pt(x,z,r*B,y+.08,a+c),null,0xffc558,bronze)
   }
   ring(x,z,y+.086,.49*r,.501*r,lamp,light,72);
   ring(x,z,y+.086,.98*r,r,lamp,light,72)
 }
 function fountain(p,q,rise,r=.059){
   let u=p;
   for(let k=1;k<=8;k++){
     const t=k/8,v=[p[0]+(q[0]-p[0])*t,p[1]+rise*4*t*(1-t),p[2]+(q[2]-p[2])*t];
     rod(u,v,r,0xb9eef9,jet,3);u=v
   }
 }
 function dragonTower(x,side){
   const bright=0xffcf69,bronzeDark=0x925d2b;
   drum(x,0,.12,3.08,2.68,1.68,0x446f78,mirrorGlass,20);
   drum(x,0,3,16.05,.98,.48,0xceb88e,bronze,16);
   diskHit(x,0,1.79,.14,16.22);
   for(const [y,r] of [[4.68,10.45],[10.36,7.91]]){
     drum(x,0,y-1.78,y,1.12,r,0x739da3,mirrorGlass,48);
     drum(x,0,y,y+.46,r,r,0x445667,0,48);
     ring(x,0,y+.49,0,r-.47,0x4998a5,water,48);
     ring(x,0,y+.52,r-.49,r+.06,bright,bronze,48);
     ring(x,0,y+.537,r*.42,r*.469,bronzeDark,bronze,44);
     diskHit(x,0,r,y-.22,y+.5);
     fine(()=>{
       for(let j=0;j<32;j++){
         const a=j*twice/32;
         rod(pt(x,0,1.35,y-1.78,a),pt(x,0,r,y,a),.064,bright,bronze);
         rod(pt(x,0,r+.03,y,a),pt(x,0,r+.034,y+.48,a),.057,bright,bronze);
         if(j%2===0)rod(pt(x,0,r-.39,y+.52,a),pt(x,0,.8,y+.52,a+.12),.055,0xb58f5c,bronze)
       }
     })
   }
   drum(x,0,5.12,8.96,5.34,4.92,0x436d7c,mirrorGlass,32);
   diskHit(x,0,5.14,5.11,9.15);
   for(let j=0;j<24;j++){
     const a=twice*j/24;
     rod(pt(x,0,5.37,5.15,a),pt(x,0,5.09,9.23,a+.201),.088,bronzeDark,bronze)
   }
   let outer,high,low;
   for(let i=0;i<=100;i++){
     const t=i/100,a=side*(twice*1.35*t-1.78),r=11.54-1.65*t-8.89*t**6;
     const y=.91+t*15.27,p=pt(x,0,r,y,a),q=pt(x,0,r,y+.91,a);
     const b=pt(x,0,r+.57,y+.48,a),d=pt(x,0,r-.56,y+.49,a);
     if(i){
       quad(outer,b,q,high,bright,bronze);quad(outer,low,p,b,0xd08726,bronze);
       quad(high,q,d,low,gold,bronze);quad(low,d,p,null,0xad632f,bronze);
       if(i%3===0){
         const tip=pt(x,0,r+.24,y+1.34,a-.112*side);
         quad(high,q,tip,null,0xe39b24,bronze);
         rod(b,q,.061,lamp,light)
       }
     }
     outer=b;high=q;low=p
   }
   const a=side>0?2.99:2.54;
   const local=(u,v,w)=>[low[0]+u*Math.cos(a)-w*Math.sin(a),low[1]+v,low[2]+w*Math.cos(a)+u*Math.sin(a)];
   function head(u,v,w,r,h,c,m){
     const [x,y,z]=local(u,v,w);
     drum(x,z,y-h,y,.41*r,r,c,m,8);
     drum(x,z,y,y+h,r,.56*r,c,m,8)
   }
   head(0,.55,0,1.13,.881,gold,bronze);
   head(1.13,.383,0,.841,.461,0xffc754,bronze);
   head(2.51,.272,0,.57,.571,0xffd573,light);
   for(const s of [-1,1]){
     head(.719,.913,s*.71,.267,.244,0x144946,mirrorGlass);
     head(.831,.935,s*.82,.114,.094,cream,whiteLight);
     rod(local(.022,1,s*.56),local(-.938,2.139,s*1.222),.135,bright,bronze,6);
     rod(local(-.257,1.41,s*.83),local(-.246,1.962,s*.689),.083,gold,bronze);
     rod(local(1.798,.391,s*.446),local(.867,-.29,s*1.187),.078,bright,bronze);
     rod(local(.867,-.29,s*1.187),local(-.539,.594,s*1.67),.067,bright,bronze)
   }
 }
 function westFountain(){
   const x=-45.6;
   drum(x,0,.13,.364,20.44,20.12,0x768182,0,80);
   diskHit(x,0,20.12,.11,.364);
   drum(x,0,.36,.98,17.62,17.49,slate,0,72,1,false);
   ring(x,0,.904,0,17.41,0x388e9e,water,72);
   ring(x,0,.98,16.98,17.52,0xcbbfa8,0,72);
   ring(x,0,.999,16.89,17.09,gold,bronze,72);
   diskHit(x,0,17.53,.362,.944);
   fine(()=>{
     for(let i=0;i<48;i++){
       const a=twice*i/48,p=pt(x,0,18.27,.366,a);
       box(p[0],p[2],.36,.18,.368,.457,cream,whiteLight,a);
       rod(p,pt(x,0,20.07,.37,a),.026,slate);
       if(i%2)fountain(pt(x,0,15.96,.925,a),pt(x,0,11.04,.925,a+.137),2.06+i%6*.183)
     }
     for(let i=0;i<32;i++){
       const a=twice*i/32;
       ring(x,0,.956,16.231,16.623,i%4?0x7df6ef:0x8ee8fb,whiteLight,3,1,a,a+.168);
       if(i%2===0)fountain(pt(x,0,13.526,.926,a),pt(x,0,8.03,.926,a+.102),3.62,.073)
     }
   });
   Avenue.segment('a15001',()=>{
     dragonTower(x,-1)
   });
 }
 function transitCourt(){
   // The promenade rises from the shared .129 m forecourt, then drops
   // 2.85 m into an open station court. Four broad stairs provide access
   // without cutting the road or subway layers below the city mesh.
   const x=45.6,n=48,step=twice/n,tread=.38,rim=.129+15*.19;
   const panel=(r,angle,y)=>pt(x,0,r,y,angle);
   const sectors=(r,R,lo,hi,c,m,match=()=>true)=>{
     for(let i=0;i<n;i++){
       if(!match(i))continue;
       const a=i*step,b=a+step,d=(r+R)*.5,t=a+step/2;
       const u=panel(r,a,hi),v=panel(r,b,hi),w=panel(R,b,hi),q=panel(R,a,hi);
       quad(u,v,w,q,c,m);
       quad(u,panel(r,a,lo),panel(r,b,lo),v,c,m);
       quad(w,panel(R,b,lo),panel(R,a,lo),q,c,m);
       const p=panel(d,t,0);
       hit(p[0],p[2],R-r+.044,R*2*Math.tan(step*.5)+.026,lo,hi,t)
     }
   };
   const gate=i=>i%12<2||i%12>=10;
   for(let j=0;j<15;j++){
     const top=.129+(j+1)*.19,r=28.56-(j+1)*tread,q=14.15+j*tread;
     const stone=j%2?0xb5afa2:0xc1bcb1;
     sectors(r,r+tread,top-.205,top,stone,0);
     sectors(q,q+tread,top-.205,top,stone,0,gate)
   }
   sectors(19.85,22.86,.129,rim,0xa8a398,paver);
   sectors(19.61,19.85,.129,rim,0x365669,mirrorGlass,i=>!gate(i));
   for(let i=0;i<n;i++){
     if(gate(i))continue;
     const a=step*i,b=a+step,t=a+step/2;
     const color=i%6<2?0x357d73:i%6<4?0x456581:0x955837;
     quad(panel(19.524,a,2.12),panel(19.524,b,2.12),panel(19.524,b,2.786),panel(19.524,a,2.786),color);
     const p=panel(19.555,t,0);
     hit(p[0],p[2],.169,2.586,rim,rim+1.04,t);
     rod(panel(19.497,a,2.093),panel(19.497,b,2.093),.042,lamp,light);
     rod(panel(19.655,a,rim+.011),panel(19.655,b,rim+.011),.106,0xb98755,bronze);
     rod(panel(19.591,a,rim+1.076),panel(19.591,b,rim+1.076),.059,slate);
     rod(panel(19.591,a,rim+.568),panel(19.591,b,rim+.568),.046,0x99c7d4,whiteLight);
     rod(panel(19.591,a,rim),panel(19.591,a,rim+1.076),.066,0x778a94);
     rod(panel(19.565,a,.126),panel(19.565,a,2.999),.076,0x778a94);
     if(i%12===9)rod(panel(19.591,b,rim),panel(19.591,b,rim+1.076),.066,slate);
     if(i%12===5){
       const d=panel(19.4,t,2.466);
       sign(['天府广场站','锦城里','茶铺','成都地铁'][Math.floor(i/12)],d[0],d[1],d[2],2.292,.396,cream,t+Math.PI/2)
     }
   }
   for(let i=0;i<4;i++){
     const a=i*Math.PI/2;
     for(const s of [-1,1]){
       const b=a+s*.224;
       rod(panel(14.27,b,1.072),panel(19.857,b,rim+.887),.061,0x697979,bronze);
       for(let k=0;k<4;k++){
         const v=14.279+1.85*k,p=panel(v,b,.146+.931*k);
         rod(p,panel(v,b,p[1]+.976),.041,0x7d8884)
       }
     }
   }
   ring(x,0,.173,0,14.14,0x8f968d,paver,64);
   ring(x,0,.185,12.36,12.63,0xe2ce8c,light,64);
   drum(x,0,.132,.37,11.79,11.59,0x32434b,0,56);
   diskHit(x,0,11.59,.176,3.17);
   for(let i=0;i<40;i++){
     const a=i*twice/40,b=(i+1)*twice/40;
     quad(panel(11.6,a,.37),panel(11.6,b,.37),panel(2.65,b,3.026),panel(2.65,a,3.026),
       i%4===0?0x9ed0d2:0x477a87,mirrorGlass);
     rod(panel(11.6,a,.37),panel(2.65,a,3.029),.087,0xcedeeb)
   }
   for(let j=1;j<4;j++){
     const r=11.6-8.95*j/4;
     ring(x,0,.424+2.656*j/4,r-.131,r+.143,0xf1e6cb,light,48)
   }
   // Two arched glass canopies leave the axial approaches clear.
   for(const s of [-1,1]){
     const roof=i=>rim+2.657+2.995*Math.sin(Math.PI*i/18);
     for(let j=0;j<18;j++){
       const a=s*(.294+j*.1418),b=a+s*.1418;
       const u=panel(22.49,a,roof(j)),v=panel(22.49,b,roof(j+1));
       const r=panel(19.3,b,roof(j+1)-.451),q=panel(19.3,a,roof(j)-.451);
       quad(u,v,r,q,j%3?0x538c9b:0x78bac1,mirrorGlass);
       rod(u,v,.155,cream);rod(q,r,.09,lamp,light);rod(u,q,.091,cream);
       if(j%3===0&&Math.abs(Math.cos(a))>.173){
         const p=panel(22.42,a,rim-.02);
         rod(u,p,.141,cream);diskHit(p[0],p[2],.134,rim,roof(j))
       }
     }
   }
   Avenue.segment('a15002',()=>{
     dragonTower(x,1)
   });
 }
 function parterre(s,t){
   // Triangular low hedges echo the curve of the roundel. Only the
   // outer walks carry full trees, away from the station sightlines.
   const ax=49,bx=101,bz=64,az=17;
   const point=(x,z,y)=>[x*s,y,z*t];
   const triangle=(w,y,c,m)=>{
     quad(point(ax+w*2,bz-w,y),point(bx-w,bz-w,y),point(bx-w,az+2*w,y),null,c,m)
   };
   triangle(0,.181,0x908e7e,0);
   triangle(.42,.22,0x62864b,grass);
   triangle(1.43,.247,0xb0b979,grass);
   triangle(2.16,.271,0x50854d,grass);
   const strip=(x,z,a,b,w,c,y)=>{
     const d=Math.hypot(a-x,b-z),q=Math.atan2(t*(b-z),s*(a-x));
     box((x+a)*.5*s,(z+b)*.5*t,d,w,.148,y,c,grass,q)
   };
   strip(53,62,99,20.4,1.55,0x447547,.53);
   strip(53,62,99,62,1.48,0x497a4a,.48);
   strip(99,62,99,21,1.53,0x407040,.48);
   strip(65,60,97,31.5,.863,0xd59f4b,.583);
   strip(76,60,97,41.43,1.15,0xb64b42,.556);
   strip(85.4,60,97,49.34,1.085,0xe1b959,.476);
   const bloom=(x,z,r)=>{
     drum(x*s,z*t,.264,.634,r,r*.99,0x32593c,grass,14);
     ring(x*s,z*t,.656,0,r*.81,0xcd4440,0,14);
     ring(x*s,z*t,.675,0,r*.43,0xebaa46,0,14)
   };
   for(let j=0;j<5;j++)bloom(59+j*8.58,60.1-j*7.71,1.97);
   bloom(93.637,57.29,2.46)
 }
 function centralSquare(){
   begin('天府广场',104.0633156,30.6598726,284,198,-.025,19,460);
   mark(0,'天府广场 · 太阳神鸟','天府广场','西池看双龙喷泉，东侧台阶通往下沉广场。沿中轴北望四川科技馆。',6,0,69,[-214,13,123,0,7,-1,52],.056,.129);
   const paving=0xd3cfc3;
   // Single coplanar sheet, including the two interlocking swirls.
   quad([-130,.129,-76],[-130,.129,86],[130,.129,86],[130,.129,-76],paving,14);
   hit(0,5,260,162,-.03,.129);
   block(0,89.5,228,7,-.03,.127,paving,paver);
   for(const [r,R,c] of [[69.57,69.91,0x777f7f],[72.62,73.11,0x8b867b],[74.31,75.744,0x646e74],[75.773,76.14,cream]])
     ring(0,0,.185,r,R,c,0,172);
   for(let i=0;i<96;i++){
     const a=i*twice/96,p=pt(0,0,74.95,.189,a);
     box(p[0],p[2],1.135,.142,.184,.207,stone,0,a);
     ring(0,0,.218,74.641,74.896,i%4?0xe6b75e:cream,light,2,1,a,a+.043)
   }
   westFountain();transitCourt();
   for(const s of [-1,1]){
     for(const x of [109,119]){
       block(s*x,5,7.36,116,.09,.256,green,grass);
       for(let j=-4;j<=4;j++)tree(s*x,j*12+5,8.23+(j*j%5)*.61,x===119)
     }
     for(const t of [-1,1])parterre(s,t);
     // Keep an aisle from the north fountains to the museum.
     block(63*s,-70,73,6.85,.09,.38,0x776d67);
     box(63*s,-70,72,6.01,.381,.413,0x4b8d99,water);
     for(let z=-56;z<=74;z+=26)lampPost(s*102.3,z,7.4);
     for(let x=23;x<=79;x+=28)lampPost(s*x,79,6.5);
     for(let x=21;x<=95;x+=74){
       Avenue.segment('a1500'+((s>0?5:3)+(x>21?1:0)),()=>{
         drum(s*x,-71,.1,.75,.93,.7,0x303b35,0,10);
         drum(s*x,-71,.75,12,.64,.52,0x335448,0,12);
         diskHit(s*x,-71,.71,.08,12);
         drum(s*x,-71,12,12.95,1.16,.81,0xf3c353,light,10);
         ring(s*x,-71,12.977,0,.81,0xffd984,light,12)
       });
     }
     for(let q=0;q<=1;q++){
       const r=37.5+q*.562;
       ring(37.5*s,0,.189,r,r+.173,q?0x928577:0xffdf8a,q?0:bronze,86,1,
         s<0?0:Math.PI,s<0?Math.PI:twice)
     }
     for(const z of [-75.26,85.15])box(s*64.66,z,128.7,.48,.135,.23,stone);
     box(129.47*s,5,.51,159,.135,.23,stone)
   }
   drum(0,0,.142,.448,9.48,8.932,0x425459,0,64);
   drum(0,0,.45,.788,8.92,7.78,0x6ea2a4,mirrorGlass,64);
   diskHit(0,0,9.318,.11,.45);diskHit(0,0,7.98,.45,.823);
   sunDisk(0,0,.816,7.74);
   fine(()=>{
     for(let i=0;i<48;i++){
       const a=twice*i/48;
       rod(pt(0,0,8.931,.471,a),pt(0,0,7.734,.812,a+.069),.041,cream)
     }
     for(const s of [-1,1]){
       for(let i=0;i<16;i++){
         const x=s*(31+i*4.15);
         fountain([x,.435,-72.1],[x,.435,-67.9],1.5+1.26*(i%3));
         if(i%4===0)fountain([x,.46,-71.9],[x+s*9,.46,-68],6.8,.079)
       }
       for(let j=0;j<4;j++){
         const x=s*95,z=-11+j*6.86;
         block(x,z,1.03,4,.136,.62,stone);
         for(let i=-2;i<=2;i++)box(x+i*.19,z,.16,3.89,.62,.73,0x89523b);
         box(x+s*.412,z,.127,3.914,.73,1.12,0x82523a)
       }
       for(let i=0;i<21;i++){
         const z=-59+i*6.353;
         box(s*114.12,z,.226,2.21,.154,.184,cream,whiteLight)
       }
     }
     for(let i=0;i<72;i++){
       const a=twice*i/72,p=pt(0,0,72.02,.129,a);
       box(p[0],p[2],.36,.23,.141,.207,cream,whiteLight,a)
     }
   })
 }
 function scienceHall(){
   begin('四川科技馆',104.0633057,30.6624898,146,111,-.023,39,580);
   mark(1,'四川科技馆 · 原四川省展览馆','四川科技馆','天府广场北侧，面向红色柱廊。沿台阶走近正门。',15,0,101,[26,127,25,0,14,42,53],.296,.097);
   block(0,82.8,115,45,-.025,.097,0xd4c5ae,paver);
   Avenue.segment('a15010',()=>{
     block(0,-9,111,81,-.07,24,0xe0c6a3);
     box(0,-9,112,82,24,24.72,0x665f5c);
     block(0,36.16,59,9.2,0,22.84,0x394754,mirrorGlass);
     block(0,40.7,132.4,22.4,22.74,29.95,0xe4c59b);
     box(0,40,134,24.92,29.96,30.51,0xa44e3d);
     box(0,40,135,25.6,30.5,30.97,0x5c514a);
     for(const s of [-1,1]){
       block(s*48,40.64,37,21.6,-.08,23,0xdfc6a3);
       for(const x of [30.12,62.4]){
         block(x*s,50.9,5.5,5.5,0,31.66,0xeace9a);
         box(x*s,50.9,5.68,5.66,31.65,32.78,red)
       }
       for(let j=0;j<11;j++)tree(s*67,j*8-40,9.1+(j%3),true)
     }
     // The ten red shafts stand free of the recessed curtain wall.
     for(let i=0;i<10;i++){
       const x=(i-4.5)*5.72;
       drum(x,51,.8,2.25,1.07,1.045,0x623933,0,12);
       drum(x,51,2.25,20.72,.99,.86,0xac533e,0,16);
       drum(x,51,20.72,22.65,.92,1.16,cream,0,16);
       diskHit(x,51,1.04,.8,22.68)
     }
     for(let i=0;i<6;i++)block(0,60-i*.95,54.8,.961,0,.18*(i+1),i%2?0xb3ab9c:0x928679);
     block(0,47.9,55.3,13.74,-.07,1.08,0xaa9e89,paver);
     box(0,52.35,130,1.9,22.35,23.57,red);
     box(0,53.29,130,.14,22.5,22.78,lamp,light);
     for(let j=-10;j<=10;j++){
       if(Math.abs(j)===5||Math.abs(j)===10)continue;
       const x=j*5.88;
       box(x,52.04,3.68,.38,24.1,29.15,glass,pane);
       if(Math.abs(j)>5)for(let y=2;y<21;y+=5.2)box(x,51.52,3.43,.36,y,y+3.6,glass,pane)
     }
     sign('四川科技馆',0,34.45,51.74,40,5.68,0xf15639);
     sign('SICHUAN SCIENCE AND TECHNOLOGY MUSEUM',0,31.51,51.75,42,1.22,0xee6747);
     fine(()=>{
       for(let j=-7;j<=7;j++){
         const x=j*3.71;
         box(x,40.89,.14,.18,1.08,22.63,0xaba59b);
         if(Math.abs(j)<6){
           box(x,41.04,3.39,.21,1.12,4.8,0x284854,pane);
           box(x+.32,41.21,.07,.08,1.88,2.64,lamp,bronze)
         }
       }
       for(let j=0;j<5;j++)box(0,40.94,55.1,.126,4.87+j*3.5,5.06+j*3.5,0xa49778);
       for(let j=0;j<10;j++){
         const x=(j-4.5)*5.72;
         drum(x,51,2.23,2.42,1.05,1.06,gold,bronze,16);
         drum(x,51,22.04,22.26,1.27,1.28,lamp,light,16)
       }
       for(let i=-4;i<=4;i++)box(i*4.74,51.29,.084,.104,30.98,36.29,0x504a43);
       for(let z=65;z<=99;z+=8)box(0,z,105,.27,.103,.116,0x7b7467);
       for(let x=-52;x<=52;x+=8)box(x,82,.23,40,.118,.131,0x7b7467)
     });
   });
   // Plain stone spire on a red plinth.
   begin('科技馆前庭',104.0633057,30.661272,79,63,-.023,29);
   block(0,0,70,48,-.07,1.2,0x688347);
   Avenue.segment('a15011',()=>{
     block(0,0,62,40,1.2,5.8,0x9b4839);
     box(0,0,63,41,5.7,5.91,0xa66a53,bronze);
     block(0,0,9.1,9.1,5.8,13.6,0x8c433d);
     drum(0,0,13.6,26.4,3.28,1.2,0xfffcf0,0,4,1,true,Math.PI/4);
     diskHit(0,0,2.7,13.6,26.4);
   });
   for(const s of [-1,1])for(let j=-1;j<=1;j++)lampPost(s*37.3,j*16,7.5)
 }
 function cityMuseum(){
   begin('成都博物馆',104.0611267,30.659669,54,164,-.01,47);
   mark(2,'成都博物馆 · 天府广场西','成都博物馆','从广场西侧望向折叠铜幕墙与玻璃门厅。',19,123,-11,[119,81,42,0,19,1,54],.22,.129);
   Avenue.segment('a15012',()=>{
     block(-12,0,27,154,0,46.8,0x9d8058);
     block(7,0,13.9,153,0,45.1,0x466276,mirrorGlass);
     // Faceted copper veil, with a diagonal cut leading to the glass lobby.
     const rows=[[-78,20,0],[-54,24,0],[-21,21,0],[-17,19,33],[18,25,25],[41,25,0],[78,20,0]];
     for(let j=0;j<rows.length-1;j++){
       const [z,x,h]=rows[j],[Z,X,H]=rows[j+1];
       const a=[x,h,z],b=[X,H,Z],c=[X+1.06,46.84,Z],d=[x+1.06,46.84,z];
       quad(a,b,c,null,j%2?0xb29363:0x9d845c,bronze);
       quad(a,c,d,null,j%2?0xc4a477:0xb79868,bronze);
       quad(a,[13.8,h,z],[13.8,H,Z],b,0x846646);
       quad(d,c,[.9,46.8,Z],[.9,46.8,z],0x977854);
       if(j===0||j===5)quad(a,d,[.9,46.8,z],[.9,0,z],0x977854);
       hit((x+14)*.5,(z+Z)*.5,x-12.5,Z-z,Math.max(h,H),46.85);
       fine(()=>{
         for(let k=1;k<21;k++){
           const t=k/21,l=z+t*(Z-z),u=x+t*(X-x),y=h+t*(H-h);
           rod([u+.045,y,l],[u+1.12,46.84,l],.084,0xdec594,bronze,3)
         }
         rod(a,c,.175,0x6d5741);
         rod(a,b,.21,lamp,light);
         rod(d,c,.21,lamp,light)
       })
     }
     block(22,-43,3.8,39,-.07,2.2,0xb4ac98);
     sign('成都博物馆',24.02,1.24,-43,14,1.53,0x7f551e,-Math.PI/2);
     sign('CHENGDU MUSEUM',24.02,1.22,-56,10,.86,0x7f551e,-Math.PI/2);
     for(let j=0;j<6;j++)block(27-j*.96,4,.98,41,0,.175*(j+1),0xaaa292);
     block(17.8,4,7.9,41,0,1.05,stone);
     fine(()=>{
       for(let i=-5;i<=5;i++)box(14,4+i*3.9,.34,.14,1.06,26,0x9bacb2);
       for(let y=5;y<25;y+=4.4)box(14,4,.31,41,y,y+.18,0x9bacb2)
     })
   });
 }
