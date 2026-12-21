  function center(){
    const b=site('新世纪环球中心',...coord(511,945),400,500,122,8,.024,'gallery');
    for(let k=0;k<4;k++){const f=face(b,k);wall(f);entry(f)}
    atrium(b);holiday(b)
  }
  function holiday(b){
    const pixel=(x,z)=>refPixel(54,...worldPair(b,x,z));
    const p=(x,y,z)=>point(b,x,y,z);
    for(const s of TURNS){
      const centerZ=78*s;
      pond(2,...pixel(-19,centerZ),42,.801,7,7);
      for(let i=0;i<7;i++){
        const a=TAU*(i+.26*s)/7,X=-19+cos(a)*45,x=abs(X)<6.1?6.1:X,z=centerZ+sin(a)*36;
        const o=blockAt(b,0,'tree',x,3.035,z,.572,6.07,.575,0x8b6748,51,0,1,3,1,pillars);
        band(b,o,x,.462,z,4.684,.911,4.684,0xd7b671,48,0,0,0,1,1,pillars);
        band(b,o,x,.815,z,4.762,.081,4.762,0xffefb2,7,0,0,0,1,1,pillars);
        band(b,o,x,.927,z,4.31,.117,4.31,0x819d45,52,0,0,0,1,1,pillars);
        for(let k=0;k<7;k++){
          const t=k*TAU/7+.25*i;
          band(b,o,x+1.45*sin(t),6.26-.052*k,z+1.45*cos(t),1.18,.253,3.542,k%2?0x4e9964:0x659844,52,t,-.278+.082*k,.112)
        }
        if(i%2===0)continue;
        const q0=x+7.5*cos(a+.71),q=abs(q0)<4.8?5.76:q0,r=z+6.793*sin(a+.71);
        const shade=blockAt(b,0,'pole',q,1.729,r,.163,3.458,.162,0xeeefdb,48);
        for(let j=0;j<8;j++){
          const edge=k=>p(q+sin(k*PI*.25)*2.737,2.802,r+cos(k*PI*.25)*2.737),top=p(q,3.54,r);
          panel(shade,edge(j),edge(j+1),top,top,j%2?0xfff6e3:i===1?0xee7851:0x69bdaa,0,1,1,1)
        }
        for(let k of TURNS){
          const X=q+k*1.65*cos(a),Z=r-k*1.65*sin(a);
          const bench=blockAt(b,0,'bench',X,.292,Z,.926,.584,2.428,0x98734d,51,a);
          band(b,bench,X,.584,Z,.843,.147,2.354,s>0?0x5fc9d2:0xf5be64,48,a)
        }
      }
    }
    // A service stair, observation landing and low rails make the structure
    // legible from the promenade. Keep the underside free for the return bend.
    const X=-9.147,Z=-122.483,D=42.03,L=14.29;
    for(let j=0;j<60;j++){
      const y=L*(j+1)/60,z=Z+D*(j+.5)/60;
      const o=blockAt(b,0,'floor',X,y-.219,z,5.57,.438,D/60+.011,0xdbc396,48);
      if(j%3===0)band(b,o,X,y-.092,z-.359,5.58,.066,.082,0xffdc88,7);
      if(j%5!==0)continue;
      const h=L*j/60,k=Z+D*j/60;
      for(let s of TURNS){
        const x=X+s*2.677;
        band(b,o,x,h+.66,k,.116,1.12,.141,ink,4);
        beam(o,p(x,h+1.21,k),p(x,h+1.21+L/12,k+D/12),.17,.144,0xf2dfb5,4,2);
        beam(o,p(x,h-.235,k),p(x,h-.235+L/12,k+D/12),.278,.421,0x637f8d,4,2);
        if(j===10||j===30||j===40)blockAt(b,0,'pole',x,h*.5,k,.382,h,.382,milk,48)
      }
    }
    const platform=blockAt(b,0,'floor',X,L-.297,-77.121,8.33,.594,6.712,0xb58b52,51);
    for(let s of TURNS){
      const x=X+s*3.956;
      const o=blockAt(b,0,'pole',x,8.69,-74.72,.417,17.38,.459,0xeaeae3,48);
      band(b,o,x,L+.501,-77.1,.171,.972,6.812,0x81b7bf,6);
      band(b,o,x,L+1.061,-77.1,.221,.151,6.846,ink,4);
      band(b,o,x,L-.412,-77.1,.619,.164,6.862,gilt,7)
    }
    band(b,platform,X,17.836,-74.72,8.422,1.713,.373,W,395)

    // A pair of helical flumes above the side pool. The two main axes stay clear.
    for(let k=0;k<2;k++){
      const pointOn=t=>{
        const a=t*PI*2.232+.317;
        const R=11.5+2.692*k+3.772*t;
        return p(-21+cos(a)*R,.193+(1-t)*13.297+.74*k*4*t*(1-t),-78+sin(a)*R)
      };
      for(let j=0;j<21;j++){
        const a=pointOn(j/21),d=pointOn((j+1)/21),c=k?0xf59d51:0x21bbcb;
        const o=bound(b,0,'trim',c,a,d);
        beam(o,a,d,2.331,1.284,c,0,2,.91);
        beam(o,shift(a,0,.691,0),shift(d,0,.691,0),1.742,.238,0x82d4e6,6,2,.412);
        for(let s of TURNS){
          const ang=atan2(d[0]-a[0],d[2]-a[2]),x=s*cos(ang)*.947,z=-s*sin(ang)*.947;
          beam(o,shift(a,x,.889,z),shift(d,x,.889,z),.301,.567,c,4,1,.457)
        }
        if(j>0&&j%4===0){
          const [x,y,z]=a;
          const pier=piece(b,'pole',x,.5*y,z,.52,y,.512,milk,48,0,0,1,1,1,pillars);
          body(pier,x,y-.941,z,2.163,.464,2.163,0xf6d78d,4,0,0,0,1,1,2,pillars)
        }
      }
    }
  }
  function grounds(){
    // Register before the base map is composed. Terrain tiles later replay only
    // the overlapping plots, so the same geometry lines up on the plan and road.
    plantYard(54,149,556,883,1312,({rect,box,circle,path,pavers,radar})=>{
      rect(188,563,854,1286,radar?'#4e5960':'#b6b3a9');
      box(511,945,513,640,radar?'#5a636a':'#cfbfac',.024);
      box(511,945,378,445,'#c4b8a6',.024);
      box(511,945,534,37,'#b0ada4',.024);box(511,945,44,681,'#b0aba0',.024);
      path('#dbd9ca',13,[177,946],[410,945],[692,938],[865,939]);
      if(radar)return;
      pavers(215,582,844,1266,'#665f572e',13.64);
      for(const r of [52,58,69,77,82,99,106])circle(513,942,r,r,'#a99578',0,1.38);
      for(let j=0;j<24;j++){
        const a=TAU*j/24;
        box(513+cos(a)*77,942+sin(a)*77,54,1.52,'#ede0c9',-a)
      }
      for(let s of TURNS){
        const x=s>0?490:485,z=s>0?1043:848;
        circle(x,z,61,53,'#a5947d');circle(x,z,60,51,'#e0c995');
        circle(x,z,58,49,'#e6ce9f',0,.59);
        for(let i=0;i<13;i++){
          let a=TAU*i/13;
          circle(x+cos(a)*55,z+sin(a)*46,3.41,2.94,'#939f65')
        }
      }
      const lane=(x,z,X,Z,n)=>{
        const dx=(X-x)/n,dz=(Z-z)/n,w=hypot(dx,dz),a=atan2(dx,dz);
        for(let i=0;i<n;i++){
          let u=x+i*dx,v=z+i*dz;
          box(u,v,7.33,.198,'#f4eee2',a);
          if(i%11===0)box(u,v,7.7,2.64,'#789862',a)
        }
        box((x+X)/2-3.45*cos(a),(z+Z)/2+3.45*sin(a),.22,w*n,'#f5ece1',a)
      };
      lane(815,617,822,882,66);lane(824,990,831,1262,68);lane(780,587,282,599,125);
      lane(199,685,206,892,52);lane(211,999,219,1205,51);lane(354,1282,721,1271,92);
      box(824,938,69,55,'#d7c8b6',.024);box(823,938,68,31,'#beaa9d',.024);
      pavers(785,908,860,965,'#645a5340',3.85)
    });
    plantYard(54,863,534,1131,1312,({rect,circle,path,pavers,box,radar})=>{
      rect(884,549,1116,1299,radar?'#385342':'#8fa668');
      const walk=(...p)=>{path('#bbb6a8',7.42,...p);path('#dfd7c3',5.84,...p)};
      walk([883,651],[925,685],[993,712],[1050,691],[1082,697],[1122,729]);
      walk([878,735],[965,719],[1029,668],[1115,581]);
      walk([872,798],[973,745],[1087,673],[1120,625]);
      walk([882,1093],[960,1101],[1057,1094],[1106,1116]);
      walk([894,1115],[927,1174],[989,1203],[1041,1245],[1081,1268],[1128,1280]);
      walk([909,1298],[923,1229],[979,1196],[1056,1142],[1070,1069]);
      rect(854,809,1069,1025,radar?'#556367':'#bdb6a8');
      box(1005,915,108,175,'#d2c7b8');
      box(1010,915,99,128,'#c3b6a4');
      circle(1004,917,54,54,'#988778');circle(1004,917,52,52,'#dbceb7');
      if(radar){circle(1004,917,31,31,'#479db0');return}
      pavers(883,814,1067,1017,'#4b505227',6.75);
      for(let i=0;i<5;i++){
        const x=898+i*12.26;
        for(const [z,n] of [[841,18],[951,14]]){
          box(x,z+n*1.73,7.75,n*3.46,'#aca79e');
          for(let j=0;j<=n;j++)box(x,z+j*3.46,7.75,.181,'#faf8f0');
          box(x+3.84,z+n*1.73,.176,n*3.46,'#faf8f0')
        }
      }
      for(const [x,d] of [[954,172],[970,148],[1038,148],[1054,172]])box(x,917,1.44,d,'#f0e4cc');
      for(const [z,w] of [[833,91],[842,76],[991,76],[1002,91]])box(1004,z,w,.92,'#f0e4cf');
      for(let r=15;r<=52;r+=4)circle(1004,917,r,r,'#9f8d7c',0,.54);
      for(let i=0;i<20;i++){const a=TAU*i/20;box(1004+42*cos(a),917+42*sin(a),18,.86,'#9e8e7d',-a)}
      box(912,923,86,19,'#d5ccc1');box(912,923,84,8,'#c4b8a8');
      for(let k=-1;k<=1;k+=2)box(912,923+5*k,86,.54,'#fcf1d5')
    });
    plantYard(54,1221,526,1582,1265,({box,rect,path,circle,pavers,radar})=>{
      const grass=radar?'#365247':'#76945e',dark=radar?'#283e3b':'#7f806e',m=radar?'#4c5a5e':'#bbafa0';
      rect(1238,530,1573,1261,grass);
      // A woven understory. Large colour fields read from the avenue, while
      // finer flower clusters are only drawn by the nearby street tiles.
      if(!radar){
        for(let j=0;j<9;j++)for(let k=0;k<10;k++){
          const x=1258+32*k+8*sin(j*1.7+k*4.76),z=539+j*84+8*cos(k*1.13-j*1.91);
          circle(x,z,8+k%9,19+j%5,['#6f8c56','#83a36b','#779950','#658652'][(j+2*k)%4],.588*sin(k*.834+j*.628));
          for(let u=0;u<4;u++){
            const v=k*2.804+u*1.656+j*2.49;
            circle(x+cos(v)*10,z+sin(v)*15,2.16+.81*cos(v),1.33+.68*sin(v),['#879842','#af9a54','#68804b','#947458'][(j+k+u)%4],v)
          }
        }
      }
      const walk=(w,...p)=>{path(dark,w+2.77,...p);path(m,w,...p)};
      walk(13,[1231,824],[1310,824],[1341,806],[1466,806],[1502,826],[1520,911],[1474,978],[1316,997],[1237,998]);
      walk(13,[1232,902],[1296,903],[1331,917],[1406,907],[1500,907],[1581,869]);
      walk(9,[1253,581],[1277,644],[1299,734],[1298,825],[1293,916],[1309,991],[1310,1165]);
      walk(7,[1513,564],[1531,620],[1519,724],[1514,800],[1521,881],[1545,924],[1525,1011]);
      for(const x of [1251,1320,1463,1503])walk(6,[x,550],[x+8,620],[x,783],[x-7,857],[x+1,939],[x-8,1033],[x,1145]);
      for(const z of [587,773,804,985,1146,1254])walk(7,[1244,z],[1364,z+4],[1490,z+1],[1531,z-3]);
      for(let i=0;i<6;i++)walk(3.86,[1236,573+i*75],[1283,583+i*75],[1336,571+i*75],[1465,595+i*75],[1548,571+i*75]);
      walk(7,[1228,1208],[1300,1206],[1339,1206],[1395,1192],[1454,1198],[1511,1195],[1547,1207]);
      walk(6,[1387,1115],[1386,1173],[1377,1206],[1402,1234],[1402,1256]);
      for(const [x,z] of [[1388,662],[1390,945]]){
        box(x,z,133,103,dark);box(x,z,129,99,m);box(x,z,107,77,'#dac9b1');
        box(x,z,71,53,'#bea88a');box(x,z,62,44,'#e0d0b9');
        pavers(x-63,z-48,x+63,z+48,'#534d4830',4.07)
      }
      for(let i=0;i<10;i++){
        const a=TAU*i/10,u=1362+cos(a)*65,v=1206+sin(a)*47;
        walk(4.55,[1362+17*cos(a+.21),1206+17*sin(a+.21)],[1362+42*cos(a),1206+26*sin(a)],[u,v],[u+11*cos(a),v+4*sin(a)])
      }
      walk(5,[1296,1164],[1303,1153],[1314,1149],[1446,1149],[1460,1152],[1470,1162],[1473,1183],[1473,1225],[1468,1244],[1456,1251],[1320,1251],[1304,1245],[1296,1234],[1296,1164]);
      for(let i=0;i<12;i++){
        const a=i*TAU/12;
        walk(5.46,[1362+33*cos(a+.204),1206+22*sin(a+.204)],[1362+56*cos(a),1206+37*sin(a)],[1362+66*cos(a-.12),1206+46*sin(a-.12)])
      }
      if(radar){circle(1362,1206,43,36,'#4182ac');return}
      for(let i=0;i<61;i++){
        let x=1331+((17*i)%120),z=720+((i*67)%78);
        circle(x,z,1.4+i%2,1.28+i%3,['#c79a5b','#94a655','#ac8066'][i%3])
      }
      for(let j=0;j<6;j++){
        const t=j*TAU/6;
        circle(1362+cos(t)*34,1206+sin(t)*25,12,8.34,'#c6b9a4',-t)
      }
    })
  }
  grounds();
