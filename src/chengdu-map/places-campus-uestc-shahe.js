 // Shahe Campus, Jianshe North Road. Keep both east-side shop doors
 // and the small business north of Electronic Communications Building.
 function shaheGate(){
   const x=1.73,z=106.37;
   block(x,z,12.07,1.53,0,.31,0x877d72);
   // Granite panels, bevelled ends and dark teal brush lettering.
   for(const b of [-1,1]){
     const Z=z+b*.624;
     quad([x-5.84,.31,Z],[x-5.28,2.78,Z],[x+5.28,2.78,Z],[x+5.84,.31,Z],0xc0aea1);
     quad([x+b*5.84,.31,z-.624],[x+b*5.28,2.78,z-.624],[x+b*5.28,2.78,z+.624],[x+b*5.84,.31,z+.624],granite);
     sign('电子科技大学',x,1.61,Z+b*.032,8.71,1.55,0x113434,b===1?0:PI);
     for(let j=-3;j<=3;j++)trim(x+j*1.49,Z+b*.018,.024,.32,2.44,0x8f7d73)
   }
   hit(x,z,11.35,1.22,.3,2.78);
   patch(x,z,10.56,1.248,2.78,0xcfbbab);
   for(const b of [-1,1]){
     const u=x+b*16.96;
     block(u,z+3.47,6.61,6.67,0,3.89,granite);
     box(u,z+3.47,6.89,7.1,3.47,3.97,0xb3a498);
     trim(u,z+6.87,4.63,1.22,1.75,ink,pane);
     block(u-4.09*b,z+4.21,1.44,3.16,0,4.01,granite);
     block(u-2.68*b,z+5.43,4.61,2.61,3.19,3.51,0x385157);
     box(u-2.68*b,z+6.72,4.64,.11,3.23,3.34,0x90c9d1,whiteLight);
     for(let i=0;i<4;i++){
       const X=u+b*(i*.69+3.79);
       drum(X,z+5,.12,.38,.33,.36,0xb9aea2,0,7);
       drum(X,z+5,.38,.67,.36,.087,0xcdc5b4,0,7);
       diskHit(X,z+5,.32,.08,.67)
     }
   }
 }
 function shaheLibrary(){
   const x=-181.4,z=-1.58;
   block(x,z,13.16,38.8,0,19.72,ivory);
   for(const f of [-1,1])college(-191.89,z+25.38*f,53.78,13.78,18.76,0,ivory);
   block(-191.85,z,8.16,10.8,0,16.08,ivory,lattice);
   const face=-174.75;
   for(const j of [-1,0,1]){
     const v=z+j*12.27;
     trim(face,v,11.63,1.05,17.41,0x4094ae,office,-half);
     box(face+.19,v+6.07,.72,.42,1.11,19.24,0x585f59);
     box(face+.16,v-.02,.64,12.04,18.4,19.16,0xe6dcc6)
   }
   block(face+1.24,z,3.27,22.55,4.6,5.78,silver);
   sign('图书馆  LIBRARY',face+.42,6.61,z,13.38,1.82,gold,-half);
   steps(face,z,21.72,3.44,.91,1,true);
   for(let j=-2;j<=2;j++){
     const v=z+j*4.27;
     trim(face+.14,v,3.97,.89,3.4,0x394e59,pane,-half);
     trim(face+.21,v,.16,.91,3.33,0x9ea29f,0,-half)
   }
 }
 function shaheClassrooms(side){
   const x=side*66.92;
   college(x,-101.56,98.27,15.82,17.73,0,ivory,lattice);
   for(const i of [-1,1])college(x+i*40.19,-114.61,16.01,17.46,17.73);
   box(x,-92.11,15.7,3.48,4.43,5.18,0xd7d4c9);
   sign(side<0?'第一教学楼':'第二教学楼',x,5.61,-93.42,9.37,1.27,0x71472e);
   for(let i=-2;i<=2;i++)for(const f of [-1,1]){
     const u=x+17.59*i+f*7.85;
     fluted(u,-93.52,1.74,14.9,1,.62)
   }
 }
 function shaheSports(){
   const a=.342,co=cos(a),si=sin(a);
   athletic(-171,-307.4,a,34,41.76,7);
   courts(-73.8,-280.72,3,3);courts(-178.4,-180.39,4,1);
   parcel(11,()=>{
     const x=-234,z=-329;
     block(x,z,13.72,93.16,0,6.33,0xe6dac6,0,a);
     for(let j=0;j<7;j++){
       const u=x+co*(6.72-j*1.34),v=z+si*(6.72-j*1.34);
       block(u,v,1.34,93.1,6.33,6.72+j*.43,0x427699,seat,a)
     }
     for(let j=-2;j<=2;j++){
       const u=x-si*j*22-4*co,v=z+co*j*22-4*si;
       block(u,v,.42,.52,6.33,13.37,0x828884,0,a)
     }
     block(x,z,16.9,99,13.37,13.95,0xd0cebf,0,a);
     block(-256.1,-334.48,17.17,60.21,0,11.83,0xa0b2bf,marble,a)
   });
   parcel(12,()=>{
     const x=-272.59,z=-200.1,a=-.404;
     block(x,z,48.11,61.77,0,13.1,0x97afad,office,a);
     for(let i=0;i<=3;i++)block(x,z,49.33-i*9.38,62.29,13.1+i*1.12,14.22+i*1.12,chalk,0,a);
     for(let j=-3;j<=3;j++)box(x+sin(a)*j*8,z-cos(a)*j*8,49.72,.42,13.71,13.98,0x778780,0,a)
   })
 }
 function* shahe(){
   place(84,'电子科技大学 · 沙河校区',2433.3701,-14706.98238,692,1124,-.33134222127,45.42,654,2180);
   campus([[-223,115],[-222,-75],[-297,-87],[-331,-220],[-256,-251],[-298,-382],[-260,-461],[-162,-461],
     [-165,-519],[-222,-520],[-194,-559],[-47,-553],[-23,-469],[290,-204],[290,63],[223,62],[222,114]],
     [-171,-307.4,.342,34,41.76,7]);
   mark(83,model.name,'电子科大沙河校区','建设北路二段4号 · 穿过南门，从老主楼西边走进银杏林',
     12,-7.59,116.59,[.33,168.8,25.72,.3,8.56,31,50],.12,0,.35,29);
   lawnPatch(1,-4,436,207);lawnPatch(0,-181,246,92);
   lawnPatch(-169,-303,129,177,.342);
   patch(1.68,90,57.41,57.16,.066,0xd2c5b3,paver);
   patch(0,63.46,156.74,49.49,.065,0xbbb09d,paver);
   for(const u of [-8,12])path([[u,119.69],[u,92]],4.38,0xccc3b5);
   parcel(1,sCenter);yield;
   parcel(2,()=>sWing(-1));parcel(3,()=>sWing(1));yield;
   parcel(4,shaheGate);blossoms(1.73,107.91,12.49,1.35,0xb22a26);
   plaque(-24.12,109.34,'沙河校区');
   parcel(5,shaheLibrary);yield;
   parcel(6,()=>shaheClassrooms(-1));parcel(7,()=>shaheClassrooms(1));
   parcel(8,()=>college(-98.82,-166.14,45.31,19.8,14.71));
   parcel(9,()=>{
     college(-76.41,-203.7,66.41,19.46,45.42,0,0xe2decd,marble);
     block(-105.17,-195.97,10.09,18.72,0,21.09,0x678292,office);
     sign('科技实验大楼',-77,9.41,-193.89,15.51,1.46,0x713d21)
   });
   parcel(10,()=>{
     college(48.21,-203.34,44.52,15.47,26.66,0,ivory,lattice);
     college(27.86,-185.99,35.61,14.36,22.41,-1.01);
     college(80.61,-195.29,35.32,14.27,22.41,.532)
   });yield;
   shaheSports();yield;
   parcel(13,()=>{
     for(const z of [-55,-10,39])college(253,z,55.1,18.47,13.32,0,ivory,lattice);
     block(234,-7,15,91,0,13.3,0x60838a,marble);
     sign('逸夫楼',253,9.11,48.4,7.22,1.69,0x874521)
   });
   parcel(14,()=>college(244.1,-100.73,55.64,17.68,21.52));
   parcel(15,()=>college(186.7,-99.71,52.72,16.23,14.44,0,0xe7d9c2));
   parcel(16,()=>college(178,-185.03,61.2,15.76,17.42));
   parcel(17,()=>college(-206,-58.77,21.88,21.21,13.41));
   parcel(18,()=>college(31.38,-396.14,65.85,16.09,20.72,0,0xe4d5bd,balcony));
   parcel(19,()=>college(-9.99,-430.27,35.26,13.63,20.72,0,ivory,balcony));yield;
   // Keep the centre of the south court clear for the old main building.
   for(const side of [-1,1]){
     path([[0,59.32],[131*side,59.32],[131*side,-149],[131*side,-217]],8.86,0xb9ac95);
     for(let j=0;j<7;j++)ginkgo((34+j*13.8)*side,74.51,12.1);
     for(let j=0;j<6;j++)ginkgo((42+j*13.24)*side,51.4,11.63);
     for(const x of [124.16,138.4])row(side*x,29.8,0,-11.51,10,14.4);
     for(const v of [50.13,69.12])row(v*side,5.44,0,-11.31,7,15.24);
     for(const x of [28.88,81.05])lampPost(side*x,52.4,6.1);
     yield
   }
   for(const z of [-76,-141.5])path([[-235,z],[0,z],[131,z],[279,z]],7.36,0xc3b9a4,.083);
   path([[-171,0],[-131,0]],5.63);path([[-59,0],[0,0],[59,0]],5.63);
   for(const u of [-59,59])path([[u,16.87],[u,0],[u,-76],[u,-90]],7.21,0xbcae94,.082);
   path([[0,0],[0,-38],[0,-76],[0,-141.5]],5.3,0xc0ad8e,.087);
   ring(0,-38,.089,0,8.1,0xcdbdaf,paver,24);
   path([[-131,-141.5],[-131,-226],[-109,-226],[-33,-226],[-33,-360]],6.7);
   path([[-131,-141.5],[-228,-143],[-228,-219]],6.2);
   for(const side of [-1,1]){
     row(side*8.21,-14.22,0,-10.44,6,13.22);
     row(side*18.14,-65.3,(side<0?9.88:8.9)*side,0,10,12.43);
     row(side*21.14,-132,10.53*side,0,10,12.71);
     yield
   }
   row(-139.32,-102,0,-11.03,10,12.41);
   row(-207.72,-134,10.88,0,6,13.61);
   row(-41.88,-233.33,0,-10.48,12,12.17);
   plaque(-137.14,52.82,'银杏林',.25);
   plaque(-137.14,-6.13,'图书馆',-.61);
   plaque(-136,-146.63,'西操场',-.41);
   yield
 }
