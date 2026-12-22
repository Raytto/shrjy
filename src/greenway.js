// The sculpture walk between the west bank and Tuoxin East Street.
// Low-rise facilities, an orange grandstand and stepped paths leave the river in view.
civicSigns[418]=['桂龙篮球公园','HOOPS    /    GUILONG','#252527','#fff7e3'];
civicSigns[419]=['桂龙公园','GUILONG    PARK','#365950','#ebf5ec'];
plantYard(35,1450,538,1688,1162,({box,rect,circle,path,radar,pavers})=>{
 const M='#567f42',P='#c7c4ad',D='#a2ac82',L='#92a961',R='#a46049';
 path('#789951',52,[1489,628],[1492,996],[1488,1140]);
 path('#759a4e',65,[1517,695],[1547,814],[1562,922],[1608,1097]);
 path('#7ca553',43,[1556,684],[1573,742],[1575,790],[1602,956],[1637,1136]);
 path('#5c8144',29,[1508,633],[1524,687],[1514,756],[1518,819],[1535,889],[1510,993]);
 path('#77955c',28,[1474,741],[1474,1010],[1472,1141]);
 path(P,7,[1456,595],[1514,663],[1522,726],[1555,834],[1544,910],[1513,995],[1482,1048],[1465,1127]);
 path(P,6,[1468,558],[1501,603],[1543,640],[1558,685],[1580,757],[1599,878],[1626,1026],[1656,1157]);
 path(P,6,[1455,770],[1521,711],[1549,650]);
 path(P,6,[1457,811],[1527,807],[1587,756]);
 path(P,6,[1462,881],[1518,828],[1531,755],[1519,729]);
 path(P,7,[1467,1100],[1559,953],[1611,925]);
 path(P,7,[1462,1061],[1519,964],[1574,901],[1608,889]);
 path(P,8,[1495,981],[1561,1028],[1608,1072],[1641,1076]);
 path('#b2634f',3.55,[1455,592],[1511,657],[1519,721],[1550,831],[1539,909],[1508,992],[1476,1047],[1460,1127]);
 circle(1525,808,31.88,32.22,'#b6bea8');
 circle(1525,808,25.98,26.23,'#d4c4a5');
 circle(1525,808,20.98,21.23,'#abc5c0');
 circle(1525,808,16.98,17.23,'#769ea0');
 circle(1525,808,9.25,9.25,'#c4c5b5');
 rect(1515,1034,1592,1140,'#62635e');rect(1523,1046,1582,1133,'#40474a');
 path(P,6.88,[1490,1156],[1538,1150],[1608,1141],[1641,1131]);
 rect(1554,982,1585,1034,P);
 if(!radar){
   for(const i of [1,2,3])circle(1525,808,22.14+i*1.12,22.34+i*1.12,'#929786',0,.36);
   pavers(1511,1024,1588,1135,'#827e71',4.7);
   for(let i=0;i<8;i++)box(1576+i*3.296,1144-i*.16,2.35,5.9,'#e7e6d2',.007)
 }
},1);
// Procedural planting used to probe only walls, so an empty lobby could
// receive a tree. Filter against oriented footprints and the street doors
// for these two rows of land parcels, before creating any trunk or canopy.
function shelteredPlots(ref,match){
 const plots=parcels.filter(b=>match.test(b.name));
 return (u,v)=>{
   const [x,z]=gp(ref,u,v);
   return plots.some(b=>{
     const X=x-b.x,Z=z-b.z;
     if(abs(X)>b.w+b.d||abs(Z)>b.w+b.d)return false;
     const a=abs(X*b.co-Z*b.si),c=abs(X*b.si+Z*b.co);
     if(a<b.w*.5+1.35&&c<b.d*.5+1.35)return true;
     // The shopping arcade steps beyond the housing footprint.
     if(b.name.startsWith('龙湖 ·')&&a<b.w*.5+1.29&&c<b.d*.5+6.2)return true;
     if(b.intimeFace===3&&b.name==='银泰城 · 百货'&&c<14.9&&a<b.w*.5+8.68)return true;
     return a<4.23&&c<b.d*.5+6.2||c<4.23&&a<b.w*.5+6.2
   })
 }
}
function hedgerow(ref,x,z,X,Z,r=1,seed=3,spacing=8.28,style=0,avoid=null){
 const [ax,az]=gp(ref,x,z),[bx,bz]=gp(ref,X,Z);
 const n=max(1,round(hypot(ax-bx,az-bz)/spacing));
 for(let i=0;i<=n;i++){
   const k=i+seed,j=k*2.373;
   let px=mix(ax,bx,i/n)+sin(j)*.233,pz=mix(az,bz,i/n)+cos(j*2)*.236;
   if(avoid&&avoid(...refPixel(ref,px,pz)))continue;
   if(EnglandQuarter.homePlot(px,pz))continue;
   if(ranStep(px,pz)||obAt(px,.05,pz,.63,2.4))continue;
   const a=r*(.936+.144*sin(k*1.653));
   if(style===2||style&&k%9===0)avenueSapling(ref,...refPixel(ref,px,pz),r*.925,k,style===2?2:0);
   else compactTree(px,pz,a,k)
 }
}
function grove(ref,x,z,X,Z,n,seed=5,r=1,avoid=null){
 const A=gp(ref,x,z),B=gp(ref,X,Z);
 const frac=x=>x-floor(x);
 for(let i=0;i<n;i++){
   const k=i+seed,p=frac(sin(k*11.97)*5159.783),t=frac(sin(k*6.1)*12453.327);
   const px=mix(A[0],B[0],p),pz=mix(A[1],B[1],t);
   if(avoid&&avoid(mix(x,X,p),mix(z,Z,t)))continue;
   if(EnglandQuarter.homePlot(px,pz))continue;
   if(ranStep(px,pz)||obAt(px,.04,pz,1.433,2.22))continue;
   compactTree(px,pz,r*(.624+.738*frac(p*7.77+t*13)),k)
 }
}
function riverSteps(ref,x,z,X,Z,n=5){
 const [u,v]=gp(ref,x,z),[a,b]=gp(ref,X,Z),angle=atan2(v-b,a-u),L=hypot(u-a,v-b)/n;
 for(let k=0;k<=n;k++){
   const t=k/n,q=piece(null,'trim',mix(u,a,t),.511,mix(v,b,t),.086,1.032,.083,0x61767c,4,0,angle,1,1,1,street);
   if(k<n)for(let j=0;j<3;j++){
      const m=t+.5/n;
      form(q,mix(u,a,m),j===2?1.04:j?.768:.475,mix(v,b,m),L+.02,j===2?.096:.047,j===2?.094:.05,j===2?0x66564c:0x626e72,4,angle,0,0,1,1,1,street)
   }
 }
}
function loopwork(ref,x,z,s=1){
 const b=site('雕塑广场 · 回声',...gp(ref,x,z),15*s,15*s,12*s,1,0,'monument');
 const q=blockAt(b,0,'core',0,.28*s,0,12.3*s,.56*s,12.3*s,0xb6c2c5,48,0,2,2,1,pillars);
 band(b,q,0,.572*s,0,9.12*s,.37*s,9.12*s,0x637284,48,0,0,0,2,1,pillars);
 for(let j=0;j<3;j++){
   const r=(4.81-j*.456)*s,a=j*2.09,co=cos(a),si=sin(a),os=s*1.546;
   const tint=[0xe56d37,0x4a92a3,0xc0c2b6][j];
   const p=t=>[os*si+co*sin(t)*r,r*(1-cos(t))*1.118+.612*s,os*co-si*sin(t)*r];
   for(let k=0;k<26;k++){
      const u=TAU*k/26,p0=p(u),p1=p(u+TAU/26);
      const xy=(p0[0]+p1[0])*.5,yy=(p0[1]+p1[1])*.5,zy=(p0[2]+p1[2])*.5;
      const rot=atan2(p1[1]-p0[1],(p1[0]-p0[0])*co-(p1[2]-p0[2])*si),w=hypot(p0[0]-p1[0],p0[1]-p1[1],p0[2]-p1[2]);
      const owner=blockAt(b,0,'trim',xy,yy,zy,.314*s,.314*s,.314*s,tint);
      band(b,owner,xy,yy,zy,w+.09*s,.523*s,.726*s,tint,4,a,0,rot);
      band(b,owner,xy+si*.374*s,yy,zy+co*.374*s,w+.072*s,.046*s,.046*s,0xffda85,7,a,0,rot)
   }
 }
}
function fanSeats(id,x,z,count=21,rows=4,a=0){
 const w=.947,dx=cos(a),dz=-sin(a);
 for(let i=0;i<count;i++){
   const [sx,sz]=gp(id,x,z),u=sx+(i-.5*(count-1))*w*dx,v=sz+(i-.5*(count-1))*w*dz;
   const seat=piece(null,'bench',u,.168,v,w,.331,.83,0x595957,48,0,a,1,1,1,street);
   for(let j=0;j<rows;j++){
     const X=u+dz*j*.762,Z=v-dx*j*.762,h=j*.394+.355;
     if(j>0)form(seat,X,.5*h,Z,w,h,.833,0x3d4448,48,a,0,0,1,1,1,street);
     if(i%11!==0){
       form(seat,X,h+.119,Z,.819,.204,.545,0xef7530,4,a,0,0,1,1,1,street);
       form(seat,X+dz*.247,h+.312,Z-dx*.247,.819,.453,.143,0xf68127,4,a,.137,0,1,1,1,street)
     }
   }
 }
}
function riversidePark(){
 loopwork(35,1525,808);
 for(let row of [[1475,599,1515,701,1.367,2],[1482,770,1487,978,1.291,10],[1534,586,1559,655,1.12,13],[1585,730,1600,831,1.148,8],[1608,932,1640,1121,1.353,1],[1503,1060,1491,1124,1.112,11]])hedgerow(35,...row,8,1);
 for(let q of [[1472,614,1500,699,42,31,.97],[1467,777,1500,951,48,7,1.213],[1535,685,1561,773,36,21,.854],[1556,817,1585,888,30,5,1.117],[1527,938,1564,993,23,54,1.029],[1594,1054,1615,1123,33,14,1.257],[1475,1076,1511,1143,54,6,1.032]])grove(35,...q);
 const b=pavilionAt(35,1551,1020,20.617,8.02,4.36,'桂龙篮球公园',{side:3,sign:418,floors:1,skin:66,frame:0xdb4a35,dark:0x21201d,retail:1,roof:false});
 sideBoard(b,2,2.747,12.4,1.84,418,.317);
 for(let j of [0,1]){
    const f=streetSide(b,j*2),top=f.put(0,'trim',0,4.355,0,21.02,.413,.798,0xc83624,4);
    f.trim(top,3.6,3.19,.965,6.421,.244,2.16,0xff9931,4)
 }
 kioskSign(35,1475,657,7.446,-1.42,419);
 kioskSign(35,1548,1144,8.367,0,418);
 fanSeats(35,1553,1130,27,4,PI);
 fanSeats(35,1553,1044,27,4,0);
 for(let j of [-1,1])fanSeats(35,1553+j*24,1087,21,2,-j*HPI);
 for(let q of [[1585,774,1597,833,11],[1611,897,1633,1011,21],[1633,1011,1641,1071,11]])riverSteps(35,...q)
}
