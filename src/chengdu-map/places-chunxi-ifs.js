 // IFS. Both 248 m towers flank the west mall. Two slimmer hotel /
 // residence towers occupy the strip between the eastern service roads.
 function* international(){
   district(27,'成都 IFS · 国际金融中心',103,-163,190,299,249,596,4350);
   destination('成都 IFS','红星路的玻璃双塔之间是商场。抬头找屋檐上的熊猫和竹子，向东过纱帽街到太古里。',
     ['IFS','国际金融中心','成都国际金融中心','红星路三段','熊猫','熊猫墙','IFS熊猫','Chengdu IFS'],
     9,-97,34,-117,34,[-61,-43,54,45,-135,39,52],.72);
   court(70,-163,121,280,0xbab9b6);
   for(let i=0;i<14;i++){
     const v=-286+18.7*i;
     if(abs(v+160)>11)tree(...point(22,v),7.67);
     if(i%2===0)lampPost(...point(18,v),6.2)
   }
   for(const [n,u,v,w,d,H] of [
     [1,85,-269,62,42,248],[2,65,-51,62,43,248],
     [3,174,-187,24,56,188],[4,170,-68,22,63,198]
   ]){
     parcel(n,u,v,w,d,(x,z)=>{
       const twin=n<3,h=twin?36.05:22,glass=twin?0x425f78:0x587489;
       if(twin){
         retail(x,z,w,d,7,5.15,0x365261,0xd4cfc8,true);
         face(x-w/2,z,half).canopy(14)
       }else{
         block(x,z,w,d,0,h,0x46444a,marble);
         crown(n===3?'IFS':'RESIDENCES',x,z,w,6,15,2.16,1)
       }
       const W=w-(twin?5:2),D=d-(twin?4:10);
       block(x,z,W,D,h,H-7,glass,office);
       block(x,z,W-.37,D-.37,H-7,H-1.18,0x314259,pane);
       block(x,z,W-.8,D-.8,H-1.18,H,silver,bronze);
       for(const s of [-1,1]){
         const C=x+s*(W*.5+.16),F=z+s*(D*.5+.16);
         box(C,z,.46,5,h,H-.1,0x263849,mirrorGlass);
         box(x,F,4.43,.44,h,H-.1,0x203547,mirrorGlass);
         for(const k of [-1,1]){
           box(C,z+k*(D*.5-1.85),.62,3.92,h,H,0x7e9bae,office);
           box(x+k*(W*.5-1.79),F,3.6,.64,h,H,0x8aa8bc,office);
           box(C,z+k*D*.5,.16,.14,h,H,0x82bfd5,whiteLight)
         }
         for(let k=0;k<8;k++)box(x+W*(k/7-.5),F,.193,.82,H-7.3,H,0xb7cdd5,bronze)
       }
       for(const y of [h+3,H*.49,H*.72,H-8]){
         rim(x,z,W+.52,D+.52,y,1.73,0x273546,mirrorGlass);
         rim(x,z,W+.59,D+.59,y+1.69,.23,0x83bbc9,light)
       }
       pin(x+W*.5,z-D*.5,H);
       if(twin){
         sign('IFS',x,H-13,z+(D*.5+.73)*(n===2?1:-1),14,4.75,silver,n===2?0:PI);
         sign('IFS',x-W*.5-.73,H-13,z,13,4.5,cream,half)
       }
       fine(()=>{
         for(const s of [-1,1]){
           const v=z+s*(D*.5+.07),u=x+s*(W*.5+.07);
           for(let j=1;j<W/2;j++)box(x-W/2+2*j,v,.118,.22,h,H-.2,0x8ca5b3,bronze);
           for(let j=1;j<D/2;j++)box(u,z-D/2+2*j,.22,.118,h,H-.2,0x8ca5b3,bronze)
         }
       })
     });yield
   }
   parcel(5,81,-161,94,164,(x,z)=>{
     const h=retail(x,z,94,164,7,5.15,0x41616f,cream,false,[0,1,2,3],12);
     for(let k=0;k<4;k++){
       const W=k%2?164:94,s=k<2?1:-1;
       const f=face(x+(k%2?s*47:0),z+(k%2?0:s*82),-k*half);
       f.wall(0,0,W,.25,5.15,h,0xc6bdad);
       f.wall(0,.245,W,.26,5.15,13.8,0x786453,15);
       f.canopy(18,4.8,4.2,0xd0b977);
       if(k<3){
         f.wall(0,.45,W,.58,h-8,h,0x455465,office);
         f.type('IFS',0,h-4.1,.98,13,4.67,silver)
       }
     }
     const f=face(x-47,z,half);
     for(let j=0;j<8;j++){
       const u=-71.75+j*20.5,c=[0x394457,0xc59657,0x826e62,0xc6ad88][j%4];
       f.wall(u,1.02,19.8,1.7,5.14,14.4,c,j===1?light:bronze,true);
       f.wall(u,1.91,19.7,.14,14.32,14.55,lamp,whiteLight);
       if(j!==1&&j!==6)fine(()=>{
         for(let i=0;i<14;i++)f.wall(u+i*1.36-8.84,1.97,.13,.16,5.14,14.23,0xe8cf9c,bronze)
       })
     }
     for(const [u,W,b,H] of [[-65,28,15,44],[-24,29,20,45],[12,27,20,45],[69,22,17,42]]){
       f.wall(u,-4,W,14,b,H,0x494742,15,true);
       f.wall(u,3.22,W-.38,.61,b,H-6.3,0xe3ede7,light,true);
       f.wall(u,3.6,W-.4,.31,H-6.33,H-5.97,0xffefba,whiteLight);
       if(u===69){
         f.type('IFS',u,28.7,3.68,16.27,5.6,0x344351);
         f.type('国际金融中心',u,23.6,3.69,17.4,2.39,0x394957)
       }else{
         const pale=u===-65?0x305647:u===12?0x294c73:0xa86847;
         f.wall(u,3.577,W-1.51,.23,b+.69,H-7,pale,bronze);
         f.type(u===-65?'竹影':u===12?'天府':'锦城',u,H-14,3.85,9.7,4.7,cream);
         f.type(u===-65?'BAMBOO':u===12?'TIANFU':'CHENGDU',u,b+2.9,3.85,10.3,1.42,cream);
         for(let k=-1;k<=1;k+=2)f.wall(u+(W*.45-1)*k,3.783,.118,.11,b+1.65,H-8.2,0xe1b66a,light);
         block(x-40,z+u,11,W,H,H+.55,0x414845);
         fine(()=>{
           for(let i=-4;i<=4;i++)f.wall(u+W*i/10,3.21,.18,.21,H-5.94,H,carbon)
         })
       }
     }
     pandaTerrace(x-47,z+44,h);
     // Rooftop green ribbon, canopy, trees and a curved arcade. Keep
     // planted areas clear of the central glass skylight.
     for(let i=0;i<18;i++){
       const a=PI*(i+.5)/18,X=x+36*sin(a),Z=z+69*cos(a);
       const A=-atan2(69*sin(a),36*cos(a)),W=hypot(69*sin(a),36*cos(a))*PI/18;
       block(X,Z,W+.28,5.63,h,h+6.55,0x685239,15,A);
       box(X,Z,W+.53,7.46,h+6.49,h+6.83,0xf9d98a,whiteLight,A);
       if(i%2===0){
         const u=x+26*sin(a),v=z+54*cos(a);
         drum(u,v,h,h+.83,3.6,3.25,green,grass,11);
         drum(u,v,h+.83,h+4,.21,.15,0x795235,0,5);
         oval(u,h+4.55,v,2.9,2.42,2.8,0x649550,0,8,4);
         diskHit(u,v,.24,h,h+4.22)
       }
     }
     for(const s of [-1,1]){
       const a=x-12,b=z+s*38;
       ring(a,b,h+.033,9.31,15,0x9dba64,grass,25);
       ring(a,b,h+.047,9.24,9.59,0xffe290,light,25)
     }
   });yield
 }
 // Original stylised panda leaning over a bamboo planter. No photograph,
 // logo artwork or third-party model is embedded in the game.
 function pandaTerrace(x,z,h){
   const white=0xf6f4e9,dark=0x192332;
   oval(x-2,h-5,z,4,6.88,4.83,white,0,16,10);
   oval(x-2,h-.6,z,4.7,3.54,5.2,dark,0,16,8);
   oval(x-.4,h+2.65,z,5.45,4.79,5.45,white,0,16,10);
   hit(x-2,z,7.21,9,h-11.1,h+.53);
   diskHit(x-.4,z,5.23,h+.53,h+6.72);
   for(const s of [-1,1]){
     oval(x-.22,h+6.13,z+s*3.74,1.73,1.72,1.52,dark);
     oval(x-5.12,h+2.95,z+s*2.05,.87,1.51,1.38,dark);
     oval(x-5.94,h+3.28,z+s*1.98,.15,.295,.26,white,0,8,4);
     oval(x-.73,h-10,z+s*4.45,2.62,2.23,2.63,dark);
     oval(x-3.48,h-1.05,z+s*4.69,2.97,1.83,1.97,dark);
     diskHit(x-1,z+s*4.64,2.09,h-11.46,h-8.78)
   }
   oval(x-5.73,h+1.5,z,.63,.54,.93,dark);
   for(let k=0;k<5;k++){
     const X=x+4.77+k*.59,Z=z-5.38+.81*k,H=h+6+k*.78;
     rod([X,h,Z],[X,H,Z-2],.22,0x9db856,0,6);
     for(let j=-1;j<2;j++)rod([X,H-1,Z-1.65],[X-j*.51,H-.7+j,Z-3.73],.18,0x689445)
   }
 }
