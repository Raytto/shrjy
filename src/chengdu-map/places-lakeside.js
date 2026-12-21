 // From the station forecourt down to the wetland. The mirrored, low
 // roofs are batched at the same world coordinates as the road network.
 function lakeside(){
   const whiteRim=0xe4e2d8,lightOak=0xd5ac74,deep=0x293f46;
   place(41,'兴隆湖站东广场 · 天府菁蓉中心',179,14761,137,195,0,34,661,1940);
   pinSite('兴隆湖站东广场','西接地铁站 · 向南到商业码头和滨湖绿道',
     -52,66,[-139,145,62,-1,0,9,59]);
   walk(0,1,118,173,0xcecfc6);
   section(()=>{
     // A recessed glass ring with alternating parapets and an open oculus.
     const radii=[31,38,46,44,42],levels=[0,6.7,13.1,19.4,25.4,31.9];
     for(let i=0;i<5;i++){
       const u=levels[i],v=levels[i+1],r=radii[i];
       drum(0,0,u,v-.51,r,r,0x45677b,mirrorGlass,36,1.32);
       shell(fillet(-1,0,27,41,9),u,v,slate,0);
       drum(0,0,v-.7,v+.21,r+3.6,r+3.21,whiteRim,0,36,1.32);
       diskHit(0,0,r,u,v+.19);
       hit(0,0,r*1.41,r*2.26,u,v+.19);
       hit(0,0,r*.65,r*2.53,u,v+.19)
     }
     ring(0,0,32.16,13,39.5,0xe7e2d4,paver,36,1.32);
     drum(0,0,32.17,33.1,13,12.43,0x3f6976,mirrorGlass,30,1.3);
     fine(()=>{
       for(let j=0;j<48;j++)for(let i=1;i<5;i++){
         const a=twice*j/48+i*.017;
         const r=radii[i]+.21;
         rod(pt(0,0,r,levels[i]+.2,a,1.32),pt(0,0,r,levels[i+1]-.59,a,1.32),.23,j%4===0?whiteRim:0x8295a3,0,4)
       }
     })
   });
   for(const k of [-1,1]){
     for(let j=0;j<8;j++)tree(k*54,-61+16*j,6.6);
     lampPost(k*38,67,6);lampPost(k*38,-67,6)
   }
   // Keep the metro thresholds free while connecting their ramps to
   // the street-facing walkway and the concentric steps under the eaves.
   for(const s of [-1,1]){
     ribbonWalk([[-58,s*64],[-39,s*62],[-23,s*56],[0,s*51]],4.87,0xc4b79e);
     for(const k of [-1,1]){
       pocket(38*k,s*76,4.12,7.8,k+1);
       pocket(25*k,s*66,5.55,8.91,k+1);
       rest(24*k,s*60,.2)
     }
   }
   ring(0,0,.077,35,37.1,0x788d8d,paver,44,1.32);
   ring(0,0,.102,38,43.3,0xc2b194,paver,44,1.32);
   for(const s of [-1,1]){
     box(0,41.5*s,16,5.6,5.1,5.5,whiteRim);
     for(const x of [-7,7])box(x,43*s,.28,.28,0,5.4,lightOak,bronze)
   }
   place(49,'兴隆湖北岸 · 创新园区',443,15070,373,213,0,49,596,2151);
   // Two staggered rows enclose green courts on the northern peninsula.
   for(let j=0;j<4;j++)for(const k of [-1,1]){
     const x=-132+85*j,z=36*k+(j%2?4:-4);
     section(()=>{
       const h=17.5+3.5*((j+4+k)%4);
       block(x,z,57,38,0,h,0x608092,office);
       for(const s of [-1,1]){
         box(x+s*25,z,8,39,.07,h+1.9,0xc7c9c3,marble);
         box(x,z+s*19.52,52,.7,h-5.1,h-4.29,cream)
       }
       ledge(x,z,60,41,h,whiteRim);
       block(x,z,31,22,h,h+2.51,stone);
       fine(()=>ribLine([x-22,z+19.3],[x+22,z+19.3],7,h,.47,cream))
     })
   }
   walk(-2,0,344,15);hedgeLine(-160,9,157,9,24,7.5);
   for(const k of [-1,1])hedgeLine(-160,k*67,158,k*67,18,9);

   // The paved western promenade ends short of the bank. Its three
   // timber jetties share the real collision deck above the lake bed.
   place(43,'兴隆湖湿地公园 · 湖滨广场',-71,15330,78,594,0,13,733,1605);
   pinSite('兴隆湖湿地公园','湖滨广场 · 东向望湖，北往商业码头',
     19,-15,[164,87,46,7,-16,4,56],.08);
   walk(7,0,30,551,0xcac1ad);walk(-14,0,5.7,550,0xb48c69);
   for(const v of [-172,-11,152]){
     block(26,v,26,18,-.81,.136,0xb48153,paver);
     block(47,v,17,5.1,-.28,.139,0xaa7548,paver);
     for(const k of [-1,1])for(let j=0;j<=4;j++){
       const x=35+j*4.84,z=v+2.4*k;
       drum(x,z,-3.67,.48,.21,.18,0x605448,0,6);
       diskHit(x,z,.19,-3.66,.48)
     }
     fine(()=>{for(let i=0;i<15;i++)box(40+i*1.02,v,.04,5.12,.137,.151,0x684c35)})
   }
   for(let j=-13;j<=13;j++){
     const z=20.5*j;
     tree(-4,z,6.9+1.33*sin(2.9*j));
     if(j%2===0)lampPost(14,z+6.9,5.4);
     else{
       box(15,z,1.46,4.2,.05,.52,lightOak);
       box(14.4,z,.21,4.2,.47,1.11,deep)
     }
   }
   ribbonWalk([[-28,-276],[-26,-215],[-32,-152],[-23,-78],[-26,-7],[-29,72],[-23,130],[-29,203],[-22,274]],3.7,0x998262);
   for(let i=0;i<29;i++){
     const z=-272+i*19;
     if(abs(z+207)>27)pocket(-5.4,z-3.87,3.81,6.87+1.45*sin(i*1.912),i);
     tree(-20+2.25*sin(i),z+3,7.93+2.41*cos(i*1.39));
     if(i%2)tree(-34,z-3.9,8.71+1.92*sin(i*1.28));
     if(z< -227||z> -182&&[-172,-11,152].every(k=>abs(z-k)>21)){
       pocket(21.4,z,3.73,7.26+1.21*sin(i),i);
       const x=z>43&&z<182?32.3:26.2;
       fine(()=>{
         for(let j=0;j<7;j++){
           const u=x+.87*sin(j*2.4),v=z+j*.842;
           drum(u,v,0,.63+.44*sin(j+.32),.35,.06,0x789f48,0,5)
         }
       })
     }
   }
   for(const z of [-172,-11,152]){
     ribbonWalk([[-39,z-9],[-16,z-3],[0,z],[16,z]],5.68,0xe5d8b8,.089);
     for(const s of [-1,1]){
       const v=z+s*12.98;
       for(const x of [5,15,24]){
         drum(x,v,0,4.03,.211,.19,deep,0,6);
         box(x,v,.41,.44,3.65,4.2,lamp,whiteLight)
       }
       for(let k=-2;k<=2;k++)box(14.5,v+k*.56,21.4,.34,4.1,4.34,lightOak)
     }
   }
   section(()=>{
     block(-3,-207,24,34,.025,5.39,0x5a7b81,mirrorGlass);
     ledge(-3,-207,28,39,5.38,whiteRim);
     screen('湖 滨 广 场',9.5,4,-207,18,2,-half,deep)
   });

   // The bookshop is on the southeast lip of the sheltered inlet.
   // Its long glass wall faces the water. A ruled surface increases the
   // roof lift toward the dry corner like a single upturned page.
   place(42,'兴隆湖畔 · 浮响书店',281,15995,94,62,-.883,15,455,1410);
   pinSite('浮响书店','原湖畔书店 · 湖湾半岛，临水玻璃长廊',
     -44,7,[77,-65,12,-1,-6,3.42,47],.04);
   block(0,-5,83,27,-1.58,.12,0x9a744f,paver);
   for(const k of [-1,1])for(let j=-3;j<=3;j++){
     box(j*11,k*11-5,.66,.67,-3.66,-1.5,0x716754)
   }
   section(()=>{
     block(-3,-5,55,17,-1.62,4.4,0x3e646a,mirrorGlass);
     box(-2,3.63,53,.24,.12,4.57,0xc7aa7a,marble);
     const eave=(i,v)=>{
       const t=i/20;
       return [-34+61*t,5.2+Math.pow(t,4)*(.81+7.37*v)+.21*v,-16.4+22.8*v]
     };
     for(let j=0;j<20;j++){
       const a=eave(j,0),b=eave(j,1),c=eave(j+1,1),d=eave(j+1,0);
       quad(a,b,c,d,0xb4b3ad);
       for(const [u,v] of [[a,d],[b,c]]){
         rod(u,v,.155,whiteRim);
         quad([u[0],4.25,u[2]],u,v,[v[0],4.25,v[2]],0x547583,mirrorGlass)
       }
       fine(()=>rod(a,b,.064,whiteRim))
     }
     for(let j=0;j<=12;j++){
       const x=-30.6+j*4.52;
       box(x,-13.56,.19,.3,-1.39,5.07,lightOak);
       if(j%3===0)box(x+.31,-13.81,.092,.14,.66,4.82,lamp,whiteLight)
     }
     for(let v of [0,.5,1]){
       const p=eave(20,v);
       rod([27,.08,p[2]],p,.26,lightOak,bronze)
     }
     quad([27,.08,-16.4],eave(20,0),eave(20,1),[27,.08,6.4],0x395963,mirrorGlass);
     screen('浮 响 书 店',27.39,4.6,-4.3,10.7,1.43,-half,0x584939,cream)
   });
   approach([[-111,29],[-93,25],[-76,16],[-65,13]],4.22,0xc5bba1,.073);
   for(let j=0;j<4;j++){
     const x=-95+10*j,z=19.86-j*3.61;
     lampPost(x,z,3.5);
     if(j%2===0)rest(x,9+z,-.36)
   }
   ribbonWalk([[-65,13],[-44,7],[-22,9],[-2,12],[32,12],[51,14],[81,8]],4.27,0xc7bDA8,.073);
   for(let j=0;j<7;j++){
     pocket(-33+j*10,21+4.9*sin(j),3.2,5.5+j%3,j);
     if(j%2)rest(-26+j*10,14,0)
   }
   for(const k of [-1,1]){
     for(let i=0;i<5;i++){
       lampPost(k*40,-16+5.54*i,3.65);
       if(i<=3)box(k*40,-13.21+5.54*i,.12,5.55,.93,1.05,deep)
     }
     rest(34*k,-2,half);
     for(let j=0;j<10;j++)box(34*k,3.23+j*.41,8,.033,.123,.156,0x644a36)
   }
   fine(()=>{
     for(let i=0;i<11;i++){
       const x=-28+4.48*i;
       box(x,-14.01,.41,.41,.21,4.6,deep);
       box(x+2,-13.91,3.48,.18,.24,.56,lightOak)
     }
   })
 }
