  function shoppingCourt(x,z,south){
    const b=site(south?'成都 SKP · 南庭':'成都 SKP · 北庭',...coord(x,z),103.2,76.8,8.3,1,.008,'mall');
    const height=4.08,R=13,bronze=0x94734e,stone=0xc7b49e;
    for(let dir=0;dir<4;dir++){
      const f=face(b,dir),{half,block,put,xyz}=f,run=half-R;
      const n=ceil((run-6.8)/6.1),U=(run-6.8)/n;
      for(let s of TURNS){
        for(let j=0;j<n;j++){
          const u=(6.8+U*(j+.5))*s,hot=(j===1&&dir%2);
          const o=block(0,'wall',u,1.94,-4.43,U+.008,3.88,8.86,stone,48);
          put(o,u,1.855,-8.94,U-.106,3.512,.235,W,hot?398:397);
          put(o,u,1.846,.146,U-.119,3.487,.336,j%3?0xb4d8da:W,j%3?391:397);
          put(o,u,3.789,-4.4,U+.041,.568,10.56,bronze,5);
          put(o,u,height+.043,-3.6,U+.011,.119,6.85,0x65904f,52);
          put(o,u,3.588,-9.746,U+.042,.108,.169,0xffcf77,7);
          put(o,u,3.84,.91,U+.048,.146,.136,0xffde83,7);
          put(o,u,4.528,-9.34,U+.017,.893,.136,0x96c1c6,6);
          put(o,u,4.989,-9.34,U+.033,.085,.159,bronze,4);
          if(j%2===1){
            const can=0x589355;
            put(o,u,4.304,-2.97,U*.8,.43,2.82,0x9ac458,52);
            put(o,u,4.809,-2.97,2.642,.878,1.879,can,52,1,1,2,greens)
          }
        }
      }
      if(dir===1||dir===3){
        block(0,'floor',0,3.794,-4.521,13.64,.572,9.57,stone,48);
        for(let i=-10;i<=10;i++){
          const y=3.16-.458*cos(i*.363);
          const o=block(0,'trim',i*.643,3.971,.59,.338,2*(4.41-y),.524,0xc49656,5);
          put(o,i*.643,y-.365,.84,.241,.096,.261,0xffdd82,7)
        }
        block(0,'trim',0,5.15,.56,8.7,2.851,.435,W,396);
        block(0,'trim',0,4.968,-9.34,7.6,2.042,.382,W,south?398:396);
        for(let t of TURNS){
          const o=block(0,'core',6.57*t,1.96,-4.17,.61,3.92,9.4,bronze,5);
          put(o,6.57*t,2.074,.58,.314,3.705,.213,0xfed592,7)
        }
        const [a,,d]=f.loc(13,0,-19.17);
        flight(b,a,d,f.a,7.1,16,9.612);
        const [x1,,z1]=f.loc(-13,0,10.87);
        flight(b,x1,z1,f.a+PI,7.14,16,10.38)
      }else{
        const o=block(0,'trim',0,3.951,-4.516,13.75,.39,9.368,0x7d705b,4);
        put(o,0,4.09,-4.516,13.769,.189,9.472,stone,48);
        put(o,0,3.802,.212,13.82,.082,.27,gilt,7);
        block(0,'trim',0,4.961,-8.85,10.32,2.216,.262,W,396)
      }
    }
    // Rounded bronze parapets and planting beds wrap the four corners.
    for(let sx of TURNS)for(let sz of TURNS){
      function v(k,r,y){let a=k*HPI/6;return point(b,sx*(b.w/2-R+r*cos(a)),y,sz*(b.d/2-R+r*sin(a)))}
      for(let j=0;j<6;j++){
        const a=v(j,R,0),e=v(j+1,R,0),i=v(j,R,height),h=v(j+1,R,height),m=v(j,3.79,height),n=v(j+1,3.79,height);
        const o=bound(b,0,'wall',bronze,a,e,i,h);
        panel(o,a,e,h,i,0xc6b397,392,.5,1,3);
        const roof=bound(b,0,'floor',0x6b8846,i,h,n,m);
        panel(roof,i,h,n,m,0x679455,52,1,1,3);
        beam(o,v(j,R+.17,3.821),v(j+1,R+.17,3.821),.55,.548,bronze,4,2);
        beam(o,v(j,R+.56,3.869),v(j+1,R+.56,3.869),.284,.138,gilt,7,3);
        beam(roof,m,n,.688,.676,bronze,5,2);
        const p=v(j,3.79,0),q=v(j+1,3.79,0);
        panel(o,p,q,n,m,W,397,1,1,3)
      }
    }
    if(!south)glimmerBox(b,0,0,21.6,17.8,6.91,true);
    else glimmerBox(b,0,2.34,17.35,13.24,5.394,true);
    for(let s of TURNS){
      for(let t of TURNS){
        const X=s*22,Z=t*16;
        const o=blockAt(b,0,'bench',X,.413,Z,7.9,.826,7.9,0xab8e68,4,0,1,1,1,pillars);
        band(b,o,X,.89,Z,7.14,.227,7.14,0x628947,52,0,0,0,1,1,pillars);
        band(b,o,X,.722,Z,8.03,.116,8.03,0xffdf93,7,0,0,0,1,1,pillars);
        band(b,o,X,2.51,Z,.39,3.034,.388,0x524333,51,0,0,0,1,1,pillars);
        band(b,o,X,4.97,Z,6.44,4.31,5.031,south?0x6ca03c:0x499351,52,0,.125,.354,1,1,greens)
      }
    }
  }
  function shops(){
    shoppingCourt(1388,662,false);shoppingCourt(1390,945,true);
    const b=site('成都 SKP · K 大道',...coord(1388,820),112,102,7.84,1,.008,'mall');
    glimmerBox(b,0,40,21,13.5,6.67,true);
    bridgeSpan(b,0,-3,0,19,4.08,5.6);
    flight(b,0,29.1,PI,5.43,16,10.11);
    for(let s of TURNS){
      bridgeSpan(b,0,-3,33*s,-18,4.08,5.47);
      const end=blockAt(b,0,'floor',33*s,3.809,-18,6.47,.542,6.15,0xd8c4a7,48);
      band(b,end,33*s,4.57,-21.012,6.48,.98,.152,0x92b6c4,6);
      band(b,end,33*s,5.08,-21.012,6.51,.072,.204,0x6a594e,4);
      flight(b,46.81*s,-18,-s*HPI,5.562,16,10.611);
      const [px,pz]=worldPair(b,37*s,14);
      const wing=site('成都 SKP · 露台',px,pz,17,38,4.23,1,-.094*s,'mall');
      const slab=blockAt(wing,0,'core',0,1.921,0,16.42,3.842,37.46,0x938267,48);
      band(wing,slab,0,3.61,0,17.33,.46,38.35,0x987046,5);
      band(wing,slab,0,3.874,0,17.35,.127,38.45,0xffda82,7);
      band(wing,slab,0,4.069,0,17.47,.263,38.5,0x76a25d,52);
      for(let r of TURNS){
        for(let i=-2;i<=2;i++){
          const o=blockAt(wing,0,'wall',r*8.391,1.71,i*7.461,.314,3.414,7.427,W,i===0?396:397,0,1,1);
          band(wing,o,r*8.566,1.71,i*7.461-3.592,.29,3.454,.227,0xb39156,5)
        }
      }
      for(let j=-3;j<=3;j++)band(wing,slab,0,4.44,j*4.88,10.333,.581,3.389,j%2===0?0x5e9246:0x85ad50,52)
    }
    blockAt(b,0,'core',0,1.861,-3,2.611,3.722,2.514,0x857156,4,0,1,1,1,pillars);
    for(let s of TURNS)blockAt(b,0,'core',s*25,1.864,-14.34,1.283,3.728,1.282,0x84755b,4,0,1,1,1,pillars)
  }
  function greenHall(x,z,a,L,n,screen){
    const b=site('成都 SKP · 花园长廊',...coord(x,z),L,17.2,7.66,1,a,'mall');
    const step=L/n;
    const q=(x,r,k=0)=>point(b,x,.61+7.044*(.5-.5*cos(PI*r))+k,8.08-16.16*r);
    for(let i=0;i<n;i++){
      const xa=(i/n-.5)*L,xb=xa+step;
      const p=blockAt(b,0,'wall',(xa+xb)/2,2.613,-3.52,step+.013,5.226,.41,W,i%4?397:398);
      band(b,p,xa,2.7,-3.621,.216,5.4,.58,0x90744f,5);
      if(i%2===0){
        const col=blockAt(b,0,'core',xa,3.385,-7.59,.526,6.77,.526,0xad8f66,5);
        band(b,col,xa,3.32,-7.897,.149,6.212,.069,0xffdeb5,7)
      }
      for(let j=0;j<5;j++){
        const u=j/5,v=(j+1)/5,p=q(xa,u),r=q(xb,u),s=q(xb,v),t=q(xa,v);
        const o=bound(b,0,'floor',0x538057,p,r,s,t);
        panel(o,p,r,s,t,i%2?0x5f9346:0x699849,52,2,2,3);
        beam(o,p,t,.25,.231,0xc19660,5,2);
        if(i===0||i===n-1){
          const m=i===0?xa:xb;
          beam(o,q(m,u,-.48),q(m,v,-.48),.5,1.31,0xf0ece4,48,2);
          beam(o,q(m,u,-1.04),q(m,v,-1.04),.57,.23,0xedb668,7,2)
        }
        if(j===4){
          beam(o,q(xa,v,-.63),q(xb,v,-.63),.49,1.382,0x98724f,5,3);
          beam(o,q(xa,v,-1.31),q(xb,v,-1.31),.52,.148,0xffdb8b,7,2)
        }
      }
    }
    if(screen){
      for(let j=-9;j<9;j++){
        const line=(t,u)=>point(b,t*2.31,5.27+.98*cos(t*.339)+u,9.06+.862*cos(t*.264));
        const p=line(j,-1.63),r=line(j+1,-1.63),s=line(j+1,.01),v=line(j,.01);
        const shade=bound(b,0,'trim',0x87684b,p,r,s,v);
        panel(shade,p,r,s,v,0x9a764f,5,1,1,3);
        beam(shade,r,p,.561,.12,gilt,7,3);
        beam(shade,s,v,.701,.17,0xffdfa0,7,3);
        const support=blockAt(b,0,'trim',(j+.5)*2.31,1.708,8.664,2.394,3.42,.481,0x8d6649,5);
        band(b,support,(j+.5)*2.31,2.674+.88*cos((j+.5)*.332),8.686,2.397,3.65,.534,0x8d704f,5)
      }
      blockAt(b,0,'trim',0,5.65,10.172,22.73,4.323,.453,W,398)
    }
  }
  function planter(x,z,s,k){
    const [xx,zz]=coord(x,z);if(!free(xx,zz,s*.57))return;
    const p=piece(null,'bench',xx,.53,zz,s,1.06,s,0x9b7245,4,0,0,1,1,1,pillars);
    body(p,xx,.959,zz,s+.16,.092,s+.16,0xffd277,7,0,0,0,1,1,2,pillars);
    body(p,xx,1.132,zz,s-.288,.257,s-.288,k%2?0x688a37:0x569146,52,0,0,0,1,1,1,pillars);
    body(p,xx,1.451,zz,s-.461,.939,s-.461,k%2?0x85b545:0x79b849,52,.93*k,0,0,1,1,2,greens)
  }
  function gardenEdge(){
    // Interrupted handrails leave the entrances, metro side and park paths open.
    const [x,z]=coord(1384,1202);
    const bronze=0x816044;
    function arc(a,b,k){
      const dx=b[0]-a[0],dz=b[1]-a[1],L=hypot(dx,dz),angle=atan2(dx,dz);
      const xx=(a[0]+b[0])*.5,zz=(a[1]+b[1])*.5;
      if(!free(xx,zz,.45)||L<.1)return;
      const o=piece(null,'bench',xx,.357,zz,.72,.714,L+.136,bronze,4,0,angle);
      body(o,xx,.769,zz,.84,.177,L+.187,0xffd681,7,angle,0,0,1,1,3);
      body(o,xx,.911,zz,.95,.158,L+.148,0xb99664,5,angle);
      const s=cos(angle)*1.31,v=-sin(angle)*1.31;
      if(k%3)body(o,xx+s,.413,zz+v,1.93,.824,L*.92,k%2?0x577a3c:0x78963e,52,angle);
      if(k%4===1)lamps.push({o,x:xx,y:.921,z:zz})
    }
    const w=71.5,d=42.497,r=12;
    for(let k=0;k<4;k++){
      const a=HPI*k,si=round(sin(a)),co=round(cos(a)),T=si?d:w,D=si?w:d;
      const pt=(u,v)=>[x+co*u+si*v,z-si*u+co*v];
      const n=si?8:15;
      for(let j=0;j<n;j++){
        const t=(j+.5)*2/n-1;
        if(abs(t)<.166||k===1&&j===6||k===0&&j===4||k===2&&(j===2||j===11))continue;
        arc(pt((T-r)*(t-1/n),D),pt((T-r)*(t+1/n),D),j+11*k)
      }
      const corner=t=>pt((T-r)+r*sin(HPI*t),D-r+r*cos(HPI*t));
      for(let i=0;i<5;i++)arc(corner(i/5),corner((i+1)/5),k+i+1)
    }
    for(let i=0;i<14;i++){
      const a=TAU*(i+.517)/14,s=sin(a),c=cos(a);
      const k=1362+55*c,j=1206+37*s;
      if(i!==1&&i!==2&&i!==3&&i!==6)grove(k-2*s,j+2*c,k+3*s,j-3*c,2,.671+(i%4)*.064,7*i);
      if(i!==2&&i!==3)bollard(k+5*s,j-4*c,1.23,2)
    }
    for(const [x,z,X,Z,n,s] of [[1292,1163,1303,1182,4,.83],[1304,1221,1369,1240,8,.624],[1434,1240,1463,1220,6,.81],[1455,1171,1466,1208,6,.83],[1483,1091,1489,1233,13,.879],[1312,1089,1444,1085,12,1.124],[1436,1133,1513,1167,7,.888],[1235,1099,1241,1242,12,1.04],[1244,970,1279,1010,5,.71],[1412,768,1491,801,8,.824],[1371,740,1430,760,7,.704],[1488,849,1542,881,6,1.14],[1256,704,1303,720,5,.915]]){
      grove(x,z,X,Z,n,s,n*2)
    }
  }
  function garden(){
    gardenEdge();
    greenHall(1393,1124,.008,54,12,true);
    greenHall(1282,850,HPI,39,9,false);
    for(let [x,z] of [[1254,841],[1250,922],[1256,1207],[1320,686],[1292,1002],[1456,841],[1477,1156]])post(x,z,396,4.89,-HPI);
    for(let i=0;i<16;i++){
      const a=TAU*(i+.183)/16;
      const x=1362+60*cos(a),z=1206+42.6*sin(a);
      planter(x,z,i%2?6.43:4.84,i);
      for(let k of TURNS)bollard(x+4.62*k*sin(a),z-4.62*k*cos(a),1.24,1)
    }
    for(const [x,z,X,Z,n,s] of [[1250,564,1438,546,14,1.05],[1454,543,1554,593,9,1.27],[1237,582,1239,769,16,1.41],[1265,593,1271,734,11,.816],[1300,552,1312,758,19,1.04],[1331,574,1445,565,9,1.036],[1473,536,1479,784,23,.941],[1529,566,1542,784,23,1.25],[1567,575,1574,938,26,1.049],[1311,727,1439,731,12,.898],[1343,768,1381,757,6,.971],[1229,785,1237,944,11,.781],[1283,907,1297,1029,12,1.012],[1329,1002,1455,1011,12,.888],[1473,874,1485,1024,11,1.116],[1511,774,1534,989,18,1.206],[1521,1100,1501,1228,11,1.091],[1257,1092,1281,1195,8,.988],[1245,1228,1317,1248,8,1.081],[1417,1247,1490,1243,7,.695],[1459,1176,1472,1227,6,.741],[1290,1117,1343,1094,5,.884]]){
      grove(x,z,X,Z,n,s,n+3)
    }
    for(const z of [581,627,706,795,874,930,1009,1101,1162,1227]){
      bollard(1248,z,4.342,1);bollard(1494,z,4.178,1)
    }
    for(const z of [596,728,834,999,1023,1112,1190,1213]){
      seat(1287,z,HPI);seat(1491,z,-HPI)
    }
    for(let j=0;j<8;j++){
      const x=1299+j*22.9;
      for(let z of [594,776,1019,1164,1252])bollard(x,z,1.122,1)
    }
  }
