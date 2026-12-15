// GUIXI PARK START
// Original park geometry traced against the same 0.8-metre grid as the roads.
// Water cross-sections are full widths in metres. The two footbridges above the
// western lake use the normal deck query, so removing a span exposes the water.
const guiStops=[];
const guixiGlass=(()=>{
 // One small instanced pass for the glazed rotunda. Every pane is owned by
 // a game object. The normal destruction and scene-reset paths clear it.
 const mat=new T.ShaderMaterial({uniforms,depthWrite:false,transparent:true,
   vertexShader:`
   varying vec3 wp;varying vec3 wn;
   void main(){
     vec4 p=instanceMatrix*vec4(position,1.);
     wp=p.xyz;wn=mat3(instanceMatrix)*normal;
     gl_Position=projectionMatrix*viewMatrix*p;
   }`,
   fragmentShader:`
   varying vec3 wp;varying vec3 wn;uniform vec4 cycle;uniform vec3 eye;
   void main(){
     vec3 v=normalize(eye-wp),n=normalize(wn);float k=abs(dot(n,v));
     vec3 r=reflect(-v,n);
     float f=1.-smoothstep(228.,390.,distance(eye,wp));
     vec3 sky=mix(vec3(.24,.49,.59),vec3(.77,.88,.98),smoothstep(-.43,.83,r.y));
     vec3 c=mix(sky,vec3(.119,.271,.354),cycle.z);
     gl_FragColor=vec4(c,(.19+.38*pow(1.-k,2.))*f);
   }`
 });
 const q=new Batch(cube,96,false,false,false,mat),[x,z]=gp(48,1965,827);
 q.g.computeBoundingSphere();q.mesh.boundingSphere=q.g.boundingSphere.clone();
 q.mesh.boundingSphere.center.set(x,5,z);q.mesh.boundingSphere.radius=26;
 q.mesh.frustumCulled=true;
 return q
})();
const guixiPonds=[
 [[8,540,3],[28,541,15],[75,542,19],[132,542,18],[179,534,23],[208,533,27],[263,545,42],[317,557,47],[350,567,57],[394,573,68],[424,572,75],[465,564,63],[506,553,47],[549,544,34],[586,542,37],[619,540,31],[656,547,31],[688,550,31],[737,555,24],[780,557,18],[826,555,14],[848,554,4]],
 [[1713,948,4],[1720,945,35],[1747,933,68],[1779,916,81],[1810,905,84],[1841,895,79],[1864,885,65],[1887,870,59],[1911,856,45],[1933,843,17],[1939,839,4]]
].map(row=>row.map(([u,v,w])=>[...gp(48,u,v),w]));
Object.assign(civicSigns,{
 441:['天府绿道　0 km','TIANFU GREENWAY','#13604d','#fff1c8'],
 442:['赛事名城展示中心','CHENGDU　/　SPORTS','#305061','#faf7eb'],
 443:['天府绿道规划展示中心','TIANFU GREENWAY PAVILION','#113f4d','#fdf2d9'],
 444:['锦江咖啡','C O F F E E　+　T E A','#713f32','#ffe5b7'],
 445:['草坪环线　↑','MEADOW LOOP','#216658','#ffdb85']
});
const GuixiGarden=(()=>{
 const R=.8,P=(u,v)=>gp(48,u,v),align=PI*.15,paths=[];
 const world=points=>points.map(p=>P(p[0],p[1]));
 const rect=(u,v,w,d,a=0)=>[u,v,w,d,cos(a),sin(a)];
 const inPlot=(u,v,p,pad=0)=>{
    const x=u-p[0],z=v-p[1];
    return abs(x*p[4]-z*p[5])<p[2]*.5+pad&&abs(z*p[4]+x*p[5])<p[3]*.5+pad
 };
 const curve=(pts,step=8)=>{
    const p=pts[0],q=pts[pts.length-1],loop=p[0]===q[0]&&p[1]===q[1];
    if(!loop)return spline(pts,step);
    const start=pts[pts.length-2],count=(a,b)=>max(2,ceil(hypot(a[0]-b[0],a[1]-b[1])/step));
    return spline([start,...pts,pts[1]],step).slice(count(start,p),-count(q,pts[1]))
 };
 const path=(kind,w,pts)=>{
    const raw=curve(pts,kind==='lap'?5.2:7.8),p=world(raw),xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),s=[0];
    for(let j=1;j<p.length;j++)s.push(s[j-1]+hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]));
    const d=w*.5+6,n={kind,w,p,raw,s,len:s.at(-1),ax:min(...xs)-d,az:min(...zs)-d,bx:max(...xs)+d,bz:max(...zs)+d};
    paths.push(n);return n
 };
 const walk=(...p)=>path('walk',2.93,p),spur=(...p)=>path('spur',1.98,p),boulevard=(...p)=>path('lane',5.26,p);
 // One lap. Every junction remains open to free-roaming pedestrians and vehicles.
 const race=path('lap',8.14,[
   [364,1003],[319,999],[269,998],[224,1000],[201,992],[189,974],[179,933],[177,877],[180,821],[201,770],[233,724],[254,697],[269,674],[287,648],[306,633],[337,643],[381,647],[421,644],[464,633],[514,614],[548,605],[602,609],[659,608],[724,609],[780,605],[835,603],[867,619],[892,656],[898,705],[890,750],[882,799],[882,851],[901,916],[912,971],[897,1014],[867,1041],[803,1062],[736,1073],[665,1075],[591,1068],[532,1054],[467,1031],[410,1015],[364,1003]
 ]);
 const trailHead=path('entry',8.14,[[364,1139],[364,1092],[364,1052],[364,1003]]);
 const bankWest=path('red',5.95,[[0,567],[62,567],[114,572],[163,570],[204,577],[239,592],[276,615],[306,633]]);
 const bankZero=path('red',5.95,[[780,605],[821,592],[858,577],[884.746,563.06]]);
 const bankEast=path('red',5.95,[[1239.746,573.34],[1286,578],[1336,592],[1381,606],[1426,630],[1468,656],[1514,677],[1577,691],[1627,687],[1689,665],[1749,635],[1797,597],[1832,566],[1874,545],[1911,535],[1966,540],[2019,543],[2076,550],[2120,559],[2180,561]]);
 const lakeEntry=path('red',6.18,[[2180,760],[2152,779],[2130,805],[2096,809],[2062,817],[2022,839],[1975,869],[1923,909],[1876,942],[1826,970],[1768,993],[1721,1008],[1678,1022]]);
 // Secondary routes are deliberately narrower. Spline points are shared by
 // the paving, lamps, scatter exclusion and drive checks.
 const westArc=boulevard([0,599],[83,601],[147,616],[213,650],[246,665],[281,682],[362,696],[451,696],[525,691],[597,682],[677,666],[754,667],[820,666],[866,648],[914,618],[964,602],[1013,593]);
 const westBase=boulevard([0,1054],[81,1027],[154,1011],[224,1000]);
 const eastArc=boulevard([1112,667],[1197,653],[1258,636],[1280,620],[1334,621],[1360,626],[1394,624],[1458,655],[1525,700],[1597,704],[1654,698],[1702,682],[1760,650],[1804,611],[1853,564],[1902,539]);
 const eastGreen=boulevard([1120,776],[1184,789],[1270,812],[1333,830],[1371,839],[1428,822],[1495,816],[1559,792],[1619,824],[1684,826],[1744,809],[1818,793],[1866,778],[1903,748],[1957,711],[2018,652]);
 const eastBase=boulevard([1124,1087],[1210,1057],[1280,1019],[1357,1039],[1436,1035],[1512,1027],[1583,1022],[1678,1022]);
 const flowerDrive=boulevard([587,963],[644,991],[704,1006],[800,1010],[869,1021],[910,1048],[955,1086],[992,1123]);
 // West garden.
 walk([0,490],[63,498],[109,500],[191,496],[259,501],[317,508],[375,512],[463,510],[531,503],[581,500],[650,506],[711,514],[776,512],[834,508],[916,490],[998,469]);
 walk([0,610],[51,613],[93,629],[139,670],[139,717],[137,747],[115,773],[69,819],[0,851]);
 walk([2,836],[41,843],[76,826],[108,794],[136,747],[151,798],[181,797],[243,799],[316,808],[369,806],[416,802],[462,803],[497,809],[552,821],[591,820],[646,808],[682,776],[707,758],[736,750],[767,757],[795,747],[828,758],[857,776],[884,780],[955,777],[1016,773]);
 walk([0,668],[68,665],[139,673],[186,698],[230,728]);
 walk([0,1061],[117,1096],[231,1111],[333,1106],[387,1105],[442,1106],[493,1092],[533,1076],[576,1064]);
 walk([180,892],[134,892],[102,899],[76,929],[44,934],[0,934]);
 walk([123,1016],[120,1057],[130,1099],[188,1110],[204,1134]);
 walk([241,1000],[250,1043],[266,1093],[276,1134]);
 walk([106,607],[95,667],[118,683],[141,686]);
 walk([157,797],[154,839],[173,881]);
 walk([286,671],[376,647],[423,648],[480,622],[512,614]);
 walk([121,572],[201,604],[250,625],[272,624],[285,619]);
 walk([53,498],[56,514],[53,569],[50,598],[64,613]);
 walk([350,510],[343,531],[330,590],[322,625],[319,637]);
 walk([493,694],[495,652],[507,619]);
 walk([317,998],[333,1042],[332,1106]);
 walk([426,1020],[446,978],[469,947],[471,918],[459,886],[451,843],[461,803],[490,772],[491,731],[493,694]);
 walk([430,1130],[429,1096],[432,1052],[421,1018]);
 walk([450,839],[479,830],[515,835],[549,847],[562,885],[589,886],[626,886],[643,901],[633,932],[602,952],[572,963],[545,958],[529,946],[528,923],[541,903],[562,885]);
 walk([565,963],[557,990],[541,1048],[533,1077],[519,1112]);
 walk([457,886],[467,913],[494,921],[529,927],[568,925],[602,914],[633,931],[681,935],[743,950],[784,966],[834,986],[887,1009],[923,1032],[977,1054],[1020,1073]);
 walk([591,887],[587,862],[569,825],[567,785],[584,750],[608,729],[640,709],[646,733],[650,745],[686,754],[739,747]);
 walk([611,729],[636,739],[651,745],[675,718],[695,696],[732,703],[760,734],[765,794],[795,834],[831,853],[846,839],[824,800],[795,786],[801,765],[821,745],[850,769]);
 walk([586,605],[555,621],[558,654],[553,692],[551,718]);
 walk([837,604],[869,580],[943,539],[1005,526]);
 walk([833,508],[850,514],[866,542],[877,569],[902,602],[931,630],[950,669],[960,726],[948,781],[950,846],[941,897],[934,953],[931,985],[927,1033],[909,1081],[903,1121]);
 walk([671,667],[699,648],[741,626],[783,606]);
 walk([670,609],[697,627],[732,656],[741,698],[762,732]);
 walk([611,677],[637,688],[659,705],[650,745]);
 walk([623,1108],[640,1087],[668,1045],[679,1003],[698,937],[702,884],[692,845],[667,824],[646,808]);
 walk([644,807],[690,833],[704,849],[741,843],[764,874],[782,921],[784,966],[791,1014],[790,1065],[795,1117]);
 walk([760,973],[821,924],[860,951],[891,966],[938,953],[1006,961],[1034,965]);
 walk([693,884],[770,874],[826,873],[885,856],[950,846]);
 walk([787,921],[834,911],[891,918]);
 walk([861,1022],[842,1048],[791,1065]);
 walk([806,1116],[869,1110],[896,1097],[923,1086],[957,1057],[992,1028],[1032,1013]);
 spur([15,700],[60,710],[85,734],[89,770],[69,756],[39,747],[8,747]);
 spur([0,671],[8,690],[47,705],[68,700],[91,720],[119,725],[139,737]);
 spur([87,734],[109,749],[126,777]);
 spur([736,746],[725,773],[729,816],[757,853],[801,895],[840,929],[862,980],[843,1017]);
 spur([680,776],[660,760],[623,768],[613,799],[642,817]);
 spur([624,887],[635,845],[652,815]);
 spur([759,810],[773,797],[785,817],[816,843]);
 spur([883,779],[851,792],[843,814],[860,836],[883,837]);
 spur([772,949],[795,921],[812,895],[810,877]);
 spur([803,979],[834,925],[866,879],[883,802]);
 spur([821,992],[847,942],[875,900],[891,889]);
 spur([856,1003],[878,969],[901,948]);
 // East garden. Paths either side of the ring flyovers stop short of the on-ramp.
 walk([1117,579],[1150,580],[1196,590],[1215,586],[1241,573]);
 walk([1118,913],[1178,906],[1242,901],[1286,888],[1340,905],[1369,895],[1421,904],[1480,911],[1535,899]);
 walk([1126,951],[1175,951],[1204,949],[1231,941],[1251,916],[1286,888],[1320,885]);
 walk([1154,1033],[1175,969],[1172,910],[1189,864],[1195,824],[1178,792],[1173,755],[1185,718],[1207,683],[1209,650],[1193,605],[1177,579],[1177,550],[1190,535],[1258,533],[1323,535],[1388,510],[1434,518],[1460,548],[1470,584],[1490,636],[1514,677]);
 walk([1172,910],[1179,964],[1201,1000],[1247,1044],[1219,1077],[1191,1111]);
 walk([1205,699],[1264,717],[1303,722],[1348,728],[1395,743],[1425,735],[1449,716],[1470,697],[1488,669]);
 walk([1279,1018],[1247,986],[1237,955],[1236,918],[1254,859],[1275,812],[1296,738],[1314,706],[1349,662],[1395,623]);
 walk([1284,1019],[1359,964],[1400,945],[1428,934],[1434,909],[1424,882],[1405,860],[1427,821],[1454,775],[1440,747],[1426,735]);
 walk([1294,1107],[1291,1068],[1309,1034]);
 walk([1320,886],[1350,906],[1377,894],[1405,895],[1422,883],[1478,880],[1488,925],[1511,978],[1512,1027],[1506,1105]);
 walk([1313,960],[1333,982],[1371,1003],[1421,997],[1461,963],[1480,926],[1468,894],[1425,884],[1393,877],[1367,857],[1371,839],[1364,804],[1359,781],[1384,752],[1395,743]);
 walk([1320,986],[1328,943],[1341,912],[1369,895]);
 walk([1367,953],[1378,926],[1408,902],[1451,906],[1471,917],[1476,936],[1461,955],[1429,949],[1413,936],[1394,944],[1397,963],[1420,978],[1434,990],[1430,1032]);
 walk([1440,746],[1464,744],[1482,762],[1502,775],[1559,792],[1571,746],[1574,691]);
 walk([1457,886],[1471,867],[1504,855],[1534,820],[1559,792],[1578,738],[1597,704]);
 walk([1475,952],[1520,942],[1548,954],[1566,905],[1594,860],[1608,821],[1615,780],[1616,706],[1627,687]);
 walk([1514,1027],[1537,1000],[1570,989],[1591,991],[1620,1016],[1649,1023],[1679,1038],[1705,1044]);
 walk([1684,826],[1664,851],[1668,899],[1680,942],[1699,978],[1719,1008],[1740,1033]);
 walk([1680,942],[1700,893],[1734,869],[1744,848],[1763,834],[1789,822],[1821,829],[1850,814],[1882,805],[1917,808],[1931,817],[1938,809],[1972,802],[1995,821],[1989,845],[1981,863],[1968,873]);
 walk([1641,1022],[1588,1014],[1548,1032],[1540,1064],[1548,1094]);
 walk([1719,1008],[1707,990],[1698,958],[1689,925],[1701,899]);
 walk([1527,608],[1560,639],[1606,653],[1654,650],[1697,634],[1736,607],[1793,553],[1849,508],[1912,487],[1960,481],[2007,493],[2043,525],[2066,546],[2112,571],[2166,579]);
 walk([1470,584],[1490,607],[1527,627],[1560,639],[1565,659],[1556,684]);
 walk([1479,551],[1455,526],[1426,529],[1392,533],[1371,548],[1380,562],[1414,574],[1433,562],[1416,538],[1398,534],[1389,552],[1405,587],[1405,617],[1426,630]);
 walk([1330,589],[1380,576],[1405,586],[1445,603],[1458,621],[1490,636]);
 walk([1911,535],[1935,511],[1985,506],[2030,519],[2076,544],[2114,553],[2164,551]);
 walk([1997,488],[2043,467],[2072,453],[2104,455],[2121,465],[2133,488],[2139,514],[2135,539],[2147,557]);
 walk([1820,578],[1854,550],[1902,518],[1950,506],[2019,511],[2043,537],[2031,572],[2013,586],[1964,604],[1920,621]);
 walk([1903,748],[1917,703],[1922,662],[1954,627],[1990,614],[2013,586]);
 walk([1976,697],[1925,728],[1898,764],[1882,804],[1854,804],[1826,800],[1811,794]);
 walk([1854,792],[1874,793],[1904,784],[1933,763],[1957,749],[1983,751],[2002,770],[2005,803],[2023,839]);
 walk([1922,664],[1956,659],[1999,652],[2035,660],[2052,681],[2044,726],[2030,767],[2027,803],[2057,816]);
 walk([2014,649],[2018,621],[2051,612],[2088,626],[2101,664],[2108,718],[2096,754],[2072,786],[2057,816]);
 walk([2044,726],[2074,699],[2102,675],[2138,671],[2173,648]);
 walk([2020,620],[2052,586],[2076,550],[2088,583],[2096,620],[2128,618],[2167,606]);
 walk([2096,754],[2110,769],[2140,757],[2165,713],[2175,680],[2173,648],[2167,606],[2177,568]);
 spur([1382,815],[1397,785],[1420,777],[1447,754]);
 spur([1336,831],[1356,807],[1386,808],[1410,797],[1434,796],[1453,781]);
 spur([1396,840],[1395,855],[1409,877],[1435,878],[1452,851],[1434,834],[1428,821]);
 spur([1510,978],[1535,957],[1577,986]);
 spur([1951,666],[1982,660],[1992,670],[2018,683],[2053,682]);
 spur([1996,743],[2029,704],[2028,676],[2015,657]);
 spur([1188,714],[1228,722],[1241,748],[1232,774],[1197,782],[1178,776]);
 walk([1904,797],[1901,801],[1899,805]);
 // Planting masses and two open lawns. Coordinate ellipses use the plan grid.
 const grove=[
 [108,479,171,33,-.04],[319,477,146,36,-.04],[492,484,145,22,.08],[706,487,126,32,-.02],[883,474,116,27,.02],[944,504,58,35,.41],
 [35,575,53,18,-.05],[138,593,68,18,.01],[317,618,55,19,-.21],[449,624,55,21,.18],[657,590,91,27,-.05],[806,581,62,32,.33],
 [43,634,54,34,-.18],[132,642,53,32,-.3],[160,737,35,60,.09],[65,874,55,52,-.1],[63,1019,96,27,.18],[244,1025,95,21,.07],[399,1093,103,24,-.01],[583,1113,118,12,.07],
 [295,688,43,30,0],[248,748,37,31,.1],[390,722,72,43,.02],[476,775,37,62,-.48],[599,682,45,22,0],[529,842,58,40,-.64],
 [657,790,55,61,.34],[583,888,73,25,.05],[452,947,44,40,.37],[553,986,53,23,-.25],[667,1000,45,33,-.5],
 [637,635,109,15,0],[771,655,91,30,.11],[920,664,32,48,.48],[882,732,54,31,-.8],[947,1016,31,48,.36],[748,1081,51,21,0],
 [1187,484,67,20,.03],[1326,492,85,23,.04],[1441,491,40,19,.08],[1324,548,38,32,.15],[1235,609,45,28,.26],[1347,656,79,22,.16],
 [1170,709,27,41,.21],[1291,759,42,43,-.27],[1400,733,54,24,.01],[1361,805,65,35,-.78],[1390,985,56,42,-.1],[1467,891,47,46,.6],[1315,944,47,47,0],
 [1220,1029,41,26,.43],[1425,1080,47,25,.19],[1494,798,51,36,.34],[1539,732,42,57,-.04],[1556,1016,43,28,-.09],[1691,865,25,36,.25],
 [1586,624,46,25,-.13],[1683,626,68,31,.42],[1752,553,50,42,.59],[1838,476,66,38,.19],[1958,466,50,21,.02],[2099,489,56,24,.39],
 [1744,799,65,23,.18],[1819,777,46,22,.2],[1889,777,47,25,.07],[1983,586,96,36,.12],[1984,669,59,56,.3],[2079,631,69,52,-.7],[2100,740,53,38,-.23],[2153,604,37,57,-.13]
 ];
 const meadow=[[333,856,163,148,-.044],[330,777,122,66,.04],[59,760,76,64,.28],[997,822,64,192,.02],[1146,852,45,199,.024],[1606,905,96,104,-.33],[1642,762,51,74,-.21],[1964,473,68,25,.3]];
 const beds=[[810,942,95,23,.99],[842,956,93,17,1.035],[875,964,66,13,1.119],[762,770,29,14,.47],[791,815,42,14,-.76],[764,848,52,9,-.81],[47,707,41,8,-.34],[82,745,48,11,-.91],[79,786,39,9,.71],[565,929,51,21,.35],[1374,560,41,10,-.8],[1428,555,31,13,-.83],[1451,584,32,11,-.76],[1482,620,45,9,-1.06],[1377,1046,62,10,.11],[1479,1057,52,12,.08],[1692,824,34,9,.21],[1842,824,30,8,.49],[1964,781,25,8,-.28]];
 const tennis=[[125.5,860],[147.5,860],[109,931],[109,975],[18,970],[40,970],[62,970]];
 const stalls=[[44,1097,36,17,-.1,104],[165,1065,26,16,.071,127],[303,1054,35,19,-.032,103],[407,1059,31,16,.12,444],[489,1067,20,14,.057,112],[590,1090,34,16,-.096,104],[1243,1092,32,15,.18,103],[1485,975,22,12,.157,104]];
 const marks=[[445,372.9,1029,-HPI],[445,194.5,957,-1.24],[445,405,638,.118],[445,896,787,1.42],[445,784,1058,.29],[441,861,594,.28],[441,1275,568,-.106],[111,230,705,-.54],[111,974,1085,-.53],[111,1133,1064,.17],[111,1397,635,-.55],[111,1678,681,.155],[111,1996,865,.62]];
 const terrace=[[1965,807.26],[1965,794],[1958,784],[1946,779],[1930,779],[1918,783],[1909,791],[1904,797]];
 const timber=[[545,592],[552,581],[573,567],[580,554],[616,554],[639,564],[656,563],[669,594]];
 const redPier=[[1752,849],[1763,865],[1773,876],[1780,877],[1811,871],[1825,860],[1842,836],[1851,822]];
 const lowCross=[[346.5,511],[341,539],[334,573],[327,607],[323,624]];
 const westCross=[[55.7,507],[55,522],[53.7,553],[53.5,561]];
 const limits=[[0,441],[482,461],[1031,443],[1449,433],[1482,440],[1497,484],[1527,536],[1573,577],[1629,587],[1686,574],[1711,519],[1761,465],[1867,418],[2184,410],[2185,796],[2041,880],[1949,944],[1853,1005],[1766,1050],[1693,1082],[1634,1101],[1560,1111],[1399,1111],[1076,1119],[794,1123],[366,1131],[0,1133]];
 const treesAndGrass=({g,v,box,circle,rect,path,radar,x0,z0,x1,z1})=>{
    const here=(x,z,span)=>gx(48,x)+span>=x0&&gx(48,x)-span<=x1&&gz(48,z)+span>=z0&&gz(48,z)-span<=z1;
    const forest=radar?'#315644':'#7fa453',main=radar?'#3e7452':'#85b653';
    cityStroke(g,world(limits),forest,0,true);g.clip();
    // Gentle ground variation stays coherent in the full-map texture and lane tiles.
    for(let [i,[x,z,w,d,a]] of meadow.entries())if(here(x,z,max(w,d))){
       circle(x,z,w*1.08,d*1.08,radar?'#39704f':'#82ae52',a);
       circle(x,z,w,d,main,a);
       if(!radar)for(let j=-5;j<=5;j++){
          const r=(j+.04)/5.9,D=d*.143,L=1.96*w*Math.sqrt(1-r*r);
          box(x+d*r*sin(a),z+d*r*cos(a),L,D,j%2?'#86b553':'#8cbb58',a)
       }
    }
    for(let [i,[x,z,w,d,a]] of grove.entries())if(here(x,z,max(w,d))){
       circle(x,z,w,d,radar?'#244f42':i%3===0?'#6f9845':'#749d4c',a);
       if(!radar)for(let j=0;j<4;j++){
         let q=.64*sin(i+2*j),r=.44*cos(j+i);
         circle(x+q*w*cos(a)+r*d*sin(a),z+r*d*cos(a)-q*w*sin(a),w*.38,d*.45,j%2?'#659246':'#709941',a)
       }
    }
    if(!radar){
       for(let [k,[x,z,w,d,a]] of beds.entries())if(here(x,z,max(w,d))){
          circle(x,z,w,d,'#6c913d',a);
          for(let j=-2;j<=2;j++){
             const arr=['#aabb47','#d98663','#c59769','#91a33f','#dcb05b','#d38256','#ab745a'];
             circle(x+j*d*.32*sin(a),z+j*d*.32*cos(a),w*(.91-abs(j)*.072),d*.133,arr[(k+j+7)%arr.length],a)
          }
       }
       for(let [u,z] of [[960,1089],[1178,1093]]){
          box(u,z,141,58,'#c3bcac');
          const s=u<1060?1:-1;
          for(let k=0;k<4;k++){
             const A=v(u+(k-1.8)*s*34,z+14),B=v(u+(k-1.2)*s*34,z-13),C=v(u+(k-1.02)*s*34,z+14);
             cityStroke(g,[A,B,C],'#639344',0,true)
          }
       }
    }
 };
 const metrics=(q,d,offset=0)=>{
    d=clamp(d,0,q.len);
    let j=1;while(j+1<q.p.length&&q.s[j]<d)j++;
    const a=q.p[j-1],b=q.p[j],len=q.s[j]-q.s[j-1]||1,t=(d-q.s[j-1])/len,
          c=(b[0]-a[0])/len,s=(b[1]-a[1])/len;
    return [a[0]+t*(b[0]-a[0])-s*offset,a[1]+t*(b[1]-a[1])+c*offset,c,s]
 };
 const edge=(g,q,d,paint,width)=>{
    const line=[];
    for(let j=0;j<q.p.length;j++){
       const a=q.p[max(0,j-1)],b=q.p[min(q.p.length-1,j+1)],L=hypot(b[0]-a[0],b[1]-a[1])||1;
       line.push([q.p[j][0]-(b[1]-a[1])*d/L,q.p[j][1]+(b[0]-a[0])*d/L])
    }
    cityStroke(g,line,paint,width)
 };
 const pathways=({g,v,box,circle,rect,path,pavers,radar,x0,z0,x1,z1})=>{
    const here=(x,z,span)=>gx(48,x)+span>=x0&&gx(48,x)-span<=x1&&gz(48,z)+span>=z0&&gz(48,z)-span<=z1;
    if(here(1966,827,81)){
       circle(1965,827,53,42,radar?'#82746b':'#bd9379',.39);
       circle(1965,827,43,37,radar?'#777062':'#d6c5a3',.39);
       circle(1965,827,37,34,radar?'#777062':'#9a9587',.39);
       if(!radar)for(let j=0;j<28;j++){
          const a=j*TAU/28;
          path('#a49983',.29,[1965+34*cos(a),827+31*sin(a)],[1965+43*cos(a),827+35*sin(a)])
       }
    }
    for(let [u,z,w,d,a] of [[349,1116,12,4,.248],[211,677,60,37,-.563],[1431,682,53,98,.53],[1856,652,93,58,align],[1649,1091,22,7,.18],[826,579,15,6,.339],[1262,593,15,6,.169],[848,688,17,12,-2.798],[855,657,40,23,.21],[1183,583,35,18,.05],...stalls]){
       if(!here(u,z,max(w,d)))continue;
       box(u,z,w+5,d+5,radar?'#5a7571':'#bea889',a);
       if(!radar)box(u,z,w,d,'#cfc3ac',a)
    }
    const active=paths.filter(q=>q.ax<x1&&q.az<z1&&q.bx>x0&&q.bz>z0);
    for(let rank of ['spur','walk','lane','entry','red','lap']){
       const group=active.filter(q=>q.kind===rank);
       if(!group.length)continue;
       const speed=rank==='lap'||rank==='entry',main=rank==='red',run=speed||main;
       if(radar&&rank==='spur')continue;
       const base=run?speed?'#c16550':'#bc5852':rank==='lane'?'#bc8e6f':rank==='spur'?'#c1b08a':'#d1c7a7';
       for(let q of group)cityStroke(g,q.p,radar?run?'#c68056':'#587c69':run?'#d1c9ad':rank==='lane'?'#d2bea1':'#958e70',q.w+(radar?2:run?.79:.335));
       if(radar)continue;
       for(let q of group)cityStroke(g,q.p,base,q.w);
       if(run)for(let q of group){
           for(let s of [-1,1])edge(g,q,s*(q.w*.5-.184),'#efdfb7',.135);
           if(main){
              g.setLineDash([2.61,4.87]);cityStroke(g,q.p,'#f7d486',.127);g.setLineDash([])
           }else if(rank==='lap'){
              edge(g,q,-q.w*.5+.49,'#fbba4a',.32);
              for(let d=8;d<q.len;d+=39.7){
                 const [x,z,c,s]=metrics(q,d,-2.69);
                 if(x<x0-3||x>x1+3||z<z0-3||z>z1+3)continue;
                 const point=(f,r)=>[x+c*f-s*r,z+s*f+c*r];
                 for(let f of [-.38,.64])cityStroke(g,[point(f-.57,-.48),point(f+.25,0),point(f-.57,.48)],'#fae9c6',.338)
              }
              for(let j=0;j<12;j++)for(let k=0;k<4;k++){
                 const [x,z,c,s]=metrics(q,6.47+.56*k,(j-5.5)*.56);
                 yard(g,x,z,.554,.554,(j+k)%2?'#f6e9ce':'#343d38',-atan2(s,c))
              }
           }
       }
    }
    if(!radar)for(let [u,z] of [[535,729],[1412,923],[1205,746],[1417,858],[1954,742]]){
       if(!here(u,z,25))continue;
       const wood=u===1412;
       for(let k=0;k<3;k++)circle(u,z,22-3*k,22-3*k,wood?['#7dab54','#b7c175','#9aac5b'][k]:['#e6ddc6','#76a7a6','#608ea1'][k]);
       if(wood)for(let k=-8;k<=8;k++){
          const d=Math.sqrt(16*16-k*k*3.24);
          path('#735c43',.23,[u-d,z+1.8*k],[u+d,z+1.8*k])
       }
       else for(let j=0;j<12;j++){
          const a=j*PI/6;
          circle(u+sin(a)*12.7,z+cos(a)*12.7,1.26,1.26,j%2?'#eabd5a':'#dfdad0')
       }
    }
    if(here(1774,713,68)){
       const c=cos(align),s=sin(align),pt=(x,z)=>[1774+(x*c+z*s)/R,713+(-x*s+z*c)/R],line=(a,b,w=.21)=>path('#f6efdf',w/R,pt(...a),pt(...b));
       box(1774,713,103,60,radar?'#4c8771':'#538958',align);
       if(!radar){
          for(let i=-4;i<=4;i++)box(...pt(i*8.44,0),10.57,53.75,i%2?'#4b9a60':'#519856',align);
          line([0,-21.5],[0,21.5]);
          circle(1774,713,8.98,8.98,'#f6efdf',0,.239);circle(1774,713,.37,.37,'#fff6dd');
          for(let side of [-1,1]){
             line([38*side,-21.5],[38*side,21.5]);
             line([-38,side*21.5],[38,side*21.5]);
             for(let [s0,t] of [[26,11.8],[33.2,6.25]]){
                line([s0*side,-t],[s0*side,t]);
                for(let v of [-t,t])line([s0*side,v],[38*side,v])
             }
             const arc=Array.from({length:19},(_,i)=>{const a=i*.1-.9;return pt(side*(30-6*cos(a)),6*sin(a))});
             path('#f6efdf',.16,...arc);
             circle(...pt(side*30,0),.315,.315,'#fff6dd');
             for(let t of [-1,1])circle(...pt(side*38,t*21.5),1.13,1.13,'#f6efdf',0,.138)
          }
       }
    }
    for(let [u,z] of tennis){
       if(!here(u,z,24))continue;
       box(u,z,22,43,radar?'#457686':'#414984');
       if(!radar){
          const line=(x,z0,X,Z)=>path('#e7e8de',.144,[u+x,z+z0],[u+X,z+Z]);
          box(u,z,13.7,29.7,'#496cb3');
          for(let s of [-1,1]){
             line(s*6.85,-14.85,s*6.85,14.85);line(s*5.14,-14.85,s*5.14,14.85);
             line(-6.85,s*14.85,6.85,s*14.85);line(-5.14,s*8,5.14,s*8)
          }
          line(0,-8,0,8)
       }
    }
 };
 plantYard(48,-4,407,2195,1143,treesAndGrass,0);
 plantYard(48,-4,444,2195,1148,pathways,1);
 if(typeof pitchDesign==='function')pitchDesign([48,1856,652,'桂溪运动馆',0]);
 // Compile this once. A local 16 m bucket lookup replaces repeated walks
 // through every path segment on each restart and keeps grass off the tarmac.
 const setback=(()=>{
    const key=(x,z)=>floor(x/16)*4096+floor(z/16),cells=new Map();
    const add=(line,w)=>{
       for(let i=1;i<line.length;i++){
          const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1],reach=w*.5+6,coef=1/(dx*dx+dz*dz||1);
          const edge=[a[0],a[1],dx,dz,w*.5,coef];
          const ax=floor((min(a[0],b[0])-reach)/16),bx=floor((max(a[0],b[0])+reach)/16);
          const az=floor((min(a[1],b[1])-reach)/16),bz=floor((max(a[1],b[1])+reach)/16);
          for(let j=ax;j<=bx;j++)for(let k=az;k<=bz;k++){
             let code=j*4096+k,list=cells.get(code);
             if(!list)cells.set(code,list=[]);
             list.push(edge)
          }
       }
    };
    for(let q of paths)add(q.p,q.w);
    for(let line of [lowCross,westCross,timber,redPier,terrace])add(world(line),5.17);
    return (x,z,pad)=>{
       const list=cells.get(key(x,z));
       if(list)for(let i=0;i<list.length;i++){
          const e=list[i],dx=x-e[0],dz=z-e[1],t=clamp((dx*e[2]+dz*e[3])*e[5]),d=pad+e[4];
          if((dx-e[2]*t)**2+(dz-e[3]*t)**2<d*d)return false
       }
       return true
    }
 })();
 const reserves=[
     [349,1115,18,14,.248],[210,677,65,41,-.563],[1431,682,37,72,.53],[1774,713,116,74,align],[1856,652,92,57,align],
     [1965,827,52,59],[1965,855,13,20],[1965,804,11,25],[1939,788,77,28,.165],
     [855,657,41,23,.21],[1183,583,35,18,.05],[411,1073,16,34,.12],[166,1080,15,29,.071],[848,688,23,20],[845,674,17,27,-.03],
     [826,579,26,19,.339],[1262,593,21,18,.169],[870,593,12,9,.41],[862,588,25,11,.28],
     [993,566,281,32,-.032],[1227,570,53,26,-.032],[1610,530,249,121],[1640,925,57,18,-.37],
     // Wider views from the walking paths down to the two bays.
     [466,573,5.2,171,.018],[645,562,4.9,143,-.145],[600,562,4.6,140,-.116],
     [317,571,5,176,.68],[1786,940,5.12,188,.49],[1799,906,5.14,183,.476],
     [1873,871,4.88,179,.347],[1895,857,5,124,.436],[1411,923,23,26],[535,729,26,28],[1205,746,26,28],[1417,858,18,18],[1949,739,19,16],
     ...stalls.map(([u,v,w,d,a])=>[u,v,w+6,d+11,a]),...tennis.map(([u,v])=>[u,v,22,43])
 ].map(p=>rect(...p));
 const [lx,lz]=P(0,0);
 const spaceAt=(x,z,pad,wet=false)=>{
    const u=(x-lx)/R,v=(z-lz)/R,j=pad/R;
    if(u<8+j||u>2179-j||v<463+j||v>1115-j||u>1001-j&&u<1137+j||x>-244&&x<-64&&z>-2825&&z<-2786)return false;
    if(u>1589){
       // South-east margin follows the curved frontage instead of filling
       // the full rectangular bounds toward the exhibition grounds.
       for(let i=13;i<limits.length;i++){
          const p=limits[i],q=limits[i-1];
          if(q[0]>=u&&u>=p[0]&&v>q[1]+(p[1]-q[1])*(u-q[0])/(p[0]-q[0])-j)return false
       }
    }
    if(!setback(x,z,pad)||!RoadReal.clearLane(x,z,pad+1.16))return false;
    if(ranStep(x,z)!==(wet?1:0))return false;
    for(let b of reserves)if(inPlot(u,v,b,j))return false;
    return true
 };
 return {R,P,rect,inPlot,curve,spaceAt,paths,race,trailHead,metrics,grove,meadow,beds,align,tennis,stalls,marks,lowCross,westCross,timber,redPier,terrace}
})();
function guixiPath(){
 guiStops.length=0;
 const s0=stat.mesh.count,g0=greens.mesh.count,q0=street.mesh.count;
 // Other districts can contribute park waterways as well. Bind to the
 // matching spline rather than to insertion order when adding bank furniture.
 const ownBanks=guixiPonds.map(ch=>parkWaterways.find(p=>p.length&&abs(p[0][0]-ch[0][0])<.01&&abs(p[0][1]-ch[0][1])<.01)||spline(ch,5.7));
 const {R,P,rect,inPlot,curve,spaceAt,paths,race,trailHead,metrics,grove,meadow,beds,align,tennis,stalls,marks,lowCross,westCross,timber,redPier,terrace}=GuixiGarden;
 const seed0=721194548;
 let seedGX=seed0;
 const unit=()=>{seedGX=(Math.imul(seedGX,1664525)+1013904223)>>>0;return seedGX/4294967296};
 const white=0xebece4,coal=0x354247,iron=0x465658,bronze=0x885639,cedar=0xb68a60,opal=0xf7e2ae;
 const stake=(x,y,z,w,h,d,c,t=4,a=0,B=street)=>piece(null,'pole',x,y,z,w,h,d,c,t,0,a,1,1,1,B);
 const append=(o,x,y,z,w,h,d,c,t=4,ry=0,rx=0,rz=0,B=street)=>form(o,x,y,z,w,h,d,c,t,ry,rx,rz,1,1,1,B);
 const bridgeRun=(name,line,width,rail,high,entry,smooth=false,owner=null)=>{
    const p=(smooth?curve(line,3.6):line).map(q=>P(...q));
    const chain=[],runs=[];
    let D=0;
    for(let j=1;j<p.length;j++){
       const a=p[j-1],b=p[j],d=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,ceil(d/3.55));
       if(!d)continue;
       for(let k=0;k<n;k++)chain.push([mix(a[0],b[0],k/n),mix(a[1],b[1],k/n),D+k*d/n]);
       D+=d
    }
    chain.push([...p[p.length-1],D]);
    const height=d=>.062+(high-.062)*(owner?clamp((D-d)/(D-6.51)):clamp(min(d,D-d)/entry));
    const tint=rail===2?0xa7503c:rail===3?0x4b646e:0x574c40;
    for(let j=1;j<chain.length;j++){
       const a=chain[j-1],b=chain[j],dx=b[0]-a[0],dz=b[1]-a[1],d=hypot(dx,dz),c=dx/d,s=dz/d;
       if(d<.08)continue;
       const x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5,Y=height(a[2]),y1=height(b[2]),y=(Y+y1)*.5,grade=(y1-Y)/d;
       const angle=atan2(dz,dx),pitch=Math.atan(grade),span=d/cos(pitch);
       const corner=(la,lb)=>{
          let X=lb[0]-la[0],Z=lb[1]-la[1],L=hypot(X,Z)||1;
          return abs((c*Z-s*X)/max(.65,L+c*X+s*Z))
       };
       const gapA=j>1?corner(chain[j-2],a):0,gapB=j+1<chain.length?corner(b,chain[j+1]):0;
       const ext=min(.94,max(gapA,gapB)*width*.5+.041),len=span+2*ext,draw=width+.04;
       const o=anchor(owner,'bridge',x,y-.156,z,len*abs(c)+draw*abs(s),.311+abs(grade*d),draw*abs(c)+len*abs(s),cedar,owner?1:0);
       o.deck=o.gxWet=true;o.via='gx'+name;o.gxLink=name;o.top=y;o.footRails=[];
       indexDeck({x,z,y,co:c,si:s,half:d*.5,width,grade,below:false,ext,panels:[o]});
       runs.push(o);
       const accent=(v,h,w,S,l,clr,t=4)=>form(o,x-v*s,y+h,z+v*c,l,w,S,clr,t,-angle,0,pitch,1,1,1,stat);
       accent(0,-.163,.31,width,len,j%2?0xa67d59:0xa97e5b,51);
       for(let k=1;k<=3;k++){
          const offset=d*(k/4-.5);
          form(o,x+c*offset,y+offset*grade-.008,z+s*offset,.023,.019,width,0x846245,4,-angle,0,pitch,1,1,1,street)
       }
       for(let side of [-1,1]){
          const v=side*(width*.5-.096),f=side*(width*.5-.377);
          accent(v,-.07,.2,.192,len,tint);
          if(!rail)accent(v,.038,.127,.167,len,0xc4a175);
          if(rail){
             const count=ceil(d/1.547);
             for(let n=0;n<count;n++){
                const dx=d*((n+.5)/count-.5),X=x+c*dx-s*v,Z=z+s*dx+c*v,H=y+grade*dx,
                    w=span/count+.018,h=1.094;
                const beam=anchor(owner,'lining',X,H+.567,Z,w*abs(c)+.119*abs(s),h,w*abs(s)+.119*abs(c),tint,owner?1:0);
                beam.gxWet=true;beam.gxLink=name;o.footRails.push(beam);
                const r=(j0,h0,d0,color)=>append(beam,X,H+j0,Z,w,h0,d0,color,4,-angle,0,pitch);
                r(1.09,.094,.127,tint);r(.165,.079,.124,tint);
                r(.492,.036,.048,rail===2?0xc98476:0x706b5e);r(.829,.036,.048,rail===2?0xc98476:0x706b5e)
             }
             const addPost=(x0,z0,y0,glow)=>{
                const post=piece(owner,'pole',x0,y0+.568,z0,.144,1.193,.142,tint,4,owner?1:0,-angle,1,1,1,street);
                post.gxWet=true;post.gxLink=name;o.footRails.push(post);
                if(glow){
                   form(post,x0,y0+1.184,z0,.152,.086,.154,0xffd99a,7,-angle);
                   form(post,x0,y0+1.251,z0,.207,.06,.207,tint,4,-angle)
                }
             };
             addPost(a[0]-s*v,a[1]+c*v,Y,j%4===1);
             if(j===chain.length-1)addPost(b[0]-s*v,b[1]+c*v,y1,true)
          }
          if(owner&&j%4===0&&y>1.25){const support=piece(owner,'trim',x+f*(-s),y*.5-.124,z+f*c,.28,y-.248,.282,iron,4,0,-angle);support.gxLink=name;support.gxWet=true;o.footRails.push(support)}
          if(isRiver(x,z)&&j%2===0)form(o,x-s*f,y*.5-.673,z+c*f,.273,1+y,.27,iron,4,-angle)
       }
    }
 };
 bridgeRun('silver',lowCross,4.05,0,1.914,24.17);
 bridgeRun('willow',westCross,3.16,0,1.847,14.02);
 bridgeRun('reeds',timber,3.482,1,1.898,18.33);
 bridgeRun('rust',redPier,3.65,2,1.933,15.4,true);
 const newHouse=(name,u,v,w,d,h,n=1,a=0)=>{
    let b=site(name,...P(u,v),w,d,h,n,a,'parkGX');b.frame=0x5a696d;b.tex=183;
    return b
 };
 const local=(b,x,z)=>worldPair(b,x,z);
 const outdoorStop=(title,kind,o,x,y,z,a,reach=2.22,extra={})=>{
    const p={title,kind,x,z,y,o,a,reach,...extra};
    guiStops.push(p);return p
 };
 const block=(b,l,kind,x,y,z,w,h,d,col,t=4,a=0)=>blockAt(b,l,kind,x,y,z,w,h,d,col,t,a);
 const panel=(b,o,x,y,z,w,h,d,c,t=4,a=0,rx=0,rz=0)=>band(b,o,x,y,z,w,h,d,c,t,a,rx,rz);
 const simple=(u,v,w,d,h,c,t=4,a=0)=>stake(gx(48,u),h*.5,gz(48,v),w,h,d,c,t,a);
 // Sport fields, regulation-height rims, painted keys and an open ribbed roof.
 const sport=()=>{
    const [sx,sz]=P(1774,713),co=cos(align),si=sin(align);
    const point=(u,v)=>[sx+u*co+v*si,sz-u*si+v*co],pole=(u,y,v,w,h,d,c)=>{const [x,z]=point(u,v);return stake(x,y,z,w,h,d,c,4,align)};
    const tube=(o,u,y,v,w,h,d,c,a=0,r=0)=>{const [x,z]=point(u,v);append(o,x,y,z,w,h,d,c,4,align,a,r)};
    for(let s of [-1,1]){
       const base=38*s,[x,z]=point(base,0),poles=[-1,1].map(k=>pole(base,1.22,k*3.66,.122,2.44,.122,white));
       tube(poles[0],base,2.441,0,.117,.115,7.441,white);
       for(let j=0;j<2;j++){
          const p=poles[j],side=j?1:-1;
          tube(p,base+s*.77,.08,3.66*side,1.58,.091,.093,white);
          tube(p,base+s*.75,1.223,3.66*side,.089,2.842,.091,white,0,s*.55);
          for(let k=0;k<5;k++)tube(p,base+s*.765,1.218,(.31+k*.716)*side,.022,2.818,.016,0xa6bcaa,0,s*.553)
       }
       for(let k=1;k<6;k++)tube(poles[0],base+s*(1.54-.252*k),.404*k,0,.017,.019,7.263,0xc5d0c5);
       if(typeof guiGoalEnds!=='undefined')guiGoalEnds.push({x,z,s,poles});
       for(let k of [-1,1]){
          const flag=pole(38.37*s,.768,21.86*k,.072,1.538,.074,white);
          tube(flag,(38.37+.207)*s,1.347,21.86*k,.436,.304,.081,k<0?0xe04a31:0xf8c148);
          const mast=pole(40.8*s,4.655,23.553*k,.242,9.31,.246,iron);
          for(let j=0;j<3;j++){
             tube(mast,40.8*s,9.274,23.55*k+j*.728-.728,.265,.48,.667,coal);
             const [x,z]=point(40.8*s-.15*s,23.55*k+j*.728-.728);
             append(mast,x,9.275,z,.048,.393,.536,0xfff0d5,7,align)
          }
       }
       // Two small grandstands with a gate in the centre.
       for(let row=0;row<3;row++){
          const v=25.626+row*.91,u=13.797*s,H=.31+row*.313;
          for(let j=0;j<18;j++){
             const X=u+j*.736-6.251,[U,V]=point(X,v),plinth=anchor(null,'bench',U,H*.5,V,.531,H,.531,0x9b9a91);
             tube(plinth,X,H*.5,v,.706,H,.769,0x9b9a91);
             tube(plinth,X,H+.128,v,.559,.199,.518,(j+row)%7===5?0xf4d373:0x336a80);
             tube(plinth,X,H+.39,v+.213,.559,.46,.092,(j+row)%7===5?0xf4b853:0x338295,-.139)
          }
       }
       for(let i=-6;i<=6;i++){
          if(i===0)continue;
          const n=pole(42.181*s,2.03,3.298*i,.119,4.069,.105,0x346955);
          if(i!==-1&&i!==6)for(let y of [.41,2.37,3.94])tube(n,42.181*s,y,3.298*i+1.649,.049,.054,3.295,0x4e8a62)
       }
    }
    const b=newHouse('桂溪运动馆',1856,652,63.34,38.53,12.47,1,align);
    b.tex=182;b.storeys=1;
    const roof=(v)=>12.15-3.616*(v/18.5)**2;
    for(let k=0;k<=8;k++){
       const x=(k-4)*7.773;
       for(let sign of [-1,1]){
          const p=block(b,0,'core',x,4.306,sign*18.5,.469,8.612,.51,iron);
          panel(b,p,x,.629,sign*18.5,.618,1.258,.629,0x316074);
          panel(b,p,x,8.16,sign*17.47,.327,.352,3.201,0x455f61,4,0,-sign*.326);
          if(k<8){
             panel(b,p,x+3.88,8.737,sign*18.7,7.78,.855,.62,white);
             panel(b,p,x+3.88,8.472,sign*19.043,7.78,.152,.191,0x167c8b);
             if(k!==3&&k!==4){
                const seat=block(b,0,'bench',x+3.88,.237,sign*17.368,5.79,.476,.47,0x497385);
                panel(b,seat,x+3.88,.653,sign*17.589,5.79,.518,.112,0x669199)
             }
          }
       }
       if(k===8)continue;
       for(let j=-4;j<4;j++){
          const v0=j*4.73,v1=(j+1)*4.73,v=(v0+v1)*.5,y0=roof(v0),y1=roof(v1),Y=(y0+y1)*.5;
          const [A,B]=local(b,x+3.884,v);
          const p=anchor(b,'floor',A,Y-.09,B,7.84*co+4.737*si,.324,7.84*si+4.737*co,0x318692);
          const theta=Math.atan2(y0-y1,4.73),len=hypot(y1-y0,4.73);
          panel(b,p,x+3.884,Y,v,7.856,.316,len+.241,k===0||k===7?0xdfe9e4:j%2?0x299faa:0x2ba6b4,4,0,theta);
          panel(b,p,x,Y+.186,v,k%2?.132:.429,.128,len+.082,white,4,0,theta);
          if(k===7)panel(b,p,x+7.77,Y+.186,v,.389,.161,len+.13,white,4,0,theta);
          if(j%2===0&&k%2===0)panel(b,p,x+3.8,Y-.196,v,4.65,.115,.171,0xf9f2ce,7)
       }
    }
    boardAt(b,0,0,7.78,19.15,7.9,1.65,111);
    const c={x:b.x,z:b.z,title:'桂溪运动馆',orange:0,high:0,hoops:[]};
    if(typeof attachHoop==='function'&&typeof extraCourts!=='undefined'){
       c.hoops=[attachHoop(c,-1),attachHoop(c,1)];
       extraCourts.push(c)
    }
    for(let [u,v] of tennis){
       const [x,z]=P(u,v),green=0x275751;
       for(let s of [-1,1]){
          const t=stake(x+5.794*s,.576,z,.125,1.15,.134,white);
          append(t,x+2.88*s,.996,z,5.77,.069,.062,white);
          for(let j=0;j<6;j++){
             append(t,x+2.88*s,.157+j*.14,z,5.77,.025,.027,0x2b363e);
             append(t,x+(j+.5)*.956*s,.527,z,.026,.887,.023,0x37515d)
          }
          for(let k of [-1,1]){
             const side=x+k*7.96,front=z+s*15.98;
             const post=stake(side,1.716,front,.119,3.432,.131,green);
             append(post,x+k*4.72,3.369,front,6.46,.103,.083,green);
             append(post,x+k*4.72,.56,front,6.46,1.088,.068,0x327b68)
          }
       }
    }
 };
 sport();
 // The park operator describes a round glass exhibition pavilion, 2 floors,
 // nine metres tall. The plan, service counter and stair below are fictional.
 const rotunda=()=>{
    const b=newHouse('天府绿道规划展示中心',1965,827,33.4,33.4,9,2),r=16.451,N=24,da=TAU/N,t=4.31,
       tile=2*r*Math.tan(da*.5),xLeft=4.68,xRight=8.22,xMid=(xLeft+xRight)/2,zBegin=7.38,zEnd=-3.52;
    b.tex=6;b.storeys=2;b.frame=0x7c9294;
    const radius=(angle,dist,y)=>[sin(angle)*dist,y,cos(angle)*dist];
    const highlight=0xe7c590,sky=0x8fa9ad,ink=0x263940;
    const foot=(x,y,z,w,h,d,c,kind='trim',s=0,f=0,texture=4)=>block(b,f,kind,x,y,z,w,h,d,c,texture,s);
    const beam=(o,p,q,w,c,id=4)=>longBeam(b,o,...p,...q,w,c,id);
    const shade=(o,X,Y,Z,w,h,d,c=opal,t=4,rot=0)=>panel(b,o,X,Y,Z,w,h,d,c,t,rot);
    for(let level=0;level<2;level++){
       const y=t*level,H=level?3.72:3.947;
       for(let i=0;i<N;i++){
          const a=i*da,c=cos(a),s=sin(a),X=r*s,Z=r*c,A=a-da*.5;
          const gate=level?i===12:!(i%6);
          const [U,K,V]=radius(A,r/Math.cos(da*.5),y+H*.5);
          const post=foot(U,K,V,.211,H,.245,ink,i%3===0?'core':'wall',A,level);
          const along=(o,u,z0,dz,w,h,d,color,tex=4)=>shade(o,X+c*u+s*dz,y+z0,Z-s*u+c*dz,w,h,d,color,tex,a);
          along(post,0,H-.042,.06,tile+.155,.338,.333,ink);
          along(post,0,H+.224,.195,tile+.204,.349,.445,sky);
          if(!level)along(post,0,4.167,.343,tile+.226,.369,.624,0x829492);
          along(post,0,H+.318,.469,tile+.173,.071,.119,level?0xd6fff2:0xffdb99,7);
          if(!gate){
             const glass=blockAt(b,level,'wall',X,y+H*.5,Z,tile-.22,H-.234,.067,0x78aec0,6,a,1,1,1,guixiGlass);
             along(glass,0,.13,.013,tile,.221,.161,ink);
             along(glass,0,H*.51,.014,.069,H-.176,.131,ink);
             along(glass,0,H-.767,.009,tile,.076,.158,ink);
             if(level){
                along(glass,0,.791,-.174,tile+.01,.076,.074,highlight);
                along(glass,0,.47,-.179,.063,.801,.069,ink)
             }
          }else{
             const gate=foot(X,y+H-.524,Z,tile,.838,.352,ink,'lintel',a,level);
             along(gate,0,H-.445,.186,tile-.16,.52,.064,level?0xc99a59:0x337063);
             for(let j of [-1,1]){
                const u=j*(tile*.5-.296);
                const jamb=foot(X+c*u,y+1.58,Z-s*u,.272,3.16,.389,ink,'core',a,level);
                along(jamb,u,1.52,.209,.144,3.01,.113,sky)
             }
             if(!level)boardAt(b,level,X+s*.337,y+H-.497,Z+c*.337,3.61,.719,i===0||i===6?443:111,a);
             else boardAt(b,level,X+s*.337,y+H-.497,Z+c*.337,3.27,.72,444,a)
          }
          if(i%3===1){
             const [xx,yy,zz]=radius(A,r-2,y+H*.5);
             const col=foot(xx,yy,zz,.303,H,.303,white,'core',a,level);
             shade(col,xx,y+.27,zz,.484,.533,.484,sky,4,a);
             if(!level)shade(col,xx,y+H-.312,zz,.611,.628,.607,white,4,a)
          }
          if(!level)continue;
          // Interlocking stepped facets, upper skylight, and a thin lit lip.
          const p=(d,h,a0)=>radius(a0,d,h);
          const aa=a-da*.5,ab=a+da*.5;
          const support=foot(16.78*s,8.101,16.78*c,tile+.377,.294,2.34,iron,'floor',a,1);
          for(let [d,h,D,H,col] of [[21.726,8.248,19.02,8.431,0x7f929c],[19.02,8.431,5.7,8.889,0x6d818b],[5.7,8.889,5.34,8.94,0x4d6871],[5.34,8.94,.348,9.02,0x8aa5ab]]){
             const A=p(d,h,aa),B=p(d,h,ab),C=p(D,H,ab),D0=p(D,H,aa);
             triPanel(b,support,A,B,C,col,4);triPanel(b,support,A,C,D0,col,4)
          }
          shade(support,21.516*s,8.11,21.516*c,5.699,.286,.181,0x708795,4,a);
          shade(support,21.525*s,8.237,21.525*c,5.729,.069,.211,white,4,a);
          shade(support,21.529*s,8.001,21.529*c,5.699,.068,.205,0xafd2df,7,a);
          shade(support,18.463*s,8.043,18.463*c,4.917,.152,4.68,coal,4,a);
          shade(support,19.858*s,7.96,19.858*c,5.279,.083,.14,0xffeac5,7,a);
          if(i%3===0)beam(support,p(5.36,8.954,aa),p(.177,9.037,aa),.08,iron)
       }
    }
    for(let k=0;k<2;k++){
       const top=k?8.033:t,material=k?0xd6cab5:0xba976c;
       // Short bands follow the circular footprint and leave a real stair void.
       const spans=k?[-16.52,-14.44,-10.36,-5.77,-1.2,2.993,7.464,11.87,14.74,16.52]:
          [-16.492,-15.98,-15.22,-14.21,-12.77,-11,-9,-6.6,zEnd,-.5,3.4,5.7,zBegin,9.1,11,12.77,14.21,15.22,15.98,16.492];
       for(let j=1;j<spans.length;j++){
          const a=spans[j-1],d=spans[j],m=(a+d)*.5;
          const w=sqrt(max(0,16.515**2-m*m)),s=a>=zEnd&&d<=zBegin&&!k?[[-w,xLeft],[xRight,w]]:[[-w,w]];
          for(let [start,end] of s){
             const count=ceil((end-start)/5);
             for(let i=0;i<count;i++){
                const L=(end-start)/count,X=start+(i+.5)*L;
                const o=foot(X,top-.174,m,L+.013,.348,d-a+.009,material,'floor',0,k,k?4:51);
                shade(o,X,top-.361,m,L+.012,.04,d-a+.012,0xe4dbc5);
                if(L>2&&d-a>2.01&&max(abs(a),abs(d))<14.99){
                   shade(o,X,top-.391,m,L*.57,.029,.142,0xffedbd,7);
                   if(!k&&d-a>8)for(let h of [-1,1])shade(o,X,top-.391,m+h*3.728,L*.57,.029,.145,0xffedbd,7)
                }
             }
          }
       }
    }
    for(let j=0;j<19;j++){
       const h=t*(j+1)/19,L=(zBegin-zEnd)/19,z=zBegin-(j+.5)*L;
       const o=foot(xMid,h-.12,z,xRight-xLeft,.24,L+.015,cedar,'floor',0,0,51);
       shade(o,xMid,h-.012,z+.5*L-.034,xRight-xLeft,.037,.074,highlight);
       for(let dx of [-1,1]){
          const x=xMid+(1.774*dx);
          if(!(j%2)){
             const p=foot(x,h+.477,z,.104,1.127,.123,coal,'trim');
             shade(p,x,h+1.01,z,.122,.083,.121,opal,7)
          }
          panel(b,o,x,h+1.03,z,.111,.101,L*1.14,bronze,4,0,.375)
       }
    }
    for(let x of [xLeft,xRight]){
       const z=(zBegin+zEnd)*.5,d=zBegin-zEnd;
       const rail=foot(x,t+.529,z,.114,1.063,d,bronze,'trim',0,1);
       rail.color=0x7c614b;
       shade(rail,x,t+1.044,z,.171,.084,d,bronze);
       for(let k=0;k<=13;k++)shade(rail,x,t+.51,zEnd+k*d/13,.163,1.069,.117,iron)
    }
    const safety=foot(xMid,t+.497,zBegin,xRight-xLeft,.997,.116,bronze,'trim',0,1);
    shade(safety,xMid,t+1.038,zBegin,xRight-xLeft+.114,.132,.169,highlight);
    const guide=foot(xRight+.425,.897,zBegin+.47,.527,1.794,.253,iron);
    shade(guide,xRight+.425,1.287,zBegin+.61,.417,.773,.051,0xffffff,444);
    for(let i=0;i<12;i++){
       const a=TAU*i/12,s=sin(a),c=cos(a),r=2.319;
       const q=foot(r*s,1.844,r*c,1.28,3.687,.317,0x795237,'wall',a);
       shade(q,(r+.117)*s,1.847,(r+.117)*c,1.23,1.83,.143,0x315469,4,a);
       shade(q,(r+.224)*s,1.857,(r+.224)*c,1.21,1.677,.083,0xffffff,[111,441,443,111][i%4],a);
       for(let h of [.734,2.876])shade(q,(r+.237)*s,h,(r+.237)*c,1.374,.063,.089,0x8be5d4,7,a);
       shade(q,(r+.184)*s,3.577,(r+.184)*c,1.379,.245,.301,highlight,4,a)
    }
    // Bar service and the two lake-facing seats attach to their own breakable
    // supports and use vertical as well as horizontal proximity.
    const bar=foot(-1.9,t+.541,-1.29,6.88,1.077,1.159,bronze,'bench',0,1,51);
    shade(bar,-1.9,t+1.089,-1.292,7.04,.142,1.271,0xf5e4c3);
    for(let j=0;j<18;j++)shade(bar,-5.15+j*.381,t+.496,-.688,.068,.952,.065,0xc29258);
    shade(bar,-1.91,t+.999,-.662,6.87,.052,.041,0xffc772,7);
    const stop=(kind,name,o,x,y,z,a,step=1.28,reach=2.38)=>{
       const [u,v]=local(b,x,z),[px,pz]=local(b,x+sin(a)*step,z+cos(a)*step);
       return outdoorStop(name,kind,o,u,y,v,a,reach,{b,px,pz,seatY:t+.025})
    };
    stop('coffee','锦江咖啡 · 绿道二楼',bar,-1.84,t+1.193,-.66,0,1.52,2.703);
    const back=foot(-1.9,t+1.48,-4.219,7.36,2.963,.344,iron,'wallInner',0,1);
    for(let j=0;j<4;j++)shade(back,-1.9,t+.372+.534*j,-3.994,7.47,.124,.394,cedar,51);
    for(let j=0;j<22;j++){
       const X=-5.237+(j%11)*.431,Y=t+.653+floor(j/11)*.537;
       shade(back,X,Y,-3.907,.283,.363,.207,[0xc67b39,0x8f543b,0xb99c6d,0x32644e][j%4]);
       shade(back,X,Y,-3.797,.179,.073,.026,opal)
    }
    boardAt(b,1,-1.88,t+2.504,-3.997,3.591,.847,444);
    for(let s of [-1,1]){
       const X=-1.9+2.379*s;
       shade(bar,X,t+1.413,-1.236,.886,.537,.669,coal);
       shade(bar,X,t+1.679,-1.199,.933,.118,.683,sky);
       shade(bar,X,t+1.788,-1.291,.519,.131,.35,bronze);
       shade(bar,X,t+1.546,-.868,.416,.168,.078,0xffc085,7);
       for(let i=0;i<3;i++){
          const x=-1.91+s*(.322+i*.337);
          shade(bar,x,t+1.283,-1.01,.157,.23,.159,white);
          shade(bar,x,t+1.412,-1.01,.188,.032,.179,bronze)
       }
    }
    for(let j=-2;j<=2;j++){
       const X=-1.89+j*1.332;
       shade(back,X,t+3.063,-1.248,.028,.667,.029,coal);
       shade(back,X,t+2.761,-1.248,.361,.204,.361,bronze);
       shade(back,X,t+2.637,-1.248,.248,.061,.248,0xffd580,7)
    }
    for(let [X,Z,A,title] of [[-11.317,5.62,-1.08,'映湖长椅 · 阳光草坪'],[-8.375,-9.559,-2.397,'北窗 · 环球中心']]){
       const o=foot(X,t+.242,Z,2.217,.483,.585,0xad7044,'bench',A,1,51);
       shade(o,X-sin(A)*.268,t+.709,Z-cos(A)*.268,2.229,.531,.096,bronze,51,A);
       shade(o,X,t+.487,Z,2.272,.088,.592,0x375b4f,4,A);
       stop('bench',title,o,X,t+.641,Z,A,-1.939,2.48)
    }
    for(let f of [0,1])for(let [X,Z,A] of [[-9,.623,0],[-5.476,9.182,.328],[1.962,-10.738,-.29],[10.263,-6.43,.5]]){
       const y=t*f,table=foot(X,y+.376,Z,1.718,.752,.844,cedar,'bench',A,f,51);
       shade(table,X,y+.772,Z,1.876,.089,.946,0xddb78a,51,A);
       shade(table,X,y+.928,Z,.085,.254,.086,0xdec9a7);
       shade(table,X,y+1.123,Z,.242,.261,.214,0x4d7f53);
       for(let side of [-1,1]){
          const x=X+1.032*side*sin(A),z=Z+1.032*side*cos(A);
          const chair=foot(x,y+.233,z,.562,.466,.557,coal,'bench',A,f);
          shade(chair,x,y+.48,z,.62,.095,.576,0x95623e,51,A);
          shade(chair,x+side*sin(A)*.241,y+.713,z+side*cos(A)*.241,.602,.509,.114,0x4f745a,4,A)
       }
    }
    bridgeRun('terrace',terrace,3.11,3,t,8,true,b);
 };
 rotunda();
 // Two different public pavilions use the same 3 m structural grid. The
 // visitor stop has a sheltered, open-front room rather than a sealed shell.
 const restHouse=(eastEnd)=>{
    const b=eastEnd?newHouse('桂溪绿道驿站',1431,682,20,39,8.69,2,.53):
        newHouse('赛事名城展示中心',209,676,39.6,18.5,9.2,2,-.563);
    const w=b.w*.5,D=b.d*.5,t=4.15,cream=0xeae3d4,ink=0x2c4047,brick=0xab503d;
    b.tex=eastEnd?6:66;b.frame=cream;
    for(let j=0;j<2;j++){
       const y=j*t,X=w-(j||eastEnd?0:1.16),Z=D-(j?1.164:0),L=j?4.04:t;
       for(let side of [-1,1]){
          const Z0=side*(Z-(eastEnd&&side>0?(j?3.25:8.764):0)),n=ceil(X/1.746),W=2*X/n;
          for(let i=0;i<n;i++){
             const x=W*(i+.5)-X,bay=eastEnd&&j===0&&side>0;
             const f=block(b,j,'wall',x,y+L*.5,Z0,W-.069,L-.084,.303,bay?cream:0xffffff,bay?4:b.tex);
             panel(b,f,x-W*.5,y+L*.5,Z0,.132,L,.48,ink);
             panel(b,f,x,y+(j?.289:2.77),Z0,W,.116,.38,ink);
             if(j&&!eastEnd&&i>5&&i<10){
                panel(b,f,x,y+L*.5,Z0+.24*side,1.07,L+.279,.28,0xe78434,4,0,0,-.31);
                panel(b,f,x+.42,y+L*.5,Z0+.426*side,.069,L+.174,.038,0xffca68,7,0,0,-.31)
             }
          }
          const n2=ceil(2*Z/3.1),d=2*Z/n2;
          for(let i=0;i<n2;i++){
             const z=d*(i+.5)-Z,c=eastEnd&&i%4===0;
             const q=block(b,j,i%3?'wall':'core',X*side,y+L*.5,z,.419,L+.061,d+.046,c?cream:0xffffff,c?4:b.tex);
             panel(b,q,(X+.238)*side,y+L*.5,z+d*.5,.157,L,.124,ink);
             if(i%2===0||!eastEnd)panel(b,q,(X+.219)*side,y+L*.5,z,.516,L+.018,.375,white)
          }
          for(let k of [-1,1]){
             const p=block(b,j,'core',X*side,y+L*.5,k*Z,.543,L,.565,cream);
             panel(b,p,(X+.371)*side,y+L*.5,k*Z,.072,L-.099,.164,0xffda94,7)
          }
       }
       // Several short slabs per floor keep the diagonal collision bounds tight.
       const nx=ceil(2*w/5),nz=ceil(2*D/5),dw=2*w/nx,dd=2*D/nz;
       for(let i=0;i<nx;i++)for(let k=0;k<nz;k++){
          const x=dw*(i+.5)-w,z=dd*(k+.5)-D;
          const f=block(b,j,'floor',x,y+t-.071,z,dw+.045,.256,dd+.047,j?cream:0x9d9f98,48);
          if(k===0||k===nz-1){
             const sign=k?1:-1;
             panel(b,f,x,y+t-.079,sign*(D+.372),dw+.05,.558,.979,cream);
             panel(b,f,x,y+t-.251,sign*(D+.87),dw+.035,.067,.044,0xffd99d,7)
          }
          if(i===0||i===nx-1)panel(b,f,(w+.271)*(i?1:-1),y+t-.067,z,.78,.547,dd+.021,cream)
       }
    }
    if(eastEnd){
       // Light stone fascia, a curved roof lip, glazed rail, an original
       // heart-shaped outdoor graphic and the public drinks/books nook.
       for(let i=0;i<15;i++){
          const x=(i-7)*1.423,y=8.872-.48*cos(.254*i),dy=.086*sin(.254*i);
          let o=block(b,1,'trim',x,y,D-3.18,1.488,.399,9.82,white);
          panel(b,o,x,y-.191,D+1.726,1.497,.087,.076,0xffdda3,7,0,0,dy);
          panel(b,o,x,t+.564,D-.124,1.392,.937,.086,0x63929f,6);
          panel(b,o,x,t+1.068,D-.118,1.452,.089,.117,white);
          panel(b,o,x+.697,t+.56,D-.114,.063,1.098,.079,iron)
       }
       for(let s of [-1,1]){
          const p=block(b,0,'core',s*6.95,2,D-.177,.412,4,.463,ink);
          panel(b,p,s*6.95,2,D+.074,.248,3.939,.071,cedar,51);
          for(let j=0;j<3;j++){
             let x=(7.683+j*.582)*s;
             panel(b,p,x,1.995,D-.156,.247,4.09,.353,0x674537,51)
          }
       }
       boardAt(b,0,0,4.223,D+1.124,6.23,1.275,111);
       const batten=block(b,0,'trim',0,3.825,D-4.167,19,.139,8.263,0x393434);
       for(let i=-17;i<=17;i++)panel(b,batten,.532*i,3.701,D-4.167,.112,.15,8.287,0x654435,51);
       for(let i=-2;i<=2;i++)panel(b,batten,i*3.192+.126,3.595,D-4.102,.077,.046,4.745,0xfff2ce,7);
       const floor=block(b,0,'floor',0,.012,D-3.858,17.87,.086,8.604,0x8b8b8a,48);
       for(let i=-4;i<=4;i++)panel(b,floor,i*1.906,.061,D-4,.021,.012,8.313,0xc6c4bb);
       for(let i=0;i<=4;i++)panel(b,floor,0,.061,D-i*2,17.462,.012,.025,0xc6c4bb);
       // Keep the central aisle and entry free; all drinks belong to the
       // destructible machine so losing it also removes its interaction.
       const x=-1.32,z=D-7.686;
       const o=block(b,0,'bench',x,1.169,z,1.723,2.197,1.097,cream),[a,bz]=local(b,x,z+.579),[px,pz]=local(b,x,z+2.419);
       panel(b,o,x-.139,1.479,z+.55,1.237,1.229,.062,ink);
       panel(b,o,x-.139,2.125,z+.615,1.247,.062,.083,0xfff2cc,7);
       for(let i=0;i<7;i++)for(let j=0;j<4;j++){
          let xx=x-.655+.173*i,y=1.066+.279*j;
          panel(b,o,xx,y,z+.643,.135,.221,.127,[0x6ec0bf,0xdf9c42,0xb3473a,0x54815c][(i+j*3)%4]);
          panel(b,o,xx,y+.034,z+.717,.137,.043,.03,opal)
       }
       panel(b,o,x+.641,1.405,z+.566,.234,.406,.09,0x80d7d0,7);
       panel(b,o,x,.485,z+.571,.962,.248,.083,0x191d22);
       outdoorStop('桂溪驿站 · 自助饮料','vending',o,a,1.346,bz,b.rot,2.54,{b,px,pz});
       const shelf=block(b,0,'bench',3.434,1.261,D-7.82,3.945,2.48,.5,bronze,51);
       for(let i=0;i<4;i++){
          panel(b,shelf,3.434,.532+.458*i,D-7.428,3.922,.103,.407,cedar,51);
          for(let j=0;j<15;j++)panel(b,shelf,1.824+j*.223,.737+.458*i,D-7.409,.183,.25+.02*((i*j)%4),.245,[0xb44838,0x35767a,0xa28043,0x6a7d3d][(j+2*i)%4])
       }
       for(let X of [-4.097,3.25]){
          const q=block(b,0,'bench',X,.443,D-3.461,2.497,.785,1.143,0x53392f,51);
          panel(b,q,X,.846,D-3.461,2.71,.092,1.261,0x7a5940,51);
          panel(b,q,X,.968,D-3.461,.173,.204,.177,white);panel(b,q,X,1.167,D-3.461,.319,.261,.313,0x477348,52);
          for(let j of [-1,1]){
             const U=X+j*.726,V=D-2.161,o=block(b,0,'bench',U,.294,V,.627,.47,.631,0x8b6752,51);
             panel(b,o,U,.763,V+.271,.65,.595,.124,0x90573f,51);
             panel(b,o,U,.556,V,.671,.092,.655,opal)
          }
       }
       const heart=block(b,0,'trim',7.446,.372,D+2.011,4.824,.744,1.195,0x9d8673,48);
       const trace=[[0,.795],[1.402,2.228],[2.037,3.107],[2.082,3.889],[1.784,4.458],[1.257,4.706],[.568,4.582],[0,3.962]];
       for(let s of [-1,1])for(let i=1;i<trace.length;i++){
          const [x0,y0]=trace[i-1],[x1,y1]=trace[i];
          for(let [scale,hue,th] of [[1,0xc33230,.361],[.575,0xff6545,.163]]){
             const pt=(dx,y)=>[7.446+s*dx*scale,2.792+scale*(y-2.792),D+2.014];
             longBeam(b,heart,...pt(x0,y0),...pt(x1,y1),th,hue)
          }
       }
       longBeam(b,heart,7.446,.672,D+2.014,7.446,1.696,D+2.014,.166,brick)
    }else{
       for(let side of [-1,1]){
          for(let s of [-1,1]){
             const X=s*1.764,Y=1.794,Z=side*(D+.371);
             const door=block(b,0,'trim',X,Y,Z,3.39,3.584,.241,0x2d5c69,6);
             panel(b,door,X,Y,Z+side*.156,.115,3.602,.151,iron);
             panel(b,door,X,3.02,Z+side*.156,3.426,.116,.151,iron);
             panel(b,door,X+1.618*s,Y,Z+side*.156,.221,3.644,.19,white);
             for(let r of [-1,1])panel(b,door,X+.16*r,1.569,Z+side*.279,.069,1.039,.095,opal)
          }
          boardAt(b,1,0,6.382,side*(D+.586),9.998,2.103,442,side>0?0:PI);
          for(let j=-2;j<=2;j++){
             const X=j*8,gate=block(b,0,'core',X,2.057,side*(D+1.078),.535,4.114,.591,cream);
             longBeam(b,gate,X,1.95,side*(D+1.078),X+side*.889,4.33,side*(D+2.736),.269,cream);
             panel(b,gate,X,4.31,side*(D+1.163),8.216,.273,3.578,cream);
             panel(b,gate,X,4.137,side*(D+2.808),8.185,.083,.144,0xffebbd,7);
             panel(b,gate,X,8.581+cos(j)*.282,side*D*.67,8.239,.638,D+.476,white)
          }
       }
    }
 };
 restHouse(false);restHouse(true);
 // Low timber-clad concessions on the southern greenway. These intentionally
 // do not imply that any named shop is a real operator in this park.
 for(let [i,[u,v,W,D,a,id]] of stalls.entries()){
    const w=W*R*.47,d=D*R*.46,t=4.11,k=i%3;
    const col=[0x477661,0x853d36,0xa8753e][k],sgn=i===1||i===3?1:-1;
    const b=newHouse(['好耍茶铺','熊猫便利店','锦城小馆','锦江咖啡','锦江书店','好耍茶铺','锦城小馆','好耍茶铺'][i],u,v,w*2,d*2,t,1,a+(sgn>0?0:PI));
    const X=w*2/ceil(2*w/3.88),Z=d*2/3;
    b.frame=col;b.tex=6;
    for(let s of [-1,1]){
       for(let j=0;j<3;j++){
          const x=w*s,z=(j-1)*Z;
          const p=block(b,0,j===0?'core':'wall',x,t*.5,z,.297,t,Z,cedar,51);
          panel(b,p,x+s*.174,t*.5,z,.113,3.094,Z*.87,0x3c6871,6);
          panel(b,p,x+s*.189,t*.5,z,.13,3.207,.136,coal)
       }
    }
    for(let x=-w+X*.5;x<w;x+=X){
       for(let j=0;j<3;j++)block(b,0,'floor',x,t-.163,(j-1)*Z,X+.031,.329,Z+.06,k===0?iron:0x796057,48);
       for(let s of [-1,1]){
          const z=s<0?-d:d-2.16;
          const f=block(b,0,'wall',x,t*.5,z,X+.023,t-.056,.274,s<0?0xb07d52:0x346470,s<0?51:6);
          panel(b,f,x-X*.5,2,z+.166*s,.188,4,.22,coal);
          panel(b,f,x,.444,z+.168*s,X+.02,.893,.124,bronze,51);
          panel(b,f,x,3.058,z+.176*s,X+.031,.134,.142,iron);
          panel(b,f,x,4.096,d*s,X+.043,.437,.547,coal);
          if(s>0){
             panel(b,f,x,3.427,d-.35,X+.047,.154,3.482,col,4,0,.105);
             panel(b,f,x,3.142,d+1.33,X+.044,.34,.117,col);
             panel(b,f,x,3.098,d+1.403,X+.034,.043,.053,0xffd68a,7);
             for(let n of [-1,0,1])panel(b,f,x+n*X*.333,3.497,d-.35,X*.132,.066,3.487,0xffecc2,4,0,.105)
          }
       }
    }
    boardAt(b,0,0,4.305,d+.493,min(5.28,w*.732),1.327,id);
    for(let s of [-1,1]){
       const x=s*(w-.334);
       const o=block(b,0,'core',x,1.933,d,.334,3.86,.346,bronze,51);
       panel(b,o,x,2.612,d+.329,.34,.357,.337,0xffcc6c,7);
       panel(b,o,x,2.829,d+.318,.437,.072,.434,coal)
    }
    if(id===444||id===127){
       const p=block(b,0,'bench',0,.602,d-.448,5.445,1.205,1.048,bronze,51);
       panel(b,p,0,1.219,d-.448,5.686,.115,1.167,opal);
       for(let s of [-1,1]){
          panel(b,p,s*1.9,1.62,d-.549,.663,.683,.566,coal);
          panel(b,p,s*1.9,1.707,d-.237,.456,.196,.099,0xf6cb81,7)
       }
       for(let j=-2;j<=2;j++)panel(b,p,j*.39,1.39,d-.214,.187,.219,.168,i?white:opal);
       const [x,z]=local(b,0,d+.112),[px,pz]=local(b,0,d+1.842);
       outdoorStop(id===444?'锦江咖啡 · 西园外带':'熊猫便利店 · 取饮料',id===444?'coffee':'vending',p,x,1.25,z,b.rot,2.451,{b,px,pz})
    }
 }
 for(let [id,u,v,a] of marks)kioskSign(48,u,v,id===111?3.576:3.342,a,id);
 {
    const a=.248,[x,z]=P(349,1116);
    const o=piece(null,'trim',x,1.21,z,7.031,2.42,.677,0x30433d,4,0,a);
    const f=(u,y,d,w,h,t,c,tex=4)=>form(o,x+u*cos(a)+d*sin(a),y,z-u*sin(a)+d*cos(a),w,h,t,c,tex,a);
    f(0,.217,.027,8.235,.431,1.576,0xa89a80,48);
    f(0,1.431,.355,6.888,1.847,.099,0xffffff,111);
    f(0,2.493,0,7.37,.177,.938,iron);
    f(0,2.383,.463,7.24,.049,.093,0xffdb98,7);
    for(let s of [-1,1])for(let k=0;k<3;k++){
       const h=2.781-(k===1?-.251:k*.354);
       f(s*(3.605+.185*k),h*.5,-.027,.136,h,.308,cedar,51);
       f(s*(3.605+.185*k),h,-.027,.143,.082,.328,0xffc76a,7)
    }
 }
 // Small take-away bikes at both sides of the cross-avenue bridge.
 // The stock models face their take-off direction. They swap for a rideable bicycle on E.
 const bike=(u,v,a,yellow)=>{
    const [x,z]=P(u,v),tint=yellow?0xffb634:0x1aced3,frame=0x2c3840,heading=a+(yellow?PI:0);
    const o=anchor(null,'bench',x,.558,z,1.817*abs(cos(a))+.547*abs(sin(a)),1.117,1.817*abs(sin(a))+.547*abs(cos(a)),tint);
    const line=(u1,y1,u2,y2,sz,c,depth=sz,dz=0,tex=4)=>{
       const s=(u1+u2)*.5,d=dz,dx=u2-u1,dy=y2-y1;
       form(o,x+s*cos(heading)+d*sin(heading),(y1+y2)*.5,z-s*sin(heading)+d*cos(heading),hypot(dx,dy)+sz*.31,sz,depth,c,tex,heading,0,atan2(dy,dx))
    };
    for(let k of [-1,1]){
       const X=k*.533;
       for(let i=0;i<10;i++){
          const v0=i*TAU*.1,v1=v0+TAU*.1,U=X+.33*cos(v0),Y=.349+.329*sin(v0);
          line(U,Y,X+.33*cos(v1),.349+.329*sin(v1),.049,frame,.073);
          if(!(i%2))line(U,Y,X,.35,.016,tint,.037)
       }
    }
    line(-.533,.34,.116,.319,.046,tint);
    line(-.533,.34,-.245,.734,.04,tint);
    line(.045,.317,-.273,.819,.061,tint);
    line(-.386,.846,-.14,.846,.085,frame,.178);
    line(.533,.354,.368,1.091,.046,tint);
    line(-.012,.366,.396,.798,.096,tint);
    line(.357,1.073,.422,1.099,.046,frame,.55);
    line(.531,.792,.847,.792,.077,frame,.396);
    line(.526,.892,.85,.892,.103,tint,.368);
    line(.234,.496,.398,.696,.031,opal,.079);
    line(-.104,.319,.113,.319,.072,frame,.244);
    const px=x+sin(a)*1.563,pz=z+cos(a)*1.563;
    outdoorStop(yellow?'蜂蜜单车 · 天府绿道':'青柠单车 · 天府绿道','bike',o,x,.939,z,a,2.126,{px,pz})
 };
 for(let [u,v,a] of [[826,579,.339],[1262,593,PI+.169]]){
    for(let s of [-1,1])bike(u+s*3.18*cos(a),v-s*3.18*sin(a),a,s===-1)
 }
 const panda=()=>{
    const b=newHouse('竹林小憩',848,688,8.82,6.18,9.03,1,-2.798),snow=0xf2eee4,ink=0x24323d,rose=0xe78478;
    const plinth=block(b,0,'core',0,.218,0,8.288,.437,6.131,0xb3a38d,48);
    panel(b,plinth,0,.46,0,8.581,.173,6.314,0x748442,52);
    panel(b,plinth,0,.381,3.129,8.453,.043,.076,0xffd594,7);
    const body=block(b,0,'core',0,2.36,-.281,4.72,3.632,3.772,snow);
    panel(b,body,0,3.997,-.281,4.645,.941,3.832,ink);
    panel(b,body,0,2.144,1.463,3.254,2.459,.712,snow);
    panel(b,body,0,1.384,-2.221,1.104,1.018,1.264,snow);
    const head=block(b,0,'core',0,5.936,.101,5.331,2.958,3.942,snow);
    panel(b,head,0,7.486,.047,4.304,.673,3.248,snow);
    panel(b,head,0,4.454,.095,3.964,.608,3.011,snow);
    panel(b,head,0,5.469,2.099,2.413,1.413,.606,0xfff8ed);
    panel(b,head,0,5.736,2.467,.821,.426,.19,ink);
    panel(b,head,0,5.337,2.448,.103,.411,.168,ink);
    for(let s of [-1,1]){
       const ear=block(b,0,'wall',2.31*s,8.118,.758,1.573,1.476,1.367,ink);
       panel(b,ear,2.28*s,8.264,1.468,.931,.811,.172,0x434451);
       panel(b,ear,2.31*s,8.817,.758,.93,.405,1.054,ink);
       panel(b,head,s*1.497,6.186,2.067,1.322,1.468,.409,ink,4,0,0,-s*.345);
       panel(b,head,s*1.251,6.253,2.292,.428,.516,.105,0x121f23);
       panel(b,head,s*1.174,6.378,2.359,.258,.287,.052,white);
       panel(b,head,s*2.067,5.341,2.098,.659,.258,.108,rose);
       panel(b,head,s*.241,5.169,2.432,.501,.081,.153,ink,4,0,0,s*.251);
       const foot=block(b,0,'wall',s*1.961,1.337,1.483,2.078,1.646,2.226,ink);
       panel(b,foot,s*1.908,1.207,2.623,.911,.618,.143,0x66616a);
       for(let m=-1;m<=1;m++)panel(b,foot,s*1.916+m*.406,1.775,2.621,.264,.266,.114,0x928384)
    }
    const paw=block(b,0,'wall',-2.269,3.194,1.07,1.647,1.508,1.658,ink);
    longBeam(b,paw,-2.426,3.551,.491,-.722,3.189,2.333,1.056,ink);
    longBeam(b,paw,-.243,2.407,2.563,-2.417,4.037,2.912,.157,0x89bc42);
    for(let n=0;n<3;n++)panel(b,paw,-2.217+.83*n,3.927-.601*n,2.958-.132*n,.739,.135,.386,0x709a36,52,-.353,0,n%2?1.376:.273);
    const wave=block(b,0,'wall',3.159,4.397,.841,1.309,1.712,1.423,ink);
    longBeam(b,wave,2.112,3.378,.017,3.251,4.294,.863,1.105,ink);
    panel(b,wave,3.202,4.667,1.54,.811,.757,.239,0x80696c);
    for(let m=-1;m<=1;m++)panel(b,wave,3.173+m*.397,5.171,1.551,.24,.259,.113,rose);
    for(let [s,H,a,z] of [[-3.62,7.71,-.117,-1.627],[-3.866,6.21,.19,-.697],[3.718,6.13,.096,-1.531]]){
       const o=block(b,0,'wall',s,H*.5,z,.226,H,.217,0x558235);
       for(let j=1;j<H;j++){
          const x=s+j*a;
          panel(b,o,x,j,z,.346,1.17,.352,0x77a74b,51,0,0,-a);
          panel(b,o,x+a*.47,j+.479,z,.392,.127,.374,0xb0c766);
          if(j>H-3)for(let k of [-1,1]){
             panel(b,o,x+k*.514,j+.329,z,1.391,.251,.734,0x43744c,52,.247,0,k*.619)
          }
       }
    }
    boardAt(b,0,0,.47,3.167,3.24,.798,111)
 };
 panda();
 const sculpture=(u,v,a,id)=>{
    const [x,z]=P(u,v),colors=[0xa55c30,0xb3b7ad,0xd84832,0xd79631,0x13857a],w=[6.8,5.8,5.5,3.55][id];
    const b=newHouse(['双弧 · 阳光草坪','跳跃','携手','绿道里程环'][id],u,v,id===0?10.49:w,2.27,[10.66,7.06,7.06,3.927][id],1,a);
    b.kind='landmark';
    const base=block(b,0,'core',0,.291,0,w,.582,2.062,0xb8ab90,48);
    let o=base;
    const f=(u,y,v,W,h,d,c,rz=0,t=4)=>{
       if(y>.758&&t!==7){
          const span=abs(W*cos(rz))+abs(h*sin(rz)),high=abs(h*cos(rz))+abs(W*sin(rz));
          o=anchor(b,'trim',x+u*cos(a)+v*sin(a),y,z-u*sin(a)+v*cos(a),span*abs(cos(a))+d*abs(sin(a)),high,d*abs(cos(a))+span*abs(sin(a)),c)
       }
       form(y>.758?o:base,x+u*cos(a)+v*sin(a),y,z-u*sin(a)+v*cos(a),W,h,d,c,t,a,0,rz)
    };
    f(0,.572,0,w+.217,.131,2.229,0xd7c9b2);
    f(0,.329,1.08,w-.224,.073,.143,0xffe39b,0,7);
    if(id===0){
       // Split, tapering metal ring over the east lawn. The negative space
       // remains open so the sky and pavilion can be seen through its centre.
       for(let s of [-1,1])for(let j=0;j<25;j++){
          let A=.047+(j+.5)*(PI-.094)/25,R=4.59,th=.487+.77*sin(A*.93),U=s*R*sin(A),Y=5.683-R*cos(A),turn=s*A;
          f(U,Y,0,.74,th,1.237,colors[s>0?1:0],turn);
          f(U,Y,.622,.722,th*.623,.069,s>0?0xd0cfc5:0xbb6935,turn);
          if(j%3)f(U,Y,.681,.748,.044,.047,s>0?0xd4e1d9:0xffbd65,turn,7)
       }
       for(let s of [-1,1])f(.56*s,.738,0,1.087,.361,.924,iron)
    }else if(id===3){
       for(let j=0;j<36;j++){
          const a=j*TAU/36,r=1.392;
          f(r*sin(a),2.324-r*cos(a),.116*sin(a*3),.375,.281,.377,j%4?0xebad44:0xffce6d,a);
          if(!(j%3))f(r*sin(a),2.324-r*cos(a),.223,.092,.149,.362,0xffdf88,a,7)
       }
       f(0,.752,0,.623,.297,.372,coal);
       for(let s of [-1,1])f(1.355*s,.927,0,.109,1.01,.163,bronze,s*1.051)
    }else{
       for(let s of [-1,1])for(let j=0;j<12;j++){
          let t=j/11,a=t*3.746,d=s===1?.39:-.392;
          f(s*(2.032-1.769*sin(a)),.799+t*5.555,d+.208*sin(a),1.178,.477,.553,colors[id===1?(s>0?3:2):(s>0?4:1)],-s*.937*cos(a));
          if(j===11)f(s*1.178,6.516,d-.067,1.078,1.078,1.071,id===1?0xc6492a:0xb9bca7,.454)
       }
    }
 };
 sculpture(1620,925,1.175,0);sculpture(573,937,-.789,1);
 sculpture(2074,581,-.21,2);sculpture(869,593,.41,3);
 // Timber play tower: a 3 m module, blue corner guards, slatted panels and
 // silver chutes. A separate playable switchback fits an adult view camera.
 const playTower=()=>{
    const b=newHouse('木立方',1411,923,3.07,6.05,9.17,3),cyan=0x2aa6c6,honey=0x925f3b,walnut=0x594637;
    b.tex=51;b.frame=honey;
    for(let i=0;i<3;i++){
       const y=i*3;
       for(let s of [-1,1]){
          for(let d of [-1,0,1]){
             const x=1.449*s,z=d*2.942,o=block(b,i,'core',x,y+1.535,z,.169,3.021,.159,walnut,51);
             for(let side of [-1,1]){
                const h=y+1.553+side*1.337;
                panel(b,o,x,h,z,.234,.354,.232,cyan);
                panel(b,o,x-s*.139,h+.132*side,z,.367,.123,.226,cyan)
             }
          }
          for(let j=0;j<2;j++){
             const x=1.449*s,z=1.5-j*3;
             const q=anchor(b,'trim',b.x+x,y+1.479,b.z+z,.098,2.879,2.84,honey,i);
             for(let k=-1;k<=1;k++){
                panel(b,q,x,y+1.559,z+k*.888,.069,2.864,.052,iron);
                panel(b,q,x,y+1.559+k*.869,z,.057,.072,2.887,walnut)
             }
             for(let k=-6;k<=6;k++){
                if((i+j)%2===0)panel(b,q,x+.079*s,y+1.554,z+k*.216,.094,2.846,.101,honey,51);
                else panel(b,q,x+.041*s,y+1.543,z+k*.212,.036,2.876,.022,0x849091)
             }
             for(let h of [.112,2.962])panel(b,q,x,y+h,z,.146,.135,3.085,walnut,51)
          }
          if(s>0&&i===0){
             const top=block(b,0,'wall',0,2.742,2.942,2.878,.595,.143,honey,51);
             panel(b,top,0,2.733,3.037,2.281,.109,.073,0xa8e4ee,7);
             for(let t of [-1,1])block(b,0,'wall',t*1.265,1.25,2.942,.387,2.466,.153,0x364a51);
             continue
          }
          const z=2.942*s;
          for(let k=-1;k<=1;k++){
             const x=.945*k,o=block(b,i,'wall',x,y+.552,z,.952,1.032,.097,walnut,51);
             panel(b,o,x,y+.557,z+.067*s,.881,.913,.079,i===1&&k===0?cyan:0x385354);
             for(let row of [1,2]){
                const h=y+.587+.961*row;
                if(i===1&&((k+row)&1)===0)block(b,i,'trim',x,h,z,.914,.922,.073,cyan);
                else{
                   for(let n=-1;n<=1;n++)panel(b,o,x+n*.252,h,z,.029,.935,.047,iron);
                   panel(b,o,x,h,z,.93,.03,.031,iron)
                }
                panel(b,o,x,h+.485,z,.952,.071,.09,walnut);
                panel(b,o,x-.483,h,z,.081,.982,.086,walnut)
             }
          }
       }
       if(i===0)block(b,i,'floor',0,.043,0,2.946,.086,5.783,0xbc935b,51);
       if(i===2){
          const roof=block(b,i,'floor',0,9.004,0,3.049,.156,6.024,honey,51);
          for(let j=-6;j<=6;j++)panel(b,roof,j*.222,9.084,0,.051,.021,5.97,walnut);
          continue
       }
       const side=i===0?-1:1,x=.666*side;
       for(let j=0;j<13;j++){
          let h=y+.086+(j+1)*3/13,z=side*((j+.5)*.24-1.56);
          const st=block(b,i,'floor',x,h-.118,z,1.26,.236,.241,honey,51);
          panel(b,st,x,h-.007,z-side*.117,1.26,.021,.032,opal);
          if(!(j%4))panel(b,st,x+side*.589,h+.187,z,.086,.168,.055,0xffd48e,7)
       }
       block(b,i,'floor',0,y+2.997,side*2.22,2.951,.179,1.331,0xb5844c,51);
       if(i===1){
          block(b,i,'floor',-.686,5.997,-.651,1.354,.179,4.338,honey,51);
          const rail=block(b,2,'trim',.019,6.649,-.587,.087,1.118,4.258,walnut,51);
          panel(b,rail,.026,7.211,-.587,.148,.119,4.326,cyan)
       }
    }
    for(let [s,p] of [
       [-1,[[-1.5,4.661,1.623],[-2.81,4.633,1.617],[-3.668,4.298,1.755],[-4.294,3.747,2.016],[-4.67,3.121,2.508],[-4.448,2.536,3.195],[-3.658,1.999,3.626],[-2.97,1.468,4.039],[-2.937,.959,4.692],[-3.679,.686,5.132],[-4.704,.679,5.147]]],
       [1,[[1.5,7.489,-1.682],[3.421,7.18,-1.672],[4.7,6.712,-1.152],[5.05,6.238,.134],[4.454,5.548,1.301],[3.57,4.815,1.4],[2.643,4.118,.864],[2.498,3.542,-.337],[3.248,2.811,-1.548],[4.289,2.141,-2.403],[4.996,1.33,-3.444],[4.852,.739,-4.309],[4.027,.606,-4.808],[2.826,.601,-4.854]]]
    ]){
       for(let j=1;j<p.length;j++){
          const a=p[j-1],q=p[j],x=(a[0]+q[0])*.5,y=(a[1]+q[1])*.5,z=(a[2]+q[2])*.5;
          const dx=q[0]-a[0],dy=q[1]-a[1],dz=q[2]-a[2],l=hypot(dx,dy,dz),A=atan2(dx,dz),B=-Math.asin(dy/l);
          const o=anchor(b,'trim',b.x+x,y,b.z+z,abs(dx)+.766,abs(dy)+.766,abs(dz)+.766,0xa8bdc4,min(2,floor(y/3)));
          for(let r of [0,.785]){
             panel(b,o,x,y,z,.873,.873,l+.326,0xb8c6c9,4,A,B,r);
             panel(b,o,q[0],q[1],q[2],.957,.957,.122,0x768589,4,A,B,r)
          }
       }
       const a=p[1];
       block(b,0,'core',a[0],(a[1]-.449)*.5,a[2],.162,a[1]-.449,.175,0x6a7f84);
       const out=p.at(-1);
       const lip=block(b,0,'trim',out[0]-s*.614,.235,out[2],1.335,.154,1.107,0x9fb4b9);
       for(let t of [-1,1])panel(b,lip,out[0]-s*.614,.386,out[2]+.47*t,1.26,.381,.111,0xb9ccd0)
    }
 };
 playTower();
 // Accessible small slides, a pair of play squares and wooden swing frames.
 for(let [u,v,scale,clr,wide] of [[535,729,1,0xca5c31,1],[1205,746,1,0x147d95,1],[1419,858,.775,0xe48934,0],[1949,739,.709,0x34775c,0]]){
    const b=newHouse('游乐坡',u,v,7.25*scale,3.9*scale,4.31*scale,1,0),k=scale;
    const p=(kind,x,y,z,w,h,d,col,tex=4)=>block(b,0,kind,x*k,y*k,z*k,w*k,h*k,d*k,col,tex);
    const tint=0xefaf41;
    for(let s of [-1,1]){
       for(let j of [-1,1])p('core',j*.97,1.977,s*.829,.158,3.954,.156,cedar,51);
       p('wall',0,2.292,s*.834,2.024,1.243,.119,clr);
       const edge=p('trim',0,3.776,s*.745,2.321,.19,.117,tint);
       panel(b,edge,0,3.989*k,s*.717*k,2.513*k,.167*k,1.593*k,clr,4,0,.268*s);
       for(let j=0;j<2;j++)longBeam(b,edge,(s>0?1:-1)*.132*k,1.914*k,.918*k*s,(s>0?1:-1)*.507*k,(2.323+j*.39)*k,.918*k*s,.127*k,opal)
    }
    p('floor',0,1.721,0,2.161,.19,1.554,0xe8ce8e);
    for(let j=0;j<9;j++){
       const h=1.821-j*.196,x=1.234+j*.34;
       p('floor',-x,h-.1,0,.344,.2,1.469,cedar,51);
       const o=p('floor',x,h-.117,0,.363,.218,1.377,tint);
       panel(b,o,x*k,(h-.013)*k,0,.451*k,.029*k,1.271*k,0xffcc54,4,0,0,-.524);
       for(let s of [-1,1])panel(b,o,x*k,(h+.171)*k,.637*k*s,.445*k,.358*k,.112*k,clr,4,0,0,-.524)
    }
    if(wide){
       const j=newHouse('木秋千',u,v+7.1,5.696,2.48,3.319,1,0);
       for(let s of [-1,1]){
          for(let d of [-1,1]){
             const base=block(j,0,'core',s*2.47,.526,d*.917,.151,1.052,.174,bronze,51);
             longBeam(j,base,s*2.47,.423,d*.917,s*2.47,3.15,0,.198,cedar,51)
          }
          const o=block(j,0,'bench',s*.917,.514,0,.719,.119,.371,clr);
          for(let k of [-1,1])longBeam(j,o,s*.917+.331*k,.547,0,s*.917+.329*k,3.163,0,.024,coal)
       }
       block(j,0,'trim',0,3.121,0,5.513,.214,.235,tint)
    }
 }
 // Human-scale edge furniture. Path normals face the lamps and seats back
 // toward the public way. The largest clearing is kept free for driving.
 const furniture=()=>{
    const slimLight=(x,z,a)=>{
       const o=piece(null,'pole',x,1.962,z,.183,3.924,.186,coal,4,0,a);
       const ux=sin(a),uz=cos(a);
       form(o,x,.331,z,.271,.662,.283,iron,4,a);
       form(o,x+.305*ux,3.893,z+.305*uz,.216,.167,.898,iron,4,a);
       form(o,x+.468*ux,3.772,z+.468*uz,.195,.081,.48,0xffd49c,7,a);
       lamps.push({o,x:x+.468*ux,y:3.731,z:z+.468*uz})
    };
    for(let j=0;j<12;j++){
       const q=paths[j],gap=j===0?27.43:j<=5?32.1:42.4;
       for(let n=0,d=8.94;d<q.len-5;d+=gap,n++){
          if(stat.mesh.count-s0>7092)break;
          for(let sign of n%2?[-1,1]:[1,-1]){
             const [x,z,c,s]=metrics(q,d,sign*(q.w*.5+1.639));
             if(!spaceAt(x,z,1.14)||obAt(x,.01,z,1.521,4,.015)||bridgeTop(x,z)>-.07)continue;
             slimLight(x,z,atan2(s*sign,-c*sign));break
          }
       }
    }
    const seat=(x,z,a,name)=>{
       if(stat.mesh.count-s0>7653||!spaceAt(x,z,1.361)||obAt(x,.11,z,2.59,3)||bridgeTop(x,z)>-.13)return;
       parkBench(x,z,a,name)
    };
    for(let line of ownBanks){
       for(let j=4;j<line.length-3;j+=5){
          const s=(j%2?1:-1),q=line[j],[x,z]=shoreCurve(line,j,s*(q[2]*.5+4.18));
          seat(x,z,atan2(q[0]-x,q[1]-z),line===ownBanks[0]?'银石滩 · 看水':'阳光草坪 · 望湖')
       }
    }
    for(let j=0;j<65;j++){
       const q=paths[j],side=(j%2)?1:-1,k=j<6?111:154;
       for(let d=25+unit()*46;d<q.len-17;d+=k+unit()*21){
          const [x,z,c,s]=metrics(q,d,side*(q.w*.5+2.827));
          seat(x,z,atan2(s*side,-c*side),j<6?'桂溪绿道 · 补给点':'桂溪公园 · 林下长椅')
       }
    }
 };
 furniture();
 // A deterministic mix of woods, lake edges and occasional ginkgo. Geometry
 // for distant crowns uses the normal tree pass, shared with the whole city.
 const woodland=()=>{
    const maxTree=18493;
    const enough=()=>street.mesh.count-q0>maxTree-4;
    const elm=(x,z,r,k,honey=false)=>{
       const pad=2.05+max(0,r-1);
       if(enough()||!spaceAt(x,z,pad)||obAt(x,.16,z,r*1.451+1.915,4.8,.015))return false;
       if(!honey)return Understory.oak(x,z,k,r);
       if(bridgeTop(x,z)>-.1||ranStep(x+1.647,z)||ranStep(x-1.647,z)||ranStep(x,z+1.647)||ranStep(x,z-1.647))return false;
       const a=k*.333,dx=sin(a),dz=cos(a),o=anchor(null,'tree',x,3.234*r,z,.417*r,6.47*r,.419*r,0x564232);
       o.groveShade=1;
       form(o,x,2.096*r,z,.347*r,4.192*r,.35*r,0x5c4630,51,a,0,.067,1,3,.966,street);
       const gold=[0xe4b545,0xd9a841,0xe2b854,0xb29c3a,0xb7a548,0xc8b452];
       form(o,x,4.119*r,z,3.45*r,2.65*r,3.274*r,gold[k%6],52,a,.06,.05,1,1,1,street);
       form(o,x-.163*dx*r,5.815*r,z+.418*dz*r,2.816*r,2.227*r,2.982*r,gold[(k+1)%6],52,a+.191,.088,.074,1,1,1,street);
       form(o,x+1.622*dz*r,4.559*r,z-1.662*dx*r,2.498*r,1.957*r,2.334*r,gold[(k+2)%6],52,a+.058,.05,.07,1,1,.981,street);
       greenings.push(o);return true
    };
    // Open waterfront, with intentional gaps for walking in and out of the
    // swimming water. Do not trim the shore by deleting its playable cells.
    for(let line of ownBanks)for(let s of [-1,1])for(let i=2;i<line.length-1;i++){
       if(i%11<4||i%7===1)continue;
       const [x,z]=shoreCurve(line,i,s*(line[i][2]*.5+5.183+unit()*9.5));
       elm(x,z,.941+unit()*.493,7*i+(s+1),i%13===2)
    }
    // Long lines of trees on the major paths, broken up by views and lawns.
    for(let j=0;j<12;j++){
       const q=paths[j];
       for(let r=0;r<2;r++)for(let k=0,d=4.5+r*3.56;d<q.len;d+=6.898+unit()*4.95,k++){
          if(k%17>12||k%7===3||j>=6&&unit()<.24)continue;
          const [x,z]=metrics(q,d,(r?1:-1)*(q.w*.5+4.66+unit()*2.98));
          const sc=.899+unit()*.566;
          elm(x,z,sc,136*j+k+r*13,(j===0&&k%37<6)||(j===4&&k%20<5)||(j>5&&unit()<.114))
       }
    }
    // Sample every stand on every pass so the budget cannot empty the east.
    const clumps=grove.map(([u,v,r,d,a])=>[u,v,r,d,cos(a),sin(a)]);
    for(let row=0;row<13&&!enough();row++){
       for(let i=0;i<clumps.length&&!enough();i++){
          const [u,v,w,d,c,s]=clumps[i],n=max(6,round(w*d*.0091));
          for(let j=0;j<n;j++){
             const f=TAU*unit(),q=Math.sqrt(unit()),X=w*q*cos(f),Z=d*q*sin(f),A=u+X*c+Z*s,B=v+Z*c-X*s;
             const h=.9+(i<6?.908:.796)*unit();
             elm(...P(A,B),h,31*i+92*row+j,(i%7===5&&unit()<.431)||(i%5===0&&unit()<.082))
          }
       }
    }
 };
 woodland();
 // Reeds, flowering beds and lily leaves are low, individually destructible
 // clusters. They do not displace a pedestrian or affect car suspension.
 const underplant=()=>{
    const ferns=[0x6c8639,0x8caa55,0x549046,0x537541,0x538054,0x6d9146];
    const blooms=[0xef9749,0xffd96a,0xe57649,0xe58076,0xf5c983,0xead5a2,0xe97644];
    const bloom=(o,x,y,z,w,h,d,c,a=0,rx=0,rz=0)=>form(o,x,y,z,w,h,d,c,52,a,rx,rz,1,1,1,greens);
    const cap=()=>greens.mesh.count-g0>5792;
    for(let line of ownBanks)for(let i=2;i<line.length-2;i++)for(let s of [1,-1]){
       const t=line[i],w=t[2]*.5;
       const wet=(h,k)=>{
          const [x,z]=shoreCurve(line,i,s*(w-h));
          return [x+unit()*k-k*.5,z+unit()*k-k*.5]
       };
       if((i+2*s)%13<6&&w>7){
          let [x,z]=wet(1.7+unit()*3.71,2.184);
          if(spaceAt(x,z,1.151,true)&&bridgeTop(x,z)<-.14&&!obAt(x,.014,z,1.56,1.31)){
             const o=anchor(null,'shrub',x,.174,z,1.63,.293,1.58,0x64934f,0,false);
             o.gxWet=true;
             for(let j=0;j<5;j++){
                let r=unit()*.421+.467,dx=x+.827*sin(2.37*j),dz=z+.794*cos(2.37*j);
                bloom(o,dx,.154+.016*unit(),dz,r,.084,r*1.149,ferns[(i+j)%6],j*1.73);
                if(j===0&&i%3)bloom(o,dx,.246,dz,.321,.189,.331,i%2?0xeba2a3:0xf0d8b6)
             }
          }
       }
       if((i+s)%8<5){
          let [x,z]=wet(.976,1.528);
          if(spaceAt(x,z,1.114,true)&&bridgeTop(x,z)<-.12&&!obAt(x,.013,z,1.351,1.816)){
             const c=ferns[i%6],o=anchor(null,'shrub',x,.412,z,1.576,1.151,1.424,c,0,false);
             o.gxWet=true;
             for(let j=0;j<4;j++){
                const r=unit()*.561+.653,dx=x+.488*sin(2.325*j),dz=z+.451*cos(2.325*j);
                bloom(o,dx,r*.44-.024,dz,.492,r*1.11,.368,ferns[(i+j+1)%6],j*1.497,.19,-.162)
             }
          }
       }
       if(i%6===0)continue;
       let [x,z]=wet(-1.889,1.108);
       if(!spaceAt(x,z,1.294)||bridgeTop(x,z)>-.19||obAt(x,.122,z,1.776,1.677,.023))continue;
       const waterStone=i%5<2,c=waterStone?0x87816e:ferns[i%6],o=anchor(null,'shrub',x,.273,z,1.767,.777,1.591,c,0,false);
       bloom(o,x,.274,z,2.415,.894,1.892,c,i*.749,.145,.166);
       bloom(o,x+.528,.238,z-.538,1.584,.874,1.388,waterStone?0xb6a27d:ferns[(i+1)%6],i*.678,.18)
    }
    const bed=(x,z,a,r,leaf,bud)=>{
       if(cap()||!spaceAt(x,z,r*.85)||obAt(x,.023,z,r+.326,1.34,.026)||bridgeTop(x,z)>-.3)return;
       const o=anchor(null,'shrub',x,.32*r,z,r*1.7,.72*r,r*1.52,leaf,0,false);
       bloom(o,x,.254*r,z,1.987*r,.827*r,1.738*r,leaf,a,.147,.155);
       for(let k of [-1,1]){
          const f=a+k*1.64;
          bloom(o,x+.413*r*cos(f),.62*r,z+.401*r*sin(f),.792*r,.373*r,.831*r,bud,f,.136,.166)
       }
    };
    for(let pass=0;pass<4&&!cap();pass++){
       for(let [i,[u,v,w,d,a]] of beds.entries()){
          const n=max(8,round(w*.651));
          for(let j=0;j<n&&!cap();j++){
             const q=2*((j+unit())/n-.5),h=d*Math.sqrt(max(0,1-q*q)),m=h*(pass%2?1:-1)*(.182+.385*floor(pass/2)+unit()*.193);
             const x=u+w*q*cos(a)+m*sin(a),z=v+m*cos(a)-w*q*sin(a);
             bed(...P(x,z),a,.746+unit()*.852,ferns[(j+pass+i)%6],blooms[(i+pass)%blooms.length])
          }
       }
    }
    for(let i=0;i<3&&!cap();i++)for(let [u,v,w,d,a] of grove){
       for(let n=0;n<7&&!cap();n++){
          const x=u+w*(2*unit()-1),z=v+d*(2*unit()-1);
          bed(...P(x,z),a,.572+unit()*.96,ferns[(n+i)%6],ferns[(n+i+2)%6])
       }
    }
 };
 underplant();
}
// GUIXI PARK END

