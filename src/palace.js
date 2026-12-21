/* @include city/royal/park-directory.js */
/* @include city/royal/tower-and-crown.js */
function palaceDistrict(){
 clockTower(...clockSite,43.2,39.6,208.15,.007);
 if(typeof clockSquare==='function')clockSquare();
}

/* @include city/royal/apartments.js */

/* @include city/royal/ensemble.js */
/* @include city/royal/square-and-pools.js */
function metroHeadquarters(){
 // High glass slab, an offset lower wing, enclosed garden and the two western metro portals.
 const outline={frame:0xc0ced6,cap:0xe1ebeb,dark:0x356584,skin:187,ratio:.987,trim:1};
 const a=pavilionAt(42,863,715,84.96,32.9,104.6,'成都地铁大厦 A 座',{...outline,step:4.06,floors:26,side:1,sign:89,dense:2,rot:.024,chunk:4,pent:2.86});
 const b=pavilionAt(42,815,807,40.16,35.9,78.6,'成都地铁大厦 B 座',{...outline,floors:19,side:0,sign:345,dense:2,rot:.015,pent:2.1});
 for(const k of [0,2]){
    const f=streetSide(a,k);
    const banner=f.board(a.levels-1,4.21,98.68,.614,18.98,4.186,89,0x223c51);
    const x=4.21*k;
    for(let i=0;i<5;i++)f.trim(banner,-9.043+i*.57,98.426-i*.21,.692,.391,2.31-i*.21,.099,i<2?0x2d8ac1:0xffffff)
 }
 for(let f of [a,b]){
   for(let j of [-1,1])for(let i=0;i<f.levels;i++){
      const c=blockAt(f,i,'wall',j*(f.w/2-.21),f.step*(i+.5),-f.d*.5,1.461,f.step+.01,.612,0xe4eeee,4);
      band(f,c,j*(f.w/2-.21),f.step*(i+.5),-f.d*.5-.354,.292,f.step,.176,0x7ac9ea,7)
   }
 }
 pavilionAt(42,883,792,51,22.46,18.2,'成都地铁大厦 · 交流中心',{...outline,floors:4,dense:1,side:1,sign:345});
 pavilionAt(42,786,734,20,48.6,14.5,'地铁大厦 · 西厅',{...outline,floors:3,dense:1,side:2});
 parkMetro(...gp(42,941,714),0,95,'世纪城站','A');parkMetro(...gp(42,947,831),PI,95,'世纪城站','B');
 kioskSign(42,926,727,8.351,HPI,89);
 stripTrees(42,778,665,930,665,8.82,1.23,1);
 stripTrees(42,923,682,923,717,6.154,1.032,2);
 stripTrees(42,924,758,927,834,8.74,1.262,4);
 for(let u of [782,848,872,906])stripTrees(42,u,746,u+10,746,5,1.05,3);
 for(let j=0;j<4;j++)parkBench(...gp(42,799+j*28,750),0)
}

/* @include city/royal/portico-and-fountain.js */

/* @include city/royal/stairs-and-hall.js */

