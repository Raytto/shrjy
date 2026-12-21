 // South Station and the infill between the existing avenue stops.
 // Local x is east, local z south. Reduced frontages leave room for
 // entrances, existing landmarks and the actual drivable ramps.
 // See tests/tianfu.md for data provenance, measured vs inferred heights.
 function* tianfuSpine(){
   const blocks=[
     [50,'航天科技大厦',-826,-12389,88,51,-.01,170,-1,0,'航天科技大厦','从临街门廊抬头看，浅色竖框一直伸到玻璃塔冠。',[-217,130,110,0,0,83,54]],
     [51,'四川大学华西口腔医院',-944,-11277,31,73,-.02,52,1,-5,'华西口腔','人民南路西边的白色门诊楼，玻璃转角朝向华西坝。',[118,64,45,0,0,21,49]],
     [52,'国航世纪中心 · A 座',-744,-8406,69,101,-.026,103,-1,0,'国航中心 A','从人民南路向东看，路口两侧的双楼之间留着一条斜街。',[-153,112,78,0,-16,47,49]],
     [53,'成都首座万丽酒店',-858,-7921,52,79,-.28,112,1,0,'首座万丽','过人南立交往南，路西圆角的暖色高楼就在南站桥头。',[132,118,62,0,0,52,49]],
     [54,'成都苏宁广场',-887,-6735,133,156,-.02,42,1,0,'苏宁广场','沿弧形橱窗绕到南门，隔着天府大道能看到对面的塔楼。',[203,161,95,0,0,16,48]],
     [55,'大鼎世纪广场',-646,-6719,145,153,-.02,84,-1,-6,'大鼎世纪','三座短塔围着内街，朝南可看天府立交的匝道。',[-219,-162,123,0,0,38,48]],
     [56,'四川投资大厦',-626,-5800,81,64,-.03,96,-1,0,'四川投资大厦','两幢并排的楼体之间是一条窄院，西头对着天府大道。',[-164,98,71,0,0,43,50]],
     [57,'四川银行办公大楼',-616,-5134,62,76,-.02,109,-1,0,'四川银行','从金融城向北，深色窗带和红色檐口在大道东侧。',[-168,-95,69,0,0,54,52]],
     [58,'华阳站西 · 檐廊广场',-616,4168,118,145,-.03,45,1,0,'檐廊广场','从华阳站往西，穿过前庭树阵，沿着浅色长廊走到广场。',[185,-137,76,-6,-22,18,48]],
     [59,'广都鑫中心',-574,4625,93,233,.2,103,1,0,'广都鑫中心','沿斜街穿过住宅楼下的商铺，往南就是海昌路。',[246,171,137,0,0,42,51]],
     [60,'牧华路北 · 退台高楼',-315,5539,109,138,-.027,164,-1,0,'牧华路北','从立交向北看，银灰色楼板在塔顶一级级向后退。',[-222,169,107,0,0,77,54]],
     [61,'成都湾悦城',-550,6715,98,239,-.026,86,1,0,'湾悦城','广福站西侧，浅绿色弧幕绕过南门，楼顶种着树。',[255,207,123,0,9,33,51]],
     [62,'麓湖 · 艺展中心',-514,8183,106,150,-.026,46,1,8,'麓湖艺展中心','沿红砂色折墙往西走，深色尖塔脚下便是湖湾。',[165,120,64,-25,26,16,52]],
     [63,'麓湖 · 漂浮总部',-725,8118,139,176,.01,38,1,0,'漂浮总部','从临湖的入口穿过格栅，沿中间的小路可连走三个院子。',[219,154,131,39,15,11,52]],
     [64,'蔚蓝卡地亚中心',-669,10722,377,153,-.08,248.8,1,0,'蔚蓝卡地亚','双燕路北侧，三座银色高塔从花园城的裙楼后升起。',[394,264,193,14,-34,113,55]],
     [65,'天投国际商务中心',-94,13324,248,148,0,275,-1,0,'天投国际','从广州路立交往东看，塔冠像向上绽开的芝麻花。',[-340,282,183,0,0,131,60]],
     [66,'兴隆湖 · 财富大厦',187,14623,98,75,0,232,-1,0,'财富大厦','兴隆湖站旁，春笋形的塔楼自水滴形裙楼拔起。',[-306,174,164,0,0,110,59]],
     [67,'国航世纪中心 · B 座',-720,-8505,75,47,.07,103,-1,0,'国航中心 B','从北楼的雨棚沿街向南走，隔着小路就是 A 座。',[-149,96,71,0,0,46,49]]
   ];
   for(const [id,name,x,z,w,d,a,h,side,v,short,hint,camera] of blocks){
     place(id,name,x,z,w,d,a,h,635,h>160?3650:2510);
     front=side;
     pinSite(short,hint,front*(w/2-2.1),v,camera,h>120?.24:.15);
     // Keep this plaza clear at the mark. Facade ornaments and their
     // own canopies belong to the same destructible unit as the shell.
     walk(0,0,w-.12,d-.12,id===62?0xb5937d:0xc0b9af);
     if(id!==63)fine(()=>{
       for(const end of [-1,1]){
         const x=front*(w/2-3.87);
         pocket(x,end*(d/2-7),1.84,5.6+(id%4)*.63,id+end);
         lampPost(front*(w/2-1.12),end*(d/2-11),5.4)
       }
     });
     switch(id){
       case 50:aerospace();break;
       case 51:dental();break;
       case 52:case 67:airChina(id===52);break;
       case 53:renaissance();break;
       case 54:shopping();break;
       case 55:dading();break;
       case 56:investment();break;
       case 57:bank();break;
       case 58:colonnade();break;
       case 59:guangdu();break;
       case 60:cascade();break;
       case 61:yueMall();break;
       case 62:artMuseum();break;
       case 63:courtyards();break;
       case 64:cartier();break;
       case 65:businessCentre();break;
       case 66:bamboo();break
     }
     yield
   }
   stationBridge();yield;
   // Sweep a closed polyline in plan. Top rings can be displaced or
   // scaled independently for sloping crowns. Callers define the touch
   // volume explicitly for raked surfaces and recesses.
   function sweep(a,b,col,m,roof=0){
     const centre=[0,0,0];
     if(roof)for(const p of b)for(let k=0;k<3;k++)centre[k]+=p[k]/b.length;
     for(let j=0;j<a.length;j++){
       const i=(j+1)%a.length;
       quad(a[j],b[j],b[i],a[i],col,m);
       if(roof)quad(b[j],centre,b[i],null,roof)
     }
   }
   function loop(x,z,w,d,r,y){
     return fillet(x,z,w,d,r).map(([u,v])=>[u,y,v])
   }
   // Aluminium fins cast a real shadow at car height. Use a single quad
   // per blade in the distance and a lit edge at the two end posts.
   function fins(x,z,w,d,y,h,n,tint,depth=.53){
     for(const s of [-1,1])for(let j=0;j<=n;j++){
       const k=j/n-.5,a=x+w*k,b=z+s*d/2,p=x+s*w/2,q=z+d*k;
       quad([a,y,b],[a,h,b],[a,h,b+s*depth],[a,y,b+s*depth],tint,bronze);
       quad([p,y,q],[p,h,q],[p+s*depth,h,q],[p+s*depth,y,q],tint,bronze)
     }
   }
   function porch(x,z,w,d,y,c=0xd7c7a6){
     arcade(x,z,w,d,y,front,3.67,c);
     fine(()=>{
       const edge=x+front*(w*.5+.27),span=min(19,d*.62);
       for(let i=-2;i<=2;i++)box(edge,z+i*span/4,.15,.15,.12,y-.12,0x322f2e);
       for(const f of [-1,1])box(edge,z+f*1.16,.28,.13,1.01,1.91,gold,bronze)
     })
   }
   function aerospace(){
     section(()=>{
       roundBlock(2,0,73,41,3,0,14,0x50606b,office);
       porch(2,0,73,41,5.75);
       block(1,0,69,32,14,156,0x53748b,office);
       block(-5,0,54,32.9,156,166,0x365567,mirrorGlass);
       block(5,0,52,18,166,170,ash);
       for(const s of [-1,1]){
         box(-24,s*16.26,11,1.01,14,167,0xbed2ce,marble);
         box(29,s*16.2,3,.85,14,162,0xcad2d1,bronze);
         box(-32.1,16.26*s,1.6,1.72,14,168,silver,bronze);
         pin(-32,16.26*s,168,1.65)
       }
       for(const y of [18,78,139,156,165])rim(-5,0,55,33,y,.56,silver,y>140?whiteLight:bronze);
       fine(()=>{
         fins(1,0,69,32,14,156,18,silver,.81);
         screen('航天科技',-35,10.3,0,9.4,1.62,half,carbon,cream)
       })
     })
   }
   function dental(){
     section(()=>{
       block(-3,0,22,62,0,11.5,0xd7cfc3,marble);
       block(-4,-5,20,48,11.5,48,0xe1d6bf,marble);
       block(-4,18,21,17,11.5,43,0x547081,office);
       box(6.33,1,1.4,8,10.72,48.4,0xe1d2bf);
       block(-6,-17,13,15,48,52,0x9e998f,marble);
       for(const s of [-1,1])box(5,17+7*s,3.42,.66,11,43.3,silver,bronze);
       porch(-3,-5,22,61,4.27);
       fine(()=>{
         screen('华西口腔',8.42,8.66,-5,12,2,-half,cream,0xc52827);
         for(const [i,l] of [...'华西口腔医院'].entries())
           sign(l,7.13,44-i*4.32,1,3.6,3.45,0xf03529,-half)
       })
     })
   }
   function airChina(a){
     section(()=>{
       const x=a?2:1,z=a?0:1,w=a?46:59,d=a?61:35;
       roundBlock(x,z,w+4,d+3,3.5,0,12,0xa79278,marble);
       porch(x,z,w+4,d,4.93);
       roundBlock(x,z,w,d,5.4,12,99,0x526674,office);
       block(x,z,w*.75,d*.71,99,103,0x636a6d);
       for(const s of [-1,1]){
         const p=x+s*(w*.5-.52);
         box(p,z+a*7,1.82,8.8,10.25,102,0xb5aa94,bronze);
         box(p+s*.98,z+a*7,.15,.93,12,102,0xeec983,light);
         pin(p,z+a*7,102,1.45)
       }
       fine(()=>{
         for(let j=0;j<5;j++){
           const y=12+j*20.8;
           shell(fillet(x,z,w+1,d+1,5.8),y,y+.59,0xd8d5cc,bronze,ash)
         }
       })
     })
   }
   function renaissance(){
     section(()=>{
       roundBlock(-3,0,33,67,7.21,0,13,0x815943,marble);
       porch(-3,0,33,67,5.2);
       block(-7,0,21,55,13,106,0x6d5143,marble);
       drum(1,16,13,109,12.2,12.2,0x535d64,office,16);
       diskHit(1,16,12.2,13,109);
       block(3,-7,6.9,22,13,112,0x443c3d,bronze);
       box(6.51,-7,.32,5.28,13.24,105,carbon);
       fine(()=>{
         for(let y=16;y<108;y+=3.52)drum(1,16,y,y+.46,12.31,12.31,0xcbac8c,bronze,16,1,false);
         for(const [i,l] of [...'首座万丽'].entries())sign(l,6.74,99-6.38*i,-7,4.57,5,cream,-half)
       })
     })
   }
   function shopping(){
     section(()=>{
       roundBlock(-1,0,110,139,15,0,8,0x36505d,office);
       roundBlock(-1,0,114,144,17,8,29,0xc6c2b0,236);
       roundBlock(-19,0,61,108,11,29,34,0x929391);
       block(-19,-22,25,41,34,42,0x64717b,office);
       for(const y of [8,28.5])shell(fillet(-1,0,115.5,145.5,17.6),y,y+.71,silver,whiteLight);
       porch(-1,0,110,65,5.73);
       for(const v of [-1,1]){
         box(56.13,35*v,.51,21,9,26,0x313b45);
         for(let i=-2;i<=2;i++)box(56.46,35*v+i*3.92,.55,2,12-1.45*i,22-1.45*i,
           [0xd5794d,0xfdc276,0xb5e9d7,0x5490a0,0x46697c][2+i],light)
       }
       fine(()=>{
         screen('成都苏宁广场',56.5,17.42,0,19,3.31,-half,0x493d35,cream);
         for(let i=-10;i<=10;i++)box(54.25,5.13*i,.41,.38,.06,7.84,0xb69b76,bronze)
       })
     })
   }
   function dading(){
     for(const [x,z,w,d,h] of [[-31,8,30,66,78],[28,-42,42,49,75],[28,36,62,30,84]]){
       section(()=>{
         roundBlock(x,z,w+7,d+8,5.5,0,13.7,0x574f4b,office);
         roundBlock(x,z,w,d,4.3,13.7,h-2,0x637987,office);
         block(x,z,w*.7,d*.69,h-2,h,0x928979);
         for(const s of [-1,1]){
           box(x+s*w/2,z-1,1.78,d*.24,9,h-.67,0xa78258,236);
           const q=x+s*(w/2+.92);
           box(q,z-1,.21,.31,13,h-.77,0xe4bd78,light)
         }
         if(x<0){
           porch(x,z-12,w+7,d+8,5.1);
           // Stagger planted facade panels among bronze pilasters.
           for(let j=0;j<10;j++)for(let k=-1;k<=1;k++)
             box(x-w/2-.55,z+8.23*k,1.4,8.1,15+j*5.8,20.6+j*5.8,
               [0x517443,0x91a550,0x799048,0x43684a][(j*3+k+4)%4],grass)
         }
         fine(()=>fins(x,z,w-7,d,15,h-2,7,linen))
       })
     }
   }
   function investment(){
     for(const s of [-1,1])section(()=>{
       const z=16*s;
       glassStack(2,z,68,24,0,94,0x73787b,office,0xc7b497);
       fine(()=>{
         for(let j=0;j<6;j++)rim(2,z,68,24,5+j*15.7,.68,0xbfad99,bronze);
         porch(2,z,68,24,5.1)
       })
     })
   }
   function bank(){
     section(()=>{
       block(3,0,48,57,0,17,0x2c353d,office);
       block(3,-8,48,39,17,98,0x405260,office);
       block(3,20,48,17,44,98,0x435668,office);
       block(21,20,11,17,17,44,0x87383a,marble);
       block(3,0,48,57,98,109,0x424044,bronze);
       box(3,11.67,48.6,1.57,17,44,0xdf2824);
       box(15.48,20,.95,17,17,44,0xd52b23);
       box(3,20,48,17,43,44,0xef2d24);
       box(-21.22,0,.51,58,16.69,17.21,0xef3126,light);
       porch(3,0,48,57,5.7);
       fine(()=>{
         screen('SCB  四川银行',3,103.6,29,28.1,3.87,0,0x3f3f45,cream);
         for(let y=21;y<98;y+=3.96)box(-21.24,y<44?-8:0,.52,y<44?39:57,y,y+.58,ash,bronze)
       })
     })
   }
   function colonnade(){
     section(()=>{
       block(-7,-31,83,53,0,12,0xb6a99a,marble);
       block(-13,-37,68,34,12,41,0xbeb7aa,lattice);
       block(-13,-37,54,18,41,45,0x8a9394);
       box(21,-37,1.42,13,12,43,0x506578,office);
       rim(-13,-37,68,34,40,1.34,0x85776a,bronze);
       porch(-7,-31,83,53,5.23);
       // A continuous street-facing arcade, without a placard or crest.
       fine(()=>{
         box(34.73,-31,.42,51.8,10.68,11.3,cream);
         for(let z=-55;z<=-7;z+=6)box(34.74,z,.44,.42,5.46,10.7,linen)
       })
     });
     section(()=>{
       block(-20,29,58,45,0,17,0x858d8f,office);
       block(-26,29,46,45,17,23,0xd0cbc1,marble);
       for(const z of [11,19,27,35,43])box(9.31,z,1.5,1.9,0,19,silver,bronze)
     });
     lawn(31,30,37,46);
     fine(()=>{
       hedgeLine(18,10,18,49,6,7.1);
       hedgeLine(45,10,45,49,6,6);
       for(let k=0;k<4;k++)pocket(45,-13-k*12,2.34,6.6,k)
     })
   }
   function guangdu(){
     for(const z of [-77,0,77])section(()=>{
       block(-3,z,72,49,0,9.1,0x997b60,marble);
       block(-13,z-4,39,33,9.1,99,0xb19d89,balcony);
       block(15,z+4,21,29,9.1,90,0xc0ad9c,balcony);
       for(const [x,v,w,d,h] of [[-13,z-4,39,33,99],[15,z+4,21,29,90]]){
         block(x,v,w*.55,d*.61,h,h+4,0x796e65);
         rim(x,v,w,d,h-2,.98,0x735f4b,bronze);
         for(const s of [-1,1])box(x+w*.5*s,v,1.55,d*.38,9,h,0x6d5f53,marble)
       }
       fine(()=>{
         for(let j=-3;j<=3;j++){
           box(33.1,z+j*6,1.2,5.43,.1,4.29,0x46626c,office);
           box(33.96,z+j*6,2.55,5.85,4.03,4.32,[0x934333,0x506156,0xaa7846][(j+3)%3])
         }
         for(let y=12;y<90;y+=6.36)for(const s of [-1,1]){
           box(-13,z-4+16.63*s,38.7,1.56,y,y+.43,linen);
           box(15,z+4+14.59*s,20.78,1.03,y,y+.52,cream)
         }
       })
     });
     fine(()=>{
       for(let z=-91;z<=91;z+=13)pocket(39,z+6.5,1.79,7.8,round(z/13)+7)
     })
   }
   function cascade(){
     // 11:16. The lower, projecting floor bands form a continuous blade.
     // Above the upper setback they retreat, exposing a sloped glass cap.
     section(()=>{
       roundBlock(0,0,72,89,10,0,10,0x526373,office);
       roundBlock(-11,0,44,53,7.3,10,145,0x586479,office);
       porch(0,0,72,89,5.12);
       for(let i=0;i<4;i++){
         const x=-11+1.65*i,y=145+3.81*i,w=43-3.53*i,d=52-2.48*i;
         roundBlock(x,0,w,d,6.5,y,y+3.82,0x5b7589,office);
         shell(fillet(x,0,w+1.4,d+1.4,6.7),y,y+.75,0xbac2ca,bronze)
       }
       const a=loop(-6,0,31.6,43.7,6,160);
       sweep(a,a.map(([x,y,z])=>[x,161.9-.073*z-.021*(x+6),z]),0x7992a6,mirrorGlass,silver);
       hit(-6,0,28,41,160,163.5);
       for(let j=0;j<35;j++){
         const y=10+j*3.84,w=48-.05*j,d=56.8-.036*j;
         const a=loop(-11,0,w,d,7.7,y);
         // Floors are hollow edge ribbons, not solid overlapping boxes.
         sweep(a,a.map(([x,h,z])=>[x,h+(j<8?1.39:.94),z]),j<8?0xd3cfc7:0xbcc3c9,bronze);
         fine(()=>{
           const b=loop(-11,0,43.92,52.95,7.3,y+.086);
           sweep(b,a,0x494b51,0)
         })
       }
       box(-33.65,-14,.67,6.6,10,145,0x5c6876,office)
     });
     lawn(12,52,68,11);
     hedgeLine(-26,52,43,52,8,8.4)
   }
   function yueMall(){
     section(()=>{
       roundBlock(-2,0,79,220,21,0,9,0x364a51,office);
       roundBlock(-2,0,84,224,23,9,32,0x79b7af,236);
       // Thin white lines wrap the same circular fillets as the mesh.
       for(const y of [8.78,31.7])shell(fillet(-2,0,85,224.7,23.4),y,y+.89,silver,whiteLight);
       for(const z of [-67,0,67])porch(-2,z,79,35,5.04,0x897d63);
       const x=-15,z=70;
       drum(x,z,32.57,84,19,19,0x334953,office,20,1.12);
       hit(x,z,38,42.56,32,84,0,true);
       drum(x,z,84,86,19.16,19.16,0xe1ded4,bronze,20,1.12);
       hit(x,z,37,41,84,86,0,true);
       for(let j=0;j<32;j++){
         const a=twice*j/32;
         box(x+19.2*cos(a),z+21.45*sin(a),.73,.51,32.12,85,silver,bronze,a)
       }
       fine(()=>{
         // Planters stay on the visible roof. Avoid adding street tree
         // collisions at y=0 through a shop or floating after destruction.
         for(let j=-4;j<=4;j++)for(const u of [-28,24]){
           const v=-23+j*17;
           box(u,v,9,12,32.27,33.43,ash);
           box(u,v,8.51,11.48,33.43,33.82,0x608251,grass);
           drum(u,v,33.82,35.86,.24,.14,0x6e5237,0,5);
           drum(u,v,34.87,36.62,1.32,2.97,0x47684d,grass,7);
           drum(u,v,36.62,39.3,2.97,.56,0x69965b,grass,7)
         }
         screen('湾悦城',-1,18.13,112.41,26,5.27,0,0xf6c055,0x372a21);
         for(let j=-8;j<=8;j++){
           box(37.45,10*j,.49,.51,.16,8.59,silver,bronze);
           const height=16.25+2.9*cos(j*.57);
           box(40.27,10*j,.37,1.02,9.63,height,0xafcec2,bronze);
           box(40.27,10*j,.37,1.02,height+.27,31.24,0x96b7ba,bronze)
         }
       })
     });
     lawn(44.32,-55,3.24,79);
     lawn(44.32,54,3.24,79);
     fine(()=>{
       for(const end of [-1,1]){
         hedgeLine(44,19*end,44,94*end,7,6.1,true);
         for(let j=0;j<5;j++)pocket(-30+j*15,end*116,1.76,6.76+cos(j),j+3)
       }
     })
   }
   function artMuseum(){
     // 10:34. Red sandstone galleries curl around a small open court.
     // Each pitched plane is a separate facet, anchored into its wall.
     const rose=0xae5958,deep=0x71393e,dark=0x232832;
     function hall(x,z,w,d,y,lift,skew,paint){
       const a=skew;
       section(()=>{
         block(x,z,w,d,0,y,paint,237,a);
         const up=(u,v,h)=>[x+cos(a)*u-sin(a)*v,h,z+cos(a)*v+sin(a)*u];
         const e=w/2+.26,f=d/2+.26;
         const p=up(-e,-f,y-.24),q=up(e,-f,y-.24),r=up(e,f,y-.24),s=up(-e,f,y-.24);
         const h=up(-e*.57,-f,y+lift),k=up(e*.28,f,y+lift*.58);
         quad(p,s,k,h,0x9c4549,237);quad(h,k,r,q,0xb96160,237);
         quad(p,h,q,null,deep);quad(s,r,k,null,deep);
         rod(h,k,.23,0xe2947d,bronze);
         hit(x,z,w*.72,d,y,y+lift*.58,a);
         fine(()=>{
           const edge=up(e,0,0);
           const between=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f);
           // Narrow standing seams follow the two sloping roof planes.
           for(let i=1;i<11;i++){
             const a=between(h,q,i/11),b=between(k,r,i/11);
             a[1]+=.045;b[1]+=.045;
             rod(a,b,.061,0xd18070,bronze)
           }
           if(z===-4)screen('麓湖艺展中心',35.37,3.67,-5,12.24,1.75,-half-.09,deep,cream);
           box(edge[0],edge[2],.38,d*.77,.65,y*.63,0x263d47,mirrorGlass,a);
           for(let j=-6;j<=6;j++){
             const fin=up(e+.25,d*j*.057,0);
             box(fin[0],fin[2],.28,.22,y*.66,y-.26,0xcd7770,237,a)
           }
           const sill=up(e+.39,0,0);
           box(sill[0],sill[2],1.18,d*.78,y*.63,y*.65,0xe4927c,bronze,a);
           for(const u of [-.28,0,.28]){
             const col=up(e+.21,d*u,0);
             box(col[0],col[2],.15,.22,.44,y*.66,ash,bronze,a)
           }
         })
       })
     }
     hall(-8,-39,62,27,8,6,.32,rose);
     hall(24,-4,21,43,12,5,-.09,0xb86150);
     hall(9,39,48,30,14,7,.21,0xa64540);
     section(()=>{
       const lower=[[-41,0,20],[-26,0,14],[-16,0,29],[-38,0,42]];
       const tip=[[-38,46,23],[-31,44,21],[-28,42,27],[-36,43,33]];
       sweep(lower,tip,dark,0,slate);
       for(let j=0;j<7;j++){
         const t=j/7;
         hit(-30-3*t,28-1.9*t,17-9*t,18-9*t,6*j,6*(j+1),-.39)
       }
       // Use vertical cladding at the foot of the shard as the contact
       // frontage. The crown itself tapers independently on four sides.
       block(-31,28,16,16,0,6.24,dark,0,-.39);
       fine(()=>{
         for(let j=0;j<4;j++)rod(lower[j],tip[j],.31,0x4d5761,bronze);
         box(-30,32.3,3.4,1,39.77,40.49,0xffd282,light)
       })
     });
     lawn(-22,-1,38,21);
     lawn(43,-39,7,44);lawn(43,47,7,37);
     lawn(-1,65,59,8);lawn(-3,-68,62,7.1);
     lawn(-47,-9,6,90);
     fine(()=>{
       hedgeLine(-38,-4,-9,-4,5,6.56,true);
       for(const side of [-1,1]){
         const v=side===1?65:-68;
         for(let j=0;j<6;j++)pocket(-25+9.8*j,v,2.55,7.4+sin(j),j+4);
         for(let j=0;j<4;j++){
           const z=side*(j*9.5+(side>0?32:27));
           pocket(43,z,2.52,6.8+.83*sin(j+side),j+5);
           rest(38.68,z,half)
         }
       }
       hedgeLine(-47,-49,-47,31,9,8.6);
       for(let i=0;i<6;i++)curb(36.7+i*1.2,4,.78,10.62)
     })
   }
   function courtyards(){
     // Eleven pavilions, three open courts, and a continuous north-south
     // walk. Each deep colonnade stands in front of a recessed glass box.
     lawn(-1,0,33,160);
     walk(0,0,8,170,0xdbcdb7);
     fine(()=>{
       for(const f of [-1,1])for(const u of [-1,1])
         hedgeLine(f*65,11*u,f*65,78*u,7,6.76,true)
     });
     for(let i=0;i<3;i++){
       const z=(i-1)*55;
       walk(0,z,136,9,0xe8d8bd);
       for(const s of [-1,1]){
         for(const j of [-1,1]){
           if(i===1&&s===1&&j===-1)continue;
           const x=s*(i===1?43:40),v=z+j*15,h=20+4*((i+1+s+2*j+5)%5);
           section(()=>{
             block(x,v,37,16,0,h,0x38586b,office);
             block(x,v,38.66,17.82,h,h+1.3,0xd9d2bc);
             box(x,v,39.4,18.6,h+1.16,h+1.64,0x7e886c,grass);
             for(const k of [-1,1]){
               box(x+k*19.56,v,1.22,18.4,.15,h+1.5,0x999486,bronze);
               box(x,v+8.88*k,39.6,.69,4.29,h-.75,0x66797e,mirrorGlass)
             }
             fine(()=>{
               for(let u=-4;u<=4;u++)for(const k of [-1,1])
                 box(x+u*4.8,v+9.28*k,.54,1.58,.1,h+1.7,0xddd7bd,bronze);
               for(let y=4.2;y<h;y+=4.61)box(x,v,40.33,20.31,y,y+.47,0xd7cfb5,bronze)
             })
           })
         }
         fine(()=>pocket(s*11,z+11*s,2.63,7.47,i+2+s))
       }
     }
   }
   function cartier(){
     // The central opening and the setbacks are real negative space
     // between the towers. Narrow fluted sails carry the skyline.
     for(const [x,z,h,s] of [[-85,-21,216.2,-1],[14,-34,248.8,1],[120,12,236.6,1]]){
       section(()=>{
         roundBlock(x,z,68,58,12,0,16.7,0x657785,office);
         roundBlock(x,z,47,37,9,16.7,h-13,0x89929c,office);
         const b=loop(x,z,47,37,9,h-13);
         const t=b.map(([u,,v])=>[u,h-4.6-.164*(u-x)*s,v]);
         sweep(b,t,0x677480,mirrorGlass,ash);
         hit(x,z,41,33,h-13,h-4.6);
         const blade=(j,side,y)=>{
           const t=j/12,a=(t-.5)*1.09;
           return [x+45*sin(a),y,z+side*(19+42*(cos(a)-.89))]
         };
         for(const k of [-1,1]){
           for(let i=0;i<12;i++){
             const y=16.67,H=j=>h-4-.58*(j-6)*s;
             const a=blade(i,k,y),b=blade(i+1,k,y),A=blade(i,k,H(i)),B=blade(i+1,k,H(i+1));
             quad(a,A,B,b,i>9?0x6b7987:0xa4a9af,office);
             rod(A,B,.34,0xd1d9e1,whiteLight);
             fine(()=>rod(a,A,i%4===0?.44:.24,silver,bronze))
           }
           box(x+22.8*k,z,1.71,15.7,14,h-6,0xc9cbd3,bronze);
           box(x+23.71*k,z-.2,.16,1.66,18,h-6,0xa8dcff,whiteLight)
         }
         pin(x-18*s,z,h-2,1.87);
         if(x>0)porch(x,z,68,58,6.1)
       })
     }
     section(()=>{
       roundBlock(-22,42,97,44,18,0,18,0x70695e,office);
       roundBlock(-24,42,88,41,17,18,60,0xb6b2aa,236);
       shell(fillet(-24,42,89,42,17.2),59,60.42,silver,whiteLight)
     });
     lawn(-153,4,42,109);
     fine(()=>{
       hedgeLine(-153,-46,-153,40,9,8.46);
       hedgeLine(165,-58,165,58,12,7.44)
     })
   }
   function businessCentre(){
     // Guangzhou Road crossing. The crown grows from four inset rings
     // with a dark, ventilated band beneath each offset silver cap.
     section(()=>{
       roundBlock(-72,-14,73,82,5.5,0,16,0x514d44,office);
       block(-72,-14,56,53,16,184,0x51677b,office);
       porch(-72,-14,73,82,6.25);
       for(let j=0;j<4;j++){
         const y=184+j*22.75,x=-72-2.21*j,w=56-3*j,d=53-2.2*j;
         block(x,-14,w-5,d-4,y,y+8,0x232f42,mirrorGlass);
         const a=loop(x,-14,w-4,d-3,2.6,y+8),b=loop(x-.81,-14,w+1,d+1,3.22,y+22.75);
         sweep(a,b,0x809198,office,0x777d7f);
         hit(x-.41,-14,w-1,d-1,y+8,y+22.75);
         fine(()=>{
           for(let k=0;k<b.length;k++)rod(a[k],b[k],.39,0xe1e4db,bronze);
           fins(x,-14,w-5,d-4,y,y+8,10,0xabadb0,2.49)
         });
         for(let k=0;k<b.length;k++)rod(b[k],b[(k+1)%b.length],.28,silver,whiteLight)
       }
       for(const k of [-1,1]){
         box(-72+27.68*k,-14,1,5.28,13,185,carbon,bronze);
         box(-72+28.26*k,-14,.27,.87,13,185,0xdee9fd,whiteLight)
       }
       fins(-72,-14,56,53,16,185,11,silver,.94);
       pin(-94,-14,275)
     });
     section(()=>{
       block(15,-25,64,62,0,16,0x907e66,marble);
       block(15,-25,56,52,16,206,0x627684,office);
       block(15,-25,49,45,206,214,0x555f69,mirrorGlass);
       fins(15,-25,56,52,16,214,13,silver,.79);
       rim(15,-25,56,52,213.3,.7,silver,whiteLight);
       for(const k of [-1,1])box(15+k*27,-25,2.48,53,16,214,0xb9b6ac,bronze)
     });
     section(()=>{
       block(88,-13,41,73,0,92,0x75838d,lattice);
       block(88,-13,35,55,92,98,0x686f77);
       block(49,44,98,30,0,51,0xb49b75,marble);
       box(49,59.19,78,.71,9,47,0x314459,office);
       for(let i=-4;i<=4;i++)box(49+i*9.64,59.66,.54,.48,9,47,linen,bronze)
     });
     lawn(-50,48,84,28);
     fine(()=>hedgeLine(-87,45,-11,45,9,8.3))
   }
   function bamboo(){
     section(()=>{
       roundBlock(0,0,85,59,25,0,16.6,0x58707b,office);
       for(let i=1;i<=4;i++)shell(fillet(0,0,87,60,25.88),i*4.1-.36,i*4.1+.31,
         silver,i===4?whiteLight:bronze);
       porch(0,0,85,59,5.75);
       // Broad at the lower offices, narrow at the top. Use the curved
       // envelope for vertical fins and the inset core for contact.
       const rows=[[16.6,45,0],[51,47,0],[112,45,0],[175,40,1],[210,34,3],[232,25,6]];
       let a;
       for(const [i,[y,w,x]] of rows.entries()){
         const b=loop(x,0,w,w*.93,w*.32,y);
         if(a){
           const [base,d,u]=rows[i-1];
           sweep(a,b,0x5f7b89,office,i===rows.length-1?0x929ca4:0);
           const r=(w+d)*.5;
           hit((x+u)/2,0,r,r*.94,base,y,0,true);
           for(let j=0;j<a.length;j++)rod(a[j],b[j],j%4===0?.58:.29,
             j%4===0?0xc2d3dd:0xaaaeb0,j%4===0?whiteLight:bronze)
         }
         a=b
       }
       // Include both broad and narrow vertical glazing in the damage
       // mask. Cast the sloping bands above the entrance from these ribs.
       for(const [j,[y,w,x]] of rows.entries()){
         if(j===rows.length-1)break;
         const h=rows[j+1][0],r=rows[j+1][1];
         box(x,0,min(w,r)*.88,min(w,r)*.85,y,h,0x597584,office);
         fine(()=>{
           for(const s of [-1,1])for(let n=-1;n<=1;n++){
             const [Y,W,X]=rows[j+1],u=n*.082;
             rod([x+w*u,y,s*w*.465],[X+W*u,Y,s*W*.465],.175,silver,bronze)
           }
         })
       }
       pin(5,1,232)
     })
   }
   function stationBridge(){
     // 16:20 in BV17rX2BxEct. 93 + 124 + 30 m, two fans. The metre
     // origin is the rail deck crossing, not the station building.
     begin('成都南站 · 斜拉桥',104.073-777.27/95540,30.5425+7324/109600,
       48,248,-.0152,78.3,875,3350);
     model.infill=true;
     const white=0xece4ce,edge=0xd7b48a,y=15.28;
     const X=e=>20.47-(e-y)*.292;
     // Roadway and deck-edge strips remain when the tower and its stays fall.
     for(const f of [-1,1])box(f*16.6,0,1.57,247,13.76,15.29,0xc5c5bf);
     segment('a14102',()=>{
       for(const f of [-1,1]){
         block(f*20.47,0,4.7,6.95,0,y+.62,0xb4aea5);
         box(f*18.64,0,6.74,9,12.48,15.16,0xd3cebe);
         // The legs are outside the existing 31.7 m asphalt pair. Match
         // contact in short slices so cars never clip an axis-aligned box.
         const beam=(e,half,z)=>[f*(X(e)+half),e,z];
         const beamEnd=e=>[beam(e,-1.77,-2.61),beam(e,1.77,-2.61),
           beam(e,1.77,2.61),beam(e,-1.77,2.61)];
         sweep(beamEnd(y),beamEnd(78.3),white,0,white);
         for(let j=0;j<20;j++){
           const a=y+(78.3-y)*j/20,b=y+(78.3-y)*(j+1)/20;
           hit(f*X((a+b)/2),0,3.6,5.2,a,b)
         }
         for(const s of [-1,1]){
           rod(beam(y,.82,2.65*s),beam(78.3,.82,2.65*s),.22,edge,bronze);
           rod(beam(y,-1.49,2.65*s),beam(78.3,-1.49,2.65*s),.157,0xfbd999,light);
           const length=s===1?124:93;
           for(let j=0;j<13;j++){
             const h=43.6+j*2.09,v=s*(19+(length-20)*j/12);
             const a=[f*X(h),h,s*2.45],b=[f*17.08,15.66,v];
             rod(a,b,.119,0xc1bdb0,bronze);
             fine(()=>{
               box(f*17.08,v,.85,1.25,15.28,15.81,ash);
               rod(b,b.map((q,k)=>q+.024*(a[k]-q)),.23,slate)
             })
           }
         }
         pin(f*3,0,78.3,1.17)
       }
       block(0,0,17.86,4.9,52.47,55.36,white);
       block(0,0,7.6,5.31,70.7,78.3,white);
       for(const s of [-1,1]){
         // Four swept gold feathers around the eight-metre red disc.
         const p=(a,r,z)=>[r*cos(a),74.22+r*sin(a),s*z];
         for(let i=0;i<44;i++){
           const a=i*twice/44,b=(i+1)*twice/44;
           quad(p(a,0,2.87),p(a,4,2.87),p(b,4,2.87),null,0xd7341c,light);
           quad(p(a,3.62,2.93),p(a,4.21,2.93),p(b,4.21,2.93),p(b,3.62,2.93),gold,bronze);
           quad(p(a,4.21,2.93),p(a,4.21,2.47),p(b,4.21,2.47),p(b,4.21,2.93),gold,bronze)
         }
         for(let i=0;i<4;i++){
           const a=i*half;
           quad(p(a,1.12,2.95),p(a+.4,3.39,2.95),p(a+1.55,2.77,2.95),p(a+.74,2.17,2.95),0xffbd45,bronze)
         }
       }
       box(0,0,17.33,4.99,52.53,52.79,0xffe4ac,light)
     });
   }
 }
