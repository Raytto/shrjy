function clockDial(angle){
 const c=cos(angle),s=sin(angle);
 const p=(x,y,d=.04)=>[x*c-(2.811+d)*s,25.46+y,x*s+(2.811+d)*c];
 const r=1.418;
 quad(p(-r,-r),p(r,-r),p(r,r),p(-r,r),cream,239)
}
function huaxiTower(){
 const masonry=0x777472;
 // A true walk-through barrel under the modern square pavilion. The
 // contact strips follow the arch instead of closing the gateway.
 for(const q of [-1,1]){
   block(q*4,0,3.48,11.455,0,12.03,masonry);
   for(const v of [-1,1]){
     box(q*2.523,v*5.734,.475,.526,0,5.33,sand);
     for(const y of [3.75,9.634])glazing(q*4.14,v*5.754,v===1?0:PI,2.024,y-1.036,1.984,1,0x304254,2)
   }
   glazing(q*5.762,0,-q*half,9.72,6.16,2.76,3,0x41505c)
 }
 const X=a=>2.286*cos(a),Y=a=>4.121+2.26*sin(a);
 for(let i=0;i<18;i++){
   const a=i*PI/18,b=(i+1)*PI/18,x=X(a),u=X(b),y=Y(a),v=Y(b);
   for(const f of [-1,1]){
     const Q=(a,r)=>[r*cos(a),4.121+r*sin(a),f*5.973];
     quad([x,y,f*5.731],[u,v,f*5.731],[u,6.425,f*5.731],[x,6.425,f*5.731],masonry);
     quad(Q(a,2.284),Q(b,2.284),Q(b,2.79),Q(a,2.79),i%2?sand:0xb56b59)
   }
   quad([x,y,-5.732],[u,v,-5.732],[u,v,5.732],[x,y,5.732],0x615a54);
   hit((x+u)*.5,0,abs(u-x),11.46,min(y,v),6.435)
 }
 block(0,0,4.564,11.46,6.403,12.03,masonry);
 block(0,0,11.722,11.72,12.01,12.443,0x5c5147);
 block(0,0,11.609,11.61,12.439,17.508,verm);
 block(0,0,10.51,10.51,17.495,19.79,0x983b2d);
 for(let j=0;j<4;j++){
   const a=j*half,c=cos(a),s=sin(a),at=(u,d)=>[u*c-d*s,u*s+d*c];
   glazing(...at(0,5.82),a,7.506,13.749,2.762,3,0x59616a,4);
   box(...at(0,6.065),6.049,1.177,12.401,13.071,0xbb5133,0,a);
   box(...at(0,6.665),6.112,.172,13.872,14.029,0xe79259,0,a);
   for(const u of [-4.952,4.952])box(...at(u,5.806),1.513,.23,13.266,16.579,pale,0,a);
   for(let i=-4;i<=4;i++)box(...at(.66*i,6.635),.143,.157,13.055,13.9,0xbe593b,0,a);
   fine(()=>{
     for(let k=-4;k<=4;k++)box(...at(k*1.177,6.107),.493,.948,16.701,17.216,0x98643d,0,a);
     for(let k=0;k<21;k++){
       const y=.512+k*.534;
       for(const f of [-1,1])trim(...at(f*4.168,5.762),3.124,y,.029,0x9a9289,0,a)
     }
   })
 }
 tiled(0,0,17.51,14.96,14.96,4.688,1.845,0,1.331);
 block(0,0,5.61,5.611,19.831,28.277,0xb8422d);
 for(let i=0;i<4;i++){
   const a=i*half,c=cos(a),s=sin(a);
   box(-5.628*s,5.628*c,4.76,2.26,17.956,19.25,verm,0,a);
   quad([c*2.6-6.777*s,19.189,c*6.777+s*2.6],[-6.777*s,21.8,c*6.777],[-c*2.6-6.777*s,19.189,c*6.777-s*2.6],null,sand);
   tiled(-5.14*s,5.14*c,19.19,6.439,5.63,2.64,4.12,a+half,.17);
   clockDial(a);
   glazing(-2.832*s,2.832*c,a,5.146,27.28,.776,3)
 }
 box(0,0,5.891,5.891,23.679,23.847,0x873727);
 tiled(0,0,28.397,9.57,9.57,3.916,.162,0,1.18);
 drum(0,0,32.201,32.721,.435,.219,verm,0,9);
 drum(0,0,32.648,33.296,.257,.316,sand,0,9);
 drum(0,0,33.294,33.561,.317,.043,sand,0,9)
}
function greyWing(x,z,w,d,h,a,entrance,dormers=4){
 const c=cos(a),s=sin(a),at=(u,v)=>[x+u*c-v*s,z+u*s+v*c];
 const grey=0x7e807d;
 block(x,z,w,d,0,1.395,0x79746b,0,a);
 block(x,z,w,d,1.379,h,grey,0,a);
 for(const y of [1.36,h*.55,h-.423])box(x,z,w+.282,d+.284,y,y+.177,0xbf8276,0,a);
 const n=max(3,round(w/3.734));
 for(const q of [-1,1]){
   const edge=at(0,q*(d*.5+.022));
   for(let i=0;i<2;i++){
     glazing(...edge,a+(q<0?PI:0),w-1.669,2.344+i*(h*.469),h*.253,n,0x454f56);
     glazing(...at(q*(w*.5+.022),0),a-q*half,d-1.134,2.3+i*h*.469,h*.247,max(2,round(d*.217)),0x41545a)
   }
   fine(()=>{
     for(let i=-1;i<=1;i++)box(...at(w*.39*i,q*(d*.5+.053)),.338,.304,1.461,h-.318,pale,0,a)
   })
 }
 tiled(x,z,h,w+2.19,d+2.209,min(4.93,d*.277),max(3,w-d*.59),a,.762);
 if(entrance){
   const q=entrance,v=q*(d*.5+.35);
   block(...at(0,v),6.17,1.387,0,5.397,sand,0,a);
   trim(...at(0,v+q*.751),3.41,.129,4.021,wood,0,a);
   box(...at(0,v),7.068,2.227,5.311,5.589,0x4c4c48,0,a);
   for(let i=0;i<dormers;i++){
     const u=(i-(dormers-1)*.5)*w/(dormers+1),edge=q*(d*.5-1.53);
     const p=(U,H,V)=>[x+U*c-V*s,H,z+U*s+V*c];
     quad(p(u-1.435,h+.49,edge),p(u,h+2.33,edge),p(u+1.435,h+.49,edge),null,sand);
     trim(...at(u,edge+q*.094),.832,h+.78,.985,paper,0,a);
     for(const j of [-1,1])rod(p(u+j*1.541,h+.463,edge),p(u,h+2.464,edge),.104,pale)
   }
 }
}
function hede(){
 greyWing(-145.5,-149.4,50.49,18.624,10.56,0,1,4);
 block(-145.5,-141.088,11,10.832,0,15.537,0x706e6b);
 glazing(-145.5,-135.633,0,10.172,5.323,3.514,3,0x465052);
 for(let i=0;i<3;i++){
   const w=11-2.076*i,y=15.4+3.26*i;
   block(-145.5,-141.088,w,10-i*1.689,y-2.15,y,0x71504b);
   glazing(-145.5,-136.034-i*.8445,0,w-.64,y-1.83,1.484,4);
   tiled(-145.5,-141.088,y,w+3.628,13.432-i*1.749,i===2?3.58:2.292,w*.482,0,1.384)
 }
 trim(-145.5,-135.623,3.425,.2,4.23,wood);
 box(-145.5,-135.684,3.375,.168,4.45,5.151,0x332f2a);
 sign('合德堂',-145.5,4.799,-135.531,2.939,.663,0xe5c086)
}
function lotusPool(){
 // Ornamental reflecting basin, not a second swimming/boat volume. The
 // 20 cm lip can be crossed without getting the avatar stuck.
 const border=model.lotus=[[-51.5,21.4],[48.2,21.8],[42.4,32.3],[36.4,39.9],[28.4,46.6],[17.4,51.4],[6.8,53.5],[-5.8,52.7],[-17.8,49.5],[-32.8,42.9],[-44.1,33.3],[-48.1,28.3]];
 for(let i=0;i<border.length;i++){
   const [x,z]=border[i],[u,v]=border[(i+1)%border.length];
   quad([0,.127,31],[u,.127,v],[x,.127,z],null,0x4f9291,water);
   block((x+u)*.5,(z+v)*.5,hypot(u-x,v-z)+.3,.56,0,.283,0xa59989,0,atan2(v-z,u-x));
   if(i%2===0)tree(x*1.116,(z-32)*1.247+32,7.97)
 }
 fine(()=>{
   for(let i=0;i<42;i++){
     const a=i*2.39996,x=33*cos(a)*(i%5*.124+.524),z=34+11*sin(a)*(.6+.11*(i%4));
     ring(x,z,.195+(i%4)*.016,0,.52+(i%3)*.14,i%2?0x448055:0x568847,0,7,.74);
     if(i%3===1)drum(x,z,.268,.618,.143,.292,i%2?0xf4e4d8:0xd98a98,0,6)
   }
 })
}
function westTrack(){
 // Multi-sport field (262113464) west of the historic college buildings.
 const x=-192,z=-54,r=34.448;
 keep(x,z,82,164,0,'#71a17d');
 patch(x,z,r*2,83.8,.076,0x568f59,grass);
 for(const q of [-1,1]){
   const start=q<0?PI:0;
   ring(x,z+q*41.9,.078,0,r,0x57965a,grass,28,1,start,start+PI);
   ring(x,z+q*41.9,.079,r,r+6.4,0xac5441,0,28,1,start,start+PI);
   patch(x+q*(r+3.2),z,6.4,84,.08,0xac5441);
   for(let j=0;j<=5;j++){
     const l=r+1.28*j;
     ring(x,z+q*41.9,.087,l-.04,l+.04,paper,0,24,1,start,start+PI);
     patch(x+q*l,z,.09,83.84,.089,paper)
   }
   patch(x+q*31,z,.126,98,.093,paper);
   patch(x,z+q*49,62,.128,.094,paper);
   patch(x,z+q*34.5,37,.116,.094,paper);
   for(const k of [-1,1]){
     patch(x+18.5*k,z+q*41.75,.143,14.5,.094,paper);
     rod([x+3.66*k,0,z+q*49],[x+3.66*k,2.44,z+q*49],.086,paper);
     diskHit(x+3.66*k,z+q*49,.087,0,2.44)
   }
   rod([x-3.66,2.44,z+q*49],[x+3.66,2.44,z+q*49],.086,paper)
 }
 patch(x,z,62,.138,.096,paper);ring(x,z,.097,9,9.148,paper)
}
function* westChina(){
 campus(86,'四川大学 · 华西校区',-587.1,-10884.1,486,393,0,34);
 keep(0,1.3,18,58);keep(-1,35.5,105,38);keep(-1,-109,19,149,0,'#74956b');
 clockTower();
 pin(85,'川大华西','华西钟楼 · 荷花池',15.87,16.2,16.1,[26,69,23,0,14,0,54],
   ['四川大学华西校区','川大华西','华西坝','荷花池','West China','Huaxi'],.35);
 // Position the district label inland so it does not overlap the tower.
 const d=marks[marks.length-1];[d.x,d.z]=world(-1.3,-103.6);
 section(huaxiTower,'a8601');
 patch(0,0,15,39.48,.07,0xb7ada0,paver);
 patch(-1.687,14,121,10.48,.067,0xd0c9b6,paver);
 path('华西钟楼步道',[16.2,16.1],[0,10],[0,-8],[0,-20.8],[0,-34.2],[9.3,-34.2]);
 yield;
 for(const q of [-1,1]){
   const x=40.21*q;
   keep(x,-12.4,56.4,20.4);
   section(()=>greyWing(x,-12.4,54.49,18.32,11.13,0,1,6),q<0?'a8602':'a8603');
   for(let i=0;i<7;i++)shadeTree(q*(13+i*8.04),4.146,8.41+i%2*1.54);
   yield;
   const u=q<0?-44.3:41.5;
   keep(u,-74.5,30.21,58.46);
   section(()=>{
     greyWing(u-q*3.61,-74.5,56.5,18.461,10.629,half,q,5);
     for(const k of [-1,0,1])greyWing(u+q*6.26,-74.5+k*22.465,15.76,10.241,9.637,0,0)
   },q<0?'a8604':'a8605');
   yield;
   const U=q<0?-42.5:45.5;
   keep(U,-150.3,41.26,56.3);
   section(()=>{
     greyWing(U-q*12.52,-150.256,49.93,13.751,10.12,half,q,5);
     for(const k of [-1,1])greyWing(U+q*2.88,-150.336+k*18.67,32.08,13.67,10.487,0,0)
   },q<0?'a8606':'a8607');
   yield
 }
 keep(-145.5,-149.4,53.8,26.2);
 section(hede,'a8608');
 yield;
 for(const [z,d] of [[-72,61.98],[-148,62.48]]){
   for(const q of [-1,1]){
     const u=-1.54+q*5.98;
     patch(u,z,4.74,d,.058,0x6f934f,grass);
     for(let i=0;i<6;i++)tree(u,z+(i-2.5)*10.45,9.92+(i%3),i%2===1)
   }
   patch(-1.54,z,4.13,d,.058,0xcac6b1,paver)
 }
 lotusPool();westTrack();yield
}
