// Chengdu south axis. All distances, profile widths and elevations are in metres.
const RoadReal=(()=>{
 const roads=[],bridges=[],tunnels=[],nodes=[];
 const piR=Math.PI,halfPi=piR/2,near=(x,a,b)=>Math.max(a,Math.min(b,x));
 const P=(i,x,z)=>gp(i,x,z);
 const S=(i,...pairs)=>pairs.map(p=>P(i,p[0],p[1]));
 const R=(id,name,kind,width,drive,lanes,pts,aux=0)=>{
    const q={id,name,kind,width,drive,lanes,aux,pts};
    roads.push(q);return q
 };
 const major=(id,name,pts,width=34,drive=23,lanes=3)=>R(id,name,'major',width,drive,lanes,pts);
 const street=(id,name,pts,width=21,drive=14,lanes=2)=>R(id,name,'street',width,drive,lanes,pts);
 const local=(id,name,pts,width=13,drive=7.6)=>R(id,name,'local',width,drive,1,pts);
 const park=(id,name,w,pts)=>R(id,name,'park',w,w,1,pts);
 const B=(id,name,kind,width,lanes,pts,piers=true)=>{
    const o={id,name,kind,width,lanes,pts,piers};bridges.push(o);return o
 };
 const Bmap=(id,...pairs)=>pairs.map(([x,z,y])=>[...P(id,x,z),y]);
 const spine=[...S(54,[1155,6],[1167,500],[1177,1063]),...S(48,[1059,420],[1077,1141]),...S(42,[1011,633],[1025,1247]),...S(35,[937,15],[948,567]),...S(27,[881,107],[892,580],[901,1038]),...S(52,[937,537],[950,1036],[956,1265])];
 const avenueX=z=>{
   let j=1;while(j<spine.length-1&&spine[j][1]<z)j++;
   const [x0,z0]=spine[j-1],[x1,z1]=spine[j];return x0+(x1-x0)*((z-z0)/(z1-z0))
 };
 const A=z=>[avenueX(z),z],X=(id,z)=>A(gz(id,z));
 const groundSpan=(a,b,x=0)=>[A(a),A(b)].map(([m,n])=>[m+x,n]);
 const axisRoute=R('avenue','天府大道','avenue',80,61,4,
   [A(north),...spine.filter(p=>p[1]>north+1),A(1880)],2);
 const n=(id,z,road,span,angle=0,signal=true,extra={})=>{
   const q=Object.assign({id,x:avenueX(z),z,road,span,angle,signal},extra);
   nodes.push(q);return q
 };
 const t1=gz(48,1141),t2=gz(42,1247),t3=gz(35,567),t4=gz(27,107),t5=gz(27,1039);
 const hfx=gz(52,1036),farEast=gz(52,898),jinYue=gz(54,500);
 n('jinyue',jinYue,'锦悦西路',20,-.024,true,{service:true});
 n('plaza',gz(54,1063),'锦城广场',9,.003,true,{service:true,walk:true});
 n('t1',t1,'天府一街',23,-.009,true,{service:true});
 n('t2',t2,'天府二街',23,-.017,true,{right:true});
 n('t3',t3,'天府三街',22,-.012,true,{right:true});
 n('t4',t4,'天府四街',21.6,-.018,true,{right:true});
 n('t5',t5,'天府五街',22,-.007,true,{right:true,westOnly:true});
 n('yuanda',farEast,'老成仁路',15.2,-.021,true,{eastOnly:true});
 n('huafu',hfx,'华府大道',23,-.008,true,{westOnly:true});
 // Jincheng Avenue is an at-grade crossing, 136 m north of the portal.
 n('jincheng',gz(54,11),'锦城大道',30,-.021,true);
 n('jinshang',gz(92,185.35),'锦尚路',23,-.015,true);
 const tunnel=(id,name,from,to,cover)=>{
    const prof=[[from,0],[from+19,-.28],[cover[0]-25,-7.45],[cover[0],-8.2],[cover[1],-8.2],[cover[1]+25,-7.45],[to-19,-.28],[to,0]];
    tunnels.push({id,name,kind:'tunnel',width:34.3,lanes:8,cover,pts:prof.map(([z,y])=>[...A(z),y])})
 };
 const oceanEnd=gz(48,358);
 tunnel('ocean','海洋公园下穿隧道',oceanEnd-900,oceanEnd,[jinYue-48,gz(54,1085)]);
 tunnel('expo','新会展中心下穿隧道',t1-313,t1+306,[t1-112,t1+103]);
 function axis(z){
   const ocean=z>=oceanEnd-900&&z<=oceanEnd,expo=z>=t1-313&&z<=t1+306;
   const tunnel=ocean?tunnels[0]:expo?tunnels[1]:null;
   const widened=(z<t2-10&&z>t2-117)||(z<t3-10&&z>t3-127)||(z<t4-10&&z>t4-117)||(z<t5-10&&z>t5-113);
   return {x:avenueX(z),z,width:80,drive:61,lanes:4,aux:tunnel?3:2,extra:widened?1:0,tunnel,
     south:[-4.40,-7.95,-11.50,-15.05],north:[4.40,7.95,11.50,15.05],auxOffset:tunnel?[21.25,24.75,28.25]:[24.4,27.9]}
 }

 // Major streets use the photographed junctions. The short ends beyond the supplied views are extrapolated.
 major('jincheng','锦城大道',[[-2120,-3868],...S(54,[159,33],[686,22],[1063,14]),X(54,11),...S(54,[1620,2],[1910,-6]),...S(94,[556,180],[617,177],[647,169],[694,156],[762,136],[812,131],[920,130])],47,30,4);
 major('jinyue','锦悦西路 · 锦悦东路',[[-2120,-3475],...S(54,[86,530],[690,512]),A(jinYue),...S(54,[1470,493],[1642,486])],31,20,3);
 major('t1','天府一街 · 世纪城路',[[-2120,t1+18],...S(48,[0,1156],[364,1154],[910,1143]),A(t1),...S(48,[1400,1135],[1560,1135],[1640,1126],[1701,1107],[1778,1072],[1864,1024],[1963,960],[2059,892]),...S(88,[546,211],[561,206],[579,205],[604,204],[624,204],[641,205],[671,206],[694,207],[707,208])],36,23,3);
 major('t2','天府二街 · 世纪城南路',[[-2120,t2+24],...S(42,[38,1250],[286,1252],[810,1251]),A(t2),...S(42,[1355,1237],[1664,1237],[1777,1244],[1872,1227],[1986,1189],[2100,1124],[2182,1050],[2266,929]),...S(88,[590,335],[587,319],[578,300],[566,284],[557,268],[546,248],[529,229])],36,23,3);
 major('t3','天府三街 · 天华一路',[[-2120,t3+19],...S(35,[0,577],[379,570],[712,573]),A(t3),...S(35,[1144,562],[1275,561],[1440,558],[1522,523],[1636,479],[1713,451],[1788,436],[1876,431],[1932,431],[1978,438]),
   ...S(90,[558,273],[577,288],[594,303],[633,334],[686,376],[698,385])],34,22,3);
 major('t4','天府四街',[[-2120,t4+20],...S(27,[0,120],[170,112],[490,112]),A(t4)],32,21.6,3);
 street('t4e','天华二路',[A(t4),...S(27,[1205,102],[1368,99],[1511,104],[1567,109])],23,14.4,2);
 major('t5','天府五街',[[-2120,gz(52,128)],...S(52,[22,126],[279,125],[423,126],[463,130],[502,142],[556,178],[638,242],[691,281],[731,307],[774,322],[812,325]),A(t5)],34,22,3);
 major('huafu','华府大道',[[-2120,hfx+11],...S(52,[0,1046],[298,1042],[535,1037],[783,1037]),A(hfx)],36,23,3);
 street('yuanda','老成仁路',[A(farEast),...S(52,[979,897],[990,891],[1012,867],[1070,802],[1140,717],[1185,649],[1222,561],[1252,509],[1287,456],[1331,420],[1383,388],[1445,362],[1501,340],[1570,311],[1651,282],[1746,230],[1830,180],[1900,140]),...S(91,[642,201],[654,200],[662,200],[681,200.5],[698.71,201])],24,15.2);
 street('haiwan','远大海湾南街',S(52,[1501,340],[1561,381],[1659,438],[1719,468],[1791,490],[1850,501],[1935,503]),20,13.6);
 major('eastline','梓州大道',[...S(90,[694,382],[694.45,391],[694.45,409]),...S(91,[692.5,156.5],[685,164],[671,184],[662,200]),...S(52,[1965,191],[1887,324],[1820,471],[1783,581],[1772,716],[1771,925],[1768,1111],[1765,1369])],51,30,4);
 // The middle of Zizhou Avenue is beyond the eastern map edge. Only the
 // two ends enter the map, leaving the riverside neighbourhoods intact.
 major('zizhou-n','梓州大道北段',S(90,[693,164],[695.21,169],[696.04,175],[696.3,182.79]),39,23,3);
 street('eastlane','中和大道',S(90,[594,303],[626,286],[671,263],[698.72,248]),28,19,2);
 street('subwest','锦江南岸支路',S(52,[966,645],[1098,643],[1173,636],[1246,639],[1424,703],[1542,744]),15,8,1);
 street('citywest','南岸社区路',S(52,[567,878],[566,989],[570,1050],[582,1119],[614,1173],[684,1243],[758,1315],[877,1360]),15,8,1);
 local('westbank1','左岸花都北街',S(52,[531,876],[648,861],[765,858],[850,866],[865,903],[865,1037]));
 local('westbank2','蓝润南街',S(52,[574,1107],[677,1115],[777,1116],[859,1118],[930,1118]));
 local('southmall','远大街',S(52,[1067,814],[1142,839],[1265,898],[1330,931],[1392,968],[1496,994]));
 local('southhome','远大东巷',S(52,[1110,639],[1120,717],[1135,831],[1148,900],[1158,985],[1175,1086]));
 local('school','成外附小街',S(52,[34,423],[294,431],[532,435],[720,441],[817,455],[897,490]));
 local('daili','大源社区街',S(52,[40,584],[231,591],[344,595],[385,615],[386,689],[363,741]));

 // The campus block, arranged around the familiar C courtyard and D park entrances.
 street('tuoxin','拓新东街',[...S(35,[1440,558],[1450,825],[1457,1031]),...S(27,[1368,99],[1368,160],[1366,302],[1366,563],[1366,768])],18.2,9.2,1);
 local('d-east','D 区东路',S(27,[1567,109],[1590,151],[1604,185],[1632,243],[1642,302],[1642,502],[1642,739]),11.5,7.14);
 local('bank-d','软件园南路',S(27,[941,785],[1086,786],[1210,774],[1366,768],[1471,736],[1538,729],[1642,739]),11,6.8);
 local('east-school','学校北侧路',S(27,[1642,302],[1717,301],[1811,341],[1854,374],[1936,404],[2076,450],[2195,508],[2219,557],[2211,605],[2195,648],[2112,709],[2013,768],[1942,791],[1860,798],[1743,782],[1642,764],[1642,739]),10.3,6.55);
 local('bank-e','欧洲中心东侧路',S(27,[1044,784],[1048,854],[1045,945],[1036,1018],[1013,1038],[949,1044],[901,1039]),10,6.4);
 park('d-mid','D 区中路',9.6,S(27,[1525,302],[1525,476],[1525,613],[1525,732]));
 park('d-west','D 区西路',7.2,S(27,[1405,160],[1405,302],[1405,476],[1405,613],[1405,754]));
 park('d-north','D 区北路',6.4,S(27,[1366,302],[1405,302],[1525,302]));
 park('d-court','D 区庭院路',6.4,S(27,[1405,476],[1525,476]));
 park('d-south','D 区南路',6.4,S(27,[1405,613],[1525,613]));
 park('c-ring','C 区环路',6.4,S(27,[971,784],[967,461],[964,179],[977,169],[1320,157],[1332,171],[1336,458],[1338,765]));
 local('t4bend','软件园北区东路',[...S(35,[1254,-14],[1263,245],[1275,561],[1281,820]),P(27,1205,102)]);
 street('riverwest','滨河路',S(35,[1440,558],[1437,456],[1439,347],[1453,264],[1476,194],[1501,142],[1541,78],[1581,35],[1635,4],[1665,-8],[1678,-17],[1682,-26],[1682,-56]),20,13.8,2);
 local('aitop','天华一路北支巷',S(35,[996,11],[1093,8],[1248,7],[1313,4],[1444,5]));
 local('ha','希顿西路',S(35,[708,-7],[708,104],[706,183],[713,365],[712,573]));
 local('hb','希顿北街',S(35,[283,188],[541,185],[709,183],[869,182],[893,174]),11.6,7.6);
 local('hc','希顿南街',S(35,[344,379],[429,369],[588,367],[714,366],[837,365],[905,366]),12.8,7.5);
 local('hd','新希望国际西路',S(35,[541,0],[541,185],[544,365],[546,573],[541,776],[545,947],[550,1188]));
 local('he','香年广场北街',S(35,[375,776],[541,776],[709,775],[912,777]));
 local('hf','航兴国际北街',S(35,[344,950],[541,947],[710,948],[909,946]));
 local('hg','新希望广场南路',S(35,[710,571],[709,775],[711,946],[716,1186]));
 street('jitai','吉泰路',[...S(42,[282,1040],[286,1252]),...S(35,[193,0],[251,113],[287,199],[321,291],[344,379],[364,477],[379,570],[380,674],[375,776],[362,884],[337,973],[301,1074]),...S(27,[170,112],[88,241],[0,386]),...S(52,[330,13],[304,126],[287,261],[265,415],[217,638],[186,774])],29,18.5,2);
 street('westpark','益州大道',[...S(92,[220.8,26.1],[216.4,86.9],[215.6,158],[214.5,214]),...S(54,[164,4],[122,290],[89,529],[54,706],[19,866],[-11,965]),[-1680,-2980],[-1714,-2880],[-1741,-2785],[-1773,-2610],[-1774,-2480],[-1773,-2215],[-1771,-1650],[-1770,-1268],[-1773,-962],[-1776,-484],[-1771,-224],...S(52,[18,19],[22,126],[43,386],[31,607],[-5,839],[-25,1038],[-31,1361])],49,30,4);
 street('yizhou2','天府二街北支路',S(42,[0,1049],[281,1047],[568,1044],[793,1048]),18,13.6,2);
 street('business','商务街',S(42,[278,23],[279,271],[276,601],[281,854],[282,1040]),21,14,2);
 street('trade','世纪城西路',S(42,[0,641],[276,639],[510,633],[746,633],[978,630]),26,15.2,2);
 street('royal','皇庭国际西街',S(42,[733,15],[735,231],[743,488],[746,633],[753,815],[773,962],[796,1049],[797,1249]),17,10,1);
 local('metroc','汇尚公园北街',S(42,[0,231],[276,231],[505,231],[735,231],[859,139],[972,16]),16,9);
 local('metrod','环球时代南街',S(42,[0,862],[281,854],[518,854],[753,855]));
 local('metroe','汇尚西街',S(42,[509,226],[507,412],[511,632],[518,854],[542,971],[568,1044]));
 local('metrof','锦城公园东街',S(42,[0,415],[277,414],[511,412],[735,286]));
 local('metrog','天鹅湖西路',S(42,[1063,613],[1118,612],[1188,574],[1224,535],[1281,515],[1359,509]),12,8);
 local('metroj','天鹅湖南路',S(42,[1058,1108],[1171,1116],[1275,1113],[1451,1122],[1580,1120],[1692,1125]),11,7.2);
 street('expo','世纪城国际会展中心西路',S(42,[1671,-16],[1669,120],[1669,407],[1685,563],[1690,872],[1692,1125],[1654,1239]),20,14,2);
 local('szn','新会展内环',S(42,[1667,407],[1775,448],[1841,502],[1860,549],[1864,620],[1822,697],[1767,749],[1689,778]),13.2,8.4);
 local('szo','新会展外环',S(42,[1669,120],[1805,143],[1928,193],[2036,255],[2131,354],[2198,472],[2216,599],[2205,708],[2174,796],[2137,875],[2061,938],[1963,991],[1831,1039],[1690,1053]),14,8.4);
 street('southgate','锦悦南街',S(54,[59,527],[105,580],[127,635],[163,761],[174,912],[175,1107],[199,1231],[245,1281],[618,1316],[841,1310],[887,1246],[875,1022],[865,797],[848,628],[817,567],[781,537]),15.6,9.25,1);
 street('grandentry','环球中心东广场车道',S(54,[1138,758],[1100,803],[1078,851],[1071,914],[1084,978],[1105,1024],[1142,1063]),17,10.5,1);
 local('grandnorth','环球北广场',S(54,[129,635],[305,560],[490,551],[678,549],[772,548]));
 local('grandnorth2','锦城广场横廊',S(54,[865,797],[997,795],[1124,792]),11,6.2);
 local('grandwest','环球西广场',S(54,[-2,931],[83,929],[177,926]));
 street('skpe','锦悦东路南接线',S(54,[1600,485],[1598,601],[1601,880],[1605,1127],[1607,1261],[1586,1317]),21,14.5,2);
 local('skpw','锦城广场东入口',S(54,[1214,1063],[1276,1067],[1457,1060],[1507,1050],[1558,1022],[1601,993]));
 // The first 190 m in frames 54 and 48 are the same carriageway by
 // SKP West Gate 2. Start the south loop only at the real divergence.
 local('skps','SKP 南街',[P(54,1457,1060),...S(48,[1418,113],[1431,186],[1426,287],[1414,327],[1353,327],[1110,323],[1091,323])]);
 major('jinshang','锦尚路',S(92,[51,194],[123,192],[216,190],[266,188.4],[316.9,187],[412.9,185.35],[485,184.6],[565,182.7],[600,181.1],[644.3,180.3],[735,179.1],[869,178.8]),37.5,23,3);
 major('jiaozi','交子大道',S(92,[51,89],[153,88.3],[216.4,86.9],[269.6,85.1],[316.4,83.7]),34.5,22,3);
 street('jzmetro','交子大道东段',S(92,[313.5,27],[316.4,83.7],[317.1,188],[319.7,279.6]),26,15);
 street('yonghui','金融城中街',S(92,[269,26.5],[269.6,85.1],[270,151],[271,190],[272,279]),24,15);
 street('bxbl','锦云路',S(92,[483,26.5],[483,112],[485,184.6],[486.6,274]),25,15);
 street('jincdl','金融街',S(92,[495,116],[563,114.5],[618,114],[643,113]),19,12.45);
 local('qhwest','政务中心西街',S(54,[683,21],[690,186],[694,314],[705,468],[707,513]));
 local('techg','孵化园支路',S(54,[160,104],[367,99],[685,97],[869,87],[1062,81]));

 street('northshore','金融岛北街',S(88,[521,21],[539,21],[551,21],[566,21],[574,21],[596,22],[611,22],[635,20],[663,18],[707,14]),21,14,2);
 street('guiEast','桂溪东路',S(88,[641,205],[669,209],[682,210],[692,209],[705,209]),18,13.5,2);
 street('hebin','府河南路',[...S(88,[703,188],[691,193],[684,212],[680,236],[675,259],[665,274],[665,288],[676,302],[680,330],[679,364],[677,383],[680,393],[686,408])],21,14,2);
 street('huafupark','中和北路',S(88,[640,262],[647,251],[661,247],[680,246],[703,241]),17,11.4,1);
 local('eastwalk','河边步道',S(88,[606,313],[610,307],[615,297],[618,293]),6.6,4.2);

 // Contiguous grades. Ground bridge links are cut out by the city renderer.
 B('ring','成都绕城高速 · G4202 / G5','express',34.5,6,[
  [-2120,-3002,7.88],[-1952,-2948,7.92],[-1800,-2901,8.06],[-1634,-2861,8.1],
  ...Bmap(48,[0,402,8.1],[139,418,8.1],[301,432,8.12],[477,438,8.2],[661,434,8.29],[881,428,8.41],[1060,422,8.45],[1293,413,8.51],[1491,405,8.54],[1630,400,8.5],[1806,388,8.34],[1994,371,8.33],[2229,344,8.32]),
  [433,-2910,8.46],[684,-2941,8.6],[896,-2984,8.21],[1080,-3020,8.1]]);
 B('ringSE','濯锦立交 · 南环匝道','ramp',10.1,2,Bmap(48,
    [1480,47,.016],[1482,163,.132],[1486,281,.26],[1491,404,.29],[1499,461,1.24],
    [1509,495,2.21],[1526,525,3.47],[1548,549,4.78],[1575,566,5.89],[1605,576,6.65],
    [1632,576,7.02],[1656,566,7.34],[1676,551,7.64],[1699,525,7.74],[1724,491,7.86],
    [1751,461,8.04],[1789,432,8.24],[1830,411,8.32],[1896,391,8.35],[1994,380,8.33]));
 B('ringNE','濯锦立交 · 北匝道','ramp',8.7,1,Bmap(48,
    [1822,379,8.38],[1772,379,8.37],[1714,378,8.33],[1667,373,8.34],[1622,357,7.82],
    [1586,337,7.14],[1550,303,6.01],[1525,270,4.68],[1508,228,3.32],[1501,192,2.21],
    [1498,132,.26],[1495,94,.16],[1486,47,.016]));
 B('ringNW','濯锦立交 · 西匝道','ramp',8.6,1,Bmap(48,
    [1455,102,.018],[1453,207,1.07],[1451,275,2.73],[1446,318,4.28],[1437,344,5.57],
    [1421,363,6.64],[1398,379,7.79],[1362,389,8.45],[1326,395,8.51],[1243,404,8.47]));
 B('ringSW','濯锦立交 · 回环匝道','ramp',8.7,1,Bmap(48,
    [1284,425,8.46],[1422,431,8.53],[1505,433,8.54],[1580,434,8.43],[1626,443,8.26],
    [1656,456,8.11],[1680,477,7.96],[1694,499,7.84],[1696,520,7.74],[1686,544,7.68],
    [1665,563,7.46],[1643,574,7.18]));
 B('kehua','科华南路 · 蝴蝶桥','express',26.6,6,[
    ...Bmap(92,[633.6,26.2,8.25],[640,51,7.13],[646,83,8.09],[647,118,10.48],[643,151,13.15],[636.5,174,14.29],[626,195,13.54],[609,225,11.25],[589,256,7.79]),
    ...Bmap(54,[1921,-3,6.81],[1859,69,7.12],[1794,141,7.41],[1746,214,7.54],[1702,300,7.72],
      [1677,371,8.1],[1662,445,8.31],[1659,506,8.46],[1668,579,8.5],[1693,651,8.37],
      [1724,717,8.23],[1774,781,8.19],[1836,834,8.08],[1910,878,8.05],[1998,912,8],
      [2082,931,7.94],[2152,946,7.97],[2213,964,8.11],[2272,1006,8.21],[2317,1058,8.27]),
    ...Bmap(48,[2228,172,8.41],[2259,219,8.55],[2279,299,12.13],[2289,376,15.47],
      [2287,436,15.32],[2280,505,12.32],[2262,591,9.2],[2248,679,8.59],[2229,816,8.14]),
    ...Bmap(88,[558,224,7.82],[557,232,7.49],[560,244,7.31],[566,257,6.84],
        [576,270,6.12],[589,280,5.21],[602,289,4.73],[616,299,5.38],[623,309,6.05],
        [629,322,6.24],[633,348,6.85],[637,359,7.08],[643,370,7.33],[656,381,7.26],[669,388,6.42],[680,393,4.85],[694,400,2.14]),[...P(90,693,164),.025]]);
 const moonCenter=gz(48,550),moonX=avenueX(moonCenter);
 B('moon','桂溪生态公园 · 月牙桥','walk',8.6,0,[-142,-113,-80,-42,0,42,80,113,142].map((dx,i)=>[
     moonX+dx,moonCenter+dx*dx*.000722+dx*.029,[.024,.92,3.61,6.17,7.22,6.56,3.92,1.22,.024][i]
 ]));
 // Leave the west approach on the T3 road plane until all four lanes of
 // Binhe Road have cleared the 40 m deck's north-west corner.
 B('guilong','桂龙大桥','bridge',40,6,Bmap(35,
    [1461,549.61,.019],[1467,547,.204],[1519,524,2.93],[1600,491,5.77],[1651,472,6.42],[1716,450,6.3],[1788,436,5.1],[1876,431,2.47],[1932,431,.65],[1978,438,.023]));
 const fuBridge=B('tianfu','天府大桥 · 府河桥','bridge',80,12,[[440,.025],[455,1.07],[487,3.35],[517,5.01],[542,5.49],[595,5.42],[632,4.66],[670,2.34],[706,.51],[723,.025]].map(([v,y])=>[...X(52,v),y]));
 fuBridge.drive=61;fuBridge.aux=2;fuBridge.laneLines=[2.61,6.177,9.727,13.277,16.83,22.56,26.14,29.66];
 B('huafu','华府大道跨河桥','bridge',35.8,6,Bmap(52,[337,1041,.025],[379,1040,2.2],[421,1039,4.47],[461,1038,4.59],[503,1038,2.99],[523,1037,1.63],[548,1037,.025]));
 B('expo','世纪城东延线 · 高新红','bridge',31.4,6,Bmap(88,[561,206,.026],[579,205,5.14],[589,204.6,6.32],[604,204,6.59],[618,204,5.11],[630,204.6,2.76],[641,205,.026]));
 // The river starts 28 m from the western landing. Gain hull clearance on shore,
 // leaving a wider navigable span between pairs of piers and a level crest.
 Object.assign(B('butterfly','新会展东侧 · 锦江步桥','walk',5.8,0,Bmap(88,
    [615,297,.027],[617.7,292.68,2.84],[620,289,4.31],[624,282,5.46],[629,275,5.39],[635,268,3.41],[641,261,.025])),
    {firstPier:21,pierPitch:29});
 B('jincheng','锦城大道跨河桥','bridge',46.8,8,[[-327,-3905.8,.026],[-269,-3907.6,2.43],[-213,-3908.6,5.54],[-155,-3910.2,8.69],[-97,-3911.61,11.86],[-72,-3912,12.28],...Bmap(94,[512,181,11.63],[556,180,9.24],[617,177,8.93],[647,169,7.92],[694,156,6.84],[762,136,4.86],[812,131,1.27],[838,130.8,.026])]);
 B('jinshang','锦尚大桥','bridge',36.85,6,Bmap(92,[604,181,.02],[624,180.6,3.68],[647,180.2,6.87],[704,179.5,7.8],[734,179.1,6.45],[751,179.05,3.35],[769,179,.026]));
 B('fstar','金融岛 · 艺术廊桥','walk',5.3,2,Bmap(94,[376,511,.026],[395,492,2.56],[414,474,4.42],[434,452,4.47],[456,432,2.3],[471,418,.031]),false);


 B('island','金融岛 · 规划二桥','bridge',22,4,Bmap(88,[543,21,.025],[552,21,2.24],[564,21,4.89],[575,21,5.36],[588,21.7,5.1],[598,22,3.8],[607,22,1.54],[614,21.8,.025]));
 // Build short, indexed runs once. A tile never needs to redraw an entire city path.
 const meta=[],plain=[],pool=new Map(),overlays=[];
 const dot=(x,z)=>Math.floor(x/128)*2048+Math.floor(z/128);
 const mainGrey='#555e61',auxGrey='#61696a',light='#eff0df',gold='#eec14e',softGrey='#71797b',stone='#b5b9ad',chrome='#d4d9c8',grass='#638d49',lightGrass='#789f56',green='#477f42';
 function stroke(g,p,w,c,dash=[]){
   g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dash);g.beginPath();g.moveTo(p[0][0],p[0][1]);
   for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1]);
   g.stroke()
 }
 function mask(g){
   g.save();g.lineJoin='round';g.lineCap='butt';
   for(const q of roads)stroke(g,q.pts,q.drive,'#fff');
   stroke(g,westSlip,7.03,'#fff');
   g.restore()
 }
 function ink(p,w,c,dash=null,shade=null,off=0){
   if(p.length<2)return;
   const margin=w*.5+.76;
   let a=1e9,b=a,d=-a,e=d;
   for(let i=0;i<p.length;i++){
      const v=p[i];
      a=Math.min(a,v[0]);b=Math.min(b,v[1]);d=Math.max(d,v[0]);e=Math.max(e,v[1]);
   }
   a-=margin;b-=margin;d+=margin;e+=margin;
   const o={id:plain.length,p,w,c,dash,shade,off,a,b,d,e,t:0};
   plain.push(o);
   for(let ix=Math.floor(a/128);ix<=Math.floor(d/128);ix++)for(let iz=Math.floor(b/128);iz<=Math.floor(e/128);iz++){
      let key=ix*2048+iz,list=pool.get(key);
      if(!list)pool.set(key,list=[]);
      list.push(o)
   }
 }
 function straight(x,z,ex,ez,w,c,dash,shade){ink([[x,z],[ex,ez]],w,c,dash,shade)}
 function metric(q){
   const pts=q.pts,P=pts.map(([x,z])=>({x,z,s:0,dx:0,dz:0,ux:0,uz:0}));
   for(let j=0;j<P.length-1;j++){
      let a=P[j],b=P[j+1],len=Math.hypot(b.x-a.x,b.z-a.z)||.000001;
      a.dx=(b.x-a.x)/len;a.dz=(b.z-a.z)/len;a.d=len;b.s=a.s+len
   }
   for(let j=0;j<P.length;j++){
      const h=P[Math.max(0,j-1)],k=P[Math.min(j,P.length-2)],m=1/Math.max(.68,1+h.dx*k.dx+h.dz*k.dz);
      P[j].ux=-(h.dz+k.dz)*m;P[j].uz=(h.dx+k.dx)*m
   }
   const r={q,P,len:P[P.length-1].s,cuts:[],runs:[]};
   meta.push(r);return r
 }
 function at(m,s,ofs=0){
   const P=m.P;
   let i=0;while(i<P.length-2&&P[i+1].s<=s)i++;
   const h=P[i],j=P[i+1],r=near((s-h.s)/h.d,0,1);
   return [h.x+h.dx*h.d*r+ofs*(h.ux+(j.ux-h.ux)*r),
       h.z+h.dz*h.d*r+ofs*(h.uz+(j.uz-h.uz)*r)]
 }
 function strip(m,ofs,w,c,dash,shade,a=0,b=m.len){
   for(let u=a;u<b-.001;u+=164){
      const v=Math.min(u+164,b),p=[at(m,u,ofs)];
      for(const j of m.P)if(j.s>u+.01&&j.s<v-.01)p.push([j.x+ofs*j.ux,j.z+ofs*j.uz]);
      p.push(at(m,v,ofs));ink(p,w,c,dash,shade,-u)
   }
 }
 function crossings(){
   for(let i=0;i<meta.length;i++)for(let j=i+1;j<meta.length;j++){
      const a=meta[i],b=meta[j];
      for(let l=0;l<a.P.length-1;l++)for(let k=0;k<b.P.length-1;k++){
         const p=a.P[l],q=b.P[k],s=p.dx*q.dz-p.dz*q.dx;
         if(Math.abs(s)<.22)continue;
         const dx=q.x-p.x,dz=q.z-p.z;
         let u=(dx*q.dz-dz*q.dx)/s,v=(dx*p.dz-dz*p.dx)/s;
         if(u<-.45-b.q.drive*.5||u>p.d+.45+b.q.drive*.5||v<-.45-a.q.drive*.5||v>q.d+.45+a.q.drive*.5)continue;
         if((u<0&&l>0)||(u>p.d&&l<a.P.length-2)||(v<0&&k>0)||(v>q.d&&k<b.P.length-2))continue;
         if(a.q.drive<b.q.drive*2.42){const d=b.q.drive*.5/Math.abs(s)+.78;a.cuts.push([p.s+u-d,p.s+u+d])}
         if(b.q.drive<a.q.drive*2.42){const d=(a.q.kind==='avenue'?40.6:a.q.drive*.5)/Math.abs(s)+.78;b.cuts.push([q.s+v-d,q.s+v+d])}
      }
   }
   for(let m of meta){
      m.cuts.sort((a,b)=>a[0]-b[0]);
      let t=0;for(const [a,b] of m.cuts){
         if(a-t>2.1)m.runs.push([t,Math.min(a,m.len)]);
         t=Math.max(t,b)
      }
      if(m.len-t>1.45)m.runs.push([t,m.len])
   }
 }
 const axisLine=(z0,z1,dx,w,c,dash,shade)=>{
    if(z1<=z0+.011)return;
    const m=meta[0];
    for(let z=z0;z<z1-.001;z+=144){
       const end=Math.min(z1,z+144),p=[[avenueX(z)+dx,z]];
       for(let i=0;i<m.P.length;i++){let a=m.P[i];if(a.z>z+.001&&a.z<end-.001)p.push([a.x+dx,a.z])}
       p.push([avenueX(end)+dx,end]);ink(p,w,c,dash,shade,-z)
    }
 };
 function axisSlots(holes,paintRange){
    let cursor=north;
    for(let [a,b] of holes.sort((u,v)=>u[0]-v[0])){
       if(a>cursor+.025)paintRange(cursor,a);
       cursor=Math.max(b,cursor)
    }
    if(cursor<1880)paintRange(cursor,1880)
 }
 function routeSlots(m){
   const q=m.q,km=q.kind;
   if(km==='avenue')return;
   const d=q.drive*.5;
   for(let [a,b] of m.runs){
     if(b-a<2)continue;
     if(km==='major'||km==='street'){
        for(let sign of [-1,1]){
           strip(m,sign*(d-.17),.148,light,null,null,a,b);
           if(km==='major')strip(m,sign*.225,.154,gold,null,null,a,b);
           const lane=(d-.58)/q.lanes;
           for(let i=1;i<q.lanes;i++)strip(m,sign*(.32+lane*i),.158,'#e8e9da',[3.83,6.02],null,a,b);
           if(q.width>15&&q.width-q.drive>2.9){
              strip(m,sign*(d+.85),.385,'#b4a05a',null,null,a,b);
              strip(m,sign*(d+.85),.086,'#cfba7a',[.52,.22],null,a,b)
           }
        }
        if(km==='street')strip(m,0,.144,gold,null,null,a,b);
     }else if(km==='local'&&q.drive>7.3&&b-a>21){
        strip(m,0,.127,gold,[2.31,3.88],null,a,b)
     }else if(km==='park'){
        for(let sign of [-1,1]){
           strip(m,sign*(d-.21),.121,'#f5eed8',null,null,a,b)
        }
        if(q.width>8.3)strip(m,0,.13,'#f8d164',[2.46,3.6],null,a,b)
     }
   }
 }

 // Slanted connectors between surface and express carriageways. The playable
 // merge pockets follow the road width, with extra sight distance at portals.
 const links=[];
 for(const [z,eastOut] of [[-3840,-1],[-2804,1],[-2614,-1],[-1869,1],[-1447,-1],[-1087,1],[-944,-1],[-588,1],[-447,-1],[-47,1],[255,-1],[1090,1],[1604,-1],[1772,1]]){
    for(const s of [-1,1])links.push({s,z,out:eastOut===s})
 }
 const windows=s=>s?links.filter(q=>q.s===s).map(q=>[q.z-24.8,q.z+24.8]):[];
 const pocket=(z,s)=>links.some(g=>s===g.s&&Math.abs(z-g.z)<28.6);
 function paintLinks(){
   for(const {z,s,out} of links){
      const flip=out?1:-1;
      const line=(u,v)=>[avenueX(z-v*s)+(19.69+u*flip)*s,z-v*s];
      ink([line(-2.72,-24.85),line(2.73,-24.85),line(2.73,24.85),line(-2.72,24.85)],0,'#5d6567',null,'#f9e1a9');
      for(const sign of [-1,1]){
         const path=[line(sign*2.88,-24.84),line(sign*2.88,24.84)];
         ink(path,.154,light,[1.6,2.67]);
         const v=sign*24.72;
         ink([line(-2.57,v),line(2.61,v),line(2.14*sign,v-6.16*sign)],.17,light);
         for(let j=1;j<=4;j++){
            ink([line((-2.53+1.08*j)*sign,v-.12*sign),line((-.8+.704*j)*sign,v-(j*1.28+.52)*sign)],.179,light)
         }
      }
      const p=line(-2.01,-7.3),d=line(.12,0);
      arrow(p[0],p[1],Math.atan2(d[0]-p[0],p[1]-d[1]),0,.98);
      axisLine(z-24.85,z+24.85,s*26.14,.167,light,[3.86,5.11])
   }
 }
 // The west slip peels away on the ground before the first elevated panel.
 // This curve also drives the road mask and prevents a tree spawning in it.
 const westSlip=[[-329.07,-3098.2],[-329.5,-3090.68],[-330.07,-3082.33],[-331.37,-3077.43],[-333.31,-3072.8],[-335.38,-3068.4],[-337.53,-3063.9],[-339.4,-3059.3],[-340.62,-3054.3],[-341,-3050.3]];
 function paintSlip(){
    const edge=k=>westSlip.map(([x,z],i)=>{
       const p=westSlip[Math.max(0,i-1)],q=westSlip[Math.min(i+1,westSlip.length-1)],d=Math.hypot(q[0]-p[0],q[1]-p[1]);
       return [x-k*(q[1]-p[1])/d,z+k*(q[0]-p[0])/d]
    });
    ink(edge(.45),7.02,auxGrey,null,'#ebe1c9');
    ink(edge(3.79),.194,light,null);
    ink(edge(-2.79),.179,light,[2.41,3.54]);
    arrow(-332.15,-3075.13,-Math.PI+.382,0,.71);
    for(let i=0;i<3;i++){
       const z=-3067.2+4.63*i;
       straight(-332-.755*i,z,-331.29,z+1.963,.278,light)
    }
 }
 // Planting in the central ring is low, with an open apron under the stunt line.
 const ringLawns=[
   [[-300,-2784],[-275,-2786],[-243,-2785],[-212,-2782],[-190,-2770],[-173,-2755],[-167,-2737],[-176,-2717],[-195,-2706],[-216,-2704],[-239,-2713],[-262,-2721],[-283,-2743],[-294,-2763]],
   [[-293,-3008],[-267,-2982],[-235,-2954],[-199,-2924],[-138,-2893],[-70,-2866],[-127,-2862],[-176,-2871],[-220,-2891],[-261,-2925],[-280,-2959]],
   [[-364,-2916],[-380,-2894],[-420,-2862],[-457,-2851],[-374,-2852],[-354,-2870]],
   [[-578,-2857],[-526,-2856],[-463,-2865],[-437,-2878],[-568,-2879]]
 ];
 function plantBasins(){
    const p=ringLawns;
    for(const poly of p)ink(poly,0,'#668b46');
    for(const a of [1,.905,.707]){
       const r=p[0].map(([x,z])=>[-230+a*(x+230),-2749+a*(z+2749)]);
       ink(r,0,a===1?'#6b954e':a>.9?'#88a745':'#60913b');
       if(a>.85)ink([...r,r[0]],a===1?1.41:1.84,a===1?'#acc271':'#e1c89c')
    }
    const bend=[[-282,-2767],[-253,-2761],[-232,-2747],[-206,-2740],[-187,-2740],[-178,-2746]];
    ink(bend,5.73,'#a0af4a');
    ink(bend,1.629,'#df9a51');
    const lawn=[[-305,-2877],[-286,-2898],[-273,-2898],[-244,-2871],[-207,-2851],[-289,-2852]];
    ink(lawn,0,'#779d4f');
    // Short, ground-painted practice strip below the viaduct. Both the
    // painted apron and the colour edging disappear with a destroyed floor tile.
    const z0=-2806;
    straight(-269,z0,-68,z0,12.25,'#b5b8ad');
    straight(-269,z0,-68,z0,11.49,'#595f60');
    for(let j of [-1,1]){
       const z=z0+j*4.403;
       straight(-266,z,-72,z,.386,'#e7e7d5');
       straight(-266,z+j*.47,-72,z+j*.47,.517,'#9763d1',[3.11,2.026]);
       for(let i=0;i<6;i++){
          const x=-242+i*8.485;
          straight(x,z0+j*2.241,x+1.416,z0,.417,i%2?'#ddbcf2':'#f3efd9')
       }
    }
    for(let i=0;i<10;i++)for(let j=0;j<2;j++){
       const x=-81+j*1.018,z=z0+(i-4.5)*.797;
       straight(x,z,x+.991,z,.81,(i+j)%2?'#d5d9c2':'#2b353b')
    }

 }
 const deckRanges=()=>tunnels.map(t=>[t.pts[0][1],t.pts[t.pts.length-1][1]]);
 const deckCover=()=>tunnels.map(t=>t.cover.slice());
 const exclusion=(p,side=0)=>nodes.filter(n=>!side||!(side>0&&n.westOnly||side<0&&n.eastOnly)).map(n=>[n.z-n.span*.5-p,n.z+n.span*.5+p]);
 function insideDeck(z){return tunnels.some(q=>z>=q.pts[0][1]&&z<=q.pts[q.pts.length-1][1])}
 function occluded(z){return tunnels.some(q=>z>q.cover[0]&&z<q.cover[1])}
 const xw=(x,z,dx,dz,a)=>[x+dx*Math.cos(a)-dz*Math.sin(a),z+dz*Math.cos(a)+dx*Math.sin(a)];
 function flat(x,z,w,h,c,a=0,shade=null){
   const p=[xw(x,z,-w*.5,-h*.5,a),xw(x,z,w*.5,-h*.5,a),xw(x,z,w*.5,h*.5,a),xw(x,z,-w*.5,h*.5,a)];
   ink(p,0,c,null,shade)
 }
 function arrow(x,z,a,side=0,size=1){
   let t;
   if(!side)t=[[-.193,2.62],[.193,2.62],[.193,-.67],[.69,-.35],[0,-2.71],[-.69,-.35],[-.193,-.67]];
   else t=[[-.21,2.69],[.19,2.69],[.19,-.64],[.36,-.82],[.69,-.85],[.63,-.23],[1.68,-1.12],[.63,-2.08],[.69,-1.44],[.13,-1.41],[-.21,-1.14]];
   ink(t.map(([u,v])=>xw(x,z,u*(side||1)*size,v*size,a)),0,'#eef0e5')
 }
 function arcFlower(x,z,side,len,south){
   const base=south?1:-1;
   for(let i=0;i<4;i++){
      let r=.31+i*.55,dx=side*(len-.63-r*.52),scale=.76+i*.59;
      flat(x+dx,z+base*(1.1+i*.68),scale,.67,['#cf7d5a','#b9bd55','#699752','#5d8c46'][i])
   }
 }
 function avenuePaint(){
   axisSlots(exclusion(1.64).concat(deckRanges()),(a,b)=>{
      axisLine(a,b,0,4.83,chrome,null,'#829e6e');
      axisLine(a,b,0,4.34,grass);
      axisLine(a,b,0,2.69,'#507e40',[6.52,.41]);
      axisLine(a,b,0,.52,'#99b555',[1.92,.52]);
      for(let sign of [-1,1]){
         axisLine(a,b,sign*2.61,.174,gold);
         for(let i=0;i<3;i++)axisLine(a,b,sign*(6.177+i*3.55),.179,light,[4.8,6.58])
      }
   });
   for(let s of [-1,1]){
      const holes=exclusion(1.68,s);
      for(let [a,b] of deckRanges()){
         axisSlots(holes.map(k=>k.slice()).concat([[north,a],[b,1880]]),(u,v)=>{
            axisLine(u,v,s*18.02,1.75,chrome);
            axisLine(u,v,s*18.02,1.145,grass);
            for(let dx of [22.89,26.25])axisLine(u,v,s*dx,.166,light,[3.51,5.13])
         })
      }
      const gap=holes.map(h=>h.slice()).concat(deckRanges(),windows(s));
      axisSlots(gap,(a,b)=>{
         axisLine(a,b,s*19.69,5.33,chrome,null,'#83a36f');
         axisLine(a,b,s*19.69,4.91,grass);
         axisLine(a,b,s*19.62,3.04,green,[8.22,.41]);
         axisLine(a,b,s*18.13,.35,lightGrass);
         axisLine(a,b,s*16.72,.174,light);
         axisLine(a,b,s*22.66,.149,light);
         axisLine(a,b,s*26.14,.167,light,[3.86,5.11])
      });
      axisSlots(exclusion(2.35,s),(a,b)=>{
         axisLine(a,b,s*29.69,.142,light);
         axisLine(a,b,s*31.25,2.39,'#798582');
         axisLine(a,b,s*31.25,.109,'#f0ecca',[2.1,3.77]);
         axisLine(a,b,s*32.62,.374,chrome);
         axisLine(a,b,s*34.54,.412,'#b19e59');
         axisLine(a,b,s*34.53,.212,'#d4bd76',[1.54,.21]);
         axisLine(a,b,s*37.8,3.32,grass);
         axisLine(a,b,s*37.8,2.91,'#82a452',[6.79,2.8]);
      });
      for(let n of nodes){
         if(s===1&&n.westOnly||s===-1&&n.eastOnly)continue;
         const end=n.z+s*(n.span*.5+2.36),begin=end+s*98;
         if(n.right&&s<0){
            const z0=begin,z1=begin+33,z2=end+.75;
            ink([[avenueX(z0)-16.28,z0],[avenueX(z1)-20.42,z1],[avenueX(z2)-20.42,z2],[avenueX(z2)-15.91,z2],[avenueX(z0)-15.92,z0]],0,mainGrey,null,'#ebdfba');
            ink([[avenueX(z0)-16.84,z0],[avenueX(z1)-20.12,z1],[avenueX(z2)-20.12,z2]],.183,light);
            axisLine(z1,z2,-16.78,.161,light,[3.05,2.86]);
            for(let j=0;j<13;j++){
               let z=z2-1.85-j*2.4;
               for(let dx of [-19.832,-17.105])flat(avenueX(z)+dx,z,.619,.136,light,-.16)
            }
         }
      }
   }
   // The roof of each tunnel is a pedestrian landscape at street level.
   for(let q of tunnels){
      const [lo,hi]=q.cover;
      axisLine(lo,hi,0,34.48,'#acb49b',null,'#88a576');
      axisLine(lo,hi,0,32.97,'#82a55a');
      for(let s of [-1,1]){
         axisLine(lo,hi,s*13.89,2.82,'#d3c9a9');
         axisLine(lo,hi,s*10.93,1.92,'#588e45',[4.49,.37]);
         axisLine(lo,hi,s*7.67,2.36,'#739f4e',[6.38,1.72]);
      }
      axisLine(lo,hi,0,3.58,'#cabf9e');
      for(let a=lo+51;a<hi-11;a+=60.81){
         if(nodes.some(n=>Math.abs(n.z-a)<31))continue;
         const dx=avenueX(a);
         straight(dx-16.4,a-7.62,dx+16.4,a+7.62,2.23,'#d4c6a6')
      }
      for(let n of nodes)if(n.z>=lo&&n.z<=hi)flat(n.x,n.z,41.12,n.span,n.walk?'#d6cfb7':mainGrey,n.angle,n.walk?'#ddceab':'#ecdeb5')
   }
 }
 function stopGap(n){return n.span*.5+9.47}
 function markings(n){
    const {x,z,angle}=n,edge=n.span*.5,tunnel=!!n.service;
    const line=(u,v,r,w,d,c)=>{const p=xw(x,z,u,v,angle);flat(p[0],p[1],r,w,c||light,angle+d)};
    const setA=(u,v,a,side=0,k=1)=>{const p=xw(x,z,u,v,angle);arrow(p[0],p[1],a+angle,side,k)};
    for(let sign of [-1,1]){
       const uTurn=sign===-1&&n.right,left=sign<0,rev=left?piR:0;
       const end=stopGap(n)*sign,outer=uTurn?20.13:16.72;
       const from=tunnel?19.24:2.58,to=29.77;
       if(!tunnel){
          line(sign*(from+outer)*.5,end,outer-from,.43,0);
          const z0=z+end,z1=z0+sign*27.2;
          for(let i=0;i<3+(uTurn?1:0);i++){
            const dx=sign*(6.177+i*3.55);
            straight(avenueX(z0)+dx,z0,avenueX(z1)+dx,z1,.165,light)
          }
       }
       const low=tunnel?19.26:22.57;
       line(sign*(low+to)*.5,end,to-low,.41,0);
       // Preserve islands between the primary and service roads.
       for(let dx=-32;dx<=32;dx+=1.06){
          const a=Math.abs(dx);
          if(a<2.43&&!tunnel||tunnel&&a<18.7||a>(dx<0?outer:16.73)&&a<22.45&&!tunnel)continue;
          line(dx,(edge+5.17)*sign,.49,5.43,0,'#edeee0')
       }
       if(!n.walk){
          for(let d of [end+sign*10.2,end+sign*35.4]){
             if(!tunnel)for(let i=0;i<4+(uTurn?1:0);i++){
                const k=i===0&&!(left&&n.westOnly||!left&&n.eastOnly)?-1:i===4?1:0;
                setA(sign*(4.4+3.55*i),d,rev,k)
             }
             for(let i=0;i<(tunnel?3:2);i++)setA(sign*((tunnel?20.98:24.4)+3.46*i),d,rev,0,.84)
          }
       }
       // Cut flush, paved waiting areas all the way through each planted strip.
       // The islands are independent stages, including the extra turn pocket.
       const v=(edge+5.17)*sign;
       const refuge=(u,w)=>{
          line(u,v,w,5.73,0,'#bfc3bc');
          line(u,v,w-.18,5.29,0,'#a7acaa');
          for(const side of [-1,1])line(u+side*(w*.5-.32),v,.28,4.61,0,'#d8bb67');
          line(u,v,w-.38,.45,0,'#dfbe64')
       };
       if(tunnel)refuge(0,37.18);
       else{
          refuge(0,4.83);refuge(uTurn?-21.27:-19.69,uTurn?2.05:5.38);refuge(19.69,5.38)
       }
       for(const side of [-1,1]){
          line(side*35.96,v,6.71,5.55,0,'#bdbcb0');
          line(side*33.78,v,.42,5.04,0,'#dbbd6c');
          line(side*35.83,v,4.32,.397,0,'#e3c478')
       }
       // Crossing the side street on the near footway.
       if(sign<0&&n.eastOnly||sign>0&&n.westOnly||n.walk)continue;
       for(let v=-edge+.78;v<=edge-.5;v+=1.04)line(sign*36.45,v,4.17,.491,0);
       line(sign*40.24,-sign*edge*.49,.422,edge-.48,0);
       const count=Math.max(1,Math.floor(edge/3.38));
       for(let i=0;i<count;i++)setA(sign*50.22,-sign*(.45+(i+.5)*(edge-.71)/count),-sign*halfPi,i===0?-1:0,.86)
    }
 }

 function corners(n){
   const {x,z,angle}=n,edge=n.span*.5;
   if(n.walk)return;
   for(let side of [-1,1])for(let az of [-1,1]){
      if(side<0&&n.eastOnly||side>0&&n.westOnly)continue;
      const map=(u,v)=>xw(x,z,side*u,az*v,angle);
      const radius=n.id==='yuanda'?5.19:8.21,outer=32.26;
      const curve=[];
      for(let k=0;k<=12;k++){
         const a=halfPi*k/12;
         curve.push(map(outer+radius-radius*Math.cos(a),edge+radius-radius*Math.sin(a)))
      }
      ink([map(outer-.84,edge-.41),map(outer-.84,edge+radius),...curve,map(outer+radius,edge-.41)],0,mainGrey,null,'#f3e3bf');
      ink(curve,.36,chrome);
      ink(curve,.23,'#928d75',[.45,.41]);
      const g=side<0&&az<0&&n.right?21.48:n.service?17.99:19.72;
      const w=side<0&&az<0&&n.right?1.53:n.service?1.36:4.67;
      let p=map(g,edge+2.78);
      for(let k=0;k<4;k++){
         const u=.29+k*.45;
         flat(p[0]+u*Math.sin(-angle)*az,p[1]+u*Math.cos(angle)*az,w*(k===0?.59:k===1?.71:.79),.436,['#cdc33f','#d89657','#c37973','#8ca44d'][k],angle);
      }
   }
   if(!n.service){
      for(let s of [-1,1]){
        const a=s<0?piR:0;
        const start=xw(x,z,s*4.4,s*edge,angle),end=xw(x,z,3.66*s,s*(edge-5.86),angle);
        const path=[start,xw(x,z,4.35*s,s*(edge-2.35),angle),end];
        for(let k of [-1.46,1.46])ink(path.map(([v,w])=>[v+k,w]),.131,'#cbd1c8',[1.11,1.02]);
        straight(end[0]-1.45,end[1],end[0]+1.45,end[1],.176,'#cfd5cd',[.84,.3]);
        arrow((start[0]+end[0])*.5,(start[1]+end[1])*.5,a+angle,-1,.66)
      }
   }
 }

 const localNodes=[];
 for(const [map,u,v,label,span,wide,turn] of [
   [27,1368,99,'拓新东街',14.4,9.2,-.015],[27,1205,102,'天华二路',14.4,7.5,-.015],
   [27,468,112,'天府四街',21.6,7.6,0],[27,170,112,'吉泰路南口',21.6,18.5,-.01],
   [35,379,570,'腾讯大厦',22,18.5,.004],[35,1275,561,'天华一路',22,9.2,-.013],
   [35,1144,562,'天府软件园',22,7.6,-.013],[35,1440,558,'桂龙桥西',22,13.8,-.096],
   [42,286,1252,'吉泰路北口',23,18.5,0],[42,1355,1237,'世纪城南路',23,7.6,-.006],
   [42,1777,1244,'会展南门',23,14,-.052],[42,746,633,'皇庭国际',15.2,10,-.009],
   [42,735,231,'汇尚公园',9,10,.001],[48,364,1154,'桂溪西园',23,14,-.006],
   [54,89,530,'锦悦西路',20,30,-.021],[54,1600,487.7,'锦悦东路',20,14.5,-.04],
   [52,22,126,'益州大道',22,30,.014],[52,569.15,1037,'华府大道',23,8,0]
 ]){
    const [x,z]=P(map,u,v);localNodes.push({x,z,road:label,angle:turn,span,wide,signal:true,local:true,id:'street'+map+'_'+u})
 }
 // A tee has no crosswalk across the solid pavement on its closed side.
 // A straight pedestrian crossing has no north/south vehicle approaches.
 for(const q of localNodes){
    if(['street27_1205','street27_468'].includes(q.id))q.blank=1;
    if(['street42_1777','street48_364','street54_1600'].includes(q.id))q.blank=-1;
    if(['street35_1144','street42_1355'].includes(q.id))q.blank=2;
 }
 // At Zizhou Avenue the north and south approaches have different
 // bearings. Paint and traffic both use these same oblique coordinates.
 {
    const [x,z]=P(91,662,200),c=.817;
    const slope=v=>v<0?9/16:.886;
    localNodes.push({x,z,road:'梓州大道 · 老成仁路',angle:0,span:15.2/c,wide:30/c,
       signal:true,local:true,id:'street91_662',skew:c,slope,
       map:(u,v)=>[x+u-v*c*slope(v),z+v*c]})
 }
 // Yizhou Avenue. Preserve the surveyed junction IDs above when the
 // western streets are loaded. Hashes, turn controllers and paint all read
 // the same road geometry rather than the nominal east-west address.
 for(const [num,x,z,span,angle] of [
    [1,-1773.02,-2221.53,23,-.0104],[2,-1770.33,-1233.93,23,-.0173],
    [3,-1774.4,-738.81,22,-.0146],[4,-1771.37,-243.26,21.6,-.012]
 ]){
    localNodes.push({id:'yizhou'+num,x,z,road:'益州大道 · 天府'+'一二三四'[num-1]+'街',angle,span,wide:30,local:true,signal:true})
 }
 // Approach bearings in degrees (west, east, north, south), measured
 // from the road centre to its actual approach at about 21.5 m.
 // At a bend the two halves of a crossing do not share a single axis.
 for(const [id,...degrees] of [
    ['27_1368',-1.1,2,2.8,0],['27_170',-2.7,0,23.1,32.4],
    ['35_379',-1.1,.5,-9.2,-.6],['35_1440',-1,-22.1,-1.7,-2.1],
    ['42_286',.5,-.1,-1.1,-2.4],['42_1777',3.5,-10.1,0,1],
    ['42_735',0,-36.6,-.5,-1.8],['48_364',-.3,-1.2,0,1.9],
    ['54_89',-.7,-1.9,7.6,11.6],['54_1600',-2.4,-2.3,-2,1.1],
    ['52_22',-.4,-.2,-2.1,-4.6],['52_569.15',0,0,-3.8,-6.4]
 ]){
    const q=localNodes.find(k=>k.id==='street'+id);
    const legs=degrees.map((d,i)=>{
       const angle=d*Math.PI/180,co=Math.cos(angle),si=Math.sin(angle);
       const ns=i>=2,side=i%2?1:-1;
       const far=ns?q.span*.5:q.wide*.5,edge=ns?q.wide*.5:q.span*.5;
       let pad=0;
       for(let k=ns?0:2;k<(ns?2:4);k++){
          const delta=angle-degrees[k]*Math.PI/180;
          const turn=(k%2?1:-1)*side*(ns?-1:1)*Math.tan(delta);
          pad=Math.max(pad,far/Math.cos(delta)-far+edge*turn)
       }
       return {angle,si,co,ns,side,pad:Math.max(0,pad-.57)}
    });
    q.leg=(ns,s)=>legs[(ns?2:0)+(s>0?1:0)];
    q.align=(x,z,dx,dz)=>{
       const h=legs[x<0?0:1],v=legs[z<0?2:3];
       return Math.abs(dx*h.co+dz*h.si)>Math.abs(dz*v.co-dx*v.si)?h:v
    };
    // Intersect the two kerb offsets for a clear mast position.
    q.map=(u,v)=>{
       const h=legs[u<0?0:1],k=legs[v<0?2:3],d=h.co*k.co+h.si*k.si;
       return [q.x+(h.co*u-k.si*v)/d,q.z+(h.si*u+k.co*v)/d]
    }
 }
 function walkPaint(q){
    if(q.leg){
       for(let ns of [false,true])for(let s of [-1,1]){
          if(ns&&(q.blank===s||q.blank===2))continue;
          const leg=q.leg(ns,s),t=leg.angle,w=ns?q.wide:q.span;
          const d=(ns?q.span:q.wide)*.5+leg.pad;
          const place=(u,v,a,b,c)=>flat(...xw(q.x,q.z,ns?u:v,ns?v:u,t),ns?a:b,ns?b:a,c,t);
          for(let u=-w*.5+.55;u<w*.5-.2;u+=1.13)place(u,s*(d+3.7),.48,3.72,'#eaeadd');
          place((ns?1:-1)*s*w*.249,s*(d+6.31),w*.453,.374,light)
       }
       return
    }
    const map=q.map||((u,v)=>xw(q.x,q.z,u,v,q.angle));
    for(let s of [-1,1]){
       const driver=q.skew?Math.atan(q.slope(s)):q.angle;
       if(q.blank!==s&&q.blank!==2)for(let k=-q.wide*.5+.56;k<q.wide*.5-.2;k+=1.13){
          const p=map(k,s*(q.span*.5+3.7));flat(...p,.48,3.72,'#eaeadd',driver)
       }
       for(let k=-q.span*.5+.46;k<q.span*.5-.2;k+=1.13){
          const p=map(s*(q.wide*.5+3.7),k);flat(...p,3.72,.48,'#eaeadd',q.angle)
       }
       if(q.blank!==s&&q.blank!==2)flat(...map(-s*q.wide*.249,-s*(q.span*.5+6.31)),q.wide*.453,.374,light,q.angle);
       flat(...map(-s*(q.wide*.5+6.31),s*q.span*.249),.374,q.span*.453,light,driver)
    }
 }

 // Coordinates along the cross streets use the actual symbol positions. A
 // perpendicular setback keeps the shelter on the pavement of each road.
 const streetStops=[];
 function mapStops(){
    for(const [id,map,x,d,code] of [
       ['t1',42,644,-1,241],['t1',42,2043,1,241],
       ['t2',42,131,1,242],['t2',42,430,1,242],['t2',42,892,1,242],
       ['t2',42,1169,1,242],['t2',42,1633,1,242],['t2',42,1862,1,242],['t2',42,2219,1,242],
       ['trade',42,900,-1,249],
       ['t3',35,475,1,243],['t3',35,755,1,243],['t3',35,1054,1,250],['t3',35,1196,-1,250],
       ['t4',27,583,-1,244],['t4e',27,1006,1,244],['t4e',27,1268,1,244],
       ['t5',27,605,-1,245],['t5',27,677,1,251],['t5',27,760,1,251],
       ['grandentry',54,1080.25,1,248]
    ]){
       const m=meta.find(o=>o.q.id===id),X=gx(map,x),a=m.P.find(k=>k.d&&X>=k.x-.02&&X<=k.x+k.dx*k.d+.02);
       if(!a||a.dx<.13)continue;
       const s=a.s+(X-a.x)/a.dx,r=m.q.drive*.5;
       // At the diagonal exhibition-centre stop the shelter's projected
       // corners otherwise overhang the bus's swept front on approach.
       const offset=id==='t4e'?1.89:id==='t1'&&x===2043?3.38:2.45;
       const p=at(m,s,d*(r+offset)),q={id,dir:d,code,x:p[0],z:p[1],a:Math.atan2(a.dz*d,-a.dx*d),src:[map,x]};
       if(id==='grandentry')q.labelKey=1;
       streetStops.push(q);
       const mark=(w,z,k,c,dash)=>strip(m,w*d,z,c,dash,null,s-k,s+k);
       mark(r-1.94,3.25,12.93,'#727b76');
       mark(r-.48,.145,12.52,'#f3cb62',[2.27,.91]);
       mark(r-3.49,.186,12.85,'#f6d066',[1.27,1.01]);
       for(let k of [-1,1])ink([at(m,s+12.73*k,d*(r-.45)),at(m,s+12.73*k,d*(r-3.56))],.17,'#f5cf68');
       mark(r+offset,2.86,6.58,'#b9c4b8');
       mark(r+offset-1.24,.372,6.04,'#e9c461',[.29,.18])
    }
 }
 function crossCanopy(p){
    p.anchor=null;p.actual=null;
    for(const off of [0,-3.22,3.22,-6.41,6.41]){
       const x=p.x+off*Math.cos(p.a),z=p.z-off*Math.sin(p.a);
       if(sight(x,z,1.16))continue;
       const b=canopy(1,x,z,stationLabel(p,p.code),p.a);
       if(b){p.anchor=b;p.actual=[x,z];return}
    }
 }

 const stations=[];
 for(let [id,y,side,tag,labelKey] of [
   [54,360,-1,0],[54,380,1,0],[54,701,-1,0],[54,1196,-1,0],[48,249,-1,0],[48,525,-1,1],
   [48,889,-1,1],[48,969,1,1],[42,112,-1,1],[42,538,-1,1],[42,536,1,1],
   [42,729,1,1],[42,753,-1,1],[42,1126,1,2],[35,453,1,2],[35,1088,1,2],
   [27,207,1,3],[27,260,-1,3],[27,875,1,3],[27,1191,1,3],
   // These are separate stopping bays. Both symbols west of Shijicheng
   // are visible in the same frame, about 59 m apart.
   [54,855,1,0,0],[42,827,-1,1,6]]){
    const z=gz(id,y),x=avenueX(z)+side*34.254;
    if(stations.some(o=>o.side===side&&Math.abs(z-o.z)<38))continue;
    if(nodes.some(o=>Math.abs(z-o.z)<31.7))continue;
    stations.push({x,z,side,tag,labelKey,src:[id,y]})
 }
 // Open the arc through both rows of roadside planting. A bus and taxi
 // lane returns to the service road through the signal at Jincheng Square.
 const plazaStop=29.38;
 function plazaMouths(){
    const m=meta.find(k=>k.q.id==='grandentry'),d=m.len;
    const skp=meta.find(k=>k.q.id==='skps');
    const a=(s,v=0)=>at(m,s,v);
    for(const [u,w] of [[5.18,23],[d-23,d-2.21]]){
       strip(m,0,10.64,mainGrey,null,'#f8e5bd',u,w);
       strip(m,0,.159,gold,[1.74,1.49],null,u,w);
       for(let side of [-1,1])strip(m,side*5.06,.166,light,[1.02,.91],null,u,w)
    }
    for(const s of [27,120,d-41]){
       const p=a(s,2.58),q=a(s+2,2.58);
       arrow(...p,Math.atan2(q[0]-p[0],p[1]-q[1]),0,.91)
    }
    ink([a(d-plazaStop,.31),a(d-plazaStop,5.09)],.382,light);
    const z=m.P[0].z;
    axisLine(z-18,z+11,-29.99,.23,light,[1.19,1.8]);
    arrow(avenueX(z-22)-27.91,z-22,piR,.91,.83);
    for(const u of [11,14.8,18.6])ink([a(u,5.12),a(u+.04,4.31)],.241,'#fae7a5');
    strip(skp,0,7.67,mainGrey,null,'#f8e5bd',skp.len-18,skp.len-1.72);
    strip(skp,0,.138,gold,[1.72,1.65],null,skp.len-18,skp.len-6.58);
    // Interrupted, recessed sidewalk at the garage exit.
    for(let u=5.95;u<12.2;u+=1.12)ink([at(skp,skp.len-u,-3.69),at(skp,skp.len-u,3.69)],.177,'#d0c6a6');
    const exit=at(skp,skp.len-19.5,1.93);
    arrow(...exit,-halfPi,1,.563);
 }
 function stopStrip(s){
    const {x,z,side:d}=s,r=avenueX(z);
    axisLine(z-14.83,z+14.83,d*31.33,3.52,'#767f7b');
    axisLine(z-14.83,z+14.83,d*32.317,.18,'#f8e5ac',[1.2,.9]);
    axisLine(z-13.42,z+13.42,d*28.29,2.96,'#747b77');
    axisLine(z-13.42,z+13.42,d*26.84,.16,'#f2cc6e',[1.67,.94]);
    for(let k of [-1,1])straight(r+d*26.78,z+13.41*k,r+d*29.82,z+13.41*k,.16,'#edca6b');
    flat(x,z,3.61,16.57,'#bcc4b8',-.023);
    for(let a=-7.6;a<=7.7;a+=.49)flat(x-d*1.52+a*.023,z+a,.36,.22,'#ecbe4a')
 }
 function setup(){
    if(meta.length)return;
    for(let r of roads)metric(r);
    crossings();markStreets();
    const priority={park:0,local:1,street:2,major:3,avenue:4};
    plantBasins();
    let bySize=meta.slice().sort((a,b)=>priority[a.q.kind]-priority[b.q.kind]);
    for(let m of bySize){
       const q=m.q;
       strip(m,0,q.width,q.kind==='park'?'#747f82':stone,null,'#d1c6ac');
       if(q.width-q.drive>.42)strip(m,0,q.drive+.49,chrome,null,null);
    }
    for(let m of bySize){
       let q=m.q;
       strip(m,0,q.drive,q.kind==='park'?'#717c7f':q.kind==='local'?'#737b7c':q.kind==='street'?auxGrey:mainGrey,null,q.kind==='avenue'?'#fbdda7':q.kind==='park'?'#cbd1bd':'#ebe1c9')
    }
    axisLine(north,1880,0,64.62,mainGrey,null,'#f0dca5');
    for(let m of bySize)routeSlots(m);
    avenuePaint();paintLinks();paintSlip();plazaMouths();
    for(let s of stations)stopStrip(s);
    mapStops();
    for(let n of nodes){corners(n);markings(n)}
    for(let n of localNodes)walkPaint(n)
 }
 let fillToken=0;
 function paint(g,x0=-2200,z0=-4000,x1=1160,z1=1960,radar=false,minMark=0){
   setup();
   let ops=[],amount=0;
   if((x1-x0)*(z1-z0)>1100000)ops=plain;
   else{
     const mark=++fillToken;
     for(let a=Math.floor(x0/128);a<=Math.floor(x1/128);a++)for(let b=Math.floor(z0/128);b<=Math.floor(z1/128);b++){
        const list=pool.get(a*2048+b);if(!list)continue;
        for(let j=0;j<list.length;j++){
          const q=list[j];
          if(q.t===mark||q.a>x1||q.b>z1||q.d<x0||q.e<z0||radar&&!q.shade)continue;
          q.t=mark;ops.push(q)
        }
     }
     ops.sort((a,b)=>a.id-b.id)
   }
   g.save();
   g.beginPath();g.rect(x0-.01,z0-.01,x1-x0+.02,z1-z0+.02);g.clip();
   g.lineJoin='round';g.lineCap='butt';
   const empty=[];
   let lastDash=null;
   g.setLineDash(empty);
   for(let j=0;j<ops.length;j++){
     let q=ops[j],p=q.p;
     if(radar&&!q.shade||q.a>x1||q.b>z1||q.d<x0||q.e<z0)continue;
     const color=radar?q.shade:q.c;
     g.beginPath();g.moveTo(p[0][0],p[0][1]);
     for(let k=1;k<p.length;k++)g.lineTo(p[k][0],p[k][1]);
     if(!q.w){g.fillStyle=color;g.closePath();g.fill()}
     else{
        if(q.dash!==lastDash){g.setLineDash(q.dash||empty);lastDash=q.dash}
        // Keep thin paint visible when a metre covers only one or two texels.
        // No change to the surveyed kerbs, paved width, collision mask or chart.
        g.lineDashOffset=q.off;g.lineWidth=q.w<.25?Math.max(q.w,minMark):q.w;g.strokeStyle=color;g.stroke()
     }
     amount++
   }
   g.restore();
   return amount
 }
 function signal(c,t){
   return typeof Junctions!=='undefined'&&Junctions.signal?Junctions.signal(c,t):Infinity
 }

 const roomCells=new Map();
 function clearLane(x,z,pad=.31){
    const row=roomCells.get(dot(x,z));
    if(row)for(let p of row){
       const a=x-p.x,b=z-p.z,k=near(a*p.dx+b*p.dz,0,p.len);
       if((a-k*p.dx)**2+(b-k*p.dz)**2<(p.r+pad)**2)return false
    }
    return true
 }
 function reserveLine(x,z,x1,z1,r){
    const len=Math.hypot(x1-x,z1-z)||.00001;
    const p={x,z,dx:(x1-x)/len,dz:(z1-z)/len,len,r};
    const bound=r+9;
    for(let a=Math.floor((Math.min(x,x1)-bound)/128);a<=Math.floor((Math.max(x,x1)+bound)/128);a++)
       for(let b=Math.floor((Math.min(z,z1)-bound)/128);b<=Math.floor((Math.max(z,z1)+bound)/128);b++){
        const id=a*2048+b;if(!roomCells.has(id))roomCells.set(id,[]);
        roomCells.get(id).push(p)
       }
 }
 function markStreets(){
    for(const q of roads){
       if(q.kind==='avenue')continue;
       for(let i=1;i<q.pts.length;i++){
          const a=q.pts[i-1],b=q.pts[i];
          reserveLine(a[0],a[1],b[0],b[1],q.drive*.5)
       }
    }
    for(let i=1;i<westSlip.length;i++)reserveLine(...westSlip[i-1],...westSlip[i],4.72);
    for(const q of bridges){
       if(q.kind!=='ramp')continue;
       for(let i=1;i<q.pts.length;i++){
          const a=q.pts[i-1],b=q.pts[i];
          if(Math.min(a[2],b[2])<4.7)reserveLine(a[0],a[1],b[0],b[1],q.width*.5)
       }
    }
 }
 // Street-level furnishings stay outside drive lanes. Do not put a tree in a river
 // or on top of the parent renderer's bridge, tunnel lip or vaulted rail.
 let placed=0,drawn=0,counts={},postN=0,hardLimit=34200;
 const tallies=()=>({anchors:placed,forms:drawn,counts:{...counts}});
 const enough=(n=8)=>placed<11700&&drawn+n<hardLimit;
 function count(o,kind){
   placed++;drawn+=o.draw.length;
   counts[kind]=(counts[kind]||0)+1;
   if(kind!=='tree'&&kind!=='hedge'&&kind!=='flower'&&kind!=='hydrant')o.roadKind=kind
 }
 function deckNear(x,z,r=0,all=false){
   for(const b of bridges){
      if(!all&&(b.kind==='express'||b.kind==='ramp'||b.kind==='walk'))continue;
      const cap=b.width*.5+r;
      for(let i=1;i<b.pts.length;i++){
         let a=b.pts[i-1],v=b.pts[i];
         if(x<Math.min(a[0],v[0])-cap||x>Math.max(a[0],v[0])+cap||z<Math.min(a[1],v[1])-cap||z>Math.max(a[1],v[1])+cap)continue;
         const dx=v[0]-a[0],dz=v[1]-a[1],t=near(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);
         if((x-a[0]-dx*t)**2+(z-a[1]-dz*t)**2<cap*cap)return true
      }
   }
   return false
 }
 function room(x,z,w,d,h,pad=.36){
    if(!clearLane(x,z,Math.min(1.27,Math.max(.37,pad*.5)))||x<-2119||x>=1079||z<north+1||z>1877||deckNear(x,z,Math.min(4,d*.44),h>5.3))return false;
    const width=w*.5,depth=d*.5;
    if(typeof isRiver==='function'&&(isRiver(x,z)||isRiver(x+width,z+depth)||isRiver(x-width,z-depth)||isRiver(x-width,z+depth)||isRiver(x+width,z-depth)))return false;
    let clear=true;
    region(x,z,Math.max(width,depth)+pad+2.5,q=>{
       if(!clear||q.dead||q.type==='pave'||q.y-q.h*.5>h+.15||q.y+q.h*.5<.032||q.roadLow&&h>1.52)return;
       const a=q.type==='tree'||q.type==='pole'||q.type==='stop'?Math.max(.64,pad):pad;
       if(Math.abs(q.x-x)<(w+q.w)*.5+a&&Math.abs(q.z-z)<(d+q.d)*.5+a)clear=false
    });
    return clear
 }
 const iron=0x203841,post=0x3d535a,cream=0xf3f4dd,cyan=0x087b83,orange=0xf07125;
 const pStyle=(x,z)=>((Math.imul(Math.floor(x*7.3),63007397)^Math.imul(Math.floor(z*6.7),7836703))>>>0)/4294967296;
 const sight=(x,z,k=0)=>nodes.some(n=>Math.abs(z-n.z)<n.span*.5+8.5+k&&Math.abs(x-n.x)<46+k)||
    localNodes.some(n=>Math.abs(z-n.z)<n.span*.5+10.41+k&&Math.abs(x-n.x)<n.wide*.5+12.81+k);
 function flowerLamp(x,z,s){
   if(!enough(26)||!room(x,z,.573,.573,12.81,1.72))return;
   const h=10.84,metal=0x897658,box=0x66543d;
   const o=anchor(null,'pole',x,h*.5,z,.374,h,.374,0x23313a);
   const rod=(xx,y,zz,w,len,col,yaw=0,tilt=0)=>form(o,xx,y,zz,w,len,w,col,4,yaw,0,tilt,1,1,1,len>5?pillars:stat);
   rod(x,h*.5,z,.234,h,metal);
   rod(x,.592,z,.433,1.18,box);
   rod(x,.18,z,.64,.36,0x655e51);
   rod(x,1.156,z,.472,.16,0xceb07a);
   for(const k of [-1,1]){
      form(o,x+k*.928,h-.71,z,.166,2.67,.181,metal,4,0,0,-k*.743);
   }
   for(const k of [-1,1]){
      const p=x+1.77*k;
      form(o,p,h+.25,z,.31,.34,.314,box,4);
      form(o,p,h+.68,z,.34,.615,.392,0xffedc5,7,0,0,-k*.232,1,1,1,greens);
      form(o,x+k*.538,h+.274,z,.15,1.986,.174,0xb69f74,4,0,0,-k*.505);
      form(o,x+k*1.043,h+1.29,z,.298,.689,.321,0xffecc1,7,0,0,-k*.19,1,1,1,greens);
      form(o,x,h-.221,z+k*.869,.146,2.32,.179,metal,4,halfPi,0,k*.802);
      form(o,x,h+.709,z+k*1.692,.396,.721,.376,0xffefd5,7,halfPi,0,k*.176,1,1,1,greens);
   }
   form(o,x,h+.702,z,.186,1.624,.198,metal,4);
   form(o,x,h+1.809,z,.37,.831,.37,0xffecc9,7,0,0,0,1,1,1,greens);
   lamps.push({o,x:x-s*.61,y:h+.827,z});
   count(o,'lamp')
 }
 function lineLamp(x,z,a,long=7.43){
   if(!enough(8)||!room(x,z,.39,.39,long+.81,1.91))return;
   const o=anchor(null,'pole',x,long*.5,z,.34,long,.34,0x23313a);
   const paint=0x34454c;
   for(const [h,w,y] of [[long,.156,long*.5],[1.07,.296,.55],[.29,.457,.164],[.132,.337,1.07]]){
       form(o,x,y,z,w,h,w,paint,5,0,0,0,1,1,1,h>5?pillars:stat)
   }
   const ax=Math.sin(a),az=Math.cos(a);
   for(const [local,rise,w,h,l,c,t,rot] of [[.6,.27,.122,.122,1.48,paint,4,-.397],[1.76,.59,.131,.133,1.47,paint,4,0],[2.61,.59,.487,.177,1.21,0x304047,4,0],[2.62,.45,.443,.084,1.081,0xffe2a1,7,0]]){
      form(o,x+local*ax,long+rise,z+local*az,w,h,l,c,t,a,rot)
   }
   lamps.push({o,x:x+ax*2.62,y:long+.44,z:z+az*2.62});
   count(o,'lamp')
 }
 function avenueTree(x,z,k=1,nodes=3,slim=false){
   if(!enough(nodes+1)||!room(x,z,.69,.72,7.53*k,2.48))return;
   const r=pStyle(x,z),h=k*(6.74+1.07*r),w=(slim?2.29:4.39)*(1.02-.26*r)*k;
   const o=anchor(null,'tree',x,h*.5,z,.565*k,h,.565*k,0x634830);
   form(o,x,h*.318,z,.304*k,h*.632,.295*k,0x594331,51,0,0,(r-.5)*.116,1,2,.891,stat);
   const p=r>.69?[0x517936,0x679042,0x94ad43,0x83ac49]:r>.24?[0x32603a,0x437530,0x719446,0x4e8135]:[0x244f37,0x387343,0x438852,0x4d814b];
   for(let i=0;i<nodes;i++){
      let dx=i===0?0:(i===1?-.251:i===2?.242:.021)*w,dz=i===0?0:(i===1?.211:i===2?.093:-.225)*w;
      let u=i===0?1.09:.773;
      form(o,x+dx,h*(i===0?.727:i===1?.757:i===2?.827:.866),z+dz,w*u,h*(i===0?.52:.372),w*u,p[i],52,r*(4+i),i===2?.21:0,0,2,1,.92,i===0||nodes>2?greens:stat)
   }
   count(o,'tree')
 }
 function verge(x,z,len,width,flower=false){
   if(!enough(flower?9:3)||!room(x,z,width,len,.52,.075))return;
   const o=anchor(null,'hedge',x,.228,z,width,.448,len,0x487843,0,false);o.roadLow=true;
   form(o,x,.085,z,width,.17,len,0xabb1a1,48,.023);
   form(o,x,.287,z,width-.16,.351,len-.054,0x467941,52,.023,0,0,1,2,.923);
   form(o,x,.455,z,width-.245,.127,len-.14,pStyle(x,z)>.54?0x5b9141:0x4d853f,52,.023);
   if(flower){
      for(let i=0;i<6;i++){
         const a=(i%3-1)*width*.269,b=(i>2?1:-1)*len*.215;
         form(o,x+a+b*.023,.499+(i%2)*.081,z+b,width*.299,.342,len*.43,[0xe1c144,0xce6885,0xdebb37,0xdba734,0xe5648d,0xf2d252][i],52,i*.05,0,.057,1,1,.95,greens)
      }
   }
   count(o,flower?'flower':'hedge')
 }

 const stationLabel=(site,code)=>typeof LaneArt!=='undefined'&&LaneArt.label?LaneArt.label(site,code):code;
 function stationLocal(o,s,sz=1,theta){
    const a=theta??(-s*halfPi+.023),co=Math.cos(a),si=Math.sin(a);
    return (u,y,v,w,h,d,c,t=0,k=0)=>form(o,o.x+co*u*sz+si*v,y,o.z-si*u*sz+co*v,w*sz,h,d,c,Array.isArray(t)?t[0]:t,a,0,k,Array.isArray(t)?t[1]:1,Array.isArray(t)?t[2]:1)
 }
 function litter(x,z,s){
    if(!room(x,z,.65,1.04,1.31,.24))return;
    const o=anchor(null,'bin',x,.566,z,.62,1.12,1.018,0x196d65),f=stationLocal(o,s);

    f(0,.107,0,1.069,.16,.61,iron,4);f(0,.568,-.04,1.034,.88,.52,post,4);
    for(let i of [-1,1]){
       const u=i*.249;
       f(u,.476,.242,.448,.664,.063,i>0?0x2478ae:0x237757);
       f(u,.873,.253,.381,.137,.077,0x121e21);
       f(u,.611,.278,.115,.075,.015,cream);f(u,.687,.278,.054,.043,.015,cream);
       f(u,.25,.278,.329,.031,.014,0xd1e0e3)
    }
    f(0,1.039,.008,1.098,.127,.681,iron,4);
    f(0,1.121,.002,.966,.033,.559,0xa6b9ab,4)
    count(o,'bin')
 }
 function barrier(x,z,s){
    if(!room(x,z,.59,2.34,1.23,.34))return;
    const o=anchor(null,'cone',x,.524,z,.582,1.048,2.24,orange),f=stationLocal(o,s);

    for(const i of [-1,1]){
       f(i*.824,.12,0,.36,.226,.63,0x39484b,5);
       f(i*.824,.569,0,.118,.856,.13,orange);
       f(i*.824,1.046,0,.176,.164,.18,0xffb92d)
    }
    f(0,.676,.038,2.27,.381,.162,orange,4);
    for(let j=-2;j<=2;j++)f(j*.412,.679,.125,.174,.36,.021,cream,0,-.38);
    f(0,.278,.028,1.728,.115,.121,cream)
    count(o,'barrier')
 }
 function canopy(s,x,z,code,a){
    const cos=a==null?0:Math.abs(Math.cos(a)),sin=a==null?1:Math.abs(Math.sin(a));
    const len=Math.min(8.284,2.46/Math.max(.01,cos*sin));
    const w=1.557*sin+len*cos,d=1.557*cos+len*sin;
    if(!room(x,z,w+.483,d+.886,3.55,.45))return;
    const o=anchor(null,'stop',x,1.492,z,w,2.984,d,0x207f80),f=stationLocal(o,s,1.402,a);

    f(0,.084,-.061,6.14,.145,1.52,0x929f9f,48);
    for(let k of [-1,0,1]){
       f(k*2.82,1.508,-.587,.113,2.91,.129,iron,4);
       f(k*2.82,.257,-.581,.22,.26,.238,post,4)
    }
    // A timber seat, translucent-looking slats, and a route diagram under the eaves.
    for(let i of [-1,1])f(-.66+i*1.32,.34,-.168,.12,.513,.427,iron,4);
    for(let j=0;j<3;j++)f(-.67,.629,-.317+j*.186,3.78,.084,.16,0xd8894a,51);
    f(-.67,1.014,-.451,3.886,.313,.075,0xb56f3c,51);
    for(let i of [0,1])f(-.72,1.53+i*.402,-.553,3.99,.354,.05,i?0x8caebb:0x6b929d);
    f(2.042,1.383,-.485,1.348,2.29,.115,iron,4);
    f(2.042,1.392,-.414,1.184,2.096,.04,cream);
    f(2.042,2.161,-.378,1.145,.429,.038,0xffffff,code);
    for(let i=0;i<3;i++){
      f(1.723+i*.318,1.151,-.379,.04,1.204,.02,[cyan,orange,0x566991][i]);
      for(let h=0;h<4;h++)f(1.723+i*.318,.62+h*.347,-.36,.113,.096,.034,[cyan,orange,0x566991][i])
    }
    f(0,2.788,.016,6.093,.173,1.693,iron,4);
    f(0,2.95,.014,6.212,.179,1.778,cyan,4);
    f(0,3.048,.011,6.09,.047,1.645,0x77a5ab);
    f(0,2.912,.922,6.193,.281,.088,cream);
    f(0,2.878,.987,4.223,.774,.077,iron,4);
    if(Array.isArray(code)){
       f(-1.053,2.878,1.049,1.969,.66,.063,0xffffff,255);
       f(1.012,2.878,1.049,2.019,.66,.063,0xffffff,code)
    }else f(0,2.878,1.049,4.076,.66,.063,0xffffff,255);
    f(0,2.663,-.077,5.461,.041,.162,0xffe4b2,7);
    for(let i of [-1,1])f(i*2.56,2.925,.979,.507,.105,.035,0xee9c27)
    count(o,'stop');return o
 }
 function settleStation(site){
   const {side:s,x,z,tag}=site;
   for(const dp of [0,-3.6,3.6,-6.8,6.8]){
      let a=x+.023*dp,b=z+dp;
      if(sight(a,b,2.84))continue;
      const bus=canopy(s,a,b,stationLabel(site,248+tag));
      if(!bus)continue;
      site.actual=[a,b];site.anchor=bus;
      litter(a-.162*s,b-s*7.09,s);
      if(room(a+.148*s,b+s*6.21,.51,.51,4.29,.62)){
         const x0=a+.148*s,z0=b+s*6.21;
         const o=anchor(null,'pole',x0,1.789,z0,.292,3.578,.29,0x3b555b);
         const r=stationLocal(o,s);
         r(0,1.793,0,.137,3.584,.138,iron,4);
         r(0,.18,0,.418,.347,.442,post);
         r(0,3.345,0,1.835,.623,.172,iron,4);
         r(0,3.345,.099,1.787,.585,.037,0xffffff,stationLabel(site,248+tag));
         r(0,2.34,0,.844,1.169,.139,0xe9e9d8);
         for(let i of [-1,0,1])r(i*.212,2.297,.077,.064,.993,.022,[0x1b8f87,0x458bae,0xed8544][i+1]);
         count(o,'sign')
      }
      return
   }
 }
 function chair(x,z,s){
    if(!enough(7)||!room(x,z,.70,2.14,1.42,.29))return;
    const o=anchor(null,'bench',x,.478,z,.619,.841,2.016,0xbc8050),f=stationLocal(o,s);
    for(let i of [-1,1])f(i*.694,.24,-.035,.15,.49,.455,iron,4);
    for(let i of [-1,0,1])f(0,.489,.195*i,2.081,.109,.174,0xb57743,51);
    f(0,.847,-.25,2.081,.337,.086,0xc1834d,51);
    count(o,'bench')
 }
 function placard(key){
    switch(key){
       case 'yuanda':return [246+1/8192,.5,.5];
       case 'jincheng':return [246+65/8192,.5,.5];
       case 'jinshang':return [246,.5,.5];
       case 'jinyue':return [246+64/8192,.5,.5];
       case 'huafu':return 247;
       default:return ({t1:241,t2:242,t3:243,t4:244,t5:245})[key]||240
    }
 }
 function overhead(node,s){
   const u=node.service?17.99:19.714;
   let z=node.z+s*(node.span*.5+84.3),x=avenueX(z)+s*u;
   if(!room(x,z,.71,.72,7.54,2.04))return;
   const id=placard(node.id);
   const o=anchor(null,'pole',x,3.56,z,.396,7.12,.396,0x3b555b);
   const a=s>0?.023:piR+.023,k=s>0?1:-1;
   form(o,x,3.56,z,.24,7.12,.245,post,5,0,0,0,1,1,1,pillars);
   form(o,x,.281,z,.713,.562,.696,0x858a82,48);
   form(o,x,.97,z,.365,.631,.365,0xd4b454,4);
   const p=node.service?-1:1;
   for(let y of [5.974,6.78])form(o,x-s*3.27*p,y,z+.073*s*p,6.711,.164,.194,iron,4,a);
   form(o,x-s*3.627*p,6.373,z+.072*s*p,6.214,2.188,.215,0x284657,4,a);
   form(o,x-s*3.627*p+.003*k,6.373,z+.072*s*p+.129*k,6.084,2.084,.052,0xffffff,Array.isArray(id)?id[0]:id,a,0,0,Array.isArray(id)?.5:1,Array.isArray(id)?.5:1);
   for(let u0 of [-1,1])form(o,x-s*(3.63*p+u0*1.853),7.54,z+.51*k,.67,.135,.315,0x434c4a,4,a);
   count(o,'sign')
 }
 function dress(){
   setup();placed=drawn=postN=0;counts={};
   const firstPart=parts.length,atPoint=at;
   if(typeof Junctions!=='undefined'&&Junctions.dress)Junctions.dress();
   for(let i=firstPart;i<parts.length;i++)if(parts[i].roadKind==='signal')count(parts[i],'signal');
   for(let s of stations){s.actual=null;s.anchor=null;settleStation(s)}
   for(let p of streetStops)crossCanopy(p);
   for(let n of nodes){
      if(!n.walk)for(let s of [-1,1])overhead(n,s);
      for(let s of [-1,1]){
         const z=n.z+s*(n.span*.5+21.39),x=avenueX(z);
         if(!n.walk)litter(x+s*35.82,z,s);
         if(!n.eastOnly||s>0)chair(x+s*37.581,z+4.22*s,s);
         if(!n.service){
            const zz=n.z+s*(n.span*.5+31.4);
            barrier(avenueX(zz)+s*37.66,zz,s)
         }
      }
   }
   for(let [u,z,s] of [[1387,226,1],[1387,334,1],[1344,383,-1],[1347,657,-1],[1292,125,-1],[1033,126,-1],[936,351,-1],[1384,524,1]]){
       let [a,b]=P(27,u,z);litter(a,b,s)
   }
   for(let [u,z,s] of [[1351,167,-1],[1382,716,1],[940,744,1],[1011,142,1]]){
       let [a,b]=P(27,u,z);barrier(a,b,s)
   }
   // Double rows of pruned trees, with silver-gold petal lamps down the splitter islands.
   for(let z=-4870.5;z<1875;z+=39.1){
      if(sight(avenueX(z),z,2.54))continue;
      for(let s of [-1,1]){
        const side=insideDeck(z)?18.02:19.74;
        if(pocket(z,s)||s<0&&nodes.some(q=>q.right&&z<q.z-8&&z>q.z-131))continue;
        flowerLamp(avenueX(z)+s*side,z,s)
      }
   }
   for(let z=-4874.34;z<1872;z+=12.46){
      const x=avenueX(z),u=insideDeck(z)?18.05:19.69;
      if(sight(x,z,2.4))continue;
      for(let s of [-1,1]){
         if(!pocket(z,s)&&!(s<0&&nodes.some(q=>q.right&&z<q.z-8&&z>q.z-125)))avenueTree(x+s*u,z,.943,3,insideDeck(z));
         const h=z+5.62,y=avenueX(h)+s*37.68;
         if(!sight(y,h,2)&&!stations.some(q=>s===q.side&&Math.abs(h-q.z)<12))avenueTree(y,h,1.087,3,false)
      }
   }
   for(let s of [-1,0,1]){
      axisSlots(exclusion(8.63).concat(s?windows(s):deckRanges()),(a,b)=>{
        const total=b-a,steps=Math.ceil(total/8.22);
        if(total<3)return;
        const n=total/steps;
        for(let i=0;i<steps;i++){
           const z=a+n*(i+.5),edge=insideDeck(z)?18.01:19.667;
           if(s<0&&nodes.some(q=>q.right&&z<q.z-5&&z>q.z-128))continue;
           const color=i===0||i===steps-1||i%17===7;
           verge(avenueX(z)+s*edge,z,n-.131,!s?3.681:insideDeck(z)?1.08:3.08,color)
        }
      })
   }
   // Scale distribution with length. No secondary planting inside campus courtyards.
   const roomAlong=(m,d,r)=>!m.cuts.some(([a,b])=>d>=a-r&&d<=b+r);
   for(let m of meta){
      const {q,len}=m;
      if(q.kind==='avenue'||q.kind==='park'||q.kind==='local')continue;
      for(let v=22;v<len-6&&enough(8);v+=q.kind==='major'?51:67){
         if(!roomAlong(m,v,4))continue;
         const s=Math.floor(v/60)%2===0?1:-1;
         for(let dir of q.kind==='major'?[-1,1]:[s]){
            const [x,z]=atPoint(m,v,dir*(q.drive*.5+1.95));
            if(sight(x,z,2)||Math.abs(avenueX(z)-x)<42)continue;
            const [u,w]=atPoint(m,v);
            lineLamp(x,z,Math.atan2(u-x,w-z),q.kind==='major'?8.2:6.984)
         }
      }
   }
   for(let m of meta){
      let {q,len}=m;
      if(!['major','street'].includes(q.kind)||q.width-q.drive<4.3)continue;
      for(let v=13.27;v<len-7&&enough(4);v+=q.kind==='major'?22.8:30.72){
         if(!roomAlong(m,v,4.4))continue;
         for(let s of [-1,1]){
            const [x,z]=atPoint(m,v,s*(.5*q.width-1.38));
            if(sight(x,z,.71)||Math.abs(avenueX(z)-x)<45)continue;
            avenueTree(x,z,q.kind==='major'?.965:.837,2,false)
         }
      }
   }
 }

 return {roads,ringLawns,bridges,tunnels,nodes,localNodes,stations,streetStops,placard,plazaStop,links,clearLane,tallies,axis,avenueX,mask,paint,dress,signal}
})();


// Printed signs. id 240 through 255 occupy sixteen independent atlas cells.
function roadRealSkin(id,g){
 if(id<240||id>255)return false;
 g.save();g.textAlign='center';g.textBaseline='middle';
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const disk=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
 const text=(label,x,y,w,h,c,weight=850)=>{
   g.save();g.translate(x,y);g.fillStyle=c;g.font=weight+' 100px "Microsoft YaHei UI","Microsoft YaHei",Arial,sans-serif';
   g.scale(w/Math.max(1,g.measureText(label).width),h/100);g.fillText(label,0,0);g.restore()
 };
 const names=[
   ['天府大道','TIANFU AVENUE'],['天府一街','TIANFU 1ST ST'],['天府二街','TIANFU 2ND ST'],['天府三街','TIANFU 3RD ST'],
   ['天府四街','TIANFU 4TH ST'],['天府五街','TIANFU 5TH ST'],['老成仁路','LAOCHENGREN RD'],['华府大道','HUAFU AVENUE']
 ];
 if(id<=247){
   const labels=id===246?[names[6],['锦城大道','JINCHENG AVE'],['锦尚路','JINSHANG RD'],['锦悦西路','JINYUE WEST RD']]:[names[id-240]];
   for(let i=0;i<labels.length;i++){
   const a=labels[i];g.save();
   if(id===246){g.translate((i%2)*256,(i>>1)*256);g.scale(.5,.5)}
   box(0,0,512,512,'#f4f9ed');box(6,13,500,486,'#175b9e');
   box(15,38,8,437,'#e7f2e5');box(489,38,8,437,'#e7f2e5');
   text(a[0],256,182,370,244,'#fff');
   box(60,316,392,8,'#e6efee');
   text(a[1],256,404,341,98,'#e3f2f8',700);g.restore()
   }
 }else if(id<=251){
   const a=[['锦城广场','JINCHENG SQUARE'],['世纪城','CENTURY CITY'],['天府三街','TIANFU 3RD ST'],['天府五街','TIANFU 5TH ST']][id-248];
   box(0,0,512,512,'#08775d');box(8,14,496,484,'#fcfff3');box(15,24,482,304,'#078663');
   text(a[0],256,184,a[0].length===3?292:368,213,'#fcfff7');
   text(a[1],256,417,369,107,'#0e5648',800)
 }else if(id===252){
   box(0,0,512,512,'#fffced');
   g.save();g.scale(1,1.9);
   disk(131,132,112,'#ca251b');disk(131,132,93,'#fffef4');
   disk(379,132,112,'#c4201d');disk(379,132,94,'#244e86');
   g.save();g.translate(379,132);for(let j=0;j<2;j++){g.rotate(j?Math.PI*.5:Math.PI*.25);box(-10,-96,20,192,'#d2221e')}g.restore();
   text('80',131,139,143,127,'#1c2528',900);g.restore()
 }else if(id===253||id===254){
   box(0,0,512,512,'#1b292c');box(8,17,496,478,'#f6f6eb');
   text(id===253?'主道':'辅道',256,270,376,338,'#202728')
 }else{
   box(0,0,512,512,'#0f525b');box(0,6,512,27,'#83c1b6');
   box(0,441,512,58,'#f1b02b');
   text('天  府  公  交',159,237,256,282,'#fcfbe9');
   box(309,85,3,272,'#e6eedc');
   text('CHENGDU',402,161,142,111,'#ecf8f2',800);
   text('TRANSIT',402,300,142,106,'#e2ebda',700)
 }
 g.restore();return true
}
