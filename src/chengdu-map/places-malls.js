 // Three very different retail silhouettes along the southbound drive.
 function mallCircuit(){
   // Sanli. East-facing silver veil, glazed base and two recessed towers.
   place(31,'三利广场 · 爱琴海购物中心',-620,5226,229,192,-.036,115);
   pinSite('三利爱琴海','海昌路站 B 口出站向西 · 银色网壳与双塔',78,53,[236,149,48,-4,6,24,59]);
   const zinc=0xd3d7d4,storm=0x384e60,foam=0xf2eedf,clay=0xcda068;
   walk(1,1,194,182);
   section(()=>{
     roundBlock(5,2,93,162,11,0,10.5,0x42637a,mirrorGlass);
     roundBlock(2,0,101,167,15,10.5,35.1,zinc,236);
     shell(fillet(2,0,102.5,168,15.1),34.9,35.8,foam,0,0xb8b6ab);
     roundBlock(-5,-1,57,92,9,35.8,37.4,0x7b858a,mirrorGlass);
     box(-5,-1,17,52,37.5,38.1,0x9bbbbc,mirrorGlass);
     arcade(5,14,93,55,7.13,1,7,0xca9b68);
     screen('三利广场',53.5,29.8,-24,25,3.8,-half,0x60717a);
     screen('爱琴海购物中心',53.5,22,29,42,5.41,-half,0x126e84,0xffdf68);
     box(53,63,.7,24,14.8,31.3,0x373c44);
     box(53.46,63,.22,22.3,15.5,30.6,0x1b6778,light);
     // A graphic of the setting sun folded between two coastal silhouettes.
     for(let j=0;j<22;j++){
       const z=52.5+j,d=(z-62)/5.2,q=Math.sqrt(max(0,1-d*d))*5.2;
       if(q>0)box(53.78,z,.12,1.05,24-q,24+q,0xfbb85d,light);
       box(53.91,z,.12,1.03,15.7,18.7+1.37*sin(j*.46),0xbddcdf);
       box(54.05,z,.12,1.03,15.7,17.2+.97*cos(j*.46),0x46b3c0,light)
     }
     for(let i=-2;i<=2;i++){
       const z=i*25;
       box(51.58,z,.34,19,3.9,5.18,[clay,storm,0x9a4640,storm,0x377b88][i+2]);
       for(let j=-3;j<4;j++)box(51.69,z+j*3,.34,.27,.04,3.9,zinc)
     }
     fine(()=>{
       // The paired ribs project beyond the patterned aluminium.
       for(const sign of [-1,1])for(let j=-64;j<=64;j+=4){
         const z=j+sign*7;
         if(abs(z)>66)continue;
         rod([52.74,11,j],[52.74,34.6,z],.129,0xf3f8fd)
       }
       for(let i=0;i<=10;i++)box(-10,-41+i*8.2,29,.39,38.15,38.53,foam);
       for(let i=0;i<6;i++)box(32,-59+i*23,7.8,10,35.82,38.4,0x939799)
     })
   });
   for(let i=0;i<2;i++){
     const x=-84-i*11,z=-49+70*i,h=109-i*13;
     section(()=>{
       block(x,z,38,41,0,16,0x6d675b,pane,.19);
       block(x,z,31,37,16,h,storm,office,.19);
       for(let y=20;y<=h;y+=10)ledge(x,z,32.6,38.6,y,zinc,0,.19);
       block(x,z,29,31,h,h+4,0x90a6ac,lattice,.19);
       ledge(x,z,34,40,h+4,carbon,0,.19)
     })
   }
   for(const side of [-1,1])for(let j=0;j<4;j++){
     const z=side*(12+j*16);pocket(87,z,4.23,8.9,j);lampPost(66,z,6);rest(82,z,half)
   }

   for(const s of [-1,1]){
     ribbonWalk([[85,86*s],[78,48*s],[65,31*s],[60,9*s]],4,0xb28d70);
     for(let i=0;i<5;i++)pocket(60-22*i,86*s,3.08,7.14+i%3,i)
   }
   // Heyue. The block follows the loop ramp, curving from a small
   // two-storey west wing to a deep retail box along Lushan Avenue.
   place(32,'天府和悦广场',820,5774,369,317,0,108,652,2310);
   pinSite('天府和悦','麓山大道二段 · 沿西南金色门框进入内街',
     -38,108,[-242,297,99,-33,31,17,58]);
   const terraces=[
     [-120,-88,109,72,1.283,19],[-75,-11,93,71,.826,22],[-12,45,81,74,.464,24],
     [94,77,152,104,.025,26]
   ];
   for(const [x,z,w,d,a,h] of terraces){
     section(()=>{
       roundBlock(x,z,w-3,d-4,7,0,8,storm,mirrorGlass,a);
       roundBlock(x,z,w,d,10,8,h,0xc1b39c,marble,a);
       for(const y of [8.1,h-.13])shell(fillet(x,z,w+1.2,d+1.4,10.4,a),y,y+.75,foam,0,0xc7c6be);
       const u=x-sin(a)*(d*.5+.23),v=z+cos(a)*(d*.5+.23);
       box(u,v,w*.69,.91,11,h-3,0x4d585f,office,a);
       ledge(x,z,w-8,d-13,h+.61,stone,0,a);
       fine(()=>{
         for(let i=-3;i<=3;i++){
           const t=i*w*.082;
           box(u+t*cos(a),v+t*sin(a),.195,1.3,10.97,h-2.53,cream,0,a)
         }
         for(let i=-2;i<=2;i++)box(x+i*8*cos(a),z+i*8*sin(a),6,9,h+1.1,h+2.86,0x8e979d,0,a)
       })
     })
   }
   section(()=>{
     const a=.54;
     roundBlock(-43,72,61,17,6,10,27,0xe6b879,bronze,a);
     for(const s of [-1,1]){
       const x=-43+23.2*s*cos(a),z=72+23.2*s*sin(a);
       block(x,z,6.6,12.4,.01,10.1,clay,bronze,a);
       box(x-sin(a)*6.3,z+cos(a)*6.3,2.9,.33,.31,9.91,0xffffd6,whiteLight,a)
     }
     screen('天府和悦广场',-48.45,18,80.93,42.5,5.5,a,0xf5e8c7,0x833a2a);
     for(let j=0;j<4;j++)ledge(-13,85-j*1.37,24,19-j*2,.02+.18*j,cream,0,a)
   });
   section(()=>{
     block(136,145,5.2,5.1,0,32,0x484a4d,mirrorGlass);
     for(let i=0;i<5;i++)box(136,147.62,3.95,.28,3+5.53*i,7.98+5.53*i,[0xcc6a43,0x40b2af,0xf3b53a,0xf4e4cc,0x9bb9d7][i],light);
     ledge(136,145,6,5.7,32,cream)
   });
   ribbonWalk([[-159,-115],[-153,-51],[-119,-6],[-71,55],[-40,87],[-14,109],[20,114],[72,116]],27,0xd1c9bd);
   ribbonWalk([[-156,-66],[-137,-25],[-113,6],[-91,38],[-60,74],[-35,105],[12,132],[139,143]],5.4,0xc3a17d,.074);
   for(const [x,z] of [[-160,-59],[-140,-16],[-120,8],[-96,39],[-74,64],[-54,88],[-41,96],[-21,116],[1,126],[12,140]]){
     pocket(x,z,3.8,7.8+1.5*cos(z),2)
   }
   walk(84,145,164,30);hedgeLine(23,148,110,148,8,6.4);
   for(let j=0;j<4;j++)skyHome(-34+j*56,-99+17*(j%2),37,30,85+12*(j%3),-.61);
   hedgeLine(165,-135,165,-1,10);
   for(let j=0;j<7;j++){
     const x=-39+29*j,z=-44+j*4;
     pocket(x,z,5.3,9.4+j%3,j);
     if(j>2)pocket(x,z+24,4.1,7.6,j)
   }

   // Joy City. Two parcels across a public street. The raised red
   // ribbon folds down on the avenue side and frames the western void.
   place(38,'成都天府大悦城 · A 馆与 B 馆',1283,11696,125,318,.383,142,715,2760);
   pinSite('天府大悦城','夔州大道东 · 红色飘带下的广场，往南过街到 B 馆',
     -48,121,[-174,231,49,-10,57,23,56]);
   const pop=0xe33726,claret=0x9d2828;
   walk(-2,-2,111,294,0xd2c9b8);
   section(()=>{
     roundBlock(2,-37,96,191,9,0,31,0x69757d,office);
     for(let j=0;j<4;j++){
       const z=82-j*5,y=j*7.1;
       block(9,z,76-j*7,114-j*9,y,y+7.1,storm,mirrorGlass);
       ledge(9,z,78-j*7,117-j*9,y+6.56,clay)
     }
     for(let i=0;i<4;i++)box(12,35-34*i,31,22,31.07,33.2,0x808992);
     block(33,89,22,91,0,33.8,0xe1cbaa,marble);
     const ribbonPoints=[[-47,-139,33],[-47,-46,13],[-47,3,18],[-45,78,38],[-36,130,39],[-22,140,39],[11,140,34],[42,135,19],[47,95,8],[47,-122,33]];
     for(let i=1;i<ribbonPoints.length;i++){
       const [x,z,h]=ribbonPoints[i-1],[u,v,H]=ribbonPoints[i];
       const d=i<5?1:i<8?0:-1,b=i<5?0:i<8?-1:0;
       const A=[x,h,z],B=[u,H,v],C=[u,H+3.3,v],D=[x,h+3.3,z];
       quad(A,D,C,B,pop,light);
       quad(A,B,[u+9*d,H,v+9*b],[x+9*d,h,z+9*b],claret,light);
       quad(D,C,[u+9*d,H+3.3,v+9*b],[x+9*d,h+3.3,z+9*b],pop);
       rod(A,B,.218,0xff9574,whiteLight)
     }
     screen('成都天府大悦城',-46.49,21,-95,49,4.7,half,0x802f32,cream);
     box(-38,96,14,43,6,6.9,pop,light);
     fine(()=>{
       for(let j=0;j<39;j++)box(-46.32,-129+j*3.8,.54,.32,10,31,0xe3d7b5);
       for(let j=1;j<=12;j++)box(33,135.37+j*.03,22,.22,8+j*1.9,8.23+j*1.9,0xfbebb8)
     })
     // The upper tower shares the podium's foundations and repair job.
     block(20,-87,37,62,31,134,0x44637d,office);
     ledge(20,-87,38,63,132.67,0xc3d1d4);
     block(20,-87,34,59,134,141,0x7692a4,lattice);
     fine(()=>{for(let j=0;j<14;j++)box(1.25,-116+j*4.41,.56,.27,31,141,zinc)})
   });
   hedgeLine(-54,-121,-54,59,13,7.2);
   // A second slab, with a continuous pedestrian gap; no hard mesh
   // spans the live cross street between the two halves of the mall.
   const [X,Z]=world(0,226);
   place(47,'天府大悦城 · 南馆',X,Z,120,119,.383,108,593,2210);
   section(()=>{
     roundBlock(0,2,99,91,12,0,17,0x3a5e6d,mirrorGlass);
     shell(fillet(0,2,100,92,12.1),13.5,18.1,clay,bronze);
     roundBlock(9,5,77,73,9,18,26.5,storm,pane);
     ledge(10,6,72,70,26.5,pop,light);
     drum(-23,-22,18,27,14,14,0x597483,mirrorGlass,20);
     drum(-23,-22,27,30,14.2,14.2,clay,bronze,20);
     screen('大悦城 · B 馆',-50,11.4,0,27,3.3,half,claret,cream)
   });
   skyHome(13,12,35,38,104,0,0x728899)
 }
