// EXPO REAL START
// Century City. Survey frame #42 is kept here so roads, walkways, water and the two
// principal facades can be revised from the same north-up image without rescaling.
Object.assign(civicSigns,{
 365:['1 号馆','HALL   01','#a22d35','#fff7e4'],366:['2 号馆','HALL   02','#a22d35','#fff7e4'],
 367:['3 号馆','HALL   03','#a22d35','#fff7e4'],368:['4 号馆','HALL   04','#a22d35','#fff7e4'],
 369:['5 号馆','HALL   05','#a22d35','#fff7e4'],370:['6 号馆','HALL   06','#a22d35','#fff7e4'],
 371:['7 号馆','HALL   07','#a22d35','#fff7e4'],372:['8 号馆','HALL   08','#a22d35','#fff7e4'],
 373:['9 号馆','HALL   09','#a22d35','#fff7e4'],374:['世纪城天堂洲际大饭店','INTERCONTINENTAL  •  CHENGDU','#173145','#ffda88']
});
function expoRealSkin(id,g){
 if(id!==375&&id!==376)return false;
 g.save();
 const fill=(c,x=0,y=0,w=512,h=512)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 if(id===375){
   fill('#47545d');
   for(let i=0;i<19;i++){
     const y=i*512/19;
     fill('#8797a0',0,y+2,512,15);fill('#afbabe',0,y+1,512,4);
     fill('#657581',0,y+16,512,4);fill('#384751',0,y+22,512,4)
   }
   for(let x=0;x<=512;x+=128){fill('#33434acd',x-3,0,6);fill('#bec8c8',x,0,3)}
 }else{
   fill('#c4cbd0');
   const wedge=(c,y,r)=>{
     g.fillStyle=c;g.beginPath();g.moveTo(-4,y+r);g.lineTo(256,y);g.lineTo(516,y+r);
     g.lineTo(516,516);g.lineTo(-4,516);g.closePath();g.fill()
   };
   wedge('#fcfcf4',181,95);wedge('#1189b7',224,89);
   // Pale stripe following the curved rear loading apron.
   g.lineWidth=16;g.strokeStyle='#f3f5ec';g.beginPath();g.moveTo(-4,74);g.quadraticCurveTo(256,13,516,74);g.stroke();
   for(let i=0;i<48;i++){
     const x=i*512/48;
     fill('#14456824',x,0,1.5);fill('#ffffff40',x+2,0,1.6)
   }
   for(let i=1;i<11;i++){fill('#28385632',0,i*512/11,512,1.7);fill('#ffffff52',0,i*512/11+2,512,1)}
   for(let s of [0,1]){
     fill('#435c70',s?507:0,0,5);
     fill('#eae4d2',s?505:5,0,2)
   }
 }
 g.restore();return true
}
const SwanExpo=(()=>{
 const P=(u,v)=>gp(42,u,v),scale=refPoints[42][2],dt=PI/9,first=-.0255,arc=(a,r)=>[1720+sin(a)*r,611-cos(a)*r];
 const proj=(a,r)=>P(...arc(a,r)),warp=a=>1+.025*sin(a)**2;
 const Ri=a=>230.8*warp(a),Ro=a=>419*warp(a),Ra=a=>197.7*warp(a)+12*max(0,1-(a-first)/.42);
 const chalk=0xe5e5db,ivory=0xffedc3,pearl=0xc1d0d6,ink=0x264253,steel=0x435867,brass=0xcb974c,gold=0xffce77,claret=0xaa3338;
 // The carriageway runs between the two bowls. Keep water *out* of that causeway,
 // including the 2 m shore mask and visual overscan. The western inlet bends north.
 const basins=[];
 function lake(rows,walk){
   const L=[],R=[],p=[],a=[],b=[];
   for(let k=1;k<rows.length;k++){
     const [z,x,u]=rows[k-1],[Z,X,U]=rows[k],n=ceil((Z-z)/5);
     for(let j=k>1?1:0;j<=n;j++){
       const t=j/n,v=mix(z,Z,t),l=mix(x,X,t),r=mix(u,U,t);
       const l0=P(l,v),r0=P(r,v);
       L.push(l0);R.push(r0);
       p.push([...P((l+r)*.5,v),(r-l)*scale]);
       a.push(P(l-6.2,v));b.push(P(r+6.2,v))
     }
   }
   const q={L,R,p,outline:L.concat(R.slice().reverse()),banks:walk?[a,b]:[],sheet:null};
   riverRows.push(q);basins.push(q)
 }
 lake([[521,1735,1743],[526,1722,1758],[536,1706,1760],[552,1705,1766],[564,1703,1791],[577,1705,1801],[597,1704,1798],[608,1702,1784],[624,1703,1796],[642,1705,1796],[656,1704,1785],[664,1706,1768],[681,1707,1757],[700,1709,1754],[707,1717,1738],[710,1724,1732]],true);
 lake([[520,1603,1610],[528,1596,1626],[538,1606,1639],[542,1616,1665],[560,1622,1666],[583,1611,1666],[593,1624,1665],[607,1639,1666],[619,1613,1665],[642,1582,1656],[657,1560,1657],[673,1561,1646],[691,1568,1631],[721,1574,1618],[733,1581,1606],[738,1586,1595]],true);
 lake([[416,1440,1445],[435,1424,1463],[452,1412,1482],[468,1406,1492],[486,1399,1503],[502,1417,1496],[519,1446,1486],[539,1461,1479],[550,1465,1474]],false);
 lake([[104,1263,1268],[123,1257,1290],[168,1258,1287],[194,1238,1304],[205,1222,1322],[232,1212,1303],[256,1222,1274],[278,1218,1270],[307,1220,1285],[338,1197,1299],[374,1192,1306],[412,1194,1318],[448,1206,1285],[466,1213,1248],[483,1212,1223]],true);
 function fillLakes(){
   for(const row of basins){
     if(row.sheet)continue;
     const n=15,r=waterGrid(n,row.p.length);
     for(let k=0;k<row.p.length;k++)for(let j=0;j<n;j++){
       const [x,z,w]=row.p[k],i=k*n+j;
       const v=z+(k===0?-1.18:k===row.p.length-1?1.18:0);
       r.pos.setXYZ(i,x+(w+4.62)*(j/(n-1)-.5),channelLevel(v)+.025*sin(k*.418+j*.41),v);
       r.aux.setXYZ(i,2.08,j===0||j===n-1||k===0||k===row.p.length-1?.79:.04,10.22)
     }
     r.pos.needsUpdate=r.aux.needsUpdate=true;
     r.g.computeBoundingSphere();r.m.frustumCulled=true;
     row.sheet=r;riverSheets.push(r)
   }
 }
 /* @include city/expo/hall-kit.js */
 /* @include city/expo/arcades.js */
 /* @include city/expo/convention.js */
 /* @include city/expo/hotels-and-market.js */
 /* @include city/expo/grounds.js */
 function build(){
   fillLakes();
   halls();hotels();gardens()
 }
 return {build,basins,name,gardenBlock,lake}
})();
function expoReal(){SwanExpo.build()}
function expoRealName(p){return SwanExpo.name(p)}
// EXPO REAL END

