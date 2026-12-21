// North entrance on the first ring. Keep the measured street inside the
// central opening and the two neighbouring gatehouses on the original lot.
function universityGate(){
 const x=-8.9,z=-212.4;
 for(const q of [-1,1]){
   for(const [u,H] of [[6.61,10.2],[14.68,7.63]]){
     const U=x+u*q;
     block(U,z,2.12,2.72,0,.61,pale);
     block(U,z,1.67,2.08,.61,1.82,0x9a9891);
     block(U,z,1.347,1.64,1.82,H,0x9f3023);
     box(U,z,1.86,2.01,H-.526,H,0x69251e);
     for(const s of [-1,1])fine(()=>{
       box(U,z+s*.942,.53,.174,2.23,H-1.21,0x301d17);
       for(let i=0;i<7;i++)trim(U,z+s*1.04,.242,2.66+i*(H-4)/7,.12,0xcaa663)
     })
   }
   const X=x+q*10.67;
   block(X,z,7.39,1.47,5.27,7.64,verm);
   box(X,z,8.45,1.82,6.53,6.86,0x285548);
   tiled(X,z,7.71,10.65,4.48,1.35,7.09,0,.93);
   for(const s of [-1,1])fine(()=>{
     for(let j=0;j<5;j++){
       const v=s*(.33+j*.263);
       box(X,z+v,8.68-j*.68,.27,5.271+j*.137,5.407+j*.137,0x772617)
     }
   })
 }
 block(x,z,13.51,1.62,7.482,10.25,0xae3422);
 box(x,z,15.21,1.86,7.46,7.78,0x782318);
 box(x,z,15.28,1.89,9.76,10.04,0x33534d);
 for(const s of [-1,1]){
   box(x,z+s*.88,8.12,.24,7.955,9.963,0xd0a452);
   box(x,z+s*1.018,7.92,.19,8.042,9.876,0x261a16);
   sign('四川大学',x,8.956,z+s*1.148,7.38,1.736,0xffdb73,s>0?0:PI);
   for(let i=-3;i<=3;i++){
     const u=x+2.09*i;
     box(u,z+s*.878,1.07,.77,10.095,10.504,0x312f28);
     fine(()=>box(u,z+s*1.295,.93,.72,10.32,10.58,0xe6b56d))
   }
 }
 tiled(x,z,10.586,17.7,5.89,2.026,13.08,0,1.17);
 fine(()=>{
   for(const s of [-1,1])for(let j=0;j<32;j++){
     const u=x+(j-15.5)*.47;
     rod([u,10.63,z+s*2.96],[x+.84*(u-x),12.63,z],.063,0x9ca29f)
   }
 })
}
function mingde(){
 // The two pale wings have four storeys, with a raised sandstone first
 // storey. Set the five central bays behind the six vermilion columns.
 const rise=.17,landing=32*rise;
 for(const side of [-1,1]){
   const x=42*side;
   block(x,1.1,44.8,23.7,0,4.92,sand);
   block(x,1.1,44.8,23.7,4.92,17.51,0xc9c8b5);
   box(x,1.1,45.06,24,4.74,5.06,paper);
   box(x,1.1,45.56,24.64,17.13,17.52,0xe8e0cf);
   tiled(x,1.1,17.59,45.9,24.8,1.51,38.6,0,.126);
   for(let i=0;i<4;i++)for(const s of [-1,1])
     glazing(x,1.1+s*11.864,s===1?0:PI,43.2,1.14+i*4.09,2.447,10,0x445960,3);
   for(let i=-5;i<=5;i++){
     const u=x+i*4.32;
     box(u,-10.858,.534,.517,5.01,17.1,paper);
     fine(()=>{
       box(u,-10.91,.891,.647,16.48,16.874,0xbcbaa8);
       if(i<5)for(const y of [8.25,12.29]){
         trim(u+2.16,-10.804,2.71,y,1.14,0x9d9788);
         trim(u+2.16,-10.825,2.41,y+.16,.81,0xd9d5c8);
         for(const p of [-1,0,1])trim(u+2.16+p*.71,-10.84,.243,y+.39,.37,0xb7aaa0)
       }
     })
   }
   const u=side*68.21;
   block(u,1.1,20.26,32.05,0,5.1,verm);
   block(u,1.1,20.26,32.05,5.1,20.09,0xdad8c7);
   box(u,1.1,21.05,33.66,19.94,20.26,0x6e4234);
   tiled(u,1.1,20.31,34.55,22.55,5.72,22.75,half,.903);
   for(let i=0;i<4;i++){
     glazing(u,-14.955,PI,17.76,1.32+i*4.62,2.87,4,0x516068,3);
     glazing(u+side*10.15,1.1,-side*half,30,1.32+i*4.62,2.87,6,0x516068,3)
   }
   for(const q of [-1,1])box(u+q*8.67,-15,1.1,1.22,4.93,20.036,verm);
   // Triangular sandstone gable beneath the end ridge.
   const triangle=(s,z)=>quad([u-8.31,20.39,z],[u,25.68,z],[u+8.31,20.39,z],null,sand);
   triangle(side,-10.55)
 }
 block(0,1.65,41.73,35.82,0,5.36,0xa65143);
 block(0,1.65,41.73,35.82,5.36,21.11,0xcccab8);
 for(let i=0;i<4;i++){
   for(const q of [-1,1])glazing(q*16.29,-16.302,PI,7.86,1.28+4.697*i,2.89,2,0x3d565f,3);
   glazing(0,19.584,0,37,1.28+4.697*i,2.89,8,0x3d565f,3)
 }
 block(0,-17.732,24.03,3.126,0,landing,sand);
 stairs(0,-31.942,19.32,12.65,32,rise);
 for(const q of [-1,1]){
   const u=q*9.914;
   rod([u,.817,-31.85],[u,6.088,-19.285],.213,paper);
   for(let i=0;i<=8;i++){
     const Y=.702+.646*i;
     box(u,-31.62+1.527*i,.45,.52,0,Y,pale);
     fine(()=>box(u,-31.62+1.527*i,.527,.601,Y,Y+.145,paper))
   }
 }
 for(let j=0;j<5;j++){
   const x=(j-2)*4.344;
   for(let i=0;i<3;i++){
     const y=landing+i*4.91;
     trim(x,-16.356,3.636,y+.238,4.01,iron);
     glazing(x,-16.381,PI,4.375,y+.39,3.64,1,0x384550,3);
     if(i){
       box(x,-17.97,4.233,3.19,y-.18,y+.07,verm);
       box(x,-19.417,4.25,.293,y+.964,y+1.086,paper);
       fine(()=>{for(let k=-3;k<=3;k++)box(x+k*.465,-19.409,.122,.183,y,y+1,paper)})
     }
   }
 }
 for(let j=0;j<6;j++){
   const u=(j-2.5)*4.344;
   block(u,-19.042,1.206,1.425,landing,22.017,verm);
   box(u,-19.04,1.481,1.602,landing,landing+.521,paper);
   box(u,-19.04,1.696,1.814,20.314,21.052,0x692f20);
   fine(()=>box(u,-19.683,.268,.227,6.51,20.43,0xaf5244))
 }
 for(const q of [-1,1])box(q*15.561,-16.415,10.54,.928,20.16,21.023,paper);
 block(0,0,31.776,32.084,21.08,24.691,verm);
 tiled(0,-1.28,21.155,45.019,40.084,3.018,37.271,0,1.019);
 block(0,-.164,30.841,27.864,23.16,27.241,0x9e4532);
 for(const s of [-1,1]){
   glazing(0,-.164+s*13.952,s>0?0:PI,30,24.037,2.427,7,0x344451);
   for(let j=-3;j<=3;j++)box(j*4.25,-.164+s*14.092,.409,.431,26.844,27.452,paper)
 }
 tiled(0,-.164,27.289,35.46,32.11,6.16,28.486,0,.898);
 box(0,-19.756,5.431,.361,19.829,21.066,0x513523);
 sign('明德楼',0,20.43,-19.981,4.389,1.074,0xffdd8e,PI)
}
function* wangjiang(){
 campus(85,'四川大学 · 望江校区',294.8,-10116.9,188,448,-27.5,35.4);
 keep(0,0,161.6,40.6);keep(0,-25.6,24.5,15);
 keep(-8.9,-212.4,35.4,6.82);
 pin(84,'川大望江','北门牌坊 · 明德楼',17,2.1,-52.8,[51,-126,35,0,12,0,58],
    ['四川大学望江校区','川大望江','川大北门','川大明德楼','明德楼','Wangjiang','SCU Wangjiang']);
 section(universityGate,'a8501');
 yield;
 section(mingde,'a8502');
 yield;
 patch(0,-26.85,151,16.52,.059,0xc5b8a4,paver);
 for(const [x,w] of [[-39,42],[28,51]]){
   for(let i=0;i<2;i++){
     const z=-156.5+70*i;
     keep(x,z,w,60,0,'#739e71');
     alley(x,z,w,60,4,9.7);
     patch(x,z,2.57,60.2,.081,0xbcaf98,paver);
     for(const q of [-1,1]){
       patch(x+q*w*.47,z,1.12,58,.068,0xc0b4a0,paver);
       for(let j=-1;j<=1;j++)tree(x+q*w*.246,z+j*16,7.33,true)
     }
     lampPost(x+1.95,z-22);lampPost(x-1.95,z+22)
   }
   patch(x,-121.5,w,8.65,.071,pale,paver)
 }
 yield
}
