 // Contemporary interpretation of the swan motif at the east shore. Both birds
 // and the stone island below are separate breakable objects.
 function sculpture(){
   const [x,z]=P(1798,534);
   const base=piece(null,'trim',x,.29,z,9.8,.58,7.844,0x938c80,48,0,.139,1,1,1,pillars);
   form(base,x,.605,z,9.438,.169,7.514,ivory,4,.139,0,0,1,1,1,pillars);
   for(let s of [-1,1]){
     const o=anchor(null,'trim',x+2.034*s,3.012,z,3.765,4.818,2.54,chalk);
     const q=(u,y,v,w,h,d,c,t=4,rot=0,B=stat)=>{
       form(o,x+u*s,y,z+v,w,h,d,c,t,0,0,s*rot,1,1,1,B)
     };
     q(2.082,1.646,0,4.03,1.914,2.37,chalk,4,.146,greens);
     for(let j=0;j<4;j++){
        const y=2.02+.243*j,sz=3.382-.356*j;
        for(let k of [-1,1])q(2.456+.315*j,y,k*(.906-.097*j),sz,.573,.97,0xe9ebe9,4,.215+.046*j,greens)
     }
     const radii=[[.874,1.863,.926],[.693,2.586,.684],[.878,3.524,.667],[1.123,4.429,.652],[1.078,5.099,.638],[.68,5.492,.634]];
     for(let i=1;i<radii.length;i++){
        const [X,Y,d]=radii[i],[U,V]=radii[i-1];
        q(.5*(X+U),.5*(Y+V),0,d,hypot(X-U,Y-V)+.235,d,chalk,4,-atan2(X-U,Y-V),pillars)
     }
     q(.692,5.429,0,1.098,.827,.719,chalk,4,.156,greens);
     for(let k of [-1,1])q(.538,5.533,k*.324,.144,.152,.175,ink,5);
     q(.226,5.223,0,.476,.267,.391,0xe89534,4,.229)
   }
 }
 function seat(u,v,a){
   const [x,z]=P(u,v);
   const o=piece(null,'bench',x,.286,z,2.038,.567,.634,0x776553,51,0,a);
   form(o,x,.579,z,2.216,.125,.735,0xb58454,51,a);
   form(o,x-.286*sin(a),.926,z-.286*cos(a),2.164,.493,.147,0xb68555,51,a,-.134);
   for(let s of [-1,1])form(o,x+.99*s*cos(a),.646,z-.99*s*sin(a),.131,.728,.739,steel,4,a)
 }
 function light(u,v,h=4.811){
   const [x,z]=P(u,v);
   const o=piece(null,'pole',x,h*.5,z,.178,h,.183,ink,5,0,0,1,1,1,pillars);
   form(o,x,h+.334,z,.439,.863,.446,0xffd694,7,0,0,0,1,1,1,pillars);
   form(o,x,h+.821,z,.87,.185,.86,steel,4,0,0,0,1,1,1,pillars);
   form(o,x,.363,z,.417,.724,.432,steel,4,0,0,0,1,1,1,pillars);
   lamps.push({o,x,y:h+.284,z})
 }
 function grounds(){
   sculpture();
   for(let t of [[1824,566,4.51],[1837,605,4.76],[1754,718,3.49],[1609,744,2.93],[1672,703,4.17],[1430,390,.68],[1329,407,4.726],[1313,385,4.61],[1514,458,4.754],[1361,527,1.56],[1582,537,.823]])seat(...t);
   for(let x of [1626,1648])for(let z of [167,184,245,262])light(x,z);
   for(let x of [1336,1397])for(let z of [291,322,382,408])light(x+.127*(z-330),z,5.387);
   for(let t of [[1616,385],[1592,342],[1447,361],[1355,187],[1435,205],[1407,221],[1368,229],[1331,261],[1336,431],[1467,421],[1543,474],[1471,324],[1532,311],[1510,267],[1593,273],[1578,297],[1782,544],[1777,506],[1819,589],[1793,686],[1743,721]])light(...t);
   for(let j=1;j<18;j++)if(j%2===0){
     const a=first+dt*.5*j;
     light(...arc(a,Ra(a)-9.5),6.625);
     for(let s of [-1,1])seat(...arc(a+s*.031,Ra(a)-9.49),-a)
   }
   const plots=[];
   function row(x,z,X,Z,gap=11.6,bend=2.4){
     const n=max(1,ceil(hypot(X-x,Z-z)/gap));
     for(let i=0;i<n;i++){
       const a=i/n,k=i*2.517+x*.307;
       plots.push([mix(x,X,a)+bend*sin(k),mix(z,Z,a)+bend*cos(1.13*k)])
     }
   }
   for(let t of [
     [1196,478,1190,205],[1204,277,1257,110],[1239,481,1278,450],[1319,424,1325,290],[1299,213,1354,226],
     [1328,260,1338,137],[1319,118,1637,94],[1623,116,1651,131],[1625,297,1635,364],[1636,269,1643,174,17],
     [1435,428,1435,289],[1444,287,1394,262],[1451,253,1403,228],[1418,422,1401,276],[1409,418,1349,418],
     [1509,439,1545,421,8],[1457,394,1511,397,8],[1498,470,1513,507],[1602,457,1651,424],
     [1499,565,1543,473],[1653,487,1601,511,7],[1662,535,1641,457],[1664,724,1659,544],
     [1698,481,1726,525],[1747,506,1788,509,7],[1819,565,1804,518,8],[1808,584,1811,640,7],[1805,650,1762,695,7],
     [1735,715,1713,736],[1699,707,1699,539,10],[1614,533,1592,538],[1584,613,1553,631,6],[1546,656,1551,717,8],
     [1289,751,1539,758],[1199,617,1299,615],[1241,652,1384,649],[1354,642,1455,650,8],[1481,696,1436,618],
     [1211,623,1186,716],[1321,559,1321,683],[1354,529,1451,561],[1417,420,1392,482],[1383,502,1374,441],
     [1599,253,1624,261],[1615,272,1611,329],[1467,283,1459,330],[1439,329,1454,374]
   ])row(...t);
   for(let j=0;j<58;j++){
      const a=first+dt*(j+.39)*9/58;
      plots.push(arc(a,Ro(a)+19.3));
      if(j%3===0)plots.push(arc(a,apronAt(a)+16.31))
   }
   for(let [j,[u,v]] of plots.entries()){
     const [x,z]=P(u,v);
     if(u>=1705&&v>102&&v<1046){
       const q=(atan2(u-1720,611-v)-first)/dt;
       if(abs(q-floor(q)-.5)*hypot(u-1720,v-611)*dt<11.821)continue
     }
     if(!RoadReal.clearLane(x,z,4.55)||!paved(x,z)||ranStep(x,z)===2||isRiver(x+1.12,z)||isRiver(x-1.12,z)||isRiver(x,z+1.12)||isRiver(x,z-1.12))continue;
     // Leave swimming approaches and the hotel taxi lane open.
     if(abs(v-577)<4&&u>1692||abs(v-686)<4&&u>1540||abs(v-478)<4&&u>1368||abs(v-362)<4&&u<1319||u>1618&&u<1660&&abs(v-212)<32||hypot(u-1798,v-534)<19)continue;
     let blocked=false;
     region(x,z,3.621,o=>{
       if(o.solid&&o.y-.5*o.h<6.895&&abs(o.x-x)<o.w*.5+2.671&&abs(o.z-z)<o.d*.5+2.671)blocked=true
     });
     if(blocked)continue;
     const r=1.19+.315*sin(j*1.612);
     if(j%6===0&&u<1480){compactTree(x,z,r,j);continue}
     const o=anchor(null,'tree',x,3.17*r,z,.52*r,6.339*r,.527*r,0x68543f);
     form(o,x,2.259*r,z,.395*r,4.525*r,.353*r,0x6c4e35,51,0,.033,0,1,3,1,pillars);
     const palette=j%8===0?[0x977731,0xbb8c27,0xe7b83b,0xf6cd46]:
       j%4===3?[0x2f5344,0x436c4c,0x5d8a48,0x77a44e]:
       [0x34683d,0x528040,0x6b983d,0x8cac45];
     for(let k=0;k<4;k++){
        const a=k*2.085+j*.232,t=k===3?0:1.084;
        form(o,x+t*r*sin(a),r*(4.15+k*.456),z+t*r*cos(a),3.033*r,2.647*r,3.294*r,palette[k],52,a,.285*cos(a),0,1,1,1,greens)
     }
     greenings.push(o)
   }
 }
 function name(p){
   if(p.x<gx(42,1172)||p.x>gx(42,2222)||p.z<gz(42,81)||p.z>gz(42,1051))return null;
   const [x,z]=refPixel(42,p.x,p.z);
   if(isRiver(p.x,p.z)&&x<1813&&z<755)return x<1335?'世纪城 · 西岸水庭':'天鹅湖';
   if(x>1701){
     const a=atan2(x-1720,611-z),r=hypot(x-1720,z-611),u=(a-first)/dt,i=clamp(floor(u),0,8);
     if(u>=-.086&&u<9.091&&r>Ra(a)-4&&r<Ro(a)+7){
       if(r<Ri(a)-4.21)return '新会展 · 凤凰廊';
       const j=round(u);
       if(j>0&&j<9&&abs(u-j)*dt*r<6&&r<Ri(a)+126)return '新会展 · '+j+'–'+(j+1)+' 连馆';
       return '新国际会展中心 · '+(i+1)+' 号馆'
     }
     if(x<1862&&z>466&&z<739)return '天鹅湖 · 湖畔步道';
     if(u>=-.12&&u<9.16&&r<apronAt(a,outerTrace))return '世纪城 · 新会展'
   }
   if(x>1660&&x<1702&&z>103&&z<1000)return '世纪城路';
   if(x<1660&&z>=451&&z<758)return '天鹅湖花园';
   if(x>1454&&x<1610&&z>266&&z<354)return '西蜀廊桥古镇';
   if(x>1441&&x<1656&&z>=352&&z<457)return '世纪城假日酒店';
   if(x>1318&&x<1504&&z>117&&z<266)return '世纪城天堂洲际大饭店';
   if(x>1503&&x<1662&&z>119&&z<298)return '世纪城国际会议中心';
   if(x>1306&&x<1452&&z>260&&z<432)return '世纪城 · 西庭';
   return null
 }
