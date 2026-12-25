 // Gymnasium, natatorium and stadium step diagonally down to the
 // southeastern campus frontage. Spectators can step onto the apron.
 function dome(x,z,r,h,stretch,caption){
   const n=24;
   drum(x,z,0,h-3.1,r-2.35,r-2.35,0x457489,office,n,stretch);
   drum(x,z,h-3.1,h-.5,r-2.35,r-.3,0x507d89,mirrorGlass,n,stretch,false);
   drum(x,z,h-1,h,r-.11,r+.1,0xe3ded0,0,n,stretch);
   hit(x,z,2*r-4.7,2*(r-2.35)*stretch,0,h,0,true);
   const face=schools.roofShape(x,z,r*2,r*stretch*2,h,0);
   for(let i=0;i<n;i++){
     const a=i*twice/n,b=(i+1)*twice/n;
     const P=(D,H,u)=>pt(x,z,D,H,u,stretch);
     const left=P(r,h,a),right=P(r,h,b),u=P(r*.51,h+4.3,a),v=P(r*.51,h+4.3,b);
     face(left,right,v,u);quad(left,right,v,u,i%2?0xdcd7c7:0xc8c6bf,bronze);
     rod(P(r-4.6,0,a),left,.47,ivory);
     rod(left,u,.34,chalk);
     const A=P(r*.35,h+4.7,a),B=P(r*.35,h+4.7,b);
     face(u,v,B,A);quad(u,v,B,A,0x446c80,mirrorGlass)
   }
   drum(x,z,h+4.58,h+4.71,r*.35,r*.35,0xdddfdd,0,n,stretch);
   hit(x,z,r*.7,r*.7*stretch,h,h+4.71,0,true);
   sign(caption,x,7.61,z+(r-1.39)*stretch,13.75,2.28,0xffdec2);
   block(x,z+(r-2.18)*stretch,22.1,8.71,4.33,4.87,ivory);
   for(const side of [-1,1])block(x+side*9.64,z+(r+.77)*stretch,.61,.61,0,4.33,ivory)
 }
 function grandstand(side){
   const x=505.34,z=20.13,a=-.783,c=cos(a),s=sin(a);
   const p=(u,v)=>[x+side*u*c-v*s,z+side*u*s+v*c];
   for(let j=0;j<8;j++){
     const h=3.5+j*.81,u=(side<0?51.72:66.06)+j*2.97;
     block(...p(u,0),2.97,90,0,h,ivory,0,a);
     box(...p(u,0),2.97,87.4,h,h+.13,j<4?0x3069a3:0xc24533,seat,a)
   }
   for(let j=-2;j<=2;j++)block(...p(side<0?71:85.34,j*20),.56,1.32,8.44,17.92,0x78858a,0,a);
   block(...p(side<0?63:77.34,0),24.72,93.21,17.92,18.46,0xd9dacf,0,a);
   for(let j=-4;j<=4;j++)box(...p(side<0?63:77.34,j*10),24.77,.42,18.45,18.76,chalk,0,a)
 }
 function* qSports(){
   ring(242,195,.055,0,67,0xc3ba9e,paver);
   ring(337,103,.057,0,55,0xccc2aa,paver);
   ring(505,20,.081,0,106.4,0xe1d5c0,paver);
   athletic(505.34,20.13,-.783,34,39.5);
   qGoals(505.34,20.13,-.783,51.6,33.1);
   parcel(11,()=>dome(242,195,58.8,17.61,.99,'体育馆'));
   parcel(12,()=>dome(337,103,47.21,13.22,.952,'游泳馆'));
   for(const side of [-1,1])parcel(side<0?13:14,()=>grandstand(side));
   path([[99,86],[158,86],[216,108],[267,104],[287,97]],8.51);
   path([[158,86],[154,236],[187,270],[242,261]],7.81);
   path([[242,261],[339,231],[393,168],[427,115],[505,112],[537,97],[530,45]],9.72);
   path([[339,231],[337,162]],6.68);
   row(169,110,.67,10.87,10,12.31);row(189,119,12.63,.52,7,10.17);
   row(342,226,6.21,-8,8,11.58);yield;
   // Sports fields north-east of the compact campus core.
   athletic(427,-1010,-.67,33.86,39.22,7);
   qGoals(427,-1010,-.67,51.6,32.96);
   yield* qCourts();
   // Preserve the 34 original court numbers. The extra courts are between
   // lane eight and the east grandstand, with two cross aisles.
   const field=campusFrame(505.34,20.13,-.783);
   for(let j=0;j<4;j++){
     const [x,z]=field.pos(54.46,(j-1.5)*29.04);
     ballField(x,z,17.74,28.87,-.783);
     patch(x,z,17.74,28.87,.109,0x507361,0,-.783);
     schools.basketball(x,z,-.783,j%2?0x398c7c:0x427f89);
     yield
   }
   for(const [x,z,a] of [[601,-555,-.67],[556,-709,-.665]]){
     ballField(x,z,72.9,112.2,a);
     lawnPatch(x,z,72.9,112.2,a,0x468458);
     qGoals(x,z,a,53,34);
     for(const side of [-1,1]){
       patch(x+side*34*cos(a),z+side*34*sin(a),.17,106,.091,ivory,0,a);
       patch(x-side*53*sin(a),z+side*53*cos(a),68,.17,.091,ivory,0,a)
     }
     patch(x,z,68,.17,.091,ivory,0,a);
     ring(x,z,.091,9,9.24,ivory,0,24)
   }
   parcel(15,()=>{
     const x=438,z=-851,a=.82;
     block(x,z,146,75,0,13.11,0x6594a2,office,a);
     for(let j=0;j<4;j++)block(x,z,146.67,75.67-14*j,13.11+j*1.7,14.81+j*1.7,chalk,0,a)
   });yield
 }
 function qHospital(){
   // The outpatient foyer belongs to the existing west-side wing. Keep
   // the central opening and the approach clear even under the canopy.
   const {wall,bar,label}=campusFrame(-559,-895,0),green=0x146365,white=0xfff4de;
   const D=32.5;
   bar(0,D+.451,29.26,.73,4.08,6.99,green);
   label('电子科技大学医院',0,D+.856,21,5.51,1.86,white);
   bar(0,D+1.89,15.15,4.82,3.61,4.08,ivory);
   bar(0,D+4.31,15.27,.18,3.37,4.12,green);
   label('清水河校区　门急诊',0,D+4.427,7.8,3.731,.546,white);
   for(const f of [-1,1]){
     wall(6.77*f,D+3.06,.56,.56,0,3.61,ivory);
     bar(6.77*f,D+3.06,.777,.777,0,.86,green);
     bar(3.5*f,D+3.26,4.4,.32,3.46,3.589,0xe5fafe,251);
     bar(11.71*f,D+.869,.39,.086,4.63,6.44,white);
     bar(11.71*f,D+.871,1.81,.091,5.34,5.73,white)
   }
   wall(9.97,D+6.98,2.72,.63,.04,3.56,green);
   label('校医院',9.97,D+7.322,2.37,2.72,.668,white);
   label('急诊　←',9.97,D+7.322,2.05,1.66,.474,white);
   label('门诊　←',9.97,D+7.322,2.05,.911,.474,white);
   patch(-559,-854,46.38,17.1,.096,0xd4cbb7,paver);
   path([[-559,-847],[-559,-836],[-471,-836],[-413,-832]],5.97,0xc2b6a1,.098)
 }
 function quadCourt(x,z,w,d,r,h,a=0,tone=ivory){
   const c=cos(a),s=sin(a),p=(u,v)=>[x+c*u-s*v,z+s*u+c*v];
   college(...p(0,-(d-r)/2),w,r,h,a,tone,lattice);
   for(const side of [-1,1]){
     block(...p((w-r)*side/2,0),r,d-2*r,0,h-.31,tone,lattice,a);
     block(...p((w-r)*side/2,0),r+.5,d-2*r+.33,h-.47,h,ledge,0,a);
     const b=(w-13.81)/2;
     college(...p((b+13.81)*side/2,(d-r)/2),b,r,h,a,tone,lattice);
     block(...p(6.17*side,(d-r)*.5),1.48,r+.27,0,h+.5,ivory,0,a)
   }
   block(...p(0,(d-r)/2),10.86,r,9.32,h-.28,0x7c8586,office,a);
   block(...p(0,(d-r)/2),10.87,r+.51,h-.44,h,ledge,0,a);
   lawnPatch(x,z,w-2*r-2,d-2*r-2,a,sward)
 }
 const dormRows=[
   [[-538,-1274,66,17,20,1.314],[-510,-1297,69,17,20,1.32]],
   [[-501,-1176,55,17,20,-0.261]],
   [[-449,-1370,57,17,20,-0.257]],
   [[-435,-1300,62,17,20,1.312],[-397,-1336,86,12,20,1.305]],
   [[-415,-1211,71,17,20,1.312]],
   [[-413,-1115,60,13,20,1.306],[-395,-1050,48,12,20,1.303]],
   [[-372,-1142,68,17,20,0.088]],
   [[-358,-1079,68,17,20,-1.262],[-305,-1114,84,17,20,-1.397]],
   [[-354,-1347,55,17,20,-1.47],[-332,-1298,57,17,20,0.075]],
   [[-352,-958,56,17,20,1.319],[-309,-981,61,17,20,-0.7]],
   [[-351,-1014,50,12,20,-0.688]],
   [[-322,-1201,56,17,20,-1.303],[-279,-1188,72,15,20,1.287]],
   [[-280,-958,68,17,20,-0.451]],
   [[-266,-1039,64,17,20,0.521],[-237,-1094,83,17,20,0.666]],
   [[-248,-1282,65,13,20,-0.406],[-247,-1236,46,14,20,0.53]],
   [[-225,-1337,66,15,20,1.401]],
   [[-219,-1193,63,16,20,-1.028],[-184,-1172,65,16,20,-1.045]],
   [[-182,-1019,68,17,20,-1.045],[-163,-973,36,17,20,-0.694]],
   [[-168,-1126,65,17,20,-1.027],[-87,-1135,47,15,20,-1.035]],
   [[-144,-930,90,15,20,-0.941],[-106,-906,35,15,20,-0.289]],
   [[-134,-1170,50,17,20,0.505]],
   [[-121,-1007,60,16,20,-0.687],[-75,-991,60,16,20,-0.709]],
   [[-59,-1066,115,16,20,-0.259]],
   [[-36,-938,83,16,20,-1.018]],
   [[-33,-1279,57,17,20,-0.681],[7,-1242,43,10,20,-0.72]],
   [[-24,-1140,36,14,20,-0.693],[27,-1136,60,16,20,-0.708]],
   [[-18,-1185,83,17,20,0.509]],
   [[18,-1026,97,17,20,1.044]],
   [[30,-1284,46,17,20,0.866]],
   [[56,-1220,44,17,20,-0.678],[112,-1217,46,9,20,-0.676]],
   [[63,-1106,60,15,20,-0.705],[88,-1068,58,15,20,-0.507]],
   [[89,-1274,51,17,20,-0.733]],
   [[115,-1019,59,15,20,-0.299],[191,-1042,60,14,20,-0.29]],
   [[122,-1156,59,15,20,-0.71],[157,-1124,60,15,20,-0.611]],
   [[145,-1274,50,17,20,0.889],[170,-1187,60,14,20,0.876]],
   [[180,-1085,59,15,20,-0.389]],
   [[205,-1230,43,16,20,-0.701]],
   [[237,-922,50,12,20,0.242],[256,-962,48,10,20,0.233]],
   [[244,-1181,58,17,20,0.895],[245,-1111,62,16,20,0.889]],
   [[260,-1001,52,11,20,0.216],[333,-991,44,12,20,0.264]],
   [[284,-1067,32,12,20,-0.7],[328,-1083,47,17,20,-0.683]],
   [[291,-1129,47,17,20,-0.691]],
   [[291,-907,32,12,20,0.433],[322,-947,49,13,20,0.388]],
   [[298,-1270,75,17,20,0.075],[381,-1289,47,16,20,0.071]],
   [[337,-1202,45,17,20,1.183],[397,-1223,49,17,20,1.54]],
   [[379,-1172,63,17,20,-0.09]]
 ];
 function* qTeaching(){
   // Linked four- and five-storey courts by the northern end of the avenue.
   for(const [id,x,z,r,h] of [[16,51.81,-750.44,71.31,17.65],[17,134.88,-666.89,71.38,17.65],
      [18,160.31,-774.69,74.51,21.63],[19,-48.41,-563.21,78.8,21.32],
      [20,-130.3,-633.6,49.18,16.62],[21,-96.63,-670.43,49.14,16.68],
      [22,-139.88,-711.81,53.1,18.8],[23,182,-535.4,51.33,17.61]]){
     if(id<=18)parcel(id,()=>pinxueCourt(id,x,z,r,id===18?5:4));
     else parcel(id,()=>quadCourt(x,z,r,r,min(14,r*.22),h,PI/4));
     yield
   }
   parcel(49,pinxueLinks);yield;
   parcel(24,()=>{
     const x=255,z=-485.44;
     college(204,-450.9,91,17,17.83);
     college(277,-478,78,16.34,17.42,-.785);
     college(288,-541,68.4,17.14,17.42,.783);
     college(241.11,-564.9,39.1,16,17.82);
     block(x,z,61,4.27,8.4,10.18,0x85968b,office,.765)
   });
   parcel(25,()=>quadCourt(317,-676,128,102,19,25.63,-.035));
   parcel(26,xuanbang);
   // The wing, high-rise and clock can be struck and repaired separately.
   // Keep the teaching block's existing address for old street visits.
   plots.get('a8326').lots[0].creatureCover=true;
   campusPart(15,16,()=>college(449,-237,51,13.77,31.75,1.641)).creatureCover=true;
   campusPart(16,21,xuanbangNorth).creatureCover=true;
   campusPart(17,15,xuanbangClock).creatureCover=true;
   yield;
   path([[-20,-667],[-21,-873]],7.44);
   path([[58,-581],[274,-581],[342,-530],[389,-492],[416,-397],[414,-257],[405,-131],[417,-61]],8.26);
   plaque(67,-585,'品学楼');plaque(147,-441,'立人楼');
   row(141,-613,14.81,0,13,13.1);row(422,-361,0,12.33,3,13.6);row(422,-288,0,12.33,7,13.6);
   yield;
   for(const [id,x,z,w,d,h,r] of [[27,-546,-786,95,71,19,16],[28,-291,146,101,52,21,15],
     [29,-272,220.8,97,53,20,14],[30,-403,18,120,83,29,17],[31,-524,-410,159,94,16,23],
     [32,-419,-104,88,92,24,16],[33,-522,-515,164,54,10,13],[34,-523,-669,119,68,17,16],
     [35,-551,-594,102,69,17,16]]){
     parcel(id,()=>quadCourt(x,z,w,d,r,h));if(id%3===0)yield
   }
   const west=[[-348,283,84,23,31,.089],[-244,297,81,21,31,.082],[-564,18,77,85,36,0],
     [-503,17,42,77,27,0],[-474,-208,123,16,15,0],[-498,-277,80,18,16,0],
     [-426,-889,108,41,13,1.29],[-559,-895,59,65,26,0],[-253,-913,87,37,11,-.303],
     [80,-964,128,34,11,-.21],[-500,-1073,93,33,12,1.32],[-480,-239.5,14,44,14,0]];
   const halls={
     6:['学生活动中心',1,['社团活动','成电舞台','学生服务']],
     8:['银桦 · 紫荆 · 芙蓉餐厅',0,['银桦餐厅','紫荆餐厅','芙蓉餐厅']],
     9:['家园 · 思源 · 学子餐厅',0,['家园餐厅','思源餐厅','学子餐厅']],
     10:['清水河商业街',2,['文印','生活超市','书店']]
   };
   for(let j=0;j<west.length;j++){
     parcel(36+j,()=>{
       if(halls[j])return commonsHall(west[j],...halls[j]);
       college(...west[j]);
       if(j===7)qHospital()
     });
     if(j%5===0||halls[j])yield
   }
   parcel(48,()=>{
     college(-461,-973,64.8,39.1,18.34,-.246,0xbb7d67,lattice);
     const {bar,label}=campusFrame(-461,-973,-.246);
     bar(0,20.35,26.6,2.17,6.51,8.96,0x543a36);
     label('成电会堂',0,21.48,8.52,7.73,1.61,gold)
   });
  qWestGate();yield;
   path([[-643,-327],[-443,-325],[-383,-219],[-335,-96],[-335,41],[-277,51],[-232,100],[-173,100],[-99,86]],9.45);
  path([[-439,-326],[-453,-557],[-450,-645],[-481,-725]],6.47);
  path([[-381,-725],[-381,-685],[-368,-606],[-360,-603]],5.8);
   path([[-21,-873],[-78,-855],[-322,-851]],7.26);
   row(-413,-221,-5.18,-11.62,8,17.63,true);
   row(-301,-842,14.82,-.04,18,15.2);
   yield;
   // Compact outer dormitory wings. Each pair shares one address.
   // Keep the original address on the first wing. A second building has
   // independent supports so a strike next door cannot drop both blocks.
   for(let i=0;i<dormRows.length;i++){
     for(const [j,row] of dormRows[i].entries()){
       if(!j)parcel(50+i,()=>dormWing(row,i,j));
      else parcel(7300+i+50*(j-1),()=>dormWing(row,i,j))
     }
     yield
   }
 }
