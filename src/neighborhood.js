// NORTH BLOCK START
// Jinyue Road to Jincheng Avenue. Source pixels in survey 54, physical sizes in metres.
function northBlockSkin(id,g){
 if(id<432||id>439)return false;
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const poly=(c,...v)=>{g.beginPath();for(let i=0;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.closePath();g.fillStyle=c;g.fill()};
 const word=(s,x,y,w,h,c,wt=700)=>{
   g.save();g.font=wt+' 96px "Microsoft YaHei UI","Microsoft YaHei",Arial,sans-serif';
   g.translate(x,y);g.textAlign='center';g.textBaseline='middle';g.scale(w/max(1,g.measureText(s).width),h/96);
   g.fillStyle=c;g.fillText(s,0,0);g.restore()
 };
 g.save();g.clearRect(0,0,512,512);
 if(id===436||id===437){
   // Four bays by four floors. The transparent glazing accepts both reflected
   // daylight and the world's individually lit night-window pattern.
   const tower=id===436;
   for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      const x=i*128,y=j*128,k=(7*i+3*j+i*j)%9;
      const tint=tower?(k<4?'rgba(71,111,153,.61)':'rgba(97,135,173,.55)'):(k<3?'rgba(45,69,92,.65)':'rgba(66,99,128,.63)');
      rect(x,y,128,128,tint);
      if(tower){
         rect(x,y,128,6,'#526477');rect(x,y+6,128,3,'#b7c5d2');
         rect(x,y,9,128,'#596d81');rect(x+6,y,6,128,'#b3c4d3');
         rect(x+12,y+8,4,118,'#3f4f60');rect(x+60,y+10,6,118,'#8e9faf');
         rect(x+65,y+11,4,117,'#354855');rect(x+98,y,3,128,'#768ea4');
         rect(x+16,y+9,109,23,'rgba(35,60,94,.34)');
         if(k===2||k===6){
            rect(x+72,y+75,25,28,'#405268');rect(x+72,y+74,25,6,'#adbfca')
         }
         rect(x+15,y+121,114,7,'#667a8f')
      }else{
         rect(x,y,128,14,'#263e4c');rect(x,y+14,128,4,'#82939e');
         rect(x+5,y,5,128,'#71828d');rect(x+11,y,4,128,'#243944');
         rect(x+67,y+18,3,110,'#263e48');rect(x+70,y+18,2,110,'#91a4b0');
         rect(x+15,y+110,113,7,'#87969c');rect(x+18,y+119,110,6,'#445967');
         if(k===1||k===3||k===6){
            poly('#34516c',x+20,y+69,x+58,y+69,x+62,y+94,x+24,y+94);
            rect(x+22,y+93,42,5,'#b4bfc0')
         }
      }
   }
 }else if(id===438){
   // Faceted silver cassette panels. The three tiers have independent slopes.
   rect(0,0,512,512,'#93a0ac');
   for(let j=0;j<3;j++)for(let i=-1;i<3;i++){
      const H=512/3,W=256,x=W*i+(j%2)*128,y=j*H;
      poly((i+j)%2?'#cfd5d9':'#dce1e1',x+1,y+1,x+W-1,y+1,x+W*.5,y+H-2);
      poly((i+j)%2?'#c4cdd2':'#cfd6da',x+1,y+H-1,x-W*.5+2,y+H-1,x,y+3,x+W*.5-2,y+H-1)
   }
 }else{
    const [name,en,bg,ink,edge]=({
       432:['成都高新孵化园','CHENGDU   HI-TECH   INCUBATOR','#1d4144','#f7ead1','#d9b07c'],
       433:['大魔方  招商花园城','THE   MAGIC      /      GARDEN  CITY','#34253c','#fff7e8','#ffab8c'],
       434:['中国太平金融大厦','CHINA   TAIPING','#173748','#f1fcff','#6ed5d8'],
       435:['国创中心','N I C      /      CHENGDU','#273a4c','#fbf9f3','#b2d4ec'],
       439:['拉德方斯','LA   DÉFENSE','#233244','#faf8ee','#ecc890']
    })[id];
    rect(0,0,512,512,bg);rect(17,445,478,10,edge);rect(17,48,478,6,edge);
    word(name,256,185,id===439?361:445,187,ink,800);
    word(en,256,356,en.length>20?427:341,71,edge,640)
 }
 g.restore();return true
}
// East-west lake edges stop before both crossing paths. Register once before
// initTerrain so the navigation mask, map brush and physical water agree on reset.
const JinYueLakes=(()=>{
 const basins=[];
 function inlet(rows){
   const L=[],R=[],p=[],banks=[[],[]];
   for(let i=1;i<rows.length;i++){
     const [u,a,b]=rows[i-1],[U,A,B]=rows[i],n=max(1,ceil((U-u)/5));
     for(let j=i===1?0:1;j<=n;j++){
        const t=j/n,x=mix(u,U,t),v=mix(a,A,t),V=mix(b,B,t);
        L.push(gp(54,x,v));R.push(gp(54,x,V));p.push([...gp(54,x,(v+V)*.5),(V-v)*refPoints[54][2]]);
        banks[0].push(gp(54,x,v-6));banks[1].push(gp(54,x,V+5.5))
     }
   }
   const q={p,L,R,banks,planted:true,outline:L.concat(R.slice().reverse()),sheet:null};basins.push(q);riverRows.push(q)
 }
 inlet([[501,221,231],[508,217,241],[522,215,257],[532,215,275],[556,214,273],[586,219,271],[616,236,270],[642,245,269],[660,244,269],[675,241,265]]);
 inlet([[710,236,260],[726,230,267],[757,219,266],[773,217,263],[779,219,256]]);
 inlet([[795,216,257],[806,220,265],[841,231,266],[870,234,267],[906,230,266],[954,213,264],[991,215,265],[1020,221,266],[1055,213,263],[1062,216,253]]);
 function water(){
    for(let b of basins){
       if(b.sheet)continue;
       const n=13,m=b.p.length,r=waterGrid(n,m);
       for(let i=0;i<m;i++)for(let j=0;j<n;j++){
          const [x,z,w]=b.p[i],k=i*n+j,edge=i===0||i===m-1||j===0||j===n-1;
          r.pos.setXYZ(k,x+(i===0?-1.28:i===m-1?1.28:0),channelLevel(z)+.019*sin(i*.478+j*.501),z+(w+4.62)*(.5-j/(n-1)));
          r.aux.setXYZ(k,2.018,edge?.799:.062,10.21)
       }
       r.pos.needsUpdate=r.aux.needsUpdate=true;r.g.computeBoundingSphere();r.m.frustumCulled=true;
       b.sheet=r;riverSheets.push(r)
    }
 }
 return {water,basins}
})();
function northBlock(){
 JinYueLakes.water();
 const pale=0xe5e8e6,snow=0xf4f2e9,slate=0x677989,ink=0x243743,edge=0x436273;
 const peach=0xe8ad82,warm=0xffeac1,copper=0xc28453,ice=0xabf1ff,silver=0xc4cfd3,frost=0xe1fbff;
 const shadeCurve=(b,N,q,roof,base,low)=>{
    b.districtShape=(shape,h)=>{
       const y=min(h,base),w=b.w/N;
       if(h>base)for(let j=0;j<N;j++){
          const u=(j+.5)/N-.5,d=b.d*sqrt(max(.01,1-4*u*u));
          shape(b.x+w*(j-(N-1)*.5),b.z,w,d*(q||.995),min(h-base,roof-base),0,(min(h,roof)+base)*.5)
       }
       if(base)for(let j=-2;j<=2;j++){
          const W=b.w*low*.2;
          shape(b.x+j*W,b.z,W,b.d*low*sqrt(1-4*(j*.2)**2),y,0)
       }
    }
 };
 const at=(key,u,v,w,d,h,n=1,a=0)=>site(key,...gp(54,u,v),w,d,h,n,a,'northBlock');
 const trees=(u,v,U,V,pitch=9,r=1,k=4)=>stripTrees(54,u,v,U,V,pitch,r,k);
 const kiosk=(x,z,w,a,id)=>kioskSign(54,x,z,w,a,id);
 function seat(u,v,a=0){
    const [x,z]=gp(54,u,v),o=piece(null,'bench',x,.45,z,2.46,.184,.701,0xad8457,51,0,a,1,1,1,street);
    for(let s of [-1,1])form(o,x+.873*cos(a)*s,.212,z-.873*sin(a)*s,.266,.424,.593,slate,48,a,0,0,1,1,1,street);
    form(o,x-.311*sin(a),.79,z-.311*cos(a),2.458,.462,.115,0xc28a55,51,a,-.109,0,1,1,1,street)
 }
 function lamp(u,v,a=0,h=5.7){
    const [x,z]=gp(54,u,v),o=piece(null,'pole',x,h*.5,z,.202,h,.213,slate,4,0,a,1,1,1,street);
    if(h>2)lamps.push({o,x:x+.677*sin(a),y:h-.145,z:z+.677*cos(a)});
    form(o,x,.366,z,.317,.732,.343,ink,4,a,0,0,1,1,1,street);
    form(o,x+.546*sin(a),h,z+.546*cos(a),.433,.148,1.651,silver,5,a,0,0,1,1,1,street);
    form(o,x+.677*sin(a),h-.134,z+.677*cos(a),.306,.123,1.214,0xffda97,7,a,0,0,1,1,1,street)
 }
 function hedge(u,v,U,V,w=3.9,h=1.1,k=0){
    const n=max(1,round(hypot(U-u,V-v)*.8/(w*.622))),a=-atan2(V-v,U-u);
    for(let i=0;i<=n;i++){
       const [x,z]=gp(54,mix(u,U,i/n),mix(v,V,i/n)),W=w*(.97+.071*sin(i*6.83)),H=h*(.94+.153*cos((k+i)*7.93));
       if(ranStep(x,z)||obAt(x,.061,z,.623,.944))continue;
       const o=anchor(null,'shrub',x,H*.447,z,W*.728,H*.889,W*.623,0x456541,0,false);
       form(o,x,H*.452,z,W,H,W*.724,[0x638345,0x4f7542,0x6c9349,0x4f8a58,0x819b51,0x8eaa55][(k+i)%6],52,a+.144*sin(i+k),.05,.03,1,1,.888,greens)
    }
 }

 /* @include city/north-block/performance-hall.js */

 /* @include city/north-block/landmark-tower.js */

 /* @include city/north-block/galleries.js */

 /* @include city/north-block/arches-and-offices.js */
 /* @include city/north-block/courtyards.js */
 /* @include city/north-block/lifts-and-streets.js */
}
// Physical roads, bridges and lane paint are rendered after these pedestrian
// paving layers. The three narrow river rows cut the garden, not the carriageway.
plantYard(54,143,43,1111,471,({rect,box,path,circle,pavers,radar})=>{
 const p=radar?'#4d5a61':'#c5c0b2',c=radar?'#39484d':'#aba89e',g=radar?'#265744':'#7f9c5b',w=radar?'#455662':'#dbceb9';
 const lane=(...pts)=>{
   path(c,13.34,...pts);path(p,10.67,...pts)
 };
 box(267,136,155,48,p,.031);box(241,215,151,119,c,-.116);
 box(470,76,206,33,p,.03);
 box(460,153,215,80,p,.029);
 box(385,228,49,92,c,.023);box(430,213,72,34,p);
 box(687.81,147.76,190.84,90,c,.034);box(687.8,148,178,76,p,.034);
 box(930,144,274,99,p,.031);box(890,141,69,26,g);box(993,141,56,24,g);
 box(261,390,161,152,c,.035);box(191,353,53,146,p,-.183);
 box(246,374,27,63,g);
 box(474,350,252,122,p,.019);box(486,436,244,43,c,.016);
 box(647,321,51.9,68.8,c,.221);
 box(753.2,373.4,59.2,145.3,c,.021);
 for(let x of [873,1009]){
    box(x,368,110,158,c,.024);box(x,368,56,71,g,.024);
    path(w,7,[x-47,303],[x-47,430],[x+48,430],[x+48,303],[x-47,303])
 }
 lane([162,288],[204,282],[362,279],[482,276]);
 lane([339,108],[352,274],[357,470]);
 lane([468,412],[485,414],[490,471]);
 lane([607,96],[596,203],[570,216]);
 lane([938,79],[940,123],[943,205]);
 lane([180,422],[353,415],[620,413],[673,409]);
 lane([177,186],[192,93],[324,80],[352,77]);
 lane([192,282],[167,384],[157,452],[226,469],[334,468]);
 lane([340,68],[344,102],[354,206],[464,203],[478,217],[515,195],[592,195],[680,183],[940,188],[1078,182]);
 lane([143,365],[229,348],[320,348],[363,346]);
 lane([779,61],[1060,53],[1077,67],[1086,438],[1071,452],[713,465]);
 lane([795,84],[791,196],[783,220]);
 lane([933,278],[943,453]);
 lane([709,447],[863,442],[1018,440],[1104,439]);
 for(let x of [388,476,561])box(x,342,12,78,w,.03);
 if(radar)return;
 for(let [x,z,W,D] of [[688,148,179,79],[267,146,158,58],[927,142,279,89],[476,342,219,106],[302,384,78,143]]){
    pavers(x-W*.5,z-D*.5,x+W*.5,z+D*.5,'#726e6854',6.533)
 }
 for(let j=0;j<16;j++){
    box(818+j*15.85,67,12.4,7.26,g,.031);
    box(827+j*15.61,451,11.22,6.68,g,.022)
 }
 for(let j=0;j<12;j++){
    box(266+j*5.4,175.5,3.929,.58,'#efe9d6',.037);
    box(609.8,88+j*9.95,9.37,.63,'#eee9d6',.041)
 }
 circle(486,276,45,45,p);circle(486,276,37,37,c);
},0);
plantYard(54,396,183,1088,323,({box,path,circle,pavers,radar})=>{
 const m=radar?'#507b68':'#ddd1b5',c=radar?'#345453':'#b6987c',d=radar?'#405258':'#cbc5b3';
 path(c,8,[470,199],[531,202],[575,206],[612,221],[639,234],[705,226],[756,210],[787,205],[839,219],[874,223],[905,218],[946,202],[991,203],[1021,210],[1055,201],[1081,212]);
 path(m,5.677,[470,198],[531,201],[575,205],[612,220],[639,233],[705,225],[756,209],[787,204],[839,218],[874,222],[905,217],[946,201],[991,202],[1021,209],[1055,200],[1081,211]);
 path(c,10,[483,281],[538,283],[660,277],[717,277],[784,276],[884,277],[1002,275],[1083,274]);
 path(m,7.7,[483,281],[538,283],[660,277],[717,277],[784,276],[884,277],[1002,275],[1083,274]);
 path(m,7.47,[784,198],[787,219],[787,254],[789,277],[791,294]);
 path(m,6,[1084,192],[1071,211],[1072,255],[1080,272],[1082,311]);
 for(let x of [718,802,925,942,1003,1043])path(m,3.341,[x,277],[x+3,317]);
 if(!radar){
    box(787,237,5.689,48.9,'#bc967b');
    for(let s of [-1,1])box(787+s*2.83,237,.49,48.7,'#756055');
    for(let j=0;j<37;j++)box(787,213+j*1.284,5.64,.123,'#584a3a');
    for(let j=0;j<18;j++){
       let x=808+j*14.6;
       box(x,277-(x-808)/121,.571,8.33,'#b4987f')
    }
 }
 for(let [r,b] of [[33,c],[31.44,d],[27.3,m],[23.9,c],[23.12,d],[10.52,c],[9.7,m]])circle(485.81,276,r,r,b);
 if(!radar)for(let i=0;i<36;i++){
    const a=i*TAU/36;
    box(485.81+17.2*sin(a),276+17.2*cos(a),i%3===0?1.168:.43,12.549,i%3===0?'#917561':'#aa947b',a);
    if(abs(sin(a))<.23||abs(cos(a))<.19)continue;
    box(485.81+27.21*sin(a),276+27.21*cos(a),3.206,4.86,'#b29b80',a)
 }
},1);

plantYard(54,1207,41,1644,471,({rect,box,path,circle,pavers,radar})=>{
 const p=radar?'#445359':'#b5b1a8',warm=radar?'#566169':'#d5c1ac',green=radar?'#1c544e':'#7f9c63';
 const road=radar?'#3a4b54':'#808487',edge=radar?'#4c5a61':'#b5a88f',dark=radar?'#35434c':'#716c67';
 const P=(x,z,w,d,a=0)=>box(x,z,w,d,p,a);
 // Forecourt bands follow the spokes of the arena.
 const x=1335.4,z=147.61;
 box(1359,149,242,202,green);
 circle(x,z,105,105,p);
 for(let r of [105,101,92,74,59])circle(x,z,r,r,edge,0,r===105?2.9:1.029);
 path(warm,30,[1212,z],[1335.4,z],[1510,z]);path(warm,30,[x,258],[x,151]);
 circle(x,z,66.662,68.188,dark);
 circle(x,z,32.867,33.076,'#625f5b');
 if(!radar){
    for(let i=0;i<36;i++){
       const a=i*TAU/36;
       box(x+85.9*sin(a),z+85.9*cos(a),i%3===0?.953:.321,35.38,'#85868a',a);
       if(i%4===0)box(x+96.26*sin(a),z+96.26*cos(a),4.334,6.664,'#9c9b91',a)
    }
    for(let r of [8.741,26.31,28.677,43,50.452])circle(x,z,r,r,'#9e8766',0,.449);
    for(let i=0;i<8;i++){
       let a=i*TAU/8;
       box(x+18.034*sin(a),z+18.034*cos(a),.237,17.942,'#887360',a)
    }
 }
 P(1490,174,93.31,234,.026);P(1606,88,68.1,82);
 P(1586,201,72.1,64,.549);P(1558,288,58.3,60.9,.591);P(1503,387,84.3,74.5,.676);
 circle(1309,308,58,54,p);circle(1309,308,48.4,45.9,warm,0,3.06);
 rect(1249,269,1406,342,p);
 path(warm,16,[1213,312],[1290,308],[1379,308],[1451,270],[1487,222]);
 path(p,37,[1388,326],[1420,301],[1453,259]);
 path(p,17,[1391,237],[1454,230]);
 path(p,12,[1429,148],[1463,148],[1474,223],[1423,270]);
 path(p,16,[1248,221],[1268,257],[1272,302]);
 box(1279,394,116,101,p,.031);box(1402.7,413,106,97,p,.031);
 path(p,16,[1213,422],[1261,401],[1379,360],[1429,311]);
 path(warm,35,[1282,426],[1286,461]);
 path(warm,35,[1404,431],[1406,464]);
 path(p,27,[1302,398],[1369,411]);
 // Curved service drives are just paving. Only actual public roads spawn traffic.
 path(road,8.42,[1212,451],[1248,429],[1289,426],[1309,418],[1322,399],[1336,377],[1375,359],[1438,334],[1469,302],[1505,273],[1539,223],[1563,188],[1606,147],[1638,137]);
 path(road,7.677,[1211,259],[1243,243],[1274,248],[1346,261],[1388,255],[1412,241],[1443,206],[1447,151],[1444,85],[1462,59],[1506,51]);
 path(road,7.241,[1511,459],[1482,446],[1451,406],[1452,370],[1472,326],[1535,242],[1613,149]);
 circle(1275,452,23.66,14.49,road,0,7.71);
 circle(1275,452,14.26,9.326,green);
 circle(1328,443,14.463,14.463,road,0,6.234);circle(1328,443,8.962,8.962,green);
 if(radar)return;
 pavers(1288,323,1394,342,'#79797985',6.36);
 pavers(1468,110,1530,265,'#74746e76',8.22);
 pavers(1236,361,1306,412,'#75746989',5.611);
 pavers(1390,361,1435,441,'#75746989',5.611);
 for(let i=0;i<8;i++)box(1226+i*1.729,258-(i*1.729+14)*.49,.914,7.748,'#f0e4c9',.463);
 for(let i=0;i<12;i++)box(1239,272+i*3.152,7.08,.312,'#d7c9ae',.018);
 for(let i=0;i<8;i++)box(1576+i*3.32,127,.304,7.24,'#d7c9ae',.018)
},0);
// NORTH BLOCK END

