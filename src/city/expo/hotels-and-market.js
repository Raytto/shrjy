 // The high-rise garden on the western shore is seen as a folded ribbon from
 // the arcade. The large round balconies are stacked on paired columns.
 const gardensData=[
   ['北苑西庭',1268,479,1341,481,19.7,6],
   ['北苑 · 23',1218,592,1301,576,22.7,7],
   ['北苑东庭',1328,577,1391,596,21.7,6],
   ['天鹅湖北岸',1406,597,1455,589,21.7,7],
   ['湖心花园',1533,605,1582,576,20.7,5],
   ['花园西庭',1225,685,1285,708,21.2,6],
   ['花园 · 2',1341,714,1404,710,23.8,7],
   ['临水庭',1433,703,1483,733,22.5,6]
 ];
 function gardenBlock([name,x,z,X,Z,depth,N],id){
   const W=scale*hypot(X-x,Z-z),H=12.684*N;
   const b=site('天鹅湖花园 · '+name,...P((x+X)/2,(z+Z)/2),W,depth,H,N,atan2(z-Z,X-x),'expoGarden');
   const beige=0xe8d5b2,rock=0x897b6f,dark=0x735f54;
   for(let l=0;l<N;l++){
     const h=l*b.step,mid=h+b.step*.5;
     const floors=4,dy=b.step/floors;
     for(let j=0;j<4;j++){
       const r=j*HPI,w=j%2?depth:W,d=j%2?W:depth;
       const q=face(b,(d*.5-.248)*sin(r),(d*.5-.248)*cos(r),r);
       const A=ceil(w/18.73),k=w/A;
       for(let i=0;i<A;i++){
         const u=(i+.5-A*.5)*k;
         const o=q.put(l,'wall',u,mid,0,k+.074,b.step+.031,.529,id%2?0xd9d3b4:0xd5c0ab,71,max(1,round(k/11.86)),1.332);
         q.edge(o,u-k*.5+.394,mid,.26,.865,b.step,.831,beige,48);
         q.edge(o,u,h+b.step-.254,.332,k+.038,.54,.67,beige,4);
         if(j===0&&i===floor(A/2)){
           q.edge(o,0,mid,.387,6.816,b.step,1.427,rock,375);
           for(let s of [-1,1])q.edge(o,2.989*s,mid,1.18,1.219,b.step,.765,beige,4)
         }
       }
     }
     blockAt(b,l,'core',0,mid,0,2.63,b.step,2.64,rock,48);
     if(l===N-1||l%2===0)horizontalSlab(b,l,h+b.step-.14,W+.33,depth+.224,0xbeb49f,48,14.873,.24);
     for(let s of [-1,1]){
        const x=W*.307*s;
        const z=depth*.5-.758;
        const w=min(10.723,W*.313),d=10.987;
        for(let j=0;j<floors;j++){
           const y=h+j*dy+.413;
           const p=blockAt(b,l,'floor',x,y,z,w,.364,d,beige,4,0,1,1,1,pillars);
           band(b,p,x,y+.24,z,w-.391,.348,d-.385,dark,4,0,0,0,1,1,pillars);
           if((j+l+id)%3===0&&l>0)band(b,p,x+.23*s*w,y+.607,z+3.109,w*.413,.586,1.716,0x608449,52,0,0,0,1,1,greens)
        }
        for(let a of [-1,1])blockAt(b,l,'core',x+a*w*.324,mid,z+3.72,.554,b.step,.544,beige,4,0,1,1,1,pillars)
     }
   }
   for(let s of [-1,1]){
     const o=blockAt(b,N-1,'trim',s*W*.206,H+1.93,-2.632,W*.252,3.935,8.065,rock,375);
     band(b,o,s*W*.206,H+4.026,-2.633,W*.281,.365,8.357,beige,4)
   }
 }
 const rowsMarket=[[1476,278,1504,271,103],[1471,308,1494,313,104],[1497,331,1537,332,112],[1543,332,1574,321,126],[1589,311,1598,281,104],[1513,295,1546,294,127]];
 function teaRow([x,z,X,Z,tile],i){
   const W=scale*hypot(X-x,Z-z),d=11.306,H=7.928;
   const b=site('西蜀廊桥古镇 · 茶舍',...P((x+X)/2,(z+Z)/2),W,d,H,1,atan2(z-Z,X-x),'expoTea');
   const wood=0x723c2d,stone=0x343b40;
   const segments=max(3,round(W/5.54));
   for(let s of [1,-1]){
     const q=face(b,0,d*.5*s,s===1?0:PI);
     for(let j=0;j<segments;j++){
       const w=W/segments,x=(j+.5-segments*.5)*w;
       const entrance=j===floor(segments/2),lift=entrance?3.315:0;
       const o=q.put(0,'wall',x,(lift+H)*.5,0,w+.03,H-lift,.402,0xedd1b0,20,1,entrance?1:2);
       q.edge(o,x,3.981,.607,w+.041,.931,1.746,wood,51);
       q.edge(o,x,4.604,1.188,w+.076,.546,1.646,stone,375,.23);
       q.edge(o,x,7.581,0,w+.041,.718,1.238,wood,51);
       const p=q.put(0,'core',x-w*.5+.197,3.948,.33,.479,H,.48,wood,51,1,1,pillars);
       q.edge(p,x-w*.5+.203,.451,.331,.648,.903,.657,stone,48);
       if(!entrance){
         q.edge(o,x-.578,3.014,1.237,.589,.878,.59,0xf15c38,7,0,0,1,1,pillars);
         q.edge(o,x-.578,3.045,1.237,.714,.572,.712,0xbe3325,4,0,0,1,1,greens)
       }else q.mark(0,x,4.003,1.568,w*.806,.94,tile,wood);
       const roof=q.put(0,'floor',x,8.684,-d*.25,w+.589,.263,d*.5+1.14,stone,4);
       q.edge(roof,x,9.072,-d*.25,w+.59,.742,7.879,0x405059,375,.349);
       if(j===0||j===segments-1){
         const u=x+(j===0?-1:1)*w*.449;
         q.edge(roof,u,9.223,-d*.25,.39,.89,8.119,0x586364,4,.35);
         q.edge(roof,u,8.192,.785,.427,.54,1.816,0x3d4342,4,-.566)
       }
     }
   }
   for(let s of [-1,1]){
      const {put,edge}=face(b,W*.5*s,0,s*HPI);
      const o=put(0,'wall',0,H*.5,0,d,H,.514,0xcaba97,48);
      edge(o,0,.668,.213,d,1.34,.423,0x796356,48);
      edge(o,0,7.338,.26,d,.418,.414,wood,51);
      edge(o,0,4.092,.278,4.97,.376,4.97,wood,4,HPI,0,1,1,pillars);
      edge(o,0,4.092,.492,4.37,.141,4.37,ink,6,HPI,0,1,1,pillars);
      for(let k of [-2,-1,0,1,2]){
         const len=2*sqrt(4.92-k*k*.658);
         edge(o,k*.811,4.092,.588,.146,len,.157,wood,4);
         edge(o,0,4.092+k*.811,.605,len,.141,.143,wood,4)
      }
      for(let k of [-1,1])edge(o,k*5.143,3.977,.236,.341,7.916,.481,wood,51)
   }
   blockAt(b,0,'trim',0,10.396,0,W+.919,.636,.628,stone,375)
 }
 function gardens(){
   gardensData.forEach(gardenBlock);rowsMarket.forEach(teaRow);
   grounds()
 }
 const hotelDrives=[
  [[1669,139],[1636,150],[1617,178],[1617,233],[1634,269],[1669,275]],
  [[1669,333],[1625,337],[1602,354],[1590,367],[1608,398],[1667,405]],
  [[1366,250],[1387,229],[1454,212],[1467,186],[1465,142],[1426,116],[1349,114]],
  [[1669,435],[1621,454],[1577,481],[1525,447],[1501,435],[1421,433],[1361,425],[1321,407],[1313,330],[1326,258],[1345,241],[1366,250]],
  [[1366,250],[1358,278],[1371,384],[1376,426]],
  [[1359,509],[1390,518],[1437,551],[1462,562],[1526,540],[1577,481]]
 ];
 const gardenPaths=[
  [[1171,569],[1228,545],[1306,549],[1370,557],[1430,548],[1489,556],[1522,541],[1579,520],[1603,485]],
  [[1193,563],[1211,606],[1232,619],[1291,610],[1324,608],[1386,633],[1436,622],[1476,614],[1501,578],[1511,612],[1532,641],[1566,632],[1594,609],[1596,574]],
  [[1177,670],[1210,654],[1251,663],[1305,682],[1392,665],[1462,675],[1502,691],[1513,742],[1502,758],[1439,743],[1388,736],[1337,733],[1281,742],[1206,712]],
  [[1180,583],[1165,643],[1176,670]],[[1294,607],[1299,685],[1294,737],[1290,761]],
  [[1386,555],[1390,716],[1399,757]],[[1504,611],[1519,669],[1528,744]],
  [[1501,758],[1558,741],[1624,749],[1688,773]],
  [[1330,143],[1329,248],[1355,254]],[[1314,328],[1336,429],[1361,462],[1362,504]],
  [[1465,542],[1519,503],[1555,502],[1584,529],[1556,561]],
  [[1696,418],[1762,463],[1808,502],[1816,538],[1835,592],[1820,646],[1803,684],[1763,721],[1702,749]]
 ];
 plantYard(42,1162,85,1871,780,({g,v,box,rect,path,circle,pavers,radar,r})=>{
   const green=radar?'#31554b':'#819f61',green2=radar?'#2b4c41':'#69894c';
   const slate=radar?'#4e5d61':'#a9aca8',stone=radar?'#4e5d61':'#c1b59d';
   const drive=radar?'#6a787a':'#767f87';
   const poly=(c,...p)=>cityStroke(g,p.map(a=>v(...a)),c,0,true);
   poly(green,[1194,96],[1645,87],[1658,397],[1676,741],[1555,762],[1277,737],[1177,705]);
   poly(green2,[1693,455],[1761,462],[1828,532],[1844,592],[1819,660],[1779,709],[1704,745],[1692,743]);
   poly(stone,[1331,143],[1397,129],[1446,119],[1501,143],[1611,122],[1651,138],[1643,301],[1611,363],[1520,426],[1450,391],[1451,266],[1413,217],[1349,231]);
   rect(1451,268,1609,347,radar?stone:'#968d7e');
   poly(stone,[1441,343],[1569,346],[1639,392],[1630,453],[1598,466],[1546,446],[1520,393],[1447,402]);
   if(!radar){
      pavers(1585,151,1644,301,'#8d8d87',6.21);
      pavers(1451,268,1609,347,'#675e52a8',2.72);
      for(let x=1466;x<1603;x+=9.52)box(x,309,.46,71.34,'#d2c09c');
      for(let y of [192,212,232])box(1601,y,46,.89,'#927f65');
      for(let x of [1429,1449])box(x,206,3.421,57.92,'#e4d8bd',.274)
   }
   for(let [i,[,x,z,X,Z,d]] of gardensData.entries()){
     const w=hypot(X-x,Z-z)+12,yaw=atan2(z-Z,X-x);
     box((x+X)*.5,(z+Z)*.5,w+17,d/r+28,green2,yaw);
     box((x+X)*.5,(z+Z)*.5,w,d/r+17,stone,yaw)
   }
   for(let p of gardenPaths){
     path(radar?'#53615a':'#867b69',5.58,...p);
     path(radar?'#697975':'#dcc9a9',4.58,...p)
   }
   box(1369,342,88.4,173.28,stone,.126);box(1369,342,81.66,166.79,drive,.126);
   if(!radar){
     g.save();g.translate(...v(1369,342));g.rotate(-.126);g.scale(r,r);
     for(let x of [-31.5,-16.7,13.7,29.6]){
       g.fillStyle='#e6dfc4';g.fillRect(x-4.08,-76,.16,152);
       for(let j=-76;j<77;j+=3.8)g.fillRect(x-4.08,j,8.66,.132)
     }
     for(let j=-65;j<74;j+=16)for(let x of [-20.41,24.901]){g.fillStyle='#6b8959';g.fillRect(x,j,3.9,6.621)}
     g.restore()
   }
   for(let [i,p] of hotelDrives.entries()){
     path(stone,i===4?10.13:11.17,...p);path(drive,i===4?7.86:8.613,...p);
     if(!radar){g.setLineDash([2.72,3.63]);path('#dbd4ba',.217,...p);g.setLineDash([])}
   }
   for(let [x,z,a,b] of [[1637,204,11.25,37.89],[1417,251,35,9.4],[1584,438,13.3,6.6],[1798,534,16.8,10.7],[1532,493,10.81,7.84]]){
     circle(x,z,a+2.1,b+2.1,stone);
     circle(x,z,a,b,green2)
   }
   circle(1798,534,8.2,6.23,stone);
   if(!radar){
     for(let i=0;i<44;i++){
       const a=i*.4351,t=sin(i*32.951);
       circle(1357+113.81*cos(a)+t*16,650+32.5*sin(a),8.41+t*3.8,3.41-t*.72,'#526f445e',a)
     }
   }
 },0);
