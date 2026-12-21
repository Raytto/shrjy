// PARK RING START
// Public-facing city blocks at the north and east edge of the campus. Raw anchors
// are pixels in reference 27. Object sizes, window pitch and floor heights are metres.
const ringBankPath=[[1611,132],[1628,169],[1640,194],[1662,226],[1686,249],[1709,271],[1748,298],[1785,315],[1812,328],[1846,343],[1896,361],[1934,375],[1992,398],[2074,430],[2126,450],[2150,463],[2182,475],[2198,492]];
function parkRingSkin(id,g){
 if(id<408||id>410)return false;
 const [name,sub,dark,accent]=[
   ['青年 1 号','D1     /     RIVER  HOUSE','#183548','#fdbf71'],
   ['海棠公寓','D1     /     HAITANG','#583b34','#f2ce9c'],
   ['菁蓉运动场','JINGRONG     /     SPORTS','#125346','#b4e68b']
 ][id-408];
 g.save();g.fillStyle=dark;g.fillRect(0,0,512,512);
 g.fillStyle=accent;g.fillRect(20,449,472,11);
 const line=(s,y,w,h,c)=>{
   g.save();g.font='700 94px "Microsoft YaHei UI","Microsoft YaHei",Arial,sans-serif';
   g.translate(256,y);g.textAlign='center';g.textBaseline='middle';
   g.scale(w/max(1,g.measureText(s).width),h/94);g.fillStyle=c;g.fillText(s,0,0);g.restore()
 };
 line(name,177,438,206,'#fff6e9');line(sub,354,414,62,accent);
 g.restore();return true
}
function parkRing(){
 const stone=0xdce0dd,porcelain=0xf1f0ea,coal=0x2a3843,iron=0x576468,pearl=0xabb9bd,clear=0xffffff;
 const pine=0x1d7a63,lawn=0x8ab74e,honey=0xd19965,sun=0xffeca7;
 const at=(key,u,v,w,d,h,n=1,a=0)=>site(key,...gp(27,u,v),w,d,h,n,a,'parkRing');
 const lite=(u,v,w,d,h,title,opts)=>pavilionAt(27,u,v,w,d,h,title,{kind:'parkRing',roof:false,...opts});
 const line=(u,v,x,z,gap=7,r=1,k=0)=>stripTrees(27,u,v,x,z,gap,r,k);
 function lamp(u,v,a=0,h=4.7){
   const [x,z]=gp(27,u,v),p=piece(null,'pole',x,h*.5,z,.174,h,.183,iron,4,0,a,1,1,1,street);
   const put=(y,w,H,d,c,t=4,r=0)=>form(p,x+sin(a)*r,y,z+cos(a)*r,w,H,d,c,t,a,0,0,1,1,1,street);
   put(.355,.303,.71,.33,coal);put(h,.337,.15,1.24,coal,4,.43);put(h-.107,.298,.116,.91,0xffde99,7,.59)
 }
 function bench(u,v,a=0){
   const [x,z]=gp(27,u,v),p=piece(null,'bench',x,.466,z,2.66,.154,.683,0xb48350,51,0,a,1,1,1,street);
   for(let s of [-1,1])form(p,x+s*.927*cos(a),.217,z-s*.927*sin(a),.26,.433,.557,0x787a77,48,a,0,0,1,1,1,street);
   form(p,x-.296*sin(a),.781,z-.296*cos(a),2.63,.411,.13,0xc99160,51,a,-.12,0,1,1,1,street);
   addOutdoorSeat(p,a,'公园长椅')
 }
 function shrub(u,v,size=2.8,h=1,k=0){
   const [x,z]=gp(27,u,v),a=(u*.319+v*.03)%PI;
   if(ranStep(x,z)||obAt(x,.044,z,.85,.98))return;
   // Keep a low canopy ray box. A tree would carry a full-size crown above the hedge.
   const p=anchor(null,'shrub',x,h*.46,z,size*.72,h*.89,size*.69,0x436844,0,false);
   form(p,x,h*.46,z,size,h,size*.74,[0x537f47,0x8ca34e,0x608750,0x87b566,0x518666,0x627e3c][k%6],52,a,.069,.051,1,1,.875,greens)
 }
 function bushes(u,v,X,Z,w=3.82,h=1.12,n=0){
   const l=max(1,round(hypot(X-u,Z-v)*.8/(w*.643)));
   for(let j=0;j<=l;j++)shrub(mix(u,X,j/l),mix(v,Z,j/l),w*(1+.123*cos(3.21*j+n)),h*(1+.151*sin(9.2*j+n)),n+j)
 }
 /* @include city/park-ring/apartments.js */

 /* @include city/park-ring/arcade-and-courts.js */

 /* @include city/park-ring/galleries.js */

 // The walk follows the concave bank, separated from the riverside drive by a
 // planted strip. Mixed planting intervals leave views between the shaded seats.
 for(let j=1;j<ringBankPath.length;j++){
   const [u,v]=ringBankPath[j-1],[U,V]=ringBankPath[j];
   const L=hypot(U-u,V-v),n=max(1,round(.8*L/7.45));
   const x=(U-u)/L,z=(V-v)/L,theta=-atan2(z,x);
   for(let i=0;i<n;i++){
      const t=(i+.5)/n,X=mix(u,U,t),Z=mix(v,V,t),k=19*j+i;
      for(let s of [-1,1]){
         const bend=X>1740&&X<1854&&s===1;
         const off=bend?5.18:s*(8.82+1.38*sin(k*.279+s*3.4)),Q=X-z*off,R=Z+x*off;
         const [a,b]=gp(27,Q,R);
         if(R<126||ranStep(a,b)||isRiver(a,b)||obAt(a,.11,b,2.086,4.11))continue;
         if(s===1||k%4===2||k%7===1)compactTree(a,b,1.13+.247*cos(k*1.72+s*4.15),k+s);
         if(!bend&&(s===1||k%3===1))for(let l=0;l<3;l++){
            const m=Q+x*(l-1)*2.87+z*1.21,t=R+z*(l-1)*2.87-x*1.21;
            if(t>125&&!isRiver(gx(27,m),gz(27,t)))shrub(m,t,3.411+.55*cos(4.1*k+l),.87+.23*sin(5.13*k+l),k+l)
         }
      }
   }
   const a0=(u+U)*.5,b0=(v+V)*.5;
   if(j%2)bench(a0-z*3.96,b0+x*3.96,theta+PI);
   lamp(u-z*3.02,v+x*3.02,theta+PI,4.24)
 }
 // Sidewalk furniture on the D1 corner, with a clear pedestrian axis on either side.
 for(let [v,V] of [[130,153],[172,211],[238,271],[278,289]]){
   line(1394.9,v,1394.9,V,6.77,1.22,v);bushes(1393.1,v,1393.1,V,2.689,.984,v);
   line(1385.3,v,1385.3,V,6.42,1.24,V)
 }
 for(let v of [146,189,257,279]){
    lamp(1383.2,v,-HPI,4.56);bench(1392,v,-HPI)
 }
 for(let sign of [-1,1])for(let j=0;j<3;j++){
    // Sunshades and their furniture belong to the cafe so nothing hangs in the
    // air when the shop falls. Their geometry leaves the centre doors open.
    const x=sign*(7.61+4.7*j),z=17.911;
    const o=blockAt(cafe,0,'bench',x,.827,z,1.254,.173,1.254,honey,51);
    band(cafe,o,x,.394,z,.313,.791,.313,iron);
    band(cafe,o,x,1.71,z,.078,1.773,.078,iron);
    for(let r=0;r<3;r++)band(cafe,o,x,2.56+r*.158,z,2.965-r*.85,.193,2.965-r*.85,r===1?porcelain:j%2?pine:0xdf784b);
    for(let s of [-1,1]){
       const q=blockAt(cafe,0,'bench',x+s*1.103,.459,z,.464,.117,.54,honey,51);
       band(cafe,q,x+s*1.103,.254,z,.271,.508,.164,iron);
       band(cafe,q,x+s*1.316,.656,z,.095,.558,.503,honey,51)
    }
 }
 for(let s of [-1,1]){
   for(let k=0;k<2;k++){
      const u=1463.6+s*(13.6+12.88*k),v=295.43;
      const [x,z]=gp(27,u,v);
      const p=piece(null,'bench',x,.423,z,3.58,.844,.899,0xaca59a,48,0,0,1,1,1,street);
      for(let j=-2;j<=2;j++)form(p,x+j*.638,.948+.11*sin(j+u),z,.816,.636,.806,j%2===0?0x769348:0x5a8942,52,0,0,0,1,1,.899,street);
      for(let j=-2;j<=2;j++)form(p,x+j*.643,1.266+.11*sin(j+u),z+.166,.273,.233,.288,(j+4)%3===0?0xffdb9e:0xeb816a,0,.51*j,.28,.23,1,1,1,street)
   }
 }
}
// Front lawns, paths, gables and sports paint share the surveyed road coordinate system.
// Keep all ground paint below roads, water and the existing D courtyards.
plantYard(27,1376,125,1637,300,({g,box,rect,path,circle,pavers,radar,r,id,v})=>{
 const mix=radar?'#46585a':'#c3bbaa',dark=radar?'#334a51':'#a9a9a0',tan=radar?'#475252':'#d2b292',green=radar?'#34554c':'#88a269';
 rect(1410,126,1571,296,green);
 rect(1381,126,1400,296,green);rect(1387.8,126,1393,296,mix);rect(1381,126,1383.65,296,dark);
 for(let v of [163,232,295])rect(1377,v-2.751,1412,v+2.751,mix);
 rect(1411,261,1522,299,mix);rect(1411,200,1507,231,dark);
 rect(1411,233,1507,249,mix);
 box(1559.5,237.6,89,42,dark,.728);box(1559.5,237.6,87,39,mix,.728);
 box(1547.1,175.1,54,28,mix,-.058);
 path(mix,9,[1404,169],[1475,169],[1518,175],[1547,175]);
 path(mix,9,[1463.6,127],[1463.6,297]);
 path(mix,9,[1518,126],[1518,245],[1519,285],[1525,302]);
 path(dark,12.7,[1518,196],[1507,196],[1507,253],[1518,258]);
 path(mix,7.4,[1507,241],[1527,241],[1579,204],[1599,190]);
 path(mix,10.6,[1544,220.2],[1559.5,237.6],[1580,261],[1588,270]);
 path(mix,8,[1525,299],[1526,281],[1545,275],[1603,220],[1613,216]);
 path(mix,6.7,[1525,292],[1546,284],[1567,272],[1580,261],[1592,253],[1625,242]);
 path(mix,6,[1518,146],[1564,146],[1583,155]);
 path(mix,6,[1590,278],[1604,265],[1629,263]);
 circle(1463.6,168,20,20,mix);circle(1463.6,168,17.9,17.9,tan);
 circle(1463.6,168,12.1,12.1,dark);circle(1463.6,168,10.1,10.1,mix);
 if(radar)return;
 pavers(1413,262,1512,297,'#9389779d',5.3);
 pavers(1413,233,1505,249,'#948f8191',5.83);
 for(let s of [-1,1]){
   for(let z of [177,218,242,288])box(1463.6+s*3.35,z,.284,26,'#977d60');
   for(let z of [149,192,253]){
     const u=1463.6+s*20.3;
     box(u,z,24,3.33,'#758d57');box(u,z,21.4,2.29,'#8fa359')
   }
   box(1463.6+s*22.56,294.1,28.13,.486,'#8b9380');
   box(1463.6+s*24.51,294.9,24.28,.17,'#938b77')
 }
 for(let j=0;j<16;j++){
   const q=TAU*j/16;box(1463.6+14.9*sin(q),168+14.9*cos(q),.33,4.61,'#eee2ce',q)
 }
 box(1517.7,167,1.2,72,'#b29a7c');box(1517.7,266,1.2,49,'#b29a7c');
 for(let x=1421;x<=1505;x+=6.69)box(x,295.2,3.53,1.98,'#969f94')
});
plantYard(27,1645,307,1855,776,({g,box,rect,path,circle,pavers,radar,r,v})=>{
 const walk=radar?'#425659':'#c5bfae',pale=radar?'#46565a':'#d7d2bb',pink=radar?'#5b5254':'#ce9880';
 const green=radar?'#335b4d':'#86a268',blue=radar?'#356676':'#5884a3',grass=radar?'#31574a':'#619472',white='#f6f3d4';
 rect(1649,309,1716,752,green);rect(1715,346,1810,735,green);
 rect(1649,308,1654,749,walk);rect(1661,315,1716,562,pale);rect(1718,349,1777,416,pale);
 rect(1652,413,1780,439,walk);rect(1653,561,1844,574,pale);
 rect(1673,583,1834,676,walk);rect(1663,658,1704,740,walk);
 path(walk,5,[1651,612],[1672,612],[1708,585],[1753,574],[1753,556]);
 rect(1716.8,431,1788.3,564,walk);
 for(let z of [348.4,384.9,468.7,505.5,537.1])rect(1662,z-3.84,1704,z+4.12,green);
 rect(1709.4,318,1715.5,564,walk);rect(1660.4,317,1665.3,558,walk);
 rect(1717,352,1726,417,green);rect(1717,416,1778,421,green);
 path(pale,6,[1652,427],[1725,427],[1752.8,424],[1765,424],[1792,432]);
 path(pale,6,[1845,632],[1774,632],[1753,644],[1708,644],[1688,651],[1684,670]);
 path(walk,6,[1735,568],[1726,576],[1712,594],[1712,633],[1727,648],[1753,650],[1753,690],[1716,709],[1704,710]);
 path(walk,6,[1691,730],[1690,748],[1737,751],[1788,743],[1814,751],[1837,771]);
 path(walk,6,[1792,680],[1776,698],[1779,716],[1788,743]);
 path(pale,6,[1650,654],[1701,654],[1727,665],[1736,682],[1735,712],[1747,741],[1754,777]);
 path(walk,5,[1812,739],[1834,717],[1837,638]);
 if(!radar){
   pavers(1675,585,1832,674,'#968f8567',7.2);
   pavers(1658,418,1759,435,'#8e8d8065',6.8);
   for(let x=1666;x<=1705;x+=6)box(x,424,.24,10,'#928676');
   for(let j=0;j<4;j++)box(1689,420+j*4.146,57,.166,'#e0d6bf');
   for(let z of [320,386,478,593,656,712])box(1651.5,z+15,.52,30,'#caa459')
 }
 const lane=(x,z,radius,span,c,w=0)=>{
   const [X,Z]=v(x,z),R=radius*r,H=span*.5*r;
   g.beginPath();g.arc(X,Z-H,R,PI,TAU);g.arc(X,Z+H,R,0,PI);g.closePath();
   if(w){g.lineWidth=w*r;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
 };
 lane(1753.3,493,31.82,60,radar?'#82594e':'#bb6957');lane(1753.3,493,22.22,60,grass);
 if(!radar){
   for(let i=0;i<=6;i++)lane(1753.3,493,22.42+i*1.48,60,'#fff5d9',.284);
   for(let s of [-1,1])box(1753.3+s*26.88,463,8.97,.269,white);
   for(let j=0;j<6;j++)box(1723.5+j*1.43,519-j*2.06,1.066,.243,white);
   for(let j=0;j<7;j++)box(1753.3,451.04+j*5.92,32.58,5.92,j%2?'#719e67':'#669664');
   box(1753.3,468.8,31.73,.212,white);
   circle(1753.3,468.8,5.4,5.4,white,0,.233);
   for(let s of [-1,1]){box(1753.3+s*15.97,468.8,.22,40.7,white);box(1753.3,468.8+s*20.3,32,.22,white)}
 }
 function court(x,z){
   box(x,z,37.17,20.65,blue);box(x,z,34.7,18.49,radar?blue:'#4d7898');
   if(radar)return;
   for(let s of [-1,1]){
      box(x+s*17.41,z,.224,18.84,white);box(x,z+s*9.29,34.8,.219,white);
      box(x+s*13.51,z,7.36,6.27,'#709da9');
      for(let t of [-1,1])box(x+s*13.66,z+t*3.12,7.46,.21,white);
      box(x+s*9.92,z,.224,6.21,white);
      circle(x+s*9.91,z,2.21,2.21,white,0,.205);
      const [X,Z]=v(x+s*15.61,z),a=s>0?HPI:-HPI;
      g.beginPath();g.arc(X,Z,r*8.205,a,PI+a);g.strokeStyle=white;g.lineWidth=.199*r;g.stroke()
   }
   box(x,z,.213,18.58,white);circle(x,z,2.22,2.22,white,0,.216)
 }
 for(let p of [[1753.3,501.6],[1753.3,522.7],[1730.5,597.6],[1730.5,620.4],[1808.5,613.2]])court(...p);
 circle(1769.8,606.5,16.72,10.2,pale,-.403);circle(1769.8,606.5,13.12,7.48,green,-.403);
 box(1794.4,649.65,69.72,42.16,blue);box(1794.4,649.65,57.81,30.89,grass);
 if(radar)return;
 for(let k=0;k<11;k++)box(1768.9+5.1*k,649.65,5.1,30,k%2?'#4b885e':'#56936c');
 for(let s of [-1,1]){
   box(1794.4+s*27.4,649.65,.237,28.93,white);box(1794.4,649.65+s*14.45,54.8,.251,white);
   box(1794.4+s*21.7,649.65,.211,16.24,white);
   for(let t of [-1,1])box(1794.4+s*24.55,649.65+t*8.12,5.7,.218,white)
 }
 box(1794.4,649.65,.214,28.99,white);circle(1794.4,649.65,4.01,4.01,white,0,.226);
 circle(1794.4,649.65,1.05,1.05,pale)
});

plantYard(27,1735,344,2218,788,({g,box,rect,path,circle,pavers,radar,r,v})=>{
   const pale=radar?'#4c6164':'#d4d1c3',tile=radar?'#4d585a':'#bbb7a9',deep=radar?'#364850':'#888e87';
   const green=radar?'#2d5750':'#7e9c62',mint=radar?'#366458':'#96af70',ochre=radar?'#57524d':'#c99f7f';
   const band=(x,z,w,d,c,a=0,pen=0)=>circle(x,z,w,d,c,a,pen);
   const loop=(x,z,w,d,a,edge,c)=>{
      band(x,z,w,d,edge,a);band(x,z,w-4,d-4,c,a)
   };
   // A connected winding path and planted oval courts west of the long roof.
   rect(1793,392,1849,560,green);rect(1848,412,1965,738,green);
   rect(1960,442,2036,674,green);rect(2036,469,2073,651,mint);
   path(pale,6.4,[1818,349],[1797,391],[1797,413],[1801,438],[1810,461],[1823,466],[1833,482],[1835,501],[1827,517],[1810,529],[1799,548],[1800,562]);
   path(pale,5.9,[1847,382],[1834,401],[1840,425],[1844,447],[1837,469],[1819,492],[1807,513],[1810,528]);
   loop(1816,442,24,34,-.18,pale,mint);
   band(1816,442,12,12,ochre);band(1816,442,9.16,9.16,pale);
   loop(1816,495,18.5,30,.29,pale,mint);
   loop(1802,386,13,22,.3,pale,green);
   loop(1831,406,9,14,.34,tile,ochre);
   path(pale,5.8,[1785,420],[1801,436],[1816,442],[1835,452],[1853,457]);
   path(tile,6.2,[1793,491],[1815,495],[1857,495]);
   box(1817.8,548.1,44,8.86,ochre,.041);
   path(pale,7,[1801,565],[1811,536],[1838,509],[1851,499]);
   // Main promenade and the patterned public hall floor.
   box(1850.4,586.1,10,363,tile);
   box(2000.8,585.1,10,274,tile);
   rect(1881,438,1938,478,pale);rect(1946,449,1981,481,tile);
   path(pale,6.3,[1852,453],[1913,453],[1936,462],[1970,469],[2001,477]);
   path(pale,7.3,[1853,491],[1924.6,491],[1988,491],[2003,493]);
   rect(1861.3,499.4,1988,632.4,tile);rect(1866,506,1983.3,627,pale);
   path(pale,12,[1820,566.6],[2021,566.6],[2031,572.6],[2033,579.9],[2048,582]);
   path(pale,11.2,[1924.6,489],[1924.6,647],[1924.6,656]);
   path(tile,10.4,[1846,637],[1998,637]);
   path(tile,10.4,[1849,742.4],[1998,742.4]);
   rect(1861,649,1918,730.6,tile);rect(1929,649,1985,730.6,tile);
   path(tile,6.3,[1889.6,638],[1889.6,751],[1910,766],[1926,776]);
   path(tile,6.3,[1957.3,638],[1957.3,753],[1945,777]);
   path(ochre,5.8,[1847,718],[1848,677],[1870,659],[1912,652],[1933,653],[1975,662],[2002,678]);
   path(pale,6.1,[1848,760],[1887,759],[1921,778],[1949,778],[1981,765],[2009,737]);
   // Small riverside buildings and circular terrace.
   rect(2008,475,2055,568,pale);rect(2025,645,2083,678,tile);
   path(pale,6,[2000,512],[2070,512],[2094,522],[2110,543],[2115,557],[2105,572]);
   path(tile,7,[2070,481],[2070,546],[2062,566],[2051,581],[2039,589],[2002,591]);
   path(pale,7.7,[2000,610],[2048,610],[2071,623],[2097,638],[2111,636],[2148,620],[2166,594]);
   path(pale,7.2,[2002,661],[2049,661],[2093,655],[2114,647],[2135,638],[2155,614]);
   loop(2048.1,610.4,30,22,-.076,pale,ochre);
   loop(2048.1,610.4,22,16,-.076,tile,pale);
   loop(2048.1,610.4,11,11,0,ochre,tile);
   loop(2098,603,19,21,.021,tile,mint);
   box(2107.6,572.7,55.78,8.91,tile,.132);box(2105.2,650.5,44.35,8.91,tile,.218);
   path(ochre,5.2,[2010,690],[2051,690],[2071,682],[2094,663],[2134,639],[2155,607],[2174,567],[2161,529],[2113,511],[2074,511]);
   path(pale,6.1,[2119,565],[2160,537],[2174,535],[2203,553]);
   path(tile,7.2,[2107,576],[2116,601],[2145,611],[2161,613],[2184,593],[2196,599],[2208,606]);
   path(pale,5.4,[2001,718],[2022,696],[2057,679],[2054,667]);
   loop(2047,704,21.2,11.4,.35,ochre,mint);
   // Southwest river walk.
   box(1773.5,706.4,49.4,9.1,ochre,.003);
   path(pale,5,[1753,677],[1759,706],[1773,706],[1793,714],[1792,741],[1773,748],[1760,749],[1752,756]);
   path(pale,4.6,[1792,741],[1811,751],[1823,739],[1835,708],[1852,706]);
   loop(1763.7,748.4,20.1,11.3,.226,pale,tile);
   if(radar)return;
   pavers(1865,505,1984,628,'#94958ea1',6.1);
   pavers(1867,658,1912,726,'#988d7d75',6.22);
   pavers(1934,658,1979,726,'#988d7d75',6.22);
   pavers(2010,476,2054,565,'#8b8c846f',5.6);
   pavers(2026,647,2081,677,'#8b8c846f',6);
   for(let s of [-1,1]){
      box(1924.6+s*4.2,566.6,.473,146.5,deep);
      box(1924.6,566.6+s*4.9,144.9,.473,deep);
      box(1850.4+s*4.02,586.1,.322,359,deep);
      box(2000.8+s*4.02,585.1,.322,271,deep);
      for(let q of [-1,1]){
         const x=1924.6+s*28.4,z=566.6+q*28.4;
         band(x,z,21.4,15.25,'#c1c6b8',.09*s*q);band(x,z,19.7,14.01,'#a4aaa0',.09*s*q);
         band(x,z,18.98,13.12,pale,.09*s*q);
         box(x,z,24.61,9.11,'#b8baa7');
         for(let t of [-1,1])box(x,z+t*5.748,20.988,.31,deep)
      }
   }
   for(let j=0;j<4;j++)band(1924.6,566.6,13-j*.783,13-j*.783,j%2?deep:ochre,0,.405);
   for(let j=0;j<12;j++){
      const a=TAU*j/12;box(1924.6+14.5*sin(a),566.6+14.5*cos(a),.57,1.61,'#8c937b',a)
   }
   for(let [x,z,w,d] of [[1773.5,706.4,48,6],[1817.8,548.1,43,6],[2107.6,572.7,54,6],[2105.2,650.5,42,6]]){
      const a=x>2100?(z<600?.132:.218):.04;
      for(let j=0;j<w;j+=1.43)box(x+(j-w*.5)*cos(a),z-(j-w*.5)*sin(a),.17,d,'#967c65',a)
   }
});
plantYard(27,1595,125,2210,501,({path,circle,radar})=>{
 path(radar?'#3d5554':'#9aa973',13.1,...ringBankPath);
 path(radar?'#4b5e63':'#c8c3b4',7.5,...ringBankPath);
 path(radar?'#575a55':'#c88f72',4.1,...ringBankPath);
 if(radar)return;
 path('#e5c69a',.304,...ringBankPath);
 for(let j=0;j<ringBankPath.length;j+=2){
     const [u,v]=ringBankPath[j];
     circle(u,v,4.48,4.48,'#d5c7a6');circle(u,v,3.72,3.72,'#c49776');
     circle(u,v,2.56,2.56,'#b28d68',0,.329)
 }
},1);
// PARK RING END

